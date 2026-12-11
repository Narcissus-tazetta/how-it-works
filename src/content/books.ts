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

export const BOOKS: BookMeta[] = [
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
            "歩ける・掘れる・橋を架けられる・飛べる（エリトラ/ハッピーガスト）・電車に乗れるを「時間（tick）」で統一し、詳細 A*・航法グラフ・3D 粗層・非同期状態機械・45 ターゲットの Stonecutter 配布までを全7章・17枚の図解で解き明かします。",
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
                    "描画距離の外と中を繋ぐ多層アーキテクチャ、242ファイルの役割分担、徒歩・ネザー・空中・鉄道の4ルートを一望します。",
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
                    "層1粗ルートと層2廊下、現世窓外の地表逆向き Dijkstra（SurfaceCostToGo）、ネザー専用 4×4×4 ボクセル格子と次元別ガイド切替。",
                diagramCount: 3,
                files: [
                    "CoarseRouter.java",
                    "CorridorLegSolver.java",
                    "SurfaceCostToGo.java",
                    "VoxelTerrain.java",
                    "VoxelCostToGo.java",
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
                title: "ワールド・Xaero 地図・Diorama 描画と Stonecutter 45ノード配布",
                shortTitle: "描画とマルチローダー",
                summary:
                    "NavigationView と MapPathOverlay.Snapshot からの4出力、XaeroHookHealth の40tick監視、MC 1.16.5〜26.3 × 3ローダーの45ノード検証配布。",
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

export function findBook(slug: string): BookMeta | undefined {
    return BOOKS.find((book) => book.slug === slug);
}

export function findChapter(bookSlug: string, chapterSlug: string): ChapterMeta | undefined {
    return findBook(bookSlug)?.chapters.find((chapter) => chapter.slug === chapterSlug);
}
