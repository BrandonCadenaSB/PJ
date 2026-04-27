# Implementation Plan: Portal Empresas Seguros Bolívar

## Overview

Implementación incremental del Portal Empresas Seguros Bolívar en Angular 21 con standalone components, signals, PrimeNG, y arquitectura de diseño atómico. Cada tarea construye sobre las anteriores, comenzando por la infraestructura base y terminando con la integración completa de módulos.

## Tasks

- [x] 1. Instalar dependencias y configurar entornos
  - [x] 1.1 Instalar PrimeNG, PrimeIcons, @angular/animations y fast-check
    - Ejecutar `npm install primeng primeicons @angular/animations` y `npm install -D fast-check`
    - Verificar que las dependencias se resuelven desde JFrog Artifactory (`.npmrc` ya configurado)
    - _Requirements: 1.3, 1.7_

  - [x] 1.2 Crear archivos de configuración de entornos
    - Crear `src/app/environments/environment.ts` con la interfaz `Environment` y el `InjectionToken` ENVIRONMENT
    - Crear `src/app/environments/environment.development.ts`, `environment.staging.ts`, `environment.production.ts`
    - Incluir: `production`, `apiBaseUrl`, `tenantId`, `recaptchaSiteKey`, `features` (transferencias, adminUsuarios)
    - Registrar el provider de ENVIRONMENT en `app.config.ts`
    - _Requirements: 1.5_

  - [x] 1.3 Configurar estilos globales y tema PrimeNG
    - Definir en `src/styles.scss` las CSS custom properties: colores (`--color-primary`, `--color-primary-dark`, `--color-accent`, `--color-bg-page`, `--color-bg-card`, `--color-text-primary`, `--color-text-secondary`, `--color-border`, `--color-border-table`, `--color-success`, `--color-success-bg`, `--color-error`, `--color-error-bg`), espaciado (`--spacing-xs` a `--spacing-xl`), y clases utilitarias de tipografía (h1–h2, body, labels)
    - Definir clases reutilizables de botones: `.btn-primary`, `.btn-secondary`, `.btn-link`
    - Importar estilos base de PrimeNG y aplicar tema personalizado con tokens institucionales
    - Importar PrimeIcons
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 2. Implementar capa Core — Servicios, Interceptors y Guards
  - [x] 2.1 Crear ApiService (servicio HTTP centralizado)
    - Crear `src/app/core/services/api.service.ts`
    - Implementar métodos genéricos `get<T>`, `post<T>`, `put<T>`, `delete<T>` usando `HttpClient`
    - Construir URLs base a partir del `InjectionToken` ENVIRONMENT
    - _Requirements: 2.1, 2.7, 2.8_

  - [x] 2.2 Crear AuthService (mock de autenticación)
    - Crear `src/app/core/services/auth.service.ts`
    - Implementar signals: `isAuthenticated` (ReadonlySignal<boolean>), `user` (ReadonlySignal<User | null>)
    - Implementar `login(email: string): Observable<boolean>` que simula autenticación exitosa
    - Implementar `logout(): void` que limpia el estado
    - _Requirements: 4.8, 4.9_

  - [x] 2.3 Crear interceptors HTTP
    - Crear `src/app/core/interceptors/auth.interceptor.ts` — adjunta `withCredentials: true`
    - Crear `src/app/core/interceptors/tenant.interceptor.ts` — agrega header `X-Tenant-Id` desde environment
    - Crear `src/app/core/interceptors/loading.interceptor.ts` — activa/desactiva signal de carga global
    - Crear `src/app/core/interceptors/error.interceptor.ts` — manejo centralizado: 401→login, 403→modal, 404→mensaje, 422→validación inline, 429→retry con backoff, 500→mensaje genérico, error de red→retry una vez
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [x] 2.4 Crear auth guard funcional
    - Crear `src/app/core/guards/auth.guard.ts`
    - Implementar `authGuard: CanActivateFn` que redirige a `/login` si no autenticado
    - _Requirements: 14.2_

  - [x] 2.5 Actualizar app.config.ts con providers
    - Registrar `provideHttpClient(withInterceptors([...]))` con los 4 interceptors en orden
    - Registrar `provideAnimationsAsync()`
    - Mantener `provideRouter(routes)` y `provideClientHydration(withEventReplay())`
    - _Requirements: 1.1, 2.2, 2.3_

  - [x] 2.6 Escribir tests unitarios para interceptors y ApiService
    - Test auth interceptor: verifica `withCredentials: true` en requests
    - Test tenant interceptor: verifica header `X-Tenant-Id`
    - Test loading interceptor: verifica signal activo/inactivo
    - Test error interceptor: verifica manejo de cada código HTTP (401, 403, 404, 422, 429, 500)
    - Test ApiService: verifica construcción de URLs y tipado genérico
    - _Requirements: 2.1–2.8, 3.1–3.8_

