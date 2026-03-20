import type { GradeAnswerInput, GradeAnswerResponse, MissionOption, MissionRubric, RecommendedReview } from "../../../lib/ai/types.ts";
import { computeDeterministicGrade } from "../_shared/grading.ts";
import { generateGeminiJson } from "../_shared/gemini.ts";
import { corsHeaders, errorJson, json } from "../_shared/http.ts";
import { getSupabaseClients } from "../_shared/supabase.ts";

type MissionRecord = {
  id: string;
  title: string;
  scenario_body: string;
  canonical_answer: string;
  why_it_matters: string;
  mission_type: string;
  difficulty_level: number;
  estimated_time_sec: number;
  rubric: MissionRubric | null;
  options: MissionOption[] | null;
  ai_prompt_version: string | null;
  status: string;
};

type PromptVersionRecord = {
  version: string;
  system_prompt: string;
};

type MissionVocabularyRecord = {
  vocabulary_id: string;
  vocabulary:
    | {
        word_name_en: string | null;
        word_name_ja: string | null;
      }
    | Array<{
        word_name_en: string | null;
        word_name_ja: string | null;
      }>
    | null;
};

type GeminiGradePayload = {
  score?: number;
  reasoningSummary?: string;
  logicPath?: string[];
  strengths?: string[];
  gaps?: string[];
  nextStep?: string;
  isCorrect?: boolean;
};

function normalizeSingle<T>(value: T | T[] | null) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normalizeStringArray(input: unknown, fallback: string[] = []) {
  if (!Array.isArray(input)) {
    return fallback;
  }

  return input.filter((value): value is string => typeof value === "string" && value.trim().length > 0);
}

function buildFallbackPrompt() {
  return [
    "You are a strict but helpful CompTIA Network+ evaluator.",
    "Return JSON only.",
    "Base your explanation on the rubric and canonical answer.",
    "Always include why the answer matters in real operations."
  ].join(" ");
}

function buildUserPrompt(input: {
  mission: MissionRecord;
  deterministic: ReturnType<typeof computeDeterministicGrade>;
  answer: GradeAnswerInput;
}) {
  return JSON.stringify(
    {
      task: "Evaluate the learner answer for a CompTIA Network+ mission.",
      return_schema: {
        score: "0-100 integer",
        isCorrect: "boolean",
        reasoningSummary: "short paragraph in Japanese",
        logicPath: "array of short Japanese strings",
        strengths: "array of short Japanese strings",
        gaps: "array of short Japanese strings",
        nextStep: "one short Japanese action recommendation"
      },
      mission: {
        title: input.mission.title,
        scenario: input.mission.scenario_body,
        canonicalAnswer: input.mission.canonical_answer,
        whyItMatters: input.mission.why_it_matters,
        missionType: input.mission.mission_type,
        difficultyLevel: input.mission.difficulty_level,
        estimatedTimeSec: input.mission.estimated_time_sec,
        rubric: input.mission.rubric,
        options: input.mission.options
      },
      learner: {
        answerText: input.answer.answerText ?? "",
        selectedOptionIds: input.answer.selectedOptionIds ?? [],
        confidenceLevel: input.answer.confidenceLevel ?? 2,
        timeTakenSec: input.answer.timeTakenSec ?? null,
        selfScore: input.answer.selfScore ?? null
      },
      deterministicGrade: input.deterministic
    },
    null,
    2
  );
}

function buildFallbackExplanation(input: {
  deterministic: ReturnType<typeof computeDeterministicGrade>;
  mission: MissionRecord;
  finalScore: number;
  isCorrect: boolean;
}): Pick<
  GradeAnswerResponse,
  "reasoningSummary" | "logicPath" | "strengths" | "gaps" | "nextStep"
> {
  const logicPath = [
    input.deterministic.matchedRequiredPoints.length > 0
      ? "重要論点に触れられています。"
      : "重要論点への言及がまだ足りません。",
    input.deterministic.optionExactMatch
      ? "選択肢の判断は正確です。"
      : "選択肢または切り分け順の見直し余地があります。",
    `最終スコアは ${input.finalScore} 点です。`
  ];

  return {
    reasoningSummary: input.isCorrect
      ? "主要な論点を押さえています。次は判断速度と説明の精度を整える段階です。"
      : "一部の論点は捉えていますが、正答に必要な切り分けや根拠の言語化が不足しています。",
    logicPath,
    strengths:
      input.deterministic.matchedRequiredPoints.length > 0
        ? input.deterministic.matchedRequiredPoints.slice(0, 3)
        : ["回答を提出して学習ログを残せています。"],
    gaps:
      input.deterministic.missingRequiredPoints.length > 0
        ? input.deterministic.missingRequiredPoints.slice(0, 3)
        : input.deterministic.mistakeHits.slice(0, 3),
    nextStep: `もう一度 ${input.mission.title} を見直し、Why it matters を意識して1文で再説明してください。`
  };
}

