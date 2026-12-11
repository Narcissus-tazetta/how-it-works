import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function XaeroNavArchitectureDiagram() {
    return (
        <DiagramCard
            id="fig-0-1"
            number="Fig. 0-1"
            title="XaeroNav Overall Architecture (GitDiagram Map)"
            caption="How the coarse layer outside render distance, the navigation graph over loaded chunks, step-by-step detailed A*, async state machine, flight/rail modules, and rendering/multiloader layers connect. Click any box to jump to its chapter."
            interactiveHint="Click a box to jump to its chapter"
            hasInteractiveNodes
            viewBox="0 0 960 650"
            minWidth={660}
            legend={[
                { label: "Input & State Machine", tone: "sky" },
                { label: "Detailed Search & Nav Graph", tone: "indigo" },
                { label: "Outside Render Distance (Coarse)", tone: "amber" },
                { label: "Flight, Rail & Vehicles", tone: "emerald" },
                { label: "Rendering, Xaero & Multiloader", tone: "violet" },
            ]}
        >
            <DiagDefs prefix="xn-arch" />

            {/* Top: Entry & Async State */}
            <DiagGroup x={20} y={24} w={920} h={112} label="Client Entry & Async State Machine" tone="sky" />
            <DiagNode
                x={42}
                y={46}
                w={238}
                h={74}
                title="Goal Input, Commands & Map"
                subtitle="NavCommandSink / RouteStops"
                lines={["Map click, chat coords, ≤10 stops"]}
                tone="slate"
            />
            <DiagNode
                x={338}
                y={42}
                w={286}
                h={82}
                title="State: PathfindingState"
                subtitle="client/PathfindingState.java"
                lines={["generation check, stitch, merge, review"]}
                tone="sky"
                badge="Core"
                to="/books/xaeronav/streaming-lifecycle"
            />
            <DiagNode
                x={682}
                y={46}
                w={236}
                h={74}
                title="Async Worker & Retries"
                subtitle="PathfindingExecutor"
                lines={["Exclusive ChunkView, 4-stage escalation"]}
                tone="sky"
                to="/books/xaeronav/streaming-lifecycle"
            />
            <DiagArrow d="M 280 83 L 336 83" tone="slate" prefix="xn-arch" label="Goal" labelX={308} labelY={70} />
            <DiagArrow d="M 624 83 L 680 83" tone="sky" prefix="xn-arch" label="Search" labelX={652} labelY={70} />

            {/* Middle Left: Outside render distance */}
            <DiagGroup x={20} y={168} w={292} h={272} label="Outside Render Distance (Xaero Map)" tone="amber" />
            <DiagNode
                x={40}
                y={192}
                w={252}
                h={102}
                title="L1 Coarse & L2 Corridor"
                subtitle="CoarseRouter / CorridorLegSolver"
                lines={["1 chunk = 1 cell (up to 6 floors)", "Refines to surface in ±48-block band"]}
                tone="amber"
                to="/books/xaeronav/coarse-and-voxel"
            />
            <DiagNode
                x={40}
                y={314}
                w={252}
                h={106}
                title="Nether 3D Coarse Layer"
                subtitle="VoxelTerrain / VoxelCostToGo"
                lines={["4-block cube grid from cave layers", "Separates stacked tunnels in 3D"]}
                tone="amber"
                to="/books/xaeronav/coarse-and-voxel"
            />

            {/* Middle Center: Loaded chunks */}
            <DiagGroup x={334} y={168} w={308} h={272} label="Loaded Chunks (Real Blocks)" tone="indigo" />
            <DiagNode
                x={354}
                y={192}
                w={268}
                h={102}
                title="Nav Graph (Cost-to-Go Map)"
                subtitle="NavGraph / WindowField / SectionShell"
                lines={["Radius 224/160 window, 8H×2V shell", "Reverse Dial with same L3 moves"]}
                tone="indigo"
                to="/books/xaeronav/nav-graph"
            />
            <DiagNode
                x={354}
                y={314}
                w={268}
                h={106}
                title="Time Costs & Layer 3 A*"
                subtitle="ActionCosts / AStarPathfinder"
                lines={["All actions unified in tick units", "Walk, swim, boat, dig, bridge, fall"]}
                tone="indigo"
                to="/books/xaeronav/cost-and-astar"
            />

            {/* Middle Right: Flight, Transit, Vehicles */}
            <DiagGroup x={664} y={168} w={276} h={272} label="Flight, Transit & Vehicles" tone="emerald" />
            <DiagNode
                x={684}
                y={192}
                w={236}
                h={102}
                title="Elytra & Ghast Air Routes"
                subtitle="AirGrid / SkyGuide / GhastFlight"
                lines={["6-block lazy grid + String Pull", "Open sky switches to beacon + HUD"]}
                tone="emerald"
                to="/books/xaeronav/flight-and-transit"
            />
            <DiagNode
                x={684}
                y={314}
                w={236}
                h={106}
                title="Rail, MTR, Mounts & Portals"
                subtitle="RailNetwork / TransitService"
                lines={["Minecart, MTR HTTP, Create trains", "Horse/Sable mounts, Nether 1/8 scale"]}
                tone="emerald"
                to="/books/xaeronav/flight-and-transit"
            />

            {/* Bottom: Rendering & Multiloader */}
            <DiagGroup
                x={20}
                y={472}
                w={920}
                h={154}
                label="Snapshot Rendering & Stonecutter Multiloader"
                tone="violet"
            />
            <DiagNode
                x={42}
                y={498}
                w={270}
                h={104}
                title="Immutable Snapshot Rendering"
                subtitle="NavigationView / MapOverlay"
                lines={["1 snapshot read per render frame", "Hazard colors, ETA, missing blocks"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />
            <DiagNode
                x={344}
                y={498}
                w={276}
                h={104}
                title="Xaero Map & Diorama Bridge"
                subtitle="MapPathOverlay / XaeroHookHealth"
                lines={["required=false Mixin + 40-tick watch", "World map, minimap, 3D Diorama"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />
            <DiagNode
                x={652}
                y={498}
                w={266}
                h={104}
                title="Stonecutter 45-Node Builds"
                subtitle="stonecutter.properties.toml"
                lines={["MC 1.16.5–26.3 × 3 loaders", "Client-only contract & CI checks"]}
                tone="violet"
                to="/books/xaeronav/rendering-and-multiloader"
            />

            {/* Connecting arrows */}
            <DiagArrow
                d="M 481 124 L 481 190"
                tone="indigo"
                prefix="xn-arch"
                label="Window"
                labelX={514}
                labelY={154}
            />
            <DiagArrow
                d="M 292 242 L 352 242"
                tone="amber"
                prefix="xn-arch"
                label="Far est."
                labelX={322}
                labelY={228}
            />
            <DiagArrow
                d="M 292 365 L 352 365"
                tone="amber"
                prefix="xn-arch"
                label="3D guide"
                labelX={322}
                labelY={351}
            />
            <DiagArrow d="M 488 294 L 488 312" tone="indigo" prefix="xn-arch" />
            <DiagArrow
                d="M 800 120 L 800 190"
                tone="emerald"
                prefix="xn-arch"
                label="Fly / Ride"
                labelX={842}
                labelY={154}
            />
            <DiagArrow
                d="M 488 420 L 488 452 L 177 452 L 177 496"
                tone="violet"
                prefix="xn-arch"
                label="Publish path"
                labelX={332}
                labelY={442}
            />
            <DiagArrow d="M 312 550 L 342 550" tone="violet" prefix="xn-arch" />
            <DiagArrow d="M 620 550 L 650 550" tone="violet" prefix="xn-arch" dashed />
        </DiagramCard>
    );
}

export function RouteModesDiagram() {
    return (
        <DiagramCard
            id="fig-0-2"
            number="Fig. 0-2"
            title="Four Routing Pipelines Selected by Situation"
            caption="Behind the same 'guide me to the goal' UX, XaeroNav switches between four pipelines depending on dimension, travel mode, and available map data."
            viewBox="0 0 920 350"
            minWidth={640}
        >
            <DiagDefs prefix="xn-mode" />

            <DiagNode
                x={20}
                y={132}
                w={150}
                h={84}
                title="Set Goal"
                subtitle="BlockPos + Dim"
                lines={["Check state & gear"]}
                tone="sky"
            />

            {/* Lane 1: Overworld / End Walking */}
            <DiagNode
                x={224}
                y={22}
                w={196}
                h={62}
                title="1. Walk & Boat (OW / End)"
                subtitle="L1 + NavGraph + L3 A*"
                tone="indigo"
            />
            <DiagNode
                x={466}
                y={22}
                w={220}
                h={62}
                title="Exact cost-to-go in window"
                subtitle="Surface Dijkstra far (End: direct)"
                tone="indigo"
            />

            {/* Lane 2: Nether Walking */}
            <DiagNode
                x={224}
                y={104}
                w={190}
                h={62}
                title="2. Nether Multi-Floor"
                subtitle="3D Coarse + NavGraph + L3"
                tone="amber"
            />
            <DiagNode
                x={466}
                y={104}
                w={220}
                h={62}
                title="4-block 3D grid guidance"
                subtitle="Separates & links stacked floors"
                tone="amber"
            />

            {/* Lane 3: Elytra / Air Vehicle */}
            <DiagNode
                x={224}
                y={186}
                w={190}
                h={62}
                title="3. Elytra / Air Mount"
                subtitle="6-block grid 26-neighbor A*"
                tone="emerald"
            />
            <DiagNode
                x={466}
                y={186}
                w={220}
                h={62}
                title="Glide physics + String Pull"
                subtitle="Auto-returns to walking on landing"
                tone="emerald"
            />

            {/* Lane 4: Rail / MTR / Create */}
            <DiagNode
                x={224}
                y={268}
                w={190}
                h={62}
                title="4. Rail, MTR & Create"
                subtitle="RailNetwork / TransitService"
                tone="violet"
            />
            <DiagNode
                x={466}
                y={268}
                w={220}
                h={62}
                title="Walk to station → Ride → Walk"
                subtitle="MTR via local HTTP API"
                tone="violet"
            />

            {/* Right: Unified View */}
            <DiagNode
                x={740}
                y={124}
                w={160}
                h={100}
                title="Unified View"
                subtitle="Immutable Snapshot"
                lines={["3D Path & HUD", "Xaero Map & Diorama"]}
                tone="sky"
            />

            {/* Arrows left */}
            <DiagArrow d="M 170 156 L 196 156 L 196 53 L 222 53" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 170 168 L 204 168 L 204 135 L 222 135" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 170 180 L 204 180 L 204 217 L 222 217" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 170 192 L 196 192 L 196 299 L 222 299" tone="violet" prefix="xn-mode" />

            {/* Arrows middle */}
            <DiagArrow d="M 420 53 L 464 53" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 414 135 L 464 135" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 414 217 L 464 217" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 414 299 L 464 299" tone="violet" prefix="xn-mode" />

            {/* Arrows right */}
            <DiagArrow d="M 686 53 L 714 53 L 714 152 L 738 152" tone="indigo" prefix="xn-mode" />
            <DiagArrow d="M 686 135 L 708 135 L 708 166 L 738 166" tone="amber" prefix="xn-mode" />
            <DiagArrow d="M 686 217 L 708 217 L 708 182 L 738 182" tone="emerald" prefix="xn-mode" />
            <DiagArrow d="M 686 299 L 714 299 L 714 196 L 738 196" tone="violet" prefix="xn-mode" />
        </DiagramCard>
    );
}
