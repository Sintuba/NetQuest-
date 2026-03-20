import type {
  Domain,
  ExamVersion,
  Objective,
  StudyNote,
  Topic,
  TopicAnalysis,
  TopicQuestion
} from "@/domain/exam/types";
import type { TopicProgress } from "@/domain/progress/types";
import {
  examVersion as baseExamVersion,
  domains as baseDomains,
  objectives as baseObjectives,
  questionsByTopicId as baseQuestionsByTopicId,
  studyNotesByTopicId as baseStudyNotesByTopicId,
  topicProgressById as baseTopicProgressById,
  topics as baseTopics
} from "@/lib/mock-data/network-plus";

function createStudyNote(oneLiner: string, keyPoints: string[], practicalExample: string, supplemental: string): StudyNote {
  return { oneLiner, keyPoints, practicalExample, supplemental };
}

function createQuestion(
  question: string,
  choices: string[],
  correctAnswer: string,
  hint: string,
  explanation: string,
  incorrectReasons: string[],
  relatedTerms: string[]
): TopicQuestion {
  return { question, choices, correctAnswer, hint, explanation, incorrectReasons, relatedTerms };
}

function createAnalysis(correctRate: number, weakKeywords: string[], nextStep: string): TopicAnalysis {
  return { correctRate, weakKeywords, nextStep };
}

export const examVersion: ExamVersion = baseExamVersion;
export const domains: Domain[] = baseDomains;

const extraTopics: Topic[] = [
  {
    id: "topic-packet-flow",
    domainId: "domain-network-concepts",
    code: "1.3",
    name: "Packet flow overview",
    summary: "データは小さく分けられて順番に運ばれ、目的地で元に戻る流れを理解する。"
  },
  {
    id: "topic-arp",
    domainId: "domain-network-concepts",
    code: "1.4",
    name: "ARP basics",
    summary: "IPで決めた相手を、実際に送れるMACへ変換する仕組みを理解する。"
  },
  {
    id: "topic-default-gateway",
    domainId: "domain-network-concepts",
    code: "1.5",
    name: "Default gateway",
    summary: "別ネットワークに送るときの出口を理解する。"
  },
  {
    id: "topic-nat",
    domainId: "domain-network-concepts",
    code: "1.6",
    name: "NAT and PAT",
    summary: "内部IPを外部用IPに変換して通信する仕組みを理解する。"
  },
  {
    id: "topic-dns-basic",
    domainId: "domain-network-concepts",
    code: "1.7",
    name: "DNS basics",
    summary: "名前をIPに変換して通信を始める仕組みを理解する。"
  },
  {
    id: "topic-dhcp-basic",
    domainId: "domain-network-concepts",
    code: "1.8",
    name: "DHCP basics",
    summary: "ネットワーク接続時に必要な設定を自動配布する仕組みを理解する。"
  },
  {
    id: "topic-port-number",
    domainId: "domain-network-concepts",
    code: "1.9",
    name: "Port numbers",
    summary: "同じ機器内でどのサービスへ渡すかを識別する番号を理解する。"
  }
];

export const topics: Topic[] = [...baseTopics, ...extraTopics];

const extraObjectives: Objective[] = [
  { id: "obj-packet-flow", topicId: "topic-packet-flow", code: "1.3.a", description: "Explain packet flow from sender to receiver", keywords: ["packet", "router", "switch"] },
  { id: "obj-arp", topicId: "topic-arp", code: "1.4.a", description: "Resolve MAC address from IP on a LAN", keywords: ["ARP", "MAC address", "broadcast"] },
  { id: "obj-default-gateway", topicId: "topic-default-gateway", code: "1.5.a", description: "Use default gateway for off-network traffic", keywords: ["default gateway", "router", "off-network"] },
  { id: "obj-nat", topicId: "topic-nat", code: "1.6.a", description: "Translate private to public addresses with NAT/PAT", keywords: ["NAT", "PAT", "private IP"] },
  { id: "obj-dns-basic", topicId: "topic-dns-basic", code: "1.7.a", description: "Resolve domain names to IP addresses", keywords: ["DNS", "name resolution", "IP address"] },
  { id: "obj-dhcp-basic", topicId: "topic-dhcp-basic", code: "1.8.a", description: "Assign network settings with DHCP", keywords: ["DHCP", "lease", "DORA"] },
  { id: "obj-port-number", topicId: "topic-port-number", code: "1.9.a", description: "Identify services with port numbers", keywords: ["port", "TCP", "UDP"] }
];

export const objectives: Objective[] = [...baseObjectives, ...extraObjectives];

