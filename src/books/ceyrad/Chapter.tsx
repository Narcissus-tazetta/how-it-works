import { AnnotatedCode } from "../../components/AnnotatedCode";
import { BookLayout } from "../../components/BookLayout";
import { CodeBadge } from "../../components/CodeBadge";
import { Callout } from "../../components/DepthBlock";
import { CEYRAD_BOOKS } from "../../content/books";
import { useLocale } from "../../i18n/LocaleContext";
import {
    AppleEventsMemoryDiagram,
    CatalogFallbackDiagram,
    CeyradArchitectureMap,
    DiscordIpcFlowDiagram,
    SharedVectorsParityDiagram,
    YouTubeMusicPipelineDiagram,
} from "./Diagrams";

function ExampleTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
    return (
        <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <caption className="bg-slate-100 px-3 py-2 text-left font-semibold dark:bg-slate-800">
                    {caption}
                </caption>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column} scope="col" className="px-2.5 py-2 sm:px-3">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([label, ...values]) => (
                        <tr key={label} className="border-t border-slate-200 dark:border-slate-700">
                            <th scope="row" className="px-2.5 py-2 font-semibold sm:px-3">
                                {label}
                            </th>
                            {values.map((value, index) => (
                                <td key={columns[index + 1]} className="px-2.5 py-2 sm:px-3">
                                    {value}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Overview({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="dormant-by-default">
                    {ja ? "音楽を聴いていない時間のコストをゼロにする" : "Zero cost while no music is playing"}
                </h2>
                <p>
                    {ja
                        ? "メニューバーに常駐するアプリは、Mac や PC を起動してから閉じるまでずっと裏に居続けます。もし数秒おきにプレイヤーの状態をポーリングしたり、Discord とのソケットを常時繋ぎっぱなしにしたりすると、音楽を1曲も聴いていない時間にも CPU とメモリを使い続けることになります。"
                        : "A menu bar utility stays open for the entire login session. Polling a player every few seconds or holding an idle Discord IPC socket open wastes CPU wakeups and memory during all the hours no music is playing."}
                </p>
                <p>
                    {ja ? (
                        <>
                            Ceyrad
                            は「非稼働時の追加コストがゼロであること」を最優先に設計されています。定期タイマーは1つも持たず、設定ウィンドウも常駐させません。メニュー自体も開かれるたびに純粋なデータ構造（
                            <CodeBadge>MenuModel</CodeBadge> / Rust 側は <CodeBadge>core::menu_model</CodeBadge>
                            ）と状態行ビルダー（<CodeBadge>StatusLinesBuilder</CodeBadge>
                            ）からその場で組み立て、閉じた瞬間に破棄します（Windows 版も{" "}
                            <CodeBadge>tray-icon</CodeBadge> の自動表示を切ってクリック時に構築・
                            <CodeBadge>set_menu(None)</CodeBadge>{" "}
                            で解放し、カーソル通過で無限チャネルに溜まるホバーイベントも毎回ドレインします）。表示言語もグローバル状態を読まず引数{" "}
                            <CodeBadge>t(language, en, ja)</CodeBadge>{" "}
                            で渡し、「ログイン時に自動起動」のチェックも設定値ではなく毎回 OS（
                            <CodeBadge>SMAppService</CodeBadge> / <CodeBadge>HKCU\...\Run</CodeBadge>
                            ）の実状態を読むため、システム設定側から切られても表示が食い違いません。
                        </>
                    ) : (
                        <>
                            Ceyrad is built around a strict zero-idle-cost rule: no periodic polling timers, no resident
                            preferences window, and a menu tree built on demand from pure data (
                            <CodeBadge>MenuModel</CodeBadge> / <CodeBadge>StatusLinesBuilder</CodeBadge>, mirrored in
                            Rust as <CodeBadge>core::menu_model</CodeBadge>) whenever you click the icon—and destroyed
                            again on close (on Windows, disabling <CodeBadge>tray-icon</CodeBadge>’s pre-attached menu,
                            releasing via <CodeBadge>set_menu(None)</CodeBadge>, and draining unbounded cursor-hover
                            events). Display language is passed explicitly via{" "}
                            <CodeBadge>t(language, en, ja)</CodeBadge>, and “Launch at Login” reads live OS state (
                            <CodeBadge>SMAppService</CodeBadge> / <CodeBadge>HKCU\...\Run</CodeBadge>) on every open so
                            external changes never desync the checkmark.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            同時に、権限拒否や機能無効で表示が出ないときは黙って落とさず、必ずメニュー先頭のステータス行に理由（オートメーション未許可・Firefox
                            データ未許可・MediaRemote
                            拒否・広告非表示）を出して利用者が原因を切り分けられるようにしています。macOS 版は素の SPM
                            バイナリでも <CodeBadge>LSUIElement</CodeBadge> や権限説明文が効くようリンカの{" "}
                            <CodeBadge>-sectcreate __TEXT __info_plist</CodeBadge> で <CodeBadge>Info.plist</CodeBadge>{" "}
                            を埋め込み、<CodeBadge>.app</CodeBadge> バンドル化によって TCC
                            権限を起動元ターミナルではなくアプリ自身に紐づけます。自動更新も OS
                            の署名事情に合わせ、macOS 版は署名付き <CodeBadge>appcast.xml</CodeBadge>（Ed25519）による
                            Sparkle でその場更新する一方、コード署名証明書を持たない Windows
                            版は「未署名バイナリが別の未署名バイナリを裏で差し替える」挙動を避け、24時間ごとの一時スレッド確認（COM
                            アパートメントを常駐させない）で GitHub Releases のページへ案内するだけに留めています。
                        </>
                    ) : (
                        <>
                            Whenever a feature cannot run or suppresses a track, Ceyrad never fails silently: the top
                            status lines explicitly report Automation denials, Firefox file-access denials, MediaRemote
                            failures, or hidden advertisements. On macOS, <CodeBadge>Info.plist</CodeBadge> is embedded
                            directly into the binary via <CodeBadge>-sectcreate __TEXT __info_plist</CodeBadge> and
                            packaged as an <CodeBadge>.app</CodeBadge> bundle so TCC permissions bind to Ceyrad rather
                            than Terminal. Updates likewise match each OS’s signing model: macOS uses Ed25519-signed
                            Sparkle (<CodeBadge>appcast.xml</CodeBadge>) for in-place updates, whereas the unsigned
                            Windows build deliberately avoids silently swapping unsigned binaries—spawning a short-lived
                            worker thread once every 24 hours (so no COM apartment or HTTP client stays resident) only
                            to point users to a verified <CodeBadge>https://github.com/</CodeBadge> release page.
                        </>
                    )}
                </p>
            </section>

            <section>
                <h2 id="architecture-flow">
                    {ja ? "起動通知から休止（goDormant）までの1本道" : "One path from launch events to goDormant()"}
                </h2>
                <CeyradArchitectureMap />
                <ol>
                    <li>
                        {ja ? (
                            <>
                                待機中に生きているのは <CodeBadge>AppLifecycleWatcher</CodeBadge> だけです。
                                <CodeBadge>NSWorkspace</CodeBadge> のアプリ起動・終了通知を購読し、
                                <CodeBadge>com.apple.Music</CodeBadge> が起動した瞬間にだけプレイヤー通知の購読と
                                Discord IPC 接続を開始します。Discord
                                が後から起動した場合も検知してバックオフ待ちを飛ばし即接続します。
                            </>
                        ) : (
                            <>
                                While idle, only <CodeBadge>AppLifecycleWatcher</CodeBadge> is active. It listens to{" "}
                                <CodeBadge>NSWorkspace</CodeBadge> launch and termination notifications, starting player
                                observers and Discord IPC only when <CodeBadge>com.apple.Music</CodeBadge> launches—and
                                connecting immediately without waiting for backoff if Discord launches later.
                            </>
                        )}
                    </li>
                    <li>
                        {ja ? (
                            <>
                                オプトインの「ブラウザの YouTube Music 検知」をオンにしたときだけ、もう1つの入力経路（
                                <CodeBadge>NowPlayingAdapter</CodeBadge>
                                ）が加わります。2つの再生元の状態はそれぞれ独立した <CodeBadge>
                                    MusicState
                                </CodeBadge>{" "}
                                に保持され、どちらを Discord に出すかは純関数{" "}
                                <CodeBadge>SourceSelector.select</CodeBadge> が決めます。
                            </>
                        ) : (
                            <>
                                Enabling opt-in browser YouTube Music detection activates a second input path (
                                <CodeBadge>NowPlayingAdapter</CodeBadge>). Each source maintains its own{" "}
                                <CodeBadge>MusicState</CodeBadge>, and the pure function{" "}
                                <CodeBadge>SourceSelector.select</CodeBadge> decides which source owns Discord.
                            </>
                        )}
                    </li>
                    <li>
                        {ja ? (
                            <>
                                繋いでおくべき対象（<CodeBadge>connectionSource</CodeBadge>）がなくなったら、必ず{" "}
                                <CodeBadge>goDormant()</CodeBadge>{" "}
                                の1箇所を通って休止に戻ります。表示クリア送信・ソケット切断・再接続バックオフ・一時停止タイマー・0.8秒デバウンサー・送信履歴のリセットを1本の出口に集約し、「止め忘れ」が起きない構造にしています。
                            </>
                        ) : (
                            <>
                                Whenever <CodeBadge>connectionSource</CodeBadge> becomes <CodeBadge>nil</CodeBadge>,
                                execution funnels through a single <CodeBadge>goDormant()</CodeBadge> exit that clears
                                presence, closes the socket, and cancels reconnect backoffs, pause timers, debouncers,
                                and sent-activity state in one place.
                            </>
                        )}
                    </li>
                </ol>
            </section>

            <section>
                <h2 id="windows-smtc">
                    {ja ? "Windows 版 SMTC で「無関係な動画」に起きない仕組み" : "Staying asleep on Windows SMTC"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            Windows 版（Rust）では OS 標準の{" "}
                            <CodeBadge>GlobalSystemMediaTransportControlsSessionManager</CodeBadge>
                            （SMTC）を使います。ただし SMTC
                            はシステム全体のセッション一覧であり、ブラウザのプロファイルごと、さらにはゲームや動画プレイヤー、通話アプリまで同じリストに並びます。全セッションを購読してしまうと、Apple
                            Music を閉じていても誰かの動画が1フレーム進むたびにプロセスが叩き起こされます。
                        </>
                    ) : (
                        <>
                            The Windows port (Rust) uses{" "}
                            <CodeBadge>GlobalSystemMediaTransportControlsSessionManager</CodeBadge> (SMTC). Because SMTC
                            is system-wide—listing games, video players, call apps, and every browser
                            profile—subscribing to every session would wake Ceyrad whenever any video advances, even
                            with Apple Music closed.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            そこで Windows 版も認識済みの AUMID（既定は Apple Music
                            のみ、設定オン時のみ対応ブラウザを追加）だけを購読し、プレイヤー非起動時は{" "}
                            <CodeBadge>SessionsChanged</CodeBadge> 以外では一切起きません。さらに Windows 版 Apple Music
                            はシーク検知用の <CodeBadge>TimelinePropertiesChanged</CodeBadge> を再生中およそ 280 ms
                            ごとに発火し続けますが、タイムライン更新では曲名やアーティストは変わらないため、相手プロセスへの高コストな問い合わせ（
                            <CodeBadge>TryGetMediaPropertiesAsync</CodeBadge>
                            ）を呼ばず購読ごとのキャッシュを使い回します（
                            <CodeBadge>
                                MediaPropertiesChanged
                            </CodeBadge> を出し忘れるプレイヤーへの保険として曲長が{" "}
                            <CodeBadge>1.0秒</CodeBadge> 以上動いたときだけ引き直し、位置のずれが自然経過から{" "}
                            <CodeBadge>3.0秒</CodeBadge>{" "}
                            を超えたときだけシークと判定します。毎イベント走る曲同一性判定も文字列確保を避けて3フィールドを直接比較します）。
                        </>
                    ) : (
                        <>
                            Ceyrad therefore subscribes only to recognized AUMIDs (Apple Music by default, plus known
                            browsers when opted in), waking solely on <CodeBadge>SessionsChanged</CodeBadge> while
                            players are closed. Moreover, because Apple Music for Windows fires{" "}
                            <CodeBadge>TimelinePropertiesChanged</CodeBadge> roughly every 280 ms during playback,
                            timeline ticks reuse cached track strings instead of making expensive cross-process{" "}
                            <CodeBadge>TryGetMediaPropertiesAsync</CodeBadge> calls—re-querying only if reported
                            duration shifts by over <CodeBadge>1.0s</CodeBadge>, treating position jumps beyond{" "}
                            <CodeBadge>3.0s</CodeBadge> from natural playback as seeks, and comparing track fields in
                            place without string allocations.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            イベントループ全体も1本のスレッドに畳み込まれています。WinRT
                            スレッドプール上の通知ハンドラはロックを一切取らず、スナップショット側の読み取りと逆順で2つの{" "}
                            <CodeBadge>AtomicBool</CodeBadge>（<CodeBadge>metadata_dirty → dirty</CodeBadge>
                            ）を立てて取りこぼしを防ぎます。Discord の Named Pipe（
                            <CodeBadge>\\.\pipe\discord-ipc-0..9</CodeBadge>）も同期 <CodeBadge>ReadFile</CodeBadge>{" "}
                            で開くと無通信時にカーネル内でブロックしてタイマーやデバウンスを走らせられなくなるため、
                            <CodeBadge>FILE_FLAG_OVERLAPPED</CodeBadge> で非同期読み取りを発行し、
                            <CodeBadge>MsgWaitForMultipleObjects</CodeBadge> で「パイプ受信・SMTC
                            の起床イベント・次のタイマー期限・Win32
                            ウィンドウメッセージ」を1つの待機で同時に待ち受けます。またタイムアウトを持たない WinRT
                            非同期操作でプレイヤーが固まってもアプリ全体が巻き添えで凍らないよう、すべての待機に独自の{" "}
                            <CodeBadge>join_with_timeout</CodeBadge>（メタデータ取得 1秒・初期接続
                            5秒）を噛ませて超過時は <CodeBadge>Cancel()</CodeBadge> で切り離します。
                        </>
                    ) : (
                        <>
                            The entire Windows orchestrator runs on one thread backed by a single kernel wait. WinRT
                            pool callbacks remain lock-free—storing <CodeBadge>metadata_dirty</CodeBadge> then{" "}
                            <CodeBadge>dirty</CodeBadge> in reverse order to snapshot reads so interleaved updates never
                            drop—while Discord’s Named Pipe (<CodeBadge>\\.\pipe\discord-ipc-0..9</CodeBadge>) uses{" "}
                            <CodeBadge>FILE_FLAG_OVERLAPPED</CodeBadge> so{" "}
                            <CodeBadge>MsgWaitForMultipleObjects</CodeBadge> can wait on pipe I/O, SMTC wakeups, the
                            next timer deadline, and Win32 tray messages together. Because WinRT async operations lack
                            built-in deadlines, every cross-process call is wrapped in a custom{" "}
                            <CodeBadge>join_with_timeout</CodeBadge> (1s for media properties, 5s for session startup)
                            that invokes <CodeBadge>Cancel()</CodeBadge> rather than letting a hung player freeze the
                            tray icon.
                        </>
                    )}
                </p>
            </section>
        </>
    );
}

function AppleEventsAndMemory({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="missing-position">
                    {ja ? "分散通知に欠けている「いま何秒目か」" : "What the distributed notification leaves out"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            macOS の Music.app は、再生・一時停止・曲替わり・シークのたびに{" "}
                            <CodeBadge>DistributedNotificationCenter</CodeBadge> へ{" "}
                            <CodeBadge>com.apple.Music.playerInfo</CodeBadge>{" "}
                            を流します。これを購読すればポーリングなしで曲名・アーティスト・アルバム・曲の長さ（ms）・再生状態を受け取れますが、進捗バーを描くのに不可欠な
                            <strong>現在の再生位置（秒）だけが含まれていません</strong>。
                        </>
                    ) : (
                        <>
                            On macOS, Music.app broadcasts <CodeBadge>com.apple.Music.playerInfo</CodeBadge> via{" "}
                            <CodeBadge>DistributedNotificationCenter</CodeBadge> on play, pause, track change, and seek.
                            Its payload includes title, artist, album, total duration, and player state—but{" "}
                            <strong>omits the current playback position</strong> needed for Discord’s progress bar.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            そのため Ceyrad
                            は、通知が発火した瞬間（再生中の進捗バー計算に加え、一時停止時も「どこで止めたか」を表示するため）と、すでに再生中の
                            Music に対して後から Ceyrad を起動した初回だけ、Music.app
                            に再生位置を問い合わせます。位置なしの通知で先に送信予約が入っても、補完が{" "}
                            <CodeBadge>0.8秒</CodeBadge> のデバウンス窓内に返れば送信は1回にまとまります。また起動直後の
                            Music.app
                            がスクリプティングにまだ応答しない場合や、初回のオートメーション許可ダイアログ待ちに備え、初期状態の取得だけは指数バックオフ（
                            <CodeBadge>2s → 4s → 8s → 16s → 32s</CodeBadge>
                            、計約1分で打ち切り）で再試行します。取得した秒数には取得時刻{" "}
                            <CodeBadge>positionSampledAt</CodeBadge>{" "}
                            を記録しておき、後からボタン設定の変更などで同じ曲の Activity
                            を再送するときは経過秒数を足して現在位置を推定し、進捗バーが巻き戻って見えるのを防ぎます。
                        </>
                    ) : (
                        <>
                            Ceyrad queries Music.app for <CodeBadge>playerPosition</CodeBadge> only when a notification
                            fires (both on play and on pause, so paused cards can show the exact stop timestamp) plus an
                            initial state fetch at startup. If the position arrives within the{" "}
                            <CodeBadge>0.8s</CodeBadge> debounce window, both updates coalesce into a single RPC send;
                            the startup fetch retries with exponential backoff (
                            <CodeBadge>2s → 4s → 8s → 16s → 32s</CodeBadge>, stopping after ~1 minute) in case Music.app
                            is still warming up or awaiting an Automation consent prompt. Each sample records{" "}
                            <CodeBadge>positionSampledAt</CodeBadge> so later re-sends add elapsed wall-clock time
                            instead of rewinding Discord’s progress bar.
                        </>
                    )}
                </p>
            </section>

            <section>
                <h2 id="applescript-footprint">
                    {ja
                        ? "NSAppleScript が残した +11 MB と FileIDMap の蓄積"
                        : "The +11 MB runtime and accumulating FileIDMap entries"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            当初この位置補完には <CodeBadge>NSAppleScript</CodeBadge>{" "}
                            を使っていましたが、数日間常駐させるとメモリがじわじわ増える現象が見つかりました。2026年12月8日に最小構成の
                            AppKit アプリと <CodeBadge>malloc_history</CodeBadge> で切り分けたところ、原因は AppleScript
                            の実行環境そのものにありました。
                        </>
                    ) : (
                        <>
                            Originally, Ceyrad used <CodeBadge>NSAppleScript</CodeBadge> for this lookup, which caused
                            resident memory to creep upward over multi-day runs. Profiling with a minimal AppKit harness
                            and <CodeBadge>malloc_history</CodeBadge> on December 8, 2026 pinpointed two culprits inside
                            the AppleScript runtime itself.
                        </>
                    )}
                </p>
                <AppleEventsMemoryDiagram />
                <ul>
                    <li>
                        {ja ? (
                            <>
                                <strong>初回実行でのランタイム読み込み</strong>: <CodeBadge>NSAppleScript</CodeBadge>{" "}
                                を1度でも実行すると AppleScript 実行環境がプロセスに常駐し、最小 AppKit アプリでも
                                footprint が <CodeBadge>7 MB → 18 MB</CodeBadge>（ヒープは{" "}
                                <CodeBadge>1.2 MB → 15 MB</CodeBadge>）へ跳ね上がります。
                            </>
                        ) : (
                            <>
                                <strong>One-time runtime load</strong>: Executing <CodeBadge>NSAppleScript</CodeBadge>{" "}
                                even once loads the AppleScript runtime into the process, jumping footprint from{" "}
                                <CodeBadge>7 MB → 18 MB</CodeBadge> (heap <CodeBadge>1.2 MB → 15 MB</CodeBadge>) in a
                                minimal AppKit app.
                            </>
                        )}
                    </li>
                    <li>
                        {ja ? (
                            <>
                                <strong>ディスク変化ごとの未解放データ</strong>: 同時に{" "}
                                <CodeBadge>CarbonCore</CodeBadge> の <CodeBadge>FSMount</CodeBadge> 監視（
                                <CodeBadge>_VolumeObserverDiskDescriptionChangedCallback</CodeBadge>
                                ）が有効になり、以後 DMG のマウントなどディスク状態が変わるたびに約 10 KB の{" "}
                                <CodeBadge>FileIDMap</CodeBadge> が解放されずに溜まり続けます（旧版は5日間で 2個 →
                                240個、+2.4
                                MB）。アプリの起動/終了通知やスレッドキャッシュ、スクリプトの繰り返し実行自体では増えないことも実測で確認しました。
                            </>
                        ) : (
                            <>
                                <strong>Unfreed per-volume allocations</strong>: Loading the runtime activates{" "}
                                <CodeBadge>CarbonCore</CodeBadge>’s <CodeBadge>FSMount</CodeBadge> observer (
                                <CodeBadge>_VolumeObserverDiskDescriptionChangedCallback</CodeBadge>), retaining a ~10
                                KB <CodeBadge>FileIDMap</CodeBadge> every time disk state changes (growing from 2 to 240
                                entries, +2.4 MB over five days). Testing ruled out app launch notifications, thread
                                caches, and repeated script execution as causes.
                            </>
                        )}
                    </li>
                    <li>
                        {ja ? (
                            <>
                                <strong>URLCache の重複保持</strong>: iTunes 検索の <CodeBadge>URLSession</CodeBadge> は{" "}
                                <CodeBadge>.ephemeral</CodeBadge> でも既定でメモリ上の <CodeBadge>URLCache</CodeBadge>
                                （512 KB）を持ち、自前の LRU
                                キャッシュとは別に展開済みの応答本体を抱え続けていました（検索6回で 16個 / 164 KB →{" "}
                                <CodeBadge>urlCache = nil</CodeBadge> で 2個 / 128 B）。
                            </>
                        ) : (
                            <>
                                <strong>Duplicate URLCache retention</strong>: Even an <CodeBadge>.ephemeral</CodeBadge>{" "}
                                <CodeBadge>URLSession</CodeBadge> keeps an in-memory 512 KB{" "}
                                <CodeBadge>URLCache</CodeBadge> holding decoded iTunes responses alongside Ceyrad’s own
                                LRU cache (16 entries / 164 KB after 6 lookups → 2 entries / 128 B with{" "}
                                <CodeBadge>urlCache = nil</CodeBadge>).
                            </>
                        )}
                    </li>
                </ul>

                <ExampleTable
                    caption={
                        ja
                            ? "表 1-1　NSAppleScript 廃止と urlCache = nil 適用前後の実測値（2026-12-08）"
                            : "Table 1-1  Measured memory before and after raw Apple Events + urlCache = nil (2026-12-08)"
                    }
                    columns={
                        ja
                            ? ["項目", "旧版 (NSAppleScript)", "現行 (MusicAppleEvents)"]
                            : ["Metric", "Old (NSAppleScript)", "Current (MusicAppleEvents)"]
                    }
                    rows={
                        ja
                            ? [
                                  ["起動直後の footprint", "27 MB", "14 MB"],
                                  ["ヒープ使用量", "18.9 MB", "4.8 MB"],
                                  [
                                      "DMG 3回マウント後の FileIDMap",
                                      "マウントごとに増加（5日で240個）",
                                      "0個（ランタイム未読込）",
                                  ],
                              ]
                            : [
                                  ["Startup footprint", "27 MB", "14 MB"],
                                  ["Heap usage", "18.9 MB", "4.8 MB"],
                                  [
                                      "FileIDMap after 3 DMG mounts",
                                      "Grows per mount (240 in 5 days)",
                                      "0 (runtime never loaded)",
                                  ],
                              ]
                    }
                />
            </section>

            <section>
                <h2 id="raw-apple-events">
                    {ja ? "生の Apple Event（core/getd）による直接取得" : "Sending raw core/getd Apple Events directly"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            AppleScript が裏でやっていることは、辞書（
                            <CodeBadge>sdef /System/Applications/Music.app</CodeBadge>
                            ）に定義された4文字コードの Apple Event を組み立てて送ることです。
                            <CodeBadge>MusicAppleEvents</CodeBadge> はスクリプトコンパイラを通さず、
                            <CodeBadge>NSAppleEventDescriptor</CodeBadge> で <CodeBadge>core</CodeBadge>/
                            <CodeBadge>getd</CodeBadge>{" "}
                            イベントとオブジェクト指定子を直接構築します。返り値も最初から型付きの記述子で届くため、実数を文字列化したときのロケール差（小数点記号の違い）も起きません。
                        </>
                    ) : (
                        <>
                            Under the hood, AppleScript simply sends four-char-code Apple Events defined in{" "}
                            <CodeBadge>sdef /System/Applications/Music.app</CodeBadge>.{" "}
                            <CodeBadge>MusicAppleEvents</CodeBadge> bypasses the script compiler altogether, building a{" "}
                            <CodeBadge>core</CodeBadge>/<CodeBadge>getd</CodeBadge> descriptor and object specifier
                            directly. Because values return as typed descriptors (<CodeBadge>doub</CodeBadge>),
                            locale-dependent decimal formatting issues disappear as well.
                        </>
                    )}
                </p>

                <AnnotatedCode
                    file="Sources/Ceyrad/MusicAppleEvents.swift"
                    title={
                        ja
                            ? "オブジェクト指定子の組み立てと Apple Event 直接送信"
                            : "Building an object specifier and sending a raw Apple Event"
                    }
                    code={`private static func fetch(
    _ specifier: NSAppleEventDescriptor, expecting expected: Int? = nil
) -> NSAppleEventDescriptor? {
    let event = NSAppleEventDescriptor(
        eventClass: fourCharCode("core"), eventID: fourCharCode("getd"),
        targetDescriptor: target,
        returnID: AEReturnID(kAutoGenerateReturnID),
        transactionID: AETransactionID(kAnyTransactionID)
    )
    event.setParam(specifier, forKeyword: keyDirectObject)
    // ...
    let reply = try event.sendEvent(options: [.waitForReply], timeout: timeout)
    if let number = reply.paramDescriptor(forKeyword: fourCharCode("errn")) {
        errorCode = Int(number.int32Value)
    } else {
        value = reply.paramDescriptor(forKeyword: keyDirectObject)
    }
    // -1743 = errAEEventNotPermitted
    let denied = errorCode == notPermitted
    DispatchQueue.main.async { notAuthorized = denied }
    return value
}`}
                    annotations={
                        ja
                            ? [
                                  {
                                      label: "core / getd",
                                      text: "AppleScript の `get player position` に相当するイベント。専用シリアルキュー上で送り、許可ダイアログ待ちや Music 無応答でメインスレッドを止めません。",
                                  },
                                  {
                                      label: "返信の errn",
                                      text: "相手アプリ側のエラー（停止中に current track を訊いたときの -1728 など）は Swift の例外にならず返信記述子の `errn` に入るため、明示的に取り出します。",
                                  },
                                  {
                                      label: "-1743 の検知",
                                      text: "オートメーション権限が拒否されたときは `notAuthorized` を立て、黙って無表示にするのではなくメニューバー上で権限案内を出します。",
                                  },
                              ]
                            : [
                                  {
                                      label: "core / getd",
                                      text: "Equivalent to AppleScript's `get player position`. Runs on a dedicated serial queue so permission prompts or an unresponsive Music.app never block the UI thread.",
                                  },
                                  {
                                      label: "Reply errn",
                                      text: "Application-level errors (such as -1728 when querying current track while stopped) arrive inside the reply's `errn` parameter rather than throwing a Swift error.",
                                  },
                                  {
                                      label: "Detecting -1743",
                                      text: "Flags `errAEEventNotPermitted` (-1743) on the main thread so the menu bar can explain how to grant Automation access instead of failing silently.",
                                  },
                              ]
                    }
                />
            </section>

            <section>
                <h2 id="ads-and-windows-metadata">
                    {ja
                        ? "広告の除外と、Windows 版 Apple Music の結合文字列修復"
                        : "Filtering ads and repairing combined Windows SMTC strings"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            プレイヤーから届くメタデータをそのまま Discord に流せないケースが2つあります。1つ目は Apple
                            Music の広告で、曲名が ASCII
                            数字のみで構成されアーティストとアルバムがともに空になるパターン（表示記録から推測した条件、
                            <CodeBadge>spec/advertisement_vectors.json</CodeBadge> で両 OS
                            共有）は表示候補から外し、メニューに「広告(非表示)」と理由を出します。
                        </>
                    ) : (
                        <>
                            Two player metadata quirks require cleanup before reaching Discord. First, Apple Music
                            advertisements—identified heuristically when the track title consists solely of ASCII digits
                            with both artist and album empty (shared via{" "}
                            <CodeBadge>spec/advertisement_vectors.json</CodeBadge>)—are excluded from display while
                            noting <CodeBadge>Advertisement (not shown)</CodeBadge> in the menu.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            2つ目は Windows 版 Apple Music の SMTC 出力です。<CodeBadge>AlbumTitle</CodeBadge>{" "}
                            を空にしたまま、アーティスト欄へ{" "}
                            <CodeBadge>Mrs. GREEN APPLE — Brand New - Single</CodeBadge> のように「アーティスト ＋
                            空白つき EM ダッシュ（<CodeBadge>U+2014</CodeBadge>）＋
                            アルバム」を結合して渡してきます。放置するとアーティスト行にアルバム名まで出るうえ、カタログ検索語にアルバム名が二重に混ざって
                            iTunes 検索が空振りするため、<CodeBadge>split_combined_artist</CodeBadge>{" "}
                            がアルバム欄が空のときに限り最初の <CodeBadge>&quot; — &quot;</CodeBadge>{" "}
                            で2つに切り分けます（アルバム名に頻出する通常のハイフン{" "}
                            <CodeBadge>&quot; - &quot;</CodeBadge> では絶対に分割しません）。
                        </>
                    ) : (
                        <>
                            Second, Apple Music for Windows leaves SMTC’s <CodeBadge>AlbumTitle</CodeBadge> blank and
                            packs <CodeBadge>&lt;artist&gt; — &lt;album&gt;</CodeBadge> (spaced EM dash{" "}
                            <CodeBadge>U+2014</CodeBadge>) into the artist field—for example,{" "}
                            <CodeBadge>Mrs. GREEN APPLE — Brand New - Single</CodeBadge>. Left unsplit, it clutters the
                            Discord card and breaks iTunes lookups. Whenever the album field is empty,{" "}
                            <CodeBadge>split_combined_artist</CodeBadge> splits on the first spaced EM dash while
                            deliberately leaving ordinary hyphens (<CodeBadge>&quot; - &quot;</CodeBadge>) intact.
                        </>
                    )}
                </p>
            </section>
        </>
    );
}

