# Especificación Funcional y de Producto (`spec.md`) — Danfast

- **Proyecto**: Danfast (`miproyecto/`)
- **Estado**: `Aprobada` *(Aprobación explícita otorgada el 2026-12-14)*
- **Metodología**: Spec-Driven Development (SDD) — ver [project-rules.md](../project-rules.md)

> **Nota de auditoría**: Este documento define el **«Qué»**. Incluye propuestas recomendadas en formato de aplicación, alcance MVP y branding (marcadas para validación en la sección 8). Ninguna línea de código en `src/` ni atomización en `tasks.md` se ejecutará hasta aprobar este documento junto con [plan.md](./plan.md).

---

## 1. Propósito y Alcance
- **Problema a resolver**: Los clientes de comida rápida pierden tiempo haciendo fila o llamando por teléfono para ordenar o apartar mesa, y el restaurante sufre errores en comandas manuales. **Danfast** ofrece una experiencia móvil rápida e intuitiva para explorar el menú, hacer pedidos (para recoger o a domicilio) y reservar mesas con seguimiento de estado en tiempo real.
- **Formato del producto** *(Propuesta recomendada)*: **Web App Mobile-First / PWA**, ejecutable en `localhost`, instalable en dispositivos móviles y desplegable en web productiva (Firebase Hosting).
- **Alcance incluido (MVP)**:
  1. Catálogo digital de comida rápida por categorías con búsqueda y disponibilidad en tiempo real.
  2. Personalización básica de platillos (cantidad y notas especiales) y carrito persistente local.
  3. Checkout de pedidos en modalidad **Pickup** (recoger en local) o **Delivery** (a domicilio) con método de pago contra entrega / en caja (sin pasarela bancaria real en MVP).
  4. Módulo de reservación de mesas por fecha, franja horaria y número de comensales con control de aforo.
  5. Autenticación con **Email/Password** y **Google OAuth** (Firebase Auth).
  6. Seguimiento de pedidos y reservaciones del cliente en tiempo real.
  7. Panel Administrativo (`/admin`) para gestionar menú, actualizar estados de pedidos y aprobar/rechazar reservaciones.
- **Fuera de alcance (Post-MVP)**:
  - Cobro en línea con tarjeta (Stripe/MercadoPago).
  - Rastreo GPS en mapa en vivo del repartidor.
  - Múltiples sucursales y motor complejo de cupones/lealtad.

---

## 2. Actores y Roles
| Actor / Rol | Identificador | Descripción | Permisos principales | Restricciones |
| :--- | :--- | :--- | :--- | :--- |
| **Visitante** | `guest` | Usuario no autenticado | Ver menú, categorías y detalle de platillos; armar carrito local | No puede confirmar pedidos, crear reservas ni acceder a `/pedidos`, `/reservas` o `/admin` |
| **Cliente** | `customer` | Comensal autenticado | Crear pedidos y reservas; ver sus propios pedidos/reservas; cancelar según reglas | Solo lee/modifica sus propios documentos; no accede al menú administrativo |
| **Administrador** | `admin` | Operador / gerente del restaurante | CRUD del menú y disponibilidad; ver y actualizar todos los pedidos y reservaciones | Acceso restringido mediante rol verificado en Firestore Security Rules |

---

