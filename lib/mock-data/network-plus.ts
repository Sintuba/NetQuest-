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

export const examVersion: ExamVersion = {
  id: "exam-network-plus-n10-009",
  code: "N10-009",
  title: "CompTIA Network+"
};

export const domains: Domain[] = [
  {
    id: "domain-network-concepts",
    examVersionId: examVersion.id,
    code: "1.0",
    name: "Network Concepts",
    description: "OSI/TCP-IP、アドレッシング、ルーティングの基礎を整理する。",
    weight: 23
  },
  {
    id: "domain-network-implementation",
    examVersionId: examVersion.id,
    code: "2.0",
    name: "Network Implementation",
    description: "スイッチ、無線、クラウド接続など構成要素の実装観点を学ぶ。",
    weight: 19
  },
  {
    id: "domain-network-operations",
    examVersionId: examVersion.id,
    code: "3.0",
    name: "Network Operations",
    description: "監視、可用性、変更管理、ドキュメント運用を押さえる。",
    weight: 17
  },
  {
    id: "domain-network-security",
    examVersionId: examVersion.id,
    code: "4.0",
    name: "Network Security",
    description: "セグメンテーション、認証、脅威対策を試験範囲に沿って学ぶ。",
    weight: 20
  },
  {
    id: "domain-network-troubleshooting",
    examVersionId: examVersion.id,
    code: "5.0",
    name: "Network Troubleshooting",
    description: "原因切り分けと手順化を中心に、現場対応の型を身につける。",
    weight: 21
  }
];

export const topics: Topic[] = [
  {
    id: "topic-subnetting",
    domainId: "domain-network-concepts",
    code: "1.1",
    name: "IPv4 subnetting and CIDR",
    summary: "ホスト数とネットワーク数の考え方を、マスク長から逆算して判断できるようにする。"
  },
  {
    id: "topic-routing",
    domainId: "domain-network-concepts",
    code: "1.2",
    name: "Routing fundamentals",
    summary: "スタティック、ダイナミック、デフォルトルートの役割を区別する。"
  },
  {
    id: "topic-switching",
    domainId: "domain-network-implementation",
    code: "2.1",
    name: "Switching and VLAN design",
    summary: "アクセスポート、トランク、VLAN分割の基本を理解する。"
  },
  {
    id: "topic-wireless",
    domainId: "domain-network-implementation",
    code: "2.2",
    name: "Wireless standards and deployment",
    summary: "SSID、チャネル、周波数帯と干渉の関係を整理する。"
  },
  {
    id: "topic-monitoring",
    domainId: "domain-network-operations",
    code: "3.1",
    name: "Monitoring and alerting",
    summary: "SNMP、syslog、flow情報を用途別に使い分ける。"
  },
  {
    id: "topic-documentation",
    domainId: "domain-network-operations",
    code: "3.2",
    name: "Documentation and change control",
    summary: "運用の再現性を高めるために必要な記録と承認の流れを押さえる。"
  },
  {
    id: "topic-access-control",
    domainId: "domain-network-security",
    code: "4.1",
    name: "Access control and segmentation",
    summary: "ACL、802.1X、VLANでアクセス範囲を狭める考え方を学ぶ。"
  },
  {
    id: "topic-hardening",
    domainId: "domain-network-security",
    code: "4.2",
    name: "Device hardening",
    summary: "不要サービス停止、管理経路保護、設定バックアップを実務目線で整理する。"
  },
  {
    id: "topic-physical",
    domainId: "domain-network-troubleshooting",
    code: "5.1",
    name: "Physical troubleshooting",
    summary: "レイヤ1起点で、電源、ケーブル、インターフェース状態を順に確認する。"
  },
  {
    id: "topic-dns-dhcp",
    domainId: "domain-network-troubleshooting",
    code: "5.2",
    name: "DNS and DHCP troubleshooting",
    summary: "名前解決とIP割り当てを分離して切り分ける。"
  }
];

