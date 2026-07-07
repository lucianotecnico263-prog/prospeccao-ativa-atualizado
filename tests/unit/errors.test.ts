import { describe, it, expect } from 'vitest';
import { AppError, Errors, ResponseUtils } from '@/shared/utils/errors';

describe('Error Utils', () => {
  it('AppError deve conter código e status code corretos', () => {
    const error = new AppError('Mensagem', 'TEST_CODE', 400);
    expect(error.message).toBe('Mensagem');
    expect(error.code).toBe('TEST_CODE');
    expect(error.statusCode).toBe(400);
  });

  it('Errors helper deve criar erros pré-definidos', () => {
    const error = Errors.NotFound('Não achei');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
  });

  it('ResponseUtils.success deve formatar resposta de sucesso', () => {
    const data = { id: 1 };
    const response = ResponseUtils.success(data, 'Sucesso');
    expect(response.success).toBe(true);
    expect(response.data).toEqual(data);
    expect(response.message).toBe('Sucesso');
  });

  it('ResponseUtils.error deve formatar resposta de erro a partir de AppError', () => {
    const appError = Errors.Forbidden('Negado');
    const response = ResponseUtils.error(appError);
    expect(response.success).toBe(false);
    expect(response.error).toBe('Negado');
    expect(response.message).toBe('FORBIDDEN');
  });
});
