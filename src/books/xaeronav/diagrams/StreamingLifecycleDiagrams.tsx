import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function ThreadOwnershipDiagram() {
    return (
        <DiagramCard
            id="fig-4-1"
            number="図 4-1"
            title="スレッド境界・generation 照合・immutable スナップショット"
            caption="ゲームを止めずに重い探索を走らせ、かつ古い探索結果が新しい目的地を上書きする競合を generation 番号と所有権分離で防ぎます。"
            viewBox="0 0 920 326"
            minWidth={640}
        >
            <DiagDefs prefix="xn-thr" />

            <DiagGroup x={20} y={24} w={420} h={278} label="クライアントスレッド（Minecraft メイン）" tone="sky" />
            <DiagGroup x={480} y={24} w={420} h={278} label="ワーカースレッド（PathfindingExecutor）" tone="indigo" />

            <DiagNode
                x={42}
                y={58}
                w={376}
                h={74}
                title="入力準備 & generation 採番"
                subtitle="PathfindingState / ChunkView"
                lines={[
                    "world・チャンク・Xaero 地図はここだけで読む",
                    "新要求・clear・logout・次元移動で generation++",
                ]}
                tone="sky"
            />
            <DiagNode
                x={42}
                y={156}
                w={376}
                h={124}
                title="generation 一致時のみ結果適用 → スナップショット公開"
                subtitle="NavigationView / MapOverlay.Snapshot"
                lines={[
                    "割り込みが遅れても古い generation は無条件で破棄",
                    "clear / 到着 / 離陸時は cancelAll も併用して CPU 解放",
                    "描画・HUD・地図は 1 フレームにつき 1 枚のスナップショットのみ読む",
                ]}
                tone="emerald"
            />

            <DiagNode
                x={502}
                y={58}
                w={376}
                h={102}
                title="単一ワーカーが ChunkView を占有して探索"
                subtitle="CellSource / AStarPathfinder / PathSafetyChecker"
                lines={[
                    "通常予算と deep fallback を並列実行するときは",
                    "それぞれ別々の ChunkView インスタンスを渡す",
                    "キャッシュ共有による競合を構造上なくす",
                ]}
                tone="indigo"
            />
            <DiagNode
                x={502}
                y={184}
                w={376}
                h={96}
                title="UI・player・world に直接触らず結果だけ返す"
                subtitle="スレッド安全なキュー経由でクライアント tick へ"
                lines={["完了 callback で直接描画状態を書かない", "logout 時は goal・route・一時 waypoint を全破棄"]}
                tone="violet"
            />

            <DiagArrow
                d="M 418 95 L 500 95"
                tone="sky"
                prefix="xn-thr"
                label="占有ビュー+gen"
                labelX={459}
                labelY={81}
            />
            <DiagArrow d="M 690 160 L 690 182" tone="indigo" prefix="xn-thr" />
            <DiagArrow
                d="M 502 232 L 420 232"
                tone="emerald"
                prefix="xn-thr"
                label="結果+gen"
                labelX={461}
                labelY={218}
            />
        </DiagramCard>
    );
}

