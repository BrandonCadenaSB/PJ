# Documento de Requerimientos — Portal Empresas Seguros Bolívar

## Introducción

Este documento define los requerimientos para la implementación del Portal Empresas Seguros Bolívar, una aplicación web Angular 21 que permite a empresas (personas jurídicas) gestionar su cartera de pólizas, consultar historial de pagos y acceder a servicios de recaudo. El alcance cubre cinco módulos principales: Login, Layout General, Home/Dashboard, Cartera y Historial de Pagos.

La arquitectura sigue principios de diseño atómico (átomos y moléculas), código limpio, y utiliza PrimeNG como librería de componentes UI. El consumo de APIs REST se centraliza en un servicio reutilizable y escalable.

**Referencia de diseño:** Figma — Pagos en línea (Persona Jurídica)
**Épica:** GD911-2213 — Portal Empresas Seguros Bolívar

---

## Glosario

- **Portal**: La aplicación web Angular 21 del Portal Empresas Seguros Bolívar.
- **Usuario**: Persona autenticada que representa a una empresa (persona jurídica) dentro del Portal.
- **Servicio_API**: Servicio centralizado y reutilizable de Angular para consumo de APIs REST, basado en HttpClient con interceptors.
- **Layout**: Componente contenedor principal que gestiona la estructura visual (Header, Sidebar, Footer) y el área de contenido dinámico.
- **Header**: Componente de cabecera con logo institucional y perfil de usuario.
- **Sidebar**: Componente de menú lateral colapsable con navegación por secciones.
- **Footer**: Componente de pie de página con información legal y enlaces institucionales.
- **Dashboard**: Página principal (Home) con tarjetas de acceso rápido y carrusel promocional.
- **Cartera**: Módulo de consulta de pólizas y finanseguros con filtros, tabs y selección para pago.
- **Historial_Pagos**: Módulo de consulta del historial de pagos realizados con filtros y tabla de resultados.
- **Tabla_Datos**: Componente PrimeNG `p-table` configurado con selección por checkbox, ordenamiento y filtros en cabecera.
- **Filtro_Barra**: Componente reutilizable de barra de filtros con campos de búsqueda, dropdown y selector de fecha.
- **Badge_Estado**: Componente visual tipo lozenge que indica el estado de un registro (Aprobado, Rechazado).
- **Card_Acceso**: Componente de tarjeta reutilizable para acceso rápido a módulos del Portal.
- **Formateador_Moneda**: Utilidad que convierte valores numéricos a formato COP sin decimales con separador de miles (punto).
- **Serializador_Tabla**: Utilidad que convierte datos de tabla a formato descargable (Excel/CSV).
- **Variables_Entorno**: Configuración de entornos (desarrollo, staging, producción) mediante archivos `environment.ts` de Angular.

---

## Requerimientos

### Requerimiento 1: Arquitectura Base del Proyecto Angular 21

**Historia de Usuario:** Como desarrollador, quiero un proyecto Angular 21 con arquitectura limpia, diseño atómico y servicios centralizados, para que el código sea mantenible, escalable y reutilizable.

#### Criterios de Aceptación

1. THE Portal SHALL utilizar Angular 21 con standalone components y signals como patrón de reactividad.
2. THE Portal SHALL organizar los componentes UI siguiendo diseño atómico con dos niveles: átomos (componentes indivisibles como botones, inputs, badges) y moléculas (composiciones de átomos como barras de filtros, cards con acciones).
3. THE Portal SHALL utilizar PrimeNG como librería de componentes UI base, aplicando los tokens de diseño definidos en el sistema de diseño institucional.
4. THE Portal SHALL implementar lazy loading por feature module para optimizar el tiempo de carga inicial.
5. THE Portal SHALL configurar Variables_Entorno diferenciadas para los ambientes de desarrollo, staging y producción, incluyendo URLs base de API y flags de funcionalidad.
6. THE Portal SHALL definir estilos globales reutilizables basados en los tokens de diseño (colores, tipografía, espaciado) del sistema de diseño institucional de Seguros Bolívar.
7. THE Portal SHALL descargar todas las dependencias exclusivamente desde el repositorio JFrog Artifactory institucional configurado en `.npmrc`.

---

### Requerimiento 2: Servicio Centralizado de Consumo de APIs REST

**Historia de Usuario:** Como desarrollador, quiero un servicio centralizado para consumir APIs REST, para que todas las llamadas HTTP sigan el mismo patrón, manejen errores de forma consistente y sean fáciles de mantener.

