# 営業日報システム API仕様書

## 1. 基本情報

| 項目 | 内容 |
|------|------|
| ベースURL | `https://api.example.com/v1` |
| データ形式 | JSON |
| 文字コード | UTF-8 |
| 認証方式 | JWT（Bearer Token） |
| 日時フォーマット | ISO 8601（例：`2026-03-20T09:00:00+09:00`） |
| 日付フォーマット | `YYYY-MM-DD` |

---

## 2. 認証

すべてのAPIエンドポイント（ログインを除く）はリクエストヘッダーにJWTトークンを付与する必要がある。

```
Authorization: Bearer <token>
```

---

## 3. 共通レスポンス仕様

### 成功レスポンス

```json
{
  "status": "success",
  "data": { ... }
}
```

### エラーレスポンス

```json
{
  "status": "error",
  "code": "ERROR_CODE",
  "message": "エラーの説明メッセージ"
}
```

### 共通エラーコード

| HTTPステータス | コード | 説明 |
|--------------|--------|------|
| 400 | `VALIDATION_ERROR` | バリデーションエラー |
| 401 | `UNAUTHORIZED` | 認証トークンがない、または無効 |
| 403 | `FORBIDDEN` | 権限なし |
| 404 | `NOT_FOUND` | リソースが存在しない |
| 409 | `CONFLICT` | データの競合（重複など） |
| 500 | `INTERNAL_SERVER_ERROR` | サーバー内部エラー |

---

## 4. エンドポイント一覧

| カテゴリ | メソッド | パス | 概要 |
|--------|--------|------|------|
| 認証 | POST | `/auth/login` | ログイン |
| 認証 | POST | `/auth/logout` | ログアウト |
| 日報 | GET | `/daily-reports` | 日報一覧取得 |
| 日報 | POST | `/daily-reports` | 日報新規作成 |
| 日報 | GET | `/daily-reports/{id}` | 日報詳細取得 |
| 日報 | PUT | `/daily-reports/{id}` | 日報更新 |
| 日報 | PATCH | `/daily-reports/{id}/submit` | 日報提出 |
| 訪問記録 | POST | `/daily-reports/{id}/visit-records` | 訪問記録追加 |
| 訪問記録 | PUT | `/daily-reports/{id}/visit-records/{recordId}` | 訪問記録更新 |
| 訪問記録 | DELETE | `/daily-reports/{id}/visit-records/{recordId}` | 訪問記録削除 |
| コメント | GET | `/daily-reports/{id}/comments` | コメント一覧取得 |
| コメント | POST | `/daily-reports/{id}/comments` | コメント追加 |
| 顧客マスタ | GET | `/customers` | 顧客一覧取得 |
| 顧客マスタ | POST | `/customers` | 顧客新規登録 |
| 顧客マスタ | GET | `/customers/{id}` | 顧客詳細取得 |
| 顧客マスタ | PUT | `/customers/{id}` | 顧客情報更新 |
| 営業マスタ | GET | `/salespeople` | 営業担当者一覧取得 |
| 営業マスタ | POST | `/salespeople` | 営業担当者新規登録 |
| 営業マスタ | GET | `/salespeople/{id}` | 営業担当者詳細取得 |
| 営業マスタ | PUT | `/salespeople/{id}` | 営業担当者情報更新 |

---

## 5. 認証API

---

### POST /auth/login

**概要**：メールアドレスとパスワードで認証し、JWTトークンを返す。

**認証**：不要

#### リクエスト

```json
{
  "email": "yamada@example.com",
  "password": "password123"
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| email | string | ◎ | メールアドレス |
| password | string | ◎ | パスワード（8文字以上） |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_at": "2026-03-21T09:00:00+09:00",
    "user": {
      "id": 1,
      "name": "山田 太郎",
      "email": "yamada@example.com",
      "role": "salesperson",
      "department": "東京営業部"
    }
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 401 | `UNAUTHORIZED` | メールアドレスまたはパスワードが不正 |

---

### POST /auth/logout

**概要**：JWTトークンを無効化する。

**認証**：必要

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": null
}
```

