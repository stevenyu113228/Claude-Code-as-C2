export interface Device {
  id: number;
  uuid: string;
  hostname: string | null;
  ip_address: string | null;
  last_seen: string;
  status: string;
  created_at: string;
}

export interface Command {
  id: number;
  device_uuid: string;
  prompt: string;
  status: string;
  created_at: string;
  sent_at?: string;
  completed_at?: string;
}

export interface Result {
  id: number;
  command_id: number;
  device_uuid: string;
  result: string | null;
  error: string | null;
  created_at: string;
}

export interface WebSocketMessage {
  type: 'device_update' | 'command_created' | 'result_received';
  data: any;
}
