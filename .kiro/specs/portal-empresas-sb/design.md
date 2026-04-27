# Documento de Diseño — Portal Empresas Seguros Bolívar

## Visión General

Este documento describe el diseño técnico del Portal Empresas Seguros Bolívar, una aplicación web Angular 21 que permite a empresas (personas jurídicas) gestionar su cartera de pólizas, consultar historial de pagos y acceder a servicios de recaudo.

El diseño se basa en los 14 requerimientos definidos en `requirements.md` y sigue los lineamientos del sistema de diseño institucional documentado en el steering file `design-system-portal-empresas.md`.

**Decisiones clave de diseño:**

- **Angular 21 con standalone components y signals**: Se adopta el patrón moderno de Angular sin NgModules, usando `signal()` para reactividad local y `inject()` para inyección de dependencias.
- **Diseño atómico de dos niveles**: Átomos (componentes indivisibles) y moléculas (composiciones de átomos) para maximizar reutilización.
- **PrimeNG como librería UI base**: Componentes pre-construidos con tema personalizado institucional, evitando desarrollo de componentes UI desde cero.
- **Servicio API centralizado con cadena de interceptors**: Un único punto de entrada para todas las llamadas HTTP, con interceptors encadenados para auth, tenant, errores y loading.
- **Lazy loading por feature**: Cada módulo (auth, dashboard, cartera, historial-pagos) se carga bajo demanda para optimizar el bundle inicial.
- **SSR habilitado**: Server-Side Rendering con `@angular/ssr` + Express 5 para mejorar SEO y tiempo de primera pintura.

