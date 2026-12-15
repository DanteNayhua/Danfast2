# Plan Técnico y de Arquitectura (`plan.md`) — Danfast

- **Proyecto**: Danfast (`miproyecto/`)
- **Basado en**: [spec.md](./spec.md)
- **Estado**: `Aprobada` *(Aprobación explícita otorgada el 2026-12-14)*
- **Metodología**: Spec-Driven Development (SDD) — ver [project-rules.md](../project-rules.md)

> **Nota de auditoría**: Este documento define el **«Cómo»**. La atomización de tareas (`tasks.md`) queda estrictamente bloqueada hasta aprobar [spec.md](./spec.md) y este `plan.md`.

---

## 1. Stack Técnico Seleccionado
| Capa | Tecnología / Herramienta | Justificación |
| :--- | :--- | :--- |
| Frontend | **React + TypeScript + Vite** | Arranque rápido en `localhost`, tipado estricto y empaquetado óptimo para PWA/Mobile-First |
| Enrutamiento | **React Router** | Navegación limpia entre Menú, Carrito, Pedidos, Reservas, Auth, Perfil y Admin |
| Estilos / UI | **Tailwind CSS + Lucide Icons** | Desarrollo ágil mobile-first con tokens exactos de branding naranja y negro (`#F97316`, `#09090B`, `#18181B`) |
| BaaS / Auth / BD | **Firebase (Auth + Cloud Firestore)** | Autenticación nativa Email/Password + Google OAuth y sincronización en tiempo real de pedidos y reservas |
| Hosting | **Firebase Hosting** | Despliegue web productivo integrado con rewrites SPA y HTTPS automático |
| Testing y Calidad | **Vitest + React Testing Library + ESLint + `tsc`** | Validación unitaria de reglas de negocio, pruebas de componentes y chequeo de tipos antes de desplegar |

### Compatibilidad verificada en entorno local
- **Node.js**: `v26.13.1` y **npm**: `11.20.0` (invocado como `npm.cmd` en Windows PowerShell por política de ejecución de `.ps1`).
- **Firebase CLI**: `firebase-tools` instalado (invocado como `firebase.cmd` fuera de sandbox cuando requiera acceso a config/red).

---

## 2. Arquitectura del Sistema
- **Patrón arquitectónico**: **SPA Cliente-BaaS Reactiva sin servidor dedicado** (serverless). La lógica pura de negocio (validaciones, cálculos de totales, transiciones de estado y horarios) vive desacoplada en `src/utils/` para ser 100% testable; la comunicación con Firebase se centraliza en `src/services/`.
- **Fronteras de seguridad (`firestore.rules`)**:
  - Las reglas de Firestore actúan como barrera autoritativa de datos:
    - `users/{uid}`: Lectura/escritura solo por el dueño (`request.auth.uid == uid`), impidiendo que un usuario modifique su propio campo `role` a `"admin"`.
    - `menuItems/{itemId}`: Lectura pública; `create` y `update` únicamente si `isAdmin()` con `price > 0`; `delete` únicamente si `isAdmin()` (regla separada porque `request.resource` no existe en borrados).
    - `orders/{orderId}`: Creación solo autenticado (`request.auth.uid == request.resource.data.userId`, `status == "pendiente"`, `total > 0`); lectura por el dueño o `admin`; actualización restringida según `RN-03` (dueño solo cancela desde `pendiente`, `admin` gestiona flujo operativo).
    - `reservations/{reservationId}`: Creación solo autenticado (`status == "solicitada"`, `1 <= partySize <= 10`); lectura por dueño o `admin`; cancelación por dueño o gestión por `admin`.
