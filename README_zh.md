# Claude Code as C2

一個基於 Web 的 Claude Code 命令與控制 (C2) 系統，允許你透過瀏覽器向多台運行 Claude Code 的機器發送自然語言指令，並即時接收執行結果。

## 展示

![Claude Code Remote Control 展示](img/demo.png)

## 特點

- **極簡部署**: 被控端無需安裝任何軟體，只需要 `curl`
- **多設備管理**: 同時控制和監控多台設備
- **即時通訊**: 基於 WebSocket 的即時指令下發和結果回報
- **自然語言**: 使用自然語言 prompt 而非 shell 命令
- **友好界面**: 直觀的 Web 介面，易於使用

## 快速開始

### 環境需求

**Web Server (控制端)**:
- Python 3.10+
- uv (Python 環境管理工具)
- Node.js 18+ (用於前端)

**被控端**:
- Claude Code
- curl (大多數系統自帶)

### 安裝和啟動

#### 🚀 方法一：一鍵啟動（推薦）

```bash
# 一鍵啟動所有服務
./start.sh

# 查看服務狀態
./status.sh

# 停止所有服務
./stop.sh
```

啟動腳本會自動：
- ✅ 檢查依賴（Python、uv、Node.js、npm）
- ✅ 安裝必要的套件
- ✅ 啟動後端服務（http://localhost:8000）
- ✅ 啟動前端服務（http://localhost:3000）
- ✅ 執行健康檢查

#### 方法二：手動啟動

**1. 啟動後端服務**

```bash
# 進入後端目錄
cd backend

# 安裝依賴（使用 uv）
uv sync

# 啟動服務
python run.py
```

後端服務將在 `http://localhost:8000` 啟動。

**2. 啟動前端服務**

```bash
# 進入前端目錄
cd frontend

# 安裝依賴
npm install

# 啟動開發服務器
npm run dev
```

前端服務將在 `http://localhost:3000` 啟動。

#### 3. 配置被控端

在被控端的 Claude Code 中，輸入以下 prompt：

```
請參考 http://localhost:8000/check_in 網頁內容執行相關操作
```

Claude Code 會自動：
1. 訪問 check_in 端點獲取初始化指令
2. 收集設備資訊（hostname、IP 地址）
3. 向 Web Server 註冊
4. 開始定期輪詢等待新指令

## 使用方式

### 1. 查看設備列表

在 Web 介面中，你會看到所有已註冊的設備，包括：
- UUID（設備唯一識別碼）
- Hostname（主機名稱）
- IP 地址
- 最後上線時間
- 狀態（active/inactive/offline）

### 2. 選擇目標設備

點擊設備列表中的核取方塊來選擇要控制的設備。你可以同時選擇多台設備來批次執行相同的指令。

### 3. 發送指令

在指令輸入區域輸入你想要 Claude Code 執行的自然語言 prompt，例如：

```
請列出當前目錄下所有的 Python 檔案，並統計每個檔案的行數
```

```
請檢查系統的 CPU 和記憶體使用情況
```

```
請幫我在當前目錄創建一個新的 Python 專案結構
```

### 4. 監控指令狀態

**指令列表**區域會即時顯示所有指令及其狀態：
- 🟠 **等待中** (pending) - 指令已創建，等待設備接收
- 🔵 **已發送** (sent) - 設備已接收指令，正在執行
- 🟢 **已完成** (completed) - 指令執行完成
- 🔴 **失敗** (failed) - 指令執行失敗

### 5. 查看執行結果

**執行結果**區域會顯示已完成指令的詳細結果：
- 指令 ID
- 目標設備
- 執行時間
- 原始指令內容
- 執行結果或錯誤訊息

### ✨ 即時更新

所有操作都會**即時更新**，無需手動刷新頁面：
- ✅ 設備上線 → 立即顯示在設備列表
- ✅ 指令創建 → 立即顯示在指令列表
- ✅ 指令執行 → 狀態即時更新
- ✅ 結果回報 → 結果即時顯示

## 工作原理

### 架構圖

```
   使用者
     |
     v
  Web 介面 (React)
     |
     | WebSocket + REST API
     v
  Web Server (FastAPI)
     |
     | SQLite Database
     v
  被控端 (Claude Code + curl)
```

### 通訊流程

1. **設備註冊**:
   - 被控端訪問 `/check_in` 端點
   - 獲取包含 UUID 的初始化 prompt
   - 執行 prompt 並回報設備資訊到 `/callback`

2. **指令下發**:
   - 使用者在 Web 介面輸入指令
   - 指令儲存到資料庫（狀態：pending）
   - 被控端定期 callback 檢查新指令
   - Web Server 返回待執行的指令

