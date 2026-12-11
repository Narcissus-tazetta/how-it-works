import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { AStarLoopDiagram, TickCostScaleDiagram } from "../diagrams/CostAndAStarDiagrams";

export const CH01_TOC: ChapterTocItem[] = [
    { id: "time-as-cost", title: "なぜ距離ではなく「時間（tick）」で測るのか" },
    { id: "physics-derived", title: "Minecraft 本体の物理漸化式から導く定数" },
    { id: "step-transition", title: "「1マス下がって上がる」を防ぐ段差手間 3.0 tick" },
    { id: "astar-moves", title: "詳細 A* の状態空間と移動生成" },
    { id: "cutoff-and-partial", title: "ノード数打ち切り・部分経路・直線タイブレーク" },
];

export function Ch01CostAndAStar() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "cost-and-astar")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH01_TOC}>
            <section>
                <h2 id="time-as-cost">なぜ距離ではなく「時間（tick）」で測るのか</h2>
                <IntuitionBox>
                    <p>
                        XaeroNav のどの層も、経路の良し悪しを
                        <strong>距離（ブロック数）ではなく時間（tick = 1/20 秒）</strong>
                        で測ります。これにより「歩いて 15 ブロック回り込む」のと「石を 2 ブロック掘って抜ける」のを、
                        同じ 1 本の物差しで迷わず比べられます。
                    </p>
                </IntuitionBox>

                <p>
                    たとえば疾走は 1 ブロックあたり約 3.56 tick なのに対し、掘って進むのは約 7 倍、橋を架けるのは約 11
                    倍かかります。
                    この自然な比率のおかげで、歩いて回り込める場所では回り込み、大きく遠回りになる場所だけで掘削や橋架けを選ぶ
                    「人間らしい」経路が勝手に出てきます。
                </p>

                <TickCostScaleDiagram />

                <p>
                    さらに、すぐ横が溶岩・奈落・致死高度の崖になっているマスへ歩いて入る手には
                    <strong>半ブロック分の値段</strong>を上乗せしています。 広い場所では崖の縁から 1
                    マス離れて歩き、細い道しかない場所ではそのまま縁を通る絶妙なバランスになります。
                </p>
            </section>

            <section>
                <h2 id="physics-derived">Minecraft 本体の物理漸化式から導く定数</h2>
                <p>
                    泳ぎやボート、ジャンプのコストは勘で決めたマジックナンバーではなく、Minecraft 本体の{" "}
                    <CodeBadge>LivingEntity#travel</CodeBadge> や <CodeBadge>Boat#floatBoat</CodeBadge>{" "}
                    の速度漸化式から導出しています。
                </p>

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/cost/ActionCosts.java"
                    title="物理漸化式から導出した移動コスト定数（単位: tick）"
                    kindLabel="実コード抜粋"
                    code={`public static final double WALK_ONE_BLOCK   = 20.0 / 4.317; // 約 4.63 tick
public static final double SPRINT_ONE_BLOCK = 20.0 / 5.612; // 約 3.56 tick
public static final double PADDLE_ONE_BLOCK = 20.0 / 8.0;   // 2.50 tick (v*=0.04/(1-0.9))

// 水中疾走泳ぎ: v_(n+1) = (v_n + 0.02) * 0.9 → v* = 0.18 b/tick = 3.6 b/s
public static final double SWIM_ONE_BLOCK      = 20.0 / 3.6; // 約 5.56 tick
public static final double SWIM_UP_ONE_BLOCK   = 20.0 / 2.7; // 浮上は重力で減速
public static final double SWIM_DOWN_ONE_BLOCK = 20.0 / 3.7; // 潜降は重力で加速

// ジャンプ1段登り: 放物線の対称性から 1.25マス落下時間 − 0.25マス落下時間
public static final double JUMP_ONE_BLOCK =
    FallPhysics.ticksToFall(1.25) - FallPhysics.ticksToFall(0.25);
public static final double STEP_TRANSITION_TICKS = 3.0;`}
                    annotations={[
                        {
                            label: "6行目 (浅瀬の罠)",
                            text: "かつて「水底を歩く」用に 2.2 b/s を置いていたところ、浅瀬を 1.64 倍に過大評価して沼地を大迂回する不具合が起きました。実コードの travel() は水底でも泳ぎと同じ漸化式を通るため 3.6 b/s に統一しています。",
                        },
                        {
                            label: "7〜8行目 (浮上 vs 潜降)",
                            text: "水中では重力 0.005 が浮上ではブレーキ・潜降では加速に働くため、潜降 (3.7 b/s) の方が浮上 (2.7 b/s) より速くなります。同じ値にすると「潜ってから浮上する」無駄な経路が安く見えてしまいます。",
                        },
                        {
                            label: "11〜12行目 (放物線の対称性)",
                            text: "ジャンプの頂点 1.25 ブロックまで登る時間は、1.25 ブロック落下する時間と対称です。そこから最後の 0.25 ブロック分を引くことで 1 段登りの正確な tick を出しています。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="step-transition">「1マス下がって上がる」を防ぐ段差手間 3.0 tick</h2>
                <Callout variant="measurement" title="実測チューニング: STEP_TRANSITION_TICKS = 3.0">
                    <p>
                        純粋な物理時間だけで測ると、平地で 1 マスの窪みを「下がって上がる」往復は平地 2 マスより{" "}
                        <strong>1.069 tick 高いだけ</strong>で、横へ 1 マス避けて戻る迂回（2.952
                        tick）より安く見えてしまいます。 そこで上り・下りの両方に{" "}
                        <CodeBadge>STEP_TRANSITION_TICKS = 3.0</CodeBadge> を掛けることで、 意味のある片道の高低差には 1
                        回分、避けたい「無駄な往復上下」には 2 回分（合計 7.07 tick ≒ 横 2
                        ブロック迂回）のペナルティが乗る非対称を作っています。
                    </p>
                    <p>
                        200 ブロック級の実機経路 2 本での実測では、0.0 のとき無駄な上下 60 / 82 回だったのが、3.0 で{" "}
                        <strong>40 / 62 回へ 1/4〜1/3 減少</strong>しつつ、総手数の増加はわずか 1〜4%（214 → 222 / 216
                        手）に収まりました （5.0 まで上げると迂回が効きすぎて 270 手へ +26% 膨らみました）。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="astar-moves">詳細 A* の状態空間と移動生成</h2>
                <p>
                    <CodeBadge>AStarPathfinder</CodeBadge> の探索ノードは<strong>プレイヤーの足の位置 (x, y, z)</strong>
                    （とボートに乗っているかのフラグ）です。各ノードから次の移動候補を動的に生成します。
                </p>
                <ul>
                    <li>
                        <strong>
                            基本移動 (<CodeBadge>GroundMoves</CodeBadge>):
                        </strong>{" "}
                        縦横・斜め歩行、1 段昇降（斜め含む）、落下（水着水含む）、1〜3
                        ブロックの隙間跳躍、梯子・ツタの昇降
                    </li>
                    <li>
                        <strong>
                            水上・水中 (<CodeBadge>WaterMoves</CodeBadge> / <CodeBadge>NautilusMoves</CodeBadge>):
                        </strong>{" "}
                        水平泳ぎ、浮上・潜降、ボート漕ぎ（乗り込む手間は別途加算）。さらにオウムガイ騎乗時は重力なし・息切れなしの専用水中移動（頭上
                        2 マスの空きを確認）を生成します
                    </li>
                    <li>
                        <strong>
                            地形改変 (<CodeBadge>BuildMoves</CodeBadge> / <CodeBadge>PathEdits</CodeBadge>):
                        </strong>{" "}
                        身体が通る 2
                        マスを掘って進む（自然生成ブロックのみ対象。丸石・レンガ・板材・チェスト等は掘らない）、
                        足元への橋架け・真上への積み上げ（<strong>実際に所持しているブロック数</strong>を上限にする）。
                        また、1 回の探索中に自分で掘ったマスを後続の手で足場として踏まないよう、
                        <CodeBadge>PathEdits</CodeBadge> が親ポインタの飛び石（<CodeBadge>priorEdit</CodeBadge>
                        ）を辿って経路ごとの地形変化を追跡します
                    </li>
                    <li>
                        <strong>
                            乗り物・エスカレーター (<CodeBadge>VehicleMoves</CodeBadge> /{" "}
                            <CodeBadge>EscalatorRules</CodeBadge>):
                        </strong>{" "}
                        馬・ラクダは 2×2 列、Create Aeronautics の車は車幅×車幅の 4 象限すべてに地面があるかを確認し、1
                        マス幅の橋へ乗せない設計。MTR
                        の動くエスカレーターでは手すり越しの横抜けや逆走を禁止し、押す向きだけ{" "}
                        <CodeBadge>8.0 b/s</CodeBadge> で評価します
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="cutoff-and-partial">ノード数打ち切り・部分経路・直線タイブレーク</h2>
                <p>
                    A* は「ここまでのコスト <CodeBadge>g</CodeBadge> + 目的地までの見積もり <CodeBadge>h</CodeBadge> ×
                    重み <CodeBadge>w</CodeBadge>」が最小のノードから広げます。ここで実用上効いてくる 4
                    つの工夫が入っています。
                </p>

                <AStarLoopDiagram />

                <ul>
                    <li>
                        <strong>時間ではなく「展開ノード数（既定 10 万）」で打ち切る:</strong> 時間で打ち切ると PC
                        の負荷次第で毎回結果が変わり、表示の線が揺れます。時間上限（2 秒）は異常地形向けの安全弁です。
                    </li>
                    <li>
                        <strong>ガイド精度で重みを切り替える:</strong> 航法グラフがないときは重み 1.5（weighted
                        A*）で遠くまで伸ばし、航法グラフがあるときは正確なガイドを信じて重み 1.0 で最適に解きます。
                    </li>
                    <li>
                        <strong>行き止まりを選ばない部分経路:</strong>{" "}
                        届かなかったときは「目的地への近さ」だけでなく「実際にどれだけ進んだか」を複数比率で採点し、崖の縁などの行き止まりに飛び込むのを防ぎます。
                    </li>
                    <li>
                        <strong>平地の L 字・階段を防ぐ直線タイブレーク:</strong> コスト差が 2 tick
                        未満のほぼ同点ノードの間だけ、始点と目的地を結ぶ直線に近いものを優先します。
                    </li>
                </ul>

                <p>
                    次の{" "}
                    <Link
                        to="/books/xaeronav/nav-graph"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第2章（航法グラフ）
                    </Link>{" "}
                    では、詳細 A*
                    のガイドを「推測」から「読み込み済み範囲の本物の残りコスト」へ引き上げる中核技術を見ていきます。
                </p>
            </section>
        </BookLayout>
    );
}
