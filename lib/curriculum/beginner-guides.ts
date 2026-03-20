import type { FoundationModuleId } from "@/lib/curriculum/catalog";

export type BeginnerGuide = {
  title: string;
  promise: string;
  analogyTitle: string;
  analogyBody: string;
  firstLookTitle: string;
  firstLookSteps: string[];
  terms: Array<{
    term: string;
    plain: string;
  }>;
  questionBridge: string;
};

const beginnerGuides: Record<FoundationModuleId, BeginnerGuide> = {
  "osi-basics": {
    title: "OSI は『どの層の話か』を見分けるための地図です。",
    promise: "VLAN は L2、IP は L3、TCP/UDP は L4 と結び付けられるようになると問題文が読みやすくなります。",
    analogyTitle: "たとえると",
    analogyBody:
      "建物のトラブルを調べるときに、電気、水道、鍵、受付のどこを見るかを分ける感覚に近いです。OSI はネットワーク版の分類表です。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: [
      "L1: ケーブルやリンクが生きているか",
      "L2: VLAN や switchport が合っているか",
      "L3: IP、mask、gateway が合っているか"
    ],
    terms: [
      { term: "データリンク層", plain: "VLAN や MAC を扱う層です。" },
      { term: "ネットワーク層", plain: "IP や routing を扱う層です。" },
      { term: "トランスポート層", plain: "TCP/UDP やポート番号を扱う層です。" }
    ],
    questionBridge: "問題文に VLAN が出たら L2、IP が出たら L3 と結び付けて読む練習をすると強くなります。"
  },
  "cables-basics": {
    title: "通信の前に、そもそも信号が通っているかを見る基礎です。",
    promise: "物理層を先に疑えるようになると、無駄な設定変更を減らせます。",
    analogyTitle: "たとえると",
    analogyBody: "電気が来ていないのにアプリの設定を直しても意味がないのと同じで、まず線とポートが生きているかを見ます。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["ケーブル断や差し込み不良がないか", "リンクランプが点いているか", "銅線か光か、媒体が合っているか"],
    terms: [
      { term: "RJ45", plain: "一般的な Ethernet の銅線コネクタです。" },
      { term: "SFP", plain: "光や一部銅線で使う着脱式モジュールです。" },
      { term: "duplex", plain: "送受信方式の設定で、ずれると性能問題が出ます。" }
    ],
    questionBridge: "リンクランプが消えている、SFP を替えた直後から不通、という記述があればまず物理層から考えます。"
  },
  "ip-basics": {
    title: "IP は端末の住所、gateway は外へ出る出口です。",
    promise: "IP、mask、gateway の3点をセットで見る習慣が付くと、IP 問題の正答率が上がります。",
    analogyTitle: "たとえると",
    analogyBody: "住所だけでは同じ町か別の町か分からず、町の外へ出るには出口が必要です。その役割を分担しているのが IP、mask、gateway です。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["IP が想定どおりか", "mask が合っているか", "gateway が設定されているか"],
    terms: [
      { term: "IPアドレス", plain: "端末の論理的な住所です。" },
      { term: "デフォルトゲートウェイ", plain: "別ネットワークへ出る出口です。" },
      { term: "DHCP", plain: "IP 設定を自動配布する仕組みです。" }
    ],
    questionBridge: "『同じネットワークは行けるが外へ出られない』なら、gateway の確認が強い一手です。"
  },
  "subnet-basics": {
    title: "サブネットマスクは『同じネットワークかどうか』を決める値です。",
    promise: "IP と mask をセットで見られるようになると、同一セグメント判定が楽になります。",
    analogyTitle: "たとえると",
    analogyBody: "住所のうち、どこまでが町名でどこからが番地かを決めるルールのようなものです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["IP と mask を並べる", "同じネットワーク部か考える", "別なら gateway や routing を疑う"],
    terms: [
      { term: "ネットワーク部", plain: "同じネットワークを表す共通部分です。" },
      { term: "ホスト部", plain: "その中の各端末を区別する部分です。" },
      { term: "CIDR", plain: "/24 のようにビット数で表す書き方です。" }
    ],
    questionBridge: "『同じスイッチなのに通信できない』という問題でも、mask のせいで別ネットワークかもしれないと考えられるようになります。"
  },
  "services-basics": {
    title: "DNS、DHCP、NTP は役割がまったく違う主要サービスです。",
    promise: "名前解決、IP 配布、時刻同期を分けて考えられるようになると、サービス障害の切り分けが楽になります。",
    analogyTitle: "たとえると",
    analogyBody: "案内所、住所配布窓口、時計合わせ係のように、それぞれ別の役目を持っています。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["IP がそもそも取れているか", "名前解決だけ失敗していないか", "必要なら時刻ズレを疑う"],
    terms: [
      { term: "DNS", plain: "ホスト名を IP に変換します。" },
      { term: "DHCP", plain: "IP 設定を自動配布します。" },
      { term: "NTP", plain: "時刻同期を行います。" }
    ],
    questionBridge: "『IP で直接なら届くが名前では届かない』なら DNS を疑う、といった読み方ができます。"
  },
  "ports-protocols-basics": {
    title: "ポート番号は、どのサービスの話かを見抜くヒントです。",
    promise: "数字だけでなく用途と一緒に覚えると、問題文からサービスが見えるようになります。",
    analogyTitle: "たとえると",
    analogyBody: "建物の部屋番号を見ると、受付なのか会議室なのか見当が付くのに似ています。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["ポート番号をサービスに変換する", "TCP か UDP かを見る", "そのサービスの役割を思い出す"],
    terms: [
      { term: "443", plain: "HTTPS の代表ポートです。" },
      { term: "53", plain: "DNS の代表ポートです。" },
      { term: "22", plain: "SSH の代表ポートです。" }
    ],
    questionBridge: "ACL や firewall の問題でポート番号が出たら、まず『それはどのサービスか』を考えると整理しやすいです。"
  },
  "vlan-basics": {
    title: "VLAN はスイッチの中でネットワークを論理的に分ける仕組みです。",
    promise: "VLAN が L2 の話だと分かるだけで、実践問題の読みやすさが一気に上がります。",
    analogyTitle: "たとえると",
    analogyBody: "同じフロアでも、仕切りを付けて別の部屋として扱うイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["端末が正しい VLAN にいるか", "port の access/trunk が合っているか", "必要なら L3 の仕組みを確認する"],
    terms: [
      { term: "VLAN", plain: "L2 で端末グループを分ける仕組みです。" },
      { term: "access port", plain: "1つの VLAN に端末を所属させるポートです。" },
      { term: "trunk port", plain: "複数 VLAN をまとめて運ぶポートです。" }
    ],
    questionBridge: "『特定 VLAN だけ通信できない』という症状は、まず L2 の問題として読み始めます。"
  },
  "switch-port-basics": {
    title: "Access と trunk は、port の役割の違いです。",
    promise: "端末用か uplink 用かを見分けられるようになると、VLAN 障害の原因を探しやすくなります。",
    analogyTitle: "たとえると",
    analogyBody: "一般利用者の入口と、複数部署をつなぐ通路を分けて考えるイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["その port が端末用か uplink 用か", "mode が access / trunk のどちらか", "allowed VLAN が必要なら合っているか"],
    terms: [
      { term: "access", plain: "通常の端末を1つの VLAN に入れる設定です。" },
      { term: "trunk", plain: "複数 VLAN をまとめて運ぶ設定です。" },
      { term: "allowed VLAN", plain: "その trunk で通してよい VLAN の一覧です。" }
    ],
    questionBridge: "PC 用ポートなのに trunk、uplink なのに access のようなズレを見抜く問題で役立ちます。"
  },
  "routing-basics": {
    title: "ルーティングは別ネットワークへ届けるための仕組みです。",
    promise: "gateway の先で何が起きるかが見えるようになると、L3 問題に強くなります。",
    analogyTitle: "たとえると",
    analogyBody: "自分の町の外へ荷物を出すときに、配送センターへ渡すイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["同一セグメントかどうか", "gateway までは届くか", "その先で route が必要か"],
    terms: [
      { term: "default route", plain: "個別ルートが無い宛先へ送る代表ルートです。" },
      { term: "next hop", plain: "次にパケットを渡す相手です。" },
      { term: "OSPF", plain: "代表的な動的ルーティングの1つです。" }
    ],
    questionBridge: "『gateway までは届くが、その先へ出られない』なら routing を疑う読み方ができます。"
  },
  "wireless-basics": {
    title: "無線 LAN は、SSID、周波数帯、チャネル、暗号化を整理して読む分野です。",
    promise: "Wi-Fi の問題でも何から見るかが決まるようになります。",
    analogyTitle: "たとえると",
    analogyBody: "見えない道を進むので、地図に相当するチェック項目を持っておくイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["正しい SSID か", "認証設定は合っているか", "干渉や距離の問題がないか"],
    terms: [
      { term: "SSID", plain: "無線ネットワーク名です。" },
      { term: "2.4GHz / 5GHz", plain: "周波数帯です。" },
      { term: "WPA2 / WPA3", plain: "無線の代表的な暗号化方式です。" }
    ],
    questionBridge: "『Wi-Fi は見えるが遅い』『近くではつながるが遠いと切れる』といった症状で考え方が役立ちます。"
  },
  "security-basics": {
    title: "セキュリティは、何を守るかとどう分けるかを考える基礎です。",
    promise: "CIA、MFA、AAA、セグメンテーションを軸に読むと、用語が整理しやすくなります。",
    analogyTitle: "たとえると",
    analogyBody: "建物の鍵、入館証、監視カメラ、立入区画を組み合わせて守るイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["その対策が何を守るか", "認証の話か通信制御の話か", "被害範囲をどう小さくするか"],
    terms: [
      { term: "CIA", plain: "機密性、完全性、可用性の3軸です。" },
      { term: "MFA", plain: "多要素認証です。" },
      { term: "AAA", plain: "認証、認可、記録の考え方です。" }
    ],
    questionBridge: "『この対策は何のためか』を考えられると、セキュリティ問題の選択肢が絞りやすくなります。"
  },
  "acl-basics": {
    title: "ACL は permit と deny のルール表です。",
    promise: "『何を止めるか』『順番』『どこに付けるか』を見られるようになると ACL が読めます。",
    analogyTitle: "たとえると",
    analogyBody: "関係者は通す、一般客は止める、といった入場ルール表に似ています。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["止めたい通信を日本語で整理する", "ルール順序を確認する", "適用場所を確認する"],
    terms: [
      { term: "permit", plain: "通信を許可します。" },
      { term: "deny", plain: "通信を拒否します。" },
      { term: "in / out", plain: "入ってくる方向か、出ていく方向かです。" }
    ],
    questionBridge: "ACL の問題は、設定文そのものより『何を止めたいのか』へ言い換えると読みやすくなります。"
  },
  "operations-basics": {
    title: "運用は、動いているネットワークを守るための分野です。",
    promise: "図面、ログ、監視、バックアップ、変更管理をまとめて考えられるようになります。",
    analogyTitle: "たとえると",
    analogyBody: "地図、作業日誌、監視カメラ、予備鍵をそろえて建物を維持するイメージです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["必要な図面や台帳があるか", "ログや監視情報があるか", "直前の変更履歴がないか"],
    terms: [
      { term: "IPAM", plain: "IP アドレス管理です。" },
      { term: "SNMP", plain: "監視や状態取得に使う仕組みです。" },
      { term: "baseline", plain: "平常時の基準値です。" }
    ],
    questionBridge: "『変更後からおかしい』『ログではこう出ている』といった運用寄りの問題で役立ちます。"
  },
  "troubleshooting-basics": {
    title: "トラブルシュートは、順番を守って原因を絞る作業です。",
    promise: "CompTIA の6段階を意識できると、問題に飛び付かず整理して考えられるようになります。",
    analogyTitle: "たとえると",
    analogyBody: "体調不良でいきなり薬を変えるのではなく、症状確認、原因仮説、検査、対処の順で進める感覚に近いです。",
    firstLookTitle: "最初はここを見る",
    firstLookSteps: ["誰に何が起きているか", "どこまで影響しているか", "直前変更や共通点はあるか"],
    terms: [
      { term: "scope", plain: "影響範囲です。" },
      { term: "hypothesis", plain: "原因の仮説です。" },
      { term: "verify", plain: "仮説が正しいか検証することです。" }
    ],
    questionBridge: "いきなり設定変更せず、症状確認から入る型を持つと、実践問題の精度が上がります。"
  }
};

export function getBeginnerGuide(id: FoundationModuleId) {
  return beginnerGuides[id];
}
