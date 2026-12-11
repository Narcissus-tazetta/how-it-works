import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import {
    EscalationPipelineDiagram,
    RouteGrowthDiagram,
    ThreadOwnershipDiagram,
} from "../diagrams/StreamingLifecycleDiagrams";

export const CH04_TOC: ChapterTocItem[] = [
    { id: "thread-boundary", title: "Thread Ownership, Generation Checks & Immutable Snapshots" },
    { id: "route-growth", title: "Five Mechanisms That Grow a Route While Walking" },
    { id: "escalation", title: "Four-Stage Escalation When Stuck" },
    { id: "safety-and-surface", title: "Escaping Underground & Cost-Independent Safety Annotations" },
];

export function Ch04StreamingLifecycle() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "streaming-lifecycle", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH04_TOC}>
            <section>
                <h2 id="thread-boundary">Thread Ownership, Generation Checks &amp; Immutable Snapshots</h2>
                <IntuitionBox>
                    <p>
                        Pathfinding can take hundreds of milliseconds, so it runs on worker threads—yet Minecraft chunks
                        and Xaero maps can only be read from the client thread. XaeroNav avoids both frame drops and
                        data races through three pillars: <strong>exclusive single-worker view ownership</strong>,{" "}
                        <strong>discarding stale results via generation numbers</strong>, and{" "}
                        <strong>one immutable snapshot per frame</strong>.
                    </p>
                </IntuitionBox>

                <ThreadOwnershipDiagram />

                <Callout variant="pitfall" title="Cancellation Alone Cannot Prevent Races">
                    <p>
                        <CodeBadge>Future#cancel</CodeBadge> is only an optimization to save CPU time. A stale search
                        that is just about to finish may miss the interrupt and still return a result, so correctness is
                        always enforced by matching <CodeBadge>generation</CodeBadge> (monotonically incremented on goal
                        change, clear, logout, dimension change, or takeoff). Furthermore, when running the normal
                        budget and deep fallback in parallel, each worker is always handed a{" "}
                        <strong>separate ChunkView instance</strong> to eliminate cache contention.
                    </p>
                    <p>
                        Destinations are not limited to a single point: <CodeBadge>RouteStops</CodeBadge> supports{" "}
                        <strong>up to 10 sequential waypoints</strong>, and <CodeBadge>ChatCoordinates</CodeBadge> hooks
                        into the same state machine so players can click any &ldquo;X Y Z&rdquo; triple in chat
                        (strictly matching three adjacent numbers to avoid false triggers on normal numbers in
                        conversation) to navigate there directly.
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="route-growth">Five Mechanisms That Grow a Route While Walking</h2>
                <p>
                    A distant destination is rarely reached in a single search. Instead,{" "}
                    <CodeBadge>PathfindingState</CodeBadge> incrementally grows and maintains the route as you walk,
                    preventing visual flicker and unnecessary detours.
                </p>

                <RouteGrowthDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/client/ (Extend / Splice / RouteReview / PathValidator)"
                    title="Extending, Splicing, Reviewing & Validating Without Flickering Underfoot"
                    kindLabel="Pseudocode"
                    code={`// 1. Extend: When nearing the tail, search from the route tail—not the player
//    → Prefix stays untouched, so the line under your feet never flickers
//    * A tail stopped at the nav-graph window edge rebuilds the window at < 96 blocks left
//    * Ceiling dimensions like the Nether commit up to (windowEdge - 96), i.e. 128 blocks
//      for a 224-block window, and extend at 32 blocks left (prevents locking a 200-block lava bridge blind)

// 2. Splice: Don't replan the entire route when stepping off-course
//    → First try a short search (max 30,000 nodes) from player back to a nearby route point

// 3. SeamRepair: Re-solve only the corner across a segment seam; replace if cheaper

// 4. RouteReview: On each nav-graph update, compare remaining route cost vs guide
if (remainingRouteCost - guideCost >= 40.0) {
    replanAhead(); // Replan toward the new heading if detour is >= 40 ticks
}

// 5. PathValidator: Reload only cells along the route using the same passability checks as A*`}
                    annotations={[
                        {
                            label: "Lines 1–5 (Tail extension & Nether lookahead commit)",
                            text: "Replanning from the player's feet every time causes constant flicker, so extensions start from the tail. In the Nether, committing all the way to the window edge leaves only a few dozen blocks of visibility for the next leg, so XaeroNav cuts and commits at 128 blocks ahead and extends from there (first-visit benchmark: 39 wins / 0 losses, total cost -14.6%, worst ratio reduced from 1.785 to ~1.20x).",
                        },
                        {
                            label: "Lines 7–8 (Reusing routes via Splice)",
                            text: "Stepping aside to dodge a mob should not throw away a hard-won bridge or tunnel route. A short splice search rejoins the existing path instead.",
                        },
                        {
                            label: "Lines 12–15 (40-tick review threshold)",
                            text: "As the sliding window advances and estimates turn into real blocks, a northern detour may turn out to be faster. XaeroNav replans ahead only when the difference reaches at least 40 ticks (2 seconds).",
                        },
                        {
                            label: "Line 17 (Validating with the exact same rules)",
                            text: "If another player builds a wall or falling sand blocks the path, PathValidator reloads only the cells along the route using the exact same foothold and clearance rules as A*, triggering a replan immediately.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="escalation">Four-Stage Escalation When Stuck</h2>
                <p>
                    In difficult terrain where the standard budget (100,000 nodes) cannot reach the goal,{" "}
                    <CodeBadge>PathfindingExecutor</CodeBadge> progressively widens its strategy across four stages.
                </p>

                <EscalationPipelineDiagram />

                <p>
                    The key optimization is Stage 1&apos;s <strong>parallel deep fallback</strong>. The normal budget
                    (100,000 nodes) and deep budget (8x larger, up to 30 seconds) are launched simultaneously from the
                    start; if the normal search succeeds, the deep task is cancelled immediately. Running them serially
                    would add both wait times together on hard terrain, whereas parallel launch speeds up tough cases
                    without adding latency to normal ones.
                </p>
                <p>
                    Stage 4&apos;s &ldquo;staged limit relaxation&rdquo; can be disabled via{" "}
                    <CodeBadge>strictLimits = true</CodeBadge>. When enabled, if no path exists within the configured
                    limits, XaeroNav refuses to output a hazardous route and reports on the HUD that no path exists
                    within the limits.
                </p>
            </section>

            <section>
                <h2 id="safety-and-surface">Escaping Underground &amp; Cost-Independent Safety Annotations</h2>
                <ul>
                    <li>
                        <strong>
                            Underground to surface (<CodeBadge>searchToSurface</CodeBadge>):
                        </strong>{" "}
                        When you are in a cave and target a surface destination, rather than digging straight beneath
                        the goal, XaeroNav first broadens the goal to &ldquo;anywhere above a minimum height with sky
                        visibility&rdquo; so it can lead you out via a nearby cave mouth or cliff (disabled in sky-less
                        dimensions like the Nether and End).
                    </li>
                    <li>
                        <strong>
                            Safety annotations (<CodeBadge>PathSafetyChecker</CodeBadge>):
                        </strong>{" "}
                        Completely independent of search cost, every segment is inspected right before output and
                        color-coded for hazards such as lava adjacency, water flooding when digging, void underneath,
                        breath-depleting dives, and painful drops.
                    </li>
                </ul>

                <p>
                    Next, in{" "}
                    <Link
                        to="/books/xaeronav/flight-and-transit"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 5 (Elytra Flight, Rail Transit, MTR &amp; Mounts)
                    </Link>
                    , we explore how non-walking travel modes are unified into the same navigation experience.
                </p>
            </section>
        </BookLayout>
    );
}
