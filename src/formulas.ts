/**
 * formulas.ts
 *
 * Traducción de los campos calculados de FileMaker a TypeScript.
 *
 * Duración (FileMaker):
 *   Case(
 *     IsEmpty(start) & IsEmpty(end); "";
 *     duration < 0; "INVÁLIDA";
 *     GetAsTime(duration)
 *   )
 */

export interface DuracionResult {
  valor: string;
  esInvalida: boolean;
  estaVacia: boolean;
}

/**
 * Calcula la duración entre hora de inicio y hora de finalización.
 *
 * Reglas FileMaker replicadas:
 * - Si ambas horas están vacías → ""
 * - Si alguna hora está vacía → ""
 * - Si la duración es negativa → "INVÁLIDA"
 * - Si no → "HH:mm" en formato 24h
 */
export function calcularDuracion(
  horaInicio: string | null | undefined,
  horaFin: string | null | undefined
): DuracionResult {
  // Ambas vacías
  if (!horaInicio && !horaFin) {
    return { valor: "", esInvalida: false, estaVacia: true };
  }

  // Alguna vacía
  if (!horaInicio || !horaFin) {
    return { valor: "", esInvalida: false, estaVacia: true };
  }

  const [hI, mI] = horaInicio.split(":").map(Number);
  const [hF, mF] = horaFin.split(":").map(Number);

  if (isNaN(hI) || isNaN(mI) || isNaN(hF) || isNaN(mF)) {
    return { valor: "", esInvalida: false, estaVacia: true };
  }

  const diffMinutes = hF * 60 + mF - (hI * 60 + mI);

  if (diffMinutes < 0) {
    return { valor: "INVÁLIDA", esInvalida: true, estaVacia: false };
  }

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return {
    valor: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`,
    esInvalida: false,
    estaVacia: false,
  };
}

/**
 * Formatea una fecha DateTime para almacenamiento "HH:mm".
 * Si no se provee fecha, retorna null.
 */
export function formatTime(date: Date | null | undefined): string | null {
  if (!date) return null;
  return date.toTimeString().slice(0, 5); // "HH:mm"
}

/**
 * Parsea un string "HH:mm" a minutos desde medianoche.
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Convierte minutos desde medianoche a string "HH:mm".
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
