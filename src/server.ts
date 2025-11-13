import Fastify from "fastify";
import cors from "./plugins/cors.js";
import security from "./plugins/security.js";
import auth from "./plugins/auth.js";
import "./plugins/db.js";

import health from "./routes/health.js";
import users from "./routes/users.js";
import exercises from "./routes/exercises.js";

async function bootstrap() {
    const app = Fastify({ logger: true });

    await app.register(cors);
    await app.register(security);
    await app.register(health);

    await app.register(auth);

    await app.register(users);

    await app.register(exercises);

    const port = Number(process.env.PORT || 3000);
    await app.listen({ port, host: "0.0.0.0" });
}
bootstrap().catch((err) => {
    console.error(err);
    process.exit(1);
});
