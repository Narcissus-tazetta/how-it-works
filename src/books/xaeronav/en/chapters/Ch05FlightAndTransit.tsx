import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { findBook, findChapter } from "../../../../content/books";
import { ElytraFlightDiagram, TransitAndVehiclesDiagram } from "../diagrams/FlightAndTransitDiagrams";

export const CH05_TOC: ChapterTocItem[] = [
    { id: "elytra-airgrid", title: "Elytra Aerial Routing: AirGrid Using Coarseness as Clearance" },
    { id: "flight-physics", title: "Glide Physics, SkyGuide, Happy Ghast & Flying Vehicles" },
    { id: "rail-and-mtr", title: "Minecart Networks, MTR (HTTP / Escalators) & Create Trains (CRN)" },
    { id: "vehicles-and-nether", title: "Horses, Nautilus, Create/Sable Vehicles & Nether Dimension Hops" },
];

export function Ch05FlightAndTransit() {
    const book = findBook("xaeronav", "en")!;
    const chapter = findChapter("xaeronav", "flight-and-transit", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH05_TOC}>
            <section>
                <h2 id="elytra-airgrid">Elytra Aerial Routing: AirGrid Using Coarseness as Clearance</h2>
                <IntuitionBox>
                    <p>
                        When flying an Elytra at ~30 blocks per second, a route threading 1-block gaps is impossible for
                        a human to fly. Instead, <CodeBadge>pathfinding/flight</CodeBadge> partitions space into a{" "}
                        <strong>coarse 6×6×6 block grid</strong> (<CodeBadge>AirGrid</CodeBadge>) and marks a cell
                        flyable <strong>only if every single block inside it is empty</strong>, turning grid coarseness
                        itself into built-in wall clearance.
                    </p>
                </IntuitionBox>

                <ElytraFlightDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/pathfinding/flight/AirGrid.java"
                    title="Lazy Memoization: Evaluate Only the Cells A* Actually Touches"
                    kindLabel="Source Excerpt"
                    code={`// Prebuilding a 192-block radius across full Nether height at 4-block resolution
// would take ~290k cells = 19M block lookups (infeasible) → lazy memoization
public boolean flyable(int cellX, int cellY, int cellZ) {
    long key = BlockPos.asLong(cellX, cellY, cellZ);
    byte cached = known.get(key);
    if (cached != UNKNOWN) {
        return cached == FLYABLE;
    }
    boolean flyable = computeFlyable(cellX, cellY, cellZ);
    known.put(key, flyable ? FLYABLE : BLOCKED);
    return flyable;
}`}
                    annotations={[
                        {
                            label: "Lines 1–2 (Why no prebuild)",
                            text: "Most of the sky is never visited by A*. Caching only touched cells in a Long2ByteOpenHashMap slashes computation dramatically.",
                        },
                        {
                            label: "Unloaded chunk handling",
                            text: "Out-of-range or unloaded chunks return CellData.ABSENT and are automatically treated as unflyable. XaeroNav never draws a solid flight path into unknown walls, delegating beyond-render guidance to dotted lines and CoarseAirMap.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="flight-physics">Glide Physics, SkyGuide, Happy Ghast &amp; Flying Vehicles</h2>
                <ul>
                    <li>
                        <strong>
                            26-neighbor 3D A* &amp; glide physics (<CodeBadge>FlightCosts</CodeBadge> /{" "}
                            <CodeBadge>ElytraFlight</CodeBadge>):
                        </strong>{" "}
                        Gliding lets you trade horizontal distance for free altitude loss, which is encoded directly
                        into the cost function. When carrying firework rockets, climb cost is evaluated under a separate{" "}
                        <CodeBadge>ROCKETS</CodeBadge> mode.
                    </li>
                    <li>
                        <strong>
                            String Pull (<CodeBadge>FlightSmoother</CodeBadge> / <CodeBadge>VoxelRay</CodeBadge>):
                        </strong>{" "}
                        Staircase paths on the 6-block grid are pulled taut into straight segments via 3D voxel raycasts
                        wherever line-of-sight is clear. Only when tight caves block the 6-block grid does XaeroNav
                        subdivide to 3-block cells and retry.
                    </li>
                    <li>
                        <strong>
                            Open-sky simplified guidance (<CodeBadge>SkyGuide</CodeBadge>):
                        </strong>{" "}
                        After 40 ticks with open sky overhead, XaeroNav skips weaving a 3D obstacle-avoiding line and
                        instead places a <strong>beacon beam</strong> at the landing spot on the surface (or a cave
                        entrance if the goal is underground) paired with a HUD directional arrow. Under ceilings such as
                        the Nether or caves, it switches back to full 3D aerial routing.
                    </li>
                    <li>
                        <strong>
                            Happy Ghast flight (<CodeBadge>GhastFlight</CodeBadge>):
                        </strong>{" "}
                        Matching its zero-gravity, 0.91× per-tick drag physics, segment costs are defined via a{" "}
                        <strong>convex-hull gauge</strong> combining look-direction cruise velocity and jump-key ascent
                        (because a convex gauge is subadditive, straight-line cost serves directly as a lower bound for
                        any polyline).
                    </li>
                    <li>
                        <strong>
                            Automatic flying-vehicle switching (<CodeBadge>VehicleAirTrigger</CodeBadge>):
                        </strong>{" "}
                        Create Aeronautics contraptions switch into aerial guidance after staying more than 3.5 blocks
                        above ground for 0.5 seconds (10 ticks)—priced like rocket-assisted Elytra since they can climb
                        on their own—and return to ground navigation once within 3 blocks of the ground.
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="rail-and-mtr">Minecart Networks, MTR (HTTP / Escalators) &amp; Create Trains (CRN)</h2>
                <p>
                    Beyond walking and flying, XaeroNav integrates player-built minecart tracks and transit mod networks
                    into the same routing pipeline.
                </p>

                <TransitAndVehiclesDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/transit/TransitService.java"
                    title="Querying MTR's Local HTTP Map Server (Version Independence & Retries)"
                    kindLabel="Source Excerpt"
                    code={`// MTR runs a local HTTP map server on the client (relayed to server in multiplayer)
// Avoids sending MTR packets directly because packet classes change across versions.
private static final int READ_TIMEOUT_MILLIS       = 10_000; // Singleplayer
private static final int RELAY_READ_TIMEOUT_MILLIS =  4_000; // Multiplayer relay
private static final int RELAY_ATTEMPTS            =      3; // Handles 2.6s cold-query drop
private static final long NETWORK_TTL_MILLIS       = 60_000L; // Station/route cache TTL`}
                    annotations={[
                        {
                            label: "Line 2 (Why HTTP instead of packets)",
                            text: "MTR's internal packet classes change frequently between versions, whereas the local HTTP API's JSON format stays consistent across both singleplayer and multiplayer relay endpoints.",
                        },
                        {
                            label: "Lines 4–5 (Measured 3-attempt retry policy)",
                            text: "The multiplayer server relay times out silently after 2 seconds. Measurements showed that an initial cold query takes ~2.6 seconds on the simulator and gets dropped, while an immediate follow-up returns in ~1.3 seconds—so XaeroNav retries up to 3 times.",
                        },
                    ]}
                />

                <p>
                    Vanilla minecart lines are recorded in <CodeBadge>RailMemory</CodeBadge> /{" "}
                    <CodeBadge>RailNetwork</CodeBadge> and folded directly into Chapter 2&apos;s reverse{" "}
                    <CodeBadge>WindowField</CodeBadge> search. Whenever riding a minecart beats walking, the route
                    transitions seamlessly into a <CodeBadge>CartRide</CodeBadge> leg. With Create Railways Navigator
                    (CRN) installed, <CodeBadge>CrnTransit</CodeBadge> queries station pairs near the start and
                    destination for train transfers, while <CodeBadge>EscalatorRules</CodeBadge> models MTR moving
                    escalators at <CodeBadge>8.0 b/s</CodeBadge> in the push direction while forbidding sideways
                    handrail crossings and riding against the flow.
                </p>
            </section>

            <section>
                <h2 id="vehicles-and-nether">Horses, Nautilus, Create/Sable Vehicles &amp; Nether Dimension Hops</h2>
                <Callout variant="note" title="Vehicle Footholds, Underwater Mounts & Cross-Dimension Math">
                    <p>
                        <strong>
                            Vehicle footholds &amp; underwater mounts (<CodeBadge>VehicleMoves</CodeBadge> /{" "}
                            <CodeBadge>NautilusMoves</CodeBadge>):
                        </strong>{" "}
                        Create Aeronautics cars require solid ground beneath all four quadrants of their square
                        footprint (ignoring the center row and column), structurally preventing wide vehicles from being
                        routed onto 1-block-wide bridges. Sable vehicles use the ground directly beneath the craft
                        rather than the seat for start, arrival, and off-route checks, while riding a Nautilus switches
                        to dedicated zero-gravity, breath-free underwater movement (checking 2 blocks of headroom).
                    </p>
                    <p>
                        <strong>
                            Nether shortcut hint (<CodeBadge>NetherShortcut</CodeBadge>) &amp; dimension hops (
                            <CodeBadge>DimensionHop</CodeBadge>):
                        </strong>{" "}
                        For Overworld destinations at least <strong>1,000 blocks</strong> away horizontally, the HUD
                        displays the ÷8 Nether-equivalent distance without guessing whether portals exist. When you
                        actually cross a portal between the Overworld and the Nether,{" "}
                        <CodeBadge>DimensionHop</CodeBadge> converts the goal and waypoints to the new dimension while
                        preserving the original exact coordinates—preventing up to 7 blocks of <CodeBadge>×8</CodeBadge>{" "}
                        rounding drift when you return.
                    </p>
                </Callout>

                <p>
                    Finally, in{" "}
                    <Link
                        to="/books/xaeronav/rendering-and-multiloader"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Chapter 6 (Rendering, Xaero Health Monitoring &amp; Stonecutter Multiloader Builds)
                    </Link>
                    , we examine how computed routes safely reach four visual outputs and how the build pipeline
                    protects 45 target jars from a single source tree.
                </p>
            </section>
        </BookLayout>
    );
}
