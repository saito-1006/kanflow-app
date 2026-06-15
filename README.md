# KanFlow

Electron + Capacitor 製のかんばんボードアプリ。Google アカウントでログインし、タスクをリアルタイム同期しながら管理できます。Google カレンダーの予定も表示できます。

## 機能

- Google アカウントでログイン（Firebase Auth）
- カード・列のドラッグ＆ドロップ
- Firestore によるリアルタイムクラウド同期
- Google カレンダー連携（マイカレンダーの予定を表示）
- 列幅・カレンダー高さのリサイズ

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
