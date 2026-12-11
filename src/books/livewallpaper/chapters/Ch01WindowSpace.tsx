import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH01_TOC: ChapterTocItem[] = [
    { id: "z-order", title: "1. 画面の重なり順（Z軸）とクリック素通りの仕組み" },
    { id: "multi-display", title: "2. 複数モニターとウィンドウ再利用・専用プレイヤー" },
    { id: "spaces-bridge", title: "3. 非公開 Space API を安全に使う技術" },
    { id: "override-cascade", title: "4. 「どの壁紙を出すか」の優先順位ルール" },
    { id: "cursor-effects", title: "5. デスクトップ上に重ねるカーソルエフェクト" },
];

export function Ch01WindowSpace() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "window-and-space")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH01_TOC}>
            <section>
                <h2 id="z-order">1. 画面の重なり順（Z軸）とクリック素通りの仕組み</h2>
                <IntuitionBox>
                    <p>
                        Mac の画面は奥から手前へ向かって何枚ものガラス板（ウィンドウ）が重なっており、 macOS
                        の画面合成係（<CodeBadge>WindowServer</CodeBadge>
                        ）がそれぞれの「高さ（レベル番号）」を見て順番に重ねています。 LiveWallpaper は
                        <strong>「macOS 標準の壁紙よりは手前、デスクトップのアイコンよりは奥」</strong>
                        というピンポイントの高さに、枠なしウィンドウを差し込んでいます。
                    </p>
                </IntuitionBox>

                <p>
                    「見た目の重なり順（どっちが手前に映るか）」とは別に、「マウスクリックを誰が受け取るか」も非常に重要です。
                    もし壁紙ウィンドウがクリックを拾ってしまうと、何もないデスクトップ上でドラッグ選択したり、
                    表示オプションで <CodeBadge>offset = +1</CodeBadge>
                    （アイコンより手前）にしたときアイコンに触れなくなったりします。
                    そこでウィンドウの奥行き位置とクリック透過（<CodeBadge>ignoresMouseEvents = true</CodeBadge>
                    ）をセットで設定します。
                </p>

                <DiagramCard
                    id="fig-1-1"
                    number="図 1-1"
                    title="macOS 画面の Z 軸（手前 → 奥）とクリックの通り道"
                    caption="左が「見た目の重なり順」、右が「offset 設定による位置の変化とクリック透過の役割」です。"
                    viewBox="0 0 900 355"
                    minWidth={700}
                >
                    <DiagDefs prefix="ch1z" />
                    <DiagGroup
                        x={20}
                        y={22}
                        w={450}
                        h={310}
                        label="見た目の重なり順（上ほど手前・下ほど奥）"
                        tone="slate"
                    />

                    <DiagNode
                        x={44}
                        y={48}
                        w={400}
                        h={48}
                        title="1. メニューバー・Dock・通常のアプリ窓"
                        subtitle="レベル: normal (0) 〜 status (25)"
                        tone="slate"
                    />
                    <DiagNode
                        x={44}
                        y={110}
                        w={400}
                        h={52}
                        title="2. Finder のデスクトップ層（アイコン・背景）"
                        subtitle="デスクトップ上のフォルダ・ファイルを受け持つ"
                        tone="amber"
                    />
                    <DiagNode
                        x={44}
                        y={176}
                        w={400}
                        h={68}
                        title="3. LiveWallpaper ウィンドウ (既定 offset = 0)"
                        subtitle="CGWindowLevelForKey(.desktopWindow) + 0"
                        lines={["標準壁紙の前・アイコンの奥の隙間に配置"]}
                        tone="sky"
                        badge="既定位置"
                    />
                    <DiagNode
                        x={44}
                        y={258}
                        w={400}
                        h={52}
                        title="4. macOS 標準の静止画壁紙 / Aerial"
                        subtitle="一番奥のシステム背景"
                        tone="indigo"
                    />

                    {/* Right side: click & offset */}
                    <DiagGroup x={500} y={22} w={380} h={310} label="高さ調整とクリックの通り道" tone="sky" />
                    <DiagNode
                        x={522}
                        y={48}
                        w={336}
                        h={80}
                        title="offset = +1 の場合（アイコンの手前へ）"
                        subtitle="アイコンを隠して壁紙全面を見せたいとき"
                        lines={["Finder アイコンより手前（層1と2の間）に移動"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={522}
                        y={142}
                        w={336}
                        h={82}
                        title="ignoresMouseEvents = true（クリック透過）"
                        subtitle="壁紙窓はマウス操作を一切受け取らない"
                        lines={[
                            "どの高さに居ても、クリックは背後にある",
                            "Finder デスクトップや空き領域へそのまま抜ける",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={522}
                        y={238}
                        w={336}
                        h={76}
                        title="Space 追従 & クラッシュ防止"
                        subtitle=".canJoinAllSpaces / .stationary / .ignoresCycle"
                        lines={[
                            "Mission Control で散らず Cmd+Tab に出ない",
                            "isReleasedWhenClosed = false で二重解放防止",
                        ]}
                        tone="emerald"
                    />

                    <DiagArrow
                        d="M 520 88 L 446 106"
                        tone="amber"
                        prefix="ch1z"
                        dashed
                        label="移動先"
                        labelX={484}
                        labelY={78}
                    />
                    <DiagArrow d="M 520 184 L 446 206" tone="sky" prefix="ch1z" />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+Windowing.swift"
                    title="壁紙ウィンドウに「壁紙らしさ」を与える設定"
                    kindLabel="実コード抜粋"
                    code={`func applyWindowOptions(_ window: NSWindow) {
    let baseLevel = Int(CGWindowLevelForKey(.desktopWindow))
    let levelValue: Int = baseLevel + desktopLevelOffset.rawValue
    window.level = NSWindow.Level(rawValue: levelValue)

    var behavior: NSWindow.CollectionBehavior = [
        .canJoinAllSpaces, .stationary, .ignoresCycle
    ]
    if useFullScreenAuxiliary {
        behavior.insert(.fullScreenAuxiliary)
    }
    window.collectionBehavior = behavior
}`}
                    annotations={[
                        {
                            label: "2〜4行目 (.desktopWindow)",
                            text: "macOS に「デスクトップ背景の高さ番号」を直接問い合わせ、微調整値（-1 / 0 / +1）を足して窓の高さを決めています。OS バージョンで番号が変わってもズレません。",
                        },
                        {
                            label: "7行目 (.stationary)",
                            text: "Mission Control（全ウィンドウ一覧）を開いたとき、普通の窓のように縮小して飛び散らず、背景としてその場にじっと留まらせる指定です。",
                        },
                        {
                            label: "7行目 (.ignoresCycle)",
                            text: "Command + Tab でアプリを切り替える対象や、ウィンドウ循環から壁紙窓を外します。",
                        },
                        {
                            label: "9〜11行目 (.fullScreenAuxiliary)",
                            text: "別のアプリがフルスクリーンになった空間にも、補助ウィンドウとして存在できるようにするオプションです。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="multi-display">2. 複数モニターとウィンドウ再利用・専用プレイヤー</h2>
                <p>
                    Mac
                    に外部モニターを繋いだり抜いたりしたとき、毎回すべてのウィンドウを破棄して作り直すと画面が一瞬チカッと点滅します。
                    そこで <CodeBadge>rebuildVideoWindows()</CodeBadge> は、ディスプレイ固有の番号（
                    <CodeBadge>NSScreenNumber</CodeBadge>）をキーにして
                    <strong>すでに作ってあるウィンドウをできる限り再利用</strong>します。
                </p>
                <p>
                    また、全画面で同じ動画を流すときは1つのプレイヤー（<CodeBadge>sharedPlayer</CodeBadge>
                    ）を複数の画面で共有して映像の読み込み負担（デコード負荷）を1本分に抑えつつ、
                    「サブ画面だけ別の動画を固定したい」という画面には専用のプレイヤー（
                    <CodeBadge>dedicatedPlayer</CodeBadge>）を割り当てます。
                </p>

                <DiagramCard
                    id="fig-1-2"
                    number="図 1-2"
                    title="マルチディスプレイ時のウィンドウ再利用とプレイヤー共有"
                    caption="同じディスプレイIDのウィンドウはそのまま使い回し、抜かれたモニターの窓だけを安全に退役 (retire) させます。"
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch1m" />
                    <DiagGroup x={20} y={24} w={260} h={230} label="接続中の画面 (NSScreen)" tone="slate" />
                    <DiagNode
                        x={40}
                        y={54}
                        w={220}
                        h={56}
                        title="内蔵ディスプレイ"
                        subtitle="ID: 1 (メイン)"
                        tone="sky"
                    />
                    <DiagNode
                        x={40}
                        y={124}
                        w={220}
                        h={56}
                        title="外部ディスプレイ"
                        subtitle="ID: 2 (別壁紙を指定)"
                        tone="amber"
                    />
                    <DiagNode
                        x={40}
                        y={194}
                        w={220}
                        h={46}
                        title="外されたモニター"
                        subtitle="旧 ID: 3 → 一覧から消滅"
                        tone="rose"
                    />

                    <DiagGroup x={320} y={24} w={260} h={230} label="ウィンドウ照合 (再利用)" tone="sky" />
                    <DiagNode
                        x={340}
                        y={54}
                        w={220}
                        h={56}
                        title="既存 Window #1 を再利用"
                        subtitle="ちらつきゼロでサイズ更新"
                        tone="sky"
                    />
                    <DiagNode
                        x={340}
                        y={124}
                        w={220}
                        h={56}
                        title="既存 Window #2 を再利用"
                        subtitle="個別動画用のビューを装着"
                        tone="amber"
                    />
                    <DiagNode
                        x={340}
                        y={194}
                        w={220}
                        h={46}
                        title="retireObsoleteWindows"
                        subtitle="player=nil 後に close()"
                        tone="rose"
                    />

                    <DiagGroup x={620} y={24} w={240} h={230} label="動画プレイヤー割り当て" tone="indigo" />
                    <DiagNode
                        x={640}
                        y={54}
                        w={200}
                        h={76}
                        title="共有プレイヤー"
                        subtitle="sharedPlayer (AVQueuePlayer)"
                        lines={["1本のデコード結果を複数画面へ"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={640}
                        y={148}
                        w={200}
                        h={84}
                        title="画面専用プレイヤー"
                        subtitle="dedicatedSlotsByScreenID"
                        lines={["ピン留め画面・Web個別画面用"]}
                        tone="amber"
                    />

                    <DiagArrow d="M 260 82 L 338 82" tone="sky" prefix="ch1m" />
                    <DiagArrow d="M 260 152 L 338 152" tone="amber" prefix="ch1m" />
                    <DiagArrow d="M 260 217 L 338 217" tone="rose" prefix="ch1m" />
                    <DiagArrow d="M 560 82 L 638 88" tone="indigo" prefix="ch1m" />
                    <DiagArrow d="M 560 152 L 638 184" tone="amber" prefix="ch1m" />
                </DiagramCard>
            </section>

            <section>
                <h2 id="spaces-bridge">3. 非公開 Space API を安全に使う技術</h2>
                <p>
                    「仮想デスクトップ（Space 1 / Space 2）ごとに別の壁紙を割り当てたい」とき、実は macOS には{" "}
                    <strong>「いま何番目の Space が表示されているか」を返す公式 API がありません。</strong>
                </p>
                <p>
                    そこで LiveWallpaper は、WhichSpace や yabai といった多くの Mac ユーティリティでも使われている macOS
                    内部ライブラリ（
                    <CodeBadge>SkyLight.framework</CodeBadge>）の関数 <CodeBadge>CGSCopyManagedDisplaySpaces</CodeBadge>{" "}
                    を使います。ただし、将来の macOS
                    アップデートでその内部関数が消えてもアプリ自体が起動不能にならないよう、
                    <strong>
                        「アプリ起動時に部品を直接固定せず、動いている最中にOSの箱から名前で探して見つかれば使う」
                    </strong>
                    という保険を掛けています。
                </p>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/CGSSpacesBridge.swift"
                    title="dlopen / dlsym で非公開関数を安全に探す"
                    kindLabel="実コード抜粋"
                    code={`var handle = dlopen(nil, RTLD_LAZY)
var copySymbol = dlsym(handle, "CGSCopyManagedDisplaySpaces")

if copySymbol == nil {
    handle = dlopen(
        "/System/Library/PrivateFrameworks/SkyLight.framework/SkyLight",
        RTLD_LAZY
    )
    copySymbol = dlsym(handle, "CGSCopyManagedDisplaySpaces")
}
// 見つからなければ isAvailable = false に落として通常動作を続行`}
                    annotations={[
                        {
                            label: "1・5行目 (dlopen)",
                            text: "部品の入った「箱（共有ライブラリ）」をプログラムの実行中に開く操作です。先にアプリ内に読み込まれているか探し、無ければ SkyLight.framework の箱を開きます。",
                        },
                        {
                            label: "2・9行目 (dlsym)",
                            text: "開いた箱の中から「CGSCopyManagedDisplaySpaces」という名前の関数を探します。直接固定で繋がないため、OS の更新で関数名が消えても起動不能になりません。",
                        },
                        {
                            label: "11行目 (失敗時の扱い)",
                            text: "もし見つからなくてもアプリ全体を落とさず、「仮想デスクトップ（Space）ごとに別壁紙を割り当てる機能だけオフ」にして残りの機能はすべて普通に動かし続けます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="override-cascade">4. 「どの壁紙を出すか」の優先順位ルール</h2>
                <p>
                    画面が増えたり Space
                    ごとに設定できたりすると、「結局いまこの画面にはどの壁紙を出せばいいのか？」を迷わず決めるルールが必要になります。
                    LiveWallpaper では、下の図のように{" "}
                    <strong>狭い範囲ほど強い（Space ＞ モニター ＞ 全体共有）</strong> という3段カスケードで決定します。
                </p>

                <DiagramCard
                    id="fig-1-3"
                    number="図 1-3"
                    title="表示する壁紙を決める3段階の優先順位カスケード"
                    caption="まず「今の Space 専用」を探し、無ければ「このモニター専用」、それも無ければ「全員共通の壁紙」を使います。"
                    viewBox="0 0 860 220"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch1c" />
                    <DiagNode
                        x={24}
                        y={54}
                        w={220}
                        h={98}
                        title="優先度 1: Space 固定"
                        subtitle="spaceVideoOverrides[spaceID]"
                        lines={["「この仮想デスクトップだけ」", "と指定された壁紙があれば採用"]}
                        tone="violet"
                        badge="最強"
                    />
                    <DiagArrow
                        d="M 244 103 L 306 103"
                        tone="slate"
                        prefix="ch1c"
                        label="未設定なら"
                        labelX={275}
                        labelY={86}
                    />

                    <DiagNode
                        x={308}
                        y={54}
                        w={230}
                        h={98}
                        title="優先度 2: モニター固定"
                        subtitle="displayVideoOverrides[screenID]"
                        lines={["「外部モニターだけ別壁紙」", "の指定があれば採用"]}
                        tone="amber"
                    />
                    <DiagArrow
                        d="M 538 103 L 600 103"
                        tone="slate"
                        prefix="ch1c"
                        label="未設定なら"
                        labelX={569}
                        labelY={86}
                    />

                    <DiagNode
                        x={602}
                        y={54}
                        w={234}
                        h={98}
                        title="優先度 3: 全体共有"
                        subtitle="currentVideoPath / Web"
                        lines={["通常の選択中・自動切替・", "プレイリストの壁紙を採用"]}
                        tone="sky"
                        badge="既定"
                    />
                </DiagramCard>

                <Callout variant="pitfall" title="Space 切り替え直後に壁紙が消えないようにするコツ">
                    <p>
                        macOS はウィンドウを跨いで Space
                        を切り替えるとき、画面の再描画タイミングによっては一時的に古い絵が残ることがあります。
                        LiveWallpaper は <CodeBadge>NSWorkspace.activeSpaceDidChangeNotification</CodeBadge>（Space
                        切替の通知）を受け取ると、 対象 Space
                        の壁紙を再計算し、少しの待ち時間（デバウンス）を挟んでプレイヤーや Web
                        ビューを安全に差し替えます。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="cursor-effects">5. デスクトップ上に重ねるカーソルエフェクト</h2>
                <p>
                    壁紙ウィンドウの中には、動画やシーンだけでなくマウスに反応する演出層{" "}
                    <CodeBadge>CursorEffectsOverlayView</CodeBadge> も載っています。
                    <CodeBadge>CursorTracker</CodeBadge> が現在カーソルのあるモニターと画面座標を追い、
                    壁紙と減光レイヤーのすぐ上に次の2種類のエフェクトを Core Animation で軽く描きます。
                </p>
                <ul>
                    <li>
                        <strong>スポットライト:</strong> 黒い <CodeBadge>CALayer</CodeBadge> に円形グラデーションの{" "}
                        <CodeBadge>mask</CodeBadge> を付け、カーソル座標へ追従させることで周囲を暗く落とします。
                        別モニターへカーソルが移ると自動でフェードアウトします。
                    </li>
                    <li>
                        <strong>カーソル軌跡（トレイル）:</strong> <CodeBadge>CAEmitterLayer</CodeBadge> を加算合成（
                        <CodeBadge>.additive</CodeBadge>）で動かし、マウス移動中だけ粒子を発生させます。
                    </li>
                </ul>
                <p>
                    このオーバーレイ自身も <CodeBadge>hitTest(_:)</CodeBadge> が常に <CodeBadge>nil</CodeBadge>{" "}
                    を返す設計になっており、デスクトップ上のクリックやドラッグ選択を一切邪魔しません。
                </p>
            </section>
        </BookLayout>
    );
}
