/**
 * Padronização de Erros e Respostas
 */

import { ApiResponse, ApiError } from '../types';
import { NextResponse } from 'next/server';

/**
 * Classe base para erros da aplicação
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(message: string, code = 'INTERNAL_ERROR', statusCode = 500, details?: Record<string, unknown>) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  public toJSON(): ApiError {
    return {
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details,
    };
  }
}

/**
 * Erros comuns pré-definidos
 */
export const Errors = {
  BadRequest: (message = 'Requisição inválida', details?: Record<string, unknown>) => 
    new AppError(message, 'BAD_REQUEST', 400, details),
  
  Unauthorized: (message = 'Não autorizado', details?: Record<string, unknown>) => 
    new AppError(message, 'UNAUTHORIZED', 401, details),
  
  Forbidden: (message = 'Acesso negado', details?: Record<string, unknown>) => 
    new AppError(message, 'FORBIDDEN', 403, details),
  
  NotFound: (message = 'Recurso não encontrado', details?: Record<string, unknown>) => 
    new AppError(message, 'NOT_FOUND', 404, details),
  
  Conflict: (message = 'Conflito de dados', details?: Record<string, unknown>) => 
    new AppError(message, 'CONFLICT', 409, details),
  
  Internal: (message = 'Erro interno do servidor', details?: Record<string, unknown>) => 
    new AppError(message, 'INTERNAL_ERROR', 500, details),

  Storage: (message = 'Erro na camada de armazenamento', details?: Record<string, unknown>) => 
    new AppError(message, 'STORAGE_ERROR', 500, details),
};

/**
 * Utilitários para criação de respostas padronizadas
 */
export const ResponseUtils = {
  success: <T>(data: T, message?: string): NextResponse => {
    return NextResponse.json({
      success: true,
      data,
      message,
    }, { status: 200 });
  },

  error: (error: unknown, statusCode = 500): NextResponse => {
    if (error instanceof AppError) {
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
      }, { status: error.statusCode });
    }

    const message = error instanceof Error ? error.message : String(error) || 'Erro desconhecido';
    return NextResponse.json({
      success: false,
      error: message,
    }, { status: statusCode });
  },

  badRequest: (message = 'Dados inválidos', details?: any): NextResponse => {
    return NextResponse.json({
      success: false,
      error: message,
      details,
    }, { status: 400 });
  },

  unauthorized: (message = 'Não autorizado'): NextResponse => {
    return NextResponse.json({
      success: false,
      error: message,
    }, { status: 401 });
  },

  forbidden: (message = 'Acesso negado'): NextResponse => {
    return NextResponse.json({
      success: false,
      error: message,
    }, { status: 403 });
  },

  notFound: (message = 'Recurso não encontrado'): NextResponse => {
    return NextResponse.json({
      success: false,
      error: message,
    }, { status: 404 });
  },

  serverError: (message = 'Erro interno do servidor'): NextResponse => {
    return NextResponse.json({
      success: false,
      error: message,
    }, { status: 500 });
  },
};
