# 快速開始指南

## 🚀 一鍵啟動

只需要三個步驟即可開始使用 Claude Code Remote Control！

### 步驟 1: 啟動服務

```bash
./start.sh
```

這個命令會自動：
- ✅ 檢查並安裝所有依賴
- ✅ 啟動後端服務（http://localhost:8000）
- ✅ 啟動前端服務（http://localhost:3000）
- ✅ 顯示使用說明

### 步驟 2: 打開 Web 介面

在瀏覽器中訪問：

```
http://localhost:3000
```

### 步驟 3: 連接被控端

在被控端的 Claude Code 中輸入以下 prompt：

```
Please refer to http://localhost:8000/check_in webpage content to execute related operations
```

就這麼簡單！現在你可以在 Web 介面上看到設備上線，並開始發送指令了。

---

## 📊 管理命令

### 查看服務狀態

```bash
./status.sh
```

輸出示例：
```
==========================================
  Claude Code Remote Control - 服務狀態
==========================================

後端服務:
  狀態: 運行中
  PID: 12345
  地址: http://localhost:8000
  健康檢查: 通過

前端服務:
  狀態: 運行中
  PID: 12346
  地址: http://localhost:3000
  健康檢查: 通過

端口佔用:
  8000: 被佔用 (PID: 12345)
  3000: 被佔用 (PID: 12346)

資料庫:
  狀態: 存在
  大小: 24K
```

### 停止服務

```bash
./stop.sh
```

這會優雅地停止所有服務並清理進程。

### 查看日誌

**後端日誌：**
```bash
tail -f backend.log
```

**前端日誌：**
```bash
tail -f frontend.log
```

---

## 🎯 使用示例

### 1. 發送簡單指令

在 Web 介面中：
1. 選擇一台或多台設備（勾選核取方塊）
2. 在指令輸入框輸入：
   ```
   請列出當前目錄下的所有檔案
   ```
3. 點擊「發送指令」

### 2. 執行系統檢查

```
請檢查系統的 CPU、記憶體使用情況，並列出正在運行的 Python 進程
```

### 3. 創建專案結構

```
請在當前目錄創建一個新的 Python 專案結構，包含 src、tests、docs 目錄
```

### 4. 程式碼分析

```
請找出當前目錄下所有的 Python 檔案，統計每個檔案的行數，並列出所有函數名稱
```

---

## ❓ 常見問題

### Q: 啟動失敗怎麼辦？

A: 檢查以下事項：
1. 確保 Python 3.10+ 已安裝：`python3 --version`
2. 確保 Node.js 18+ 已安裝：`node --version`
3. 查看錯誤日誌：`cat backend.log` 或 `cat frontend.log`
4. 確保端口 8000 和 3000 沒有被佔用：`lsof -i:8000` 和 `lsof -i:3000`

### Q: 被控端連接不上？

A: 請確認：
1. 後端服務正在運行：`./status.sh`
2. 訪問 http://localhost:8000/check_in 能正常打開
3. 被控端和 Web Server 在同一網路或可以互相訪問
4. 如果是遠端連接，需要將 `localhost` 改為實際的 IP 地址

### Q: 如何在遠端機器上使用？

A: 修改以下地方：

1. **後端配置** - 在 `backend/run.py` 中：
   ```python
   uvicorn.run("app.main:app", host="0.0.0.0", port=8000)
   ```

2. **被控端 prompt** - 將 localhost 改為實際 IP：
   ```
   Please refer to http://192.168.1.100:8000/check_in webpage content to execute related operations
   ```

3. **前端配置** - 在 `frontend/vite.config.ts` 中修改 proxy target。

### Q: 想要修改 callback 間隔？

A: 編輯以下文件中的秒數：
- `backend/app/api/checkin.py` - 第 30 行左右
- `backend/app/api/callback.py` - 多處

將 `timedelta(seconds=8)` 改為你想要的秒數。

---

## 🛠 進階配置

### 修改端口

**後端端口（預設 8000）：**

編輯 `backend/run.py`：
```python
uvicorn.run("app.main:app", host="0.0.0.0", port=你的端口)
```

**前端端口（預設 3000）：**

編輯 `frontend/vite.config.ts`：
```typescript
server: {
  port: 你的端口
}
```

### 資料庫位置

編輯 `backend/app/database.py`：
```python
SQLALCHEMY_DATABASE_URL = "sqlite:///你的路徑/database.db"
```

---

## 📝 下一步

- 查看完整文檔：[README.md](./README.md)
- 了解技術細節：[CLAUDE.md](./CLAUDE.md)
- 探索 API 文檔：http://localhost:8000/docs

---

祝使用愉快！ 🎉
