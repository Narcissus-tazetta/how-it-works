import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH02_TOC: ChapterTocItem[] = [
    { id: "playerview-stack", title: "1. PlayerView の7層レイヤー構造" },
    { id: "avplayerlooper-trap", title: "2. AVPlayerLooper の罠と「イントロ付き途中ループ」" },
    { id: "lightweight-proxy", title: "3. 重い4K動画を事前に軽くするキャッシュ" },
    { id: "animated-images-and-hdr", title: "4. アニメーション画像変換（GIF/APNG/WebP）と HDR 保護" },
    { id: "web-wallpaper-bridge", title: "5. Web 壁紙プレイヤーと操作・曲情報・音声のブリッジ" },
];

export function Ch02VideoLoop() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "video-and-loop")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH02_TOC}>
            <section>
                <h2 id="playerview-stack">1. PlayerView の7層レイヤー構造</h2>
                <IntuitionBox>
                    <p>
                        1枚の壁紙ウィンドウの中身は、単に「動画が1つ貼ってある」わけではありません。 実際には
                        <strong>
                            動画・切り替えアニメーション・暗幕・リアルタイム
                            3D・メニューバーすりガラス・文字の視認性確保用オーバーレイ・カーソル効果
                        </strong>
                        の 7層が、厳密な順番で積み重なっています。
                    </p>
                </IntuitionBox>

                <p>
                    この順番が1つ入れ替わるだけで、「壁紙を切り替える瞬間に一瞬だけデスクトップが透ける」「メニューバーの下だけ色が変になる」といった
                    視覚的なバグが起きます。下の図が <CodeBadge>PlayerView.swift</CodeBadge> の実際の層構造です。
                </p>

                <DiagramCard
                    id="fig-2-1"
                    number="図 2-1"
                    title="PlayerView 内部の 7 層レイヤー構成（上から順に重なる）"
                    caption="メニューバーマスクを「減光オーバーレイの下」に置く理由は、すりガラスが自分のすぐ下の絵をサンプルする仕様にあるためです。"
                    viewBox="0 0 880 390"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch2p" />
                    <DiagGroup x={20} y={20} w={500} h={350} label="PlayerView (NSView) 内の重ね順" tone="indigo" />

                    <DiagNode
                        x={45}
                        y={46}
                        w={450}
                        h={36}
                        title="7. cursorOverlayView — カーソル追従エフェクト"
                        tone="sky"
                    />
                    <DiagNode
                        x={45}
                        y={90}
                        w={450}
                        h={36}
                        title="6. readabilityDimOverlayView — 背景の明るさ抑制(黒)"
                        tone="slate"
                    />
                    <DiagNode
                        x={45}
                        y={134}
                        w={450}
                        h={42}
                        title="5. menuBarMaskView — メニューバー帯のすりガラス"
                        subtitle="NSVisualEffectView (.withinWindow)"
                        tone="violet"
                    />
                    <DiagNode
                        x={45}
                        y={184}
                        w={450}
                        h={36}
                        title="4. blackoutLayer — Dip to Black 切り替え時の黒幕"
                        tone="slate"
                    />
                    <DiagNode
                        x={45}
                        y={228}
                        w={450}
                        h={36}
                        title="3. transitionLayer — クロスフェード中の前の動画"
                        tone="amber"
                    />
                    <DiagNode
                        x={45}
                        y={272}
                        w={450}
                        h={40}
                        title="2. sceneLayer (SceneMetalLayer) — Metal 3D・粒子"
                        subtitle="動画の真上に位置し、準備完了まで待機"
                        tone="indigo"
                    />
                    <DiagNode
                        x={45}
                        y={320}
                        w={450}
                        h={40}
                        title="1. playerLayer (AVPlayerLayer) — 動画・静止画表示"
                        subtitle="contentLayer 内で視差(Parallax)に合わせて一体移動"
                        tone="emerald"
                    />

                    <DiagNode
                        x={555}
                        y={88}
                        w={305}
                        h={92}
                        title="なぜ 6 (減光) が 5 (マスク) より上？"
                        subtitle="NSVisualEffectView の仕様対策"
                        lines={[
                            "マスクが上だと減光済みの暗い黒を",
                            "拾ってしまい、メニューバー帯だけ",
                            "色味や明るさが浮いてしまうため",
                        ]}
                        tone="violet"
                    />
                    <DiagArrow d="M 553 134 L 497 152" tone="violet" prefix="ch2p" />

                    <DiagNode
                        x={555}
                        y={254}
                        w={305}
                        h={98}
                        title="contentLayer でまとめる理由"
                        subtitle="カーソル視差 (Parallax) との両立"
                        lines={[
                            "動画のフィット/ズーム計算を壊さず、",
                            "動画と切り替え中の絵を丸ごと",
                            "カーソル方向へ少しずらして動かす",
                        ]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 553 310 L 497 338" tone="emerald" prefix="ch2p" />
                </DiagramCard>
            </section>

            <section>
                <h2 id="avplayerlooper-trap">2. AVPlayerLooper の罠と「イントロ付き途中ループ」</h2>
                <p>
                    動画を継ぎ目なく繰り返すために、macOS には <CodeBadge>AVPlayerLooper</CodeBadge>
                    （同じ区間の再生予約を次々に並べる係）という標準機能があります。
                    これに加えて、ユーザーが編集画面で設定した「トリム区間」や、
                    <strong>
                        「たとえばカット後の本編が 2秒〜12秒 の動画で、初回だけは 2秒〜12秒 を流し、2周目以降は
                        5秒〜12秒 だけを繰り返す」
                    </strong>
                    というイントロ付き途中ループも動かしています。
                </p>

                <Callout variant="pitfall" title="実測で見つけた Apple AVPlayerLooper の致命的な罠">
                    <p>
                        macOS 標準の <CodeBadge>AVPlayerLooper(player:templateItem:timeRange:)</CodeBadge> は、
                        渡した再生範囲（<CodeBadge>timeRange</CodeBadge>）が動画の実際の長さを 0.01
                        秒でもはみ出す（あるいは「無限大 <CodeBadge>.positiveInfinity</CodeBadge>」を渡す）と、
                        <strong>
                            自動的に長さに丸めてくれず、エラー <code>-11838</code> で即座に故障状態（
                            <code>.failed</code>）になります。
                        </strong>
                    </p>
                    <p>
                        その結果、再生待ちの列に1本も動画が入らず「再生がまったく始まらず最初の1枚で固まる」状態になります。
                        そのため保存時に必ず実尺の内側（<CodeBadge>duration - 0.05秒</CodeBadge>
                        ）へ丸め込み、尺が不明なときだけは区間指定なしで全体ループする安全策を入れています。
                    </p>
                </Callout>

                <p>
                    さらに難しいのが「初回だけイントロを流し、2周目からは途中ループする」機能です。
                    かつては「終了通知を受け取って一旦止めて、再生位置を指定時刻に移す（シークする）やり直し」を2回試してどちらも再生停止バグを起こしたため、
                    現在の <CodeBadge>WallpaperLoopBuilder.swift</CodeBadge> はまったく違う発想を採っています。
                </p>

                <DiagramCard
                    id="fig-2-2"
                    number="図 2-2"
                    title="例: 2秒〜12秒（2周目以降は5秒〜12秒）をイントロ付きで回す仕組み"
                    caption="ループ本体 (5秒〜12秒) は Apple の自動キューに丸投げし、1周目のコピーが準備完了 (readyToPlay) になった瞬間だけ1回「2秒」へシークします。"
                    viewBox="0 0 880 285"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch2l" />
                    <DiagGroup
                        x={20}
                        y={20}
                        w={840}
                        h={245}
                        label="動画のタイムライン (例: 全長 14秒) と再生コピーの流れ"
                        tone="sky"
                    />

                    {/* Timeline bar */}
                    <rect x={45} y={58} width={135} height={28} rx={6} className="fill-slate-200 dark:fill-slate-700" />
                    <text
                        x={112}
                        y={76}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10.5px] font-semibold dark:fill-slate-300"
                    >
                        カット (0〜2秒)
                    </text>

                    <rect
                        x={183}
                        y={58}
                        width={195}
                        height={28}
                        rx={6}
                        className="fill-amber-200 dark:fill-amber-800/80"
                    />
                    <text
                        x={280}
                        y={76}
                        textAnchor="middle"
                        className="fill-amber-950 text-[10.5px] font-bold dark:fill-amber-100"
                    >
                        イントロ (2秒〜5秒)
                    </text>

                    <rect x={381} y={58} width={350} height={28} rx={6} className="fill-sky-500" />
                    <text x={556} y={76} textAnchor="middle" className="fill-white text-[11px] font-bold">
                        ループ本体 (5秒 〜 12秒 - 0.05秒)
                    </text>

                    <rect
                        x={734}
                        y={58}
                        width={100}
                        height={28}
                        rx={6}
                        className="fill-slate-200 dark:fill-slate-700"
                    />
                    <text
                        x={784}
                        y={76}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10.5px] font-semibold dark:fill-slate-300"
                    >
                        カット (12〜14秒)
                    </text>

                    {/* Copies */}
                    <DiagNode
                        x={45}
                        y={136}
                        w={250}
                        h={98}
                        title="1周目のコピー (Item #1)"
                        subtitle="最初は 5秒 から準備される"
                        lines={[
                            "再生準備 (readyToPlay) 完了の瞬間",
                            "1回だけ 2秒 へ後ろシーク！",
                            "12秒で自動的に次のコピーへ進む",
                        ]}
                        tone="amber"
                    />
                    <DiagArrow
                        d="M 188 136 L 218 90"
                        tone="amber"
                        prefix="ch2l"
                        label="1回だけ 2秒へシーク"
                        labelX={262}
                        labelY={114}
                    />

                    <DiagNode
                        x={335}
                        y={136}
                        w={230}
                        h={98}
                        title="2周目のコピー (Item #2)"
                        subtitle="AVPlayerLooper が自動生成"
                        lines={["こちらは触らないため、純粋に", "5秒 〜 12秒 を継ぎ目なく再生"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 295 185 L 333 185" tone="sky" prefix="ch2l" />

                    <DiagNode
                        x={605}
                        y={136}
                        w={230}
                        h={98}
                        title="3周目以降 ＋ 番犬監視"
                        subtitle="watchIntroProgress"
                        lines={["シーク失敗でもイントロが無いだけ", "万が一止まれば 5秒 へ戻す"]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 565 185 L 603 185" tone="emerald" prefix="ch2l" />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/WallpaperLoopBuilder.swift"
                    title="本番再生と編集プレビューを1関数に統合し、初回コピーだけをシークする"
                    kindLabel="実コード抜粋"
                    code={`let looper = AVPlayerLooper(player: player, templateItem: item, timeRange: range)
if playsIntro, let introStart = introSeekSeconds(
    trimStart: trimStart, trimEnd: trimEnd, loopStart: loopStart
) {
    beginIntroPass(
        looper: looper, player: player,
        introStart: introStart, loopStart: range.start, context: context
    )
}
// readyToPlay を待ってから1回だけ player.seek(to: introStart) を呼ぶ`}
                    annotations={[
                        {
                            label: "1行目 (timeRange)",
                            text: "ループ本体（例: 5秒〜12秒）だけを AVPlayerLooper に渡します。2周目以降の継ぎ目処理は Apple 側の実装が完璧に面倒を見てくれます。",
                        },
                        {
                            label: "2〜9行目 (beginIntroPass)",
                            text: "最初のコピーが再生可能な状態（readyToPlay）になった瞬間に、1回だけ冒頭の 2秒（trimStart）へ巻き戻します。もし間に合わなくても「イントロが流れないだけ」で、ループ自体が止まることはありません。",
                        },
                        {
                            label: "共通化の理由",
                            text: "同じループ構築コードを「デスクトップ本番」と「トリム編集画面」の2か所に書いて片方だけ直し忘れた過去があるため、この1ファイルに一本化されています。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lightweight-proxy">3. 重い4K動画を事前に軽くするキャッシュ</h2>
                <p>
                    「軽量モード」をオンにしたりバッテリー駆動で「負荷軽減」が働いたりしたとき、すでに手元にある
                    4K/60fps の動画をそのまま流し続けると、 ハードウェアの映像読み込み負担が重くなります。実は{" "}
                    <CodeBadge>AVPlayerItem.preferredPeakBitRate</CodeBadge> （通信動画の画質上限を伝える設定）は
                    <strong>ローカルの動画ファイルにはほとんど効かない</strong>
                    ため、実際に軽い別動画（プロキシ）をバックグラウンドで作って差し替える必要があります。
                </p>

                <DiagramCard
                    id="fig-2-3"
                    number="図 2-3"
                    title="LightweightProxyCache のキャッシュ判定と再生への合流フロー"
                    caption="元ファイルがすでに十分軽ければ変換せず使い、大きい場合はキャッシュ再利用か新規変換を経てプレイヤーへ渡します。"
                    viewBox="0 0 920 280"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch2c" />
                    <DiagNode
                        x={16}
                        y={88}
                        w={165}
                        h={100}
                        title="1. 元動画と条件を確認"
                        subtitle="SourceValidityCheck"
                        lines={["サイズと更新日時を確認", "既に 1280px & ≤30fps ?"]}
                        tone="slate"
                    />

                    <DiagArrow
                        d="M 181 110 L 270 62"
                        tone="emerald"
                        prefix="ch2c"
                        label="十分軽い"
                        labelX={224}
                        labelY={74}
                    />
                    <DiagArrow
                        d="M 181 138 L 270 138"
                        tone="sky"
                        prefix="ch2c"
                        label="キャッシュ有"
                        labelX={226}
                        labelY={122}
                    />
                    <DiagArrow
                        d="M 181 166 L 270 218"
                        tone="amber"
                        prefix="ch2c"
                        label="未作成"
                        labelX={224}
                        labelY={204}
                    />

                    <DiagNode
                        x={272}
                        y={22}
                        w={230}
                        h={72}
                        title="2a. 元動画をそのまま使う"
                        subtitle="Passthrough（変換ゼロ）"
                        lines={["余計な画質劣化や容量消費なし"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={272}
                        y={104}
                        w={230}
                        h={70}
                        title="2b. 変換済みキャッシュを再利用"
                        subtitle="cachedProxyURL(for: path)"
                        lines={["前回作った軽量動画を即ロード"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={272}
                        y={184}
                        w={230}
                        h={78}
                        title="2c. バックグラウンドで新規変換"
                        subtitle="AVAssetExportSession"
                        lines={["長辺 1280px・30fps へ書き出し", "HDR 動画は HDR のまま維持"]}
                        tone="amber"
                    />

                    <DiagArrow d="M 502 223 L 536 156" tone="amber" prefix="ch2c" />
                    <DiagArrow d="M 502 139 L 536 139" tone="sky" prefix="ch2c" />
                    <DiagArrow d="M 502 58 L 732 100" tone="emerald" prefix="ch2c" />

                    <DiagNode
                        x={538}
                        y={88}
                        w={165}
                        h={112}
                        title="3. LRU 容量管理"
                        subtitle="maxDiskBytes = 2 GB"
                        lines={["古いものから削除", "metadataVersion = 4", "仕様変更時は自動一掃"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 703 144 L 732 144" tone="sky" prefix="ch2c" />
                    <DiagNode
                        x={734}
                        y={74}
                        w={168}
                        h={130}
                        title="4. 差し替え再生"
                        subtitle="元の再生位置へシーク"
                        lines={["トリム区間内に丸めて", "今の続きから再生", "（止まらず切替）"]}
                        tone="sky"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="animated-images-and-hdr">4. アニメーション画像変換（GIF/APNG/WebP）と HDR 保護</h2>
                <p>
                    動画ファイルだけでなく、GIF・APNG・アニメーション WebP や HDR 動画も同じ{" "}
                    <CodeBadge>PlayerView</CodeBadge>{" "}
                    パイプラインで破綻なく流せるよう、取り込みと再エンコードの入口に2つの仕組みを置いています。
                </p>
                <ul>
                    <li>
                        <strong>
                            アニメーション画像の MP4 事前変換 (<CodeBadge>AnimatedImageTranscoder.swift</CodeBadge>):
                        </strong>{" "}
                        GIF / APNG / アニメ WebP を <CodeBadge>ImageIO</CodeBadge> でデコードし、まず
                        HEVC（書き出し失敗時は H.264 へ自動フォールバック）の MP4
                        へ変換します。エンコーダ保護のため長辺は最大 <CodeBadge>3840px</CodeBadge>{" "}
                        に抑え、1秒未満の短いアニメで <CodeBadge>AVPlayerLooper</CodeBadge> が高速回転しないよう最低{" "}
                        <CodeBadge>2.0秒</CodeBadge>（静止画は <CodeBadge>4.0秒</CodeBadge>
                        ）まで繰り返し延長してから書き出します。
                    </li>
                    <li>
                        <strong>
                            HDR 動画の 10-bit 維持 (<CodeBadge>HDRVideo.swift</CodeBadge>):
                        </strong>{" "}
                        通常の H.264 プリセットで再エンコードすると PQ / HLG の広色域・高輝度情報が 8-bit BT.709
                        へ落ちてしまいます。そのため <CodeBadge>.containsHDRVideo</CodeBadge>{" "}
                        トラックを検知したときは自動で <CodeBadge>AVAssetExportPresetHEVCHighestQuality</CodeBadge>{" "}
                        に切り替え、10-bit のまま軽量化やトリム書き出しを行います。
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="web-wallpaper-bridge">5. Web 壁紙プレイヤーと操作・曲情報・音声のブリッジ</h2>
                <p>
                    実験的機能の Web 壁紙は <CodeBadge>WebPlayerView.swift</CodeBadge>（<CodeBadge>WKWebView</CodeBadge>
                    ）で動き、 ローカル HTML フォルダ（<CodeBadge>LocalWebHostScript.swift</CodeBadge>）や YouTube /
                    Vimeo の埋め込み URL（<CodeBadge>WebWallpaperURLResolver.swift</CodeBadge>）を表示できます。
                    ただページを貼るだけでは「クリックできない」「音楽に反応しない」ため、OS 側とページ内 JS
                    を結ぶ3本のブリッジを備えています。
                </p>

                <DiagramCard
                    id="fig-2-4"
                    number="図 2-4"
                    title="WebPlayerView と 3 つの OS ブリッジ（クリック転送・曲情報・システム音声）"
                    caption="壁紙ウィンドウはクリック透過のまま、アクセシビリティ・Apple Event・ScreenCaptureKit で集めた情報をページ内の JS へ流し込みます。"
                    viewBox="0 0 900 280"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch2w" />
                    <DiagGroup x={20} y={20} w={280} h={240} label="macOS 側センサー・権限" tone="slate" />
                    <DiagNode
                        x={38}
                        y={48}
                        w={244}
                        h={58}
                        title="デスクトップ入力（アクセシビリティ）"
                        subtitle="クリック・移動・ホイールを監視"
                        tone="sky"
                    />
                    <DiagNode
                        x={38}
                        y={118}
                        w={244}
                        h={58}
                        title="Music / Spotify（Apple Event）"
                        subtitle="WebNowPlayingReader"
                        tone="amber"
                    />
                    <DiagNode
                        x={38}
                        y={188}
                        w={244}
                        h={58}
                        title="システム音声（ScreenCaptureKit）"
                        subtitle="48kHz ステレオ・映像 2×2px 最小設定"
                        tone="emerald"
                    />

                    <DiagGroup x={344} y={20} w={250} h={240} label="変換・注入ブリッジ (Swift)" tone="indigo" />
                    <DiagNode
                        x={362}
                        y={48}
                        w={214}
                        h={58}
                        title="座標変換＆合成イベント"
                        subtitle="window.__liveWallpaperPointer"
                        tone="sky"
                    />
                    <DiagNode
                        x={362}
                        y={118}
                        w={214}
                        h={58}
                        title="曲情報＋ジャケット配色"
                        subtitle="アートワークキャッシュ＆色抽出"
                        tone="amber"
                    />
                    <DiagNode
                        x={362}
                        y={188}
                        w={214}
                        h={58}
                        title="Bluestein FFT 解析"
                        subtitle="左右各 64 バンド (計 128)"
                        tone="emerald"
                    />

                    <DiagGroup x={638} y={20} w={242} h={240} label="Web 壁紙 (WKWebView)" tone="violet" />
                    <DiagNode
                        x={656}
                        y={68}
                        w={206}
                        h={144}
                        title="HTML / Canvas / WebGL"
                        subtitle="WebPlayerView.swift"
                        lines={[
                            "・PointerEvent / MouseEvent 受信",
                            "・range スライダーは値直接更新",
                            "・再生中の曲名 / ジャケット表示",
                            "・音声ビジュアライザ描画",
                        ]}
                        tone="violet"
                    />

                    <DiagArrow d="M 282 77 L 360 77" tone="sky" prefix="ch2w" />
                    <DiagArrow d="M 282 147 L 360 147" tone="amber" prefix="ch2w" />
                    <DiagArrow d="M 282 217 L 360 217" tone="emerald" prefix="ch2w" />
                    <DiagArrow d="M 576 77 L 654 114" tone="sky" prefix="ch2w" />
                    <DiagArrow d="M 576 147 L 654 140" tone="amber" prefix="ch2w" />
                    <DiagArrow d="M 576 217 L 654 176" tone="emerald" prefix="ch2w" />
                </DiagramCard>

                <p>
                    特にクリック転送は工夫が要ります。壁紙ウィンドウ自体は{" "}
                    <CodeBadge>ignoresMouseEvents = true</CodeBadge> でクリックを素通りさせるため、
                    デスクトップ上で起きたマウス操作をページ内へ注入した <CodeBadge>pointerForwardScript</CodeBadge>{" "}
                    経由で合成 <CodeBadge>PointerEvent</CodeBadge> / <CodeBadge>MouseEvent</CodeBadge>（
                    <CodeBadge>movementX/Y</CodeBadge> 付き）としてリプレイします。合成イベントでは動かない{" "}
                    <CodeBadge>input[type=range]</CodeBadge> は座標から値を直接計算して <CodeBadge>input</CodeBadge> /{" "}
                    <CodeBadge>change</CodeBadge> を発火させ、ホイールはスクロール可能な親要素を辿って{" "}
                    <CodeBadge>scrollBy</CodeBadge> を呼びます。
                </p>
                <p>
                    また <CodeBadge>WebSystemAudioCapture.swift</CodeBadge> は、ScreenCaptureKit
                    が音声のみのキャプチャでもディスプレイフィルタを要求する仕様に合わせ、映像を{" "}
                    <CodeBadge>2×2px・1fps</CodeBadge> の最小設定かつ自アプリ音声を除外（
                    <CodeBadge>excludesCurrentProcessAudio = true</CodeBadge>）して 48kHz
                    ステレオ音声だけを取り込みます。
                </p>
            </section>
        </BookLayout>
    );
}
