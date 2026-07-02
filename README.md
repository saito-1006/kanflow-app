# KanFlow

**「メモ書き」から始まる、テキスト派のためのかんばんボード。**

Electron + Capacitor 製。頭の中のごちゃごちゃをメモに書き殴ると、そのままかんばんボードのカードに変換されます。思いつきからタスク登録まで5秒。

## ✨ 一番の特徴：メモ→一括登録

```
!! リリース準備 @明日 #開発
  ビルド確認
  タグ打ち
買い出し @土
※ これはただのメモ。登録しても残る
```

↑これを書いて登録すると、優先度・期限・ラベル・サブタスク付きのカードが「📥 メモ置き場」列に一括で生まれます。

- **記法**：`!`=高 `!!`=緊急 `!中` `!低` ／ `@今日 @明日 @3日後 @金 @7/15` ／ `#ラベル`（前方一致）／ インデント→サブタスク
- **コメントアウト**：`※` `//` の行や `/* */` ブロックはメモとして残る。`Ctrl+/` でトグル
- **シンタックスハイライト**：書きながら記法がリアルタイムに色づく
- **メモは常駐サイドパネル**：画面左端をドラッグで「にゅるん」と引き出せる。1文字ごとに自動保存
- **クイックメモ小窓**：`Ctrl+Shift+Space` でどこからでも呼び出し（アプリ本体は出てこない）
- 複数行テキストの貼り付け→まとめてカード化

## その他の機能

- カード・列のドラッグ＆ドロップ、列の折りたたみ・幅リサイズ、背景ドラッグでボードをパン
- インライン追加でも同じ記法が使える（チッププレビュー付き）
- 期限リマインダー通知（今日期限・期限切れをサマリーで1通）
- マイデイ（今日のタスク横断ビュー）、コマンドパレット（`Ctrl+K`）、キーボード操作（`?` でヘルプ）
- 定例タスクパネル、アーカイブ、繰り返しタスク、マルチボード
- Google アカウントでログイン（Firebase Auth）、Firestore リアルタイム同期
- Google カレンダー連携、ライト/ダークテーマ

## セットアップ

### 1. Firebase プロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/) でプロジェクトを作成
2. **Authentication** → ログイン方法 → **Google** を有効化
3. **Firestore Database** を作成（本番モードで開始）
4. **プロジェクトの設定** → ウェブアプリを追加して設定値を取得

### 2. Firebase 設定ファイルの作成

```bash
cp firebase.config.example.js firebase.config.js
```

`firebase.config.js` を開き、Firebase Console から取得した値を入力してください。

```javascript
window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

> `firebase.config.js` は `.gitignore` に含まれており、Git にはコミットされません。

### 3. Firestore セキュリティルールの設定

Firebase Console → **Firestore** → **ルール** で以下を設定してください。

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

`firestore.rules` ファイルの内容と同じです。

### 4. Google Calendar API の有効化（任意）

カレンダー連携機能を使う場合：

1. [Google Cloud Console](https://console.cloud.google.com/) → Firebase と同じプロジェクトを選択
2. **API とサービス** → **ライブラリ** → **Google Calendar API** を有効化
3. **OAuth 同意画面** でスコープ `https://www.googleapis.com/auth/calendar.readonly` を追加

### 5. アプリの起動

```bash
npm install
npm start
```

## ビルド

```bash
npm run build
```

`dist/` フォルダに Windows 向けインストーラーが生成されます。

> ビルド前に `firebase.config.js` が存在することを確認してください。

## ライセンス

MIT
