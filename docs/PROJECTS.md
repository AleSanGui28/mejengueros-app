# 📋 Gestión de requerimientos con GitHub Projects

Este documento define cómo se usan los **Projects** de GitHub para manejar requerimientos, esfuerzo y flujo de trabajo en **mejenguerOS**.

---

## 🔀 Flujo de columnas (Kanban)

Tablero recomendado:
Backlog → Ready → In Progress → In Review → Stage → Done

- **Backlog**: ideas, requerimientos y bugs sin priorizar.
- **Ready**: tareas priorizadas para el próximo sprint/release.
- **In Progress**: tareas en desarrollo activo.
- **In Review**: se abrió un Pull Request asociado, esperando revisión.
- **Stage**: mergeadas en la rama `stage` y probadas en ambiente UAT.
- **Done**: mergeadas en `main` (producción) y release cerrado.

---

## 🏷️ Campos personalizados

Cada issue/tarea en el Project debe tener:

- **Story Points (number)** → estimación usando Fibonacci (1,2,3,5,8,13).
- **Priority (single select)** →
  - `P0 - Critical`
  - `P1 - High`
  - `P2 - Medium`
  - `P3 - Low`
- **Type (single select)** → `feature`, `fix`, `chore`, `docs`.
- **Environment (single select)** → `dev`, `stage`, `main`.

---

## 🧮 Estimación de esfuerzo

- Usamos **Story Points (Fibonacci)**: 1, 2, 3, 5, 8, 13.
- Guía rápida:
  - 1–2 → tarea pequeña (validación, fix menor).
  - 3–5 → tarea mediana (UI + endpoint, pruebas básicas).
  - 8 → tarea grande (feature completo, validaciones complejas).
  - > 8 → **dividir en subtareas**.
- Técnica: _Planning Poker_ o _T-Shirt sizing_.

---

## 🎯 Milestones

- Cada release (`v0.x.y`) debe tener un **Milestone**.
- Los issues que pertenecen al release se asignan al milestone.
- Al cerrar el milestone, actualizar `CHANGELOG.md`.

---

## ⚡ Automatizaciones recomendadas

- Issues abiertos → columna **Backlog**.
- PR abierto que referencia issue → mover a **In Review**.
- Merge a `stage` → mover a **Stage**.
- Merge a `main` → mover a **Done**.

---

## ✅ Buenas prácticas

1. Siempre crear un **Issue** para cada tarea/bug/feature.
2. Usar los **templates de Issue** (`feature_request`, `bug_report`, `task_chore`).
3. Estimar **Story Points** al abrir el issue.
4. Asignar **Priority** y **Type**.
5. Vincular el Issue al **Project** y a un **Milestone** si aplica.
6. Cerrar el Issue desde el Pull Request (`Closes #<id>`).
