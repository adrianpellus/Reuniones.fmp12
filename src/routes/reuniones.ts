import type Fastify from "fastify";
import type { FastifyRequest, FastifyReply } from "fastify";
import { prisma } from "../lib/db";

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

export async function registerReunionesRoutes(fastify: Fastify.Instance) {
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
  fastify.post(
    "/reuniones",
    async (req: FastifyRequest<{ Body: any }>, reply: FastifyReply) => {
      const { titulo, ubicacion, fecha, hora_inicio, hora_fin, nota } = req.body;
      const user = (req as any).user?.name ?? "system";

      const reunione = await prisma.reunione.create({
        data: {
          titulo,
          ubicacion,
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
  fastify.get(
    "/reuniones/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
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
  fastify.put(
    "/reuniones/:id",
    opts,
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: any }>,
      reply: FastifyReply
    ) => {
      const { titulo, ubicacion, fecha, hora_inicio, hora_fin, nota } = req.body;
      const user = (req as any).user?.name ?? "system";

      const reunione = await prisma.reunione.update({
        where: { id: req.params.id },
        data: {
          titulo,
          ubicacion,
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
  fastify.delete(
    "/reuniones/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      await prisma.reunione.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );

  // ── Temas ───────────────────────────────────────────────

  // GET /api/reuniones/:id/temas
  fastify.get(
    "/reuniones/:id/temas",
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const temas = await prisma.tema.findMany({
        where: { reunion_id: req.params.id },
        orderBy: { created_at: "asc" },
      });
      return reply.send({ data: temas });
    }
  );

  // POST /api/reuniones/:id/temas
  fastify.post(
    "/reuniones/:id/temas",
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: any }>,
      reply: FastifyReply
    ) => {
      const { asunto, texto } = req.body;
      const user = (req as any).user?.name ?? "system";

      const tema = await prisma.tema.create({
        data: {
          asunto,
          texto: texto ?? null,
          reunion_id: req.params.id,
          created_by: user,
          modified_by: user,
        },
      });
      return reply.status(201).send({ data: tema });
    }
  );

  // GET /api/temas/:id
  fastify.get(
    "/temas/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const tema = await prisma.tema.findUnique({ where: { id: req.params.id } });
      if (!tema) return reply.status(404).send({ error: "No encontrado" });
      return reply.send({ data: tema });
    }
  );

  // PUT /api/temas/:id
  fastify.put(
    "/temas/:id",
    opts,
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: any }>,
      reply: FastifyReply
    ) => {
      const { asunto, texto } = req.body;
      const user = (req as any).user?.name ?? "system";

      const tema = await prisma.tema.update({
        where: { id: req.params.id },
        data: { asunto, texto: texto ?? null, modified_by: user },
      });
      return reply.send({ data: tema });
    }
  );

  // DELETE /api/temas/:id
  fastify.delete(
    "/temas/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      await prisma.tema.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );

  // ── Elementos de acción ─────────────────────────────────

  // GET /api/reuniones/:id/action-items
  fastify.get(
    "/reuniones/:id/action-items",
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const items = await prisma.elementosAccione.findMany({
        where: { reunion_id: req.params.id },
        orderBy: { created_at: "asc" },
      });
      return reply.send({ data: items });
    }
  );

  // POST /api/reuniones/:id/action-items
  fastify.post(
    "/reuniones/:id/action-items",
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: any }>,
      reply: FastifyReply
    ) => {
      const { estado, fecha_vencimiento, asunto, propietario, descripcion } = req.body;
      const user = (req as any).user?.name ?? "system";

      const item = await prisma.elementosAccione.create({
        data: {
          estado: estado ?? "PENDIENTE",
          fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : null,
          asunto,
          propietario,
          descripcion: descripcion ?? null,
          reunion_id: req.params.id,
          created_by: user,
          modified_by: user,
        },
      });
      return reply.status(201).send({ data: item });
    }
  );

  // GET /api/action-items/:id
  fastify.get(
    "/action-items/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const item = await prisma.elementosAccione.findUnique({
        where: { id: req.params.id },
      });
      if (!item) return reply.status(404).send({ error: "No encontrado" });
      return reply.send({ data: item });
    }
  );

  // PUT /api/action-items/:id
  fastify.put(
    "/action-items/:id",
    opts,
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: any }>,
      reply: FastifyReply
    ) => {
      const { estado, fecha_vencimiento, asunto, propietario, descripcion } = req.body;
      const user = (req as any).user?.name ?? "system";

      const item = await prisma.elementosAccione.update({
        where: { id: req.params.id },
        data: {
          estado,
          fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : null,
          asunto,
          propietario,
          descripcion: descripcion ?? null,
          modified_by: user,
        },
      });
      return reply.send({ data: item });
    }
  );

  // DELETE /api/action-items/:id
  fastify.delete(
    "/action-items/:id",
    opts,
    async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      await prisma.elementosAccione.delete({ where: { id: req.params.id } });
      return reply.status(204).send();
    }
  );
}
