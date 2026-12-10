import api from './api';

export interface LogPayload {
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
  timestamp?: string;
}

export async function logError(error: Error | string, context: Record<string, unknown> = {}) {
  const payload: LogPayload = {
    message: typeof error === 'string' ? error : error.message,
    stack: typeof error === 'string' ? undefined : error.stack,
    context,
    timestamp: new Date().toISOString()
  };

  try {
    await api.post('/logs', payload);
  } catch {
    console.warn('Failed to send error log to the backend.');
  }
}
