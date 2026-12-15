# Walkthrough de Evidencias — Danfast

- **Proyecto**: Danfast (`miproyecto/`)
- **Fecha de cierre**: 2026-12-14
- **Metodología**: Spec-Driven Development (SDD) — [project-rules.md](./project-rules.md)

---

## 1. Trazabilidad SDD Completada
- **Gobernanza y reglas**: [AGENTS.md](./AGENTS.md), [project-rules.md](./project-rules.md), [.editorconfig](./.editorconfig), [.gitignore](./.gitignore)
- **Especificación funcional y branding**: [specs/spec.md](./specs/spec.md) (`Aprobada`)
- **Arquitectura, modelo de datos y seguridad**: [specs/plan.md](./specs/plan.md) (`Aprobada`)
- **Plan de ejecución atómica**: [specs/tasks.md](./specs/tasks.md) (`T-01` a `T-15`)

---

## 2. Evidencias Reales de Compilación y Pruebas

### Chequeo de tipos y build productivo (`dist/`)
- **Comando**: `npm.cmd --prefix miproyecto run typecheck` → `tsc --noEmit` (**0 errores**).
- **Comando**: `npm.cmd --prefix miproyecto run build` → `tsc --noEmit && vite build`:
  - `dist/index.html` (`1.02 kB`)
  - `dist/assets/index-CLpubeiB.css` (`23.74 kB`)
  - `dist/assets/index-Df2_nLSI.js` (`807.17 kB`)

### Suite de pruebas automatizadas (`vitest run`)
- **Comando**: `npm.cmd --prefix miproyecto test`
- **Resultado observado**: **4 archivos aprobados, 11 pruebas aprobadas**:
  - `tests/unit/orderWorkflow.test.ts`: 2 pruebas aprobadas (`RN-03`).
  - `tests/unit/pricing.test.ts`: 3 pruebas aprobadas (`RN-02`, `RN-04`, `RN-05`).
  - `tests/unit/reservations.test.ts`: 3 pruebas aprobadas (`RN-06`, `RN-07`).
  - `tests/components/AppFlow.test.tsx`: 3 pruebas aprobadas (catálogo/filtros/carrito, registro + checkout pickup + seguimiento, bloqueo de `/admin`).

### Validación de servidor local (`localhost`)
- **Sonda HTTP contra Vite (`http://127.0.0.1:5174/`)**:
  - `LOCALHOST_STATUS=200`
  - `HAS_DANFAST_TITLE=true`
  - `HAS_ROOT_DIV=true`

---

## 3. Evidencias de Infraestructura Cloud y Despliegue Productivo

- **Proyecto Firebase**: `danfast-cf51a` (Número `518538030812`, plan Spark)
- **Base de datos Firestore**: `(default)` en `southamerica-west1 (Santiago)`
- **Despliegue CLI**: `firebase.cmd deploy --only firestore:rules,firestore:indexes,hosting --project danfast-cf51a --non-interactive` (exit code `0`):
  - `firestore.rules` compilado y liberado en `cloud.firestore`.
  - `firestore.indexes.json` desplegado en `(default)`.
  - `hosting[danfast-cf51a]`: 5 archivos de `dist/` cargados y versión publicada.
- **URLs operativas verificadas (HTTP 200)**:
  - App en producción: `https://danfast-cf51a.web.app/` → `200` (`Danfast` presente)
  - Ruta SPA `/reservas`: `https://danfast-cf51a.web.app/reservas` → `200`
  - Manifiesto PWA: `https://danfast-cf51a.web.app/manifest.webmanifest` → `200`
  - Consola Firebase: `https://console.firebase.google.com/project/danfast-cf51a/overview`

---

## 4. Verificación en Producción (Firebase Console + Web App)
1. **Proveedores de identidad habilitados**: Confirmado en Firebase Console (`Authentication -> Método de acceso`) que **Correo electrónico/contraseña** y **Google** figuran como **Habilitada**.
2. **UI y branding en vivo**: Verificado visualmente en `https://danfast-cf51a.web.app` el logotipo SVG, paleta `#E11D48` / `#F59E0B` / `#FFFBF7`, buscador, categorías y navegación inferior mobile-first (`Menú`, `Pedidos`, `Reservas`, `Perfil`).
3. **Rol `admin` y menú inicial**: El usuario completó el registro, la asignación de `role: "admin"` en `users/{uid}` y la carga de platillos mediante **Admin → Cargar menú base**, confirmando funcionamiento correcto en producción.

---

## 5. Lecciones Aprendidas
1. **Windows ExecutionPolicy**: `npm.ps1` y `firebase.ps1` estaban bloqueados en PowerShell; usar `npm.cmd` y `firebase.cmd` resolvió la ejecución sin modificar políticas globales del sistema.
2. **Aislamiento de pruebas con `.env` real**: Al configurar `.env` con credenciales reales de Firebase, Vitest intentó conectarse a `firestore.googleapis.com`; mockear `src/config/env` en `AppFlow.test.tsx` mantuvo los tests deterministas y sin tocar datos productivos.
3. **`localStorage` en Node.js v26 + jsdom**: Node 26 emitió advertencias experimentales de `localStorage`; agregar un polyfill en memoria en `tests/setup.ts` estabilizó las pruebas de integración.
4. **Valor de Spec-Driven Development (SDD)**: Auditar `spec.md` y `plan.md` antes de crear `tasks.md` y escribir código evitó inconsistencias entre UI, reglas de negocio y `firestore.rules`.