- [x] 3. Implementar modelos de datos e interfaces
  - [x] 3.1 Crear interfaces de dominio
    - Crear `src/app/core/models/` con archivos: `user.model.ts`, `poliza.model.ts`, `finanseguro.model.ts`, `pago.model.ts`, `menu-item.model.ts`, `column-def.model.ts`, `filtro-barra.model.ts`
    - Definir interfaces: `User`, `Poliza`, `Finanseguro`, `Pago`, `QuickAccessItem`, `PromoCard`, `MenuItem`, `ColumnDef`, `FiltroBarraValues`, `SelectItem`, `HttpErrorDetail`
    - _Requirements: 2.1, 2.8_

- [x] 4. Checkpoint — Verificar infraestructura base
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implementar utilidades y pipes compartidos
  - [x] 5.1 Implementar currency-formatter.ts
    - Crear `src/app/shared/utils/currency-formatter.ts`
    - Implementar `formatCurrency(value: number): string` — formato COP: "$1.250.000", "$0", "-$500.000"
    - Implementar `parseCurrency(formatted: string): number` — inversa del formateo
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [x] 5.2 Escribir property test para currency-formatter (round-trip)
    - **Property 1: Round-trip consistency — formatCurrency → parseCurrency produce el valor original**
    - Usar fast-check con `fc.integer()` para generar valores positivos
    - Verificar: `parseCurrency(formatCurrency(n)) === n` para todo entero positivo
    - **Validates: Requirement 10.2**

  - [x] 5.3 Implementar table-serializer.ts
    - Crear `src/app/shared/utils/table-serializer.ts`
    - Implementar `serializeTableToCSV<T>(data, columns): string`
    - Implementar `deserializeCSVToTable<T>(csv, columns): T[]`
    - _Requirements: 10.5, 10.6_

  - [x] 5.4 Escribir property test para table-serializer (round-trip)
    - **Property 2: Round-trip consistency — serialize → deserialize produce datos equivalentes**
    - Usar fast-check con generadores de arrays de objetos
    - Verificar: `deserializeCSVToTable(serializeTableToCSV(data, cols), cols)` equivale a `data`
    - **Validates: Requirement 10.6**

  - [x] 5.5 Implementar CurrencyCopPipe
    - Crear `src/app/shared/pipes/currency-cop.pipe.ts`
    - Pipe standalone que delega a `formatCurrency()`
    - _Requirements: 10.1_

  - [x] 5.6 Implementar MaskDataPipe
    - Crear `src/app/shared/pipes/mask-data.pipe.ts`
    - Pipe standalone: enmascara todo excepto últimos N caracteres (default 4) con asteriscos
    - Ejemplo: "123456789012" → "********9012"
    - _Requirements: 12.1, 12.2, 12.3_

  - [x] 5.7 Escribir property test para MaskDataPipe
    - **Property 3: Mask preserves visible chars — resultado tiene exactamente 4 caracteres visibles y el resto asteriscos**
    - Usar fast-check con `fc.string({ minLength: 5 })`
    - Verificar: longitud del resultado === longitud original, últimos 4 chars === últimos 4 del input
    - **Validates: Requirement 12.3**

  - [x] 5.8 Escribir unit tests para pipes y utilidades
    - Test CurrencyCopPipe: valores positivos, cero, negativos
    - Test MaskDataPipe: cadenas cortas (≤4), cadenas largas, parámetro visibleChars
    - _Requirements: 10.1–10.4, 12.1–12.3_

