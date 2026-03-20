"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  LogOut,
  Monitor,
  Network,
  Router,
  Server,
  Shield,
  Sparkles,
  Target
} from "lucide-react";
import { motion } from "framer-motion";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { useLearningMission } from "@/components/learning/use-learning-mission";
import {
  deriveMissionFoundationIds,
  foundationOrder,
  getFoundationModules,
  getFoundationModuleById,
  isFoundationModuleId,
  type FoundationModuleId
} from "@/lib/curriculum/catalog";
import { getBeginnerGuide } from "@/lib/curriculum/beginner-guides";
import { useFoundationProgress } from "@/lib/curriculum/progress";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

type FoundationDetailShellProps = {
  foundationId: string;
};

type QuizAnswerState = {
  primarySelectedOptionId?: string;
  primaryCorrect?: boolean;
  followUpSelectedOptionId?: string;
  followUpCorrect?: boolean;
};

type PracticeNode = {
  label: string;
  note: string;
};

type PracticeCard = {
  oneLiner: string;
  title: string;
  summary: string;
  nodes: PracticeNode[];
  checks: string[];
  hint: string;
};

const practiceCards: Record<FoundationModuleId, PracticeCard> = {
  "osi-basics": {
    oneLiner: "問題文の用語をL1からL4へ置き直すだけで、見る順番が決まります。",
    title: "層に分けて整理する",
    summary: "VLANはL2、IPはL3、TCP/UDPはL4という軸で読むと、知らない問題でも手が止まりにくくなります。",
    nodes: [
      { label: "L1", note: "ケーブルとリンク" },
      { label: "L2", note: "VLAN と switchport" },
      { label: "L3/L4", note: "IP、gateway、TCP/UDP" }
    ],
    checks: ["どの層の話か言い換える", "下位層から確認する", "止まった層を答えに使う"],
    hint: "VLAN、gateway、DNS が混ざっても、まず層に分けて整理します。"
  },
  "cables-basics": {
    oneLiner: "設定より先にケーブル、リンクランプ、速度交渉を見ます。",
    title: "物理層から切り分ける",
    summary: "急に通信が不安定になったとき、最初に見るのは配線とリンク状態です。",
    nodes: [
      { label: "端末", note: "リンクランプ確認" },
      { label: "ケーブル", note: "差し込みと種別" },
      { label: "スイッチ", note: "speed / duplex" }
    ],
    checks: ["リンクランプを見る", "ケーブル種別を確認する", "speed / duplex mismatch を疑う"],
    hint: "昨日まで使えていたのに突然不安定なら、物理層を先に答えに入れると自然です。"
  },
  "ip-basics": {
    oneLiner: "IP、サブネットマスク、デフォルトゲートウェイの3点セットで見ます。",
    title: "IP設定を並べて見る",
    summary: "IPだけでなく、maskとgatewayまで見て初めて『どこまで届くか』が判断できます。",
    nodes: [
      { label: "IP", note: "端末の住所" },
      { label: "Mask", note: "同じネットワークの範囲" },
      { label: "Gateway", note: "外へ出る出口" }
    ],
    checks: ["IPが妥当か見る", "mask を見る", "gateway が同一セグメントかを見る"],
    hint: "同一LANは通るのに外へ出られないなら、gateway を先に確認します。"
  },
  "subnet-basics": {
    oneLiner: "まず『同じセグメントか別セグメントか』を決めます。",
    title: "届く相手かを判断する",
    summary: "サブネットは計算問題ではなく、直接届くかルータへ送るかを決めるための知識です。",
    nodes: [
      { label: "Host A", note: "IP と mask を並べる" },
      { label: "Host B", note: "同じく比較する" },
      { label: "Router", note: "別セグメントなら必要" }
    ],
    checks: ["ネットワーク部を比べる", "同一か別かを決める", "必要ならルータを見る"],
    hint: "サブネット問題ではまず『同じネットワークか』を言葉にします。"
  },
  "services-basics": {
    oneLiner: "DNS、DHCP、NTP を役割ごとに切り分けると迷いにくくなります。",
    title: "サービスの役割で見る",
    summary: "名前解決、IP配布、時刻同期のどれで止まっているかを決めるのが最初です。",
    nodes: [
      { label: "DNS", note: "名前からIPへ" },
      { label: "DHCP", note: "IPを配る" },
      { label: "NTP", note: "時刻をそろえる" }
    ],
    checks: ["名前解決かどうか", "IP取得かどうか", "時刻同期が必要かどうか"],
    hint: "URLは失敗するがIP直打ちは通るなら、まずDNSを疑います。"
  },
  "ports-protocols-basics": {
    oneLiner: "サービス名とポート番号をセットで覚えると ACL 問題に強くなります。",
    title: "数字を役割に戻す",
    summary: "443 は HTTPS、53 は DNS のように、数字だけでなく意味まで結びつけます。",
    nodes: [
      { label: "サービス", note: "HTTP / DNS / SSH" },
      { label: "ポート", note: "80 / 53 / 22" },
      { label: "制御点", note: "ACL / firewall" }
    ],
    checks: ["数字をサービスへ戻す", "TCP/UDP を見る", "許可か遮断かを考える"],
    hint: "443 や 53 を見たら、ただの数字ではなく役割に置き換えて読みます。"
  },
  "vlan-basics": {
    oneLiner: "VLANはL2で通信の部屋を分ける考え方です。",
    title: "どのVLANに所属するかを見る",
    summary: "端末が正しいVLANへ収容されているかを確認すると、問題の見通しが良くなります。",
    nodes: [
      { label: "端末", note: "どの部屋に入りたいか" },
      { label: "Access Port", note: "1つのVLANに入れる" },
      { label: "SVI / Router", note: "別VLAN間通信の出口" }
    ],
    checks: ["port の所属VLANを見る", "access port を確認する", "別VLANならL3も見る"],
    hint: "特定VLANだけ通信できないなら、まずポート所属を答えに入れます。"
  },
  "switch-port-basics": {
    oneLiner: "端末用はaccess、上流用はtrunk。まず役割を決めます。",
    title: "portの役割で切り分ける",
    summary: "access と trunk を取り違えると、見た目は正しくても通信は通りません。",
    nodes: [
      { label: "端末側", note: "access が基本" },
      { label: "uplink", note: "trunk が基本" },
      { label: "allowed VLAN", note: "必要なVLANが通るか" }
    ],
    checks: ["端末用か uplink か", "mode を確認する", "allowed VLAN を確認する"],
    hint: "スイッチ間通信が怪しいなら、trunk の設定差分を先に見ます。"
  },
  "routing-basics": {
    oneLiner: "別ネットワークへ出る通信は routing の話です。",
    title: "次ホップまで追う",
    summary: "同じLANではなく別の宛先なら、default route や next hop を軸に考えます。",
    nodes: [
      { label: "送信元", note: "どのセグメントから出るか" },
      { label: "Gateway", note: "最初のルータ" },
      { label: "Route", note: "次ホップの道順" }
    ],
    checks: ["同一セグメントか確認", "gateway を確認", "route / next hop を確認"],
    hint: "他拠点だけ行けないなら、routing を答えの中心に置きます。"
  },
  "wireless-basics": {
    oneLiner: "無線は SSID、認証、チャンネル、干渉の順に見ます。",
    title: "見えない原因を順に潰す",
    summary: "Wi-Fiは『つながらない』『遅い』を、認証と電波設計に分けて考えるのがコツです。",
    nodes: [
      { label: "SSID", note: "正しい接続先か" },
      { label: "Security", note: "WPA2 / WPA3" },
      { label: "Channel", note: "干渉の有無" }
    ],
    checks: ["SSID を確認する", "認証方式を確認する", "チャンネル干渉を疑う"],
    hint: "接続はできるが遅いなら、認証よりチャンネルや干渉を疑います。"
  },
  "security-basics": {
    oneLiner: "何を守るか、誰を通すか、どこで止めるかの3つで考えます。",
    title: "守る対象から逆算する",
    summary: "セキュリティは用語暗記より、目的と制御点を整理できることが大切です。",
    nodes: [
      { label: "Asset", note: "守りたい情報や機器" },
      { label: "Identity", note: "誰が使うか" },
      { label: "Control", note: "MFA / segmentation" }
    ],
    checks: ["守る対象を決める", "認証と認可を分ける", "どこで止めるか考える"],
    hint: "来客Wi-Fiを社内LANと分けたいなら、segmentation が自然な答えです。"
  },
  "acl-basics": {
    oneLiner: "ACLは送信元、宛先、プロトコル、permit/deny の順で読みます。",
    title: "順番で読む",
    summary: "ACLは丸暗記ではなく、誰から誰へ何の通信かを言い換えられることが重要です。",
    nodes: [
      { label: "Source", note: "誰から" },
      { label: "Destination", note: "どこへ" },
      { label: "Protocol", note: "何の通信か" }
    ],
    checks: ["送信元と宛先を言葉にする", "必要ならポート番号を添える", "implicit deny を忘れない"],
    hint: "permit / deny を読む前に、まず通信の中身を日本語で言い換えます。"
  },
  "operations-basics": {
    oneLiner: "図面、ログ、監視、変更履歴を見られるだけで問題の解き方が変わります。",
    title: "運用の土台を使って考える",
    summary: "運用は設定の後ろにある支えです。正常時との差分を見る視点が試験でも重要です。",
    nodes: [
      { label: "図面", note: "構成を把握する" },
      { label: "監視", note: "SNMP / log / baseline" },
      { label: "変更", note: "何を変えたか追う" }
    ],
    checks: ["現在構成を把握する", "正常時との差を見る", "変更履歴を確認する"],
    hint: "原因不明の遅延では、いきなり設定変更せず監視データを見る答えが強いです。"
  },
  "troubleshooting-basics": {
    oneLiner: "症状、仮説、確認、修正、再確認の順番を崩さないのが基本です。",
    title: "順番で切り分ける",
    summary: "CompTIAらしく、思いつきではなく手順で原因を狭める流れを身につけます。",
    nodes: [
      { label: "症状", note: "何が起きているか" },
      { label: "仮説", note: "ありそうな原因" },
      { label: "確認", note: "確かめて再確認する" }
    ],
    checks: ["症状を1文で言い換える", "仮説に優先順位を付ける", "変更後に再確認する"],
    hint: "試験では原因を一発で当てるより、最初に何を確認するかを答える方が大事です。"
  }
};