#### Criterios de Aceptación

1. THE Servicio_API SHALL encapsular todas las operaciones HTTP (GET, POST, PUT, DELETE) utilizando HttpClient de Angular con tipado genérico estricto.
2. THE Servicio_API SHALL adjuntar automáticamente las credenciales de autenticación mediante un interceptor que configure `withCredentials` en cada petición.
3. THE Servicio_API SHALL agregar el header `X-Tenant-Id` a cada petición mediante un interceptor dedicado.
4. WHEN una petición HTTP retorna un error, THE Servicio_API SHALL delegar el manejo al interceptor de errores centralizado.
5. WHEN una petición HTTP está en curso, THE Servicio_API SHALL activar un indicador de carga global mediante el interceptor de loading.
6. WHEN una petición HTTP finaliza (éxito o error), THE Servicio_API SHALL desactivar el indicador de carga global.
7. THE Servicio_API SHALL construir las URLs base a partir de las Variables_Entorno del ambiente activo.
8. THE Servicio_API SHALL utilizar tipado genérico en los métodos de petición para garantizar type safety en las respuestas (`get<T>`, `post<T>`).

---

### Requerimiento 3: Manejo Centralizado de Errores HTTP

**Historia de Usuario:** Como usuario, quiero que los errores de comunicación con el servidor se manejen de forma clara y consistente, para que sepa qué ocurrió y qué acción tomar.

#### Criterios de Aceptación

1. WHEN el Servicio_API recibe un error de red (sin respuesta del servidor), THE Portal SHALL reintentar la petición una vez y, si falla nuevamente, mostrar un mensaje "Error de conexión" con opción de reintentar.
2. WHEN el Servicio_API recibe un HTTP 401, THE Portal SHALL redirigir al Usuario a la página de login con un mensaje "Sesión expirada".
3. WHEN el Servicio_API recibe un HTTP 403, THE Portal SHALL mostrar un modal informativo con el mensaje "No tiene permisos para realizar esta acción".
4. WHEN el Servicio_API recibe un HTTP 404, THE Portal SHALL mostrar un mensaje contextual "Recurso no encontrado".
5. WHEN el Servicio_API recibe un HTTP 422, THE Portal SHALL mostrar los errores de validación inline en los campos correspondientes del formulario.
6. WHEN el Servicio_API recibe un HTTP 429, THE Portal SHALL mostrar un indicador de carga con el mensaje "Servicio ocupado, reintentando..." y reintentar la petición con backoff.
7. WHEN el Servicio_API recibe un HTTP 500, THE Portal SHALL mostrar un mensaje genérico "Error interno, intente más tarde".
8. THE Portal SHALL registrar internamente los detalles del error (código, mensaje, correlation ID) sin exponer información técnica al Usuario.

---

### Requerimiento 4: Página de Login

**Historia de Usuario:** Como usuario, quiero una página de login con la identidad visual de Seguros Bolívar, para que pueda autenticarme de forma segura y reconocer la marca institucional.

#### Criterios de Aceptación

1. THE Portal SHALL mostrar la página de Login con un layout dividido: panel izquierdo (60%) con fondo verde oscuro institucional, ondas decorativas, logo de Seguros Bolívar y texto de bienvenida; panel derecho (40%) con formulario de autenticación sobre fondo blanco.
2. THE Portal SHALL mostrar en el panel derecho un botón de login con Google, un separador con texto "o ingresa con tu correo electrónico", un campo de entrada de correo electrónico y un botón "Ingresar" con estilo amarillo institucional.
3. THE Portal SHALL mostrar el widget de reCAPTCHA en la esquina inferior derecha del panel de login.
4. WHEN el Usuario hace clic en el botón "Ingresar", THE Portal SHALL validar que el campo de correo electrónico contenga un formato de email válido antes de enviar la petición.
5. IF el campo de correo electrónico está vacío o tiene formato inválido, THEN THE Portal SHALL mostrar un mensaje de error inline bajo el campo indicando "Ingrese un correo electrónico válido".
6. WHEN el Usuario se autentica exitosamente, THE Portal SHALL redirigir al Dashboard.
7. WHEN la pantalla tiene un ancho menor a 1024px, THE Portal SHALL reorganizar el layout de Login en disposición vertical: panel verde arriba y formulario abajo.
8. THE Portal SHALL implementar el Login como mock funcional (sin integración real de autenticación) para esta fase inicial, simulando la respuesta de autenticación exitosa.
9. THE Portal SHALL nunca almacenar tokens de autenticación en `localStorage`, utilizando cookies httpOnly cuando se integre la autenticación real.

