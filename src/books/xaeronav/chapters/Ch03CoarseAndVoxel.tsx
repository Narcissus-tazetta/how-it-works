import { Link } from "react-router-dom";
import { AnnotatedCode } from "../../../components/AnnotatedCode";
import { BookLayout, type ChapterTocItem } from "../../../components/BookLayout";
import { CodeBadge } from "../../../components/CodeBadge";
import { Callout, IntuitionBox } from "../../../components/DepthBlock";
import { findBook, findChapter } from "../../../content/books";
import {
    GuideSelectionDiagram,
    NetherVoxelDiagram,
    ThreeLayerHierarchyDiagram,
} from "../diagrams/CoarseAndVoxelDiagrams";

export const CH03_TOC: ChapterTocItem[] = [
    { id: "three-layers", title: "窓の外を読む: 層1 粗いルートと層2 廊下の精緻化" },
    { id: "soft-waypoints", title: "中間目標は「踏む点」ではなく「向かう方角」" },
    { id: "nether-voxel", title: "ネザー専用 3D 粗層（4×4×4 ボクセル格子）" },
    { id: "nether-prefetch", title: "ネザーを先に生成して読む: 先行生成と窓の縁での打ち切り" },
    { id: "guide-routing", title: "次元と状態に応じたガイド・重みの切替ルール" },
];

