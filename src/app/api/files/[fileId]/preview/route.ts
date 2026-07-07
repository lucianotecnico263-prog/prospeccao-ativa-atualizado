import { NextRequest, NextResponse } from 'next/server';
import { storageService } from '@/lib/storage';
import { logger } from '@/shared/utils/logger';
import { AppError } from '@/shared/utils/errors';

/**
 * Rota de API para Preview de Arquivos
 * Retorna o conteúdo do arquivo com o mimeType correto para visualização no navegador
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string } }
) {
  const { fileId } = params;

  try {
    logger.info(`Solicitando preview do arquivo: ${fileId}`, 'API_Preview');

    // 1. Obter metadados
    const metadataRes = await storageService.getMetadata(fileId);
    if (!metadataRes.success || !metadataRes.data) {
      throw new AppError('Arquivo não encontrado', 'NOT_FOUND');
    }

    const { mimeType } = metadataRes.data;

    // 2. Obter o provedor e o token
    const provider = (storageService as any).getProvider();
    const client = (provider as any).client;
    const accessToken = await client.getAccessToken();

    if (!accessToken) {
      throw new AppError('Não autenticado com o provedor de armazenamento', 'AUTH_ERROR');
    }

    const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

    const response = await fetch(downloadUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Erro na Google Drive API: ${response.status}`, 'API_Preview', { error: errorText });
      return NextResponse.json(
        { error: 'Erro ao obter preview do Google Drive' },
        { status: response.status }
      );
    }

    // 3. Retornar o conteúdo como stream com o mimeType correto
    const stream = response.body;
    const responseHeaders = new Headers();
    responseHeaders.set('Content-Type', mimeType);
    responseHeaders.set('Content-Disposition', 'inline'); // Abrir no navegador, não baixar

    return new Response(stream, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Erro interno no preview';
    logger.error(`Falha no preview do arquivo ${fileId}: ${errMsg}`, 'API_Preview', error);
    
    return NextResponse.json(
      { error: errMsg },
      { status: error instanceof AppError && error.errorCode === 'NOT_FOUND' ? 404 : 500 }
    );
  }
}
