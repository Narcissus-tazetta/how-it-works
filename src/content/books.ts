import { chapters as aiForDiscordChapters } from "../books/ai-for-discord/meta.js";
import { chapters as curstyleChapters } from "../books/curstyle/meta.js";
import type { Locale } from "../i18n/LocaleContext";

export interface ChapterMeta {
    slug: string;
    number: string;
    title: string;
    shortTitle: string;
    summary: string;
    diagramCount: number;
    files: string[];
}

export interface BookMeta {
    slug: string;
    title: string;
    shortName: string;
    subtitle: string;
    emoji: string;
    tags: string[];
    publishedAt: string;
    targetVersion?: string;
    repoUrl?: string;
    status: "published" | "planned";
    chapters: ChapterMeta[];
}

function aiForDiscordBook(locale: Locale): BookMeta {
    const ja = locale === "ja";
    const language = ja ? 0 : 1;
    return {
        slug: "ai-for-discord",
        shortName: "AI for Discord",
        title: ja
            ? "AI for Discord — 予算・思考量・表画像化まで制御する個人向けマルチ LLM Bot"
            : "AI for Discord — A Personal Multi-LLM Bot With Budget Ledger, Auto Routing, and Table PNGs",
        subtitle: ja
            ? "2つの Durable Object の役割分担、判定モデルによる Auto ルーティング、事前予約と後追い精算、Workers 上での表 PNG レンダリングまでを図解します。"
            : "How two Durable Objects handle 3-second Discord ACKs, difficulty-and-budget Auto routing, deferred cost settlement, and Resvg WASM table images.",
        emoji: "🤖",
        tags: ["TypeScript", "Cloudflare Workers", "Durable Objects", "Vercel AI Gateway", "Resvg WASM"],
        publishedAt: "2026-12-19",
        targetVersion: "a7a6c41",
        repoUrl: "https://github.com/Narcissus-tazetta/AI-for-Discord",
        status: "published",
        chapters: aiForDiscordChapters.map(({ slug, title, shortTitle, summary, files }, index) => ({
            slug,
            number: ja ? `第${index}章` : `Ch. ${index}`,
            title: title[language],
            shortTitle: shortTitle[language],
            summary: summary[language],
            diagramCount: 1,
            files,
        })),
    };
}

export const AI_FOR_DISCORD_BOOKS: Record<Locale, BookMeta> = {
    ja: aiForDiscordBook("ja"),
    en: aiForDiscordBook("en"),
};

function curstyleBook(locale: Locale): BookMeta {
    const ja = locale === "ja";
    const language = ja ? 0 : 1;
    return {
        slug: "curstyle",
        shortName: "Curstyle",
        title: ja
            ? "Curstyle — macOS のカーソルを差し替えて、元に戻す仕組み"
            : "Curstyle — How macOS Cursor Themes Apply and Restore",
        subtitle: ja
            ? "Windows カーソルの取り込み、適用前の試用、WindowServer への登録と読み戻し、ログイン後の再適用を図解します。"
            : "How Windows cursor files become macOS themes, from local tryout to verified WindowServer registration and reapplication at login.",
        emoji: "🖱️",
        tags: ["Swift", "AppKit", "WindowServer", "Retina"],
        publishedAt: "2026-12-16",
        targetVersion: "a5de9c5",
        repoUrl: "https://github.com/Narcissus-tazetta/Curstyle",
        status: "published",
        chapters: curstyleChapters.map(({ slug, title, shortTitle, summary, files }, index) => ({
            slug,
            number: ja ? `第${index}章` : `Ch. ${index}`,
            title: title[language],
            shortTitle: shortTitle[language],
            summary: summary[language],
            diagramCount: 1,
            files,
        })),
    };
}

export const CURSTYLE_BOOKS: Record<Locale, BookMeta> = {
    ja: curstyleBook("ja"),
    en: curstyleBook("en"),
};