const extraStudyNotes: Record<string, StudyNote> = {
  "topic-packet-flow": createStudyNote(
    "データは小さく分けられて順番に運ばれ、目的地で元に戻る流れを理解する。",
    [
      "パケットは分割された小さなデータのかたまり。",
      "同じネットワークはスイッチ経由で直接送る。",
      "別ネットワークはルーターを経由して送る。",
      "目的地でパケットを元のデータに戻す。"
    ],
    "Webサイトを開くと、データがパケットに分かれて複数の機器を通り、サーバーに届いて戻ってくる。",
    "前提: IPアドレスで宛先を決め、スイッチ/ルーターが中継する。"
  ),
  "topic-arp": createStudyNote(
    "IPで決めた相手を、実際に送れるMACへ変換する仕組みを理解する。",
    [
      "IPは相手を指定する番号、MACは機器の固有番号。",
      "ARPはIPからMACを調べる仕組み。",
      "ARPリクエストは同一ネットワーク内へ一斉送信。",
      "ARPテーブルに一時保存される。"
    ],
    "192.168.1.10に送りたいがMACが分からないので、ARPで聞いてMACを取得して送る。",
    "用語: ブロードキャスト=同一ネットワークの全員に送る。"
  ),
  "topic-default-gateway": createStudyNote(
    "別ネットワークに送るときの出口を理解する。",
    [
      "同じネットワークなら直接送れる。",
      "別ネットワークはデフォルトゲートウェイに送る。",
      "ゲートウェイは通常ルーターのIPアドレス。",
      "送信時にARPでゲートウェイのMACを調べる。"
    ],
    "家庭のPCは外部サイトへ直接送れないので、まず家庭用ルーターへ送る。",
    "判断の基本: 同じネットワーク=直接、違う=ゲートウェイ。"
  ),
  "topic-nat": createStudyNote(
    "内部IPを外部用IPに変換して通信する仕組みを理解する。",
    [
      "プライベートIPは内部用、グローバルIPは外部用。",
      "NATは内部IPを外部IPに変換する。",
      "戻り通信は元の内部IPに戻す。",
      "PATはポート番号で複数端末を区別する。"
    ],
    "家庭の複数端末が同じ外部IPでインターネットに出られるのはNAT/PATのおかげ。",
    "用語: グローバルIP=外部で使える住所、プライベートIP=内部だけの住所。"
  ),
  "topic-dns-basic": createStudyNote(
    "名前をIPに変換して通信を始める仕組みを理解する。",
    [
      "DNSはドメイン名をIPに変換する。",
      "人は名前、機械はIPを使う。",
      "DNSサーバに問い合わせてIPを受け取る。",
      "通信はIPアドレスで行われる。"
    ],
    "google.comを入力するとDNSがIPを返し、そのIPへ通信が始まる。",
    "用語: ドメイン名=人が読む名前、IP=通信に使う番号。"
  ),
  "topic-dhcp-basic": createStudyNote(
    "ネットワーク接続時に必要な設定を自動配布する仕組みを理解する。",
    [
      "DHCPはIPやゲートウェイ、DNSを自動配布する。",
      "DORA（Discover/Offer/Request/Acknowledge）でやり取りする。",
      "リース期間があり、自動で更新される。",
      "手動設定よりミスが少ない。"
    ],
    "Wi-Fiに接続すると自動でIPやDNSが設定される。",
    "用語: リース=一定期間の貸し出し。"
  ),
  "topic-port-number": createStudyNote(
    "同じ機器内でどのサービスへ渡すかを識別する番号を理解する。",
    [
      "IPは機器を示し、ポートはサービスを示す。",
      "通信はIP+ポートで特定する。",
      "TCPとUDPは別の通信として扱う。",
      "よく使う番号（80, 443, 53など）がある。"
    ],
    "192.168.1.10:80はWeb、192.168.1.10:443は暗号化Web。",
    "用語: ポート番号=サービスの入口番号。"
  )
};

