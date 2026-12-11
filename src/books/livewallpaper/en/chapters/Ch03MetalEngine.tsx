import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH03_TOC: ChapterTocItem[] = [
    { id: "frame-pipeline", title: "1. The 6-Stage Pipeline That Builds Every Frame" },
    { id: "three-optimizations", title: "2. Three Bit-Exact GPU Optimizations" },
    { id: "detach-player", title: '3. Stopping Hidden Video Decoding with "player = nil"' },
    { id: "gltf-ai-depth", title: "4. 3D Mesh Decompression (Draco / MeshOptimizer), On-Device AI Depth & Masks" },
    { id: "audio-reactive", title: "5. Audio-Reactive Visuals Driven by System Audio (Bluestein FFT)" },
];

export function Ch03MetalEngine() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "metal-engine", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH03_TOC}>
            <section>
                <h2 id="frame-pipeline">1. The 6-Stage Pipeline That Builds Every Frame</h2>
                <IntuitionBox>
                    <p>
                        LiveWallpaper's scene wallpapers combine still artwork, rippling water shaders, 3D models,
                        thousands of particles, and JavaScript-driven motion—
                        <strong>all composited in real time on Apple's Metal GPU engine</strong>. Better yet, desktop
                        playback, the scene editor preview, and video export all share the exact same{" "}
                        <CodeBadge>SceneRenderer</CodeBadge>.
                    </p>
                </IntuitionBox>

                <p>
                    Each frame—rendered 30 to 60 times per second—passes through these 6 stages in order before reaching
                    the screen or an exported video file.
                </p>

                <DiagramCard
                    id="fig-3-1"
                    number="Fig. 3-1"
                    title="The 6-Stage Frame Pipeline Inside SceneRenderer.composite()"
                    caption="Each layer runs effects in its own UV space, composites onto alternating ping-pong textures (A/B), and finally outputs to the display or video baker."
                    viewBox="0 0 940 340"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch3f" />
                    <DiagGroup
                        x={14}
                        y={22}
                        w={912}
                        h={298}
                        label="6-Stage Rendering Pipeline per Frame (~16ms Budget)"
                        tone="indigo"
                    />

                    <DiagNode
                        x={28}
                        y={54}
                        w={124}
                        h={106}
                        title="1. JS Eval"
                        subtitle="EvaluatedFrame"
                        lines={["Pos, alpha,", "lights update"]}
                        tone="emerald"
                    />
                    <DiagArrow d="M 152 107 L 166 107" tone="emerald" prefix="ch3f" />

                    <DiagNode
                        x={168}
                        y={54}
                        w={124}
                        h={106}
                        title="2. Particles"
                        subtitle="ParticleSim"
                        lines={["Gravity, vortex,", "audio updates"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 292 107 L 306 107" tone="sky" prefix="ch3f" />

                    <DiagNode
                        x={308}
                        y={54}
                        w={124}
                        h={106}
                        title="3. Shadow & 3D"
                        subtitle="ModelRenderer"
                        lines={["ShadowMap,", "shared depth"]}
                        tone="violet"
                    />
                    <DiagArrow d="M 432 107 L 446 107" tone="violet" prefix="ch3f" />

                    <DiagNode
                        x={448}
                        y={54}
                        w={130}
                        h={106}
                        title="4. Layer FX"
                        subtitle="Per-layer UV"
                        lines={["Waves, sway,", "pinned masks"]}
                        tone="amber"
                    />
                    <DiagArrow d="M 578 107 L 592 107" tone="amber" prefix="ch3f" />

                    <DiagNode
                        x={594}
                        y={54}
                        w={172}
                        h={106}
                        title="5. Ping-Pong Blend"
                        subtitle="32 blend modes"
                        lines={["Read A → draw to B,", "then read B → draw A"]}
                        tone="indigo"
                    />
                    <DiagArrow d="M 766 107 L 780 107" tone="indigo" prefix="ch3f" />

                    <DiagNode
                        x={782}
                        y={54}
                        w={128}
                        h={106}
                        title="6. Output"
                        subtitle="Drawable / Baker"
                        lines={["On-screen or", "video frame"]}
                        tone="emerald"
                    />

                    {/* Bottom detail boxes */}
                    <DiagNode
                        x={28}
                        y={192}
                        w={438}
                        h={104}
                        title="Ping-Pong Textures in Action (One Frame)"
                        subtitle="Why two canvases A & B alternate"
                        lines={[
                            "e.g., draw Layer 1 (BG) to A → read A while blending particles to B →",
                            "read B while blending glow to A. Computes all 32 blend modes accurately",
                            "even on GPUs that cannot read the texture currently being drawn to.",
                        ]}
                        tone="slate"
                    />
                    <DiagNode
                        x={484}
                        y={192}
                        w={426}
                        h={104}
                        title="Background Thread Build Keeps UI Responsive"
                        subtitle="SceneMetalLayer.buildRenderer (pairs with Ch. 2)"
                        lines={[
                            "Decoding large PNGs and compiling shaders takes 0.3–2.9 seconds.",
                            "The fallback video keeps playing underneath until the background build",
                            "finishes, capping main-thread stalls to at most 7–8ms.",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="three-optimizations">2. Three Bit-Exact GPU Optimizations</h2>
                <p>
                    Real-time rendering can push GPU utilization high on complex scenes. Rather than cutting visual
                    corners, LiveWallpaper applies three measurement-driven optimizations strictly within the boundary
                    where <strong>not a single output pixel changes (bit-exact output)</strong>.
                </p>

                <DiagramCard
                    id="fig-3-2"
                    number="Fig. 3-2"
                    title="Three Optimizations That Cut GPU Cost with Zero Pixel Diff"
                    caption="Each optimization was verified by pixel-exact tests confirming that output matches the unoptimized path down to every channel."
                    viewBox="0 0 880 285"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch3o" />
                    <DiagNode
                        x={20}
                        y={30}
                        w={264}
                        h={228}
                        title="1. Static Shader Output Cache"
                        subtitle="UnchangedGraphOutput"
                        lines={[
                            "Static upstream effects that",
                            "ignore time, cursor, and audio",
                            "skip their GPU pass whenever",
                            "inputs and params stay identical.",
                            "→ Measured: 21.3ms → 19.8ms",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={308}
                        y={30}
                        w={264}
                        h={228}
                        title="2. Chained FX Boundary Fusion"
                        subtitle="SceneRenderGraph+StraightChain"
                        lines={[
                            "Replaces 3 passes per effect",
                            "(unpremul → FX → premul) with",
                            "fused transitions, matching",
                            "8-bit rounding via unorm4x8.",
                            "→ Measured: 20.0ms → 17.7ms (-11%)",
                        ]}
                        tone="amber"
                    />
                    <DiagNode
                        x={596}
                        y={30}
                        w={264}
                        h={228}
                        title="3. Particle Bounding Scissor"
                        subtitle="particleBounds + scissor()"
                        lines={[
                            "GPU scissor clips all writes",
                            "outside the active particle",
                            "bounding box (±2px) and skips",
                            "empty frames completely.",
                            "→ Measured: 8.2ms → 6.7ms (-17%)",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout variant="note" title="An Optimization Intentionally Rejected: Single-Pass Distortion Fusion">
                    <p>
                        Experiments showed that fusing chained wave/distortion effects into a single pass yielded a
                        slight speedup, but reducing intermediate resampling passes subtly sharpened edges compared to
                        the original. Faithful visual reproduction took priority, so that optimization was left out.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="detach-player">3. Stopping Hidden Video Decoding with "player = nil"</h2>
                <p>
                    When layering a Metal scene (<CodeBadge>SceneMetalLayer</CodeBadge>) directly over a video player (
                    <CodeBadge>AVPlayerLayer</CodeBadge>), the single most impactful optimization is{" "}
                    <strong>
                        detaching the player from the video layer the moment the scene renders its first frame (
                        <code>playerLayer.player = nil</code>)
                    </strong>
                    .
                </p>

                <DiagramCard
                    id="fig-3-3"
                    number="Fig. 3-3"
                    title="Video Layer Detach Sequence from Scene Startup to Teardown"
                    caption="Covering an AVPlayerLayer with an opaque layer does not stop macOS from decoding and compositing video underneath. Detaching the display layer stops decode while keeping AVPlayer alive as a clock."
                    viewBox="0 0 880 305"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch3d" />
                    <DiagNode
                        x={20}
                        y={36}
                        w={195}
                        h={100}
                        title="State 1: Loading"
                        subtitle="buildRenderer running"
                        lines={["Video visible on screen", "Scene still hidden"]}
                        tone="slate"
                    />
                    <DiagArrow d="M 215 86 L 245 86" tone="indigo" prefix="ch3d" />

                    <DiagNode
                        x={247}
                        y={36}
                        w={210}
                        h={100}
                        title="State 2: Ready"
                        subtitle="sceneCoversVideo = true"
                        lines={["Once Metal draws 1st frame,", "set playerLayer.player = nil!"]}
                        tone="emerald"
                        badge="Key"
                    />
                    <DiagArrow d="M 457 86 L 487 86" tone="sky" prefix="ch3d" />

                    <DiagNode
                        x={489}
                        y={36}
                        w={185}
                        h={100}
                        title="State 3: Live"
                        subtitle="AVPlayer acts as clock"
                        lines={["0% decode · WS drops sharply", "Player clock keeps ticking"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 674 86 L 704 86" tone="amber" prefix="ch3d" />

                    <DiagNode
                        x={706}
                        y={36}
                        w={154}
                        h={100}
                        title="State 4: Restore"
                        subtitle="KVO watches display"
                        lines={["Hides scene only after", "video frame is on screen"]}
                        tone="amber"
                    />

                    {/* Comparison bar */}
                    <DiagGroup
                        x={20}
                        y={170}
                        w={840}
                        h={114}
                        label="Measured Comparison (Static Scene Minimal Setup · M5 MacBook Air)"
                        tone="emerald"
                    />
                    <DiagNode
                        x={40}
                        y={196}
                        w={185}
                        h={70}
                        title="Opaque Layer Only"
                        subtitle="WS 37% / GPU 14% / VT 4%"
                        tone="rose"
                    />
                    <DiagNode
                        x={245}
                        y={196}
                        w={185}
                        h={70}
                        title="isHidden = true"
                        subtitle="WS 8.6% / VT 3.6% (still on)"
                        tone="amber"
                    />
                    <DiagNode
                        x={450}
                        y={196}
                        w={185}
                        h={70}
                        title="Remove Layer"
                        subtitle="WS 3% / VT 3.2% (still on)"
                        tone="amber"
                    />
                    <DiagNode
                        x={655}
                        y={196}
                        w={185}
                        h={70}
                        title="player = nil"
                        subtitle="WS 2.6% / GPU 0% / VT 0%"
                        tone="emerald"
                        badge="Used"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Components/PlayerView.swift"
                    title="Detaching video decode once the scene covers it, and waiting for display before restoring"
                    kindLabel="Source Excerpt"
                    code={`// From the design note at the top of PlayerView.swift:
// "AVPlayerLayer keeps decoding and compositing every frame even when hidden
//  beneath an opaque layer. Setting layer.player = nil halts decode while
//  the AVPlayer instance itself keeps advancing the clock the scene follows."

func updateVideoRendering() {
    let shouldDetach = sceneCoversVideo && transitionLayer.isHidden
    playerLayer.player = shouldDetach ? nil : player
}`}
                    annotations={[
                        {
                            label: "Lines 7–8 (shouldDetach)",
                            text: "Clears playerLayer.player only after the scene has drawn its first frame (sceneCoversVideo) and no wallpaper transition is active.",
                        },
                        {
                            label: "The clock keeps running",
                            text: "Only playerLayer.player is set to nil; PlayerView.player (the AVPlayer itself) keeps playing, so scene time stays locked in sync with the video loop.",
                        },
                        {
                            label: "readyToPlay vs. isReadyForDisplay",
                            text: "In Chapter 2, readyToPlay signals that the media file can be sought and played. Here, observing isReadyForDisplay via KVO waits ~32ms until the reattached video actually presents its first frame on screen, preventing a brief desktop flash when hiding the scene.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="gltf-ai-depth">4. 3D Mesh Decompression (Draco / MeshOptimizer), On-Device AI Depth & Masks</h2>
                <p>
                    Asset preparation upstream of the Metal pipeline also includes native 3D mesh decompression and
                    on-device AI preprocessing.
                </p>

                <DiagramCard
                    id="fig-3-4"
                    number="Fig. 3-4"
                    title="Asset Prep Pipeline: 3D Decompression, On-Device AI Depth, and Masks"
                    caption="Photos and compressed 3D assets are decoded and analyzed locally into textures and vertex buffers that Metal can read directly every frame."
                    viewBox="0 0 900 250"
                    minWidth={660}
                >
                    <DiagDefs prefix="ch3a" />
                    <DiagGroup x={20} y={20} w={265} h={210} label="3D Models (glTF / GLB)" tone="indigo" />
                    <DiagNode
                        x={38}
                        y={52}
                        w={229}
                        h={72}
                        title="Draco / MeshOptimizer Decode"
                        subtitle="DracoBridge.cpp / GLTFMeshCompression"
                        lines={["C++ decoder + Oct/Quat filters"]}
                        tone="indigo"
                    />
                    <DiagNode
                        x={38}
                        y={138}
                        w={229}
                        h={72}
                        title="Morph Targets & Normals"
                        subtitle="GLTFMorphTargets.swift"
                        lines={["Feeds shape/face blends to Metal"]}
                        tone="sky"
                    />

                    <DiagGroup x={316} y={20} w={278} h={210} label="On-Device AI (SceneAI)" tone="emerald" />
                    <DiagNode
                        x={334}
                        y={52}
                        w={242}
                        h={72}
                        title="Subject Cutout (macOS 14+)"
                        subtitle="VNGenerateForegroundInstanceMask"
                        lines={["Foreground mask + edge-color fill"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={334}
                        y={138}
                        w={242}
                        h={72}
                        title="Depth Estimation (Core ML)"
                        subtitle="DepthAnythingV2SmallF16 (~50MB)"
                        lines={["SHA-256 verified, compiled locally"]}
                        tone="amber"
                    />

                    <DiagGroup x={625} y={20} w={255} h={210} label="Edit Masks & Text" tone="violet" />
                    <DiagNode
                        x={643}
                        y={52}
                        w={219}
                        h={72}
                        title="Painted Masks"
                        subtitle="SceneMaskPainter.swift"
                        lines={["Hand-painted FX region masks"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={643}
                        y={138}
                        w={219}
                        h={72}
                        title="Text Rasterizer"
                        subtitle="SceneTextRasterizer.swift"
                        lines={["Renders clocks & text to textures"]}
                        tone="slate"
                    />
                </DiagramCard>

                <ul>
                    <li>
                        <strong>Native 3D mesh decompression:</strong> Distributed glTF/GLB assets frequently use Draco
                        or Meshopt compression. A bundled C++ bridge (<CodeBadge>DracoBridge.cpp</CodeBadge>) and{" "}
                        <CodeBadge>MeshOptimizer</CodeBadge> (<CodeBadge>GLTFMeshCompression.swift</CodeBadge>) handle
                        everything locally—from vertex/index decoding and <CodeBadge>OCTAHEDRAL</CodeBadge> /{" "}
                        <CodeBadge>QUATERNION</CodeBadge> filter reconstruction to morph targets (
                        <CodeBadge>GLTFMorphTargets.swift</CodeBadge>).
                    </li>
                    <li>
                        <strong>
                            On-device AI cutout and depth parallax (<CodeBadge>SceneAI.swift</CodeBadge>):
                        </strong>{" "}
                        Separating foreground subjects from a single photo uses macOS 14+'s built-in Vision request (
                        <CodeBadge>VNGenerateForegroundInstanceMaskRequest</CodeBadge>) and fills the cut-out background
                        region from surrounding pixels. Depth maps for parallax are generated locally using Apple's Core
                        ML <CodeBadge>DepthAnythingV2SmallF16</CodeBadge> (~50MB), downloaded once from Hugging Face at
                        a pinned revision, validated by full-file <strong>SHA-256 verification</strong>, and compiled
                        on-device (no user images ever leave the Mac).
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="audio-reactive">5. Audio-Reactive Visuals Driven by System Audio (Bluestein FFT)</h2>
                <p>
                    To make scene particles and effects react to music playing on the Mac, 48kHz stereo audio captured
                    by <CodeBadge>WebSystemAudioCapture.swift</CodeBadge> (Chapter 2) is fed into{" "}
                    <CodeBadge>SceneAudioAnalyzer.swift</CodeBadge>, then wired to rendering parameters and sound
                    effects through <CodeBadge>SceneSoundReaction.swift</CodeBadge> and{" "}
                    <CodeBadge>SceneSoundPlayer.swift</CodeBadge>.
                </p>
                <p>
                    Standard Fast Fourier Transforms (FFT) require power-of-two sample lengths, so{" "}
                    <CodeBadge>SceneAudioAnalyzer</CodeBadge> implements the <strong>Bluestein algorithm</strong> (chirp
                    multiplication + convolution) on top of Apple's <CodeBadge>Accelerate (vDSP)</CodeBadge>. This
                    supports arbitrary sample-rate-proportional transform lengths and produces{" "}
                    <strong>64 frequency bands per channel (128 bands total)</strong>. Web wallpapers receive the raw
                    amplitude-proportional spectrum, while Metal scenes receive values with gentle peak-tracking
                    auto-gain across 8-band groups so quiet tracks still drive visible motion.
                </p>
            </section>
        </BookLayout>
    );
}