export function Ch03CoarseAndVoxel() {
    const book = findBook("xaeronav")!;
    const chapter = findChapter("xaeronav", "coarse-and-voxel")!;

    return (
        <BookLayout book={book} chapter={chapter} toc={CH03_TOC}>
            <section>
                <h2 id="three-layers">窓の外を読む: 層1 粗いルートと層2 廊下の精緻化</h2>
                <IntuitionBox>
                    <p>
                        描画距離の外はクライアントから実ブロックが読めません。そこで XaeroNav は Xaero's World Map
                        が保存している 地図データから「1 チャンク = 1
                        セル」の粗い地図を作り、数千ブロック先の海や溶岩湖をどちら回りで避けるかを先に決めます。
                    </p>
                </IntuitionBox>

                <ThreeLayerHierarchyDiagram />

                <ul>
                    <li>
                        <strong>
                            層1: 粗いルート (<CodeBadge>CoarseRouter</CodeBadge> / <CodeBadge>CoarseMap</CodeBadge>):
                        </strong>{" "}
                        1 チャンク = 1 セルで地形種別と高さを持ち、複数床がある次元では 1 セルに最大 6
                        枚の床を区別します （状態は <CodeBadge>(chunkX, chunkZ, floor)</CodeBadge>）。
                        未訪問のチャンクは「通行不能」にせず<strong>既知の陸の 1.6 倍のコスト</strong>に置くことで、
                        未踏地を挟む目的地にも道を出しつつ、安全な既知の迂回路があればそちらを優先します。
                    </li>
                    <li>
                        <strong>
                            層2: 廊下の精緻化 (<CodeBadge>CorridorLegSolver</CodeBadge>):
                        </strong>{" "}
                        層1が出した 4 チャンク（64 ブロック）ごとの各区間を ±48 ブロックの廊下に切り出し、 Xaero
                        のブロック単位の地表データで 24 ブロック間隔の中間目標へ滑らかにします。
                    </li>
                </ul>
            </section>

            <section>
                <h2 id="soft-waypoints">中間目標は「踏む点」ではなく「向かう方角」</h2>
                <p>
                    航法グラフがまだ組み上がっていない間、詳細 A* は層1・層2の中間目標を狙って走ります。
                    このとき中間目標の座標へぴったり到達させようとすると、セルの代表点へ寄るだけの無駄な遠回りや、
                    代表点が木の中・崖の中だったときの失敗が起きます。
                </p>

                <Callout variant="note" title="ゴール半径の使い分け">
                    <p>
                        層1・層2の中間目標は<strong>半径 6 ブロック</strong>、直線上の補間点は
                        <strong>半径 16 ブロック</strong>の領域として扱い、 高さ条件も大きく緩めます。座標そのもの（半径
                        0）を厳密に狙うのは、ユーザーが指定した最終目的地だけです。
                    </p>
                </Callout>

                <p>
                    また、航法グラフが完成して最終目的地を直接狙えるようになっても、窓の外を読む処理は裏で動き続けます。
                    層1は Xaero 地図上の点線表示と HUD
                    の所要時間見積もり（およびトロッコ路線学習済み時の窓外推定）を担い、
                    通常の現世では航法グラフの「窓の縁」に置く外の推定として、ブロック解像度の Xaero
                    地表データ上で目的地から逆向き Dijkstra を解く <CodeBadge>SurfaceCostToGo</CodeBadge>（最大 2,048
                    ブロック範囲）を使います。 チャンク平均の層1から地表解像度へ切り替えたことで、保存ワールド長距離 24
                    本（500〜1,200 ブロック）の最適経路比は <strong>1.117 → 1.040 倍</strong>（最悪 1.266 → 1.124
                    倍）まで縮みました。
                </p>
            </section>

            <section>
                <h2 id="nether-voxel">ネザー専用 3D 粗層（4×4×4 ボクセル格子）</h2>
                <p>
                    ネザーのように天井と洞窟が縦に重なる次元では、地表データを使う層2やチャンク単位の層1だけでは、
                    「上層のトンネル」と「下層の溶岩湖の岸」を正しく分離できません。
                    そこでネザー（天井のある次元）だけは、Xaero の洞窟レイヤーから{" "}
                    <strong>4 ブロック角の 3 次元格子</strong>（<CodeBadge>VoxelTerrain</CodeBadge>）を組み、
                    目的地から逆向きに残りコスト（<CodeBadge>VoxelCostToGo</CodeBadge>）を計算します。
                </p>

                <NetherVoxelDiagram />

                <AnnotatedCode
                    file="src/main/java/net/prason/xaeronav/client/NavGraphGuide.java"
                    title="ネザー 3D 粗層の扱いと窓の縁倍率（VOXEL_FAR_SCALE = 1.0）"
                    kindLabel="構造イメージ（擬似コード）"
                    code={`// 1. 記録された Xaero 洞窟スライスから 4×4×4 ボクセルを生成
//    既知の床 = 立てる / スライス外の未知空間 = 空洞かもしれない（通行可）
//    ※ 未知を壁にすると、地図の無い迂回路ごと消えてしまう

// 2. 航法グラフの「窓の縁」へ渡す倍率（VOXEL_FAR_SCALE）
//    かつて床の接続を入れる前は真値の約 0.77 倍に縮んだため 1.3 倍していたが、
//    VoxelTerrain#connectFloors 導入後は 1.3 倍だと過大評価（1.29 倍へ悪化）するため 1.0 倍に統一
double farEstimate = voxelCostToGo.ticks(x, y, z) * VOXEL_FAR_SCALE; // 1.0

// 3. 構築に最大 ~1 秒かかるため、再構築条件を絞る
//    目的地変更 / 箱から出かかった / 128 ブロック歩いた / 探索が進めなかった`}
                    annotations={[
                        {
                            label: "2〜3行目 (未知を壁にしない)",
                            text: "Xaero の洞窟レイヤーはプレイヤーが通った高さ付近しか記録されません。記録外を壁とみなすと、すぐ横に開いている未踏の通路へ一切進めなくなってしまいます。",
                        },
                        {
                            label: "5〜8行目 (1.3 → 1.0 への変更)",
                            text: "床のつながりを入れる前は壁や崖を疾走扱いで過小評価していたため 1.3 倍の補正が必要でした。接続導入後は 1.15 倍でも溶岩の海で窓の端を無理に登る悪化が出たため、実測で 1.0 倍に戻しています。",
                        },
                    ]}
                />
            </section>

            <section>
                <h2 id="nether-prefetch">ネザーを先に生成して読む: 先行生成と窓の縁での打ち切り</h2>
                <p>
                    初めて通るネザーでは、窓の外の推定が Xaero
                    地図（歩いた高さ帯の薄い記録）しか頼れず、出口の選び違いが
                    遠回りの大半を生みます。シングルプレイ（LAN 公開中のホストを含む）では統合サーバーがあるので、
                    <CodeBadge>NetherPrefetch</CodeBadge> が目的地の方向のチャンクを先に生成させ、その床を 3D
                    粗層へ渡します。 マルチのゲストには統合サーバーが無いため何もせず、従来どおりに動きます。
                </p>
                <ul>
                    <li>
                        <strong>頼み方</strong>: 半径 0 の自前の札で <code>FULL</code>{" "}
                        まで進め、届いたら床を抜いて札を外します。 四角の中心はプレイヤーから目的地へ 512
                        ブロック寄せ、同時に頼むのは最大 64 枚、30 秒届かなければ諦めます。
                        札を外したチャンクはサーバーが保存するため、ワールドは 1 チャンク約 11KB ずつ増えます。
                    </li>
                    <li>
                        <strong>最初の計画だけ待つ</strong>:
                        生成前の推定だと、目的地と逆向きの出口を選ぶことがあります。窓のガイドを下った
                        出口で目的地への水平距離が 5% も縮まないなら、出口の帯に近い 50
                        チャンクを先に生成し、粗層と航法グラフを組み直してから探索を始めます （最長 12 秒）。
                    </li>
                    <li>
                        <strong>窓の縁で打ち切る</strong>: 先行生成中のネザー探索は <CodeBadge>WindowEdge</CodeBadge>{" "}
                        の帯の床に立った時点で
                        <code>REACHED_EDGE</code>{" "}
                        として終えます。窓の中の道はガイドが知っているので、縁まで解けば十分で、続きは次の窓で継ぎ足します。
                        <code>complete()</code> は偽の部分経路ですが、<CodeBadge>Extend</CodeBadge>{" "}
                        は継ぎ足せる終わり方として扱います。
                    </li>
                    <li>
                        <strong>差分を覚える</strong>: 窓の値そのもの（<code>ABSOLUTE</code>
                        ）を下限に残すと、目的地の周りが未生成だった早い窓の
                        過大な値が、生成された後も遠回りの出口を選ばせます。先行生成中は{" "}
                        <CodeBadge>LearnedFar</CodeBadge> を<code>RESIDUAL</code> モードにして推定との差を覚え、3D
                        粗層には 1.1 倍（<code>PREFETCH_VOXEL_FAR_SCALE</code>）を掛けます。
                    </li>
                </ul>
                <Callout variant="measurement" title="先行生成の効果と設定（bench の値）">
                    <p>
                        <code>RandomSweepBenchTest</code>（4 種 48 本）で、地形を粗層に入れると最悪の真値比が約 1.2 から
                        1.1 未満になりました。 1.15 倍は 1 本が 1.1
                        倍を超え、差分を覚えずに倍率だけ上げても出口は変わりませんでした。 設定{" "}
                        <code>netherPrefetchEnabled</code>{" "}
                        は既定で有効で、無効にすると地図と読み込み済みの範囲だけで見積もります。
                        生成したチャンクはワールドに保存され、未踏のネザーでは最初に約 45MB、1,000 ブロック進むごとに約
                        45MB 増えます。
                    </p>
                </Callout>
            </section>

            <section>
                <h2 id="guide-routing">次元と状態に応じたガイド・重みの切替ルール</h2>
                <p>
                    詳細 A*
                    が「どこを狙い、どのガイドを、重みいくつで使うか」は、航法グラフの完成状態と次元によって下の図のように切り替わります。
                </p>

                <GuideSelectionDiagram />

                <Callout variant="pitfall" title="ネザーで 3D 粗層を待ってから航法グラフを使う理由">
                    <p>
                        ネザーで 3D
                        粗層がまだ無いまま航法グラフを起動すると、窓の縁に置ける外の推定が「直線距離」だけになってしまいます。
                        立体迷路のネザーで直線距離を縁に置くと、3D 粗層単体で走ったときより経路が悪化するため、
                        ネザーだけは 3D 粗層が組み上がるまで航法グラフを使わない契約にしています。
                    </p>
                </Callout>

                <p>
                    次の{" "}
                    <Link
                        to="/books/xaeronav/streaming-lifecycle"
                        className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        第4章（歩きながら経路を育てる — 非同期所有権とライフサイクル）
                    </Link>{" "}
                    では、これらの探索をメインスレッドを止めずに動かし続け、歩きながら経路を継ぎ足し・修復・見直しする仕組みを追います。
                </p>
            </section>
        </BookLayout>
    );
}
