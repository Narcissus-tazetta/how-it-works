import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { AStarLoopDiagram, TickCostScaleDiagram } from "../diagrams/CostAndAStarDiagrams";

export const CH01_TOC: ChapterTocItem[] = [
    { id: "time-as-cost", title: "Why Measure Time (ticks) Instead of Distance?" },
    { id: "physics-derived", title: "Constants Derived from Minecraft's Physics Recurrences" },
    { id: "step-transition", title: "The 3.0-Tick Step Penalty That Stops Unnecessary Dips" },
    { id: "astar-moves", title: "Detailed A* State Space and Move Generation" },
    { id: "cutoff-and-partial", title: "Node-Cap Cutoffs, Partial Paths, and Straight-Line Tie-Breaking" },
];

export function Ch01CostAndAStar() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "cost-and-astar", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH01_TOC}>
            <section>
                <h2 id="time-as-cost">Why Measure Time (ticks) Instead of Distance?</h2>
                <IntuitionBox>
                    <p>
                        Every layer of XaeroNav evaluates routes by{" "}
                        <strong>time (ticks = 1/20 s) rather than block distance</strong>. That puts walking 15 blocks
                        around a hill and digging through 2 blocks of stone on the exact same scale, with no arbitrary
                        fudge factors needed.
                    </p>
                </IntuitionBox>

                <p>
                    Sprinting takes roughly 3.56 ticks per block, whereas digging through a wall costs about 7× as much
                    and bridging costs about 11× as much. Because those ratios reflect real travel time, human-like
                    paths emerge naturally: walk around small obstacles, and dig or bridge only when the detour would be
                    genuinely slower.
                </p>

                <TickCostScaleDiagram />

                <p>
                    Walking onto a cell directly adjacent to lava, the void, or a lethal drop also carries an extra{" "}
                    <strong>half-block penalty</strong>. In open terrain, paths naturally stay one block back from cliff
                    edges; on a narrow ledge where there is no alternative, they still use the edge cleanly.
                </p>
            </section>

            <section>
                <h2 id="physics-derived">Constants Derived from Minecraft&apos;s Physics Recurrences</h2>
                <p>
                    Swimming, boating, and jumping costs are not hand-tuned magic numbers—they are derived directly from
                    Minecraft&apos;s own velocity recurrences in <CodeBadge>LivingEntity#travel</CodeBadge> and{" "}
                    <CodeBadge>Boat#floatBoat</CodeBadge>.
                </p>

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/cost/ActionCosts.java"
                    title="Movement Cost Constants Derived from Physics Recurrences (unit: ticks)"
                    kindLabel="Source Excerpt"
                    code={`public static final double WALK_ONE_BLOCK   = 20.0 / 4.317; // ~4.63 ticks
public static final double SPRINT_ONE_BLOCK = 20.0 / 5.612; // ~3.56 ticks
public static final double PADDLE_ONE_BLOCK = 20.0 / 8.0;   // 2.50 ticks (v*=0.04/(1-0.9))

// Underwater sprint-swim: v_(n+1) = (v_n + 0.02) * 0.9 -> v* = 0.18 b/tick = 3.6 b/s
public static final double SWIM_ONE_BLOCK      = 20.0 / 3.6; // ~5.56 ticks
public static final double SWIM_UP_ONE_BLOCK   = 20.0 / 2.7; // gravity slows ascent
public static final double SWIM_DOWN_ONE_BLOCK = 20.0 / 3.7; // gravity aids descent

// 1-block jump up: by parabolic symmetry, time to fall 1.25 blocks minus 0.25 blocks
public static final double JUMP_ONE_BLOCK =
    FallPhysics.ticksToFall(1.25) - FallPhysics.ticksToFall(0.25);
public static final double STEP_TRANSITION_TICKS = 3.0;`}
                    annotations={[
                        {
                            label: "Line 6 (The shallow-water trap)",
                            text: "An earlier 2.2 b/s constant for 'walking on the riverbed' overestimated shallow water by 1.64× and caused huge detours around swamps. In real travel(), riverbed movement follows the same recurrence as swimming, so both are unified at 3.6 b/s.",
                        },
                        {
                            label: "Lines 7–8 (Ascent vs. descent)",
                            text: "Underwater gravity (0.005) brakes upward swimming and accelerates downward swimming, making descent (3.7 b/s) faster than ascent (2.7 b/s). Using one value for both makes pointless dive-and-resurface paths look artificially cheap.",
                        },
                        {
                            label: "Lines 11–12 (Parabolic symmetry)",
                            text: "Rising to a jump's 1.25-block apex takes the same time as falling 1.25 blocks. Subtracting the final 0.25-block drop gives the exact tick count for climbing one block.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="step-transition">The 3.0-Tick Step Penalty That Stops Unnecessary Dips</h2>
                <Callout variant="measurement" title="Measured Tuning: STEP_TRANSITION_TICKS = 3.0">
                    <p>
                        By pure physics time alone, stepping down into a 1-block dip and back up costs only{" "}
                        <strong>1.069 ticks more</strong> than two flat blocks—making it look cheaper than sidestepping
                        one block around the dip (2.952 ticks). Adding{" "}
                        <CodeBadge>STEP_TRANSITION_TICKS = 3.0</CodeBadge> to both stepping up and stepping down creates
                        a clean asymmetry: a meaningful one-way elevation change pays the penalty once, while a
                        pointless down-and-up dip pays it twice (7.07 ticks total ≈ a 2-block sidestep).
                    </p>
                    <p>
                        Across two 200-block live routes, setting this constant to 3.0 cut wasted vertical oscillations
                        from 60 / 82 down to <strong>40 / 62 (a 1/4 to 1/3 reduction)</strong> while increasing total
                        steps by only 1–4% (214 → 222 / 216 steps). Pushing it to 5.0 over-detoured, inflating steps by
                        +26% to 270.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="astar-moves">Detailed A* State Space and Move Generation</h2>
                <p>
                    Each search node in <CodeBadge>AStarPathfinder</CodeBadge> represents the{" "}
                    <strong>player&apos;s foot position (x, y, z)</strong> (plus a flag for whether the player is in a
                    boat). Candidate transitions are generated dynamically from each node:
                </p>
                <ul>
                    <li>
                        <strong>
                            Basic movement (<CodeBadge>GroundMoves</CodeBadge>):
                        </strong>{" "}
                        Cardinal and diagonal walking, 1-block step up/down (including diagonals), falls (including
                        water landings), 1–3 block gap jumps, and ladder/vine climbing.
                    </li>
                    <li>
                        <strong>
                            Water and swimming (<CodeBadge>WaterMoves</CodeBadge> / <CodeBadge>NautilusMoves</CodeBadge>
                            ):
                        </strong>{" "}
                        Horizontal swimming, ascending/descending, and boat paddling (with boarding overhead added
                        separately). When riding a Nautilus, a dedicated gravity-free, air-unlimited underwater move set
                        is generated (checking 2 blocks of overhead clearance).
                    </li>
                    <li>
                        <strong>
                            Terrain modification (<CodeBadge>BuildMoves</CodeBadge> / <CodeBadge>PathEdits</CodeBadge>
                            ):
                        </strong>{" "}
                        Digging a 2-block-tall passage through natural blocks only (never cobblestone, bricks, planks,
                        chests, etc.), bridging underfoot, and pillaring straight up (capped by the{" "}
                        <strong>actual number of blocks in inventory</strong>). To stop a search from stepping on a
                        block it previously dug in the same path, <CodeBadge>PathEdits</CodeBadge> walks a sparse parent
                        chain (<CodeBadge>priorEdit</CodeBadge>) to track per-path terrain edits.
                    </li>
                    <li>
                        <strong>
                            Mounts and escalators (<CodeBadge>VehicleMoves</CodeBadge> /{" "}
                            <CodeBadge>EscalatorRules</CodeBadge>):
                        </strong>{" "}
                        Horses and camels require a 2×2 footprint, and Create Aeronautics vehicles check all four
                        quadrants of their width×width footprint so they are never routed onto 1-block-wide bridges. On
                        MTR moving escalators, hopping over handrails and walking against the belt are forbidden, while
                        riding with the belt is evaluated at <CodeBadge>8.0 b/s</CodeBadge>.
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="cutoff-and-partial">Node-Cap Cutoffs, Partial Paths, and Straight-Line Tie-Breaking</h2>
                <p>
                    A* expands the node with the lowest priority <CodeBadge>f = g + w · h</CodeBadge> (cost so far plus
                    weighted remaining estimate). Four practical mechanisms make this loop hold up in real worlds:
                </p>

                <AStarLoopDiagram />

                <ul>
                    <li>
                        <strong>Cap by expanded nodes (default 100,000), not wall-clock time:</strong> Time-based
                        cutoffs fluctuate with CPU load and make the rendered path jitter. The 2-second wall-clock limit
                        exists purely as a safety valve for pathological terrain.
                    </li>
                    <li>
                        <strong>Switch heuristic weight based on guide accuracy:</strong> Without a navigation graph,
                        weighted A* (weight 1.5) pushes farther within the node budget; once the navigation graph is
                        ready, weight drops to 1.0 to trust the exact cost-to-go and solve optimally.
                    </li>
                    <li>
                        <strong>Dead-end-resistant partial paths:</strong> When the node budget runs out before reaching
                        the goal, candidates are scored across multiple ratios of closeness-to-goal vs. actual progress
                        made, avoiding dead-ends like cliff edges that merely look close in straight-line distance.
                    </li>
                    <li>
                        <strong>Straight-line tie-breaking to prevent flat-ground staircases:</strong> Only when two
                        nodes are nearly tied (within 2 ticks), A* prefers the one closer to the straight line between
                        start and goal.
                    </li>
                </ul>

                <p>
                    In{" "}
                    <Link
                        to="/books/xaeronav/nav-graph"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 2 (The Navigation Graph)
                    </Link>
                    , we look at the core mechanism that upgrades A*&apos;s heuristic from a rough guess into an exact
                    cost-to-go map over loaded chunks.
                </p>
            </section>
        </BookLayout>
    );
}
