import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH02_TOC: ChapterTocItem[] = [
    { id: "playerview-stack", title: "1. The 7-Layer Stack Inside PlayerView" },
    { id: "avplayerlooper-trap", title: "2. The AVPlayerLooper Trap and Intro-Aware Looping" },
    { id: "lightweight-proxy", title: "3. Caching Lightweight Proxies for Heavy 4K Videos" },
    { id: "animated-images-and-hdr", title: "4. Animated Image Transcoding (GIF/APNG/WebP) and HDR Preservation" },
    { id: "web-wallpaper-bridge", title: "5. Web Wallpaper Player: Input, Now-Playing, and Audio Bridges" },
];

export function Ch02VideoLoop() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "video-and-loop", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH02_TOC}>
            <section>
                <h2 id="playerview-stack">1. The 7-Layer Stack Inside PlayerView</h2>
                <IntuitionBox>
                    <p>
                        A wallpaper window is never just a single video view. Inside it,{" "}
                        <strong>
                            video, crossfade transitions, a blackout curtain, real-time 3D, a frosted menu-bar strip, a
                            readability dimmer, and cursor effects
                        </strong>{" "}
                        are stacked in a strict 7-layer order.
                    </p>
                </IntuitionBox>

                <p>
                    Swapping even two adjacent layers causes immediate visual glitches—such as the desktop flashing
                    through during a wallpaper switch or the menu bar strip taking on the wrong tint. The diagram below
                    shows the exact layer hierarchy in <CodeBadge>PlayerView.swift</CodeBadge>.
                </p>

                <DiagramCard
                    id="fig-2-1"
                    number="Fig. 2-1"
                    title="7-Layer Stack Inside PlayerView (Top to Bottom)"
                    caption="Placing the menu bar mask below the dimming overlay prevents NSVisualEffectView from sampling already-darkened pixels."
                    viewBox="0 0 880 390"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch2p" />
                    <DiagGroup
                        x={20}
                        y={20}
                        w={500}
                        h={350}
                        label="Layer Stack Inside PlayerView (NSView)"
                        tone="indigo"
                    />

                    <DiagNode
                        x={45}
                        y={46}
                        w={450}
                        h={36}
                        title="7. cursorOverlayView — Cursor-following effects"
                        tone="sky"
                    />
                    <DiagNode
                        x={45}
                        y={90}
                        w={450}
                        h={36}
                        title="6. readabilityDimOverlayView — Background dimming"
                        tone="slate"
                    />
                    <DiagNode
                        x={45}
                        y={134}
                        w={450}
                        h={42}
                        title="5. menuBarMaskView — Frosted menu bar strip"
                        subtitle="NSVisualEffectView (.withinWindow)"
                        tone="violet"
                    />
                    <DiagNode
                        x={45}
                        y={184}
                        w={450}
                        h={36}
                        title="4. blackoutLayer — Dip-to-Black transition curtain"
                        tone="slate"
                    />
                    <DiagNode
                        x={45}
                        y={228}
                        w={450}
                        h={36}
                        title="3. transitionLayer — Previous video during crossfade"
                        tone="amber"
                    />
                    <DiagNode
                        x={45}
                        y={272}
                        w={450}
                        h={40}
                        title="2. sceneLayer (SceneMetalLayer) — Metal 3D & particles"
                        subtitle="Sits right above video, waits until ready"
                        tone="indigo"
                    />
                    <DiagNode
                        x={45}
                        y={320}
                        w={450}
                        h={40}
                        title="1. playerLayer (AVPlayerLayer) — Video & still frames"
                        subtitle="Moves together inside contentLayer for parallax"
                        tone="emerald"
                    />

                    <DiagNode
                        x={555}
                        y={88}
                        w={305}
                        h={92}
                        title="Why Is 6 (Dim) Above 5 (Mask)?"
                        subtitle="NSVisualEffectView sampling behavior"
                        lines={[
                            "If the mask sat on top, it would sample",
                            "the already-dimmed black layer, making",
                            "the menu bar strip look off-tone",
                        ]}
                        tone="violet"
                    />
                    <DiagArrow d="M 553 134 L 497 152" tone="violet" prefix="ch2p" />

                    <DiagNode
                        x={555}
                        y={254}
                        w={305}
                        h={98}
                        title="Why Group Inside contentLayer?"
                        subtitle="Clean cursor parallax support"
                        lines={[
                            "Shifts both the video and transition",
                            "frame toward the cursor together without",
                            "breaking fit/zoom aspect math",
                        ]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 553 310 L 497 338" tone="emerald" prefix="ch2p" />
                </DiagramCard>
            </section>

            <section>
                <h2 id="avplayerlooper-trap">2. The AVPlayerLooper Trap and Intro-Aware Looping</h2>
                <p>
                    For seamless looping, macOS provides <CodeBadge>AVPlayerLooper</CodeBadge>, which continuously
                    queues copies of a playback range. On top of that, LiveWallpaper supports user-defined trim ranges
                    and intro-aware loops—for example,{" "}
                    <strong>
                        in a clip trimmed to 2s–12s, playing 2s–12s on the first pass and looping only 5s–12s from the
                        second pass onward
                    </strong>
                    .
                </p>

                <Callout variant="pitfall" title="A Fatal AVPlayerLooper Pitfall Found in Testing">
                    <p>
                        If the <CodeBadge>timeRange</CodeBadge> passed to{" "}
                        <CodeBadge>AVPlayerLooper(player:templateItem:timeRange:)</CodeBadge> exceeds the video's actual
                        duration by even 0.01 seconds—or passes <CodeBadge>.positiveInfinity</CodeBadge>—Apple's
                        implementation{" "}
                        <strong>
                            does not clamp it; it immediately enters <code>.failed</code> with error <code>-11838</code>
                            .
                        </strong>
                    </p>
                    <p>
                        When that happens, zero items enter the queue and playback freezes on the very first frame. To
                        prevent this, saved ranges are always clamped strictly inside the actual duration (
                        <CodeBadge>duration - 0.05s</CodeBadge>), and if the duration is unknown, the looper falls back
                        to full-clip looping without a range.
                    </p>
                </Callout>

                <p>
                    Playing an intro once and looping a sub-range afterward is even trickier. Two earlier attempts—both
                    listening for end-of-item notifications and manually pausing and seeking—caused playback stalls.
                    Today, <CodeBadge>WallpaperLoopBuilder.swift</CodeBadge> takes a completely different approach.
                </p>

                <DiagramCard
                    id="fig-2-2"
                    number="Fig. 2-2"
                    title="Example: Playing 2s–12s with an Intro, Then Looping 5s–12s"
                    caption="The loop body (5s–12s) is handed entirely to AVPlayerLooper; only the first queued copy is sought back to 2s once it hits readyToPlay."
                    viewBox="0 0 880 285"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch2l" />
                    <DiagGroup
                        x={20}
                        y={20}
                        w={840}
                        h={245}
                        label="Video Timeline (Example: 14s Total) and Looped Item Flow"
                        tone="sky"
                    />

                    {/* Timeline bar */}
                    <rect x={45} y={58} width={135} height={28} rx={6} className="fill-slate-200 dark:fill-slate-700" />
                    <text
                        x={112}
                        y={76}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10.5px] font-semibold dark:fill-slate-300"
                    >
                        Trimmed (0–2s)
                    </text>

                    <rect
                        x={183}
                        y={58}
                        width={195}
                        height={28}
                        rx={6}
                        className="fill-amber-200 dark:fill-amber-800/80"
                    />
                    <text
                        x={280}
                        y={76}
                        textAnchor="middle"
                        className="fill-amber-950 text-[10.5px] font-bold dark:fill-amber-100"
                    >
                        Intro (2s–5s)
                    </text>

                    <rect x={381} y={58} width={350} height={28} rx={6} className="fill-sky-500" />
                    <text x={556} y={76} textAnchor="middle" className="fill-white text-[11px] font-bold">
                        Loop Body (5s – 12s - 0.05s)
                    </text>

                    <rect
                        x={734}
                        y={58}
                        width={100}
                        height={28}
                        rx={6}
                        className="fill-slate-200 dark:fill-slate-700"
                    />
                    <text
                        x={784}
                        y={76}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10.5px] font-semibold dark:fill-slate-300"
                    >
                        Cut (12–14s)
                    </text>

                    {/* Copies */}
                    <DiagNode
                        x={45}
                        y={136}
                        w={250}
                        h={98}
                        title="Pass 1 Copy (Item #1)"
                        subtitle="Initially queued from 5s"
                        lines={["Once readyToPlay fires, seeks", "back once to 2s!", "Advances to next copy at 12s"]}
                        tone="amber"
                    />
                    <DiagArrow
                        d="M 188 136 L 218 90"
                        tone="amber"
                        prefix="ch2l"
                        label="Seek once to 2s"
                        labelX={262}
                        labelY={114}
                    />

                    <DiagNode
                        x={335}
                        y={136}
                        w={230}
                        h={98}
                        title="Pass 2 Copy (Item #2)"
                        subtitle="Auto-queued by AVPlayerLooper"
                        lines={["Left untouched so it loops", "5s–12s with zero seam"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 295 185 L 333 185" tone="sky" prefix="ch2l" />

                    <DiagNode
                        x={605}
                        y={136}
                        w={230}
                        h={98}
                        title="Pass 3+ & Watchdog"
                        subtitle="watchIntroProgress"
                        lines={["If seek fails, only intro is skipped;", "if stalled, recovers back to 5s"]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 565 185 L 603 185" tone="emerald" prefix="ch2l" />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/WallpaperLoopBuilder.swift"
                    title="Unifying desktop playback and editor preview while seeking only the first copy"
                    kindLabel="Source Excerpt"
                    code={`let looper = AVPlayerLooper(player: player, templateItem: item, timeRange: range)
if playsIntro, let introStart = introSeekSeconds(
    trimStart: trimStart, trimEnd: trimEnd, loopStart: loopStart
) {
    beginIntroPass(
        looper: looper, player: player,
        introStart: introStart, loopStart: range.start, context: context
    )
}
// Wait for readyToPlay, then call player.seek(to: introStart) once`}
                    annotations={[
                        {
                            label: "Line 1 (timeRange)",
                            text: "Only the loop body (e.g., 5s–12s) is handed to AVPlayerLooper, letting Apple's own implementation handle seamless transitions from pass 2 onward.",
                        },
                        {
                            label: "Lines 2–9 (beginIntroPass)",
                            text: "The moment the first copy reaches readyToPlay, it seeks back once to 2s (trimStart). Even if the seek misses its window, only the intro is skipped—the loop itself never stalls.",
                        },
                        {
                            label: "Why one shared builder",
                            text: "Previously, desktop playback and the trim editor each had their own loop setup code, leading to fixes landing in only one place. Consolidating both into this single builder eliminated that drift.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lightweight-proxy">3. Caching Lightweight Proxies for Heavy 4K Videos</h2>
                <p>
                    When Lightweight Mode is turned on or battery-saving throttling kicks in, continuing to decode a
                    local 4K/60fps video still puts heavy load on the media engine. Because{" "}
                    <CodeBadge>AVPlayerItem.preferredPeakBitRate</CodeBadge> (designed for adaptive streaming) has{" "}
                    <strong>almost no effect on local video files</strong>, the app transcodes a lighter proxy copy in
                    the background and swaps it in.
                </p>

                <DiagramCard
                    id="fig-2-3"
                    number="Fig. 2-3"
                    title="LightweightProxyCache Decision and Playback Swap Flow"
                    caption="Sources that are already light pass straight through without transcoding; heavier files reuse a cached proxy or transcode in the background before swapping in."
                    viewBox="0 0 920 280"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch2c" />
                    <DiagNode
                        x={16}
                        y={88}
                        w={165}
                        h={100}
                        title="1. Check Source"
                        subtitle="SourceValidityCheck"
                        lines={["Checks size & mtime", "Already ≤1280px & 30fps?"]}
                        tone="slate"
                    />

                    <DiagArrow
                        d="M 181 110 L 270 62"
                        tone="emerald"
                        prefix="ch2c"
                        label="Light enough"
                        labelX={224}
                        labelY={74}
                    />
                    <DiagArrow
                        d="M 181 138 L 270 138"
                        tone="sky"
                        prefix="ch2c"
                        label="Cache hit"
                        labelX={226}
                        labelY={122}
                    />
                    <DiagArrow
                        d="M 181 166 L 270 218"
                        tone="amber"
                        prefix="ch2c"
                        label="Cache miss"
                        labelX={224}
                        labelY={204}
                    />

                    <DiagNode
                        x={272}
                        y={22}
                        w={230}
                        h={72}
                        title="2a. Use Original Video"
                        subtitle="Passthrough (zero transcode)"
                        lines={["No quality loss or extra disk use"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={272}
                        y={104}
                        w={230}
                        h={70}
                        title="2b. Reuse Cached Proxy"
                        subtitle="cachedProxyURL(for: path)"
                        lines={["Instantly loads existing proxy"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={272}
                        y={184}
                        w={230}
                        h={78}
                        title="2c. Transcode in Background"
                        subtitle="AVAssetExportSession"
                        lines={["Exports 1280px max / 30fps", "Preserves HDR if source is HDR"]}
                        tone="amber"
                    />

                    <DiagArrow d="M 502 223 L 536 156" tone="amber" prefix="ch2c" />
                    <DiagArrow d="M 502 139 L 536 139" tone="sky" prefix="ch2c" />
                    <DiagArrow d="M 502 58 L 732 100" tone="emerald" prefix="ch2c" />

                    <DiagNode
                        x={538}
                        y={88}
                        w={165}
                        h={112}
                        title="3. LRU Disk Cap"
                        subtitle="maxDiskBytes = 2 GB"
                        lines={["Evicts oldest first", "metadataVersion = 4", "Auto-purges on format bump"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 703 144 L 732 144" tone="sky" prefix="ch2c" />
                    <DiagNode
                        x={734}
                        y={74}
                        w={168}
                        h={130}
                        title="4. Seamless Swap"
                        subtitle="Seeks to current time"
                        lines={["Clamps inside trim range", "and resumes playback", "without stopping"]}
                        tone="sky"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="animated-images-and-hdr">4. Animated Image Transcoding (GIF/APNG/WebP) and HDR Preservation</h2>
                <p>
                    Two safeguards at the import and re-encode boundary ensure that GIFs, APNGs, animated WebPs, and HDR
                    videos all run cleanly through the same <CodeBadge>PlayerView</CodeBadge> pipeline:
                </p>
                <ul>
                    <li>
                        <strong>
                            Pre-transcoding animated images to MP4 (<CodeBadge>AnimatedImageTranscoder.swift</CodeBadge>
                            ):
                        </strong>{" "}
                        Decodes GIF, APNG, and animated WebP via <CodeBadge>ImageIO</CodeBadge> and encodes them into
                        HEVC MP4 (falling back automatically to H.264 if HEVC export fails). To protect the encoder, the
                        longest edge is capped at <CodeBadge>3840px</CodeBadge>; to keep{" "}
                        <CodeBadge>AVPlayerLooper</CodeBadge> from spinning rapidly on sub-second clips, short
                        animations are repeated to at least <CodeBadge>2.0s</CodeBadge> (and still images to{" "}
                        <CodeBadge>4.0s</CodeBadge>) before export.
                    </li>
                    <li>
                        <strong>
                            Preserving 10-bit HDR video (<CodeBadge>HDRVideo.swift</CodeBadge>):
                        </strong>{" "}
                        Re-encoding with a standard H.264 preset strips PQ/HLG wide-gamut high-brightness metadata down
                        to 8-bit BT.709. Whenever a track with <CodeBadge>.containsHDRVideo</CodeBadge> is detected,
                        exports automatically switch to <CodeBadge>AVAssetExportPresetHEVCHighestQuality</CodeBadge> so
                        proxy generation and trimmed exports remain 10-bit HDR.
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="web-wallpaper-bridge">5. Web Wallpaper Player: Input, Now-Playing, and Audio Bridges</h2>
                <p>
                    The experimental Web wallpaper mode runs on <CodeBadge>WebPlayerView.swift</CodeBadge> (
                    <CodeBadge>WKWebView</CodeBadge>) and supports local HTML folders (
                    <CodeBadge>LocalWebHostScript.swift</CodeBadge>) as well as YouTube and Vimeo embeds (
                    <CodeBadge>WebWallpaperURLResolver.swift</CodeBadge>). Simply embedding a page would leave it
                    unclickable and deaf to music, so three bridges connect macOS signals to in-page JavaScript.
                </p>

                <DiagramCard
                    id="fig-2-4"
                    number="Fig. 2-4"
                    title="WebPlayerView and Its Three OS Bridges (Input, Now-Playing, System Audio)"
                    caption="While the wallpaper window stays click-through, data collected via Accessibility, Apple Events, and ScreenCaptureKit is injected into the page's JavaScript."
                    viewBox="0 0 900 280"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch2w" />
                    <DiagGroup x={20} y={20} w={280} h={240} label="macOS Sensors & Permissions" tone="slate" />
                    <DiagNode
                        x={38}
                        y={48}
                        w={244}
                        h={58}
                        title="Desktop Input (Accessibility)"
                        subtitle="Monitors clicks, moves & scroll"
                        tone="sky"
                    />
                    <DiagNode
                        x={38}
                        y={118}
                        w={244}
                        h={58}
                        title="Music / Spotify (Apple Event)"
                        subtitle="WebNowPlayingReader"
                        tone="amber"
                    />
                    <DiagNode
                        x={38}
                        y={188}
                        w={244}
                        h={58}
                        title="System Audio (ScreenCaptureKit)"
                        subtitle="48kHz stereo, minimal 2×2px video"
                        tone="emerald"
                    />

                    <DiagGroup x={344} y={20} w={250} h={240} label="Bridge & Injection (Swift)" tone="indigo" />
                    <DiagNode
                        x={362}
                        y={48}
                        w={214}
                        h={58}
                        title="Coord Map & Synthetic Events"
                        subtitle="window.__liveWallpaperPointer"
                        tone="sky"
                    />
                    <DiagNode
                        x={362}
                        y={118}
                        w={214}
                        h={58}
                        title="Track Info & Cover Palette"
                        subtitle="Artwork cache & color extraction"
                        tone="amber"
                    />
                    <DiagNode
                        x={362}
                        y={188}
                        w={214}
                        h={58}
                        title="Bluestein FFT Analysis"
                        subtitle="64 bands L/R (128 total)"
                        tone="emerald"
                    />

                    <DiagGroup x={638} y={20} w={242} h={240} label="Web Wallpaper (WKWebView)" tone="violet" />
                    <DiagNode
                        x={656}
                        y={68}
                        w={206}
                        h={144}
                        title="HTML / Canvas / WebGL"
                        subtitle="WebPlayerView.swift"
                        lines={[
                            "• Receives Pointer/MouseEvent",
                            "• Updates range inputs directly",
                            "• Displays track & cover art",
                            "• Renders audio visualizers",
                        ]}
                        tone="violet"
                    />

                    <DiagArrow d="M 282 77 L 360 77" tone="sky" prefix="ch2w" />
                    <DiagArrow d="M 282 147 L 360 147" tone="amber" prefix="ch2w" />
                    <DiagArrow d="M 282 217 L 360 217" tone="emerald" prefix="ch2w" />
                    <DiagArrow d="M 576 77 L 654 114" tone="sky" prefix="ch2w" />
                    <DiagArrow d="M 576 147 L 654 140" tone="amber" prefix="ch2w" />
                    <DiagArrow d="M 576 217 L 654 176" tone="emerald" prefix="ch2w" />
                </DiagramCard>

                <p>
                    Click forwarding requires extra care. Because the wallpaper window keeps{" "}
                    <CodeBadge>ignoresMouseEvents = true</CodeBadge>, desktop mouse actions are replayed into the page
                    via an injected <CodeBadge>pointerForwardScript</CodeBadge> as synthetic{" "}
                    <CodeBadge>PointerEvent</CodeBadge> / <CodeBadge>MouseEvent</CodeBadge> objects (complete with{" "}
                    <CodeBadge>movementX/Y</CodeBadge>). For <CodeBadge>input[type=range]</CodeBadge> controls—which
                    ignore synthetic pointer drags—the script computes the value directly from the click position and
                    dispatches <CodeBadge>input</CodeBadge> / <CodeBadge>change</CodeBadge>; wheel events walk up
                    scrollable ancestors and call <CodeBadge>scrollBy</CodeBadge>.
                </p>
                <p>
                    Meanwhile, <CodeBadge>WebSystemAudioCapture.swift</CodeBadge> works around ScreenCaptureKit's
                    requirement for a display filter even during audio-only capture by configuring video at a minimal{" "}
                    <CodeBadge>2×2px · 1fps</CodeBadge> and excluding self-audio (
                    <CodeBadge>excludesCurrentProcessAudio = true</CodeBadge>) to capture clean 48kHz stereo system
                    audio.
                </p>
            </section>
        </BookLayout>
    );
}