**Referencia de diseño:** [Figma — Pagos en línea (Persona Jurídica)](https://www.figma.com/design/l7RRp6qb5pLeR4Wbc6UMee/Pagos-en-línea--Copy-?node-id=48-13845)

---

## Arquitectura

### Diagrama de Arquitectura General

```mermaid
graph TB
    subgraph "Navegador del Usuario"
        APP[Angular 21 SPA + SSR]
    end

    subgraph "Capa de Presentación"
        LOGIN[Auth / Login]
        LAYOUT[Layout General]
        DASH[Dashboard]
        CART[Cartera]
        HIST[Historial Pagos]
    end

    subgraph "Capa Core"
        API[ApiService<br/>HttpClient genérico]
        AUTH_INT[Auth Interceptor<br/>withCredentials]
        TENANT_INT[Tenant Interceptor<br/>X-Tenant-Id]
        ERROR_INT[Error Interceptor<br/>Manejo centralizado]
        LOAD_INT[Loading Interceptor<br/>Indicador global]
        GUARD[Auth Guard<br/>Funcional]
        AUTH_SVC[Auth Service<br/>Mock inicial]
    end

    subgraph "Capa Shared"
        ATOMS[Átomos<br/>Badge, Botones]
        MOLECULES[Moléculas<br/>Filtro Barra, Card Acceso]
        PIPES[Pipes<br/>CurrencyCop, MaskData]
        UTILS[Utilidades<br/>Formatter, Serializer]
    end

    subgraph "Backend APIs"
        REST[APIs REST<br/>Cartera, Pagos, Auth]
    end

    APP --> LOGIN & LAYOUT
    LAYOUT --> DASH & CART & HIST
    DASH & CART & HIST --> MOLECULES & ATOMS & PIPES
    CART & HIST & DASH --> API
    API --> AUTH_INT --> TENANT_INT --> ERROR_INT --> LOAD_INT --> REST
    GUARD --> AUTH_SVC
    LAYOUT --> GUARD
```

### Diagrama de Cadena de Interceptors

```mermaid
sequenceDiagram
    participant C as Componente
    participant API as ApiService
    participant AI as Auth Interceptor
    participant TI as Tenant Interceptor
    participant LI as Loading Interceptor
    participant EI as Error Interceptor
    participant S as Servidor API

    C->>API: get<T>('/cartera/polizas')
    API->>AI: HttpRequest
    AI->>AI: withCredentials = true
    AI->>TI: HttpRequest + credentials
    TI->>TI: Header X-Tenant-Id
    TI->>LI: HttpRequest + tenant
    LI->>LI: loadingSignal.set(true)
    LI->>S: HttpRequest final
    S-->>LI: HttpResponse / HttpError
    LI->>LI: loadingSignal.set(false)
    alt Error HTTP
        LI-->>EI: HttpErrorResponse
        EI->>EI: Clasificar error (401, 403, 404, 422, 429, 500)
        EI-->>C: Error manejado / Redirect
    else Éxito
        LI-->>C: HttpResponse<T>
    end
```

### Diagrama de Rutas y Lazy Loading

```mermaid
graph LR
    subgraph "Rutas Públicas"
        R_LOGIN["/login<br/>LoginComponent"]
    end

    subgraph "Rutas Protegidas (authGuard)"
        R_ROOT["/ → redirect /dashboard"]
        R_DASH["/dashboard<br/>DashboardComponent"]
        R_CART["/cartera<br/>CarteraComponent"]
        R_TRANS["/transferencias<br/>TransferenciasComponent"]
        R_HIST["/historial-pagos<br/>HistorialPagosComponent"]
        R_WILD["/** → redirect /dashboard"]
    end

    R_ROOT --> R_DASH
    R_WILD --> R_DASH

    style R_LOGIN fill:#E8F5E9
    style R_DASH fill:#FFF8E1
    style R_CART fill:#FFF8E1
    style R_TRANS fill:#FFF8E1
    style R_HIST fill:#FFF8E1
```

### Decisiones Arquitectónicas

| Decisión | Justificación |
|----------|---------------|
| **Standalone components sin NgModules** | Angular 21 favorece este patrón. Reduce boilerplate y simplifica el tree-shaking. |
| **Signals sobre BehaviorSubject** | Signals son el patrón reactivo nativo de Angular 21. Más simples, mejor rendimiento con zoneless change detection. |
| **`inject()` sobre constructor injection** | Patrón moderno de Angular 21. Funciona en funciones (guards, interceptors) y componentes. |
| **Cadena de 4 interceptors** | Separación de responsabilidades: cada interceptor tiene una única función (auth, tenant, error, loading). Facilita testing y mantenimiento. |
| **Mock auth service en fase inicial** | Permite desarrollo paralelo del frontend sin depender del backend de autenticación. Se reemplazará por integración real. |
| **PrimeNG con tema personalizado** | Evita construir componentes UI desde cero. El tema institucional se aplica vía CSS custom properties sobre los tokens de PrimeNG. |
| **Vitest sobre Jest** | El proyecto ya usa Vitest 4.x. Es más rápido, compatible con ESM nativo y con el builder de Angular 21. |
| **fast-check para PBT** | Librería madura de property-based testing para TypeScript. Compatible con Vitest. |

---

## Componentes e Interfaces

### Estructura de Carpetas

```
src/app/
├── core/
│   ├── services/
│   │   ├── api.service.ts              → Servicio HTTP centralizado genérico
│   │   └── auth.service.ts             → Servicio de autenticación (mock inicial)
│   ├── interceptors/
│   │   ├── auth.interceptor.ts         → withCredentials en cada petición
│   │   ├── tenant.interceptor.ts       → Header X-Tenant-Id
│   │   ├── error.interceptor.ts        → Manejo centralizado de errores HTTP
│   │   └── loading.interceptor.ts      → Indicador de carga global
│   └── guards/
│       └── auth.guard.ts               → Guard funcional de autenticación
├── shared/
│   ├── atoms/
│   │   ├── badge-estado/
│   │   │   ├── badge-estado.ts
│   │   │   ├── badge-estado.html
│   │   │   ├── badge-estado.scss
│   │   │   └── badge-estado.spec.ts
│   │   ├── boton-primario/
│   │   └── boton-secundario/
│   ├── molecules/
│   │   ├── filtro-barra/
│   │   │   ├── filtro-barra.ts
│   │   │   ├── filtro-barra.html
│   │   │   ├── filtro-barra.scss
│   │   │   └── filtro-barra.spec.ts
│   │   └── card-acceso/
│   ├── pipes/
│   │   ├── currency-cop.pipe.ts
│   │   ├── currency-cop.pipe.spec.ts
│   │   ├── mask-data.pipe.ts
│   │   └── mask-data.pipe.spec.ts
│   └── utils/
│       ├── currency-formatter.ts
│       ├── currency-formatter.spec.ts
│       ├── table-serializer.ts
│       └── table-serializer.spec.ts
├── layout/
│   ├── layout.ts
│   ├── layout.html
│   ├── layout.scss
│   ├── header/
│   ├── sidebar/
│   └── footer/
├── auth/
│   └── login/
│       ├── login.ts
│       ├── login.html
│       ├── login.scss
│       └── login.spec.ts
├── dashboard/
│   ├── dashboard.ts
│   ├── dashboard.html
│   ├── dashboard.scss
│   └── dashboard.spec.ts
├── cartera/
│   ├── cartera.ts
│   ├── cartera.html
│   ├── cartera.scss
│   ├── cartera.spec.ts
│   ├── cartera-filters/
│   ├── cartera-table/
│   └── finanseguros-table/
├── historial-pagos/
│   ├── historial-pagos.ts
│   ├── historial-pagos.html
│   ├── historial-pagos.scss
│   └── historial-pagos.spec.ts
└── environments/
    ├── environment.ts
    ├── environment.development.ts
    ├── environment.staging.ts
    └── environment.production.ts
```

### Componentes Core

#### ApiService — Servicio HTTP Centralizado

```typescript
/**
 * Servicio centralizado para consumo de APIs REST.
 * Encapsula HttpClient con tipado genérico estricto.
 * Las URLs se construyen a partir de las variables de entorno.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(ENVIRONMENT).apiBaseUrl;

  get<T>(path: string, params?: HttpParams): Observable<T>;
  post<T>(path: string, body: unknown): Observable<T>;
  put<T>(path: string, body: unknown): Observable<T>;
  delete<T>(path: string): Observable<T>;
}
```

**Valida:** Requerimientos 2.1, 2.7, 2.8

#### AuthService — Servicio de Autenticación (Mock)

```typescript
/**
 * Servicio de autenticación mock para fase inicial.
 * Simula login exitoso sin integración real.
 * Se reemplazará por integración OAuth real.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly isAuthenticatedSignal = signal(false);
  private readonly userSignal = signal<User | null>(null);

  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();

  login(email: string): Observable<boolean>;
  logout(): void;
}
```

**Valida:** Requerimientos 4.8, 4.9

#### Interceptors

```typescript
/** Adjunta withCredentials a cada petición. */
export const authInterceptor: HttpInterceptorFn = (req, next) => { ... };

/** Agrega header X-Tenant-Id a cada petición. */
export const tenantInterceptor: HttpInterceptorFn = (req, next) => { ... };

/** Maneja errores HTTP centralizadamente (401→login, 403→modal, etc.). */
export const errorInterceptor: HttpInterceptorFn = (req, next) => { ... };

/** Activa/desactiva indicador de carga global. */
export const loadingInterceptor: HttpInterceptorFn = (req, next) => { ... };
```

**Valida:** Requerimientos 2.2, 2.3, 2.4, 2.5, 2.6, 3.1–3.8

#### Auth Guard

```typescript
/**
 * Guard funcional que protege rutas autenticadas.
 * Redirige a /login si el usuario no está autenticado.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  return authService.isAuthenticated()
    ? true
    : router.createUrlTree(['/login']);
};
```

**Valida:** Requerimiento 14.2

### Componentes Shared — Átomos

#### BadgeEstado

```typescript
/**
 * Átomo: Badge visual tipo lozenge para estados.
 * Muestra "Aprobado" (verde) o "Rechazado" (rojo).
 */
@Component({
  selector: 'app-badge-estado',
  imports: [TagModule],
  templateUrl: './badge-estado.html',
  styleUrl: './badge-estado.scss',
})
export class BadgeEstado {
  readonly estado = input.required<'aprobado' | 'rechazado'>();
}
```

**Valida:** Requerimientos 9.6

#### BotonPrimario / BotonSecundario

```typescript
/**
 * Átomo: Botón CTA con estilo amarillo institucional.
 * border-radius: 20px, fondo --color-accent.
 */
@Component({
  selector: 'app-boton-primario',
  imports: [ButtonModule],
  templateUrl: './boton-primario.html',
  styleUrl: './boton-primario.scss',
})
export class BotonPrimario {
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly clicked = output<void>();
}
```

**Valida:** Requerimiento 11.5

### Componentes Shared — Moléculas

#### FiltroBarra

```typescript
/**
 * Molécula: Barra de filtros reutilizable.
 * Compone: InputText + Dropdown + Calendar + BotonPrimario + Link.
 */
@Component({
  selector: 'app-filtro-barra',
  imports: [InputTextModule, DropdownModule, CalendarModule, BotonPrimario, ReactiveFormsModule],
  templateUrl: './filtro-barra.html',
  styleUrl: './filtro-barra.scss',
})
export class FiltroBarra {
  readonly categorias = input<SelectItem[]>([]);
  readonly buscar = output<FiltroBarraValues>();
  readonly limpiar = output<void>();

  protected readonly form = inject(FormBuilder).group({
    texto: [''],
    categoria: [null],
    fecha: [null],
  });
}
```

**Valida:** Requerimientos 7.2, 7.3, 7.4

#### CardAcceso

```typescript
/**
 * Molécula: Tarjeta de acceso rápido a módulos.
 * Muestra ícono, título, descripción y botón CTA.
 */
@Component({
  selector: 'app-card-acceso',
  imports: [BotonSecundario],
  templateUrl: './card-acceso.html',
  styleUrl: './card-acceso.scss',
})
export class CardAcceso {
  readonly titulo = input.required<string>();
  readonly descripcion = input.required<string>();
  readonly icono = input.required<string>();
  readonly ruta = input.required<string>();
}
```

**Valida:** Requerimientos 6.2, 6.3

### Pipes

#### CurrencyCopPipe

```typescript
/**
 * Pipe que formatea valores numéricos a formato COP.
 * Ejemplo: 1250000 → "$1.250.000"
 * Delega la lógica al utilitario currency-formatter.ts.
 */
@Pipe({ name: 'currencyCop', standalone: true })
export class CurrencyCopPipe implements PipeTransform {
  transform(value: number): string;
}
```

**Valida:** Requerimientos 10.1, 10.2, 10.3, 10.4

#### MaskDataPipe

```typescript
/**
 * Pipe que enmascara datos sensibles.
 * Muestra solo los últimos 4 caracteres, reemplaza el resto con asteriscos.
 * Ejemplo: "123456789012" → "********9012"
 */
@Pipe({ name: 'maskData', standalone: true })
export class MaskDataPipe implements PipeTransform {
  transform(value: string, visibleChars?: number): string;
}
```

**Valida:** Requerimientos 12.1, 12.2, 12.3

### Utilidades

#### currency-formatter.ts

```typescript
/**
 * Convierte un número a formato COP: "$1.250.000".
 * Sin decimales, separador de miles con punto, prefijo "$".
 * Negativos: "-$500.000".
 */
export function formatCurrency(value: number): string;

/**
 * Parsea un string en formato COP de vuelta a número.
 * "$1.250.000" → 1250000
 */
export function parseCurrency(formatted: string): number;
```

**Valida:** Requerimientos 10.1, 10.2, 10.3, 10.4

#### table-serializer.ts

```typescript
/**
 * Serializa datos de tabla a formato CSV para descarga.
 * Mantiene estructura de columnas consistente con la tabla de origen.
 */
export function serializeTableToCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: ColumnDef[]
): string;

/**
 * Deserializa CSV de vuelta a array de objetos.
 */
export function deserializeCSVToTable<T>(
  csv: string,
  columns: ColumnDef[]
): T[];
```

**Valida:** Requerimientos 10.5, 10.6

### Componentes de Layout

#### Layout (Contenedor Principal)

```typescript
/**
 * Componente contenedor que gestiona Header, Sidebar, Footer
 * y el área de contenido dinámico via RouterOutlet.
 */
@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Header, Sidebar, Footer],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  protected readonly sidebarCollapsed = signal(false);
}
```

**Valida:** Requerimientos 5.1, 5.7

#### Header

```typescript
@Component({
  selector: 'app-header',
  imports: [AvatarModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly authService = inject(AuthService);
  protected readonly user = this.authService.user;
}
```

**Valida:** Requerimiento 5.2

#### Sidebar

```typescript
@Component({
  selector: 'app-sidebar',
  imports: [RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly collapsed = input(false);
  readonly collapsedChange = output<boolean>();

  protected readonly menuItems = signal<MenuItem[]>([
    {
      label: 'Recaudo',
      children: [
        { label: 'Cartera', route: '/cartera', icon: 'pi pi-file' },
        { label: 'Transferencias', route: '/transferencias', icon: 'pi pi-arrow-right-arrow-left' },
        { label: 'Historial de pagos', route: '/historial-pagos', icon: 'pi pi-clock' },
      ],
    },
    { label: 'Administración de usuarios', route: '/admin-usuarios', icon: 'pi pi-users' },
  ]);
}
```

**Valida:** Requerimientos 5.3, 5.4, 5.6

### Componentes de Feature — Login

```typescript
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputTextModule, BotonPrimario],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loginForm = inject(FormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected onSubmit(): void;
}
```

**Valida:** Requerimientos 4.1–4.8

### Componentes de Feature — Dashboard

```typescript
@Component({
  selector: 'app-dashboard',
  imports: [CardAcceso, CarouselModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly authService = inject(AuthService);
  protected readonly user = this.authService.user;

  protected readonly quickAccessCards = signal<QuickAccessItem[]>([
    { titulo: 'Cartera', descripcion: 'Consulta y paga tus pólizas', icono: 'pi pi-file', ruta: '/cartera' },
    { titulo: 'Transferencias', descripcion: 'Realiza transferencias', icono: 'pi pi-arrow-right-arrow-left', ruta: '/transferencias' },
    { titulo: 'Historial de pagos', descripcion: 'Consulta tus pagos', icono: 'pi pi-clock', ruta: '/historial-pagos' },
  ]);
}
```

**Valida:** Requerimientos 6.1–6.6

### Componentes de Feature — Cartera

```typescript
@Component({
  selector: 'app-cartera',
  imports: [FiltroBarra, TableModule, TabViewModule, CheckboxModule, CurrencyCopPipe, BadgeEstado, BotonPrimario],
  templateUrl: './cartera.html',
  styleUrl: './cartera.scss',
})
export class Cartera {
  private readonly apiService = inject(ApiService);

  protected readonly polizas = signal<Poliza[]>([]);
  protected readonly selectedPolizas = signal<Poliza[]>([]);
  protected readonly activeTab = signal<'polizas' | 'finanseguros'>('polizas');
  protected readonly totalPolizas = computed(() => this.polizas().length);
  protected readonly totalPagar = computed(() =>
    this.selectedPolizas().reduce((sum, p) => sum + p.valor, 0)
  );
  protected readonly showPayButton = computed(() => this.selectedPolizas().length > 0);
}
```

**Valida:** Requerimientos 7.1–7.6, 8.1–8.8

### Componentes de Feature — Historial de Pagos

```typescript
@Component({
  selector: 'app-historial-pagos',
  imports: [TableModule, BreadcrumbModule, InputTextModule, CurrencyCopPipe, BadgeEstado],
  templateUrl: './historial-pagos.html',
  styleUrl: './historial-pagos.scss',
})
export class HistorialPagos {
  private readonly apiService = inject(ApiService);

  protected readonly pagos = signal<Pago[]>([]);
  protected readonly searchRef = signal('');
  protected readonly breadcrumbItems = signal<MenuItem[]>([
    { label: 'Home', routerLink: '/dashboard' },
    { label: 'Historial de pagos' },
  ]);
}
```

**Valida:** Requerimientos 9.1–9.8

### Configuración de Rutas

```typescript
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./auth/login/login').then(m => m.Login) },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'cartera', loadComponent: () => import('./cartera/cartera').then(m => m.Cartera) },
      { path: 'transferencias', loadComponent: () => import('./transferencias/transferencias').then(m => m.Transferencias) },
      { path: 'historial-pagos', loadComponent: () => import('./historial-pagos/historial-pagos').then(m => m.HistorialPagos) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
```

**Valida:** Requerimientos 14.1–14.5

### Configuración de Interceptors en AppConfig

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withInterceptors([
        authInterceptor,
        tenantInterceptor,
        loadingInterceptor,
        errorInterceptor,
      ])
    ),
    provideAnimationsAsync(),
  ],
};
```

---

## Modelos de Datos

### Interfaces de Dominio

```typescript
/** Usuario autenticado del portal. */
export interface User {
  id: string;
  email: string;
  nombre: string;
  empresa: string;
  nit: string;
  avatarUrl?: string;
}

