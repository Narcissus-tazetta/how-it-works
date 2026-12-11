import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH07_TOC: ChapterTocItem[] = [
    { id: "lockscreen-sync", title: "1. macOS 26+ Lock Screen Video Sync: The 'Borrow & Return' Lease Design" },
    { id: "lwpkg-quicklook", title: "2. The .lwpkg Package Format & Quick Look Thumbnail Extension" },
    { id: "community-store", title: "3. Community Store Backend Architecture (Workers / R2 / D1)" },
    { id: "screensaver-integration", title: "4. Screen Saver Integration (LiveWallpaperSaverView)" },
    { id: "app-infrastructure", title: "5. App Infrastructure for Residency, Automation & Distribution" },
];

export function Ch07OsAndStore() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "os-and-store", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH07_TOC}>
            <section>
                <h2 id="lockscreen-sync">
                    1. macOS 26+ Lock Screen Video Sync: The &ldquo;Borrow &amp; Return&rdquo; Lease Design
                </h2>
                <IntuitionBox>
                    <p>
                        On the desktop, an app can place its own window behind the icons, but the{" "}
                        <strong>lock screen</strong> sits behind a security boundary where third-party apps cannot draw
                        arbitrary windows. On macOS 26 and later, LiveWallpaper uses a lease model:{" "}
                        <strong>
                            it temporarily borrows one already-downloaded Apple Aerial wallpaper slot, swaps in the
                            user&apos;s video, and restores the original from backup when turned off
                        </strong>
                        .
                    </p>
                </IntuitionBox>

                <p>
                    Touching system configuration files (<CodeBadge>Store/Index.plist</CodeBadge>) has two
                    non-negotiable requirements: replacing files atomically so macOS never reads a half-written plist,
                    and guaranteeing clean rollback on failure. <CodeBadge>LockScreenSyncService.swift</CodeBadge>{" "}
                    splits the pipeline into three clean roles—slot discovery, video export, and plist patching with
                    self-verification—and always backs up both the original asset and plist before modifying anything.
                </p>

                <DiagramCard
                    id="fig-7-1"
                    number="Fig. 7-1"
                    title="LockScreenSyncService Three-Part Pipeline and Safe Lease (Borrow & Restore) Flow"
                    caption="A failed export never touches the original asset, and the patched plist is self-validated before restarting system wallpaper processes."
                    viewBox="0 0 900 310"
                    minWidth={640}
                >
                    <DiagDefs prefix="ch7l" />
                    <DiagNode
                        x={20}
                        y={42}
                        w={190}
                        h={96}
                        title="1. Find Borrow Slot"
                        subtitle="AerialManifestResolver"
                        lines={["Pick 1 downloaded Apple", "Aerial slot to lease"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 210 90 L 236 90" tone="amber" prefix="ch7l" />

                    <DiagNode
                        x={238}
                        y={42}
                        w={218}
                        h={96}
                        title="2. Backup & Record"
                        subtitle="LockScreenSyncLease"
                        lines={["Copy original .mov &", "Index.plist to backup dir"]}
                        tone="amber"
                        badge="Required"
                    />
                    <DiagArrow d="M 456 90 L 482 90" tone="indigo" prefix="ch7l" />

                    <DiagNode
                        x={484}
                        y={42}
                        w={190}
                        h={96}
                        title="3. Export & Verify"
                        subtitle="AerialVideoExporter"
                        lines={["Export to temp .UUID.mov", "and verify integrity"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 674 90 L 700 90" tone="violet" prefix="ch7l" />

                    <DiagNode
                        x={702}
                        y={42}
                        w={178}
                        h={96}
                        title="4. Swap & Apply"
                        subtitle="WallpaperStorePatcher"
                        lines={["Patch & verify plist", "Restart WallpaperAgent"]}
                        tone="violet"
                    />

                    {/* Bottom restore box */}
                    <DiagGroup
                        x={20}
                        y={172}
                        w={860}
                        h={118}
                        label="Safe Rollback Path on Disable, Quit, or Error"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={198}
                        w={410}
                        h={76}
                        title="5. Full Restore from Backup"
                        subtitle="restore() / recover()"
                        lines={[
                            "Use backed-up original video & storeBackupFileName to",
                            "restore the exact pre-lease Index.plist and .mov file",
                        ]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={474}
                        y={198}
                        w={386}
                        h={76}
                        title="macOS Caveat (Screen Saver Integration)"
                        subtitle="ScreenSaverInstaller / ScreenSaverSelection"
                        lines={[
                            "Fixed old behavior that rewrote Store and restarted the",
                            "saver on every launch; now skipped if same build is active",
                        ]}
                        tone="slate"
                    />
                    <DiagArrow
                        d="M 350 138 L 350 196"
                        tone="emerald"
                        prefix="ch7l"
                        dashed
                        label="Restore"
                        labelX={386}
                        labelY={164}
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/LockScreenSyncService.swift"
                    title="Lease struct pairing the borrowed slot with its pre-patch plist backup"
                    kindLabel="Source Excerpt"
                    code={`struct LockScreenSyncLease: Codable, Equatable {
    let assetID: String            // Identifier of the borrowed Aerial slot
    let assetName: String          // Original wallpaper name
    let createdAt: Date
    let appVersion: String
    var storeBackupFileName: String? // Index.plist backup saved right before patching
}`}
                    annotations={[
                        {
                            label: "Line 6 (storeBackupFileName)",
                            text: "Records the exact backup filename so restoring rolls back not just the video file, but macOS's Store/Index.plist database snapshot from right before the lease began.",
                        },
                        {
                            label: "Applying changes",
                            text: "Writing the files alone does not update the lock screen, so LiveWallpaper restarts both WallpaperAgent and WallpaperAerialsExtension to force macOS to reload the configuration.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lwpkg-quicklook">2. The .lwpkg Package Format &amp; Quick Look Thumbnail Extension</h2>
                <p>
                    To share wallpapers and playlists with other users or submit them to the Store, LiveWallpaper uses
                    its own package format: <CodeBadge>.lwpkg</CodeBadge>. Under the hood it is a standard ZIP archive
                    with strict import-time validation rules.
                </p>

                <DiagramCard
                    id="fig-7-2"
                    number="Fig. 7-2"
                    title="Inside a .lwpkg Package and the Finder Quick Look Extension"
                    caption="Importers re-clamp trim bounds against actual local video duration, while the Quick Look extension avoids the Retina scaling trap to draw crisp thumbnails."
                    viewBox="0 0 880 250"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch7p" />
                    <DiagGroup x={20} y={22} w={420} h={205} label=".lwpkg (ZIP Archive Layout)" tone="sky" />
                    <DiagNode
                        x={40}
                        y={52}
                        w={180}
                        h={76}
                        title="manifest.json"
                        subtitle="PackageManifest (v1.0 / 1.2)"
                        lines={["Author, license, trim", "v1.2 for scenes / Web"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={240}
                        y={52}
                        w={180}
                        h={76}
                        title="videos/ & scenes/"
                        subtitle="Media & scene definitions"
                        lines={["Verified via SHA-256", "Optional baked video"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={40}
                        y={142}
                        w={380}
                        h={68}
                        title="Import Validation (PackageImporter)"
                        subtitle="Re-clamp trim/loop bounds to actual video duration"
                        lines={["Prevents malicious manifests from triggering out-of-range seeks"]}
                        tone="emerald"
                    />

                    <DiagGroup
                        x={464}
                        y={22}
                        w={396}
                        h={205}
                        label="QuickLookThumbnail Extension (Separate Process)"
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
                            "1. Extract only the thumbnail without unzipping to disk",
                            "2. Fast decode via CGImageSource",
                            "3. Retina scaling pitfall fix:",
                            "   Drawing target is in physical pixels; point sizes",
                            "   shrink it to 1/4, so draw to context.width × height",
                        ]}
                        tone="violet"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="community-store">3. Community Store Backend Architecture (Workers / R2 / D1)</h2>
                <p>
                    The in-app Community Store—where users browse, download, and submit wallpapers—runs entirely
                    serverless by combining three separate Cloudflare services (<CodeBadge>store-worker/</CodeBadge>):{" "}
                    <strong>Cloudflare Workers (API layer) + R2 (object storage) + D1 (SQLite database)</strong>.
                </p>
                <p>
                    Two design choices stand out: using <strong>Presigned URLs</strong> (time-limited signed URLs
                    granting upload access to a specific R2 key) so 100 MB+ video files upload directly from the app to
                    R2 without passing through Workers, and using hashed one-time tokens to support both author
                    withdrawal and admin email moderation without needing user accounts.
                </p>

                <DiagramCard
                    id="fig-7-3"
                    number="Fig. 7-3"
                    title="Serverless Community Store Architecture and Steps 1–5 Submission & Review Flow"
                    caption="Large video payloads go straight from the app to R2, leaving Workers and D1 to handle metadata, stable popularity rankings, and one-time review tokens."
                    viewBox="0 0 920 340"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch7w" />
                    <DiagNode
                        x={20}
                        y={34}
                        w={190}
                        h={136}
                        title="LiveWallpaper App"
                        subtitle="StoreClient / Downloader"
                        lines={[
                            "1. Request upload URL",
                            "2. PUT video directly to R2",
                            "3. Register via /submit",
                            "   (receive withdraw token)",
                        ]}
                        tone="sky"
                    />

                    <DiagArrow d="M 210 68 L 266 68" tone="sky" prefix="ch7w" label="1, 3" labelX={238} labelY={54} />
                    <DiagArrow
                        d="M 115 170 L 115 266 L 266 266"
                        tone="amber"
                        prefix="ch7w"
                        label="2. Direct video PUT"
                        labelX={192}
                        labelY={252}
                    />

                    {/* Workers box (without R2 inside!) */}
                    <DiagGroup x={268} y={20} w={374} h={194} label="Cloudflare Workers (API Logic)" tone="indigo" />
                    <DiagNode
                        x={286}
                        y={44}
                        w={164}
                        h={74}
                        title="Rate Limit & Signing"
                        subtitle="STORE_RATE_LIMITER"
                        lines={["IP limit before JSON parse", "Issue presigned URLs"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={462}
                        y={44}
                        w={164}
                        h={74}
                        title="4. Review & Publish"
                        subtitle="store_review_tokens"
                        lines={["Raw token only in email", "Approve to publish"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={286}
                        y={130}
                        w={164}
                        h={68}
                        title="Hourly Auto Cron"
                        subtitle="scheduled.ts (0 * * * *)"
                        lines={["Auto-reject after 48h"]}
                        tone="rose"
                    />
                    <DiagNode
                        x={462}
                        y={130}
                        w={164}
                        h={68}
                        title="5. Popular Snapshot"
                        subtitle="store_popular_order"
                        lines={["No rank drift on paging"]}
                        tone="emerald"
                    />

                    {/* Separate R2 box outside Workers */}
                    <DiagGroup x={268} y={232} w={374} h={86} label="Cloudflare R2 (Object Storage)" tone="amber" />
                    <DiagNode
                        x={286}
                        y={252}
                        w={338}
                        h={54}
                        title="Video & Thumbnail Bucket (STORE_BUCKET)"
                        subtitle="Presigned PUT / GET — 100MB+ files bypass Workers"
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
                        subtitle="Metadata & publish state"
                        lines={["Stores only SHA-256 withdraw hash"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={684}
                        y={136}
                        w={198}
                        h={74}
                        title="store_reports"
                        subtitle="Abuse reports"
                        lines={["Unique (entry_id, IP) dedupes"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={684}
                        y={224}
                        w={198}
                        h={76}
                        title="store_review_tokens"
                        subtitle="One-time review keys"
                        lines={["token_hash + expires_at (48h)"]}
                        tone="violet"
                    />

                    <DiagArrow d="M 626 82 L 682 82" tone="violet" prefix="ch7w" />
                    <DiagArrow d="M 626 164 L 682 172" tone="emerald" prefix="ch7w" />
                    <DiagArrow d="M 626 106 L 682 252" tone="violet" prefix="ch7w" />
                </DiagramCard>

                <AnnotatedCode
                    file="store-worker/schema.sql"
                    title="Store database schema that never stores raw tokens on the server"
                    kindLabel="Source Excerpt"
                    code={`CREATE TABLE store_entries (
    id TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    download_count INTEGER NOT NULL DEFAULT 0,
    -- Raw token is returned once in the /submit response; DB stores only SHA-256
    withdraw_token_hash TEXT
);
-- Unique index preventing duplicate reports from the same IP
CREATE UNIQUE INDEX idx_store_reports_entry_reporter
    ON store_reports(entry_id, reporter_ip);`}
                    annotations={[
                        {
                            label: "Line 6 (Withdraw token)",
                            text: "To let only the original submitter remove a wallpaper without requiring accounts, the raw secret is handed back once at submission and only its one-way SHA-256 hash is stored on the server (the same pattern used for one-time review tokens).",
                        },
                        {
                            label: "Rate-limit ordering",
                            text: "In upload.ts, per-IP rate limiting runs before JSON parsing so repeated malformed payloads cannot bypass throttling or waste CPU.",
                        },
                        {
                            label: "48-hour auto-rejection",
                            text: "To actually enforce the 'rejected if unapproved within 48 hours' policy, an hourly Cron job sweeps and closes expired pending submissions.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="screensaver-integration">4. Screen Saver Integration (LiveWallpaperSaverView)</h2>
                <p>
                    To play the same desktop video as macOS&apos;s built-in screen saver, LiveWallpaper bundles a
                    standalone <CodeBadge>.saver</CodeBadge> module (
                    <CodeBadge>ScreenSaver/LiveWallpaperSaverView.swift</CodeBadge>) and installs it into{" "}
                    <CodeBadge>~/Library/Screen Savers</CodeBadge> via <CodeBadge>ScreenSaverInstaller.swift</CodeBadge>
                    .
                </p>
                <p>
                    Because it shares <CodeBadge>WallpaperLoopBuilder</CodeBadge> and layout math (
                    <CodeBadge>WallpaperGeometry</CodeBadge>) with the main app, trim ranges and zoom framing match
                    identically. Since macOS Sonoma, however, the system screen saver host has a known quirk where it
                    sometimes leaves old instances alive without calling <CodeBadge>stopAnimation()</CodeBadge>, causing
                    background video decoding to linger. To prevent that, the saver directly observes{" "}
                    <CodeBadge>com.apple.screensaver.willstop</CodeBadge> on{" "}
                    <CodeBadge>DistributedNotificationCenter</CodeBadge> and tears down its player the instant the stop
                    notification arrives.
                </p>
            </section>

            <section>
                <h2 id="app-infrastructure">5. App Infrastructure for Residency, Automation &amp; Distribution</h2>
                <p>
                    To work reliably as a daily menu-bar app, the distribution and external-control layers also work
                    around several macOS-specific constraints:
                </p>
                <ul>
                    <li>
                        <strong>Preserving TCC permissions with a self-signed certificate:</strong> In free distribution
                        without Apple notarization, ad-hoc signing breaks binary identity on every update, resetting
                        privacy permissions (TCC) such as Accessibility and Screen Recording each time. Consistently
                        signing release builds with the same self-signed certificate (
                        <CodeBadge>LiveWallpaper Release</CodeBadge>) preserves granted permissions across updates.
                    </li>
                    <li>
                        <strong>Sparkle auto-updates (Ed25519 signatures):</strong> Checks the GitHub appcast for new
                        releases and verifies each ZIP&apos;s Ed25519 signature before swapping the app bundle (
                        <CodeBadge>AppDelegate+Sparkle.swift</CodeBadge>).
                    </li>
                    <li>
                        <strong>
                            Permission-free global hotkeys (<CodeBadge>GlobalHotKeyCenter.swift</CodeBadge>):
                        </strong>{" "}
                        Because <CodeBadge>NSEvent</CodeBadge> global monitors require Accessibility permission, a thin
                        wrapper around Carbon&apos;s <CodeBadge>RegisterEventHotKey</CodeBadge> (signature{" "}
                        <CodeBadge>&apos;LWhk&apos;</CodeBadge>) registers system-wide shortcuts with no special
                        permissions required.
                    </li>
                    <li>
                        <strong>
                            URL scheme automation (<CodeBadge>AppDelegate+URLScheme.swift</CodeBadge>):
                        </strong>{" "}
                        Since AppIntents require Xcode-extracted metadata and are not exposed in a pure SwiftPM build,
                        URL schemes like <CodeBadge>livewallpaper://next</CodeBadge> and{" "}
                        <CodeBadge>livewallpaper://set?name=Ocean</CodeBadge> are handled via{" "}
                        <CodeBadge>NSAppleEventManager</CodeBadge>, enabling reliable control from Shortcuts.app,
                        Raycast, and the <CodeBadge>open</CodeBadge> CLI command.
                    </li>
                </ul>

                <Callout variant="note" title="Wrapping Up All 8 Chapters">
                    <p>
                        From slipping AppKit windows between desktop layers, to Metal rendering optimizations, the
                        QuickJS sandbox, solar and weather calculations, the Cloudflare Store, screen saver integration,
                        and signing infrastructure—LiveWallpaper is built around one consistent philosophy: stacking the
                        cleanest escape hatches and safety nets available within the OS&apos;s boundaries.
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
