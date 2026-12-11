import { AnnotatedCode } from "../../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../../components/BookLayout";
import { CodeBadge } from "../../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../../components/Diagram";
import { findBook, findChapter } from "../../../../content/books";

export const CH06_TOC: ChapterTocItem[] = [
    { id: "schedule-engine", title: "1. 13 Triggers and the 'Apply Only on Boundary Crossing' Rule" },
    { id: "solar-calculation", title: "2. Computing Weather and Solar Times (Sunrise/Sunset) Locally" },
    { id: "focus-mode-db", title: "3. Monitoring macOS Focus Modes (Why It Reads the DB Directly)" },
];

export function Ch06AutoSwitch() {
    const book = findBook("livewallpaper", "en")!;
    const chapter = findChapter("livewallpaper", "auto-switch", "en")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH06_TOC}>
            <section>
                <h2 id="schedule-engine">1. 13 Triggers and the &ldquo;Apply Only on Boundary Crossing&rdquo; Rule</h2>
                <IntuitionBox>
                    <p>
                        Suppose you want a bright wallpaper in the morning, a dark wallpaper at night with Dark Mode,
                        and a calm wallpaper when your &ldquo;Work&rdquo; Focus mode turns on. A naive implementation
                        that sets the matching wallpaper every minute creates an immediate annoyance:{" "}
                        <strong>
                            if you manually pick a different wallpaper at lunch, the scheduler overwrites it back a
                            minute later
                        </strong>
                        . LiveWallpaper solves this with a state-transition model that applies a rule only when crossing
                        a condition boundary.
                    </p>
                </IntuitionBox>

                <p>
                    Rather than building separate handlers for schedules, Dark Mode presets, weather, and Focus modes,
                    everything converges into a single evaluation engine:{" "}
                    <CodeBadge>evaluateSchedule(trigger:)</CodeBadge>.
                </p>

                <DiagramCard
                    id="fig-6-1"
                    number="Fig. 6-1"
                    title="Evaluation Engine Routing 13 Change Triggers to Each Wallpaper Scope"
                    caption="Every trigger follows the same pipeline and overwrites the wallpaper only when the top matching rule ID differs from the last applied rule."
                    viewBox="0 0 900 320"
                    minWidth={720}
                >
                    <DiagDefs prefix="ch6e" />
                    <DiagGroup x={20} y={24} w={250} h={272} label="13 Triggers" tone="amber" />
                    <DiagNode
                        x={38}
                        y={54}
                        w={214}
                        h={54}
                        title="Time, Appearance & Weather"
                        subtitle="timerTick / appearance / weather"
                        tone="amber"
                    />
                    <DiagNode
                        x={38}
                        y={118}
                        w={214}
                        h={54}
                        title="System Events"
                        subtitle="wake / unlock / space / display"
                        tone="sky"
                    />
                    <DiagNode
                        x={38}
                        y={182}
                        w={214}
                        h={54}
                        title="Focus Mode & Resume"
                        subtitle="focusFilterChanged / deepResume"
                        tone="violet"
                    />
                    <DiagNode
                        x={38}
                        y={244}
                        w={214}
                        h={40}
                        title="Rule Edits & Launch"
                        subtitle="ruleListChanged / launch"
                        tone="slate"
                    />

                    <DiagArrow d="M 252 150 L 308 150" tone="amber" prefix="ch6e" />

                    <DiagNode
                        x={310}
                        y={52}
                        w={265}
                        h={214}
                        title="evaluateSchedule"
                        subtitle="Re-entrancy guard (isEvaluatingSchedule)"
                        lines={[
                            "1. Evaluate each scope in order",
                            "   (Shared / Display / Space)",
                            "2. Focus mode rules take priority",
                            "3. First rule matching day, time",
                            "   (solar), appearance & weather",
                            "4. Compare with last applied ID",
                        ]}
                        tone="indigo"
                    />

                    <DiagArrow
                        d="M 575 110 L 634 86"
                        tone="emerald"
                        prefix="ch6e"
                        label="Boundary crossed!"
                        labelX={606}
                        labelY={78}
                    />
                    <DiagArrow
                        d="M 575 190 L 634 214"
                        tone="slate"
                        prefix="ch6e"
                        dashed
                        label="Same rule"
                        labelX={606}
                        labelY={220}
                    />

                    <DiagNode
                        x={636}
                        y={44}
                        w={244}
                        h={94}
                        title="Switch Wallpaper & Record"
                        subtitle="selectRegisteredVideo, etc."
                        lines={["Track owning rule per scope", "(Release lock when rule removed)"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={636}
                        y={170}
                        w={244}
                        h={94}
                        title="No-Op (Respect Manual Pick)"
                        subtitle="Do not overwrite until next change"
                        lines={["Prevents a user's manual choice", "from being reverted 1 min later"]}
                        tone="slate"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+Schedule.swift"
                    title="Focus-priority + first-match-wins pure matching"
                    kindLabel="Source Excerpt"
                    code={`// Focus mode is an explicit user toggle, so it always takes top priority
if focusFilterEnabled,
   let focusRule = rules.first(where: { $0.origin == .focusFilter && matches($0) })
{
    return focusRule
}
// Standard schedules pick only the first matching rule from top to bottom
return rules.first { $0.origin != .focusFilter && matches($0) }`}
                    annotations={[
                        {
                            label: "Lines 2–6 (Focus mode priority)",
                            text: "Whenever Focus filtering is enabled and a Focus rule matches, it always overrides regular day/time schedules.",
                        },
                        {
                            label: "Re-entrancy guard & cleanup",
                            text: "Switching a wallpaper can itself trigger notifications that re-enter the evaluator, so isEvaluatingSchedule blocks nested runs. Even when all rules are deleted, previously applied targets stay in the evaluation pass so stale overrides are cleanly released.",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="solar-calculation">2. Computing Weather and Solar Times (Sunrise/Sunset) Locally</h2>
                <p>
                    Switching to a night wallpaper at today&apos;s exact sunset—say 16:30 in Tokyo based on your saved
                    city&apos;s latitude and longitude—does not require querying a web API every day. It can be derived
                    mathematically from Earth&apos;s orbit.
                </p>
                <p>
                    <CodeBadge>SolarDay.swift</CodeBadge> implements NOAA&apos;s solar position equations directly in
                    Swift. It converts the date and time into a continuous <strong>Julian Day</strong>, computes solar
                    declination and the equation of time (the offset between sundial time and mean solar time), and even
                    handles high-latitude extremes where the sun never sets (<CodeBadge>polarDay</CodeBadge>) or never
                    rises (<CodeBadge>polarNight</CodeBadge>).
                </p>

                <DiagramCard
                    id="fig-6-2"
                    number="Fig. 6-2"
                    title="Sunrise & Sunset Calculation Flow via NOAA Solar Equations"
                    caption="Accurate to roughly 1 minute within ±72° latitude, computed instantaneously offline."
                    viewBox="0 0 880 215"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch6s" />
                    <DiagNode
                        x={20}
                        y={52}
                        w={165}
                        h={96}
                        title="1. City & Date Input"
                        subtitle="SolarLocation"
                        lines={["e.g., Tokyo lat/lon", "Convert to Julian Day"]}
                        tone="slate"
                    />
                    <DiagArrow d="M 185 100 L 214 100" tone="amber" prefix="ch6s" />

                    <DiagNode
                        x={216}
                        y={52}
                        w={175}
                        h={96}
                        title="2. Declination & EoT"
                        subtitle="Orbital math (NOAA)"
                        lines={["Derive sun elevation from", "axial tilt & orbit"]}
                        tone="amber"
                    />
                    <DiagArrow d="M 391 100 L 420 100" tone="amber" prefix="ch6s" />

                    <DiagNode
                        x={422}
                        y={52}
                        w={195}
                        h={96}
                        title="3. Hour Angle at 90.833°"
                        subtitle="Refraction (34′) + Radius (16′)"
                        lines={["Moment upper limb touches", "horizon (e.g., 16:30)"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 617 100 L 648 66" tone="emerald" prefix="ch6s" />
                    <DiagArrow d="M 617 100 L 648 136" tone="violet" prefix="ch6s" />

                    <DiagNode
                        x={650}
                        y={24}
                        w={210}
                        h={68}
                        title="Normal Day (.normal)"
                        subtitle="Returns sunrise & sunset times"
                        tone="emerald"
                    />
                    <DiagNode
                        x={650}
                        y={108}
                        w={210}
                        h={76}
                        title="Polar Day / Night"
                        subtitle="< -1: .polarDay / > 1: .polarNight"
                        tone="violet"
                    />
                </DiagramCard>

                <h3>Weather Rules: MET Norway API &amp; Conditional Caching</h3>
                <p>
                    By contrast, <strong>weather rules</strong> (such as switching wallpapers when it rains or snows)
                    cannot be computed offline. Only while a weather rule is active,{" "}
                    <CodeBadge>ScheduleWeather.swift</CodeBadge> fetches hourly forecasts for the saved city (geocoded
                    to latitude/longitude via Apple&apos;s geocoder) from the Norwegian Meteorological Institute (MET
                    Norway) public API (<CodeBadge>api.met.no/weatherapi/locationforecast/2.0/compact</CodeBadge>).
                </p>
                <p>
                    To avoid re-downloading full payloads every time, it stores each response&apos;s{" "}
                    <CodeBadge>Last-Modified</CodeBadge> and <CodeBadge>Expires</CodeBadge> headers and sends{" "}
                    <CodeBadge>If-Modified-Since</CodeBadge> on subsequent refreshes. When nothing has changed, the
                    server replies with <strong>HTTP 304</strong> and the cached forecast is reused, minimizing both
                    bandwidth and server load. The returned <CodeBadge>symbol_code</CodeBadge> is mapped into six
                    categories—<strong>clear, cloudy, fog, rain, snow, and thunder</strong>—and passed to the schedule
                    evaluator.
                </p>
            </section>

            <section>
                <h2 id="focus-mode-db">3. Monitoring macOS Focus Modes (Why It Reads the DB Directly)</h2>
                <p>
                    Early in development, LiveWallpaper tried integrating with Focus modes via Apple&apos;s official
                    Focus Filter API (<CodeBadge>SetFocusFilterIntent</CodeBadge>). However, it turned out that{" "}
                    <strong>
                        in builds without a paid Apple Developer ID team signature, macOS&apos;s system daemon (
                        <code>linkd</code>) rejects execution connections, and compiler optimizations strip the intent
                        types
                    </strong>
                    , so that approach had to be removed.
                </p>
                <p>
                    Instead, <CodeBadge>FocusModeStore.swift</CodeBadge> reads the local configuration files where macOS
                    Notification Center stores Focus modes and active state (
                    <CodeBadge>~/Library/DoNotDisturb/DB</CodeBadge>). Because the OS updates these files via{" "}
                    <strong>atomic replacement (writing a new file and swapping it in)</strong> rather than appending in
                    place, the monitor watches the parent directory itself rather than a single file descriptor.
                </p>

                <DiagramCard
                    id="fig-6-3"
                    number="Fig. 6-3"
                    title="How FocusModeMonitor Watches the macOS Focus DB"
                    caption="Because macOS replaces the files atomically under the same filename, monitoring the parent directory catches changes immediately alongside a 1-minute timer for time-based triggers."
                    viewBox="0 0 880 250"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch6f" />
                    <DiagGroup x={20} y={22} w={280} h={205} label="~/Library/DoNotDisturb/DB" tone="slate" />
                    <DiagNode
                        x={40}
                        y={52}
                        w={240}
                        h={70}
                        title="Assertions.json"
                        subtitle="storeAssertionRecords"
                        lines={["Manually enabled Focus modes"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={40}
                        y={136}
                        w={240}
                        h={74}
                        title="ModeConfigurations.json"
                        subtitle="modeConfigurations + triggers"
                        lines={["All modes & time schedules"]}
                        tone="amber"
                    />

                    <DiagArrow
                        d="M 280 124 L 348 124"
                        tone="sky"
                        prefix="ch6f"
                        label="Watch dir"
                        labelX={314}
                        labelY={108}
                    />

                    <DiagNode
                        x={350}
                        y={50}
                        w={240}
                        h={150}
                        title="FocusModeMonitor"
                        subtitle="DispatchSourceFileSystemObject"
                        lines={[
                            "1. Check Full Disk Access",
                            "   (idle safely as .denied if off)",
                            "2. Prefer manual Assertions",
                            "3. Else evaluate time triggers",
                            "   (incl. overnight 22:00–07:00)",
                        ]}
                        tone="sky"
                    />

                    <DiagArrow d="M 590 124 L 640 124" tone="emerald" prefix="ch6f" />

                    <DiagNode
                        x={642}
                        y={62}
                        w={218}
                        h={126}
                        title="Feed Into Scheduler"
                        subtitle="trigger: .focusFilterChanged"
                        lines={[
                            "All JSON keys decoded as",
                            "optional so future OS schema",
                            "tweaks never cause a crash",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout variant="pitfall" title="The Dictionary Iteration-Order Trap in Time Triggers">
                    <p>
                        Swift&apos;s <CodeBadge>Dictionary</CodeBadge> randomizes its iteration order on every process
                        launch. When two Focus modes have overlapping time schedules, iterating directly over the
                        dictionary caused a bug where{" "}
                        <strong>a different Focus mode won after every app restart</strong>.{" "}
                        <CodeBadge>FocusModeDBParser</CodeBadge> fixes this by always sorting entries via{" "}
                        <CodeBadge>.sorted(by: &#123; $0.key &lt; $1.key &#125;)</CodeBadge> before evaluating, ensuring
                        deterministic results every time.
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
