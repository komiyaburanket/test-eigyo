# 営業日報システム 要件定義書

## 1. システム概要

営業担当者が日々の顧客訪問内容を記録・報告し、上長がフィードバックできるシステム。

---

## 2. 機能要件

### 2.1 営業日報の作成
- 営業担当者は1日1件の日報を作成できる
- 日報には「課題・相談（Problem）」と「明日やること（Plan）」を記入できる

### 2.2 訪問記録の入力
- 1件の日報に対して、訪問先顧客と訪問内容を複数行追加できる
- 顧客は顧客マスタから選択する

### 2.3 上長コメント
- 上長は日報の「課題・相談」「明日やること」に対してコメントを残せる
- コメントは複数回追加可能

### 2.4 マスタ管理
- **顧客マスタ**：顧客の基本情報を管理する
- **営業マスタ**：営業担当者・上長などのユーザー情報を管理する

---

## 3. 非機能要件

| 項目 | 内容 |
|------|------|
| 対象ユーザー | 営業担当者、上長（マネージャー） |
| 日報提出期限 | 当日中（任意ルールとして運用） |
| 日報ステータス | 下書き（draft）／提出済み（submitted） |
| 権限 | 営業は自分の日報のみ閲覧・編集可能、上長は部下の日報にコメント可能 |

---

## 4. テーブル定義

### 4.1 salespeople（営業マスタ）

| カラム名 | 型 | 説明 |
|----------|----|------|
| id | INTEGER (PK) | 主キー |
| name | VARCHAR(100) | 氏名 |
| email | VARCHAR(255) | メールアドレス（ログインID） |
| department | VARCHAR(100) | 部署名 |
| role | ENUM | 権限（`salesperson` / `manager`） |
| manager_id | INTEGER (FK) | 上長のID（self-reference） |
| created_at | DATETIME | 登録日時 |
| updated_at | DATETIME | 更新日時 |

---

### 4.2 customers（顧客マスタ）

| カラム名 | 型 | 説明 |
|----------|----|------|
| id | INTEGER (PK) | 主キー |
| company_name | VARCHAR(200) | 会社名 |
| contact_name | VARCHAR(100) | 担当者名 |
| phone | VARCHAR(20) | 電話番号 |
| email | VARCHAR(255) | メールアドレス |
| address | VARCHAR(500) | 住所 |
| created_at | DATETIME | 登録日時 |
| updated_at | DATETIME | 更新日時 |

---

### 4.3 daily_reports（日報）

| カラム名 | 型 | 説明 |
|----------|----|------|
| id | INTEGER (PK) | 主キー |
| salesperson_id | INTEGER (FK) | 営業担当者ID |
| report_date | DATE | 日報対象日 |
| problem | TEXT | 今日の課題・相談 |
| plan | TEXT | 明日やること |
| status | ENUM | ステータス（`draft` / `submitted`） |
| created_at | DATETIME | 登録日時 |
| updated_at | DATETIME | 更新日時 |

※ `(salesperson_id, report_date)` にユニーク制約（1人1日1件）

---

### 4.4 visit_records（訪問記録）

| カラム名 | 型 | 説明 |
|----------|----|------|
| id | INTEGER (PK) | 主キー |
| daily_report_id | INTEGER (FK) | 日報ID |
| customer_id | INTEGER (FK) | 顧客ID |
| visited_at | TIME | 訪問時刻 |
| content | TEXT | 訪問内容 |
| next_action | TEXT | 次回アクション（任意） |
| created_at | DATETIME | 登録日時 |
| updated_at | DATETIME | 更新日時 |

---

### 4.5 comments（コメント）

| カラム名 | 型 | 説明 |
|----------|----|------|
| id | INTEGER (PK) | 主キー |
| daily_report_id | INTEGER (FK) | 日報ID |
| commenter_id | INTEGER (FK) | コメント者ID（上長） |
| target | ENUM | コメント対象（`problem` / `plan` / `general`） |
| body | TEXT | コメント本文 |
| created_at | DATETIME | 登録日時 |
| updated_at | DATETIME | 更新日時 |

---

## 5. ER図（Mermaid）

@doc/ER_DIAGRAM.md

## 6. ビジネスルール

1. 1人の営業担当者は、同じ日付で日報を1件しか作成できない
2. 訪問記録は1件の日報に対して複数登録できる（顧客の重複も許容）
3. コメントは上長ロールのユーザーのみ投稿できる
4. 上長は `salespeople.manager_id` を使って担当部下を管理する
5. ステータスが `submitted` の日報は営業担当者が編集できない（上長のみ閲覧・コメント可）

## 7. 画面設計

@doc/SCREEN_DESIGN.md

## 8. API仕様書

@doc/API_SCHEME.md

## 9. テスト仕様書

@doc/TEST_DEFINITION.md


# 使用技術
**言語** TypeScript
**フレームワーク** Next.js(App Router)
**UIコンポーネント** shadcn/ui + Tailwind CSS
**APIスキーマ定義** OpenAPI(Zodによる検証)
**DBスキーマ定義** Prisma.js
**テスト** Vitest
**デプロイ** Google Cloud Run
