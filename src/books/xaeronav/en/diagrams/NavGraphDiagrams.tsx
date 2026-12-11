import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function WindowFieldDiagram() {
    return (
        <DiagramCard
            id="fig-2-1"
            number="Fig. 2-1"
            title="Navigation Graph Window and Reverse Dijkstra (Dial's Algorithm)"
            caption="Arranges 16³ sections in a player-centered square window (radius 224 blocks, or 160 if heap < 2.5 GB) and propagates exact minimum costs backward from the goal and window edge."
            viewBox="0 0 920 370"
            minWidth={640}
        >
            <DiagDefs prefix="xn-wf" />

            {/* Left: Window grid */}
            <DiagGroup x={20} y={24} w={410} h={324} label="Loaded Window (radius 224 / 160 blocks)" tone="indigo" />

            {/* Outer edge seed band */}
            <rect
                x={46}
                y={58}
                width={358}
                height={264}
                rx={10}
                className="fill-amber-50/70 stroke-amber-400 dark:fill-amber-950/35 dark:stroke-amber-500"
                strokeWidth={2}
                strokeDasharray="6 4"
            />
            <text
                x={225}
                y={76}
                textAnchor="middle"
                className="fill-amber-800 text-[10px] font-bold dark:fill-amber-300"
            >
                Edge band (width 2: EDGE_SEED_BAND) seeded with FarField estimates
            </text>

            {/* Inner sections */}
            <rect
                x={74}
                y={90}
                width={302}
                height={208}
                rx={8}
                className="fill-indigo-50/90 stroke-indigo-300 dark:fill-indigo-950/60 dark:stroke-indigo-600"
                strokeWidth={1.4}
            />

            {/* Grid numbers illustrating cost-to-go gradient */}
            {[
                [120, 110, 100, 90, 80],
                [115, 105, 95, 85, 75],
                [110, 98, "@", 78, 68],
                [115, 105, 95, 85, 75],
            ].map((row, r) =>
                row.map((val, c) => {
                    const cx = 104 + c * 60;
                    const cy = 122 + r * 44;
                    const isPlayer = val === "@";
                    return (
                        <g key={`${r}-${c}`}>
                            <rect
                                x={cx - 22}
                                y={cy - 15}
                                width={44}
                                height={30}
                                rx={6}
                                className={
                                    isPlayer
                                        ? "fill-sky-500 stroke-sky-600 dark:fill-sky-600 dark:stroke-sky-400"
                                        : "fill-white stroke-indigo-200 dark:fill-slate-900 dark:stroke-indigo-700"
                                }
                                strokeWidth={1.2}
                            />
                            <text
                                x={cx}
                                y={cy + 4}
                                textAnchor="middle"
                                className={
                                    isPlayer
                                        ? "fill-white font-mono text-[11px] font-bold"
                                        : "fill-indigo-900 font-mono text-[10.5px] font-semibold dark:fill-indigo-200"
                                }
                            >
                                {val}
                            </text>
                        </g>
                    );
                }),
            )}
            <text x={225} y={314} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">
                @ = player / numbers = exact min ticks to goal (descend for shortest)
            </text>

            {/* Right: Construction steps */}
            <DiagGroup x={464} y={24} w={436} h={324} label="Build Pipeline (WindowField)" tone="sky" />

            <DiagNode
                x={488}
                y={58}
                w={388}
                h={68}
                title="1. Enumerate edges per 16×16×16 section"
                subtitle="SectionMoves (exact same move generator as Layer 3)"
                lines={["Produces real cost-to-go, not a rough approximation"]}
                tone="indigo"
            />
            <DiagNode
                x={488}
                y={148}
                w={388}
                h={74}
                title="2. Reverse Dijkstra from goal & window edge"
                subtitle="Integer-bucket Dial (parallelized at ≥1024 edges)"
                lines={["OW: surface Dijkstra / Nether: 3D coarse / End: direct"]}
                tone="amber"
            />
            <DiagNode
                x={488}
                y={244}
                w={388}
                h={82}
                title="3. Incremental cache & rebuild triggers"
                subtitle="QUALITY 8 / BALANCED 48 / LIGHT 96 blocks"
                lines={[
                    "Add only newly entered strips in parallel; keep old guide",
                    "First long-range run builds goal-side half first to cut wait",
                ]}
                tone="emerald"
            />

            <DiagArrow
                d="M 404 185 L 486 185"
                tone="amber"
                prefix="xn-wf"
                label="Edge seed"
                labelX={445}
                labelY={172}
            />
            <DiagArrow d="M 682 126 L 682 146" tone="indigo" prefix="xn-wf" />
            <DiagArrow d="M 682 222 L 682 242" tone="amber" prefix="xn-wf" />
        </DiagramCard>
    );
}