- [x] 6. Implementar componentes atómicos (shared/atoms)
  - [x] 6.1 Crear BadgeEstado
    - Crear `src/app/shared/atoms/badge-estado/` con `badge-estado.ts`, `badge-estado.html`, `badge-estado.scss`
    - Input signal: `estado: 'aprobado' | 'rechazado'`
    - Usar PrimeNG `p-tag` con severity dinámica
    - Estilos: border-radius 16px, colores según estado (verde/rojo)
    - _Requirements: 9.6_

  - [x] 6.2 Crear BotonPrimario
    - Crear `src/app/shared/atoms/boton-primario/` con archivos correspondientes
    - Inputs: `label` (required), `disabled` (default false)
    - Output: `clicked`
    - Estilo: fondo `--color-accent`, border-radius 20px, texto `--color-primary`
    - _Requirements: 11.5_

  - [x] 6.3 Crear BotonSecundario
    - Crear `src/app/shared/atoms/boton-secundario/` con archivos correspondientes
    - Estilo: outline `--color-accent`, fondo blanco, texto `--color-primary`, border-radius 20px
    - _Requirements: 11.5_

- [x] 7. Implementar componentes moleculares (shared/molecules)
  - [x] 7.1 Crear FiltroBarra
    - Crear `src/app/shared/molecules/filtro-barra/` con archivos correspondientes
    - Inputs: `categorias: SelectItem[]`
    - Outputs: `buscar: FiltroBarraValues`, `limpiar: void`
    - Compone: PrimeNG InputText + Dropdown + Calendar + BotonPrimario + enlace "Limpiar filtros"
    - Formulario reactivo con FormBuilder
    - _Requirements: 7.2, 7.3, 7.4_

  - [x] 7.2 Crear CardAcceso
    - Crear `src/app/shared/molecules/card-acceso/` con archivos correspondientes
    - Inputs: `titulo`, `descripcion`, `icono`, `ruta` (todos required)
    - Estilo: card blanca con sombra, ícono, título, descripción y botón CTA secundario
    - Navegación al hacer clic en el botón
    - _Requirements: 6.2, 6.3_

- [x] 8. Implementar Layout General (Header, Sidebar, Footer)
  - [x] 8.1 Crear componente Layout contenedor
    - Crear `src/app/layout/layout.ts`, `layout.html`, `layout.scss`
    - Renderizar Header, Sidebar, Footer y `<router-outlet>` para contenido dinámico
    - Signal `sidebarCollapsed` para controlar estado del sidebar
    - Padding 24px–32px en área de contenido, fondo `#F5F5F5`
    - _Requirements: 5.1, 5.7_

  - [x] 8.2 Crear componente Header
    - Crear `src/app/layout/header/header.ts`, `header.html`, `header.scss`
    - Logo Seguros Bolívar a la izquierda, avatar + nombre + "Perfil" a la derecha
    - Altura 64px, fondo blanco, box-shadow sutil
    - Usar PrimeNG Avatar
    - _Requirements: 5.2_

  - [x] 8.3 Crear componente Sidebar
    - Crear `src/app/layout/sidebar/sidebar.ts`, `sidebar.html`, `sidebar.scss`
    - Ancho 240px, secciones colapsables con menú jerárquico
    - Items: Recaudo (Cartera, Transferencias, Historial de pagos), Administración de usuarios
    - Item activo: fondo verde claro + borde izquierdo verde institucional
    - Input `collapsed`, Output `collapsedChange`
    - Responsive: colapsar automáticamente < 1024px con botón toggle
    - Atributo `aria-label` en botón toggle
    - _Requirements: 5.3, 5.4, 5.6, 13.1, 13.3, 14.4_

  - [x] 8.4 Crear componente Footer
    - Crear `src/app/layout/footer/footer.ts`, `footer.html`, `footer.scss`
    - Enlaces: "Política de tratamiento de datos", "Términos y condiciones de uso", "Centro de ayuda"
    - Texto verde institucional sobre fondo blanco, con íconos
    - _Requirements: 5.5_

  - [x] 8.5 Escribir unit tests para Layout, Header, Sidebar
    - Test Layout: renderiza Header, Sidebar, Footer y router-outlet
    - Test Sidebar: verifica items de menú, estado colapsado, navegación
    - Test Header: verifica avatar y nombre de usuario
    - _Requirements: 5.1–5.7_

