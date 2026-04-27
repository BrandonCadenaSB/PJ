/**
 * Representa un item del menú lateral (sidebar).
 * Soporta estructura jerárquica con hijos colapsables
 * para secciones como "Recaudo" con subitems.
 */
export interface MenuItem {
  /** Texto visible del item de menú. */
  label: string;
  /** Ruta de navegación (opcional para items padre con hijos). */
  route?: string;
  /** Clase de ícono PrimeIcons (e.g., "pi pi-file"). */
  icon?: string;
  /** Subitems del menú para secciones colapsables. */
  children?: MenuItem[];
  /** Indica si la sección está expandida (solo para items con hijos). */
  expanded?: boolean;
}
