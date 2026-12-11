import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function SystemArchitectureDiagram() {
    return (
        <DiagramCard
            id="fig-0-1"
            number="Fig. 0-1"
            title="LiveWallpaper System Architecture Map (GitDiagram)"
            caption="A blueprint showing how the 7 subsystems connect. Click any interactive box to jump directly to the chapter that explains it in detail."
            interactiveHint="Click a box to open its chapter"
            hasInteractiveNodes
            viewBox="0 0 960 648"
            minWidth={660}
            legend={[
                { label: "Entry & Window Control", tone: "sky" },
                { label: "Playback & GPU Rendering", tone: "indigo" },
                { label: "Sandboxing & Power Saving", tone: "emerald" },
                { label: "Auto-Switch & Solar Math", tone: "amber" },
                { label: "OS Integration & Store", tone: "violet" },
            ]}
        >
            <DiagDefs prefix="arch" />

            {/* Top: Entry & State Hub */}
            <DiagGroup
                x={20}
                y={24}
                w={920}
                h={112}
                label="App Core Hub (Menu, Settings, State Management)"
                tone="slate"
            />
            <DiagNode
                x={42}
                y={46}
                w={240}
                h={74}
                title="App Launch & Menu Bar"
                subtitle="AppDelegate / LiveWallpaper.swift"
                lines={["Hotkeys, URL schemes, updates"]}
                tone="slate"
            />
            <DiagNode
                x={340}
                y={42}
                w={280}
                h={82}
                title="Core Hub: WallpaperModel"
                subtitle="Core/Models/WallpaperModel.swift"
                lines={["Manages active wallpaper & displays"]}
                tone="sky"
                badge="Hub"
                to="/books/livewallpaper/overview"
            />
            <DiagNode
                x={678}
                y={46}
                w={240}
                h={74}
                title="Settings & Scene Editor"
                subtitle="Features/Settings & SceneEditor"
                lines={["Library, trim editor, layer editor"]}
                tone="slate"
            />
            <DiagArrow d="M 282 83 L 338 83" tone="slate" prefix="arch" label="Events" labelX={310} labelY={70} />
            <DiagArrow d="M 678 83 L 622 83" tone="sky" prefix="arch" label="Edits" labelX={650} labelY={70} />

            {/* Middle Left: Windowing & Power */}
            <DiagGroup x={20} y={168} w={290} h={272} label="Desktop Placement & Power" tone="sky" />
            <DiagNode
                x={40}
                y={192}
                w={250}
                h={98}
                title="Window Level & Spaces"
                subtitle="Windowing / CGSSpacesBridge"
                lines={["Transparent window behind icons", "Dynamic SkyLight load for Spaces"]}
                tone="sky"
                to="/books/livewallpaper/window-and-space"
            />
            <DiagNode
                x={40}
                y={312}
                w={250}
                h={106}
                title="Power State Machine"
                subtitle="Coverage / DeepSuspend / Power"
                lines={["Occlusion via occlusionState", "10s decoder release & power watch"]}
                tone="emerald"
                to="/books/livewallpaper/power-state-machine"
            />

            {/* Middle Center: Playback & Metal & JS */}
            <DiagGroup x={335} y={168} w={305} h={272} label="Rendering Engine (Video + GPU + JS)" tone="indigo" />
            <DiagNode
                x={355}
                y={192}
                w={265}
                h={78}
                title="Video Playback & Intro Loop"
                subtitle="PlayerView / WallpaperLoopBuilder"
                lines={["AVPlayerLooper + lightweight proxy"]}
                tone="indigo"
                to="/books/livewallpaper/video-and-loop"
            />
            <DiagNode
                x={355}
                y={280}
                w={265}
                h={78}
                title="Metal Scene Engine"
                subtitle="SceneRenderer / Model / Particle"
                lines={["3D, particles, FX, player = nil opt"]}
                tone="indigo"
                to="/books/livewallpaper/metal-engine"
            />
            <DiagNode
                x={355}
                y={368}
                w={265}
                h={58}
                title="QuickJS Sandbox"
                subtitle="SceneFrameEvaluator / Permissions"
                tone="emerald"
                to="/books/livewallpaper/script-sandbox"
            />

            {/* Middle Right: Automation */}
            <DiagGroup x={665} y={168} w={275} h={272} label="Auto-Switch Engine" tone="amber" />
            <DiagNode
                x={685}
                y={196}
                w={235}
                h={100}
                title="Schedule & Solar Math"
                subtitle="Schedule.swift / SolarDay.swift"
                lines={["First-match across 13 triggers", "Sunrise/sunset from lat & lon"]}
                tone="amber"
                to="/books/livewallpaper/auto-switch"
            />
            <DiagNode
                x={685}
                y={316}
                w={235}
                h={100}
                title="Focus Mode DB Watcher"
                subtitle="FocusModeStore.swift"
                lines={["Direct DoNotDisturb JSON reads", "Instant file-replace detection"]}
                tone="amber"
                to="/books/livewallpaper/auto-switch"
            />

            {/* Bottom: OS Integration & Store */}
            <DiagGroup
                x={20}
                y={476}
                w={920}
                h={150}
                label="Deep OS Integration, Packaging & Community Store"
                tone="violet"
            />
            <DiagNode
                x={42}
                y={504}
                w={275}
                h={104}
                title="Lock Screen Sync (macOS 26+)"
                subtitle="LockScreenSyncService.swift"
                lines={["Temporarily borrows Aerial slot", "Restarts WallpaperAgent to apply"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />
            <DiagNode
                x={342}
                y={504}
                w={275}
                h={104}
                title=".lwpkg Packaging & Quick Look"
                subtitle="PackageExporter / ThumbnailProvider"
                lines={["ZIPs video, scene, and trim data", "Renders thumbnails right in Finder"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />
            <DiagNode
                x={642}
                y={504}
                w={275}
                h={104}
                title="Community Store API"
                subtitle="Cloudflare Workers + R2 + D1"
                lines={["Direct R2 upload via signed URL", "Email review tokens & auto-reject"]}
                tone="violet"
                to="/books/livewallpaper/os-and-store"
            />

            {/* Connections from Hub */}
            <DiagArrow d="M 410 124 L 165 190" tone="sky" prefix="arch" label="Windows" labelX={270} labelY={152} />
            <DiagArrow d="M 480 124 L 480 190" tone="indigo" prefix="arch" label="Playback" labelX={518} labelY={154} />
            <DiagArrow d="M 550 124 L 800 194" tone="amber" prefix="arch" label="Switch" labelX={685} labelY={152} />

            {/* Cross-module arrows */}
            <DiagArrow d="M 165 290 L 165 310" tone="emerald" prefix="arch" />
            <DiagArrow d="M 290 365 L 353 326" tone="emerald" prefix="arch" label="Suspend" labelX={322} labelY={330} />
            <DiagArrow d="M 487 270 L 487 278" tone="indigo" prefix="arch" />
            <DiagArrow d="M 487 358 L 487 366" tone="emerald" prefix="arch" />
            <DiagArrow d="M 802 296 L 802 314" tone="amber" prefix="arch" />

            {/* Downward arrows to OS/Store */}
            <DiagArrow d="M 180 418 L 180 502" tone="violet" prefix="arch" />
            <DiagArrow
                d="M 480 440 L 480 502"
                tone="violet"
                prefix="arch"
                dashed
                label="Baked video"
                labelX={528}
                labelY={458}
            />
            <DiagArrow d="M 780 440 L 780 502" tone="violet" prefix="arch" dashed />
        </DiagramCard>
    );
}

export function WallpaperLifecycleDiagram() {
    return (
        <DiagramCard
            id="fig-0-2"
            number="Fig. 0-2"
            title="Three Rendering Paths from Selecting a Wallpaper to Displaying It"
            caption="Depending on whether the chosen wallpaper is a video, a Metal scene, or a web page, rendering branches into one of three paths. While a Metal scene loads, a baked fallback video plays underneath to hide startup latency."
            viewBox="0 0 920 330"
            minWidth={650}
        >
            <DiagDefs prefix="flow" />

            <DiagNode
                x={20}
                y={104}
                w={150}
                h={106}
                title="1. Pick Wallpaper"
                subtitle="Manual / Auto"
                lines={["Selects Video, Scene,", "or Web wallpaper"]}
                tone="slate"
            />
            <DiagArrow d="M 170 157 L 204 157" tone="sky" prefix="flow" />

            <DiagNode
                x={206}
                y={104}
                w={175}
                h={106}
                title="2. Type & Proxy Check"
                subtitle="PlaybackPolicy / Proxy"
                lines={["On battery, downscales", "video to 1280px/30fps"]}
                tone="amber"
            />

            <DiagArrow d="M 381 124 L 420 56" tone="indigo" prefix="flow" label="Video" labelX={398} labelY={76} />
            <DiagArrow d="M 381 157 L 420 157" tone="violet" prefix="flow" label="Scene" labelX={400} labelY={144} />
            <DiagArrow d="M 381 190 L 420 264" tone="sky" prefix="flow" label="Web" labelX={398} labelY={240} />

            <DiagNode
                x={422}
                y={18}
                w={238}
                h={78}
                title="3a. Video Player"
                subtitle="AVQueuePlayer + Looper"
                lines={["Trimmed & intro-aware looping"]}
                tone="indigo"
            />
            <DiagNode
                x={422}
                y={110}
                w={238}
                h={98}
                title="3b. Metal Scene Build"
                subtitle="SceneMetalLayer.buildRenderer"
                lines={["Plays baked video while loading,", "then detaches (player = nil)"]}
                tone="violet"
            />
            <DiagNode
                x={422}
                y={222}
                w={238}
                h={84}
                title="3c. Web Page Load"
                subtitle="WebPlayerView (WKWebView)"
                lines={["Loads local HTML/URL & bridges", "audio + media info to JS"]}
                tone="sky"
            />

            <DiagArrow d="M 660 57 L 698 142" tone="indigo" prefix="flow" />
            <DiagArrow d="M 660 159 L 698 159" tone="violet" prefix="flow" />
            <DiagArrow d="M 660 264 L 698 176" tone="sky" prefix="flow" />

            <DiagNode
                x={700}
                y={96}
                w={200}
                h={124}
                title="4. Mount & Monitor"
                subtitle="NSWindow + Coverage"
                lines={[
                    "Placed at desktopWindow level",
                    "Watches occlusionState",
                    "Deep-suspends after 60s (Web)",
                    "or 10s (Video)",
                ]}
                tone="emerald"
            />
        </DiagramCard>
    );
}
