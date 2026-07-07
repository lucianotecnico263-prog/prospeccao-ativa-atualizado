/**
 * Logger Centralizado
 * 
 * Responsável por registrar eventos, erros e auditoria.
 */

import { ActivityAction } from '../types';
import { env } from '@/config/env';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  userId?: string;
}

class Logger {
  private isDevelopment = env.nodeEnv === 'development';

  private formatEntry(entry: LogEntry): string {
    const contextStr = entry.context ? ` [${entry.context}]` : '';
    const userIdStr = entry.userId ? ` (User: ${entry.userId})` : '';
    return `[${entry.timestamp}] ${entry.level.toUpperCase()}${contextStr}${userIdStr}: ${entry.message}`;
  }

  private log(level: LogLevel, message: string, options: { context?: string; data?: any; userId?: string } = {}) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...options,
    };

    const formatted = this.formatEntry(entry);

    // No console em desenvolvimento
    if (this.isDevelopment || level === 'error' || level === 'warn') {
      switch (level) {
        case 'info':
          console.info(formatted, entry.data || '');
          break;
        case 'warn':
          console.warn(formatted, entry.data || '');
          break;
        case 'error':
          console.error(formatted, entry.data || '');
          break;
        case 'debug':
          console.debug(formatted, entry.data || '');
          break;
      }
    }

    // Em produção, aqui poderíamos enviar para um serviço externo (Sentry, Loggly, etc.)
  }

  public info(message: string, context?: string, data?: any) {
    this.log('info', message, { context, data });
  }

  public warn(message: string, context?: string, data?: any) {
    this.log('warn', message, { context, data });
  }

  public error(message: string, context?: string, data?: any) {
    this.log('error', message, { context, data });
  }

  public debug(message: string, context?: string, data?: any) {
    this.log('debug', message, { context, data });
  }

  /**
   * Registra uma atividade de auditoria (interação do usuário)
   */
  public async audit(action: ActivityAction, userId: string, details: { fileId?: string; metadata?: any } = {}) {
    const message = `Audit: ${action}`;
    this.log('info', message, { context: 'AUDIT', userId, data: details });

    // Aqui poderíamos salvar no banco de dados via Prisma se estivéssemos no Server Side
    // Como o logger pode ser usado no Client, a auditoria persistente deve ser via API
    try {
      // Exemplo de chamada de API para persistência de auditoria
      // await fetch('/api/activities', { method: 'POST', body: JSON.stringify({ action, userId, ...details }) });
    } catch (err) {
      this.error('Falha ao persistir log de auditoria', 'AUDIT', err);
    }
  }
}

export const logger = new Logger();
