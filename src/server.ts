import Fastify from "fastify";
import fastifyJwt from "@fastify/jwt";
import { registerReunionesRoutes } from "./routes/reuniones";

export function buildServer() {
  const fastify = Fastify({ logger: true });

  // ── Auth ──────────────────────────────────────────────────
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET ?? "change-me-in-production",
  });

  // Decorate request with user
  fastify.decorateRequest("user", null);
  fastify.addHook("onRequest", async (req) => {
    try {
      const decoded = await req.jwtVerify<{ name: string; sub: string }>();
      req.user = decoded;
    } catch {
      // Public routes — user stays null (system for createdBy)
    }
  });

  // ── Routes ───────────────────────────────────────────────
  fastify.get("/health", async () => ({ status: "ok" }));

  fastify.register(
    async (instance) => {
      await registerReunionesRoutes(instance);
    },
    { prefix: "/api" }
  );

  return fastify;
}