export function SectionShellDiagram() {
    return (
        <DiagramCard
            id="fig-2-2"
            number="Fig. 2-2"
            title="Why Keep Only a Shell (SectionShell)?"
            caption="Indexing every cell in the window wastes 99% of entries on solid rock and open sky, exploding edge counts into tens of millions. Restricting to an 8H×2V shell around naturally standable cells plus bridge corridors keeps memory small without losing path quality."
            viewBox="0 0 920 268"
            minWidth={620}
        >
            <DiagDefs prefix="xn-shell" />

            <DiagNode
                x={24}
                y={36}
                w={246}
                h={196}
                title="Naturally Standable Spots"
                subtitle="NaturalColumns"
                lines={[
                    "Heights standable without",
                    "digging or placing",
                    "(includes all water depths)",
                    "Drops 99% of cells:",
                    "solid rock & high sky",
                ]}
                tone="slate"
            />

            <DiagNode
                x={326}
                y={36}
                w={266}
                h={196}
                title="Bitwise Dilation to Shell"
                subtitle="HORIZONTAL = 8 / VERTICAL = 2"
                lines={[
                    "Vertical ±2 → X ±8 → Z ±8",
                    "Fast 3-pass separable loop",
                    "",
                    "Narrowing below H=8 breaks",
                    "End bridges (1.108x worse)",
                ]}
                tone="indigo"
            />

            <DiagNode
                x={648}
                y={36}
                w={248}
                h={196}
                title="Merge Bridge Corridors"
                subtitle="bridgeCorridor + NEAREST_REACH=3"
                lines={[
                    "Adds bridge heights over",
                    "wide voids & lava seas",
                    "",
                    "Off-shell dig/place cells",
                    "interpolate within 3 blocks",
                ]}
                tone="emerald"
            />

            <DiagArrow
                d="M 270 134 L 324 134"
                tone="indigo"
                prefix="xn-shell"
                label="Dilate"
                labelX={297}
                labelY={120}
            />
            <DiagArrow
                d="M 592 134 L 646 134"
                tone="emerald"
                prefix="xn-shell"
                label="Merge"
                labelX={619}
                labelY={120}
            />
        </DiagramCard>
    );
}

export function NavGraphBenchmarkDiagram() {
    const rows = [
        {
            label: "Overworld (long-range)",
            withoutAvg: "1.067x",
            withoutWorst: "1.165x",
            withAvg: "1.016x",
            withWorst: "1.030x",
            wWithout: 260,
            wWith: 108,
        },
        {
            label: "The End (island hops)",
            withoutAvg: "1.122x",
            withoutWorst: "1 unreached",
            withAvg: "1.013x",
            withWorst: "1.029x",
            wWithout: 340,
            wWith: 102,
        },
        {
            label: "Nether (multi-floor)",
            withoutAvg: "1.048x",
            withoutWorst: "1.104x",
            withAvg: "1.013x",
            withWorst: "1.023x",
            wWithout: 215,
            wWith: 100,
        },
    ];

    return (
        <DiagramCard
            id="fig-2-3"
            number="Fig. 2-3"
            title="Benchmark: Optimal Path Ratio With vs. Without Nav Graph (Full Visibility = 1.000x)"
            caption="Measured with NavGraphWalkBenchTest (radius 160 window, including rebuild latency). Expanding the window to 224 brings the Nether down to 1.001x average and 1.003x worst-case."
            viewBox="0 0 920 264"
            minWidth={620}
        >
            <rect
                x={20}
                y={16}
                width={880}
                height={232}
                rx={12}
                className="fill-white/80 stroke-slate-200 dark:fill-slate-900/70 dark:stroke-slate-700"
                strokeWidth={1.2}
            />
            <text x={38} y={40} className="fill-slate-700 text-[11px] font-bold dark:fill-slate-200">
                Closer to 1.000x = closer to full-visibility optimal (top: without / bottom: with NavGraph)
            </text>

            {rows.map((row, idx) => {
                const y = 60 + idx * 60;
                return (
                    <g key={row.label}>
                        <text
                            x={200}
                            y={y + 24}
                            textAnchor="end"
                            className="fill-slate-800 text-[11.5px] font-bold dark:fill-slate-100"
                        >
                            {row.label}
                        </text>
                        {/* Without */}
                        <rect
                            x={216}
                            y={y + 4}
                            width={row.wWithout}
                            height={16}
                            rx={4}
                            className="fill-amber-400/90 dark:fill-amber-500/80"
                        />
                        <text
                            x={224 + row.wWithout}
                            y={y + 16}
                            className="fill-amber-800 font-mono text-[10px] font-semibold dark:fill-amber-300"
                        >
                            Without: avg {row.withoutAvg} / worst {row.withoutWorst}
                        </text>
                        {/* With */}
                        <rect
                            x={216}
                            y={y + 25}
                            width={row.wWith}
                            height={16}
                            rx={4}
                            className="fill-emerald-500 dark:fill-emerald-400"
                        />
                        <text
                            x={224 + row.wWith}
                            y={y + 37}
                            className="fill-emerald-800 font-mono text-[10px] font-bold dark:fill-emerald-300"
                        >
                            With: avg {row.withAvg} / worst {row.withWorst}
                        </text>
                    </g>
                );
            })}
        </DiagramCard>
    );
}