function buildRecommendedReviews(input: {
  missionVocabularies: MissionVocabularyRecord[];
  finalScore: number;
  confidenceLevel: number;
  timeTakenSec: number | null;
  estimatedTimeSec: number;
}) {
  const candidates = input.missionVocabularies.slice(0, 3);

  if (candidates.length === 0) {
    return [] as RecommendedReview[];
  }

  const slowAnswer =
    input.timeTakenSec !== null && input.timeTakenSec > Math.round(input.estimatedTimeSec * 1.35);

  const plans =
    input.finalScore < 60
      ? [
          { dueInDays: 1, reviewType: "quick_quiz" as const },
          { dueInDays: 3, reviewType: "spaced_repetition" as const },
          { dueInDays: 7, reviewType: "spaced_repetition" as const }
        ]
      : input.finalScore < 75 || input.confidenceLevel <= 1 || slowAnswer
        ? [
            { dueInDays: 3, reviewType: "spaced_repetition" as const },
            { dueInDays: 7, reviewType: "spaced_repetition" as const }
          ]
        : input.finalScore < 86
          ? [{ dueInDays: 7, reviewType: "spaced_repetition" as const }]
          : [];

  return candidates.flatMap((entry) => {
    const vocabulary = normalizeSingle(entry.vocabulary);
    const label = vocabulary?.word_name_ja || vocabulary?.word_name_en || "review";

    return plans.map((plan) => ({
      vocabularyId: entry.vocabulary_id,
      label,
      dueInDays: plan.dueInDays,
      reviewType: plan.reviewType
    }));
  });
}