function TagChip({ tag, tone = "default" }: { tag: string; tone?: "default" | "help" }) {
  return (
    <span className={`rounded-full px-3 py-1.5 text-xs ${tone === "help" ? "bg-gold/18 text-ink" : "bg-[#4f8cff]/10 text-[#2f5fbb]"}`}>
      {tag}
    </span>
  );
}

function QuizOption({
  active,
  label,
  body,
  onClick,
  tone = "default"
}: {
  active: boolean;
  label: string;
  body: string;
  onClick: () => void;
  tone?: "default" | "correct" | "wrong";
}) {
  const palette =
    tone === "correct" ? "border-reef bg-reef/10 text-ink" : tone === "wrong" ? "border-rose/25 bg-rose/10 text-ink" : active ? "border-ink bg-ink/8 text-ink" : "border-ink/10 bg-white text-ink/72";

  return (
    <button className={`w-full rounded-[1.2rem] border px-4 py-4 text-left transition ${palette}`} onClick={onClick} type="button">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-sm text-ink">{label}</div>
        <div className="flex-1 text-sm leading-6">{body}</div>
      </div>
    </button>
  );
}

function renderPracticeNodeIcon(label: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("asset") || normalized.includes("control") || normalized.includes("security") || normalized.includes("source") || normalized.includes("destination")) {
    return <Shield size={18} />;
  }
  if (normalized.includes("gateway") || normalized.includes("route")) {
    return <Router size={18} />;
  }
  if (normalized.includes("dns") || normalized.includes("dhcp") || normalized.includes("ntp") || normalized.includes("service")) {
    return <Server size={18} />;
  }
  if (normalized.includes("host") || normalized.includes("ssid") || normalized.includes("ip") || normalized.includes("mask") || normalized.includes("端末")) {
    return <Monitor size={18} />;
  }
  return <Network size={18} />;
}

