// src/plugins/auth.ts
import { FastifyPluginAsync } from "fastify";
import { auth } from "./db.js";

declare module "fastify" {
    interface FastifyRequest {
        uid?: string;
    }
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
    fastify.addHook("onRequest", async (req, reply) => {
        // allow health and CORS preflight without auth
        const pathname = new URL(req.url, "http://local").pathname;
        if (req.method === "OPTIONS" || (req.method === "GET" && pathname === "/health")) return;

        const hdr = req.headers.authorization || "";
        const idToken = hdr.replace(/^Bearer\s+/i, "");
        if (!idToken) return reply.code(401).send({ error: "Unauthorized" });
        try {
            const decoded = await auth.verifyIdToken(idToken);
            req.uid = decoded.uid;
        } catch {
            return reply.code(401).send({ error: "Unauthorized" });
        }
    });
};
export default authPlugin;
