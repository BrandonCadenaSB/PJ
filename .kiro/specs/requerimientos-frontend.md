# Requerimientos — Frontend General

Criterios y requerimientos transversales del frontend del Portal Empresas Seguros Bolívar.
Referencia: Épica GD911-2213 — Portal Empresas Seguros Bolívar.

---

## Stack Tecnológico Frontend

| Aspecto | Tecnología | Versión |
|---------|-----------|---------|
| Framework | Angular (standalone components, signals) | 21+ |
| UI Components | `@seguros-bolivar/ui-bundle` | Institucional |
| Test Runner | Jest | — |
| Property-Based Testing | fast-check (con Jest) | — |
| E2E | Cypress | — |

---

## Arquitectura Angular 21

### Estructura de Módulos (Lazy Loaded)

```
src/
  auth/                  → Login, magic link, error modal
  dashboard/             → Tarjetas de acceso rápido, carrusel
  cartera/               → Consulta de cartera, filtros, tabs, pago
  transferencias/        → Lista de transferencias, asociación
  historico/             → Histórico consolidado
  admin-usuarios/        → Administración de usuarios
  mi-cuenta/             → Mis datos, configuración de pagos
  shared/                → Layout, notificaciones, servicios, interceptors
```

Cada feature module se carga con lazy loading para optimizar el rendimiento inicial.

### App Shell

| Componente | Responsabilidad |
|------------|----------------|
| `AppComponent` | Componente raíz con Router Outlet |
| `LayoutComponent` | Header con marca SB (configurable por tenant), menú lateral, nombre empresa + NIT, panel de perfil |
| `NotificacionesComponent` | Ícono de campana con contador, lista desplegable de notificaciones |

---

## Guards e Interceptors

### Guards

| Guard | Función |
|-------|---------|
| `AuthGuard` | Verifica sesión activa, redirige a login si no hay sesión |
| `RoleGuard` | Verifica perfil del usuario (PJ Pagar, PJ Asociar, PJ Asociar y Pagar, Admin) para rutas protegidas |
| `TenantGuard` | Verifica que el usuario pertenece al tenant de la ruta |

### Interceptors

| Interceptor | Función |
|-------------|---------|
| `AuthInterceptor` | Adjunta cookie JWT automáticamente (`withCredentials`) |
| `TenantInterceptor` | Agrega header `X-Tenant-Id` a cada request |
| `ErrorInterceptor` | Manejo centralizado de errores HTTP con `@segurosbolivar/commons-error-handling` |
| `LoadingInterceptor` | Gestión de indicadores de carga globales |

---

## Servicios Angular

| Servicio | Responsabilidad |
|----------|----------------|
| `AuthService` | Login, logout, estado de sesión, perfil |
| `CarteraService` | Consulta y descarga de cartera |
| `TransferenciasService` | Lista y detalle de transferencias |
| `AsociacionService` | Asociación individual y masiva |
| `PagoService` | Flujo de pago de pólizas |
| `HistoricoService` | Consulta de histórico consolidado |
| `NotificacionesService` | Conexión SSE + gestión de notificaciones |
| `TenantService` | Carga de configuración del tenant (branding, reglas) |

---

## Componentes por Feature

### auth/

| Componente | Responsabilidad |
|------------|----------------|
| `LoginComponent` | Pantalla de login con branding configurable (fondo verde, logo SB), botones de login con Google y magic link, integración reCAPTCHA |
| `MagicLinkVerifyComponent` | Verificación de magic link |
| `ErrorModalComponent` | Modal "Contacte a su asesor" con redirección |

### dashboard/

| Componente | Responsabilidad |
|------------|----------------|
| `DashboardComponent` | Tarjetas de acceso rápido + carrusel comercial |
| `QuickAccessCardComponent` | Tarjeta reutilizable (Cartera, Transferencias, Historial) |

### cartera/

| Componente | Responsabilidad |
|------------|----------------|
| `CarteraComponent` | Vista principal con resumen (total pólizas, valor total), filtros y tabs |
| `CarteraTableComponent` | Tabla de pólizas con checkboxes para selección individual y masiva |
| `FinansegurosTableComponent` | Tabla de finanseguros con expansión de cuotas |
| `CarteraFiltersComponent` | Filtros de búsqueda |
| `PayButtonComponent` | Botón "Pagar $[valor]" dinámico con sumatoria de seleccionados |

