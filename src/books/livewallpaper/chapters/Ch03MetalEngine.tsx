import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH03_TOC: ChapterTocItem[] = [
    { id: "frame-pipeline", title: "1. 1フレームを組み立てる 6 段階のパイプライン" },
    { id: "three-optimizations", title: "2. 画質を1ピクセルも変えずに GPU を軽くする3つの工夫" },
    { id: "detach-player", title: "3. 動画レイヤーの裏デコードを止める「player = nil」" },
    { id: "gltf-ai-depth", title: "4. 3D 圧縮展開（Draco / MeshOptimizer）・AI 深度推定・マスク" },
    { id: "audio-reactive", title: "5. システム音声に連動するオーディオリアクティブ（Bluestein FFT）" },
];

export function Ch03MetalEngine() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "metal-engine")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH03_TOC}>
            <section>
                <h2 id="frame-pipeline">1. 1フレームを組み立てる 6 段階のパイプライン</h2>
                <IntuitionBox>
                    <p>
                        LiveWallpaper のシーン壁紙は、1枚絵の静止画・ゆらゆら揺れる水面のエフェクト・3D
                        モデル・数千個の粒子（パーティクル）・ JavaScript による動きを、
                        <strong>すべて Apple の GPU エンジン「Metal」の上でリアルタイム合成</strong>しています。
                        しかもデスクトップ表示・エディタのプレビュー・動画書き出しの 3 箇所が、まったく同じ{" "}
                        <CodeBadge>SceneRenderer</CodeBadge> を共有しています。
                    </p>
                </IntuitionBox>

                <p>
                    1秒間に 30〜60
                    回くり返される「1フレームの描画」は、次の6つのステップを順番に通って画面（または書き出し動画）へ出力されます。
                </p>

                <DiagramCard
                    id="fig-3-1"
                    number="図 3-1"
                    title="SceneRenderer.composite() の 1フレーム 6 段階パイプライン"
                    caption="まず各レイヤー自分の座標でエフェクトを掛け、ピンポンテクスチャ（A/B 交互のキャンバス）へ重ね合わせて、最後に画面や動画へ出力します。"
                    viewBox="0 0 940 340"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch3f" />
                    <DiagGroup
                        x={14}
                        y={22}
                        w={912}
                        h={298}
                        label="1フレーム（約 16ms 枠）の 6 段階レンダリング流れ"
                        tone="indigo"
                    />

                    <DiagNode
                        x={28}
                        y={54}
                        w={124}
                        h={106}
                        title="1. JS 評価"
                        subtitle="EvaluatedFrame"
                        lines={["位置・透明度", "ライト等更新"]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 152 107 L 166 107" tone="emerald" prefix="ch3f" />

                    <DiagNode
                        x={168}
                        y={54}
                        w={124}
                        h={106}
                        title="2. 粒子更新"
                        subtitle="ParticleSim"
                        lines={["重力・渦・音", "配列を更新"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 292 107 L 306 107" tone="sky" prefix="ch3f" />

                    <DiagNode
                        x={308}
                        y={54}
                        w={124}
                        h={106}
                        title="3. 影と 3D"
                        subtitle="ModelRenderer"
                        lines={["ShadowMap", "深度共有"]}
                        tone="violet"
                    />
                    <DiagArrow d="M 432 107 L 446 107" tone="violet" prefix="ch3f" />

                    <DiagNode
                        x={448}
                        y={54}
                        w={130}
                        h={106}
                        title="4. 層効果"
                        subtitle="各層の UV 空間"
                        lines={["波・揺れ等", "マスク密着"]}
                        tone="amber"
                    />
                    <DiagArrow d="M 578 107 L 592 107" tone="amber" prefix="ch3f" />

                    <DiagNode
                        x={594}
                        y={54}
                        w={172}
                        h={106}
                        title="5. ピンポン合成"
                        subtitle="32 種のブレンドモード"
                        lines={["A を読んで B へ描き", "次に B を読んで A へ"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 766 107 L 780 107" tone="indigo" prefix="ch3f" />

                    <DiagNode
                        x={782}
                        y={54}
                        w={128}
                        h={106}
                        title="6. 最終出力"
                        subtitle="Drawable / Baker"
                        lines={["画面表示 または", "動画フレーム保存"]}
                        tone="emerald"
                    />

                    {/* Bottom detail boxes */}
                    <DiagNode
                        x={28}
                        y={192}
                        w={438}
                        h={104}
                        title="ピンポンテクスチャの具体例（1フレームの中身）"
                        subtitle="2枚のキャンバス A / B を交互に使う理由"
                        lines={[
                            "例: 1層目(背景)を A に描く → A を読みながら粒子を B に重ねる →",
                            "B を読みながら光効果を A に重ねる。GPU が「今描いている最中の絵」を",
                            "直接読めない機種でも、全32種のブレンドを正しく計算できます。",
                        ]}
                        tone="slate"
                    />
                    <DiagNode
                        x={484}
                        y={192}
                        w={426}
                        h={104}
                        title="重いシーンでも画面を固めない裏スレッド生成"
                        subtitle="SceneMetalLayer.buildRenderer (第2章の 2 と連携)"
                        lines={[
                            "大きい PNG デコードやシェーダー構築は 0.3〜2.9 秒掛かります。",
                            "裏スレッドで完成するまで下の動画を表示し続けるため、",
                            "メインスレッドの停止時間は最大でも 7〜8ms に収まります。",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="three-optimizations">2. 画質を1ピクセルも変えずに GPU を軽くする3つの工夫</h2>
                <p>
                    リアルタイム描画は、ただ動かすと作品によっては GPU 負荷が高くなります。 LiveWallpaper
                    は「見た目を勝手に変える安易な簡略化」は避け、
                    <strong>出力されるピクセルが 1 つも変わらない（完全一致する）範囲</strong>で
                    3つの実測ベースの最適化を入れています。
                </p>

                <DiagramCard
                    id="fig-3-2"
                    number="図 3-2"
                    title="画素完全一致を保ったまま GPU を削る 3 つの最適化"
                    caption="すべて「出力ピクセルが最適化前と1つも変わらないこと」をテストで検証した上で採用されています。"
                    viewBox="0 0 880 285"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch3o" />
                    <DiagNode
                        x={20}
                        y={30}
                        w={264}
                        h={228}
                        title="工夫①: 不変シェーダーの結果キャッシュ"
                        subtitle="UnchangedGraphOutput"
                        lines={[
                            "時刻・カーソル・音に依存しない",
                            "静的な前段エフェクトは、",
                            "入力とパラメータが前回と同じなら",
                            "GPU パスを丸ごとスキップ。",
                            "→ 実測: 21.3ms → 19.8ms",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={308}
                        y={30}
                        w={264}
                        h={228}
                        title="工夫②: 連続エフェクトの境界融合"
                        subtitle="SceneRenderGraph+StraightChain"
                        lines={[
                            "従来は1効果ごとに",
                            "「非乗算→処理→乗算」の3パス。",
                            "連続時は間の変換を1パスへ融合し",
                            "8bit 丸めまで unorm4x8 で一致。",
                            "→ 実測: 20.0ms → 17.7ms(-11%)",
                        ]}
                        tone="amber"
                    />
                    <DiagNode
                        x={596}
                        y={30}
                        w={264}
                        h={228}
                        title="工夫③: 粒子の外接矩形 Scissor"
                        subtitle="particleBounds + scissor()"
                        lines={[
                            "Scissor = 粒子が集まる四角枠の",
                            "外側には一切描き込まない GPU 設定。",
                            "四隅の外接矩形 (±2px) に絞り",
                            "粒ゼロのフレームは合成も省略。",
                            "→ 実測: 8.2ms → 6.7ms(-17%)",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout variant="note" title="あえて捨てた最適化：歪み効果の1パス融合">
                    <p>
                        波揺れなどの歪みエフェクトを1パスにまとめるとわずかに高速化できることも実験しましたが、
                        補間回数が減って線の縁が元よりくっきり変わってしまうため、「再現の忠実さを優先する」方針から採用を見送りました。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="detach-player">3. 動画レイヤーの裏デコードを止める「player = nil」</h2>
                <p>
                    動画プレイヤー（<CodeBadge>AVPlayerLayer</CodeBadge>）の真上に Metal シーン（
                    <CodeBadge>SceneMetalLayer</CodeBadge>）を載せるとき、 最も重要な最適化が
                    <strong>
                        「シーンが1フレーム描けたら、動画レイヤーからプレイヤーを外す（
                        <code>playerLayer.player = nil</code>）」
                    </strong>
                    という処理です。
                </p>

                <DiagramCard
                    id="fig-3-3"
                    number="図 3-3"
                    title="シーン起動〜終了までの動画レイヤー切り離しシーケンス"
                    caption="不透明な絵を上に被せただけでは、macOS は裏で動画のデコードと合成を止めません。表示層だけ切り離し、AVPlayer 本体は時計として生かします。"
                    viewBox="0 0 880 305"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch3d" />
                    <DiagNode
                        x={20}
                        y={36}
                        w={195}
                        h={100}
                        title="状態 1: 準備中"
                        subtitle="buildRenderer 実行中"
                        lines={["動画が画面に見えている", "シーンはまだ非表示"]}
                        tone="slate"
                    />
                    <DiagArrow d="M 215 86 L 245 86" tone="indigo" prefix="ch3d" />

                    <DiagNode
                        x={247}
                        y={36}
                        w={210}
                        h={100}
                        title="状態 2: 初回描画完了"
                        subtitle="sceneCoversVideo = true"
                        lines={["Metal が1フレーム描いた瞬間に", "playerLayer.player = nil！"]}
                        tone="emerald"
                        badge="ここが肝"
                    />
                    <DiagArrow d="M 457 86 L 487 86" tone="sky" prefix="ch3d" />

                    <DiagNode
                        x={489}
                        y={36}
                        w={185}
                        h={100}
                        title="状態 3: ライブ中"
                        subtitle="AVPlayer は時計役だけ"
                        lines={["デコード 0%・WS 激減", "プレイヤー時刻は進行中"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 674 86 L 704 86" tone="amber" prefix="ch3d" />

                    <DiagNode
                        x={706}
                        y={36}
                        w={154}
                        h={100}
                        title="状態 4: 動画へ戻す"
                        subtitle="KVO で表示可能を監視"
                        lines={["動画の1枚が画面に出た", "通知を受けてシーンを消す"]}
                        tone="amber"
                    />

                    {/* Comparison bar */}
                    <DiagGroup
                        x={20}
                        y={170}
                        w={840}
                        h={114}
                        label="実測比較（静止場面での最小構成・M5 MacBook Air）"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={196}
                        w={185}
                        h={70}
                        title="不透明層で覆っただけ"
                        subtitle="WS 37% / GPU 14% / VT 4%"
                        tone="rose"
                    />
                    <DiagNode
                        x={245}
                        y={196}
                        w={185}
                        h={70}
                        title="isHidden = true"
                        subtitle="WS 8.6% / VT 3.6%(継続)"
                        tone="amber"
                    />
                    <DiagNode
                        x={450}
                        y={196}
                        w={185}
                        h={70}
                        title="レイヤーごと削除"
                        subtitle="WS 3% / VT 3.2%(継続)"
                        tone="amber"
                    />
                    <DiagNode
                        x={655}
                        y={196}
                        w={185}
                        h={70}
                        title="playerLayer.player = nil"
                        subtitle="WS 2.6% / GPU 0% / VT 0%"
                        tone="emerald"
                        badge="採用"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Components/PlayerView.swift"
                    title="シーンが動画の上を覆ったら即座にデコードを止め、戻すときは表示通知を待つ"
                    kindLabel="実コード抜粋"
                    code={`// PlayerView.swift 冒頭の設計コメントより:
// 「AVPlayerLayer は不透明な層の下に隠しても毎フレームのデコードと合成を続ける。
//   layer.player を nil にするとデコードが止まり、AVPlayer 本体だけは
//   シーンが追従するための時計を進め続けてくれる。」

func updateVideoRendering() {
    let shouldDetach = sceneCoversVideo && transitionLayer.isHidden
    playerLayer.player = shouldDetach ? nil : player
}`}
                    annotations={[
                        {
                            label: "7〜8行目 (shouldDetach)",
                            text: "シーンが1フレーム描き終えて（sceneCoversVideo）、壁紙の切り替えトランジション中でもないときだけ動画レイヤーを空にします。",
                        },
                        {
                            label: "時計は止まらない",
                            text: "playerLayer.player を nil にするだけで、PlayerView.player（AVPlayer 本体）は再生中のまま残すため、シーンの時間と動画のループ周期はピタリと同期し続けます。",
                        },
                        {
                            label: "readyToPlay と isReadyForDisplay の違い",
                            text: "第2章の readyToPlay は「動画ファイルをシークして再生できる準備完了」で、こちらの isReadyForDisplay を KVO（プロパティの変化を自動通知してもらう仕組み）で待つのは「繋ぎ直した動画の最初の1枚が実際に画面へ描かれる約 32ms 後」までシーンを残して一瞬デスクトップが透けるのを防ぐためです。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="gltf-ai-depth">4. 3D 圧縮展開（Draco / MeshOptimizer）・AI 深度推定・マスク</h2>
                <p>
                    Metal の描画パイプラインへ渡す素材づくり自体にも、3D モデルの高速展開やオンデバイス AI
                    を使った前処理が組み込まれています。
                </p>

                <DiagramCard
                    id="fig-3-4"
                    number="図 3-4"
                    title="3D モデル展開・オンデバイス AI 深度推定・マスクの素材生成パイプライン"
                    caption="写真や圧縮済み 3D モデルをローカルで展開・解析し、Metal が毎フレームそのまま参照できるテクスチャと頂点バッファへ変換します。"
                    viewBox="0 0 900 250"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch3a" />
                    <DiagGroup x={20} y={20} w={265} h={210} label="3D モデル (glTF / GLB)" tone="indigo" />
                    <DiagNode
                        x={38}
                        y={52}
                        w={229}
                        h={72}
                        title="Draco / MeshOptimizer 展開"
                        subtitle="DracoBridge.cpp / GLTFMeshCompression"
                        lines={["C++ デコーダ＋Oct/Quat フィルタ復元"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={38}
                        y={138}
                        w={229}
                        h={72}
                        title="モーフターゲット＆法線"
                        subtitle="GLTFMorphTargets.swift"
                        lines={["表情・形状変化を Metal 頂点へ"]}
                        tone="sky"
                    />

                    <DiagGroup x={316} y={20} w={278} h={210} label="オンデバイス AI (SceneAI)" tone="emerald" />
                    <DiagNode
                        x={334}
                        y={52}
                        w={242}
                        h={72}
                        title="被写体切り抜き (macOS 14+)"
                        subtitle="VNGenerateForegroundInstanceMask"
                        lines={["前景マスク＋周囲色での背景穴埋め"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={334}
                        y={138}
                        w={242}
                        h={72}
                        title="深度推定 (Core ML)"
                        subtitle="DepthAnythingV2SmallF16 (約50MB)"
                        lines={["SHA-256 検証後にローカルコンパイル"]}
                        tone="amber"
                    />

                    <DiagGroup x={625} y={20} w={255} h={210} label="編集マスク・テキスト" tone="violet" />
                    <DiagNode
                        x={643}
                        y={52}
                        w={219}
                        h={72}
                        title="ペイントマスク"
                        subtitle="SceneMaskPainter.swift"
                        lines={["水揺れ等の適用範囲を手描き指定"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={643}
                        y={138}
                        w={219}
                        h={72}
                        title="テキスト描画"
                        subtitle="SceneTextRasterizer.swift"
                        lines={["時計・文字レイヤーをテクスチャ化"]}
                        tone="slate"
                    />
                </DiagramCard>

                <ul>
                    <li>
                        <strong>3D メッシュ圧縮のネイティブ展開:</strong> 配布される glTF / GLB の多くは Draco 圧縮や
                        Meshopt 圧縮が掛かっています。C++ ブリッジ（<CodeBadge>DracoBridge.cpp</CodeBadge>）と{" "}
                        <CodeBadge>MeshOptimizer</CodeBadge>（<CodeBadge>GLTFMeshCompression.swift</CodeBadge>
                        ）をアプリに同梱し、頂点・インデックス展開から <CodeBadge>OCTAHEDRAL</CodeBadge> /{" "}
                        <CodeBadge>QUATERNION</CodeBadge> フィルタ復元、モーフターゲット（
                        <CodeBadge>GLTFMorphTargets.swift</CodeBadge>）までローカルで完結させます。
                    </li>
                    <li>
                        <strong>
                            オンデバイス AI による切り抜きと立体視 (<CodeBadge>SceneAI.swift</CodeBadge>):
                        </strong>{" "}
                        1枚の写真から前景と背景を分ける処理は macOS 14+ 標準の Vision（
                        <CodeBadge>VNGenerateForegroundInstanceMaskRequest</CodeBadge>
                        ）を使い、切り抜いた跡の背景を周囲ピクセルで補間します。奥行きパララックス用の深度マップは Apple
                        Core ML 版 <CodeBadge>DepthAnythingV2SmallF16</CodeBadge>（約 50MB）を初回だけ Hugging Face
                        から取得し、固定リビジョン＋全ファイルの <strong>SHA-256 検証</strong>
                        に通ったものだけをローカルでコンパイルして推論します（画像データは外部へ一切送信しません）。
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="audio-reactive">5. システム音声に連動するオーディオリアクティブ（Bluestein FFT）</h2>
                <p>
                    Mac で再生中の音楽に合わせてシーンの粒子やエフェクトを揺らす機能は、
                    <CodeBadge>WebSystemAudioCapture.swift</CodeBadge>（第2章）で取得した 48kHz ステレオ音声を{" "}
                    <CodeBadge>SceneAudioAnalyzer.swift</CodeBadge> へ流し込み、
                    <CodeBadge>SceneSoundReaction.swift</CodeBadge> と <CodeBadge>SceneSoundPlayer.swift</CodeBadge>{" "}
                    で描画パラメータや効果音へ結びつけています。
                </p>
                <p>
                    通常の高速フーリエ変換（FFT）はサンプル数が 2 の累乗である必要がありますが、
                    <CodeBadge>SceneAudioAnalyzer</CodeBadge> は Apple の <CodeBadge>Accelerate (vDSP)</CodeBadge> 上で{" "}
                    <strong>Bluestein アルゴリズム</strong>（チャープ乗算＋畳み込み）を組むことで、
                    サンプルレートに比例した任意長の変換を行い、左右各 <strong>64 バンド（計 128 バンド）</strong>
                    の周波数スペクトルを得ています。Web 壁紙向けには振幅に比例した生スペクトルを、シーン向けには 8
                    バンドごとに緩やかなピーク追従オートゲインを掛けた値を返すことで、小音量の曲でも動きが埋もれないように調整しています。
                </p>
            </section>
        </BookLayout>
    );
}
