import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH01_TOC: ChapterTocItem[] = [
    { id: "z-order", title: "1. Window Z-Order and Click-Through Mechanics" },
    { id: "multi-display", title: "2. Multi-Display Window Reuse and Dedicated Players" },
    { id: "spaces-bridge", title: "3. Safely Calling Private Space APIs" },
    { id: "override-cascade", title: "4. Priority Cascade for Choosing Which Wallpaper to Show" },
    { id: "cursor-effects", title: "5. Cursor Effects Layered Over the Desktop" },
];

export function Ch01WindowSpace() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "window-and-space", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH01_TOC}>
            <section>
                <h2 id="z-order">1. Window Z-Order and Click-Through Mechanics</h2>
                <IntuitionBox>
                    <p>
                        A Mac screen is a stack of glass panes (windows) arranged from back to front, and macOS's
                        compositor (<CodeBadge>WindowServer</CodeBadge>) orders them by their window level number.
                        LiveWallpaper inserts a borderless window at an exact slot:{" "}
                        <strong>in front of the built-in macOS wallpaper, yet behind the desktop icons</strong>.
                    </p>
                </IntuitionBox>

                <p>
                    Visual stacking order (what appears in front) is separate from hit-testing (who receives mouse
                    clicks), and both matter equally. If the wallpaper window absorbed clicks, you could no longer drag
                    a selection box on an empty desktop—or click icons when <CodeBadge>offset = +1</CodeBadge> places
                    the wallpaper in front of them. That is why window level and click-through (
                    <CodeBadge>ignoresMouseEvents = true</CodeBadge>) are always configured together.
                </p>

                <DiagramCard
                    id="fig-1-1"
                    number="Fig. 1-1"
                    title="macOS Window Z-Order (Front → Back) and the Click-Through Path"
                    caption="Left: visual stacking order. Right: how the offset option shifts the window level and how click-through keeps desktop interaction working."
                    viewBox="0 0 900 355"
                    minWidth={700}
                >
                    <DiagDefs prefix="ch1z" />
                    <DiagGroup
                        x={20}
                        y={22}
                        w={450}
                        h={310}
                        label="Visual Stacking Order (Top = Front, Bottom = Back)"
                        tone="slate"
                    />

                    <DiagNode
                        x={44}
                        y={48}
                        w={400}
                        h={48}
                        title="1. Menu Bar, Dock & Normal App Windows"
                        subtitle="Level: normal (0) to status (25)"
                        tone="slate"
                    />
                    <DiagNode
                        x={44}
                        y={110}
                        w={400}
                        h={52}
                        title="2. Finder Desktop Layer (Icons & Backdrop)"
                        subtitle="Owns desktop folders and files"
                        tone="amber"
                    />
                    <DiagNode
                        x={44}
                        y={176}
                        w={400}
                        h={68}
                        title="3. LiveWallpaper Window (offset = 0)"
                        subtitle="CGWindowLevelForKey(.desktopWindow) + 0"
                        lines={["Sits ahead of macOS wallpaper, behind icons"]}
                        tone="sky"
                        badge="Default"
                    />
                    <DiagNode
                        x={44}
                        y={258}
                        w={400}
                        h={52}
                        title="4. Built-in macOS Static Wallpaper / Aerial"
                        subtitle="Bottom-most system backdrop"
                        tone="indigo"
                    />

                    {/* Right side: click & offset */}
                    <DiagGroup x={500} y={22} w={380} h={310} label="Level Offset & Click-Through Path" tone="sky" />
                    <DiagNode
                        x={522}
                        y={48}
                        w={336}
                        h={80}
                        title="When offset = +1 (Above Icons)"
                        subtitle="Hides icons to showcase full wallpaper"
                        lines={["Moves above Finder icons (between 1 & 2)"]}
                        tone="amber"
                    />
                    <DiagNode
                        x={522}
                        y={142}
                        w={336}
                        h={82}
                        title="ignoresMouseEvents = true (Click-Through)"
                        subtitle="Wallpaper window ignores all mouse input"
                        lines={[
                            "At any level, clicks pass straight through",
                            "to the Finder desktop and empty space below",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={522}
                        y={238}
                        w={336}
                        h={76}
                        title="Space Tracking & Crash Prevention"
                        subtitle=".canJoinAllSpaces / .stationary / .ignoresCycle"
                        lines={[
                            "Stays put in Mission Control; skips Cmd+Tab",
                            "isReleasedWhenClosed = false avoids double-free",
                        ]}
                        tone="emerald"
                    />

                    <DiagArrow
                        d="M 520 88 L 446 106"
                        tone="amber"
                        prefix="ch1z"
                        dashed
                        label="Moves to"
                        labelX={484}
                        labelY={78}
                    />
                    <DiagArrow d="M 520 184 L 446 206" tone="sky" prefix="ch1z" />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+Windowing.swift"
                    title="Configuring a window to behave like a native desktop wallpaper"
                    kindLabel="Source Excerpt"
                    code={`func applyWindowOptions(_ window: NSWindow) {
    let baseLevel = Int(CGWindowLevelForKey(.desktopWindow))
    let levelValue: Int = baseLevel + desktopLevelOffset.rawValue
    window.level = NSWindow.Level(rawValue: levelValue)

    var behavior: NSWindow.CollectionBehavior = [
        .canJoinAllSpaces, .stationary, .ignoresCycle
    ]
    if useFullScreenAuxiliary {
        behavior.insert(.fullScreenAuxiliary)
    }
    window.collectionBehavior = behavior
}`}
                    annotations={[
                        {
                            label: "Lines 2–4 (.desktopWindow)",
                            text: "Queries macOS directly for the desktop window level and adds a small offset (-1 / 0 / +1), so the level stays accurate even if raw numbers change across OS versions.",
                        },
                        {
                            label: "Line 7 (.stationary)",
                            text: "Keeps the window pinned as a backdrop during Mission Control instead of shrinking and scattering like normal app windows.",
                        },
                        {
                            label: "Line 7 (.ignoresCycle)",
                            text: "Excludes the wallpaper window from Command+Tab app switching and window cycling.",
                        },
                        {
                            label: "Lines 9–11 (.fullScreenAuxiliary)",
                            text: "Allows the window to appear as an auxiliary layer inside another app's fullscreen Space when enabled.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="multi-display">2. Multi-Display Window Reuse and Dedicated Players</h2>
                <p>
                    Destroying and recreating every wallpaper window whenever an external display is plugged in or
                    unplugged causes a visible flicker. Instead, <CodeBadge>rebuildVideoWindows()</CodeBadge> keys
                    windows by each monitor's hardware identifier (<CodeBadge>NSScreenNumber</CodeBadge>) and{" "}
                    <strong>reuses existing windows whenever possible</strong>.
                </p>
                <p>
                    When all displays share the same video, a single <CodeBadge>sharedPlayer</CodeBadge> feeds every
                    screen so video decoding only runs once. When a secondary monitor pins its own wallpaper, that
                    display gets a <CodeBadge>dedicatedPlayer</CodeBadge> instead.
                </p>

                <DiagramCard
                    id="fig-1-2"
                    number="Fig. 1-2"
                    title="Window Reuse and Player Sharing Across Multiple Displays"
                    caption="Windows with matching display IDs are reused in place, while windows for disconnected monitors are safely retired."
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch1m" />
                    <DiagGroup x={20} y={24} w={260} h={230} label="Connected Displays (NSScreen)" tone="slate" />
                    <DiagNode
                        x={40}
                        y={54}
                        w={220}
                        h={56}
                        title="Built-in Display"
                        subtitle="ID: 1 (Main)"
                        tone="sky"
                    />
                    <DiagNode
                        x={40}
                        y={124}
                        w={220}
                        h={56}
                        title="External Display"
                        subtitle="ID: 2 (Custom wallpaper)"
                        tone="amber"
                    />
                    <DiagNode
                        x={40}
                        y={194}
                        w={220}
                        h={46}
                        title="Unplugged Monitor"
                        subtitle="Old ID: 3 → Removed"
                        tone="rose"
                    />

                    <DiagGroup x={320} y={24} w={260} h={230} label="Window Matching (Reuse)" tone="sky" />
                    <DiagNode
                        x={340}
                        y={54}
                        w={220}
                        h={56}
                        title="Reuse Existing Window #1"
                        subtitle="Resize with zero flicker"
                        tone="sky"
                    />
                    <DiagNode
                        x={340}
                        y={124}
                        w={220}
                        h={56}
                        title="Reuse Existing Window #2"
                        subtitle="Attach per-display view"
                        tone="amber"
                    />
                    <DiagNode
                        x={340}
                        y={194}
                        w={220}
                        h={46}
                        title="retireObsoleteWindows"
                        subtitle="player = nil, then close()"
                        tone="rose"
                    />

                    <DiagGroup x={620} y={24} w={240} h={230} label="Player Assignment" tone="indigo" />
                    <DiagNode
                        x={640}
                        y={54}
                        w={200}
                        h={76}
                        title="Shared Player"
                        subtitle="sharedPlayer (AVQueuePlayer)"
                        lines={["One decode feeds all displays"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={640}
                        y={148}
                        w={200}
                        h={84}
                        title="Dedicated Player"
                        subtitle="dedicatedSlotsByScreenID"
                        lines={["For pinned & per-display Web"]}
                        tone="amber"
                    />

                    <DiagArrow d="M 260 82 L 338 82" tone="sky" prefix="ch1m" />
                    <DiagArrow d="M 260 152 L 338 152" tone="amber" prefix="ch1m" />
                    <DiagArrow d="M 260 217 L 338 217" tone="rose" prefix="ch1m" />
                    <DiagArrow d="M 560 82 L 638 88" tone="indigo" prefix="ch1m" />
                    <DiagArrow d="M 560 152 L 638 184" tone="amber" prefix="ch1m" />
                </DiagramCard>
            </section>

            <section>
                <h2 id="spaces-bridge">3. Safely Calling Private Space APIs</h2>
                <p>
                    To assign different wallpapers to different virtual desktops (Space 1, Space 2, etc.), you hit a
                    macOS limitation:{" "}
                    <strong>there is no public API that reports which Space is currently active</strong>.
                </p>
                <p>
                    Like popular Mac utilities such as WhichSpace and yabai, LiveWallpaper calls{" "}
                    <CodeBadge>CGSCopyManagedDisplaySpaces</CodeBadge> from Apple's private{" "}
                    <CodeBadge>SkyLight.framework</CodeBadge>. To ensure a future macOS update removing that symbol
                    never prevents the app from launching, it{" "}
                    <strong>avoids hard-linking at build time and resolves the symbol dynamically at runtime</strong>.
                </p>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/CGSSpacesBridge.swift"
                    title="Dynamically looking up a private symbol with dlopen / dlsym"
                    kindLabel="Source Excerpt"
                    code={`var handle = dlopen(nil, RTLD_LAZY)
var copySymbol = dlsym(handle, "CGSCopyManagedDisplaySpaces")

if copySymbol == nil {
    handle = dlopen(
        "/System/Library/PrivateFrameworks/SkyLight.framework/SkyLight",
        RTLD_LAZY
    )
    copySymbol = dlsym(handle, "CGSCopyManagedDisplaySpaces")
}
// If unavailable, fall back to isAvailable = false and keep running normally`}
                    annotations={[
                        {
                            label: "Lines 1 & 5 (dlopen)",
                            text: "Opens a shared library handle at runtime—first searching libraries already loaded into the process, then falling back to SkyLight.framework.",
                        },
                        {
                            label: "Lines 2 & 9 (dlsym)",
                            text: 'Looks up "CGSCopyManagedDisplaySpaces" by name. Because the symbol is not statically linked, the binary still launches even if Apple removes it in a future OS update.',
                        },
                        {
                            label: "Line 11 (Graceful degradation)",
                            text: "If the symbol is missing, the app simply disables per-Space wallpaper overrides while every other feature keeps working normally.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="override-cascade">4. Priority Cascade for Choosing Which Wallpaper to Show</h2>
                <p>
                    Once you combine multiple monitors with per-Space settings, the app needs an unambiguous rule for
                    deciding which wallpaper belongs on a given screen right now. LiveWallpaper resolves this with a
                    three-tier cascade where{" "}
                    <strong>narrower scope always wins (Space &gt; Display &gt; Global)</strong>.
                </p>

                <DiagramCard
                    id="fig-1-3"
                    number="Fig. 1-3"
                    title="Three-Tier Priority Cascade for Wallpaper Selection"
                    caption="Checks for a Space-specific override first, then a display-specific override, and finally falls back to the global wallpaper."
                    viewBox="0 0 860 220"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch1c" />
                    <DiagNode
                        x={24}
                        y={54}
                        w={220}
                        h={98}
                        title="1. Space Override"
                        subtitle="spaceVideoOverrides[spaceID]"
                        lines={["Used if a wallpaper is", "pinned to this Space"]}
                        tone="violet"
                        badge="Top"
                    />
                    <DiagArrow
                        d="M 244 103 L 306 103"
                        tone="slate"
                        prefix="ch1c"
                        label="If unset"
                        labelX={275}
                        labelY={86}
                    />

                    <DiagNode
                        x={308}
                        y={54}
                        w={230}
                        h={98}
                        title="2. Display Override"
                        subtitle="displayVideoOverrides[screenID]"
                        lines={["Used if this monitor has", "its own custom wallpaper"]}
                        tone="amber"
                    />
                    <DiagArrow
                        d="M 538 103 L 600 103"
                        tone="slate"
                        prefix="ch1c"
                        label="If unset"
                        labelX={569}
                        labelY={86}
                    />

                    <DiagNode
                        x={602}
                        y={54}
                        w={234}
                        h={98}
                        title="3. Global Shared"
                        subtitle="currentVideoPath / Web"
                        lines={["Falls back to active,", "scheduled, or playlist item"]}
                        tone="sky"
                        badge="Default"
                    />
                </DiagramCard>

                <Callout variant="pitfall" title="Preventing Blank Flashes Right After Switching Spaces">
                    <p>
                        When switching Spaces across windows, macOS redraw timing can briefly leave stale frames on
                        screen. Upon receiving <CodeBadge>NSWorkspace.activeSpaceDidChangeNotification</CodeBadge>,
                        LiveWallpaper recomputes the target Space's wallpaper and applies a short debounce before
                        swapping the player or Web view safely.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="cursor-effects">5. Cursor Effects Layered Over the Desktop</h2>
                <p>
                    Alongside video and scenes, each wallpaper window hosts a lightweight interactive layer:{" "}
                    <CodeBadge>CursorEffectsOverlayView</CodeBadge>. <CodeBadge>CursorTracker</CodeBadge> tracks which
                    monitor holds the pointer and its screen coordinates, rendering two Core Animation effects directly
                    above the wallpaper and dimming layer:
                </p>
                <ul>
                    <li>
                        <strong>Spotlight:</strong> Attaches a radial-gradient <CodeBadge>mask</CodeBadge> to a dark{" "}
                        <CodeBadge>CALayer</CodeBadge> that follows the cursor, dimming the surrounding area. It
                        automatically fades out when the cursor moves to another monitor.
                    </li>
                    <li>
                        <strong>Cursor trail:</strong> Drives a <CodeBadge>CAEmitterLayer</CodeBadge> with additive
                        blending (<CodeBadge>.additive</CodeBadge>), emitting particles only while the mouse is moving.
                    </li>
                </ul>
                <p>
                    This overlay always returns <CodeBadge>nil</CodeBadge> from <CodeBadge>hitTest(_:)</CodeBadge>, so
                    it never interferes with desktop clicks or drag selection.
                </p>
            </section>
        </BookLayout>
    );
}
