# KanFlow

**「メモ書き」から始まる、テキスト派のためのかんばんボード。**

Electron + Capacitor 製。頭の中のごちゃごちゃをメモに書き殴ると、そのままかんばんボードのカードに変換されます。思いつきからタスク登録まで5秒。

## ✨ 使い方は、これだけ

```
牛乳を買う
レポートを書く
部屋の掃除
```

メモに**1行1タスクで書いて、登録ボタンを押す**。以上。3枚のカードがボードに並びます。

覚えることはゼロ。メモは画面左端からいつでも引き出せて、書いた内容は自動保存されます。

## 🌱 慣れてきたら（ぜんぶ任意）

書き足すだけで、カードに情報が乗ります。使いたいものだけどうぞ。

| 書き方 | 意味 |
|---|---|
| `レポート !` | 優先度：高（`!!`=緊急、`!低` もある） |
| `レポート @明日` | 期限（`@金` `@3日後` `@7/15` もOK） |
| `レポート #仕事` | ラベル |
| 行頭にスペース | 上の行のサブタスクになる |
| `※ 覚え書き` | タスクにしないメモ行（登録しても残る） |

書きながら記法がリアルタイムに色づくので、合ってるかは見ればわかります。

## その他できること

- **クイックメモ小窓**：`Ctrl+Shift+Space` でどこからでも呼び出し（アプリ本体は出てこない）
- 複数行テキストの貼り付け→まとめてカード化、`/* */` コメントブロック、`Ctrl+/` トグル

## その他の機能

- カード・列のドラッグ＆ドロップ、列の折りたたみ・幅リサイズ、背景ドラッグでボードをパン
- インライン追加でも同じ記法が使える（チッププレビュー付き）
- 期限リマインダー通知（今日期限・期限切れをサマリーで1通）
- マイデイ（今日のタスク横断ビュー）、コマンドパレット（`Ctrl+K`）、キーボード操作（`?` でヘルプ）
- 定例タスクパネル、アーカイブ、繰り返しタスク、マルチボード
- Google アカウントでログイン（Firebase Auth）、Firestore リアルタイム同期
- Google カレンダー連携、ライト/ダークテーマ

## 🚀 はじめる（設定不要・30秒）

```bash
git clone https://github.com/saito-1006/kanflow-app.git
cd kanflow-app
npm install
npm start
```

**これだけで全機能が使えます。** データはすべてこのPCのローカルに保存され、アカウント登録もクラウド設定も不要です（自動バックアップも毎日ローカルに取られます）。

---

## ☁️ クラウド同期したい人だけ（任意）

複数PCでの同期や Google カレンダー連携を使いたい場合のみ、以下の設定をしてください。**やらなくてもアプリはフルに使えます。**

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

## ビルド

```bash
npm run build
```

`dist/` フォルダに Windows 向けインストーラーが生成されます。

> Firebase を使わない場合は、ビルド前に空の設定ファイルを作ってください：`echo // local only > firebase.config.js`

## ライセンス

MIT