- [x] 9. Configurar rutas con lazy loading y auth guard
  - [x] 9.1 Implementar configuración de rutas en app.routes.ts
    - Ruta `/login` → lazy load LoginComponent
    - Ruta raíz con Layout como componente padre, protegida con `authGuard`
    - Children: `/dashboard`, `/cartera`, `/transferencias`, `/historial-pagos` (todos lazy loaded)
    - Redirect `/` → `/dashboard`, wildcard `**` → `/dashboard`
    - _Requirements: 14.1, 14.2, 14.3, 1.4_

- [x] 10. Checkpoint — Verificar layout y navegación
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implementar página de Login
  - [x] 11.1 Crear componente Login
    - Crear `src/app/auth/login/login.ts`, `login.html`, `login.scss`
    - Layout dividido: panel izquierdo (60%) fondo verde oscuro con ondas SVG, logo SB, texto "¡Bienvenido!"
    - Panel derecho (40%) fondo blanco: botón Google, separador "o ingresa con tu correo electrónico", input email, botón "Ingresar" amarillo
    - Widget reCAPTCHA en esquina inferior derecha
    - Formulario reactivo con validación de email (required + email format)
    - Mensaje de error inline: "Ingrese un correo electrónico válido"
    - On submit exitoso: navegar a `/dashboard` via AuthService.login()
    - Responsive < 1024px: stack vertical (panel verde arriba, formulario abajo)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

  - [x] 11.2 Escribir unit tests para Login
    - Test: validación de email vacío muestra error
    - Test: validación de email inválido muestra error
    - Test: submit exitoso navega a /dashboard
    - _Requirements: 4.4, 4.5, 4.6_

- [x] 12. Implementar página de Dashboard
  - [x] 12.1 Crear componente Dashboard
    - Crear `src/app/dashboard/dashboard.ts`, `dashboard.html`, `dashboard.scss`
    - Mostrar nombre de empresa y NIT del usuario autenticado
    - Tres CardAcceso horizontales: Cartera, Transferencias, Historial de pagos
    - Sección "Impulsa tu gestión" con carrusel PrimeNG (Carousel) de tarjetas promocionales
    - Flechas circulares de navegación del carrusel con `aria-label`
    - Responsive < 1024px: cards en columna única
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 13.1, 13.3_

  - [x] 12.2 Escribir unit tests para Dashboard
    - Test: muestra nombre de empresa y NIT
    - Test: renderiza 3 cards de acceso rápido
    - Test: clic en card navega a ruta correcta
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 13. Implementar módulo de Cartera
  - [x] 13.1 Crear componente Cartera (vista principal)
    - Crear `src/app/cartera/cartera.ts`, `cartera.html`, `cartera.scss`
    - Encabezado: título "Cartera", ícono check verde + total pólizas, ícono peso + valor total formateado
    - Integrar FiltroBarra con categorías, búsqueda y fecha
    - Dos tabs: "Mis pólizas" y "Mis finanseguros" con PrimeNG TabView
    - Tab activo: borde inferior amarillo, texto negrita
    - Consumir API via ApiService al cambiar tab o aplicar filtros
    - Botón "Limpiar filtros" restablece valores y recarga datos
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [x] 13.2 Implementar tabla de pólizas con selección
    - Crear sub-componente `src/app/cartera/cartera-table/` o implementar directamente en cartera
    - PrimeNG `p-table` con columnas: checkbox, número póliza (link verde), ramo, fecha vencimiento, valor (CurrencyCopPipe), estado (BadgeEstado)
    - Cabeceras ordenables con ícono ↕
    - Selección individual por checkbox en cada fila
    - Dropdown "Seleccionar todas las pólizas" en cabecera
    - Filtros en cabeceras de columna
    - Enlace "Descargar" que usa table-serializer
    - Responsive < 1024px: scroll horizontal
    - _Requirements: 8.1, 8.2, 8.3, 8.6, 8.7, 8.8_

  - [x] 13.3 Implementar lógica de selección y botón Pagar
    - Computed signal `totalPagar`: suma valores de pólizas seleccionadas, formateado con CurrencyCopPipe
    - Computed signal `showPayButton`: visible solo si hay selección
    - Botón "Pagar" muestra valor total formateado
    - Al deseleccionar todo, ocultar botón
    - _Requirements: 8.4, 8.5_

  - [x] 13.4 Implementar tabla de finanseguros
    - Crear sub-componente `src/app/cartera/finanseguros-table/` o tab alternativo
    - Columnas similares pero con número de crédito enmascarado (MaskDataPipe) y cuenta receptora enmascarada
    - _Requirements: 7.5, 7.6, 12.1, 12.2_

  - [x] 13.5 Escribir unit tests para Cartera
    - Test: renderiza encabezado con totales
    - Test: cambio de tab consume API correspondiente
    - Test: selección de filas actualiza total y muestra botón Pagar
    - Test: deselección oculta botón Pagar
    - Test: datos sensibles enmascarados en finanseguros
    - _Requirements: 7.1–7.6, 8.1–8.8_

