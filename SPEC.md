# SPEC.md — Migración Reuniones.fmp12

## 1. Visión general del proyecto

**Aplicación origen:** Reuniones.fmp12 (FileMaker Pro 12)
**Aplicación destino:** Reuniones Web App
**Stack:** Next.js 14 + React 18 + TypeScript + Fastify + Prisma + PostgreSQL
**Objetivo:** Reemplazar la base de datos FileMaker por una aplicación web moderna con la misma funcionalidad y datos migrados.

---

## 2. Análisis del esquema FileMaker

### 2.1 Tablas y campos

#### Reuniones (12 campos)
| Campo | Tipo FileMaker | Tipo destino | Notas |
|-------|--------------|-------------|-------|
| Título | Text | String | — |
| Ubicación | Text | String | — |
| Fecha | Date | DateTime | Auto-enter creation date → usar `now()` |
| Hora de inicio | Time | DateTime (time-only) | Solo hora, sin fecha |
| Hora de finalización | Time | DateTime (time-only) | Solo hora, sin fecha |
| Duración | Calculated Text | Computed (TypeScript) | `end - start`, "INVÁLIDA" si negativo |
| Nota | Text | String? | Nullable |
| ClavePrincipal | Text (UUID) | UUID (PK) | Auto-generado en app |
| CreadoPor | Text | String | Populado por JWT middleware |
| ModificadoPor | Text | String | Populado por JWT middleware |
| MarcaFechaYHoraCreación | DateTime | DateTime | Auto `now()` |
| MarcaFechaYHoraModificación | DateTime | DateTime | Auto `now()` en updates |

#### Temas (9 campos)
| Campo | Tipo FileMaker | Tipo destino | Notas |
|-------|--------------|-------------|-------|
| Asunto | Text | String | — |
| Texto | Text | String? | Nullable |
| ClaveExterna | Text (FK) | UUID (FK) | → Reuniones.ClavePrincipal |
| Número de temas | Summary (count) | Computed (SQL COUNT) | No es campo real |
| ClavePrincipal | Text (UUID) | UUID (PK) | — |
| CreadoPor | Text | String | — |
| ModificadoPor | Text | String | — |
| MarcaFechaYHoraCreación | DateTime | DateTime | — |
| MarcaFechaYHoraModificación | DateTime | DateTime | — |

#### Elementos de acción (12 campos)
| Campo | Tipo FileMaker | Tipo destino | Notas |
|-------|--------------|-------------|-------|
| Estado | Text (Value List) | Enum | — |
| Fecha de vencimiento | Date | DateTime? | Nullable |
| Asunto | Text | String | — |
| Propietario | Text (Value List) | Enum | — |
| ClaveExterna | Text (FK) | UUID (FK) | → Reuniones.ClavePrincipal |
| Descripción | Text | String? | Nullable |
| Número de elementos de acción | Summary (count) | Computed (SQL COUNT) | No es campo real |
| ClavePrincipal | Text (UUID) | UUID (PK) | — |
| CreadoPor | Text | String | — |
| ModificadoPor | Text | String | — |
| MarcaFechaYHoraCreación | DateTime | DateTime | — |
| MarcaFechaYHoraModificación | DateTime | DateTime | — |

### 2.2 Relaciones

- `Reuniones 1→Many Temas` (ClavePrincipal ↔ ClaveExterna)
- `Reuniones 1→Many Elementos de acción` (ClavePrincipal ↔ ClaveExterna)

### 2.3 Value Lists

- **Estado:** Pendiente, En progreso, Completado, Cancelado
- **Propietario:** (valores definidos en la app — se configuran como enum)

### 2.4 Layouts

- `Lista de reuniones` — list view → página principal
- `Detalles de la reunión` — detail view → página de detalle con sub-lists

---

## 3. Arquitectura de la aplicación

### 3.1 Stack tecnológico

```
Frontend:  Next.js 14 (App Router) + React 18 + TypeScript
           TailwindCSS + shadcn/ui
Backend:   Fastify (Node.js)
ORM:       Prisma
Database:  PostgreSQL 15
Auth:      JWT (httpOnly cookies)
```

### 3.2 Estructura del proyecto

```
reuniones-migration/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── routes/          # Fastify route handlers
│   ├── components/      # React components (ui/)
│   ├── pages/           # Next.js App Router pages
│   └── lib/             # Utilities (db, auth, formulas)
├── constants/
│   └── valuelists.ts    # Enums para Estado y Propietario
├── scripts/
│   └── migrate-data.ts  # Script de migración de datos
├── docker-compose.yml
└── SPEC.md
```