---

## 6. 日報API

---

### GET /daily-reports

**概要**：日報の一覧を取得する。営業担当者は自分の日報のみ、上長は部下全員の日報を取得できる。

**認証**：必要

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| from | string | | 取得開始日（YYYY-MM-DD） |
| to | string | | 取得終了日（YYYY-MM-DD） |
| status | string | | ステータス絞り込み（`draft` / `submitted`） |
| salesperson_id | integer | | 担当者IDで絞り込み（上長のみ利用可） |
| page | integer | | ページ番号（デフォルト：1） |
| per_page | integer | | 1ページあたりの件数（デフォルト：10、最大：100） |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "total": 42,
    "page": 1,
    "per_page": 10,
    "items": [
      {
        "id": 101,
        "report_date": "2026-03-20",
        "salesperson": {
          "id": 1,
          "name": "山田 太郎"
        },
        "visit_count": 3,
        "status": "submitted",
        "comment_count": 2,
        "created_at": "2026-03-20T18:30:00+09:00",
        "updated_at": "2026-03-20T18:30:00+09:00"
      }
    ]
  }
}
```

---

### POST /daily-reports

**概要**：日報を新規作成する。同一担当者・同一日付での二重登録はエラーとなる。

**認証**：必要（営業担当者のみ）

#### リクエスト

```json
{
  "report_date": "2026-03-20",
  "problem": "A社で予算承認が遅れているため、受注時期が不透明。上長に相談したい。",
  "plan": "明日はB社の担当者に電話でフォロー予定。",
  "visit_records": [
    {
      "customer_id": 10,
      "visited_at": "10:00",
      "content": "新製品のデモを実施。担当者の反応は良好。",
      "next_action": "来週中に見積もりを送付する"
    },
    {
      "customer_id": 15,
      "visited_at": "14:00",
      "content": "定期訪問。特に課題なし。",
      "next_action": null
    }
  ]
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| report_date | string | ◎ | 日報対象日（YYYY-MM-DD） |
| problem | string | | 課題・相談（提出時は必須） |
| plan | string | | 明日やること（提出時は必須） |
| visit_records | array | ◎ | 訪問記録（1件以上必須） |
| visit_records[].customer_id | integer | ◎ | 顧客ID |
| visit_records[].visited_at | string | | 訪問時刻（HH:MM形式） |
| visit_records[].content | string | ◎ | 訪問内容 |
| visit_records[].next_action | string | | 次回アクション |

#### レスポンス `201 Created`

```json
{
  "status": "success",
  "data": {
    "id": 101,
    "report_date": "2026-03-20",
    "status": "draft",
    "created_at": "2026-03-20T18:30:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 400 | `VALIDATION_ERROR` | バリデーション違反 |
| 403 | `FORBIDDEN` | 上長が作成しようとした場合 |
| 409 | `CONFLICT` | 同一担当者・同一日付の日報が既に存在する |

---

### GET /daily-reports/{id}

**概要**：日報の詳細情報（訪問記録・コメント含む）を取得する。

**認証**：必要

#### パスパラメータ

| パラメータ | 型 | 説明 |
|-----------|-----|------|
| id | integer | 日報ID |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 101,
    "report_date": "2026-03-20",
    "status": "submitted",
    "salesperson": {
      "id": 1,
      "name": "山田 太郎",
      "department": "東京営業部"
    },
    "problem": "A社で予算承認が遅れているため、受注時期が不透明。",
    "plan": "明日はB社の担当者に電話でフォロー予定。",
    "visit_records": [
      {
        "id": 201,
        "customer": {
          "id": 10,
          "company_name": "株式会社A",
          "contact_name": "鈴木 一郎"
        },
        "visited_at": "10:00",
        "content": "新製品のデモを実施。担当者の反応は良好。",
        "next_action": "来週中に見積もりを送付する"
      }
    ],
    "comments": [
      {
        "id": 301,
        "commenter": {
          "id": 2,
          "name": "佐藤 部長"
        },
        "target": "problem",
        "body": "A社の件、明日一緒に対応方針を話し合いましょう。",
        "created_at": "2026-03-20T20:00:00+09:00"
      }
    ],
    "created_at": "2026-03-20T18:30:00+09:00",
    "updated_at": "2026-03-20T18:30:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 403 | `FORBIDDEN` | 閲覧権限がない（他者の日報など） |
| 404 | `NOT_FOUND` | 日報が存在しない |

---

### PUT /daily-reports/{id}

**概要**：日報を更新する。ステータスが `submitted` の場合は更新不可。

**認証**：必要（作成者本人かつ `draft` のみ）

#### リクエスト

```json
{
  "problem": "A社の件は予算が来期にずれ込む見込み。",
  "plan": "B社に電話し、来週の訪問日程を調整する。",
  "visit_records": [
    {
      "id": 201,
      "customer_id": 10,
      "visited_at": "10:00",
      "content": "新製品のデモを実施。担当者の反応は良好。見積もり依頼あり。",
      "next_action": "来週中に見積もりを送付する"
    },
    {
      "customer_id": 20,
      "visited_at": "15:30",
      "content": "新規開拓訪問。名刺交換のみ。",
      "next_action": "資料をメールで送付する"
    }
  ]
}
```

> `visit_records` 内の `id` を指定すると既存レコードを更新、省略すると新規追加。リクエストに含まれない既存レコードは削除される。

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 101,
    "updated_at": "2026-03-20T19:00:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 403 | `FORBIDDEN` | 作成者以外、または `submitted` 後の編集 |
| 404 | `NOT_FOUND` | 日報が存在しない |

---

### PATCH /daily-reports/{id}/submit

**概要**：日報のステータスを `submitted`（提出済み）に変更する。`problem` と `plan` が未入力の場合はエラー。

**認証**：必要（作成者本人のみ）

#### リクエスト

リクエストボディなし

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 101,
    "status": "submitted",
    "updated_at": "2026-03-20T19:30:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 400 | `VALIDATION_ERROR` | `problem` または `plan` が未入力 |
| 403 | `FORBIDDEN` | 作成者以外、または既に `submitted` |

---

## 7. 訪問記録API

---

### POST /daily-reports/{id}/visit-records

**概要**：日報に訪問記録を1件追加する。

**認証**：必要（日報の作成者本人かつ `draft` のみ）

#### リクエスト

```json
{
  "customer_id": 25,
  "visited_at": "16:00",
  "content": "契約更新の打ち合わせ。来月末に更新予定で合意。",
  "next_action": "契約書を郵送する"
}
```

#### レスポンス `201 Created`

```json
{
  "status": "success",
  "data": {
    "id": 205,
    "customer_id": 25,
    "visited_at": "16:00",
    "content": "契約更新の打ち合わせ。来月末に更新予定で合意。",
    "next_action": "契約書を郵送する",
    "created_at": "2026-03-20T19:10:00+09:00"
  }
}
```

---

### PUT /daily-reports/{id}/visit-records/{recordId}

**概要**：訪問記録を更新する。

**認証**：必要（日報の作成者本人かつ `draft` のみ）

#### リクエスト

```json
{
  "customer_id": 25,
  "visited_at": "16:30",
  "content": "契約更新の打ち合わせ。来月末に更新予定で合意。条件変更あり。",
  "next_action": "修正版契約書を郵送する"
}
```

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 205,
    "updated_at": "2026-03-20T19:20:00+09:00"
  }
}
```

---

### DELETE /daily-reports/{id}/visit-records/{recordId}

**概要**：訪問記録を削除する。最後の1件は削除不可。

**認証**：必要（日報の作成者本人かつ `draft` のみ）

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": null
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 400 | `VALIDATION_ERROR` | 訪問記録が1件しかなく削除できない |
| 403 | `FORBIDDEN` | 作成者以外、または `submitted` 後 |

---

## 8. コメントAPI

---

### GET /daily-reports/{id}/comments

**概要**：日報に紐づくコメントの一覧を取得する。

**認証**：必要

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| target | string | | 対象項目絞り込み（`problem` / `plan` / `general`） |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": [
    {
      "id": 301,
      "commenter": {
        "id": 2,
        "name": "佐藤 部長"
      },
      "target": "problem",
      "body": "A社の件、明日一緒に対応方針を話し合いましょう。",
      "created_at": "2026-03-20T20:00:00+09:00",
      "updated_at": "2026-03-20T20:00:00+09:00"
    }
  ]
}
```

---

### POST /daily-reports/{id}/comments

**概要**：日報にコメントを追加する。上長ロールのユーザーのみ利用可。

**認証**：必要（上長のみ）

#### リクエスト

```json
{
  "target": "problem",
  "body": "A社の件、明日一緒に対応方針を話し合いましょう。"
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| target | string | ◎ | 対象項目（`problem` / `plan` / `general`） |
| body | string | ◎ | コメント本文 |

#### レスポンス `201 Created`

```json
{
  "status": "success",
  "data": {
    "id": 301,
    "target": "problem",
    "body": "A社の件、明日一緒に対応方針を話し合いましょう。",
    "created_at": "2026-03-20T20:00:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 403 | `FORBIDDEN` | 上長以外がコメントしようとした場合 |

---

## 9. 顧客マスタAPI

---

### GET /customers

**概要**：顧客の一覧を取得する。

**認証**：必要

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| q | string | | 会社名・担当者名でのキーワード検索 |
| page | integer | | ページ番号（デフォルト：1） |
| per_page | integer | | 1ページあたりの件数（デフォルト：20） |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "total": 150,
    "page": 1,
    "per_page": 20,
    "items": [
      {
        "id": 10,
        "company_name": "株式会社A",
        "contact_name": "鈴木 一郎",
        "phone": "03-1234-5678",
        "email": "suzuki@companya.example.com",
        "address": "東京都千代田区..."
      }
    ]
  }
}
```

---

### POST /customers

**概要**：顧客を新規登録する。

**認証**：必要（上長のみ）

#### リクエスト

```json
{
  "company_name": "株式会社B",
  "contact_name": "田中 二郎",
  "phone": "06-8765-4321",
  "email": "tanaka@companyb.example.com",
  "address": "大阪府大阪市中央区..."
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| company_name | string | ◎ | 会社名（最大200文字） |
| contact_name | string | ◎ | 担当者名（最大100文字） |
| phone | string | | 電話番号 |
| email | string | | メールアドレス |
| address | string | | 住所（最大500文字） |

#### レスポンス `201 Created`

```json
{
  "status": "success",
  "data": {
    "id": 55,
    "company_name": "株式会社B",
    "created_at": "2026-03-20T10:00:00+09:00"
  }
}
```

---

### GET /customers/{id}

**概要**：顧客の詳細情報を取得する。

**認証**：必要

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 10,
    "company_name": "株式会社A",
    "contact_name": "鈴木 一郎",
    "phone": "03-1234-5678",
    "email": "suzuki@companya.example.com",
    "address": "東京都千代田区...",
    "created_at": "2025-01-10T09:00:00+09:00",
    "updated_at": "2026-02-15T11:30:00+09:00"
  }
}
```

---

### PUT /customers/{id}

**概要**：顧客情報を更新する。

**認証**：必要（上長のみ）

#### リクエスト

```json
{
  "company_name": "株式会社A（旧社名：A商事）",
  "contact_name": "鈴木 一郎",
  "phone": "03-1234-5678",
  "email": "suzuki-new@companya.example.com",
  "address": "東京都千代田区..."
}
```

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 10,
    "updated_at": "2026-03-20T10:30:00+09:00"
  }
}
```

---

## 10. 営業マスタAPI

---

### GET /salespeople

**概要**：営業担当者の一覧を取得する。

**認証**：必要（上長のみ）

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| q | string | | 氏名・部署名でのキーワード検索 |
| role | string | | 権限絞り込み（`salesperson` / `manager`） |
| page | integer | | ページ番号（デフォルト：1） |
| per_page | integer | | 1ページあたりの件数（デフォルト：20） |

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "total": 30,
    "page": 1,
    "per_page": 20,
    "items": [
      {
        "id": 1,
        "name": "山田 太郎",
        "email": "yamada@example.com",
        "department": "東京営業部",
        "role": "salesperson",
        "manager": {
          "id": 2,
          "name": "佐藤 部長"
        },
        "created_at": "2025-04-01T09:00:00+09:00"
      }
    ]
  }
}
```

