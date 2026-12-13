import { DiagArrow, DiagDefs, DiagNode, DiagramCard } from "../../components/Diagram";
import { useLocale } from "../../i18n/LocaleContext";

export function TimeTreeArchitectureMap() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-0-1"
            number={ja ? "図 0-1" : "Fig. 0-1"}
            title={ja ? "1回の同期に登場する部品" : "Components in one sync run"}
            caption={
                ja
                    ? "両サービスの一覧と D1 の前回値を読み、予定ごとに書き込みを決めます。"
                    : "The worker reads both calendars and the previous values in D1 before deciding what to write for each event."
            }
            hasInteractiveNodes
            viewBox="0 0 660 310"
            minWidth={560}
        >
            <DiagDefs prefix="tt-map" />
            <DiagNode
                x={20}
                y={25}
                w={205}
                h={65}
                title="TimeTree"
                subtitle={ja ? "現在の予定" : "Current events"}
                tone="emerald"
            />
            <DiagNode
                x={435}
                y={25}
                w={205}
                h={65}
                title="Google Calendar"
                subtitle={ja ? "現在の予定" : "Current events"}
                tone="sky"
            />
            <DiagNode
                x={205}
                y={122}
                w={250}
                h={65}
                title="Cloudflare Worker"
                subtitle={ja ? "取得・照合・書き込み" : "Fetch, match, and write"}
                tone="indigo"
                to="/books/timetree-sync/overview"
            />
            <DiagNode
                x={20}
                y={220}
                w={185}
                h={65}
                title="D1"
                subtitle={ja ? "ID の組・両側の前回値" : "ID pairs and baselines"}
                tone="amber"
                to="/books/timetree-sync/deletions-and-retries"
            />
            <DiagNode
                x={435}
                y={220}
                w={205}
                h={65}
                title={ja ? "三方向マージ" : "Three-way merge"}
                subtitle="core/src/merge.rs"
                tone="violet"
                to="/books/timetree-sync/three-way-merge"
            />
            <DiagArrow d="M 123 90 V 155 H 203" tone="emerald" prefix="tt-map" />
            <DiagArrow d="M 537 90 V 155 H 457" tone="sky" prefix="tt-map" />
            <DiagArrow d="M 270 187 V 253 H 207" tone="amber" prefix="tt-map" />
            <DiagArrow d="M 390 187 V 253 H 433" tone="violet" prefix="tt-map" />
        </DiagramCard>
    );
}
