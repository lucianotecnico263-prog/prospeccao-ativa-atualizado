/**
 * Interface Pública do Módulo Settings
 * 
 * Este arquivo define o contrato público do módulo Settings.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

export type { UserSettings, Theme } from '@/shared/types';
export { useSettings } from './hooks';
export { settingsService } from './services';