export const CEYRAD_BOOKS: Record<Locale, BookMeta> = {
    ja: {
        slug: "ceyrad",
        shortName: "Ceyrad",
        title: "Ceyrad — 再生していない間は何もしない Discord Rich Presence",
        subtitle:
            "ポーリングゼロのイベント駆動、生の Apple Event による常駐メモリ半減、拡張機能なしの YouTube Music 検知、Swift と Rust を1つの JSON ベクタで揃える設計を解き明かします。",
        emoji: "🎧",
        tags: ["Swift", "Rust", "Apple Events", "MediaRemote", "Discord IPC"],
        publishedAt: "2026-12-14",
        targetVersion: "v0.2.0+",
        repoUrl: "https://github.com/Narcissus-tazetta/Ceyrad",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "第0章",
                title: "音楽が止まっている間、監視も接続も持たない",
                shortTitle: "全体設計図",
                summary:
                    "起動通知だけで目を覚まして goDormant() へ畳むライフサイクル、純粋データのメニューと状態通知、Windows の単一スレッド統合待機。",
                diagramCount: 1,
                files: [
                    "Sources/Ceyrad/AppLifecycleWatcher.swift",
                    "Sources/Ceyrad/AppDelegate.swift",
                    "Sources/Ceyrad/MenuModel.swift",
                    "Sources/Ceyrad/StatusLinesBuilder.swift",
                    "windows/src/smtc/mod.rs",
                    "windows/src/discord/pipe.rs",
                    "windows/src/winrt.rs",
                ],
            },
            {
                slug: "apple-events-and-memory",
                number: "第1章",
                title: "通知に足りない再生位置と、NSAppleScript が残した 13 MB",
                shortTitle: "通知と Apple Event",
                summary:
                    "分散通知の位置補完と初回バックオフ、NSAppleScript を生の Apple Event に置き換えて常駐メモリを半減させた実測、広告除外と Windows の結合文字列修復。",
                diagramCount: 1,
                files: [
                    "Sources/Ceyrad/PlayerNotificationObserver.swift",
                    "Sources/Ceyrad/MusicAppleEvents.swift",
                    "Sources/Ceyrad/ITunesSearchClient.swift",
                    "windows/src/core/track_metadata.rs",
                ],
            },
            {
                slug: "extensionless-youtube-music",
                number: "第2章",
                title: "ブラウザ拡張なしで YouTube Music だけを見分ける",
                shortTitle: "YouTube Music 検知",
                summary:
                    "macOS 15.4 以降の /usr/bin/perl 経由 MediaRemote 取得、通常動画との判別、Firefox の mozlz4 展開、表記揺れ多段照合と3値カタログ解決。",
                diagramCount: 2,
                files: [
                    "Sources/Ceyrad/NowPlayingAdapter.swift",
                    "Sources/Ceyrad/YouTubeMusic.swift",
                    "Sources/Ceyrad/FirefoxSession.swift",
                    "Sources/Ceyrad/YouTubeMusicSearch.swift",
                    "Sources/Ceyrad/AppDelegate+Catalog.swift",
                    "windows/src/core/aumid.rs",
                    "windows/src/catalog/mod.rs",
                ],
            },
            {
                slug: "discord-ipc-and-parity",
                number: "第3章",
                title: "Discord IPC の繋ぎ直しと、Swift・Rust を揃える共有ベクタ",
                shortTitle: "IPC と 2言語一致",
                summary:
                    "Client ID 切替と一時停止時のバッジ退避、2秒天井つきデバウンスとソケット堅牢化、家族絵文字の7倍ずれを捕まえた共有テストベクタ。",
                diagramCount: 2,
                files: [
                    "Sources/Ceyrad/Models.swift",
                    "Sources/Ceyrad/ActivityBuilder.swift",
                    "Sources/Ceyrad/DiscordRPCClient.swift",
                    "Sources/Ceyrad/PauseHideTimer.swift",
                    "Sources/Ceyrad/Text.swift",
                    "windows/src/core/debouncer.rs",
                    "spec/activity_vectors.json",
                ],
            },
        ],
    },
    en: {
        slug: "ceyrad",
        shortName: "Ceyrad",
        title: "Ceyrad — A Discord Rich Presence Client That Does Nothing Until Music Plays",
        subtitle:
            "Zero-polling event-driven architecture, halving resident memory with raw Apple Events, extensionless YouTube Music detection, and keeping Swift and Rust in lockstep with shared JSON test vectors.",
        emoji: "🎧",
        tags: ["Swift", "Rust", "Apple Events", "MediaRemote", "Discord IPC"],
        publishedAt: "2026-12-14",
        targetVersion: "v0.2.0+",
        repoUrl: "https://github.com/Narcissus-tazetta/Ceyrad",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "Ch. 0",
                title: "No watchers, sockets, or timers while the music is off",
                shortTitle: "Architecture",
                summary:
                    "Lifecycle wakeups funneling into goDormant(), pure-data menus with explicit failure reporting, and Windows’ single-threaded overlapped wait loop.",
                diagramCount: 1,
                files: [
                    "Sources/Ceyrad/AppLifecycleWatcher.swift",
                    "Sources/Ceyrad/AppDelegate.swift",
                    "Sources/Ceyrad/MenuModel.swift",
                    "Sources/Ceyrad/StatusLinesBuilder.swift",
                    "windows/src/smtc/mod.rs",
                    "windows/src/discord/pipe.rs",
                    "windows/src/winrt.rs",
                ],
            },
            {
                slug: "apple-events-and-memory",
                number: "Ch. 1",
                title: "Filling in the missing playback position — and the 13 MB NSAppleScript left behind",
                shortTitle: "Apple Events & Memory",
                summary:
                    "On-demand position backfill and startup backoff, halving resident memory with raw Apple Events, filtering ads, and splitting combined Windows SMTC strings.",
                diagramCount: 1,
                files: [
                    "Sources/Ceyrad/PlayerNotificationObserver.swift",
                    "Sources/Ceyrad/MusicAppleEvents.swift",
                    "Sources/Ceyrad/ITunesSearchClient.swift",
                    "windows/src/core/track_metadata.rs",
                ],
            },
            {
                slug: "extensionless-youtube-music",
                number: "Ch. 2",
                title: "Detecting YouTube Music in the browser without an extension",
                shortTitle: "YouTube Music Detection",
                summary:
                    "Reading MediaRemote via /usr/bin/perl on macOS 15.4+, separating regular videos, decoding Firefox mozlz4 sessions, multi-tier normalization, and tri-state outcomes.",
                diagramCount: 2,
                files: [
                    "Sources/Ceyrad/NowPlayingAdapter.swift",
                    "Sources/Ceyrad/YouTubeMusic.swift",
                    "Sources/Ceyrad/FirefoxSession.swift",
                    "Sources/Ceyrad/YouTubeMusicSearch.swift",
                    "Sources/Ceyrad/AppDelegate+Catalog.swift",
                    "windows/src/core/aumid.rs",
                    "windows/src/catalog/mod.rs",
                ],
            },
            {
                slug: "discord-ipc-and-parity",
                number: "Ch. 3",
                title: "Discord IPC switching and shared vectors that keep Swift and Rust identical",
                shortTitle: "IPC & Cross-OS Parity",
                summary:
                    "Client ID reconnections, pause badge fallbacks, ceiling-bounded debouncing and socket hardening, and the shared JSON vectors that caught a 7x emoji truncation bug.",
                diagramCount: 2,
                files: [
                    "Sources/Ceyrad/Models.swift",
                    "Sources/Ceyrad/ActivityBuilder.swift",
                    "Sources/Ceyrad/DiscordRPCClient.swift",
                    "Sources/Ceyrad/PauseHideTimer.swift",
                    "Sources/Ceyrad/Text.swift",
                    "windows/src/core/debouncer.rs",
                    "spec/activity_vectors.json",
                ],
            },
        ],
    },
};

