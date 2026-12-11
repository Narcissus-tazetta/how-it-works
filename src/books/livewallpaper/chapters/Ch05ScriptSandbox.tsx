import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH05_TOC: ChapterTocItem[] = [
    { id: "quickjs-bridge", title: "1. Swift から C 言語経由で QuickJS を動かす構造" },
    { id: "three-guardrails", title: "2. デスクトップを止めない 3 重の安全ガードレール" },
];

export function Ch05ScriptSandbox() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "script-sandbox")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH05_TOC}>
            <section>
                <h2 id="quickjs-bridge">1. Swift から C 言語経由で QuickJS を動かす構造</h2>
                <IntuitionBox>
                    <p>
                        壁紙の中で「時刻やマウス位置に合わせてオブジェクトを動かす」には JavaScript
                        などの小さなプログラムが動けると便利です。 ただし、Safari や Chrome
                        のような巨大エンジンをそのまま埋め込むとメモリを食いすぎるため、LiveWallpaper は超軽量な
                        JavaScript エンジン <strong>QuickJS</strong> を C 言語ブリッジ経由でアプリ内に組み込んでいます。
                    </p>
                </IntuitionBox>

                <p>
                    たとえば
                    <strong>
                        「現在のカーソル座標を JS に渡す → 粒子の目標座標が計算されて返る → 第3章の Metal
                        描画でその位置に描く」
                    </strong>
                    という流れが毎フレーム動きます。ただし JavaScript
                    の計算を画面操作と同じメインスレッドで走らせると少し重いだけで UI が引っかかるため、
                    専用の裏スレッド（<CodeBadge>SceneScriptWorker</CodeBadge>）へ逃がして評価しています。
                </p>

                <DiagramCard
                    id="fig-5-1"
                    number="図 5-1"
                    title="Swift ↔ Bridge.c ↔ QuickJS の実行境界とデータの往復"
                    caption="壁紙の描画スレッドを塞がないよう、専用キューで QuickJS を評価し、結果だけを SceneEvaluatedFrame に詰めて第3章の Metal 描画へ渡します。"
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch5b" />
                    <DiagGroup x={20} y={24} w={260} h={232} label="アプリ / Metal 描画側 (Swift)" tone="sky" />
                    <DiagNode
                        x={40}
                        y={56}
                        w={220}
                        h={76}
                        title="フレーム入力を作成"
                        subtitle="SceneFrameInput"
                        lines={["時刻 / カーソル座標 / 音量"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={40}
                        y={160}
                        w={220}
                        h={76}
                        title="評価結果を第3章の描画へ"
                        subtitle="SceneEvaluatedFrame"
                        lines={["計算された位置・色・粒子制御"]}
                        tone="indigo"
                    />

                    <DiagGroup x={315} y={24} w={250} h={232} label="専用実行スレッド (QoS)" tone="emerald" />
                    <DiagNode
                        x={335}
                        y={56}
                        w={210}
                        h={82}
                        title="SceneScriptWorker"
                        subtitle="com.sakana.livewallpaper.script"
                        lines={["UI を止めない専用直列キュー", "時間を計りつつ安全評価"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={335}
                        y={156}
                        w={210}
                        h={82}
                        title="SceneFrameEvaluator"
                        subtitle="予算超過時は前回の値を流用"
                        lines={["連続 30 フレーム超過で停止"]}
                        tone="amber"
                    />

                    <DiagGroup x={600} y={24} w={260} h={232} label="C言語サンドボックス (QuickJS)" tone="violet" />
                    <DiagNode
                        x={620}
                        y={56}
                        w={220}
                        h={82}
                        title="C ブリッジ (Bridge.c)"
                        subtitle="lwjs_compile / evaluate"
                        lines={["割り込みタイマー・ヒープ上限", "storage 永続化コールバック"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={620}
                        y={156}
                        w={220}
                        h={82}
                        title="QuickJS 仮想マシン"
                        subtitle="隔離された JS 実行環境"
                        lines={["Mac のファイルや通信には", "一切触れず数値だけ返す"]}
                        tone="slate"
                    />

                    <DiagArrow d="M 260 94 L 333 94" tone="sky" prefix="ch5b" label="入力" labelX={296} labelY={80} />
                    <DiagArrow d="M 545 94 L 618 94" tone="emerald" prefix="ch5b" />
                    <DiagArrow d="M 730 138 L 730 154" tone="violet" prefix="ch5b" />
                    <DiagArrow d="M 618 197 L 547 197" tone="amber" prefix="ch5b" />
                    <DiagArrow
                        d="M 333 197 L 262 197"
                        tone="indigo"
                        prefix="ch5b"
                        label="出力"
                        labelX={296}
                        labelY={183}
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="three-guardrails">2. デスクトップを止めない 3 重の安全ガードレール</h2>
                <p>
                    外部から読み込むスクリプトには、「① 時間がかかりすぎる」「② メモリを食いつぶす」「③
                    いつの間にか中身が書き換わる」という3つのリスクがあります。 LiveWallpaper
                    は次の3重の防壁を張っています。
                </p>

                <DiagramCard
                    id="fig-5-2"
                    number="図 5-2"
                    title="QuickJS サンドボックスの 3 重ガードレール（時間・メモリ・指紋）"
                    caption="どれか1つの防壁に引っかかると即座に隔離または確認待ちになり、システム全体への波及を食い止めます。"
                    viewBox="0 0 880 265"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch5g" />
                    <DiagNode
                        x={20}
                        y={30}
                        w={264}
                        h={210}
                        title="防壁①: 時間予算 (16ms 枠)"
                        subtitle="SceneFrameEvaluator.Budget"
                        lines={[
                            "・1スクリプト上限: 8ms (.live)",
                            "・1フレーム合計上限: 16ms",
                            "・超過時は QuickJS が割り込み停止",
                            "・直前の表示 (lastOutputs) を流用",
                            "・30回連続超過でスクリプト停止",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={308}
                        y={30}
                        w={264}
                        h={210}
                        title="防壁②: メモリ上限"
                        subtitle="SceneScriptRuntime"
                        lines={[
                            "・1スクリプト上限: 64 MiB",
                            "・全スクリプト合計: 128 MiB",
                            "・ソース長 ≤ 64KB / モジュール ≤ 4MB",
                            "・評価の都度 lwjs_set_memory_limit",
                            "  で残容量を計算して制限",
                        ]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={596}
                        y={30}
                        w={264}
                        h={210}
                        title="防壁③: SHA-256 指紋承認"
                        subtitle="SceneScriptPermissions"
                        lines={[
                            "・パス + API版 + 本文 + モジュール",
                            "  から SHA-256 指紋を計算",
                            "・初回や1文字でも変更されたら",
                            "  自動実行せず承認ダイアログを表示",
                            "・再変換時は scriptOrigin で引継ぎ",
                        ]}
                        tone="amber"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/SceneFrameEvaluator.swift"
                    title="時間予算の定数と、1文字の変更も許さない SHA-256 指紋（SceneScriptPermissions.swift）"
                    kindLabel="実コード抜粋"
                    code={`// ライブ描画用 (60fps を守る) vs 動画書き出し用 (絶対に失敗させない)
static let live = Budget(
    perScript: 0.008, perFrame: 0.016, moduleStart: 1, moduleStartLimit: 2
)
static let offline = Budget(
    perScript: 5, perFrame: 10, moduleStart: 10, moduleStartLimit: 10
)

// 承認指紋の計算 (SceneScriptPermissions.swift)
var source = "\\(standardizedPath)\\n\\(script.version)\\n\\(script.source)"
// モジュールがある場合はキーをソートした JSON を連結し SHA-256 でハッシュ化`}
                    annotations={[
                        {
                            label: "2〜7行目 (live vs offline)",
                            text: "画面表示中 (.live) は 1フレーム 16ms を死守しますが、事前に動画へ焼き出す処理 (.offline) では時間が掛かっても途中で失敗しないよう 5秒/10秒 と余裕を持たせています。",
                        },
                        {
                            label: "10〜11行目 (sortedKeys)",
                            text: "モジュール一覧の辞書をそのまま文字列化すると並び順が毎回変わって指紋がズレてしまうため、必ずキー名順にソートしてからハッシュ化します。",
                        },
                        {
                            label: "性能改善の経緯",
                            text: "かつて Swift と JS の間で毎回 JSON 文字列を行き来させていたのを、C 構造体で直接受け取る方式に変えたところ、スクリプト評価コストが 7〜37% 短縮されました。",
                        },
                    ]}
                />

                <Callout variant="note" title="なぜ QuickJS を選び、それでも重い作品があるのか">
                    <p>
                        macOS 標準の <CodeBadge>JavaScriptCore</CodeBadge>{" "}
                        は実行しながら機械語へ変換する機能（JIT）が効くと高速ですが、
                        サンドボックス内で厳密なメモリ上限やモジュール読み込みを自前制御する制約がありました。QuickJS は
                        C で書かれていてメモリ上限と割り込み停止が明快な反面、JIT がないため非常に重いバンドルでは CPU
                        負荷が出るケースも実測で判明しており、今後の課題として計測データが残されています。
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
