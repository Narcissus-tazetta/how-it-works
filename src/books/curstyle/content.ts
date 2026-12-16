type Translation = [ja: string, en: string];

export const sectionsByChapter: Record<string, { id: string; title: Translation; paragraphs: Translation[] }[]> = {
    overview: [
        {
            id: "three-paths",
            title: ["試用とシステム適用", "From preview to system-wide use"],
            paragraphs: [
                [
                    "テキストの上に矢印を動かすと、macOS は挿入位置を示す I ビームに切り替えます。Curstyle のテーマは、矢印・I ビーム・リンクの手など、用途ごとに画像とクリック位置を持ちます。適用中に用途を選ぶのは普段どおりアプリと OS です。Curstyle は各用途で使う画像を差し替えます。",
                    "Move an arrow over text and macOS switches to an I-beam for positioning the insertion point. A Curstyle theme supplies an image and click position for each role, such as the arrow, I-beam, and link hand. Apps and the OS still choose the role during normal use. Curstyle changes the image associated with that role.",
                ],
                [
                    "試用はアプリ内のサンプル領域で完結します。標準の適用経路は SkyLight の非公開 API を使って WindowServer にカーソルを登録します。CLI で選ぶ実験的なオーバーレイは、元カーソルの形を見て上から描きます。OS 更新の影響は経路ごとに異なります。",
                    "Tryout is confined to sample areas inside the app. The default backend registers cursors with WindowServer via private SkyLight APIs. The experimental overlay, selected through the CLI, draws a replacement based on the original cursor shape. OS updates can affect each path differently.",
                ],
            ],
        },
        {
            id: "shared-core",
            title: ["アプリを開けないときも戻せる理由", "Why restore works without opening the app"],
            paragraphs: [
                [
                    "GUI と CLI は CursorKit のライブラリ、適用記録、復元用スナップショットを共有します。メニューバーから切り替えられ、GUI が起動しない場合は CLI から保存済みの標準状態に戻せます。診断は登録状態、ポインター設定、ヘルパーの停止理由の切り分けに使います。",
                    "The GUI and CLI share CursorKit, the application journal, and the recovery snapshot. You can switch from the menu bar or restore the saved defaults from the CLI if the GUI cannot open. Diagnostics help distinguish registration state, pointer settings, and helper stop reasons.",
                ],
                [
                    "配布版では Sparkle が更新一覧を読み、公開鍵で更新を検証します。ローカルビルドには更新 URL と公開鍵を設定しないため、手元のビルドが公開版で上書きされることを防げます。",
                    "Distribution builds use Sparkle to read the update feed and verify updates using a public key. Local builds omit the feed URL and public key so they stay on the locally built version.",
                ],
            ],
        },
    ],
    "formats-and-animation": [
        {
            id: "representation",
            title: ["画素・ポイント・ホットスポット", "Pixels, points, and hotspots"],
            paragraphs: [
                [
                    "Windows の .cur / .ani は INF の割り当てとファイル名から用途を解決し、同じ用途に静止版とアニメ版があればアニメを優先します。Mousecape の .cape と Curstyle の theme.json も同じモデルに読み込みます。使用できないファイルや調整されたアニメは取り込み画面で確認できます。",
                    "The Windows importer resolves roles from INF assignments and filenames, preferring animated cursors when a role also has a static version. Mousecape .cape and Curstyle theme.json files load into the same model. The import screen shows skipped files and animation adjustments.",
                ],
                [
                    "CursorRep はポイント単位の大きさとホットスポット、倍率ごとの画像、コマ数、1コマの長さを持ちます。ホットスポットは実際にクリックする点です。1x と2x は同じ大きさで見えますが、2x は縦横に2倍の画素を使います。アニメの画像は各コマを縦に積んだストリップです。",
                    "CursorRep carries size and hotspot in points, images at different scales, frame count, and frame duration. The hotspot is the actual click point. A 2x image displays at the same logical size as 1x with twice as many pixels on each axis. An animated image stacks its frames in a vertical strip.",
                ],
            ],
        },
        {
            id: "timing",
            title: ["時間だけ展開して画像を間引く", "Sample the timeline without expanding images"],
            paragraphs: [
                [
                    "ANI や GIF のコマは異なる時間だけ表示されます。たとえば 100 ms と 200 ms の2枚なら、共通単位は 100 ms で、仮想的な列は A・B・B になります。AnimationTimeline はこの列の位置から元画像の番号を求めます。長い待ち時間のために同じ画像を何度も複製する必要がありません。",
                    "ANI and GIF frames can have different durations. For example, frames lasting 100 ms and 200 ms share a 100 ms unit and form the virtual sequence A, B, B. AnimationTimeline maps positions in this sequence back to the original images, avoiding repeated image copies for long delays.",
                ],
                [
                    "仮想的な列が24コマを超えたら等間隔に代表コマを選び、1コマの長さを調整してループ全体の時間を保ちます。見た目の動きは元データと異なることがあります。",
                    "When the virtual timeline exceeds 24 frames, the importer samples it at even intervals and adjusts the frame duration to preserve the full loop time. This can change the appearance of the motion.",
                ],
            ],
        },
    ],
    "preview-and-editing": [
        {
            id: "preview",
            title: ["ポインターの座標でテーマと役割を選ぶ", "Choosing a theme and role at the pointer"],
            paragraphs: [
                [
                    "比較表示は最大4テーマを並べ、列ごとにサイズを変えられます。ポインターの横位置で列を選び、テキストやリンク、地図などの領域で役割を変えます。地図では押している間に開いた手から握った手へ切り替えます。表示できるときは追跡ビュー内の AppKit カーソルを透明にし、サンプルのプレビュー画像をポインター座標からホットスポット分だけ引いた位置に描きます。画像が端に収まらない場合や役割の画像がない場合は AppKit のカーソルに戻ります。",
                    "The comparison surface supports up to four themes with independent sizes. It uses horizontal pointer position to choose a column, then picks a role from hit regions for text, links, and the map. Pressing on the map changes the open hand to a closed hand. When possible, the tracker uses a transparent AppKit cursor and draws the sample image at the pointer position minus its hotspot. Near the edges or when a role is missing, it uses the AppKit cursor for that role.",
                ],
                [
                    "スライダーを動かす間は試用に必要な役割だけを先に拡大します。全役割の変換は入力が止まってから別タスクで行い、結果の倍率が現在の入力と一致してから保存を許可します。",
                    "While the slider moves, only the roles used in the sample are resized immediately. A background task resizes the full theme after input settles. Saving becomes available once that result matches the current scale.",
                ],
            ],
        },
        {
            id: "scaling",
            title: ["ドット絵を42 pt からもう一度拡大する", "Resizing pixel art again after saving at 42 pt"],
            paragraphs: [
                [
                    "半透明画素が少なく色数の少ない画像は、拡大時に最近傍で整数倍にしてから高品質補間で目標サイズまで縮めます。1x と2x を用意するため、Retina で 1x の焼き込み画像がさらに引き伸ばされるのを避けられます。",
                    "For images with few colors and little translucency, upscaling uses an integer nearest-neighbor step followed by a high-quality reduction to the target size. Generating both 1x and 2x representations avoids stretching the baked 1x image again on Retina displays.",
                ],
                [
                    "42 pt に保存したときの半透明な境界を次回の入力にすると、輪郭はさらににじみます。最初の変更時に元画像を source として残し、次のリサイズもそこから作ります。source は theme.json から参照できますが、WindowServer から読み戻す画像の比較用ハッシュには含めません。",
                    "If a second resize starts with the partially transparent edges saved at 42 pt, the outline softens again. Curstyle keeps the original image as source on the first resize and starts subsequent resizes from it. The theme manifest can reference the source, while the hash checked against WindowServer excludes it.",
                ],
            ],
        },
        {
            id: "undo",
            title: ["ライブラリの編集履歴と適用中の状態", "Library edit history and the applied theme"],
            paragraphs: [
                [
                    "ライブラリ内の別テーマや GIF / PNG から役割を差し替え、足りない役割も追加できます。ホットスポットとアニメの速さも編集できます。保存時は編集前のテーマを .undo に入れ、履歴ごとステージング用ディレクトリで組み立てて置換します。取り消しは最新の保存1回分を戻し、再起動しても履歴が残ります。システムへの反映は改めて適用した時点です。",
                    "Replace or add a role using another library theme or a GIF or PNG. You can also edit the hotspot and animation speed. On save, the library stages the replacement directory with prior versions in .undo. Undo restores one saved edit at a time and survives a restart. Applying the theme is a separate action.",
                ],
            ],
        },
    ],
    "apply-and-restore": [
        {
            id: "transaction",
            title: ["最初の書き込みより先に残すもの", "What gets saved before the first write"],
            paragraphs: [
                [
                    "標準バックエンドは、用途を WindowServer 側の登録名に解決し、復元に使う画像や未登録状態を記録します。現在のテーマの写しと、変更対象の期待ハッシュを含む applying ジャーナルを先に保存します。切り替え前のテーマが触った名前も含めるため、途中でアプリが落ちても復元対象が分かります。",
                    "The default backend resolves theme roles to WindowServer registration names and records images or unregistered states for recovery. It saves a copy of the theme and writes an applying journal with the expected hashes before registering any cursor. The journal includes names touched by the previous theme so recovery can identify them after a crash.",
                ],
                [
                    "登録は名前ごとに読み戻し、画像・サイズ・ホットスポットなどのハッシュを照合します。テーマ切り替えで使わなくなった名前も標準へ戻し、復元できなかった名前は結果に残します。途中の登録や照合で失敗すれば今回分と前回分をまとめて復元し、復元が成功した場合はジャーナルを clean にします。",
                    "Each registration is read back and its hash checked, including the image, size, and hotspot. Roles left behind by a theme switch are restored, and failed restorations are reported. A write or verification failure rolls back both the current and previous changes. When rollback succeeds, the journal becomes clean.",
                ],
                [
                    "スナップショットを更新しても、前回の期待ハッシュと一致する登録はテーマの画像なので、保存済みの標準を維持します。適用が中断していた場合やポインター色がカスタマイズされている場合は、標準を誤って上書きするおそれがあるため更新を止めます。",
                    "When refreshing the snapshot, any registration that matches the journal still belongs to the previous theme, so the saved default is kept. An interrupted apply or customized pointer colors prevent snapshot refresh because the current image could be mistaken for a default.",
                ],
                [
                    "登録先には似た名前が並びます。たとえば矢印は ArrowS、I ビームは IBeamS、リンクの手は cursor.13 に対応します。macOS 27.2 では Arrow や IBeam に登録しても表示に効かず、読み戻すと ArrowS や IBeamS の内容が返ったため、Curstyle は表示に効く名前を登録先にします。",
                    "Registration names can look deceptively similar. The arrow maps to ArrowS, the I-beam to IBeamS, and the link hand to cursor.13. On the tested macOS 27.2, writing to Arrow or IBeam did not affect what was displayed, while reading those names returned ArrowS or IBeamS. Curstyle targets the names that affect the display.",
                ],
            ],
        },
        {
            id: "defaults",
            title: ["未登録だった役割も元に戻す", "Restoring a role that began unregistered"],
            paragraphs: [
                [
                    "元画像があった名前には保存画像を戻します。元が未登録の名前はその状態も記録しており、復元時に削除できます。CoreCursor の名前では、削除だけだと登録名を覚えているアプリで指差しが矢印に戻るため、HIServices で標準画像を明示的に登録し直します。復元結果は読み戻して確認します。スナップショットがない場合は CLI に OS の標準へ戻す別経路があります。",
                    "Names that had images can be restored from the snapshot. The snapshot also records names that started unregistered, which recovery can remove. For CoreCursor names, removing the registration alone can leave apps that cached the name showing an arrow in place of a pointing hand. Recovery explicitly registers the default through HIServices and verifies the result by reading it back. The CLI has a separate system reset path for cases where the snapshot is unavailable.",
                ],
            ],
        },
    ],
    "automatic-reapply": [
        {
            id: "triggers",
            title: ["登録が消えたときだけ入れ直す", "Reapply after a registration changes"],
            paragraphs: [
                [
                    "ログイン時に起動するユーザー側ヘルパーが、セッション・ディスプレイ・ポインター設定の変化を確認のきっかけにします。applied の期待ハッシュと現在の登録を比べ、差がある場合は適用時のテーマの写しを使います。applying のままなら、確認できなかった適用を繰り返さず、手動の復元を案内します。",
                    "A per-user helper starts at login and checks on session, display, and pointer preference changes. It compares the current registrations with the applied journal and uses the saved copy of the theme when a registration has changed. If the journal is still applying, it directs the user to manual recovery.",
                ],
                [
                    "手動で標準に戻す操作と再適用が競合することがあります。ヘルパーはロック取得後にジャーナルの変更トークンを確認し、調べたときから変わっていたら再評価を予約して終了します。",
                    "Manual restore can race with automatic reapplication. After taking the lock, the helper checks the journal's change token. If it changed since the initial check, the helper schedules a fresh evaluation and exits.",
                ],
            ],
        },
        {
            id: "stop",
            title: ["繰り返しの失敗を見える形で止める", "Stop repeated failures and surface the reason"],
            paragraphs: [
                [
                    "ポインター色が変更されていると再適用を見合わせます。原因不明の再適用は直前10分に3回、全体では直前1時間に20回に達すると次の再適用を停止します。テーマの写しがジャーナルと食い違う場合も停止し、理由を記録して通知します。成功後も5秒と30秒を目安に登録を確認します。設定から出せる診断で停止理由を確認でき、利用者の再適用・復元や CLI の明示的な再開で停止状態を解除できます。",
                    "The helper skips reapplication while pointer colors are customized. It stops the next attempt after three unexplained reapplications in the preceding 10 minutes or 20 total in the preceding hour. A mismatch between the saved theme and journal also stops reapplication. The helper records and reports the reason, and schedules verification after 5 and 30 seconds on success. The exported diagnostics show why it stopped. A manual apply or restore, or an explicit CLI resume, can clear the stopped state.",
                ],
            ],
        },
    ],
    "experimental-overlay": [
        {
            id: "matching",
            title: ["位置と形状を別々に追う", "Track position and shape independently"],
            paragraphs: [
                [
                    "オーバーレイはヘルパーが描画します。標準カーソルの画像を登録済み画像、スナップショット、AppKit から集めて照合表を作り、現在の形から役割を推定します。対応する画像が描ける間は元ポインターを隠し、ホットスポットをポインター座標に合わせます。複数の役割が同じ標準画像を使う場合は、候補のすべてに同じ置き換え画像があるときだけ描きます。判定できない形や描けない状態では標準表示へ戻します。",
                    "The helper renders the overlay. It builds a lookup table of default shapes from registered images, snapshots, and AppKit, then uses the current shape to infer the role. When it can render a replacement, it hides the native cursor and aligns the new hotspot with the pointer. When several roles share a native shape, the renderer requires all candidates to agree on the replacement. Unknown shapes or unavailable rendering fall back to native display.",
                ],
                [
                    "この経路は自動で切り替わりません。CLI で明示的に選び、バックグラウンドヘルパーを有効にして使います。ポインター色をカスタマイズしている間は適用を見合わせます。",
                    "The overlay is selected explicitly through the CLI and requires an enabled background helper. It also refuses to apply while pointer colors are customized.",
                ],
            ],
        },
        {
            id: "rendering",
            title: ["マウスのイベント頻度と描画頻度を切り離す", "Decoupling mouse events from rendering"],
            paragraphs: [
                [
                    "高頻度のマウス移動のたびに常駐プロセスを起こすと CPU 使用率が増えます。描画側が表示周期に合わせて位置を取得し、停止中は更新を間引きます。終了時は隠した回数を解消して標準表示に戻します。表示を戻せない場合はヘルパーを終了し、WindowServer がそのプロセスの非表示状態を解放する経路に委ねます。",
                    "Waking a background process for every movement event can become CPU-intensive. The renderer samples position at display cadence and reduces updates when the pointer is idle. On shutdown it releases its cursor hides. If visibility cannot be restored, the helper exits so WindowServer can release the process's hide state.",
                ],
            ],
        },
    ],
};