export const TIMETREE_BOOKS: Record<Locale, BookMeta> = {
    ja: {
        slug: "timetree-sync",
        shortName: "TimeTree 同期",
        title: "TimeTree ↔ Google Calendar — 予定を両方で編集したら？",
        subtitle:
            "時刻とタイトルの同時編集、削除と更新の衝突、API が整えた値。Rust の同期処理を、1組の予定を追いながら読み解きます。",
        emoji: "🗓️",
        tags: ["Rust", "Cloudflare Workers", "D1", "Three-way Merge"],
        publishedAt: "2026-12-13",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "第0章",
                title: "2つのカレンダーを、1組ずつ同期する",
                shortTitle: "全体設計図",
                summary: "約3時間ごとの同期が、両側の取得・ID の照合・差分の反映をどの順番で進めるか。",
                diagramCount: 1,
                files: ["worker/src/sync.rs", "core/src/event.rs"],
            },
            {
                slug: "three-way-merge",
                number: "第1章",
                title: "タイトルと時刻を別々に変えても、両方残せる",
                shortTitle: "三方向マージ",
                summary: "側ごとに持つ前回値と項目単位の変更検出で、互いの編集を合流させる仕組み。",
                diagramCount: 1,
                files: ["core/src/merge.rs", "core/src/event.rs"],
            },
            {
                slug: "deletions-and-retries",
                number: "第2章",
                title: "削除と編集が重なったとき、どう復元するか",
                shortTitle: "削除・中断・再試行",
                summary: "削除を伝える条件と、外部 API への書き込み直後に同期が止まった場合の扱い。",
                diagramCount: 1,
                files: ["worker/src/sync.rs", "worker/src/store.rs", "core/src/google.rs"],
            },
        ],
    },
    en: {
        slug: "timetree-sync",
        shortName: "TimeTree Sync",
        title: "TimeTree ↔ Google Calendar — What if you edit both?",
        subtitle:
            "Follow one event through a Rust sync engine as it handles simultaneous edits, deletion conflicts, and values normalized by an API.",
        emoji: "🗓️",
        tags: ["Rust", "Cloudflare Workers", "D1", "Three-way Merge"],
        publishedAt: "2026-12-13",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "Ch. 0",
                title: "Syncing two calendars, one event pair at a time",
                shortTitle: "Architecture",
                summary:
                    "How the worker fetches both calendars, matches event IDs, and applies changes about every three hours.",
                diagramCount: 1,
                files: ["worker/src/sync.rs", "core/src/event.rs"],
            },
            {
                slug: "three-way-merge",
                number: "Ch. 1",
                title: "Change the title and time separately, and keep both edits",
                shortTitle: "Three-way Merge",
                summary: "How per-side baselines and field-by-field comparisons combine edits from both calendars.",
                diagramCount: 1,
                files: ["core/src/merge.rs", "core/src/event.rs"],
            },
            {
                slug: "deletions-and-retries",
                number: "Ch. 2",
                title: "Recovering when deletion collides with an edit",
                shortTitle: "Deletion and Retries",
                summary: "When deletion propagates and what happens if a run stops just after a remote write.",
                diagramCount: 1,
                files: ["worker/src/sync.rs", "worker/src/store.rs", "core/src/google.rs"],
            },
        ],
    },
};