export const objectives: Objective[] = [
  { id: "obj-subnet-mask", topicId: "topic-subnetting", code: "1.1.a", description: "CIDR notation and subnet mask conversion", keywords: ["CIDR", "subnet mask", "host bits"] },
  { id: "obj-subnet-hosts", topicId: "topic-subnetting", code: "1.1.b", description: "Calculate available hosts per subnet", keywords: ["usable hosts", "broadcast", "network ID"] },
  { id: "obj-routing-types", topicId: "topic-routing", code: "1.2.a", description: "Compare static, dynamic, and default routes", keywords: ["static route", "dynamic routing", "default route"] },
  { id: "obj-routing-metrics", topicId: "topic-routing", code: "1.2.b", description: "Interpret route selection metrics", keywords: ["metric", "administrative distance", "cost"] },
  { id: "obj-vlan-purpose", topicId: "topic-switching", code: "2.1.a", description: "Explain VLAN purpose and segmentation", keywords: ["VLAN", "broadcast domain", "segmentation"] },
  { id: "obj-trunking", topicId: "topic-switching", code: "2.1.b", description: "Configure access and trunk links conceptually", keywords: ["802.1Q", "access port", "trunk port"] },
  { id: "obj-wireless-band", topicId: "topic-wireless", code: "2.2.a", description: "Compare 2.4GHz, 5GHz, and 6GHz use cases", keywords: ["2.4GHz", "5GHz", "6GHz"] },
  { id: "obj-wireless-security", topicId: "topic-wireless", code: "2.2.b", description: "Select secure wireless deployment settings", keywords: ["WPA3", "SSID", "channel planning"] },
  { id: "obj-snmp-syslog", topicId: "topic-monitoring", code: "3.1.a", description: "Use telemetry data for incident detection", keywords: ["SNMP", "syslog", "NetFlow"] },
  { id: "obj-baselines", topicId: "topic-monitoring", code: "3.1.b", description: "Differentiate normal baseline from anomaly", keywords: ["baseline", "threshold", "alert"] },
  { id: "obj-change-control", topicId: "topic-documentation", code: "3.2.a", description: "Follow change management flow", keywords: ["change control", "approval", "rollback"] },
  { id: "obj-topology-docs", topicId: "topic-documentation", code: "3.2.b", description: "Maintain diagrams and inventories", keywords: ["topology diagram", "asset inventory", "labeling"] },
  { id: "obj-acl", topicId: "topic-access-control", code: "4.1.a", description: "Use ACLs to restrict traffic", keywords: ["ACL", "deny", "permit"] },
  { id: "obj-8021x", topicId: "topic-access-control", code: "4.1.b", description: "Apply port-based access control", keywords: ["802.1X", "NAC", "RADIUS"] },
  { id: "obj-hardening-services", topicId: "topic-hardening", code: "4.2.a", description: "Disable unnecessary services and protocols", keywords: ["hardening", "unused services", "management plane"] },
  { id: "obj-backup", topicId: "topic-hardening", code: "4.2.b", description: "Protect and back up configurations", keywords: ["config backup", "secure management", "AAA"] },
  { id: "obj-cable-check", topicId: "topic-physical", code: "5.1.a", description: "Inspect interface lights, speed, and duplex", keywords: ["link light", "speed", "duplex mismatch"] },
  { id: "obj-layer1-flow", topicId: "topic-physical", code: "5.1.b", description: "Follow a structured Layer 1 troubleshooting flow", keywords: ["layer 1", "cable tester", "physical path"] },
  { id: "obj-dns-tools", topicId: "topic-dns-dhcp", code: "5.2.a", description: "Validate DNS records and resolution path", keywords: ["DNS", "nslookup", "record"] },
  { id: "obj-dhcp-scope", topicId: "topic-dns-dhcp", code: "5.2.b", description: "Diagnose DHCP scope and lease issues", keywords: ["DHCP", "scope", "lease"] }
];

