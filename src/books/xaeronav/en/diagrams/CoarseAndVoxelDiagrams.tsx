import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function ThreeLayerHierarchyDiagram() {
    return (
        <DiagramCard
            id="fig-3-1"
            number="Fig. 3-1"
            title="Three-Layer Pipeline with Progressive Resolution"
            caption="Subgoals emitted by Layer 1 and Layer 2 are headings, not mandatory checkpoints. Passing them as loose 6–16 block regions avoids artificial detours."
            viewBox="0 0 920 310"
            minWidth={640}
        >
            <DiagDefs prefix="xn-3l" />

            <DiagGroup
                x={20}
                y={24}
                w={560}
                h={262}
                label="Outside Render Distance (Saved Xaero Map Data)"
                tone="amber"
            />
            <DiagGroup x={604} y={24} w={296} h={262} label="Loaded Chunks (Real Blocks)" tone="indigo" />

            <DiagNode
                x={42}
                y={58}
                w={242}
                h={198}
                title="Layer 1: Coarse Route"
                subtitle="CoarseRouter / CoarseMap"
                lines={[
                    "Scale: 1 chunk = 1 cell",
                    "State: (chunkX, chunkZ, floor)",
                    "Stores up to 6 floors",
                    "Unexplored = 1.6x known land",
                    "Output: subgoal every 64 blocks",
                    "+ dashed map line & HUD ETA",
                ]}
                tone="amber"
            />

            <DiagNode
                x={318}
                y={58}
                w={242}
                h={198}
                title="Layer 2: Corridor Refine"
                subtitle="CorridorLegSolver"
                lines={[
                    "Scale: block-level (surface)",
                    "Re-solves each L1 leg in a",
                    "±48-block surface corridor",
                    "Output: subgoal every 24 blocks",
                    "Note: caves, overhangs & tree",
                    "canopies are absent from map",
                ]}
                tone="amber"
            />

            <DiagNode
                x={628}
                y={58}
                w={248}
                h={198}
                title="Layer 3: Detailed A*"
                subtitle="AStarPathfinder"
                lines={[
                    "Scale: real 1×1×1 blocks",
                    "Checks inventory, HP & hitbox",
                    "Aims at loose subgoal radius",
                    "of 6 blocks (16 interpolated)",
                    "Only the user's final goal",
                    "uses strict radius 0",
                ]}
                tone="indigo"
            />

            <DiagArrow d="M 284 156 L 316 156" tone="amber" prefix="xn-3l" />
            <DiagArrow d="M 560 156 L 626 156" tone="indigo" prefix="xn-3l" label="Heading" labelX={593} labelY={143} />
        </DiagramCard>
    );
}

