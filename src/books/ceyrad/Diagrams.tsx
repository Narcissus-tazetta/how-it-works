import { DiagArrow, DiagDefs, DiagNode, DiagramCard } from "../../components/Diagram";
import { useLocale } from "../../i18n/LocaleContext";

export function CeyradArchitectureMap() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-0-1"
            number={ja ? "図 0-1" : "Fig. 0-1"}
            title={ja ? "Ceyrad の全体アーキテクチャ" : "Ceyrad System Architecture"}
            caption={
                ja
                    ? "プレイヤーの起動・再生イベントだけで動き出し、休止時はソケットもタイマーもすべて手放します。"
                    : "Pipeline wakes strictly on app lifecycle and playback events, releasing all sockets and timers when idle."
            }
            interactiveHint={ja ? "箱をクリックで章へ移動" : "Click a block to open chapter"}
            hasInteractiveNodes
            viewBox="0 0 720 332"
            minWidth={580}
        >
            <DiagDefs prefix="cy-map" />
            <DiagNode
                x={20}
                y={22}
                w={215}
                h={74}
                title="AppLifecycleWatcher"
                subtitle={ja ? "NSWorkspace / SMTC 起動監視" : "NSWorkspace / SMTC launch"}
                tone="indigo"
                to="/books/ceyrad/overview"
            />
            <DiagNode
                x={252}
                y={22}
                w={216}
                h={74}
                title="Apple Music"
                subtitle={ja ? "playerInfo 通知 + 生 Apple Event" : "playerInfo + raw Apple Event"}
                tone="rose"
                to="/books/ceyrad/apple-events-and-memory"
            />
            <DiagNode
                x={485}
                y={22}
                w={215}
                h={74}
                title="YouTube Music"
                subtitle={ja ? "perl MediaRemote + タブ照合" : "perl MediaRemote + tab check"}
                tone="amber"
                to="/books/ceyrad/extensionless-youtube-music"
            />

            <DiagNode
                x={210}
                y={132}
                w={300}
                h={72}
                title="SourceSelector & MusicState"
                subtitle={ja ? "純関数での再生元選択・goDormant 休止" : "Pure source selection & goDormant()"}
                tone="sky"
                to="/books/ceyrad/overview"
            />

            <DiagNode
                x={20}
                y={240}
                w={215}
                h={74}
                title={ja ? "カタログ照会（3値）" : "3-State Catalog Lookup"}
                subtitle="found / missing / failed"
                tone="emerald"
                to="/books/ceyrad/extensionless-youtube-music"
            />
            <DiagNode
                x={252}
                y={240}
                w={216}
                h={74}
                title="ActivityBuilder"
                subtitle={ja ? "0.8秒デバウンス + 共有ベクタ" : "0.8s debounce + shared spec"}
                tone="violet"
                to="/books/ceyrad/discord-ipc-and-parity"
            />
            <DiagNode
                x={485}
                y={240}
                w={215}
                h={74}
                title="DiscordRPCClient"
                subtitle="discord-ipc-0..9 / Named Pipe"
                tone="indigo"
                to="/books/ceyrad/discord-ipc-and-parity"
            />

            <DiagArrow d="M 127 96 V 114 H 265 V 130" tone="indigo" prefix="cy-map" />
            <DiagArrow d="M 360 96 V 130" tone="rose" prefix="cy-map" />
            <DiagArrow d="M 592 96 V 114 H 455 V 130" tone="amber" prefix="cy-map" />
            <DiagArrow d="M 265 204 V 222 H 127 V 238" tone="emerald" prefix="cy-map" />
            <DiagArrow d="M 360 204 V 238" tone="sky" prefix="cy-map" />
            <DiagArrow d="M 235 277 H 250" tone="emerald" prefix="cy-map" />
            <DiagArrow d="M 468 277 H 483" tone="violet" prefix="cy-map" />
        </DiagramCard>
    );
}

