import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { NavGraphBenchmarkDiagram, SectionShellDiagram, WindowFieldDiagram } from "../diagrams/NavGraphDiagrams";

export const CH02_TOC: ChapterTocItem[] = [
    { id: "why-navgraph", title: "Why Coarse Layers Alone Hit a Quality Ceiling" },
    { id: "window-and-dial", title: "The 224/160-Block Window and Reverse Dial's Algorithm" },
    { id: "section-shell", title: "Pruning 99% of Cells with a Shell (SectionShell)" },
    { id: "invariants", title: "Four Critical Pitfalls and Invariants Found by Benchmarks" },
    { id: "benchmark", title: "Benchmark Results: Reaching ~1.01x of Full-Visibility Optimal" },
];

export function Ch02NavGraph() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "nav-graph", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH02_TOC}>
            <section>
                <h2 id="why-navgraph">Why Coarse Layers Alone Hit a Quality Ceiling</h2>
                <IntuitionBox>
                    <p>
                        Subgoals produced by coarse maps (Layers 1 and 2) come from a different cost model—they are
                        still just guesses relative to detailed A*. To eliminate that mismatch, XaeroNav solves the
                        loaded window backward using <strong>the exact same move generator as Layer 3</strong>,
                        precomputing a table of{" "}
                        <strong>the exact minimum ticks to the goal from every standable spot</strong> (
                        <CodeBadge>WindowField</CodeBadge>).
                    </p>
                </IntuitionBox>

                <p>
                    Once this table is handed to detailed A* as its heuristic, A* simply walks downhill along decreasing
                    numbers without wasted exploration. Compressing each 16³ section down to representative portals
                    (HPA*-style) was explicitly rejected: forcing routes through portals degraded path quality to
                    1.05–1.4× optimal, so XaeroNav retains the actual block-level nodes inside each section.
                </p>
            </section>

            <section>
                <h2 id="window-and-dial">The 224/160-Block Window and Reverse Dial&apos;s Algorithm</h2>
                <p>
                    The navigation graph covers a square window centered on the player. Its default radius is{" "}
                    <strong>224 blocks</strong> (clamped to render distance if smaller), which uses up to ~270 MB for
                    the graph and guide. When the JVM heap limit (<CodeBadge>Runtime#maxMemory</CodeBadge>) is under 2.5
                    GB, XaeroNav automatically shrinks the window to <strong>160 blocks</strong> (~150 MB).
                </p>

                <WindowFieldDiagram />

                <p>
                    Each 16×16×16 section is cached per destination, so walking forward only builds the newly entered
                    strips in parallel. Rebuild frequency and parallelism are controlled by{" "}
                    <strong>
                        <CodeBadge>RoutingMode</CodeBadge>
                    </strong>{" "}
                    (window size and global heading stay identical across all modes):
                </p>
                <ul>
                    <li>
                        <strong>
                            <CodeBadge>QUALITY</CodeBadge> (default):
                        </strong>{" "}
                        Rebuilds on multiple threads every 8 blocks walked
                    </li>
                    <li>
                        <strong>
                            <CodeBadge>BALANCED</CodeBadge>:
                        </strong>{" "}
                        Rebuilds every 48 blocks
                    </li>
                    <li>
                        <strong>
                            <CodeBadge>LIGHT</CodeBadge>:
                        </strong>{" "}
                        Rebuilds every 96 blocks and caps rebuilds to 1 thread
                    </li>
                </ul>
                <p>
                    Reverse Dijkstra uses integer-bucket <strong>Dial&apos;s algorithm</strong>, expanding any bucket
                    with more than 1,024 incoming edges in parallel across worker threads.
                </p>
            </section>

            <section>
                <h2 id="section-shell">Pruning 99% of Cells with a Shell (SectionShell)</h2>
                <p>
                    Putting every block in the window into the graph wastes 99% of entries on solid stone and empty sky,
                    exploding edge counts into tens of millions. Instead, XaeroNav restricts the graph to a bitwise
                    dilated shell (<CodeBadge>SectionShell</CodeBadge>) within{" "}
                    <strong>8 blocks horizontally × 2 blocks vertically</strong> of naturally standable cells (including
                    all water depths).
                </p>

                <SectionShellDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/navgraph/SectionShell.java"
                    title="Fast 3-Pass Separable Generation of the 8H × 2V Shell"
                    kindLabel="Source Excerpt"
                    code={`static final int HORIZONTAL = 8; // narrowing breaks End bridges (1.108x at H=2)
static final int VERTICAL   = 2;

// 1. Shift-OR each column's naturally standable bitset by ±2 vertically
for (int k = 1; k <= VERTICAL; k++) {
    vertical[w] |= column[w] << k;
    vertical[w] |= column[w] >>> k;
}
// 2. Dilate ±8 along X -> 3. Dilate ±8 along Z (separable, so only 2 passes)
// 4. Merge bridgeCorridor() bitsets across wide voids and lava seas
long[] corridor = naturals.bridgeCorridor(cells, wx, wz, goalX, goalZ, reach, lavaReach);
merged[w] |= corridor[w];`}
                    annotations={[
                        {
                            label: "Line 1 (Why horizontal = 8)",
                            text: "Benchmarks show H=8 matches an unrestricted full-volume graph (mountains 1.000x, Nether 1.021x). Narrowing to H=2 severed End island bridges and degraded routes to 1.108x.",
                        },
                        {
                            label: "Lines 5–9 (Separable dilation)",
                            text: "Scanning a 3D box directly would visit 17×17×5 cells per bit. Separating dilation into Y → X → Z bitwise OR passes makes shell construction orders of magnitude faster.",
                        },
                        {
                            label: "Lines 11–12 (Void bridge corridors)",
                            text: "Voids and lava seas wider than 16 blocks exceed the H=8 shell, so bridgeCorridor() injects just the bridgeable heights for columns that could carry a bridge.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="invariants">Four Critical Pitfalls and Invariants Found by Benchmarks</h2>
                <Callout variant="pitfall" title="Four Contracts WindowField Must Never Break">
                    <p>
                        <strong>1. Never return 0 for cells outside the graph:</strong> Positions created by digging or
                        placing blocks may lie outside the shell. Returning 0 there acts like a black hole that pulls A*
                        into them, degrading even a perfect guide to <strong>1.30x</strong>. Instead, XaeroNav
                        interpolates from the nearest cell within 3 blocks (<CodeBadge>NEAREST_REACH = 3</CodeBadge>)
                        and falls back to the far estimate or geometric lower bound if none exists.
                    </p>
                    <p>
                        <strong>2. Seed the window edge band (width 2) directly with far estimates:</strong> Because
                        detailed search never creates edges into unloaded chunks, placing far estimates only on outgoing
                        edges yielded zero seeds and collapsed the entire window to raw far estimates (
                        <strong>2.651x</strong>). <CodeBadge>EDGE_SEED_BAND = 2</CodeBadge> seeds the edge nodes
                        themselves.
                    </p>
                    <p>
                        <strong>3. Leave unknown regions at infinity (unknown):</strong> A bad estimate is worse than no
                        estimate. Seeding the End&apos;s window edge with Layer 1 performed worse than straight-line
                        distance, so the End uses straight-line distance only (and omits edge seeds altogether once the
                        goal is inside the window).
                    </p>
                    <p>
                        <strong>4. Reject the field if the goal is not connected to the shell:</strong> If an in-window
                        goal is disconnected from the shell, every value in the window leaks in from edge estimates at
                        the wrong scale (guarded by <CodeBadge>reachesGoal</CodeBadge>). Conversely, a disconnected
                        start is <em>not</em> rejected—doing so on isolated End islands degraded quality from 1.022x to
                        1.235x.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="benchmark">Benchmark Results: Reaching ~1.01x of Full-Visibility Optimal</h2>
                <p>
                    The chart below shows end-to-end walking benchmarks (<CodeBadge>NavGraphWalkBenchTest</CodeBadge>,
                    including rebuild latency) compared against the optimal path with full-world visibility:
                </p>

                <NavGraphBenchmarkDiagram />

                <Callout variant="measurement" title="Window 160 → 224 Gains and Why 192 & 240 Were Rejected">
                    <p>
                        Expanding the window radius from 160 to 224 brings the goal inside the window sooner so{" "}
                        <CodeBadge>RouteReview</CodeBadge> can refine the route earlier, cutting Nether paths from{" "}
                        <strong>1.044 → 1.001x average (1.147 → 1.003x worst)</strong> and Overworld paths from 1.018 →
                        1.009x. Radius 192 had a worse Nether worst-case than 160, and radius 240 failed to produce a
                        path on one outer End island, so XaeroNav sticks strictly to the two tiers: 160 and 224.
                    </p>
                </Callout>

                <Callout variant="note" title="Online Scale Calibration (FarScaleCalibration) to Keep ETA from Growing">
                    <p>
                        Far estimates outside the window often underestimate true travel time (around 0.45–0.61× in the
                        Nether). Added directly to the HUD ETA, that makes remaining time <em>increase</em> as you walk
                        and estimated segments are replaced by real costs. <CodeBadge>FarScaleCalibration</CodeBadge>{" "}
                        watches how a previous edge estimate <CodeBadge>O</CodeBadge> turns into realized local cost{" "}
                        <CodeBadge>I</CodeBadge> plus a new edge estimate <CodeBadge>O&apos;</CodeBadge>, learning the
                        true scale factor online as the cumulative ratio <CodeBadge>k = I / (O - O&apos;)</CodeBadge>{" "}
                        for the ETA readout.
                    </p>
                </Callout>

                <p>
                    In{" "}
                    <Link
                        to="/books/xaeronav/coarse-and-voxel"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 3 (Reading Beyond Render Distance — Coarse &amp; Nether 3D Layers)
                    </Link>
                    , we examine the far-field estimates that seed the window edge and the dedicated 3D voxel grid for
                    the Nether.
                </p>
            </section>
        </BookLayout>
    );
}