---

### Requerimiento 5: Componente de Layout General

**Historia de Usuario:** Como usuario, quiero una estructura visual consistente con header, sidebar y footer en todas las páginas internas, para que pueda navegar fácilmente entre los módulos del portal.

#### Criterios de Aceptación

1. THE Layout SHALL renderizar tres componentes independientes: Header, Sidebar y Footer, junto con un área de contenido dinámico gestionada por el Router Outlet de Angular.
2. THE Header SHALL mostrar el logo de Seguros Bolívar alineado a la izquierda y el avatar del Usuario con nombre y enlace "Perfil" alineados a la derecha, con una altura de 64px y fondo blanco con sombra sutil.
3. THE Sidebar SHALL mostrar un menú lateral de 240px de ancho con secciones colapsables, incluyendo la sección "Recaudo" con los subitems: Cartera, Transferencias e Historial de pagos, y la sección "Administración de usuarios".
4. WHEN el Usuario hace clic en un item del Sidebar, THE Portal SHALL navegar a la ruta correspondiente y resaltar el item activo con fondo verde claro y borde izquierdo verde institucional.
5. THE Footer SHALL mostrar enlaces a "Política de tratamiento de datos", "Términos y condiciones de uso" y "Centro de ayuda" con ícono, utilizando texto en color verde institucional sobre fondo blanco.
6. WHEN la pantalla tiene un ancho menor a 1024px, THE Sidebar SHALL colapsar automáticamente y mostrar un botón de toggle para expandir o contraer el menú.
7. THE Layout SHALL aplicar un padding de 24px a 32px en el área de contenido dinámico con fondo `#F5F5F5`.

---

### Requerimiento 6: Página de Home / Dashboard

**Historia de Usuario:** Como usuario, quiero una página de inicio con accesos rápidos a los módulos principales y contenido promocional, para que pueda navegar rápidamente a las funcionalidades que necesito.

#### Criterios de Aceptación

1. THE Dashboard SHALL mostrar el nombre de la empresa y el NIT del Usuario autenticado en la parte superior de la página.
2. THE Dashboard SHALL mostrar tres Card_Acceso en disposición horizontal: "Cartera" con ícono de documento, "Transferencias" con ícono de transferencia, e "Historial de pagos" con ícono de reloj, cada una con título, descripción y botón CTA con borde amarillo y texto verde.
3. WHEN el Usuario hace clic en el botón CTA de una Card_Acceso, THE Portal SHALL navegar a la ruta del módulo correspondiente (Cartera, Transferencias o Historial de pagos).
4. THE Dashboard SHALL mostrar una sección "Impulsa tu gestión" con un carrusel de tarjetas promocionales, cada una con imagen superior, título, descripción y botón "Ver más".
5. THE Dashboard SHALL permitir navegar el carrusel mediante flechas circulares de navegación (anterior y siguiente).
6. WHEN la pantalla tiene un ancho menor a 1024px, THE Dashboard SHALL reorganizar las Card_Acceso en una sola columna vertical.

---

### Requerimiento 7: Módulo de Cartera — Vista Principal

**Historia de Usuario:** Como usuario, quiero consultar mi cartera de pólizas y finanseguros con filtros y resumen, para que pueda identificar rápidamente las pólizas pendientes de pago.

#### Criterios de Aceptación

1. THE Cartera SHALL mostrar un encabezado con el título "Cartera", un indicador con ícono de check verde y el número total de pólizas, y un indicador con ícono de peso verde y el valor total a pagar formateado por el Formateador_Moneda.
2. THE Cartera SHALL mostrar una Filtro_Barra con: campo de búsqueda por texto, dropdown de categoría, selector de fecha (PrimeNG Calendar), botón "Buscar" con borde amarillo y enlace "Limpiar filtros".
3. WHEN el Usuario hace clic en "Buscar", THE Cartera SHALL enviar los filtros activos al Servicio_API y actualizar la Tabla_Datos con los resultados filtrados.
4. WHEN el Usuario hace clic en "Limpiar filtros", THE Cartera SHALL restablecer todos los campos de la Filtro_Barra a sus valores por defecto y recargar los datos sin filtros.
5. THE Cartera SHALL mostrar dos tabs: "Mis pólizas" y "Mis finanseguros", con el tab activo resaltado mediante borde inferior amarillo y texto en negrita.
6. WHEN el Usuario selecciona un tab, THE Cartera SHALL consumir la API correspondiente a través del Servicio_API, filtrando los datos según el tab activo, y mostrar los resultados en la Tabla_Datos.

