import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function RenderingOutputsDiagram() {
    return (
        <DiagramCard
            id="fig-6-1"
            number="図 6-1"
            title="immutable スナップショットから 4 つの画面へ描く & Xaero 監視"
            caption="Xaero's World Map / Minimap は任意依存です。Mixin は required=false で保護しつつ、描画が黙って壊れる故障を XaeroHookHealth で 40 tick 以内に検出します。"
            viewBox="0 0 920 318"
            minWidth={640}
        >
            <DiagDefs prefix="xn-ren" />

            <DiagNode
                x={20}
                y={64}
                w={184}
                h={90}
                title="NavigationView"
                subtitle="3D・HUD 用スナップショット"
                lines={["確定経路・色注釈", "ETA・不足ブロック数"]}
                tone="sky"
            />
            <DiagNode
                x={20}
                y={174}
                w={184}
                h={90}
                title="MapOverlay.Snapshot"
                subtitle="地図・Diorama 用"
                lines={["経路・粗点線・座標", "フレーム整合を保証"]}
                tone="violet"
            />

            <DiagGroup x={256} y={24} w={334} h={270} label="描画コンシューマー（読み取り専用）" tone="violet" />
            <DiagNode
                x={276}
                y={56}
                w={294}
                h={52}
                title="ワールド 3D ライン（PathRenderer）"
                subtitle="危険色・橋・掘削・空中滑空を描画"
                tone="indigo"
            />
            <DiagNode
                x={276}
                y={118}
                w={294}
                h={52}
                title="HUD（NavHud / GoalEta）"
                subtitle="残り距離・所要時間・不足ブロック・ネザー換算"
                tone="sky"
            />
            <DiagNode
                x={276}
                y={180}
                w={294}
                h={52}
                title="Xaero 世界地図 & ミニマップ"
                subtitle="MapPathOverlay（任意依存・required=false）"
                tone="violet"
            />
            <DiagNode x={276} y={242} w={294} h={40} title="3D Diorama 連携（DioramaRouteCanvas）" tone="emerald" />

            <DiagGroup x={632} y={24} w={268} h={270} label="壊れ方を黙らせない健全性監視" tone="rose" />
            <DiagNode
                x={652}
                y={64}
                w={228}
                h={92}
                title="XaeroHookHealth"
                subtitle="GuiMap 開画面 40 tick 監視"
                lines={["注入は通ったが描画点が", "1度も呼ばれない故障を検出"]}
                tone="rose"
            />
            <DiagNode
                x={652}
                y={178}
                w={228}
                h={92}
                title="ランタイム CI の正の検証"
                subtitle="XaeroHookRuntimeProbe"
                lines={["実クライアント起動テストで", "Mixin 適用を毎回アサート"]}
                tone="amber"
            />

            <DiagArrow d="M 204 96 L 230 96 L 230 82 L 274 82" tone="indigo" prefix="xn-ren" />
            <DiagArrow d="M 204 126 L 230 126 L 230 144 L 274 144" tone="sky" prefix="xn-ren" />
            <DiagArrow d="M 204 206 L 274 206" tone="violet" prefix="xn-ren" />
            <DiagArrow d="M 204 236 L 230 236 L 230 262 L 274 262" tone="emerald" prefix="xn-ren" />
            <DiagArrow
                d="M 570 206 L 602 206 L 602 110 L 650 110"
                tone="rose"
                prefix="xn-ren"
                label="hookRan()"
                labelX={606}
                labelY={148}
            />
            <DiagArrow d="M 570 206 L 602 206 L 602 224 L 650 224" tone="amber" prefix="xn-ren" dashed />
        </DiagramCard>
    );
}

export function StonecutterMatrixDiagram() {
    return (
        <DiagramCard
            id="fig-6-2"
            number="図 6-2"
            title="1 つのソースツリーから 45 ターゲットを生成する Stonecutter 設計"
            caption="pathfinding/ コアにはバージョン分岐（//?）を極力入れず、MC 1.16.5 (Java 8) から 26.3 までの Fabric / Forge / NeoForge 配布 jar を自動検証します。"
            viewBox="0 0 920 284"
            minWidth={640}
        >
            <DiagDefs prefix="xn-sc" />

            <DiagNode
                x={20}
                y={58}
                w={236}
                h={168}
                title="単一の共有ソースツリー"
                subtitle="242 Java ファイル"
                lines={[
                    "pathfinding/ には原則 //? なし",
                    "（純粋なアルゴリズム層を隔離）",
                    "",
                    "正典定義は 2 ファイルのみ:",
                    "settings.gradle.kts",
                    "stonecutter.properties.toml",
                ]}
                tone="indigo"
            />

            <DiagNode
                x={308}
                y={30}
                w={264}
                h={102}
                title="Stonecutter プリプロセス"
                subtitle="MC 1.16.5〜26.3 × 3 ローダー"
                lines={[
                    "計 45 ノードを1ソースから展開",
                    "Fabric / Forge / NeoForge それぞれの",
                    "metadata と Mixin 一覧を生成",
                ]}
                tone="violet"
            />

            <DiagNode
                x={308}
                y={152}
                w={264}
                h={102}
                title="Client-only 契約の保護"
                subtitle="Forge 専用サーバー誤配置対策"
                lines={[
                    "Fabric/NeoForge は metadata で限定",
                    "Forge @Mod はクライアントクラスを",
                    "早期ロードしない二段構え",
                ]}
                tone="sky"
            />

            <DiagNode
                x={626}
                y={30}
                w={274}
                h={224}
                title="verifyDistribution & CI Matrix"
                subtitle="公開前に全 45 jar の契約を検査"
                lines={[
                    "• 各ローダー専用 metadata のみ同梱",
                    "• Forge manifest に MixinConfigs",
                    "• SRG 版 (≤1.20.4) のみ refmap 同梱",
                    "• MixinExtras 統合 jar（slim 禁止）",
                    "• Client runtime + Forge server smoke",
                    "• 全 Action を commit SHA 固定",
                ]}
                tone="emerald"
            />

            <DiagArrow d="M 256 112 L 306 81" tone="violet" prefix="xn-sc" />
            <DiagArrow d="M 256 172 L 306 203" tone="sky" prefix="xn-sc" />
            <DiagArrow d="M 572 81 L 624 112" tone="emerald" prefix="xn-sc" />
            <DiagArrow d="M 572 203 L 624 172" tone="emerald" prefix="xn-sc" />
        </DiagramCard>
    );
}
