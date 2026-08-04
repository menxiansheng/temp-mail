# 📧 TempMail — 臨時郵箱生成器

一個輕量、免安裝的臨時郵箱工具。打開即用，無需註冊，即時收信。

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## ✨ 功能

- 🔄 **即時生成** — 打開頁面自動生成臨時信箱，無需手動操作
- 📬 **自動收信** — 每 5 秒自動檢查新郵件，收到時彈出通知
- 📋 **一鍵複製** — 點擊即可複製郵箱地址到剪貼簿
- 📖 **郵件閱讀** — 支援 HTML 郵件內容的完整渲染
- 🔁 **換新地址** — 隨時生成全新的臨時信箱
- ⏱️ **計時器** — 顯示當前信箱已使用時長
- 📱 **響應式設計** — 桌面與手機端均可使用

## 🚀 快速開始

### 方式一：本地運行

```bash
# 克隆倉庫
git clone https://github.com/menxiansheng/temp-mail.git
cd temp-mail

# 使用任意靜態伺服器啟動（以下任選其一）

# Node.js
npx serve

# Python
python -m http.server 3000
```

然後在瀏覽器打開 `http://localhost:3000`。

### 方式二：部署到 GitHub Pages

1. Fork 本倉庫
2. 進入你 Fork 後的倉庫 **Settings → Pages**
3. Source 選擇 `main` 分支，資料夾選 `/ (root)`
4. 儲存後等待幾分鐘即可通過 `https://<你的用戶名>.github.io/temp-mail/` 訪問

## 📁 項目結構

```
temp-mail/
├── index.html    # 頁面結構
├── style.css     # 樣式（淺色主題）
├── app.js        # 核心邏輯
├── LICENSE       # MIT 許可證
└── README.md     # 說明文件
```

## 🔧 技術棧

- **純前端** — HTML + CSS + JavaScript，無任何框架依賴
- **API 服務** — 使用 [mail.tm](https://mail.tm) 提供的免費公共 API
- **字體** — [Inter](https://rsms.me/inter/)（介面）+ [JetBrains Mono](https://www.jetbrains.com/lp/mono/)（郵箱地址），均為開源字體

## ⚠️ 注意事項

- 本工具依賴 **mail.tm** 的 API 服務，如該服務不可用則無法正常運作
- 臨時郵箱僅供臨時用途，請**勿用於接收重要郵件**
- 切換新地址後，舊地址的郵件將無法再查看
- mail.tm 會自動清理閒置帳號

## 📄 許可證

本項目基於 [MIT License](./LICENSE) 開源。
