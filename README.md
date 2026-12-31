# auth-comment

Next.js（App Router）での、ユーザー認証付きコメント機能の技術検証プロジェクトです。
ログインした利用者だけが記事にコメントできる仕組みを、認証からデータの保存まで一通り実装しています。

## 概要

- メールアドレスとパスワードによるログイン・ログアウト
- ログインした利用者によるコメントの投稿・編集・削除
- 編集と削除は、投稿者本人と管理者だけに許可

## 技術構成

| 分類 | 使用技術 |
|---|---|
| フレームワーク | Next.js 15（App Router）、React 19 |
| 言語 | TypeScript |
| 認証 | NextAuth.js 4（Credentials、JWT） |
| データベース | PostgreSQL（Neon）、Prisma |
| 入力検証 | Zod |
| スタイル | Emotion（CSS in JS） |
| テスト | Vitest、Testing Library |
| CI・デプロイ | GitHub Actions、Vercel |

## ディレクトリ構成

```text
├── .github/workflows/   CIの設定
├── __tests__/vitest/    テスト（srcの構成に対応）
├── prisma/              データベースの定義、マイグレーション、初期データ
├── src/
│   ├── app/             画面、Server Actions、認証のAPI
│   ├── data/            記事データ（JSON）
│   ├── hooks/           フォームやログインの状態管理
│   ├── lib/             認証、データベース、Emotionなどの基盤
│   ├── schemas/         Zodによる入力の定義
│   ├── styles/          全体のスタイル
│   ├── types/           型の定義
│   └── utils/           共通の関数
└── types/               NextAuth.jsの型の拡張
```

## 設計方針

- **外部の認証サービスに依存しない**：Credentials認証とJWTセッションを組み合わせ、認証をアプリケーション内で完結させています。
- **権限はサーバー側で判定する**：Server Actionsの中で、ログイン状態、入力値、対象の有無、権限を確認してからデータを変更します。
- **静的なデータと動的なデータを分ける**：記事はmicroCMSを想定したJSON、利用者とコメントはPostgreSQLで管理し、責務を分離しています。
- **スタイルはClient Componentsで扱う**：EmotionがReact Server Componentsで制約を受けるため、データの取得と、スタイルを持つ表示を分けています。
- **テストを構成に対応させる**：画面、フック、Server Actions、スキーマを、`src`と同じ構成で個別に検証しています。

## 検証から得た知見

- 記事をデータベースの外で管理すると、記事を削除したときにコメントが孤立するため、実運用では、Webhookなどで削除を連携する仕組みが必要です。
- App RouterでのCSS in JSは、Server ComponentsとClient Componentsの分離によって構成が複雑になりやすく、実務ではCSS ModulesやTailwind CSSのほうが適する場面が多いと判断しました。

## 公開範囲

- 非公開の元リポジトリから、設計と実装を示すファイルを抽出しています。
- 開発用のメモと、使用していない画像は省いています。
- 実行には環境変数とデータベースが必要なため、そのままでは動作しません。
- 初期データに含まれる利用者の情報は架空のもので、パスワードは公開用としてダミーの値に置き換えています。

## 公開方式

公開時点のスナップショットです。元リポジトリの履歴は引き継いでおらず、継続的な更新は行いません。

公開日：2026年12月31日
