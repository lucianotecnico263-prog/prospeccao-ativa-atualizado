/**
 * Interface Pública do Módulo Auth
 * 
 * Este arquivo define o contrato público do módulo Auth.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

export type { User, Session, AuthResponse } from '@/shared/types';
export { useAuth } from './hooks';
export { authService } from './services';
