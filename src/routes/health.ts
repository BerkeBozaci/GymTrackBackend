import { FastifyPluginAsync } from "fastify";
const route: FastifyPluginAsync = async (f) => {
    f.get("/health", async () => ({ ok: true, ts: new Date().toISOString() }));
};
export default route;