export const topicProgressById: Record<string, TopicProgress> = {
  "topic-subnetting": { topicId: "topic-subnetting", status: "review_needed", completionRate: 64, correctRate: 58, weakKeywords: ["usable hosts", "broadcast"], nextAction: "サブネット計算を 3 問続けて手計算で解き、CIDR と利用可能ホスト数の変換を固定化する。" },
  "topic-routing": { topicId: "topic-routing", status: "in_progress", completionRate: 48, correctRate: 70, weakKeywords: ["metric", "default route"], nextAction: "静的ルートとダイナミックルートの使い分けを図で整理する。" },
  "topic-switching": { topicId: "topic-switching", status: "completed", completionRate: 100, correctRate: 88, weakKeywords: ["native VLAN"], nextAction: "トランク設定の落とし穴だけ短く復習する。" },
  "topic-wireless": { topicId: "topic-wireless", status: "in_progress", completionRate: 52, correctRate: 73, weakKeywords: ["channel overlap", "WPA3"], nextAction: "周波数帯とチャネル計画の違いを比較する。" },
  "topic-monitoring": { topicId: "topic-monitoring", status: "in_progress", completionRate: 44, correctRate: 69, weakKeywords: ["baseline", "telemetry"], nextAction: "監視データの用途を表で整理する。" },
  "topic-documentation": { topicId: "topic-documentation", status: "not_started", completionRate: 0, correctRate: 0, weakKeywords: ["rollback plan"], nextAction: "変更管理の流れを読み、用語を先に押さえる。" },
  "topic-access-control": { topicId: "topic-access-control", status: "review_needed", completionRate: 61, correctRate: 55, weakKeywords: ["802.1X", "RADIUS"], nextAction: "認証フローを順番で説明できるか確認する。" },
  "topic-hardening": { topicId: "topic-hardening", status: "in_progress", completionRate: 39, correctRate: 66, weakKeywords: ["AAA", "management plane"], nextAction: "管理プレーン防御の設定例を読み直す。" },
  "topic-physical": { topicId: "topic-physical", status: "completed", completionRate: 100, correctRate: 91, weakKeywords: ["duplex mismatch"], nextAction: "インターフェース障害の兆候を 1 回だけ確認する。" },
  "topic-dns-dhcp": { topicId: "topic-dns-dhcp", status: "in_progress", completionRate: 57, correctRate: 62, weakKeywords: ["DHCP scope", "DNS cache"], nextAction: "名前解決とアドレス配布の切り分け順を声に出して確認する。" }
};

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

export const studyNotesByTopicId: Record<string, StudyNote> = {
  "topic-subnetting": createStudyNote(
    "サブネットは、必要ホスト数に対して何ビット残すかを決める作業です。",
    ["CIDR はネットワーク部の長さを示す。", "利用可能ホスト数は 2^n - 2 で考える。", "ネットワーク ID とブロードキャストは端点になる。", "問題は 1 ステップずつ二進数で確認すると崩れにくい。"],
    "支店ごとに /27 を割り当て、各拠点で 30 台前後の端末を収容する設計を考える。",
    "慣れるまでは /24, /25, /26, /27 の利用可能ホスト数を暗記し、途中計算を減らす。"
  ),
  "topic-routing": createStudyNote(
    "ルーティングは、宛先に対してどの経路が最も適切かを選ぶ判断です。",
    ["スタティックルートは明示的で小規模向き。", "ダイナミックルートは変更追従に強い。", "デフォルトルートは未知の宛先をまとめて外へ送る。", "メトリックが低い経路が優先される。"],
    "小規模拠点はスタティック、本社やコア側はダイナミックルーティングで吸収する。",
    "Administrative distance と protocol metric は混同しやすいので分けて覚える。"
  ),
  "topic-switching": createStudyNote(
    "VLAN は 1 台のスイッチ内で論理的な分離を作り、ブロードキャスト範囲を分けます。",
    ["アクセスポートは単一 VLAN に属する。", "トランクは複数 VLAN をタグ付きで運ぶ。", "VLAN 分割で部門ごとの通信範囲を縮める。", "ネイティブ VLAN の扱いを曖昧にしない。"],
    "総務 VLAN と開発 VLAN を分け、L3 スイッチやルータで必要な通信のみ許可する。",
    "802.1Q タグは試験で頻出なので、access と trunk の違いとセットで整理する。"
  ),
  "topic-wireless": createStudyNote(
    "無線設計は、速度だけでなく干渉と到達範囲のバランスで考えます。",
    ["2.4GHz は届きやすいが混雑しやすい。", "5GHz は速度とチャネルの自由度が高い。", "6GHz は高速だが対応端末と到達範囲を確認する。", "SSID とセキュリティ設定は設計初期に決める。"],
    "会議室は 5GHz を優先し、古い端末が残るエリアだけ 2.4GHz を補助で使う。",
    "チャネル重複は体感不調として現れやすいので、試験でも実務でも重要。"
  ),
  "topic-monitoring": createStudyNote(
    "監視の目的は『見える化』ではなく、異常を早く気づいて対応につなげることです。",
    ["SNMP は状態監視に向く。", "syslog はイベント履歴を集める。", "フロー情報は通信傾向の分析に向く。", "平常時のベースラインがないと異常判定がぶれる。"],
    "帯域逼迫時に、SNMP の使用率と NetFlow の送信元を照合して原因端末を絞る。",
    "監視項目は増やしすぎず、通知後に動ける指標を優先する。"
  ),
  "topic-documentation": createStudyNote(
    "ドキュメントは作業後の記録ではなく、変更前後の安全性を支える仕組みです。",
    ["変更申請には目的・影響・戻し方を書く。", "トポロジ図は更新されて初めて価値がある。", "ラベルと資産台帳は障害対応を速くする。", "承認フローを省くと属人化が進む。"],
    "夜間メンテ前に、対象機器・影響範囲・ロールバック手順を 1 枚で共有する。",
    "試験では change management と documentation を別物ではなく連続した流れで捉える。"
  ),
  "topic-access-control": createStudyNote(
    "アクセス制御は『入ってよい通信だけを通す』発想で設計します。",
    ["ACL は通信の許可・拒否を定義する。", "VLAN 分割で到達範囲を最初から狭くする。", "802.1X は接続前に認証を行う。", "RADIUS は認証情報の集中管理に使う。"],
    "来訪者 SSID を業務 VLAN と分離し、社内ネットワークへは ACL で到達させない。",
    "認証・認可・アカウンティングの AAA は管理プレーン保護でも頻出。"
  ),
  "topic-hardening": createStudyNote(
    "ハードニングは新しい機能を足すことではなく、不要な露出を減らす作業です。",
    ["使わないサービスは停止する。", "管理アクセスは SSH や HTTPS に限定する。", "設定バックアップは変更前後で残す。", "管理 VLAN と本番トラフィックを分ける。"],
    "初期設定のまま公開された機器を、管理用セグメントへ移して SSH 鍵認証へ切り替える。",
    "ハードニングは単発ではなく、標準化されたベースラインとして維持する。"
  ),
  "topic-physical": createStudyNote(
    "物理障害は焦って設定を触る前に、接続と状態を順に確認するのが最短です。",
    ["電源とリンクランプを確認する。", "ケーブル種別と断線を疑う。", "速度・デュプレックス不一致を確認する。", "レイヤ1が安定してから上位層を疑う。"],
    "会議室の AP が不調なとき、PoE 供給とスイッチポート状態から先に確認する。",
    "試験のトラブル問題では、まず最も低いレイヤから見るのが基本。"
  ),
  "topic-dns-dhcp": createStudyNote(
    "DNS と DHCP は関連して見えても、切り分けでは別々に扱うと原因が見えやすくなります。",
    ["IP 未取得なら DHCP を先に疑う。", "IP はあるが名前解決不可なら DNS を疑う。", "スコープ枯渇や誤設定は DHCP で頻出。", "キャッシュや誤ったレコードは DNS で頻出。"],
    "新端末がネットに出られないとき、まず `ipconfig` でアドレス取得を確認し、その後に名前解決を試す。",
    "症状とレイヤを混ぜると迷いやすいので、IP 配布と名前解決を明確に分ける。"
  )
};