export function AppleEventsMemoryDiagram() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-1-1"
            number={ja ? "図 1-1" : "Fig. 1-1"}
            title={
                ja
                    ? "位置補完の2経路と常駐メモリの差"
                    : "Two ways to query playback position and their memory footprint"
            }
            caption={
                ja
                    ? "現行は分散通知と生の Apple Event（core/getd）だけを使い、AppleScript ランタイムの読み込みと FileIDMap の蓄積を避けます。"
                    : "Using raw Apple Events (core/getd) avoids loading the AppleScript runtime and accumulating CarbonCore FileIDMap entries."
            }
            viewBox="0 0 720 248"
            minWidth={580}
        >
            <DiagDefs prefix="cy-ae" />
            <DiagNode
                x={20}
                y={84}
                w={165}
                h={80}
                title="Music.app"
                subtitle="com.apple.Music"
                lines={[ja ? "再生・一時停止・シーク" : "Play, pause, seek"]}
                tone="rose"
            />

            <DiagNode
                x={225}
                y={22}
                w={225}
                h={86}
                title={ja ? "playerInfo 分散通知" : "playerInfo Notification"}
                subtitle="DistributedNotificationCenter"
                lines={[
                    ja ? "曲名・長さ・状態が届く" : "Delivers title, length, state",
                    ja ? "※再生位置（秒）は入らない" : "*Lacks playback position",
                ]}
                tone="sky"
            />
            <DiagNode
                x={485}
                y={22}
                w={215}
                h={86}
                title="MusicAppleEvents"
                subtitle="core/getd ('pPos')"
                lines={[
                    ja ? "通知時だけ秒数を1発取得" : "Queries seconds on event only",
                    ja ? "常駐 14 MB / FileIDMap 0個" : "14 MB footprint / 0 FileIDMap",
                ]}
                tone="emerald"
            />

            <DiagNode
                x={225}
                y={140}
                w={225}
                h={86}
                title={ja ? "旧: NSAppleScript" : "Old: NSAppleScript"}
                subtitle="player position"
                lines={[
                    ja ? "初回で実行環境を読込 (+11 MB)" : "Loads AS runtime (+11 MB)",
                    ja ? "ヒープ 1.2 MB → 15 MB" : "Heap jumps 1.2 MB → 15 MB",
                ]}
                tone="slate"
            />
            <DiagNode
                x={485}
                y={140}
                w={215}
                h={86}
                title="CarbonCore FSMount"
                subtitle="_VolumeObserver..."
                lines={[
                    ja ? "ディスク変化ごとに約10 KB残留" : "~10 KB retained per disk event",
                    ja ? "5日間で FileIDMap 2→240個" : "FileIDMap 2 → 240 in 5 days",
                ]}
                tone="amber"
            />

            <DiagArrow d="M 185 106 H 205 V 65 H 223" tone="sky" prefix="cy-ae" />
            <DiagArrow d="M 450 65 H 483" tone="emerald" prefix="cy-ae" />
            <DiagArrow d="M 185 142 H 205 V 183 H 223" tone="slate" dashed prefix="cy-ae" />
            <DiagArrow d="M 450 183 H 483" tone="amber" dashed prefix="cy-ae" />
        </DiagramCard>
    );
}

export function YouTubeMusicPipelineDiagram() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-2-1"
            number={ja ? "図 2-1" : "Fig. 2-1"}
            title={
                ja ? "拡張機能なしの YouTube Music 検知パイプライン" : "Extensionless YouTube Music detection pipeline"
            }
            caption={
                ja
                    ? "MediaRemote のストリーム出力とブラウザのタブ一覧を突き合わせ、通常の YouTube 動画を除外します。"
                    : "Cross-checks MediaRemote stream events against browser tabs to exclude regular YouTube videos."
            }
            viewBox="0 0 720 250"
            minWidth={580}
        >
            <DiagDefs prefix="cy-yt" />
            <DiagNode
                x={20}
                y={22}
                w={210}
                h={84}
                title="/usr/bin/perl + Adapter"
                subtitle="NowPlayingAdapter"
                lines={[
                    ja ? "MediaRemote を JSON 行で受信" : "Streams MediaRemote JSON",
                    "--no-artwork --debounce=300",
                ]}
                tone="amber"
            />
            <DiagNode
                x={20}
                y={142}
                w={210}
                h={86}
                title="BrowserTabs / FirefoxSession"
                subtitle={ja ? "新曲が来たときだけ実行" : "Runs only on track change"}
                lines={["Chromium / Safari: AppleScript", "Firefox: recovery.jsonlz4 (LZ4)"]}
                tone="sky"
            />

            <DiagNode
                x={268}
                y={80}
                w={205}
                h={90}
                title="isYouTubeMusic"
                subtitle="YouTubeMusic.swift"
                lines={[
                    ja ? "1. album あり + YTM タブあり" : "1. Has album + YTM tab open",
                    ja ? "2. タブ題名が「曲名 | YTM」" : "2. Tab title matches track",
                ]}
                tone="indigo"
            />

            <DiagNode
                x={510}
                y={26}
                w={190}
                h={78}
                title={ja ? "2.5秒の消去猶予" : "2.5s Loss Grace"}
                subtitle="youtubeLossGrace"
                lines={[ja ? "曲替わりの点滅を抑止" : "Prevents track-gap flicker"]}
                tone="violet"
            />
            <DiagNode
                x={510}
                y={144}
                w={190}
                h={82}
                title={ja ? "4秒×最大8回の再読込" : "4s × 8 Tab Retries"}
                subtitle="tabsMayBeStale (Firefox)"
                lines={[ja ? "約15秒遅延のファイル追従待ち" : "Waits for ~15s session flush"]}
                tone="emerald"
            />

            <DiagArrow d="M 230 64 H 250 V 110 H 266" tone="amber" prefix="cy-yt" />
            <DiagArrow d="M 230 185 H 250 V 140 H 266" tone="sky" prefix="cy-yt" />
            <DiagArrow d="M 473 110 H 492 V 65 H 508" tone="violet" prefix="cy-yt" />
            <DiagArrow d="M 473 140 H 492 V 185 H 508" tone="emerald" prefix="cy-yt" />
        </DiagramCard>
    );
}