- [x] 14. Implementar módulo de Historial de Pagos
  - [x] 14.1 Crear componente HistorialPagos
    - Crear `src/app/historial-pagos/historial-pagos.ts`, `historial-pagos.html`, `historial-pagos.scss`
    - Breadcrumb PrimeNG: "Home > Historial de pagos"
    - Encabezado: título "Historial de pagos" con ícono
    - Campo de búsqueda por referencia de pago
    - Tabla con columnas: Fecha, Referencia, Autorización CUS, Método de pago, Valor (CurrencyCopPipe), Estado (BadgeEstado), Acciones
    - Botón de descarga con ícono en columna Acciones (con `aria-label`)
    - Consumir API via ApiService al buscar por referencia
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 14.5_

  - [x] 14.2 Escribir unit tests para HistorialPagos
    - Test: renderiza breadcrumb correctamente
    - Test: búsqueda por referencia filtra resultados
    - Test: badge muestra estado correcto (aprobado/rechazado)
    - Test: botón descarga dispara generación de comprobante
    - _Requirements: 9.1–9.8_

- [x] 15. Implementar accesibilidad y responsividad transversal
  - [x] 15.1 Agregar atributos ARIA y accesibilidad
    - Verificar labels asociados a todos los inputs en Login, FiltroBarra, búsqueda Historial
    - Agregar `aria-label` a botones con solo ícono: descarga, navegación carrusel, toggle sidebar
    - Verificar roles ARIA en componentes dinámicos (tabs, menú colapsable)
    - Verificar contraste mínimo 4.5:1 en texto sobre fondos
    - Verificar navegación completa por teclado en todos los componentes interactivos
    - _Requirements: 13.2, 13.3_

  - [x] 15.2 Verificar breakpoints responsive
    - Confirmar que < 1024px: sidebar colapsa, cards en columna, tablas con scroll horizontal, login en stack vertical
    - Agregar media queries faltantes si es necesario
    - _Requirements: 13.1_

- [x] 16. Crear componente placeholder de Transferencias
  - [x] 16.1 Crear componente Transferencias (placeholder)
    - Crear `src/app/transferencias/transferencias.ts`, `transferencias.html`, `transferencias.scss`
    - Componente mínimo con título "Transferencias" y mensaje "Próximamente"
    - Necesario para que la ruta `/transferencias` funcione sin error
    - _Requirements: 14.1_

- [x] 17. Final checkpoint — Verificar integración completa
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (round-trip de formateo y serialización)
- Unit tests validate specific examples and edge cases
- El proyecto usa Vitest 4.x (NO Jest) para todos los tests
- fast-check se usa para property-based testing, compatible con Vitest
- Todas las dependencias se descargan desde JFrog Artifactory
- Los componentes siguen el patrón standalone de Angular 21 (archivos `.ts`, no `.component.ts`)
- Referencia de diseño visual: steering file `design-system-portal-empresas.md`