### transferencias/

| Componente | Responsabilidad |
|------------|----------------|
| `TransferenciasComponent` | Vista principal con filtros y tabla |
| `AsociacionPanelComponent` | Panel lateral (individual/masiva) |
| `AsociacionIndividualFormComponent` | Formulario de asociación individual (máx 5 pólizas) |
| `AsociacionMasivaComponent` | Drag & drop + validación de archivo |
| `AsociacionResultModalComponent` | Modal de resultado |

### historico/

| Componente | Responsabilidad |
|------------|----------------|
| `HistoricoComponent` | Vista consolidada con tabla paginada |

### admin-usuarios/

| Componente | Responsabilidad |
|------------|----------------|
| `AdminUsuariosComponent` | Gestión de usuarios y perfiles |

### mi-cuenta/

| Componente | Responsabilidad |
|------------|----------------|
| `MisDatosComponent` | Datos del usuario (editable excepto email) |
| `ConfigPagosComponent` | Configuración de pagos |

---

## Requerimiento 27: Footer Personalizado con Información Legal

**Referencia Jira:** HU-27 (Épica GD911-2213)
**Prioridad:** Media

### Criterios de Aceptación

1. THE Portal SHALL mostrar un footer personalizado con la imagen y diseño de marca de Seguros Bolívar en todas las páginas del portal (login, dashboard y vistas internas).
2. THE Portal SHALL incluir en el footer la información legal requerida: razón social, vigilancia de la Superintendencia Financiera de Colombia, copyright, y enlace a términos y condiciones del sitio.
3. THE Portal SHALL mostrar en el footer la versión de la aplicación.
4. THE Portal SHALL permitir configurar por tenant el contenido del footer (textos legales, logos, enlaces) a través de la configuración de branding del tenant.
5. WHEN el contenido legal del footer cambie por requerimiento normativo, THE Portal SHALL permitir actualizar los textos sin necesidad de desplegar una nueva versión de la aplicación.

---

## Requerimiento 13: Notificaciones en Tiempo Real

**Referencia Jira:** HU-13 (Épica GD911-2213)
**Prioridad:** Media

### Criterios de Aceptación

1. THE Portal SHALL mostrar un ícono de campana de notificaciones en el header.
2. WHEN ocurre un cambio de estado en una transferencia o un pago del usuario, THE Portal SHALL actualizar el contador de notificaciones sin requerir que el usuario refresque la página.
3. WHEN el usuario hace clic en el ícono de campana, THE Portal SHALL mostrar la lista de notificaciones recientes con el detalle del evento.

### Implementación SSE

- Conexión SSE vía `EventSource` con reconexión automática nativa del navegador.
- Soporte de `Last-Event-ID` para recuperación de eventos perdidos.
- Eventos soportados: `transferencia_estado`, `pago_resultado`, `asociacion_resultado`, `conciliacion_recibida`.

---

## Requerimiento 28: Serialización y Descarga de Datos

**Referencia Jira:** HU-28 (Épica GD911-2213)
**Prioridad:** Media

### Criterios de Aceptación

1. THE Portal SHALL generar archivos Excel de descarga con formato válido y estructura consistente con la Plantilla_Asociacion.
2. FOR ALL archivos Excel generados por el Portal, parsear el archivo y luego regenerarlo SHALL producir un archivo con datos equivalentes al original (propiedad de ida y vuelta).
3. THE Portal SHALL formatear valores monetarios en formato COP sin decimales y con separador de miles con punto (ej: $1.250.000).

---

## Requerimiento 17: Campos Personalizados por Negocio

**Referencia Jira:** HU-17 (Épica GD911-2213)
**Prioridad:** Media

### Criterios de Aceptación

1. THE Portal SHALL soportar la configuración de campos personalizados por negocio en las vistas de cartera y asociación.
2. WHEN un negocio tiene campos personalizados configurados, THE Portal SHALL mostrar dichos campos en las vistas correspondientes junto a los campos estándar.

