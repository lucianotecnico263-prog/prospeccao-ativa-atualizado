/**
 * Interface Pública do Módulo Dashboard
 * 
 * Este arquivo define o contrato público do módulo Dashboard.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

export type { Activity } from '@/shared/types';
export { dashboardService } from './services';
