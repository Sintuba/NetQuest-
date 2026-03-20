import type { AppQuestion, TopicQuestionGroup, TopicSummary } from "@/lib/quiz/types";

const sourceQuestions = [
  {
    topic: "IPアドレス",
    objective_id: "ip-easy-1",
    learning_reference: { summary: "ネットワーク上で相手を特定するための住所のような番号。", target_section: "what" },
    question: "小規模オフィスでPCを新しく1台追加した。通信先を正しく識別するために最も適切な説明はどれか。",
    choices: [
      "IPアドレスは通信先の機器を特定するための番号として使われる",
      "IPアドレスはネットワーク機器の設置場所を示す物理情報である",
      "IPアドレスはアプリケーションごとの通信優先度を決める番号である",
      "IPアドレスは暗号化方式を指定するために使われる"
    ],
    correct_answer: "A",
    explanation: {
      correct: "IPアドレスは通信相手の機器を識別し、行き先を決めるための番号という学習内容のwhatに一致する。",
      incorrect: {
        A: "正解。通信先を識別する役割に合致する。",
        B: "IPアドレスは物理位置ではなく論理的な識別子。",
        C: "通信優先度はQoSの役割でIPアドレスの役割ではない。",
        D: "暗号化方式の指定はTLSなどの別の仕組み。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "IPアドレス",
    objective_id: "ip-medium-1",
    learning_reference: { summary: "通信相手を探すための住所のような番号。", target_section: "how" },
    question: "2つの端末が同じネットワークにいるかを判断したい。最も適切な確認方法はどれか。",
    choices: [
      "IPアドレスのネットワーク部を比較する",
      "IPアドレスのホスト部を比較する",
      "端末のMACアドレスを比較する",
      "DNSサーバーの設定を比較する"
    ],
    correct_answer: "A",
    explanation: {
      correct: "同一ネットワーク判定はネットワーク部の一致で行うというhowの学習内容に合致する。",
      incorrect: {
        A: "正解。ネットワーク部が一致すれば同一ネットワークと判断できる。",
        B: "ホスト部は機器の識別であり判定基準ではない。",
        C: "MACはL2の識別でありIPのネットワーク判定とは別。",
        D: "DNS設定は名前解決用で同一ネットワーク判定とは無関係。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "IPアドレス",
    objective_id: "ip-medium-2",
    learning_reference: { summary: "通信の宛先を階層的に特定する番号体系。", target_section: "why" },
    question: "部門ごとにネットワークを分けて運用したい。IPアドレスがネットワーク部とホスト部に分かれている理由として最も適切なのはどれか。",
    choices: [
      "ネットワーク単位の管理と機器の識別を分けて効率化するため",
      "暗号化キーを短くするため",
      "通信速度を固定するため",
      "機器の物理位置を表すため"
    ],
    correct_answer: "A",
    explanation: {
      correct: "ネットワーク部とホスト部の分離は、管理と識別を効率化するためというwhyに対応する。",
      incorrect: {
        A: "正解。ネットワーク単位の管理と機器識別を分ける目的に合致。",
        B: "暗号化キーとは関係ない。",
        C: "通信速度は物理層や回線の要因。",
        D: "物理位置はIPで表さない。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "IPアドレス",
    objective_id: "ip-hard-1",
    learning_reference: { summary: "経路選択と宛先特定を同時に支える番号体系。", target_section: "examPoint" },
    question: "支店ごとに小さなサブネットを割り当て、ルーティングの集約も行いたい。最も適切な設計方針はどれか。",
    choices: [
      "CIDRで連続したネットワークを確保し経路集約を意識する",
      "各支店に完全にランダムなアドレス範囲を割り当てる",
      "サブネットを使わず全て同一ネットワークにする",
      "IPをすべて固定長/24に統一して集約はしない"
    ],
    correct_answer: "A",
    explanation: {
      correct: "CIDRで連続した範囲を確保し集約するのが経路効率に合うというexamPointに対応。",
      incorrect: {
        A: "正解。集約を意識した設計は経路表を減らせる。",
        B: "ランダム割当は集約を妨げる。",
        C: "同一ネットワークは拠点分離の目的に反する。",
        D: "固定長/24は無駄が多く集約もできない場合がある。"
      }
    },
    question_type: "scenario",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "TCP / UDP",
    objective_id: "tcpudp-easy-1",
    learning_reference: { summary: "TCPは確実に届ける配達、UDPは速さ優先の配達。", target_section: "what" },
    question: "社内で動画配信をする場合、最も適切な選択はどれか。",
    choices: [
      "UDPを使うことで遅延を小さくする",
      "TCPを使い順序制御だけにする",
      "UDPを使うと必ず再送が起きる",
      "TCPを使うと必ず高速になる"
    ],
    correct_answer: "A",
    explanation: {
      correct: "UDPは速度重視で遅延を小さくできるというwhatの理解に合致する。",
      incorrect: {
        A: "正解。リアルタイム性が重要な場面で適切。",
        B: "TCPは信頼性重視で遅延が増えやすい。",
        C: "UDPは再送しない。",
        D: "TCPが必ず高速とは限らない。"
      }
    },
    question_type: "scenario",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "TCP / UDP",
    objective_id: "tcpudp-medium-1",
    learning_reference: { summary: "通信品質と速度を切り替えるための運搬方式。", target_section: "how" },
    question: "ファイル送信とオンライン通話を同時に行う環境で、最も適切な組み合わせはどれか。",
    choices: [
      "ファイル送信はTCP、通話はUDP",
      "ファイル送信はUDP、通話はTCP",
      "両方TCPで統一する",
      "両方UDPで統一する"
    ],
    correct_answer: "A",
    explanation: {
      correct: "TCPは確認・再送で正確性、UDPは遅延最小というhowに対応する。",
      incorrect: {
        A: "正解。用途に合った使い分け。",
        B: "ファイル送信にUDPは欠損が問題になる。",
        C: "通話にTCPは遅延が増える。",
        D: "ファイル送信にUDPは信頼性不足。"
      }
    },
    question_type: "scenario",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "TCP / UDP",
    objective_id: "tcpudp-medium-2",
    learning_reference: { summary: "通信品質と速度を切り替えるための運搬方式。", target_section: "why" },
    question: "監視システムで重要ログを確実に送る必要がある。TCPを選ぶ理由として最も適切なのはどれか。",
    choices: [
      "再送制御により欠損を防げるから",
      "UDPよりヘッダが小さいから",
      "通信が必ず暗号化されるから",
      "LAN内ではUDPが使えないから"
    ],
    correct_answer: "A",
    explanation: {
      correct: "TCPは再送や順序制御で信頼性を確保するためというwhyに合致する。",
      incorrect: {
        A: "正解。欠損防止のためTCPが適切。",
        B: "UDPのほうがヘッダは小さい。",
        C: "暗号化はTLSなど別機能。",
        D: "LAN内でもUDPは使える。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "TCP / UDP",
    objective_id: "tcpudp-hard-1",
    learning_reference: { summary: "通信の信頼性と遅延を調整する設計レイヤ。", target_section: "examPoint" },
    question: "金融取引のリアルタイム通知と音声通話を同一ネットワークで扱う。最も適切な設計判断はどれか。",
    choices: [
      "金融通知はTCP、音声はUDPに分ける",
      "金融通知はUDP、音声はTCPに分ける",
      "どちらもUDPで軽量化する",
      "どちらもTCPで統一する"
    ],
    correct_answer: "A",
    explanation: {
      correct: "信頼性が必須な金融通知はTCP、遅延重視の音声はUDPというexamPoint理解に一致。",
      incorrect: {
        A: "正解。用途に応じた最適解。",
        B: "金融通知にUDPは不適切。",
        C: "金融通知の信頼性が不足。",
        D: "音声にTCPは遅延が増える。"
      }
    },
    question_type: "scenario",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "OSI参照モデル",
    objective_id: "osi-easy-1",
    learning_reference: { summary: "通信を7つの段階に分けて整理する地図のような考え方。", target_section: "what" },
    question: "ネットワーク障害の切り分けでOSI参照モデルを使う目的として最も適切なのはどれか。",
    choices: [
      "問題の層を特定して原因を絞り込むため",
      "暗号化方式を決めるため",
      "IPアドレスを自動設定するため",
      "通信速度を固定するため"
    ],
    correct_answer: "A",
    explanation: {
      correct: "OSIモデルは層で役割分担し、切り分けしやすくするというwhatに合致。",
      incorrect: {
        A: "正解。層ごとの切り分けが目的。",
        B: "暗号化方式決定はOSIの目的ではない。",
        C: "IP自動設定はDHCP。",
        D: "通信速度の固定とは無関係。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "OSI参照モデル",
    objective_id: "osi-medium-1",
    learning_reference: { summary: "通信の役割を層で分業する考え方。", target_section: "example" },
    question: "会議室で突然Wi-Fiが切れた。リンクランプが消えている場合、OSI参照モデルで最も適切な層はどれか。",
    choices: [
      "物理層",
      "ネットワーク層",
      "トランスポート層",
      "セッション層"
    ],
    correct_answer: "A",
    explanation: {
      correct: "ケーブルやリンクは物理層に該当するというexampleに基づく。",
      incorrect: {
        A: "正解。リンク切断はL1の問題。",
        B: "L3はIPやルーティング。",
        C: "L4はTCP/UDP。",
        D: "セッション層は通信管理。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "OSI参照モデル",
    objective_id: "osi-medium-2",
    learning_reference: { summary: "通信の役割を層で分業する考え方。", target_section: "how" },
    question: "Webページが表示されない。IP疎通はあるがHTTPが失敗している場合、最も適切な層はどれか。",
    choices: [
      "アプリケーション層",
      "データリンク層",
      "物理層",
      "ネットワーク層"
    ],
    correct_answer: "A",
    explanation: {
      correct: "IP疎通済みでHTTPが失敗なら上位層の問題というhowの理解に合致。",
      incorrect: {
        A: "正解。HTTPはアプリケーション層。",
        B: "L2はフレームやMAC。",
        C: "L1は物理接続。",
        D: "L3はIP疎通を扱う層。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "OSI参照モデル",
    objective_id: "osi-hard-1",
    learning_reference: { summary: "標準化のために通信機能を分解した参照枠組み。", target_section: "examPoint" },
    question: "L2とL3の違いを問われたとき、最も適切な説明はどれか。",
    choices: [
      "L2はMAC単位の通信、L3はIPによる経路選択",
      "L2はIPルーティング、L3は物理接続",
      "L2は暗号化、L3は圧縮",
      "L2はアプリ処理、L3はユーザー認証"
    ],
    correct_answer: "A",
    explanation: {
      correct: "L2はデータリンク、L3はネットワーク層というexamPoint理解に一致。",
      incorrect: {
        A: "正解。L2はMAC、L3はIP。",
        B: "役割が逆。",
        C: "暗号化・圧縮は別層の話。",
        D: "アプリ処理や認証は上位層。"
      }
    },
    question_type: "concept",
    difficulty: "hard",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },

  {
    topic: "TCP/IPモデル",
    objective_id: "tcpip-easy-1",
    learning_reference: { summary: "実際のインターネットで使う4層の考え方。", target_section: "what" },
    question: "社内でIP疎通はあるがアプリが動かない。IPが属する層として最も適切なのはどれか。",
    choices: [
      "インターネット層",
      "アプリケーション層",
      "ネットワークアクセス層",
      "トランスポート層"
    ],
    correct_answer: "A",
    explanation: {
      correct: "IPはインターネット層に属するというwhatの理解に合致。",
      incorrect: {
        A: "正解。IPはインターネット層。",
        B: "アプリ層はHTTPやDNS。",
        C: "ネットワークアクセス層はEthernet。",
        D: "トランスポート層はTCP/UDP。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "TCP/IPモデル",
    objective_id: "tcpip-medium-1",
    learning_reference: { summary: "実運用を前提にした通信の層整理。", target_section: "why" },
    question: "TCP/IPモデルがOSIより実務でよく使われる理由として最も適切なのはどれか。",
    choices: [
      "実際のプロトコル構成に近く理解しやすいから",
      "層数が多く詳細に分かれているから",
      "物理層を排除しているから",
      "暗号化を標準で含むから"
    ],
    correct_answer: "A",
    explanation: {
      correct: "実運用に近い構成で理解しやすいというwhyに合致。",
      incorrect: {
        A: "正解。実用性が高い。",
        B: "TCP/IPは層数が少ない。",
        C: "物理層はネットワークアクセス層に含む。",
        D: "暗号化は別層の機能。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "TCP/IPモデル",
    objective_id: "tcpip-medium-2",
    learning_reference: { summary: "実運用を前提にした通信の層整理。", target_section: "how" },
    question: "OSIの上位3層に相当するTCP/IPの層はどれか。",
    choices: [
      "アプリケーション層",
      "トランスポート層",
      "インターネット層",
      "ネットワークアクセス層"
    ],
    correct_answer: "A",
    explanation: {
      correct: "TCP/IPではOSIの上位3層をアプリケーション層にまとめるというhowに一致。",
      incorrect: {
        A: "正解。上位3層を統合する。",
        B: "トランスポート層はOSIのL4。",
        C: "インターネット層はOSIのL3。",
        D: "ネットワークアクセス層はOSIのL1/L2。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 3,
    issueFlags: ["too_easy"],
    duplicateGroupId: null,
    priority: 3
  },
  {
    topic: "TCP/IPモデル",
    objective_id: "tcpip-hard-1",
    learning_reference: { summary: "実装視点で層を再定義した通信モデル。", target_section: "examPoint" },
    question: "EthernetとIPをTCP/IPモデルで整理する場合、最も適切な組み合わせはどれか。",
    choices: [
      "Ethernetはネットワークアクセス層、IPはインターネット層",
      "Ethernetはインターネット層、IPはトランスポート層",
      "Ethernetはアプリケーション層、IPはネットワークアクセス層",
      "Ethernetはトランスポート層、IPはアプリケーション層"
    ],
    correct_answer: "A",
    explanation: {
      correct: "EthernetはL1/L2相当のネットワークアクセス層、IPはインターネット層というexamPointに一致。",
      incorrect: {
        A: "正解。層の対応が正しい。",
        B: "IPはトランスポート層ではない。",
        C: "Ethernetはアプリ層ではない。",
        D: "両方とも層が不正。"
      }
    },
    question_type: "concept",
    difficulty: "hard",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },

  {
    topic: "サブネット",
    objective_id: "subnet-easy-1",
    learning_reference: { summary: "大きなネットワークを小分けにする仕組み。", target_section: "what" },
    question: "部署ごとにネットワークを分けたい場合、最も適切な方法はどれか。",
    choices: [
      "サブネットを切って範囲を分ける",
      "全て同じネットワークにする",
      "DNSサーバーを2台にする",
      "TCPだけを使う"
    ],
    correct_answer: "A",
    explanation: {
      correct: "ネットワークを分割する仕組みがサブネットというwhatに一致。",
      incorrect: {
        A: "正解。分割により管理しやすい。",
        B: "分割しないと目的と逆。",
        C: "DNS増設は名前解決の話。",
        D: "TCPは分割と無関係。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "サブネット",
    objective_id: "subnet-medium-1",
    learning_reference: { summary: "範囲を分けて効率よく運用する設計手法。", target_section: "how" },
    question: "1つの/24ネットワークを4つに分割したい。最も適切なCIDRはどれか。",
    choices: [
      "/26",
      "/25",
      "/27",
      "/28"
    ],
    correct_answer: "A",
    explanation: {
      correct: "/24を4分割するには2ビット増やすため/26が適切というhowに対応。",
      incorrect: {
        A: "正解。4つに分けられる。",
        B: "/25は2分割。",
        C: "/27は8分割。",
        D: "/28は16分割。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 3,
    issueFlags: ["too_easy"],
    duplicateGroupId: null,
    priority: 3
  },
  {
    topic: "サブネット",
    objective_id: "subnet-medium-2",
    learning_reference: { summary: "範囲を分けて効率よく運用する設計手法。", target_section: "example" },
    question: "30台程度の拠点を分ける場合、最も適切なマスク長はどれか。",
    choices: [
      "/27",
      "/28",
      "/26",
      "/25"
    ],
    correct_answer: "A",
    explanation: {
      correct: "/27なら利用可能ホスト数が30で要件に合うというexampleに一致。",
      incorrect: {
        A: "正解。30台にちょうど合う。",
        B: "/28は14台で不足。",
        C: "/26は過剰。",
        D: "/25はさらに過剰。"
      }
    },
    question_type: "scenario",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "サブネット",
    objective_id: "subnet-hard-1",
    learning_reference: { summary: "ルーティング最適化にも効く分割設計。", target_section: "examPoint" },
    question: "支店ごとに異なる規模のネットワークを効率よく割り当てたい。最も適切な考え方はどれか。",
    choices: [
      "VLSMを使い必要ホスト数に合わせて分割する",
      "全支店に/24を固定で割り当てる",
      "サブネットは使わず1つの/16にまとめる",
      "ネットワーク部をランダムに割り当てる"
    ],
    correct_answer: "A",
    explanation: {
      correct: "可変長で分割するVLSMが最も効率的というexamPointに一致。",
      incorrect: {
        A: "正解。無駄を減らせる。",
        B: "規模差を無視して無駄が多い。",
        C: "分割目的に反する。",
        D: "集約性や管理性が悪化する。"
      }
    },
    question_type: "scenario",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "DNS",
    objective_id: "dns-easy-1",
    learning_reference: { summary: "名前をIPに変える案内係。", target_section: "what" },
    question: "社内でexample.comにアクセスできない。まず確認すべき役割として最も適切なのはどれか。",
    choices: [
      "ドメイン名をIPに変換するDNSの動作",
      "IPアドレスの自動配布",
      "スイッチのVLAN設定",
      "ルータのNAT設定"
    ],
    correct_answer: "A",
    explanation: {
      correct: "DNSは名前をIPに変換する仕組みというwhatに一致。",
      incorrect: {
        A: "正解。名前解決が目的。",
        B: "IP配布はDHCP。",
        C: "VLANはL2の分割。",
        D: "NATはアドレス変換。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "DNS",
    objective_id: "dns-medium-1",
    learning_reference: { summary: "名前解決を支える分散型の仕組み。", target_section: "how" },
    question: "DNSの応答が遅い。キャッシュにヒットしない場合に最も適切な問い合わせの流れはどれか。",
    choices: [
      "ルートDNS → TLD → 権威DNS",
      "権威DNS → ルートDNS → TLD",
      "TLD → ルートDNS → 権威DNS",
      "ローカルDNS → 権威DNS → ルートDNS"
    ],
    correct_answer: "A",
    explanation: {
      correct: "キャッシュがない場合、階層をルート→TLD→権威の順でたどるというhowに一致。",
      incorrect: {
        A: "正解。階層の順序が正しい。",
        B: "権威DNSは最後に到達する。",
        C: "ルートが最初。",
        D: "ローカルDNSは権威までたどる途中でルートに問い合わせる。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "DNS",
    objective_id: "dns-medium-2",
    learning_reference: { summary: "名前解決を支える分散型の仕組み。", target_section: "why" },
    question: "DNSが階層的に分散している理由として最も適切なのはどれか。",
    choices: [
      "1か所に集中すると停止時の影響が大きいから",
      "暗号化の処理を減らすため",
      "IPアドレスを短くするため",
      "ルータの台数を減らすため"
    ],
    correct_answer: "A",
    explanation: {
      correct: "分散によって集中停止を避けるというwhyに一致。",
      incorrect: {
        A: "正解。可用性のため。",
        B: "暗号化処理とは無関係。",
        C: "IPの長さとは無関係。",
        D: "ルータ台数とは直接関係ない。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "DNS",
    objective_id: "dns-hard-1",
    learning_reference: { summary: "名前解決を高速化しつつ正確性も保つ仕組み。", target_section: "examPoint" },
    question: "社内から特定サイトだけが古いIPに解決され続ける。最も適切な原因はどれか。",
    choices: [
      "DNSキャッシュのTTLが残っている",
      "DHCPリースが切れている",
      "VLANタグが外れている",
      "NAT変換表が溢れている"
    ],
    correct_answer: "A",
    explanation: {
      correct: "TTLが残ると古い情報がキャッシュされ続けるというexamPointに一致。",
      incorrect: {
        A: "正解。TTLによるキャッシュが原因。",
        B: "DHCPはIP配布で名前解決ではない。",
        C: "VLAN問題なら全体的に通信に影響。",
        D: "NATはアドレス変換で名前解決ではない。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "DHCP",
    objective_id: "dhcp-easy-1",
    learning_reference: { summary: "IPを自動で配る受付係。", target_section: "what" },
    question: "新しいPCを接続したら自動でIPが入る。最も適切な仕組みはどれか。",
    choices: [
      "DHCP",
      "DNS",
      "NAT",
      "VLAN"
    ],
    correct_answer: "A",
    explanation: {
      correct: "IPを自動配布する仕組みがDHCPというwhatに一致。",
      incorrect: {
        A: "正解。自動配布はDHCP。",
        B: "DNSは名前解決。",
        C: "NATはアドレス変換。",
        D: "VLANは論理分割。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 3,
    issueFlags: ["too_easy"],
    duplicateGroupId: null,
    priority: 3
  },
  {
    topic: "DHCP",
    objective_id: "dhcp-medium-1",
    learning_reference: { summary: "接続時に自動でネット設定を配布する仕組み。", target_section: "how" },
    question: "パケットキャプチャでDHCPのやり取りを確認したい。最も適切な流れはどれか。",
    choices: [
      "Discover → Offer → Request → Acknowledge",
      "Request → Offer → Discover → Acknowledge",
      "Offer → Discover → Request → Acknowledge",
      "Discover → Request → Offer → Acknowledge"
    ],
    correct_answer: "A",
    explanation: {
      correct: "DORAの流れが正しいというhowの理解に一致。",
      incorrect: {
        A: "正解。DHCPの標準手順。",
        B: "順序が不正。",
        C: "Discoverが先。",
        D: "OfferはDiscoverの後。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "DHCP",
    objective_id: "dhcp-medium-2",
    learning_reference: { summary: "接続時に自動でネット設定を配布する仕組み。", target_section: "example" },
    question: "クライアントがAPIPAになった。最も適切な原因はどれか。",
    choices: [
      "DHCPサーバーからリースを受け取れなかった",
      "DNSのキャッシュが古い",
      "VLANタグが設定されている",
      "NAT変換が有効になっている"
    ],
    correct_answer: "A",
    explanation: {
      correct: "DHCPからIPを取得できないとAPIPAになるというexampleに一致。",
      incorrect: {
        A: "正解。DHCP未取得時の典型。",
        B: "DNSは名前解決。",
        C: "VLANは分割でありAPIPA原因ではない。",
        D: "NATは外向き変換で関係ない。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "DHCP",
    objective_id: "dhcp-hard-1",
    learning_reference: { summary: "ネットワーク運用を自動化する配布基盤。", target_section: "examPoint" },
    question: "異なるサブネット間でDHCPを利用したい。最も適切な機能はどれか。",
    choices: [
      "DHCPリレー",
      "NAT",
      "VLANトランク",
      "DNSフォワーダ"
    ],
    correct_answer: "A",
    explanation: {
      correct: "DHCPリレーが別サブネットへの中継を行うというexamPointに一致。",
      incorrect: {
        A: "正解。DHCPリレーが必要。",
        B: "NATはアドレス変換。",
        C: "VLANトランクはL2の分離。",
        D: "DNSフォワーダは名前解決の中継。"
      }
    },
    question_type: "scenario",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "VLAN",
    objective_id: "vlan-easy-1",
    learning_reference: { summary: "1台のスイッチでネットを分ける仕組み。", target_section: "what" },
    question: "同じスイッチ内で部署ごとに通信を分けたい。最も適切な方法はどれか。",
    choices: [
      "VLANを作成する",
      "DNSサーバーを追加する",
      "全端末に固定IPを割り当てる",
      "NATを導入する"
    ],
    correct_answer: "A",
    explanation: {
      correct: "VLANは同一機器内で論理分割する仕組みというwhatに一致。",
      incorrect: {
        A: "正解。論理分割の目的に合う。",
        B: "DNSは名前解決。",
        C: "固定IPは分割とは別。",
        D: "NATはアドレス変換。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "VLAN",
    objective_id: "vlan-medium-1",
    learning_reference: { summary: "論理分割で安全性と効率を上げる方法。", target_section: "how" },
    question: "複数VLANを1本のリンクで運ぶ設定として最も適切なのはどれか。",
    choices: [
      "トランクポートを使う",
      "アクセスポートを使う",
      "ループバックを使う",
      "NATを使う"
    ],
    correct_answer: "A",
    explanation: {
      correct: "トランクが複数VLANを運ぶというhowに一致。",
      incorrect: {
        A: "正解。トランクが適切。",
        B: "アクセスポートは単一VLAN。",
        C: "ループバックは論理IF。",
        D: "NATはアドレス変換。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "VLAN",
    objective_id: "vlan-medium-2",
    learning_reference: { summary: "論理分割で安全性と効率を上げる方法。", target_section: "example" },
    question: "来訪者Wi-Fiを社内LANと分離したい。最も適切な対応はどれか。",
    choices: [
      "来訪者用VLANを作り社内VLANと分離する",
      "来訪者にも社内と同じVLANを使わせる",
      "来訪者用DNSを別にするだけにする",
      "来訪者用PCだけIPを固定にする"
    ],
    correct_answer: "A",
    explanation: {
      correct: "来訪者VLANを分ける例はexampleの内容に一致。",
      incorrect: {
        A: "正解。論理分割で隔離できる。",
        B: "分離目的を満たさない。",
        C: "DNS分離だけでは通信分離にならない。",
        D: "固定IPだけでは分離にならない。"
      }
    },
    question_type: "scenario",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "VLAN",
    objective_id: "vlan-hard-1",
    learning_reference: { summary: "拡張性とセキュリティを両立する論理設計。", target_section: "examPoint" },
    question: "複数フロアに跨る部署を同じVLANで運用したい。最も適切な理由はどれか。",
    choices: [
      "物理配置に依存せず論理単位で管理できるから",
      "VLANは暗号化機能を持つから",
      "VLANは必ず速度が上がるから",
      "VLANはIPアドレスを自動で配るから"
    ],
    correct_answer: "A",
    explanation: {
      correct: "VLANは物理に依存せず論理単位で管理できるというexamPointに一致。",
      incorrect: {
        A: "正解。VLANの本質的な利点。",
        B: "暗号化は別機能。",
        C: "速度向上が必ず起きるわけではない。",
        D: "IP配布はDHCP。"
      }
    },
    question_type: "concept",
    difficulty: "hard",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },

  {
    topic: "NAT",
    objective_id: "nat-easy-1",
    learning_reference: { summary: "内部IPを外に出すときに住所を付け替える。", target_section: "what" },
    question: "家庭内の複数端末が1つのグローバルIPで外部に出る仕組みとして最も適切なのはどれか。",
    choices: [
      "NAT",
      "DNS",
      "VLAN",
      "DHCP"
    ],
    correct_answer: "A",
    explanation: {
      correct: "内部IPを外向きに変換するのがNATというwhatに一致。",
      incorrect: {
        A: "正解。NATの典型例。",
        B: "DNSは名前解決。",
        C: "VLANは分割。",
        D: "DHCPはIP配布。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 3,
    issueFlags: ["too_easy"],
    duplicateGroupId: null,
    priority: 3
  },
  {
    topic: "NAT",
    objective_id: "nat-medium-1",
    learning_reference: { summary: "IPv4不足とセキュリティ対策を両立する変換。", target_section: "why" },
    question: "NATを導入する主な理由として最も適切なのはどれか。",
    choices: [
      "グローバルIPの節約と内部構成の隠蔽",
      "通信を暗号化するため",
      "DNS解決を高速化するため",
      "LAN内の速度を固定するため"
    ],
    correct_answer: "A",
    explanation: {
      correct: "NATはIPv4枯渇対策と内部隠蔽が目的というwhyに一致。",
      incorrect: {
        A: "正解。代表的な理由。",
        B: "暗号化は別機能。",
        C: "DNS高速化とは無関係。",
        D: "速度固定とは無関係。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "NAT",
    objective_id: "nat-medium-2",
    learning_reference: { summary: "IPv4不足とセキュリティ対策を両立する変換。", target_section: "how" },
    question: "複数端末が1つのグローバルIPで外部通信する際、最も適切な仕組みはどれか。",
    choices: [
      "ポート番号も変換するPAT",
      "IPだけを固定で1対1変換する静的NAT",
      "DNSを2重化する",
      "VLANを分ける"
    ],
    correct_answer: "A",
    explanation: {
      correct: "複数端末を1つのIPで出すにはPATが必要というhowに一致。",
      incorrect: {
        A: "正解。ポートで区別する。",
        B: "静的NATは1対1で複数端末には向かない。",
        C: "DNSは名前解決。",
        D: "VLANは分割。"
      }
    },
    question_type: "scenario",
    difficulty: "medium",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },
  {
    topic: "NAT",
    objective_id: "nat-hard-1",
    learning_reference: { summary: "アドレス変換で経路設計とセキュリティに影響する。", target_section: "examPoint" },
    question: "社内Webサーバーだけ外部公開したい。最も適切なNATの使い方はどれか。",
    choices: [
      "対象サーバーだけ静的NATで公開する",
      "全端末を動的NATで外部公開する",
      "全端末にグローバルIPを配る",
      "NATを外してポートだけ開ける"
    ],
    correct_answer: "A",
    explanation: {
      correct: "公開対象だけ静的NATにするのが最適というexamPointに一致。",
      incorrect: {
        A: "正解。必要なものだけ公開できる。",
        B: "全端末公開はリスクが高い。",
        C: "コストと管理が増える。",
        D: "NATなしで開放は危険。"
      }
    },
    question_type: "scenario",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  },

  {
    topic: "ポート番号",
    objective_id: "port-easy-1",
    learning_reference: { summary: "同じIP内でサービスの宛先を分ける番号。", target_section: "what" },
    question: "同じIPアドレスでWebとメールが動く理由として最も適切なのはどれか。",
    choices: [
      "ポート番号でサービスを区別できるから",
      "MACアドレスでアプリを区別できるから",
      "DNSがサービスを自動切替するから",
      "VLANがサービスを振り分けるから"
    ],
    correct_answer: "A",
    explanation: {
      correct: "ポート番号でサービス宛先を分けるというwhatに一致。",
      incorrect: {
        A: "正解。ポートで区別する。",
        B: "MACは機器識別でアプリ識別ではない。",
        C: "DNSは名前解決。",
        D: "VLANはネットワーク分割。"
      }
    },
    question_type: "concept",
    difficulty: "easy",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "ポート番号",
    objective_id: "port-medium-1",
    learning_reference: { summary: "通信相手の中で正しいアプリを指定する番号。", target_section: "how" },
    question: "クライアントがWeb接続を開始する際の特徴として最も適切なのはどれか。",
    choices: [
      "クライアントは動的ポートを使い、サーバーは固定ポートで待つ",
      "クライアントもサーバーも固定ポートを使う",
      "クライアントは必ず80番ポートを使う",
      "サーバーは動的ポートを使う"
    ],
    correct_answer: "A",
    explanation: {
      correct: "クライアントは動的ポート、サーバーは固定ポートで待つというhowに一致。",
      incorrect: {
        A: "正解。一般的な通信モデル。",
        B: "クライアントは動的ポートが基本。",
        C: "80番はサーバー側で待つポート。",
        D: "サーバーは固定ポートで待つ。"
      }
    },
    question_type: "concept",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "ポート番号",
    objective_id: "port-medium-2",
    learning_reference: { summary: "通信相手の中で正しいアプリを指定する番号。", target_section: "example" },
    question: "社内サイトがHTTPSで見られない。最初に確認するべきポートとして最も適切なのはどれか。",
    choices: [
      "443番",
      "80番",
      "53番",
      "25番"
    ],
    correct_answer: "A",
    explanation: {
      correct: "HTTPSは443番を使うというexampleに一致。",
      incorrect: {
        A: "正解。HTTPSの標準ポート。",
        B: "80番はHTTP。",
        C: "53番はDNS。",
        D: "25番はSMTP。"
      }
    },
    question_type: "troubleshooting",
    difficulty: "medium",
    qualityScore: 4,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 4
  },
  {
    topic: "ポート番号",
    objective_id: "port-hard-1",
    learning_reference: { summary: "通信の識別とセキュリティ制御の要になる番号。", target_section: "examPoint" },
    question: "ファイアウォールで通信制御を行う際、最も適切な識別方法はどれか。",
    choices: [
      "IPとポートを含む5タプルで識別する",
      "IPアドレスだけで識別する",
      "MACアドレスだけで識別する",
      "DNS名だけで識別する"
    ],
    correct_answer: "A",
    explanation: {
      correct: "5タプルで通信を識別するのが基本というexamPointに一致。",
      incorrect: {
        A: "正解。通信識別の基本。",
        B: "IPだけではアプリを区別できない。",
        C: "MACはL2であり広域通信では不十分。",
        D: "DNS名だけでは通信制御が難しい。"
      }
    },
    question_type: "concept",
    difficulty: "hard",
    qualityScore: 5,
    issueFlags: [],
    duplicateGroupId: null,
    priority: 5
  }
] as const;

export const rawQuestions: AppQuestion[] = sourceQuestions.map((question, index) => ({
  id: `${question.objective_id}-${question.difficulty}-${question.question_type}-${index}`,
  topic: question.topic,
  objectiveId: question.objective_id,
  question: question.question,
  choices: question.choices,
  correctAnswer: question.correct_answer,
  explanation: question.explanation,
  questionType: question.question_type,
  difficulty: question.difficulty,
  learningReference: {
    summary: question.learning_reference.summary,
    targetSection: question.learning_reference.target_section
  },
  qualityScore: question.qualityScore,
  issueFlags: question.issueFlags,
  duplicateGroupId: question.duplicateGroupId,
  priority: question.priority
}));

const emptyCounts = () => ({
  total: 0,
  easy: 0,
  medium: 0,
  hard: 0,
  concept: 0,
  scenario: 0,
  troubleshooting: 0
});

export const groupedByTopic: Record<string, TopicQuestionGroup> = rawQuestions.reduce((acc, question) => {
  if (!acc[question.topic]) {
    acc[question.topic] = {
      topic: question.topic,
      objectiveIds: [],
      questions: [],
      counts: emptyCounts()
    };
  }

  const group = acc[question.topic];
  group.questions.push(question);

  if (!group.objectiveIds.includes(question.objectiveId)) {
    group.objectiveIds.push(question.objectiveId);
  }

  group.counts.total += 1;
  group.counts[question.difficulty] += 1;
  group.counts[question.questionType] += 1;

  return acc;
}, {} as Record<string, TopicQuestionGroup>);

export const groupedQuestions = Object.values(groupedByTopic);

export const topicSummary: TopicSummary[] = groupedQuestions.map((group) => {
  const qualityScores = group.questions
    .map((question) => question.qualityScore)
    .filter((score): score is number => typeof score === "number");

  const averageQualityScore =
    qualityScores.length > 0
      ? Math.round((qualityScores.reduce((sum, value) => sum + value, 0) / qualityScores.length) * 10) / 10
      : null;

  const flaggedQuestionCount = group.questions.filter((question) => (question.issueFlags ?? []).length > 0).length;

  return {
    topic: group.topic,
    totalQuestions: group.counts.total,
    averageQualityScore,
    flaggedQuestionCount,
    objectiveCount: group.objectiveIds.length,
    difficultyDistribution: {
      easy: group.counts.easy,
      medium: group.counts.medium,
      hard: group.counts.hard
    }
  };
});
