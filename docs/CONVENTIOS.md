# 🌿 Convenciones de Branches y Commits

Este documento define el estándar para crear ramas y escribir mensajes de commits en **mejenguerOS**.

---

## 🔀 Branches

- **`feature/*`** → Nuevas características de la aplicación.  
  Ej: `feature/inscripcion-ui`

- **`fix/*`** → Arreglos de bugs.  
  Ej: `fix/portero-limit`

- **`chore/*`** → Tareas de mantenimiento que no afectan la lógica de negocio.  
  Ej: `chore/update-dependencies`

- **`docs/*`** → Cambios en documentación.  
  Ej: `docs/update-readme`

### Flujo recomendado

feature/\* --> dev --> stage --> main
(tests) (UAT) (release)

---

## 📝 Commits (Conventional Commits)

Usamos la convención [Conventional Commits](https://www.conventionalcommits.org/).

- **`feat:`** → Para agregar una nueva funcionalidad.  
  Ej: `feat: add player enrollment flow`

- **`fix:`** → Para corregir un bug.  
  Ej: `fix: correct goalie slot validation`

- **`chore:`** → Mantenimiento, dependencias, configs, CI/CD, etc.  
  Ej: `chore: update ESLint configuration`

- **`docs:`** → Cambios de documentación.  
  Ej: `docs: add branch and commit conventions`

- **`refactor:`** → Refactorización de código sin cambiar funcionalidad.  
  Ej: `refactor: simplify event enrollment service`

- **`test:`** → Añadir o modificar pruebas.  
  Ej: `test: add cypress test for enrollment page`

---

## ✅ Buenas prácticas

1. Mantén los mensajes de commit **claros y concisos**.
2. Evita commits grandes y mezclados (hazlos atómicos).
3. Siempre abre un **Pull Request** para pasar de `feature/*` → `dev`.
4. Actualiza el `CHANGELOG.md` cuando un cambio pase a `main`.

## 🧮 Estimación

- **Fibonacci points**: 1, 2, 3, 5, 8, 13
- **Guía T-Shirt**: XS=1, S=2, M=3, L=5, XL=8 (mapear a Fibonacci)
- **Reglas**:
  1. Si algo parece >8 puntos, **dividirlo** en sub-issues.
  2. Usar **Planning Poker** con al menos 2 estimadores.
  3. Estimar con base en el **alcance y criterios de aceptación** (no horas).
