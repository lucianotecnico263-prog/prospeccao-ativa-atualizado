import { z } from 'zod';

/**
 * Validadores Zod para toda a aplicação
 * Utilizados para validação de entrada em formulários e APIs
 */

// ============================================
// Auth Validators
// ============================================

export const LoginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  confirmPassword: z.string().min(8, 'Mínimo 8 caracteres'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Senhas não conferem',
  path: ['confirmPassword'],
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

// ============================================
// File Validators
// ============================================

export const CreateFolderSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255, 'Nome muito longo'),
  parentId: z.string().optional(),
});

export type CreateFolderInput = z.infer<typeof CreateFolderSchema>;

export const UpdateFileSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255, 'Nome muito longo').optional(),
  folderId: z.string().optional(),
});

export type UpdateFileInput = z.infer<typeof UpdateFileSchema>;

// ============================================
// Sharing Validators
// ============================================

export const PermissionLevelSchema = z.enum(['viewer', 'editor', 'owner']);

export const ShareFileSchema = z.object({
  fileId: z.string().min(1, 'ID do arquivo é obrigatório'),
  userId: z.string().optional(),
  email: z.string().email('Email inválido').optional(),
  level: PermissionLevelSchema,
}).refine((data) => data.userId || data.email, {
  message: 'Deve fornecer userId ou email',
  path: ['userId'],
});

export type ShareFileInput = z.infer<typeof ShareFileSchema>;

// ============================================
// Search Validators
// ============================================

export const SearchQuerySchema = z.object({
  q: z.string().min(1, 'Termo de busca obrigatório'),
  filters: z.object({
    mimeType: z.string().optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    owner: z.string().optional(),
  }).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  sortBy: z.enum(['relevance', 'date', 'name', 'size']).default('relevance'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type SearchQueryInput = z.infer<typeof SearchQuerySchema>;

// ============================================
// Settings Validators
// ============================================

export const ThemeSchema = z.enum(['light', 'dark', 'auto']);

export const UpdateSettingsSchema = z.object({
  theme: ThemeSchema.optional(),
  language: z.string().optional(),
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  profilePublic: z.boolean().optional(),
  showActivity: z.boolean().optional(),
});

export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;

// ============================================
// Utility Functions
// ============================================

/**
 * Valida dados contra um schema Zod
 * @param schema - Schema Zod
 * @param data - Dados a validar
 * @returns Dados validados ou erro
 */
export function validateData<T>(schema: z.ZodSchema, data: unknown): { success: boolean; data?: T; error?: string } {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated as T };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
      return { success: false, error: message };
    }
    return { success: false, error: 'Erro de validação desconhecido' };
  }
}

/**
 * Valida dados de forma segura (não lança exceção)
 * @param schema - Schema Zod
 * @param data - Dados a validar
 * @returns Resultado da validação
 */
export function safeParse<T>(schema: z.ZodSchema, data: unknown) {
  return schema.safeParse(data) as z.SafeParseReturnType<unknown, T>;
}
