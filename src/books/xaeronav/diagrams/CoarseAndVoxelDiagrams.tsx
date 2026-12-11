import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function ThreeLayerHierarchyDiagram() {
    return (
        <DiagramCard
            id="fig-3-1"
            number="図 3-1"
            title="解像度が段階的に細かくなる 3 層パイプライン"
            caption="層1・層2が出す中間目標は「必ず踏む点」ではなく「向かう方角」です。半径6〜16ブロックの緩い領域として渡すことで、人工的な点への遠回りを防ぎます。"
            viewBox="0 0 920 310"
            minWidth={640}
        >
            <DiagDefs prefix="xn-3l" />

            <DiagGroup x={20} y={24} w={560} h={262} label="描画距離の外（Xaero の保存地図データ）" tone="amber" />
            <DiagGroup x={604} y={24} w={296} h={262} label="読み込み済みチャンク（実ブロック）" tone="indigo" />

            <DiagNode
                x={42}
                y={58}
                w={242}
                h={198}
                title="層1: 粗いルート"
                subtitle="CoarseRouter / CoarseMap"
                lines={[
                    "解像度: 1チャンク = 1セル",
                    "状態: (chunkX, chunkZ, floor)",
                    "最大 6 枚の床を保持",
                    "未踏チャンク = 既知陸の 1.6 倍",
                    "出力: 64ブロック毎の中間目標",
                    "+ 地図の点線 & HUD 所要時間",
                ]}
                tone="amber"
            />

            <DiagNode
                x={318}
                y={58}
                w={242}
                h={198}
                title="層2: 廊下の精緻化"
                subtitle="CorridorLegSolver"
                lines={[
                    "解像度: ブロック単位（地表）",
                    "層1の各区間を ±48 ブロックの",
                    "廊下に切って解き直す",
                    "出力: 24ブロック毎の中間目標",
                    "※ 洞窟・張り出し・木の天蓋は",
                    "地表データに映らない",
                ]}
                tone="amber"
            />

            <DiagNode
                x={628}
                y={58}
                w={248}
                h={198}
                title="層3: 詳細 A*"
                subtitle="AStarPathfinder"
                lines={[
                    "解像度: 実ブロック 1×1×1",
                    "持ち物・体力・当たり判定を考慮",
                    "中間目標は半径 6 (補間 16) の",
                    "緩い領域として狙う",
                    "ユーザー指定の最終目的地だけ",
                    "半径 0 で厳密に到達させる",
                ]}
                tone="indigo"
            />

            <DiagArrow d="M 284 156 L 316 156" tone="amber" prefix="xn-3l" />
            <DiagArrow d="M 560 156 L 626 156" tone="indigo" prefix="xn-3l" label="方角" labelX={593} labelY={143} />
        </DiagramCard>
    );
}

