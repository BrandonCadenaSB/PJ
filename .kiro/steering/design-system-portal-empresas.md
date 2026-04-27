---
inclusion: manual
---

# Design System — Portal Empresas Seguros Bolívar

Guía de diseño extraída de los mockups de Figma del Portal Empresas.
Referencia Figma: https://www.figma.com/design/l7RRp6qb5pLeR4Wbc6UMee/Pagos-en-línea--Copy-?node-id=48-13845

---

## Proyecto Base

| Aspecto | Valor |
|---------|-------|
| Nombre | `persona-juridica` |
| Framework | Angular 21 (standalone components, signals) |
| Estilos | SCSS |
| Test Runner | Vitest 4.x |
| Formatter | Prettier (single quotes, 100 chars) |
| SSR | Habilitado (`@angular/ssr` + Express 5) |
| Registry | JFrog Artifactory (`.npmrc` configurado) |
| Prefix | `app` |

### Dependencias por instalar

- `primeng` — Componentes UI
- `primeicons` — Íconos
- `@angular/animations` — Requerido por PrimeNG
- `fast-check` — Property-based testing (devDependency)

---

## Estructura de Carpetas Objetivo

```
src/app/
  core/                    → Servicios singleton, interceptors, guards
    services/
      api.service.ts       → Servicio centralizado HTTP genérico
    interceptors/
      auth.interceptor.ts
      tenant.interceptor.ts
      error.interceptor.ts
      loading.interceptor.ts
    guards/
      auth.guard.ts
  shared/                  → Componentes reutilizables (átomos y moléculas)
    atoms/                 → Componentes indivisibles
      badge-estado/
      boton-primario/
      boton-secundario/
    molecules/             → Composiciones de átomos
      filtro-barra/
      card-acceso/
    pipes/
      currency-cop.pipe.ts
      mask-data.pipe.ts
    utils/
      currency-formatter.ts
      table-serializer.ts
  layout/                  → Layout general (header, sidebar, footer)
    layout.ts
    header/
    sidebar/
    footer/
  auth/                    → Módulo de login (lazy loaded)
    login/
  dashboard/               → Home / Dashboard (lazy loaded)
    dashboard.ts
    quick-access-card/
    carousel-section/
  cartera/                 → Módulo de cartera (lazy loaded)
    cartera.ts
    cartera-filters/
    cartera-table/
    finanseguros-table/
  historial-pagos/         → Módulo de historial (lazy loaded)
    historial-pagos.ts
    historial-filters/
    historial-table/
  environments/
    environment.ts
    environment.development.ts
    environment.staging.ts
    environment.production.ts
```

---

## Convenciones del Proyecto

### Archivos Angular 21

- Componentes: `nombre.ts` (no `.component.ts`) — patrón Angular 21
- Templates: `nombre.html`
- Estilos: `nombre.scss`
- Tests: `nombre.spec.ts`
- Servicios: `nombre.service.ts`
- Guards: `nombre.guard.ts`
- Interceptors: `nombre.interceptor.ts`
- Pipes: `nombre.pipe.ts`

### Patrones Angular 21

```typescript
// ✅ Standalone component con signals
@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly userName = signal('');
}

// ✅ Servicio con inject()
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(ENVIRONMENT);
}

// ✅ Guard funcional
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.isAuthenticated() ? true : inject(Router).createUrlTree(['/login']);
};
```

### Testing con Vitest

```typescript
// ✅ Tests con Vitest (NO Jest)
import { describe, it, expect } from 'vitest';
import { formatCurrency } from './currency-formatter';

describe('formatCurrency', () => {
  it('should format positive numbers as COP', () => {
    expect(formatCurrency(1250000)).toBe('$1.250.000');
  });
});
```

### Estilos SCSS

```scss
// ✅ Usar variables SCSS que mapean a CSS custom properties
// En styles.scss (global)
:root {
  --color-primary: #1B7D3A;
  --color-primary-dark: #145A2B;
  --color-accent: #F5C518;
  // ...
}

// En componentes, usar las variables
.header {
  background: var(--color-bg-card);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
}
```

---

## Paleta de Colores

### Colores Primarios

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-primary` | `#1B7D3A` | Verde institucional — sidebar activo, links, acentos |
| `--color-primary-dark` | `#145A2B` | Fondo login, hover botones |
| `--color-primary-light` | `#E8F5E9` | Fondos suaves, badges "Aprobado" |

### Colores Secundarios

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-accent` | `#F5C518` | Amarillo dorado — botones CTA, tabs activos |
| `--color-accent-light` | `#FFF8E1` | Hover botones amarillos |

