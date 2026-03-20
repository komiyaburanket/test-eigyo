```mermaid
erDiagram
    salespeople["salespeople（営業マスタ）"] {
        int id PK "主キー"
        string name "氏名"
        string email "メールアドレス"
        string department "部署名"
        enum role "権限（salesperson／manager）"
        int manager_id FK "上長ID"
        datetime created_at "登録日時"
        datetime updated_at "更新日時"
    }

    customers["customers（顧客マスタ）"] {
        int id PK "主キー"
        string company_name "会社名"
        string contact_name "担当者名"
        string phone "電話番号"
        string email "メールアドレス"
        string address "住所"
        datetime created_at "登録日時"
        datetime updated_at "更新日時"
    }

    daily_reports["daily_reports（日報）"] {
        int id PK "主キー"
        int salesperson_id FK "営業担当者ID"
        date report_date "日報対象日"
        text problem "課題・相談"
        text plan "明日やること"
        enum status "ステータス（draft／submitted）"
        datetime created_at "登録日時"
        datetime updated_at "更新日時"
    }

    visit_records["visit_records（訪問記録）"] {
        int id PK "主キー"
        int daily_report_id FK "日報ID"
        int customer_id FK "顧客ID"
        time visited_at "訪問時刻"
        text content "訪問内容"
        text next_action "次回アクション"
        datetime created_at "登録日時"
        datetime updated_at "更新日時"
    }

    comments["comments（コメント）"] {
        int id PK "主キー"
        int daily_report_id FK "日報ID"
        int commenter_id FK "コメント者ID"
        enum target "対象項目（problem／plan／general）"
        text body "コメント本文"
        datetime created_at "登録日時"
        datetime updated_at "更新日時"
    }

    salespeople ||--o{ daily_reports : "作成する"
    salespeople ||--o{ salespeople : "上長である"
    salespeople ||--o{ comments : "コメントする"

    daily_reports ||--o{ visit_records : "含む"
    daily_reports ||--o{ comments : "受け取る"

    customers ||--o{ visit_records : "訪問される"
```
