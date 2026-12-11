import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function TickCostScaleDiagram() {
    const bars = [
        {
            label: "ボート漕ぎ (8.0 b/s)",
            ticks: 2.5,
            width: 55,
            tone: "fill-sky-500 dark:fill-sky-400",
            note: "2.50 tick",
        },
        {
            label: "疾走 (5.612 b/s)",
            ticks: 3.56,
            width: 78,
            tone: "fill-indigo-500 dark:fill-indigo-400",
            note: "3.56 tick (基準 1.0x)",
        },
        {
            label: "歩き (4.317 b/s)",
            ticks: 4.63,
            width: 102,
            tone: "fill-indigo-400 dark:fill-indigo-500",
            note: "4.63 tick",
        },
        {
            label: "泳ぎ (3.6 b/s)",
            ticks: 5.56,
            width: 122,
            tone: "fill-sky-400 dark:fill-sky-500",
            note: "5.56 tick (漸化式導出)",
        },
        {
            label: "1段登る (+段差手間 3.0)",
            ticks: 7.63,
            width: 168,
            tone: "fill-emerald-600 dark:fill-emerald-500",
            note: "約 7.63 tick (max(跳,歩)+3)",
        },
        {
            label: "梯子・ツタ登り",
            ticks: 8.51,
            width: 187,
            tone: "fill-emerald-500 dark:fill-emerald-400",
            note: "8.51 tick",
        },
        {
            label: "掘って進む (目安)",
            ticks: 25.0,
            width: 410,
            tone: "fill-amber-500 dark:fill-amber-400",
            note: "疾走の約 7 倍 (道具・素材依存)",
        },
        {
            label: "橋を架ける (目安)",
            ticks: 39.0,
            width: 530,
            tone: "fill-rose-500 dark:fill-rose-400",
            note: "疾走の約 11 倍 (設置+減速)",
        },
    ];

    return (
        <DiagramCard
            id="fig-1-1"
            number="図 1-1"
            title="すべての行動を 1 ブロックあたりの「時間（tick = 1/20秒）」で測る"
            caption="距離ではなく所要時間で統一しているため、迂回・掘削・橋架け・泳ぎをそのまま同じ土俵で比較できます。"
            viewBox="0 0 920 330"
            minWidth={620}
        >
            <rect
                x={20}
                y={16}
                width={880}
                height={298}
                rx={12}
                className="fill-white/80 stroke-slate-200 dark:fill-slate-900/70 dark:stroke-slate-700"
                strokeWidth={1.2}
            />
            <text x={38} y={40} className="fill-slate-700 text-[11.5px] font-bold dark:fill-slate-200">
                1ブロック進むのにかかる時間コスト（ActionCosts.java / DigCost.java）
            </text>

            {bars.map((bar, idx) => {
                const y = 58 + idx * 31;
                return (
                    <g key={bar.label}>
                        <text
                            x={206}
                            y={y + 15}
                            textAnchor="end"
                            className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-200"
                        >
                            {bar.label}
                        </text>
                        <rect x={218} y={y + 2} width={bar.width} height={18} rx={5} className={bar.tone} />
                        <text
                            x={226 + bar.width}
                            y={y + 15}
                            className="fill-slate-600 font-mono text-[10.5px] font-semibold dark:fill-slate-300"
                        >
                            {bar.note}
                        </text>
                    </g>
                );
            })}
        </DiagramCard>
    );
}

export function AStarLoopDiagram() {
    return (
        <DiagramCard
            id="fig-1-2"
            number="図 1-2"
            title="詳細探索（AStarPathfinder）の 1 ステップと打ち切り設計"
            caption="探索は時間ではなく展開ノード数（既定10万）で打ち切ることで、マシン負荷による経路の揺れを防ぎます。"
            viewBox="0 0 920 340"
            minWidth={640}
        >
            <DiagDefs prefix="xn-astar" />

            <DiagGroup
                x={20}
                y={24}
                w={880}
                h={172}
                label="A* メインループ（優先度 f = g + w · max(h_geo, CostToGo)）"
                tone="indigo"
            />

            <DiagNode
                x={40}
                y={56}
                w={184}
                h={118}
                title="1. 最小 f を取り出す"
                subtitle="Open Queue"
                lines={["差が 2 tick 未満なら", "始点-目的地直線に近い", "ノードを優先（階段防止）"]}
                tone="indigo"
            />
            <DiagNode
                x={260}
                y={56}
                w={194}
                h={118}
                title="2. 移動候補を生成"
                subtitle="Ground / Water / Build"
                lines={["歩行・斜め・段差・落下", "泳ぎ・ボート・梯子・跳躍", "掘削(自然地形)・橋(所持数)"]}
                tone="sky"
            />
            <DiagNode
                x={490}
                y={56}
                w={190}
                h={118}
                title="3. 残りコストを見積もる"
                subtitle="max(Heuristic, CostToGo)"
                lines={["幾何下限とガイドの大きい方", "航法グラフあり → 重み 1.0", "なし → 重み 1.5 (weighted)"]}
                tone="amber"
            />
            <DiagNode
                x={716}
                y={56}
                w={164}
                h={118}
                title="4. 打ち切り判定"
                subtitle="既定 100,000 ノード"
                lines={["ノード数で再現性を確保", "時間 2 秒は異常地形の", "安全弁としてのみ機能"]}
                tone="emerald"
            />

            <DiagArrow d="M 224 115 L 258 115" tone="indigo" prefix="xn-astar" />
            <DiagArrow d="M 454 115 L 488 115" tone="sky" prefix="xn-astar" />
            <DiagArrow d="M 680 115 L 714 115" tone="amber" prefix="xn-astar" />

            {/* Bottom: Outcome */}
            <DiagNode
                x={120}
                y={236}
                w={300}
                h={82}
                title="ゴール到達 → 確定経路"
                subtitle="最終目的地は半径 0 / 中間目標は半径 6〜16"
                lines={["ユーザー指定座標だけは厳密一致"]}
                tone="emerald"
            />
            <DiagNode
                x={500}
                y={236}
                w={320}
                h={82}
                title="未到達 → 部分経路（Partial）"
                subtitle="近さ × 進捗の複数比率で採点"
                lines={["崖の縁など「近いだけの行き止まり」を避ける"]}
                tone="rose"
            />

            <DiagArrow
                d="M 798 174 L 798 206 L 270 206 L 270 234"
                tone="emerald"
                prefix="xn-astar"
                label="到達"
                labelX={530}
                labelY={198}
            />
            <DiagArrow
                d="M 798 174 L 798 206 L 660 206 L 660 234"
                tone="rose"
                prefix="xn-astar"
                label="上限到達"
                labelX={730}
                labelY={198}
            />
        </DiagramCard>
    );
}
