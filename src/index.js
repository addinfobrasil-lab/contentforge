// ContentForge - ES6 Module Entry Point
// Este arquivo serve como ponto de entrada para modulos ES6
// Uso: <script type="module" src="src/index.js"></script>

// Re-exportar funcoes de features.js quando convertido para modulos
// Por enquanto, as funcoes estao disponiveis globalmente

// Configuracao de modulos
export const MODULE_VERSION = '2.3.0';
export const MODULE_NAME = 'ContentForge';

// Utilitarios exportados
export function getModuleInfo() {
  return { version: MODULE_VERSION, name: MODULE_NAME, functions: Object.keys(window).filter(k => typeof window[k] === 'function').length };
}

// Inicializacao do modulo
export function initModule() {
  console.log('ContentForge module v' + MODULE_VERSION + ' initialized');
  return true;
}