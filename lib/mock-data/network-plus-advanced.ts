import type { StudyNote, Topic } from "@/domain/exam/types";
import {
  analysesByTopicId as baseAnalysesByTopicId,
  domains as baseDomains,
  examVersion as baseExamVersion,
  objectives as baseObjectives,
  questionsByTopicId as baseQuestionsByTopicId,
  studyNotesByTopicId as baseStudyNotesByTopicId,
  topicProgressById as baseTopicProgressById,
  topics as baseTopics
} from "@/lib/mock-data/network-plus-extended";

function createStudyNote(oneLiner: string, keyPoints: string[], practicalExample: string, supplemental: string): StudyNote {
  return { oneLiner, keyPoints, practicalExample, supplemental };
}

const advancedSummariesByTopicId: Record<string, string> = {
  "topic-subnetting": "CIDRとサブネット設計でアドレス計画と経路集約を最適化する",
  "topic-routing": "宛先プレフィックスに対して最適経路を選択し転送する制御",
  "topic-switching": "MAC学習とVLANでL2転送とブロードキャスト制御を行う",
  "topic-wireless": "周波数設計とセキュリティで無線の性能と安定性を確保する",
  "topic-monitoring": "テレメトリとベースラインで異常を検知する運用基盤",
  "topic-documentation": "変更管理とドキュメントで運用リスクを最小化する",
  "topic-access-control": "最小権限とセグメンテーションでアクセスを制御する",
  "topic-hardening": "管理面の露出を減らし安全な設定を維持する",
  "topic-physical": "物理層の切り分けで障害原因を特定する",
  "topic-dns-dhcp": "DNS/DHCPの経路・設定・リースを検証して復旧する",
  "topic-packet-flow": "L4〜L2のカプセル化と経路判断で通信が成立する",
  "topic-arp": "L2内でIPとMACを解決し転送を成立させる",
  "topic-default-gateway": "外部宛通信の次ホップとして出口を指定する",
  "topic-nat": "プライベートIPを公的IPへ変換し通信を多重化する",
  "topic-dns-basic": "階層型名前空間で名前解決を分散・高速化する",
  "topic-dhcp-basic": "DORAとリース管理でネットワーク設定を自動配布する",
  "topic-port-number": "L4ポートでアプリを識別し通信を分離する"
};

