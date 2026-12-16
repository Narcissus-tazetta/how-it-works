import { DiagArrow, DiagDefs, DiagNode, DiagramCard } from "../../components/Diagram";
import { useLocale } from "../../i18n/LocaleContext";

export function CurstyleArchitectureMap() {
    const { locale } = useLocale();
    const ja = locale === "ja";
    return (
        <DiagramCard
            id="fig-0-1"
            number={ja ? "図 0-1" : "Fig. 0-1"}
            title={ja ? "テーマから表示まで" : "From theme to display"}
            caption={
                ja
                    ? "試用とシステム表示は同じテーマ表現を使います。"
                    : "Preview and system display use the same theme model."
            }
            viewBox="0 0 680 250"
            minWidth={590}
            hasInteractiveNodes
        >
            <DiagDefs prefix="curstyle-map" />
            <DiagNode
                x={220}
                y={20}
                w={240}
                h={58}
                title="CursorTheme"
                subtitle={ja ? "画像・役割・クリック位置" : "Image, role, and click position"}
                tone="indigo"
                to="/books/curstyle/formats-and-animation"
            />
            <DiagArrow d="M 340 78 V 104 H 117 V 133" prefix="curstyle-map" tone="sky" />
            <DiagArrow d="M 340 78 V 133" prefix="curstyle-map" tone="emerald" />
            <DiagArrow d="M 340 78 V 104 H 563 V 133" prefix="curstyle-map" tone="violet" />
            <DiagNode
                x={15}
                y={135}
                w={204}
                h={62}
                title={ja ? "アプリ内の試用" : "Local tryout"}
                subtitle={ja ? "サンプル上にだけ描く" : "Draw in the sample area"}
                tone="sky"
                to="/books/curstyle/preview-and-editing"
            />
            <DiagNode
                x={238}
                y={135}
                w={204}
                h={62}
                title="WindowServer"
                subtitle={ja ? "登録して読み戻す" : "Register and read back"}
                tone="emerald"
                to="/books/curstyle/apply-and-restore"
            />
            <DiagNode
                x={461}
                y={135}
                w={204}
                h={62}
                title={ja ? "オーバーレイ" : "Overlay"}
                subtitle={ja ? "形を照合して置き換える" : "Match shape and draw"}
                tone="violet"
                to="/books/curstyle/experimental-overlay"
            />
            <DiagNode
                x={238}
                y={210}
                w={204}
                h={38}
                title={ja ? "自動再適用" : "Automatic reapply"}
                tone="amber"
                to="/books/curstyle/automatic-reapply"
            />
        </DiagramCard>
    );
}

const flows = {
    "formats-and-animation": [
        ["入力を解析", "仮想コマ列を作る", "最大24コマを選ぶ"],
        ["Decode input", "Virtual timeline", "Sample up to 24 frames"],
    ],
    "preview-and-editing": [
        ["元画像を保持", "整数倍に拡大", "1x・2x を作る"],
        ["Keep source", "Integer upscale", "Generate 1x and 2x"],
    ],
    "apply-and-restore": [
        ["適用前の状態を保存", "登録して読み戻す", "一致確認を記録"],
        ["Save previous state", "Register and read back", "Record verification"],
    ],
    "automatic-reapply": [
        ["消失を確認", "ロックして再照合", "適用して再確認"],
        ["Detect missing roles", "Lock and recheck", "Reapply and verify"],
    ],
    "experimental-overlay": [
        ["現在の形を取得", "用途を照合", "描画または退避"],
        ["Read current shape", "Identify role", "Draw or fall back"],
    ],
};

export function CurstyleChapterDiagram({ slug, number, title }: { slug: string; number: number; title: string }) {
    const { locale } = useLocale();
    if (slug === "overview") {
        return <CurstyleArchitectureMap />;
    }
    const labels = flows[slug as keyof typeof flows][locale === "ja" ? 0 : 1];
    return (
        <DiagramCard
            id={`fig-${number}-1`}
            number={`${locale === "ja" ? "図" : "Fig."} ${number}-1`}
            title={title}
            viewBox="0 0 660 95"
            minWidth={560}
        >
            <DiagDefs prefix={slug} />
            <DiagArrow d="M 205 47 H 231" prefix={slug} tone="indigo" />
            <DiagArrow d="M 425 47 H 451" prefix={slug} tone="indigo" />
            {labels.map((label, index) => (
                <DiagNode key={label} x={15 + index * 220} y={19} w={190} h={56} title={label} tone="indigo" />
            ))}
        </DiagramCard>
    );
}