export function CatalogFallbackDiagram() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-2-2"
            number={ja ? "図 2-2" : "Fig. 2-2"}
            title={
                ja ? "アートワークの3段フォールバックと3値の結果" : "Three-tier artwork fallback and tri-state outcomes"
            }
            caption={
                ja
                    ? "「カタログに無い（確定）」と「通信失敗（未確定）」を分け、一時的なオフラインで画像を永久に失わないようにします。"
                    : "Separating definitive 'missing' from transient 'failed' prevents brief offline drops from caching permanent blank art."
            }
            viewBox="0 0 720 244"
            minWidth={580}
        >
            <DiagDefs prefix="cy-cat" />
            <DiagNode
                x={20}
                y={22}
                w={210}
                h={78}
                title="1. YouTubeMusicSearch"
                subtitle="WEB_REMIX (songsFilter)"
                lines={[ja ? "ジャケット原寸 + 曲 URL" : "544px square art + song URL"]}
                tone="rose"
            />
            <DiagNode
                x={255}
                y={22}
                w={210}
                h={78}
                title="2. ITunesSearchClient"
                subtitle={ja ? "地域 → US → JP ストア" : "Local → US → JP storefronts"}
                lines={[ja ? "512px 画像のみ借用（最低3秒間隔）" : "512px art only (3s rate limit)"]}
                tone="sky"
            />
            <DiagNode
                x={490}
                y={22}
                w={210}
                h={78}
                title="3. mqdefault.jpg"
                subtitle="i.ytimg.com/vi/<id>"
                lines={[ja ? "320×180・黒帯なし・全動画に存在" : "320×180, borderless, universal"]}
                tone="amber"
            />

            <DiagNode
                x={20}
                y={142}
                w={210}
                h={80}
                title="CatalogOutcome.found"
                subtitle={ja ? "LRU 300件に保存" : "Cached in 300-entry LRU"}
                lines={[ja ? "解決後、表示中なら再送" : "Re-pushes rich presence"]}
                tone="emerald"
            />
            <DiagNode
                x={255}
                y={142}
                w={210}
                h={80}
                title="CatalogOutcome.missing"
                subtitle={ja ? "ローカル曲など（確定）" : "Definitive negative answer"}
                lines={[ja ? "不在もキャッシュし再検索抑止" : "Negative-cached; no retries"]}
                tone="slate"
            />
            <DiagNode
                x={490}
                y={142}
                w={210}
                h={80}
                title="CatalogOutcome.failed"
                subtitle={ja ? "回線断・タイムアウト" : "Offline or decode failure"}
                lines={[ja ? "保存せず15秒後に再試行" : "Uncached; retried after 15s"]}
                tone="indigo"
            />

            <DiagArrow d="M 230 61 H 253" tone="rose" prefix="cy-cat" />
            <DiagArrow d="M 465 61 H 488" tone="sky" prefix="cy-cat" />
            <DiagArrow d="M 125 100 V 140" tone="emerald" prefix="cy-cat" />
            <DiagArrow d="M 360 100 V 140" tone="slate" prefix="cy-cat" />
            <DiagArrow d="M 595 100 V 140" tone="indigo" prefix="cy-cat" />
        </DiagramCard>
    );
}

