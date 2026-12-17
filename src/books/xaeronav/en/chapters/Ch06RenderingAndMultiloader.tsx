import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { RenderingOutputsDiagram, StonecutterMatrixDiagram } from "../diagrams/RenderingAndMultiloaderDiagrams";

export const CH06_TOC: ChapterTocItem[] = [
    { id: "rendering-outputs", title: "Rendering Four Outputs from Immutable Snapshots" },
    { id: "xaero-hook-health", title: "Catching Silent Mixin Failures with XaeroHookHealth" },
    { id: "stonecutter", title: "Generating 49 Nodes from One Source Tree with Stonecutter" },
    { id: "distribution-contracts", title: "Client-Only Contracts & Automated Jar Verification" },
];

export function Ch06RenderingAndMultiloader() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "rendering-and-multiloader", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH06_TOC}>
            <section>
                <h2 id="rendering-outputs">Rendering Four Outputs from Immutable Snapshots</h2>
                <IntuitionBox>
                    <p>
                        None of the four visual consumers—3D world rendering, HUD, Xaero&apos;s World Map / Minimap, and
                        3D Diorama—ever touch mutable fields on the pathfinding state machine. Each frame, they read a
                        single immutable snapshot (<CodeBadge>NavigationView</CodeBadge> for 3D and HUD;{" "}
                        <CodeBadge>MapPathOverlay.Snapshot</CodeBadge> for Xaero maps and Diorama), eliminating
                        mid-frame inconsistencies between the drawn route and displayed ETA.
                    </p>
                </IntuitionBox>

                <RenderingOutputsDiagram />

                <p>
                    Xaero&apos;s World Map and Xaero&apos;s Minimap are strictly <strong>optional dependencies</strong>.
                    Even without Xaero installed, 3D world paths and the HUD work out of the box, and every Xaero
                    integration Mixin is marked <CodeBadge>required = false</CodeBadge> so an upstream Xaero update
                    never crashes XaeroNav itself.
                </p>
            </section>

            <section>
                <h2 id="xaero-hook-health">Catching Silent Mixin Failures with XaeroHookHealth</h2>
                <p>
                    Setting <CodeBadge>required = false</CodeBadge> prevents startup crashes, but introduces a different
                    hazard: failing silently with no clue for the user. The trickiest failure mode is when{" "}
                    <strong>
                        the Mixin injects cleanly, yet a change in Xaero&apos;s render flow means the injection point is
                        never invoked
                    </strong>
                    .
                </p>

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/xaero/XaeroHookHealth.java"
                    title="Flag a Broken Hook If GuiMap Stays Open for 40 Ticks Without Firing"
                    kindLabel="Source Excerpt"
                    code={`// Compare by class name string so missing Xaero classes never cause load errors
private static final String WORLD_MAP_SCREEN = "xaero.map.gui.GuiMap";
private static final int GRACE_TICKS = 40;

public static void hookRan() {
    ticksWithMapOpen = 0;
    renderBroken = false;
}

public static void onClientTick() {
    if (screen == null || !WORLD_MAP_SCREEN.equals(screen.getClass().getName())) {
        ticksWithMapOpen = 0;
        return;
    }
    if (!renderBroken && ++ticksWithMapOpen > GRACE_TICKS) {
        renderBroken = true; // Injection succeeded, but the render hook never ran
        XaeroNav.LOGGER.warn("world map mixin render injection point was never reached");
    }
}`}
                    annotations={[
                        {
                            label: "Line 2 (String class name)",
                            text: "Writing instanceof GuiMap would throw NoClassDefFoundError at class-load time when Xaero is not installed. Matching the class name string keeps the dependency safely optional.",
                        },
                        {
                            label: "Lines 11–18 (Why monitor only the World Map)",
                            text: "Players can hide the Minimap in settings, so not rendering there does not prove a bug. By contrast, GuiMap#render always runs every frame while the World Map screen is open, so 40 silent ticks unambiguously indicate a broken hook.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="stonecutter">Generating 49 Nodes from One Source Tree with Stonecutter</h2>
                <p>
                    XaeroNav builds <strong>49 target nodes</strong> spanning Minecraft{" "}
                    <strong>1.16.5 (Java 8) through 26.4</strong> across Fabric, Forge, and NeoForge from a single
                    shared source tree using Stonecutter.
                </p>

                <StonecutterMatrixDiagram />

                <Callout variant="note" title="How 26.4 and NeoForge Were Added">
                    <p>
                        26.4 has two nodes, Fabric and Forge; NeoForge waits for a stable release. NeoForge nodes exist
                        for 26.3 and 1.20.2. On NeoForge 26.3, ASM 9.11 exceeds its compute limit recomputing frames for
                        the whole <CodeBadge>GuiMap</CodeBadge>, so a dedicated ClassProcessor injects the calls while
                        keeping the existing frames. 1.20.2 lacks the Gradle Module Metadata that ModDevGradle requires,
                        so it uses its own build script. Rendering on 26.4 uses{" "}
                        <code>RenderPassLayouts.COLOR_DEPTH</code>, and occluded paths are drawn with a non-OIT pipeline
                        that does not write depth.
                    </p>
                </Callout>

                <Callout variant="note" title="Rule: No Version Directives (//?) Inside pathfinding/">
                    <p>
                        The fastest way for a multi-version mod to rot is letting version branches sprawl across core
                        algorithms. XaeroNav enforces a strict rule that{" "}
                        <strong>
                            <CodeBadge>pathfinding/</CodeBadge> must not contain <CodeBadge>//?</CodeBadge> directives
                        </strong>
                        , isolating all Minecraft and loader differences behind <CodeBadge>CellSource</CodeBadge>,{" "}
                        <CodeBadge>ClientCompat</CodeBadge>, and <CodeBadge>platform/</CodeBadge>. As a result, unit
                        tests and benchmarks for the pathfinding engine run at full speed without booting Minecraft.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="distribution-contracts">Client-Only Contracts &amp; Automated Jar Verification</h2>
                <p>
                    Although XaeroNav is a client-only mod, players frequently drop its jar into a multiplayer dedicated
                    server by mistake. Fabric and NeoForge declare client-only status in metadata, whereas Forge&apos;s{" "}
                    <CodeBadge>@Mod</CodeBadge> has no equivalent guard—so XaeroNav uses a two-stage entrypoint that
                    avoids eagerly loading client classes even if loaded on a dedicated server.
                </p>

                <Callout
                    variant="measurement"
                    title="verifyDistribution: Automated Checks on All 49 Jars Before Release"
                >
                    <p>
                        Before publishing, the release workflow runs <CodeBadge>verifyDistribution</CodeBadge> on every
                        node to verify that each jar ships only its loader-specific metadata, that Forge manifests
                        declare <CodeBadge>MixinConfigs</CodeBadge>, that refmaps are bundled only on SRG Forge versions
                        (1.20.4 and earlier), and that MixinExtras is shaded into a complete jar (never slim). On top of
                        that, CI runs real client-launch Xaero hook probes and a Forge dedicated-server misplacement
                        smoke test.
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