export function NetherVoxelDiagram() {
    return (
        <DiagramCard
            id="fig-3-2"
            number="図 3-2"
            title="ネザー専用 3D 粗層（VoxelTerrain / VoxelCostToGo）"
            caption="同じ XZ に上下の通路が重なるネザーでは地表マップが使えません。Xaero の洞窟レイヤーから 4 ブロック角の 3 次元格子を組み、目的地から逆向きにコストを広げます。"
            viewBox="0 0 920 278"
            minWidth={620}
        >
            <DiagDefs prefix="xn-vox" />

            {/* Cross-section illustration */}
            <DiagGroup x={20} y={24} w={370} h={230} label="ネザー断面（同じ XZ に複数床が重なる）" tone="rose" />
            <rect x={44} y={56} width={322} height={24} rx={4} className="fill-slate-700 dark:fill-slate-600" />
            <text x={205} y={72} textAnchor="middle" className="fill-white text-[10px] font-bold">
                岩盤天井（Y=127）
            </text>

            <rect
                x={44}
                y={90}
                width={322}
                height={42}
                rx={6}
                className="fill-amber-100 stroke-amber-400 dark:fill-amber-950/60 dark:stroke-amber-500"
                strokeWidth={1.3}
            />
            <text
                x={205}
                y={115}
                textAnchor="middle"
                className="fill-amber-900 text-[10.5px] font-bold dark:fill-amber-200"
            >
                上層トンネル（床あり: 立てるセル）
            </text>

            <rect
                x={44}
                y={140}
                width={322}
                height={22}
                rx={4}
                className="fill-rose-200/80 stroke-rose-400 dark:fill-rose-950/60 dark:stroke-rose-600"
                strokeWidth={1}
            />
            <text
                x={205}
                y={155}
                textAnchor="middle"
                className="fill-rose-900 text-[10px] font-semibold dark:fill-rose-200"
            >
                厚いネザーラック層（別床なので安い段差にしない）
            </text>

            <rect
                x={44}
                y={170}
                width={322}
                height={42}
                rx={6}
                className="fill-emerald-100 stroke-emerald-400 dark:fill-emerald-950/60 dark:stroke-emerald-500"
                strokeWidth={1.3}
            />
            <text
                x={205}
                y={195}
                textAnchor="middle"
                className="fill-emerald-900 text-[10.5px] font-bold dark:fill-emerald-200"
            >
                下層通路（溶岩湖の岸）
            </text>

            <rect
                x={44}
                y={220}
                width={322}
                height={20}
                rx={4}
                className="fill-orange-500/85 dark:fill-orange-600/85"
            />
            <text x={205} y={234} textAnchor="middle" className="fill-white text-[10px] font-bold">
                溶岩の海（Y=31）
            </text>

            {/* Right: 4x4x4 voxel rules */}
            <DiagGroup x={422} y={24} w={478} h={230} label="4×4×4 ボクセル格子の設計ルール" tone="amber" />
            <DiagNode
                x={444}
                y={58}
                w={434}
                h={78}
                title="既知の床 = 立てる / 未知 = 空洞かもしれない"
                subtitle="VoxelTerrain（未知を壁にすると迂回路が消える）"
                lines={["記録された Xaero 洞窟スライスの外は「不明」として通行可能扱い"]}
                tone="amber"
            />
            <DiagNode
                x={444}
                y={154}
                w={434}
                h={82}
                title="窓の外の推定として等倍（1.0）で接続"
                subtitle="VoxelCostToGo（構築最大 ~1 秒・128 ブロック移動等で再構築）"
                lines={[
                    "床接続導入後は過大評価を防ぐため VOXEL_FAR_SCALE = 1.0",
                    "ネザーでは 3D 粗層が組めるまで航法グラフを使わない",
                ]}
                tone="indigo"
            />

            <DiagArrow d="M 390 139 L 442 139" tone="amber" prefix="xn-vox" label="格子化" labelX={416} labelY={125} />
        </DiagramCard>
    );
}

export function GuideSelectionDiagram() {
    return (
        <DiagramCard
            id="fig-3-3"
            number="図 3-3"
            title="次元と状態に応じた「狙う先・ガイド・重み」の切替"
            caption="航法グラフが完成していれば重み 1.0 で最終目的地を直接狙い、構築前・未対応時だけ次元別の代替ガイド（重み 1.5）にフォールバックします。"
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-guide" />

            <DiagNode
                x={20}
                y={104}
                w={176}
                h={72}
                title="航法グラフは有効？"
                subtitle="NavGraphGuide"
                lines={["ネザーは 3D粗層待ち"]}
                tone="sky"
            />

            <DiagNode
                x={256}
                y={24}
                w={642}
                h={68}
                title="YES（全次元）: 最終目的地を直接狙う / ガイド = 航法グラフ / 重み = 1.0"
                subtitle="窓の外の縁シード: 現世 = 地表Dijkstra / ネザー = 3D粗層 (×1.0) / エンド・地図なし = 直線距離"
                tone="emerald"
            />

            <DiagNode
                x={256}
                y={110}
                w={642}
                h={68}
                title="NO（空のある次元）: 層1・層2の中間目標を狙う / ガイド = 読込済みの粗い見積 / 重み = 1.5"
                subtitle="中間目標は半径 6〜16 ブロック。航法グラフができたら RouteReview で見直し対象になる"
                tone="amber"
            />

            <DiagNode
                x={256}
                y={196}
                w={642}
                h={68}
                title="NO（ネザー）: 最終目的地を狙う / ガイド = 3D 粗層（Xaero なし時は幾何下限）/ 重み = 1.5"
                subtitle="窓の外が直線距離だけの航法グラフより、3D 粗層単体の方が精度が高いため切替を待つ"
                tone="rose"
            />

            <DiagArrow
                d="M 196 126 L 226 126 L 226 58 L 254 58"
                tone="emerald"
                prefix="xn-guide"
                label="YES"
                labelX={226}
                labelY={46}
            />
            <DiagArrow d="M 196 144 L 254 144" tone="amber" prefix="xn-guide" label="NO" labelX={225} labelY={132} />
            <DiagArrow d="M 196 160 L 226 160 L 226 230 L 254 230" tone="rose" prefix="xn-guide" />
        </DiagramCard>
    );
}
