import type { LearningMission } from "@/lib/missions/types";

const mockExamMissions: LearningMission[] = [
  {
    id: "mock-exam-vlan",
    title: "VLAN 30 だけ通信できない",
    domainLabel: "Troubleshooting",
    scenarioBody:
      "支店スイッチ配下で VLAN 30 のユーザーだけが社内サーバーへ到達できません。VLAN 10 と 20 は正常です。前日の夜に配線変更と設定変更がありました。",
    canonicalAnswer:
      "trunk の allowed VLAN と native VLAN を確認し、アクセスポートの VLAN 割り当て、SVI 状態、ACL 適用有無の順で切り分けます。",
    whyItMatters:
      "VLAN 障害はユーザー影響が局所的に見えても、音声や監視ネットワークに波及しやすく、順序立てた切り分けが重要です。",
    missionType: "hybrid",
    difficultyLevel: 3,
    estimatedTimeSec: 360,
    options: [
      { id: "vlan-a", label: "A", body: "trunk の allowed VLAN と native VLAN を確認する", isCorrect: true },
      { id: "vlan-b", label: "B", body: "PC を再起動して現象が消えるか待つ" },
      { id: "vlan-c", label: "C", body: "該当 access ポートの VLAN 割り当てを確認する", isCorrect: true },
      { id: "vlan-d", label: "D", body: "別のスイッチを無条件で交換する" }
    ],
    vocabulary: []
  },
  {
    id: "mock-exam-dhcp",
    title: "新規端末だけ IP アドレスを取得できない",
    domainLabel: "Networking Fundamentals",
    scenarioBody:
      "新しく増設したフロアで、既存端末は動く一方、新規端末だけ APIPA になります。DHCP サーバー自体は稼働中です。",
    canonicalAnswer:
      "DHCP スコープ残量、VLAN ごとの helper-address、リレー経路、ポート認証や MAC フィルタの影響を優先して確認します。",
    whyItMatters:
      "DHCP 障害は初動が遅れると端末増設や入れ替えが一気に止まり、運用チーム全体のボトルネックになります。",
    missionType: "hybrid",
    difficultyLevel: 2,
    estimatedTimeSec: 300,
    options: [
      { id: "dhcp-a", label: "A", body: "DHCP スコープ残量を確認する", isCorrect: true },
      { id: "dhcp-b", label: "B", body: "helper-address の設定を確認する", isCorrect: true },
      { id: "dhcp-c", label: "C", body: "すべてのクライアント NIC を交換する" },
      { id: "dhcp-d", label: "D", body: "DNS レコードだけ更新する" }
    ],
    vocabulary: []
  },
  {
    id: "mock-exam-wifi",
    title: "会議室だけ Wi-Fi が遅い",
    domainLabel: "Network Implementations",
    scenarioBody:
      "会議室の無線だけが極端に遅く、昼休み前後で悪化します。SSID は全館共通で、認証失敗は発生していません。",
    canonicalAnswer:
      "チャネル干渉、帯域幅設定、AP の配置、接続クライアント数、バックホール速度を確認して輻輳要因を絞り込みます。",
    whyItMatters:
      "無線品質はユーザー体感に直結し、会議や来客対応の印象を大きく左右します。",
    missionType: "hybrid",
    difficultyLevel: 2,
    estimatedTimeSec: 240,
    options: [
      { id: "wifi-a", label: "A", body: "チャネル干渉を測定する", isCorrect: true },
      { id: "wifi-b", label: "B", body: "AP の同時接続数を確認する", isCorrect: true },
      { id: "wifi-c", label: "C", body: "すべて 2.4GHz に固定する" },
      { id: "wifi-d", label: "D", body: "DHCP サーバーを再起動する" }
    ],
    vocabulary: []
  },
  {
    id: "mock-exam-vpn",
    title: "VPN 接続後に社内 DNS だけ解決できない",
    domainLabel: "Network Security",
    scenarioBody:
      "在宅ユーザーは VPN 接続自体には成功しますが、社内ホスト名だけ名前解決できません。IP 直打ちでは一部通信できます。",
    canonicalAnswer:
      "VPN クライアントへ配布される DNS サーバー、split-tunnel 設定、DNS サフィックス、ACL の順に確認します。",
    whyItMatters:
      "VPN 障害は接続成功に見えても業務利用不能になりやすく、DNS とルーティングを分けて考える必要があります。",
    missionType: "hybrid",
    difficultyLevel: 4,
    estimatedTimeSec: 360,
    options: [
      { id: "vpn-a", label: "A", body: "VPN 配布 DNS 設定を確認する", isCorrect: true },
      { id: "vpn-b", label: "B", body: "split tunnel の対象経路を確認する", isCorrect: true },
      { id: "vpn-c", label: "C", body: "社内 DNS サーバーをインターネットへ公開する" },
      { id: "vpn-d", label: "D", body: "ユーザー PC を初期化する" }
    ],
    vocabulary: []
  },
  {
    id: "mock-exam-stp",
    title: "スイッチ追加後に一部セグメントで断続的なループ",
    domainLabel: "Troubleshooting",
    scenarioBody:
      "新しいスイッチを追加してから、一部の VLAN で断続的なパケットロスが発生しています。LED は安定しており、ケーブル断ではありません。",
    canonicalAnswer:
      "STP のルートブリッジ、ポートロール、BPDU Guard や PortFast の設定、冗長配線の有無を確認します。",
    whyItMatters:
      "ループは一見小さな障害でも広範囲に影響し、ネットワーク全体を不安定にするため初動の優先度が高いです。",
    missionType: "hybrid",
    difficultyLevel: 4,
    estimatedTimeSec: 420,
    options: [
      { id: "stp-a", label: "A", body: "STP のルートブリッジを確認する", isCorrect: true },
      { id: "stp-b", label: "B", body: "PortFast と BPDU Guard を確認する", isCorrect: true },
      { id: "stp-c", label: "C", body: "DNS キャッシュを削除する" },
      { id: "stp-d", label: "D", body: "DHCP リース時間を短縮する" }
    ],
    vocabulary: []
  },
  {
    id: "mock-exam-firewall",
    title: "新しい FW ルール適用後に SaaS だけ接続不可",
    domainLabel: "Network Operations",
    scenarioBody:
      "新規ファイアウォールルール適用後、Web 閲覧はできるのに特定 SaaS だけ接続できなくなりました。証明書エラーは出ていません。",
    canonicalAnswer:
      "送信先 FQDN / IP 範囲、TLS インスペクション、プロキシ経路、ログ上の deny を確認し、ルール条件を特定します。",
    whyItMatters:
      "SaaS 障害はアプリ側の問題と誤認しやすく、FW・プロキシ・DNS を横断して見る力が必要です。",
    missionType: "hybrid",
    difficultyLevel: 3,
    estimatedTimeSec: 300,
    options: [
      { id: "fw-a", label: "A", body: "FW ログの deny を確認する", isCorrect: true },
      { id: "fw-b", label: "B", body: "TLS インスペクションの影響を確認する", isCorrect: true },
      { id: "fw-c", label: "C", body: "クライアントの壁紙を変更する" },
      { id: "fw-d", label: "D", body: "物理 NIC をすべて交換する" }
    ],
    vocabulary: []
  }
];

export function getMockExamMissions(count: number) {
  if (count <= mockExamMissions.length) {
    return mockExamMissions.slice(0, count);
  }

  const expanded = [...mockExamMissions];

  while (expanded.length < count) {
    const base = mockExamMissions[expanded.length % mockExamMissions.length];
    expanded.push({
      ...base,
      id: `${base.id}-${expanded.length + 1}`,
      title: `${base.title} #${expanded.length + 1}`
    });
  }

  return expanded;
}