## 3. Pantallas y Flujos Principales
| ID | Ruta | Pantalla / Vista | Actor(es) | Objetivo y Flujo |
| :--- | :--- | :--- | :--- | :--- |
| `SCR-01` | `/` | **Inicio y Menú** | Todos | Muestra cabecera Danfast, buscador, filtros por categoría (*Combos, Burgers, Pollo, Snacks, Bebidas*), tarjetas de producto con precio/estado y acceso rápido al carrito. |
| `SCR-02` | `/producto/:id` *(o modal)* | **Detalle de Platillo** | Todos | Muestra foto, descripción, precio, selector de cantidad (1–20), campo de notas (ej. *"sin cebolla"*) y botón **Agregar al carrito**. |
| `SCR-03` | `/carrito` | **Carrito y Checkout** | `guest`, `customer` | Lista ítems, permite editar cantidades/eliminar, elegir **Pickup** o **Delivery** (pide dirección + teléfono si es Delivery), elegir pago al recibir/en caja y confirmar pedido (redirige a `/auth` si es `guest`). |
| `SCR-04` | `/pedidos` | **Mis Pedidos** | `customer` | Lista pedidos ordenados por fecha descendente con estado en tiempo real (`pendiente`, `en_preparacion`, `listo`, `en_camino`, `entregado`, `cancelado`) y botón cancelar si está `pendiente`. |
| `SCR-05` | `/reservas` | **Reservaciones** | `customer` | Formulario para elegir fecha, franja horaria (bloques de 30 min), número de personas (1–10) y notas + historial de reservas propias con opción de cancelar. |
| `SCR-06` | `/auth` | **Acceso y Registro** | `guest` | Pestañas *Iniciar sesión* / *Crear cuenta* con Email/Password y botón **Continuar con Google**. |
| `SCR-07` | `/perfil` | **Perfil** | `customer`, `admin` | Muestra nombre, correo, teléfono/dirección predeterminada editable y botón cerrar sesión. |
| `SCR-08` | `/admin` | **Panel Restaurante** | `admin` | 3 pestañas: **Pedidos** (filtrar y avanzar estado), **Reservas** (confirmar/rechazar/completar) y **Menú** (crear/editar platillos con selector de archivo de imagen o SVG por categoría y vista previa, activar/desactivar y eliminar con confirmación). |

---

## 4. Reglas de Negocio
- `RN-01` **Autenticación para acciones transaccionales**: El carrito se conserva en almacenamiento local para visitantes, pero confirmar un pedido o crear una reserva requiere sesión autenticada activa.
- `RN-02` **Modalidades de pedido y envío**:
  - `pickup`: No requiere dirección física; costo de envío = `0`.
  - `delivery`: Exige dirección de entrega (mínimo 10 caracteres) y teléfono de contacto válido; suma tarifa fija de envío configurable (propuesta MVP: `$2.50` / `2.50` unidades monetarias).
- `RN-03` **Ciclo de vida de pedidos**:
  - Estados permitidos: `pendiente` → `en_preparacion` → (`listo` si `pickup` | `en_camino` si `delivery`) → `entregado`.
  - Cancelación: El cliente solo puede pasar a `cancelado` cuando el pedido está en `pendiente`. El `admin` puede cancelar desde `pendiente` o `en_preparacion`.
- `RN-04` **Consistencia de ítems y precios**: Cada ítem del pedido guarda referencia (`itemId`), nombre, precio unitario vigente al momento de la compra, cantidad (`1..20`) y subtotal calculado; los totales (`subtotal`, `deliveryFee`, `total`) deben ser consistentes (`total = subtotal + deliveryFee`, `total > 0`).
- `RN-05` **Disponibilidad del catálogo**: Un platillo con `available = false` se muestra como *Agotado* y bloquea su adición o compra.
- `RN-06` **Reglas de reservación**:
  - Fecha y hora deben ser futuras respecto al momento actual y dentro del horario operativo (`11:00` a `22:00`, bloques de 30 minutos).
  - Número de comensales (`partySize`) entre `1` y `10`.
  - Capacidad máxima por bloque horario: `40` comensales acumulados entre reservas `solicitada` y `confirmada`. Si se excede, la franja se rechaza/bloquea.
- `RN-07` **Ciclo de vida de reservaciones**:
  - Estados: `solicitada` → `confirmada` | `rechazada` → `completada` | `cancelada`.
  - El cliente puede cancelar su propia reserva mientras esté en `solicitada` o `confirmada` antes de la fecha/hora reservada.
