import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";

export function SystemArchitectureDiagram() {
    return (
        <DiagramCard
            id="fig-0-1"
            number="図 0-1"
            title="LiveWallpaper 全体アーキテクチャ図（GitDiagram マップ）"
            caption="7つの部品がどう繋がっているかを示す設計図です。気になる箱をクリックすると、その仕組みを詳しく解説する章へ直接ジャンプできます。"
            interactiveHint="箱をクリックで各章へ移動"
            hasInteractiveNodes
            viewBox="0 0 960 648"
            minWidth={660}
            legend={[
                { label: "窓口・画面制御", tone: "sky" },
                { label: "再生・GPU描画", tone: "indigo" },
                { label: "安全実行・省電力", tone: "emerald" },
                { label: "自動切替・時間計算", tone: "amber" },
                { label: "OS連携・外部共有", tone: "violet" },
            ]}
        >
            <DiagDefs prefix="arch" />

            {/* Top: Entry & State Hub */}
            <DiagGroup
                x={20}
                y={24}
                w={920}
                h={112}
                label="アプリ全体の中枢（メニュー・設定・状態管理）"
                tone="slate"
            />
            <DiagNode
                x={42}
                y={46}
                w={240}
                h={74}
                title="アプリ起動・メニューバー常駐"
                subtitle="AppDelegate / LiveWallpaper.swift"
                lines={["ホットキー・URLスキーム・更新確認"]}
                tone="slate"
            />
            <DiagNode
                x={340}
                y={42}
                w={280}
                h={82}
                title="中央司令塔: WallpaperModel"
                subtitle="Core/Models/WallpaperModel.swift"
                lines={["現在の壁紙・表示先・設定を統括"]}
                tone="sky"
                badge="中枢"
                to="/books/livewallpaper/overview"
            />
            <DiagNode
                x={678}
                y={46}
                w={240}
                h={74}
                title="設定画面・シーンエディタ"
                subtitle="Features/Settings & SceneEditor"
                lines={["ライブラリ管理・トリム編集・レイヤー編集"]}
                tone="slate"
            />
            <DiagArrow d="M 282 83 L 338 83" tone="slate" prefix="arch" label="指示" labelX={310} labelY={70} />
            <DiagArrow d="M 678 83 L 622 83" tone="sky" prefix="arch" label="操作" labelX={650} labelY={70} />

            {/* Middle Left: Windowing & Power */}
            <DiagGroup x={20} y={168} w={290} h={272} label="デスクトップ配置と省電力" tone="sky" />
            <DiagNode
                x={40}
                y={192}
                w={250}
                h={98}
                title="ウィンドウ階層 & Space 制御"
                subtitle="Windowing / CGSSpacesBridge"
                lines={["アイコン背後に透明窓を配置", "SkyLight 動的ロードで Space 監視"]}
                tone="sky"
                to="/books/livewallpaper/window-and-space"
            />
            <DiagNode
                x={40}
                y={312}
                w={250}
                h={106}
                title="省電力ステートマシン"
                subtitle="Coverage / DeepSuspend / Power"
                lines={["occlusionState で被覆検知", "10秒でデコーダ解放・電源監視"]}
                tone="emerald"
                to="/books/livewallpaper/power-state-machine"
            />

            {/* Middle Center: Playback & Metal & JS */}
            <DiagGroup x={335} y={168} w={305} h={272} label="描画エンジン（動画 + GPU + JS）" tone="indigo" />
            <DiagNode
                x={355}
                y={192}
                w={265}
                h={78}
                title="動画再生・イントロ付きループ"
                subtitle="PlayerView / WallpaperLoopBuilder"
                lines={["AVPlayerLooper + 軽量プロキシ生成"]}
                tone="indigo"
                to="/books/livewallpaper/video-and-loop"
            />
            <DiagNode
                x={355}
                y={280}
                w={265}
                h={78}
                title="Metal シーンエンジン"
                subtitle="SceneRenderer / Model / Particle"
                lines={["3D・粒子・効果・player = nil 最適化"]}
                tone="indigo"
                to="/books/livewallpaper/metal-engine"
            />
            <DiagNode
                x={355}
                y={368}
                w={265}
                h={58}
                title="QuickJS サンドボックス"
                subtitle="SceneFrameEvaluator / Permissions"
                tone="emerald"
                to="/books/livewallpaper/script-sandbox"
            />

            {/* Middle Right: Automation */}
            <DiagGroup x={665} y={168} w={275} h={272} label="自動切替エンジン" tone="amber" />
            <DiagNode
                x={685}
                y={196}
                w={235}
                h={100}
                title="スケジュール & 太陽計算"
                subtitle="Schedule.swift / SolarDay.swift"
                lines={["13種のトリガーから先勝ち評価", "緯度経度から日の出/日の入りを算出"]}
                tone="amber"
                to="/books/livewallpaper/auto-switch"
            />
            <DiagNode
                x={685}
                y={316}
                w={235}
                h={100}
                title="集中モード DB 監視"
                subtitle="FocusModeStore.swift"
                lines={["DoNotDisturb JSON を直読み", "ファイル置換イベントを即検知"]}
                tone="amber"
                to="/books/livewallpaper/auto-switch"
            />

            {/* Bottom: OS Integration & Store */}
            <DiagGroup
                x={20}
                y={476}
                w={920}
                h={150}
                label="OS 深くへの統合・配布形式・コミュニティ Store"
                tone="violet"
            />
            <DiagNode
                x={42}
                y={504}
                w={275}
                h={104}
                title="ロック画面動画同期 (macOS 26+)"
                subtitle="LockScreenSyncService.swift"
                lines={["公式 Aerial 枠を一時借用＆返却", "WallpaperAgent 再起動で反映"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />
            <DiagNode
                x={342}
                y={504}
                w={275}
                h={104}
                title=".lwpkg 配布 ＆ Quick Look"
                subtitle="PackageExporter / ThumbnailProvider"
                lines={["動画・シーン・トリムを ZIP 梱包", "Finder 上でサムネイルを即描画"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />
            <DiagNode
                x={642}
                y={504}
                w={275}
                h={104}
                title="コミュニティ Store API"
                subtitle="Cloudflare Workers + R2 + D1"
                lines={["一時URL で R2 へ直接アップロード", "メール審査トークン・自動却下 Cron"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />

            {/* Connections from Hub */}
            <DiagArrow d="M 410 124 L 165 190" tone="sky" prefix="arch" label="窓構築" labelX={270} labelY={152} />
            <DiagArrow d="M 480 124 L 480 190" tone="indigo" prefix="arch" label="再生指示" labelX={515} labelY={154} />
            <DiagArrow d="M 550 124 L 800 194" tone="amber" prefix="arch" label="切替判定" labelX={685} labelY={152} />

            {/* Cross-module arrows */}
            <DiagArrow d="M 165 290 L 165 310" tone="emerald" prefix="arch" />
            <DiagArrow
                d="M 290 365 L 353 326"
                tone="emerald"
                prefix="arch"
                label="停止/復帰"
                labelX={322}
                labelY={330}
            />
            <DiagArrow d="M 487 270 L 487 278" tone="indigo" prefix="arch" />
            <DiagArrow d="M 487 358 L 487 366" tone="emerald" prefix="arch" />
            <DiagArrow d="M 802 296 L 802 314" tone="amber" prefix="arch" />

            {/* Downward arrows to OS/Store */}
            <DiagArrow d="M 180 418 L 180 502" tone="violet" prefix="arch" />
            <DiagArrow
                d="M 480 440 L 480 502"
                tone="violet"
                prefix="arch"
                dashed
                label="書き出し動画"
                labelX={525}
                labelY={458}
            />
            <DiagArrow d="M 780 440 L 780 502" tone="violet" prefix="arch" dashed />
        </DiagramCard>
    );
}

export function WallpaperLifecycleDiagram() {
    return (
        <DiagramCard
            id="fig-0-2"
            number="図 0-2"
            title="壁紙を1つ選ぶと画面に映るまでの 3 種類のルート"
            caption="選んだ壁紙が「動画」「Metal シーン」「Web ページ」のどれかによって描画経路が分岐します。シーンの準備中は下の焼き出し動画を表示して待ち時間を隠します。"
            viewBox="0 0 920 330"
            minWidth={650}
        >
            <DiagDefs prefix="flow" />

            <DiagNode
                x={20}
                y={104}
                w={150}
                h={106}
                title="1. 壁紙を選択"
                subtitle="手動 / 自動切替"
                lines={["動画・シーン・Web", "のいずれかを決定"]}
                tone="slate"
            />
            <DiagArrow d="M 170 157 L 204 157" tone="sky" prefix="flow" />

            <DiagNode
                x={206}
                y={104}
                w={175}
                h={106}
                title="2. 種類と軽量設定判定"
                subtitle="PlaybackPolicy / Proxy"
                lines={["バッテリー時等は動画を", "1280px/30fps へ変更"]}
                tone="amber"
            />

            <DiagArrow d="M 381 124 L 420 56" tone="indigo" prefix="flow" label="動画" labelX={398} labelY={76} />
            <DiagArrow d="M 381 157 L 420 157" tone="violet" prefix="flow" label="シーン" labelX={400} labelY={144} />
            <DiagArrow d="M 381 190 L 420 264" tone="sky" prefix="flow" label="Web" labelX={398} labelY={240} />

            <DiagNode
                x={422}
                y={18}
                w={238}
                h={78}
                title="3a. 動画プレイヤー起動"
                subtitle="AVQueuePlayer + Looper"
                lines={["トリム・イントロ付きループ再生"]}
                tone="indigo"
            />
            <DiagNode
                x={422}
                y={110}
                w={238}
                h={98}
                title="3b. Metal シーン生成"
                subtitle="SceneMetalLayer.buildRenderer"
                lines={["準備中は下の焼き出し動画を流し", "完成後に動画表示を切る (player=nil)"]}
                tone="violet"
            />
            <DiagNode
                x={422}
                y={222}
                w={238}
                h={84}
                title="3c. Web ページ読み込み"
                subtitle="WebPlayerView (WKWebView)"
                lines={["ローカル HTML/URL を表示し", "音声・メディア情報を JS へ通知"]}
                tone="sky"
            />

            <DiagArrow d="M 660 57 L 698 142" tone="indigo" prefix="flow" />
            <DiagArrow d="M 660 159 L 698 159" tone="violet" prefix="flow" />
            <DiagArrow d="M 660 264 L 698 176" tone="sky" prefix="flow" />

            <DiagNode
                x={700}
                y={96}
                w={200}
                h={124}
                title="4. 壁紙窓に載せて監視"
                subtitle="NSWindow + Coverage"
                lines={[
                    "desktopWindow 階層に配置",
                    "occlusionState で隠れ監視",
                    "Web は 60秒、動画は 10秒で",
                    "ディープサスペンドへ移行",
                ]}
                tone="emerald"
            />
        </DiagramCard>
    );
}