---

## Branding y Multi-Tenancy en Frontend (Requerimiento 26 — parcial)

### Criterios de Aceptación Relacionados

1. THE Portal SHALL permitir configurar por cliente: logo, colores, nombre de marca, textos de bienvenida y URLs de redirección.
2. THE Portal SHALL permitir configurar por cliente: columnas visibles en las tablas de cartera, transferencias e histórico, soportando campos personalizados propios de cada negocio.

### Implementación

- El `TenantService` carga la configuración de branding al iniciar la aplicación.
- Los componentes de layout, login y footer consumen la configuración del tenant para personalizar la experiencia visual.
- Las tablas de datos respetan la configuración de columnas visibles del tenant.

---

## Manejo de Errores en Frontend

| Escenario | Comportamiento | UX |
|-----------|---------------|-----|
| Error de red | Retry automático (1 vez) + mensaje "Error de conexión" | Toast con opción de reintentar |
| HTTP 401 | Redirigir a login | Sesión expirada |
| HTTP 403 | Mostrar mensaje "No tiene permisos" | Modal informativo |
| HTTP 404 | Mostrar mensaje contextual | "Recurso no encontrado" |
| HTTP 409 | Mostrar mensaje de conflicto | "La transferencia ya fue asociada" |
| HTTP 422 | Mostrar errores de validación inline | Campos con error resaltados |
| HTTP 429 | Mostrar indicador de carga + retry | "Servicio ocupado, reintentando..." |
| HTTP 500 | Mensaje genérico | "Error interno, intente más tarde" |
| SSE desconexión | Reconexión automática (EventSource nativo) | Indicador de reconexión |

---

## Seguridad en Frontend (Requerimiento 16 — parcial)

### Criterios Relacionados

- Enmascarar números de cuenta receptora mostrando solo los últimos 4 dígitos (`****1234`).
- Enmascarar números de crédito en la vista de finanseguros.
- Nunca almacenar tokens en `localStorage` — usar cookies httpOnly.
- Evitar `[innerHTML]` sin sanitizar — usar `DomSanitizer` con allowlist si es necesario.
- No almacenar PII en el estado del frontend más allá de lo necesario para la sesión activa.

---

## Rendimiento Frontend

### SLOs de Referencia

| Operación | Target p95 |
|-----------|-----------|
| Login | < 3s |
| Consulta cartera | < 15s |
| Asociación individual | < 5s |
| Histórico | < 10s |

### Estrategias

- Lazy loading por feature module.
- Indicadores de carga globales vía `LoadingInterceptor`.
- Indicador visual cuando datos provienen de contingencia (API_Contingencia_Lago).
- Paginación en vistas con alto volumen de datos (histórico).

---

## Cobertura de Testing Frontend

| Capa | Cobertura Target |
|------|-----------------|
| Componentes Angular (lógica) | ≥ 80% |
| Servicios Angular | ≥ 80% |
| Utilidades de presentación | ≥ 90% |

### Stack de Testing

| Herramienta | Propósito |
|-------------|-----------|
| Jest | Tests unitarios de componentes y servicios Angular |
| fast-check (con Jest) | Property-based testing para lógica de presentación |
| Cypress | Tests end-to-end de flujos críticos |

---

## Tareas de Implementación Frontend

| Tarea | Descripción |
|-------|-------------|
| 5.1 | Inicializar proyecto Angular 21+ con standalone components |
| 5.2 | Implementar Layout Component con branding configurable |
| 5.3 | Implementar Guards e Interceptors |
| 5.4 | Implementar LoginComponent con branding personalizado |
| 5.5 | Implementar DashboardComponent |
| 9.8 | Implementar componentes Angular de cartera |
| 12.2 | Implementar componentes Angular de transferencias |
| 13.5 | Implementar componentes Angular de asociación |
| 16.3 | Implementar componentes Angular de histórico |
| 17.2 | Implementar componentes Angular de notificaciones |
| 18.2 | Implementar componente Angular de administración |
| 23.1 | Implementar soporte de campos personalizados |
