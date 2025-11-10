#!/bin/bash

# Claude Code Remote Control - 狀態檢查腳本
# 用法: ./status.sh

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 獲取腳本所在目錄
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# PID 文件
BACKEND_PID_FILE="$SCRIPT_DIR/.backend.pid"
FRONTEND_PID_FILE="$SCRIPT_DIR/.frontend.pid"

echo ""
echo "=========================================="
echo "  Claude Code Remote Control - 服務狀態"
echo "=========================================="
echo ""

# 檢查後端狀態
echo -e "${BLUE}後端服務:${NC}"
if [ -f "$BACKEND_PID_FILE" ]; then
    BACKEND_PID=$(cat "$BACKEND_PID_FILE")
    if ps -p "$BACKEND_PID" > /dev/null 2>&1; then
        echo -e "  狀態: ${GREEN}運行中${NC}"
        echo -e "  PID: $BACKEND_PID"
        echo -e "  地址: http://localhost:8000"

        # 檢查 HTTP 連接
        if curl -s http://localhost:8000/health > /dev/null 2>&1; then
            echo -e "  健康檢查: ${GREEN}通過${NC}"
        else
            echo -e "  健康檢查: ${RED}失敗${NC}"
        fi
    else
        echo -e "  狀態: ${RED}已停止${NC} (PID 文件存在但進程不存在)"
    fi
else
    echo -e "  狀態: ${RED}未運行${NC}"
fi

echo ""

# 檢查前端狀態
echo -e "${BLUE}前端服務:${NC}"
if [ -f "$FRONTEND_PID_FILE" ]; then
    FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
    if ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
        echo -e "  狀態: ${GREEN}運行中${NC}"
        echo -e "  PID: $FRONTEND_PID"
        echo -e "  地址: http://localhost:3000"

        # 檢查 HTTP 連接
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            echo -e "  健康檢查: ${GREEN}通過${NC}"
        else
            echo -e "  健康檢查: ${RED}失敗${NC}"
        fi
    else
        echo -e "  狀態: ${RED}已停止${NC} (PID 文件存在但進程不存在)"
    fi
else
    echo -e "  狀態: ${RED}未運行${NC}"
fi

echo ""

# 檢查端口佔用
echo -e "${BLUE}端口佔用:${NC}"
BACKEND_PORT=$(lsof -ti:8000 2>/dev/null)
FRONTEND_PORT=$(lsof -ti:3000 2>/dev/null)

if [ -n "$BACKEND_PORT" ]; then
    echo -e "  8000: ${GREEN}被佔用${NC} (PID: $BACKEND_PORT)"
else
    echo -e "  8000: ${YELLOW}空閒${NC}"
fi

if [ -n "$FRONTEND_PORT" ]; then
    echo -e "  3000: ${GREEN}被佔用${NC} (PID: $FRONTEND_PORT)"
else
    echo -e "  3000: ${YELLOW}空閒${NC}"
fi

echo ""

# 檢查資料庫
echo -e "${BLUE}資料庫:${NC}"
if [ -f "$SCRIPT_DIR/backend/claude_control.db" ]; then
    DB_SIZE=$(du -h "$SCRIPT_DIR/backend/claude_control.db" | cut -f1)
    echo -e "  狀態: ${GREEN}存在${NC}"
    echo -e "  大小: $DB_SIZE"
else
    echo -e "  狀態: ${YELLOW}未創建${NC}"
fi

echo ""

# 檢查日誌
echo -e "${BLUE}日誌文件:${NC}"
if [ -f "$SCRIPT_DIR/backend.log" ]; then
    BACKEND_LOG_SIZE=$(du -h "$SCRIPT_DIR/backend.log" | cut -f1)
    BACKEND_LOG_LINES=$(wc -l < "$SCRIPT_DIR/backend.log")
    echo -e "  後端日誌: ${GREEN}存在${NC} ($BACKEND_LOG_SIZE, $BACKEND_LOG_LINES 行)"
else
    echo -e "  後端日誌: ${YELLOW}不存在${NC}"
fi

if [ -f "$SCRIPT_DIR/frontend.log" ]; then
    FRONTEND_LOG_SIZE=$(du -h "$SCRIPT_DIR/frontend.log" | cut -f1)
    FRONTEND_LOG_LINES=$(wc -l < "$SCRIPT_DIR/frontend.log")
    echo -e "  前端日誌: ${GREEN}存在${NC} ($FRONTEND_LOG_SIZE, $FRONTEND_LOG_LINES 行)"
else
    echo -e "  前端日誌: ${YELLOW}不存在${NC}"
fi

echo ""
echo "=========================================="
echo ""
