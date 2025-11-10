import React, { useState } from 'react';

interface CommandInputProps {
  selectedDevices: string[];
  onSendCommand: (prompt: string) => void;
}

export const CommandInput: React.FC<CommandInputProps> = ({
  selectedDevices,
  onSendCommand,
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && selectedDevices.length > 0) {
      onSendCommand(prompt);
      setPrompt('');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Command Input</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.infoBox}>
          <p style={styles.infoText}>
            <strong>{selectedDevices.length}</strong> device(s) selected
          </p>
          {selectedDevices.length === 0 && (
            <p style={styles.warning}>Please select at least one device</p>
          )}
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter Claude Code prompt to execute...&#10;&#10;Example: Please check all Python files in the current directory and list all function names"
          style={styles.textarea}
          rows={6}
        />

        <button
          type="submit"
          disabled={selectedDevices.length === 0 || !prompt.trim()}
          style={{
            ...styles.button,
            ...(selectedDevices.length === 0 || !prompt.trim()
              ? styles.buttonDisabled
              : {}),
          }}
        >
          Send Command
        </button>
      </form>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '12px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  title: {
    margin: '0 0 20px 0',
    fontSize: '22px',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  infoBox: {
    padding: '14px 16px',
    backgroundColor: '#e7f3ff',
    borderRadius: '8px',
    borderLeft: '4px solid #1976d2',
  },
  infoText: {
    margin: 0,
    color: '#0d47a1',
    fontSize: '14px',
    fontWeight: '500',
  },
  warning: {
    margin: '10px 0 0 0',
    color: '#d97706',
    fontSize: '13px',
    fontWeight: '500',
  },
  textarea: {
    padding: '14px',
    fontSize: '14px',
    borderRadius: '8px',
    border: '1.5px solid #e0e0e0',
    resize: 'vertical',
    fontFamily: 'inherit',
    lineHeight: '1.6',
    transition: 'border-color 0.2s ease',
  },
  button: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: '600',
    backgroundColor: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 4px rgba(25, 118, 210, 0.2)',
  },
  buttonDisabled: {
    backgroundColor: '#e0e0e0',
    color: '#9e9e9e',
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
};
