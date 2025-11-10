import { useState, useEffect } from 'react';
import { DeviceList } from './components/DeviceList';
import { CommandInput } from './components/CommandInput';
import { CommandList } from './components/CommandList';
import { useWebSocket } from './hooks/useWebSocket';
import { Device, Command, Result } from './types';

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [commands, setCommands] = useState<Command[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [showCopied, setShowCopied] = useState(false);

  const { isConnected, lastMessage } = useWebSocket('ws://localhost:8000/ws');

  // 初始載入資料
  useEffect(() => {
    fetchDevices();
    fetchCommands();
    fetchResults();
  }, []);

  // Handle WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      console.log('Received WebSocket message:', lastMessage);
      switch (lastMessage.type) {
        case 'device_update':
          fetchDevices();
          break;
        case 'command_created':
          fetchCommands();
          break;
        case 'result_received':
          fetchResults();
          fetchCommands();
          break;
      }
    }
  }, [lastMessage]);

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/devices');
      const data = await response.json();
      setDevices(data);
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    }
  };

  const fetchCommands = async () => {
    try {
      const response = await fetch('/api/commands');
      const data = await response.json();
      console.log('fetchCommands received data:', data);
      setCommands(data);
      console.log('commands state updated');
    } catch (error) {
      console.error('Failed to fetch commands:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await fetch('/api/results');
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Failed to fetch results:', error);
    }
  };

  const handleDeviceSelect = (uuid: string) => {
    setSelectedDevices((prev) =>
      prev.includes(uuid)
        ? prev.filter((id) => id !== uuid)
        : [...prev, uuid]
    );
  };

  const handleSendCommand = async (prompt: string) => {
    try {
      const response = await fetch('/api/commands', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          device_uuids: selectedDevices,
          prompt: prompt,
        }),
      });

      if (response.ok) {
        alert('Command sent!');
        fetchCommands();
      } else {
        alert('Failed to send command');
      }
    } catch (error) {
      console.error('Failed to send command:', error);
      alert('Failed to send command');
    }
  };

  const handleDeviceDelete = async (uuid: string) => {
    try {
      const response = await fetch(`/api/devices/${uuid}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Device deleted');
        fetchDevices();
        fetchCommands();
        fetchResults();
        // Remove from selection if deleted device was selected
        setSelectedDevices(prev => prev.filter(id => id !== uuid));
      } else {
        alert('Failed to delete device');
      }
    } catch (error) {
      console.error('Failed to delete device:', error);
      alert('Failed to delete device');
    }
  };

  const handleCommandDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/commands/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Command deleted');
        fetchCommands();
        fetchResults();
      } else {
        alert('Failed to delete command');
      }
    } catch (error) {
      console.error('Failed to delete command:', error);
      alert('Failed to delete command');
    }
  };

  const handleCopyPrompt = async () => {
    const prompt = 'Please refer to http://localhost:8000/check_in webpage content to execute related operations';
    try {
      await navigator.clipboard.writeText(prompt);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
      alert('Copy failed, please copy manually');
    }
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.title}>Claude Code Remote Control</h1>
        <div style={styles.status}>
          <span
            style={{
              ...styles.statusDot,
              backgroundColor: isConnected ? '#4caf50' : '#f44336',
            }}
          />
          <span style={styles.statusText}>
            {isConnected ? 'WebSocket Connected' : 'WebSocket Disconnected'}
          </span>
        </div>
      </header>

      <main style={styles.main}>
        <div
          className="help-icon"
          style={styles.helpIcon}
          title="Click to copy controlled device connection prompt"
          onClick={handleCopyPrompt}
        >
          {showCopied ? '✓' : '❓'}
          <div className="help-tooltip" style={styles.helpTooltip}>
            <p style={styles.tooltipTitle}>
              {showCopied ? '✅ Copied to clipboard!' : 'Click to Copy Prompt'}
            </p>
            <p style={styles.tooltipText}>
              In the controlled device's Claude Code, enter the following prompt:
            </p>
            <pre style={styles.tooltipCode}>
Please refer to http://localhost:8000/check_in webpage content to execute related operations
            </pre>
          </div>
        </div>

        <DeviceList
          devices={devices}
          selectedDevices={selectedDevices}
          onDeviceSelect={handleDeviceSelect}
          onDeviceDelete={handleDeviceDelete}
        />

        <CommandInput
          selectedDevices={selectedDevices}
          onSendCommand={handleSendCommand}
        />

        <CommandList
          commands={commands}
          results={results}
          onCommandDelete={handleCommandDelete}
        />
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  app: {
    minHeight: '100vh',
    backgroundColor: '#e0e0e0',
  },
  header: {
    backgroundColor: '#1976d2',
    color: 'white',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  title: {
    margin: 0,
    fontSize: '28px',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '14px',
  },
  main: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '30px 20px',
    position: 'relative',
  },
  helpIcon: {
    position: 'fixed',
    bottom: '30px',
    right: '30px',
    width: '50px',
    height: '50px',
    backgroundColor: '#1976d2',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    cursor: 'pointer',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
    zIndex: 1000,
    transition: 'all 0.3s',
    userSelect: 'none',
  },
  helpTooltip: {
    position: 'absolute',
    bottom: '60px',
    right: '0',
    width: '350px',
    backgroundColor: '#fff3cd',
    border: '2px solid #ffc107',
    borderRadius: '8px',
    padding: '15px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    opacity: 0,
    visibility: 'hidden',
    transition: 'all 0.3s',
    pointerEvents: 'none',
  },
  tooltipTitle: {
    margin: '0 0 10px 0',
    fontWeight: 'bold',
    fontSize: '15px',
    color: '#856404',
  },
  tooltipText: {
    margin: '0 0 10px 0',
    color: '#856404',
    fontSize: '13px',
  },
  tooltipCode: {
    margin: 0,
    padding: '10px',
    backgroundColor: '#fff',
    border: '1px solid #ffc107',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#333',
    whiteSpace: 'pre-wrap',
  },
};

export default App;