export const questionsByTopicId: Record<string, TopicQuestion> = {
  "topic-subnetting": createQuestion(
    "A branch office needs 30 usable IPv4 addresses. Which subnet mask best fits the requirement while minimizing waste?",
    ["/28", "/27", "/26", "/25"],
    "/27",
    "30 台使うなら、利用可能ホスト数が 30 以上になる最小のマスク長を探します。",
    "/27 は 32 アドレス中、ネットワーク ID とブロードキャストを除いて 30 ホスト利用できます。/28 は 14 ホストで不足し、/26 以上は過剰です。",
    ["/28 は利用可能ホスト数が足りない。", "/26 は成立するが最小ではない。", "/25 はさらに大きく、無駄が大きい。"],
    ["CIDR", "subnet mask", "usable hosts"]
  ),
  "topic-routing": createQuestion(
    "Which route is commonly used to send traffic for unknown destinations toward an upstream router?",
    ["Static host route", "Default route", "Loopback route", "Null route"],
    "Default route",
    "未知の宛先にまとめて使う経路を思い出します。",
    "デフォルトルートは、個別の一致ルートがない宛先を上流へ転送するために使います。",
    ["Static host route は単一ホスト向けです。", "Loopback route はローカル論理インターフェースです。", "Null route は破棄用途です。"],
    ["default route", "routing table", "upstream"]
  ),
  "topic-switching": createQuestion(
    "What is the primary purpose of a trunk port on a switch?",
    ["Carry traffic for multiple VLANs", "Assign one endpoint to one VLAN", "Provide PoE to phones", "Block broadcast traffic"],
    "Carry traffic for multiple VLANs",
    "access port と trunk port の役割を比較します。",
    "トランクポートは 802.1Q タグを使い、複数 VLAN のトラフィックを 1 本のリンクで運びます。",
    ["Assign one endpoint to one VLAN はアクセスポートの役割です。", "PoE 供給は別機能です。", "ブロードキャストを完全に遮断する目的ではありません。"],
    ["802.1Q", "trunk", "VLAN"]
  ),
  "topic-wireless": createQuestion(
    "In a dense office, which band is usually preferred for higher throughput and more non-overlapping channels?",
    ["900MHz", "2.4GHz", "5GHz", "Bluetooth"],
    "5GHz",
    "速度とチャネル数の観点で考えます。",
    "5GHz は 2.4GHz より非重複チャネルが多く、高密度環境でのスループット確保に向きます。",
    ["900MHz は一般的な Wi-Fi 帯域ではありません。", "2.4GHz は混雑しやすい帯域です。", "Bluetooth は Wi-Fi 帯域選択の回答ではありません。"],
    ["5GHz", "channel planning", "wireless interference"]
  ),
  "topic-monitoring": createQuestion(
    "Which monitoring source is best for reviewing detailed device event messages over time?",
    ["Syslog", "Loopback", "VLAN tag", "ARP cache"],
    "Syslog",
    "装置のイベント履歴を集める仕組みを思い出します。",
    "syslog はネットワーク機器やサーバーのイベントメッセージを時系列で蓄積し、障害調査に役立ちます。",
    ["Loopback は監視ログ保存の機能ではありません。", "VLAN tag はフレーム識別です。", "ARP cache は短期的なアドレス対応表です。"],
    ["syslog", "events", "logging"]
  ),
  "topic-documentation": createQuestion(
    "What should be included in a change request before network maintenance begins?",
    ["Only the device hostname", "A rollback plan", "The admin's favorite command", "A screenshot of the dashboard"],
    "A rollback plan",
    "変更失敗時に戻せる状態を用意するかが重要です。",
    "変更管理では、影響範囲だけでなく失敗時のロールバック手順を事前に明記することが重要です。",
    ["ホスト名だけでは不十分です。", "個人の好みのコマンドは計画ではありません。", "スクリーンショットだけでは手順になりません。"],
    ["change control", "rollback", "maintenance window"]
  ),
  "topic-access-control": createQuestion(
    "Which technology checks a device or user before allowing access through a switch port?",
    ["NAT", "802.1X", "PAT", "QoS"],
    "802.1X",
    "接続前認証を行う仕組みを選びます。",
    "802.1X はポートベースのネットワークアクセス制御で、接続時に認証を要求できます。",
    ["NAT と PAT はアドレス変換です。", "QoS は通信優先制御です。"],
    ["802.1X", "NAC", "RADIUS"]
  ),
  "topic-hardening": createQuestion(
    "What is a common first step when hardening a new network device?",
    ["Enable all legacy protocols", "Disable unused services", "Expose the management interface to the internet", "Reuse the default password"],
    "Disable unused services",
    "不要な露出を減らすという原則で考えます。",
    "使わないサービスを止めると攻撃面が減り、管理対象が明確になります。ハードニングの基本です。",
    ["レガシープロトコルの有効化は逆効果です。", "管理インターフェース公開は危険です。", "初期パスワード流用は避けるべきです。"],
    ["hardening", "attack surface", "management plane"]
  ),
  "topic-physical": createQuestion(
    "A user reports no connectivity after moving desks. What should be checked first?",
    ["Database indexing", "Cable and link lights", "DNS zone transfer", "QoS queue depth"],
    "Cable and link lights",
    "まずは最下位レイヤを確認します。",
    "物理移設直後の障害は、ケーブル抜けやリンクダウンが典型です。設定変更より先に確認します。",
    ["Database indexing は無関係です。", "DNS は物理接続確認の後です。", "QoS は経路が成立してから確認します。"],
    ["layer 1", "link light", "physical troubleshooting"]
  ),
  "topic-dns-dhcp": createQuestion(
    "A client receives an APIPA address. Which service should be investigated first?",
    ["DNS", "DHCP", "NTP", "SMTP"],
    "DHCP",
    "IP 自体を正しく取得できているかを見る問題です。",
    "APIPA は DHCP から正常にリースを取得できていないときに見られるため、最初に DHCP を確認します。",
    ["DNS は名前解決なので先ではありません。", "NTP は時刻同期です。", "SMTP はメール送信です。"],
    ["DHCP", "APIPA", "scope"]
  )
};

export const analysesByTopicId: Record<string, TopicAnalysis> = Object.fromEntries(
  Object.values(topicProgressById).map((progress) => [
    progress.topicId,
    createAnalysis(progress.correctRate, progress.weakKeywords, progress.nextAction)
  ])
) as Record<string, TopicAnalysis>;