async function loadPromptVersion(adminClient: ReturnType<typeof getSupabaseClients>["adminClient"], preferredVersion: string | null) {
  if (preferredVersion) {
    const preferredResult = await adminClient
      .from("ai_prompt_versions")
      .select("version, system_prompt")
      .eq("prompt_key", "grade-answer")
      .eq("version", preferredVersion)
      .maybeSingle<PromptVersionRecord>();

    if (!preferredResult.error && preferredResult.data) {
      return preferredResult.data;
    }
  }

  const activeResult = await adminClient
    .from("ai_prompt_versions")
    .select("version, system_prompt")
    .eq("prompt_key", "grade-answer")
    .eq("is_active", true)
    .maybeSingle<PromptVersionRecord>();

  if (!activeResult.error && activeResult.data) {
    return activeResult.data;
  }

  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders
    });
  }

  if (req.method !== "POST") {
    return errorJson("Method not allowed.", 405);
  }

  try {
    const body = (await req.json()) as GradeAnswerInput;

    if (!body?.missionId) {
      return errorJson("missionId is required.", 400);
    }

    const { userClient, adminClient } = getSupabaseClients(req);
    const {
      data: { user },
      error: userError
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return errorJson("Unauthorized.", 401, userError?.message);
    }

    const missionResult = await adminClient
      .from("missions")
      .select(
        "id, title, scenario_body, canonical_answer, why_it_matters, mission_type, difficulty_level, estimated_time_sec, rubric, options, ai_prompt_version, status"
      )
      .eq("id", body.missionId)
      .maybeSingle<MissionRecord>();

    if (missionResult.error || !missionResult.data) {
      return errorJson("Mission not found.", 404, missionResult.error?.message);
    }

    const mission = missionResult.data;

    if (mission.status !== "published") {
      return errorJson("Mission is not published.", 403);
    }

    const vocabularyResult = await adminClient
      .from("mission_vocabulary")
      .select("vocabulary_id, vocabulary:vocabulary_id(word_name_en, word_name_ja)")
      .eq("mission_id", mission.id);

    if (vocabularyResult.error) {
      return errorJson("Failed to load mission vocabulary.", 500, vocabularyResult.error.message);
    }

    const deterministic = computeDeterministicGrade({
      answerText: body.answerText,
      selectedOptionIds: body.selectedOptionIds,
      rubric: mission.rubric,
      options: mission.options,
      missionType: mission.mission_type
    });

    const promptVersion = await loadPromptVersion(adminClient, mission.ai_prompt_version);

    let aiScore = deterministic.score;
    let aiPayload: GeminiGradePayload | null = null;
    let aiLatencyMs: number | null = null;
    let inputTokens: number | null = null;
    let outputTokens: number | null = null;
    let modelName = Deno.env.get("GEMINI_MODEL") ?? "gemini-1.5-flash";
    let aiErrorMessage: string | null = null;

    try {
      const geminiResult = await generateGeminiJson({
        systemPrompt: promptVersion?.system_prompt ?? buildFallbackPrompt(),
        userPrompt: buildUserPrompt({
          mission,
          deterministic,
          answer: body
        })
      });

      aiPayload = geminiResult.parsed as GeminiGradePayload;
      aiScore = clamp(typeof aiPayload.score === "number" ? aiPayload.score : deterministic.score);
      aiLatencyMs = geminiResult.latencyMs;
      inputTokens = geminiResult.usage?.promptTokenCount ?? null;
      outputTokens = geminiResult.usage?.candidatesTokenCount ?? null;
      modelName = geminiResult.modelName;
    } catch (error) {
      aiErrorMessage = error instanceof Error ? error.message : "Unknown Gemini error";
    }

    const finalScore = clamp(deterministic.score * 0.65 + aiScore * 0.35);
    const isCorrect = deterministic.optionExactMatch || aiPayload?.isCorrect === true || finalScore >= 75;
    const fallback = buildFallbackExplanation({
      deterministic,
      mission,
      finalScore,
      isCorrect
    });

    const responsePayload: GradeAnswerResponse = {
      answerId: null,
      deterministicScore: deterministic.score,
      aiScore,
      finalScore,
      isCorrect,
      reasoningSummary: aiPayload?.reasoningSummary ?? fallback.reasoningSummary,
      logicPath: normalizeStringArray(aiPayload?.logicPath, fallback.logicPath),
      strengths: normalizeStringArray(aiPayload?.strengths, fallback.strengths),
      gaps: normalizeStringArray(aiPayload?.gaps, fallback.gaps),
      whyItMatters: mission.why_it_matters,
      nextStep: typeof aiPayload?.nextStep === "string" && aiPayload.nextStep.trim() ? aiPayload.nextStep : fallback.nextStep,
      recommendedReviews: [],
      modelName,
      promptVersion: promptVersion?.version ?? "builtin-v1"
    };

    const answerRecord = {
      user_id: user.id,
      mission_id: mission.id,
      answer_text: body.answerText ?? null,
      selected_option_ids: body.selectedOptionIds ?? [],
      confidence_level: body.confidenceLevel ?? 2,
      self_score: body.selfScore ?? null,
      ai_score: finalScore,
      is_correct: isCorrect,
      time_taken_sec: body.timeTakenSec ?? null,
      paused_ms: body.pausedMs ?? 0,
      started_at: body.startedAt ?? null,
      submitted_at: new Date().toISOString(),
      ai_feedback: {
        deterministic,
        reasoningSummary: responsePayload.reasoningSummary,
        logicPath: responsePayload.logicPath,
        strengths: responsePayload.strengths,
        gaps: responsePayload.gaps,
        whyItMatters: responsePayload.whyItMatters,
        nextStep: responsePayload.nextStep,
        modelName,
        promptVersion: responsePayload.promptVersion
      }
    };

    let savedAnswerId: string | null = null;

    if (body.answerId) {
      const existingAnswer = await adminClient
        .from("user_answers")
        .select("id, user_id")
        .eq("id", body.answerId)
        .maybeSingle<{ id: string; user_id: string }>();

      if (existingAnswer.error || !existingAnswer.data || existingAnswer.data.user_id !== user.id) {
        return errorJson("Answer record not found for current user.", 404);
      }

      const updateResult = await adminClient
        .from("user_answers")
        .update(answerRecord)
        .eq("id", body.answerId)
        .select("id")
        .maybeSingle<{ id: string }>();

      if (updateResult.error || !updateResult.data) {
        return errorJson("Failed to update answer record.", 500, updateResult.error?.message);
      }

      savedAnswerId = updateResult.data.id;
    } else {
      const insertResult = await adminClient
        .from("user_answers")
        .insert(answerRecord)
        .select("id")
        .maybeSingle<{ id: string }>();

      if (insertResult.error || !insertResult.data) {
        return errorJson("Failed to save answer record.", 500, insertResult.error?.message);
      }

      savedAnswerId = insertResult.data.id;
    }

    responsePayload.answerId = savedAnswerId;

    const recommendedReviews = buildRecommendedReviews({
      missionVocabularies: (vocabularyResult.data ?? []) as MissionVocabularyRecord[],
      finalScore,
      confidenceLevel: body.confidenceLevel ?? 2,
      timeTakenSec: body.timeTakenSec ?? null,
      estimatedTimeSec: mission.estimated_time_sec
    });

    responsePayload.recommendedReviews = recommendedReviews;

    if (recommendedReviews.length > 0) {
      const reviewEntries = recommendedReviews.map((review) => ({
        user_id: user.id,
        vocabulary_id: review.vocabularyId,
        mission_id: mission.id,
        source_answer_id: savedAnswerId,
        review_type: review.reviewType,
        scheduled_offsets_days: [review.dueInDays],
        due_at: new Date(Date.now() + review.dueInDays * 24 * 60 * 60 * 1000).toISOString(),
        status: "pending"
      }));

      await adminClient.from("review_queue").upsert(reviewEntries, {
        onConflict: "user_id,vocabulary_id,due_at,review_type",
        ignoreDuplicates: true
      });
    }

    await adminClient.from("ai_generation_logs").insert({
      user_id: user.id,
      mission_id: mission.id,
      answer_id: savedAnswerId,
      prompt_key: "grade-answer",
      prompt_version: responsePayload.promptVersion,
      model_name: modelName,
      latency_ms: aiLatencyMs,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      cache_hit: false,
      success: aiErrorMessage === null,
      error_message: aiErrorMessage
    });

    return json(responsePayload, 200);
  } catch (error) {
    return errorJson(
      "Unhandled grading error.",
      500,
      error instanceof Error ? error.message : "Unknown error"
    );
  }
});