export function FoundationDetailShell({ foundationId }: FoundationDetailShellProps) {
  if (!isFoundationModuleId(foundationId)) {
    return (
      <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 py-6">
        <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">FOUNDATION</div>
          <h1 className="mt-3 font-display text-[1.8rem] leading-tight text-ink">基礎ページが見つかりません</h1>
          <p className="mt-4 text-sm leading-7 text-ink/68">基礎一覧からもう一度入り直してください。</p>
          <div className="mt-5">
            <Link className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm" href="/foundations">
              <ArrowLeft size={16} />
              基礎一覧へ戻る
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <AuthGate loadingLabel="基礎ページを読み込み中..." loadingNote="学習状況を準備しています。">
      {({ user, profile, signOut }) => (
        <FoundationDetailWorkspace foundationId={foundationId} signOut={signOut} userId={user.id} userLabel={profile?.display_name || user.email?.split("@")[0] || "Learner"} />
      )}
    </AuthGate>
  );
}

function FoundationDetailWorkspace({
  foundationId,
  userId,
  userLabel,
  signOut
}: {
  foundationId: FoundationModuleId;
  userId: string;
  userLabel: string;
  signOut: () => Promise<void>;
}) {
  const lesson = getFoundationModuleById(foundationId);
  const guide = getBeginnerGuide(lesson.id);
  const practice = practiceCards[lesson.id];
  const { mission } = useLearningMission();
  const { progress, completeFoundation } = useFoundationProgress(userId);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<QuizAnswerState>({});
  const isCompleted = Boolean(progress[lesson.id]);
  const showFollowUp = quizAnswer.primaryCorrect === false && Boolean(lesson.reinforcementQuiz);
  const lessonIndex = foundationOrder.indexOf(lesson.id);
  const previousLessonId = lessonIndex > 0 ? foundationOrder[lessonIndex - 1] : null;
  const nextLessonId = lessonIndex >= 0 && lessonIndex < foundationOrder.length - 1 ? foundationOrder[lessonIndex + 1] : null;
  const requiredLessons = getFoundationModules(deriveMissionFoundationIds(mission));
  const remainingRequiredLessons = requiredLessons.filter((item) => item.id !== lesson.id && !progress[item.id]);
  const nextRequiredLesson = remainingRequiredLessons[0] ?? null;
  const allRequiredDone = requiredLessons.every((item) => Boolean(progress[item.id]) || item.id === lesson.id);
  const remainingSteps = remainingRequiredLessons.length + (!isCompleted && requiredLessons.some((item) => item.id === lesson.id) ? 1 : 0);

  useEffect(() => {
    setQuizAnswer({});
  }, [lesson.id]);

  async function finishLesson() {
    completeFoundation(lesson.id);
    await runImpact(ImpactStyle.Light);
  }

  async function handlePrimaryAnswer(optionId: string) {
    const primaryCorrect = optionId === lesson.miniQuiz.correctOptionId;
    setQuizAnswer({ primarySelectedOptionId: optionId, primaryCorrect });
    if (primaryCorrect) {
      await finishLesson();
    }
  }

  async function handleFollowUpAnswer(optionId: string) {
    if (!lesson.reinforcementQuiz) {
      return;
    }
    const followUpCorrect = optionId === lesson.reinforcementQuiz.correctOptionId;
    setQuizAnswer((current) => ({ ...current, followUpSelectedOptionId: optionId, followUpCorrect }));
    if (followUpCorrect) {
      await finishLesson();
    }
  }

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
      <section className="pt-2">
        <div className="flex items-center justify-between gap-3">
          <Link className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm" href="/foundations">
            <ArrowLeft size={15} />
            基礎一覧
          </Link>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-white/70 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm">{userLabel}</div>
            <button
              className="rounded-full border border-white/70 bg-white/80 p-3 text-ink shadow-sm"
              disabled={isSigningOut}
              onClick={() => {
                setIsSigningOut(true);
                void runImpact(ImpactStyle.Light);
                void signOut().finally(() => setIsSigningOut(false));
              }}
              type="button"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <motion.div animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-[2.2rem] border border-white/78 bg-white/72 px-5 py-6 shadow-float backdrop-blur-xl" initial={{ opacity: 0, y: 12 }}>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">{lessonIndex + 1} / {foundationOrder.length}</span>
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">{lesson.shortLabel}</span>
            <span className={`rounded-full px-3 py-1.5 text-sm shadow-sm ${isCompleted ? "bg-reef/12 text-ink" : "bg-gold/18 text-ink"}`}>{isCompleted ? "完了済み" : "学習中"}</span>
          </div>
          <h1 className="mt-4 font-display text-[2.15rem] leading-[0.98] tracking-tight text-ink">{lesson.title}</h1>
          <p className="mt-4 text-sm leading-7 text-ink/68">{lesson.summary}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {lesson.examCoverageTags.map((tag) => <TagChip key={tag} tag={tag} />)}
            {lesson.helpTags.map((tag) => <TagChip key={tag} tag={tag} tone="help" />)}
          </div>
          <div className="mt-5">
            <Link className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm" href={`/foundations/${lesson.id}/reading`}>
              <BookOpenText size={16} />
              読み物で詳しく学ぶ
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-gold/20 p-3 text-ink"><Sparkles size={18} /></div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">START HERE</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">まずはここから</div>
          </div>
        </div>
        <div className="mt-4 rounded-[1.4rem] border border-gold/25 bg-gold/12 px-4 py-4">
          <div className="font-display text-[1.15rem] leading-tight text-ink">{guide.title}</div>
          <p className="mt-3 text-sm leading-7 text-ink/76">{guide.promise}</p>
        </div>
        <div className="mt-4 rounded-[1.4rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{guide.analogyTitle}</div>
          <p className="mt-2 text-sm leading-7 text-ink/76">{guide.analogyBody}</p>
        </div>
        <div className="mt-4 grid gap-3">
          {guide.firstLookSteps.map((step, index) => (
            <div key={step} className="flex items-start gap-3 rounded-[1.15rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs text-white">{index + 1}</div>
              <p className="text-sm leading-6 text-ink/76">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-ink/5 p-3 text-ink"><Target size={18} /></div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">IN PRACTICE</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">現場ではこう確認する</div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-7 text-ink/76">{practice.oneLiner}</p>
        <div className="mt-4 rounded-[1.4rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
          <div className="font-display text-[1.15rem] leading-tight text-ink">{practice.title}</div>
          <p className="mt-3 text-sm leading-7 text-ink/74">{practice.summary}</p>
        </div>
        <div className="mt-4 grid gap-3">
          {practice.nodes.map((node) => (
            <div key={`${node.label}-${node.note}`} className="flex items-start gap-3 rounded-[1.2rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
              <div className="rounded-full bg-ink/5 p-2 text-ink">{renderPracticeNodeIcon(node.label)}</div>
              <div>
                <div className="font-display text-[1rem] text-ink">{node.label}</div>
                <p className="mt-1 text-sm leading-6 text-ink/74">{node.note}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-[1.4rem] border border-ink/8 bg-[#f6f7fb] px-4 py-4">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">問題での答え方</div>
          <div className="mt-3 grid gap-3">
            {practice.checks.map((check, index) => (
              <div key={check} className="flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs text-ink shadow-sm">{index + 1}</div>
                <p className="text-sm leading-6 text-ink/76">{check}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-7 text-ink/76">{practice.hint}</p>
        </div>
        <div className="mt-4 grid gap-3">
          {guide.terms.map((entry) => (
            <div key={entry.term} className="rounded-[1.15rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
              <div className="font-display text-[1rem] text-ink">{entry.term}</div>
              <p className="mt-1 text-sm leading-6 text-ink/74">{entry.plain}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">MINI QUIZ</div>
        <h2 className="mt-2 font-display text-[1.45rem] leading-tight text-ink">理解チェック</h2>
        <div className="mt-4 rounded-[1.4rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
          <div className="font-display text-[1.1rem] leading-tight text-ink">{lesson.miniQuiz.prompt}</div>
          <div className="mt-4 grid gap-3">
            {lesson.miniQuiz.options.map((option) => {
              const selected = quizAnswer.primarySelectedOptionId === option.id;
              const tone = quizAnswer.primarySelectedOptionId === undefined ? "default" : option.id === lesson.miniQuiz.correctOptionId ? "correct" : selected ? "wrong" : "default";
              return (
                <QuizOption
                  key={option.id}
                  active={selected}
                  body={option.body}
                  label={option.label}
                  onClick={() => {
                    if (!quizAnswer.primarySelectedOptionId) {
                      void handlePrimaryAnswer(option.id);
                    }
                  }}
                  tone={tone}
                />
              );
            })}
          </div>
          {quizAnswer.primarySelectedOptionId ? (
            <div className={`mt-4 rounded-[1.15rem] px-4 py-4 text-sm leading-7 ${quizAnswer.primaryCorrect ? "bg-reef/10 text-ink" : "bg-rose/10 text-ink"}`}>
              {lesson.miniQuiz.explanation}
            </div>
          ) : null}
        </div>

        {showFollowUp && lesson.reinforcementQuiz ? (
          <div className="mt-4 rounded-[1.4rem] border border-gold/25 bg-gold/12 px-4 py-4">
            <div className="font-display text-[1.05rem] text-ink">もう1問だけ補強する</div>
            <div className="mt-3 rounded-[1.15rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
              <div className="font-display text-[1rem] leading-tight text-ink">{lesson.reinforcementQuiz.prompt}</div>
              <div className="mt-4 grid gap-3">
                {lesson.reinforcementQuiz.options.map((option) => {
                  const selected = quizAnswer.followUpSelectedOptionId === option.id;
                  const tone = quizAnswer.followUpSelectedOptionId === undefined ? "default" : option.id === lesson.reinforcementQuiz?.correctOptionId ? "correct" : selected ? "wrong" : "default";
                  return (
                    <QuizOption
                      key={option.id}
                      active={selected}
                      body={option.body}
                      label={option.label}
                      onClick={() => {
                        if (!quizAnswer.followUpSelectedOptionId) {
                          void handleFollowUpAnswer(option.id);
                        }
                      }}
                      tone={tone}
                    />
                  );
                })}
              </div>
              {quizAnswer.followUpSelectedOptionId ? (
                <div className={`mt-4 rounded-[1.15rem] px-4 py-4 text-sm leading-7 ${quizAnswer.followUpCorrect ? "bg-reef/10 text-ink" : "bg-rose/10 text-ink"}`}>
                  {lesson.reinforcementQuiz.explanation}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {isCompleted ? (
          <div className="mt-4 rounded-[1.15rem] bg-reef/10 px-4 py-4 text-sm leading-7 text-ink">
            この基礎は完了済みです。次へ進むか、読み物へ戻って復習できます。
          </div>
        ) : null}

        {(quizAnswer.primarySelectedOptionId || quizAnswer.followUpSelectedOptionId) && !isCompleted ? (
          <button className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm" onClick={() => setQuizAnswer({})} type="button">
            <CheckCircle2 size={16} />
            もう一度解く
          </button>
        ) : null}
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">NEXT STEP</div>
        <h2 className="mt-2 font-display text-[1.45rem] leading-tight text-ink">次に進む道筋</h2>
        <div className="mt-4 rounded-[1.4rem] border border-ink/8 bg-white px-4 py-4 shadow-sm">
          <div className="font-display text-[1.1rem] text-ink">次のミッション: {mission.title}</div>
          <p className="mt-2 text-sm leading-7 text-ink/74">
            {allRequiredDone ? "必要な基礎はそろっています。このまま実践問題に進めます。" : `問題まであと ${remainingSteps} ステップです。`}
          </p>
        </div>
        {nextRequiredLesson ? (
          <Link className="mt-4 flex items-center justify-between rounded-[1.2rem] border border-gold/25 bg-gold/12 px-4 py-4 shadow-sm" href={`/foundations/${nextRequiredLesson.id}`}>
            <div>
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">NEXT REQUIRED</div>
              <div className="mt-1 font-display text-[1.05rem] text-ink">{nextRequiredLesson.title}</div>
            </div>
            <ArrowRight size={18} />
          </Link>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link className="flex items-center justify-between rounded-[1.2rem] border border-ink/10 bg-white px-4 py-4 shadow-sm" href={allRequiredDone ? "/learn" : `/foundations/${(nextRequiredLesson ?? lesson).id}`}>
            <div>
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{allRequiredDone ? "READY" : "CONTINUE"}</div>
              <div className="mt-1 font-display text-[1.05rem] text-ink">{allRequiredDone ? "実践問題へ進む" : "次の基礎へ進む"}</div>
            </div>
            <ArrowRight size={18} />
          </Link>
          <Link className="flex items-center justify-between rounded-[1.2rem] border border-ink/10 bg-white px-4 py-4 shadow-sm" href={`/foundations/${lesson.id}/reading`}>
            <div>
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">READING</div>
              <div className="mt-1 font-display text-[1.05rem] text-ink">読み物へ戻る</div>
            </div>
            <BookOpenText size={18} />
          </Link>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          {previousLessonId ? (
            <Link className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm" href={`/foundations/${previousLessonId}`}>
              <ArrowLeft size={16} />
              前へ
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/8 bg-white/60 px-4 py-3 text-sm text-ink/40 shadow-sm">
              <ArrowLeft size={16} />
              最初の基礎
            </span>
          )}
          {nextLessonId ? (
            <Link className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-ink px-4 py-3 text-sm text-white shadow-sm" href={`/foundations/${nextLessonId}`}>
              次へ
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-ink px-4 py-3 text-sm text-white shadow-sm" href="/learn">
              学習へ
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>

      <AppTabBar />
    </main>
  );
}
