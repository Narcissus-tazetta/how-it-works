import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function XaeroNavArchitectureDiagram() {
    return (
        <DiagramCard
            id="fig-0-1"
            number="図 0-1"
            title="XaeroNav 全体アーキテクチャ図（GitDiagram マップ）"
            caption="描画距離の外を読む粗い層、読み込み済み範囲の航法グラフ、1歩ごとの詳細 A*、非同期状態機械、空中・鉄道、描画・マルチローダーの繋がり。箱をクリックすると該当章へ移動します。"
            interactiveHint="箱をクリックで各章へ移動"
            hasInteractiveNodes
            viewBox="0 0 960 650"
            minWidth={660}
            legend={[
                { label: "入力・状態機械", tone: "sky" },
                { label: "詳細探索・航法グラフ", tone: "indigo" },
                { label: "描画距離の外（粗い層）", tone: "amber" },
                { label: "空中・鉄道・乗り物", tone: "emerald" },
                { label: "描画・Xaero・マルチローダー", tone: "violet" },
            ]}
        >
            <DiagDefs prefix="xn-arch" />

            {/* Top: Entry & Async State */}
            <DiagGroup x={20} y={24} w={920} h={112} label="クライアント起点と非同期状態機械" tone="sky" />
            <DiagNode
                x={42}
                y={46}
                w={238}
                h={74}
                title="目的地指定・コマンド・地図"
                subtitle="NavCommandSink / RouteStops"
                lines={["地図右クリック・チャット座標・最大10経由地"]}
                tone="slate"
            />
            <DiagNode
                x={338}
                y={42}
                w={286}
                h={82}
                title="状態機械: PathfindingState"
                subtitle="client/PathfindingState.java"
                lines={["generation 照合・継ぎ足し・合流・見直し"]}
                tone="sky"
                badge="中枢"
                to="/books/xaeronav/streaming-lifecycle"
            />
            <DiagNode
                x={682}
                y={46}
                w={236}
                h={74}
                title="非同期ワーカー & 再挑戦"
                subtitle="PathfindingExecutor"
                lines={["ChunkView 占有・4段階エスカレーション"]}
                tone="sky"
                to="/books/xaeronav/streaming-lifecycle"
            />
            <DiagArrow d="M 280 83 L 336 83" tone="slate" prefix="xn-arch" label="目的地" labelX={308} labelY={70} />
            <DiagArrow d="M 624 83 L 680 83" tone="sky" prefix="xn-arch" label="探索依頼" labelX={652} labelY={70} />

            {/* Middle Left: Outside render distance */}
            <DiagGroup x={20} y={168} w={292} h={272} label="描画距離の外（Xaero 地図）" tone="amber" />
            <DiagNode
                x={40}
                y={192}
                w={252}
                h={102}
                title="層1 粗いルート & 層2 廊下"
                subtitle="CoarseRouter / CorridorLegSolver"
                lines={["1チャンク=1セル（最大6床）", "±48ブロック廊下で地表へ精緻化"]}
                tone="amber"
                to="/books/xaeronav/coarse-and-voxel"
            />
            <DiagNode
                x={40}
                y={314}
                w={252}
                h={106}
                title="ネザー 3D 粗層"
                subtitle="VoxelTerrain / VoxelCostToGo"
                lines={["洞窟レイヤーから4ブロック角格子", "縦に重なるトンネルを3次元分離"]}
                tone="amber"
                to="/books/xaeronav/coarse-and-voxel"
            />

            {/* Middle Center: Loaded chunks */}
            <DiagGroup x={334} y={168} w={308} h={272} label="読み込み済みチャンク（実ブロック）" tone="indigo" />
            <DiagNode
                x={354}
                y={192}
                w={268}
                h={102}
                title="航法グラフ（残りコストの地図）"
                subtitle="NavGraph / WindowField / SectionShell"
                lines={["半径 224/160 窓・水平8×垂直2の殻", "層3と同じ移動で逆向き Dial 法"]}
                tone="indigo"
                to="/books/xaeronav/nav-graph"
            />
            <DiagNode
                x={354}
                y={314}
                w={268}
                h={106}
                title="時間コスト & 層3 詳細 A*"
                subtitle="ActionCosts / AStarPathfinder"
                lines={["全行動を tick 単位で統一評価", "歩行・泳ぎ・ボート・掘削・橋・落下"]}
                tone="indigo"
                to="/books/xaeronav/cost-and-astar"
            />

            {/* Middle Right: Flight, Transit, Vehicles */}
            <DiagGroup x={664} y={168} w={276} h={272} label="空中・鉄道・乗り物" tone="emerald" />
            <DiagNode
                x={684}
                y={192}
                w={236}
                h={102}
                title="エリトラ・ガスト空中経路"
                subtitle="AirGrid / SkyGuide / GhastFlight"
                lines={["6ブロック角遅延格子 + String Pull", "空の下は光の柱 + HUD 矢印へ切替"]}
                tone="emerald"
                to="/books/xaeronav/flight-and-transit"
            />
            <DiagNode
                x={684}
                y={314}
                w={236}
                h={106}
                title="鉄道・MTR・乗り物・近道"
                subtitle="RailNetwork / TransitService"
                lines={["トロッコ・MTR HTTP・Create 列車", "馬/Sable 乗り物・ネザー1/8換算"]}
                tone="emerald"
                to="/books/xaeronav/flight-and-transit"
            />

            {/* Bottom: Rendering & Multiloader */}
            <DiagGroup
                x={20}
                y={472}
                w={920}
                h={154}
                label="スナップショット描画 & Stonecutter マルチローダー"
                tone="violet"
            />
            <DiagNode
                x={42}
                y={498}
                w={270}
                h={104}
                title="不変スナップショット描画"
                subtitle="NavigationView / MapOverlay"
                lines={["1フレーム1スナップショット読取", "危険色注釈・ETA・不足ブロック"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />
            <DiagNode
                x={344}
                y={498}
                w={276}
                h={104}
                title="Xaero 地図・Diorama 連携"
                subtitle="MapPathOverlay / XaeroHookHealth"
                lines={["required=false Mixin + 40tick 監視", "世界地図・ミニマップ・3D Diorama"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />
            <DiagNode
                x={652}
                y={498}
                w={266}
                h={104}
                title="Stonecutter 45ノード配布"
                subtitle="stonecutter.properties.toml"
                lines={["MC 1.16.5〜26.3 × 3ローダー", "Client-only 契約 & CI 配布検査"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />

            {/* Connecting arrows */}
            <DiagArrow
                d="M 481 124 L 481 190"
                tone="indigo"
                prefix="xn-arch"
                label="窓更新"
                labelX={514}
                labelY={154}
            />
            <DiagArrow
                d="M 292 242 L 352 242"
                tone="amber"
                prefix="xn-arch"
                label="外の推定"
                labelX={322}
                labelY={228}
            />
            <DiagArrow
                d="M 292 365 L 352 365"
                tone="amber"
                prefix="xn-arch"
                label="3Dガイド"
                labelX={322}
                labelY={351}
            />
            <DiagArrow d="M 488 294 L 488 312" tone="indigo" prefix="xn-arch" />
            <DiagArrow
                d="M 800 120 L 800 190"
                tone="emerald"
                prefix="xn-arch"
                label="滑空/乗車"
                labelX={842}
                labelY={154}
            />
            <DiagArrow
                d="M 488 420 L 488 452 L 177 452 L 177 496"
                tone="violet"
                prefix="xn-arch"
                label="経路公開"
                labelX={332}
                labelY={442}
            />
            <DiagArrow d="M 312 550 L 342 550" tone="violet" prefix="xn-arch" />
            <DiagArrow d="M 620 550 L 650 550" tone="violet" prefix="xn-arch" dashed />
        </DiagramCard>
    );
}

export function RouteModesDiagram() {
    return (
        <DiagramCard
            id="fig-0-2"
            number="図 0-2"
            title="状況に応じて切り替わる 4 つの経路ルート"
            caption="同じ「目的地へ案内する」体験の裏で、次元・移動手段・利用可能な地図データに応じて使う探索パイプラインが切り替わります。"
            viewBox="0 0 920 350"
            minWidth={640}
        >
            <DiagDefs prefix="xn-mode" />

            <DiagNode
                x={20}
                y={132}
                w={150}
                h={84}
                title="目的地を設定"
                subtitle="BlockPos + 次元"
                lines={["状態と装備を確認"]}
                tone="sky"
            />

            {/* Lane 1: Overworld / End Walking */}
            <DiagNode
                x={224}
                y={22}
                w={196}
                h={62}
                title="① 徒歩・ボート（現世/エンド）"
                subtitle="層1 + 航法グラフ + 層3 A*"
                tone="indigo"
            />
            <DiagNode
                x={466}
                y={22}
                w={220}
                h={62}
                title="窓の中は正確な残りコスト"
                subtitle="窓の外は地表Dijkstra（エンドは直線）"
                tone="indigo"
            />

            {/* Lane 2: Nether Walking */}
            <DiagNode
                x={224}
                y={104}
                w={190}
                h={62}
                title="② ネザー多層探索"
                subtitle="3D 粗層 + 航法グラフ + 層3"
                tone="amber"
            />
            <DiagNode
                x={466}
                y={104}
                w={220}
                h={62}
                title="4ブロック角 3D 格子で案内"
                subtitle="縦に重なる床を分離して接続"
                tone="amber"
            />

            {/* Lane 3: Elytra / Air Vehicle */}
            <DiagNode
                x={224}
                y={186}
                w={190}
                h={62}
                title="③ エリトラ / 飛行乗り物"
                subtitle="6ブロック格子 26近傍 A*"
                tone="emerald"
            />
            <DiagNode
                x={466}
                y={186}
                w={220}
                h={62}
                title="滑空物理 + String Pull"
                subtitle="着地したら徒歩案内へ自動復帰"
                tone="emerald"
            />

            {/* Lane 4: Rail / MTR / Create */}
            <DiagNode
                x={224}
                y={268}
                w={190}
                h={62}
                title="④ トロッコ・MTR・Create"
                subtitle="RailNetwork / TransitService"
                tone="violet"
            />
            <DiagNode
                x={466}
                y={268}
                w={220}
                h={62}
                title="駅まで徒歩 → 乗車 → 徒歩"
                subtitle="MTR はローカル HTTP 経由"
                tone="violet"
            />

            {/* Right: Unified View */}
            <DiagNode
                x={740}
                y={124}
                w={160}
                h={100}
                title="統一表示"
                subtitle="不変スナップショット"
                lines={["3D 経路 & HUD", "Xaero 地図 & Diorama"]}
                tone="sky"
            />

            {/* Arrows left */}
            <DiagArrow d="M 170 156 L 196 156 L 196 53 L 222 53" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 170 168 L 204 168 L 204 135 L 222 135" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 170 180 L 204 180 L 204 217 L 222 217" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 170 192 L 196 192 L 196 299 L 222 299" tone="violet" prefix="xn-mode" />

            {/* Arrows middle */}
            <DiagArrow d="M 420 53 L 464 53" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 414 135 L 464 135" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 414 217 L 464 217" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 414 299 L 464 299" tone="violet" prefix="xn-mode" />

            {/* Arrows right */}
            <DiagArrow d="M 686 53 L 714 53 L 714 152 L 738 152" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 686 135 L 708 135 L 708 166 L 738 166" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 686 217 L 708 217 L 708 182 L 738 182" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 686 299 L 714 299 L 714 196 L 738 196" tone="violet" prefix="xn-mode" />
        </DiagramCard>
    );
}