### Colores Neutros

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-bg-page` | `#F5F5F5` | Fondo general |
| `--color-bg-card` | `#FFFFFF` | Fondo cards, modales, tablas |
| `--color-text-primary` | `#212121` | Texto principal |
| `--color-text-secondary` | `#757575` | Texto secundario |
| `--color-border` | `#E0E0E0` | Bordes cards, separadores |
| `--color-border-table` | `#C8E6C9` | Bordes verdes de filas de tabla |

### Colores de Estado

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-success` | `#4CAF50` | Badge "Aprobado" |
| `--color-success-bg` | `#E8F5E9` | Fondo badge "Aprobado" |
| `--color-error` | `#F44336` | Badge "Rechazado" |
| `--color-error-bg` | `#FFEBEE` | Fondo badge "Rechazado" |

---

## Tipografía

| Elemento | Tamaño | Peso | Color |
|----------|--------|------|-------|
| h1 (título página) | 24px | 700 | `--color-text-primary` |
| h2 (subtítulo) | 20px | 600 | `--color-text-primary` |
| Título card | 16px | 600 | `--color-text-primary` |
| Cuerpo | 14px | 400 | `--color-text-primary` |
| Texto secundario | 14px | 400 | `--color-text-secondary` |
| Tabla header | 14px | 600 | `--color-text-primary` |
| Tabla body | 14px | 400 | `--color-text-primary` |
| Labels | 12px | 400 | `--color-text-secondary` |
| Botón CTA | 14px | 600 | `--color-primary` o blanco |

---

## Espaciado

| Token | Valor |
|-------|-------|
| `--spacing-xs` | 4px |
| `--spacing-sm` | 8px |
| `--spacing-md` | 16px |
| `--spacing-lg` | 24px |
| `--spacing-xl` | 32px |

---

## Componentes de Layout

### Header (64px)
- Fondo blanco, `box-shadow: 0 2px 4px rgba(0,0,0,0.08)`
- Logo SB izquierda, avatar + nombre + "Perfil" derecha

### Sidebar (240px)
- Fondo blanco, secciones colapsables
- "Recaudo" → Cartera, Transferencias, Historial de pagos
- "Administración de usuarios"
- Item activo: fondo verde claro + borde izquierdo verde

### Footer (52px)
- Fondo blanco, links verdes centrados
- "Política de tratamiento de datos", "Términos y condiciones de uso"

### Content Area
- Padding: 24px–32px, fondo `#F5F5F5`

---

## Componentes UI — Mapeo PrimeNG

| Diseño | PrimeNG | Notas |
|--------|---------|-------|
| Input búsqueda | `p-inputtext` + `p-inputgroup` | Con ícono lupa |
| Dropdown categoría | `p-dropdown` | |
| Date picker | `p-calendar` | |
| Tabla con selección | `p-table` + `selectionMode="checkbox"` | |
| Tabs | `p-tabView` | Tab activo con borde amarillo |
| Botón primario | `p-button` + `p-button-rounded` | Fondo amarillo |
| Botón outline | `p-button` + `p-button-outlined p-button-rounded` | Borde amarillo |
| Badge estado | `p-tag` | severity para colores |
| Breadcrumb | `p-breadcrumb` | |
| Avatar | `p-avatar` | |
| Checkbox | `p-checkbox` | |
| Toast | `p-toast` | Para notificaciones |
| Paginador | `p-paginator` | |

---

## Estilos de Botones

### Primario (CTA)
- Fondo: `--color-accent`, border-radius: 20px
- Texto: oscuro o `--color-primary`

### Secundario (Outline)
- Borde: `--color-accent`, fondo: blanco
- Texto: `--color-primary`, border-radius: 20px

### Link
- Texto: `--color-primary`, subrayado, sin borde ni fondo

---

## Login

- Layout dividido: 60% verde oscuro (ondas) + 40% blanco (card)
- Panel izquierdo: logo SB + "¡Bienvenido!" + texto descriptivo
- Panel derecho: botón Google, input email, botón "Ingresar" amarillo, reCAPTCHA
- Responsive < 1024px: stack vertical

---

## Badges de Estado

- **Aprobado**: fondo `--color-success-bg`, texto `--color-success`, border-radius 16px
- **Rechazado**: fondo `--color-error-bg`, texto `--color-error`, border-radius 16px

---

## Responsive

- Breakpoint: 1024px
- Sidebar colapsable
- Cards: 3 columnas → 1 columna
- Tablas: scroll horizontal
- Login: vertical stack

---

## Comandos del Proyecto

```bash
# Desarrollo
npm start              # ng serve (dev server)

# Build
npm run build          # ng build (producción)

# Tests
npm test               # Vitest (unit tests)

# Formato
npx prettier --write . # Formatear código
```
