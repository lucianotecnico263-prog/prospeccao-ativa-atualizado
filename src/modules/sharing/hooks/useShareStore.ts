'use client';

/**
 * Hook useShareStore
 * 
 * Gerencia o estado de compartilhamento usando Zustand
 */

import { create } from 'zustand';
import type {
  SharePermission,
  PublicShareLink,
  ShareActivity,
  PermissionLevel,
  ShareInfo,
  ShareStoreState,
  ShareStoreActions,
} from '../types';

type ShareStore = ShareStoreState & ShareStoreActions;

export const useShareStore = create<ShareStore>((set) => ({
  // Estado inicial
  shareInfo: null,
  permissions: [],
  publicLinks: [],
  shareHistory: [],
  isLoading: false,
  error: null,

  // Ações
  setShareInfo: (info) =>
    set({
      shareInfo: info,
    }),

  setPermissions: (permissions) =>
    set({
      permissions,
    }),

  setPublicLinks: (links) =>
    set({
      publicLinks: links,
    }),

  addPermission: (permission) =>
    set((state) => ({
      permissions: [...state.permissions, permission],
    })),

  removePermission: (permissionId) =>
    set((state) => ({
      permissions: state.permissions.filter((p) => p.id !== permissionId),
    })),

  updatePermission: (permissionId, level) =>
    set((state) => ({
      permissions: state.permissions.map((p) =>
        p.id === permissionId ? { ...p, level } : p
      ),
    })),

  addPublicLink: (link) =>
    set((state) => ({
      publicLinks: [...state.publicLinks, link],
    })),

  removePublicLink: (linkId) =>
    set((state) => ({
      publicLinks: state.publicLinks.filter((l) => l.id !== linkId),
    })),

  addShareActivity: (activity) =>
    set((state) => ({
      shareHistory: [activity, ...state.shareHistory],
    })),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  reset: () =>
    set({
      shareInfo: null,
      permissions: [],
      publicLinks: [],
      shareHistory: [],
      error: null,
    }),
}));

/**
 * Hook para obter informações de compartilhamento
 */
export function useShareInfo() {
  return useShareStore((state) => state.shareInfo);
}

/**
 * Hook para obter permissões
 */
export function usePermissions() {
  return useShareStore((state) => state.permissions);
}

/**
 * Hook para obter links públicos
 */
export function usePublicLinks() {
  return useShareStore((state) => state.publicLinks);
}

/**
 * Hook para obter histórico de compartilhamento
 */
export function useShareHistory() {
  return useShareStore((state) => state.shareHistory);
}

/**
 * Hook para gerenciar permissões
 */
export function usePermissionManager() {
  const {
    permissions,
    addPermission,
    removePermission,
    updatePermission,
  } = useShareStore();

  const hasPermission = (userId: string, level: PermissionLevel) => {
    return permissions.some(
      (p) => p.userId === userId && p.level === level
    );
  };

  const getPermissionLevel = (userId: string) => {
    return permissions.find((p) => p.userId === userId)?.level || null;
  };

  return {
    permissions,
    addPermission,
    removePermission,
    updatePermission,
    hasPermission,
    getPermissionLevel,
  };
}

/**
 * Hook para gerenciar links públicos
 */
export function usePublicLinkManager() {
  const {
    publicLinks,
    addPublicLink,
    removePublicLink,
  } = useShareStore();

  const getActiveLinks = () => publicLinks.filter((l) => l.isActive);

  const hasExpiredLinks = () =>
    publicLinks.some(
      (l) =>
        l.expiresAt &&
        new Date(l.expiresAt) < new Date() &&
        l.isActive
    );

  return {
    publicLinks,
    addPublicLink,
    removePublicLink,
    getActiveLinks,
    hasExpiredLinks,
  };
}
