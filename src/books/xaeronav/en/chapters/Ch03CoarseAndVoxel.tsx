import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import {
    GuideSelectionDiagram,
    NetherVoxelDiagram,
    ThreeLayerHierarchyDiagram,
} from "../diagrams/CoarseAndVoxelDiagrams";

export const CH03_TOC: ChapterTocItem[] = [
    { id: "three-layers", title: "Reading Beyond the Window: Layer 1 Coarse & Layer 2 Corridor" },
    { id: "soft-waypoints", title: "Subgoals Are Headings, Not Mandatory Checkpoints" },
    { id: "nether-voxel", title: "The Nether-Specific 3D Coarse Layer (4×4×4 Voxel Grid)" },
    { id: "nether-prefetch", title: "Reading the Nether Ahead: Prefetch and Window-Edge Termination" },
    { id: "guide-routing", title: "Switching Guide and Weight by Dimension and State" },
];

export function Ch03CoarseAndVoxel() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "coarse-and-voxel", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH03_TOC}>
            <section>
                <h2 id="three-layers">Reading Beyond the Window: Layer 1 Coarse &amp; Layer 2 Corridor</h2>
                <IntuitionBox>
                    <p>
                        Outside render distance, the client cannot read real blocks. XaeroNav builds a 1-chunk-per-cell
                        coarse map from Xaero&apos;s World Map saved data to decide up front which way around oceans and
                        lava lakes thousands of blocks away is faster.
                    </p>
                </IntuitionBox>

                <ThreeLayerHierarchyDiagram />

                <ul>
                    <li>
                        <strong>
                            Layer 1: Coarse Route (<CodeBadge>CoarseRouter</CodeBadge> /{" "}
                            <CodeBadge>CoarseMap</CodeBadge>
                            ):
                        </strong>{" "}
                        Stores terrain type and elevation at 1 chunk per cell, separating up to 6 distinct floors per
                        cell in multi-floor dimensions (state: <CodeBadge>(chunkX, chunkZ, floor)</CodeBadge>).
                        Unexplored chunks are not marked impassable; they are priced at{" "}
                        <strong>1.6× known land cost</strong>, allowing routes across uncharted gaps while still
                        preferring safe, explored detours when available.
                    </li>
                    <li>
                        <strong>
                            Layer 2: Corridor Refinement (<CodeBadge>CorridorLegSolver</CodeBadge>):
                        </strong>{" "}
                        Slices each 4-chunk (64-block) leg from Layer 1 into a ±48-block corridor and re-solves it on
                        Xaero&apos;s block-level surface data, smoothing the heading into subgoals every 24 blocks.
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="soft-waypoints">Subgoals Are Headings, Not Mandatory Checkpoints</h2>
                <p>
                    Before the navigation graph finishes building, detailed A* targets Layer 1 / Layer 2 subgoals.
                    Requiring an exact hit on a subgoal coordinate causes pointless detours just to touch a cell center—
                    or outright failures when that coordinate happens to land inside a tree trunk or cliff face.
                </p>

                <Callout variant="note" title="Goal Radius by Target Kind">
                    <p>
                        Layer 1 and Layer 2 subgoals are treated as loose <strong>6-block radius</strong> regions, and
                        straight-line interpolated points use a <strong>16-block radius</strong> with relaxed height
                        checks. Only the user&apos;s final destination requires an exact coordinate match (radius 0).
                    </p>
                </Callout>

                <p>
                    Even after the navigation graph is ready and Layer 3 aims straight at the final goal, far-field
                    routing continues working in the background. Layer 1 powers the dashed overview line on Xaero&apos;s
                    map and the HUD ETA (as well as far estimates when a learned minecart network is active). In the
                    normal Overworld, the navigation graph seeds its window edge with{" "}
                    <CodeBadge>SurfaceCostToGo</CodeBadge>, which runs reverse Dijkstra directly on block-resolution
                    Xaero surface data (up to 2,048 blocks). Switching window edge seeds from chunk-averaged Layer 1 to
                    block-level surface Dijkstra cut the optimal-path ratio across 24 saved-world long-range routes
                    (500–1,200 blocks) from <strong>1.117 → 1.040x</strong> (worst-case 1.266 → 1.124x).
                </p>
            </section>

            <section>
                <h2 id="nether-voxel">The Nether-Specific 3D Coarse Layer (4×4×4 Voxel Grid)</h2>
                <p>
                    In dimensions with a ceiling and stacked caves like the Nether, surface-based Layer 2 and
                    chunk-level Layer 1 cannot cleanly separate an upper tunnel from a lower lava-lake shore. For
                    ceiling dimensions, XaeroNav builds a <strong>4-block cube 3D grid</strong> (
                    <CodeBadge>VoxelTerrain</CodeBadge>) from Xaero&apos;s cave layers and propagates remaining cost
                    backward from the goal (<CodeBadge>VoxelCostToGo</CodeBadge>).
                </p>

                <NetherVoxelDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/client/NavGraphGuide.java"
                    title="Handling the Nether 3D Coarse Layer and Edge Scale (VOXEL_FAR_SCALE = 1.0)"
                    kindLabel="Pseudocode"
                    code={`// 1. Build 4×4×4 voxels from recorded Xaero cave slices
//    Known floor = standable / unknown space outside slices = possibly open (traversable)
//    * Treating unknown as solid walls would erase unmapped detours

// 2. Scale applied when seeding the NavGraph window edge (VOXEL_FAR_SCALE)
//    Before floor linking, estimates shrank to ~0.77x true cost so 1.3x was used.
//    After VoxelTerrain#connectFloors, 1.3x overestimated (degrading to 1.29x), so it is now 1.0x.
double farEstimate = voxelCostToGo.ticks(x, y, z) * VOXEL_FAR_SCALE; // 1.0

// 3. Rebuilds take up to ~1s, so triggers are tightly scoped:
//    goal changed / nearing box boundary / walked 128 blocks / search failed to make progress`}
                    annotations={[
                        {
                            label: "Lines 2–3 (Never wall off unknown space)",
                            text: "Xaero's cave layers only record elevations near where the player has actually visited. Treating unrecorded space as solid blocks prevents routing into open passages right next to explored tunnels.",
                        },
                        {
                            label: "Lines 5–8 (Changing 1.3 → 1.0)",
                            text: "Before floor connectivity was modeled, cliffs and walls were underpriced as sprint terrain, requiring a 1.3x multiplier. Once connectFloors was added, even 1.15x caused paths to climb needlessly around lava seas, so benchmarks brought it back to 1.0x.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="nether-prefetch">Reading the Nether Ahead: Prefetch and Window-Edge Termination</h2>
                <p>
                    In an unexplored Nether, the estimate outside the window relies on the Xaero map, which records only
                    a thin band around heights the player has walked, so most detours come from picking the wrong exit.
                    In singleplayer (including a LAN host) an integrated server exists, so{" "}
                    <CodeBadge>NetherPrefetch</CodeBadge> asks it to generate chunks toward the goal and feeds their
                    floors into the 3D coarse layer. A multiplayer guest has no integrated server, so nothing changes
                    there.
                </p>
                <ul>
                    <li>
                        <strong>How it asks</strong>: it holds a radius-0 ticket until a chunk reaches <code>FULL</code>
                        , reads its floors, then releases the ticket. The square is centered 512 blocks from the player
                        toward the goal, at most 64 chunks are in flight, and a chunk that has not arrived after 30
                        seconds is abandoned. Released chunks are saved by the server, so the world grows by about 11 KB
                        per chunk.
                    </li>
                    <li>
                        <strong>Only the first plan waits</strong>: with the pre-generation estimate the search can
                        choose an exit facing away from the goal. If descending the window guide to its exit shortens
                        the horizontal distance to the goal by less than 5%, the 50 chunks nearest the exit band are
                        generated first and the coarse layer and nav graph are rebuilt before searching (12 seconds at
                        most).
                    </li>
                    <li>
                        <strong>Stop at the window edge</strong>: while prefetching, a Nether search ends as{" "}
                        <code>REACHED_EDGE</code> as soon as it stands on a floor in the{" "}
                        <CodeBadge>WindowEdge</CodeBadge> band. The guide already knows the road inside the window, so
                        solving up to the edge is enough and the next window extends it. <code>complete()</code> is
                        false for this partial path, yet <CodeBadge>Extend</CodeBadge> treats it as an extendable
                        ending.
                    </li>
                    <li>
                        <strong>Learn residuals</strong>: keeping the raw window values (<code>ABSOLUTE</code>) as a
                        floor carries over the inflated values of early windows whose surroundings were still
                        ungenerated, and they keep steering to a detour exit after generation. While prefetching,{" "}
                        <CodeBadge>LearnedFar</CodeBadge> runs in <code>RESIDUAL</code> mode, remembering the difference
                        from the estimate, and the 3D coarse layer is scaled by 1.1 (
                        <code>PREFETCH_VOXEL_FAR_SCALE</code>).
                    </li>
                </ul>
                <Callout variant="measurement" title="Prefetch results and setting (bench values)">
                    <p>
                        In <code>RandomSweepBenchTest</code> (4 kinds, 48 routes), putting terrain into the coarse layer
                        cut the worst ratio to true cost from about 1.2 to under 1.1. A 1.15 scale pushed one route past
                        1.1, and raising the scale without learning residuals did not change the chosen exit. The{" "}
                        <code>netherPrefetchEnabled</code> setting is on by default; turning it off estimates from the
                        map and loaded chunks only. Generated chunks are saved to the world: about 45 MB at first in
                        unexplored Nether, and about 45 MB more per 1,000 blocks travelled.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="guide-routing">Switching Guide and Weight by Dimension and State</h2>
                <p>
                    Which target detailed A* aims at, which guide it consults, and which heuristic weight it applies
                    switch by dimension and navigation graph readiness as shown below:
                </p>

                <GuideSelectionDiagram />

                <Callout variant="pitfall" title="Why the Nether Waits for the 3D Coarse Layer Before Using NavGraph">
                    <p>
                        Starting the navigation graph in the Nether before the 3D coarse layer is ready leaves only
                        straight-line distance to seed the window edge. In a 3D labyrinth like the Nether, a window
                        seeded with straight-line distance routes worse than the 3D coarse layer alone, so the Nether
                        strictly waits until the 3D coarse layer is built before enabling the navigation graph.
                    </p>
                </Callout>

                <p>
                    In{" "}
                    <Link
                        to="/books/xaeronav/streaming-lifecycle"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 4 (Growing Paths While You Walk — Async Ownership &amp; Lifecycle)
                    </Link>
                    , we trace how XaeroNav runs all of these searches without stalling the main thread, continuously
                    stitching, repairing, and reviewing routes as you move.
                </p>
            </section>
        </BookLayout>
    );
}