export function DiscordIpcFlowDiagram() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-3-1"
            number={ja ? "図 3-1" : "Fig. 3-1"}
            title={ja ? "Client ID の切り替えと重複送信の抑止" : "Client ID switching and duplicate suppression"}
            caption={
                ja
                    ? "Discord の表示名は Client ID ごとに決まるため、再生元が変わると接続を張り直し、LastSent を必ず白紙に戻します。"
                    : "Because Discord ties the app title to the Client ID, source switches reconnect the socket and reset LastSent."
            }
            viewBox="0 0 720 236"
            minWidth={580}
        >
            <DiagDefs prefix="cy-ipc" />
            <DiagNode
                x={20}
                y={22}
                w={210}
                h={78}
                title="SourceSelector.select"
                subtitle={ja ? "再生中 > playingSince 順" : "Playing > newer playingSince"}
                lines={[ja ? "Apple Music か YTM を決定" : "Picks active MusicSource"]}
                tone="sky"
            />
            <DiagNode
                x={255}
                y={22}
                w={210}
                h={78}
                title="Debouncer + isEquivalent"
                subtitle={ja ? "0.8秒窓・±2,000 ms 許容" : "0.8s window, ±2,000 ms drift"}
                lines={[ja ? "20秒5回のレート制限を保護" : "Protects ~5/20s RPC limit"]}
                tone="violet"
            />
            <DiagNode
                x={490}
                y={22}
                w={210}
                h={78}
                title="Discord IPC / Pipe"
                subtitle="op:0 Handshake → op:1"
                lines={["type: 2 (Listening)"]}
                tone="indigo"
            />

            <DiagNode
                x={75}
                y={136}
                w={265}
                h={78}
                title="switchConnection()"
                subtitle="connectedSource != wanted"
                lines={[ja ? "古い表示を消して切断し、新 ID で即接続" : "Clears old presence & reconnects"]}
                tone="amber"
            />
            <DiagNode
                x={380}
                y={136}
                w={265}
                h={78}
                title="LastSent = .nothing"
                subtitle={ja ? "接続・切断の瞬間に忘れる" : "Cleared on connect & disconnect"}
                lines={[ja ? "再接続1発目の「前回と同じ」誤判定を防ぐ" : "Prevents dropping first packet"]}
                tone="emerald"
            />

            <DiagArrow d="M 230 61 H 253" tone="sky" prefix="cy-ipc" />
            <DiagArrow d="M 465 61 H 488" tone="violet" prefix="cy-ipc" />
            <DiagArrow d="M 125 100 V 134" tone="amber" prefix="cy-ipc" />
            <DiagArrow d="M 595 100 V 134" tone="emerald" prefix="cy-ipc" />
        </DiagramCard>
    );
}

export function SharedVectorsParityDiagram() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-3-2"
            number={ja ? "図 3-2" : "Fig. 3-2"}
            title={
                ja
                    ? "Swift と Rust の乖離を CI で落とす共有ベクタ"
                    : "Shared JSON vectors enforcing Swift and Rust parity in CI"
            }
            caption={
                ja
                    ? "入力と期待出力の JSON を1箇所に置き、両 OS のテストから同じファイルを読みます。"
                    : "Both test suites assert against the exact same JSON fixtures so behavioral drift fails CI immediately."
            }
            viewBox="0 0 720 220"
            minWidth={580}
        >
            <DiagDefs prefix="cy-spec" />
            <DiagNode
                x={190}
                y={20}
                w={340}
                h={76}
                title="spec/*.json"
                subtitle="activity / youtube_music / search / advertisement"
                lines={[ja ? "単一の入力・期待 JSON ベクタ" : "Single source of truth for inputs & outputs"]}
                tone="amber"
            />
            <DiagNode
                x={35}
                y={128}
                w={290}
                h={74}
                title="macOS (Swift)"
                subtitle="Tests/CeyradTests/*VectorTests.swift"
                lines={["ActivityBuilder / Text.truncate"]}
                tone="sky"
            />
            <DiagNode
                x={395}
                y={128}
                w={290}
                h={74}
                title="Windows (Rust)"
                subtitle="windows/tests/*vector_tests.rs"
                lines={["core::activity_builder / text::truncate"]}
                tone="emerald"
            />

            <DiagArrow d="M 280 96 V 112 H 180 V 126" tone="sky" prefix="cy-spec" />
            <DiagArrow d="M 440 96 V 112 H 540 V 126" tone="emerald" prefix="cy-spec" />
        </DiagramCard>
    );
}
