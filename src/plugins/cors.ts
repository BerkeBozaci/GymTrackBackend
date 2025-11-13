import cors from "@fastify/cors";
import { FastifyPluginAsync } from "fastify";

const corsPlugin: FastifyPluginAsync = async (f) => {
    const origins = (process.env.ALLOWED_ORIGINS || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    await f.register(cors, {
        origin: (origin, cb) =>
            !origin || origins.includes(origin)
                ? cb(null, true)
                : cb(new Error("Not allowed"), false),
        credentials: true,
    });
};
export default corsPlugin;
