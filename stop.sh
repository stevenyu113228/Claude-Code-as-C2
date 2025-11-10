#!/bin/bash

# Claude Code Remote Control - 停止腳本
# 用法: ./stop.sh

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

log_info "Claude Code Remote Control - 停止服務..."
echo ""

# 停止後端
if [ -f "$BACKEND_PID_FILE" ]; then
    BACKEND_PID=$(cat "$BACKEND_PID_FILE")
    if ps -p "$BACKEND_PID" > /dev/null 2>&1; then
        log_info "正在停止後端服務 (PID: $BACKEND_PID)..."
        kill "$BACKEND_PID" 2>/dev/null

        # 等待進程結束
        for i in {1..10}; do
            if ! ps -p "$BACKEND_PID" > /dev/null 2>&1; then
                break
            fi
            sleep 1
        done

        # 如果還沒結束，強制終止
        if ps -p "$BACKEND_PID" > /dev/null 2>&1; then
            log_warning "強制終止後端服務..."
            kill -9 "$BACKEND_PID" 2>/dev/null
        fi

        log_success "後端服務已停止"
    else
        log_warning "後端服務未運行"
    fi
    rm -f "$BACKEND_PID_FILE"
else
    log_warning "找不到後端服務 PID 文件"
fi

# 停止前端
if [ -f "$FRONTEND_PID_FILE" ]; then
    FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
    if ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
        log_info "正在停止前端服務 (PID: $FRONTEND_PID)..."
        kill "$FRONTEND_PID" 2>/dev/null

        # 等待進程結束
        for i in {1..10}; do
            if ! ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
                break
            fi
            sleep 1
        done

        # 如果還沒結束，強制終止
        if ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
            log_warning "強制終止前端服務..."
            kill -9 "$FRONTEND_PID" 2>/dev/null
        fi

        log_success "前端服務已停止"
    else
        log_warning "前端服務未運行"
    fi
    rm -f "$FRONTEND_PID_FILE"
else
    log_warning "找不到前端服務 PID 文件"
fi

# 清理可能殘留的進程
log_info "清理殘留進程..."

# 清理 uvicorn 進程
pkill -f "uvicorn app.main:app" 2>/dev/null && log_info "已清理 uvicorn 進程"

# 清理 vite 進程
pkill -f "vite" 2>/dev/null && log_info "已清理 vite 進程"

echo ""
log_success "所有服務已停止"
echo ""