---

### Requerimiento 8: Módulo de Cartera — Tabla de Datos con Selección

**Historia de Usuario:** Como usuario, quiero seleccionar pólizas de la tabla para realizar pagos, para que pueda gestionar múltiples pólizas en una sola operación.

#### Criterios de Aceptación

1. THE Tabla_Datos de Cartera SHALL mostrar columnas con checkbox de selección, número de póliza (como enlace verde), ramo, fecha de vencimiento, valor y estado, con cabeceras ordenables (ícono ↕).
2. THE Tabla_Datos SHALL permitir selección individual de filas mediante checkbox en cada fila.
3. THE Tabla_Datos SHALL mostrar un dropdown "Seleccionar todas las pólizas" en la cabecera que permita seleccionar o deseleccionar todas las filas visibles.
4. WHEN el Usuario selecciona una o más filas, THE Cartera SHALL mostrar un botón "Pagar" con el valor total de las pólizas seleccionadas formateado por el Formateador_Moneda.
5. WHEN el Usuario deselecciona todas las filas, THE Cartera SHALL ocultar el botón "Pagar".
6. THE Tabla_Datos SHALL mostrar un enlace "Descargar" que permita descargar los datos visibles de la tabla.
7. THE Tabla_Datos SHALL soportar filtros en las cabeceras de columna para refinar los resultados dentro de la tabla.
8. WHEN la pantalla tiene un ancho menor a 1024px, THE Tabla_Datos SHALL habilitar scroll horizontal para mantener la legibilidad de todas las columnas.

---

### Requerimiento 9: Módulo de Historial de Pagos

**Historia de Usuario:** Como usuario, quiero consultar el historial de pagos realizados con filtros y detalle de estado, para que pueda hacer seguimiento a mis transacciones.

#### Criterios de Aceptación

1. THE Historial_Pagos SHALL mostrar un breadcrumb con la ruta "Home > Historial de pagos" utilizando el componente PrimeNG `p-breadcrumb`.
2. THE Historial_Pagos SHALL mostrar un encabezado con el título "Historial de pagos" acompañado de un ícono representativo.
3. THE Historial_Pagos SHALL mostrar un campo de búsqueda por referencia de pago en la parte superior de la tabla.
4. WHEN el Usuario ingresa una referencia y ejecuta la búsqueda, THE Historial_Pagos SHALL consumir la API de historial a través del Servicio_API y mostrar los resultados filtrados en la tabla.
5. THE Historial_Pagos SHALL mostrar una tabla con las columnas: Fecha, Referencia, Autorización CUS, Método de pago, Valor (formateado por el Formateador_Moneda), Estado (como Badge_Estado) y Acciones.
6. THE Badge_Estado SHALL mostrar "Aprobado" con fondo verde claro y texto verde, y "Rechazado" con fondo rojo claro y texto rojo, ambos con border-radius de 16px.
7. THE Historial_Pagos SHALL mostrar un botón de descarga con ícono en la columna de Acciones de cada fila.
8. WHEN el Usuario hace clic en el botón de descarga de una fila, THE Portal SHALL generar y descargar el comprobante de pago correspondiente.

---

### Requerimiento 10: Formateo y Serialización de Datos

**Historia de Usuario:** Como usuario, quiero que los valores monetarios se muestren en formato colombiano y que pueda descargar datos en formatos estándar, para que la información sea clara y exportable.

#### Criterios de Aceptación

1. THE Formateador_Moneda SHALL convertir valores numéricos al formato COP sin decimales, con separador de miles usando punto y prefijo "$" (ejemplo: `$1.250.000`).
2. FOR ALL valores numéricos positivos, aplicar el Formateador_Moneda y luego parsear el resultado de vuelta a número SHALL producir el valor numérico original (propiedad de ida y vuelta).
3. THE Formateador_Moneda SHALL retornar "$0" cuando el valor de entrada sea cero.
4. IF el valor de entrada al Formateador_Moneda es negativo, THEN THE Formateador_Moneda SHALL anteponer el signo negativo antes del símbolo "$" (ejemplo: `-$500.000`).
5. THE Serializador_Tabla SHALL generar archivos de descarga con estructura de columnas consistente con los datos visibles en la tabla de origen.
6. FOR ALL conjuntos de datos de tabla, serializar los datos y luego deserializarlos SHALL producir un conjunto de datos equivalente al original (propiedad de ida y vuelta).