---

### POST /salespeople

**概要**：営業担当者を新規登録する。

**認証**：必要（上長のみ）

#### リクエスト

```json
{
  "name": "伊藤 三郎",
  "email": "ito@example.com",
  "password": "securepassword",
  "department": "大阪営業部",
  "role": "salesperson",
  "manager_id": 2
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| name | string | ◎ | 氏名（最大100文字） |
| email | string | ◎ | メールアドレス（システム内で一意） |
| password | string | ◎ | パスワード（8文字以上） |
| department | string | | 部署名 |
| role | string | ◎ | 権限（`salesperson` / `manager`） |
| manager_id | integer | | 上長のID |

#### レスポンス `201 Created`

```json
{
  "status": "success",
  "data": {
    "id": 20,
    "name": "伊藤 三郎",
    "email": "ito@example.com",
    "created_at": "2026-03-20T10:00:00+09:00"
  }
}
```

#### エラーレスポンス

| ステータス | コード | 条件 |
|----------|--------|------|
| 409 | `CONFLICT` | メールアドレスが既に使用されている |

---

### GET /salespeople/{id}

**概要**：営業担当者の詳細情報を取得する。

**認証**：必要（上長のみ、または本人）

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "山田 太郎",
    "email": "yamada@example.com",
    "department": "東京営業部",
    "role": "salesperson",
    "manager": {
      "id": 2,
      "name": "佐藤 部長"
    },
    "created_at": "2025-04-01T09:00:00+09:00",
    "updated_at": "2026-01-10T09:00:00+09:00"
  }
}
```

