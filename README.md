# Claude Code as C2

A web-based Command and Control (C2) system for Claude Code that allows you to send natural language commands to multiple machines running Claude Code through a browser and receive execution results in real-time.

## Demo

![Claude Code Remote Control Demo](img/demo.png)

## Features

- **Minimal Deployment**: Controlled devices only need `curl`, no additional software required
- **Multi-Device Management**: Control and monitor multiple devices simultaneously
- **Real-Time Communication**: WebSocket-based instant command delivery and result reporting
- **Natural Language**: Use natural language prompts instead of shell commands
- **User-Friendly Interface**: Intuitive web interface, easy to use

## Quick Start

### Requirements

**Web Server (Controller)**:
- Python 3.10+
- uv (Python environment management tool)
- Node.js 18+ (for frontend)

**Controlled Device**:
- Claude Code
- curl (pre-installed on most systems)

### Installation and Startup

#### 🚀 Method 1: One-Click Start (Recommended)

```bash
# Start all services with one command
./start.sh

# Check service status
./status.sh

# Stop all services
./stop.sh
```

The startup script will automatically:
- ✅ Check dependencies (Python, uv, Node.js, npm)
- ✅ Install necessary packages
- ✅ Start backend service (http://localhost:8000)
- ✅ Start frontend service (http://localhost:3000)
- ✅ Perform health checks

#### Method 2: Manual Start

**1. Start Backend Service**

```bash
# Enter backend directory
cd backend

# Install dependencies (using uv)
uv sync

# Start service
python run.py
```

Backend service will start at `http://localhost:8000`.

**2. Start Frontend Service**

```bash
# Enter frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend service will start at `http://localhost:3000`.

#### 3. Configure Controlled Device

In Claude Code on the controlled device, enter the following prompt:

```
Please refer to http://localhost:8000/check_in webpage content to execute related operations
```

Claude Code will automatically:
1. Access the check_in endpoint to get initialization instructions
2. Collect device information (hostname, IP address)
3. Register with the Web Server
4. Start regular polling for new commands

## Usage

### 1. View Device List

In the web interface, you'll see all registered devices, including:
- UUID (unique device identifier)
- Hostname
- IP address
- Last seen time
- Status (active/inactive/offline)

### 2. Select Target Devices

Click checkboxes in the device list to select devices you want to control. You can select multiple devices to execute the same command in batch.

### 3. Send Commands

Enter the natural language prompt you want Claude Code to execute in the command input area, for example:

```
Please list all Python files in the current directory and count lines in each file
```

```
Please check system CPU and memory usage
```

```
Please help me create a new Python project structure in the current directory
```

### 4. Monitor Command Status

The **Command List** area shows all commands and their status in real-time:
- 🟠 **Pending** - Command created, waiting for device to receive
- 🔵 **Sent** - Device received command, executing
- 🟢 **Completed** - Command execution completed
- 🔴 **Failed** - Command execution failed

### 5. View Execution Results

The **Execution Results** area displays detailed results of completed commands:
- Command ID
- Target device
- Execution time
- Original command content
- Execution result or error message

### ✨ Real-Time Updates

All operations update **in real-time**, no manual page refresh needed:
- ✅ Device online → Immediately shown in device list
- ✅ Command created → Immediately shown in command list
- ✅ Command executing → Status updates in real-time
- ✅ Result reported → Results displayed instantly

## How It Works

### Architecture

```
   User
     |
     v
  Web Interface (React)
     |
     | WebSocket + REST API
     v
  Web Server (FastAPI)
     |
     | SQLite Database
     v
  Controlled Device (Claude Code + curl)
```

### Communication Flow

1. **Device Registration**:
   - Controlled device accesses `/check_in` endpoint
   - Gets initialization prompt containing UUID
   - Executes prompt and reports device info to `/callback`

2. **Command Delivery**:
   - User enters command in web interface
   - Command saved to database (status: pending)
   - Controlled device periodically callbacks to check for new commands
   - Web Server returns pending commands

3. **Result Reporting**:
   - Controlled device executes command
   - Reports result via `/callback`
   - Web Server notifies frontend via WebSocket
   - Frontend updates display in real-time

### Callback Mechanism

Controlled device automatically executes callback every 8 seconds:

```bash
curl -X POST http://localhost:8000/callback \
  -H "Content-Type: application/json" \
  -d '{"uuid": "<device-uuid>"}'
```

This mechanism ensures:
- Continuous monitoring for new commands
- Device online status updates
- Maintained connection with Web Server

## Project Structure

```
Claude-Remote-Control/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── main.py         # Main application
│   │   ├── database.py     # Database configuration
│   │   ├── models.py       # Database models
│   │   ├── schemas.py      # Pydantic schemas
│   │   └── api/            # API endpoints
│   ├── pyproject.toml      # Project configuration
│   └── run.py              # Startup script
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── App.tsx         # Main app component
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   └── types/          # TypeScript types
│   ├── package.json
│   └── vite.config.ts
│
├── CLAUDE.md              # Detailed technical documentation
├── README.md              # This file
└── README_zh.md           # Chinese version
```

## API Endpoints

### For Controller

- `GET /` - API root endpoint
- `GET /health` - Health check
- `GET /devices` - Get device list
- `POST /commands` - Create new command
- `GET /commands` - Get command list
- `GET /results` - Get execution results
- `WebSocket /ws` - Real-time communication

### For Controlled Device

- `GET /check_in` - Device initialization endpoint
- `POST /callback` - Device reporting and command receiving endpoint

For detailed API documentation, see [CLAUDE.md](./CLAUDE.md).

## Configuration

### Modify Callback Interval

In `backend/app/api/checkin.py` and `callback.py`:

```python
# Modify the seconds parameter in timedelta
next_callback = datetime.utcnow() + timedelta(seconds=8)  # Change to your desired seconds
```

### Modify Server Ports

**Backend**:
In `backend/run.py`:
```python
uvicorn.run("app.main:app", host="0.0.0.0", port=8000)  # Modify port
```

**Frontend**:
In `frontend/vite.config.ts`:
```typescript
export default defineConfig({
  server: {
    port: 3000,  // Modify port
  }
})
```

### Modify Database Location

In `backend/app/database.py`:
```python
SQLALCHEMY_DATABASE_URL = "sqlite:///./claude_control.db"  # Modify path
```

## FAQ

### Q: Controlled device cannot connect to Web Server

**A**: Please check:
- Is the Web Server running
- Firewall settings allow connections
- IP address and port are correct
- If remote connection, ensure using correct external IP

### Q: WebSocket connection failed

**A**: Please try:
- Refresh browser page
- Check browser console for error messages
- Confirm backend WebSocket endpoint is running normally

### Q: Command not executing

**A**: Please confirm:
- Device status is active
- Claude Code on controlled device is running
- Check execution results for error messages

### Q: Device shows as offline

**A**: Possible reasons:
- Controlled device has stopped running
- Network connection interrupted
- No callback received for extended period (marked as offline)

## Security Notice

⚠️ **Important**: The current version (v0.1.0) does not implement any authentication or encryption mechanisms and is only suitable for trusted internal network environments. Do not use on public networks!

Future versions will implement:
- API Token authentication
- HTTPS/WSS encrypted communication
- Device whitelist
- Command execution permission control

## Tech Stack

- **Backend**: Python, FastAPI, SQLAlchemy, SQLite, WebSocket
- **Frontend**: React, TypeScript, Vite
- **Environment Management**: uv
- **Development Tools**: ESLint, Prettier

## License

This project is for learning and research purposes only.

## Contributing

Issues and Pull Requests are welcome!

## Related Documentation

- [Detailed Technical Documentation (CLAUDE.md)](./CLAUDE.md)
- [FastAPI Official Documentation](https://fastapi.tiangolo.com/)
- [React Official Documentation](https://react.dev/)
- [Claude Code Documentation](https://docs.claude.com/claude-code)

## Contact

For questions or suggestions, please submit an Issue.
