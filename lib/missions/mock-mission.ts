import type { LearningMission } from "@/lib/missions/types";

export const mockMission: LearningMission = {
  id: "mock-vlan-30",
  title: "VLAN 30 だけ通信できない",
  domainLabel: "Troubleshooting",
  scenarioBody:
    "社内フロアの一部ユーザーだけが VLAN 30 に所属しており、同じフロア内の他の VLAN は正常です。昨日の夜にスイッチ設定を変更したあとから、VLAN 30 の端末だけデフォルトゲートウェイへ到達できなくなりました。",
  canonicalAnswer:
    "まず trunk ポートの allowed VLAN と native VLAN を確認し、その後に対象 access ポートが VLAN 30 に正しく所属しているかを見ます。必要なら SVI の状態と ACL も確認して、どこで VLAN 30 の通信だけ止まっているかを切り分けます。",
  whyItMatters:
    "VLAN の設定ミスは、特定チームだけ通信できない、VoIP だけ落ちる、といった実務トラブルにつながります。先に確認する順番を持っていると復旧がかなり速くなります。",
  missionType: "hybrid",
  difficultyLevel: 3,
  estimatedTimeSec: 360,
  foundationIds: ["osi-basics", "ip-basics", "vlan-basics", "switch-port-basics"],
  options: [
    {
      id: "check-trunk",
      label: "A",
      body: "Trunk ポートの allowed VLAN と native VLAN を確認する。",
      isCorrect: true
    },
    {
      id: "reboot-client",
      label: "B",
      body: "まず端末を一斉に再起動する。"
    },
    {
      id: "check-access",
      label: "C",
      body: "Access ポートが VLAN 30 に正しく割り当てられているかを確認する。",
      isCorrect: true
    },
    {
      id: "replace-switch",
      label: "D",
      body: "スイッチ故障と決めつけて機器交換を先に始める。"
    }
  ],
  vocabulary: [
    {
      vocabularyId: "vlan",
      label: "VLAN",
      definition: "レイヤー2でブロードキャストドメインを分ける仕組みです。",
      examTips: "Trunk / Access / Tagging の組み合わせでよく問われます。",
      isRequired: true
    },
    {
      vocabularyId: "trunk",
      label: "Trunk",
      definition: "複数 VLAN のフレームをタグ付きで通すリンクです。",
      examTips: "allowed VLAN と native VLAN の確認は定番です。",
      isRequired: true
    },
    {
      vocabularyId: "default-gateway",
      label: "デフォルトゲートウェイ",
      definition: "別ネットワークへ出るときに最初に送る宛先です。",
      examTips: "VLAN 間通信や SVI の確認と一緒に出やすい語です。",
      isRequired: true
    },
    {
      vocabularyId: "acl",
      label: "ACL",
      definition: "通信を許可または拒否するためのルールです。",
      examTips: "VLAN 設定が正しくても最後に ACL で止まることがあります。",
      isRequired: false
    }
  ]
};
