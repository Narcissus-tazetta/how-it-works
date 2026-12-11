import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function ElytraFlightDiagram() {
    return (
        <DiagramCard
            id="fig-5-1"
            number="Fig. 5-1"
            title="Aerial Pathfinding Pipeline for Elytra & Flying Mounts"
            caption="At ~30 blocks/sec in midair, threading 1-block gaps is unflyable. A 6-block AirGrid turns coarseness itself into wall clearance, paired with lazy memoization and String Pull smoothing."
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-fly" />

            <DiagGroup
                x={20}
                y={24}
                w={880}
                h={230}
                label="pathfinding/flight (triggers on glide start or > 3.5 blocks altitude for 0.5s)"
                tone="emerald"
            />

            <DiagNode
                x={42}
                y={58}
                w={196}
                h={170}
                title="1. 6-Block AirGrid"
                subtitle="Lazy memoized (no prebuild)"
                lines={[
                    "Only fully empty cells pass",
                    "Coarseness = wall clearance",
                    "Unloaded chunks are blocked",
                    "Subdivides to 3-block cells",
                    "for tight gaps on retry",
                ]}
                tone="emerald"
            />
            <DiagNode
                x={268}
                y={58}
                w={198}
                h={170}
                title="2. 26-Neighbor 3D A*"
                subtitle="ElytraFlight / GhastFlight"
                lines={[
                    "Evaluates Elytra glide physics",
                    "Happy Ghast uses convex-hull",
                    "gauge for 3D speed & climb",
                    "40 ticks under sky switches",
                    "to SkyGuide (beacon + HUD)",
                ]}
                tone="sky"
            />
            <DiagNode
                x={496}
                y={58}
                w={188}
                h={170}
                title="3. Beyond-Window Map"
                subtitle="CoarseAirMap / Field"
                lines={[
                    "Outside render distance,",
                    "builds altitude-banded air",
                    "maps from Xaero map data",
                    "Guides toward distant goals",
                    "(solid route: loaded only)",
                ]}
                tone="amber"
            />
            <DiagNode
                x={714}
                y={58}
                w={164}
                h={170}
                title="4. String Pull"
                subtitle="FlightSmoother / VoxelRay"
                lines={[
                    "Straightens 6-block",
                    "staircases via voxel",
                    "raycast line-of-sight",
                    "Seamlessly resumes",
                    "foot nav on landing",
                ]}
                tone="indigo"
            />

            <DiagArrow d="M 238 143 L 266 143" tone="emerald" prefix="xn-fly" />
            <DiagArrow d="M 466 143 L 494 143" tone="sky" prefix="xn-fly" dashed />
            <DiagArrow d="M 684 143 L 712 143" tone="indigo" prefix="xn-fly" />
        </DiagramCard>
    );
}

export function TransitAndVehiclesDiagram() {
    return (
        <DiagramCard
            id="fig-5-2"
            number="Fig. 5-2"
            title="Beyond Walking: Rail Networks, MTR, Vehicles & Nether Shortcuts"
            caption="Unifies vanilla minecarts, MTR and Create trains, horses, Create Aeronautics & Sable vehicles, Nautilus underwater mounts, and 1:8 Nether coordinate shortcuts over 1,000 blocks."
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-tr" />

            <DiagNode
                x={20}
                y={30}
                w={202}
                h={218}
                title="Minecart Rail Network"
                subtitle="rail/RailNetwork & RailStore"
                lines={[
                    "RailMemory records ridden",
                    "tracks; WindowField reverse",
                    "search splices CartRide",
                    "segments whenever faster",
                    "",
                    "Seamless foot↔rail handoff",
                ]}
                tone="indigo"
            />
            <DiagNode
                x={242}
                y={30}
                w={212}
                h={218}
                title="MTR & Create Trains"
                subtitle="TransitService / CrnTransit"
                lines={[
                    "Queries MTR's local HTTP",
                    "map server (avoids version-",
                    "specific packet classes)",
                    "4s timeout × 3 retries for",
                    "2s multiplayer relay drops",
                    "Walk → ride → walk to goal",
                ]}
                tone="violet"
            />
            <DiagNode
                x={474}
                y={30}
                w={208}
                h={218}
                title="Mounts & Vehicles"
                subtitle="VehicleMoves / NautilusMoves"
                lines={[
                    "Horse/Camel: 2×2 footprint",
                    "Create cars: ground under",
                    "all 4 quadrants (no 1-wide)",
                    "Sable checks ground below",
                    "Nautilus: zero-G, no-breath",
                    "underwater ride (2-high gap)",
                ]}
                tone="emerald"
            />
            <DiagNode
                x={702}
                y={30}
                w={198}
                h={218}
                title="Nether & Dim Hops"
                subtitle="NetherShortcut / DimensionHop"
                lines={[
                    "Shows ÷8 hint over 1,000 b",
                    "(never assumes portals)",
                    "",
                    "Auto-converts Overworld↔",
                    "Nether goals; keeps exact",
                    "coords to avoid ×8 drift",
                ]}
                tone="amber"
            />

            <DiagArrow d="M 222 139 L 240 139" tone="slate" prefix="xn-tr" dashed />
            <DiagArrow d="M 454 139 L 472 139" tone="slate" prefix="xn-tr" dashed />
            <DiagArrow d="M 682 139 L 700 139" tone="slate" prefix="xn-tr" dashed />
        </DiagramCard>
    );
}