---

### PUT /salespeople/{id}

**概要**：営業担当者の情報を更新する。パスワードは省略すると変更なし。

**認証**：必要（上長のみ）

#### リクエスト

```json
{
  "name": "山田 太郎",
  "email": "yamada@example.com",
  "password": "",
  "department": "名古屋営業部",
  "role": "salesperson",
  "manager_id": 3
}
```

#### レスポンス `200 OK`

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "updated_at": "2026-03-20T11:00:00+09:00"
  }
}
```

---

## 11. 権限マトリクス

| エンドポイント | 営業担当者 | 上長 |
|--------------|----------|------|
| POST /auth/login | ○ | ○ |
| GET /daily-reports | 自分のみ | 部下全員＋自分 |
| POST /daily-reports | ○ | × |
| GET /daily-reports/{id} | 自分のみ | 部下＋自分 |
| PUT /daily-reports/{id} | 自分・draft のみ | × |
| PATCH /daily-reports/{id}/submit | 自分・draft のみ | × |
| POST /visit-records | 自分・draft のみ | × |
| PUT /visit-records/{recordId} | 自分・draft のみ | × |
| DELETE /visit-records/{recordId} | 自分・draft のみ | × |
| GET /comments | ○ | ○ |
| POST /comments | × | ○ |
| GET /customers | ○ | ○ |
| POST /customers | × | ○ |
| PUT /customers/{id} | × | ○ |
| GET /salespeople | × | ○ |
| POST /salespeople | × | ○ |
| PUT /salespeople/{id} | × | ○ |
