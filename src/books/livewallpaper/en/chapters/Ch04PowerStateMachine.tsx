import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH04_TOC: ChapterTocItem[] = [
    { id: "state-machine", title: "1. Complete Power-Saving State Machine (5s vs. 15s Hidden)" },
    { id: "event-sources", title: "2. Four Sensors That Trigger Suspension" },
    { id: "real-measurements", title: "3. Real-World Measurements & Anatomy of the Black-Screen Bug" },
];

export function Ch04PowerStateMachine() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "power-state-machine", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH04_TOC}>
            <section>
                <h2 id="state-machine">1. Complete Power-Saving State Machine (5s vs. 15s Hidden)</h2>
                <IntuitionBox>
                    <p>
                        The two worst failures for a live wallpaper are draining power in the background when hidden and
                        flashing a black screen the moment you return to the desktop. LiveWallpaper avoids both by
                        combining two stages: <strong>an instant swap to a still frame (shallow pause)</strong> and{" "}
                        <strong>tearing down the video player itself (deep suspend)</strong>, balancing low power usage
                        with seamless recovery.
                    </p>
                </IntuitionBox>

                <p>
                    For example, when a fullscreen browser covers the desktop and you{" "}
                    <strong>close it after 5 seconds</strong>, playback resumes from shallow pause in roughly{" "}
                    <strong>7 ms</strong>. If you keep working for <strong>15 seconds or more</strong> before closing
                    it, the video decoder and frame buffer memory (<CodeBadge>IOSurface</CodeBadge>—the dedicated memory
                    region that passes video frames between the GPU and the display) were already freed at the 10-second
                    mark. LiveWallpaper keeps showing the last frozen still frame while rebuilding the player in the
                    background, then resumes from the saved timestamp in about <strong>45 ms</strong>.
                </p>

                <DiagramCard
                    id="fig-4-1"
                    number="Fig. 4-1"
                    title="Power-Saving State Machine: Live Playback ↔ Shallow Pause → Deep Suspend → Rebuild Resume"
                    caption="Entering suspension waits through 0.15s (event debounce) + 0.1s (ignoring brief Space-switch false positives), while resuming fires immediately with zero delay."
                    viewBox="0 0 940 360"
                    minWidth={650}
                >
                    <DiagDefs prefix="ch4s" />

                    <DiagNode
                        x={18}
                        y={104}
                        w={184}
                        h={118}
                        title="1. Live / Lightweight"
                        subtitle="Live Playback"
                        lines={["AC: Full quality", "Battery low: 1280px/30fps", "Video mem: ~215 MB"]}
                        tone="emerald"
                    />

                    <DiagArrow
                        d="M 202 138 L 336 138"
                        tone="amber"
                        prefix="ch4s"
                        label="0.15s+0.1s verify"
                        labelX={269}
                        labelY={122}
                    />
                    <DiagArrow
                        d="M 336 194 L 202 194"
                        tone="emerald"
                        prefix="ch4s"
                        label="Visible @5s (~7ms)"
                        labelX={269}
                        labelY={212}
                    />

                    <DiagNode
                        x={338}
                        y={94}
                        w={224}
                        h={136}
                        title="2. Shallow Pause (Freeze)"
                        subtitle="applyFreezeImageToAllViews"
                        lines={[
                            "Pin last frame as CGImage",
                            "Set view.player = nil to stop",
                            "Save current timestamp",
                            "CPU 0% / GPU 0%",
                        ]}
                        tone="amber"
                    />

                    <DiagArrow
                        d="M 562 162 L 708 162"
                        tone="indigo"
                        prefix="ch4s"
                        label="10s hidden (Web 60s)"
                        labelX={635}
                        labelY={142}
                    />

                    <DiagNode
                        x={710}
                        y={94}
                        w={210}
                        h={136}
                        title="3. Deep Suspend"
                        subtitle="stopAllPlayers() / deepUnload"
                        lines={["Free AVPlayerItem & buffers", "Video mem: 215 → ~48 MB", "Still frame prevents black"]}
                        tone="indigo"
                    />

                    {/* Deep resume path */}
                    <DiagNode
                        x={338}
                        y={268}
                        w={582}
                        h={68}
                        title="4. Deep Resume Sequence (Visible after 15s: resumeFromDeepSuspend)"
                        subtitle="Rebuild with attach: false → await readyToPlay → safe seek → live swap (~45ms)"
                        lines={[
                            "Keep still frame visible while rebuilding item in background and seeking to saved time",
                        ]}
                        tone="sky"
                    />
                    <DiagArrow
                        d="M 815 230 L 815 266"
                        tone="sky"
                        prefix="ch4s"
                        label="Uncovered"
                        labelX={868}
                        labelY={248}
                    />
                    <DiagArrow
                        d="M 338 302 L 110 302 L 110 224"
                        tone="emerald"
                        prefix="ch4s"
                        label="Resume complete"
                        labelX={224}
                        labelY={286}
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+DeepSuspend.swift"
                    title="Rebuilding the player off-screen before swapping to avoid a black flash"
                    kindLabel="Source Excerpt"
                    code={`// After 10s hidden, free heavy resources while keeping the frozen still image
stopAllPlayers()
isDeepSuspended = true

// On resume: rebuild the player item off-screen with attach: false
let requestedTime = lastCapturedFreezeFrameTime
reinstallPlayerItemContinuingPlayback(
    url: resolvedPlaybackURL(for: path),
    attach: false
)
isDeepResuming = true
finishDeepResume(requestedTime: requestedTime, attemptsRemaining: 40)`}
                    annotations={[
                        {
                            label: "Lines 7–10 (attach: false)",
                            text: "The key is not attaching the player's video output to the view immediately. The frozen still frame (CGImage) stays on screen while the video file reloads behind the scenes.",
                        },
                        {
                            label: "Line 12 (attemptsRemaining: 40)",
                            text: "Polls for playback readiness every 0.05s up to 40 times (2 seconds max), acting as a safety valve so the wallpaper never stays permanently frozen even if readiness fails.",
                        },
                        {
                            label: "Line 6 (Restoring playback position)",
                            text: "On resume, playback seeks back to the saved requestedTime, but clampedResumeSeconds always clamps it within the active trim range so an out-of-bounds seek cannot break looping.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="event-sources">2. Four Sensors That Trigger Suspension</h2>
                <p>
                    Inspecting other apps&apos; window coordinates to check whether the desktop is covered normally
                    requires macOS Screen Recording permission. To detect occlusion accurately without requiring that
                    permission, LiveWallpaper centers on{" "}
                    <strong>
                        the OS-computed visibility state of its own window (<code>occlusionState</code>)
                    </strong>{" "}
                    and combines it with four sensors.
                </p>

                <DiagramCard
                    id="fig-4-2"
                    number="Fig. 4-2"
                    title="Four Monitoring Sources Feeding the Power-Saving Evaluator"
                    caption="A change in any sensor runs the evaluation function to decide pause, load reduction, or resume per display."
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch4e" />
                    <DiagNode
                        x={20}
                        y={24}
                        w={240}
                        h={54}
                        title="Sensor 1: Window Visibility"
                        subtitle="NSWindow.occlusionState"
                        tone="sky"
                    />
                    <DiagNode
                        x={20}
                        y={88}
                        w={240}
                        h={54}
                        title="Sensor 2: Coverage Geometry"
                        subtitle="ForegroundCoverageGeometry (≥90%)"
                        tone="amber"
                    />
                    <DiagNode
                        x={20}
                        y={152}
                        w={240}
                        h={54}
                        title="Sensor 3: Power Source"
                        subtitle="IOPSNotificationCreateRunLoopSource"
                        tone="emerald"
                    />
                    <DiagNode
                        x={20}
                        y={216}
                        w={240}
                        h={54}
                        title="Sensor 4: Silence Timer"
                        subtitle="SceneSilence.swift (10s silent)"
                        tone="violet"
                    />

                    <DiagArrow d="M 260 51 L 348 128" tone="sky" prefix="ch4e" />
                    <DiagArrow d="M 260 115 L 348 136" tone="amber" prefix="ch4e" />
                    <DiagArrow d="M 260 179 L 348 152" tone="emerald" prefix="ch4e" />
                    <DiagArrow d="M 260 243 L 348 164" tone="violet" prefix="ch4e" />

                    <DiagNode
                        x={350}
                        y={92}
                        w={220}
                        h={106}
                        title="State Evaluator"
                        subtitle="evaluateForegroundCoverageState"
                        lines={[
                            "Check excluded app whitelist",
                            "Apply battery reduce/pause",
                            "0.1s confirm delay on hide",
                        ]}
                        tone="slate"
                    />
                    <DiagArrow d="M 570 145 L 620 145" tone="sky" prefix="ch4e" />

                    <DiagNode
                        x={622}
                        y={52}
                        w={238}
                        h={186}
                        title="Per-Display Application"
                        subtitle="applySuspensionStateToPlayers"
                        lines={[
                            "• Freeze only covered display",
                            "• Auto HDR → SDR fallback",
                            "  (effectiveHDRDisplay)",
                            "• Silence: Metal → video",
                            "• Release shared if all paused",
                        ]}
                        tone="indigo"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+PowerPolicy.swift"
                    title="Instant IOKit power-source hooks and automatic HDR fallback on battery"
                    kindLabel="Source Excerpt"
                    code={`var effectiveLightweightMode: Bool {
    lightweightMode || (isOnBatteryPower && batteryPlaybackPolicy == .reduceLoad)
}
var effectiveHDRDisplay: Bool {
    hdrDisplayEnabled && !batteryReduceLoadActive
}
// Hook OS power-change notifications directly into the main RunLoop instead of 60s polling
let source = IOPSNotificationCreateRunLoopSource({ context in
    model.handlePowerSourceChange()
}, context)`}
                    annotations={[
                        {
                            label: "Lines 4–6 (HDR → SDR fallback)",
                            text: "HDR drives the display's Extended Dynamic Range (EDR) backlight hard, so battery load-reduction mode automatically drops back to standard SDR brightness to save power.",
                        },
                        {
                            label: "Lines 8–10 (IOKit notification)",
                            text: "Polling battery state once per minute would leave the wallpaper running at full power for up to 60 seconds after unplugging, so it hooks directly into OS power-change events.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="real-measurements">3. Real-World Measurements &amp; Anatomy of the Black-Screen Bug</h2>
                <p>
                    Power optimization driven by guesswork often trims things that barely matter. LiveWallpaper measured
                    actual power draw and memory usage, discarding disproven hypotheses as the design evolved.
                </p>

                <DiagramCard
                    id="fig-4-3"
                    number="Fig. 4-3"
                    title="Measurement-Backed Decisions and the playOnce End-of-Video Black-Screen Fix"
                    caption="FPS—not resolution—dominates load, and resuming a non-looping video stopped at its end caused a black screen."
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch4m" />
                    <DiagGroup
                        x={20}
                        y={20}
                        w={410}
                        h={240}
                        label="M5 Air Benchmarks: What Actually Reduces Load?"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={48}
                        w={370}
                        h={64}
                        title="Resolution alone (4K → 1470px) barely changes load"
                        subtitle="WindowServer GPU 19–26% / CPU ~42%"
                        lines={["→ Scales with FPS (60 → 30) instead (13% → 8.5%)"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={40}
                        y={124}
                        w={370}
                        h={58}
                        title="Audio-reactive live render delta: +2.5 to +10.4W"
                        subtitle="Continuous GPU rendering vs. ~1.0W idle"
                        lines={["→ Basis for reverting to video after 10s silence"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={192}
                        w={370}
                        h={54}
                        title="Deep Suspend Impact"
                        subtitle="Video memory (IOSurface): ~215 MB → ~48 MB"
                        tone="sky"
                    />

                    <DiagGroup
                        x={454}
                        y={20}
                        w={406}
                        h={240}
                        label="Resume Black-Screen Bug Fixed in v1.5.3"
                        tone="rose"
                    />
                    <DiagNode
                        x={474}
                        y={48}
                        w={366}
                        h={60}
                        title="Cause: .playOnce video stops at end of timeline"
                        subtitle="Frozen on last frame when covered by another window"
                        tone="rose"
                    />
                    <DiagArrow d="M 657 108 L 657 126" tone="rose" prefix="ch4m" />
                    <DiagNode
                        x={474}
                        y={128}
                        w={366}
                        h={54}
                        title="Resume calls player.play() directly"
                        subtitle="Clock advances past end → 0 frames decoded = black!"
                        tone="rose"
                    />
                    <DiagArrow d="M 657 182 L 657 198" tone="emerald" prefix="ch4m" />
                    <DiagNode
                        x={474}
                        y={200}
                        w={366}
                        h={48}
                        title="Fix: Rewind to trimStart if near end before playing"
                        subtitle="rewindSharedItemIfPlayOnceFinished (v1.5.3)"
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout
                    variant="measurement"
                    title="10-Second Silence Fallback for Audio-Reactive Scenes (WallpaperModel+SceneSilence.swift)"
                >
                    <p>
                        Real-time rendering (especially scenes with heavy particles or shaders) was measured to draw
                        several watts—up to <strong>+10.4W</strong> more—than a static frame or standard video. For
                        audio-reactive scenes, LiveWallpaper monitors the audio spectrum in the background even during
                        video playback, switches to live rendering the moment it detects audio at{" "}
                        <CodeBadge>raw × scale ≥ 0.0001</CodeBadge>, and switches back to video once{" "}
                        <strong>10 seconds</strong> pass without audio to keep power consumption down.
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
