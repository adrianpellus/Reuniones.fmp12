import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { prisma } from "../lib/db";

interface ReunioneBody {
  titulo: string;
  ubicacion?: string;
  fecha: string;
  hora_inicio?: string;
  hora_fin?: string;
  nota?: string;
}

interface TemaBody {
  asunto: string;
  texto?: string;
}

interface AccionBody {
  asunto: string;
  descripcion?: string;
  estado: string;
  propietario: string;
  fecha_vencimiento?: string;
}

const opts = {
  schema: {
    params: {
      type: "object",
      properties: {
        id: { type: "string" },
      },
    },
  },
};

// ── Reuniones CRUD ────────────────────────────────────────────

export async function registerReunionesRoutes(fastify: FastifyInstance) {
  // GET /api/reuniones
  fastify.get("/reuniones", async (_req: FastifyRequest, reply: FastifyReply) => {
    const reuniones = await prisma.reunione.findMany({
      orderBy: { fecha: "desc" },
      include: {
        _count: { select: { temas: true, elementos_accion: true } },
      },
    });
    return reply.send({ data: reuniones });
  });

  // POST /api/reuniones
  fastify.post<{ Body: ReunioneBody }>(
    "/reuniones",
    async (req, reply) => {
      const { titulo, ubicacion, fecha, hora_inicio, hora_fin, nota } = req.body;
      const user = (req as any).user?.name ?? "system";

      const reunione = await prisma.reunione.create({
        data: {
          titulo,
          ubicacion: ubicacion ?? null,
          fecha: new Date(fecha),
          hora_inicio: hora_inicio ?? null,
          hora_fin: hora_fin ?? null,
          nota: nota ?? null,
          created_by: user,
          modified_by: user,
        },
      });
      return reply.status(201).send({ data: reunione });
    }
  );

  // GET /api/reuniones/:id
  fastify.get<{ Params: { id: string } }>(
    "/reuniones/:id",
    opts,
    async (req, reply) => {
      const reunione = await prisma.reunione.findUnique({
        where: { id: req.params.id },
        include: {
          temas: { orderBy: { created_at: "asc" } },
          elementos_accion: { orderBy: { created_at: "asc" } },
        },
      });
      if (!reunione) return reply.status(404).send({ error: "No encontrado" });
      return reply.send({ data: reunione });
    }
  );

  // PUT /api/reuniones/:id
  fastify.put<{ Params: { id: string }; Body: ReunioneBody }>(
    "/reuniones/:id",
    opts,
    async (req, reply) => {
      const { titulo, ubicacion, fecha, hora_inicio, hora_fin, nota } = req.body;
      const user = (req as any).user?.name ?? "system";

      const reunione = await prisma.reunione.update({
        where: { id: req.params.id },
        data: {
          titulo,
          ubicacion: ubicacion ?? null,
          fecha: new Date(fecha),
          hora_inicio: hora_inicio ?? null,
          hora_fin: hora_fin ?? null,
          nota: nota ?? null,
          modified_by: user,
        },
      });
      return reply.send({ data: reunione });
    }
  );

  // DELETE /api/reuniones/:id
  fastify.delete<{ Params: { id: string } }>(
    "/reuniones/:id",
    opts,
    async (req, reply) => {
      await prisma.reunione.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );

  // ── Temas ───────────────────────────────────────────────────

  // POST /api/reuniones/:id/temas
  fastify.post<{ Params: { id: string }; Body: TemaBody }>(
    "/reuniones/:id/temas",
    async (req, reply) => {
      const { asunto, texto } = req.body;
      const user = (req as any).user?.name ?? "system";

      const tema = await prisma.tema.create({
        data: {
          asunto: asunto,
          texto: texto ?? null,
          clave_externa: req.params.id,
          created_by: user,
          modified_by: user,
        },
      });
      return reply.status(201).send({ data: tema });
    }
  );

  // DELETE /api/temas/:id
  fastify.delete<{ Params: { id: string } }>(
    "/api/temas/:id",
    async (req, reply) => {
      await prisma.tema.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );

  // ── Action Items ───────────────────────────────────────────

  // POST /api/reuniones/:id/action-items
  fastify.post<{ Params: { id: string }; Body: AccionBody }>(
    "/reuniones/:id/action-items",
    async (req, reply) => {
      const { asunto, descripcion, estado, propietario, fecha_vencimiento } = req.body;
      const user = (req as any).user?.name ?? "system";

      const item = await prisma.elementosAccione.create({
        data: {
          asunto,
          descripcion: descripcion ?? null,
          estado: estado as any,
          propietario: propietario as any,
          fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : null,
          clave_externa: req.params.id,
          created_by: user,
          modified_by: user,
        },
      });
      return reply.status(201).send({ data: item });
    }
  );

  // DELETE /api/action-items/:id
  fastify.delete<{ Params: { id: string } }>(
    "/api/action-items/:id",
    async (req, reply) => {
      await prisma.elementosAccione.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );
}