- `RN-08` **Aislamiento de acceso**: Ningún `customer` puede leer, listar ni modificar pedidos, reservas o perfiles de otros usuarios; solo `admin` puede modificar o eliminar `menuItems` y gestionar órdenes/reservas globales.
- `RN-09` **Edición, selección de imagen y eliminación de platillos en `/admin`**:
  - El administrador puede **editar** cualquier platillo existente (`name`, `description`, `price`, `category`, `imageUrl`) desde la lista de Menú en `/admin` y guardar los cambios o cancelar la edición.
  - En lugar de escribir una URL manual, el formulario permite **seleccionar un archivo de imagen** (`image/*`) desde el dispositivo; el archivo se valida y se optimiza/convierte en cliente a `data:image/...` compacto (compatible con el plan Spark y el límite de documento de Firestore, sin requerir Firebase Storage).
  - Si no se selecciona una imagen (o se limpia la selección), se asigna automáticamente un SVG por defecto acorde a la categoría (`combos`, `burgers`, `pollo`, `snacks`, `bebidas`).
  - Eliminar un platillo desde `/admin` exige confirmación explícita del administrador (`window.confirm`) antes de borrar el documento en Firestore / tienda local.

---

## 5. Entradas y Salidas (Contratos Funcionales)
| Operación | Entradas esperadas | Validaciones clave | Salidas / Efectos esperados |
| :--- | :--- | :--- | :--- |
| **Registro / Login** | Email, contraseña (mín. 6 chars) o token Google OAuth | Formato email válido; cuenta habilitada | Sesión activa en Firebase Auth; creación/lectura de perfil en `users/{uid}` con `role: "customer"`. |
| **Crear Pedido** | `items[]` (id, qty, notes), `type` (`pickup`\|`delivery`), `address?`, `phone`, `paymentMethod` (`cash`\|`card_on_delivery`) | `items.length >= 1`; `1 <= qty <= 20`; todos los ítems disponibles; si `delivery`, `address` y `phone` válidos | Documento creado en `orders/{orderId}` con `status: "pendiente"`, código corto legible (ej. `DF-XXXX`), `createdAt` y limpieza del carrito. |
| **Actualizar Estado Pedido** | `orderId`, `nextStatus` | Usuario `admin` (o `customer` dueño solo si `pendiente` → `cancelado`); transición válida según `RN-03` | Actualización de `status` y `updatedAt` reflejada en tiempo real en `SCR-04` y `SCR-08`. |
| **Crear Reservación** | `date` (`YYYY-MM-DD`), `timeSlot` (`HH:mm`), `partySize` (1–10), `notes?` | Fecha/hora futura dentro de horario operativo; `1 <= partySize <= 10`; cupo del bloque <= 40 | Documento creado en `reservations/{reservationId}` con `status: "solicitada"`. |
| **Gestionar Menú** | `name`, `description`, `price` (> 0), `category`, archivo de imagen (`image/*`) o `imageUrl`, `available` (y `itemId` al editar/eliminar) | Usuario `admin`; `price > 0`; `name` no vacío; archivo seleccionado debe ser imagen válida (`image/*`) optimizado a `data:image/` compacto (sin imagen asigna SVG de categoría); `window.confirm` al eliminar | Platillo creado, actualizado (edición de campos o disponibilidad) o eliminado en `menuItems/{itemId}`, reflejado inmediatamente en `SCR-01` y `SCR-08`. |

---

