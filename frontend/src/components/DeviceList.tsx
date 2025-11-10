import React from 'react';
import { Device } from '../types';

interface DeviceListProps {
  devices: Device[];
  selectedDevices: string[];
  onDeviceSelect: (uuid: string) => void;
  onDeviceDelete: (uuid: string) => void;
}

export const DeviceList: React.FC<DeviceListProps> = ({
  devices,
  selectedDevices,
  onDeviceSelect,
  onDeviceDelete,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#ff9800';
      case 'offline':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Device List</h2>
      {devices.length === 0 ? (
        <p style={styles.emptyMessage}>No devices</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Select</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>UUID</th>
              <th style={styles.th}>Hostname</th>
              <th style={styles.th}>IP Address</th>
              <th style={styles.th}>Last Seen</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr
                key={device.uuid}
                style={{
                  ...styles.tr,
                  backgroundColor: selectedDevices.includes(device.uuid)
                    ? '#e3f2fd'
                    : 'white',
                }}
              >
                <td style={styles.td}>
                  <input
                    type="checkbox"
                    checked={selectedDevices.includes(device.uuid)}
                    onChange={() => onDeviceSelect(device.uuid)}
                    style={styles.checkbox}
                  />
                </td>
                <td style={styles.td}>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(device.status),
                    }}
                  >
                    {device.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <code style={styles.code}>{device.uuid.substring(0, 8)}...</code>
                </td>
                <td style={styles.td}>{device.hostname || '-'}</td>
                <td style={styles.td}>{device.ip_address || '-'}</td>
                <td style={styles.td}>{formatDate(device.last_seen)}</td>
                <td style={styles.td}>
                  <button
                    className="device-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Are you sure you want to delete device ${device.hostname || device.uuid.substring(0, 8)}?`)) {
                        onDeviceDelete(device.uuid);
                      }
                    }}
                    style={styles.deleteButton}
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
  table: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: 0,
  },
  th: {
    backgroundColor: '#f8f9fa',
    color: '#495057',
    padding: '14px 16px',
    textAlign: 'left',
    fontWeight: '600',
    fontSize: '13px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '2px solid #e9ecef',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid #f1f3f5',
    fontSize: '14px',
    color: '#495057',
  },
  tr: {
    transition: 'background-color 0.15s ease',
  },
  checkbox: {
    cursor: 'pointer',
    width: '18px',
    height: '18px',
    accentColor: '#1976d2',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '5px 14px',
    borderRadius: '20px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  code: {
    backgroundColor: '#f1f3f5',
    padding: '4px 8px',
    borderRadius: '6px',
    fontFamily: 'monospace',
    fontSize: '13px',
    color: '#495057',
  },
  deleteButton: {
    padding: '6px 14px',
    fontSize: '13px',
    backgroundColor: '#f8f9fa',
    color: '#6c757d',
    border: '1px solid #dee2e6',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontWeight: '500',
  },
};
