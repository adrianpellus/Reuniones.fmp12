/**
 * scripts/migrate-data.ts
 *
 * Plantilla para migrar datos desde FileMaker exportados a JSON.
 *
 * Uso:
 *   1. Exportar datos de FileMaker como JSON (DDR + data export)
 *   2. Colocar los JSON en ./data/ (reuniones.json, temas.json, elementos_accion.json)
 *   3) Configurar DATABASE_URL en .env
 *   4) Ejecutar: npx tsx scripts/migrate-data.ts
 *
 * Formato esperado de los JSON:
 *
 * reuniones.json:
 *   Array<{
 *     ClavePrincipal: string;    // UUID original
 *     Titulo: string;
 *     Ubicacion: string;
 *     Fecha: string;               // "YYYY-MM-DD"
 *     HoraDeInicio: string;       // "HH:mm" o null
 *     HoraDeFin: string;          // "HH:mm" o null
 *     Nota: string | null;
 *     CreadoPor: string;
 *     ModificadoPor: string;
 *     MarcaFechaYHoraCreación: string;  // ISO string
 *     MarcaFechaYHoraModificación: string;
 *   }>
 *
 * temas.json:
 *   Array<{
 *     ClavePrincipal: string;
 *     Asunto: string;
 *     Texto: string | null;
 *     ClaveExterna: string;       // ClavePrincipal de la reunión padre
 *     CreadoPor: string;
 *     ModificadoPor: string;
 *     MarcaFechaYHoraCreación: string;
 *     MarcaFechaYHoraModificación: string;
 *   }>
 *
 * elementos_accion.json:
 *   Array<{
 *     ClavePrincipal: string;
 *     Estado: string;             // uno de ESTADO_VALUES
 *     FechaDeVencimiento: string | null;
 *     Asunto: string;
 *     Propietario: string;
 *     Descripcion: string | null;
 *     ClaveExterna: string;
 *     CreadoPor: string;
 *     ModificadoPor: string;
 *     MarcaFechaYHoraCreación: string;
 *     MarcaFechaYHoraModificación: string;
 *   }>
 */

import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import { ESTADO_VALUES } from "../constants/valuelists";

const prisma = new PrismaClient();

const DATA_DIR = path.join(__dirname, "../../data");

interface ReunionRow {
  ClavePrincipal: string;
  Titulo: string;
  Ubicacion: string;
  Fecha: string;
  HoraDeInicio: string | null;
  HoraDeFin: string | null;
  Nota: string | null;
  CreadoPor: string;
  ModificadoPor: string;
  MarcaFechaYHoraCreación: string;
  MarcaFechaYHoraModificación: string;
}

interface TemaRow {
  ClavePrincipal: string;
  Asunto: string;
  Texto: string | null;
  ClaveExterna: string;
  CreadoPor: string;
  ModificadoPor: string;
  MarcaFechaYHoraCreación: string;
  MarcaFechaYHoraModificación: string;
}

interface ElementoAccionRow {
  ClavePrincipal: string;
  Estado: string;
  FechaDeVencimiento: string | null;
  Asunto: string;
  Propietario: string;
  Descripcion: string | null;
  ClaveExterna: string;
  CreadoPor: string;
  ModificadoPor: string;
  MarcaFechaYHoraCreación: string;
  MarcaFechaYHoraModificación: string;
}

function readJson<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Archivo no encontrado: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
}