const advancedStudyNotesByTopicId: Record<string, StudyNote> = {
  "topic-subnetting": createStudyNote(
    "CIDRはプレフィックス長でネットワーク境界を定義し、分割や集約に使う。",
    [
      "ネットワーク部とホスト部はプレフィックス長（/24 など）で決まる。",
      "利用可能ホスト数は 2^(ホスト部ビット数) - 2 で計算する。",
      "サブネット分割はブロードキャストドメインを小さくする手段。",
      "VLSMで用途に合わせた可変長サブネットを作れる。",
      "経路集約（サマリ）でルーティング表を削減できる。"
    ],
    "本社の /24 を支社ごとに /27 へ分割し、各支社に 30 台分を割り当てる。",
    "CIDR表記はマスクに直せる（/24=255.255.255.0）。/0 はデフォルトルート。"
  ),
  "topic-routing": createStudyNote(
    "ルーティングは宛先プレフィックスごとに最適経路を選び転送面へ反映する判断。",
    [
      "スタティックは明示的で小規模向き、ダイナミックは変化に強い。",
      "デフォルトルート（0.0.0.0/0）は未知の宛先をまとめて外へ送る。",
      "メトリックは経路の良さ、ADは情報源の優先度を表す。",
      "制御面で計算した経路がFIBに反映され転送面で使われる。"
    ],
    "拠点ルータは本社へ静的デフォルト、社内はOSPFで自動経路を更新する。",
    "収束時間・冗長化・等コスト負荷分散（ECMP）が試験で問われやすい。"
  ),
  "topic-switching": createStudyNote(
    "スイッチはMAC学習でフレームを転送し、VLANでL2セグメントを分割する。",
    [
      "MACアドレステーブルに基づき宛先ポートへ転送する。",
      "VLANはブロードキャストドメインを論理的に分割する。",
      "トランクは802.1Qタグで複数VLANを運ぶ。",
      "アクセスは1つのVLANに固定される。",
      "ループ防止にはSTPが使われる。"
    ],
    "来客用VLANを分け、社内VLANとはトランクで分離したまま運用する。",
    "ネイティブVLANやVLAN間ルーティング（L3スイッチ）が頻出。"
  ),
  "topic-wireless": createStudyNote(
    "無線は周波数設計・チャネル計画・暗号方式が性能と安定性を左右する。",
    [
      "2.4GHzは到達性、5/6GHzは容量と混雑耐性に強い。",
      "チャネル幅と重なりは干渉とスループットに直結する。",
      "WPA3など強い暗号方式が基本、古い方式は避ける。",
      "ローミングはRSSI/SNRとAP配置で体感が変わる。"
    ],
    "会議室は5GHz/6GHz中心、倉庫は2.4GHzで到達性重視にする。",
    "サイトサーベイ、MIMO、チャネル重複はよく問われる。"
  ),
  "topic-monitoring": createStudyNote(
    "監視はテレメトリとベースラインで異常を早期検知する運用の基盤。",
    [
      "SNMPはポーリング/トラップ、syslogはイベント記録に使う。",
      "フロー情報（NetFlowなど）は通信量の可視化に有効。",
      "閾値アラートとベースライン比較を併用する。",
      "時刻同期（NTP）がログ相関に不可欠。"
    ],
    "インターフェースのエラーカウンタ急増で障害を早期検知する。",
    "SIEM連携、ログ保持期間、重要度分類が実務で重要。"
  ),
  "topic-documentation": createStudyNote(
    "変更管理は計画・承認・検証・ロールバックを通じてリスクを抑える。",
    [
      "変更要求→影響評価→承認→実施→検証→記録が基本フロー。",
      "メンテナンス時間とロールバック手順を事前に用意する。",
      "構成管理で設定の差分と履歴を追えるようにする。",
      "図面や資産台帳は復旧と監査の根拠になる。"
    ],
    "ファーム更新を実施し、問題が出たら旧設定に即時戻せるよう準備する。",
    "標準/通常/緊急変更やCABの役割が試験で問われる。"
  ),
  "topic-access-control": createStudyNote(
    "アクセス制御は最小権限とセグメンテーションで不要な通信を遮断する。",
    [
      "ACLはpermit/denyでトラフィックを制御する。",
      "802.1Xはポート認証で端末を識別しRADIUSと連携する。",
      "VLANやセグメント分割で影響範囲を限定する。",
      "デフォルト拒否＋必要分だけ許可が基本。"
    ],
    "ゲストVLANを社内LANから分離し、必要最小限の通信だけ許可する。",
    "NAC、RADIUS、最小権限の考え方が頻出。"
  ),
  "topic-hardening": createStudyNote(
    "デバイスハードニングは管理面の露出を減らし安全設定を維持する。",
    [
      "不要サービスを無効化し攻撃面を小さくする。",
      "管理アクセスはSSH/SNMPv3など安全な方式を使う。",
      "パッチ適用と設定バックアップを定期化する。",
      "AAAで認証・認可・監査を分離する。"
    ],
    "標準テンプレートで初期設定し、変更は必ず記録・レビューする。",
    "管理プレーン/制御プレーンの保護が重要。"
  ),
  "topic-physical": createStudyNote(
    "物理層の障害はケーブル・リンク・速度・二重化を順に切り分ける。",
    [
      "リンクLEDやインターフェース状態を最初に確認する。",
      "ケーブルテスタで断線/短絡/結線ミスを検査する。",
      "速度/二重化の不一致は性能劣化の原因になる。",
      "光ファイバは曲げ・汚れで減衰が起きる。"
    ],
    "ポート交換→パッチ交換→配線ルート確認の順で障害を切り分ける。",
    "ループバックテストやOTDRの役割が問われる。"
  ),
  "topic-dns-dhcp": createStudyNote(
    "DNSは名前解決経路とレコード、DHCPはスコープ/リースを検証する。",
    [
      "DNSは正しいサーバ設定とレコード（A/CNAMEなど）を確認する。",
      "キャッシュの影響で結果が古い場合がある。",
      "DHCPはスコープ枯渇やリース競合が典型障害。",
      "リレー（IP Helper）経由の配布は設定漏れが起きやすい。"
    ],
    "名前解決不可ならnslookupでDNSサーバ/レコードを検証する。",
    "DNSキャッシュのクリア、DHCPリース更新が基本手順。"
  ),
  "topic-packet-flow": createStudyNote(
    "通信はデータがL4で分割され、L3で経路判断され、L2で転送される。",
    [
      "カプセル化で上位データにヘッダが付与される。",
      "同一ネットワークはスイッチ転送、異なる場合はルータ経由。",
      "MTU超過はフラグメントや再送の原因になる。",
      "受信側で逆順にデカプセル化される。"
    ],
    "Web要求はTCPセグメント化→IPパケット化→L2フレーム化されて転送される。",
    "OSI/TCP-IPモデルで各層の役割を整理するのが試験ポイント。"
  ),
  "topic-arp": createStudyNote(
    "ARPは同一L2内でIP→MACを解決し、転送可能な宛先情報を得る。",
    [
      "ARPリクエストはブロードキャスト、リプライはユニキャスト。",
      "解決結果はARPキャッシュに一定時間保存される。",
      "Gratuitous ARPでIP重複検出や更新通知ができる。",
      "ARPスプーフィングはセキュリティ上の注意点。"
    ],
    "外部宛通信でも最初はゲートウェイのMACをARPで取得する。",
    "IPv6はARPではなくNDPを使う。"
  ),
  "topic-default-gateway": createStudyNote(
    "デフォルトゲートウェイは外部宛通信の次ホップとして機能する出口。",
    [
      "宛先がローカルでない場合にゲートウェイへ送る。",
      "ゲートウェイのMACはARPで解決される。",
      "0.0.0.0/0 がデフォルトルートとして扱われる。",
      "複数ゲートウェイはメトリックで優先度が決まる。"
    ],
    "社内PCは外部アクセス時に家庭用ルータへ送信し、その後インターネットへ出る。",
    "不達時はデフォルトゲートウェイ設定を最初に疑う。"
  ),
  "topic-nat": createStudyNote(
    "NAT/PATはプライベートIPを公的IPへ変換し通信を多重化する。",
    [
      "スタティックNATは1対1、ダイナミックNATは範囲で変換する。",
      "PATはポート番号で多数の端末を1つのIPに集約する。",
      "NATテーブルで変換情報を保持する。",
      "エンドツーエンド性が崩れる点に注意する。"
    ],
    "家庭内の複数端末が同一グローバルIPで外部通信できる。",
    "ポートフォワード、NATトラバーサルが試験頻出。"
  ),
  "topic-dns-basic": createStudyNote(
    "DNSは階層的な名前空間を分散管理し、キャッシュで高速化する。",
    [
      "リゾルバは再帰問い合わせで権威DNSに到達する。",
      "A/AAAA/CNAME/MXなど用途別レコードがある。",
      "TTLはキャッシュ保持時間を決める。",
      "権威DNSとキャッシュDNSの役割が異なる。"
    ],
    "社内DNSは外向き問い合わせを上位DNSに再帰し結果をキャッシュする。",
    "DNSSECやスプリットDNSは上級の重要点。"
  ),
  "topic-dhcp-basic": createStudyNote(
    "DHCPはDORAでIP設定を配布し、リースで再利用を管理する。",
    [
      "Discover/Offer/Request/Ack の4段階で割り当てる。",
      "オプションでDNS/ゲートウェイなども配布する。",
      "リース更新はT1/T2で自動延長される。",
      "DHCPリレーで複数セグメントに配布できる。"
    ],
    "新規端末がWi-Fi接続するとIP・DNS・ゲートウェイが自動設定される。",
    "予約割り当てとスコープ枯渇は要確認。"
  ),
  "topic-port-number": createStudyNote(
    "ポート番号はL4でアプリを識別し、通信をソケット単位で分離する。",
    [
      "通信は IP + ポート + プロトコル で特定される。",
      "Well-known(0-1023)、Registered、Ephemeralに区分される。",
      "TCPとUDPは同一ポート番号でも別扱い。",
      "ファイアウォールはポート単位で制御する。"
    ],
    "HTTPSはTCP 443、DNSはUDP 53 で通信する。",
    "PATはポートを使って多数端末を識別する。"
  )
};

export const examVersion = baseExamVersion;
export const domains = baseDomains;
export const objectives = baseObjectives;
export const questionsByTopicId = baseQuestionsByTopicId;
export const topicProgressById = baseTopicProgressById;
export const analysesByTopicId = baseAnalysesByTopicId;

export const topics: Topic[] = baseTopics.map((topic) => ({
  ...topic,
  summary: advancedSummariesByTopicId[topic.id] ?? topic.summary
}));

export const studyNotesByTopicId: Record<string, StudyNote> = {
  ...baseStudyNotesByTopicId,
  ...advancedStudyNotesByTopicId
};
