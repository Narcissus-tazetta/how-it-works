import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function ThreadOwnershipDiagram() {
    return (
        <DiagramCard
            id="fig-4-1"
            number="Fig. 4-1"
            title="Thread Boundaries, Generation Checks & Immutable Snapshots"
            caption="Heavy pathfinding runs off-thread without stalling frames, while monotonic generation IDs and strict ownership prevent stale results from overwriting newer goals."
            viewBox="0 0 920 326"
            minWidth={640}
        >
            <DiagDefs prefix="xn-thr" />

            <DiagGroup x={20} y={24} w={420} h={278} label="Client Thread (Minecraft Main)" tone="sky" />
            <DiagGroup x={480} y={24} w={420} h={278} label="Worker Thread (PathfindingExecutor)" tone="indigo" />

            <DiagNode
                x={42}
                y={58}
                w={376}
                h={74}
                title="Input Prep & Generation Bump"
                subtitle="PathfindingState / ChunkView"
                lines={[
                    "World, chunks & Xaero maps are read only here",
                    "New goal, clear, logout, or dim change: generation++",
                ]}
                tone="sky"
            />
            <DiagNode
                x={42}
                y={156}
                w={376}
                h={124}
                title="Apply Only on Matching Generation → Snapshot"
                subtitle="NavigationView / MapOverlay.Snapshot"
                lines={[
                    "Stale generations are discarded even if cancel lags",
                    "Also calls cancelAll on clear/arrival/takeoff to free CPU",
                    "Rendering, HUD & maps read 1 snapshot per frame",
                ]}
                tone="emerald"
            />

            <DiagNode
                x={502}
                y={58}
                w={376}
                h={102}
                title="Single Worker Exclusively Owns ChunkView"
                subtitle="CellSource / AStarPathfinder / PathSafetyChecker"
                lines={[
                    "Parallel normal & deep fallback searches each",
                    "receive their own dedicated ChunkView instance",
                    "Eliminates cache-sharing races by construction",
                ]}
                tone="indigo"
            />
            <DiagNode
                x={502}
                y={184}
                w={376}
                h={96}
                title="Return Results Only — Never Touch UI/World"
                subtitle="Delivered to client tick via thread-safe queue"
                lines={[
                    "Never mutate render state in completion callbacks",
                    "Logout discards goal, route & temp waypoints",
                ]}
                tone="violet"
            />

            <DiagArrow d="M 418 95 L 500 95" tone="sky" prefix="xn-thr" label="View + gen" labelX={459} labelY={81} />
            <DiagArrow d="M 690 160 L 690 182" tone="indigo" prefix="xn-thr" />
            <DiagArrow
                d="M 502 232 L 420 232"
                tone="emerald"
                prefix="xn-thr"
                label="Result + gen"
                labelX={461}
                labelY={218}
            />
        </DiagramCard>
    );
}

