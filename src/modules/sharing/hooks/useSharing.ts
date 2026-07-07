'use client';

import { useState, useCallback } from 'react';
import { useShareStore } from './useShareStore';
import type { PermissionLevel, ShareRecipient } from '../types';

export function useSharing() {
  const [isProcessing, setIsProcessing] = useState(false);
  const { 
    setShareInfo, 
    setPermissions, 
    addPermission, 
    removePermission: storeRemovePermission, 
    updatePermission: storeUpdatePermission,
    setError 
  } = useShareStore();

  const fetchShareInfo = useCallback(async (itemId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/sharing/${itemId}`);
      const result = await response.json();
      
      if (result.success) {
        setShareInfo(result.data);
        setPermissions(result.data.permissions);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Erro ao carregar informações de compartilhamento');
    } finally {
      setIsProcessing(false);
    }
  }, [setShareInfo, setPermissions, setError]);

  const shareItem = useCallback(async (
    itemId: string, 
    itemType: 'file' | 'folder', 
    recipients: ShareRecipient[], 
    level: PermissionLevel
  ) => {
    setIsProcessing(true);
    try {
      // O backend espera um email por vez ou o schema ShareFileSchema
      // Vamos adaptar para o formato da nossa API
      for (const recipient of recipients) {
        const response = await fetch('/api/sharing/share', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileId: itemId,
            email: recipient.email,
            userId: recipient.userId,
            level: level === 'owner' ? 'admin' : (level === 'editor' ? 'edit' : 'view'),
          }),
        });
        
        const result = await response.json();
        if (result.success) {
          // O resultado pode ser um array de permissões
          if (Array.isArray(result.data)) {
            result.data.forEach(p => addPermission(p));
          } else {
            addPermission(result.data);
          }
        } else {
          setError(result.error);
        }
      }
      return true;
    } catch (error) {
      setError('Erro ao compartilhar item');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [addPermission, setError]);

  const updatePermission = useCallback(async (itemId: string, permissionId: string, level: PermissionLevel) => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/sharing/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permissionId,
          level: level === 'owner' ? 'admin' : (level === 'editor' ? 'edit' : 'view'),
        }),
      });
      
      const result = await response.json();
      if (result.success) {
        storeUpdatePermission(permissionId, level);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Erro ao atualizar permissão');
    } finally {
      setIsProcessing(false);
    }
  }, [storeUpdatePermission, setError]);

  const removePermission = useCallback(async (itemId: string, permissionId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/sharing/${itemId}?permissionId=${permissionId}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      if (result.success) {
        storeRemovePermission(permissionId);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Erro ao remover permissão');
    } finally {
      setIsProcessing(false);
    }
  }, [storeRemovePermission, setError]);

  return {
    isProcessing,
    fetchShareInfo,
    shareItem,
    updatePermission,
    removePermission,
  };
}