## 6. Casos Límite y Manejo de Errores
- `EDGE-01` **Platillo agotado mientras está en el carrito**: Al intentar confirmar el pedido, se valida disponibilidad actual en Firestore; si un ítem pasó a `available: false`, se bloquea el checkout y se señala qué ítem retirar.
- `EDGE-02` **Reserva en horario pasado o sin cupo**: Validación en formulario + verificación previa al guardado; muestra mensaje específico (*"Horario no disponible o sin cupo suficiente"*).
- `EDGE-03` **Doble envío por clic rápido o red lenta**: Deshabilitar botón de envío durante la operación (`isSubmitting`) para evitar pedidos o reservas duplicadas.
- `EDGE-04` **Acceso no autorizado a `/admin` o recursos ajenos**: Redirección inmediata en UI para no-admins y rechazo estricto (`permission-denied`) en Firestore Security Rules.
- `EDGE-05` **Estado vacío**: Pantallas de menú sin resultados de búsqueda, carrito vacío, sin pedidos o sin reservas muestran estado vacío claro con CTA directo (*"Explorar menú"*).
- `EDGE-06` **Cierre de sesión / cambio de usuario**: Limpiar suscripciones activas de Firestore (`onSnapshot`) y estado privado en memoria al cerrar sesión.
- `EDGE-07` **Archivo de imagen inválido o demasiado pesado**: Si el administrador selecciona un archivo que no es imagen (`image/*`) o supera el tamaño máximo tras optimizarse para Firestore, se rechaza con un mensaje de error claro manteniendo la vista previa anterior / SVG por defecto.

---

## 7. Identidad Corporativa (Branding y Lineamientos UI/UX Actualizados)
- **Paleta cromática (HEX — Naranja y Negro)**:
  - Primario (Naranja Danfast): `#F97316` *(Hover/Activo: `#EA580C`, Claro/Acento: `#FB923C`)*
  - Secundario / Acento (Ámbar Fuego): `#F59E0B` *(Hover: `#D97706`)*
  - Fondo principal (Negro Carbón): `#09090B`
  - Superficies / Tarjetas: `#18181B` *(Inputs/Elevado: `#27272A`)*
  - Texto principal: `#FAFAFA` | Texto secundario: `#A1A1AA` | Bordes: `#27272A`
  - Estados semánticos: Éxito `#22C55E` | Advertencia `#F59E0B` | Error `#EF4444`
- **Tipografía**:
  - Títulos y marca: `Plus Jakarta Sans` (pesos `700`, `800`)
  - Cuerpo y controles UI: `Inter` (pesos `400`, `500`, `600`)
- **Tono de comunicación**: Ágil, cercano, directo y apetitoso (microcopy breve centrado en velocidad y claridad: *"Pide rápido, disfruta al instante"*, *"Reserva tu mesa en segundos"*).
- **Logotipo**: Emblema circular oficial **Danfast · Comida Rápida** en tonos negro y naranja, almacenado localmente en `src/assets/logo.jpg` y `public/logo.jpg` (para PWA/favicon), acompañado del wordmark **Danfast**.
- **Lineamientos UI/UX**:
  - Diseño **Mobile-First**: contenedor móvil óptimo (`max-w-md` / diseño adaptable con barra de navegación inferior fija en móvil: *Menú, Pedidos, Reservas, Perfil* y header limpio en escritorio).
  - Objetivos táctiles mínimos de `44x44px`, contraste WCAG AA en textos y botones, badges de estado diferenciados por color + etiqueta textual.

---

## 8. Puntos a Validar en Auditoría Crítica y Aprobación
Antes de aprobar este `spec.md`, confirmar o ajustar:
1. **Formato**: ¿Confirmamos **Web App Mobile-First / PWA** (para correr en `localhost` y desplegar en Firebase Hosting)?
2. **Alcance de roles**: ¿Incluimos el **Panel Restaurante (`/admin`)** dentro del MVP?
3. **Pagos y entregas**: ¿Confirmamos **Pickup + Delivery** con pago **contra entrega / en caja** (sin pasarela de tarjeta real en MVP)?
4. **Branding HEX**: Paleta **naranja y negro** (`#F97316` / `#09090B` / `#18181B`) y tipografías `Plus Jakarta Sans` + `Inter`.

### Checklist de aprobación
- [x] Sin ambigüedades en actores, reglas y flujos
- [x] Entradas, salidas y casos límite definidos
- [x] **Aprobado explícitamente por el usuario** *(Requisito previo a `tasks.md`)*