- **Variables de entorno (`.env`)**:
  - Se usará `.env.example` (versionado, sin secretos) y `.env` local (ignorado en `.gitignore`) con prefijo `VITE_FIREBASE_*` (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`).
- **PWA / Mobile-First**:
  - Manifiesto web (`manifest.webmanifest`) + viewport móvil + layout centrado adaptativo (`max-w-md` en vista móvil / contenedor limpio en escritorio) con navegación inferior fija.

---

## 3. Modelo de Datos (Cloud Firestore)
```text
users/{uid}
  ├── uid: string
  ├── email: string
  ├── displayName: string
  ├── phone?: string
  ├── defaultAddress?: string
  ├── role: "customer" | "admin"
  └── createdAt: Timestamp

menuItems/{itemId}
  ├── name: string
  ├── description: string
  ├── price: number (> 0)
  ├── category: "combos" | "burgers" | "pollo" | "snacks" | "bebidas"
  ├── imageUrl: string
  ├── available: boolean
  ├── featured: boolean
  ├── createdAt: Timestamp
  └── updatedAt: Timestamp

orders/{orderId}
  ├── orderCode: string (ej. "DF-4821")
  ├── userId: string (ref users/{uid})
  ├── customerName: string
  ├── customerPhone: string
  ├── type: "pickup" | "delivery"
  ├── address?: string
  ├── items: Array<{ itemId, name, unitPrice, quantity, notes?, subtotal }>
  ├── subtotal: number
  ├── deliveryFee: number
  ├── total: number
  ├── paymentMethod: "cash" | "card_on_delivery"
  ├── status: "pendiente" | "en_preparacion" | "listo" | "en_camino" | "entregado" | "cancelado"
  ├── createdAt: Timestamp
  └── updatedAt: Timestamp

reservations/{reservationId}
  ├── userId: string (ref users/{uid})
  ├── customerName: string
  ├── customerPhone: string
  ├── date: string ("YYYY-MM-DD")
  ├── timeSlot: string ("HH:mm")
  ├── partySize: number (1..10)
  ├── notes?: string
  ├── status: "solicitada" | "confirmada" | "rechazada" | "cancelada" | "completada"
  ├── createdAt: Timestamp
  └── updatedAt: Timestamp
```

- **Índices compuestos (`firestore.indexes.json`)**:
  - `orders`: `(userId ASC, createdAt DESC)` y `(status ASC, createdAt DESC)`
  - `reservations`: `(userId ASC, date DESC)` y `(date ASC, timeSlot ASC, status ASC)`

---

## 4. Estructura de Módulos (`src/` y raíz técnica)
```text
miproyecto/
├── public/
│   ├── logo.jpg                 # Logotipo oficial Danfast para icono/PWA
│   └── manifest.webmanifest     # Metadatos PWA de Danfast (tema naranja y negro)
├── src/
│   ├── assets/
│   │   └── logo.jpg             # Logotipo oficial circular Danfast
│   ├── config/
│   │   ├── env.ts               # Lectura y validación de variables VITE_FIREBASE_*
│   │   ├── firebase.ts          # Inicialización segura de Auth y Firestore
│   │   ├── constants.ts         # Categorías, horarios, tarifa delivery, estados, SVGs por categoría
│   ├── types/
│   │   └── domain.ts            # Interfaces TypeScript y tipos de dominio
│   ├── utils/
│   │   ├── pricing.ts           # Cálculos de subtotal, deliveryFee y total
│   │   ├── orderWorkflow.ts     # Transiciones válidas de estado (RN-03)
│   │   ├── reservations.ts      # Generación/validación de bloques horarios y aforo (RN-06/07)
│   │   ├── validation.ts        # Validación de checkout, teléfono, dirección, imageUrl y archivos de imagen
│   │   └── imageFile.ts         # Lectura y optimización cliente de imágenes seleccionadas a data:image/ compacto
│   ├── services/
│   │   ├── auth.service.ts      # Email/Password, Google OAuth y perfil en users/{uid}
│   │   ├── localDemoStore.ts    # Persistencia local demo incluyendo deleteDemoMenuItem
│   │   ├── menu.service.ts      # Lectura en tiempo real y CRUD admin de menú (create/update/deleteDoc) + seed inicial
│   │   ├── orders.service.ts    # Creación con verificación de disponibilidad y escucha en tiempo real
│   │   └── reservations.service.ts # Creación con verificación de cupo y actualización de estado
│   ├── context/
│   │   ├── AuthContext.tsx      # Estado de sesión, rol y limpieza al cerrar sesión
│   │   └── CartContext.tsx      # Carrito persistente en localStorage
│   ├── components/
│   │   ├── layout/              # MobileShell, TopHeader, BottomNav
│   │   ├── ui/                  # Botones, badges, modales, estados vacíos, skeletons
│   │   ├── menu/                # Tarjetas de platillo, filtros, modal detalle
│   │   ├── cart/                # Ítems del carrito y formulario checkout
│   │   ├── orders/              # Tarjeta de pedido y línea de estados
│   │   └── reservations/        # Selector de franja horaria y tarjetas de reserva
│   ├── pages/
│   │   ├── MenuPage.tsx         # SCR-01 / SCR-02
│   │   ├── CartPage.tsx         # SCR-03
│   │   ├── OrdersPage.tsx       # SCR-04
│   │   ├── ReservationsPage.tsx # SCR-05
│   │   ├── AuthPage.tsx         # SCR-06
│   │   ├── ProfilePage.tsx      # SCR-07
│   │   └── AdminPage.tsx        # SCR-08 (protegida por rol admin; crear/editar platillos, selector de imagen con preview/SVG y eliminación confirmada)
│   ├── App.tsx                  # Rutas y guardas de autenticación/rol
│   ├── main.tsx                 # Punto de entrada y estilos globales
│   └── index.css                # Tailwind + fuentes + variables de branding
├── tests/                       # Pruebas unitarias y de componentes (Vitest + RTL)
├── firebase.json                # Hosting (dist/, rewrite SPA) y referencia a reglas/índices
├── firestore.rules              # Reglas de seguridad productivas
├── firestore.indexes.json       # Índices compuestos de Firestore
└── .env.example                 # Plantilla de variables de entorno Firebase
```

---

## 5. Estrategia de Pruebas y Verificación
1. **Pruebas unitarias (`Vitest`)**:
   - `pricing.test.ts`: Cálculo exacto de subtotal, envío `0` para `pickup` y tarifa fija para `delivery` (`RN-02`, `RN-04`).
   - `orderWorkflow.test.ts`: Validación de transiciones permitidas y bloqueos por rol (`RN-03`).
   - `reservations.test.ts`: Horarios operativos, rechazo de fechas pasadas, límites `1..10` comensales y límite de `40` por franja (`RN-06`, `RN-07`).
   - `validation.test.ts`: Validación de `imageUrl`, rechazo de archivos no-imagen/vacíos y asignación de SVG por defecto según categoría (`RN-09`).
2. **Pruebas de componentes (`React Testing Library`)**:
   - Renderizado de catálogo, filtrado por categoría, bloqueo de ítem agotado (`RN-05`), flujo de carrito, validación de formulario de checkout (`EDGE-01`, `EDGE-05`), y módulo de menú en `/admin` (creación seleccionando imagen local o SVG por defecto, edición de platillo existente, vista previa y eliminación con confirmación `window.confirm`).
3. **Validación local (`localhost`)**:
   - Compilación limpia (`tsc` + `vite build`), ejecución completa de `vitest` y verificación visual en navegador (responsive mobile-first, paleta HEX, tipografías y logo).
4. **Validación en producción**:
   - Despliegue en Firebase Hosting, pruebas reales de **Email/Password** y **Google OAuth**, verificación de reglas en Firestore y registro de evidencias reales en `walkthrough.md`.

---

## 6. Riesgos Técnicos y Mitigación
- `RISK-01` **Sin Cloud Functions (plan Firebase gratuito Spark)**: La validación definitiva de precio/aforo en servidor sin Cloud Functions depende de `firestore.rules` + validación transaccional previa en el cliente. **Mitigación**: Reforzar `firestore.rules` con validación de tipos, rangos y estados, y usar verificación fresca antes de escribir pedidos/reservas; dejar documentada la migración futura a Cloud Functions si se escala a pagos reales.
- `RISK-02` **Política de ejecución PowerShell en Windows**: `npm.ps1` y `firebase.ps1` están restringidos por `ExecutionPolicy`. **Mitigación**: Usar `npm.cmd`, `npx.cmd` y `firebase.cmd` en todos los scripts y comandos de terminal.
- `RISK-03` **Configuración de Google OAuth y rol inicial de `admin`**: En producción, el dominio de Firebase Hosting debe estar autorizado en Firebase Auth, y el primer usuario `admin` se asigna directamente en Firestore (`users/{uid}.role = "admin"`) desde consola por seguridad.

---

## 7. Registro de Auditoría y Aprobación
- [x] Coherencia 1:1 con [spec.md](./spec.md) verificada
- [x] Viabilidad técnica, modelo de datos y seguridad validados
- [x] **Aprobado explícitamente por el usuario** *(Único punto que autoriza la atomización en `tasks.md`)*
