import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { ElytraFlightDiagram, TransitAndVehiclesDiagram } from "../diagrams/FlightAndTransitDiagrams";

export const CH05_TOC: ChapterTocItem[] = [
    { id: "elytra-airgrid", title: "エリトラ空中経路: 粗さそのものを余白にする AirGrid" },
    { id: "flight-physics", title: "滑空物理・SkyGuide・ハッピーガスト・飛行乗り物" },
    { id: "rail-and-mtr", title: "トロッコ鉄道網・MTR（HTTP/エスカレーター）・Create 電車 (CRN)" },
    { id: "vehicles-and-nether", title: "馬・オウムガイ・Create/Sable 乗り物とネザー換算・次元跨ぎ" },
];

export function Ch05FlightAndTransit() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "flight-and-transit")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH05_TOC}>
            <section>
                <h2 id="elytra-airgrid">エリトラ空中経路: 粗さそのものを余白にする AirGrid</h2>
                <IntuitionBox>
                    <p>
                        秒速 30 ブロック級で飛ぶエリトラに、1 ブロックの隙間を縫う経路を引いても人間には飛べません。
                        そこで <CodeBadge>pathfinding/flight</CodeBadge> は空間を{" "}
                        <strong>6 ブロック角の粗い格子</strong>（<CodeBadge>AirGrid</CodeBadge>）に区切り、
                        <strong>中身が 1 ブロック残らず空のセルだけを飛行可</strong>
                        とすることで、格子の粗さそのものを壁との安全マージンに変えています。
                    </p>
                </IntuitionBox>

                <ElytraFlightDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/flight/AirGrid.java"
                    title="事前構築せず A* が触ったセルだけ遅延メモ化する"
                    kindLabel="実コード抜粋"
                    code={`// レンダー半径 192・ネザー全高を 4 ブロック角で事前構築すると
// 約 29 万セル = 1,900 万回のブロック参照になり成立しない → 遅延メモ化
public boolean flyable(int cellX, int cellY, int cellZ) {
    long key = BlockPos.asLong(cellX, cellY, cellZ);
    byte cached = known.get(key);
    if (cached != UNKNOWN) {
        return cached == FLYABLE;
    }
    boolean flyable = computeFlyable(cellX, cellY, cellZ);
    known.put(key, flyable ? FLYABLE : BLOCKED);
    return flyable;
}`}
                    annotations={[
                        {
                            label: "1〜2行目 (事前構築しない理由)",
                            text: "空中の大半は A* が一度も訪れない空間です。触ったセルだけを Long2ByteOpenHashMap にキャッシュすることで計算量を劇的に削っています。",
                        },
                        {
                            label: "未ロードチャンクの扱い",
                            text: "範囲外・未ロードチャンクは CellData.ABSENT となり自動的に飛行不可になります。未知の壁へ突っ込む実ルートは絶対に引かず、描画距離の外は点線と CoarseAirMap に任せます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="flight-physics">滑空物理・SkyGuide・ハッピーガスト・飛行乗り物</h2>
                <ul>
                    <li>
                        <strong>
                            26 近傍 3D A* と滑空物理 (<CodeBadge>FlightCosts</CodeBadge> /{" "}
                            <CodeBadge>ElytraFlight</CodeBadge>):
                        </strong>{" "}
                        滑空では水平に進む分だけ高度をタダで下げられるため、その物理特性をコスト関数に組み込んでいます。ロケット花火を持っている場合は上昇コストも別モード（
                        <CodeBadge>ROCKETS</CodeBadge>）で評価します。
                    </li>
                    <li>
                        <strong>
                            String Pull (<CodeBadge>FlightSmoother</CodeBadge> / <CodeBadge>VoxelRay</CodeBadge>):
                        </strong>{" "}
                        6
                        ブロック格子の階段状の折れ線を、空間レイキャストで障害物に当たらない限りまっすぐな直線へ引き伸ばします。
                        狭い洞窟などで 6 ブロック格子が通らない場合だけ、格子を半分の 3
                        ブロック角に細分化して再探索します。
                    </li>
                    <li>
                        <strong>
                            空の下での滑空簡易案内 (<CodeBadge>SkyGuide</CodeBadge>):
                        </strong>{" "}
                        空が見えている状態が 40 tick 続くと、障害物を縫う 3D
                        空中経路は引かず、降りるべき地表地点（目的地が地下なら洞窟入口などの手前の地表）に
                        <strong>光の柱</strong>を立てて HUD の矢印で案内します。ネザーや洞窟など屋根の下では従来どおり
                        3D 空中経路へ切り替わります。
                    </li>
                    <li>
                        <strong>
                            ハッピーガスト飛行 (<CodeBadge>GhastFlight</CodeBadge>):
                        </strong>{" "}
                        重力なし・毎 tick 0.91 倍減衰の飛行物理に合わせ、視線方向の定常速度とジャンプキーによる上昇の
                        <strong>凸包ゲージ</strong>
                        で区間コストを定義しています（凸集合のゲージは劣加法的なため、直線コストがそのまま折れ線の下限になります）。
                    </li>
                    <li>
                        <strong>
                            飛行乗り物の自動切替 (<CodeBadge>VehicleAirTrigger</CodeBadge>):
                        </strong>{" "}
                        Create Aeronautics の構造物は地面から 3.5 ブロック超の高さが 0.5 秒（10
                        tick）続くと空中案内へ入り（自力上昇できるためロケット所持エリトラと同じコストで計算）、3
                        ブロック以内に降りると徒歩・地上案内へ戻ります。
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="rail-and-mtr">トロッコ鉄道網・MTR（HTTP/エスカレーター）・Create 電車 (CRN)</h2>
                <p>
                    XaeroNav は徒歩・飛行だけでなく、プレイヤーが敷いた線路や鉄道 Mod の路線網もルートに組み込みます。
                </p>

                <TransitAndVehiclesDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/transit/TransitService.java"
                    title="MTR のローカル HTTP 地図サーバーへ問い合わせる（版差回避とリトライ）"
                    kindLabel="実コード抜粋"
                    code={`// MTR はクライアント側に HTTP 地図サーバーを立てる（マルチはサーバーへ中継）
// MTR のパケットを直接送らないのは、版ごとにクラスが違うため。
private static final int READ_TIMEOUT_MILLIS       = 10_000; // シングル用
private static final int RELAY_READ_TIMEOUT_MILLIS =  4_000; // マルチ中継用
private static final int RELAY_ATTEMPTS            =      3; // 初回 2.6 秒切れ対策
private static final long NETWORK_TTL_MILLIS       = 60_000L; // 駅・路線一覧キャッシュ`}
                    annotations={[
                        {
                            label: "2行目 (なぜ HTTP なのか)",
                            text: "MTR の内部パケットクラスはバージョン間で頻繁に変わりますが、ローカル HTTP API の JSON 形式はシングルでもマルチ（中継口）でも共通のため、安定した連携ができます。",
                        },
                        {
                            label: "4〜5行目 (実測に基づく 3 回リトライ)",
                            text: "マルチのサーバー中継は 2 秒でタイムアウトして無応答になりますが、初回コールドクエリはシミュレーター側で約 2.6 秒掛かって捨てられ、続けて投げると約 1.3 秒で返る実測があるため最大 3 回試行します。",
                        },
                    ]}
                />

                <p>
                    バニラのトロッコ路線は <CodeBadge>RailMemory</CodeBadge> / <CodeBadge>RailNetwork</CodeBadge>{" "}
                    に記憶され、第2章の <CodeBadge>WindowField</CodeBadge> の逆向き探索にそのまま統合されます。
                    トロッコに乗った方が速い区間があれば、徒歩から乗車 (<CodeBadge>CartRide</CodeBadge>)
                    へシームレスに繋がります。Create Railways Navigator (CRN) 導入環境では{" "}
                    <CodeBadge>CrnTransit</CodeBadge>{" "}
                    が出発地・目的地の最寄り駅ペアを問い合わせて列車乗り換え案内を引き、MTR の動くエスカレーターは{" "}
                    <CodeBadge>EscalatorRules</CodeBadge> が手すり越しの横移動や逆走を禁止しつつ押し方向を{" "}
                    <CodeBadge>8.0 b/s</CodeBadge> で評価します。
                </p>
            </section>

            <section>
                <h2 id="vehicles-and-nether">馬・オウムガイ・Create/Sable 乗り物とネザー換算・次元跨ぎ</h2>
                <Callout variant="note" title="足場・水中騎乗判定とネザー換算・次元跨ぎの設計">
                    <p>
                        <strong>
                            乗り物の足場・水中判定 (<CodeBadge>VehicleMoves</CodeBadge> /{" "}
                            <CodeBadge>NautilusMoves</CodeBadge>):
                        </strong>{" "}
                        Create Aeronautics の車は正方形の 4
                        象限それぞれの下に地面があるときだけ立てると判定し（中央の行・列は数えない）、幅広の車が 1
                        マス幅の橋に乗る事故を構造上防いでいます。Sable
                        の乗り物では座席ではなく真下の地面を始点・到着・逸脱判定に使い、オウムガイ水中騎乗時は無重力・息切れなしの専用水中移動（頭上
                        2 マスの空き確認）に切り替えます。
                    </p>
                    <p>
                        <strong>
                            ネザー近道換算 (<CodeBadge>NetherShortcut</CodeBadge>) &amp; 次元跨ぎ換算 (
                            <CodeBadge>DimensionHop</CodeBadge>):
                        </strong>{" "}
                        現世で水平 <strong>1,000 ブロック以上</strong>の目的地に限り、距離 ÷ 8 のネザー換算距離を HUD
                        に出します（ポータルの有無は推測しない割り切り）。実際にポータルで地上↔ネザーを跨ぐと{" "}
                        <CodeBadge>DimensionHop</CodeBadge>{" "}
                        が目的地と経由地を移動先次元へ換算しますが、元の正確な座標も保持しているため、元の次元へ戻ったときに{" "}
                        <CodeBadge>×8</CodeBadge> の丸め誤差（最大 7 ブロック）でズレるのを防ぎます。
                    </p>
                </Callout>

                <p>
                    最後の{" "}
                    <Link
                        to="/books/xaeronav/rendering-and-multiloader"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第6章（描画・Xaero 健全性監視と Stonecutter マルチローダー）
                    </Link>{" "}
                    では、計算した経路を 4 つの画面へ安全に描き出す仕組みと、1 ソースから 45 ターゲットの配布 jar
                    を守るビルド基盤を解き明かします。
                </p>
            </section>
        </BookLayout>
    );
}
