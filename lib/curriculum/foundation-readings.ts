import type { FoundationModuleId } from "@/lib/curriculum/catalog";

export type ReadingSection = {
  title: string;
  body: string[];
};

export type ReadingHighlight = {
  label: string;
  value: string;
};

export type ReadingGlossaryItem = {
  term: string;
  meaning: string;
};

export type ReadingFocusCard = {
  eyebrow: string;
  title: string;
  body: string;
};

export type FoundationReading = {
  eyebrow: string;
  title: string;
  subtitle: string;
  intro: string;
  highlights: ReadingHighlight[];
  storyTitle: string;
  storyBody: string[];
  focusCardsTitle?: string;
  focusCards?: ReadingFocusCard[];
  sections: ReadingSection[];
  examPatterns: string[];
  commonMistakes: string[];
  firstChecks: string[];
  glossary: ReadingGlossaryItem[];
  wrapUp: string;
};

const foundationReadings: Record<FoundationModuleId, FoundationReading> = {
  "osi-basics": {
    eyebrow: "OSI MODEL",
    title: "OSI参照モデル",
    subtitle: "7層を覚えるだけでなく、問題文をどの層の話として読むかまで身に付ける",
    intro:
      "OSI参照モデルはネットワークを7つの層に分けて整理する考え方です。Network+ では『VLAN はどの層か』『IP はどの層か』『TCP/UDP はどの層か』のように、用語と層を結び付けて理解していることが重要です。",
    highlights: [
      { label: "まず強く覚える", value: "L1 物理層 / L2 データリンク層 / L3 ネットワーク層 / L4 トランスポート層" },
      { label: "試験でよく出る結び付き", value: "VLAN は L2、IP は L3、TCP/UDP は L4" },
      { label: "実務での使い方", value: "L1 -> L2 -> L3 の順に切り分ける" }
    ],
    storyTitle: "OSI は暗記表ではなく切り分けの地図",
    storyBody: [
      "たとえば『特定 VLAN だけ通信できない』という問題を見たら、まず L2 の話だと気付けることが大事です。",
      "同じように『IP は正しいが外へ出られない』なら、L3 の IP、mask、gateway を先に見るべきだと判断できます。"
    ],
    focusCardsTitle: "7層をひと目で整理",
    focusCards: [
      { eyebrow: "L1", title: "物理層", body: "ケーブル、コネクタ、リンクランプ、電波など、信号そのものが通るかを見る層です。" },
      { eyebrow: "L2", title: "データリンク層", body: "MACアドレス、VLAN、access/trunk など、同一ネットワーク内のフレーム転送を扱います。" },
      { eyebrow: "L3", title: "ネットワーク層", body: "IPアドレス、サブネットマスク、ルーティング、ゲートウェイを扱います。" },
      { eyebrow: "L4", title: "トランスポート層", body: "TCP、UDP、ポート番号、信頼性のある通信を扱います。" },
      { eyebrow: "L5-L7", title: "上位層", body: "セッション、プレゼンテーション、アプリケーション層。HTTP、DNS、SMTP など利用者に近いサービス側です。" }
    ],
    sections: [
      {
        title: "初心者はまず L1 から L4 を固める",
        body: [
          "7層を均等に覚えるより、まずは物理層、データリンク層、ネットワーク層、トランスポート層の4つを強く押さえる方が Network+ の得点に直結します。",
          "理由は、障害問題や設定問題の多くがこの4層に集中するからです。"
        ]
      },
      {
        title: "各層の代表用語をセットで覚える",
        body: [
          "L2 は VLAN、MAC、switchport、trunk。L3 は IP、mask、gateway、routing。L4 は TCP、UDP、ポート番号、といった形で覚えると実践的です。",
          "層の名前だけ暗記しても、問題文では役に立ちにくいので、代表用語とセットで覚えます。"
        ]
      },
      {
        title: "試験での使われ方",
        body: [
          "『どの層が怪しいか』と直接聞かれる場合もあれば、VLAN や IP 設定の症状を見て暗に層を判断させる場合もあります。",
          "OSI を道具として使えるかどうかが差になります。"
        ]
      }
    ],
    examPatterns: ["VLAN を L2 と結び付ける問題", "IP/gateway を L3 と結び付ける問題", "TCP/UDP を L4 と結び付ける問題"],
    commonMistakes: ["層名だけ暗記して代表用語と結び付けない", "VLAN を L3 だと思う", "TCP/UDP と IP の役割を混同する"],
    firstChecks: ["L1 でリンクやケーブルを確認", "L2 で VLAN や switchport を確認", "L3 で IP、mask、gateway を確認"],
    glossary: [
      { term: "データリンク層", meaning: "VLAN や MAC アドレスなど、同一ネットワーク内のフレーム転送を扱う層" },
      { term: "ネットワーク層", meaning: "IP やルーティングなど、別ネットワークへ届けるための層" },
      { term: "トランスポート層", meaning: "TCP/UDP やポート番号を扱う層" }
    ],
    wrapUp:
      "OSI参照モデルは、問題文に出てくる用語を整理し、どこから確認するかを決める地図です。L1 から L4 までを確実に押さえることが合格への土台になります。"
  },
  "cables-basics": {
    eyebrow: "PHYSICAL MEDIA",
    title: "ケーブルと物理層",
    subtitle: "最初の切り分けで必ず見る、ネットワークのいちばん土台",
    intro:
      "どれだけ IP や VLAN を理解していても、物理層が壊れていれば通信はできません。Network+ では配線、コネクタ、光と銅線の違い、リンク状態の確認が基本として求められます。",
    highlights: [
      { label: "まず見る", value: "ケーブル / コネクタ / リンクランプ" },
      { label: "覚える違い", value: "銅線は一般的、光は長距離や耐ノイズに強い" },
      { label: "試験で出やすい", value: "物理断と上位層トラブルの切り分け" }
    ],
    storyTitle: "通信の前に、そもそも線が生きているかを見る",
    storyBody: [
      "『つながらない』と聞いたとき、最初に IP 設定から入る人もいますが、実務ではまずケーブル、ポート、リンクランプを見ます。",
      "この順番を持っているだけで、無駄な設定変更を減らせます。"
    ],
    focusCardsTitle: "最初に押さえる物理層語彙",
    focusCards: [
      { eyebrow: "COPPER", title: "UTP / RJ45", body: "一般的な Ethernet の銅線接続でよく使う組み合わせです。" },
      { eyebrow: "FIBER", title: "光ファイバー", body: "長距離や耐ノイズ性で強みがあります。" },
      { eyebrow: "SFP", title: "SFP", body: "光や一部銅線接続で使う着脱式トランシーバーです。" },
      { eyebrow: "LINK", title: "リンクランプ", body: "物理的に接続が成立しているかを見る基本サインです。" }
    ],
    sections: [
      {
        title: "物理層でよくある障害",
        body: [
          "ケーブル断、差し込み不良、ポート故障、速度/duplex の不一致、光モジュール不一致などが代表です。",
          "これらは上位層の問題に見えても、根は物理層ということが珍しくありません。"
        ]
      },
      {
        title: "銅線と光のざっくりした違い",
        body: [
          "銅線は身近で扱いやすく、一般的な LAN で広く使われます。",
          "光ファイバーは長距離や耐ノイズ性に強く、バックボーンや uplink でよく使われます。"
        ]
      },
      {
        title: "問題での使い方",
        body: [
          "リンクランプが消えている、SFP を挿し替えた直後から通信不能、という記述があれば L1 を疑うのが自然です。",
          "この判断が早いと、不要な IP 確認を減らせます。"
        ]
      }
    ],
    examPatterns: ["リンクランプ消灯の障害問題", "銅線と光の違い", "コネクタや物理媒体の選択"],
    commonMistakes: ["いきなり IP から見る", "光と銅線の得意分野を混同する", "物理層を軽く見る"],
    firstChecks: ["ケーブルの状態", "ポートとリンクランプ", "必要なら SFP や duplex 設定"],
    glossary: [
      { term: "RJ45", meaning: "Ethernet の銅線接続でよく使うコネクタ" },
      { term: "SFP", meaning: "光や一部銅線で使う着脱式モジュール" },
      { term: "duplex", meaning: "送受信の方式。設定不一致で性能問題が出ることがある" }
    ],
    wrapUp:
      "物理層は地味ですが、Network+ でも実務でも最初に見るべき重要分野です。『まず L1 を疑う』習慣は必ず役に立ちます。"
  },
  "ip-basics": {
    eyebrow: "IP ADDRESS",
    title: "IPアドレスの基礎",
    subtitle: "住所、出口、同じネットワークかどうかを考えるための基本",
    intro:
      "IP アドレス問題は、数字の暗記ではなく『この端末はどこにいて、どこまで直接行けるのか』を考える問題です。IP、mask、gateway の3点をセットで見るのが大切です。",
    highlights: [
      { label: "まず覚える3点", value: "IP / サブネットマスク / デフォルトゲートウェイ" },
      { label: "症状と結び付ける", value: "同一セグメント通信か、外へ出る通信か" },
      { label: "試験でよく出る", value: "gateway 設定漏れ、DHCP 配布ミス" }
    ],
    storyTitle: "住所だけでは足りない",
    storyBody: [
      "IP アドレスは住所ですが、それだけでは同じネットワークかどうかは分かりません。そこを決めるのが mask です。",
      "さらに別ネットワークへ出るには gateway が必要です。"
    ],
    focusCardsTitle: "IP でまず見る4点",
    focusCards: [
      { eyebrow: "1", title: "IPアドレス", body: "端末の論理的な住所" },
      { eyebrow: "2", title: "サブネットマスク", body: "どこまでが同じネットワークかを決める値" },
      { eyebrow: "3", title: "デフォルトゲートウェイ", body: "別ネットワークへ出る出口" },
      { eyebrow: "4", title: "DHCP", body: "これらを自動配布する仕組み" }
    ],
    sections: [
      {
        title: "同じネットワークか、外へ出るか",
        body: [
          "同じネットワーク内なら端末同士で直接やり取りできます。別ネットワークなら gateway へ渡します。",
          "問題文では『社内サーバーには届くがインターネットへ出られない』のように書かれることがあります。"
        ]
      },
      {
        title: "DHCP と一緒に考える",
        body: [
          "実務では IP 設定の多くが DHCP 配布なので、IP トラブルでは DHCP 側も確認対象になります。",
          "意図しないアドレスが出ているなら、DHCP からの配布失敗を疑います。"
        ]
      },
      {
        title: "問題での順番",
        body: [
          "IP が正しいか、mask が正しいか、gateway が正しいか、の順で見ると整理しやすいです。",
          "DNS はその次で、まずは到達性を分けて考えます。"
        ]
      }
    ],
    examPatterns: ["gateway 設定漏れ", "DHCP 配布異常", "同一セグメント判定"],
    commonMistakes: ["IP だけ見て mask や gateway を見ない", "DNS と gateway を混同する", "DHCP の影響を見落とす"],
    firstChecks: ["IPアドレス", "サブネットマスク", "デフォルトゲートウェイ"],
    glossary: [
      { term: "デフォルトゲートウェイ", meaning: "別ネットワークへ出るための出口" },
      { term: "DHCP", meaning: "IP 設定を自動配布する仕組み" },
      { term: "APIPA", meaning: "DHCP に失敗した際に自動設定されることのあるアドレス帯" }
    ],
    wrapUp:
      "IP 問題は、IP 単体でなく mask と gateway まで含めて見る習慣が付くと一気に解きやすくなります。"
  },
  "subnet-basics": {
    eyebrow: "SUBNET MASK",
    title: "サブネットマスク",
    subtitle: "同じネットワークかどうかを決める、IP 問題の土台",
    intro:
      "サブネットマスクは、IP アドレスのどこまでがネットワーク部かを決める値です。二進数計算だけに寄らず、まずは『同一セグメント判定の道具』として理解するのが大切です。",
    highlights: [
      { label: "まず覚える役割", value: "ネットワーク部とホスト部を分ける" },
      { label: "最初の基準", value: "/24 を基準に考える" },
      { label: "試験でよく出る", value: "同一セグメント判定" }
    ],
    storyTitle: "同じスイッチでも同じネットワークとは限らない",
    storyBody: [
      "2台の端末が同じスイッチにつながっていても、mask 次第では別ネットワークです。",
      "この感覚を持てるだけで、IP 関連の問題の見え方が変わります。"
    ],
    focusCardsTitle: "最初に覚える4点",
    focusCards: [
      { eyebrow: "NET", title: "ネットワーク部", body: "同じネットワークかどうかを判断する共通部分" },
      { eyebrow: "HOST", title: "ホスト部", body: "各端末を区別する部分" },
      { eyebrow: "/24", title: "基本形", body: "192.168.1.x のような理解の起点にしやすい" },
      { eyebrow: "JUDGE", title: "判定", body: "IP と mask をセットで見て同一セグメントかを考える" }
    ],
    sections: [
      {
        title: "サブネットマスクの役割",
        body: [
          "サブネットマスクは、IP アドレスをネットワーク部とホスト部に分けます。",
          "この分け方によって、直接届く相手か、router が必要な相手かが変わります。"
        ]
      },
      {
        title: "/24 を起点に理解する",
        body: [
          "初心者はまず /24 を基準に考えると整理しやすいです。",
          "そこから /25、/26 と進むと、より細かくネットワークを分けている感覚がつかめます。"
        ]
      },
      {
        title: "試験での使われ方",
        body: [
          "『この2台は同じネットワークか』『なぜ gateway へ出るのか』を問う問題でよく使われます。",
          "細かい計算だけでなく、役割理解そのものが重要です。"
        ]
      }
    ],
    examPatterns: ["同一セグメント判定", "/24 と /26 の理解", "mask 設定ミスによる疎通不良"],
    commonMistakes: ["IP の見た目だけで同じネットワークだと思う", "mask の役割を忘れる", "計算だけで意味を考えない"],
    firstChecks: ["IP と mask をセットで見る", "同一セグメントか判断する", "必要なら gateway や routing を確認する"],
    glossary: [
      { term: "CIDR", meaning: "/24 のようにビット数で表す書き方" },
      { term: "ネットワーク部", meaning: "同じネットワークを表す共通部分" },
      { term: "ホスト部", meaning: "そのネットワーク内の個別端末を区別する部分" }
    ],
    wrapUp:
      "サブネットマスクは計算問題のためだけの知識ではありません。通信経路を判断するための基礎です。"
  },
  "services-basics": {
    eyebrow: "NETWORK SERVICES",
    title: "DNS / DHCP / NTP",
    subtitle: "役割を混同しやすい主要サービスを、最初にきれいに分けて覚える",
    intro:
      "DNS、DHCP、NTP は名前解決、アドレス配布、時刻同期という別々の役割を持ちます。Network+ ではそれぞれの役割と、障害時にどう見えるかを理解していることが大切です。",
    highlights: [
      { label: "DNS", value: "名前を IP に変換する" },
      { label: "DHCP", value: "IP 設定を自動配布する" },
      { label: "NTP", value: "時刻を同期する" }
    ],
    storyTitle: "似て見えるが役割は全く違う",
    storyBody: [
      "Web が開けないとき、名前解決の失敗なのか、そもそも IP が取れていないのか、時刻ズレで認証に失敗しているのかを分けて考える必要があります。",
      "この切り分けができると、問題文の見え方がかなり変わります。"
    ],
    focusCardsTitle: "最初に分けて覚える",
    focusCards: [
      { eyebrow: "DNS", title: "名前解決", body: "example.com を IP アドレスへ変換する" },
      { eyebrow: "DHCP", title: "設定配布", body: "IP、mask、gateway などを自動配布する" },
      { eyebrow: "NTP", title: "時刻同期", body: "時刻ズレによる認証やログ解析の問題を防ぐ" }
    ],
    sections: [
      {
        title: "DHCP が落ちると何が起きるか",
        body: [
          "端末が想定どおりの IP を受け取れず、通信不能や APIPA になることがあります。",
          "このとき DNS 以前の問題なので、まず IP 配布から確認します。"
        ]
      },
      {
        title: "DNS が落ちると何が起きるか",
        body: [
          "IP で直接指定すると届くのに、ホスト名では届かない、といった症状になります。",
          "つまり『疎通はあるが名前解決だけ失敗』という見方ができるようになります。"
        ]
      },
      {
        title: "NTP を軽く見ない",
        body: [
          "時刻ズレはログの照合や認証に影響します。",
          "問題数は多くなくても、運用分野では押さえておきたい項目です。"
        ]
      }
    ],
    examPatterns: ["DNS と DHCP の役割の違い", "APIPA と DHCP 障害", "NTP の役割"],
    commonMistakes: ["DNS と DHCP を混同する", "名前解決失敗を IP 障害だと思い込む", "NTP を軽視する"],
    firstChecks: ["IP が取れているか", "名前解決だけ失敗していないか", "必要なら時刻同期を見る"],
    glossary: [
      { term: "DNS", meaning: "名前解決を担当するサービス" },
      { term: "DHCP", meaning: "IP 設定を自動配布するサービス" },
      { term: "NTP", meaning: "時刻同期を担当するサービス" }
    ],
    wrapUp:
      "DNS、DHCP、NTP は役割を最初に分けて理解することが大切です。この3つを混同しないだけでも問題はかなり解きやすくなります。"
  },
  "ports-protocols-basics": {
    eyebrow: "PORTS & PROTOCOLS",
    title: "ポート番号と主要プロトコル",
    subtitle: "高頻出のポート番号と用途を、丸暗記ではなく場面と一緒に覚える",
    intro:
      "Network+ では代表ポートをある程度覚える必要があります。ただし数字だけ暗記するより、『HTTPS は安全な Web』『DNS は名前解決』『SSH は遠隔管理』のように用途と一緒に覚える方が強いです。",
    highlights: [
      { label: "Web", value: "HTTP 80 / HTTPS 443" },
      { label: "管理", value: "SSH 22 / RDP 3389 / SNMP 161" },
      { label: "基本サービス", value: "DNS 53 / DHCP 67-68" }
    ],
    storyTitle: "数字だけではなく用途と一緒に覚える",
    storyBody: [
      "443 が出たら HTTPS、53 が出たら DNS と瞬時に結び付くことが大切です。",
      "ポート番号は、問題文で『どのサービスの話か』を見抜くための手掛かりになります。"
    ],
    focusCardsTitle: "まず覚える代表例",
    focusCards: [
      { eyebrow: "80/443", title: "HTTP / HTTPS", body: "Web アクセスに関わる代表例" },
      { eyebrow: "53", title: "DNS", body: "名前解決に使う代表例" },
      { eyebrow: "22", title: "SSH", body: "安全な遠隔管理の代表例" },
      { eyebrow: "67-68", title: "DHCP", body: "IP 配布に関わる代表例" }
    ],
    sections: [
      {
        title: "TCP と UDP の感覚",
        body: [
          "TCP は信頼性重視、UDP は軽量で高速という大まかな違いを押さえます。",
          "厳密な話を全部覚える前に、この感覚を持つだけでも問題が読みやすくなります。"
        ]
      },
      {
        title: "どこで使われるかまで覚える",
        body: [
          "HTTPS は安全な Web、SSH は遠隔管理、RDP はリモートデスクトップ、SNMP は監視、といった形で覚えます。",
          "用途と一緒に覚えると数字が定着しやすいです。"
        ]
      },
      {
        title: "試験での出され方",
        body: [
          "『この通信を許可したい』『このサービスが失敗している』のような文脈で、ポート番号がヒントとして出ます。",
          "その数字を見てサービスを想像できるかが大事です。"
        ]
      }
    ],
    examPatterns: ["代表ポート番号", "用途とポートの結び付き", "TCP/UDP の基本差分"],
    commonMistakes: ["数字だけ暗記して用途が分からない", "HTTPS と HTTP を混同する", "SSH と Telnet の違いを曖昧にする"],
    firstChecks: ["問題文に出たポート番号をサービスへ変換する", "TCP か UDP かを見る", "そのサービスの役割を思い出す"],
    glossary: [
      { term: "ポート番号", meaning: "どのサービス宛ての通信かを区別する番号" },
      { term: "TCP", meaning: "信頼性重視の代表的なトランスポートプロトコル" },
      { term: "UDP", meaning: "軽量で高速な代表的トランスポートプロトコル" }
    ],
    wrapUp:
      "代表ポートは Network+ の頻出項目です。数字だけでなく用途と一緒に覚えると、問題文からサービスが見えるようになります。"
  },
  "vlan-basics": {
    eyebrow: "VLAN",
    title: "VLAN",
    subtitle: "スイッチの中でネットワークを分ける、実践問題の超重要テーマ",
    intro:
      "VLAN は同じスイッチの中で端末グループを論理的に分ける仕組みです。部署分離、ブロードキャスト制御、障害範囲の限定など、実務でも試験でも重要です。",
    highlights: [
      { label: "基本", value: "VLAN はレイヤー2で端末グループを分ける" },
      { label: "セットで覚える", value: "access / trunk / inter-VLAN routing" },
      { label: "試験でよく出る", value: "特定 VLAN だけ通信不可" }
    ],
    storyTitle: "同じスイッチでも論理的には別ネットワークにできる",
    storyBody: [
      "営業部 PC と開発部 PC が同じスイッチに挿さっていても、VLAN を使えば別ネットワークとして扱えます。",
      "この感覚があると、VLAN 問題の意味がかなり分かりやすくなります。"
    ],
    focusCardsTitle: "VLAN でまず押さえる",
    focusCards: [
      { eyebrow: "L2", title: "VLAN", body: "レイヤー2で端末グループを分ける仕組み" },
      { eyebrow: "PORT", title: "access", body: "通常端末を1つの VLAN に所属させる" },
      { eyebrow: "LINK", title: "trunk", body: "複数 VLAN をまとめて別機器へ運ぶ" },
      { eyebrow: "L3", title: "inter-VLAN routing", body: "別 VLAN 間通信に必要なレイヤー3機能" }
    ],
    sections: [
      {
        title: "VLAN は L2 として考える",
        body: [
          "VLAN はデータリンク層で端末グループを分けます。",
          "だから問題文で VLAN が出たら、まず L2 の設定を見るのが自然です。"
        ]
      },
      {
        title: "別 VLAN はそのままでは通信できない",
        body: [
          "VLAN が違うということは、論理的に別ネットワークだということです。",
          "そのため、別 VLAN 同士を通信させるには router や L3 スイッチの機能が必要です。"
        ]
      },
      {
        title: "問題での見方",
        body: [
          "特定 VLAN だけ通信できないなら、VLAN ID、access/trunk、allowed VLAN の順で確認します。",
          "いきなり IP から入らず、まず L2 を見るのがコツです。"
        ]
      }
    ],
    examPatterns: ["VLAN の役割", "別 VLAN 間通信", "特定 VLAN だけ不通"],
    commonMistakes: ["VLAN を L3 の話と思う", "別 VLAN がそのまま通信できると思う", "access と trunk を混同する"],
    firstChecks: ["端末の所属 VLAN", "port の access/trunk 設定", "必要なら SVI や router を確認"],
    glossary: [
      { term: "broadcast domain", meaning: "同じブロードキャストが届く範囲" },
      { term: "inter-VLAN routing", meaning: "別 VLAN 間を通信させるためのルーティング" }
    ],
    wrapUp:
      "VLAN は Network+ の中でも特に重要です。VLAN 自体、access/trunk、別 VLAN 間通信までつながって理解すると強いです。"
  },
  "switch-port-basics": {
    eyebrow: "SWITCH PORTS",
    title: "Access と Trunk",
    subtitle: "port の役割を見分けるだけで、VLAN 障害の読みやすさが大きく変わる",
    intro:
      "access と trunk は VLAN 学習で特につまずきやすい点です。通常端末用か、複数 VLAN を運ぶ uplink 用かを分けて考えることが大切です。",
    highlights: [
      { label: "access", value: "通常端末を1つの VLAN に所属させる" },
      { label: "trunk", value: "複数 VLAN をまとめて運ぶ" },
      { label: "注意点", value: "allowed VLAN / native VLAN" }
    ],
    storyTitle: "同じスイッチポートでも役割が違う",
    storyBody: [
      "PC がつながるポートと、スイッチ間 uplink のポートでは役割が違います。",
      "ここを取り違えると、VLAN 問題の原因が見えなくなります。"
    ],
    focusCardsTitle: "最初に押さえる4点",
    focusCards: [
      { eyebrow: "USER", title: "access port", body: "通常の端末接続用。1つの VLAN に所属させる" },
      { eyebrow: "UPLINK", title: "trunk port", body: "複数 VLAN を別機器へ運ぶ" },
      { eyebrow: "ALLOW", title: "allowed VLAN", body: "その trunk で通す VLAN の一覧" },
      { eyebrow: "NATIVE", title: "native VLAN", body: "trunk で一緒に理解したい用語" }
    ],
    sections: [
      {
        title: "access の考え方",
        body: [
          "通常の PC やプリンタは access port に接続します。",
          "そのポートは通常1つの VLAN にだけ所属するので、所属先が明確です。"
        ]
      },
      {
        title: "trunk の考え方",
        body: [
          "スイッチ間接続や一部 AP 接続では trunk を使い、複数 VLAN をまとめて運びます。",
          "allowed VLAN の設定が間違うと、一部 VLAN だけ不通になります。"
        ]
      },
      {
        title: "問題での見方",
        body: [
          "PC 用なのに trunk になっていないか、uplink なのに access のままではないかを見ます。",
          "この視点だけでもかなりの問題が整理できます。"
        ]
      }
    ],
    examPatterns: ["access と trunk の違い", "allowed VLAN の設定ミス", "uplink port の設定不備"],
    commonMistakes: ["PC 用ポートを trunk と誤認する", "uplink を access のままにする", "allowed VLAN を確認しない"],
    firstChecks: ["端末用か uplink か判断", "port mode 確認", "必要なら allowed/native VLAN を確認"],
    glossary: [
      { term: "uplink", meaning: "上位機器や別スイッチへつなぐリンク" },
      { term: "allowed VLAN", meaning: "その trunk で通す VLAN の一覧" }
    ],
    wrapUp:
      "Access と trunk の違いが見えるだけで、VLAN 問題の難しさはかなり下がります。"
  },
  "routing-basics": {
    eyebrow: "ROUTING",
    title: "ルーティングの基礎",
    subtitle: "別ネットワークへ届ける仕組みを理解すると、gateway の次が見えるようになる",
    intro:
      "ルーティングは、別ネットワークへパケットを届けるための仕組みです。Network+ では静的ルート、動的ルーティング、デフォルトルートの考え方がよく出ます。",
    highlights: [
      { label: "まず覚える", value: "router / next hop / default route" },
      { label: "分類", value: "静的ルーティング / 動的ルーティング" },
      { label: "試験でよく出る", value: "別ネットワークへ出られない症状" }
    ],
    storyTitle: "gateway の先で何が起きているか",
    storyBody: [
      "PC は別ネットワーク宛てを gateway に渡しますが、その先では router がどこへ送るか判断しています。",
      "この『その先』を理解すると、別ネットワーク通信の問題に強くなります。"
    ],
    focusCardsTitle: "最初に押さえるルーティング語彙",
    focusCards: [
      { eyebrow: "ROUTER", title: "router", body: "別ネットワークへ届ける中心的な機器や機能" },
      { eyebrow: "NEXT HOP", title: "次ホップ", body: "次に渡すべき宛先" },
      { eyebrow: "DEFAULT", title: "デフォルトルート", body: "個別ルートが無い宛先へ広く使う" },
      { eyebrow: "STATIC/DYNAMIC", title: "静的 / 動的", body: "手動設定か、プロトコルで学習するかの違い" }
    ],
    sections: [
      {
        title: "router は別ネットワークへ届ける",
        body: [
          "同一ネットワーク内なら端末同士で直接話せますが、別ネットワークへ出るには router や L3 機能が必要です。",
          "これが VLAN 間通信やインターネット接続の土台です。"
        ]
      },
      {
        title: "静的と動的のざっくり差",
        body: [
          "静的ルートは管理者が手で設定する方法、動的ルーティングは OSPF などで学習する方法です。",
          "Network+ では詳しい設計よりも、使い分けの考え方が大切です。"
        ]
      },
      {
        title: "問題での見方",
        body: [
          "gateway までは届くのにその先へ出られないなら、routing を疑います。",
          "逆に同一セグメント内で届かないなら、まず routing 以外を見ます。"
        ]
      }
    ],
    examPatterns: ["default route", "static vs dynamic", "別ネットワーク不通"],
    commonMistakes: ["gateway と router の役割差を曖昧にする", "同一セグメント不通でも routing を疑う", "default route の意味を軽く見る"],
    firstChecks: ["同一セグメントか判断", "gateway までは届くか確認", "その先で routing を疑う"],
    glossary: [
      { term: "next hop", meaning: "次にパケットを渡す宛先" },
      { term: "default route", meaning: "個別ルートが無い宛先へ使う代表ルート" },
      { term: "OSPF", meaning: "代表的な動的ルーティングプロトコルの1つ" }
    ],
    wrapUp:
      "ルーティングを理解すると、IP 設定だけでは見えなかった『gateway の先』が読めるようになります。"
  },
  "wireless-basics": {
    eyebrow: "WIRELESS",
    title: "無線LANの基礎",
    subtitle: "SSID、周波数帯、チャネル、暗号化を整理して Wi-Fi 問題を読みやすくする",
    intro:
      "無線 LAN は有線より要素が多く、初心者には複雑に見えやすい分野です。まずは SSID、2.4GHz/5GHz、チャネル、WPA2/WPA3、干渉という基本語彙を押さえます。",
    highlights: [
      { label: "まず覚える", value: "SSID / 2.4GHz / 5GHz / channel" },
      { label: "セキュリティ", value: "WPA2 / WPA3" },
      { label: "障害でよく見る", value: "距離 / 干渉 / 設定ミス" }
    ],
    storyTitle: "無線は見えないからこそ、見るポイントを決める",
    storyBody: [
      "無線はケーブルが見えない分、症状だけ見ると混乱しやすいです。",
      "だからこそ、SSID、周波数帯、チャネル、セキュリティ設定の順で見る型が大切です。"
    ],
    focusCardsTitle: "最初に押さえる無線語彙",
    focusCards: [
      { eyebrow: "SSID", title: "ネットワーク名", body: "利用者に見える無線 LAN の名前" },
      { eyebrow: "2.4/5", title: "周波数帯", body: "2.4GHz は届きやすく、5GHz は速度面で有利なことが多い" },
      { eyebrow: "CHANNEL", title: "チャネル", body: "周辺との干渉を避けるために意識する" },
      { eyebrow: "WPA", title: "暗号化", body: "WPA2 / WPA3 は無線セキュリティの基本" }
    ],
    sections: [
      {
        title: "無線で起きやすい問題",
        body: [
          "距離、障害物、電波干渉、チャネル設計、暗号化設定ミスなどが代表です。",
          "有線の IP 問題とは別に、電波特有の見方が必要になります。"
        ]
      },
      {
        title: "2.4GHz と 5GHz の感覚",
        body: [
          "2.4GHz は届きやすい一方で混雑しやすく、5GHz は比較的高速だが届き方で差が出ます。",
          "細かい仕様を詰める前に、この感覚を持つことが大事です。"
        ]
      },
      {
        title: "問題での順番",
        body: [
          "まず正しい SSID か、次に認証設定は合っているか、その後に電波やチャネルを疑うと整理しやすいです。",
          "Wi-Fi 問題でもいきなり IP に飛ばず、無線固有の要因を見る癖を付けます。"
        ]
      }
    ],
    examPatterns: ["SSID と暗号化", "周波数帯と干渉", "無線品質低下の原因"],
    commonMistakes: ["SSID と BSSID を混同する", "電波干渉を見ずに IP だけ確認する", "WPA2/WPA3 の違いを曖昧にする"],
    firstChecks: ["SSID と認証設定", "周波数帯とチャネル", "距離や干渉の有無"],
    glossary: [
      { term: "SSID", meaning: "利用者に見える無線ネットワーク名" },
      { term: "WPA3", meaning: "無線 LAN の新しめのセキュリティ方式" },
      { term: "干渉", meaning: "周囲の電波やチャネル競合で品質が落ちること" }
    ],
    wrapUp:
      "無線 LAN は見えない分だけ混乱しやすいですが、見る順番を決めるとかなり整理しやすくなります。"
  },
  "security-basics": {
    eyebrow: "SECURITY",
    title: "ネットワークセキュリティ基礎",
    subtitle: "用語だけでなく、なぜその対策が必要かまで理解する",
    intro:
      "Network+ のセキュリティ分野では、ACL や VLAN だけでなく、MFA、AAA、CIA、セグメンテーション、Zero Trust などの考え方も押さえる必要があります。",
    highlights: [
      { label: "まず覚える", value: "CIA / MFA / AAA / segmentation" },
      { label: "現場の考え方", value: "被害範囲を小さくする" },
      { label: "最近の傾向", value: "Zero Trust、SASE/SSE" }
    ],
    storyTitle: "セキュリティは1つの装置ではなく考え方の組み合わせ",
    storyBody: [
      "1つの製品だけで守るのではなく、認証、分離、監視、通信制御を組み合わせて守るのが基本です。",
      "その考え方を問うのが Network+ のセキュリティ問題です。"
    ],
    focusCardsTitle: "最初に押さえる基礎語彙",
    focusCards: [
      { eyebrow: "CIA", title: "機密性・完全性・可用性", body: "セキュリティを考える基本の3軸" },
      { eyebrow: "MFA", title: "多要素認証", body: "認証強化の代表例" },
      { eyebrow: "AAA", title: "認証・認可・記録", body: "アクセス管理の基本枠組み" },
      { eyebrow: "SEG", title: "セグメンテーション", body: "被害範囲を小さくするための分離" }
    ],
    sections: [
      {
        title: "CIA を土台に考える",
        body: [
          "機密性、完全性、可用性の3つは、どんな対策が何を守るためかを整理する土台です。",
          "問題で対策を見たら、まずどの軸を守っているのか考えると理解しやすいです。"
        ]
      },
      {
        title: "認証と分離",
        body: [
          "MFA や AAA は『誰が入るか』、セグメンテーションや VLAN は『入れた後にどこまで行けるか』に関わります。",
          "この2つを分けて考えると整理しやすいです。"
        ]
      },
      {
        title: "最近のキーワード",
        body: [
          "Zero Trust や SASE/SSE は、現代的な環境を意識した用語です。",
          "深掘りしすぎる前に、まずは『境界だけに頼らず継続的に確認する考え方』だと押さえます。"
        ]
      }
    ],
    examPatterns: ["CIA の理解", "MFA / AAA", "セグメンテーションと Zero Trust"],
    commonMistakes: ["用語だけ暗記して目的が分からない", "認証と認可を混同する", "セグメンテーションの狙いを理解しない"],
    firstChecks: ["その対策が何を守るか考える", "認証の話か通信制御の話か分ける", "被害範囲を小さくする視点で見る"],
    glossary: [
      { term: "AAA", meaning: "Authentication / Authorization / Accounting" },
      { term: "Zero Trust", meaning: "継続的に検証し、最初から何も信頼しない前提の考え方" },
      { term: "segmentation", meaning: "ネットワークを分離して影響範囲を小さくすること" }
    ],
    wrapUp:
      "セキュリティ分野は単語が多いですが、『何を守るか』『被害範囲をどう小さくするか』の視点を持つと整理しやすくなります。"
  },
  "acl-basics": {
    eyebrow: "ACL",
    title: "ACL",
    subtitle: "permit と deny のルールを順番と適用場所まで含めて理解する",
    intro:
      "ACL は通信を許可するか拒否するかを決めるルールです。コマンド暗記より、『どの通信を止めたいのか』『どこに適用するのか』『順番は正しいか』の3点が重要です。",
    highlights: [
      { label: "基本", value: "permit / deny / 順番" },
      { label: "見る場所", value: "どの interface の in / out か" },
      { label: "試験でよく出る", value: "意図しない deny" }
    ],
    storyTitle: "ACL は通信制御のルール表",
    storyBody: [
      "ACL は『誰から誰への何の通信を通すか止めるか』をルールで表現するものです。",
      "だから日本語で言い直せることが、コマンドを眺める前の第一歩です。"
    ],
    focusCardsTitle: "最初に押さえる4点",
    focusCards: [
      { eyebrow: "PERMIT", title: "許可", body: "通してよい通信" },
      { eyebrow: "DENY", title: "拒否", body: "止めたい通信" },
      { eyebrow: "ORDER", title: "順番", body: "上から順に評価される" },
      { eyebrow: "PLACE", title: "適用場所", body: "どこに付けるかで影響範囲が変わる" }
    ],
    sections: [
      {
        title: "permit と deny の意味",
        body: [
          "ACL は許可と拒否のルールで通信を制御します。",
          "まずは『何を止めたいのか』を日本語で言えるようにするのが大事です。"
        ]
      },
      {
        title: "順番が重要",
        body: [
          "ACL は上から順に見ていくので、意図した permit の前に deny があるとそこで止まります。",
          "この順番ミスは定番の出題です。"
        ]
      },
      {
        title: "適用場所もセットで見る",
        body: [
          "同じ ACL でも、どの interface の in / out に適用するかで影響範囲が変わります。",
          "設定文だけでなく、場所も必ず確認します。"
        ]
      }
    ],
    examPatterns: ["permit / deny の順番", "in / out の違い", "通信を止めすぎる ACL"],
    commonMistakes: ["コマンド暗記だけで理解した気になる", "順番を軽く見る", "適用場所を見ない"],
    firstChecks: ["止めたい通信を日本語にする", "順番を確認する", "適用場所を確認する"],
    glossary: [
      { term: "permit", meaning: "通信を許可する" },
      { term: "deny", meaning: "通信を拒否する" },
      { term: "in / out", meaning: "入ってくる方向か、出ていく方向か" }
    ],
    wrapUp:
      "ACL は難しく見えても、『何を止めるか』『順番』『どこに付くか』の3点でかなり整理できます。"
  },
  "operations-basics": {
    eyebrow: "OPERATIONS",
    title: "運用と監視の基礎",
    subtitle: "図面、ログ、SNMP、バックアップ、変更管理まで含めて運用分野を整理する",
    intro:
      "Network+ は設定だけでなく、運用分野も重視します。物理図と論理図、IPAM、ログ、SNMP、設定バックアップ、変更管理などは、実務でもそのまま重要です。",
    highlights: [
      { label: "文書", value: "物理図 / 論理図 / IPAM / ラベル" },
      { label: "監視", value: "SNMP / ログ / ベースライン" },
      { label: "運用", value: "設定バックアップ / 変更管理" }
    ],
    storyTitle: "動いているネットワークを守るための分野",
    storyBody: [
      "ネットワークは作って終わりではありません。変更、監視、バックアップ、記録がないと、障害時に何も追えなくなります。",
      "この感覚を持っているかが運用分野では重要です。"
    ],
    focusCardsTitle: "最初に押さえる運用語彙",
    focusCards: [
      { eyebrow: "DOC", title: "図面と台帳", body: "物理図、論理図、IPAM、ラベル管理" },
      { eyebrow: "LOG", title: "ログ", body: "障害や変化の痕跡を追うための情報" },
      { eyebrow: "SNMP", title: "監視", body: "状態取得や傾向把握の基本" },
      { eyebrow: "CHANGE", title: "変更管理", body: "変更前後を追跡しやすくするための管理" }
    ],
    sections: [
      {
        title: "図面と台帳の意味",
        body: [
          "論理図はどうつながっているか、物理図はどこに置かれているかを把握するのに役立ちます。",
          "IPAM やラベル管理は、IP と機器の対応を追いやすくします。"
        ]
      },
      {
        title: "監視とログ",
        body: [
          "障害時には『今どうなっているか』だけでなく、『いつからおかしいか』も重要です。",
          "そのためにログや SNMP のような監視情報が役に立ちます。"
        ]
      },
      {
        title: "変更管理とバックアップ",
        body: [
          "変更前のバックアップと計画があれば、戻しや比較ができます。",
          "これが無いと、障害時に原因追跡が一気に難しくなります。"
        ]
      }
    ],
    examPatterns: ["物理図と論理図", "SNMP とログ", "変更管理とバックアップ"],
    commonMistakes: ["運用分野を暗記だけで済ませる", "ログの役割を軽く見る", "変更前バックアップの重要性を見落とす"],
    firstChecks: ["必要な図面や台帳があるか", "監視やログが取れているか", "直前の変更がないか確認する"],
    glossary: [
      { term: "IPAM", meaning: "IP アドレス管理" },
      { term: "baseline", meaning: "平常時の基準値" },
      { term: "change management", meaning: "変更を計画・記録・追跡する考え方" }
    ],
    wrapUp:
      "運用分野は後回しにされがちですが、Network+ ではしっかり出ます。図面、監視、変更管理は実務でもそのまま効きます。"
  },
  "troubleshooting-basics": {
    eyebrow: "TROUBLESHOOTING",
    title: "トラブルシュート手順",
    subtitle: "CompTIA が重視する6段階を、実践問題を解く型として身に付ける",
    intro:
      "Network+ では単発知識だけでなく、順番を守って切り分ける姿勢が重視されます。CompTIA のトラブルシュート6段階は、実務でもそのまま役に立つ考え方です。",
    highlights: [
      { label: "最初にやる", value: "問題の特定と症状確認" },
      { label: "次にやる", value: "原因仮説を立てて検証する" },
      { label: "最後にやる", value: "結果確認と記録" }
    ],
    storyTitle: "いきなり設定変更しない",
    storyBody: [
      "問題を見るとすぐに設定変更したくなりますが、CompTIA はその前に症状確認と仮説づくりを重視します。",
      "この順番があるだけで、見当違いの変更を減らせます。"
    ],
    focusCardsTitle: "CompTIA の6段階をざっくり把握",
    focusCards: [
      { eyebrow: "1", title: "問題を特定する", body: "症状、影響範囲、変更履歴を確認する" },
      { eyebrow: "2", title: "仮説を立てる", body: "まず何が怪しいかを考える" },
      { eyebrow: "3", title: "仮説を検証する", body: "本当にその仮説で説明できるか確認する" },
      { eyebrow: "4-6", title: "直す・確認する・記録する", body: "解決後の確認と記録まで含める" }
    ],
    sections: [
      {
        title: "最初は症状確認",
        body: [
          "誰に、どこで、いつから、どの範囲で起きているかを整理します。",
          "この情報がないまま設定変更すると、かえって混乱します。"
        ]
      },
      {
        title: "仮説と検証を分ける",
        body: [
          "『たぶん VLAN だ』と考えるのが仮説、『本当に VLAN 設定がずれているか確認する』のが検証です。",
          "この2つを分けて考えるのが大切です。"
        ]
      },
      {
        title: "結果確認と記録まで含める",
        body: [
          "直ったかどうかの確認と、何が原因だったかの記録までがトラブルシュートです。",
          "CompTIA はこの姿勢をかなり重視します。"
        ]
      }
    ],
    examPatterns: ["6段階手順", "影響範囲確認", "仮説と検証の違い"],
    commonMistakes: ["いきなり設定変更する", "影響範囲を確認しない", "解決後に記録しない"],
    firstChecks: ["誰に起きているか", "どこまで影響しているか", "直前変更がないか"],
    glossary: [
      { term: "hypothesis", meaning: "原因の仮説" },
      { term: "verify", meaning: "仮説を検証する" },
      { term: "scope", meaning: "影響範囲" }
    ],
    wrapUp:
      "CompTIA のトラブルシュート手順は、問題を解く型そのものです。知識が増えるほど、この順番の価値が大きくなります。"
  }
};

export function getFoundationReading(id: FoundationModuleId) {
  return foundationReadings[id];
}
