import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH04_TOC: ChapterTocItem[] = [
    { id: "state-machine", title: "1. 省電力の完全ステートマシン（5秒後 vs 15秒後の違い）" },
    { id: "event-sources", title: "2. 止めるきっかけを集める 4 つのセンサー" },
    { id: "real-measurements", title: "3. 実測で分かったこと＆「黒画面バグ」の解剖" },
];

export function Ch04PowerStateMachine() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "power-state-machine")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH04_TOC}>
            <section>
                <h2 id="state-machine">1. 省電力の完全ステートマシン（5秒後 vs 15秒後の違い）</h2>
                <IntuitionBox>
                    <p>
                        動く壁紙で一番避けたいのは「裏でずっと電気を食い続けること」と「デスクトップに戻った瞬間に画面が真っ黒になること」の2つです。
                        LiveWallpaper は<strong>静止画への一瞬の貼り替え（浅い停止）</strong>と、
                        <strong>動画プレイヤー自体の解放（ディープサスペンド）</strong>の
                        2段階を用意することで、省電力と即時復帰を両立しています。
                    </p>
                </IntuitionBox>

                <p>
                    たとえば全画面ブラウザを開いて壁紙が隠れたとき、<strong>5秒後にブラウザを閉じれば</strong>
                    浅い停止から約 <strong>7 ms</strong> で即座に再生が戻ります。一方、そのまま
                    <strong>15秒以上作業を続けてから閉じた場合</strong>は 10秒の時点で動画デコーダと映像用メモリ（
                    <CodeBadge>IOSurface</CodeBadge>＝GPU
                    と画面表示の間で映像フレームを受け渡す専用メモリ領域）がすでに解放されているため、
                    最後の静止画を見せ続けたまま裏でプレイヤーを組み直し、約 <strong>45 ms</strong>{" "}
                    で元の再生位置から再開します。
                </p>

                <DiagramCard
                    id="fig-4-1"
                    number="図 4-1"
                    title="省電力ステートマシン：通常再生 ↔ 浅い停止 → ディープサスペンド → 再構築復帰"
                    caption="隠れるときは「0.15秒（連続イベントまとめ待ち）＋0.1秒（Space切替の一瞬の誤通知やり過ごし）」の確認を挟み、解除時は遅延ゼロで復帰へ動きます。"
                    viewBox="0 0 940 360"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch4s" />

                    <DiagNode
                        x={18}
                        y={104}
                        w={184}
                        h={118}
                        title="1. 通常再生 / 軽量再生"
                        subtitle="Live Playback"
                        lines={["AC: フル画質再生", "バッテリー軽減時: 1280px/30fps", "映像メモリ: 約 215 MB"]}
                        tone="emerald"
                    />

                    <DiagArrow
                        d="M 202 138 L 336 138"
                        tone="amber"
                        prefix="ch4s"
                        label="0.15s+0.1s 確認"
                        labelX={269}
                        labelY={122}
                    />
                    <DiagArrow
                        d="M 336 194 L 202 194"
                        tone="emerald"
                        prefix="ch4s"
                        label="5秒後露出 (~7ms)"
                        labelX={269}
                        labelY={212}
                    />

                    <DiagNode
                        x={338}
                        y={94}
                        w={224}
                        h={136}
                        title="2. 浅い停止 (フリーズ)"
                        subtitle="applyFreezeImageToAllViews"
                        lines={[
                            "最後の1枚を静止画(CGImage)貼付",
                            "view.player = nil で再生停止",
                            "現在時刻をメモリに記録",
                            "CPU 0% / GPU 0%",
                        ]}
                        tone="amber"
                    />

                    <DiagArrow
                        d="M 562 162 L 708 162"
                        tone="indigo"
                        prefix="ch4s"
                        label="10秒連続 (Web 60秒)"
                        labelX={635}
                        labelY={142}
                    />

                    <DiagNode
                        x={710}
                        y={94}
                        w={210}
                        h={136}
                        title="3. ディープサスペンド"
                        subtitle="stopAllPlayers() / deepUnload"
                        lines={[
                            "AVPlayerItem・バッファ解放",
                            "映像メモリ: 215 → 約 48 MB",
                            "静止画が残るため黒くならない",
                        ]}
                        tone="indigo"
                    />

                    {/* Deep resume path */}
                    <DiagNode
                        x={338}
                        y={268}
                        w={582}
                        h={68}
                        title="4. ディープ復帰シーケンス (15秒後に露出した場合: resumeFromDeepSuspend)"
                        subtitle="attach: false で再構築 → readyToPlay 待ち → 安全シーク → ライブ差替 (~45ms)"
                        lines={["静止画を見せたまま裏でアイテムを組み直し、記録していた再生時刻へ戻してから切り替える"]}
                        tone="sky"
                    />
                    <DiagArrow
                        d="M 815 230 L 815 266"
                        tone="sky"
                        prefix="ch4s"
                        label="被覆解除で開始"
                        labelX={868}
                        labelY={248}
                    />
                    <DiagArrow
                        d="M 338 302 L 110 302 L 110 224"
                        tone="emerald"
                        prefix="ch4s"
                        label="復帰完了"
                        labelX={224}
                        labelY={286}
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+DeepSuspend.swift"
                    title="画面が黒くならないように裏で作り直してから差し替える"
                    kindLabel="実コード抜粋"
                    code={`// 10秒連続で隠れたら静止画を残したまま重いリソースを解放
stopAllPlayers()
isDeepSuspended = true

// 復帰時: attach: false のまま裏でアイテムを再構築する
let requestedTime = lastCapturedFreezeFrameTime
reinstallPlayerItemContinuingPlayback(
    url: resolvedPlaybackURL(for: path),
    attach: false
)
isDeepResuming = true
finishDeepResume(requestedTime: requestedTime, attemptsRemaining: 40)`}
                    annotations={[
                        {
                            label: "7〜10行目 (attach: false)",
                            text: "プレイヤーの映像をすぐに画面へ繋がないのが肝です。先ほど貼った静止画（CGImage）を画面に出したまま、裏で動画ファイルを読み込み直します。",
                        },
                        {
                            label: "12行目 (attemptsRemaining: 40)",
                            text: "0.05秒ごとに最大 40 回（2秒間）再生準備の完了を待ち、万が一準備が終わらなくても永遠にフリーズしたままにならないよう安全弁を設けています。",
                        },
                        {
                            label: "6行目 (再生時刻の復元)",
                            text: "再開時は記憶していた requestedTime へシークしますが、トリム編集でカットした範囲の外だとループが壊れるため clampedResumeSeconds で必ず有効範囲内に丸めます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="event-sources">2. 止めるきっかけを集める 4 つのセンサー</h2>
                <p>
                    他のアプリが画面を覆ったかどうかを調べるために他アプリのウィンドウ座標を覗き見しようとすると、macOS
                    では「画面収録」の許可が必要になります。 LiveWallpaper は許可不要で正確に検知するため、
                    <strong>
                        OS 自身が計算してくれる自分の窓の可視状態（<code>occlusionState</code>）
                    </strong>
                    を軸に、4つのセンサーを組み合わせています。
                </p>

                <DiagramCard
                    id="fig-4-2"
                    number="図 4-2"
                    title="省電力の判定に合流する 4 つの監視ソース"
                    caption="どれか1つでも変化すると評価関数が走り、画面ごとに停止・軽減・復帰の判断を下します。"
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch4e" />
                    <DiagNode
                        x={20}
                        y={24}
                        w={240}
                        h={54}
                        title="センサー①: 窓の可視状態"
                        subtitle="NSWindow.occlusionState"
                        tone="sky"
                    />
                    <DiagNode
                        x={20}
                        y={88}
                        w={240}
                        h={54}
                        title="センサー②: 高感度覆い判定"
                        subtitle="ForegroundCoverageGeometry (≥90%)"
                        tone="amber"
                    />
                    <DiagNode
                        x={20}
                        y={152}
                        w={240}
                        h={54}
                        title="センサー③: 電源ケーブル監視"
                        subtitle="IOPSNotificationCreateRunLoopSource"
                        tone="emerald"
                    />
                    <DiagNode
                        x={20}
                        y={216}
                        w={240}
                        h={54}
                        title="センサー④: 無音検知タイマー"
                        subtitle="SceneSilence.swift (10秒無音)"
                        tone="violet"
                    />

                    <DiagArrow d="M 260 51 L 348 128" tone="sky" prefix="ch4e" />
                    <DiagArrow d="M 260 115 L 348 136" tone="amber" prefix="ch4e" />
                    <DiagArrow d="M 260 179 L 348 152" tone="emerald" prefix="ch4e" />
                    <DiagArrow d="M 260 243 L 348 164" tone="violet" prefix="ch4e" />

                    <DiagNode
                        x={350}
                        y={92}
                        w={220}
                        h={106}
                        title="状態判定センター"
                        subtitle="evaluateForegroundCoverageState"
                        lines={[
                            "除外アプリのホワイトリスト確認",
                            "バッテリー時の軽減/停止反映",
                            "隠れ開始は 0.1s 確認待ち",
                        ]}
                        tone="slate"
                    />
                    <DiagArrow d="M 570 145 L 620 145" tone="sky" prefix="ch4e" />

                    <DiagNode
                        x={622}
                        y={52}
                        w={238}
                        h={186}
                        title="画面単位で適用"
                        subtitle="applySuspensionStateToPlayers"
                        lines={[
                            "・対象ディスプレイだけフリーズ",
                            "・HDR → SDR 自動降格",
                            "  (effectiveHDRDisplay)",
                            "・無音時は Metal → 動画へ戻す",
                            "・全画面停止なら共有も解放",
                        ]}
                        tone="indigo"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+PowerPolicy.swift"
                    title="電源ケーブルを抜いた瞬間に即応する IOKit 監視と HDR 降格"
                    kindLabel="実コード抜粋"
                    code={`var effectiveLightweightMode: Bool {
    lightweightMode || (isOnBatteryPower && batteryPlaybackPolicy == .reduceLoad)
}
var effectiveHDRDisplay: Bool {
    hdrDisplayEnabled && !batteryReduceLoadActive
}
// 60秒おきのポーリングではなく、電源変更通知をメインRunLoopへ直結
let source = IOPSNotificationCreateRunLoopSource({ context in
    model.handlePowerSourceChange()
}, context)`}
                    annotations={[
                        {
                            label: "4〜6行目 (HDR→SDR降格)",
                            text: "HDR 表示はディスプレイのバックライト（EDR）を強く焚くため、バッテリー負荷軽減モードでは自動的に通常の明るさ（SDR）へ落として電力を守ります。",
                        },
                        {
                            label: "8〜10行目 (IOKit 通知)",
                            text: "1分おきに電池状態を確認する方式だとケーブルを抜いてから最大1分間フルパワーで動いてしまうため、OS の電源変化イベントに直接フックしています。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="real-measurements">3. 実測で分かったこと＆「黒画面バグ」の解剖</h2>
                <p>
                    省電力の最適化は「思い込み」で進めると効果のない箇所を削ってしまいがちです。LiveWallpaper
                    では実際に電力やメモリを計測し、外れた仮説を捨てながら設計を固めました。
                </p>

                <DiagramCard
                    id="fig-4-3"
                    number="図 4-3"
                    title="実測データで裏付けられた判断と「playOnce 終端の黒画面バグ」修正"
                    caption="解像度ではなく FPS が負荷を決めていること、そして終端停止後の復帰で起きた黒画面バグの仕組みです。"
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch4m" />
                    <DiagGroup
                        x={20}
                        y={20}
                        w={410}
                        h={240}
                        label="M5 Air 実測：何を減らすと軽くなるか？"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={48}
                        w={370}
                        h={64}
                        title="解像度 (4K → 1470px) だけではほぼ不変"
                        subtitle="WindowServer GPU 19〜26% / CPU ~42%"
                        lines={["→ 解像度より FPS (60 → 30) に比例 (13% → 8.5%)"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={40}
                        y={124}
                        w={370}
                        h={58}
                        title="音反応ライブ描画の電力差: +2.5〜+10.4W"
                        subtitle="待機 ~1.0W に対して GPU 連続描画は別次元"
                        lines={["→ 無音が 10秒続いたら動画へ戻す根拠に"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={192}
                        w={370}
                        h={54}
                        title="ディープサスペンドの効果"
                        subtitle="映像メモリ (IOSurface): 約 215 MB → 約 48 MB"
                        tone="sky"
                    />

                    <DiagGroup x={454} y={20} w={406} h={240} label="v1.5.3 で直した「復帰時黒画面バグ」" tone="rose" />
                    <DiagNode
                        x={474}
                        y={48}
                        w={366}
                        h={60}
                        title="原因: ループ OFF (.playOnce) の動画が終端で停止"
                        subtitle="最後のフレームで止まったまま覆われてフリーズ"
                        tone="rose"
                    />
                    <DiagArrow d="M 657 108 L 657 126" tone="rose" prefix="ch4m" />
                    <DiagNode
                        x={474}
                        y={128}
                        w={366}
                        h={54}
                        title="復帰時にそのまま player.play() を実行"
                        subtitle="時刻だけ終端の先へ進み、デコード 0 枚 = 真っ黒！"
                        tone="rose"
                    />
                    <DiagArrow d="M 657 182 L 657 198" tone="emerald" prefix="ch4m" />
                    <DiagNode
                        x={474}
                        y={200}
                        w={366}
                        h={48}
                        title="修正: 終端付近なら trimStart へ巻き戻してから再生"
                        subtitle="rewindSharedItemIfPlayOnceFinished (v1.5.3)"
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout variant="measurement" title="音反応シーンの無音10秒切替 (WallpaperModel+SceneSilence.swift)">
                    <p>
                        リアルタイム描画（特に複雑なパーティクルやシェーダーを含むシーン）は、静止画や通常動画に比べて数W〜最大{" "}
                        <strong>+10.4W</strong>{" "}
                        多くの電力を消費することが実測で分かりました。そのため音反応がオンの作品では、動画再生中も裏で音声スペクトルを監視し、
                        <CodeBadge>raw × scale ≥ 0.0001</CodeBadge>{" "}
                        の音を検知した瞬間にライブ描画へ切り替え、逆に最後の音から <strong>10秒</strong>{" "}
                        経過すると再び動画へ戻して消費電力を抑えています。
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
