/**
 * constants/valuelists.ts
 *
 * Enums TypeScript equivalents de las Value Lists de FileMaker.
 * Usados en Prisma schema (EstadoElemento) y en componentes React.
 */

// ──────────────────────────────────────────────
// ESTADO (Elementos de acción)
// ──────────────────────────────────────────────

export const ESTADO_VALUES = [
  "PENDIENTE",
  "EN_PROGRESO",
  "COMPLETADO",
  "CANCELADO",
] as const;

export type EstadoValue = (typeof ESTADO_VALUES)[number];

export const ESTADO_LABELS: Record<EstadoValue, string> = {
  PENDIENTE: "Pendiente",
  EN_PROGRESO: "En progreso",
  COMPLETADO: "Completado",
  CANCELADO: "Cancelado",
};

// ──────────────────────────────────────────────
// PROPIETARIO (Elementos de acción)
// ──────────────────────────────────────────────

export const PROPIETARIO_VALUES = [
  "ADRIAN",
  "OTRO1",
  "OTRO2",
  "OTRO3",
] as const;

export type PropietarioValue = (typeof PROPIETARIO_VALUES)[number];

export const PROPIETARIO_LABELS: Record<PropietarioValue, string> = {
  ADRIAN: "Adrian",
  OTRO1: "Otro 1",
  OTRO2: "Otro 2",
  OTRO3: "Otro 3",
};

// ──────────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────────

export const ALL_ESTADOS: EstadoValue[] = [...ESTADO_VALUES];
export const ALL_PROPIETARIOS: PropietarioValue[] = [...PROPIETARIO_VALUES];