const extraQuestions: Record<string, TopicQuestion> = {
  "topic-packet-flow": createQuestion(
    "Webページを開くときに行われる流れとして最も適切なのはどれか。",
    ["データをパケットに分けて送る", "最初から1つの大きなデータで送る", "IPを使わずMACだけで送る", "送信前に全端末へ暗号化を配る"],
    "データをパケットに分けて送る",
    "通信は小さなパケットに分割して送ることが基本。",
    "パケットに分けることで効率よく再送でき、ルーターやスイッチで中継できるため。",
    ["大きなデータのまま送ると失敗時の影響が大きい。", "IPは通信の基本。", "暗号化配布とは無関係。"],
    ["packet", "router", "switch"]
  ),
  "topic-arp": createQuestion(
    "同一ネットワーク内で相手のMACアドレスを調べる仕組みはどれか。",
    ["ARP", "DNS", "NAT", "DHCP"],
    "ARP",
    "ARPはIPからMACを調べる仕組み。",
    "ARPは同一ネットワークでIP→MACを解決するために使う。",
    ["DNSは名前解決。", "NATはアドレス変換。", "DHCPは自動配布。"],
    ["ARP", "MAC address", "broadcast"]
  ),
  "topic-default-gateway": createQuestion(
    "別ネットワークに通信するとき、最初に送る相手として最も適切なのはどれか。",
    ["デフォルトゲートウェイ", "スイッチ", "DNSサーバ", "DHCPサーバ"],
    "デフォルトゲートウェイ",
    "別ネットワークへの出口がデフォルトゲートウェイ。",
    "同じネットワークなら直接送れるが、別ネットワークはゲートウェイへ送る必要がある。",
    ["スイッチは同一ネットワーク内の転送。", "DNS/DHCPは別役割。"],
    ["default gateway", "router", "off-network"]
  ),
  "topic-nat": createQuestion(
    "複数端末が1つの外部IPで通信できる仕組みとして最も適切なのはどれか。",
    ["NAT/PAT", "DNS", "ARP", "VLAN"],
    "NAT/PAT",
    "NATとPATは内部IPを外部IPに変換し、ポートで区別する。",
    "NATはIP変換、PATはポートで区別して複数端末を扱う。",
    ["DNSは名前解決。", "ARPはIP→MAC。", "VLANは分割。"],
    ["NAT", "PAT", "private IP"]
  ),
  "topic-dns-basic": createQuestion(
    "ドメイン名をIPアドレスに変換する仕組みはどれか。",
    ["DNS", "DHCP", "ARP", "NAT"],
    "DNS",
    "DNSは名前をIPに変換する仕組み。",
    "通信はIPで行うため、名前をIPに変えるDNSが必要。",
    ["DHCPは自動配布。", "ARPはIP→MAC。", "NATはIP変換。"],
    ["DNS", "name resolution", "IP address"]
  ),
  "topic-dhcp-basic": createQuestion(
    "Wi-Fiに接続したときにIPやゲートウェイが自動で入る仕組みはどれか。",
    ["DHCP", "DNS", "NAT", "ARP"],
    "DHCP",
    "DHCPはIPやゲートウェイを自動配布する。",
    "DHCPはDORAの流れで設定を配布し、手動設定を不要にする。",
    ["DNSは名前解決。", "NATはアドレス変換。", "ARPはIP→MAC。"],
    ["DHCP", "lease", "DORA"]
  ),
  "topic-port-number": createQuestion(
    "同じIP内でWebとメールなど複数サービスを区別するために使うのはどれか。",
    ["ポート番号", "サブネットマスク", "DNSレコード", "MACアドレス"],
    "ポート番号",
    "ポート番号は同一機器内のサービス識別に使う。",
    "IPは機器を示し、ポートはその機器内のサービスを示す。",
    ["サブネットマスクは範囲。", "DNSレコードは名前解決。", "MACは機器識別。"],
    ["port", "TCP", "UDP"]
  )
};

export const studyNotesByTopicId: Record<string, StudyNote> = {
  ...baseStudyNotesByTopicId,
  ...extraStudyNotes
};

export const questionsByTopicId: Record<string, TopicQuestion> = {
  ...baseQuestionsByTopicId,
  ...extraQuestions
};

export const topicProgressById: Record<string, TopicProgress> = {
  ...baseTopicProgressById,
  "topic-packet-flow": { topicId: "topic-packet-flow", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["packet", "router"], nextAction: "データが分割されて運ばれる流れを一度図にして確認する。" },
  "topic-arp": { topicId: "topic-arp", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["MAC address", "broadcast"], nextAction: "IPからMACを調べる流れを1回声に出して説明する。" },
  "topic-default-gateway": { topicId: "topic-default-gateway", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["gateway", "off-network"], nextAction: "同一/異なるネットワークでの動きを整理する。" },
  "topic-nat": { topicId: "topic-nat", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["NAT", "PAT"], nextAction: "内部IPと外部IPの関係を図で整理する。" },
  "topic-dns-basic": { topicId: "topic-dns-basic", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["DNS", "cache"], nextAction: "名前解決の流れを1回書き出す。" },
  "topic-dhcp-basic": { topicId: "topic-dhcp-basic", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["DORA", "lease"], nextAction: "DORAの流れを簡単に説明できるようにする。" },
  "topic-port-number": { topicId: "topic-port-number", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["port", "service"], nextAction: "IPとポートの役割をセットで覚える。" }
};

export const analysesByTopicId: Record<string, TopicAnalysis> = Object.fromEntries(
  Object.values(topicProgressById).map((progress) => [
    progress.topicId,
    createAnalysis(progress.correctRate, progress.weakKeywords, progress.nextAction)
  ])
) as Record<string, TopicAnalysis>;
