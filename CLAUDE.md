# Claude Code Remote Control - 專案文檔

## 專案概述

Claude Code Remote Control 是一個基於 Web 的遠端控制系統，允許使用者透過 Web 介面向多台運行 Claude Code 的機器發送指令並即時接收執行結果。

### 核心特點

- **無需安裝**: 被控端只需要有 `curl` 即可，無需安裝任何額外軟體
- **多設備支援**: 可同時管理和控制多台設備
- **即時通訊**: 使用 WebSocket 實現即時的指令下發和結果回報
- **自然語言指令**: 向 Claude Code 發送自然語言 prompt，而非 shell 命令
- **簡單易用**: 被控端只需輸入一句簡單的 prompt 即可開始運作

## 系統架構

```
┌─────────────────────────────────────────────────────────────┐
│                         使用者                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Web 前端 (React)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ 設備列表組件  │  │ 指令輸入組件  │  │ 結果顯示組件  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                    WebSocket 連接                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Web Server (FastAPI)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ /check_in   │  │ /callback   │  │ /commands   │         │
│  │   端點      │  │    端點     │  │    API      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                              │
│  ┌──────────────────────────────────────────────┐          │
│  │         SQLite 資料庫                         │          │
│  │  - devices (設備表)                          │          │
│  │  - commands (指令表)                         │          │
│  │  - results (結果表)                          │          │
│  └──────────────────────────────────────────────┘          │
└──────────────┬──────────────────────────────────┬──────────┘
               │                                   │
               ▼                                   ▼
      ┌────────────────┐                 ┌────────────────┐
      │  被控端 1       │                 │  被控端 2       │
      │  (Claude Code) │                 │  (Claude Code) │
      │  + curl        │                 │  + curl        │
      └────────────────┘                 └────────────────┘
```

## 工作流程

### 1. 設備註冊流程

```
被控端                    Web Server                    Web 前端
  │                          │                            │
  │  訪問 /check_in          │                            │
  │─────────────────────────>│                            │
  │                          │                            │
  │  返回初始化 prompt       │                            │
  │  (包含 UUID)             │                            │
  │<─────────────────────────│                            │
  │                          │                            │
  │  執行 prompt             │                            │
  │  收集設備資訊            │                            │
  │  (hostname, IP)          │                            │
  │                          │                            │
  │  POST /callback          │                            │
  │  {uuid, hostname, ip}    │                            │
  │─────────────────────────>│                            │
  │                          │                            │
  │                          │  WebSocket 通知            │
  │                          │  (設備上線)                │
  │                          │───────────────────────────>│
  │                          │                            │
  │                          │                   更新設備列表
  │                          │                            │
```

### 2. 指令執行流程

```
Web 前端                  Web Server                   被控端
  │                          │                            │
  │  發送指令 POST /commands │                            │
  │  {device_uuids, prompt}  │                            │
  │─────────────────────────>│                            │
  │                          │                            │
  │                          │  儲存指令到資料庫           │
  │                          │  (status: pending)         │
  │                          │                            │
  │                          │                            │
  │                          │  被控端定期 callback        │
  │                          │  POST /callback            │
  │                          │<─────────────────────────  │
  │                          │                            │
  │                          │  檢查待執行指令             │
  │                          │                            │
  │                          │  返回 prompt               │
  │                          │  (status: sent)            │
  │                          │───────────────────────────>│
  │                          │                            │
  │                          │                   執行指令  │
  │                          │                            │
  │                          │  POST /callback            │
  │                          │  {uuid, result, error}     │
  │                          │<─────────────────────────  │
  │                          │                            │
  │                          │  儲存結果                   │
  │                          │  (status: completed)       │
  │                          │                            │
  │  WebSocket 通知          │                            │
  │  (結果已接收)            │                            │
  │<─────────────────────────│                            │
  │                          │                            │
  │  更新結果顯示             │                            │
```

### 3. Callback 輪詢機制

被控端會定期（每 8 秒）向 Web Server 發送 callback 請求：

```python
# 被控端的 callback 循環
while True:
    sleep(8)
    response = curl POST /callback with {uuid}

    if response.status == "command_available":
        execute_command(response.prompt)
        report_result()
```

## API 端點文檔

### 1. GET /check_in

**功能**: 被控端初始化端點，返回完整的初始化 prompt

**回應範例**:
```json
{
  "prompt": "你好！請執行以下任務：...",
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "next_callback": "2024-01-01 12:00:08"
}
```

### 2. POST /callback

**功能**: 被控端回報資訊和接收指令的端點

