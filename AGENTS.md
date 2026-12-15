# Danfast — Contexto y Límite del Proyecto

Este archivo define el límite de contexto del proyecto **Danfast** dentro del directorio raíz `miproyecto/`.

## Reglas de aislamiento

- **Alcance estricto**: Toda lectura, escritura, dependencias y ejecución debe permanecer dentro de este directorio raíz (`miproyecto/`).
- **Sin contaminación externa**: No importar configuraciones, rutas, dependencias ni contexto de directorios padre o proyectos externos.
- **Organización estándar**:
  - `docs/` para documentación.
  - `specs/` para especificaciones técnicas y funcionales.
  - `src/` para código fuente.

## Regla de planificación, SDD y arquitectura

- **Metodología formal**: El proyecto se rige bajo **Spec-Driven Development (SDD)** según lo establecido en [project-rules.md](./project-rules.md).
- **Prioriza planificar y validar antes de implementar.**
- **Jerarquía estricta (Bloqueo de escritura prematura)**: Ninguna funcionalidad se codifica en `src/` sin estar especificada en `specs/` y aprobada explícitamente por el usuario.
