type Translation = [ja: string, en: string];

interface CurstyleChapterMeta {
    slug: string;
    title: Translation;
    shortTitle: Translation;
    summary: Translation;
    files: string[];
}

export const chapters: CurstyleChapterMeta[] = [
    {
        slug: "overview",
        title: ["カーソルが変わるまでの3つの経路", "Three ways a cursor can change"],
        shortTitle: ["全体像", "Overview"],
        summary: [
            "アプリ内の試用、WindowServer への登録、実験的なオーバーレイを見渡します。",
            "Follow local previews, WindowServer registration, and the experimental overlay.",
        ],
        files: ["Package.swift", "AppModel.swift", "main.swift", "CCursorBridge.c", "UpdateService.swift"],
    },
    {
        slug: "formats-and-animation",
        title: ["異なるファイル形式を1つのカーソル表現に揃える", "Normalizing cursor formats and animation"],
        shortTitle: ["取り込みとアニメーション", "Import & animation"],
        summary: [
            "Windows と Mousecape の画像・用途・ホットスポットを揃え、可変長アニメを最大24コマにします。",
            "Normalize Windows and Mousecape images, roles, and hotspots, then fit variable timing into at most 24 frames.",
        ],
        files: [
            "WindowsCursorImporter.swift",
            "CapeImporter.swift",
            "CursorRep.swift",
            "AnimationTimeline.swift",
            "CursorTheme.swift",
        ],
    },
    {
        slug: "preview-and-editing",
        title: ["適用前に比べる。拡大しても元画像を残す", "Try before applying and keep the original pixels"],
        shortTitle: ["試用・編集・保存", "Tryout, editing & storage"],
        summary: [
            "局所プレビュー、Retina とドット絵、再起動をまたぐ編集履歴を追います。",
            "Understand local previews, sharp Retina scaling, and edit history that survives restarts.",
        ],
        files: [
            "CursorTryoutSurface.swift",
            "TryoutSession.swift",
            "CursorReplaceSheet.swift",
            "CursorEditorSheet.swift",
            "CursorEditing.swift",
            "ThemeLibrary.swift",
        ],
    },
    {
        slug: "apply-and-restore",
        title: ["登録を読み戻しで検証して、途中失敗から戻す", "Verify registration and recover from a partial apply"],
        shortTitle: ["適用と復元", "Apply & restore"],
        summary: [
            "書き込み前のスナップショット、ジャーナル、用途ごとの照合と復元を追います。",
            "Follow the pre-write snapshot, journal, per-role verification, and recovery.",
        ],
        files: [
            "Engine.swift",
            "Snapshot.swift",
            "CGSBackend.swift",
            "CCursorBridge.c",
            "CursorCatalog.swift",
            "SystemReset.swift",
        ],
    },
    {
        slug: "automatic-reapply",
        title: [
            "ログイン後に戻す処理が、手動の復元を打ち消さないようにする",
            "Reapplying after login without undoing a manual restore",
        ],
        shortTitle: ["ログインと自動再適用", "Login & reapplication"],
        summary: [
            "ヘルパーの監視、適用記録の再照合、再試行を止める条件を追います。",
            "Follow helper triggers, the journal recheck, and conditions that stop retries.",
        ],
        files: [
            "Helper.swift",
            "HelperService.swift",
            "AutoReapply.swift",
            "Snapshot.swift",
            "Diagnostics.swift",
            "LoginSession.swift",
        ],
    },
    {
        slug: "experimental-overlay",
        title: ["登録を使わずに描く実験的なオーバーレイ", "Drawing cursors with the experimental overlay"],
        shortTitle: ["実験的オーバーレイ", "Experimental overlay"],
        summary: [
            "元のカーソル形状との照合から、描画と標準表示への退避までを追います。",
            "Follow shape matching, overlay rendering, and fallback to the native cursor.",
        ],
        files: ["OverlayController.swift", "OverlayRenderer.swift", "OverlaySymbols.swift", "ShapeMatcher.swift"],
    },
];