export function NetherVoxelDiagram() {
    return (
        <DiagramCard
            id="fig-3-2"
            number="Fig. 3-2"
            title="Nether-Specific 3D Coarse Layer (VoxelTerrain / VoxelCostToGo)"
            caption="Surface maps fail in the Nether where tunnels stack vertically on the same XZ. XaeroNav builds a 4-block 3D grid from Xaero's cave layers and propagates cost-to-go backward from the goal."
            viewBox="0 0 920 278"
            minWidth={620}
        >
            <DiagDefs prefix="xn-vox" />

            {/* Cross-section illustration */}
            <DiagGroup
                x={20}
                y={24}
                w={370}
                h={230}
                label="Nether Cross-Section (Stacked Floors on Same XZ)"
                tone="rose"
            />
            <rect x={44} y={56} width={322} height={24} rx={4} className="fill-slate-700 dark:fill-slate-600" />
            <text x={205} y={72} textAnchor="middle" className="fill-white text-[10px] font-bold">
                Bedrock Ceiling (Y=127)
            </text>

            <rect
                x={44}
                y={90}
                width={322}
                height={42}
                rx={6}
                className="fill-amber-100 stroke-amber-400 dark:fill-amber-950/60 dark:stroke-amber-500"
                strokeWidth={1.3}
            />
            <text
                x={205}
                y={115}
                textAnchor="middle"
                className="fill-amber-900 text-[10.5px] font-bold dark:fill-amber-200"
            >
                Upper Tunnel (known floor: standable cell)
            </text>

            <rect
                x={44}
                y={140}
                width={322}
                height={22}
                rx={4}
                className="fill-rose-200/80 stroke-rose-400 dark:fill-rose-950/60 dark:stroke-rose-600"
                strokeWidth={1}
            />
            <text
                x={205}
                y={155}
                textAnchor="middle"
                className="fill-rose-900 text-[10px] font-semibold dark:fill-rose-200"
            >
                Thick Netherrack (separate floor, not a cheap step)
            </text>

            <rect
                x={44}
                y={170}
                width={322}
                height={42}
                rx={6}
                className="fill-emerald-100 stroke-emerald-400 dark:fill-emerald-950/60 dark:stroke-emerald-500"
                strokeWidth={1.3}
            />
            <text
                x={205}
                y={195}
                textAnchor="middle"
                className="fill-emerald-900 text-[10.5px] font-bold dark:fill-emerald-200"
            >
                Lower Passage (lava lake shore)
            </text>

            <rect
                x={44}
                y={220}
                width={322}
                height={20}
                rx={4}
                className="fill-orange-500/85 dark:fill-orange-600/85"
            />
            <text x={205} y={234} textAnchor="middle" className="fill-white text-[10px] font-bold">
                Lava Sea (Y=31)
            </text>

            {/* Right: 4x4x4 voxel rules */}
            <DiagGroup x={422} y={24} w={478} h={230} label="4×4×4 Voxel Grid Design Rules" tone="amber" />
            <DiagNode
                x={444}
                y={58}
                w={434}
                h={78}
                title="Known Floor = Standable / Unknown = Possibly Open"
                subtitle="VoxelTerrain (blocking unknown erases detours)"
                lines={["Outside recorded Xaero cave slices is treated as traversable unknown"]}
                tone="amber"
            />
            <DiagNode
                x={444}
                y={154}
                w={434}
                h={82}
                title="Connected at 1.0x Scale as Far Estimate"
                subtitle="VoxelCostToGo (max ~1s build; rebuilds on 128-block move)"
                lines={[
                    "VOXEL_FAR_SCALE = 1.0 after floor linking to avoid overestimate",
                    "In Nether, NavGraph waits until 3D coarse layer is ready",
                ]}
                tone="indigo"
            />

            <DiagArrow
                d="M 390 139 L 442 139"
                tone="amber"
                prefix="xn-vox"
                label="Voxelize"
                labelX={416}
                labelY={125}
            />
        </DiagramCard>
    );
}

export function GuideSelectionDiagram() {
    return (
        <DiagramCard
            id="fig-3-3"
            number="Fig. 3-3"
            title="Switching Target, Guide, and Weight by Dimension and State"
            caption="When the navigation graph is ready, Layer 3 aims straight at the final goal with weight 1.0. Before it finishes building (or when unsupported), Layer 3 falls back to a dimension-specific guide at weight 1.5."
            viewBox="0 0 920 278"
            minWidth={640}
        >
            <DiagDefs prefix="xn-guide" />

            <DiagNode
                x={20}
                y={104}
                w={176}
                h={72}
                title="NavGraph Ready?"
                subtitle="NavGraphGuide"
                lines={["Nether waits for 3D"]}
                tone="sky"
            />

            <DiagNode
                x={256}
                y={24}
                w={642}
                h={68}
                title="YES (All Dims): Aim at final goal / Guide = NavGraph / Weight = 1.0"
                subtitle="Window edge seeds: OW = surface Dijkstra / Nether = 3D coarse (×1.0) / End or no map = direct"
                tone="emerald"
            />

            <DiagNode
                x={256}
                y={110}
                w={642}
                h={68}
                title="NO (Skylight Dims): Aim at L1/L2 subgoal / Guide = loaded coarse / Weight = 1.5"
                subtitle="Subgoal radius 6–16 blocks. RouteReview re-evaluates once NavGraph finishes building"
                tone="amber"
            />

            <DiagNode
                x={256}
                y={196}
                w={642}
                h={68}
                title="NO (Nether): Aim at final goal / Guide = 3D coarse (geo floor if no Xaero) / Weight = 1.5"
                subtitle="3D coarse alone beats a NavGraph whose edge seeds are straight-line distance, so it waits"
                tone="rose"
            />

            <DiagArrow
                d="M 196 126 L 226 126 L 226 58 L 254 58"
                tone="emerald"
                prefix="xn-guide"
                label="YES"
                labelX={226}
                labelY={46}
            />
            <DiagArrow d="M 196 144 L 254 144" tone="amber" prefix="xn-guide" label="NO" labelX={225} labelY={132} />
            <DiagArrow d="M 196 160 L 226 160 L 226 230 L 254 230" tone="rose" prefix="xn-guide" />
        </DiagramCard>
    );
}
