import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH07_TOC: ChapterTocItem[] = [
    { id: "lockscreen-sync", title: "1. macOS 26+ ロック画面動画同期の「借用と返却」設計" },
    { id: "lwpkg-quicklook", title: "2. 配布形式 .lwpkg と Quick Look サムネイル拡張" },
    { id: "community-store", title: "3. コミュニティ Store のサーバー構成（Workers / R2 / D1）" },
    { id: "screensaver-integration", title: "4. スクリーンセーバー連携（LiveWallpaperSaverView）" },
    { id: "app-infrastructure", title: "5. 常駐・自動化・配布を支えるアプリ基盤" },
];

export function Ch07OsAndStore() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "os-and-store")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH07_TOC}>
            <section>
                <h2 id="lockscreen-sync">1. macOS 26+ ロック画面動画同期の「借用と返却」設計</h2>
                <IntuitionBox>
                    <p>
                        デスクトップは自分専用のウィンドウを敷けば済みますが、<strong>ロック画面</strong>
                        はセキュリティの壁の内側にあるため、 一般アプリが自由なウィンドウを出すことはできません。そこで
                        macOS 26 以降では、すでにユーザーがダウンロードしている{" "}
                        <strong>
                            Apple
                            公式のダイナミック壁紙（Aerial）1枠を一時的に借りて動画を入れ替え、オフにしたらバックアップから元通り返す
                        </strong>
                        というリース（貸借）設計を採っています。
                    </p>
                </IntuitionBox>

                <p>
                    システム領域の設定ファイル（<CodeBadge>Store/Index.plist</CodeBadge>
                    ）を触る処理は、書きかけの壊れたファイルを macOS
                    に読まれないよう完成品を一瞬で差し替える（アトミック置換）ことと、途中で失敗しても確実に元へ戻せることが絶対条件です。
                    <CodeBadge>LockScreenSyncService.swift</CodeBadge>{" "}
                    は実処理を「探索」「動画変換」「設定書き換え＋自己検証」の3つの担当へ綺麗に分離し、開始前に必ず原本と設定の控えを残します。
                </p>

                <DiagramCard
                    id="fig-7-1"
                    number="図 7-1"
                    title="LockScreenSyncService の 3 分割構成と安全なリース（借用・復元）手順"
                    caption="変換が失敗しても原本には一切触れず、書き換え後も plist が正しいか自分で検証してからプロセスを再起動します。"
                    viewBox="0 0 900 310"
                    minWidth={640}
                >
                    <DiagDefs prefix="ch7l" />
                    <DiagNode
                        x={20}
                        y={42}
                        w={190}
                        h={96}
                        title="1. 借用枠の探索"
                        subtitle="AerialManifestResolver"
                        lines={["DL 済みの Apple Aerial", "から借用できる1枠を選定"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 210 90 L 236 90" tone="amber" prefix="ch7l" />

                    <DiagNode
                        x={238}
                        y={42}
                        w={218}
                        h={96}
                        title="2. 原本退避と記録"
                        subtitle="LockScreenSyncLease"
                        lines={["原本 .mov と Index.plist を", "専用バックアップ領域へ退避"]}
                        tone="amber"
                        badge="必須"
                    />
                    <DiagArrow d="M 456 90 L 482 90" tone="indigo" prefix="ch7l" />

                    <DiagNode
                        x={484}
                        y={42}
                        w={190}
                        h={96}
                        title="3. 動画変換と検証"
                        subtitle="AerialVideoExporter"
                        lines={["一時ファイル (.UUID.mov)", "へ変換し正常性をチェック"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 674 90 L 700 90" tone="violet" prefix="ch7l" />

                    <DiagNode
                        x={702}
                        y={42}
                        w={178}
                        h={96}
                        title="4. 一括置換 & 反映"
                        subtitle="WallpaperStorePatcher"
                        lines={["Index.plist 更新→検証", "WallpaperAgent 再起動"]}
                        tone="violet"
                    />

                    {/* Bottom restore box */}
                    <DiagGroup
                        x={20}
                        y={172}
                        w={860}
                        h={118}
                        label="オフ時・終了時・異常発生時の安全復元ルート"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={198}
                        w={410}
                        h={76}
                        title="5. バックアップからの完全復元"
                        subtitle="restore() / recover()"
                        lines={[
                            "退避した原本動画と storeBackupFileName を使って",
                            "借用前の Index.plist と動画ファイルをそのまま書き戻す",
                        ]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={474}
                        y={198}
                        w={386}
                        h={76}
                        title="macOS 側の注意点（スクリーンセーバー連携）"
                        subtitle="ScreenSaverInstaller / ScreenSaverSelection"
                        lines={[
                            "起動のたびに Store を書き換えてセーバーを再起動していた",
                            "旧挙動を直し、既に同一ビルド選択済みならスキップ",
                        ]}
                        tone="slate"
                    />
                    <DiagArrow
                        d="M 350 138 L 350 196"
                        tone="emerald"
                        prefix="ch7l"
                        dashed
                        label="元に戻す"
                        labelX={386}
                        labelY={164}
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/LockScreenSyncService.swift"
                    title="借用状態とバックアップファイル名をセットで残す構造体"
                    kindLabel="実コード抜粋"
                    code={`struct LockScreenSyncLease: Codable, Equatable {
    let assetID: String            // 借りた Aerial の識別子
    let assetName: String          // 元の壁紙名
    let createdAt: Date
    let appVersion: String
    var storeBackupFileName: String? // 書き換え直前の Index.plist バックアップ名
}`}
                    annotations={[
                        {
                            label: "6行目 (storeBackupFileName)",
                            text: "単に動画ファイルを戻すだけでなく、macOS の設定データベース（Store/Index.plist）自体も借用直前のスナップショットに戻せるようファイル名を記録します。",
                        },
                        {
                            label: "反映の仕組み",
                            text: "設定を書いただけではロック画面に反映されないため、WallpaperAgent と WallpaperAerialsExtension の2プロセスを再起動して設定を再読み込みさせます。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lwpkg-quicklook">2. 配布形式 .lwpkg と Quick Look サムネイル拡張</h2>
                <p>
                    作成した壁紙やプレイリストを人へ渡したり Store に投稿したりするため、LiveWallpaper
                    は独自の配布パッケージ形式 <CodeBadge>.lwpkg</CodeBadge> を持っています。中身は標準の ZIP
                    アーカイブで、取り込み側が安全に扱えるよう厳格なルールを持っています。
                </p>

                <DiagramCard
                    id="fig-7-2"
                    number="図 7-2"
                    title=".lwpkg パッケージの中身と Finder Quick Look 拡張の仕組み"
                    caption="取り込み側でローカル動画の実尺を再検証し、Quick Look 拡張では Retina 倍率の罠を回避して高精細サムネイルを描きます。"
                    viewBox="0 0 880 250"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch7p" />
                    <DiagGroup x={20} y={22} w={420} h={205} label=".lwpkg (ZIP アーカイブ構造)" tone="sky" />
                    <DiagNode
                        x={40}
                        y={52}
                        w={180}
                        h={76}
                        title="manifest.json"
                        subtitle="PackageManifest (v1.0 / 1.2)"
                        lines={["作者・ライセンス・トリム", "シーン/Web を含む時は 1.2"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={240}
                        y={52}
                        w={180}
                        h={76}
                        title="videos/ & scenes/"
                        subtitle="動画本体・シーン定義"
                        lines={["SHA-256 ハッシュ付き", "焼き出し動画も同梱可能"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={40}
                        y={142}
                        w={380}
                        h={68}
                        title="取り込み時の安全検証 (PackageImporter)"
                        subtitle="トリム/ループ位置は受け取り側の実動画長で再クランプ"
                        lines={["悪意ある manifest で範囲外シークが起きないよう防ぐ"]}
                        tone="emerald"
                    />

                    <DiagGroup
                        x={464}
                        y={22}
                        w={396}
                        h={205}
                        label="QuickLookThumbnail 拡張 (別プロセス)"
                        tone="violet"
                    />
                    <DiagNode
                        x={484}
                        y={52}
                        w={356}
                        h={158}
                        title="ThumbnailProvider.swift"
                        subtitle="ZipArchiveReader → PackageThumbnailLocator"
                        lines={[
                            "1. .lwpkg をディスクへ全解凍せずサムネイル画像だけ抜く",
                            "2. CGImageSource で高速デコード",
                            "3. Retina 対応の落とし穴修正:",
                            "   描画先は実ピクセルサイズのため、見た目サイズで描くと",
                            "   1/4 に縮む。context.width × height で全面に描く",
                        ]}
                        tone="violet"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="community-store">3. コミュニティ Store のサーバー構成（Workers / R2 / D1）</h2>
                <p>
                    アプリ内から壁紙を探してダウンロード・投稿できる「コミュニティ
                    Store」の裏側は、サーバーを常時稼働させずに済む{" "}
                    <strong>
                        Cloudflare Workers（API 窓口）+ R2（大容量ファイル保管庫）+ D1（SQLite データベース）
                    </strong>
                    の3つを別々の箱として組み合わせています（<CodeBadge>store-worker/</CodeBadge>）。
                </p>
                <p>
                    最大の設計ポイントは、<strong>Presigned URL</strong>（R2
                    バケットの指定先へのアップロードを期限付きで許可する一時的な鍵付き URL）を使って 「100MB
                    級にもなる動画ファイルを Workers に通さず、アプリから R2 ストレージへ直接アップロードさせる」点と、
                    会員ログインを作らずに「投稿者による取り下げ」と「管理者によるメール審査」を成立させるハッシュ化トークン設計です。
                </p>

                <DiagramCard
                    id="fig-7-3"
                    number="図 7-3"
                    title="コミュニティ Store のサーバーレス構成と 1→5 の投稿・審査フロー"
                    caption="動画本体はアプリから外部の R2 ストレージへ直接送り、Workers と D1 はメタデータ・人気順ランキング・ワンタイム審査鍵だけを処理します。"
                    viewBox="0 0 920 340"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch7w" />
                    <DiagNode
                        x={20}
                        y={34}
                        w={190}
                        h={136}
                        title="LiveWallpaper アプリ"
                        subtitle="StoreClient / Downloader"
                        lines={[
                            "1. 一時URLを Workers に請求",
                            "2. 動画を R2 へ直接 PUT",
                            "3. 作品情報を /submit 登録",
                            "   (取り下げ用の鍵を受領)",
                        ]}
                        tone="sky"
                    />

                    <DiagArrow d="M 210 68 L 266 68" tone="sky" prefix="ch7w" label="1, 3" labelX={238} labelY={54} />
                    <DiagArrow
                        d="M 115 170 L 115 266 L 266 266"
                        tone="amber"
                        prefix="ch7w"
                        label="2. 動画本体を直接 PUT"
                        labelX={192}
                        labelY={252}
                    />

                    {/* Workers box (without R2 inside!) */}
                    <DiagGroup x={268} y={20} w={374} h={194} label="Cloudflare Workers (API ロジック)" tone="indigo" />
                    <DiagNode
                        x={286}
                        y={44}
                        w={164}
                        h={74}
                        title="レート制限 & 鍵発行"
                        subtitle="STORE_RATE_LIMITER"
                        lines={["JSON パース前に IP 制限", "一時 URL を署名発行"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={462}
                        y={44}
                        w={164}
                        h={74}
                        title="4. 審査メール & 公開"
                        subtitle="store_review_tokens"
                        lines={["生トークンはメールのみ", "承認でカタログ公開"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={286}
                        y={130}
                        w={164}
                        h={68}
                        title="1時間ごとの自動 Cron"
                        subtitle="scheduled.ts (0 * * * *)"
                        lines={["48時間未決の申請を自動却下"]}
                        tone="rose"
                    />
                    <DiagNode
                        x={462}
                        y={130}
                        w={164}
                        h={68}
                        title="5. 人気順スナップショット"
                        subtitle="store_popular_order"
                        lines={["ページング中に順位ズレなし"]}
                        tone="emerald"
                    />

                    {/* Separate R2 box outside Workers */}
                    <DiagGroup x={268} y={232} w={374} h={86} label="Cloudflare R2 (大容量ストレージ)" tone="amber" />
                    <DiagNode
                        x={286}
                        y={252}
                        w={338}
                        h={54}
                        title="動画・サムネイル保管庫 (STORE_BUCKET)"
                        subtitle="Presigned PUT / GET — 100MB超でも Workers を経由しない"
                        tone="amber"
                    />

                    {/* D1 box */}
                    <DiagGroup x={666} y={20} w={234} h={298} label="Cloudflare D1 (SQLite)" tone="emerald" />
                    <DiagNode
                        x={684}
                        y={48}
                        w={198}
                        h={74}
                        title="store_entries"
                        subtitle="投稿情報・公開ステータス"
                        lines={["取り下げ鍵の SHA-256 のみ保存"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={684}
                        y={136}
                        w={198}
                        h={74}
                        title="store_reports"
                        subtitle="通報記録"
                        lines={["entry_id + IP で重複通報を防止"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={684}
                        y={224}
                        w={198}
                        h={76}
                        title="store_review_tokens"
                        subtitle="審査用ワンタイム鍵"
                        lines={["token_hash + expires_at (48h)"]}
                        tone="violet"
                    />

                    <DiagArrow d="M 626 82 L 682 82" tone="violet" prefix="ch7w" />
                    <DiagArrow d="M 626 164 L 682 172" tone="emerald" prefix="ch7w" />
                    <DiagArrow d="M 626 106 L 682 252" tone="violet" prefix="ch7w" />
                </DiagramCard>

                <AnnotatedCode
                    file="store-worker/schema.sql"
                    title="生トークンをサーバーに一切残さない Store のデータベース設計"
                    kindLabel="実コード抜粋"
                    code={`CREATE TABLE store_entries (
    id TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    download_count INTEGER NOT NULL DEFAULT 0,
    -- 生トークンは /submit の応答で投稿者へ1度だけ返し、DB には SHA-256 のみ保存
    withdraw_token_hash TEXT
);
-- 同一 IP からの多重通報を防ぐ一意インデックス
CREATE UNIQUE INDEX idx_store_reports_entry_reporter
    ON store_reports(entry_id, reporter_ip);`}
                    annotations={[
                        {
                            label: "6行目 (取り下げ用の鍵)",
                            text: "アカウント登録を作らなくても「投稿した本人だけが後から作品を削除できる」ように、秘密の鍵を投稿者へ1回だけ渡し、サーバーには一方向のハッシュ値 (SHA-256) だけを保存します（審査用のワンタイム鍵も同じ仕組み）。",
                        },
                        {
                            label: "レート制限の順番",
                            text: "upload.ts では重い JSON 解析を行う前段でまず IP ごとの回数制限を掛けることで、壊れたデータの連打によるすり抜けを防いでいます。",
                        },
                        {
                            label: "48時間自動却下",
                            text: "案内文の「48時間以内に承認されなければ却下」を本当に保証するため、1時間ごとの定期実行（Cron）で期限切れの申請を片付けています。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="screensaver-integration">4. スクリーンセーバー連携（LiveWallpaperSaverView）</h2>
                <p>
                    デスクトップで流している動画をそのまま macOS 標準のスクリーンセーバーとして動かすため、 独立した{" "}
                    <CodeBadge>.saver</CodeBadge> バンドル（
                    <CodeBadge>ScreenSaver/LiveWallpaperSaverView.swift</CodeBadge>）を同梱し、
                    <CodeBadge>ScreenSaverInstaller.swift</CodeBadge> が <CodeBadge>~/Library/Screen Savers</CodeBadge>{" "}
                    へ配置します。
                </p>
                <p>
                    デスクトップ側と同じ <CodeBadge>WallpaperLoopBuilder</CodeBadge> と配置計算（
                    <CodeBadge>WallpaperGeometry</CodeBadge>）を共有しているため、トリム範囲やズーム位置がズレません。
                    また macOS Sonoma 以降、システムのスクリーンセーバーホストが <CodeBadge>stopAnimation()</CodeBadge>{" "}
                    を呼ばず古いインスタンスを生かしたままにする問題があり、放置すると裏で動画デコードが続いてしまいます。
                    そこで <CodeBadge>DistributedNotificationCenter</CodeBadge> の{" "}
                    <CodeBadge>com.apple.screensaver.willstop</CodeBadge>{" "}
                    を直接監視し、終了予告を受け取った瞬間にプレイヤーを確実に解放しています。
                </p>
            </section>

            <section>
                <h2 id="app-infrastructure">5. 常駐・自動化・配布を支えるアプリ基盤</h2>
                <p>
                    メニューバー常駐アプリとして日常的に使い続けられるよう、配布と外部操作の入口にも macOS
                    特有の制約を踏まえた工夫があります。
                </p>
                <ul>
                    <li>
                        <strong>自己署名証明書による TCC 権限の維持:</strong> Apple 公証なしの無料配布では、ad-hoc
                        署名のままだとアプリを更新するたびにバイナリ同一性が切れ、アクセシビリティや画面収録などのプライバシー許可（TCC）が毎回リセットされてしまいます。
                        配布パッケージを同一の自己署名証明書（<CodeBadge>LiveWallpaper Release</CodeBadge>
                        ）で署名し続けることで、更新後も許可を引き継げるようにしています。
                    </li>
                    <li>
                        <strong>Sparkle 自動アップデート（Ed25519 署名）:</strong> GitHub 上の appcast
                        から更新を確認し、配布 ZIP に付いた Ed25519 署名を検証したうえで安全に差し替えます（
                        <CodeBadge>AppDelegate+Sparkle.swift</CodeBadge>）。
                    </li>
                    <li>
                        <strong>
                            権限不要のグローバルホットキー (<CodeBadge>GlobalHotKeyCenter.swift</CodeBadge>):
                        </strong>{" "}
                        <CodeBadge>NSEvent</CodeBadge> のグローバルモニタはアクセシビリティ権限を要求してしまうため、
                        Carbon の <CodeBadge>RegisterEventHotKey</CodeBadge>（識別子{" "}
                        <CodeBadge>&apos;LWhk&apos;</CodeBadge>
                        ）を薄くラップし、特別な許可なしでシステム全体のショートカットを受け取れるようにしています。
                    </li>
                    <li>
                        <strong>
                            URL スキーム自動化 (<CodeBadge>AppDelegate+URLScheme.swift</CodeBadge>):
                        </strong>{" "}
                        AppIntents は Xcode ビルド前提のメタデータ抽出が必要で SwiftPM 構成では露出しないため、
                        <CodeBadge>livewallpaper://next</CodeBadge> や{" "}
                        <CodeBadge>livewallpaper://set?name=Ocean</CodeBadge> のような URL スキームを{" "}
                        <CodeBadge>NSAppleEventManager</CodeBadge> で受け取り、ショートカット.app・Raycast・
                        <CodeBadge>open</CodeBadge> コマンドから確実に制御できるようにしています。
                    </li>
                </ul>

                <Callout variant="note" title="全8章のまとめ">
                    <p>
                        ウィンドウ階層の隙間に入り込む AppKit の工夫から、Metal の描画最適化、QuickJS
                        サンドボックス、太陽・天気計算、Cloudflare Store、スクリーンセーバーや署名運用まで、
                        LiveWallpaper は「OS
                        の制約の中で最善の逃げ道と安全装置を積み上げる」設計思想で組み上げられています。
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
