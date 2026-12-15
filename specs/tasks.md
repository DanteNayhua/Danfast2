# Tareas Atómicas (`tasks.md`) — Danfast

- **Proyecto**: Danfast (`miproyecto/`)
- **Basado en**: [spec.md](./spec.md) (`Aprobada`) y [plan.md](./plan.md) (`Aprobada`)
- **Metodología**: Spec-Driven Development (SDD)

---

## Fase 1 — Inicialización técnica y branding
- [x] **T-01**: Inicializar proyecto Vite + React + TypeScript + Tailwind CSS + React Router + Lucide + Firebase SDK + Vitest/RTL (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/manifest.webmanifest`, `.env.example`).
- [x] **T-02**: Configurar tokens de branding Danfast (`#E11D48`, `#F59E0B`, `#FFFBF7`, `Plus Jakarta Sans`, `Inter`), estilos en `src/index.css` y logotipo SVG oficial en `src/assets/logo.svg`.

## Fase 2 — Dominio, utilidades puras y pruebas unitarias
- [x] **T-03**: Definir modelos TypeScript y constantes operativas en `src/types/domain.ts` y `src/config/constants.ts`.
- [x] **T-04**: Implementar lógica pura en `src/utils/` (`pricing.ts`, `orderWorkflow.ts`, `reservations.ts`, `validation.ts`) y sus pruebas unitarias en `tests/unit/`.

## Fase 3 — Configuración Firebase, reglas de seguridad, servicios y contextos
- [x] **T-05**: Implementar `src/config/env.ts`, `src/config/firebase.ts`, `firestore.rules`, `firestore.indexes.json` y `firebase.json`.
- [x] **T-06**: Implementar servicios en `src/services/` (`auth.service.ts`, `menu.service.ts`, `orders.service.ts`, `reservations.service.ts`) con modo Firebase real y respaldo local demo cuando `.env` no esté configurado, más datos semilla del menú Danfast.
- [x] **T-07**: Implementar `AuthContext.tsx` y `CartContext.tsx` con persistencia de carrito y limpieza al cerrar sesión (`EDGE-06`).

## Fase 4 — Interfaz Mobile-First, pantallas y pruebas de componentes
- [x] **T-08**: Construir layout mobile-first (`MobileShell`, `TopHeader`, `BottomNav`) y componentes UI reutilizables (`src/components/ui/`).
- [x] **T-09**: Implementar `MenuPage.tsx` (`SCR-01`) y modal de detalle de platillo (`SCR-02`) con búsqueda, categorías y bloqueo de agotados (`RN-05`).
- [x] **T-10**: Implementar `CartPage.tsx` / Checkout (`SCR-03`) con modalidades `Pickup`/`Delivery`, validaciones y creación de pedido (`RN-02`, `EDGE-01`, `EDGE-03`).
- [x] **T-11**: Implementar `OrdersPage.tsx` (`SCR-04`), `ReservationsPage.tsx` (`SCR-05`), `AuthPage.tsx` (`SCR-06`), `ProfilePage.tsx` (`SCR-07`) y `AdminPage.tsx` (`SCR-08`) con protección de rutas por rol (`RN-08`, `EDGE-04`).
- [x] **T-12**: Implementar pruebas de componentes en `tests/components/` (catálogo, carrito/checkout y reservaciones).

## Fase 5 — Compilación, tests y validación en `localhost`
- [x] **T-13**: Ejecutar chequeo de tipos (`tsc`), build de producción (`npm.cmd run build`), suite completa de pruebas (`npm.cmd test`), levantar `localhost` y verificar la app y su UI/branding.

## Fase 6 — Infraestructura Cloud, Auth productiva, despliegue y `walkthrough.md`
- [x] **T-14**: Configurar `.env` con credenciales productivas, habilitar Email/Password + Google OAuth en Firebase Auth y desplegar `firestore.rules`, `firestore.indexes.json` y Hosting con `firebase.cmd`.
- [x] **T-15**: Validar despliegue en producción (`https://danfast-cf51a.web.app`) y generar `walkthrough.md` con evidencias reales verificadas (tests, URLs, builds y lecciones aprendidas).

## Fase 7 — Mejoras del módulo de Menú en `/admin` (`imageUrl` y eliminación)
- [x] **T-16**: Verificar y corregir `firestore.rules` para que `allow delete: if isAdmin();` en `menuItems/{itemId}` funcione sin depender de `request.resource.data`, y agregar `deleteDemoMenuItem` en `src/services/localDemoStore.ts` conectado a `deleteMenuItem` (`deleteDoc`) en `src/services/menu.service.ts`.
- [x] **T-17**: Implementar validación de `imageUrl` (`https://`, `http://`, `data:image/` o vacío) en `src/utils/validation.ts` y mapa de SVGs por defecto según categoría (`combos`, `burgers`, `pollo`, `snacks`, `bebidas`) en `src/config/constants.ts`.
- [x] **T-18**: Actualizar `src/pages/AdminPage.tsx` con el campo opcional `URL de imagen (https://...)`, vista previa en miniatura con fallback SVG por categoría, y botón **Eliminar** junto al estado **Disponible/Agotado** con confirmación (`window.confirm`).
- [x] **T-19**: Añadir pruebas unitarias en `tests/unit/validation.test.ts` y pruebas de componente para `/admin` en `tests/components/AppFlow.test.tsx`; ejecutar `npm.cmd run typecheck`, `npm.cmd test` y `npm.cmd run build`.
- [x] **T-20**: Desplegar `firestore:rules` y `hosting` a Firebase (`danfast-cf51a.web.app`) y actualizar `walkthrough.md` con las nuevas evidencias.

## Fase 8 — Edición de platillos y selector de archivo de imagen en `/admin`
- [x] **T-21**: Crear `src/utils/imageFile.ts` para validar y optimizar/convertir archivos de imagen seleccionados (`image/*`) a `data:image/...` compacto compatible con Firestore Spark (con respaldo seguro si no hay soporte canvas).
- [x] **T-22**: Actualizar `src/pages/AdminPage.tsx` para reemplazar el campo de URL manual por un selector de archivo de imagen (`<input type="file" accept="image/*" />`) con vista previa y botón para usar SVG por defecto, además de agregar el botón **Editar** por platillo para modificar `name`, `description`, `price`, `category` e `imageUrl` mediante `updateMenuItem`.
- [x] **T-23**: Actualizar pruebas en `tests/unit/validation.test.ts` y `tests/components/AppFlow.test.tsx` para cubrir selección de imagen y edición completa de platillos; ejecutar `npm.cmd run typecheck`, `npm.cmd test` y `npm.cmd run build`.
- [x] **T-24**: Desplegar a Firebase Hosting (`danfast-cf51a.web.app`) y actualizar `walkthrough.md`.

## Fase 9 — Rebranding: Nuevo logotipo y tema Naranja y Negro
- [x] **T-25**: Guardar el nuevo logotipo en `src/assets/logo.jpg` y `public/logo.jpg`, actualizar `Logo.tsx`, `index.html`, `public/manifest.webmanifest` y `public/favicon.svg`.
- [x] **T-26**: Actualizar los tokens cromáticos en `src/index.css` y todas las vistas/componentes (`MobileShell`, `MenuPage`, `MenuItemModal`, `CartPage`, `OrdersPage`, `ReservationsPage`, `AuthPage`, `ProfilePage`, `AdminPage`, `Badge`, `EmptyState`, `constants.ts`) al tema naranja y negro (`#F97316` / `#09090B` / `#18181B`).
- [x] **T-27**: Ejecutar `npm.cmd run typecheck`, `npm.cmd test` y `npm.cmd run build`; desplegar a Firebase Hosting (`danfast-cf51a.web.app`) y actualizar `walkthrough.md`.
