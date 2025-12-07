# PWA Learning Project

Progressive Web Apps（PWA）の深い学習のためのデモプロジェクトです。

## 📋 前提条件

- Node.js (推奨: v18 以上) または Python 3.x
- モダンブラウザ (Chrome, Edge, Firefox など)
- テキストエディタ (VS Code 推奨)

## 🚀 特徴

このプロジェクトでは以下の PWA 機能を実装・学習できます：

### 1. Service Worker

- オフライン対応
- キャッシュ戦略の実装
  - Cache First（アプリシェル用）
  - Network First（API 呼び出し用）
  - Stale While Revalidate（その他リソース用）
- バージョン管理とキャッシュのクリーンアップ

### 2. インストール機能

- Web App Manifest
- インストールプロンプト
- スタンドアロンモード
- カスタムアイコン
- ショートカット機能

### 3. プッシュ通知

- Notification API
- 権限リクエスト
- カスタム通知

### 4. バックグラウンド同期

- Background Sync API
- IndexedDB を使った永続化
- オフライン時のデータ送信キュー

### 5. オフライン対応

- オンライン/オフライン検知
- オフラインページ
- キャッシュされたコンテンツの表示

## 📁 プロジェクト構造

```
02_pwa/
├── index.html              # メインページ
├── manifest.json           # Web App Manifest
├── service-worker.js       # Service Worker
├── scripts/
│   └── app.js             # メインアプリケーションロジック
├── styles/
│   └── main.css           # スタイルシート
├── pages/
│   ├── about.html         # Aboutページ（オフライン対応）
│   ├── tutorial.html      # チュートリアル（要作成）
│   └── examples.html      # サンプルコード（要作成）
├── icons/                 # PWAアイコン（要作成）
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   ├── icon-128x128.png
│   ├── icon-144x144.png
│   ├── icon-152x152.png
│   ├── icon-192x192.png
│   ├── icon-384x384.png
│   └── icon-512x512.png
└── README.md
```

## 🛠️ セットアップと実行方法

### ステップ 1: プロジェクトディレクトリに移動

```bash
cd E:\dev\vs_code\products\hannari.dev\demo\02_pwa
```

### ステップ 2: アイコンの準備（オプション）

PWA アイコンがない場合、以下のいずれかの方法で用意します：

#### 方法 A: オンラインツールを使用