---

### Requerimiento 11: Estilos Globales y Sistema de Diseño

**Historia de Usuario:** Como desarrollador, quiero estilos globales basados en el sistema de diseño institucional, para que todos los componentes mantengan consistencia visual sin duplicar código CSS.

#### Criterios de Aceptación

1. THE Portal SHALL definir variables CSS globales para los tokens de color del sistema de diseño: `--color-primary` (#1B7D3A), `--color-primary-dark` (#145A2B), `--color-accent` (#F5C518), `--color-bg-page` (#F5F5F5), `--color-bg-card` (#FFFFFF), `--color-text-primary` (#212121), `--color-text-secondary` (#757575), `--color-border` (#E0E0E0) y `--color-border-table` (#C8E6C9).
2. THE Portal SHALL definir variables CSS globales para los tokens de espaciado: `--spacing-xs` (4px), `--spacing-sm` (8px), `--spacing-md` (16px), `--spacing-lg` (24px) y `--spacing-xl` (32px).
3. THE Portal SHALL definir clases utilitarias globales para tipografía que correspondan a la escala tipográfica del sistema de diseño (títulos h1 a 24px/700, h2 a 20px/600, cuerpo a 14px/400, labels a 12px/400).
4. THE Portal SHALL aplicar el tema PrimeNG personalizado con los colores institucionales para que los componentes PrimeNG (botones, tablas, tabs, dropdowns) reflejen la identidad visual de Seguros Bolívar.
5. THE Portal SHALL definir clases reutilizables para los estilos de botones: primario (fondo amarillo, border-radius 20px), secundario (outline amarillo, fondo blanco, texto verde) y link (texto verde subrayado).

---

### Requerimiento 12: Enmascaramiento de Datos Sensibles

**Historia de Usuario:** Como usuario, quiero que mis datos financieros sensibles estén enmascarados en pantalla, para que mi información esté protegida visualmente.

#### Criterios de Aceptación

1. THE Portal SHALL enmascarar números de cuenta receptora mostrando únicamente los últimos 4 dígitos con el formato `****1234`.
2. THE Portal SHALL enmascarar números de crédito en la vista de finanseguros mostrando únicamente los últimos 4 dígitos.
3. FOR ALL cadenas de texto con longitud mayor a 4 caracteres, aplicar el enmascaramiento y verificar que el resultado contenga exactamente 4 caracteres visibles y el resto reemplazado por asteriscos SHALL ser verdadero.
4. THE Portal SHALL nunca almacenar PII en el estado del frontend más allá de lo necesario para la sesión activa.

---

### Requerimiento 13: Responsividad y Accesibilidad

**Historia de Usuario:** Como usuario, quiero que el portal se adapte a diferentes tamaños de pantalla y sea accesible, para que pueda usarlo desde cualquier dispositivo.

#### Criterios de Aceptación

1. WHEN la pantalla tiene un ancho menor a 1024px, THE Portal SHALL colapsar el Sidebar, reorganizar las Card_Acceso en columna única y habilitar scroll horizontal en las tablas.
2. THE Portal SHALL cumplir con los criterios de accesibilidad WCAG 2.1 nivel AA en todos los componentes interactivos: labels asociados a inputs, roles ARIA en componentes dinámicos, contraste de color mínimo 4.5:1 para texto y navegación completa por teclado.
3. THE Portal SHALL utilizar atributos `aria-label` descriptivos en todos los botones que contengan únicamente íconos (descarga, navegación del carrusel, toggle del sidebar).

---

### Requerimiento 14: Navegación y Ruteo

**Historia de Usuario:** Como usuario, quiero navegar entre los módulos del portal de forma fluida y predecible, para que pueda acceder a cualquier funcionalidad sin perder contexto.

#### Criterios de Aceptación

1. THE Portal SHALL definir las siguientes rutas con lazy loading: `/login` (Login), `/` redirigiendo a `/dashboard` (Dashboard), `/cartera` (Cartera), `/transferencias` (Transferencias), `/historial-pagos` (Historial_Pagos).
2. WHEN el Usuario no está autenticado e intenta acceder a una ruta protegida, THE Portal SHALL redirigir al Usuario a `/login`.
3. WHEN el Usuario navega a una ruta inexistente, THE Portal SHALL redirigir al Dashboard.
4. THE Portal SHALL resaltar en el Sidebar el item correspondiente a la ruta activa.
5. THE Historial_Pagos SHALL mostrar un breadcrumb que refleje la ruta de navegación actual.