export const BOOKS_JA: BookMeta[] = [
    AI_FOR_DISCORD_BOOKS.ja,
    CURSTYLE_BOOKS.ja,
    CEYRAD_BOOKS.ja,
    TIMETREE_BOOKS.ja,
    {
        slug: "livewallpaper",
        shortName: "LiveWallpaper",
        title: "LiveWallpaper 完全解剖 — macOS で「動く壁紙」を作る全技術",
        subtitle:
            "「デスクトップの一番奥に動画を流す」だけでも壁だらけの macOS 上で、ウィンドウ制御・動画/Web再生・GPU 描画・省電力・安全装置・自動切替・配信サーバーまでをどう組み合わせているか、全8章・24枚の図解で設計図ごと解き明かします。",
        emoji: "🖼️",
        tags: ["Swift", "AppKit", "AVFoundation", "Metal", "QuickJS", "Cloudflare Workers"],
        publishedAt: "2026-12-10",
        targetVersion: "v1.5.3",
        repoUrl: "https://github.com/Narcissus-tazetta/LiveWallpaper",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "第0章",
                title: "全体設計図: 7つの部品と1枚の壁紙が画面に届くまで",
                shortTitle: "全体設計図",
                summary: "アプリ全体を7つの機能ブロックに分解し、起動から壁紙表示までのデータの流れを一望します。",
                diagramCount: 2,
                files: ["WallpaperModel.swift", "AppDelegate.swift", "PlayerView.swift"],
            },
            {
                slug: "window-and-space",
                number: "第1章",
                title: "デスクトップの裏に窓を敷く（画面の重なり順・複数モニター・仮想デスクトップ）",
                shortTitle: "窓と Space 制御",
                summary:
                    "アイコンの後ろに透明な窓を滑り込ませ、クリックを素通りさせ、全仮想デスクトップ追従とカーソルエフェクトを実現する方法。",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Windowing.swift",
                    "WallpaperModel+Spaces.swift",
                    "CGSSpacesBridge.swift",
                    "CursorEffectsOverlayView.swift",
                ],
            },
            {
                slug: "video-and-loop",
                number: "第2章",
                title: "動画を滑らかに繰り返す（プレイヤー7層構造・途中ループ・軽量プロキシ）",
                shortTitle: "動画再生とループ",
                summary:
                    "Apple 標準ループ機能の落とし穴回避、4K 軽量化、GIF/HDR 対応、さらに Web 壁紙への入力・曲情報・システム音声ブリッジまで。",
                diagramCount: 4,
                files: [
                    "PlayerView.swift",
                    "WallpaperLoopBuilder.swift",
                    "LightweightProxyCache.swift",
                    "AnimatedImageTranscoder.swift",
                    "WebPlayerView.swift",
                ],
            },
            {
                slug: "metal-engine",
                number: "第3章",
                title: "リアルタイム 3D・粒子・エフェクトを描く Metal エンジン",
                shortTitle: "Metal シーンエンジン",
                summary:
                    "GPU の6段階描画と3つの最適化、裏デコード停止に加え、Draco/MeshOptimizer 展開・Core ML 深度推定・Bluestein FFT 音声連動を解説。",
                diagramCount: 4,
                files: [
                    "SceneRenderer+Composite.swift",
                    "SceneParticleSimulator.swift",
                    "SceneModelRenderer.swift",
                    "SceneAI.swift",
                    "SceneAudioAnalyzer.swift",
                ],
            },
            {
                slug: "power-state-machine",
                number: "第4章",
                title: "見えないときに電気を食わない 3段階省電力とディープサスペンド",
                shortTitle: "省電力ステートマシン",
                summary:
                    "他のアプリに隠れたら静止画で止め、10秒後にデコーダを解放し、バッテリー時は自動で画質を落とす制御。",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Coverage.swift",
                    "WallpaperModel+DeepSuspend.swift",
                    "WallpaperModel+PowerPolicy.swift",
                ],
            },
            {
                slug: "script-sandbox",
                number: "第5章",
                title: "安全に動きをプログラムできる JavaScript 実行箱と指紋承認",
                shortTitle: "QuickJS サンドボックス",
                summary:
                    "無限ループやメモリ暴走で Mac を固まらせない時間・メモリ制限と、コードの指紋 (SHA-256) を照合して変更時に再承認を求める仕組み。",
                diagramCount: 2,
                files: ["SceneFrameEvaluator.swift", "SceneScriptRuntime.swift", "SceneScriptPermissions.swift"],
            },
            {
                slug: "auto-switch",
                number: "第6章",
                title: "時間帯・太陽の動き・集中モードで壁紙を自動切替する",
                shortTitle: "自動切替・太陽・集中",
                summary:
                    "13種の変化イベントをまとめる評価エンジン、日の出日の入り計算と MET Norway 天気取得、集中モード DB の読み方。",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Schedule.swift",
                    "SolarDay.swift",
                    "ScheduleWeather.swift",
                    "FocusModeStore.swift",
                ],
            },
            {
                slug: "os-and-store",
                number: "第7章",
                title: "ロック画面への動画同期・配布ファイル (.lwpkg)・コミュニティ Store の裏側",
                shortTitle: "OS統合・.lwpkg・Store",
                summary:
                    "ロック画面同期、.lwpkg と Quick Look、Cloudflare Store に加え、スクリーンセーバー連携と署名・自動化基盤を解説。",
                diagramCount: 3,
                files: [
                    "LockScreenSyncService.swift",
                    "PackageTypes.swift",
                    "store-worker/src/index.ts",
                    "LiveWallpaperSaverView.swift",
                    "GlobalHotKeyCenter.swift",
                ],
            },
        ],
    },
    {
        slug: "xaeronav",
        shortName: "XaeroNav",
        title: "XaeroNav 完全解剖 — Minecraft 長距離経路探索の多層設計",
        subtitle:
            "歩ける・掘れる・橋を架けられる・飛べる（エリトラ/ハッピーガスト）・電車に乗れるを「時間（tick）」で統一し、詳細 A*・航法グラフ・3D 粗層・非同期状態機械・49 ターゲットの Stonecutter 配布までを全7章・17枚の図解で解き明かします。",
        emoji: "🧭",
        tags: ["Java", "Minecraft", "A*", "Navigation Graph", "Voxel", "Stonecutter"],
        publishedAt: "2026-12-11",
        targetVersion: "v1.3.1+",
        repoUrl: "https://github.com/Narcissus-tazetta/XaeroNav",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "第0章",
                title: "全体設計図: 5つの探索層と1本のルートが画面に届くまで",
                shortTitle: "全体設計図",
                summary:
                    "描画距離の外と中を繋ぐ多層アーキテクチャ、244ファイルの役割分担、徒歩・ネザー・空中・鉄道の4ルートを一望します。",
                diagramCount: 2,
                files: ["PathfindingState.java", "AStarPathfinder.java", "WindowField.java"],
            },
            {
                slug: "cost-and-astar",
                number: "第1章",
                title: "「時間（tick）」で統一したコスト設計と詳細 A*",
                shortTitle: "時間コストと詳細 A*",
                summary:
                    "Minecraft 本体の物理漸化式から導く移動コスト、段差手間 3.0 tick、掘削跡を踏まない PathEdits、ノード数打ち切りと部分経路を解説。",
                diagramCount: 2,
                files: [
                    "ActionCosts.java",
                    "DigCost.java",
                    "AStarPathfinder.java",
                    "GroundMoves.java",
                    "PathEdits.java",
                ],
            },
            {
                slug: "nav-graph",
                number: "第2章",
                title: "航法グラフ: 読み込み済み範囲の「残りコストの地図」",
                shortTitle: "航法グラフ",
                summary:
                    "半径 224/160 ブロックの窓、水平8×垂直2の殻（SectionShell）、逆向き Dial 法、3種の経路モードと ETA 倍率学習を解説。",
                diagramCount: 3,
                files: [
                    "NavGraph.java",
                    "WindowField.java",
                    "SectionShell.java",
                    "NavGraphGuide.java",
                    "FarScaleCalibration.java",
                ],
            },
            {
                slug: "coarse-and-voxel",
                number: "第3章",
                title: "描画距離の外を読む: 層1 粗いルート・層2 廊下・ネザー 3D 粗層",
                shortTitle: "粗い層とネザー 3D 粗層",
                summary:
                    "層1粗ルートと層2廊下、現世窓外の地表逆向き Dijkstra（SurfaceCostToGo）、ネザー専用 4×4×4 ボクセル格子、ネザーの先行生成と窓の縁での打ち切り、次元別ガイド切替。",
                diagramCount: 3,
                files: [
                    "CoarseRouter.java",
                    "CorridorLegSolver.java",
                    "SurfaceCostToGo.java",
                    "VoxelTerrain.java",
                    "VoxelCostToGo.java",
                    "NetherPrefetch.java",
                    "WindowEdge.java",
                ],
            },
            {
                slug: "streaming-lifecycle",
                number: "第4章",
                title: "歩きながら経路を育てる: 非同期所有権・継ぎ足し・合流・見直し・詰まり回復",
                shortTitle: "非同期と経路の育成",
                summary:
                    "generation 照合と不変スナップショット、継ぎ足し・合流・見直し・定期検証、ネザー128ブロック先行確定、4段階エスカレーションと経由地。",
                diagramCount: 3,
                files: [
                    "PathfindingState.java",
                    "PathfindingExecutor.java",
                    "Extend.java",
                    "Splice.java",
                    "RouteReview.java",
                    "PathValidator.java",
                ],
            },
            {
                slug: "flight-and-transit",
                number: "第5章",
                title: "エリトラ空中経路・鉄道（トロッコ/MTR/Create）・乗り物・ネザー近道",
                shortTitle: "空中・鉄道・乗り物",
                summary:
                    "6ブロック角 AirGrid・SkyGuide・ハッピーガスト飛行、MTR/CRN 鉄道とエスカレーター、オウムガイ・Sable 乗り物と次元跨ぎ換算。",
                diagramCount: 2,
                files: [
                    "AirGrid.java",
                    "SkyGuide.java",
                    "GhastFlight.java",
                    "RailNetwork.java",
                    "TransitService.java",
                    "CrnTransit.java",
                    "DimensionHop.java",
                ],
            },
            {
                slug: "rendering-and-multiloader",
                number: "第6章",
                title: "ワールド・Xaero 地図・Diorama 描画と Stonecutter 49ノード配布",
                shortTitle: "描画とマルチローダー",
                summary:
                    "NavigationView と MapPathOverlay.Snapshot からの4出力、XaeroHookHealth の40tick監視、MC 1.16.5〜26.4 × 3ローダーの49ノード検証配布。",
                diagramCount: 2,
                files: [
                    "PathRenderer.java",
                    "MapPathOverlay.java",
                    "XaeroHookHealth.java",
                    "stonecutter.properties.toml",
                ],
            },
        ],
    },
];

