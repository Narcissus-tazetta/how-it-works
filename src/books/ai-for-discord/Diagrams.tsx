import { DiagArrow, DiagDefs, DiagNode, DiagramCard } from "../../components/Diagram";
import { useLocale } from "../../i18n/LocaleContext";

export function AiForDiscordArchitectureMap() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-0-1"
            number={ja ? "図 0-1" : "Fig. 0-1"}
            title={ja ? "Discord 受付から回答・精算までの全体像" : "End-to-end flow from Discord ACK to settlement"}
            caption={
                ja
                    ? "受付は3秒以内に返し、推論・逐次表示・表画像化・費用精算は2種類の Durable Object に分けます。"
                    : "The Worker ACKs within 3 seconds and splits inference, streaming, table rendering, and billing across two Durable Objects."
            }
            viewBox="0 0 700 320"
            minWidth={610}
            hasInteractiveNodes
        >
            <DiagDefs prefix="afd-map" />
            <DiagNode
                x={20}
                y={20}
                w={205}
                h={62}
                title={ja ? "Worker 入口・署名検証" : "Worker Entry & Verify"}
                subtitle={ja ? "Ed25519 検証 → 即 defer" : "Ed25519 check → fast ACK"}
                tone="slate"
                to="/books/ai-for-discord/overview"
            />
            <DiagArrow d="M 225 51 H 263" prefix="afd-map" tone="indigo" />
            <DiagNode
                x={265}
                y={20}
                w={195}
                h={62}
                title={ja ? "JobDO (1要求=1DO)" : "JobDO (1 per req)"}
                subtitle={ja ? "15分 alarm で実行・追記" : "15-min alarm & cost watch"}
                tone="indigo"
                to="/books/ai-for-discord/overview"
            />
            <DiagArrow d="M 460 51 H 498" prefix="afd-map" tone="emerald" />
            <DiagNode
                x={500}
                y={20}
                w={180}
                h={62}
                title="StateDO (global)"
                subtitle={ja ? "設定・台帳・カタログ" : "Prefs, ledger & catalog"}
                tone="emerald"
                to="/books/ai-for-discord/catalog-and-evaluation"
            />

            <DiagArrow d="M 362 82 V 114 H 122 V 133" prefix="afd-map" tone="sky" />
            <DiagArrow d="M 362 82 V 133" prefix="afd-map" tone="violet" />
            <DiagArrow d="M 362 82 V 114 H 590 V 133" prefix="afd-map" tone="amber" />

            <DiagNode
                x={20}
                y={135}
                w={205}
                h={62}
                title={ja ? "履歴復元と添付制限" : "History & Attachments"}
                subtitle={ja ? "キャッシュ優先・直近2回" : "Cache first, last 2 turns"}
                tone="sky"
                to="/books/ai-for-discord/history-and-attachments"
            />
            <DiagNode
                x={260}
                y={135}
                w={205}
                h={62}
                title={ja ? "Auto ルーティング" : "Auto Routing"}
                subtitle={ja ? "分類・思考降格・切替" : "Classify, step-down, fallback"}
                tone="violet"
                to="/books/ai-for-discord/auto-routing"
            />
            <DiagNode
                x={500}
                y={135}
                w={180}
                h={62}
                title={ja ? "予算予約と後追い精算" : "Budget & Settlement"}
                subtitle={ja ? "SQLite 予約→確定額" : "Reserve → actual cost"}
                tone="amber"
                to="/books/ai-for-discord/budget-and-cost"
            />

            <DiagArrow d="M 362 197 V 233" prefix="afd-map" tone="rose" />
            <DiagArrow d="M 590 197 V 218 H 480 V 233" prefix="afd-map" tone="amber" />
            <DiagNode
                x={140}
                y={235}
                w={420}
                h={62}
                title={
                    ja ? "逐次表示 (LiveReply) と表 PNG レンダリング" : "Streaming (LiveReply) & Table PNG Rendering"
                }
                subtitle={
                    ja
                        ? "X-RateLimit 適応・Resvg WASM・CSV/元テキスト添付・確定費用追記"
                        : "X-RateLimit pacing, Resvg WASM, CSV/source attach, cost footer edit"
                }
                tone="rose"
                to="/books/ai-for-discord/streaming-and-tables"
            />
        </DiagramCard>
    );
}

