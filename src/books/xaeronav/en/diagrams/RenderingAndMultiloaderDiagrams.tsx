import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";

export function RenderingOutputsDiagram() {
    return (
        <DiagramCard
            id="fig-6-1"
            number="Fig. 6-1"
            title="Rendering 4 Visual Outputs from Immutable Snapshots & Xaero Health Checks"
            caption="Xaero's World Map and Minimap are optional dependencies. Mixins use required=false for crash safety, while XaeroHookHealth catches silent rendering failures within 40 ticks."
            viewBox="0 0 920 318"
            minWidth={640}
        >
            <DiagDefs prefix="xn-ren" />

            <DiagNode
                x={20}
                y={64}
                w={184}
                h={90}
                title="NavigationView"
                subtitle="3D & HUD Snapshot"
                lines={["Committed route & colors", "ETA & block deficit"]}
                tone="sky"
            />
            <DiagNode
                x={20}
                y={174}
                w={184}
                h={90}
                title="MapOverlay.Snapshot"
                subtitle="Map & Diorama"
                lines={["Route, coarse dots, coords", "Frame-consistent state"]}
                tone="violet"
            />

            <DiagGroup x={256} y={24} w={334} h={270} label="Render Consumers (Read-Only)" tone="violet" />
            <DiagNode
                x={276}
                y={56}
                w={294}
                h={52}
                title="3D World Line (PathRenderer)"
                subtitle="Draws hazards, bridges, digs & glides"
                tone="indigo"
            />
            <DiagNode
                x={276}
                y={118}
                w={294}
                h={52}
                title="HUD (NavHud / GoalEta)"
                subtitle="Distance, ETA, deficit & Nether hint"
                tone="sky"
            />
            <DiagNode
                x={276}
                y={180}
                w={294}
                h={52}
                title="Xaero World Map & Minimap"
                subtitle="MapPathOverlay (optional, required=false)"
                tone="violet"
            />
            <DiagNode x={276} y={242} w={294} h={40} title="3D Diorama (DioramaRouteCanvas)" tone="emerald" />

            <DiagGroup x={632} y={24} w={268} h={270} label="Health Checks (No Silent Failure)" tone="rose" />
            <DiagNode
                x={652}
                y={64}
                w={228}
                h={92}
                title="XaeroHookHealth"
                subtitle="40-tick watch on open GuiMap"
                lines={["Detects Mixins that inject OK", "but whose hook never fires"]}
                tone="rose"
            />
            <DiagNode
                x={652}
                y={178}
                w={228}
                h={92}
                title="Positive Runtime CI Probe"
                subtitle="XaeroHookRuntimeProbe"
                lines={["Real client launch tests assert", "Mixin application every run"]}
                tone="amber"
            />

            <DiagArrow d="M 204 96 L 230 96 L 230 82 L 274 82" tone="indigo" prefix="xn-ren" />
            <DiagArrow d="M 204 126 L 230 126 L 230 144 L 274 144" tone="sky" prefix="xn-ren" />
            <DiagArrow d="M 204 206 L 274 206" tone="violet" prefix="xn-ren" />
            <DiagArrow d="M 204 236 L 230 236 L 230 262 L 274 262" tone="emerald" prefix="xn-ren" />
            <DiagArrow
                d="M 570 206 L 602 206 L 602 110 L 650 110"
                tone="rose"
                prefix="xn-ren"
                label="hookRan()"
                labelX={606}
                labelY={148}
            />
            <DiagArrow d="M 570 206 L 602 206 L 602 224 L 650 224" tone="amber" prefix="xn-ren" dashed />
        </DiagramCard>
    );
}

export function StonecutterMatrixDiagram() {
    return (
        <DiagramCard
            id="fig-6-2"
            number="Fig. 6-2"
            title="Stonecutter Architecture: 45 Targets from a Single Source Tree"
            caption="Version directives (//?) are kept out of the pathfinding/ core, while automated distribution checks validate Fabric, Forge, and NeoForge jars from MC 1.16.5 (Java 8) to 26.3."
            viewBox="0 0 920 284"
            minWidth={640}
        >
            <DiagDefs prefix="xn-sc" />

            <DiagNode
                x={20}
                y={58}
                w={236}
                h={168}
                title="Single Shared Source Tree"
                subtitle="242 Java files"
                lines={[
                    "No //? inside pathfinding/",
                    "(isolates pure algorithm layer)",
                    "",
                    "Only 2 canonical definitions:",
                    "settings.gradle.kts",
                    "stonecutter.properties.toml",
                ]}
                tone="indigo"
            />

            <DiagNode
                x={308}
                y={30}
                w={264}
                h={102}
                title="Stonecutter Preprocessing"
                subtitle="MC 1.16.5–26.3 × 3 Loaders"
                lines={[
                    "Expands 45 nodes from 1 source",
                    "Generates per-loader metadata",
                    "and Mixin configs automatically",
                ]}
                tone="violet"
            />

            <DiagNode
                x={308}
                y={152}
                w={264}
                h={102}
                title="Client-Only Contract Guard"
                subtitle="Forge dedicated-server safety"
                lines={[
                    "Fabric/NeoForge restrict via meta",
                    "Forge @Mod uses 2-stage entry to",
                    "avoid eager client class loading",
                ]}
                tone="sky"
            />

            <DiagNode
                x={626}
                y={30}
                w={274}
                h={224}
                title="verifyDistribution & CI Matrix"
                subtitle="Checks all 45 jars before release"
                lines={[
                    "• Loader-specific metadata only",
                    "• MixinConfigs in Forge manifest",
                    "• refmap only for SRG (≤1.20.4)",
                    "• Fat jar w/ MixinExtras (no slim)",
                    "• Client runtime + Forge srv smoke",
                    "• All Actions pinned by commit SHA",
                ]}
                tone="emerald"
            />

            <DiagArrow d="M 256 112 L 306 81" tone="violet" prefix="xn-sc" />
            <DiagArrow d="M 256 172 L 306 203" tone="sky" prefix="xn-sc" />
            <DiagArrow d="M 572 81 L 624 112" tone="emerald" prefix="xn-sc" />
            <DiagArrow d="M 572 203 L 624 172" tone="emerald" prefix="xn-sc" />
        </DiagramCard>
    );
}
