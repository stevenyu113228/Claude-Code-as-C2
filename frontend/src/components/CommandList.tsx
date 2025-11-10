import React from 'react';
import { Command, Result } from '../types';

interface CommandListProps {
  commands: Command[];
  results: Result[];
  onCommandDelete: (id: number) => void;
}

export const CommandList: React.FC<CommandListProps> = ({ commands, results, onCommandDelete }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#4caf50';
      case 'sent':
        return '#2196f3';
      case 'pending':
        return '#ff9800';
      case 'failed':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'sent':
        return 'Sent';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  const getResultsByCommandId = (commandId: number) => {
    return results.filter((result) => result.command_id === commandId);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Command List</h2>
      {commands.length === 0 ? (
        <p style={styles.emptyMessage}>No commands</p>
      ) : (
        <div style={styles.commandList}>
          {commands.map((command) => (
            <div key={command.id} style={styles.commandCard}>
              <div style={styles.commandHeader}>
                <div style={styles.commandId}>
                  <span style={styles.label}>Command ID:</span>{' '}
                  <code style={styles.code}>#{command.id}</code>
                </div>
                <div style={styles.headerRight}>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(command.status),
                    }}
                  >
                    {getStatusText(command.status)}
                  </span>
                  <button
                    className="command-delete-btn"
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete command #${command.id}?`)) {
                        onCommandDelete(command.id);
                      }
                    }}
                    style={styles.deleteButton}
                    title="Delete command"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div style={styles.commandInfo}>
                <div style={styles.infoRow}>
                  <span style={styles.label}>Device:</span>{' '}
                  <code style={styles.deviceCode}>
                    {command.device_uuid.substring(0, 12)}...
                  </code>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.label}>Created:</span>{' '}
                  <span style={styles.time}>{formatDate(command.created_at)}</span>
                </div>
                {command.sent_at && (
                  <div style={styles.infoRow}>
                    <span style={styles.label}>Sent:</span>{' '}
                    <span style={styles.time}>{formatDate(command.sent_at)}</span>
                  </div>
                )}
                {command.completed_at && (
                  <div style={styles.infoRow}>
                    <span style={styles.label}>Completed:</span>{' '}
                    <span style={styles.time}>{formatDate(command.completed_at)}</span>
                  </div>
                )}
              </div>

              <div style={styles.promptSection}>
                <div style={styles.promptLabel}>Command Content:</div>
                <pre style={styles.promptText}>{command.prompt}</pre>
              </div>

              {getResultsByCommandId(command.id).map((result) => (
                <div key={result.id}>
                  {result.result && (
                    <div style={styles.resultSection}>
                      <div style={styles.sectionLabel}>Execution Result:</div>
                      <pre style={styles.resultText}>{result.result}</pre>
                    </div>
                  )}
                  {result.error && (
                    <div style={styles.errorSection}>
                      <div style={styles.sectionLabel}>Error Message:</div>
                      <pre style={styles.errorText}>{result.error}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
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
  emptyMessage: {
    textAlign: 'center',
    color: '#999',
    padding: '40px 20px',
    fontSize: '15px',
  },
  commandList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  commandCard: {
    backgroundColor: '#fafbfc',
    borderRadius: '10px',
    padding: '18px',
    border: '1px solid #e9ecef',
    transition: 'all 0.2s ease',
  },
  commandHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  commandId: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  label: {
    color: '#6c757d',
    fontSize: '13px',
    fontWeight: '500',
  },
  code: {
    backgroundColor: '#e7f3ff',
    padding: '4px 10px',
    borderRadius: '6px',
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#1976d2',
    fontWeight: '600',
  },
  deviceCode: {
    backgroundColor: '#f1f3f5',
    padding: '3px 8px',
    borderRadius: '6px',
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#495057',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '5px 14px',
    borderRadius: '20px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600',
  },
  commandInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '14px',
    paddingLeft: '2px',
  },
  infoRow: {
    fontSize: '13px',
    color: '#495057',
  },
  time: {
    color: '#6c757d',
    fontSize: '13px',
  },
  promptSection: {
    marginTop: '14px',
    padding: '14px',
    backgroundColor: '#e7f3ff',
    borderRadius: '8px',
    borderLeft: '4px solid #1976d2',
  },
  promptLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#0d47a1',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  promptText: {
    margin: 0,
    padding: '12px',
    backgroundColor: 'white',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    maxHeight: '180px',
    overflow: 'auto',
    lineHeight: '1.6',
    color: '#2c3e50',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  deleteButton: {
    padding: '6px 10px',
    fontSize: '16px',
    backgroundColor: '#f8f9fa',
    color: '#6c757d',
    border: '1px solid #dee2e6',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  resultSection: {
    marginTop: '14px',
    padding: '14px',
    backgroundColor: '#e8f5e9',
    borderRadius: '8px',
    borderLeft: '4px solid #4caf50',
  },
  errorSection: {
    marginTop: '14px',
    padding: '14px',
    backgroundColor: '#ffebee',
    borderRadius: '8px',
    borderLeft: '4px solid #f44336',
  },
  sectionLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#0d47a1',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  resultText: {
    margin: 0,
    padding: '12px',
    backgroundColor: 'white',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    maxHeight: '300px',
    overflow: 'auto',
    lineHeight: '1.6',
    color: '#2c3e50',
  },
  errorText: {
    margin: 0,
    padding: '12px',
    backgroundColor: 'white',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    maxHeight: '300px',
    overflow: 'auto',
    lineHeight: '1.6',
    color: '#d32f2f',
  },
};