### 3.3 API Design

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/reuniones | Lista reuniones |
| POST | /api/reuniones | Crear reunión |
| GET | /api/reuniones/:id | Detalle reunión |
| PUT | /api/reuniones/:id | Actualizar reunión |
| DELETE | /api/reuniones/:id | Eliminar reunión |
| GET | /api/reuniones/:id/temas | Temas de una reunión |
| POST | /api/reuniones/:id/temas | Añadir tema |
| GET | /api/temas/:id | Detalle tema |
| PUT | /api/temas/:id | Actualizar tema |
| DELETE | /api/temas/:id | Eliminar tema |
| GET | /api/reuniones/:id/action-items | Elementos de acción |
| POST | /api/reuniones/:id/action-items | Crear elemento |
| GET | /api/action-items/:id | Detalle elemento |
| PUT | /api/action-items/:id | Actualizar elemento |
| DELETE | /api/action-items/:id | Eliminar elemento |

---

## 4. Campos calculados y traducidos

### 4.1 Duración (FileMaker → TypeScript)

**Fórmula FileMaker:**
```
Case(
  IsEmpty(Hora de inicio) & IsEmpty(Hora de finalización); "";
  duration < 0; "INVÁLIDA";
  GetAsTime(duration)
)
```

**Implementación TypeScript (`src/formulas.ts`):**
```typescript
export function calcularDuracion(
  horaInicio: string | null,
  horaFin: string | null
): string {
  if (!horaInicio && !horaFin) return "";
  if (!horaInicio || !horaFin) return "";

  const [hI, mI] = horaInicio.split(":").map(Number);
  const [hF, mF] = horaFin.split(":").map(Number);
  const diffMinutes = (hF * 60 + mF) - (hI * 60 + mI);

  if (diffMinutes < 0) return "INVÁLIDA";

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
```

### 4.2 Summary fields (SQL COUNT)

Los campos "Número de temas" y "Número de elementos de acción" son **aggregations**, no campos reales en la base de datos. Se calculan con:

```sql
SELECT COUNT(*) FROM temas WHERE clave_externa = :reunion_id;
SELECT COUNT(*) FROM elementos_de_accion WHERE clave_externa = :reunion_id;
```

O via Prisma con `include` + `.length` en el resolver.

---

## 5. Análisis de riesgos

| Riesgo | Probabilidad | Impacto | Mitigation |
|--------|------------|---------|------------|
| Pérdida de datos en migración | Baja | Alto | Backup previo, script idempotente, validación post-migración |
| Campos Time sin zona horaria | Baja | Medio | Usar UTC, almacenar solo hora como string "HH:mm" |
| UUIDs no compatibles con datos existentes | Baja | Medio | El script genera UUIDs nuevos; datos existentes requieren mapping |
| Enum Estado/Propietario incompletos | Baja | Medio | Configurar valores por defecto + validación en API |
| FK integrity en migración masiva | Media | Alto | Deshabilitar FK temporarily o usar transacciones |

**Nivel de riesgo general:** Bajo (aplicación simple con 3 tablas y relaciones 1:Many straightforward)

---

## 6. Plan de migración de datos

1. **Exportar** desde FileMaker (DDR XML + datos como CSV/JSON)
2. **Mapear** ClavePrincipal → nuevo UUID
3. **Insertar** reuniones primero (sin FK dependents)
4. **Insertar** temas y elementos de acción con FK actualizadas
5. **Validar** counts y relaciones
6. **Limpiar** datos inconsistentes

El script `scripts/migrate-data.ts` provee la estructura. Requiere los datos exportados de FileMaker en formato JSON.

---

## 7. Funcionalidad pendiente vs. FileMaker

| Función FileMaker | Estado en nueva app |
|------------------|---------------------|
| Lista de reuniones | ✅ GET /api/reuniones |
| Detalle de reunión | ✅ GET /api/reuniones/:id |
| CRUD Temas | ✅ |
| CRUD Elementos de acción | ✅ |
| Scripts "Añadir tema" | ✅ POST /api/reuniones/:id/temas |
| Scripts "Añadir elemento de acción" | ✅ POST /api/reuniones/:id/action-items |
| Auto-enter creation date | ✅ Prisma `@default(now())` |
| Auto-enter account name | ✅ JWT middleware |
| Cálculo Duración | ✅ `formulas.calcularDuracion()` |
| Summary fields | ✅ SQL COUNT via Prisma include |

---

## 8. Decisiones de diseño

- **Auth:** JWT en httpOnly cookie. `createdBy`/`modifiedBy` se extraen del token.
- **UUIDs:** Auto-generados con `cuid()` de Prisma (compatible con UUID v4).
- **Timestamps:** Todos en UTC, almacenados como `DateTime` en PostgreSQL.
- **Valor lists:** Enums TypeScript tipados. Frontend los muestra como `<select>`.
- **Durations:** Almacenamos `hora_inicio` y `hora_fin` como strings "HH:mm". La duración se calcula en runtime.
- **Delete cascade:** Al eliminar una Reunión, se eliminan sus Temas y Elementos de acción (onDelete: Cascade).
