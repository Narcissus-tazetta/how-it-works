import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { NavGraphBenchmarkDiagram, SectionShellDiagram, WindowFieldDiagram } from "../diagrams/NavGraphDiagrams";

export const CH02_TOC: ChapterTocItem[] = [
    { id: "why-navgraph", title: "なぜ粗い層だけでは「質の天井」に当たるのか" },
    { id: "window-and-dial", title: "半径 224/160 ブロックの窓と逆向き Dial 法" },
    { id: "section-shell", title: "全セルの 99% を削ぎ落とす「殻 (SectionShell)」" },
    { id: "invariants", title: "実測で見つかった 4 つの致命的な罠と不変条件" },
    { id: "benchmark", title: "実測データ: 最適経路比 1.01 倍台への到達" },
];

export function Ch02NavGraph() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "nav-graph")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH02_TOC}>
            <section>
                <h2 id="why-navgraph">なぜ粗い層だけでは「質の天井」に当たるのか</h2>
                <IntuitionBox>
                    <p>
                        粗い地図（層1・層2）で引いた中間目標は、詳細 A*
                        とは別のコストモデルによる「別の推測」に過ぎません。 そこで XaeroNav は、読み込み済みの窓の中を
                        <strong>層3とまったく同じ移動生成</strong>で逆向きに解き、 すべての立ち位置について
                        <strong>「目的地まで最小で何 tick かかるか」の正確な表</strong>（
                        <CodeBadge>WindowField</CodeBadge>）を先に作ります。
                    </p>
                </IntuitionBox>

                <p>
                    この表を詳細 A* のヒューリスティック（ガイド）として渡すと、A*
                    は数字が小さくなる方へ迷わずまっすぐ進めます。 しかも HPA* のように「16³
                    セクションの代表点」へ圧縮して繋ぐ方式は、代表点を通る遠回りを強制して質が 1.05〜1.4
                    倍へ落ちたため不採用とし、 セクション内の実ノードをそのまま保持しています。
                </p>
            </section>

            <section>
                <h2 id="window-and-dial">半径 224/160 ブロックの窓と逆向き Dial 法</h2>
                <p>
                    航法グラフはプレイヤーを中心とした正方形の「窓」に対して構築します。既定の半径は{" "}
                    <strong>224 ブロック</strong>
                    （描画距離の方が狭ければそちらに合わせる）ですが、グラフとガイドで最大約 270 MB 使うため、 Java
                    ヒープ上限 (<CodeBadge>Runtime#maxMemory</CodeBadge>) が 2.5 GB 未満の環境では自動で{" "}
                    <strong>160 ブロック</strong>（約 150 MB）に縮めます。
                </p>

                <WindowFieldDiagram />

                <p>
                    各 16×16×16 セクションは目的地ごとにキャッシュし、新しく窓に入った帯だけを並列に組み足します。
                    組み直しの頻度と並列度は設定の{" "}
                    <strong>
                        経路モード（<CodeBadge>RoutingMode</CodeBadge>）
                    </strong>{" "}
                    で切り替えられます（窓の広さ・大局の方角はどのモードでも同じ）：
                </p>
                <ul>
                    <li>
                        <strong>
                            <CodeBadge>QUALITY</CodeBadge>（既定）:
                        </strong>{" "}
                        8 ブロック歩くごとに複数スレッドで組み直し
                    </li>
                    <li>
                        <strong>
                            <CodeBadge>BALANCED</CodeBadge>:
                        </strong>{" "}
                        48 ブロックごとに組み直し
                    </li>
                    <li>
                        <strong>
                            <CodeBadge>LIGHT</CodeBadge>:
                        </strong>{" "}
                        96 ブロックごと、かつ組み直しを 1 スレッドに制限
                    </li>
                </ul>
                <p>
                    逆向き Dijkstra には整数バケットの <strong>Dial 法</strong> を使い、入る辺が 1,024
                    本を超えるバケットは複数スレッドで並列に展開します。
                </p>
            </section>

            <section>
                <h2 id="section-shell">全セルの 99% を削ぎ落とす「殻 (SectionShell)」</h2>
                <p>
                    窓の中の全セルをグラフに入れると、その 99% は地中や空中で辺が数千万本に膨らみます。
                    そこで「掘らず・置かずに立てる点（水は全深さ）」から<strong>水平 8 × 垂直 2 ブロック以内</strong>
                    の体積だけをビット演算で膨張させた 「殻 (<CodeBadge>SectionShell</CodeBadge>)」に限定しています。
                </p>

                <SectionShellDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/navgraph/SectionShell.java"
                    title="水平 8 × 垂直 2 の殻を 3 段の分離ループで高速生成する"
                    kindLabel="実コード抜粋"
                    code={`static final int HORIZONTAL = 8; // 狭めるとエンドの橋が切れる (水平2で 1.108x)
static final int VERTICAL   = 2;

// 1. 各列の自然立脚ビット列を垂直 ±2 へシフト合成
for (int k = 1; k <= VERTICAL; k++) {
    vertical[w] |= column[w] << k;
    vertical[w] |= column[w] >>> k;
}
// 2. X方向へ ±8 合成 → 3. Z方向へ ±8 合成（分離できるので 2 回で済む）
// 4. 広い奈落・溶岩海は bridgeCorridor() のビット列を追加合成
long[] corridor = naturals.bridgeCorridor(cells, wx, wz, goalX, goalZ, reach, lavaReach);
merged[w] |= corridor[w];`}
                    annotations={[
                        {
                            label: "1行目 (水平 8 の根拠)",
                            text: "実測で水平 8 なら殻なしと同じ質（山岳 1.000x・ネザー 1.021x）を保ちます。水平 2 まで狭めるとエンドの島渡りの橋が切れて 1.108x へ悪化しました。",
                        },
                        {
                            label: "5〜9行目 (分離可能な膨張)",
                            text: "3 次元の箱を直接走査すると 17×17×5 回掛かりますが、Y→X→Z の 3 軸に分離してビット OR で畳み込むことで桁違いに高速化しています。",
                        },
                        {
                            label: "11〜12行目 (奈落の橋コリドー)",
                            text: "16 ブロックを超える広い奈落や溶岩海は殻だけでは届かないため、橋が通りうる列の高さだけをピンポイントで追加します。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="invariants">実測で見つかった 4 つの致命的な罠と不変条件</h2>
                <Callout variant="pitfall" title="WindowField が絶対に破ってはならない 4 つの契約">
                    <p>
                        <strong>1. グラフに無い点で 0 を返さない:</strong>{" "}
                        掘ったり置いたりして生まれた立ち位置は殻にありません。そこで 0
                        を返すと探索がそこへ吸い寄せられ、 完璧なガイドでも <strong>1.30 倍</strong>へ悪化します。近傍 3
                        ブロック (<CodeBadge>NEAREST_REACH = 3</CodeBadge>)
                        から補完し、無ければ外の推定か幾何下限に落とします。
                    </p>
                    <p>
                        <strong>2. 窓の縁（幅 2 ブロック）に外の推定を直接置く:</strong>{" "}
                        詳細探索は未ロードチャンクへの辺を作らないため、辺の先に外の推定を置くだけだと種が 0 個になり、
                        窓全体が外の推定へ落ちて <strong>2.651 倍</strong>に崩壊しました。
                        <CodeBadge>EDGE_SEED_BAND = 2</CodeBadge> で縁のノード自体を種にします。
                    </p>
                    <p>
                        <strong>3. 分からない場所は無限大（不明）にする:</strong>{" "}
                        質の悪い推定は置かないより有害です。エンドの窓の縁に層1を置くと直線距離だけのときより悪化するため、エンドでは直線距離のみを使います（ただし目的地が窓の内側にあるときは直線距離を縁に置かない）。
                    </p>
                    <p>
                        <strong>4. 目的地が殻に繋がっていなければ使わない:</strong>{" "}
                        窓内の目的地が殻に未接続だと、窓全体の値が縁の外の推定から来て尺度が狂います（
                        <CodeBadge>reachesGoal</CodeBadge> でガード）。
                        一方、始点が未接続でも断りません（エンドの離島で断ると 1.022 → 1.235 倍に悪化）。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="benchmark">実測データ: 最適経路比 1.01 倍台への到達</h2>
                <p>
                    歩き通しのベンチマーク（<CodeBadge>NavGraphWalkBenchTest</CodeBadge>、組み直しの遅れ込み）で、
                    「世界全体が見えているときの最短経路」と比べた結果が下の図です。
                </p>

                <NavGraphBenchmarkDiagram />

                <Callout variant="measurement" title="窓 160 → 224 の効果と 192・240 を選ばなかった理由">
                    <p>
                        窓半径を 160 から 224 へ広げると、目的地が窓に入るタイミングが早まり見直し（
                        <CodeBadge>RouteReview</CodeBadge>）が効くため、 ネザーは平均{" "}
                        <strong>1.044 → 1.001 倍・最悪 1.147 → 1.003 倍</strong>、現世も 1.018 → 1.009
                        倍まで縮みました。 なお間の 192 はネザーの最悪値が 160 より悪く、240 はエンド外側の島で 1
                        本経路が出なくなったため、160 と 224 の 2 段階に絞っています。
                    </p>
                </Callout>

                <Callout variant="note" title="歩いているのに ETA が伸びるのを防ぐ倍率学習（FarScaleCalibration）">
                    <p>
                        窓の外の推定は場所ごとに真値より低く出やすく（ネザーでは 0.45〜0.61 倍程度）、そのまま HUD の
                        ETA
                        に足すと、窓が前進して推定区間が実費に置き換わるたびに「歩いているのに残り時間が増える」現象が起きます。
                        そこで <CodeBadge>FarScaleCalibration</CodeBadge> は、前の窓の縁で読んだ推定{" "}
                        <CodeBadge>O</CodeBadge> が次の窓で実費 <CodeBadge>I</CodeBadge> + 新しい縁の推定{" "}
                        <CodeBadge>O&apos;</CodeBadge> に変わった差分を使い、真の倍率を{" "}
                        <CodeBadge>k = I / (O - O&apos;)</CodeBadge> の累積比でオンライン学習して ETA 表示へ反映します。
                    </p>
                </Callout>

                <p>
                    次の{" "}
                    <Link
                        to="/books/xaeronav/coarse-and-voxel"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第3章（描画距離の外を読む — 粗い層とネザー 3D 粗層）
                    </Link>{" "}
                    では、航法グラフの「窓の縁」に置かれる遠方の推定と、ネザー専用の 3D 格子を解説します。
                </p>
            </section>
        </BookLayout>
    );
}
