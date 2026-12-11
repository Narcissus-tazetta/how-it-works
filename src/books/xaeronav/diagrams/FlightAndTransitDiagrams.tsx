import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function ElytraFlightDiagram() {
    return (
        <DiagramCard
            id="fig-5-1"
            number="図 5-1"
            title="エリトラ・飛行乗り物の空中経路パイプライン"
            caption="秒速 30 ブロック級で飛ぶ空中では 1 マスの隙間を通す意味がありません。6 ブロック角の粗格子そのものをクリアランスにし、遅延メモ化と String Pull で滑らかな線にします。"
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-fly" />

            <DiagGroup
                x={20}
                y={24}
                w={880}
                h={230}
                label="pathfinding/flight（滑空開始・または高度 3.5 ブロック超を 0.5 秒維持で切替）"
                tone="emerald"
            />

            <DiagNode
                x={42}
                y={58}
                w={196}
                h={170}
                title="1. 6ブロック角 AirGrid"
                subtitle="遅延メモ化（事前構築しない）"
                lines={[
                    "中身が完全に空のセルのみ可",
                    "粗さそのものが壁との余白",
                    "未ロードチャンクは飛行不可",
                    "狭い隙間は 3 ブロックへ",
                    "細分化して再挑戦",
                ]}
                tone="emerald"
            />
            <DiagNode
                x={268}
                y={58}
                w={198}
                h={170}
                title="2. 26近傍 3D A*"
                subtitle="ElytraFlight / GhastFlight"
                lines={[
                    "エリトラ滑空物理で評価",
                    "ハッピーガストは凸包ゲージで",
                    "全方向速度と上昇を評価",
                    "空の下 40tick は SkyGuide",
                    "（光の柱 + HUD 矢印）へ切替",
                ]}
                tone="sky"
            />
            <DiagNode
                x={496}
                y={58}
                w={188}
                h={170}
                title="3. 窓の外の空中地図"
                subtitle="CoarseAirMap / Field"
                lines={[
                    "描画距離の外は Xaero の",
                    "地図から高度帯ごとの",
                    "粗い空中地図を生成",
                    "遠い目的地へ方角を示す",
                    "（実ルートは読込内のみ）",
                ]}
                tone="amber"
            />
            <DiagNode
                x={714}
                y={58}
                w={164}
                h={170}
                title="4. String Pull"
                subtitle="FlightSmoother / VoxelRay"
                lines={[
                    "6ブロック格子の階段を",
                    "レイキャストで通せる限り",
                    "まっすぐな線へ伸ばす",
                    "着地すると徒歩案内へ",
                    "自動でシームレス復帰",
                ]}
                tone="indigo"
            />

            <DiagArrow d="M 238 143 L 266 143" tone="emerald" prefix="xn-fly" />
            <DiagArrow d="M 466 143 L 494 143" tone="sky" prefix="xn-fly" dashed />
            <DiagArrow d="M 684 143 L 712 143" tone="indigo" prefix="xn-fly" />
        </DiagramCard>
    );
}

export function TransitAndVehiclesDiagram() {
    return (
        <DiagramCard
            id="fig-5-2"
            number="図 5-2"
            title="徒歩の外へ広がる移動手段: 鉄道・MTR・乗り物・ネザー近道"
            caption="バニラのトロッコから MTR / Create 電車、馬・Create Aeronautics・Sable の乗り物、1000 ブロック超でのネザー換算までを統合します。"
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-tr" />

            <DiagNode
                x={20}
                y={30}
                w={202}
                h={218}
                title="トロッコ鉄道網"
                subtitle="rail/RailNetwork & RailStore"
                lines={[
                    "走った線路を RailMemory 記憶",
                    "WindowField の逆向き探索で",
                    "トロッコ乗車が速い区間は",
                    "乗車 (CartRide) を組み込む",
                    "",
                    "徒歩とシームレスに接続",
                ]}
                tone="indigo"
            />
            <DiagNode
                x={242}
                y={30}
                w={212}
                h={218}
                title="MTR & Create 電車"
                subtitle="TransitService / CrnTransit"
                lines={[
                    "MTR はクライアントのローカル",
                    "HTTP 地図サーバーへ問い合わせ",
                    "（版差のあるパケットを避ける）",
                    "マルチ中継の 2 秒切断に備え",
                    "4 秒タイムアウト × 最大 3 回",
                    "駅まで徒歩 → 乗車 → 降車後徒歩",
                ]}
                tone="violet"
            />
            <DiagNode
                x={474}
                y={30}
                w={208}
                h={218}
                title="乗り物（馬・車・オウムガイ）"
                subtitle="VehicleMoves / NautilusMoves"
                lines={[
                    "馬・ラクダ: 2×2 の足場列",
                    "Create 車: 4象限すべてに地面",
                    "（1マス橋へ乗せない安全設計）",
                    "Sable は真下の地面を基準に判定",
                    "オウムガイ: 無重力・息切れなし",
                    "の水中騎乗移動（頭上2マス確認）",
                ]}
                tone="emerald"
            />
            <DiagNode
                x={702}
                y={30}
                w={198}
                h={218}
                title="ネザー換算 & 次元跨ぎ"
                subtitle="NetherShortcut / DimensionHop"
                lines={[
                    "1000 ブロック超で ÷8 を提示",
                    "ポータル有無は推測しない",
                    "",
                    "地上↔ネザー移動時は座標を",
                    "自動換算し、元座標を保持して",
                    "往復の ×8 丸めズレを防止",
                ]}
                tone="amber"
            />

            <DiagArrow d="M 222 139 L 240 139" tone="slate" prefix="xn-tr" dashed />
            <DiagArrow d="M 454 139 L 472 139" tone="slate" prefix="xn-tr" dashed />
            <DiagArrow d="M 682 139 L 700 139" tone="slate" prefix="xn-tr" dashed />
        </DiagramCard>
    );
}