function ExtensionlessYouTubeMusic({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="perl-mediaremote">
                    {ja
                        ? "macOS 15.4 の壁と /usr/bin/perl 経由の MediaRemote"
                        : "Reading MediaRemote via /usr/bin/perl on macOS 15.4+"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            ブラウザ拡張を入れずにブラウザ上の再生情報を知るには、OS 全体の「いま再生中」を管理する{" "}
                            <CodeBadge>MediaRemote</CodeBadge> を読む必要があります。しかし macOS 15.4
                            以降、特別なエンタイトルメントを持たない一般アプリには <CodeBadge>MediaRemote</CodeBadge>{" "}
                            が何も返さなくなりました（Apple Music 側に MediaRemote を使わず分散通知＋Apple Event
                            を使っているのもこのためです）。
                        </>
                    ) : (
                        <>
                            Detecting browser playback without a browser extension requires reading macOS’s system-wide{" "}
                            <CodeBadge>MediaRemote</CodeBadge> state. Starting in macOS 15.4, however,{" "}
                            <CodeBadge>MediaRemote</CodeBadge> returns nothing to unentitled apps—one reason Ceyrad uses
                            distributed notifications and Apple Events for Apple Music.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            例外としてシステム標準の <CodeBadge>/usr/bin/perl</CodeBadge>{" "}
                            はそのエンタイトルメントを持っています。そこで <CodeBadge>NowPlayingAdapter</CodeBadge>{" "}
                            は、バンドル内に同梱した <CodeBadge>mediaremote-adapter</CodeBadge> を{" "}
                            <CodeBadge>perl</CodeBadge> に読み込ませ、標準出力のパイプが読み取り可能になったときだけ
                            JSON 行を受け取ります（検知オフの間は子プロセス自体を起動しません）。
                        </>
                    ) : (
                        <>
                            System <CodeBadge>/usr/bin/perl</CodeBadge> retains that entitlement.{" "}
                            <CodeBadge>NowPlayingAdapter</CodeBadge> bundles <CodeBadge>mediaremote-adapter</CodeBadge>,
                            launches it under <CodeBadge>perl</CodeBadge> only when the user enables YouTube Music
                            detection, and processes JSON lines reactively via <CodeBadge>readabilityHandler</CodeBadge>
                            .
                        </>
                    )}
                </p>
                <ul>
                    <li>
                        {ja ? (
                            <>
                                <strong>起動前の生存テストと残留掃除</strong>: まず <CodeBadge>test</CodeBadge>{" "}
                                サブコマンドで実際に読めるかを確かめ、OS
                                更新などで拒否された場合は機能を止めてメニューに理由を表示します。また前回クラッシュ等で{" "}
                                <CodeBadge>stop()</CodeBadge> を通らず残った <CodeBadge>perl</CodeBadge>{" "}
                                プロセスは、起動時に同じ引数の <CodeBadge>stream</CodeBadge> を{" "}
                                <CodeBadge>pkill</CodeBadge> で片付けます。
                            </>
                        ) : (
                            <>
                                <strong>Preflight check & orphan cleanup</strong>: Runs the adapter’s{" "}
                                <CodeBadge>test</CodeBadge> command first—surfacing the failure reason in the menu if an
                                OS update breaks access—and <CodeBadge>pkill</CodeBadge>s any orphaned{" "}
                                <CodeBadge>perl</CodeBadge> stream left behind by an unclean exit.
                            </>
                        )}
                    </li>
                    <li>
                        {ja ? (
                            <>
                                <strong>転送量の削減と Safari の親プロセス解決</strong>:{" "}
                                <CodeBadge>--no-artwork --no-diff --debounce=300</CodeBadge> を渡し、毎回数百 KB
                                になる画像 base64 の運搬を省きます。また Safari は{" "}
                                <CodeBadge>com.apple.WebKit.GPU</CodeBadge> ヘルパー名義で再生を登録するため、
                                <CodeBadge>parentApplicationBundleIdentifier</CodeBadge>{" "}
                                を優先してブラウザ本体を特定します。
                            </>
                        ) : (
                            <>
                                <strong>Payload trimming & WebKit helper resolution</strong>: Passes{" "}
                                <CodeBadge>--no-artwork --no-diff --debounce=300</CodeBadge> to avoid piping hundreds of
                                kilobytes of base64 images, and inspects{" "}
                                <CodeBadge>parentApplicationBundleIdentifier</CodeBadge> first because Safari reports
                                playback under <CodeBadge>com.apple.WebKit.GPU</CodeBadge>.
                            </>
                        )}
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="disproved-assumptions">
                    {ja
                        ? "通常動画との判別と、実測で外れた2つの仮説"
                        : "Separating regular videos and two disproved assumptions"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            MediaRemote
                            が教えてくれるのは「どのブラウザが・何というタイトルを鳴らしているか」だけで、ページの URL
                            は入っていません。通常の YouTube 動画まで音楽として出さないよう、基本規則（
                            <CodeBadge>spec/youtube_music_vectors.json</CodeBadge>）は「再生元がブラウザであり、Media
                            Session に<strong>アルバム名</strong>があり、そのブラウザに{" "}
                            <CodeBadge>music.youtube.com</CodeBadge>{" "}
                            のタブが開いていること」の掛け合わせで判定します（タブ URL を読めない Windows
                            は基本規則側ではアルバム名の有無のみで判定。なお Windows のブラウザ AUMID
                            はインストール形態で変わり、Firefox
                            系はインストールパスの16桁16進ハッシュになるため文字列名ではなく16進形状で識別し、未知の環境向けに環境変数での上書き口も備えています）。
                        </>
                    ) : (
                        <>
                            MediaRemote reports the browser bundle ID and media metadata, never the page URL. To avoid
                            showing regular YouTube videos, the baseline rule (
                            <CodeBadge>spec/youtube_music_vectors.json</CodeBadge>) requires a recognized browser, a
                            non-empty <strong>album name</strong> in Media Session, and an open{" "}
                            <CodeBadge>music.youtube.com</CodeBadge> tab (on Windows, where tab URLs are unavailable,
                            the baseline check uses album presence; Windows browser AUMIDs also vary by installer, so
                            Firefox forks reporting opaque 16-digit hex path hashes are matched by hex shape alongside
                            runtime env-var overrides).
                        </>
                    )}
                </p>
                <YouTubeMusicPipelineDiagram />
                <Callout
                    variant="pitfall"
                    title={ja ? "実機テストで外れた2つの仮説と対策" : "Two assumptions disproved on real browsers"}
                >
                    <p>
                        {ja ? (
                            <>
                                <strong>外れた仮説①「YouTube Music の曲には必ずアルバム名が付く」</strong> —
                                ページを再読み込みした直後の曲や動画版の曲では、アルバム名が空のまま届くことが実測で判明しました。そこで
                                macOS ではタブのタイトルが <CodeBadge>曲名 | YouTube Music</CodeBadge>
                                （または <CodeBadge>- YouTube Music</CodeBadge>
                                ）と一致すれば救済し、Windows でも①軽い <CodeBadge>GetWindowTextW</CodeBadge>{" "}
                                で可視ウィンドウの題名（アクティブタブ）を探し、無ければ② <strong>UI Automation</strong>
                                （<CodeBadge>UIA_TabItemControlTypeId</CodeBadge>）で{" "}
                                <CodeBadge>Chrome_WidgetWin_1</CodeBadge> / <CodeBadge>MozillaWindowClass</CodeBadge>{" "}
                                の裏タブ名まで走査して曲ごとにキャッシュ（ヒット 30秒 / ミス 5秒
                                TTL）します。さらに曲替わりの瞬間にアルバム名が遅れて届く間の点滅を防ぐ{" "}
                                <CodeBadge>2.5秒</CodeBadge>{" "}
                                の消去猶予と、アーティスト名が空の未完成メタデータをカタログ検索前に待つガードを設けています。
                            </>
                        ) : (
                            <>
                                <strong>Disproved #1: “Every YouTube Music track has an album name.”</strong> Right
                                after reloading a page or playing video-backed tracks, YouTube Music often omits the
                                album field. On macOS, Ceyrad rescues these tracks when a tab title matches{" "}
                                <CodeBadge>Track | YouTube Music</CodeBadge> (or <CodeBadge>- YouTube Music</CodeBadge>
                                ); on Windows, it checks visible window titles (<CodeBadge>GetWindowTextW</CodeBadge>)
                                first and, if YouTube Music is in a background tab, walks browser tab items (
                                <CodeBadge>Chrome_WidgetWin_1</CodeBadge> / <CodeBadge>MozillaWindowClass</CodeBadge>)
                                via <strong>UI Automation</strong> (<CodeBadge>UIA_TabItemControlTypeId</CodeBadge>)
                                with a per-track TTL cache (30s on hit, 5s on miss). Both platforms also hold presence
                                for a <CodeBadge>2.5s</CodeBadge> grace window across track gaps and wait out early
                                partial updates where the artist is still empty.
                            </>
                        )}
                    </p>
                    <p>
                        {ja ? (
                            <>
                                <strong>外れた仮説②「再生中のタブの URL は /watch になっている」</strong> —
                                ミニプレイヤーのままホームや検索画面へ戻っても再生は続きます。そのため曲ボタンへのタブ
                                URL 採用は <CodeBadge>/watch?v=...</CodeBadge>{" "}
                                が1つに定まるときだけに絞り、それ以外は後段の YouTube Music カタログ検索で見つかった曲
                                URL を使います。
                            </>
                        ) : (
                            <>
                                <strong>Disproved #2: “The playing tab’s URL is always /watch.”</strong> Playback
                                continues while browsing Home or Search. Ceyrad extracts a tab URL only when a single
                                unambiguous <CodeBadge>/watch?v=...</CodeBadge> tab matches, otherwise falling back to
                                the URL resolved by YouTube Music catalog search.
                            </>
                        )}
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="firefox-mozlz4">
                    {ja
                        ? "Firefox の recovery.jsonlz4 展開と約15秒の書き込み遅延"
                        : "Decoding Firefox’s mozlz4 session and its ~15-second lag"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            Chromium 系や Safari 系は新曲が来た瞬間だけ AppleScript
                            でタブ一覧を取得し、同じ曲の再生・一時停止・シーク中は結果を使い回します（なお{" "}
                            <CodeBadge>BrowserTabs</CodeBadge> が <CodeBadge>NSAppleScript</CodeBadge> のままなのは、Arc
                            などブラウザごとに異なる Apple Event コードを辞書用語で吸収するためで、YouTube Music
                            検知オフの利用者には読み込まれません）。
                        </>
                    ) : (
                        <>
                            For Chromium and Safari browsers, Ceyrad queries tab URLs and titles via AppleScript once
                            per track change and caches the verdict across pauses and seeks (
                            <CodeBadge>BrowserTabs</CodeBadge> keeps <CodeBadge>NSAppleScript</CodeBadge> to abstract
                            dictionary codes across browsers like Arc, costing nothing for users who leave YouTube Music
                            detection off).
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            一方、Firefox 系（Firefox・Zen・Floorp 等）は AppleScript
                            でタブを公開していません。唯一の手がかりはプロファイル内の{" "}
                            <CodeBadge>sessionstore-backups/recovery.jsonlz4</CodeBadge> です。これは標準の LZ4
                            フレームではなく Mozilla 独自の <CodeBadge>mozlz4</CodeBadge> 形式（8バイトのマジック{" "}
                            <CodeBadge>mozLz40\0</CodeBadge> ＋ 展開後サイズ UInt32 LE ＋ フレームなし生 LZ4
                            ブロック）であるため、macOS 標準 <CodeBadge>Compression</CodeBadge> フレームワークの{" "}
                            <CodeBadge>COMPRESSION_LZ4_RAW</CodeBadge> で直接展開します。
                        </>
                    ) : (
                        <>
                            Firefox-family browsers (Firefox, Zen, Floorp, etc.) do not expose tabs via AppleScript.
                            Instead, <CodeBadge>FirefoxSession</CodeBadge> reads{" "}
                            <CodeBadge>sessionstore-backups/recovery.jsonlz4</CodeBadge> from the most recently modified
                            profile, decoding Mozilla’s custom <CodeBadge>mozlz4</CodeBadge> header (8-byte magic{" "}
                            <CodeBadge>mozLz40\0</CodeBadge> + UInt32 LE uncompressed size + raw frameless LZ4 block)
                            with Apple’s <CodeBadge>COMPRESSION_LZ4_RAW</CodeBadge>.
                        </>
                    )}
                </p>

                <AnnotatedCode
                    file="Sources/Ceyrad/FirefoxSession.swift"
                    title={
                        ja
                            ? "mozlz4 ヘッダ検証とフレームなし生 LZ4 の展開"
                            : "Validating the mozlz4 header and decoding raw LZ4"
                    }
                    code={`private static let magic = Data("mozLz40\\0".utf8)
private static let maxDecodedSize = 256 * 1024 * 1024

static func decodeMozLz4(_ data: Data) throws(Failure) -> Data {
    let headerSize = magic.count + 4
    guard data.count > headerSize, data.prefix(magic.count) == magic else { throw .badMagic }
    let size = data.dropFirst(magic.count).prefix(4).reversed()
        .reduce(0) { $0 << 8 | Int($1) }
    guard size > 0, size <= maxDecodedSize else { throw .badSize }

    let source = data.dropFirst(headerSize)
    var output = Data(count: size)
    let written = output.withUnsafeMutableBytes { out in
        source.withUnsafeBytes { input in
            compression_decode_buffer(
                out.bindMemory(to: UInt8.self).baseAddress!, size,
                input.bindMemory(to: UInt8.self).baseAddress!, source.count,
                nil, COMPRESSION_LZ4_RAW)
        }
    }
    guard written == size else { throw .decompressionFailed }
    return output
}`}
                    annotations={
                        ja
                            ? [
                                  {
                                      label: "256 MiB 上限",
                                      text: "ヘッダ内のサイズ値をそのまま出力バッファ確保に使うため、破損ファイルで巨大なメモリ確保が起きないよう上限を設けています。",
                                  },
                                  {
                                      label: "約15秒の書き込み遅延対策",
                                      text: "Firefox はこのファイルを約15秒おきに書き出すため、曲替わりからタブ題名の追従まで実測で最大約19秒遅れます。題名が一致しない間は結果をキャッシュせず4秒おきに最大8回読み直し、曲 URL も題名一致時だけ採用して前の曲のリンク誤表示を防ぎます。",
                                  },
                                  {
                                      label: "ダイアログなしの TCC 拒否",
                                      text: "他アプリのプロファイル領域（kTCCServiceSystemPolicyAppDataDetailed）は macOS が確認ダイアログを出さず EPERM で拒否するため、`fileReadNoPermission` を区別してメニューから「システム設定 > ファイルとフォルダ」へ案内します。",
                                  },
                              ]
                            : [
                                  {
                                      label: "256 MiB cap",
                                      text: "Caps the header-declared allocation size so a corrupted session file cannot trigger an unbounded buffer allocation.",
                                  },
                                  {
                                      label: "~15s flush lag handling",
                                      text: "Firefox flushes recovery.jsonlz4 roughly every 15s (up to ~19s lag measured in practice). Until a tab title matches the new track, Ceyrad skips caching, retries every 4s up to 8 times, and requires title agreement before trusting the tab's URL.",
                                  },
                                  {
                                      label: "Silent TCC denial",
                                      text: "macOS guards Firefox profiles under kTCCServiceSystemPolicyAppDataDetailed without showing a prompt—returning EPERM instead—so Ceyrad catches `fileReadNoPermission` and guides users to System Settings > Files and Folders.",
                                  },
                              ]
                    }
                />
            </section>

            <section>
                <h2 id="tri-state-catalog">
                    {ja
                        ? "3段フォールバックと3値の CatalogOutcome"
                        : "Three-tier artwork lookup and tri-state CatalogOutcome"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            YouTube Music のアートワークと曲 URL は、①<strong>YouTube Music 自身の検索</strong>
                            （ウェブクライアント <CodeBadge>WEB_REMIX</CodeBadge> に「曲」フィルタを付けて MV の 16:9
                            静止画を避け、544×544
                            の正方形ジャケットを取得。曲名・アーティストのかな/ハングル有無から検索言語順を決定）→ ②
                            <strong>iTunes Search API</strong>（表記差を拾うため地域 → <CodeBadge>US</CodeBadge> →{" "}
                            <CodeBadge>JP</CodeBadge> ストアの順に引き、512×512 画像だけを借用）→ ③
                            <strong>動画サムネイル</strong>（古い動画でも欠けず黒帯もない 320×180 の{" "}
                            <CodeBadge>mqdefault.jpg</CodeBadge>）の3段で解決します。
                        </>
                    ) : (
                        <>
                            For YouTube Music tracks, Ceyrad resolves artwork and links in three tiers: (1){" "}
                            <strong>YouTube Music’s own search</strong> (<CodeBadge>WEB_REMIX</CodeBadge> with the songs
                            filter so results return 544×544 square album art rather than 16:9 music-video stills,
                            picking query languages from Kana/Hangul script detection), (2){" "}
                            <strong>iTunes Search API</strong> across local → <CodeBadge>US</CodeBadge> →{" "}
                            <CodeBadge>JP</CodeBadge> storefronts (borrowing 512×512 art only), and (3){" "}
                            <strong>video thumbnail</strong> <CodeBadge>mqdefault.jpg</CodeBadge> (320×180, borderless
                            and present even on older uploads where <CodeBadge>maxresdefault</CodeBadge> is 404).
                        </>
                    )}
                </p>
                <CatalogFallbackDiagram />
                <p>
                    {ja ? (
                        <>
                            無関係な曲のジャケットやリンクを誤表示しないよう、カタログ照合（
                            <CodeBadge>pickBest</CodeBadge>
                            ）は表記揺れを畳んだ多段階ティアで一致度の高い順にだけ採用します。アクセント・全角半角・大小文字の折りたたみに加え、標準の{" "}
                            <CodeBadge>widthInsensitive</CodeBadge> が漏らす全角スペース（<CodeBadge>U+3000</CodeBadge>
                            ）も個別に吸収し、
                            <CodeBadge>(feat. X)</CodeBadge>（日本語曲の全角括弧を含む）やアルバム末尾の{" "}
                            <CodeBadge>- Single</CodeBadge> / <CodeBadge>- EP</CodeBadge>{" "}
                            を除去した形でも比較します。YouTube Music 検索では連名アーティストの表記差（例:{" "}
                            <CodeBadge>キタニタツヤ、natori</CodeBadge> と <CodeBadge>キタニタツヤ、なとり</CodeBadge>
                            ）を筆頭アーティスト一致で救い、曲の長さ（丸め差 <CodeBadge>±3.0秒</CodeBadge>{" "}
                            許容）はすでに曲名・アーティストが一致した候補どうしの同点決着にだけ使います。
                        </>
                    ) : (
                        <>
                            To avoid displaying the wrong cover or link, catalog matching (
                            <CodeBadge>pickBest</CodeBadge>) pre-normalizes each candidate once—folding case,
                            diacritics, half/fullwidth forms, and fullwidth spaces (<CodeBadge>U+3000</CodeBadge>, which
                            Foundation’s <CodeBadge>widthInsensitive</CodeBadge> leaves untouched)—and evaluates strict
                            match tiers before and after stripping <CodeBadge>(feat. X)</CodeBadge> (including fullwidth
                            Japanese parentheses) and <CodeBadge>- Single</CodeBadge> / <CodeBadge>- EP</CodeBadge>{" "}
                            suffixes. YouTube Music search also accepts lead-artist matches when co-artist scripts
                            differ and uses track duration (<CodeBadge>±3.0s</CodeBadge> tolerance) strictly as a
                            tiebreaker among title+artist matches.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            このとき検索結果を単なる <CodeBadge>CatalogInfo?</CodeBadge>（<CodeBadge>nil</CodeBadge>
                            ）で返してしまうと、「ローカル取り込み曲なのでカタログに存在しない」のか「一瞬 Wi-Fi
                            が切れて訊けなかった」のかを区別できません。Ceyrad は結果を <CodeBadge>
                                found
                            </CodeBadge> /{" "}
                            <CodeBadge>missing</CodeBadge> / <CodeBadge>failed</CodeBadge> の3値（
                            <CodeBadge>CatalogOutcome</CodeBadge>）で返し、確定した不在（
                            <CodeBadge>missing</CodeBadge>）は LRU
                            300件にネガティブキャッシュして無駄な再検索を止める一方、通信失敗（
                            <CodeBadge>failed</CodeBadge>）はキャッシュせず 15秒後に再試行します（Windows 版は外部 HTTP
                            クレートを足さず専用スレッドの WinRT <CodeBadge>HttpClient</CodeBadge> で応答を 256 KB〜1
                            MiB に制限し、iTunes の非公式上限 約20 req/分の境界ちょうどで <CodeBadge>403</CodeBadge>{" "}
                            を踏まないよう間隔を macOS の 3秒より余裕のある 4秒・失敗後
                            30秒バックオフにしています）。また検索待ちキューと世代番号も再生元ごとに分離し、遅れて失敗した古い
                            YouTube Music 検索が別曲の iTunes 検索待ちを上書きしないようにしています。
                        </>
                    ) : (
                        <>
                            Collapsing lookup results into a plain optional <CodeBadge>CatalogInfo?</CodeBadge> would
                            conflate “not in catalog” (e.g. a local file) with “network unreachable.” Ceyrad models
                            outcomes as a tri-state <CodeBadge>CatalogOutcome</CodeBadge> (<CodeBadge>found</CodeBadge>,{" "}
                            <CodeBadge>missing</CodeBadge>, <CodeBadge>failed</CodeBadge>): definitive{" "}
                            <CodeBadge>missing</CodeBadge> answers are negative-cached in the 300-entry LRU to prevent
                            repeat queries, whereas <CodeBadge>failed</CodeBadge> lookups stay uncached and retry after
                            15 seconds (on Windows, a dedicated WinRT <CodeBadge>HttpClient</CodeBadge> worker caps
                            response bodies at 256 KB–1 MiB and spaces iTunes queries by 4s—with a 30s failure
                            backoff—to stay safely below the ~20 req/min <CodeBadge>403</CodeBadge> cliff). Pending
                            queues and generation counters are also isolated per <CodeBadge>MusicSource</CodeBadge> so a
                            late failure from one source never clobbers a newer lookup on the other.
                        </>
                    )}
                </p>
            </section>
        </>
    );
}

