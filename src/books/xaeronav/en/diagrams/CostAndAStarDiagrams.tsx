import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function TickCostScaleDiagram() {
    const bars = [
        {
            label: "Boating (8.0 b/s)",
            ticks: 2.5,
            width: 55,
            tone: "fill-sky-500 dark:fill-sky-400",
            note: "2.50 ticks",
        },
        {
            label: "Sprinting (5.612 b/s)",
            ticks: 3.56,
            width: 78,
            tone: "fill-indigo-500 dark:fill-indigo-400",
            note: "3.56 ticks (1.0x baseline)",
        },
        {
            label: "Walking (4.317 b/s)",
            ticks: 4.63,
            width: 102,
            tone: "fill-indigo-400 dark:fill-indigo-500",
            note: "4.63 ticks",
        },
        {
            label: "Swimming (3.6 b/s)",
            ticks: 5.56,
            width: 122,
            tone: "fill-sky-400 dark:fill-sky-500",
            note: "5.56 ticks (recurrence)",
        },
        {
            label: "Step up 1 (+3.0 penalty)",
            ticks: 7.63,
            width: 168,
            tone: "fill-emerald-600 dark:fill-emerald-500",
            note: "~7.63 ticks (max(jump,walk)+3)",
        },
        {
            label: "Ladder / vine climb",
            ticks: 8.51,
            width: 187,
            tone: "fill-emerald-500 dark:fill-emerald-400",
            note: "8.51 ticks",
        },
        {
            label: "Digging through (est.)",
            ticks: 25.0,
            width: 410,
            tone: "fill-amber-500 dark:fill-amber-400",
            note: "~7x sprint (tool & block)",
        },
        {
            label: "Bridging (est.)",
            ticks: 39.0,
            width: 530,
            tone: "fill-rose-500 dark:fill-rose-400",
            note: "~11x sprint (place)",
        },
    ];

    return (
        <DiagramCard
            id="fig-1-1"
            number="Fig. 1-1"
            title="Measuring Every Action in Time per Block (ticks = 1/20 s)"
            caption="Unifying all costs into travel time lets A* compare detours, digging, bridging, and swimming on the exact same scale."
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
                Time cost to advance 1 block (ActionCosts.java / DigCost.java)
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
            number="Fig. 1-2"
            title="One Step of Detailed Search (AStarPathfinder) and Cutoff Design"
            caption="Capping search by expanded nodes (default 100,000) rather than wall-clock time keeps paths reproducible across CPU load."
            viewBox="0 0 920 340"
            minWidth={640}
        >
            <DiagDefs prefix="xn-astar" />

            <DiagGroup
                x={20}
                y={24}
                w={880}
                h={172}
                label="A* Main Loop (priority f = g + w · max(h_geo, CostToGo))"
                tone="indigo"
            />

            <DiagNode
                x={40}
                y={56}
                w={184}
                h={118}
                title="1. Pop lowest f"
                subtitle="Open Queue"
                lines={["Within 2 ticks: prefer", "nodes closer to start-goal", "line (avoids staircases)"]}
                tone="indigo"
            />
            <DiagNode
                x={260}
                y={56}
                w={194}
                h={118}
                title="2. Expand moves"
                subtitle="Ground / Water / Build"
                lines={["Walk, diagonal, step, fall", "Swim, boat, ladder, jump", "Dig (natural), bridge (inv)"]}
                tone="sky"
            />
            <DiagNode
                x={490}
                y={56}
                w={190}
                h={118}
                title="3. Estimate remaining"
                subtitle="max(Heuristic, CostToGo)"
                lines={["Max of geo floor & guide", "With NavGraph: weight 1.0", "Without: weight 1.5"]}
                tone="amber"
            />
            <DiagNode
                x={716}
                y={56}
                w={164}
                h={118}
                title="4. Check stop cap"
                subtitle="Default 100,000 nodes"
                lines={["Node cap = determinism", "2s timeout is only a", "safety valve for extremes"]}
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
                title="Goal Reached → Final Path"
                subtitle="Final goal radius 0 / subgoal radius 6–16"
                lines={["Only user-specified coords require exact match"]}
                tone="emerald"
            />
            <DiagNode
                x={500}
                y={236}
                w={320}
                h={82}
                title="Budget Hit → Partial Path"
                subtitle="Scored across multiple closeness × progress ratios"
                lines={["Avoids dead-ends like cliff edges that look close"]}
                tone="rose"
            />

            <DiagArrow
                d="M 798 174 L 798 206 L 270 206 L 270 234"
                tone="emerald"
                prefix="xn-astar"
                label="Reached"
                labelX={530}
                labelY={198}
            />
            <DiagArrow
                d="M 798 174 L 798 206 L 660 206 L 660 234"
                tone="rose"
                prefix="xn-astar"
                label="Cap hit"
                labelX={730}
                labelY={198}
            />
        </DiagramCard>
    );
}
