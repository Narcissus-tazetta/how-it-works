import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import {
    EscalationPipelineDiagram,
    RouteGrowthDiagram,
    ThreadOwnershipDiagram,
} from "../diagrams/StreamingLifecycleDiagrams";

export const CH04_TOC: ChapterTocItem[] = [
    { id: "thread-boundary", title: "スレッド所有権・generation 照合・immutable スナップショット" },
    { id: "route-growth", title: "歩きながら経路を育てる 5 つの仕組み" },
    { id: "escalation", title: "詰まったときの 4 段階エスカレーション" },
    { id: "safety-and-surface", title: "地下から地上への脱出と、コストと独立した安全注釈" },
];

export function Ch04StreamingLifecycle() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "streaming-lifecycle")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH04_TOC}>
            <section>
                <h2 id="thread-boundary">スレッド所有権・generation 照合・immutable スナップショット</h2>
                <IntuitionBox>
                    <p>
                        経路探索は数百 ms 以上かかるためワーカースレッドへ逃がしますが、Minecraft のチャンクや Xaero
                        地図はクライアントスレッドからしか読めません。XaeroNav は
                        <strong>ビューの単一ワーカー占有</strong>、<strong>generation 番号による古い結果の破棄</strong>
                        、<strong>1 フレーム 1 枚の不変スナップショット</strong>
                        の 3 本柱で、フレーム落ちも競合も起こさない設計にしています。
                    </p>
                </IntuitionBox>

                <ThreadOwnershipDiagram />

                <Callout variant="pitfall" title="キャンセルだけでは競合を防げない">
                    <p>
                        <CodeBadge>Future#cancel</CodeBadge> はあくまで計算量を節約するための補助です。
                        完了直前の古い探索は割り込みが間に合わず結果を返してくるため、正しさは必ず{" "}
                        <CodeBadge>generation</CodeBadge>
                        （目的地変更・clear・logout・次元移動・離陸で単調増加）の一致照合で守ります。 また通常予算と
                        deep fallback を並列実行するときは、キャッシュ競合を防ぐため必ず
                        <strong>別々の ChunkView インスタンス</strong>を渡します。
                    </p>
                    <p>
                        さらに目的地指定は単一地点に限らず、<CodeBadge>RouteStops</CodeBadge> で{" "}
                        <strong>最大 10 地点の経由地</strong>を順に辿れ、チャット欄の「X Y Z」座標（3
                        つの数字が並んだものだけ抽出し会話の数字での誤爆を防止）をクリックしてそのまま目的地にできる{" "}
                        <CodeBadge>ChatCoordinates</CodeBadge> も状態機械の入口に繋がっています。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="route-growth">歩きながら経路を育てる 5 つの仕組み</h2>
                <p>
                    長距離の目的地は 1 回の探索で届かないのが普通です。そこで <CodeBadge>PathfindingState</CodeBadge>{" "}
                    は歩きながら経路を少しずつ育て、ちらつきや遠回りを抑え込みます。
                </p>

                <RouteGrowthDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/client/ (Extend / Splice / RouteReview / PathValidator)"
                    title="足元を揺らさずに経路を伸ばし・合流し・見直し・検証する"
                    kindLabel="構造イメージ（擬似コード）"
                    code={`// 1. Extend: 末端に近づいたら「プレイヤー」ではなく「経路の末端」から先を探索
//    → 手前の線が一切変わらないため、足元がちらつかない
//    ※ 航法グラフの窓の縁で止まった末端は、残り 96 ブロックを切ると窓を組み直す
//    ※ ネザーなど天井次元は「窓の縁 − 96（窓224なら128ブロック）」で先を切って確定し、
//       残り 32 ブロックで継ぎ足す（視界不足のまま溶岩上へ200ブロック橋を固定するのを防ぐ）

// 2. Splice: 経路から外れても全部を引き直さない
//    → 現在地から経路上の近い点へ戻る短い探索（最大 30,000 ノード）を先に試す

// 3. SeamRepair: 継ぎ足し境界の「角」だけを前後まとめて解き直し、安ければ置換

// 4. RouteReview: 航法グラフ更新ごとに先の経路の値段とガイドを比較
if (remainingRouteCost - guideCost >= 40.0) {
    replanAhead(); // 40 tick 以上の遠回りなら新しい方角へ引き直す
}

// 5. PathValidator: 経路上のセルだけ再読込し、探索と同じ判定で通行可否を定期検証`}
                    annotations={[
                        {
                            label: "1〜5行目 (末端からの継ぎ足し & ネザー先行確定)",
                            text: "プレイヤーの足元から毎回引き直すと視界がちらつくため末端から伸ばします。さらにネザーでは窓の縁まで確定させると次の探索に数十ブロックの視界しか残らないため、128 ブロック先で切って継ぎ足します（初訪問ベンチ 39 勝 0 敗、総コスト -14.6%、最悪比 1.785 → 約 1.20 倍）。",
                        },
                        {
                            label: "7〜8行目 (合流の再利用)",
                            text: "少し敵を避けてコースを外れただけで、苦労して見つけた橋や掘削経路ごと捨ててしまうのは無駄です。短い合流探索で元の経路へ戻します。",
                        },
                        {
                            label: "12〜15行目 (40 tick しきい値)",
                            text: "窓が前進して推定が実ブロックに変わると「実は北回りの方が速かった」と分かることがあります。40 tick（2 秒）以上の差が出たときだけ引き直します。",
                        },
                        {
                            label: "17行目 (探索と同じ判定で定期検証)",
                            text: "他プレイヤーの建築や落下砂などで経路が塞がれた場合、PathValidator が探索本体と同じ足場・頭上判定を使って即座に破損を検知し、再探索へ繋ぎます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="escalation">詰まったときの 4 段階エスカレーション</h2>
                <p>
                    通常の探索（10 万ノード）で目的地に届かない難所では、<CodeBadge>PathfindingExecutor</CodeBadge> が 4
                    段階で段階的に手を広げます。
                </p>

                <EscalationPipelineDiagram />

                <p>
                    注目すべきは段1の<strong>並列 deep fallback</strong> です。通常予算（10 万ノード）と深い予算（8
                    倍・最大 30 秒）を
                    初回から同時に走らせ、通常予算で届けば深い方を即座に止めます。直列にすると失敗時に 2
                    回分の待ち時間が足し算になりますが、
                    並列起動にすることで通常ケースの遅延を増やさずに難所の解決時間を縮めています。
                </p>
                <p>
                    段4の「制限の段階的緩和」は、設定 <CodeBadge>strictLimits = true</CodeBadge> にすると無効化でき、
                    上限の内側に道が無い場合は無理に危険なルートを出さず「上限の内側には道が無い」と HUD に表示します。
                </p>
            </section>

            <section>
                <h2 id="safety-and-surface">地下から地上への脱出と、コストと独立した安全注釈</h2>
                <ul>
                    <li>
                        <strong>
                            地下から地上へ (<CodeBadge>searchToSurface</CodeBadge>):
                        </strong>{" "}
                        地下洞窟にいる状態で地上の目的地を指定したとき、目的地の真下へ直掘りするのではなく、
                        まずゴールを「空が見える一定の高さ以上ならどこでも」に広げて近くの洞窟出口や崖から地上へ出る経路を引きます
                        （空のないネザー・エンドでは発動しません）。
                    </li>
                    <li>
                        <strong>
                            安全の注釈 (<CodeBadge>PathSafetyChecker</CodeBadge>):
                        </strong>{" "}
                        探索のコストとは完全に独立して、経路を出す直前に各区間を点検し、溶岩隣接・掘削による水流入・足元奈落・
                        息切れ潜水・痛い落下といった危険区間を警告色で注釈します。
                    </li>
                </ul>

                <p>
                    次の{" "}
                    <Link
                        to="/books/xaeronav/flight-and-transit"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第5章（エリトラ空中経路・鉄道・MTR・乗り物）
                    </Link>{" "}
                    では、徒歩以外の移動手段をどう同じナビ体験へ統合しているかを見ていきます。
                </p>
            </section>
        </BookLayout>
    );
}
