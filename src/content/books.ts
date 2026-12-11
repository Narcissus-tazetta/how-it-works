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
        title: "XaeroNav 完全解剖 — Minecraft 長距離経路探索の3階層設計",
        subtitle:
            "歩ける・掘れる・飛べる（エリトラ）を「時間コスト」で統一し、詳細 A*・航法グラフ・3D 粗層を組み合わせて数千ブロック先の道を引く仕組み。（執筆予定）",
        emoji: "🧭",
        tags: ["Java", "Minecraft", "A*", "Navigation Graph", "Voxel"],
        publishedAt: "執筆予定",
        repoUrl: "https://github.com/Narcissus-tazetta/XaeroNav",
        status: "planned",
        chapters: [],
    },
];

export function findBook(slug: string): BookMeta | undefined {
    return BOOKS.find((book) => book.slug === slug);
}

export function findChapter(bookSlug: string, chapterSlug: string): ChapterMeta | undefined {
    return findBook(bookSlug)?.chapters.find((chapter) => chapter.slug === chapterSlug);
}