export function RouteGrowthDiagram() {
    return (
        <DiagramCard
            id="fig-4-2"
            number="Fig. 4-2"
            title="Five Maintenance Loops That Grow a Route While Walking"
            caption="Even when a single search cannot reach a distant goal, XaeroNav extends ahead without flickering under your feet, splices back when off-course, and reviews detours as new chunks load."
            viewBox="0 0 920 314"
            minWidth={640}
        >
            <DiagDefs prefix="xn-grow" />

            <DiagNode
                x={20}
                y={114}
                w={146}
                h={86}
                title="Active Route"
                subtitle="PathfindingState"
                lines={["Monitors every tick"]}
                tone="sky"
            />

            <DiagNode
                x={216}
                y={22}
                w={316}
                h={62}
                title="1. Extend"
                subtitle="Search next leg from route tail, not player"
                lines={["Prefix stays fixed; line under feet never flickers"]}
                tone="indigo"
            />
            <DiagNode
                x={216}
                y={96}
                w={316}
                h={62}
                title="2. Splice"
                subtitle="Rejoin nearby route node when off-course"
                lines={["Up to 30k nodes; reuses costly bridges & tunnels"]}
                tone="emerald"
            />
            <DiagNode
                x={216}
                y={170}
                w={316}
                h={62}
                title="3. SeamRepair"
                subtitle="Re-solve only corners at segment boundaries"
                lines={["Replaces only if cheaper, smoothing out kinks"]}
                tone="violet"
            />
            <DiagNode
                x={216}
                y={244}
                w={316}
                h={62}
                title="4. RouteReview"
                subtitle="Compare ahead cost vs guide on graph updates"
                lines={["Replans ahead if detour exceeds 40 ticks"]}
                tone="amber"
            />

            <DiagNode
                x={590}
                y={66}
                w={308}
                h={84}
                title="5. Periodic Check (PathValidator)"
                subtitle="Reloads only cells along the route"
                lines={["Uses exact same passability rules as A*"]}
                tone="sky"
            />
            <DiagNode
                x={590}
                y={174}
                w={308}
                h={94}
                title="Stuck Detection (StuckTracker)"
                subtitle="4 consecutive attempts with no progress"
                lines={["Avoids false 'unreachable' alerts while", "temporarily detouring away from goal"]}
                tone="rose"
            />

            <DiagArrow d="M 166 136 L 190 136 L 190 53 L 214 53" tone="indigo" prefix="xn-grow" />
            <DiagArrow d="M 166 150 L 196 150 L 196 127 L 214 127" tone="emerald" prefix="xn-grow" />
            <DiagArrow d="M 166 164 L 196 164 L 196 201 L 214 201" tone="violet" prefix="xn-grow" />
            <DiagArrow d="M 166 178 L 190 178 L 190 275 L 214 275" tone="amber" prefix="xn-grow" />
            <DiagArrow d="M 532 127 L 560 127 L 560 108 L 588 108" tone="sky" prefix="xn-grow" />
            <DiagArrow d="M 532 201 L 560 201 L 560 221 L 588 221" tone="rose" prefix="xn-grow" />
        </DiagramCard>
    );
}

export function EscalationPipelineDiagram() {
    return (
        <DiagramCard
            id="fig-4-3"
            number="Fig. 4-3"
            title="Four-Stage Escalation When Stuck & Pre-Output Safety Annotation"
            caption="When the default budget falls short, XaeroNav escalates through parallel deep fallback, expanded search bounds, local coarse chains, and staged limit relaxation before PathSafetyChecker color-codes hazards."
            viewBox="0 0 920 264"
            minWidth={640}
        >
            <DiagDefs prefix="xn-esc" />

            <DiagNode
                x={20}
                y={34}
                w={196}
                h={126}
                title="Stage 1: Parallel Deep"
                subtitle="100k normal vs 8x deep"
                lines={["Launched together (max 30s)", "Cancels deep if normal wins", "Avoids serial wait penalty"]}
                tone="sky"
            />
            <DiagNode
                x={244}
                y={34}
                w={196}
                h={126}
                title="Stage 2: Expand Box"
                subtitle="Up to full render distance"
                lines={["Widens search bounds when", "default margin falls short", "Cave→sky: searchToSurface"]}
                tone="indigo"
            />
            <DiagNode
                x={468}
                y={34}
                w={196}
                h={126}
                title="Stage 3: Coarse Chain"
                subtitle="Built from loaded chunks"
                lines={["Builds a local coarse map", "Solves short legs in order", "Works even without Xaero"]}
                tone="amber"
            />
            <DiagNode
                x={692}
                y={34}
                w={208}
                h={126}
                title="Stage 4: Relax Limits"
                subtitle="Disabled if strictLimits=true"
                lines={["Lift block cap (show deficit)", "Bridge/dive cap 2x→4x→∞", "Last resort: void/hurt drop"]}
                tone="rose"
            />

            <DiagArrow d="M 216 97 L 242 97" tone="sky" prefix="xn-esc" />
            <DiagArrow d="M 440 97 L 466 97" tone="indigo" prefix="xn-esc" />
            <DiagArrow d="M 664 97 L 690 97" tone="amber" prefix="xn-esc" />

            {/* Bottom: Safety checker */}
            <DiagNode
                x={120}
                y={190}
                w={680}
                h={58}
                title="Pre-Output Safety Annotation (PathSafetyChecker) — Independent of Search Cost"
                subtitle="Color-codes lava adjacency, water flooding on dig, void below, drowning dive, and painful drops"
                tone="emerald"
            />
            <DiagArrow d="M 460 160 L 460 188" tone="emerald" prefix="xn-esc" />
        </DiagramCard>
    );
}
