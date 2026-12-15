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