**請求格式**:
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "hostname": "MacBook-Pro",
  "ip_address": "192.168.1.100",
  "result": "執行結果...",
  "error": null,
  "command_id": 123
}
```

**回應格式**:

無待執行指令時：
```json
{
  "status": "no_command",
  "message": "目前沒有待執行的指令",
  "next_callback_seconds": 8,
  "command": null
}
```

有待執行指令時：
```json
{
  "status": "command_available",
  "command_id": 123,
  "prompt": "你收到一個新的任務指令：...",
  "next_callback_seconds": 8
}
```

### 3. POST /commands

**功能**: 創建新指令

**請求格式**:
```json
{
  "device_uuids": [
    "550e8400-e29b-41d4-a716-446655440000",
    "660e8400-e29b-41d4-a716-446655440001"
  ],
  "prompt": "請列出當前目錄下的所有 Python 檔案"
}
```

**回應**: 創建的指令列表

### 4. GET /devices

**功能**: 獲取所有設備列表

**回應範例**:
```json
[
  {
    "id": 1,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "hostname": "MacBook-Pro",
    "ip_address": "192.168.1.100",
    "last_seen": "2024-01-01T12:00:00",
    "status": "active",
    "created_at": "2024-01-01T11:00:00"
  }
]
```

### 5. GET /results

**功能**: 獲取執行結果列表

**查詢參數**:
- `device_uuid` (可選): 篩選特定設備的結果
- `command_id` (可選): 篩選特定指令的結果

### 6. WebSocket /ws

**功能**: 即時通訊端點

**消息格式**:
```json
{
  "type": "device_update" | "command_created" | "result_received",
  "data": { ... }
}
```

## 資料庫結構

### devices 表
```sql
CREATE TABLE devices (
    id INTEGER PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    hostname VARCHAR(255),
    ip_address VARCHAR(45),
    last_seen DATETIME,
    next_callback DATETIME,
    status VARCHAR(20) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### commands 表
```sql
CREATE TABLE commands (
    id INTEGER PRIMARY KEY,
    device_uuid VARCHAR(36) NOT NULL,
    prompt TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    sent_at DATETIME,
    completed_at DATETIME
);
```

### results 表
```sql
CREATE TABLE results (
    id INTEGER PRIMARY KEY,
    command_id INTEGER NOT NULL,
    device_uuid VARCHAR(36) NOT NULL,
    result TEXT,
    error TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 技術棧

### 後端
- **框架**: FastAPI 0.109+
- **ASGI Server**: Uvicorn
- **ORM**: SQLAlchemy 2.0+
- **資料庫**: SQLite
- **即時通訊**: WebSocket (標準庫)
- **環境管理**: uv

### 前端
- **框架**: React 18
- **語言**: TypeScript 5
- **構建工具**: Vite 5
- **即時通訊**: WebSocket API

## 配置和部署

### 後端啟動

```bash
cd backend
uv sync  # 安裝依賴
python run.py  # 啟動服務 (http://localhost:8000)
```

### 前端啟動

```bash
cd frontend
npm install  # 安裝依賴
npm run dev  # 啟動開發服務器 (http://localhost:3000)
```

### 生產環境部署

**後端**:
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**前端**:
```bash
cd frontend
npm run build  # 構建生產版本
npm run preview  # 預覽生產版本
```

## 安全考量

### 當前版本（v0.1.0）
- ❌ 無認證機制
- ❌ 無加密通訊
- ❌ 無訪問控制

### 未來改進
- ✅ 實作 API Token 認證
- ✅ 使用 HTTPS/WSS
- ✅ 實作設備白名單機制
- ✅ 實作指令執行權限控制
- ✅ 添加審計日誌

**注意**: 當前版本僅適用於可信任的內部網路環境，不建議在公開網路上使用。

## 擴展性

### 可能的擴展方向

1. **多租戶支援**: 支援多個使用者，每個使用者管理自己的設備
2. **指令模板**: 預設常用指令模板，快速下發
3. **排程任務**: 支援定時執行指令
4. **結果分析**: 對執行結果進行分析和可視化
5. **通知機制**: 當指令執行完成時，發送郵件/Slack 通知
6. **設備分組**: 支援將設備分組管理
7. **指令歷史**: 記錄和搜尋歷史指令
8. **批次操作**: 支援批次導入指令和設備

## 故障排除

### 問題: 被控端無法連接到 Web Server

**解決方案**:
1. 檢查 Web Server 是否正常運行
2. 檢查網路連接
3. 確認 IP 地址和端口正確
4. 檢查防火牆設定

### 問題: WebSocket 連接失敗

**解決方案**:
1. 檢查前端配置中的 WebSocket URL
2. 確認後端 WebSocket 端點正常
3. 檢查瀏覽器控制台錯誤訊息
4. 嘗試重新整理頁面

### 問題: 設備狀態顯示為 offline

**可能原因**:
1. 被控端已停止運行
2. 網路連接中斷
3. Callback 間隔過長，導致超時

### 問題: 指令未執行

**檢查步驟**:
1. 確認設備已註冊並處於 active 狀態
2. 檢查指令狀態（pending/sent/completed）
3. 查看執行結果中的錯誤訊息
4. 確認被控端的 Claude Code 正常運行

## 開發指南

### 添加新的 API 端點

1. 在 `backend/app/api/` 下創建新的路由文件
2. 在 `backend/app/main.py` 中註冊路由
3. 如需資料庫操作，更新 `models.py` 和 `schemas.py`

### 添加新的前端組件

1. 在 `frontend/src/components/` 下創建新組件
2. 在 `App.tsx` 中引入和使用組件
3. 如需新的資料類型，更新 `types/index.ts`

### 測試

```bash
# 後端測試
cd backend
pytest

# 前端測試
cd frontend
npm run test
```

## 授權

本專案僅供學習和研究使用。

## 聯絡方式

如有問題或建議，請提交 Issue。
