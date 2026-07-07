import { NextRequest, NextResponse } from 'next/server';
import { storageService } from '@/lib/storage';
import { logger } from '@/shared/utils/logger';
import { AppError } from '@/shared/utils/errors';

/**
 * Rota de API para Streaming de Vídeo
 * Atua como um proxy para a Google Drive API, injetando o token de autenticação
 * e suportando requisições de Range (seek)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string } }
) {
  const { fileId } = params;
  const range = request.headers.get('range');

  try {
    logger.info(`Iniciando streaming do arquivo: ${fileId}`, 'API_Stream');

    // 1. Obter metadados para saber o tamanho total e mimeType
    const metadataRes = await storageService.getMetadata(fileId);
    if (!metadataRes.success || !metadataRes.data) {
      throw new AppError('Arquivo não encontrado', 'NOT_FOUND');
    }

    const { size, mimeType } = metadataRes.data;

    // 2. Preparar headers para a Google Drive API
    const headers: Record<string, string> = {
      'Accept-Encoding': 'identity',
    };

    if (range) {
      headers['Range'] = range;
      logger.info(`Solicitação de Range: ${range}`, 'API_Stream');
    }

    // 3. Obter o provedor e o token (via Storage Layer interna)
    // Como estamos no backend, podemos acessar o client do provider
    // Nota: Em uma implementação real, o StorageService deveria fornecer um stream direto
    // Para esta Sprint, vamos usar o fetch diretamente com o token do client
    const provider = (storageService as any).getProvider(); // Acesso interno para obter token
    const client = (provider as any).client;
    const accessToken = await client.getAccessToken();

    if (!accessToken) {
      throw new AppError('Não autenticado com o provedor de armazenamento', 'AUTH_ERROR');
    }

    const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

    const response = await fetch(downloadUrl, {
      headers: {
        ...headers,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok && response.status !== 206) {
      const errorText = await response.text();
      logger.error(`Erro na Google Drive API: ${response.status}`, 'API_Stream', { error: errorText });
      return NextResponse.json(
        { error: 'Erro ao obter stream do Google Drive' },
        { status: response.status }
      );
    }

    // 4. Repassar o stream com os headers corretos
    const stream = response.body;
    const responseHeaders = new Headers();
    
    responseHeaders.set('Content-Type', mimeType);
    responseHeaders.set('Accept-Ranges', 'bytes');
    
    if (response.status === 206) {
      responseHeaders.set('Content-Range', response.headers.get('Content-Range') || '');
      responseHeaders.set('Content-Length', response.headers.get('Content-Length') || '');
      return new Response(stream, {
        status: 206,
        headers: responseHeaders,
      });
    }

    responseHeaders.set('Content-Length', size.toString());
    return new Response(stream, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Erro interno no streaming';
    logger.error(`Falha no streaming do arquivo ${fileId}: ${errMsg}`, 'API_Stream', error);
    
    return NextResponse.json(
      { error: errMsg },
      { status: error instanceof AppError && error.errorCode === 'NOT_FOUND' ? 404 : 500 }
    );
  }
}
