import { objectives, questionsByTopicId, topics } from "@/lib/mock-data/network-plus-advanced";

export type GenerateQuestionInput = {
  objectiveId: string;
  difficulty: "easy" | "medium" | "hard";
  questionType: "concept" | "scenario" | "troubleshooting";
};

export type GenerateQuestionOutput = {
  question: string;
  choices: string[];
  correctAnswer: string;
  explanation: string;
};

export async function generateQuestionStub(input: GenerateQuestionInput): Promise<GenerateQuestionOutput | null> {
  const objective = objectives.find((item) => item.id === input.objectiveId);

  if (!objective) {
    return null;
  }

  const topic = topics.find((item) => item.id === objective.topicId);

  if (!topic) {
    return null;
  }

  const question = questionsByTopicId[topic.id];

  return {
    question: `[stub:${input.difficulty}/${input.questionType}] ${question.question}`,
    choices: question.choices,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation
  };
}
