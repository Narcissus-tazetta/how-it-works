import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH05_TOC: ChapterTocItem[] = [
    { id: "quickjs-bridge", title: "1. Running QuickJS from Swift via a C Bridge" },
    { id: "three-guardrails", title: "2. Three Safety Guardrails That Keep the Desktop Responsive" },
];

export function Ch05ScriptSandbox() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "script-sandbox", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH05_TOC}>
            <section>
                <h2 id="quickjs-bridge">1. Running QuickJS from Swift via a C Bridge</h2>
                <IntuitionBox>
                    <p>
                        Moving wallpaper elements in response to the clock or mouse position is much easier when small
                        JavaScript programs can run inside a scene. Embedding a massive browser engine like Safari or
                        Chrome would burn far too much memory, so LiveWallpaper embeds the ultra-lightweight JavaScript
                        engine <strong>QuickJS</strong> directly in the app through a C bridge.
                    </p>
                </IntuitionBox>

                <p>
                    Every frame can run a loop such as{" "}
                    <strong>
                        passing the cursor position to JS → computing target particle coordinates → handing those values
                        to Chapter 3&apos;s Metal renderer
                    </strong>
                    . Running JavaScript on the main UI thread would make the interface stutter whenever a script gets
                    slightly heavy, so evaluation is offloaded to a dedicated background thread (
                    <CodeBadge>SceneScriptWorker</CodeBadge>).
                </p>

                <DiagramCard
                    id="fig-5-1"
                    number="Fig. 5-1"
                    title="Execution Boundary and Data Round-Trip: Swift ↔ Bridge.c ↔ QuickJS"
                    caption="QuickJS evaluates on a dedicated queue so it never blocks rendering, packing only results into SceneEvaluatedFrame for Chapter 3's Metal pass."
                    viewBox="0 0 880 280"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch5b" />
                    <DiagGroup x={20} y={24} w={260} h={232} label="App / Metal Renderer (Swift)" tone="sky" />
                    <DiagNode
                        x={40}
                        y={56}
                        w={220}
                        h={76}
                        title="Build Frame Input"
                        subtitle="SceneFrameInput"
                        lines={["Time / cursor coords / audio"]}
                        tone="sky"
                    />
                    <DiagNode
                        x={40}
                        y={160}
                        w={220}
                        h={76}
                        title="Send Results to Ch.3 Render"
                        subtitle="SceneEvaluatedFrame"
                        lines={["Computed pos, color & particles"]}
                        tone="indigo"
                    />

                    <DiagGroup x={315} y={24} w={250} h={232} label="Dedicated Worker Thread (QoS)" tone="emerald" />
                    <DiagNode
                        x={335}
                        y={56}
                        w={210}
                        h={82}
                        title="SceneScriptWorker"
                        subtitle="com.sakana.livewallpaper.script"
                        lines={["Serial queue off main UI", "Timed safe evaluation"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={335}
                        y={156}
                        w={210}
                        h={82}
                        title="SceneFrameEvaluator"
                        subtitle="Reuse last values on overrun"
                        lines={["Halt after 30 straight overruns"]}
                        tone="amber"
                    />

                    <DiagGroup x={600} y={24} w={260} h={232} label="C Sandbox (QuickJS)" tone="violet" />
                    <DiagNode
                        x={620}
                        y={56}
                        w={220}
                        h={82}
                        title="C Bridge (Bridge.c)"
                        subtitle="lwjs_compile / evaluate"
                        lines={["Interrupt timer & heap cap", "storage persistence callback"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={620}
                        y={156}
                        w={220}
                        h={82}
                        title="QuickJS VM"
                        subtitle="Isolated JS runtime"
                        lines={["No access to Mac files or net", "Returns numeric values only"]}
                        tone="slate"
                    />

                    <DiagArrow d="M 260 94 L 333 94" tone="sky" prefix="ch5b" label="Input" labelX={296} labelY={80} />
                    <DiagArrow d="M 545 94 L 618 94" tone="emerald" prefix="ch5b" />
                    <DiagArrow d="M 730 138 L 730 154" tone="violet" prefix="ch5b" />
                    <DiagArrow d="M 618 197 L 547 197" tone="amber" prefix="ch5b" />
                    <DiagArrow
                        d="M 333 197 L 262 197"
                        tone="indigo"
                        prefix="ch5b"
                        label="Output"
                        labelX={296}
                        labelY={183}
                    />
                </DiagramCard>
            </section>

            <section>
                <h2 id="three-guardrails">2. Three Safety Guardrails That Keep the Desktop Responsive</h2>
                <p>
                    External scripts carry three core risks: (1) taking too long per frame, (2) consuming unbounded
                    memory, and (3) silently changing contents after approval. LiveWallpaper enforces three independent
                    guardrails to contain them.
                </p>

                <DiagramCard
                    id="fig-5-2"
                    number="Fig. 5-2"
                    title="Three Guardrails of the QuickJS Sandbox (Time, Memory, Fingerprint)"
                    caption="Tripping any single barrier immediately isolates the script or pauses for user approval, protecting the rest of the system."
                    viewBox="0 0 880 265"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch5g" />
                    <DiagNode
                        x={20}
                        y={30}
                        w={264}
                        h={210}
                        title="Guard 1: Time Budget (16ms)"
                        subtitle="SceneFrameEvaluator.Budget"
                        lines={[
                            "• Per-script cap: 8ms (.live)",
                            "• Per-frame total cap: 16ms",
                            "• QuickJS interrupt stops overruns",
                            "• Falls back to lastOutputs",
                            "• 30 straight overruns halts script",
                        ]}
                        tone="sky"
                    />
                    <DiagNode
                        x={308}
                        y={30}
                        w={264}
                        h={210}
                        title="Guard 2: Memory Limit"
                        subtitle="SceneScriptRuntime"
                        lines={[
                            "• Per-script cap: 64 MiB",
                            "• Total across scripts: 128 MiB",
                            "• Source ≤ 64KB / modules ≤ 4MB",
                            "• lwjs_set_memory_limit updates",
                            "  remaining quota per eval",
                        ]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={596}
                        y={30}
                        w={264}
                        h={210}
                        title="Guard 3: SHA-256 Approval"
                        subtitle="SceneScriptPermissions"
                        lines={[
                            "• Hashes path + API ver + source",
                            "  + modules with SHA-256",
                            "• First run or 1-char edit blocks",
                            "  auto-run and prompts user",
                            "• Re-exports inherit scriptOrigin",
                        ]}
                        tone="amber"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Services/SceneFrameEvaluator.swift"
                    title="Time budget constants and tamper-evident SHA-256 fingerprinting (SceneScriptPermissions.swift)"
                    kindLabel="Source Excerpt"
                    code={`// Live rendering (protect 60fps) vs. offline video export (never abort mid-bake)
static let live = Budget(
    perScript: 0.008, perFrame: 0.016, moduleStart: 1, moduleStartLimit: 2
)
static let offline = Budget(
    perScript: 5, perFrame: 10, moduleStart: 10, moduleStartLimit: 10
)

// Approval fingerprint computation (SceneScriptPermissions.swift)
var source = "\\(standardizedPath)\\n\\(script.version)\\n\\(script.source)"
// If modules exist, append key-sorted JSON and hash with SHA-256`}
                    annotations={[
                        {
                            label: "Lines 2–7 (live vs offline)",
                            text: "During live display (.live), the 16ms frame budget is strictly enforced. During offline video baking (.offline), generous 5s/10s limits prevent slow frames from failing an export.",
                        },
                        {
                            label: "Lines 10–11 (sortedKeys)",
                            text: "Serializing a dictionary directly produces non-deterministic key order across runs and would break fingerprint matching, so module keys are always sorted before hashing.",
                        },
                        {
                            label: "Performance optimization",
                            text: "Replacing per-frame JSON string serialization between Swift and JS with direct C structs cut script evaluation overhead by 7–37%.",
                        },
                    ]}
                />

                <Callout variant="note" title="Why QuickJS Was Chosen—and Why Some Scenes Are Still Heavy">
                    <p>
                        macOS&apos;s built-in <CodeBadge>JavaScriptCore</CodeBadge> can be very fast when its JIT
                        compiler kicks in, but it lacked fine-grained control over strict sandbox memory limits and
                        custom module loading. QuickJS is written in C and offers clean memory caps and interrupt
                        handlers, though without a JIT, measurements confirmed that very heavy script bundles can still
                        drive noticeable CPU load—data that remains tracked as a future optimization target.
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