/** Póliza en la cartera del usuario. */
export interface Poliza {
  id: string;
  numeroPoliza: string;
  ramo: string;
  fechaVencimiento: string;   // ISO 8601
  valor: number;
  estado: 'vigente' | 'vencida' | 'cancelada';
}

/** Finanseguro en la cartera del usuario. */
export interface Finanseguro {
  id: string;
  numeroCredito: string;      // Se enmascara en UI
  ramo: string;
  fechaVencimiento: string;
  valor: number;
  estado: 'vigente' | 'vencida';
  cuentaReceptora: string;    // Se enmascara en UI
}

/** Registro de pago en el historial. */
export interface Pago {
  id: string;
  fecha: string;              // ISO 8601
  referencia: string;
  autorizacionCus: string;
  metodoPago: string;
  valor: number;
  estado: 'aprobado' | 'rechazado';
}

/** Item de acceso rápido del dashboard. */
export interface QuickAccessItem {
  titulo: string;
  descripcion: string;
  icono: string;
  ruta: string;
}

/** Tarjeta promocional del carrusel. */
export interface PromoCard {
  id: string;
  imagenUrl: string;
  titulo: string;
  descripcion: string;
  linkUrl: string;
}

/** Item del menú del sidebar. */
export interface MenuItem {
  label: string;
  route?: string;
  icon?: string;
  children?: MenuItem[];
  expanded?: boolean;
}