export function AiForDiscordChapterDiagram({ slug, number, title }: { slug: string; number: number; title: string }) {
    const { locale } = useLocale();
    const ja = locale === "ja";

    if (slug === "overview") {
        return <AiForDiscordArchitectureMap />;
    }

    if (slug === "auto-routing") {
        return (
            <DiagramCard
                id={`fig-${number}-1`}
                number={`${ja ? "図" : "Fig."} ${number}-1`}
                title={title}
                caption={
                    ja
                        ? "難易度分類のあと、1回答の予算に収まる思考量へ計画し、公開指標と費用で上位候補を選びます。"
                        : "After difficulty classification, planCall fits thinking headroom into the per-answer budget before ranking."
                }
                viewBox="0 0 700 185"
                minWidth={600}
            >
                <DiagDefs prefix="afd-route" />
                <DiagNode
                    x={16}
                    y={20}
                    w={150}
                    h={58}
                    title={ja ? "1. ルール＋分類器" : "1. Rules & Classifier"}
                    subtitle={ja ? "簡単は即決 / 3択" : "Rules or elephant-1"}
                    tone="sky"
                />
                <DiagArrow d="M 166 49 H 192" prefix="afd-route" tone="indigo" />
                <DiagNode
                    x={194}
                    y={20}
                    w={155}
                    h={58}
                    title={ja ? "2. 思考量計画" : "2. Call Plan"}
                    subtitle={ja ? "予算不足なら1段降格" : "Step down if cramped"}
                    tone="indigo"
                />
                <DiagArrow d="M 349 49 H 375" prefix="afd-route" tone="violet" />
                <DiagNode
                    x={377}
                    y={20}
                    w={155}
                    h={58}
                    title={ja ? "3. 公開指標×費用" : "3. Rank Models"}
                    subtitle={ja ? "各社最大2候補" : "Up to 2 per creator"}
                    tone="violet"
                />
                <DiagArrow d="M 532 49 H 558" prefix="afd-route" tone="emerald" />
                <DiagNode
                    x={560}
                    y={20}
                    w={124}
                    h={58}
                    title={ja ? "4. 推論実行" : "4. Inference"}
                    subtitle={ja ? "Gateway / 直結" : "Gateway / Direct"}
                    tone="emerald"
                />
                <DiagArrow d="M 622 78 V 116 H 460" prefix="afd-route" tone="rose" dashed />
                <DiagNode
                    x={194}
                    y={104}
                    w={264}
                    h={58}
                    title={ja ? "障害時は別社モデルへ1回切替" : "1x Cross-Provider Fallback"}
                    subtitle={ja ? "3回連続失敗で24時間 Auto 除外" : "3 failures → 24h cooldown"}
                    tone="rose"
                />
            </DiagramCard>
        );
    }

    if (slug === "catalog-and-evaluation") {
        return (
            <DiagramCard
                id={`fig-${number}-1`}
                number={`${ja ? "図" : "Fig."} ${number}-1`}
                title={title}
                caption={
                    ja
                        ? "日次でカタログを取り込み、公開指標の採用表と独自テストの2経路で Auto 候補を更新します。"
                        : "Daily catalog sync feeds Auto candidates through two tracks: reviewed benchmarks and live probes."
                }
                viewBox="0 0 700 185"
                minWidth={600}
            >
                <DiagDefs prefix="afd-eval" />
                <DiagNode
                    x={16}
                    y={62}
                    w={165}
                    h={62}
                    title={ja ? "カタログ日次取込" : "Daily Catalog Sync"}
                    subtitle={ja ? "欠損・非言語を除外" : "Fail-closed parser"}
                    tone="slate"
                />
                <DiagArrow d="M 181 78 H 210 V 45 H 236" prefix="afd-eval" tone="indigo" />
                <DiagArrow d="M 181 108 H 210 V 140 H 236" prefix="afd-eval" tone="sky" />
                <DiagNode
                    x={238}
                    y={16}
                    w={215}
                    h={58}
                    title={ja ? "公開指標の採用表" : "Reviewed Benchmarks"}
                    subtitle={ja ? "90日 TTL / ID・公開日一致" : "90d TTL, exact ID+release"}
                    tone="indigo"
                />
                <DiagNode
                    x={238}
                    y={110}
                    w={215}
                    h={58}
                    title={ja ? "独自プローブ評価" : "Live Probe Suite"}
                    subtitle={ja ? "有料2/日・無料24/日(再開可)" : "2 paid/d, 24 free/d (resume)"}
                    tone="sky"
                />
                <DiagArrow d="M 453 45 H 482 V 78 H 508" prefix="afd-eval" tone="emerald" />
                <DiagArrow d="M 453 140 H 482 V 108 H 508" prefix="afd-eval" tone="emerald" />
                <DiagNode
                    x={510}
                    y={62}
                    w={174}
                    h={62}
                    title={ja ? "Auto 候補に採用" : "Approved for Auto"}
                    subtitle={ja ? "料金/機能変化で失効" : "Invalidated on revision"}
                    tone="emerald"
                />
            </DiagramCard>
        );
    }

    if (slug === "budget-and-cost") {
        return (
            <DiagramCard
                id={`fig-${number}-1`}
                number={`${ja ? "図" : "Fig."} ${number}-1`}
                title={title}
                caption={
                    ja
                        ? "呼出前に SQLite で予約し、応答後は StateDO（台帳）と JobDO（表示）の2系統で確定額を追いかけます。"
                        : "Spend is reserved in SQLite before calling; after delivery, StateDO settles the ledger and JobDO edits the footer."
                }
                viewBox="0 0 700 185"
                minWidth={600}
            >
                <DiagDefs prefix="afd-cost" />
                <DiagNode
                    x={16}
                    y={62}
                    w={165}
                    h={62}
                    title={ja ? "1. 事前予約" : "1. Reserve Spend"}
                    subtitle={ja ? "入力×1.5＋出力＋ツール" : "in×1.5 + out + tools"}
                    tone="amber"
                />
                <DiagArrow d="M 181 93 H 208" prefix="afd-cost" tone="indigo" />
                <DiagNode
                    x={210}
                    y={62}
                    w={165}
                    h={62}
                    title={ja ? "2. 推論・回答配信" : "2. Call & Deliver"}
                    subtitle={ja ? "未課金失敗のみ解放" : "Release only if unbilled"}
                    tone="indigo"
                />
                <DiagArrow d="M 375 78 H 404 V 45 H 430" prefix="afd-cost" tone="emerald" />
                <DiagArrow d="M 375 108 H 404 V 140 H 430" prefix="afd-cost" tone="sky" />
                <DiagNode
                    x={432}
                    y={16}
                    w={252}
                    h={58}
                    title={ja ? "StateDO: 台帳の後追い精算" : "StateDO: Ledger Settlement"}
                    subtitle={ja ? "5s→60s→10m (最大24h) で確定" : "5s→60s→10m backoff (24h max)"}
                    tone="emerald"
                />
                <DiagNode
                    x={432}
                    y={110}
                    w={252}
                    h={58}
                    title={ja ? "JobDO: 回答末尾へ費用追記" : "JobDO: Cost Footer Watch"}
                    subtitle={ja ? "最大5分監視 / 再生成済みは保護" : "5-min poll, skips if regenerated"}
                    tone="sky"
                />
            </DiagramCard>
        );
    }

    if (slug === "streaming-and-tables") {
        return (
            <DiagramCard
                id={`fig-${number}-1`}
                number={`${ja ? "図" : "Fig."} ${number}-1`}
                title={title}
                caption={
                    ja
                        ? "表を PNG 画像で届ける際、Discord の6件上限やアップロード拒否に合わせて段階的に降格します。"
                        : "Table PNG delivery degrades gracefully when hitting Discord's 6-message limit or upload rejections."
                }
                viewBox="0 0 700 185"
                minWidth={600}
            >
                <DiagDefs prefix="afd-table" />
                <DiagNode
                    x={16}
                    y={20}
                    w={155}
                    h={58}
                    title={ja ? "Markdown 表解析" : "Parse GFM Table"}
                    subtitle={ja ? "mdast・リンク抽出" : "mdast & link extract"}
                    tone="sky"
                />
                <DiagArrow d="M 171 49 H 197" prefix="afd-table" tone="indigo" />
                <DiagNode
                    x={199}
                    y={20}
                    w={165}
                    h={58}
                    title={ja ? "SVG → Resvg PNG" : "SVG → Resvg PNG"}
                    subtitle={ja ? "520px 分割 / 2x・3x" : "520px pages, 2x/3x"}
                    tone="indigo"
                />
                <DiagArrow d="M 364 49 H 390" prefix="afd-table" tone="emerald" />
                <DiagNode
                    x={392}
                    y={20}
                    w={292}
                    h={58}
                    title={ja ? "画像＋CSV＋answer-source.md 配信" : "Deliver PNG + CSV + answer-source.md"}
                    subtitle={ja ? "幅超過は縦リスト・数式対策済み CSV" : "Wide → vertical list, safe CSV"}
                    tone="emerald"
                />
                <DiagArrow d="M 281 78 V 112" prefix="afd-table" tone="amber" dashed />
                <DiagNode
                    x={16}
                    y={114}
                    w={210}
                    h={54}
                    title={ja ? "6件超過 → 縦長1ページ化" : ">6 msgs → Tall single page"}
                    subtitle={ja ? "重い表から画像を解除" : "Drop heaviest images first"}
                    tone="amber"
                />
                <DiagArrow d="M 226 141 H 252" prefix="afd-table" tone="amber" dashed />
                <DiagNode
                    x={254}
                    y={114}
                    w={205}
                    h={54}
                    title={ja ? "テキスト表 / 縦リスト" : "Text table / List"}
                    subtitle={ja ? "34等幅列・全角空白調整" : "34 cols, CJK spacing"}
                    tone="amber"
                />
                <DiagArrow d="M 459 141 H 485" prefix="afd-table" tone="rose" dashed />
                <DiagNode
                    x={487}
                    y={114}
                    w={197}
                    h={54}
                    title={ja ? "プレーン分割 (chunkText)" : "Plain chunkText"}
                    subtitle={ja ? "最終フォールバック" : "Final safety net"}
                    tone="rose"
                />
            </DiagramCard>
        );
    }

    return (
        <DiagramCard
            id={`fig-${number}-1`}
            number={`${ja ? "図" : "Fig."} ${number}-1`}
            title={title}
            caption={
                ja
                    ? "保存済み記録があれば即復元し、なければ返信チェーンと添付元テキストから会話を組み立てます。"
                    : "Cached records short-circuit history lookup; otherwise reply chains and source attachments rebuild it."
            }
            viewBox="0 0 700 185"
            minWidth={600}
        >
            <DiagDefs prefix="afd-hist" />
            <DiagNode
                x={16}
                y={16}
                w={205}
                h={58}
                title={ja ? "regen_records 一致" : "regen_records Hit"}
                subtitle={ja ? "最大200件・全チャンク逆引き" : "Up to 200, any chunk ID"}
                tone="emerald"
            />
            <DiagNode
                x={16}
                y={110}
                w={205}
                h={58}
                title={ja ? "返信チェーン遡り" : "Reply Chain Walk"}
                subtitle={ja ? "最大6件・answer-source 復元" : "Up to 6 msgs + table source"}
                tone="sky"
            />
            <DiagArrow d="M 221 45 H 250 V 78 H 276" prefix="afd-hist" tone="emerald" />
            <DiagArrow d="M 221 140 H 250 V 108 H 276" prefix="afd-hist" tone="sky" />
            <DiagNode
                x={278}
                y={62}
                w={195}
                h={62}
                title={ja ? "履歴整理と添付縮退" : "Prune & Degenerate"}
                subtitle={ja ? "直近2回だけ実体・古い添付は名のみ" : "Keep files only in last 2 turns"}
                tone="indigo"
            />
            <DiagArrow d="M 473 93 H 499" prefix="afd-hist" tone="violet" />
            <DiagNode
                x={501}
                y={62}
                w={183}
                h={62}
                title={ja ? "推論直前の準備" : "Pre-Call Prep"}
                subtitle={ja ? "PDF 検証 base64・URL 抽出" : "PDF base64 & URL extract"}
                tone="violet"
            />
        </DiagramCard>
    );
}
