import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox, StepList } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { SystemArchitectureDiagram, WallpaperLifecycleDiagram } from "../diagrams/ArchitectureMap";

export const CH00_TOC: ChapterTocItem[] = [
    { id: "concrete-walkthrough", title: 'Walkthrough: What Happens When You Pick a "Night Rain" Video' },
    { id: "why-complex", title: 'Why "Just Playing a Video as Wallpaper" Is Surprisingly Hard' },
    { id: "architecture-map", title: "System Architecture Map (Click to Jump)" },
    { id: "hub-pattern", title: "Modularizing the Central WallpaperModel Hub" },
    { id: "lifecycle", title: "Three Rendering Paths to Display a Wallpaper" },
];

export function Ch00Overview() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "overview", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH00_TOC}>
            <section>
                <h2 id="concrete-walkthrough">Walkthrough: What Happens When You Pick a "Night Rain" Video</h2>
                <IntuitionBox>
                    <p>
                        macOS provides no official slot for third-party apps to stream video directly as the desktop
                        wallpaper. Instead, LiveWallpaper builds{" "}
                        <strong>a mechanism that behaves like a native wallpaper within OS rules</strong> from scratch,
                        combining 7 focused subsystems.
                    </p>
                </IntuitionBox>

                <p>
                    For example, the moment you click a <strong>"Night Rain" video</strong> in LiveWallpaper, a relay of
                    three stages fires behind the scenes:
                </p>

                <ol>
                    <li>
                        <strong>
                            The central hub (<CodeBadge>WallpaperModel</CodeBadge>) decides what to show:
                        </strong>{" "}
                        It determines which display receives which type of wallpaper (video, 3D scene, or web page).
                    </li>
                    <li>
                        <strong>
                            A backdrop window (<CodeBadge>NSWindow</CodeBadge>) is slid into place:
                        </strong>{" "}
                        A borderless, titlebar-free transparent window is positioned right behind the desktop icons,
                        with mouse clicks passing straight through to the icons and desktop underneath.
                    </li>
                    <li>
                        <strong>The video player mounts and monitoring begins:</strong> Inside that window, the video
                        loops seamlessly while a watcher runs in parallel to automatically pause playback whenever a
                        fullscreen browser or other app covers the screen.
                    </li>
                </ol>
            </section>

            <section>
                <h2 id="why-complex">Why "Just Playing a Video as Wallpaper" Is Surprisingly Hard</h2>
                <p>
                    It might sound like opening a fullscreen window and playing a video would be enough—until you
                    actually try to build it and immediately run into these 7 challenges:
                </p>

                <StepList
                    items={[
                        {
                            title: "1. Desktop icons become unclickable, and Spaces leave the window behind",
                            detail: "A normal window sits in front of desktop icons, blocking folder clicks. Switching to another virtual desktop (Space) in Mission Control also leaves the window behind. (→ Chapter 1)",
                        },
                        {
                            title: "2. Seamless mid-video looping with an intro is full of traps",
                            detail: "If you want to play an intro once and loop only the chorus from the second pass onward, passing a range naively to Apple's built-in looper triggers an error that stalls playback completely. (→ Chapter 2)",
                        },
                        {
                            title: "3. Layering 3D and particles on top fights with the video underneath",
                            detail: "When real-time GPU rendering (Metal) sits over a video layer, the completely hidden video keeps decoding every frame in the background, burning double the power and CPU. (→ Chapter 3)",
                        },
                        {
                            title: "4. Covered wallpapers silently drain the battery",
                            detail: "When a fullscreen browser hides the desktop, leaving the video decoder running wastes battery fast. Yet tearing down the player immediately causes a black flash when you switch back to the desktop. (→ Chapter 4)",
                        },
                        {
                            title: "5. User-authored JavaScript can freeze the entire desktop",
                            detail: "An infinite loop or memory spike in a scene script would stall the desktop. Scripts need strict time and memory caps, plus code-fingerprint verification to block tampering. (→ Chapter 5)",
                        },
                        {
                            title: "6. No public APIs exist for sunrise times or Focus mode",
                            detail: "macOS offers no simple public API to ask whether Focus mode is active or when sunset occurs today. Solar positions must be calculated locally, and Focus state must be read from the system database. (→ Chapter 6)",
                        },
                        {
                            title: "7. Lock screen sync and a community store cannot afford corruption",
                            detail: "Syncing video to the macOS 26+ lock screen requires safely borrowing and restoring a system slot, while packaging formats and the Store backend need strict safeguards against abuse and load spikes. (→ Chapter 7)",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="architecture-map">System Architecture Map (Click to Jump)</h2>
                <p>
                    Each of the 7 challenges above is handled by a dedicated module group in the diagram below. The
                    identifiers inside each box are the actual Swift and TypeScript file names in the codebase.
                </p>

                <SystemArchitectureDiagram />

                <Callout variant="note" title="How to Read This Book">
                    <p>
                        Click any box in the diagram above or pick a chapter from the sidebar to read in order. Each
                        chapter pairs architecture and flow diagrams with concise 10-line code excerpts and
                        plain-language annotations.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="hub-pattern">Modularizing the Central WallpaperModel Hub</h2>
                <p>
                    Although the app consists of over 300 Swift files, state coordination lives in a single class:{" "}
                    <CodeBadge>WallpaperModel</CodeBadge>. Stuffing thousands of lines into one file would quickly
                    become unmaintainable, so it uses Swift's <CodeBadge>extension</CodeBadge> mechanism to split
                    responsibilities across more than 45 focused files.
                </p>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel.swift"
                    title="Splitting a single state hub into role-specific files"
                    kindLabel="Pseudocode"
                    code={`@MainActor
final class WallpaperModel: ObservableObject {
    var windows: [NSWindow] = []          // Wallpaper window per display
    var playerViews: [PlayerView] = []    // Rendering view mounted in each window
    var suspendedDisplayIDs: Set<String> = [] // Display IDs currently suspended
    let deepSuspendDelay: TimeInterval = 10   // Release decoders after 10s hidden
}

// Split into separate files by responsibility:
// +Windowing.swift   → Window creation & reuse
// +Coverage.swift    → Detecting occlusion by other apps
// +DeepSuspend.swift → Static snapshot swap & memory release
// +Schedule.swift    → Time, weather, solar & Focus triggers`}
                    annotations={[
                        {
                            label: "Line 1 (@MainActor)",
                            text: "A Swift concurrency rule ensuring every UI touch (windows, views, buttons) runs on the main thread, preventing accidental background-thread UI corruption at compile time.",
                        },
                        {
                            label: "Lines 3–4 (Paired arrays)",
                            text: "When two displays are connected, both windows and playerViews hold two elements paired by matching array index.",
                        },
                        {
                            label: "Lines 9–13 (+Feature files)",
                            text: "Naming files after responsibilities (+Windowing for window setup, +DeepSuspend for power saving) lets you jump straight to the right file when adding features or chasing bugs.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="lifecycle">Three Rendering Paths to Display a Wallpaper</h2>
                <p>
                    When a user picks a wallpaper, the rendering pipeline branches based on its type—video, Metal scene,
                    or web page—as illustrated below.
                </p>

                <WallpaperLifecycleDiagram />

                <p>
                    Starting in{" "}
                    <Link
                        to="/books/livewallpaper/window-and-space"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 1 (Placing a Window Behind the Desktop)
                    </Link>
                    , we will open each box one by one and inspect how it works inside.
                </p>
            </section>
        </BookLayout>
    );
}
