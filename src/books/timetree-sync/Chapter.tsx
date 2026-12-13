import { BookLayout } from "../../components/BookLayout";
import { TIMETREE_BOOKS } from "../../content/books";
import { useLocale } from "../../i18n/LocaleContext";
import { TimeTreeArchitectureMap } from "./Diagrams";

function ExampleTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <caption className="bg-slate-100 px-3 py-2 text-left font-semibold dark:bg-slate-800">
                    {caption}
                </caption>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column} scope="col" className="px-2 py-2 sm:px-3">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([label, ...values]) => (
                        <tr key={label} className="border-t border-slate-200 dark:border-slate-700">
                            <th scope="row" className="px-2 py-2 sm:px-3">
                                {label}
                            </th>
                            {values.map((value, index) => (
                                <td key={columns[index + 1]} className="px-2 py-2 sm:px-3">
                                    {value}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Overview({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="one-event">{ja ? "同じ打ち合わせを2人が編集する" : "Two people edit the same meeting"}</h2>
                <p>
                    {ja
                        ? "TimeTree で打ち合わせ名を変えた直後に、Google Calendar で開始時刻をずらしたとします。予定全体を最終更新順で上書きすると、どちらかの編集が消えます。この同期処理は、両サービスの ID と前回同期した時点の内容を D1 に保存し、タイトルと日時を別々に比較します。"
                        : "Suppose you rename a meeting in TimeTree just as someone moves it to a later time in Google Calendar. Replacing the entire event with the latest version would discard one edit. The sync stores both service IDs and the last synced values in D1 so it can compare the title and the time independently."}
                </p>
            </section>
            <section>
                <h2 id="sync-cycle">{ja ? "1回の同期で何が起きるか" : "What happens in one sync run"}</h2>
                <TimeTreeArchitectureMap />
                <ol>
                    <li>
                        {ja
                            ? "Worker は15分ごとに起動し、通常は約3時間ごとに両側の予定を取得します。書き残しがある場合は次の15分枠で処理します。取得や変換に失敗すると、予定を書き換える前に中止します。"
                            : "A cron trigger wakes the worker every 15 minutes. It normally fetches both calendars about every three hours and handles backlogged work on the next 15-minute tick. Fetch or parse errors stop the run before it modifies any events."}
                    </li>
                    <li>
                        {ja
                            ? "予定を共通の Event 型に変換します。同期する項目はタイトル、日時、場所、メモ、繰り返しです。終日予定の終了日は、最終日の翌日として表します。"
                            : "Both lists are converted to a shared Event type with title, time, location, notes, and recurrence. An all-day event ends on the day after its last included date."}
                    </li>
                    <li>
                        {ja
                            ? "D1 に対応付け済みの予定を先に処理します。残った Google 側の新規予定を TimeTree へ写し、TimeTree 側の新規予定は過去30日・未来365日の範囲で Google へ写します。この期間は既存の組には適用しません。"
                            : "The worker handles existing D1 mappings first. It copies remaining new Google events to TimeTree and applies a 30-day lookback and 365-day lookahead to new TimeTree events copied to Google. Existing pairs stay in scope even if they move outside that window."}
                    </li>
                </ol>
                <p>
                    {ja
                        ? "Google の繰り返し予定で、特定の回だけを変更した例外はスキップし、件数を記録します。"
                        : "The worker skips and counts Google recurrence overrides that modify only one occurrence."}
                </p>
            </section>
        </>
    );
}

function Merge({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="field-changes">{ja ? "予定全体より細かく変更を見る" : "Compare changes field by field"}</h2>
                <p>
                    {ja
                        ? "同期済みの「定例 10:00」を TimeTree で「設計レビュー」に改名し、Google で11時に移します。それぞれ自分側の前回値と比べると、タイトルは TimeTree、日時は Google にだけ変更があります。"
                        : "Start with a synced event called “Weekly meeting” at 10:00. Rename it to “Design review” in TimeTree and move it to 11:00 in Google. Against their respective baselines, TimeTree has the only title change and Google has the only time change."}
                </p>
                <ExampleTable
                    caption={ja ? "図 1-1　別々の項目を編集した結果" : "Fig. 1-1  Merging edits to different fields"}
                    columns={
                        ja
                            ? ["項目", "前回", "TimeTree", "Google", "同期後"]
                            : ["Field", "Previous", "TimeTree", "Google", "Merged"]
                    }
                    rows={
                        ja
                            ? [
                                  ["タイトル", "定例", "設計レビュー", "定例", "設計レビュー"],
                                  ["開始", "10:00", "10:00", "11:00", "11:00"],
                              ]
                            : [
                                  ["Title", "Weekly meeting", "Design review", "Weekly meeting", "Design review"],
                                  ["Start", "10:00", "10:00", "11:00", "11:00"],
                              ]
                    }
                />
                <p>
                    {ja
                        ? "両側で同じ項目を変更した場合は、予定の更新時刻が新しい側を採ります。同時刻なら TimeTree が優先です。日時は開始・終了・タイムゾーン、または終日の期間をまとめて1項目として扱います。"
                        : "When both calendars change the same field, the event-level update timestamp breaks the tie. TimeTree wins if the timestamps match. The start, end, and time zone of a timed event, or the date range of an all-day event, are treated as one field."}
                </p>
            </section>
            <section>
                <h2 id="two-baselines">{ja ? "前回値を両側に持つ理由" : "Why each side has its own baseline"}</h2>
                <p>
                    {ja
                        ? "Google が値を整形して保存すると、書き込んだ内容と API が返す内容に差が出ることがあります。書き込みに成功した側は、送った値の代わりに API 応答から復元した Event を前回値として保存します。次の同期で値がそのままなら、両サービス間に表記差があっても変更扱いされません。"
                        : "Google may normalize a value when saving it. After a successful write, the sync stores the Event parsed from the API response as that side’s baseline. A later run sees the normalized value as unchanged even when the two services represent it differently."}
                </p>
                <p>
                    {ja
                        ? "どちらの項目にも変更がなければ書き込みは発生しません。一方、別の項目の変更で書き込みが発生する場合は、合成した Event を送ります。その中の未変更項目には TimeTree の値が入ります。"
                        : "Unchanged fields do not trigger a write. If a different field does trigger one, the worker sends the merged Event, which uses the TimeTree value for fields that changed on neither side."}
                </p>
            </section>
        </>
    );
}

function Recovery({ ja }: { ja: boolean }) {
    return (
        <>
            <section>
                <h2 id="deletion">
                    {ja ? "片方から消えた予定は、もう片方も消す？" : "Should deletion spread to the other calendar?"}
                </h2>
                <ExampleTable
                    caption={
                        ja ? "図 2-1　対応付け済みの予定が見つからないとき" : "Fig. 2-1  When a mapped event is missing"
                    }
                    columns={ja ? ["取得した状態", "実行すること"] : ["Fetched state", "Action"]}
                    rows={
                        ja
                            ? [
                                  ["両側にない", "D1 の対応付けを外す"],
                                  ["片側にだけあり、前回と同じ", "残った予定を削除し、対応付けを外す"],
                                  ["片側にだけあり、前回と異なる", "編集された予定を、消えた側に作り直す"],
                              ]
                            : [
                                  ["Missing on both sides", "Remove the D1 mapping"],
                                  [
                                      "Present on one side, unchanged",
                                      "Delete the remaining event and remove the mapping",
                                  ],
                                  [
                                      "Present on one side, edited",
                                      "Recreate the event on the missing side with the edited values",
                                  ],
                              ]
                    }
                />
                <p>
                    {ja
                        ? "取得結果を削除の根拠に使うため、一覧の読み込みが重要です。対応付けが5件以上あるのにどちらかの一覧が0件なら、不審な応答として書き込み前に中止します。"
                        : "Deletion depends on what the fetch returns. When there are at least five stored mappings and either event list is empty, the worker treats the result as suspicious and stops before writing."}
                </p>
            </section>
            <section>
                <h2 id="interruption">
                    {ja
                        ? "Google に作った直後に止まったら"
                        : "What if the run stops just after creating an event in Google?"}
                </h2>
                <p>
                    {ja
                        ? "Google の予定には TimeTree 側の ID を private extended property として埋め込みます。Google への作成が成功してから D1 に対応付けを保存するまでの間に中断しても、次の同期でその ID に一致する TimeTree の予定が見つかれば、作成済みの Google の予定を採用して対応付けを保存できます。"
                        : "The worker embeds the TimeTree ID in a private extended property on the Google event. If creation succeeds but the run stops before saving the D1 mapping, the next run can match that ID to the TimeTree event and adopt the existing Google event."}
                </p>
                <p>
                    {ja
                        ? "この目印が働くのは Google 側です。Google 起点で TimeTree に新規作成し、対応付けを保存する前に中断した場合、同じ仕組みで重複を防ぐ経路はありません。外部 API と D1 の書き込みにはそれぞれ独立した成功・失敗があります。"
                        : "This marker lives on the Google side. If the worker creates a new event in TimeTree and stops before saving its mapping, there is no equivalent marker to prevent a duplicate. The remote API and D1 writes succeed or fail separately."}
                </p>
                <p>
                    {ja
                        ? "通信予算が残り少なくなると、新しい予定ペアの処理に入らず、未処理があることを記録します。次回は両方の一覧を読み直し、保存済みの対応付けから再評価します。"
                        : "When the request budget runs low, the worker stops starting new items and records that work remains. The next run reads both calendars again and reevaluates them against the saved mappings."}
                </p>
            </section>
            <section>
                <h2 id="cpu-cost">
                    {ja ? "変更ゼロなのに CPU を使っていた理由" : "Why a no-change run still consumed CPU"}
                </h2>
                <p>
                    {ja
                        ? "2026年12月3日の本番計測では、起動だけの処理は約3 ms で、起動済みでも同期は65〜77 msの CPU 時間を使っていました。変更のない対応付け57件を毎回 D1 に書き戻していたためです。差分がある行だけ更新するようにした後は19〜92 ms、中央値は約36 msでした。試行ごとのばらつきが大きく、各回で速くなったとは言えません。"
                        : "In a production measurement on December 3, 2026, startup alone took about 3 ms of CPU time. Even warm runs took 65–77 ms while rewriting all 57 unchanged D1 mappings. After changing the worker to write only changed rows, runs ranged from 19 to 92 ms with a median near 36 ms. Individual runs still varied widely."}
                </p>
            </section>
        </>
    );
}

const chapters = {
    overview: {
        Component: Overview,
        headings: [
            ["one-event", "同じ打ち合わせを2人が編集する", "Two people edit the same meeting"],
            ["sync-cycle", "1回の同期で何が起きるか", "What happens in one sync run"],
        ],
    },
    "three-way-merge": {
        Component: Merge,
        headings: [
            ["field-changes", "予定全体より細かく変更を見る", "Compare changes field by field"],
            ["two-baselines", "前回値を両側に持つ理由", "Why each side has its own baseline"],
        ],
    },
    "deletions-and-retries": {
        Component: Recovery,
        headings: [
            ["deletion", "片方から消えた予定は、もう片方も消す？", "Should deletion spread to the other calendar?"],
            [
                "interruption",
                "Google に作った直後に止まったら",
                "What if the run stops just after creating an event in Google?",
            ],
            ["cpu-cost", "変更ゼロなのに CPU を使っていた理由", "Why a no-change run still consumed CPU"],
        ],
    },
};

export default function TimeTreeChapter({ chapterSlug }: { chapterSlug: string }) {
    const { locale } = useLocale();
    const book = TIMETREE_BOOKS[locale];
    const chapter = book.chapters.find(({ slug }) => slug === chapterSlug)!;
    const { Component, headings } = chapters[chapterSlug as keyof typeof chapters];
    const ja = locale === "ja";
    return (
        <BookLayout book={book} chapter={chapter} toc={headings.map(([id, jp, en]) => ({ id, title: ja ? jp : en }))}>
            <Component ja={ja} />
        </BookLayout>
    );
}
