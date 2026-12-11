# How It Works

自作プロジェクト（LiveWallpaper 等）の裏側と設計思想を、GitDiagram 風の全体アーキテクチャマップ・構造図解・噛み砕き注釈付きコードを用いた Zenn Book 形式で解説するサイトです。

## 技術スタック

- React 19 + TypeScript (`strict: true`)
- Vite + Tailwind CSS v4
- Bun / oxlint / oxfmt

## 開発コマンド

```bash
bun install
bun run dev
```

| コマンド               | 説明                   |
| ---------------------- | ---------------------- |
| `bun run dev`          | 開発サーバー起動       |
| `bun run build`        | 本番ビルド (`dist/`)   |
| `bun run preview`      | ビルド結果のプレビュー |
| `bun run tsc`          | 型チェック             |
| `bun run lint`         | oxlint                 |
| `bun run format`       | oxfmt 整形             |
| `bun run format:check` | 整形チェック           |

公開時のベースパスを変更したい場合は環境変数 `VITE_BASE_PATH` を指定してビルドします（既定は `/`）。

## 新しいプロジェクト Book を追加する手順

1. `src/books/<slug>/` ディレクトリを作成し、全体アーキテクチャ図（`diagrams/`）・各章コンポーネント（`chapters/`）・章レジストリ（`index.ts`）を配置する。
2. `src/content/books.ts` の `BOOKS` に Book メタデータとチャプター配列を追加する（公開時は `status: "published"`）。
3. `src/pages/BookOverviewPage.tsx` と `src/pages/BookChapterPage.tsx` に新しい `bookSlug` の分岐を追加する。