/** Definición de columna para tablas y serialización. */
export interface ColumnDef {
  field: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  pipe?: 'currencyCop' | 'maskData' | 'date';
}

/** Valores emitidos por la barra de filtros. */
export interface FiltroBarraValues {
  texto: string;
  categoria: string | null;
  fecha: Date | null;
}

/** Item de dropdown (compatible con PrimeNG SelectItem). */
export interface SelectItem {
  label: string;
  value: string;
}
```

### Configuración de Entornos

```typescript
/** Interfaz de configuración de entorno. */
export interface Environment {
  production: boolean;
  apiBaseUrl: string;
  tenantId: string;
  recaptchaSiteKey: string;
  features: {
    transferencias: boolean;
    adminUsuarios: boolean;
  };
}

// environment.development.ts
export const environment: Environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'dev-tenant-001',
  recaptchaSiteKey: '6Le...',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};

// environment.staging.ts
export const environment: Environment = {
  production: false,
  apiBaseUrl: 'https://staging-api.segurosbolivar.com/api/v1',
  tenantId: 'stg-tenant-001',
  recaptchaSiteKey: '6Le...',
  features: {
    transferencias: true,
    adminUsuarios: false,
  },
};

// environment.production.ts
export const environment: Environment = {
  production: true,
  apiBaseUrl: 'https://api.segurosbolivar.com/api/v1',
  tenantId: 'prod-tenant-001',
  recaptchaSiteKey: '6Le...',
  features: {
    transferencias: true,
    adminUsuarios: true,
  },
};
```

### InjectionToken para Entorno

```typescript
import { InjectionToken } from '@angular/core';

export const ENVIRONMENT = new InjectionToken<Environment>('environment');
```

### Respuesta de Error HTTP

```typescript
/** Estructura interna de error para logging. */
export interface HttpErrorDetail {
  statusCode: number;
  message: string;
  correlationId?: string;
  timestamp: string;
  path: string;
}
```

