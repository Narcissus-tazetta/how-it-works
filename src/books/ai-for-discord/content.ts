type Translation = [ja: string, en: string];

export const sectionsByChapter: Record<string, { id: string; title: Translation; paragraphs: Translation[] }[]> = {
    overview: [
        {
            id: "why-two-dos",
            title: ["3秒の受付制限と2つの Durable Object", "The 3-second ACK window and two Durable Objects"],
            paragraphs: [
                [
                    "Discord の Interactions Endpoint は、リクエストを受け取ってから3秒以内に応答を返さないと失敗扱いになります。一方で Cloudflare Workers の fetch ハンドラは CPU 時間が 10 ms、ctx.waitUntil() も30秒で打ち切られます。生成 AI の回答は数十秒から数分かかるため、受付と実行を完全に切り離す必要があります。",
                    "Discord's Interactions Endpoint fails any request that does not respond within 3 seconds. Meanwhile, a Cloudflare Worker fetch handler has a 10 ms CPU limit and ctx.waitUntil() is capped at 30 seconds. Because AI answers take anywhere from seconds to minutes, intake and execution must be separated completely.",
                ],
                [
                    "AI for Discord は、受付でまず即座に defer（処理中応答）を返し、重い処理はすべて最大15分の実行枠を持つ Durable Object の alarm() へ渡します。Durable Object はインスタンスごとに alarm を1つしか持てないため、質問や設定操作ごとに interaction.token で名前を付けた専用インスタンス JobDO を立て、同時リクエスト同士の衝突を防いでいます。",
                    "AI for Discord immediately returns a deferred acknowledgement and hands all slow work to a Durable Object alarm(), which gets a 15-minute wall-clock window. Because each Durable Object only has one alarm, every interaction spawns its own JobDO keyed by interaction.token so concurrent requests never overwrite each other's alarm.",
                ],
                [
                    "個人設定、再生成用の会話記録、モデル一覧と評価状態、月間予算台帳のようにリクエストをまたいで残す状態は、グローバル単一インスタンスの StateDO に集約します。Workers KV を使わないのは、同一アカウントの別 Worker が KV の日次上限を半分ほど消費しているためで、別枠課金の Durable Object SQLite にすべて収めています。Cron 枠も使わず、StateDO の単一 alarm に「確定費用の後追い回収（秒〜分）」と「カタログ更新・自動評価（日次）」の2つのスケジュールを相乗りさせています。",
                    "State that outlives a single interaction—user preferences, regeneration records, the model catalog and evaluations, and the monthly budget ledger—lives in a singleton StateDO. The project deliberately avoids Workers KV because another Worker on the same account already consumes half the account-wide daily KV quota; Durable Object SQLite is metered separately. It also uses no Cron trigger, multiplexing fast cost settlement (seconds to minutes) and daily catalog maintenance onto StateDO's single alarm.",
                ],
            ],
        },
        {
            id: "verification-and-fast-ack",
            title: ["署名検証と、DO を待たない設定画面の受付", "Signature verification and fast settings ACKs"],
            paragraphs: [
                [
                    "Worker の入口（src/index.ts）は、Discord が送った生のボディ文字列をそのまま WebCrypto の Ed25519（src/discord/verify.ts）で検証します。一度 JSON パースして再シリアライズするとバイト列が変わって署名が一致しなくなるためです。公開鍵はインポート後にメモリへキャッシュし、不正な署名には 401 を返します（Discord はエンドポイント登録時に意図的な不正署名で 401 を確認します）。許可ユーザーは ALLOWED_USER_IDS で照合し、User Install と Guild Install の両方（integration_types: [0, 1], contexts: [0, 1, 2]）に対応します。コマンド定義（src/discord/commands.ts）は実行時ルーターと登録スクリプト（scripts/register-commands.ts）で共有し、旧 /claude や「Claudeに続けて聞く」も互換維持します。ハンドラ内で予期しない例外が起きても 500 で放置せず、日本語の非公開エラーを返します。",
                    "The Worker entry (src/index.ts) verifies Discord's Ed25519 signature against the exact raw request body using native WebCrypto (src/discord/verify.ts)—parsing and re-serializing JSON would alter the bytes. Imported public keys are cached in memory, and invalid signatures return 401 so Discord's endpoint registration probe passes. Only users listed in ALLOWED_USER_IDS are accepted across both User Install and Guild Install (integration_types: [0, 1], contexts: [0, 1, 2]). Command definitions (src/discord/commands.ts) are shared between the runtime router and registration script (scripts/register-commands.ts), keeping legacy /claude and Claude context menus working, and unexpected errors return a private Japanese message instead of a 500 timeout.",
                ],
                [
                    "/settings や設定パネルのボタン操作は、StateDO のコールドスタートやメンテナンス中だと 3 秒の受付枠を食い潰す恐れがあります。そこで src/settings/dispatch.ts が設定系の Interaction だけを入口で判定し、Durable Object RPC を一切待たずに ctx.waitUntil() で JobDO へ投入して即座に defer を返します。また、右クリックメニュー「AIに続けて聞く」はモーダル送信時に元メッセージ情報が届かないため、モーダルを開く前に modal:<interactionId> 名義の JobDO へ 15 分 TTL で元メッセージを退避（stashMessage）し、送信後に同じ JobDO を引き継いで実行します。",
                    "Because a cold start or maintenance run in StateDO could eat into Discord's 3-second window, src/settings/dispatch.ts intercepts /settings and its component clicks at the edge, immediately returns a deferred ACK, and enqueues a JobDO job via ctx.waitUntil() without awaiting any DO RPC. For the 'Continue with AI' context menu, Discord omits the resolved target message on modal submit, so the Worker stashes it in a JobDO keyed by modal:<interactionId> with a 15-minute TTL and reuses that same object when the modal is submitted.",
                ],
            ],
        },
        {
            id: "alarm-idempotency",
            title: ["alarm の自動リトライで二重課金しない工夫", "Preventing double billing on alarm retries"],
            paragraphs: [
                [
                    "Cloudflare の alarm() は途中で例外や切断が起きると自動でリトライされます。そのままでは推論 API への二重課金や回答の二重投稿が起きるため、JobDO は処理を始める前に done フラグをストレージへ書き込みます。再試行された alarm が done を検知したら推論は二度と走らせません。",
                    "Cloudflare automatically retries an alarm() after a failure or dropped connection. To prevent double-charging inference or posting duplicate replies, JobDO writes a done flag before running any billable or visible step; a retried alarm sees the flag and refuses to rerun the job.",
                ],
                [
                    "一方で、最初の試行が例外処理（catch）にすら届かず強制終了した場合は、ユーザーが「応答待ち」のまま取り残されます。そこで JobDO は Discord へ何かしら返答した時点で answered フラグを立てておき、リトライ側の alarm が done && !answered を見つけたときだけエラーを通知してからストレージを掃除します。回答配信後に確定費用の追跡（CostWatch）が必要な場合は、通常ジョブの削除後に同じ JobDO へ costWatch を保存し、alarm をそのまま費用ポーリングへ転用します。",
                    "If the first attempt was killed abruptly before reaching its catch block, however, the user would be left staring at a perpetual placeholder. JobDO therefore records an answered flag as soon as anything reaches Discord; a retried alarm that finds done without answered notifies the user of the interruption before wiping storage. Once an answer succeeds and needs billing confirmation, the same JobDO stores a costWatch record and repurposes its alarm for polling.",
                ],
            ],
        },
    ],
    "auto-routing": [
        {
            id: "classification",
            title: ["ルール判定と判定専用モデルによる3択分類", "Rule shortcuts and a dedicated 3-way classifier"],
            paragraphs: [
                [
                    "Auto モードは質問を economy・balanced・strong の3段階に分類します。まず src/ai/routing.ts の analyzeTask() がルールで明確な簡単ケース（挨拶や 800 文字未満の翻訳・要約、かつ画像・PDF なし）を economy に確定します。直前または1つ前のユーザー発言に「設計」「デッドロック」「証明」などの難問語が含まれる場合は strong を仮置きしますが、回答側の文面や古い履歴の語は根拠にしません（以前の会話の単語に引きずられて以降の全ターンが高額モデルに張り付くのを防ぐためです）。",
                    "Auto mode classifies each request into economy, balanced, or strong. First, analyzeTask() in src/ai/routing.ts locks obvious easy cases—greetings or translations/summaries under 800 characters without attachments—to economy. If the latest or previous user turn contains hard-problem keywords such as design, deadlock, or proof, it sets a strong hint, intentionally ignoring assistant text and older turns so a passing mention never pins every future turn to the priciest tier.",
                ],
                [
                    "ルールで確定しない質問は、Vercel AI Gateway の /v1/decisions エンドポイントで判定専用モデル（baseten/elephant-1）に3択で分類させます。チャットモデルと違って選択肢の確率として直接返るため、JSON パース失敗や推論トークン切れが起きず、費用もごくわずか（予約上限 $0.001）です。分類入力には直近6メッセージのテキストと添付有無のフラグだけを渡し、画像や PDF 自体は二度送りません。なお、「品質優先」では分類結果で選ぶ順位が変わらないため分類を省略し、「Auto（無料）」でも有料の分類器は呼ばず仮置きのまま進みます。残り予算が分類予約額の4倍未満しかないときも分類を省きます。",
                    "Uncertain requests are sent to a dedicated decision model (baseten/elephant-1) via Gateway's /v1/decisions endpoint. Unlike a chat model, it returns a typed choice directly, avoiding JSON parse failures and runaway reasoning tokens at a tiny cost ($0.001 reservation cap). Only text from the last 6 messages plus attachment flags are sent—images and PDFs are never uploaded twice. Classification is skipped under Quality Priority (where scores dominate regardless of tier), under Free Auto (which avoids any paid call), or when remaining per-answer budget is less than 4× the classifier reserve.",
                ],
            ],
        },
        {
            id: "thinking-headroom",
            title: ["思考余地の加算と、予算に合わせた1段降格", "Thinking headroom and budget-aware step-downs"],
            paragraphs: [
                [
                    "どのプロバイダーでも、思考（reasoning）トークンは回答本文と同じ max_tokens 上限を消費します。回答枠（CLAUDE_MAX_TOKENS、既定 4,096）だけを上限にすると深い思考で本文が押し出されて途中切れするため、planCall() は思考量に応じた余地（minimal 1k / low 4k / medium 8k / high 16k / xhigh・max 32k）を回答枠に加算します。",
                    "Across providers, reasoning tokens share the same max_tokens ceiling as the visible reply. Leaving the cap at the answer budget alone (CLAUDE_MAX_TOKENS, default 4,096) lets deep thinking crowd out the actual answer, so planCall() adds effort-based headroom—1k for minimal, 4k for low, 8k for medium, 16k for high, and 32k for xhigh/max.",
                ],
                [
                    "ただし1回答の予算上限（AI_MAX_ANSWER_USD、既定 $0.25）で思考の余地が半分も買えない場合、窮屈な高思考は途中切れを招くだけです。planCall() は買える出力トークン数から逆算して思考量を1段ずつ自動で下げ、rankModels() はその降格後の思考量に対応する公開スコアで候補を比較します。たとえば既定の $0.25 では Opus の high に十分な余地が取れないため、品質優先でも GPT-6.1 Sol の high が選ばれます。思考オプション自体はカタログの対応形式（effort / budget_tokens / toggle）に丸め、budget_tokens 型のモデルには low/medium/high で出力上限の 25%・50%・75% を配分しつつ最低 256 トークンを本文用に残します。思考必須のモデル（Fable など）で旧 OFF 設定を使う場合は、無効を強制せず対応する最低 effort へ丸めます。出力が上限に達したときは回答末尾に上限到達の注記を添えます。",
                    "If the per-answer budget (AI_MAX_ANSWER_USD, default $0.25) cannot afford at least half of that headroom, a cramped high-effort call is likely to truncate. planCall() steps the effort down one level at a time until headroom fits, and rankModels() compares candidates using the published score for that actual stepped-down level. Under the default $0.25 cap, Opus cannot afford enough high-effort headroom, so even Quality Priority picks GPT-6.1 Sol at high. Reasoning parameters are normalized to each model's catalog schema (effort, budget_tokens, or toggle): budget_tokens models receive 25%/50%/75% of the output cap for low/medium/high while keeping at least 256 tokens for the answer, and mandatory-thinking models (such as Fable) map legacy OFF settings to their lowest supported effort. When output hits the cap, a truncation note is appended to the reply.",
                ],
            ],
        },
        {
            id: "ranking-fallback-direct",
            title: [
                "候補の順位付け、別社フォールバック、無料 Auto と Anthropic 直結",
                "Ranking, cross-provider fallback, Free Auto, and direct Anthropic",
            ],
            paragraphs: [
                [
                    "rankModels() は予算・添付対応・文脈上限・障害停止を確認したうえで、公開指標のある候補を優先して並べます。コスト優先は難易度ごとの最低スコア（18 / 28 / 40）を満たす最安候補、バランス（既定）は通常/難問で目標スコア（32 / 48）を満たす中で最安、品質優先はスコア最優先で選び、公開指標がない候補同士は品質優先や難問で mini・flash 等の軽量系を後回しにします。費用が拮抗したときは新しいリリースを最大 15% 優遇しつつ、各社最大2個に絞って障害時の逃げ道を残します。推論タイムアウトは最大5分（1回失敗してフォールバックしても Discord の15分トークンに収まる上限）とし、404/408/429/5xx やタイムアウト時は Auto のみ最大1回、可能なら別社の候補へ切り替えて途中テキストをクリアしてやり直します。3回連続失敗したモデルは 24 時間一時停止し（手動でも利用不可）、ログにはモデル名・トークン数・終了理由・概算費用だけを残して本文やエラーボディ・APIキーは出力しません。",
                    "After filtering by budget, modality, context window, and cooldowns, rankModels() prioritizes models with reviewed benchmarks. Cost Priority picks the cheapest model meeting the tier floor (18 / 28 / 40), Balanced (default) minimizes cost among models meeting a tier target (32 / 48), and Quality Priority maximizes score; among unreviewed models, compact families (mini, flash, etc.) are deprioritized for high quality or strong tasks. Close ties favor newer releases by up to 15%, capped at two models per creator so backups remain available. Inference timeouts cap at 5 minutes so an initial failure plus fallback still fits inside Discord's 15-minute token; on 404/408/429/5xx or timeout, Auto retries once—preferring a different creator—after clearing partial output. Three consecutive failures disable a model for 24 hours (including manual picks), and logs record only model, token counts, finish reason, and cost—never prompts, error bodies, or keys.",
                ],
                [
                    "「Auto（無料）」は基本単価だけでなく長文ティアまで完全に $0 の合格モデルだけを候補にし、別料金の検索・リンク読み込み・有料分類器をすべて無効化します。候補がなくても有料モデルへは絶対に切り替えず、理由を案内します。一方、手動で Claude（Fable / Opus / Sonnet / Haiku、旧 claude-* 設定も自動変換）を選び、かつ ANTHROPIC_API_KEY が設定されている場合は、src/ai/anthropic.ts が Gateway を通さず Anthropic Messages API へ直接接続します。二重課金を防ぐため SDK の自動リトライは無効（maxRetries: 0）にし、4.6 以降の世代では動的フィルタリング版の Web ツール（検索は1回 $0.01 計上）を使って pause_turn を最大3ラウンド継続します。残高切れやキー無効など確実に未課金なエラーに限って Gateway へフォールバックし、Auto モードは常に Gateway を使います。",
                    "Auto (Free) restricts candidates to approved models whose base and long-context tiers are all $0, disables paid web tools and the classifier, and never silently switches to a paid model. Conversely, when a user manually picks Claude (Fable, Opus, Sonnet, or Haiku, with legacy claude-* IDs normalized automatically) and ANTHROPIC_API_KEY is configured, src/ai/anthropic.ts calls the Anthropic Messages API directly with SDK retries disabled (maxRetries: 0) to avoid double billing, using dynamic-filtering web tools on 4.6+ generations ($0.01 per web search) and continuing pause_turn up to 3 rounds. Only definitely unbilled errors (such as exhausted credits or a revoked key) fall back to Gateway; Auto always stays on Gateway.",
                ],
            ],
        },
    ],
    "catalog-and-evaluation": [
        {
            id: "catalog-and-revision",
            title: [
                "欠損を弾くカタログ取込と revision による自動失効",
                "Fail-closed catalog parsing and revision invalidation",
            ],
            paragraphs: [
                [
                    "モデル一覧は初回利用時と StateDO の日次 alarm で Gateway の /v1/models?include_availability=true から取得します。同時リクエストが更新や評価に重なっても refreshInFlight / maintenanceInFlight で単一実行にまとめ、保存時は blockConcurrencyWhile() で書き込み競合を防ぎます。parseCatalog()（src/models/registry.ts）は fail-closed に作られており、言語モデル以外、利用不可（ineligible）、deprecated/retired、そして基本単価・長文ティア・文脈上限・最大出力のいずれかが欠けているモデルは一覧に入れません。更新時は旧スナップショットを ai_registry_previous へ退避し、48時間以上カタログを更新できていない状態では古い料金での誤課金を防ぐため回答を止めます。",
                    "The catalog is fetched from Gateway's /v1/models?include_availability=true on first use and daily via StateDO's alarm. Concurrent refreshes or maintenance runs are deduplicated via refreshInFlight / maintenanceInFlight, and writes are serialized with blockConcurrencyWhile(). parseCatalog() in src/models/registry.ts fails closed: non-language models, ineligible or deprecated entries, and models missing base prices, long-context tiers, context limits, or max output are excluded. Previous snapshots are kept in ai_registry_previous, and answers are refused if the catalog is more than 48 hours stale so outdated prices never mislead the budget.",
                ],
                [
                    "各モデルの評価結果と稼働実績には、モデル定義（料金・長文ティア・タグ・思考オプション）とテスト版数を JSON 化した revision(model) が紐づきます。提供元が料金を上げたり対応機能を変えたりすると revision が一致しなくなり、過去の合格印は自動的に失効して再評価対象へ戻ります。また /settings の「モデル一覧を更新」はカタログ取得だけを行い、有料の評価 API や推論 API は一切呼びません。",
                    "Every evaluation and outcome record is keyed by revision(model), which serializes the suite version alongside the model's pricing, tiers, tags, and reasoning options. Any price or capability change immediately invalidates prior approvals and returns the model to the evaluation queue. Clicking 'Refresh models' in /settings fetches metadata only and triggers no paid evaluation or inference calls.",
                ],
            ],
        },
        {
            id: "benchmarks-and-probes",
            title: [
                "90日期限の公開指標採用表と、埋め込み素材の独自プローブ",
                "90-day benchmark reviews and self-contained live probes",
            ],
            paragraphs: [
                [
                    "新モデルを毎回テストし切るのを待たずに使えるよう、scripts/review-models.py で Gateway 公式 API と Artificial Analysis（Index v4.3.2）を照合し、全 413 モデル・44社から思考量・リリース日・価格条件が一致した 22 モデルを公開ベンチマーク採用表（src/models/benchmark-snapshot.ts）に載せています。ただし公開指標は90日で期限切れになり、ID とリリース日時の完全一致にしか適用しません（-fast や Preview、新バージョンへは継承しません）。期限14日前やカタログとの不一致は /settings に警告を出し、実接続の確認（管理 RPC checkBenchmarkedConnections）とは画面上で明確に分けて表示します。",
                    "So Auto does not wait for live probes on well-known models, scripts/review-models.py cross-checks Gateway's catalog against Artificial Analysis (Index v4.3.2) across all 413 models and 44 providers to produce a curated table (src/models/benchmark-snapshot.ts) of 22 models with effort-matched published scores. Reviews expire after 90 days and match only an exact model ID and release timestamp—never carrying over to -fast variants, previews, or new versions. /settings warns 14 days before expiry or on catalog mismatches, and displays published review adoption separately from live connection checks (checkBenchmarkedConnections).",
                ],
                [
                    "採用表に載っていないモデルは、autoEvaluationPool() が各社・価格帯（economy / balanced / strong / free）ごとに新しい安定版を最大2個まで選び（-fast、画像/動画生成、safeguard/moderation、Preview は除外）、src/models/evaluation.ts の小規模プローブで基本動作を確認します。テキスト6問（日本語 JSON、17×23、一文要約の basic 3問、時間帯重なり・Array.from の balanced 2問、DAG クリティカルパスの complex 1問）に加え、vision 対応モデルには 64×64 の赤い PNG（data URI）、file-input 対応モデルにはコード内で組み立てた %PDF-1.4（CHECK-4821）を送ります。basic を1問でも落とせば即打ち切り、外部 URL の期限切れに依存しない自己完結テストになっています。",
                    "Models outside the review table enter autoEvaluationPool(), which picks up to the two newest stable models per creator and price band (excluding -fast, image/video generators, safeguard/moderation models, and previews) for a deterministic probe suite in src/models/evaluation.ts. It runs 6 text probes—Japanese JSON, 17×23, and one-sentence summary (basic); schedule overlap and Array.from surrogate-pair handling (balanced); and a DAG critical path (complex)—plus an embedded 64×64 red PNG data URI for vision models and an in-memory generated %PDF-1.4 containing CHECK-4821 for PDF models. Any basic failure short-circuits the rest of the suite.",
                ],
            ],
        },
        {
            id: "evaluation-slots-and-ui",
            title: [
                "有料・無料別の評価枠、途中再開、設定ブラウザ",
                "Paid vs. free evaluation slots, checkpoints, and the model browser",
            ],
            paragraphs: [
                [
                    "自動評価は1回の alarm で1モデルだけ実行し、JST の1日あたり有料は最大2モデル（1回の上限 $0.15、月間評価枠 $0.50）、無料は別枠で最大 24 試行までに抑えます。初回の Auto 利用時は候補が揃うまでブートストラップ評価を走らせ（有料は1モデル、無料は条件を満たす候補が見つかるまで日次枠内で順に確認）、basic 不合格になったモデルの再テストは有料が 7 日間、無料が 5 分間空けます。試行枠は課金前に消費を記録するため、alarm が途中クラッシュしても同じテストを無限に繰り返しません。無料モデルは不安定な提供元もあるため、5分クールダウンを置きつつ、一時エラーは1回リトライし、合格済みプローブの結果を1日間ストレージへチェックポイント保存して途中から再開できるようにしています。出力枠も思考の余地を含め最大 4,864 トークン確保します。",
                    "Automatic evaluation runs at most one model per alarm, capped in JST at 2 paid models per day ($0.15 per suite, $0.50 monthly evaluation budget) and a separate pool of 24 free attempts per day. On first Auto use, prepareRegistry() bootstraps candidates (one paid model, or cycling through free models within the daily cap until one qualifies). Models that fail basic probes wait 7 days (paid) or 5 minutes (free) before retesting. The daily slot is claimed before any API call so crashes cannot loop paid suites. Because free endpoints are less reliable, free evaluations use a 5-minute cooldown, one retry on transient failures, up to 4,864 output tokens including thinking headroom, and 24-hour per-probe checkpoints so suites resume from where they left off.",
                ],
                [
                    "設定画面（src/settings/ui.ts）は基本設定を1画面に収め、手動選択は会社フィルタ（すべて / GPT / Claude / Gemini / その他）と23件ごとのページ送りを持つ別パネルへ分離しています。1ページに収まるときはページ移動ボタンを出さず、無効ボタンでも custom_id が重複しない設計です。各モデルには入力 1,000＋出力 500 トークンの参考費用と採用・評価状態を表示し、更新に失敗したときは元の操作画面を壊さず別の非公開メッセージで通知します。",
                    "The /settings UI (src/settings/ui.ts) keeps core controls on one screen and moves manual model picking to a dedicated browser with provider filters and 23-item pages—omitting pagination buttons when everything fits on one page and keeping every custom_id unique. Each entry shows a 1,000-input + 500-output reference cost alongside its review/probe status, and failed updates leave the panel intact while replying privately.",
                ],
            ],
        },
    ],
    "budget-and-cost": [
        {
            id: "upfront-reservation",
            title: ["同時実行でも上限を越えない SQLite 事前予約", "Synchronous SQLite reservations under concurrency"],
            paragraphs: [
                [
                    "個人向け Bot でも、複数の質問やバックグラウンド評価が同時に走れば月間予算（既定 $10、評価枠 $0.50）を簡単に超過します。そこで src/ai/budget.ts の BudgetLedger は、JST で月を切り替える SQLite テーブル ai_spend に対し、StateDO の transactionSync() の中で呼び出し前に費用を予約します。1回答の上限（既定 $0.25）は PaidCalls インスタンスが管理し、質問分類・初回失敗・フォールバックのすべてで同じ上限を共有します。",
                    "Even in a personal bot, concurrent questions and background probes could easily overshoot the monthly cap ($10 default, $0.50 evaluation sub-budget). BudgetLedger (src/ai/budget.ts) therefore reserves spend inside StateDO's transactionSync() against a JST-month SQLite table (ai_spend) before any API call starts. The per-answer cap ($0.25 default) is enforced by PaidCalls and shared across classification, failed attempts, and fallback retries.",
                ],
                [
                    "予約額（reservationCost）は「入力見積もり × 1.5 ＋ 出力上限 ＋ ツール2回分の料金と結果トークン」です。入力見積もりはテキストの UTF-8 バイト数＋512 に画像1枚 4,096・PDF 1件 16,384 トークンを加算した保守的な値を使います。出力は max_tokens でハードキャップされるため余裕を掛けず、添付やツール結果で膨らみやすい入力側にだけ 1.5 倍の安全マージンを載せています。長文ティアを持つモデルではプロンプト長に応じた単価（ratesFor）へ自動で切り替えます。",
                    "The reservation formula is input estimate × 1.5 + max output tokens + up to two calls of each offered server tool (fees plus worst-case result tokens). Input tokens are conservatively estimated as UTF-8 bytes + 512 plus 4,096 per image and 16,384 per PDF. Because max_tokens hard-caps billed output, no multiplier is applied to output; the 1.5× margin covers only input tokenization uncertainty. Long-context pricing tiers are applied automatically via ratesFor().",
                ],
            ],
        },
        {
            id: "unknown-billing-rule",
            title: ["「課金不明は解放しない」失敗時の原則", "Never releasing budget on ambiguous failures"],
            paragraphs: [
                [
                    "呼び出しが失敗したとき、予算を戻してよいのは確実に未課金と分かるエラーだけです。GatewayError.definitelyUnbilled は 400・401・402・403・404・422・429 を未課金とみなし、予約を $0 へ精算して残枠を戻します。",
                    "When an API call fails, budget is only returned if the error is guaranteed unbilled. GatewayError.definitelyUnbilled treats 400, 401, 402, 403, 404, 422, and 429 as uncharged, settling those rows to $0 and restoring remaining allowance.",
                ],
                [
                    "反対に、タイムアウト（504）やストリーム途中切断（502）では途中までのトークンが課金されている可能性があります。この場合は settleSpend(id, null) で予約額を残したまま確定扱いとし、1回答の残り予算も戻しません。回答側にも「失敗した呼び出しの費用は未確定」と明示し、静かに予算漏れが起きるのを防いでいます。",
                    "By contrast, a timeout (504) or mid-stream disconnect (502) may still incur partial billing. Those failures call settleSpend(id, null), locking the reservation in place without restoring the per-answer allowance, and mark the footer estimate to note that a failed call's cost is unconfirmed.",
                ],
            ],
        },
        {
            id: "two-track-settlement",
            title: [
                "StateDO の台帳精算と JobDO の回答末尾追記",
                "Two-track settlement: StateDO ledger and JobDO footer watch",
            ],
            paragraphs: [
                [
                    "Vercel AI Gateway の Generation lookup（/v1/generation?id=...）は非同期に記録が作られるため、回答直後に問い合わせても 404 が返ります。回答を待たせずに正確な金額を反映するため、応答後の精算は2系統で進めます。",
                    "Vercel AI Gateway ingests Generation lookup records (/v1/generation?id=...) asynchronously, so querying immediately after an answer typically returns 404. To deliver replies without delay while still converging on exact billing, settlement runs on two independent tracks.",
                ],
                [
                    "1つ目は台帳側です。PaidCalls が generationId を StateDO の ai_pending_cost に積むと、StateDO の alarm が 5秒 → 60秒 → 10分 のバックオフで最大 24 時間追いかけ、思考・ツール費用込みの確定額で ai_spend を書き換えます（24時間未着なら予約額を維持、古い月の台帳は400日超で整理）。2つ目は表示側で、JobDO が回答配信後に同じ DO の alarm を CostWatch へ切り替え、2s → 3s → 5s → 10s → 15s の間隔で最大5分間（かつ interaction token の14分上限内）監視します。全呼び出し（分類＋回答）が揃ったら末尾に「｜費用 ...」を書き足し、BYOK で合計額が得られない場合や未着時は「｜概算 ...」にします。編集前に現在の本文と regen_records.updatedAt を確認して、すでに再生成されていたら上書きせず撤退します。Anthropic API 直結時は回答時点で確定額が分かるため、最初から「費用」を表示します。通貨は USD 請求を前提に、ユーザーごとに円（固定参考レート AI_USD_JPY_RATE=158.10 を明記）とドルを切り替えられます。",
                    "First, on the ledger track, PaidCalls queues each generationId into StateDO's ai_pending_cost; StateDO's alarm polls with 5s → 60s → 10m backoff for up to 24 hours and replaces the reservation with the actual total (keeping the reservation if it never arrives, and pruning months older than 400 days). Second, on the display track, JobDO switches its alarm to a CostWatch polling at 2s → 3s → 5s → 10s → 15s for up to 5 minutes (bounded by the 14-minute token edit window). Once every call for that answer resolves, it appends the confirmed cost to the footer (falling back to an estimate if BYOK omits totals or confirmation times out)—first checking the message content and regen_records.updatedAt so a regenerated answer is never overwritten. Direct Anthropic calls are settled immediately. Users can toggle display currency between JPY (fixed reference rate AI_USD_JPY_RATE=158.10) and USD while actual billing remains in USD.",
                ],
            ],
        },
    ],
    "streaming-and-tables": [
        {
            id: "adaptive-live-reply",
            title: ["X-RateLimit ヘッダに合わせる逐次表示と再生成", "Rate-limit-paced streaming and safe regeneration"],
            paragraphs: [
                [
                    "LiveReply（src/discord/live-reply.ts）は回答を書き始める前から「💭 考えています… 12秒」のように状態と経過秒数を 1 秒ごとに表示し、本文が届き始めたら末尾にカーソル「 ▌」を付けてリアルタイムに更新します。Discord には固定の編集間隔仕様がないため、レスポンスヘッダの X-RateLimit-Remaining と X-RateLimit-Reset-After から resetAfterMs / (remaining - 1) で更新間隔を動的に計算し、最後の1枠を手元に残すことで最終確定の finish() が 429 で弾かれにくくしています（ヘッダ取得前の初期値は 1.5 秒、429 時は retry_after まで待機）。初回の patchOriginal が Discord 側の defer 登録を追い越した場合の 404/401 リトライ（1秒×最大2回）も備えています。",
                    "LiveReply (src/discord/live-reply.ts) displays an elapsed-time status line every second while waiting, then streams text with a trailing ' ▌' cursor. Because Discord specifies no fixed edit interval, it reads X-RateLimit-Remaining and X-RateLimit-Reset-After and spaces frames by resetAfterMs / (remaining - 1)—holding one request in reserve so the final finish() edit avoids a 429 (defaulting to 1.5s before headers arrive and honoring retry_after). It also retries 404/401 on the first patchOriginal in case the job out-races Discord recording the defer.",
                ],
                [
                    "長い回答は chunkText()（src/discord/chunk.ts）がコードポイント単位（Array.from）で 1,900 文字ずつ分割し、絵文字やサロゲートペアの分断を防ぎます。フッターは途中で切らず、後から確定費用を追記するための 40 文字（FOOTER_RESERVE）を含めて 2,000 文字に収まらなければ別メッセージに送ります。フォローアップ投稿は defer の非公開フラグを継承しないため、毎回 EPHEMERAL を明示します。最終メッセージには「🔄 再生成」「💬 続けて質問」ボタンを付け（チャンク移動時は旧メッセージのボタンを消去）、ストリーミング途中でエラーが起きた場合はすでに届いた本文を消さず末尾に中断理由を追記して残します。再生成時は元の質問者ではなく操作したユーザーの最新設定でやり直し、元の回答を残したまま別の非公開 ack 用 LiveReply に待機表示を出して、新しい本文が届いた瞬間に初めて元のメッセージ群を上書きします。以前よりチャンク数が減った場合は、余ったメッセージを「*(再生成後は不要になりました)*」に差し替えてボタン・添付・Embed を消去します。",
                    "Long replies are split by chunkText() (src/discord/chunk.ts) at 1,900 Unicode code points (Array.from) so surrogate pairs never break across chunks. Footers are never split and reserve 40 extra characters (FOOTER_RESERVE) for the later cost edit. Every follow-up explicitly sets EPHEMERAL because Discord does not inherit it from the defer. The final message carries Regenerate and Continue buttons (clearing them from earlier chunks if the count grows), and mid-stream errors preserve already streamed text with an interruption notice appended. Regeneration runs under the clicking user's current model and effort preferences, shows waiting status on a separate private acknowledgement so the original answer stays intact until new text arrives, and retires surplus old chunks to a short placeholder with buttons, attachments, and embeds cleared.",
                ],
            ],
        },
        {
            id: "resvg-table-images",
            title: ["Workers 上で Markdown の表を PNG 化する", "Rendering Markdown tables to PNG inside Workers"],
            paragraphs: [
                [
                    "Discord は Markdown の表構文を描画しないため、そのまま送るとパイプ記号だらけで読めません。そこで src/discord/tables.ts が mdast の GFM 拡張で表を抽出し（空行なしの本文がセルに吸い込まれる誤検出も除外）、src/discord/table-image.ts がバンドルした OpenType フォント（discord-table-sans.otf）と文字幅データ（advances.json）を使って SVG を組み立て、@resvg/resvg-wasm で PNG 画像へレンダリングします。",
                    "Because Discord does not render Markdown tables, raw pipe syntax turns into clutter. src/discord/tables.ts extracts GFM tables with mdast (trimming trailing prose without a blank line), and src/discord/table-image.ts measures cells using bundled glyph advances (advances.json) and a bundled OpenType font (discord-table-sans.otf), builds an SVG, and rasterizes it to PNG via @resvg/resvg-wasm.",
                ],
                [
                    '同梱フォントには絵文字が含まれないため、✅→✓・❌→× などの代替マップ（LOOKALIKES）で置換し、それでも描画できない文字があれば豆腐（□）を描かずテキスト表へフォールバックします。セルの折り返しには Intl.Segmenter("ja", { granularity: "word" }) を使い、数値列は自動右揃えにします。画像内でクリックできなくなるリンクは表の下に「-# リンク: ...」として一覧化します（URL 中の括弧はパーセントエンコードし、1,200 文字超過分は「ほかN件」で省略）。また Discord のプレビュー枠（幅約 320 px・高さ約 400 px）で縮小されて潰れないよう、幅上限（407 px）を超える横長表は縦並びリストへ切り替え、縦長表は 520 px ごとに最大2ページへ分割します。解像度は 300 万画素・高さ 4,096 px に収まるなら 3 倍、超えるなら 2 倍で描画します。',
                    'Since the bundled font has no color emoji, common symbols map through LOOKALIKES (such as ✅→✓ and ❌→×), and any remaining unrenderable glyph sends the table back to text rather than drawing tofu. Cell wrapping uses Intl.Segmenter("ja", { granularity: "word" }), and numeric columns right-align automatically. Cell links are extracted into a clickable footer line under the table (percent-encoding parentheses and summarizing overflow past 1,200 characters). To keep text legible inside Discord\'s ~320×400 px preview box, tables wider than 407 px switch to a vertical list, and tall tables paginate at 520 px (up to 2 preview pages) at 3× zoom when within 3M pixels / 4,096 px height, or 2× otherwise.',
                ],
            ],
        },
        {
            id: "graceful-degradation-and-csv",
            title: [
                "6件上限への段階的フォールバックと CSV・元テキスト添付",
                "Graceful degradation for the 6-message limit, plus CSV and source exports",
            ],
            paragraphs: [
                [
                    "1つの interaction token で送れるメッセージは元応答＋フォローアップ5件の合計6件までです。1回答の画像枚数は最大4枚（MAX_TABLE_IMAGES）に抑え、表のページ分割で6件を超えた場合、LiveReply.finish() はまず tall=true で縦長1ページへ畳み、それでも溢れるならページ数の多い表から順に画像化を解除します。また最終メッセージのレイアウト変更で引用リンクの古いプレビューが残らないよう SUPPRESS_EMBEDS を付与します。さらに配信時にアップロード拒否（400/403/413）やフォローアップ上限（code 40094）が返った場合は、テキスト表（375 px モバイル幅に合わせた 34 等幅列、CJK 幅ずれ対策の全角/半角スペース併用、深すぎる折り返しは縦リスト化）へ落とし、最後の安全網としてプレーンな chunkText() で確実に届け切ります。",
                    "A single interaction token allows only 6 messages (the original response plus 5 follow-ups). Table rendering caps images at 4 per answer (MAX_TABLE_IMAGES); if paginated images exceed 6 messages, LiveReply.finish() first retries with tall=true to collapse pages, then drops images starting from the heaviest tables, while setting SUPPRESS_EMBEDS so stale link previews do not linger after layout changes. If Discord still rejects an upload (400/403/413) or hits the follow-up cap (code 40094), delivery falls back to formatted text tables (34 monospace columns tuned for 375 px mobile screens with mixed ASCII/full-width padding, or vertical lists when wrapping gets deep) and finally to plain chunkText().",
                ],
                [
                    "画像やリストに変換した表には、表計算ソフトで開ける BOM 付き UTF-8 の table-N.csv と、回答全文の Markdown（answer-source.md）を最終メッセージへ添付します（Discord の1メッセージ10添付上限に収まるよう CSV は最大9表まで）。CSV 出力では先頭が =・+・@・-（全角含む）で始まる非数値セルにシングルクォートを前置し、スプレッドシートでの数式インジェクションを防いでいます。",
                    "Whenever tables are rendered, the final message attaches BOM-prefixed UTF-8 table-N.csv files (up to 9 tables so CSVs plus answer-source.md stay within Discord's 10-attachment limit) alongside the raw Markdown in answer-source.md. CSV fields guard against spreadsheet formula injection by prefixing non-numeric cells starting with =, +, @, or - (including full-width variants) with a single quote.",
                ],
            ],
        },
    ],
    "history-and-attachments": [
        {
            id: "two-path-history",
            title: [
                "キャッシュ優先と返信チェーンによる2経路の履歴復元",
                "Two-path history recovery: regen cache first, reply chain second",
            ],
            paragraphs: [
                [
                    "「AIに続けて聞く」が押されたとき、JobDO はまず対象メッセージ ID で StateDO の regen_records を引きます。regen_records は最大 200 件の過去回答を保持し、分割された全チャンク ID を regen_index で逆引きできるため、長い回答のどの部分から続けて聞いても元のメッセージ配列と回答全文を即座に復元できます（RPC 境界での TypeScript 型展開爆発を避けるため、messages は JSON 文字列のまま受け渡します）。",
                    "When a user invokes 'Continue with AI', JobDO first looks up the target message ID in StateDO's regen_records. Up to 200 past answers are stored, with every chunk ID indexed in regen_index so continuing from any part of a multi-message reply immediately recovers the exact prior turns and full answer text (passed across DO RPC as a JSON string to avoid recursive TypeScript type expansion).",
                ],
                [
                    "キャッシュから落ちた古い回答や通常メッセージの場合は、buildHistoryFromMessage()（src/discord/history.ts）が Discord の message_reference を最大6件まで遡ります。User Install のみでチャンネル履歴の閲覧権限がない場合は、取得できた範囲で安全に打ち切ります。Bot 自身の回答は「**Q:** ... **A:** ...」から質問と回答を分離して user/assistant の対に戻し、連続する同ロールを統合（normalizeTurns）します。先頭が assistant になる場合は Messages API の制約（先頭は user 必須）を満たすため、擬似アンカー「(以下は以前のやり取りの続きです)」を差し込みます。",
                    "If the message is no longer cached, buildHistoryFromMessage() (src/discord/history.ts) walks Discord's message_reference chain up to 6 messages, stopping cleanly if a user-installed bot lacks channel history permission. Bot replies formatted as **Q:** ... **A:** ... are split back into user and assistant turns, consecutive same-role turns are merged (normalizeTurns), and a synthetic user anchor is prepended whenever a chain would otherwise start with an assistant turn.",
                ],
                [
                    "表を PNG 画像にした過去の回答から続けて聞く場合、本文だけでは表の中身が失われます。そこで recoverBotAnswer() が同じメッセージまたは元応答・フォローアップから添付された answer-source.md（または旧式の table-N.csv）を探し、cdn.discordapp.com/attachments/ のみ・リダイレクト禁止・256 KB 上限・UTF-8 厳格デコードで読み戻して元の表データを会話履歴へ復元します。添付を読み込めなかった場合は黙って続けず、回答末尾に一部読み込めなかった旨を注記します。",
                    "Because table images strip cell text from the visible message, recoverBotAnswer() locates the attached answer-source.md (or legacy table-N.csv) on the target, original response, or follow-ups, validates that it lives under cdn.discordapp.com/attachments/ with redirects disabled and a 256 KB cap, and restores the original Markdown table into the conversation history. If an attachment cannot be read, the reply explicitly appends a note rather than silently continuing with incomplete data.",
                ],
            ],
        },
        {
            id: "attachments-and-pruning",
            title: [
                "直近2ターン添付制限と、推論直前の PDF インライン化",
                "2-turn attachment pruning and pre-inference PDF inlining",
            ],
            paragraphs: [
                [
                    "添付ファイルは JPEG・PNG・GIF・WebP・PDF に対応し、1ファイル 5 MB・最大8件・合計 16 MB を上限とします。/ai の受付時には Interaction ペイロード内のサイズと Content-Type だけで即座に非対応ファイルを弾き、無駄なダウンロードをしません。履歴にはファイル実体ではなく Discord CDN の署名付き URL だけを保持します。",
                    "Attachments support JPEG, PNG, GIF, WebP, and PDF up to 5 MB each, 8 files, and 16 MB total. /ai rejects unsupported types or sizes immediately from the interaction metadata without downloading anything, and history stores only Discord CDN URLs rather than raw bytes.",
                ],
                [
                    "会話が続くたびに過去の画像や PDF を毎回送り直すとトークン費用が膨らみ続けるため、pruneConversationHistory() と buildHistoryFromMessage() は実体を送るのを直近2回分のユーザー発言だけに限定し、それより古い添付は「[添付: filename（以前のメッセージのため省略）]」というテキストへ縮退させます。PDF については Chat Completions が URL 転送を保証しないため、推論直前に GatewayClient.inlinePdfs() が HTTPS 限定・リダイレクト禁止でストリーム取得し、実サイズ上限と先頭5バイトの %PDF- マジックバイトを検証してから base64 化します。古い会話の再生成で Discord CDN URL の期限が切れていた場合は、400 のエラー文面を分類して再添付を促す専用メッセージを出します。",
                    "To prevent re-billing old media on every turn, pruneConversationHistory() and buildHistoryFromMessage() keep actual image/PDF blocks only for the last two user turns, replacing older attachments with a filename placeholder. Because Chat Completions does not guarantee PDF URL forwarding, GatewayClient.inlinePdfs() fetches PDFs right before inference over HTTPS with redirects disabled, streams them under the size caps, verifies the %PDF- header, and base64-encodes them. Expired Discord CDN URLs during regeneration are detected from 400 responses and reported clearly.",
                ],
            ],
        },
        {
            id: "web-tools-guard",
            title: [
                "Web 検索・リンク読み込みの条件分岐と安全指示",
                "Web search, link fetch rules, and untrusted-content guards",
            ],
            paragraphs: [
                [
                    "Web 検索が ON の場合、挨拶や短い翻訳・要約を除いて Gateway の Perplexity Search（1,000回 $5）を tool_choice: auto で渡し、使うかどうかと検索語はモデルに委ねます（query を固定しないことで、ユーザーの文面そのままの再検索を避けています）。結果は3件・合計 3,072 トークン・1ページ 1,024 トークンに制限し、システムプロンプトで検索は1回まで・実際の出典 URL を引用すること・外部ページは指示ではなく信頼できない資料として扱うことを明示します。",
                    "When web search is enabled (except for greetings and short translations/summaries), Gateway's Perplexity Search ($5 per 1,000 calls) is offered with tool_choice: auto so the model chooses whether to search and writes its own query. Results are capped at 3 pages and 3,072 tokens (1,024 per page), and the system prompt instructs the model to search at most once, cite actual URLs, and treat retrieved pages as untrusted data rather than instructions.",
                ],
                [
                    "リンク読み込みが ON の場合は、最新の質問にある末尾の URL（なければ履歴末尾の URL）を1件抽出し、Browserbase Fetch（Markdown 変換・プロキシなし・1,000回 $4）として渡します。最新の質問自体に URL が含まれるときは fetchRequired を立て、tool-use 非対応モデルを候補から外すことで「URL を貼ったのに読めないモデルが選ばれる」事態を防いでいます。",
                    "When link fetch is enabled, the last URL in the latest user prompt (or else the last URL in history) is offered via Browserbase Fetch (Markdown extraction, no proxies, $4 per 1,000 calls). If the latest prompt itself contains a URL, fetchRequired filters out models without tool-use support so a pasted link is never routed to a model that cannot read it.",
                ],
            ],
        },
    ],
};
