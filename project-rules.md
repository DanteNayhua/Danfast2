# Project Rules — Danfast

Este documento fija las reglas innegociables del proyecto **Danfast** (`miproyecto/`). Todo colaborador y agente debe cumplirlas sin excepción.

---

## 1. Metodología: Spec-Driven Development (SDD)

El proyecto **Danfast** se rige formalmente bajo **Spec-Driven Development (SDD)**.

### Jerarquía obligatoria de desarrollo
1. **Especificar (`specs/`)**: Toda nueva funcionalidad, cambio de comportamiento, regla de negocio o definición técnica debe redactarse primero en un documento dentro de `specs/` (incluyendo objetivo, alcance, reglas, flujos y criterios de aceptación).
2. **Validar y Aprobar**: Toda especificación nace en estado `Borrador` y requiere **aprobación explícita del usuario** para pasar a estado `Aprobada`.
3. **Planificar**: Con la especificación aprobada, se define el plan de arquitectura e implementación antes de editar código.
4. **Implementar (`src/`)**: Solo se escribe o modifica código fuente cuando existe una especificación **aprobada** que lo respalde.
5. **Verificar**: Toda implementación debe validarse contra los criterios de aceptación de su especificación en `specs/`.

> **Regla de Oro (Bloqueo estricto):** **Ninguna funcionalidad se codifica sin estar especificada y aprobada.** Queda prohibida la escritura prematura de código fuente en `src/` basada en suposiciones.

---

## 2. Identidad del Proyecto

- **Nombre oficial**: **Danfast**
- **Directorio raíz aislado**: `miproyecto/`
- **Branding y UI/UX**: Los lineamientos visuales definitivos (paleta cromática HEX, tipografía, logotipo, tono de comunicación y guías UI/UX) deberán quedar formalizados y aprobados en `specs/` antes de construir interfaces o activos de marca.

---

## 3. Idioma

- **Documentación, especificaciones y comunicación**: **Español** (`README.md`, `docs/`, `specs/`, reglas y respuestas).
- **Código e identificadores técnicos**: Se mantendrá consistencia lingüística estricta (sin mezclas arbitrarias) conforme a la convención que quede aprobada en la especificación técnica del stack.

---

## 4. Seguridad y Aislamiento

- **Cero secretos en repositorio**: Prohibido almacenar claves API, contraseñas, tokens o credenciales en `src/`, `docs/`, `specs/` o en el historial de Git. Toda variable sensible debe gestionarse mediante `.env` (excluido en `.gitignore`).
- **Validación y mínimo privilegio**: Toda entrada externa debe validarse en los límites del sistema; los permisos y accesos deben seguir el principio de mínimo privilegio según lo definido en `specs/`.
- **Aislamiento del entorno**: Toda operación, configuración y contexto permanece estrictamente dentro de `miproyecto/`. Queda prohibido depender de archivos, configuraciones o contexto de proyectos externos o directorios superiores.

---

## 5. Convenciones de Código y Estructura

- **Estructura base obligatoria**:
  - `specs/` — Especificaciones funcionales, técnicas, de branding y arquitectura (fuente de verdad previa al código).
  - `docs/` — Documentación general, guías de uso y decisiones arquitectónicas.
  - `src/` — Código fuente (solo contiene implementaciones trazables a una spec aprobada).
- **Formato uniforme**: Todo archivo debe respetar `.editorconfig` (`root = true`, `charset = utf-8`, `end_of_line = lf`, `insert_final_newline = true`, `trim_trailing_whitespace = true`, espacios para indentación).
- **Calidad y mantenibilidad**:
  - Código modular, legible y de responsabilidad única; evitar duplicación de lógica.
  - Nomenclatura limpia y estandarizada desde el nivel de archivo hasta funciones/variables.
  - Las convenciones específicas de lenguaje, linter y framework se anexarán una vez aprobada la especificación del stack tecnológico.

---

## 6. Estándares de Control de Versiones y Trazabilidad

- **Rama principal**: `main`
- **Trazabilidad spec-código**: Todo cambio en `src/` debe corresponder a una especificación aprobada en `specs/`.
- **Commits limpios**: Mensajes claros y atómicos; no incluir artefactos generados, dependencias locales ni archivos temporales ignorados en `.gitignore`.
- **Resolución de ambigüedades**: Ante cualquier vacío o duda en una especificación, se detiene la implementación y se aclara/actualiza la spec antes de continuar.
