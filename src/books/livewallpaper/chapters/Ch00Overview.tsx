import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox, StepList } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { SystemArchitectureDiagram, WallpaperLifecycleDiagram } from "../diagrams/ArchitectureMap";

export const CH00_TOC: ChapterTocItem[] = [
    { id: "concrete-walkthrough", title: "具体例: 「夜の雨の動画」を壁紙に選んだ瞬間に裏で起きること" },
    { id: "why-complex", title: "なぜ「動画を壁紙にするだけ」がこんなに難しいのか" },
    { id: "architecture-map", title: "全体アーキテクチャ図（クリックで各章へ）" },
    { id: "hub-pattern", title: "中枢 WallpaperModel の分割設計" },
    { id: "lifecycle", title: "壁紙1枚が映るまでの 3 種類のルート" },
];

export function Ch00Overview() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "overview")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH00_TOC}>
            <section>
                <h2 id="concrete-walkthrough">具体例: 「夜の雨の動画」を壁紙に選んだ瞬間に裏で起きること</h2>
                <IntuitionBox>
                    <p>
                        macOS には「サードパーティアプリがデスクトップの壁紙として動画を流す公式の枠」がありません。
                        そのため LiveWallpaper は、<strong>OS のルールの中で合法的に壁紙のように振る舞う仕組み</strong>
                        を、 7つの小さな部品の組み合わせとして一から組み立てています。
                    </p>
                </IntuitionBox>

                <p>
                    たとえば、あなたが LiveWallpaper で<strong>『夜の雨の動画』を1つクリックして選んだ瞬間</strong>
                    、アプリの裏側では次の順番でバトンリレーが走ります。
                </p>

                <ol>
                    <li>
                        <strong>
                            司令塔 (<CodeBadge>WallpaperModel</CodeBadge>) が決定する:
                        </strong>{" "}
                        「どのモニターに・何の種類の壁紙（動画 / 3D シーン / Web ページ）を流すか」を決めます。
                    </li>
                    <li>
                        <strong>
                            背景用の窓 (<CodeBadge>NSWindow</CodeBadge>) を敷く:
                        </strong>{" "}
                        デスクトップアイコンのすぐ後ろの高さに、タイトルバーも枠もない透明な窓を滑り込ませ、マウスクリックがすべて後ろのアイコン等へ抜けるようにします。
                    </li>
                    <li>
                        <strong>動画プレイヤーを載せて監視を始める:</strong>{" "}
                        その窓の中で動画を継ぎ目なくループ再生しつつ、「ブラウザの全画面ウィンドウで画面が隠れたら自動で止める」見張り役を同時に動かします。
                    </li>
                </ol>
            </section>

            <section>
                <h2 id="why-complex">なぜ「動画を壁紙にするだけ」がこんなに難しいのか</h2>
                <p>
                    「画面いっぱいのウィンドウを開いて動画を流せば終わりでは？」と思うかもしれませんが、
                    実際にそれでアプリを作ろうとすると、すぐに次の7つの課題にぶつかります。
                </p>

                <StepList
                    items={[
                        {
                            title: "1. アイコンが押せなくなる・仮想デスクトップで消える",
                            detail: "普通のウィンドウはデスクトップのアイコンより手前に出るため、フォルダをクリックできなくなります。Mission Control で別の画面（Space）へ移ると置いていかれる問題も起きます。（→ 第1章）",
                        },
                        {
                            title: "2. 途中ループを綺麗に繋ぐのが意外と難しい",
                            detail: "動画の冒頭だけイントロとして流し、2周目からはサビ部分だけを繰り返したいとき、Apple 標準のループ機能に安易に範囲を渡すとエラーで再生ゼロになる罠があります。（→ 第2章）",
                        },
                        {
                            title: "3. 3D やパーティクルを混ぜると動画とケンカする",
                            detail: "リアルタイムの GPU 描画（Metal）を動画の上に重ねると、隠れて見えなくなった裏側の動画まで毎フレーム再生され続け、電気と CPU を二重に食います。（→ 第3章）",
                        },
                        {
                            title: "4. ブラウザ全画面の裏で電気を食い続ける",
                            detail: "他のアプリで画面がいっぱいのとき、壁紙は見えていないのに動画デコーダが回り続けるとバッテリーがすぐ減ります。かといって即座に中身を消すと、デスクトップに戻った瞬間真っ黒になります。（→ 第4章）",
                        },
                        {
                            title: "5. JavaScript で動きを書けると固まる危険が出る",
                            detail: "誰かが書いたスクリプトが無限ループしたりメモリを大量消費したりすると、デスクトップ全体が重くなります。時間とメモリに上限を掛け、コードの指紋で改ざんも防ぐ必要があります。（→ 第5章）",
                        },
                        {
                            title: "6. 日の出や集中モードに連動する公開 API がない",
                            detail: "macOS は「いま集中モードがオンか」「今日の日の入りは何時か」をアプリから簡単に取れる API を公開していません。太陽位置は自前で計算し、集中モードは設定 DB を読む仕組みが要ります。（→ 第6章）",
                        },
                        {
                            title: "7. ロック画面や壁紙ストアとの連携は破損厳禁",
                            detail: "macOS 26 以降のロック画面に動画を同期するにはシステム設定を安全に借りて元へ戻す手順が要り、配布ファイルや Store サーバー側の負荷対策も欠かせません。（→ 第7章）",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="architecture-map">全体アーキテクチャ図（クリックで各章へ）</h2>
                <p>
                    上の7つの課題をそれぞれ専門に担当するのが、下の図にある7つのモジュール群です。
                    箱の中に書いてある英語が実際の Swift / TypeScript ファイル名になっています。
                </p>

                <SystemArchitectureDiagram />

                <Callout variant="note" title="この Book の読み方">
                    <p>
                        上の図の箱をクリックするか、左のチャプター一覧から気になる章を順番に読んでみてください。
                        各章には「構造図・処理フロー図」と「実際のコードの肝になる10行前後＋噛み砕き注釈」が入っています。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="hub-pattern">中枢 WallpaperModel の分割設計</h2>
                <p>
                    このアプリは 300 以上の Swift ファイルで構成されていますが、状態の司令塔は{" "}
                    <CodeBadge>WallpaperModel</CodeBadge> という1つのクラスに集約されています。
                    ただし1つのファイルに数千行を詰め込むと人間の頭に入らなくなるため、Swift の{" "}
                    <CodeBadge>extension</CodeBadge>（機能ごとにファイルを分ける仕組み）を使って役割ごとに 45
                    以上のファイルへ切り分けています。
                </p>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel.swift"
                    title="1つの司令塔を役割ごとのファイルに分割する"
                    kindLabel="構造イメージ（擬似コード）"
                    code={`@MainActor
final class WallpaperModel: ObservableObject {
    var windows: [NSWindow] = []          // 各画面に敷いた壁紙ウィンドウ
    var playerViews: [PlayerView] = []    // ウィンドウに載せた描画ビュー
    var suspendedDisplayIDs: Set<String> = [] // いま停止中の画面ID
    let deepSuspendDelay: TimeInterval = 10   // 10秒隠れたらデコーダ解放
}

// 別ファイルへ役割ごとに切り出し:
// +Windowing.swift   → 窓の作成・再利用
// +Coverage.swift    → 他アプリに覆われたかの判定
// +DeepSuspend.swift → 静止画貼替とメモリ解放
// +Schedule.swift    → 時間帯・天気・太陽・集中モード`}
                    annotations={[
                        {
                            label: "1行目 (@MainActor)",
                            text: "macOS の画面（ウィンドウやボタン）を触る処理は必ずメインスレッドから動かす、という Swift の安全ルールです。うっかり別スレッドから画面を壊すバグをコンパイル時に防ぎます。",
                        },
                        {
                            label: "3〜4行目 (配列のペア)",
                            text: "ディスプレイが2枚繋がっていれば、windows も playerViews も要素が2つ入り、同じ番号（添字）でペアになるルールになっています。",
                        },
                        {
                            label: "9〜13行目 (+機能名)",
                            text: "「窓の作り方は +Windowing」「省電力は +DeepSuspend」とファイル名だけで迷わず辿れるため、機能追加やバグ調査が速くなります。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lifecycle">壁紙1枚が映るまでの 3 種類のルート</h2>
                <p>
                    実際にユーザーが壁紙を1つ選んだとき、その種類（動画・Metal シーン・Web
                    ページ）に応じて内部では下の図のように分岐して画面へ届きます。
                </p>

                <WallpaperLifecycleDiagram />

                <p>
                    このあとの{" "}
                    <Link
                        to="/books/livewallpaper/window-and-space"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第1章（デスクトップの裏に窓を敷く）
                    </Link>{" "}
                    から、各ボックスの中身を1つずつ分解して見ていきます。
                </p>
            </section>
        </BookLayout>
    );
}