export const BOOKS_EN: BookMeta[] = [
    AI_FOR_DISCORD_BOOKS.en,
    CURSTYLE_BOOKS.en,
    CEYRAD_BOOKS.en,
    TIMETREE_BOOKS.en,
    {
        slug: "livewallpaper",
        shortName: "LiveWallpaper",
        title: "LiveWallpaper Deep Dive — The Full Engineering Behind Animated Desktop Wallpapers on macOS",
        subtitle:
            "Even simply playing a video behind desktop icons on macOS is full of hidden obstacles. Across 8 chapters and 24 diagrams, this book unpacks window layering, video/Web playback, Metal GPU rendering, power management, QuickJS sandboxing, automated switching, and the Cloudflare community store.",
        emoji: "🖼️",
        tags: ["Swift", "AppKit", "AVFoundation", "Metal", "QuickJS", "Cloudflare Workers"],
        publishedAt: "2026-12-10",
        targetVersion: "v1.5.3",
        repoUrl: "https://github.com/Narcissus-tazetta/LiveWallpaper",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "Ch. 0",
                title: "System Blueprint: 7 Core Subsystems & How a Wallpaper Reaches the Screen",
                shortTitle: "System Blueprint",
                summary:
                    "Breaks the entire app into 7 functional blocks and traces the end-to-end data flow from launch to pixels on screen.",
                diagramCount: 2,
                files: ["WallpaperModel.swift", "AppDelegate.swift", "PlayerView.swift"],
            },
            {
                slug: "window-and-space",
                number: "Ch. 1",
                title: "Sliding a Window Behind the Desktop (Z-Order, Multi-Display & Spaces)",
                shortTitle: "Windows & Spaces",
                summary:
                    "How to place a borderless, click-through window behind desktop icons, follow every virtual Space, and render cursor effects.",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Windowing.swift",
                    "WallpaperModel+Spaces.swift",
                    "CGSSpacesBridge.swift",
                    "CursorEffectsOverlayView.swift",
                ],
            },
            {
                slug: "video-and-loop",
                number: "Ch. 2",
                title: "Seamless Video Looping (7-Layer Player, Mid-Clip Loops & Lightweight Proxies)",
                shortTitle: "Video & Looping",
                summary:
                    "Avoiding Apple's AVPlayerLooper pitfalls, 4K proxy transcoding, GIF/HDR support, plus input, Now Playing, and system audio bridges for Web wallpapers.",
                diagramCount: 4,
                files: [
                    "PlayerView.swift",
                    "WallpaperLoopBuilder.swift",
                    "LightweightProxyCache.swift",
                    "AnimatedImageTranscoder.swift",
                    "WebPlayerView.swift",
                ],
            },
            {
                slug: "metal-engine",
                number: "Ch. 3",
                title: "Real-Time 3D, Particles & Effects in the Metal Scene Engine",
                shortTitle: "Metal Scene Engine",
                summary:
                    "The 6-stage GPU pipeline, 3 pixel-exact optimizations, background decode stopping, Draco/MeshOptimizer decompression, Core ML depth estimation, and Bluestein FFT audio reactivity.",
                diagramCount: 4,
                files: [
                    "SceneRenderer+Composite.swift",
                    "SceneParticleSimulator.swift",
                    "SceneModelRenderer.swift",
                    "SceneAI.swift",
                    "SceneAudioAnalyzer.swift",
                ],
            },
            {
                slug: "power-state-machine",
                number: "Ch. 4",
                title: "Zero-Waste Power Management: 3-Stage Pause & Deep Suspend",
                shortTitle: "Power State Machine",
                summary:
                    "Freezing on a still frame when occluded by other windows, releasing decoders after 10 seconds, and throttling quality on battery power.",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Coverage.swift",
                    "WallpaperModel+DeepSuspend.swift",
                    "WallpaperModel+PowerPolicy.swift",
                ],
            },
            {
                slug: "script-sandbox",
                number: "Ch. 5",
                title: "Safe Programmable Motion: QuickJS Sandbox & SHA-256 Fingerprints",
                shortTitle: "QuickJS Sandbox",
                summary:
                    "Enforcing strict time and memory budgets so scripts can never freeze macOS, paired with SHA-256 fingerprint approval on every code change.",
                diagramCount: 2,
                files: ["SceneFrameEvaluator.swift", "SceneScriptRuntime.swift", "SceneScriptPermissions.swift"],
            },
            {
                slug: "auto-switch",
                number: "Ch. 6",
                title: "Automatic Switching by Time, Solar Position, Weather & Focus Mode",
                shortTitle: "Auto-Switch & Solar",
                summary:
                    "Unifying 13 trigger sources in one evaluation engine, NOAA sunrise/sunset math, MET Norway weather caching, and reading the macOS Focus Mode DB.",
                diagramCount: 3,
                files: [
                    "WallpaperModel+Schedule.swift",
                    "SolarDay.swift",
                    "ScheduleWeather.swift",
                    "FocusModeStore.swift",
                ],
            },
            {
                slug: "os-and-store",
                number: "Ch. 7",
                title: "Lock Screen Sync, .lwpkg Packages & the Cloudflare Community Store",
                shortTitle: "OS Integration & Store",
                summary:
                    "Lock screen Aerial syncing, .lwpkg bundles with Quick Look, Cloudflare Workers/R2/D1 Store, screensaver integration, and signing/automation.",
                diagramCount: 3,
                files: [
                    "LockScreenSyncService.swift",
                    "PackageTypes.swift",
                    "store-worker/src/index.ts",
                    "LiveWallpaperSaverView.swift",
                    "GlobalHotKeyCenter.swift",
                ],
            },
        ],
    },
    {
        slug: "xaeronav",
        shortName: "XaeroNav",
        title: "XaeroNav Deep Dive — Multi-Layer Long-Distance Pathfinding in Minecraft",
        subtitle:
            "Unifying walking, digging, bridging, flying (Elytra & Happy Ghast), and riding trains under a single currency — time in ticks. Across 7 chapters and 17 diagrams, explore detailed A*, navigation graphs, 3D coarse voxel routing, async streaming state machines, and 49-target Stonecutter builds.",
        emoji: "🧭",
        tags: ["Java", "Minecraft", "A*", "Navigation Graph", "Voxel", "Stonecutter"],
        publishedAt: "2026-12-11",
        targetVersion: "v1.3.1+",
        repoUrl: "https://github.com/Narcissus-tazetta/XaeroNav",
        status: "published",
        chapters: [
            {
                slug: "overview",
                number: "Ch. 0",
                title: "System Blueprint: 5 Planning Layers & How a Route Reaches the Screen",
                shortTitle: "System Blueprint",
                summary:
                    "An overview of the multi-layer architecture bridging loaded and unloaded chunks, how 244 files divide responsibilities, and the 4 routing modes.",
                diagramCount: 2,
                files: ["PathfindingState.java", "AStarPathfinder.java", "WindowField.java"],
            },
            {
                slug: "cost-and-astar",
                number: "Ch. 1",
                title: "Tick-Unified Cost Modeling & Detailed A*",
                shortTitle: "Tick Costs & A*",
                summary:
                    "Deriving movement costs from Minecraft's physics recurrence, the 3.0-tick step penalty, PathEdits for tracking dug blocks, and node-budget partial paths.",
                diagramCount: 2,
                files: [
                    "ActionCosts.java",
                    "DigCost.java",
                    "AStarPathfinder.java",
                    "GroundMoves.java",
                    "PathEdits.java",
                ],
            },
            {
                slug: "nav-graph",
                number: "Ch. 2",
                title: "Navigation Graph: A Remaining-Cost Map of the Loaded World",
                shortTitle: "Navigation Graph",
                summary:
                    "224/160-block sliding windows, 8x2 SectionShell faces, reverse Dial's algorithm, 3 routing modes, and online ETA scale calibration.",
                diagramCount: 3,
                files: [
                    "NavGraph.java",
                    "WindowField.java",
                    "SectionShell.java",
                    "NavGraphGuide.java",
                    "FarScaleCalibration.java",
                ],
            },
            {
                slug: "coarse-and-voxel",
                number: "Ch. 3",
                title: "Beyond Render Distance: Coarse Routing, Corridors & Nether 3D Voxels",
                shortTitle: "Coarse & 3D Voxels",
                summary:
                    "Layer-1 coarse routes and Layer-2 corridors, Overworld reverse surface Dijkstra (SurfaceCostToGo), Nether 4x4x4 voxel grids, Nether prefetch with window-edge termination, and per-dimension guide selection.",
                diagramCount: 3,
                files: [
                    "CoarseRouter.java",
                    "CorridorLegSolver.java",
                    "SurfaceCostToGo.java",
                    "VoxelTerrain.java",
                    "VoxelCostToGo.java",
                    "NetherPrefetch.java",
                    "WindowEdge.java",
                ],
            },
            {
                slug: "streaming-lifecycle",
                number: "Ch. 4",
                title: "Growing Routes While Walking: Async Ownership, Extend, Splice, Review & Recovery",
                shortTitle: "Async Route Lifecycle",
                summary:
                    "Generation checks and immutable snapshots, extending, splicing, periodic review/validation, Nether 128-block lookahead commits, 4-stage escalation, and waypoints.",
                diagramCount: 3,
                files: [
                    "PathfindingState.java",
                    "PathfindingExecutor.java",
                    "Extend.java",
                    "Splice.java",
                    "RouteReview.java",
                    "PathValidator.java",
                ],
            },
            {
                slug: "flight-and-transit",
                number: "Ch. 5",
                title: "Elytra Flight, Rail Transit (Minecart / MTR / Create), Mounts & Nether Shortcuts",
                shortTitle: "Flight & Transit",
                summary:
                    "6-block AirGrid, SkyGuide, Happy Ghast flight, MTR/CRN rail networks and escalators, Nautilus & Sable mounts, and cross-dimension 1:8 coordinate shortcuts.",
                diagramCount: 2,
                files: [
                    "AirGrid.java",
                    "SkyGuide.java",
                    "GhastFlight.java",
                    "RailNetwork.java",
                    "TransitService.java",
                    "CrnTransit.java",
                    "DimensionHop.java",
                ],
            },
            {
                slug: "rendering-and-multiloader",
                number: "Ch. 6",
                title: "World, Xaero Map & Diorama Rendering + 49-Node Stonecutter Distribution",
                shortTitle: "Rendering & Multiloader",
                summary:
                    "4 visual outputs from NavigationView & MapPathOverlay.Snapshot, 40-tick XaeroHookHealth monitoring, and verified 49-target builds across MC 1.16.5–26.4.",
                diagramCount: 2,
                files: [
                    "PathRenderer.java",
                    "MapPathOverlay.java",
                    "XaeroHookHealth.java",
                    "stonecutter.properties.toml",
                ],
            },
        ],
    },
];

// Kept for build-time tools (e.g. vite.config.ts sitemapPlugin)
export const BOOKS: BookMeta[] = BOOKS_JA;

export function getBooks(locale: Locale): BookMeta[] {
    return locale === "en" ? BOOKS_EN : BOOKS_JA;
}

export function findBook(slug: string, locale: Locale = "ja"): BookMeta | undefined {
    return getBooks(locale).find((book) => book.slug === slug);
}

export function findChapter(bookSlug: string, chapterSlug: string, locale: Locale = "ja"): ChapterMeta | undefined {
    return findBook(bookSlug, locale)?.chapters.find((chapter) => chapter.slug === chapterSlug);
}
