"""
FastAPI 應用啟動腳本
使用 uvicorn 啟動服務
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # 開發模式下自動重載
        log_level="info"
    )