1. [Favicon Generator](https://realfavicongenerator.net/) などのツールで画像をアップロード
2. 必要なサイズのアイコンを生成
3. `icons/` ディレクトリに保存

#### 方法 B: 一時的に無効化

`manifest.json` の `icons` セクションをコメントアウト：

```json
{
  "name": "PWA Demo - はんなりdev",
  "short_name": "PWA Demo",
  "start_url": "/",
  "display": "standalone"
}
```

### ステップ 3: ローカルサーバーの起動

**重要**: PWA は HTTPS または`localhost`でのみ動作します。以下のいずれかの方法でサーバーを起動してください。

#### 🟢 方法 1: VS Code Live Server（最も簡単）

1. VS Code で `02_pwa` フォルダを開く
2. 拡張機能「Live Server」をインストール（まだの場合）
   - 拡張機能アイコン > "Live Server" を検索 > インストール
3. `index.html` を右クリック > **"Open with Live Server"** を選択
4. 自動的にブラウザが開きます（通常 `http://127.0.0.1:5500`）

#### 🟡 方法 2: Node.js (http-server)

```bash
# http-serverのインストール（初回のみ）
npm install -g http-server

# サーバーの起動
http-server -p 8000

# ブラウザで開く
# http://localhost:8000
```

#### 🟡 方法 3: Python

```bash
# Python 3.x の場合
python -m http.server 8000

# Python 2.x の場合
python -m SimpleHTTPServer 8000

# ブラウザで開く
# http://localhost:8000
```

#### 🟡 方法 4: Node.js (npx serve)

```bash
# インストール不要で即座に起動
npx serve -p 8000

# ブラウザで開く
# http://localhost:8000
```

### ステップ 4: ブラウザでアクセス

使用したサーバーに応じて、以下の URL にアクセス：

- Live Server: `http://127.0.0.1:5500` または `http://localhost:5500`
- その他: `http://localhost:8000`

### ステップ 5: PWA 機能の確認

1. **Chrome DevTools を開く**

   - Windows/Linux: `F12` または `Ctrl + Shift + I`
   - Mac: `Cmd + Option + I`

2. **Application タブをクリック**

3. **Service Workers セクションで確認**

   - ✅ Service Worker が登録されていることを確認
   - Status が "activated and is running" になっているか確認

4. **Manifest セクションで確認**
   - アプリ名、アイコン、表示モードなどが正しく設定されているか確認

## 🧪 機能のテスト方法

### 1. Service Worker のテスト

```bash
# Chrome DevTools を開く
1. F12 キーを押す
2. Application タブ > Service Workers
3. ✅ Status: "activated and is running" を確認
4. "Offline" チェックボックスをONにしてオフラインをシミュレート
5. ページをリロード → キャッシュから表示されることを確認
```

### 2. インストールのテスト

```bash
# デスクトップの場合
1. アドレスバー右側の「⊕ インストール」アイコンをクリック
2. または、ページ内の「インストール」ボタンをクリック
3. 確認ダイアログで「インストール」を選択

# スタンドアロンモードで起動されることを確認
```

### 3. オフライン機能のテスト

```bash
# 方法1: DevTools を使用
1. F12 > Application > Service Workers
2. "Offline" チェックボックスをON
3. ページをリロード → 正常に表示されることを確認

# 方法2: ネットワーク設定
1. F12 > Network タブ
2. ドロップダウンから "Offline" を選択
3. ページをリロード
```

### 4. プッシュ通知のテスト

```bash
1. ページ内の「通知を有効化」ボタンをクリック
2. ブラウザの通知権限ダイアログで「許可」を選択
3. 「テスト通知を送信」ボタンをクリック
4. デスクトップ通知が表示されることを確認
```

### 5. バックグラウンド同期のテスト

```bash
1. DevTools で Offline モードを有効化
2. メッセージフォームに「テストメッセージ」と入力
3. 送信ボタンをクリック
4. Application > IndexedDB > PWA_Demo > messages を確認
   → データが保存されていることを確認
5. Online モードに戻す
6. 自動的にメッセージが送信される（コンソールで確認）
```

### 6. キャッシュの確認

```bash
1. F12 > Application タブ
2. Cache Storage を展開
3. pwa-demo-v1 などのキャッシュを確認
4. キャッシュされたファイル一覧を確認
```

## 🎯 学習の進め方

### 初級編（1-2 時間）

1. ✅ ローカルサーバーを起動して動作確認
2. ✅ Service Worker が登録されることを確認
3. ✅ オフラインモードで動作することを確認
4. ✅ アプリをインストールしてみる

### 中級編（3-5 時間）

1. 📝 `service-worker.js` のコードを読み解く
2. 📝 キャッシュ戦略（Cache First, Network First など）の違いを理解
3. 📝 `manifest.json` の各設定項目を変更してみる
4. 📝 新しいページを追加してプリキャッシュに含める

### 上級編（5 時間以上）

1. 🔧 独自のキャッシュ戦略を実装
2. 🔧 サーバーサイドと連携したプッシュ通知
3. 🔧 Workbox ライブラリの導入
4. 🔧 パフォーマンス最適化（Lighthouse スコア 90+）

## 🐛 トラブルシューティング

### ❌ Service Worker が登録されない

**原因**: HTTPS または localhost 以外で実行している

**解決策**:

```bash
# localhostで実行されているか確認
# 127.0.0.1 は OK、192.168.x.x などは NG
```

### ❌ キャッシュが更新されない

**解決策 1**: Hard Reload

```bash
Windows/Linux: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

**解決策 2**: Service Worker を手動で更新

```bash
1. F12 > Application > Service Workers
2. "Update on reload" をチェック
3. "Unregister" をクリック
4. ページをリロード
```

**解決策 3**: キャッシュを削除

```bash
1. F12 > Application > Cache Storage
2. 各キャッシュを右クリック > Delete
3. ページをリロード
```

### ❌ インストールボタンが表示されない

**原因チェックリスト**:

- ✅ HTTPS または localhost で実行しているか
- ✅ manifest.json が正しく読み込まれているか
- ✅ Service Worker が正常に動作しているか
- ✅ すでにインストール済みではないか
- ✅ manifest.json に必要なアイコンがあるか

**確認方法**:

```bash
1. F12 > Application > Manifest
2. エラーがないか確認
3. Console タブでエラーメッセージを確認
4. beforeinstallprompt イベントが発火しているか確認
```

**インストール条件を満たしているか確認:**

- Service Worker が登録されている
- manifest.json が有効
- HTTPS または localhost
- manifest に 192x192 と 512x512 のアイコンがある
- display が standalone, fullscreen, または minimal-ui
- start_url が設定されている

**手動でインストール (Chrome):**

1. アドレスバー右側の「⋮」(3 点メニュー)
2. 「はんなり dev をインストール」または「アプリをインストール」を選択

**デバッグコマンド:**

```javascript
// Console で実行
// Install prompt が発火するか確認
window.addEventListener("beforeinstallprompt", (e) => {
  console.log("✅ beforeinstallprompt fired!");
});

// 現在のインストール状態を確認
if (window.matchMedia("(display-mode: standalone)").matches) {
  console.log("✅ Already installed");
} else {
  console.log("❌ Not installed");
}
```

### ❌ 通知が表示されない

**解決策**:

```bash
1. ブラウザの設定 > プライバシーとセキュリティ > サイトの設定 > 通知
2. localhost の通知が「許可」になっているか確認
3. Windows の通知設定も確認（Windows 10/11）
```

### ❌ オフラインで動作しない

**確認事項**:

```bash
1. Service Worker が "activated and is running" 状態か
2. Cache Storage にファイルが保存されているか
3. オフラインにする前に1度ページを読み込んだか
```

## 📚 学習リソース

- [PWA チュートリアル](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Service Worker チュートリアル](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest チュートリアル](https://developer.mozilla.org/en-US/docs/Web/Manifest)

## 📝 ライセンス

MIT License - 学習目的で自由に使用してください。