export function RouteGrowthDiagram() {
    return (
        <DiagramCard
            id="fig-4-2"
            number="図 4-2"
            title="歩きながら 1 本の経路を育てる 5 つのメンテナンス"
            caption="1回の探索で目的地に届かなくても、足元の線を揺らさずに先へ伸ばし、外れたら合流し、新しい情報が入ったら見直します。"
            viewBox="0 0 920 314"
            minWidth={640}
        >
            <DiagDefs prefix="xn-grow" />

            <DiagNode
                x={20}
                y={114}
                w={146}
                h={86}
                title="歩行中の現在経路"
                subtitle="PathfindingState"
                lines={["毎 tick 進捗を監視"]}
                tone="sky"
            />

            <DiagNode
                x={216}
                y={22}
                w={316}
                h={62}
                title="1. 継ぎ足し（Extend）"
                subtitle="末端に近づいたら「末端から」次区間を探索"
                lines={["手前を変えないので足元の線がちらつかない"]}
                tone="indigo"
            />
            <DiagNode
                x={216}
                y={96}
                w={316}
                h={62}
                title="2. 合流（Splice）"
                subtitle="経路から外れたら現在地→経路上の近い点へ戻る"
                lines={["最大 3 万ノード。高価な橋・掘削経路を再利用"]}
                tone="emerald"
            />
            <DiagNode
                x={216}
                y={170}
                w={316}
                h={62}
                title="3. 繋ぎ目修復（SeamRepair）"
                subtitle="区間境界の角だけを前後まとめて解き直す"
                lines={["安くなるときだけ差し替えて滑らかにする"]}
                tone="violet"
            />
            <DiagNode
                x={216}
                y={244}
                w={316}
                h={62}
                title="4. 見直し（RouteReview）"
                subtitle="航法グラフ更新ごとに先の値段とガイドを比較"
                lines={["40 tick 以上の遠回りなら新しい方角へ引き直す"]}
                tone="amber"
            />

            <DiagNode
                x={590}
                y={66}
                w={308}
                h={84}
                title="5. 定期検証（PathValidator）"
                subtitle="経路上のセルだけ再読込して通行可否を検査"
                lines={["探索と同じ判定を使い、食い違いを防ぐ"]}
                tone="sky"
            />
            <DiagNode
                x={590}
                y={174}
                w={308}
                h={94}
                title="詰み判定（StuckTracker）"
                subtitle="ほぼ同じ位置から 4 回連続で前進なし"
                lines={["迂回で一時的に遠ざかる最中を", "「到達不能」と誤判定しない"]}
                tone="rose"
            />

            <DiagArrow d="M 166 136 L 190 136 L 190 53 L 214 53" tone="indigo" prefix="xn-grow" />
            <DiagArrow d="M 166 150 L 196 150 L 196 127 L 214 127" tone="emerald" prefix="xn-grow" />
            <DiagArrow d="M 166 164 L 196 164 L 196 201 L 214 201" tone="violet" prefix="xn-grow" />
            <DiagArrow d="M 166 178 L 190 178 L 190 275 L 214 275" tone="amber" prefix="xn-grow" />
            <DiagArrow d="M 532 127 L 560 127 L 560 108 L 588 108" tone="sky" prefix="xn-grow" />
            <DiagArrow d="M 532 201 L 560 201 L 560 221 L 588 221" tone="rose" prefix="xn-grow" />
        </DiagramCard>
    );
}

export function EscalationPipelineDiagram() {
    return (
        <DiagramCard
            id="fig-4-3"
            number="図 4-3"
            title="詰まったときの 4 段階エスカレーションと安全注釈"
            caption="通常予算で届かない地形でも、並列 deep fallback → 箱拡大 → 粗い経由地 → 段階的な危険緩和の順に粘り強く道を探し、最後に PathSafetyChecker が色分けします。"
            viewBox="0 0 920 264"
            minWidth={640}
        >
            <DiagDefs prefix="xn-esc" />

            <DiagNode
                x={20}
                y={34}
                w={196}
                h={126}
                title="段1: 並列 Deep 予算"
                subtitle="通常 10万 vs 深い 8倍"
                lines={["初回は同時起動（最大30秒）", "通常で届けば深い方を即中断", "直列待ちの遅延をなくす"]}
                tone="sky"
            />
            <DiagNode
                x={244}
                y={34}
                w={196}
                h={126}
                title="段2: 探索の箱を拡大"
                subtitle="描画距離いっぱいまで"
                lines={["通常余白で届かない目標に", "探索範囲を広げて再挑戦", "地下→地上は searchToSurface"]}
                tone="indigo"
            />
            <DiagNode
                x={468}
                y={34}
                w={196}
                h={126}
                title="段3: 粗い経由地チェーン"
                subtitle="読込済みチャンクから生成"
                lines={["その場で粗い地図を作り", "短い区間に分割して順に解く", "Xaero なし環境でも有効"]}
                tone="amber"
            />
            <DiagNode
                x={692}
                y={34}
                w={208}
                h={126}
                title="段4: 制限の段階的緩和"
                subtitle="strictLimits=true で無効化可"
                lines={[
                    "所持ブロック上限解除 (不足表示)",
                    "橋・潜水上限 2倍 → 4倍 → 無限",
                    "最後に奈落跳躍 / 痛い落下",
                ]}
                tone="rose"
            />

            <DiagArrow d="M 216 97 L 242 97" tone="sky" prefix="xn-esc" />
            <DiagArrow d="M 440 97 L 466 97" tone="indigo" prefix="xn-esc" />
            <DiagArrow d="M 664 97 L 690 97" tone="amber" prefix="xn-esc" />

            {/* Bottom: Safety checker */}
            <DiagNode
                x={120}
                y={190}
                w={680}
                h={58}
                title="出力直前の安全注釈（PathSafetyChecker）— 探索コストとは独立して色分け"
                subtitle="溶岩隣接 / 掘ると水流入 / 足元奈落 / 息切れ潜水 / 痛い落下を区間ごとに警告色で注釈"
                tone="emerald"
            />
            <DiagArrow d="M 460 160 L 460 188" tone="emerald" prefix="xn-esc" />
        </DiagramCard>
    );
}
