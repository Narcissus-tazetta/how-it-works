type Translation = [ja: string, en: string];

interface AiForDiscordChapterMeta {
    slug: string;
    title: Translation;
    shortTitle: Translation;
    summary: Translation;
    files: string[];
}

export const chapters: AiForDiscordChapterMeta[] = [
    {
        slug: "overview",
        title: [
            "3秒の受付から15分の回答まで — 2つの Durable Object の役割分担",
            "From a 3-second ACK to a 15-minute answer: two Durable Objects",
        ],
        shortTitle: ["全体設計図", "Overview"],
        summary: [
            "Ed25519 署名検証、KV と Cron を使わない構成、JobDO と StateDO の alarm 設計、設定画面の即時受付を見渡します。",
            "Follow Ed25519 verification, why KV and Cron are skipped, how JobDO and StateDO split alarms, and fast settings ACKs.",
        ],
        files: [
            "src/index.ts",
            "src/discord/verify.ts",
            "src/discord/commands.ts",
            "src/discord/interactions.ts",
            "src/settings/dispatch.ts",
            "src/durable-objects/job-do.ts",
            "src/durable-objects/state-do.ts",
            "wrangler.toml",
        ],
    },
    {
        slug: "auto-routing",
        title: [
            "質問の難しさ・思考量・予算からモデルを選ぶ Auto ルーティング",
            "Auto routing by difficulty, thinking headroom, and per-answer budget",
        ],
        shortTitle: ["Auto ルーティング", "Auto routing"],
        summary: [
            "判定専用モデルでの3択分類、思考余地の自動降格、公開指標と価格の順位付け、無料 Auto と Anthropic API 直結を追います。",
            "Trace 3-way classification, thinking headroom step-downs, score-and-cost ranking, free-only Auto, and direct Anthropic calls.",
        ],
        files: ["src/ai/routing.ts", "src/ai/answer.ts", "src/ai/gateway.ts", "src/ai/anthropic.ts"],
    },
    {
        slug: "catalog-and-evaluation",
        title: [
            "公開指標と独自テストでモデル一覧を育て続ける仕組み",
            "Keeping the model catalog curated with public reviews and probes",
        ],
        shortTitle: ["カタログと評価", "Catalog & evaluation"],
        summary: [
            "欠損を弾くカタログ取込、revision による自動失効、90日 TTL の公開指標採用表、有料/無料別の小規模テストと再開制御を解説します。",
            "Explore fail-closed catalog parsing, revision-based invalidation, 90-day benchmark reviews, and checkpointed probes.",
        ],
        files: [
            "src/models/registry.ts",
            "src/models/evaluation.ts",
            "src/models/benchmark-reviews.ts",
            "src/models/benchmark-snapshot.ts",
            "scripts/review-models.py",
            "src/settings/ui.ts",
        ],
    },
    {
        slug: "budget-and-cost",
        title: [
            "事前予約と後追い精算で守り切る予算台帳と確定費用の表示",
            "Protecting budgets with upfront reservations and deferred settlement",
        ],
        shortTitle: ["予算台帳と精算", "Budget & settlement"],
        summary: [
            "SQLite 台帳の事前予約、課金不明エラーを解放しない原則、StateDO の台帳精算と JobDO の回答フッター追記を追います。",
            "Follow synchronous SQLite reservations, retaining unknown-billing failures, ledger settlement, and post-delivery cost footers.",
        ],
        files: [
            "src/ai/budget.ts",
            "src/ai/answer.ts",
            "src/durable-objects/state-do.ts",
            "src/durable-objects/job-do.ts",
            "src/shared/currency.ts",
        ],
    },
    {
        slug: "streaming-and-tables",
        title: [
            "レート制限に合わせる逐次表示と、Workers 上での表 PNG 化",
            "Rate-limit-paced streaming and rendering Markdown tables as PNGs",
        ],
        shortTitle: ["逐次表示と表画像化", "Streaming & tables"],
        summary: [
            "X-RateLimit によるフレーム間隔調整、再生成時の安全な差し替え、Resvg WASM による表画像化と段階的フォールバックを解説します。",
            "See dynamic edit pacing, safe regeneration swaps, Resvg WASM table rendering, CSV formula guards, and graceful fallbacks.",
        ],
        files: [
            "src/discord/live-reply.ts",
            "src/discord/chunk.ts",
            "src/discord/tables.ts",
            "src/discord/table-image.ts",
            "src/discord/answer-source.ts",
            "src/discord/api.ts",
        ],
    },
    {
        slug: "history-and-attachments",
        title: [
            "会話履歴の復元、添付ファイルの課金抑制、検索・リンクの制御",
            "Rebuilding history, curbing attachment costs, and web tool guards",
        ],
        shortTitle: ["履歴・添付・検索", "History & attachments"],
        summary: [
            "キャッシュ優先と返信チェーン復元、表の元 Markdown 読み戻し、直近2ターン添付制限、PDF 検証と Web ツール制御を追います。",
            "Trace cached vs. reply-chain history, restoring table sources, 2-turn attachment pruning, PDF checks, and web tools.",
        ],
        files: [
            "src/discord/history.ts",
            "src/discord/answer-source.ts",
            "src/ai/gateway.ts",
            "src/ai/routing.ts",
            "src/durable-objects/state-do.ts",
        ],
    },
];
