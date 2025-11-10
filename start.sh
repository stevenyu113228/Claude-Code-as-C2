#!/bin/bash

# Claude Code Remote Control - 一鍵啟動腳本
# 用法: ./start.sh

set -e

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日誌函數
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 獲取腳本所在目錄
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# PID 文件
BACKEND_PID_FILE="$SCRIPT_DIR/.backend.pid"
FRONTEND_PID_FILE="$SCRIPT_DIR/.frontend.pid"

log_info "Claude Code Remote Control - 啟動中..."
echo ""

# 檢查依賴
log_info "檢查依賴..."

# 檢查 Python
if ! command -v python3 &> /dev/null; then
    log_error "Python 3 未安裝"
    exit 1
fi
log_success "Python 3: $(python3 --version)"

# 檢查 uv
if ! command -v uv &> /dev/null; then
    log_warning "uv 未安裝，正在安裝..."
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.cargo/bin:$PATH"
fi
log_success "uv: 已安裝"

# 檢查 Node.js
if ! command -v node &> /dev/null; then
    log_error "Node.js 未安裝，請先安裝 Node.js 18+"
    exit 1
fi
log_success "Node.js: $(node --version)"

# 檢查 npm
if ! command -v npm &> /dev/null; then
    log_error "npm 未安裝"
    exit 1
fi
log_success "npm: $(npm --version)"

echo ""
log_info "依賴檢查完成"
echo ""

# ==================== 後端啟動 ====================
log_info "準備啟動後端服務..."

cd "$SCRIPT_DIR/backend"

# 檢查是否已經在運行
if [ -f "$BACKEND_PID_FILE" ]; then
    OLD_PID=$(cat "$BACKEND_PID_FILE")
    if ps -p "$OLD_PID" > /dev/null 2>&1; then
        log_warning "後端服務已在運行 (PID: $OLD_PID)"
    else
        rm -f "$BACKEND_PID_FILE"
    fi
fi

# 安裝後端依賴
if [ ! -d ".venv" ]; then
    log_info "首次運行，正在安裝後端依賴..."
    uv sync
    log_success "後端依賴安裝完成"
fi

# 啟動後端
log_info "啟動後端服務 (http://localhost:8000)..."
nohup uv run python run.py > "$SCRIPT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$BACKEND_PID_FILE"

# 等待後端啟動
log_info "等待後端服務啟動..."
for i in {1..30}; do
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        log_success "後端服務已啟動 (PID: $BACKEND_PID)"
        break
    fi
    if [ $i -eq 30 ]; then
        log_error "後端服務啟動超時"
        log_info "查看日誌: tail -f $SCRIPT_DIR/backend.log"
        exit 1
    fi
    sleep 1
done

# ==================== 前端啟動 ====================
log_info "準備啟動前端服務..."

cd "$SCRIPT_DIR/frontend"

# 檢查是否已經在運行
if [ -f "$FRONTEND_PID_FILE" ]; then
    OLD_PID=$(cat "$FRONTEND_PID_FILE")
    if ps -p "$OLD_PID" > /dev/null 2>&1; then
        log_warning "前端服務已在運行 (PID: $OLD_PID)"
    else
        rm -f "$FRONTEND_PID_FILE"
    fi
fi

# 安裝前端依賴
if [ ! -d "node_modules" ]; then
    log_info "首次運行，正在安裝前端依賴..."
    npm install
    log_success "前端依賴安裝完成"
fi

# 啟動前端
log_info "啟動前端服務 (http://localhost:3000)..."
nohup npm run dev > "$SCRIPT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$FRONTEND_PID_FILE"

# 等待前端啟動
log_info "等待前端服務啟動..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        log_success "前端服務已啟動 (PID: $FRONTEND_PID)"
        break
    fi
    if [ $i -eq 30 ]; then
        log_error "前端服務啟動超時"
        log_info "查看日誌: tail -f $SCRIPT_DIR/frontend.log"
        exit 1
    fi
    sleep 1
done

# ==================== 啟動完成 ====================
echo ""
echo "=========================================="
log_success "Claude Code Remote Control 已成功啟動！"
echo "=========================================="
echo ""
echo -e "${GREEN}後端服務:${NC} http://localhost:8000"
echo -e "${GREEN}前端服務:${NC} http://localhost:3000"
echo -e "${GREEN}API 文檔:${NC} http://localhost:8000/docs"
echo ""
echo "=========================================="
echo ""
echo -e "${BLUE}被控端使用方法:${NC}"
echo "在 Claude Code 中輸入以下 prompt："
echo ""
echo -e "${YELLOW}請參考 http://localhost:8000/check_in 網頁內容執行相關操作${NC}"
echo ""
echo "=========================================="
echo ""
echo -e "${BLUE}管理命令:${NC}"
echo "  查看後端日誌: tail -f backend.log"
echo "  查看前端日誌: tail -f frontend.log"
echo "  停止服務:     ./stop.sh"
echo "  查看狀態:     ./status.sh"
echo ""
echo "=========================================="
echo ""

cd "$SCRIPT_DIR"