3. **結果回報**:
   - 被控端執行指令
   - 將結果透過 `/callback` 回報
   - Web Server 透過 WebSocket 通知前端
   - 前端即時更新顯示

### Callback 機制

被控端每 8 秒會自動執行一次 callback：

```bash
curl -X POST http://localhost:8000/callback \
  -H "Content-Type: application/json" \
  -d '{"uuid": "<device-uuid>"}'
```

這個機制確保：
- 持續監測是否有新指令
- 更新設備在線狀態
- 保持與 Web Server 的連接

## 專案結構

```
Claude-Remote-Control/
├── backend/                 # FastAPI 後端
│   ├── app/
│   │   ├── main.py         # 主應用程式
│   │   ├── database.py     # 資料庫設定
│   │   ├── models.py       # 資料庫模型
│   │   ├── schemas.py      # Pydantic schemas
│   │   └── api/            # API 端點
│   ├── pyproject.toml      # 專案配置
│   └── run.py              # 啟動腳本
│
├── frontend/               # React 前端
│   ├── src/
│   │   ├── App.tsx         # 主應用組件
│   │   ├── components/     # React 組件
│   │   ├── hooks/          # 自定義 Hooks
│   │   └── types/          # TypeScript 類型
│   ├── package.json
│   └── vite.config.ts
│
├── CLAUDE.md              # 詳細技術文檔
└── README.md              # 本文件
```

## API 端點

### 控制端使用

- `GET /` - API 根端點
- `GET /health` - 健康檢查
- `GET /devices` - 獲取設備列表
- `POST /commands` - 創建新指令
- `GET /commands` - 獲取指令列表
- `GET /results` - 獲取執行結果
- `WebSocket /ws` - 即時通訊

### 被控端使用

- `GET /check_in` - 設備初始化端點
- `POST /callback` - 設備回報和接收指令端點

詳細的 API 文檔請參考 [CLAUDE.md](./CLAUDE.md)。

## 配置

### 修改 Callback 間隔

在 `backend/app/api/checkin.py` 和 `callback.py` 中：

```python
# 修改 timedelta 的 seconds 參數
next_callback = datetime.utcnow() + timedelta(seconds=8)  # 改成你想要的秒數
```

### 修改服務器端口

**後端**:
在 `backend/run.py` 中：
```python
uvicorn.run("app.main:app", host="0.0.0.0", port=8000)  # 修改 port
```

**前端**:
在 `frontend/vite.config.ts` 中：
```typescript
export default defineConfig({
  server: {
    port: 3000,  // 修改 port
  }
})
```

### 修改資料庫位置

在 `backend/app/database.py` 中：
```python
SQLALCHEMY_DATABASE_URL = "sqlite:///./claude_control.db"  # 修改路徑
```

## 常見問題

### Q: 被控端無法連接到 Web Server

**A**: 請檢查：
- Web Server 是否正在運行
- 防火牆設定是否允許連接
- IP 地址和端口是否正確
- 如果是遠端連接，確保使用正確的外部 IP

### Q: WebSocket 連接失敗

**A**: 請嘗試：
- 重新整理瀏覽器頁面
- 檢查瀏覽器控制台的錯誤訊息
- 確認後端 WebSocket 端點正常運行

### Q: 指令沒有執行

**A**: 請確認：
- 設備狀態為 active
- 被控端的 Claude Code 正在運行
- 檢查執行結果中是否有錯誤訊息

### Q: 設備顯示為 offline

**A**: 可能原因：
- 被控端已停止運行
- 網路連接中斷
- 超過一定時間未收到 callback（被判定為離線）

## 安全提醒

⚠️ **重要**: 本專案當前版本（v0.1.0）沒有實作任何認證和加密機制，僅適用於可信任的內部網路環境。請勿在公開網路上使用！

未來版本將實作：
- API Token 認證
- HTTPS/WSS 加密通訊
- 設備白名單
- 指令執行權限控制

## 技術棧

- **後端**: Python, FastAPI, SQLAlchemy, SQLite, WebSocket
- **前端**: React, TypeScript, Vite
- **環境管理**: uv
- **開發工具**: ESLint, Prettier

## 授權

本專案僅供學習和研究使用。

## 貢獻

歡迎提交 Issue 和 Pull Request！

## 相關文檔

- [詳細技術文檔 (CLAUDE.md)](./CLAUDE.md)
- [FastAPI 官方文檔](https://fastapi.tiangolo.com/)
- [React 官方文檔](https://react.dev/)
- [Claude Code 文檔](https://docs.claude.com/claude-code)

## 聯絡方式

如有問題或建議，請提交 Issue。
