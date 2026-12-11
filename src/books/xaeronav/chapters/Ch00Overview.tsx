import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox, StepList } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { RouteModesDiagram, XaeroNavArchitectureDiagram } from "../diagrams/ArchitectureMap";

export const CH00_TOC: ChapterTocItem[] = [
    { id: "concrete-walkthrough", title: "具体例: 1,500 ブロック先の村を目的地にした瞬間に裏で起きること" },
    { id: "why-complex", title: "なぜ Minecraft の長距離ナビは普通の地図アプリより難しいのか" },
    { id: "architecture-map", title: "全体アーキテクチャ図（クリックで各章へ）" },
    { id: "layer-roles", title: "解像度の違う 5 つの探索層と役割分担" },
    { id: "four-modes", title: "状況に応じて切り替わる 4 つの経路ルート" },
];

export function Ch00Overview() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "overview")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH00_TOC}>
            <section>
                <h2 id="concrete-walkthrough">具体例: 1,500 ブロック先の村を目的地にした瞬間に裏で起きること</h2>
                <IntuitionBox>
                    <p>
                        Minecraft のクライアントは「描画距離の内側」のブロックしか見えません。にもかかわらず XaeroNav
                        が数千ブロック先の村まで迷わず道を引けるのは、
                        <strong>
                            遠くは Xaero の地図で方角だけを決め、近くは実ブロックで正確に解き、その間を航法グラフで繋ぐ
                        </strong>
                        多層構造にしているためです。
                    </p>
                </IntuitionBox>

                <p>
                    たとえば、あなたが Xaero の世界地図で
                    <strong>1,500 ブロック先の村を右クリックして目的地に選んだ瞬間</strong>
                    、XaeroNav の裏側では次の順番で処理が走り始めます。
                </p>

                <ol>
                    <li>
                        <strong>
                            状態機械 (<CodeBadge>PathfindingState</CodeBadge>) が世代番号を進める:
                        </strong>{" "}
                        古い探索結果が後から画面を上書きしないように <CodeBadge>generation</CodeBadge>{" "}
                        をインクリメントし、 クライアントスレッド上でチャンクのスナップショット (
                        <CodeBadge>ChunkView</CodeBadge>) を切り出します。
                    </li>
                    <li>
                        <strong>
                            遠くの地図から大局ルート (<CodeBadge>CoarseRouter</CodeBadge>) を引く:
                        </strong>{" "}
                        1 チャンク = 1
                        セルの粗い地図で海や山をどちら回りで避けるかを決め、地図上に点線と所要時間（HUD）を出します。
                    </li>
                    <li>
                        <strong>
                            読み込み済み範囲に航法グラフ (<CodeBadge>WindowField</CodeBadge>) を組み、詳細 A* が 1
                            歩ずつ解く:
                        </strong>{" "}
                        半径 224 ブロックの窓の中で「どこから目的地まで最小で何 tick かかるか」の表を作り、
                        それをガイドに <CodeBadge>AStarPathfinder</CodeBadge>{" "}
                        が実際に歩ける・掘れる・橋を架けられる道を生成します。
                    </li>
                </ol>
            </section>

            <section>
                <h2 id="why-complex">なぜ Minecraft の長距離ナビは普通の地図アプリより難しいのか</h2>
                <p>
                    Google マップのように道路ネットワークが最初から存在する世界と違い、Minecraft
                    で「実際に歩ける道」を引くには 6 つの固有の壁があります。
                </p>

                <StepList
                    items={[
                        {
                            title: "1. ブロックが読めるのは読み込み済みチャンクだけ",
                            detail: "描画距離の外はクライアントからブロックの中身が分かりません。1回の詳細探索では数百ブロック先までしか届かないため、大局の地図と現地探索を分離する必要があります。（→ 第3章）",
                        },
                        {
                            title: "2. プレイヤーは地形そのものを変えられる",
                            detail: "歩くだけでなく、掘る・橋を架ける・泳ぐ・ボートを漕ぐ・梯子を登る・隙間を跳ぶなど行動の分岐が膨大です。すべての行動を「時間 (tick)」という共通の単位で測らないと、迂回と掘削の優劣を比べられません。（→ 第1章）",
                        },
                        {
                            title: "3. 粗い中間目標だけだと「遠回りの天井」に当たる",
                            detail: "粗い層が置いた中間点へ無理に寄せようとすると、必ず遠回りが発生します。読み込み済みの窓の中を「層3と同じ移動生成」で逆向き Dijkstra しておく航法グラフが、この天井を破ります。（→ 第2章）",
                        },
                        {
                            title: "4. ネザーは同じ XZ に床が何層も重なる",
                            detail: "「地表の高さ」だけで地形を表すと、上下に分かれた別々のトンネルが段差1つで繋がっているように誤認します。ネザー専用の 4×4×4 ボクセル粗層が必要です。（→ 第3章）",
                        },
                        {
                            title: "5. ゲームを止めずに歩きながら経路を育て続ける必要がある",
                            detail: "探索は数百 ms かかるためワーカースレッドへ逃がしますが、チャンクや Xaero 地図はメインスレッドからしか読めません。歩きながら末端へ継ぎ足し、外れたら合流し、詰まったらエスカレーションする仕組みが要ります。（→ 第4章）",
                        },
                        {
                            title: "6. エリトラ・鉄道・乗り物、さらに 45 ターゲットの配布互換",
                            detail: "滑空すれば 6 ブロック角の 3D 空中探索（空の下では光の柱ガイド）へ切り替わり、ハッピーガスト・トロッコ・MTR/Create 電車も統合します。さらに 1 つのソースから MC 1.16.5〜26.3 × Fabric/Forge/NeoForge の 45 ノードを破綻なくビルドする設計が裏を支えています。（→ 第5〜6章）",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="architecture-map">全体アーキテクチャ図（クリックで各章へ）</h2>
                <p>
                    242 個の Java ファイルを役割ごとに 6
                    つの領域へ整理した設計図です。箱の中の英語が実際のクラス名・パッケージ名になっています。
                </p>

                <XaeroNavArchitectureDiagram />

                <Callout variant="note" title="この Book の読み方">
                    <p>
                        上の図の箱をクリックするか、左のチャプター一覧から順番に読んでみてください。
                        各章には構造図と、実際のコード・実測ベンチマーク（<CodeBadge>NavGraphWalkBenchTest</CodeBadge>{" "}
                        など）に裏付けられた設計判断をまとめています。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="layer-roles">解像度の違う 5 つの探索層と役割分担</h2>
                <p>
                    XaeroNav で<strong>実際に歩く 1 歩ごとの経路を作るのは層3（詳細 A*）だけ</strong>です。 ほかの 4
                    つの層はすべて、層3に「どちらへ向かえば最短か」を教えるガイド役として設計されています。
                </p>

                <AnnotatedCode
                    file="docs/how-routing-works.ja.md / ADR-001"
                    title="5つの探索層の責務と入力データ"
                    kindLabel="構造イメージ（擬似コード）"
                    code={`// 描画距離の外（Xaero の保存地図データから方角を作る）
Layer 1: CoarseRouter       // 1チャンク=1セル（最大6床）→ 海・溶岩湖の大局回避
Layer 2: CorridorLegSolver  // 層1の各区間を ±48ブロック廊下の地表データで精緻化
3D Coarse: VoxelCostToGo    // ネザー専用: Xaero 洞窟レイヤーから 4×4×4 ボクセル格子

// 読み込み済みチャンク（実ブロック 1×1×1 から正確な道を引く）
NavGraph: WindowField       // 半径 224/160 窓で「層3と同じ移動」を逆向き Dijkstra
Layer 3: AStarPathfinder    // ガイドを受け取り、1歩ごとの歩行・掘削・橋・落下を生成`}
                    annotations={[
                        {
                            label: "単位の統一 (tick)",
                            text: "5つの層すべてがコストを tick（1/20 秒）で統一しています。そのため粗い層の残り見積もりと、読み込み済み範囲の実コストをそのまま足し合わせて比較できます。",
                        },
                        {
                            label: "ガイドと実移動の分離",
                            text: "層1・層2は持ち物や体力や正確な当たり判定を知りません。掘削・ブロック設置・痛い落下といった最終判断は必ず層3だけが行います。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="four-modes">状況に応じて切り替わる 4 つの経路ルート</h2>
                <p>
                    徒歩だけでなく、ネザーの多層洞窟、エリトラ・ハッピーガストや飛行乗り物、トロッコ・MTR・Create
                    電車まで、すべて不変スナップショット（<CodeBadge>NavigationView</CodeBadge> /{" "}
                    <CodeBadge>MapPathOverlay.Snapshot</CodeBadge>）へ合流して画面に描かれます。
                </p>

                <RouteModesDiagram />

                <p>
                    次の{" "}
                    <Link
                        to="/books/xaeronav/cost-and-astar"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第1章（時間コストと詳細 A*）
                    </Link>{" "}
                    では、すべての土台となる「tick コスト設計」と 1 歩ごとの探索エンジンを掘り下げます。
                </p>
            </section>
        </BookLayout>
    );
}