async function migrate() {
  console.log("🔄 Iniciando migración de datos...\n");

  // ── 1. Validar archivos ──────────────────────────────────
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log(`⚠️  Carpeta ./data/ creada. Coloca los JSON y vuelve a ejecutar.`);
    return;
  }

  // ── 2. Cargar datos ────────────────────────────────────────
  let reunionesRaw: ReunionRow[] = [];
  let temasRaw: TemaRow[] = [];
  let elementosRaw: ElementoAccionRow[] = [];

  try {
    reunionesRaw = readJson<ReunionRow[]>("reuniones.json");
  } catch {
    console.log("⚠️  No se encontró reuniones.json —saltando.");
  }

  try {
    temasRaw = readJson<TemaRow[]>("temas.json");
  } catch {
    console.log("⚠️  No se encontró temas.json —saltando.");
  }

  try {
    elementosRaw = readJson<ElementoAccionRow[]>("elementos_accion.json");
  } catch {
    console.log("⚠️  No se encontró elementos_accion.json —saltando.");
  }

  console.log(`📦 Datos cargados:`);
  console.log(`   Reuniones: ${reunionesRaw.length}`);
  console.log(`   Temas: ${temasRaw.length}`);
  console.log(`   Elementos de acción: ${elementosRaw.length}\n`);

  // ── 3. Crear mapeo de UUIDs old → new ──────────────────────
  // Para datos existentes que mantienen su ClavePrincipal como reference,
  // generamos nuevos UUIDs pero conservamos el mapping por si hay relaciones
  const uuidMap = new Map<string, string>();

  for (const r of reunionesRaw) {
    uuidMap.set(r.ClavePrincipal, r.ClavePrincipal); // usar el original
  }

  // ── 4. Migrar reuniones ────────────────────────────────────
  console.log("📥 Insertando reuniones...");
  let reunionesCount = 0;
  for (const r of reunionesRaw) {
    try {
      await prisma.reunione.create({
        data: {
          id: r.ClavePrincipal,
          titulo: r.Titulo,
          ubicacion: r.Ubicacion,
          fecha: new Date(r.Fecha),
          hora_inicio: r.HoraDeInicio ?? null,
          hora_fin: r.HoraDeFin ?? null,
          nota: r.Nota ?? null,
          created_by: r.CreadoPor,
          modified_by: r.ModificadoPor,
          created_at: new Date(r.MarcaFechaYHoraCreación),
          updated_at: new Date(r.MarcaFechaYHoraModificación),
        },
      });
      reunionesCount++;
    } catch (e: any) {
      // Ignore duplicates (idempotency)
      if (e.code !== "P2002") {
        console.error(`   ⚠️ Error en reunión ${r.ClavePrincipal}: ${e.message}`);
      }
    }
  }
  console.log(`   ✅ ${reunionesCount} reuniones insertadas\n`);

  // ── 5. Migrar temas ───────────────────────────────────────
  console.log("📥 Insertando temas...");
  let temasCount = 0;
  for (const t of temasRaw) {
    try {
      // Validate FK
      const fkExists = uuidMap.has(t.ClaveExterna);
      if (!fkExists) {
        console.warn(`   ⚠️ Tema ${t.ClavePrincipal} tiene FK inválida: ${t.ClaveExterna}`);
      }

      await prisma.tema.create({
        data: {
          id: t.ClavePrincipal,
          asunto: t.Asunto,
          texto: t.Texto ?? null,
          reunion_id: t.ClaveExterna,
          created_by: t.CreadoPor,
          modified_by: t.ModificadoPor,
          created_at: new Date(t.MarcaFechaYHoraCreación),
          updated_at: new Date(t.MarcaFechaYHoraModificación),
        },
      });
      temasCount++;
    } catch (e: any) {
      if (e.code !== "P2002") {
        console.error(`   ⚠️ Error en tema ${t.ClavePrincipal}: ${e.message}`);
      }
    }
  }
  console.log(`   ✅ ${temasCount} temas insertados\n`);

  // ── 6. Migrar elementos de acción ─────────────────────────
  console.log("📥 Insertando elementos de acción...");
  let elementosCount = 0;
  for (const e of elementosRaw) {
    try {
      // Validate estado enum
      const estado = ESTADO_VALUES.includes(e.Estado as any) ? e.Estado : "PENDIENTE";

      await prisma.elementosAccione.create({
        data: {
          id: e.ClavePrincipal,
          estado: estado as any,
          fecha_vencimiento: e.FechaDeVencimiento ? new Date(e.FechaDeVencimiento) : null,
          asunto: e.Asunto,
          propietario: e.Propietario,
          descripcion: e.Descripcion ?? null,
          reunion_id: e.ClaveExterna,
          created_by: e.CreadoPor,
          modified_by: e.ModificadoPor,
          created_at: new Date(e.MarcaFechaYHoraCreación),
          updated_at: new Date(e.MarcaFechaYHoraModificación),
        },
      });
      elementosCount++;
    } catch (err: any) {
      if (err.code !== "P2002") {
        console.error(`   ⚠️ Error en elemento ${e.ClavePrincipal}: ${err.message}`);
      }
    }
  }
  console.log(`   ✅ ${elementosCount} elementos insertados\n`);

  // ── 7. Validación post-migración ────────────────────────────
  console.log("🔍 Validación...");
  const [dbReuniones, dbTemas, dbElementos] = await Promise.all([
    prisma.reunione.count(),
    prisma.tema.count(),
    prisma.elementosAccione.count(),
  ]);

  console.log(`   BD reuniones: ${dbReuniones} (origen: ${reunionesRaw.length})`);
  console.log(`   BD temas: ${dbTemas} (origen: ${temasRaw.length})`);
  console.log(`   BD elementos: ${dbElementos} (origen: ${elementosRaw.length})`);

  if (dbReuniones !== reunionesRaw.length || dbTemas !== temasRaw.length || dbElementos !== elementosRaw.length) {
    console.warn("\n   ⚠️ Los counts no coinciden — revisar datos duplicados o FKs rotas.");
  } else {
    console.log("\n   ✅ Migración completa y validada.");
  }
}

migrate()
  .catch((e) => {
    console.error("❌ Error en migración:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
