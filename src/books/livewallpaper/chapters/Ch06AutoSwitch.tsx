import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { DiagArrow, DiagDefs, DiagGroup, DiagNode, DiagramCard } from "../../../components/Diagram";
import { findBook, findChapter } from "../../../content/books";

export const CH06_TOC: ChapterTocItem[] = [
    { id: "schedule-engine", title: "1. 13種のトリガーと「境界越えだけ適用」ルール" },
    { id: "solar-calculation", title: "2. 天気や太陽の動き（日の出・日の入り）を自前で計算する" },
    { id: "focus-mode-db", title: "3. macOS 集中モードの監視（なぜ DB 直読みになったのか）" },
];

export function Ch06AutoSwitch() {
    const book = findBook("livewallpaper")!;
    const chapter = findChapter("livewallpaper", "auto-switch")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH06_TOC}>
            <section>
                <h2 id="schedule-engine">1. 13種のトリガーと「境界越えだけ適用」ルール</h2>
                <IntuitionBox>
                    <p>
                        「朝は明るい壁紙、夜はダークモードと暗い壁紙、集中モードの『仕事』がオンになったら落ち着いた壁紙に変えたい」。
                        こうした自動切替を素朴に「1分おきにいまの時間と一致する壁紙をセットする」と書くと、{" "}
                        <strong>「昼休みに気分で手動変更した壁紙が、1分後にスケジュールに上書きされて元に戻る」</strong>
                        というストレスが発生します。LiveWallpaper
                        は「条件の境界を跨いだ瞬間だけ適用する」状態遷移方式でこれを解決しています。
                    </p>
                </IntuitionBox>

                <p>
                    しかも、スケジュール・ダークモード簡易設定・天気・集中モードのすべてを別々の処理にせず、たった1つの評価エンジン{" "}
                    <CodeBadge>evaluateSchedule(trigger:)</CodeBadge> に集約しています。
                </p>

                <DiagramCard
                    id="fig-6-1"
                    number="図 6-1"
                    title="13種の変化トリガーから各スコープへ壁紙を反映する評価エンジン"
                    caption="どのきっかけで呼ばれても同じ評価ルートを通り、「今マッチする最優先ルール」が前回の適用ルールと変わった瞬間だけ上書きします。"
                    viewBox="0 0 900 320"
                    minWidth={720}
                >
                    <DiagDefs prefix="ch6e" />
                    <DiagGroup x={20} y={24} w={250} h={272} label="13種のトリガー" tone="amber" />
                    <DiagNode
                        x={38}
                        y={54}
                        w={214}
                        h={54}
                        title="時間・外観・天気"
                        subtitle="timerTick / appearance / weather"
                        tone="amber"
                    />
                    <DiagNode
                        x={38}
                        y={118}
                        w={214}
                        h={54}
                        title="システムイベント"
                        subtitle="wake / unlock / space / display"
                        tone="sky"
                    />
                    <DiagNode
                        x={38}
                        y={182}
                        w={214}
                        h={54}
                        title="集中モード & 復帰"
                        subtitle="focusFilterChanged / deepResume"
                        tone="violet"
                    />
                    <DiagNode
                        x={38}
                        y={244}
                        w={214}
                        h={40}
                        title="ルール編集・起動時"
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
                        subtitle="再入防止 (isEvaluatingSchedule)"
                        lines={[
                            "1. 各スコープを順番に評価",
                            "   (共有 / モニター別 / Space別)",
                            "2. 集中モードルールを最優先",
                            "3. 曜日・時刻(太陽)・外観・天気",
                            "   が全一致する先頭ルールを採用",
                            "4. 前回適用したルールIDと比較",
                        ]}
                        tone="indigo"
                    />

                    <DiagArrow
                        d="M 575 110 L 634 86"
                        tone="emerald"
                        prefix="ch6e"
                        label="境界を跨いだ！"
                        labelX={606}
                        labelY={78}
                    />
                    <DiagArrow
                        d="M 575 190 L 634 214"
                        tone="slate"
                        prefix="ch6e"
                        dashed
                        label="同じルールのまま"
                        labelX={606}
                        labelY={220}
                    />

                    <DiagNode
                        x={636}
                        y={44}
                        w={244}
                        h={94}
                        title="壁紙を切り替え & 記録"
                        subtitle="selectRegisteredVideo 等"
                        lines={["どのルールが権限を持つか記録", "(ルール消滅時は固定を解放)"]}
                        tone="emerald"
                    />
                    <DiagNode
                        x={636}
                        y={170}
                        w={244}
                        h={94}
                        title="何もしない（手動選択を尊重）"
                        subtitle="境界越えまで上書きしない"
                        lines={["ユーザーが手動で変えた壁紙が", "1分後に戻されるのを防ぐ"]}
                        tone="slate"
                    />
                </DiagramCard>

                <AnnotatedCode
                    file="Sources/LiveWallpaper/Core/Models/WallpaperModel+Schedule.swift"
                    title="集中モード優先 + 先勝ち (first-match-wins) の純粋マッチング"
                    kindLabel="実コード抜粋"
                    code={`// 集中モードは「今ユーザーが切り替えた」明示操作なので常に最優先
if focusFilterEnabled,
   let focusRule = rules.first(where: { $0.origin == .focusFilter && matches($0) })
{
    return focusRule
}
// 通常スケジュールは配列の上から最初に一致した1件だけを採用
return rules.first { $0.origin != .focusFilter && matches($0) }`}
                    annotations={[
                        {
                            label: "2〜6行目 (集中モード優先)",
                            text: "集中モードのルールが有効で条件に一致していれば、他の曜日・時間帯スケジュールより常に優先して選ばれます。",
                        },
                        {
                            label: "再入防止と解放の仕組み",
                            text: "壁紙の切替処理自体が別の通知経由で評価エンジンを呼び戻すことがあるため、isEvaluatingSchedule フラグで二重実行を弾きます。またルールが全削除されたときも「過去の適用先」を評価対象に残し、古い固定設定が張り付かないよう解放します。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="solar-calculation">2. 天気や太陽の動き（日の出・日の入り）を自前で計算する</h2>
                <p>
                    「登録した街（例: 東京の緯度・経度）と今日の日付から、今日の日の入り 16:30
                    を算出して夜の壁紙へ切り替える」といった機能は、
                    毎日インターネットへ太陽時刻を問い合わせなくても、地球の公転軌道から数学的に計算できます。
                </p>
                <p>
                    <CodeBadge>SolarDay.swift</CodeBadge> では、アメリカ海洋大気庁（NOAA）の太陽位置計算式をそのまま
                    Swift で実装しています。 まず日付と時刻を連続した通算日数で表す<strong>ユリウス日</strong>
                    へ直し、太陽の位置と均時差（日時計と平均時刻のズレ）を経て、 高緯度地域で太陽が沈まない「白夜（
                    <CodeBadge>polarDay</CodeBadge>）」や昇らない「極夜（<CodeBadge>polarNight</CodeBadge>
                    ）」まで破綻なく処理しています。
                </p>

                <DiagramCard
                    id="fig-6-2"
                    number="図 6-2"
                    title="NOAA 太陽計算アルゴリズムによる日の出・日の入り算出フロー"
                    caption="±72°の緯度で約1分の精度があり、オフラインでも即座に計算できます。"
                    viewBox="0 0 880 215"
                    minWidth={680}
                >
                    <DiagDefs prefix="ch6s" />
                    <DiagNode
                        x={20}
                        y={52}
                        w={165}
                        h={96}
                        title="1. 街と日付を入力"
                        subtitle="SolarLocation"
                        lines={["例: 東京の緯度経度", "通算日数(ユリウス日)へ"]}
                        tone="slate"
                    />
                    <DiagArrow d="M 185 100 L 214 100" tone="amber" prefix="ch6s" />

                    <DiagNode
                        x={216}
                        y={52}
                        w={175}
                        h={96}
                        title="2. 太陽の赤緯と均時差"
                        subtitle="軌道計算 (NOAA式)"
                        lines={["地球の傾きと楕円軌道", "から太陽の高さを導出"]}
                        tone="amber"
                    />
                    <DiagArrow d="M 391 100 L 420 100" tone="amber" prefix="ch6s" />

                    <DiagNode
                        x={422}
                        y={52}
                        w={195}
                        h={96}
                        title="3. 伏角 90.833° の時角"
                        subtitle="大気屈折(34′)+太陽半径(16′)"
                        lines={["太陽の上端が地平線に", "触れる瞬間 (例 16:30)"]}
                        tone="sky"
                    />
                    <DiagArrow d="M 617 100 L 648 66" tone="emerald" prefix="ch6s" />
                    <DiagArrow d="M 617 100 L 648 136" tone="violet" prefix="ch6s" />

                    <DiagNode
                        x={650}
                        y={24}
                        w={210}
                        h={68}
                        title="通常の1日 (.normal)"
                        subtitle="日の出・日の入り時刻を返す"
                        tone="emerald"
                    />
                    <DiagNode
                        x={650}
                        y={108}
                        w={210}
                        h={76}
                        title="白夜 / 極夜 (範囲外)"
                        subtitle="< -1: .polarDay / > 1: .polarNight"
                        tone="violet"
                    />
                </DiagramCard>

                <h3>天気ルール: MET Norway API と条件付きキャッシュ</h3>
                <p>
                    一方、雨や雪の日に壁紙を変える<strong>天気ルール</strong>はオフライン計算ができないため、
                    天気ルールが有効な間だけ <CodeBadge>ScheduleWeather.swift</CodeBadge> がノルウェー気象研究所（MET
                    Norway）の公開 API（<CodeBadge>api.met.no/weatherapi/locationforecast/2.0/compact</CodeBadge>）から
                    登録都市（Apple のジオコーディングで座標化した緯度・経度）の1時間ごとの予報を取得します。
                </p>
                <p>
                    毎回フルデータを落とし直さないよう、レスポンスの <CodeBadge>Last-Modified</CodeBadge> と{" "}
                    <CodeBadge>Expires</CodeBadge> を保持し、次回更新時は <CodeBadge>If-Modified-Since</CodeBadge>{" "}
                    ヘッダを付けて問い合わせます。変更がなければ <strong>HTTP 304</strong>{" "}
                    が返って前回のキャッシュを再利用するため、通信量もサーバー負荷も最小限です。 取得した{" "}
                    <CodeBadge>symbol_code</CodeBadge> は最終的に<strong>晴れ・曇り・霧・雨・雪・雷</strong>
                    の6分類へまとめられ、評価エンジンへ渡されます。
                </p>
            </section>

            <section>
                <h2 id="focus-mode-db">3. macOS 集中モードの監視（なぜ DB 直読みになったのか）</h2>
                <p>
                    実は開発当初、Apple 公式の Focus Filter（<CodeBadge>SetFocusFilterIntent</CodeBadge>
                    ）を使って集中モードと連携する実装が試されました。 ところが、
                    <strong>
                        Developer ID（有料の Apple 開発者チーム署名）を持たないビルドでは、macOS のシステムデーモン（
                        <code>linkd</code>）が実行接続を拒否し、さらに最適化で型が消えてしまう
                    </strong>
                    ことが判明して撤去されました。
                </p>
                <p>
                    そこで現在の <CodeBadge>FocusModeStore.swift</CodeBadge> では、macOS
                    の通知センターが集中モード一覧と現在の状態を書いているローカル設定ファイル（
                    <CodeBadge>~/Library/DoNotDisturb/DB</CodeBadge>
                    ）を直接読み取ります。このファイルはOSが中身を書き換えるとき、 同じファイルへ追記するのではなく
                    <strong>別ファイルを作って丸ごと入れ替える（アトミック置換）</strong>
                    ため、ファイル単体ではなく親フォルダ自体を監視して変化を拾います。
                </p>

                <DiagramCard
                    id="fig-6-3"
                    number="図 6-3"
                    title="FocusModeMonitor による集中モード DB 監視の仕組み"
                    caption="同じ名前でもファイル本体が丸ごと入れ替わる（アトミック置換）ため、親フォルダを見張って即座に読み直し、時刻トリガー用の1分タイマーと併用します。"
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
                        lines={["手動でオンにされた集中モード"]}
                        tone="violet"
                    />
                    <DiagNode
                        x={40}
                        y={136}
                        w={240}
                        h={74}
                        title="ModeConfigurations.json"
                        subtitle="modeConfigurations + triggers"
                        lines={["全モード一覧と時刻スケジュール"]}
                        tone="amber"
                    />

                    <DiagArrow
                        d="M 280 124 L 348 124"
                        tone="sky"
                        prefix="ch6f"
                        label="親フォルダ監視"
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
                            "1. フルディスクアクセス権限を確認",
                            "   (未許可なら .denied で安全待機)",
                            "2. 手動オン (Assertions) を優先",
                            "3. なければ時刻トリガー (22時〜7時",
                            "   など日跨ぎ区間も対応) を判定",
                        ]}
                        tone="sky"
                    />

                    <DiagArrow d="M 590 124 L 640 124" tone="emerald" prefix="ch6f" />

                    <DiagNode
                        x={642}
                        y={62}
                        w={218}
                        h={126}
                        title="スケジュールへ合流"
                        subtitle="trigger: .focusFilterChanged"
                        lines={[
                            "全キーを optional 扱いにして",
                            "将来の OS で JSON 形が少し",
                            "変わっても絶対にクラッシュしない",
                        ]}
                        tone="emerald"
                    />
                </DiagramCard>

                <Callout variant="pitfall" title="時刻トリガー判定で踏んだ「辞書走査順」の罠">
                    <p>
                        Swift の辞書（<CodeBadge>Dictionary</CodeBadge>
                        ）はプログラムを起動するたびに要素の並び順がランダムに変わります。
                        そのため複数の集中モードが同じ時間帯に重なっていた場合、そのままループで探すと
                        <strong>アプリを再起動するたびに選ばれる集中モードが変わる</strong>バグが起きます。
                        <CodeBadge>FocusModeDBParser</CodeBadge> では{" "}
                        <CodeBadge>.sorted(by: &#123; $0.key &lt; $1.key &#125;)</CodeBadge>{" "}
                        で必ずキー順に並べてから判定することで、毎回同じ結果になるよう固定しています。
                    </p>
                </Callout>
            </section>
        </BookLayout>
    );
}
