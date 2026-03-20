export type ExamIntelSource = {
  id: string;
  label: string;
  url: string;
  type: "official" | "community";
  checkedAt: string;
};

export type ExamIntelTheme = {
  id: string;
  title: string;
  score: number;
  domains: string[];
  summary: string;
  whyItShowsUp: string;
  studyFocus: string[];
};

export type ExamIntelTrend = {
  id: string;
  title: string;
  signal: "new" | "rising" | "steady";
  summary: string;
  examImpact: string;
};

export type ExamIntelSnapshot = {
  examCode: string;
  examVersionLabel: string;
  updatedAt: string;
  methodology: string;
  restrictions: string[];
  examFacts: {
    label: string;
    value: string;
  }[];
  frequentThemes: ExamIntelTheme[];
  recentTrends: ExamIntelTrend[];
  sources: ExamIntelSource[];
};

export const networkPlusExamIntel: ExamIntelSnapshot = {
  examCode: "N10-009",
  examVersionLabel: "CompTIA Network+ N10-009",
  updatedAt: "2026-03-15",
  methodology:
    "CompTIA公式の公開情報を土台にして、試験比率とN10-009で強化された内容を整理しています。外部の学習リソースは、公開範囲の学習解釈を補強する目的でのみ使っています。",
  restrictions: [
    "実際の試験問題、リーク問題、braindump、復元問題文は集めないし表示しない。",
    "ここにある数値は公式の出題頻度ではなく、このアプリでの学習優先度を示す目安。",
    "試験バージョンが変わったら、傾向は必ず見直す。"
  ],
  examFacts: [
    { label: "試験コード", value: "N10-009" },
    { label: "問題数", value: "最大90問" },
    { label: "試験時間", value: "90分" },
    { label: "合格点", value: "720 / 900" },
    { label: "形式", value: "選択式 + パフォーマンスベース" },
    { label: "開始日", value: "2024-06-20" }
  ],
  frequentThemes: [
    {
      id: "troubleshooting-flow",
      title: "障害切り分けの流れと原因の絞り込み",
      score: 96,
      domains: ["ネットワークトラブルシュート", "ネットワーク運用"],
      summary:
        "トラブルシュートは試験比率が最も高く、公開学習コンテンツでも『暗記した答え』より『順番に切り分ける力』が強調されています。",
      whyItShowsUp:
        "Network+ では、症状の確認、影響範囲の特定、よくある原因の確認、次に取るべき行動を選べるかが繰り返し問われます。",
      studyFocus: ["6段階トラブルシュート", "ツール選び", "症状から原因候補を絞る", "性能障害と接続障害の違い"]
    },
    {
      id: "ip-addressing",
      title: "IPアドレス、サブネット、ゲートウェイ",
      score: 94,
      domains: ["ネットワーク概念", "ネットワークトラブルシュート"],
      summary:
        "アドレス設定のミスは通信不良の定番原因なので、IP、サブネットマスク、デフォルトゲートウェイの理解は今もかなり重要です。",
      whyItShowsUp:
        "単純な知識問題だけでなく、シナリオ問題でも最終原因がIP設定ミスだった、という形でよく使われます。",
      studyFocus: ["IPv4アドレス", "CIDRとサブネットマスク", "同一セグメント判定", "デフォルトゲートウェイ確認"]
    },
    {
      id: "switching-vlan",
      title: "スイッチング、VLAN、トランク",
      score: 91,
      domains: ["ネットワーク実装", "ネットワークトラブルシュート"],
      summary:
        "VLAN所属、trunk動作、ポートの役割は、基礎知識と実務シナリオの両方にまたがるため出題軸になりやすいです。",
      whyItShowsUp:
        "定義問題にも障害シナリオにも使いやすく、『特定VLANだけ不通』のような形で問われやすいです。",
      studyFocus: ["access と trunk", "802.1Q", "allowed VLAN", "SVI と inter-VLAN routing"]
    },
    {
      id: "security-controls",
      title: "セキュリティ制御、ACL、ゼロトラスト",
      score: 88,
      domains: ["ネットワークセキュリティ", "ネットワークトラブルシュート"],
      summary:
        "セキュリティの比率自体は最上位ではありませんが、N10-009では現代的なセキュリティ設計の語彙がより重視されています。",
      whyItShowsUp:
        "用語だけでなく、『どの制御をどこで使うか』を実務判断に結びつけられるかが見られます。",
      studyFocus: ["ACLの役割", "セグメンテーション", "AAA", "ゼロトラスト", "SASE / SSE"]
    },
    {
      id: "operations-monitoring",
      title: "運用、ドキュメント、監視",
      score: 84,
      domains: ["ネットワーク運用"],
      summary:
        "監視、文書化、変更管理、ライフサイクル管理は、N10-009でかなり実務寄りに押さえておきたい領域です。",
      whyItShowsUp:
        "『次に何をすべきか』『どの運用が適切か』のようなベストプラクティス問題に出しやすいテーマです。",
      studyFocus: ["SNMPとログ", "ネットワーク文書", "変更管理", "EOL / EOS", "DR指標"]
    }
  ],
  recentTrends: [
    {
      id: "modern-environments",
      title: "現代的なネットワーク環境",
      signal: "rising",
      summary:
        "CompTIA は N10-009 で、現代的なネットワーク環境と物理設置要件への言及を広げています。",
      examImpact:
        "論理的なネットワーク知識だけでなく、どこにどう機器を置くかまで結びつけて考える問題が増えやすいです。"
    },
    {
      id: "sdn-sdwan-iac",
      title: "SDN、SD-WAN、IaC",
      signal: "new",
      summary:
        "N10-009 では SD-WAN と Infrastructure as Code が、現代的な運用テーマとして明確に追加されています。",
      examImpact:
        "言葉の意味だけでなく、何を解決するのか、どんな場面に合うのかまで理解しておく必要があります。"
    },
    {
      id: "vxlan-idf-mdf",
      title: "VxLAN と IDF / MDF",
      signal: "new",
      summary:
        "新しい試験では VxLAN が入り、あわせて IDF / MDF や物理配置の考え方も目立つようになりました。",
      examImpact:
        "小規模LANだけでなく、少し大きい環境を前提にした用語も追えるようにしておくと強いです。"
    },
    {
      id: "zero-trust-sase",
      title: "ゼロトラストと SASE / SSE",
      signal: "rising",
      summary:
        "セキュリティは従来の境界防御だけでなく、より現代的なアーキテクチャ理解が求められる方向です。",
      examImpact:
        "『なぜ信頼前提を減らすのか』『どうやってポリシーを当てるのか』まで結びつけて押さえる必要があります。"
    },
    {
      id: "foundational-priority",
      title: "それでも基礎が最重要",
      signal: "steady",
      summary:
        "CompTIA は Network+ を基礎資格として位置づけているため、現代トピックが増えても基礎の重要性は変わっていません。",
      examImpact:
        "OSI、IP、サブネット、スイッチング、ルーティング、無線、トラブルシュートは、合格の土台として引き続き中心です。"
    }
  ],
  sources: [
    {
      id: "comptia-network-cert",
      label: "CompTIA公式: Network+ 認定ページ",
      url: "https://www.comptia.org/en-us/certifications/network/",
      type: "official",
      checkedAt: "2026-03-15"
    },
    {
      id: "comptia-what-is-on-exam",
      label: "CompTIA公式ブログ: Network+ 試験内容の解説",
      url: "https://www.comptia.org/en-us/blog/what-is-on-the-comptia-network-exam/",
      type: "official",
      checkedAt: "2026-03-15"
    },
    {
      id: "comptia-n10009-qa",
      label: "CompTIA公式ブログ: N10-009 の変更点",
      url: "https://www.comptia.org/en-us/blog/the-new-network-n10-009-exam-your-questions-answered/",
      type: "official",
      checkedAt: "2026-03-15"
    },
    {
      id: "comptia-unauthorized-materials",
      label: "CompTIA公式ポリシー: 不正な学習資料について",
      url: "https://www.comptia.org/en-us/resources/test-policies/unauthorized-training-materials/",
      type: "official",
      checkedAt: "2026-03-15"
    },
    {
      id: "comptia-candidate-agreement",
      label: "CompTIA公式: Candidate Agreement",
      url: "https://www.comptia.org/en/resources/test-policies/comptia-candidate-agreement/",
      type: "official",
      checkedAt: "2026-03-15"
    },
    {
      id: "messer-vlan",
      label: "Professor Messer: VLAN と trunking",
      url: "https://www.professormesser.com/network-plus/n10-009/n10-009-video/vlans-and-trunking-n10-009/",
      type: "community",
      checkedAt: "2026-03-15"
    },
    {
      id: "messer-logs-monitoring",
      label: "Professor Messer: ログと監視",
      url: "https://www.professormesser.com/network-plus/n10-009/n10-009-video/logs-and-monitoring-n10-009/",
      type: "community",
      checkedAt: "2026-03-15"
    },
    {
      id: "messer-cli-tools",
      label: "Professor Messer: コマンドラインツール",
      url: "https://www.professormesser.com/network-plus/n10-009/n10-009-video/command-line-tools-n10-009/",
      type: "community",
      checkedAt: "2026-03-15"
    }
  ]
};

export function getTopExamIntelThemes(limit = 3) {
  return [...networkPlusExamIntel.frequentThemes].sort((left, right) => right.score - left.score).slice(0, limit);
}
