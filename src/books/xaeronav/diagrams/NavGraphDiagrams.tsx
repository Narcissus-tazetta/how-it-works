import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function WindowFieldDiagram() {
    return (
        <DiagramCard
            id="fig-2-1"
            number="図 2-1"
            title="航法グラフの「窓」と逆向き Dijkstra（Dial 法）"
            caption="プレイヤー中心の正方形ウィンドウ（半径 224 / ヒープ 2.5GB 未満なら 160 ブロック）に 16³ セクションを並べ、目的地と窓の縁から逆向きに最小コストを広げます。"
            viewBox="0 0 920 370"
            minWidth={640}
        >
            <DiagDefs prefix="xn-wf" />

            {/* Left: Window grid */}
            <DiagGroup x={20} y={24} w={410} h={324} label="読み込み済み窓（半径 224 / 160 ブロック）" tone="indigo" />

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
                縁（幅 2 ブロック: EDGE_SEED_BAND）に窓の外の推定（FarField）を種として置く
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
                @ = プレイヤー / 数字 = 目的地までの正確な最小 tick（小さい方へ進めば最短）
            </text>

            {/* Right: Construction steps */}
            <DiagGroup x={464} y={24} w={436} h={324} label="組み立てパイプライン（WindowField）" tone="sky" />

            <DiagNode
                x={488}
                y={58}
                w={388}
                h={68}
                title="1. 16×16×16 セクションごとに辺を列挙"
                subtitle="SectionMoves（層3と完全に同じ移動生成）"
                lines={["別コストの推測ではなく、本物の残りコストを作る"]}
                tone="indigo"
            />
            <DiagNode
                x={488}
                y={148}
                w={388}
                h={74}
                title="2. 目的地 & 窓の縁から逆向き Dijkstra"
                subtitle="整数バケット Dial 法（辺 1024 本以上で並列化）"
                lines={["現世: 地表Dijkstra / ネザー: 3D粗層 / エンド: 直線"]}
                tone="amber"
            />
            <DiagNode
                x={488}
                y={244}
                w={388}
                h={82}
                title="3. 増分キャッシュ & 再構築トリガー"
                subtitle="QUALITY 8 / BALANCED 48 / LIGHT 96 ブロック"
                lines={[
                    "新しく窓に入った帯だけ並列追加、古いガイドで探索継続",
                    "初回遠距離は目的地側の半分を先に組んで待ち短縮",
                ]}
                tone="emerald"
            />

            <DiagArrow d="M 404 185 L 486 185" tone="amber" prefix="xn-wf" label="縁シード" labelX={445} labelY={172} />
            <DiagArrow d="M 682 126 L 682 146" tone="indigo" prefix="xn-wf" />
            <DiagArrow d="M 682 222 L 682 242" tone="amber" prefix="xn-wf" />
        </DiagramCard>
    );
}

export function SectionShellDiagram() {
    return (
        <DiagramCard
            id="fig-2-2"
            number="図 2-2"
            title="なぜ「殻（SectionShell）」だけを持つのか"
            caption="窓の全セルをグラフに入れると99%が地中や空中で辺が数千万本に膨らみます。自然立脚点から水平8×垂直2の殻＋橋コリドーに絞ることで質を落とさずメモリを収めます。"
            viewBox="0 0 920 268"
            minWidth={620}
        >
            <DiagDefs prefix="xn-shell" />

            <DiagNode
                x={24}
                y={36}
                w={246}
                h={196}
                title="自然に立てる点"
                subtitle="NaturalColumns"
                lines={[
                    "掘らず・置かずに立てる高さ",
                    "（水は全深さを含める）",
                    "",
                    "全セルの 99% を占める",
                    "岩の中・高空をここで除外",
                ]}
                tone="slate"
            />

            <DiagNode
                x={326}
                y={36}
                w={266}
                h={196}
                title="ビット演算で「殻」へ膨張"
                subtitle="HORIZONTAL = 8 / VERTICAL = 2"
                lines={[
                    "垂直 ±2 → X方向 ±8 → Z方向 ±8",
                    "分離可能な3段ループで高速生成",
                    "",
                    "水平 8 より狭めるとエンドの",
                    "橋が切れて 1.108 倍へ悪化",
                ]}
                tone="indigo"
            />

            <DiagNode
                x={648}
                y={36}
                w={248}
                h={196}
                title="橋コリドーを合成"
                subtitle="bridgeCorridor + NEAREST_REACH=3"
                lines={[
                    "広い奈落・溶岩の海を渡る列は",
                    "殻の外でも橋の高さを追加",
                    "",
                    "掘削・設置で殻外に出た点は",
                    "0 を返さず近傍 3 ブロックから補完",
                ]}
                tone="emerald"
            />

            <DiagArrow d="M 270 134 L 324 134" tone="indigo" prefix="xn-shell" label="膨張" labelX={297} labelY={120} />
            <DiagArrow
                d="M 592 134 L 646 134"
                tone="emerald"
                prefix="xn-shell"
                label="合成"
                labelX={619}
                labelY={120}
            />
        </DiagramCard>
    );
}

export function NavGraphBenchmarkDiagram() {
    const rows = [
        {
            label: "現世（広域・長距離）",
            withoutAvg: "1.067x",
            withoutWorst: "1.165x",
            withAvg: "1.016x",
            withWorst: "1.030x",
            wWithout: 260,
            wWith: 108,
        },
        {
            label: "エンド（島渡り含む）",
            withoutAvg: "1.122x",
            withoutWorst: "未到達 1本",
            withAvg: "1.013x",
            withWorst: "1.029x",
            wWithout: 340,
            wWith: 102,
        },
        {
            label: "ネザー（多層洞窟）",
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
            number="図 2-3"
            title="実測: 航法グラフあり・なしの最適経路比（全視界最適 = 1.000x）"
            caption="NavGraphWalkBenchTest（窓160・組み直し遅延込み）の実測。窓224にするとネザーは平均 1.001x・最悪 1.003x まで縮みます。"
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
                値が 1.000x に近いほど「全部見えているときの最短経路」に近い（上段: なし / 下段: 航法グラフあり）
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
                            なし: 平均 {row.withoutAvg} / 最悪 {row.withoutWorst}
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
                            あり: 平均 {row.withAvg} / 最悪 {row.withWorst}
                        </text>
                    </g>
                );
            })}
        </DiagramCard>
    );
}
