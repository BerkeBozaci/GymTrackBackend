import helmet from "@fastify/helmet";
import { FastifyPluginAsync } from "fastify";

const securityPlugin: FastifyPluginAsync = async (f) => {
    await f.register(helmet);
};
export default securityPlugin;