function DiscordIpcAndParity({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="client-id-switching">
                    {ja
                        ? "サービス名は Client ID で決まる — 再生元の選択と繋ぎ直し"
                        : "Service names follow Client IDs — source selection and reconnecting"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            Discord のステータスに「Apple Music を再生中」「YouTube Music を再生中」（Activity{" "}
                            <CodeBadge>type: 2</CodeBadge>）と出るサービス名は、送信する JSON
                            の中では変えられず、接続時に渡す Discord Application の <strong>Client ID</strong>{" "}
                            で決まります。そのため再生元が切り替わったときは、同じ IPC ソケット（macOS は{" "}
                            <CodeBadge>$TMPDIR/discord-ipc-0..9</CodeBadge>、Windows は Named
                            Pipe）を使い回すのではなく、一度古い接続の表示を消して切断し、新しいソース用の Client ID
                            で繋ぎ直します。
                        </>
                    ) : (
                        <>
                            In Discord Rich Presence (<CodeBadge>type: 2</CodeBadge>, “Listening to …”), the displayed
                            service name is fixed by the Discord Application’s <strong>Client ID</strong> passed during
                            the IPC handshake—not by a payload field. Switching between Apple Music and YouTube Music
                            therefore requires clearing the current activity, closing the socket (
                            <CodeBadge>$TMPDIR/discord-ipc-0..9</CodeBadge> on macOS, Named Pipe on Windows), and
                            reconnecting under the new source’s Client ID.
                        </>
                    )}
                </p>
                <DiscordIpcFlowDiagram />
                <p>
                    {ja ? (
                        <>
                            どちらのソースを出すかは純関数 <CodeBadge>SourceSelector.select</CodeBadge>{" "}
                            が「再生中が一時停止より優先、両方同じ状態なら <CodeBadge>playingSince</CodeBadge>{" "}
                            が新しい方」という規則だけで決めます。繋ぎ直しの最中に古い Client ID
                            のソケットへ新しい曲を送って別サービス名で表示される事故を防ぐため、送信出口の{" "}
                            <CodeBadge>flushActivity</CodeBadge> は <CodeBadge>connectedSource == source</CodeBadge>{" "}
                            の一致を必ず検査します。また Discord
                            の文字列フィールドは2〜128文字が必須なため、1文字の曲名やアーティスト名には末尾トリムされない点字ブランク（
                            <CodeBadge>U+2800</CodeBadge>）を補います。
                        </>
                    ) : (
                        <>
                            <CodeBadge>SourceSelector.select</CodeBadge> picks the active source purely from state:
                            playing beats paused, and ties go to the more recent <CodeBadge>playingSince</CodeBadge>{" "}
                            timestamp. During a handover, <CodeBadge>flushActivity</CodeBadge> verifies{" "}
                            <CodeBadge>connectedSource == source</CodeBadge> so a track is never published under the
                            wrong application name. Single-character track or artist names are padded with Braille
                            Pattern Blank (<CodeBadge>U+2800</CodeBadge>), satisfying Discord’s 2-character minimum
                            without getting whitespace-trimmed.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            一時停止時は既定で5分後（即時・1/3/5/10分・表示継続から選択可）にステータスを消します。
                            <CodeBadge>PauseHideTimer</CodeBadge> は「計測中」と「消去済み（
                            <CodeBadge>hasFired</CodeBadge>
                            ）」を1つに束ね、一時停止のまま無関係な通知が来ても時計が振り出しに戻らないようにしつつ、表示中ソースの曲変更時だけ解除します。一時停止中も表示を残す設定では進捗バーを外して{" "}
                            <CodeBadge>⏸ Paused at 2:48</CodeBadge> を添えますが、
                            <strong>アートワークが無い曲では Discord がアルバム行（large_text）自体を描画しない</strong>
                            ためアーティスト行（<CodeBadge>state</CodeBadge>
                            ）へ移し、さらにメンバーリスト用の簡易バッジ（<CodeBadge>status_display_type</CodeBadge>
                            、既定はアーティスト名）に停止文字列が出ないようバッジを自動でアプリ名表示へ退避させます。ボタン（最大2個・重複
                            URL 排除・未変更ラベルのみ YouTube Music 時に <CodeBadge>
                                Play on YouTube Music
                            </CodeBadge>{" "}
                            へ自動切替）は Discord 側の仕様で本人からは見えず他人の画面にだけ出ます。
                        </>
                    ) : (
                        <>
                            When paused, presence hides after 5 minutes by default (configurable to immediate, 1/3/5/10
                            minutes, or keep showing). <CodeBadge>PauseHideTimer</CodeBadge> bundles active countdown
                            and <CodeBadge>hasFired</CodeBadge> state so unrelated events while paused never reset the
                            clock, disarming only when the displayed source changes tracks. While showing a paused
                            track, Ceyrad removes timestamps and appends <CodeBadge>⏸ Paused at 2:48</CodeBadge> to{" "}
                            <CodeBadge>large_text</CodeBadge>—or, when artwork is absent (causing Discord to hide the
                            album line entirely), moves it into <CodeBadge>state</CodeBadge> and automatically falls
                            back <CodeBadge>status_display_type</CodeBadge> from Artist to App Name so the member-list
                            badge stays clean. Up to 2 deduplicated buttons are attached (auto-switching unmodified song
                            labels to <CodeBadge>Play on YouTube Music</CodeBadge>); per Discord’s own design, RPC
                            buttons are visible only to other users.
                        </>
                    )}
                </p>
            </section>

            <section>
                <h2 id="debounce-and-equivalence">
                    {ja
                        ? "0.8秒デバウンスと、再接続時に必ず忘れる LastSent"
                        : "0.8-second debouncing and forgetting LastSent on reconnect"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            Discord RPC の <CodeBadge>SET_ACTIVITY</CodeBadge>{" "}
                            には約20秒に5回のレート制限があります。曲送りを連打したときは <CodeBadge>0.8秒</CodeBadge>{" "}
                            のデバウンスで最後の1曲だけにまとめます。ただし Windows の SMTC は再生中およそ 280 ms ごとに{" "}
                            <CodeBadge>TimelinePropertiesChanged</CodeBadge> を発火し続けるため、イベントのたびに期限を
                            0.8秒先へ押し出す単純なデバウンスでは永遠に送信されず表示が凍りつきます。そこで Windows
                            版のデバウンサーはバースト最初のイベントから最大 <CodeBadge>2.0秒</CodeBadge> の天井（
                            <CodeBadge>MAX_DEBOUNCE</CodeBadge>）を固定し、さらに両 OS とも{" "}
                            <CodeBadge>ActivityBuilder.isEquivalent</CodeBadge>{" "}
                            で直近の送信内容と実質同じなら再送を抑止します。進捗バーのタイムスタンプは組み立てのたびに現在時刻から逆算するため数ミリ秒ずつ揺れますが、
                            <CodeBadge>±2,000 ms</CodeBadge>{" "}
                            以内の差は同じ描画とみなして通しません（手動シークは2秒を大きく超えて動くため通過します）。
                        </>
                    ) : (
                        <>
                            Discord rate-limits <CodeBadge>SET_ACTIVITY</CodeBadge> to roughly 5 updates per 20 seconds,
                            so Ceyrad coalesces rapid skips behind a <CodeBadge>0.8s</CodeBadge> debounce. On Windows,
                            however, SMTC fires <CodeBadge>TimelinePropertiesChanged</CodeBadge> roughly every 280
                            ms—faster than 0.8s—meaning a naive trailing-edge debounce would postpone sending forever.
                            The Windows debouncer therefore anchors a <CodeBadge>2.0s</CodeBadge> ceiling (
                            <CodeBadge>MAX_DEBOUNCE</CodeBadge>) to the first event of each burst, and both platforms
                            then drop redundant payloads via <CodeBadge>ActivityBuilder.isEquivalent</CodeBadge>,
                            tolerating up to <CodeBadge>±2,000 ms</CodeBadge> of wall-clock timestamp drift while
                            letting real seeks pass through.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            ここで陥りやすい罠が再接続直後の1発目です。送信履歴 <CodeBadge>LastSent</CodeBadge> を単なる{" "}
                            <CodeBadge>[String: Any]?</CodeBadge>{" "}
                            にすると、「まだ1度も送っていない状態」と「表示クリア（
                            <CodeBadge>nil</CodeBadge>
                            ）を送った状態」が混ざり、あるいは切断前の曲の記憶が残ったままになって、新しいソケットへの最初の送信が「前回と同じ」と握り潰されます。Ceyrad
                            は <CodeBadge>.nothing</CodeBadge> と <CodeBadge>.sent(activity)</CodeBadge>{" "}
                            を型で分け、接続確立時と切断時の両方で必ず <CodeBadge>.nothing</CodeBadge>{" "}
                            に戻す不変条件でこれを防いでいます。
                        </>
                    ) : (
                        <>
                            A subtle trap awaits right after reconnecting: if sent history were stored as a plain
                            optional dictionary, “nothing sent on this socket yet” would collide with “sent a clear (
                            <CodeBadge>nil</CodeBadge>)” or retain pre-disconnect state, causing deduplication to
                            swallow the very first packet on a fresh connection. Modeling{" "}
                            <CodeBadge>LastSent</CodeBadge> explicitly as <CodeBadge>.nothing</CodeBadge> vs.{" "}
                            <CodeBadge>.sent(activity)</CodeBadge> and resetting to <CodeBadge>.nothing</CodeBadge> on
                            both connect and disconnect guarantees the initial payload always ships.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            ソケット層自体も常駐向けに固めてあります。macOS
                            版は切断済みソケットへの書き込みでプロセスが落ちない <CodeBadge>SO_NOSIGPIPE</CodeBadge> や{" "}
                            <CodeBadge>EINTR</CodeBadge> 中断時の継続、毎回ゼロ埋め確保しない 64 KB 固定の{" "}
                            <CodeBadge>readScratch</CodeBadge>{" "}
                            と先頭削除シフトを避けるオフセット走査を備え、アプリ終了時だけはプロセス終了前に確実にクリアを送り切る同期{" "}
                            <CodeBadge>shutdownSync</CodeBadge> を使います。Windows 版はパイプが開いたまま{" "}
                            <CodeBadge>READY</CodeBadge> を返さないハングを防ぐ 10秒のハンドシェイク上限と
                            5秒の書き込み上限を設けています。切断時はプレイヤー稼働中のみ指数バックオフ（
                            <CodeBadge>1s → 2s → … → 60s</CodeBadge>）で再試行し、メニューの「Reconnect to
                            Discord」は接続中に押されても一度明示的に切ってから繋ぎ直します。
                        </>
                    ) : (
                        <>
                            The transport layer is similarly hardened for long-lived residency: macOS sets{" "}
                            <CodeBadge>SO_NOSIGPIPE</CodeBadge>, retries interrupted <CodeBadge>EINTR</CodeBadge>{" "}
                            writes, reuses a fixed 64 KB <CodeBadge>readScratch</CodeBadge> buffer with offset framing
                            to avoid <CodeBadge>O(n)</CodeBadge> front-shifts, and flushes a synchronous{" "}
                            <CodeBadge>shutdownSync</CodeBadge> clear on app quit; Windows enforces a 10s handshake
                            timeout and 5s write timeout so a hung pipe never wedges the state machine. Disconnections
                            retry with exponential backoff (<CodeBadge>1s → 2s → … → 60s</CodeBadge>) only while a
                            player is active, and clicking “Reconnect to Discord” deliberately tears down even an
                            apparently healthy socket before reconnecting.
                        </>
                    )}
                </p>
            </section>

            <section>
                <h2 id="shared-vectors-emoji">
                    {ja
                        ? "家族絵文字の7倍ずれを捕まえた共有テストベクタ"
                        : "Catching a 7x family-emoji truncation drift with shared test vectors"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            Ceyrad は macOS ネイティブの Swift 実装と Windows ネイティブの Rust
                            実装の2本立てです。両方の単体テストを別々に書いていると、片方の仕様だけを変えたときに
                            <strong>両方のテストが緑のまま通り、挙動のズレがリリースまで素通りする</strong>
                            経路が生まれます。
                        </>
                    ) : (
                        <>
                            Maintaining native Swift (macOS) and native Rust (Windows) codebases creates a classic blind
                            spot: if each side owns separate unit tests, changing behavior in one language leaves both
                            test suites green while shipping silent divergence to users.
                        </>
                    )}
                </p>
                <SharedVectorsParityDiagram />
                <p>
                    {ja ? (
                        <>
                            そこで <CodeBadge>spec/</CodeBadge> ディレクトリに4本の JSON ベクタ（Activity
                            組み立て・YouTube Music 判定・YouTube Music 検索・広告判定）を1つだけ置き、Swift（
                            <CodeBadge>SharedVectorTests.swift</CodeBadge> 等）と Rust（
                            <CodeBadge>shared_vector_tests.rs</CodeBadge> 等）の両方の CI
                            が同じファイルを読んで検証する仕組みにしました。
                        </>
                    ) : (
                        <>
                            Ceyrad places four language-neutral JSON vector suites under <CodeBadge>spec/</CodeBadge>{" "}
                            (activity building, YouTube Music matching, YouTube Music search parsing, and ad detection)
                            and runs both <CodeBadge>SharedVectorTests.swift</CodeBadge> and{" "}
                            <CodeBadge>shared_vector_tests.rs</CodeBadge> against them in CI.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            この共有ベクタを導入して実際に見つかったのが、ボタンラベル（上限32文字）の切り詰め単位の不一致です。Swift
                            標準の <CodeBadge>String.prefix(32)</CodeBadge> は<strong>書記素クラスタ単位</strong>
                            （見た目1文字＝1）、Rust 側の <CodeBadge>core::text::truncate</CodeBadge> は
                            <strong>Unicode スカラー単位</strong>
                            で数えていました。ゼロ幅接合子（ZWJ）で繋がれた家族絵文字は見た目1文字で7スカラーあるため、同じ「32文字」の上限が両
                            OS で<strong>最大7倍ずれていた</strong>のです。Discord
                            側の制限はスカラー寄りであるため、文字の途中で割らずにスカラー数で切る同じアルゴリズムに両言語を揃えました。
                        </>
                    ) : (
                        <>
                            Introducing these vectors immediately caught a real bug in 32-character button label
                            truncation. Swift’s <CodeBadge>String.prefix(32)</CodeBadge> counts{" "}
                            <strong>extended grapheme clusters</strong>, whereas Rust’s{" "}
                            <CodeBadge>core::text::truncate</CodeBadge> counts <strong>Unicode scalar values</strong>.
                            Because a ZWJ family emoji is 1 grapheme cluster but 7 scalars, the two builds disagreed on
                            “32 characters” by up to <strong>7×</strong>. Since Discord enforces limits closer to scalar
                            counts, Swift adopted a 1-to-1 port of Rust’s cluster-safe scalar truncator.
                        </>
                    )}
                </p>

                <AnnotatedCode
                    file="Sources/Ceyrad/Text.swift"
                    title={
                        ja
                            ? "絵文字や結合文字を割らずにスカラー単位で切り詰める（Rust 版と1対1対応）"
                            : "Truncating by Unicode scalars without splitting multi-scalar characters"
                    }
                    code={`static func truncate(_ s: String, max: Int) -> String {
    let scalars = s.unicodeScalars
    guard
        let cut = scalars.index(scalars.startIndex, offsetBy: max, limitedBy: scalars.endIndex),
        cut != scalars.endIndex
    else { return s }

    var end = cut
    if isContinuation(scalars[cut]) {
        while end > scalars.startIndex {
            let previous = scalars.index(before: end)
            if !isContinuation(scalars[previous]) { break }
            end = previous
        }
    }
    while end > scalars.startIndex, scalars[scalars.index(before: end)] == zwj {
        end = scalars.index(before: end)
    }
    return String(String.UnicodeScalarView(scalars[scalars.startIndex..<end]))
}`}
                    annotations={
                        ja
                            ? [
                                  {
                                      label: "捨てた側の先頭を見る",
                                      text: "`scalars[cut]` が継続スカラー（ZWJ・異体字セレクタ・肌色修飾子・結合記号）のときだけ文字の途中を割ったと判断し、直前の基底スカラーまで切り口を戻します。上限ぴったりで完結している文字は無駄に削りません。",
                                  },
                                  {
                                      label: "末尾 ZWJ の除去",
                                      text: "ゼロ幅接合子（U+200D）で終わると繋ぐ相手が切り口の向こう側に消えているため、末尾に残った ZWJ も落とします。",
                                  },
                                  {
                                      label: "国旗を継続文字に入れない理由",
                                      text: "国旗は地域指示子2文字の対で表されるため、1スカラーだけ見ても「完全な国旗の後半」か「割れた国旗の前半」か区別できず、継続扱いにすると上限ちょうどで終わる国旗を壊してしまうため意図的に除外しています。",
                                  },
                              ]
                            : [
                                  {
                                      label: "Inspecting the first dropped scalar",
                                      text: "Checks whether `scalars[cut]` is a continuation (ZWJ, variation selector, skin-tone modifier, or combining mark); if not, a character ending exactly at `max` is preserved intact.",
                                  },
                                  {
                                      label: "Stripping trailing ZWJ",
                                      text: "A trailing zero-width joiner (U+200D) has lost its right-hand partner beyond the cut, so any dangling ZWJ is trimmed off.",
                                  },
                                  {
                                      label: "Why regional indicators are excluded",
                                      text: "Flag emojis are pairs of regional indicator scalars; looking at one scalar cannot tell the second half of a complete flag from a split pair, so treating them as continuations would corrupt valid flags ending right at the limit.",
                                  },
                              ]
                    }
                />
            </section>

            <section>
                <h2 id="ads-and-windows-metadata">
                    {ja
                        ? "広告の除外と、Windows 版 Apple Music の結合文字列修復"
                        : "Filtering ads and repairing combined Windows SMTC strings"}
                </h2>
                <p>
                    {ja ? (
                        <>
                            プレイヤーから届くメタデータをそのまま Discord に流せないケースが2つあります。1つ目は Apple
                            Music の広告で、曲名が ASCII
                            数字のみで構成されアーティストとアルバムがともに空になるパターン（表示記録から推測した条件、
                            <CodeBadge>spec/advertisement_vectors.json</CodeBadge> で両 OS
                            共有）は表示候補から外し、メニューに「広告(非表示)」と理由を出します。
                        </>
                    ) : (
                        <>
                            Two player metadata quirks require cleanup before reaching Discord. First, Apple Music
                            advertisements—identified heuristically when the track title consists solely of ASCII digits
                            with both artist and album empty (shared via{" "}
                            <CodeBadge>spec/advertisement_vectors.json</CodeBadge>)—are excluded from display while
                            noting <CodeBadge>Advertisement (not shown)</CodeBadge> in the menu.
                        </>
                    )}
                </p>
                <p>
                    {ja ? (
                        <>
                            2つ目は Windows 版 Apple Music の SMTC 出力です。<CodeBadge>AlbumTitle</CodeBadge>{" "}
                            を空にしたまま、アーティスト欄へ{" "}
                            <CodeBadge>Mrs. GREEN APPLE — Brand New - Single</CodeBadge> のように「アーティスト ＋
                            空白つき EM ダッシュ（<CodeBadge>U+2014</CodeBadge>）＋
                            アルバム」を結合して渡してきます。放置するとアーティスト行にアルバム名まで出るうえ、カタログ検索語にアルバム名が二重に混ざって
                            iTunes 検索が空振りするため、<CodeBadge>split_combined_artist</CodeBadge>{" "}
                            がアルバム欄が空のときに限り最初の <CodeBadge>&quot; — &quot;</CodeBadge>{" "}
                            で2つに切り分けます（アルバム名に頻出する通常のハイフン{" "}
                            <CodeBadge>&quot; - &quot;</CodeBadge> では絶対に分割しません）。
                        </>
                    ) : (
                        <>
                            Second, Apple Music for Windows leaves SMTC’s <CodeBadge>AlbumTitle</CodeBadge> blank and
                            packs <CodeBadge>&lt;artist&gt; — &lt;album&gt;</CodeBadge> (spaced EM dash{" "}
                            <CodeBadge>U+2014</CodeBadge>) into the artist field—for example,{" "}
                            <CodeBadge>Mrs. GREEN APPLE — Brand New - Single</CodeBadge>. Left unsplit, it clutters the
                            Discord card and breaks iTunes lookups. Whenever the album field is empty,{" "}
                            <CodeBadge>split_combined_artist</CodeBadge> splits on the first spaced EM dash while
                            deliberately leaving ordinary hyphens (<CodeBadge>&quot; - &quot;</CodeBadge>) intact.
                        </>
                    )}
                </p>
            </section>
        </>
    );
}

