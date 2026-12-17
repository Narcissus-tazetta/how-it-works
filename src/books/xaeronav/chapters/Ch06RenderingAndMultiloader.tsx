import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import { RenderingOutputsDiagram, StonecutterMatrixDiagram } from "../diagrams/RenderingAndMultiloaderDiagrams";

export const CH06_TOC: ChapterTocItem[] = [
    { id: "rendering-outputs", title: "不変スナップショットから 4 つの画面へ描く" },
    { id: "xaero-hook-health", title: "「Mixin は通ったのに線が描かれない」を検出する XaeroHookHealth" },
    { id: "stonecutter", title: "1 つのソースツリーから 49 ノードを生成する Stonecutter" },
    { id: "distribution-contracts", title: "Client-only 契約と配布 jar の自動検査" },
];

export function Ch06RenderingAndMultiloader() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "rendering-and-multiloader")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH06_TOC}>
            <section>
                <h2 id="rendering-outputs">不変スナップショットから 4 つの画面へ描く</h2>
                <IntuitionBox>
                    <p>
                        ワールド 3D 描画・HUD・Xaero の世界地図／ミニマップ・3D Diorama
                        は、どれも状態機械の可変フィールドを直接触らず、1 フレームごとに不変スナップショット（3D・HUD は{" "}
                        <CodeBadge>NavigationView</CodeBadge>、Xaero 地図・Diorama は{" "}
                        <CodeBadge>MapPathOverlay.Snapshot</CodeBadge>
                        ）だけを読みます。これにより、フレームの途中で経路や所要時間が食い違う不整合を根本から無くしています。
                    </p>
                </IntuitionBox>

                <RenderingOutputsDiagram />

                <p>
                    また Xaero's World Map と Xaero's Minimap はあくまで<strong>任意依存</strong>です。 Xaero
                    が入っていない環境でもワールド内の 3D 経路と HUD はそのまま動作し、外部 Mod のアップデートで Xaero
                    連携 Mixin の注入に失敗しても、XaeroNav 本体ごとクラッシュさせないため{" "}
                    <CodeBadge>required = false</CodeBadge> としています。
                </p>
            </section>

            <section>
                <h2 id="xaero-hook-health">「Mixin は通ったのに線が描かれない」を検出する XaeroHookHealth</h2>
                <p>
                    <CodeBadge>required = false</CodeBadge>{" "}
                    にすると起動不能は防げますが、逆に「静かに壊れてユーザーから原因が分からない」危険が生まれます。
                    特に厄介なのが、
                    <strong>
                        Mixin の注入自体は成功したのに、Xaero 側の描画フローが変わって注入点が 1 度も呼ばれなくなる
                    </strong>
                    壊れ方です。
                </p>

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/xaero/XaeroHookHealth.java"
                    title="世界地図が開いている 40 tick の間に描画点を通らなければ故障と断定する"
                    kindLabel="実コード抜粋"
                    code={`// クラスを直接参照すると Xaero 未導入環境でロード不能になるため文字列で比較
private static final String WORLD_MAP_SCREEN = "xaero.map.gui.GuiMap";
private static final int GRACE_TICKS = 40;

public static void hookRan() {
    ticksWithMapOpen = 0;
    renderBroken = false;
}

public static void onClientTick() {
    if (screen == null || !WORLD_MAP_SCREEN.equals(screen.getClass().getName())) {
        ticksWithMapOpen = 0;
        return;
    }
    if (!renderBroken && ++ticksWithMapOpen > GRACE_TICKS) {
        renderBroken = true; // 注入は当たっているのに描画点が呼ばれていない
        XaeroNav.LOGGER.warn("world map mixin render injection point was never reached");
    }
}`}
                    annotations={[
                        {
                            label: "2行目 (文字列クラス名)",
                            text: "instanceof GuiMap と書くと Xaero 未導入環境でクラスロード時に NoClassDefFoundError で落ちます。クラス名文字列で判定することで安全に任意依存を保ちます。",
                        },
                        {
                            label: "11〜18行目 (世界地図に限定する理由)",
                            text: "ミニマップはユーザーが設定で非表示にできるため「描かれない＝故障」とは言えません。一方、世界地図を開いている間は GuiMap#render が毎フレーム必ず通るため、40 tick 呼ばれなければ確実に故障と断定できます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="stonecutter">1 つのソースツリーから 49 ノードを生成する Stonecutter</h2>
                <p>
                    XaeroNav は Minecraft <strong>1.16.5（Java 8）から 26.4</strong> まで、Fabric・Forge・NeoForge の 3
                    ローダーにまたがる
                    <strong>49 ターゲットノード</strong>を、たった 1 つの共有ソースツリーから Stonecutter
                    でビルドしています。
                </p>

                <StonecutterMatrixDiagram />

                <Callout variant="note" title="26.4 と NeoForge の足し方">
                    <p>
                        26.4 は Fabric と Forge の 2 ノードで、NeoForge は安定版が出るまで足していません。26.3 と 1.20.2
                        の NeoForge は後から加わりました。NeoForge 26.3 は ASM 9.11 が <CodeBadge>GuiMap</CodeBadge>{" "}
                        全体のフレーム再計算で演算上限を超えるため、専用の ClassProcessor
                        が既存のフレームを保ったまま呼び出しを差し込みます。 1.20.2 は ModDevGradle が要求する Gradle
                        Module Metadata が無く、専用のビルドスクリプトを使います。 26.4 の描画は{" "}
                        <code>RenderPassLayouts.COLOR_DEPTH</code> を使い、遮蔽された経路は深度を書かない非 OIT
                        のパイプラインで描きます。
                    </p>
                </Callout>

                <Callout variant="note" title="pathfinding/ にバージョン分岐（//?）を書かないルール">
                    <p>
                        マルチバージョン対応で最も破綻しやすいのは、アルゴリズムの中枢にバージョン分岐が散らばることです。
                        XaeroNav では
                        <strong>
                            <CodeBadge>pathfinding/</CodeBadge> パッケージに原則 <CodeBadge>//?</CodeBadge>{" "}
                            コメントを書かない
                        </strong>
                        規約を徹底し、 Minecraft やローダーの版差を <CodeBadge>CellSource</CodeBadge>・
                        <CodeBadge>ClientCompat</CodeBadge>・<CodeBadge>platform/</CodeBadge> の境界に閉じ込めています。
                        これにより探索アルゴリズムは Minecraft を起動せずに単体テスト・ベンチマークを高速に回せます。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="distribution-contracts">Client-only 契約と配布 jar の自動検査</h2>
                <p>
                    XaeroNav はクライアント専用 Mod ですが、ユーザーが誤ってマルチプレイの専用サーバーへ jar
                    を入れてしまうケースは珍しくありません。 Fabric と NeoForge
                    はメタデータでクライアント専用を指定できますが、Forge の <CodeBadge>@Mod</CodeBadge>{" "}
                    には同等の指定がないため、
                    外側のエントリポイントが専用サーバーで読まれてもクライアントクラスを早期ロードしない二段構えの構造を守っています。
                </p>

                <Callout variant="measurement" title="リリース前に 49 jar すべてを機械検査する verifyDistribution">
                    <p>
                        リリースワークフローはノードごとに <CodeBadge>verifyDistribution</CodeBadge> を走らせ、
                        各ローダー専用のメタデータだけが同梱されているか、Forge の manifest に{" "}
                        <CodeBadge>MixinConfigs</CodeBadge> が入っているか、 SRG 名前空間の Forge（1.20.4 以前）にだけ
                        refmap が入っているか、MixinExtras を含む統合 jar になっているかを公開前に自動検査します。
                        さらに CI では実クライアント起動の Xaero hook 検証と、Forge
                        専用サーバーへの誤配置スモークテストまで回しています。
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
