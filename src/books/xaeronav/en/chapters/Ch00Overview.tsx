import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox, StepList } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { RouteModesDiagram, XaeroNavArchitectureDiagram } from "../diagrams/ArchitectureMap";

export const CH00_TOC: ChapterTocItem[] = [
    { id: "concrete-walkthrough", title: "Walkthrough: What Happens When You Target a Village 1,500 Blocks Away" },
    { id: "why-complex", title: "Why Long-Range Minecraft Navigation Is Harder Than a Road Map App" },
    { id: "architecture-map", title: "Overall Architecture Map (Click Any Box to Jump)" },
    { id: "layer-roles", title: "Five Search Layers at Different Resolutions" },
    { id: "four-modes", title: "Four Routing Pipelines Selected by Situation" },
];

export function Ch00Overview() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "overview", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH00_TOC}>
            <section>
                <h2 id="concrete-walkthrough">Walkthrough: What Happens When You Target a Village 1,500 Blocks Away</h2>
                <IntuitionBox>
                    <p>
                        A Minecraft client can only see blocks inside its render distance. XaeroNav still plots reliable
                        paths to a village thousands of blocks away because of its layered design:{" "}
                        <strong>
                            use Xaero&apos;s map data for far-away headings, solve real blocks locally with step-by-step
                            A*, and bridge the two with a navigation graph.
                        </strong>
                    </p>
                </IntuitionBox>

                <p>
                    The moment you right-click a <strong>village 1,500 blocks away</strong> on Xaero&apos;s World Map
                    and set it as your destination, XaeroNav kicks off the following pipeline behind the scenes:
                </p>

                <ol>
                    <li>
                        <strong>
                            The state machine (<CodeBadge>PathfindingState</CodeBadge>) advances the generation counter:
                        </strong>{" "}
                        It increments <CodeBadge>generation</CodeBadge> so stale search results can never overwrite the
                        screen later, and captures an immutable chunk snapshot (<CodeBadge>ChunkView</CodeBadge>) on the
                        client thread.
                    </li>
                    <li>
                        <strong>
                            The coarse router (<CodeBadge>CoarseRouter</CodeBadge>) sketches a global route from saved
                            map data:
                        </strong>{" "}
                        On a 1-chunk-per-cell coarse map, it decides which way around oceans or mountains is faster,
                        immediately drawing a dashed line on the map and an ETA on the HUD.
                    </li>
                    <li>
                        <strong>
                            A navigation graph (<CodeBadge>WindowField</CodeBadge>) is built over loaded chunks, and
                            detailed A* solves step by step:
                        </strong>{" "}
                        Inside a 224-block radius window, XaeroNav computes a table of the exact minimum ticks from
                        every standable position to the goal. Guided by that table,{" "}
                        <CodeBadge>AStarPathfinder</CodeBadge> generates a concrete route you can actually walk, dig, or
                        bridge along.
                    </li>
                </ol>
            </section>

            <section>
                <h2 id="why-complex">Why Long-Range Minecraft Navigation Is Harder Than a Road Map App</h2>
                <p>
                    Unlike Google Maps, where a road network already exists, plotting an actually walkable route in
                    Minecraft runs into six distinct challenges:
                </p>

                <StepList
                    items={[
                        {
                            title: "1. Only loaded chunks have real block data",
                            detail: "Beyond render distance, the client cannot inspect individual blocks. A single detailed search only reaches a few hundred blocks, so global map routing and local block search must be separated. (→ Ch. 3)",
                        },
                        {
                            title: "2. The player can reshape the terrain itself",
                            detail: "Beyond walking, a player can dig, bridge, swim, row a boat, climb ladders, and jump gaps—an enormous branching factor. Every action must be measured in a single unit—time (ticks)—so detours and digging can be compared directly. (→ Ch. 1)",
                        },
                        {
                            title: "3. Coarse subgoals alone hit a quality ceiling",
                            detail: "Forcing local search toward coarse waypoints inevitably causes detours. A navigation graph that runs reverse Dijkstra across the loaded window using the exact same move generator as Layer 3 breaks through that ceiling. (→ Ch. 2)",
                        },
                        {
                            title: "4. The Nether stacks multiple floors on the same XZ",
                            detail: "Representing terrain by surface height alone makes stacked tunnels look like a single-step ledge. The Nether needs its own 4×4×4 voxel coarse layer. (→ Ch. 3)",
                        },
                        {
                            title: "5. The path must keep growing while you walk without freezing the game",
                            detail: "Searches take hundreds of milliseconds and must run off the main thread, yet chunks and Xaero maps can only be read on the client thread. XaeroNav needs live stitching, off-path merging, and stuck escalation. (→ Ch. 4)",
                        },
                        {
                            title: "6. Elytra, rail, vehicles, and 45 build targets",
                            detail: "Gliding switches to a 6-block 3D air search (or a sky beacon + HUD arrow under open sky), while Happy Ghasts, minecarts, and MTR/Create trains integrate into the same flow. Underneath, Stonecutter builds 45 targets across MC 1.16.5–26.3 × Fabric/Forge/NeoForge from one codebase. (→ Ch. 5–6)",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="architecture-map">Overall Architecture Map (Click Any Box to Jump)</h2>
                <p>
                    Here is the blueprint organizing 242 Java files into six functional areas. The identifiers inside
                    each box are the actual class and package names in the codebase.
                </p>

                <XaeroNavArchitectureDiagram />

                <Callout variant="note" title="How to Read This Book">
                    <p>
                        Click any box in the diagram above or follow the chapters in order from the sidebar. Each
                        chapter pairs structural diagrams with real code excerpts and design decisions backed by
                        benchmarks such as <CodeBadge>NavGraphWalkBenchTest</CodeBadge>.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="layer-roles">Five Search Layers at Different Resolutions</h2>
                <p>
                    In XaeroNav, <strong>only Layer 3 (detailed A*) produces the step-by-step path you walk</strong>.
                    The other four layers exist solely to guide Layer 3 toward the fastest direction.
                </p>

                <AnnotatedCode
                    file="docs/how-routing-works.ja.md / ADR-001"
                    title="Responsibilities and Inputs of the Five Search Layers"
                    kindLabel="Pseudocode"
                    code={`// Outside render distance (derive headings from saved Xaero map data)
Layer 1: CoarseRouter       // 1 chunk = 1 cell (up to 6 floors) -> global ocean/lava detours
Layer 2: CorridorLegSolver  // Refine each L1 leg on block-level surface data in a ±48-block band
3D Coarse: VoxelCostToGo    // Nether only: 4×4×4 voxel grid built from Xaero cave layers

// Loaded chunks (plot an exact path on real 1×1×1 blocks)
NavGraph: WindowField       // Reverse Dijkstra in a 224/160-block window using L3's exact moves
Layer 3: AStarPathfinder    // Follow the guide to generate step-by-step walk, dig, bridge, and fall`}
                    annotations={[
                        {
                            label: "Unified unit (ticks)",
                            text: "All five layers measure cost in ticks (1/20 s). That lets coarse remaining estimates outside render distance be added directly to exact local costs inside loaded chunks.",
                        },
                        {
                            label: "Separation of guidance and execution",
                            text: "Layers 1 and 2 know nothing about inventory, health, or exact hitboxes. Final decisions on digging, block placement, or damaging falls are always made exclusively by Layer 3.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="four-modes">Four Routing Pipelines Selected by Situation</h2>
                <p>
                    Walking, multi-floor Nether caves, Elytra/Happy Ghast and flying mounts, and minecart/MTR/Create
                    trains all converge into immutable snapshots (<CodeBadge>NavigationView</CodeBadge> /{" "}
                    <CodeBadge>MapPathOverlay.Snapshot</CodeBadge>) before anything is drawn on screen.
                </p>

                <RouteModesDiagram />

                <p>
                    In{" "}
                    <Link
                        to="/books/xaeronav/cost-and-astar"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 1 (Time Costs and Detailed A*)
                    </Link>
                    , we dig into the foundation underneath everything: the tick-based cost model and the step-by-step
                    search engine.
                </p>
            </section>
        </BookLayout>
    );
}