const chapters = {
    overview: {
        Component: Overview,
        headings: [
            ["dormant-by-default", "音楽を聴いていない時間のコストをゼロにする", "Zero cost while no music is playing"],
            [
                "architecture-flow",
                "起動通知から休止（goDormant）までの1本道",
                "One path from launch events to goDormant()",
            ],
            ["windows-smtc", "Windows 版 SMTC で「無関係な動画」に起きない仕組み", "Staying asleep on Windows SMTC"],
        ],
    },
    "apple-events-and-memory": {
        Component: AppleEventsAndMemory,
        headings: [
            [
                "missing-position",
                "分散通知に欠けている「いま何秒目か」",
                "What the distributed notification leaves out",
            ],
            [
                "applescript-footprint",
                "NSAppleScript が残した +11 MB と FileIDMap の蓄積",
                "The +11 MB runtime and accumulating FileIDMap entries",
            ],
            [
                "raw-apple-events",
                "生の Apple Event（core/getd）による直接取得",
                "Sending raw core/getd Apple Events directly",
            ],
            [
                "ads-and-windows-metadata",
                "広告の除外と、Windows 版 Apple Music の結合文字列修復",
                "Filtering ads and repairing combined Windows SMTC strings",
            ],
        ],
    },
    "extensionless-youtube-music": {
        Component: ExtensionlessYouTubeMusic,
        headings: [
            [
                "perl-mediaremote",
                "macOS 15.4 の壁と /usr/bin/perl 経由の MediaRemote",
                "Reading MediaRemote via /usr/bin/perl on macOS 15.4+",
            ],
            [
                "disproved-assumptions",
                "通常動画との判別と、実測で外れた2つの仮説",
                "Separating regular videos and two disproved assumptions",
            ],
            [
                "firefox-mozlz4",
                "Firefox の recovery.jsonlz4 展開と約15秒の書き込み遅延",
                "Decoding Firefox’s mozlz4 session and its ~15-second lag",
            ],
            [
                "tri-state-catalog",
                "3段フォールバックと3値の CatalogOutcome",
                "Three-tier artwork lookup and tri-state CatalogOutcome",
            ],
        ],
    },
    "discord-ipc-and-parity": {
        Component: DiscordIpcAndParity,
        headings: [
            [
                "client-id-switching",
                "サービス名は Client ID で決まる — 再生元の選択と繋ぎ直し",
                "Service names follow Client IDs — source selection and reconnecting",
            ],
            [
                "debounce-and-equivalence",
                "0.8秒デバウンスと、再接続時に必ず忘れる LastSent",
                "0.8-second debouncing and forgetting LastSent on reconnect",
            ],
            [
                "shared-vectors-emoji",
                "家族絵文字の7倍ずれを捕まえた共有テストベクタ",
                "Catching a 7x family-emoji truncation drift with shared test vectors",
            ],
        ],
    },
};

export default function CeyradChapter({ chapterSlug }: { chapterSlug: string }) {
    const { locale } = useLocale();
    const book = CEYRAD_BOOKS[locale];
    const chapter = book.chapters.find(({ slug }) => slug === chapterSlug)!;
    const { Component, headings } = chapters[chapterSlug as keyof typeof chapters];
    const ja = locale === "ja";
    return (
        <BookLayout book={book} chapter={chapter} toc={headings.map(([id, jp, en]) => ({ id, title: ja ? jp : en }))}>
            <Component ja={ja} />
        </BookLayout>
    );
}
