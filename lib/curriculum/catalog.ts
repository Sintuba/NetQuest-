import type { LearningMission } from "@/lib/missions/types";

export type FoundationModuleId =
  | "osi-basics"
  | "cables-basics"
  | "ip-basics"
  | "subnet-basics"
  | "services-basics"
  | "ports-protocols-basics"
  | "vlan-basics"
  | "switch-port-basics"
  | "routing-basics"
  | "wireless-basics"
  | "security-basics"
  | "acl-basics"
  | "operations-basics"
  | "troubleshooting-basics";

export type FoundationQuizOption = {
  id: string;
  label: string;
  body: string;
};

export type FoundationMiniQuiz = {
  prompt: string;
  options: FoundationQuizOption[];
  correctOptionId: string;
  explanation: string;
};

export type FoundationModule = {
  id: FoundationModuleId;
  shortLabel: string;
  title: string;
  summary: string;
  checkpoints: string[];
  examCoverageTags: string[];
  helpTags: string[];
  miniQuiz: FoundationMiniQuiz;
  reinforcementQuiz?: FoundationMiniQuiz;
};

export const foundationModules: Record<FoundationModuleId, FoundationModule> = {
  "osi-basics": {
    id: "osi-basics",
    shortLabel: "OSI",
    title: "OSI参照モデル",
    summary:
      "物理層からアプリケーション層までの7層を順番に整理して、VLAN は L2、IP は L3、TCP/UDP は L4 と結び付けられるようにする基礎です。",
    checkpoints: [
      "7層の名前を下から順に言える",
      "VLAN は L2、IP は L3、TCP/UDP は L4 と説明できる",
      "L1 -> L2 -> L3 の順に切り分ける意味が分かる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: 問題文の読み分け", "役立つ: 障害切り分けの順番"],
    miniQuiz: {
      prompt: "TCP や UDP が関係する層はどれですか。",
      options: [
        { id: "layer2", label: "A", body: "データリンク層" },
        { id: "layer3", label: "B", body: "ネットワーク層" },
        { id: "layer4", label: "C", body: "トランスポート層" }
      ],
      correctOptionId: "layer4",
      explanation:
        "TCP と UDP はトランスポート層です。IP はレイヤー3、VLAN や MAC アドレスはレイヤー2として整理します。"
    },
    reinforcementQuiz: {
      prompt: "VLAN や trunk の確認をするときに最初に意識する層はどれですか。",
      options: [
        { id: "layer1", label: "A", body: "物理層" },
        { id: "layer2", label: "B", body: "データリンク層" },
        { id: "layer7", label: "C", body: "アプリケーション層" }
      ],
      correctOptionId: "layer2",
      explanation:
        "VLAN や trunk はスイッチのフレーム転送に関わるため、まずレイヤー2として整理します。"
    }
  },
  "cables-basics": {
    id: "cables-basics",
    shortLabel: "Cable",
    title: "ケーブルと物理層",
    summary:
      "UTP、光ファイバー、コネクタ、リンクランプなど、物理層でまず見るべき項目を押さえる基礎です。Network+ では最初の切り分けとしてかなり重要です。",
    checkpoints: [
      "銅線と光ファイバーの大きな違いを説明できる",
      "RJ45 や SFP といった基本用語が分かる",
      "リンクランプやケーブル不良を最初に疑う意味が分かる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: 配線不良の切り分け", "役立つ: 物理媒体の選定"],
    miniQuiz: {
      prompt: "リンクランプが点灯していないとき、まず最初に疑うべき層はどれですか。",
      options: [
        { id: "l1", label: "A", body: "物理層" },
        { id: "l4", label: "B", body: "トランスポート層" },
        { id: "l7", label: "C", body: "アプリケーション層" }
      ],
      correctOptionId: "l1",
      explanation:
        "リンクランプ、ケーブル断、コネクタ不良、ポート故障などは物理層の話です。"
    },
    reinforcementQuiz: {
      prompt: "一般的な Ethernet の銅線接続でよく使うコネクタはどれですか。",
      options: [
        { id: "rj45", label: "A", body: "RJ45" },
        { id: "bnc", label: "B", body: "BNC" },
        { id: "serial", label: "C", body: "DB9 シリアル" }
      ],
      correctOptionId: "rj45",
      explanation:
        "現在の一般的な Ethernet の銅線接続では RJ45 をよく使います。"
    }
  },
  "ip-basics": {
    id: "ip-basics",
    shortLabel: "IP",
    title: "IPアドレスの基礎",
    summary:
      "IP アドレス、サブネットマスク、デフォルトゲートウェイの3点を軸に、端末が同一ネットワーク内で話せるか、外部へ出られるかを判断する基礎です。",
    checkpoints: [
      "IP アドレスが端末の論理的な住所だと説明できる",
      "サブネットマスクがネットワーク部とホスト部を分ける役割だと分かる",
      "デフォルトゲートウェイが他ネットワークへの出口だと説明できる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Operations"],
    helpTags: ["役立つ: IP設定の確認", "役立つ: DHCP障害の切り分け"],
    miniQuiz: {
      prompt: "PC が別のネットワークへ出るために最初に参照する設定はどれですか。",
      options: [
        { id: "dns", label: "A", body: "DNS サーバー" },
        { id: "gateway", label: "B", body: "デフォルトゲートウェイ" },
        { id: "vlan", label: "C", body: "VLAN ID" }
      ],
      correctOptionId: "gateway",
      explanation:
        "別ネットワークへ出るときは、まずデフォルトゲートウェイへ渡します。"
    },
    reinforcementQuiz: {
      prompt: "同じネットワーク内で通信できるか判断するとき、IP アドレス以外に必ず見るべきものはどれですか。",
      options: [
        { id: "mask", label: "A", body: "サブネットマスク" },
        { id: "browser", label: "B", body: "ブラウザの種類" },
        { id: "hostname", label: "C", body: "ホスト名" }
      ],
      correctOptionId: "mask",
      explanation:
        "IP アドレスだけでは同一ネットワークか判断できません。サブネットマスクを一緒に見ます。"
    }
  },
  "subnet-basics": {
    id: "subnet-basics",
    shortLabel: "Subnet",
    title: "サブネットマスク",
    summary:
      "サブネットマスクは IP アドレスのどこまでがネットワーク部かを決める値です。同一セグメントかどうかを判断する土台になります。",
    checkpoints: [
      "サブネットマスクがネットワーク部とホスト部を分けると説明できる",
      "/24 や /26 が何を意味するかをおおまかに理解している",
      "同一セグメントかどうかを IP とマスクから考えられる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: セグメント設計", "役立つ: IP疎通不良の切り分け"],
    miniQuiz: {
      prompt: "サブネットマスクを確認する目的として正しいものはどれですか。",
      options: [
        { id: "split", label: "A", body: "ネットワーク部とホスト部を分けるため" },
        { id: "color", label: "B", body: "VLAN の色分けを決めるため" },
        { id: "speed", label: "C", body: "回線速度を上げるため" }
      ],
      correctOptionId: "split",
      explanation:
        "サブネットマスクは IP アドレスをネットワーク部とホスト部に分けるための値です。"
    },
    reinforcementQuiz: {
      prompt: "2台の端末が同じセグメントにいるかを考えるときに見る組み合わせはどれですか。",
      options: [
        { id: "ip-mask", label: "A", body: "IP アドレスとサブネットマスク" },
        { id: "dns-browser", label: "B", body: "DNS とブラウザ" },
        { id: "ssid-pass", label: "C", body: "SSID とパスワード" }
      ],
      correctOptionId: "ip-mask",
      explanation:
        "同一セグメントかどうかは、IP アドレスとサブネットマスクをセットで見ます。"
    }
  },
  "services-basics": {
    id: "services-basics",
    shortLabel: "Svc",
    title: "DNS / DHCP / NTP",
    summary:
      "DNS、DHCP、NTP は日常的なネットワーク運用でよく出る主要サービスです。役割を混同しないことが Network+ では重要です。",
    checkpoints: [
      "DNS は名前解決、DHCP は IP 配布、NTP は時刻同期だと説明できる",
      "DHCP 失敗時の代表症状をイメージできる",
      "名前解決障害と IP 疎通障害を分けて考えられる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Operations"],
    helpTags: ["役立つ: サービス障害の切り分け", "役立つ: 基本サービスの整理"],
    miniQuiz: {
      prompt: "端末へ IP アドレスを自動配布するサービスはどれですか。",
      options: [
        { id: "dns", label: "A", body: "DNS" },
        { id: "dhcp", label: "B", body: "DHCP" },
        { id: "ntp", label: "C", body: "NTP" }
      ],
      correctOptionId: "dhcp",
      explanation:
        "DHCP は IP アドレス、サブネットマスク、ゲートウェイなどを自動配布します。"
    },
    reinforcementQuiz: {
      prompt: "ホスト名から IP アドレスを調べる役割を持つのはどれですか。",
      options: [
        { id: "dns", label: "A", body: "DNS" },
        { id: "dhcp", label: "B", body: "DHCP" },
        { id: "ntp", label: "C", body: "NTP" }
      ],
      correctOptionId: "dns",
      explanation:
        "DNS は名前解決を担当します。時刻同期は NTP、IP 配布は DHCP です。"
    }
  },
  "ports-protocols-basics": {
    id: "ports-protocols-basics",
    shortLabel: "Ports",
    title: "ポート番号と主要プロトコル",
    summary:
      "HTTP/HTTPS、DNS、DHCP、SSH、RDP、SNMP などの主要プロトコルと代表ポートを押さえる、高頻出の基礎です。",
    checkpoints: [
      "HTTPS 443、SSH 22、DNS 53 などの代表例を言える",
      "TCP と UDP の違いをざっくり説明できる",
      "サービス障害でポート番号確認が必要だと分かる"
    ],
    examCoverageTags: ["試験範囲: Networking Concepts", "試験範囲: Security"],
    helpTags: ["役立つ: サービス障害の原因特定", "役立つ: 問題文の読み分け"],
    miniQuiz: {
      prompt: "HTTPS の代表ポート番号はどれですか。",
      options: [
        { id: "80", label: "A", body: "80" },
        { id: "443", label: "B", body: "443" },
        { id: "53", label: "C", body: "53" }
      ],
      correctOptionId: "443",
      explanation:
        "HTTPS は 443 が代表です。80 は HTTP、53 は DNS に関連します。"
    },
    reinforcementQuiz: {
      prompt: "DNS の代表ポート番号はどれですか。",
      options: [
        { id: "22", label: "A", body: "22" },
        { id: "53", label: "B", body: "53" },
        { id: "3389", label: "C", body: "3389" }
      ],
      correctOptionId: "53",
      explanation:
        "DNS は 53、SSH は 22、RDP は 3389 です。"
    }
  },
  "vlan-basics": {
    id: "vlan-basics",
    shortLabel: "VLAN",
    title: "VLAN",
    summary:
      "VLAN は1台のスイッチの中でネットワークを論理的に分ける仕組みです。部署ごとの分離やブロードキャスト制御の基礎になります。",
    checkpoints: [
      "VLAN がレイヤー2で端末グループを分ける仕組みだと説明できる",
      "access port と trunk port の違いが分かる",
      "別 VLAN 同士はそのままでは通信できないと理解している"
    ],
    examCoverageTags: ["試験範囲: Implementation", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: VLAN障害の切り分け", "役立つ: ポート設定の確認"],
    miniQuiz: {
      prompt: "VLAN の説明として最も正しいものはどれですか。",
      options: [
        { id: "layer2-group", label: "A", body: "レイヤー2で端末グループを論理的に分ける仕組み" },
        { id: "ip-only", label: "B", body: "IP アドレスを自動配布する仕組み" },
        { id: "internet", label: "C", body: "インターネットへ直接接続するための回線" }
      ],
      correctOptionId: "layer2-group",
      explanation:
        "VLAN はレイヤー2で端末グループを分ける仕組みです。"
    },
    reinforcementQuiz: {
      prompt: "別 VLAN の端末同士が通信するには何が必要ですか。",
      options: [
        { id: "routing", label: "A", body: "ルーティングや SVI などのレイヤー3機能" },
        { id: "nothing", label: "B", body: "同じスイッチに挿すだけでよい" },
        { id: "color", label: "C", body: "ケーブルの色をそろえる" }
      ],
      correctOptionId: "routing",
      explanation:
        "別 VLAN 同士を通信させるには、レイヤー3の仕組みが必要です。"
    }
  },
  "switch-port-basics": {
    id: "switch-port-basics",
    shortLabel: "Ports",
    title: "Access と Trunk",
    summary:
      "access port は1つの VLAN に端末を所属させるポート、trunk port は複数 VLAN をまとめて運ぶポートです。VLAN 問題の土台になります。",
    checkpoints: [
      "PC は access、スイッチ間は trunk が基本だと分かる",
      "allowed VLAN の意味を説明できる",
      "port mode の設定ミスが障害原因になりやすいと理解している"
    ],
    examCoverageTags: ["試験範囲: Implementation", "試験範囲: Operations"],
    helpTags: ["役立つ: trunk障害の切り分け", "役立つ: ポート設定確認"],
    miniQuiz: {
      prompt: "複数 VLAN を1本のリンクで運ぶときに使うのはどれですか。",
      options: [
        { id: "access", label: "A", body: "access port" },
        { id: "trunk", label: "B", body: "trunk port" },
        { id: "console", label: "C", body: "console port" }
      ],
      correctOptionId: "trunk",
      explanation:
        "複数 VLAN を1本のリンクで運ぶのは trunk port です。"
    },
    reinforcementQuiz: {
      prompt: "PC がつながる一般的なポート設定として適切なのはどれですか。",
      options: [
        { id: "access", label: "A", body: "access port" },
        { id: "trunk", label: "B", body: "trunk port" },
        { id: "mirror", label: "C", body: "mirror port" }
      ],
      correctOptionId: "access",
      explanation:
        "一般的な PC は access port へ接続します。"
    }
  },
  "routing-basics": {
    id: "routing-basics",
    shortLabel: "Route",
    title: "ルーティングの基礎",
    summary:
      "ルーティングは別ネットワークへパケットを届けるための仕組みです。デフォルトルート、次ホップ、静的ルートの意味を押さえるのが第一歩です。",
    checkpoints: [
      "router が別ネットワークへ届ける役割だと説明できる",
      "デフォルトルートと次ホップの意味が分かる",
      "静的ルートと動的ルーティングの違いをざっくり説明できる"
    ],
    examCoverageTags: ["試験範囲: Implementation", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: 別ネットワーク疎通の確認", "役立つ: gatewayの次の理解"],
    miniQuiz: {
      prompt: "別ネットワークへパケットを届ける中心的な役割を持つ機器はどれですか。",
      options: [
        { id: "switch", label: "A", body: "L2 スイッチ" },
        { id: "router", label: "B", body: "router / L3 機能" },
        { id: "patch", label: "C", body: "パッチパネル" }
      ],
      correctOptionId: "router",
      explanation:
        "別ネットワークへ届けるのは router や L3 スイッチの役割です。"
    },
    reinforcementQuiz: {
      prompt: "個別ルートが無い宛先へ広く送るための代表的なルートはどれですか。",
      options: [
        { id: "default", label: "A", body: "デフォルトルート" },
        { id: "vlan", label: "B", body: "VLAN ルート" },
        { id: "arp", label: "C", body: "ARP ルート" }
      ],
      correctOptionId: "default",
      explanation:
        "デフォルトルートは、個別ルートが無い宛先へ送るための代表的なルートです。"
    }
  },
  "wireless-basics": {
    id: "wireless-basics",
    shortLabel: "Wi-Fi",
    title: "無線LANの基礎",
    summary:
      "SSID、チャネル、周波数帯、WPA2/WPA3、干渉といった、無線 LAN 問題の基本語彙と見方を押さえる基礎です。",
    checkpoints: [
      "SSID が無線ネットワーク名だと分かる",
      "2.4GHz と 5GHz のざっくりした違いを説明できる",
      "干渉や距離が無線品質に影響すると理解している"
    ],
    examCoverageTags: ["試験範囲: Implementation", "試験範囲: Security"],
    helpTags: ["役立つ: Wi-Fi障害の切り分け", "役立つ: 無線設定の整理"],
    miniQuiz: {
      prompt: "無線ネットワーク名として利用者に見えるものはどれですか。",
      options: [
        { id: "ssid", label: "A", body: "SSID" },
        { id: "mac", label: "B", body: "MAC アドレス" },
        { id: "ttl", label: "C", body: "TTL" }
      ],
      correctOptionId: "ssid",
      explanation:
        "SSID は利用者に見える無線ネットワーク名です。"
    },
    reinforcementQuiz: {
      prompt: "無線品質低下の原因としてよくあるものはどれですか。",
      options: [
        { id: "interference", label: "A", body: "干渉や距離の問題" },
        { id: "subnet", label: "B", body: "サブネットマスクだけの問題" },
        { id: "clipboard", label: "C", body: "クリップボード容量" }
      ],
      correctOptionId: "interference",
      explanation:
        "無線は干渉、距離、障害物、チャネル設計の影響を受けやすいです。"
    }
  },
  "security-basics": {
    id: "security-basics",
    shortLabel: "Sec",
    title: "ネットワークセキュリティ基礎",
    summary:
      "CIA、MFA、AAA、セグメンテーション、Zero Trust など、Network+ で必要なセキュリティの基本概念を整理する基礎です。",
    checkpoints: [
      "Confidentiality / Integrity / Availability の意味を説明できる",
      "MFA と AAA の役割をざっくり説明できる",
      "セグメンテーションが被害範囲縮小に効くと理解している"
    ],
    examCoverageTags: ["試験範囲: Security", "試験範囲: Networking Concepts"],
    helpTags: ["役立つ: セキュリティ問題の土台", "役立つ: アクセス制御の理解"],
    miniQuiz: {
      prompt: "多要素認証を表すものはどれですか。",
      options: [
        { id: "mfa", label: "A", body: "MFA" },
        { id: "arp", label: "B", body: "ARP" },
        { id: "vlsm", label: "C", body: "VLSM" }
      ],
      correctOptionId: "mfa",
      explanation:
        "MFA は多要素認証です。セキュリティ強化の代表的な考え方です。"
    },
    reinforcementQuiz: {
      prompt: "被害範囲を小さくするためにネットワークを分ける考え方はどれですか。",
      options: [
        { id: "segment", label: "A", body: "セグメンテーション" },
        { id: "mirror", label: "B", body: "ポートミラーリング" },
        { id: "patch", label: "C", body: "パッチケーブル" }
      ],
      correctOptionId: "segment",
      explanation:
        "セグメンテーションは、被害や障害の影響範囲を小さくするのに有効です。"
    }
  },
  "acl-basics": {
    id: "acl-basics",
    shortLabel: "ACL",
    title: "ACL",
    summary:
      "ACL は permit と deny のルールで通信を制御する仕組みです。順番と適用場所が重要になります。",
    checkpoints: [
      "permit と deny の意味を説明できる",
      "ACL は上から順に評価されると理解している",
      "どこに適用するかで影響が大きく変わると分かる"
    ],
    examCoverageTags: ["試験範囲: Security", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: 通信制御の理解", "役立つ: ルール順序の確認"],
    miniQuiz: {
      prompt: "ACL の基本的な役割として正しいものはどれですか。",
      options: [
        { id: "filter", label: "A", body: "通信を許可または拒否して制御する" },
        { id: "dhcp", label: "B", body: "IP アドレスを自動配布する" },
        { id: "vlan", label: "C", body: "VLAN を作成する" }
      ],
      correctOptionId: "filter",
      explanation:
        "ACL は通信を許可または拒否して制御するルールです。"
    },
    reinforcementQuiz: {
      prompt: "ACL の確認で重要な考え方はどれですか。",
      options: [
        { id: "order", label: "A", body: "上から順に評価される順番を見る" },
        { id: "color", label: "B", body: "ポートの色を見る" },
        { id: "speed", label: "C", body: "回線速度だけを見る" }
      ],
      correctOptionId: "order",
      explanation:
        "ACL は上から順に評価されるので、順番が非常に重要です。"
    }
  },
  "operations-basics": {
    id: "operations-basics",
    shortLabel: "Ops",
    title: "運用と監視の基礎",
    summary:
      "図面、ラベル、IPAM、ログ、SNMP、バックアップ、変更管理など、Network+ の運用分野で問われる項目を整理する基礎です。",
    checkpoints: [
      "論理図と物理図の違いが分かる",
      "ログや監視が障害対応に役立つ理由を説明できる",
      "変更管理やバックアップの重要性を理解している"
    ],
    examCoverageTags: ["試験範囲: Operations", "試験範囲: Troubleshooting"],
    helpTags: ["役立つ: 運用系問題の整理", "役立つ: 監視情報の読み取り"],
    miniQuiz: {
      prompt: "機器設定を変更する前に特に大切なものとして適切なのはどれですか。",
      options: [
        { id: "backup", label: "A", body: "設定バックアップと変更計画" },
        { id: "wallpaper", label: "B", body: "壁紙の変更" },
        { id: "speaker", label: "C", body: "スピーカー音量" }
      ],
      correctOptionId: "backup",
      explanation:
        "運用では、変更前のバックアップと変更計画がとても重要です。"
    },
    reinforcementQuiz: {
      prompt: "監視や状態確認に関連する代表的な仕組みはどれですか。",
      options: [
        { id: "snmp", label: "A", body: "SNMP" },
        { id: "vlan", label: "B", body: "VLAN" },
        { id: "cidr", label: "C", body: "CIDR" }
      ],
      correctOptionId: "snmp",
      explanation:
        "SNMP は監視や状態取得でよく使われる代表的な仕組みです。"
    }
  },
  "troubleshooting-basics": {
    id: "troubleshooting-basics",
    shortLabel: "TS",
    title: "トラブルシュート手順",
    summary:
      "CompTIA が重視する6段階のトラブルシュート手順を押さえる基礎です。単発知識よりも、順番を守って切り分ける力が重要です。",
    checkpoints: [
      "6段階の手順をおおまかに説明できる",
      "いきなり設定変更せず、症状確認から入る意味が分かる",
      "原因仮説と検証を分けて考えられる"
    ],
    examCoverageTags: ["試験範囲: Troubleshooting", "試験範囲: Operations"],
    helpTags: ["役立つ: 実践問題の考え方", "役立つ: 障害対応の順番"],
    miniQuiz: {
      prompt: "CompTIA のトラブルシュート手順で最初にやることとして最も近いものはどれですか。",
      options: [
        { id: "identify", label: "A", body: "問題を特定して症状を確認する" },
        { id: "change", label: "B", body: "すぐに設定を変更する" },
        { id: "replace", label: "C", body: "すぐに機器を交換する" }
      ],
      correctOptionId: "identify",
      explanation:
        "最初は問題の特定と症状確認です。いきなり変更すると切り分けが崩れます。"
    },
    reinforcementQuiz: {
      prompt: "原因の仮説を立てた後に行うこととして適切なのはどれですか。",
      options: [
        { id: "test", label: "A", body: "仮説を検証する" },
        { id: "panic", label: "B", body: "別件として諦める" },
        { id: "erase", label: "C", body: "設定を全部消す" }
      ],
      correctOptionId: "test",
      explanation:
        "仮説を立てたら、その仮説を検証して正しいか確認します。"
    }
  }
};

export const foundationOrder: FoundationModuleId[] = [
  "osi-basics",
  "cables-basics",
  "ip-basics",
  "subnet-basics",
  "services-basics",
  "ports-protocols-basics",
  "vlan-basics",
  "switch-port-basics",
  "routing-basics",
  "wireless-basics",
  "security-basics",
  "acl-basics",
  "operations-basics",
  "troubleshooting-basics"
];

export function isFoundationModuleId(value: string): value is FoundationModuleId {
  return foundationOrder.includes(value as FoundationModuleId);
}

export function getFoundationModuleById(id: FoundationModuleId) {
  return foundationModules[id];
}

function containsAny(text: string, keywords: string[]) {
  const lowered = text.toLowerCase();
  return keywords.some((keyword) => lowered.includes(keyword.toLowerCase()));
}

function normalizeExplicitFoundationIds(ids?: string[]) {
  if (!ids?.length) {
    return [];
  }

  const explicit = new Set(
    ids.filter((id): id is FoundationModuleId => foundationOrder.includes(id as FoundationModuleId))
  );

  return foundationOrder.filter((id) => explicit.has(id));
}

export function deriveMissionFoundationIds(mission: LearningMission) {
  const explicit = normalizeExplicitFoundationIds(mission.foundationIds);

  if (explicit.length > 0) {
    return explicit;
  }

  const text = `${mission.title} ${mission.scenarioBody} ${mission.canonicalAnswer} ${mission.whyItMatters} ${mission.vocabulary
    .map((entry) => `${entry.label} ${entry.definition} ${entry.examTips ?? ""}`)
    .join(" ")}`.toLowerCase();
  const required = new Set<FoundationModuleId>(["osi-basics"]);

  if (containsAny(text, ["cable", "fiber", "fibre", "rj45", "sfp", "duplex", "link light", "physical"])) {
    required.add("cables-basics");
  }

  if (containsAny(text, ["ip", "gateway", "default gateway", "addressing", "apipa"])) {
    required.add("ip-basics");
  }

  if (containsAny(text, ["subnet", "mask", "/24", "/25", "/26", "/27", "/28", "cidr"])) {
    required.add("subnet-basics");
  }

  if (containsAny(text, ["dns", "dhcp", "ntp", "time sync", "name resolution"])) {
    required.add("services-basics");
  }

  if (
    containsAny(text, [
      "https",
      "http",
      "ssh",
      "rdp",
      "snmp",
      "53",
      "67",
      "68",
      "80",
      "110",
      "143",
      "161",
      "162",
      "389",
      "443",
      "3389",
      "tcp",
      "udp",
      "port"
    ])
  ) {
    required.add("ports-protocols-basics");
  }

  if (containsAny(text, ["vlan", "switchport", "broadcast domain"])) {
    required.add("vlan-basics");
  }

  if (containsAny(text, ["trunk", "access", "allowed vlan", "native vlan", "802.1q"])) {
    required.add("switch-port-basics");
  }

  if (containsAny(text, ["route", "routing", "ospf", "bgp", "static route", "next hop", "router", "nat"])) {
    required.add("routing-basics");
  }

  if (containsAny(text, ["wireless", "wifi", "wi-fi", "ssid", "wpa", "wpa2", "wpa3", "channel", "interference", "ap"])) {
    required.add("wireless-basics");
  }

  if (containsAny(text, ["security", "mfa", "aaa", "radius", "tacacs", "zero trust", "segmentation", "firewall"])) {
    required.add("security-basics");
  }

  if (containsAny(text, ["acl", "permit", "deny", "filter"])) {
    required.add("acl-basics");
  }

  if (containsAny(text, ["snmp", "baseline", "backup", "change", "diagram", "ipam", "log", "monitor", "documentation"])) {
    required.add("operations-basics");
  }

  if (containsAny(text, ["troubleshoot", "ping", "traceroute", "latency", "packet loss", "symptom", "issue"])) {
    required.add("troubleshooting-basics");
  }

  return foundationOrder.filter((id) => required.has(id));
}

export function getFoundationModules(ids: FoundationModuleId[]) {
  return ids.map((id) => foundationModules[id]);
}
