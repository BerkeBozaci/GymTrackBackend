import Fastify from "fastify";
import cors from "./plugins/cors.js";
import security from "./plugins/security.js";
import auth from "./plugins/auth.js";
import "./plugins/db.js";

import health from "./routes/health.js";
// later: import users/exercises/workouts/statistics...

async function bootstrap() {
    const app = Fastify({ logger: true });

    await app.register(cors);
    await app.register(security);
    await app.register(health);
    await app.register(auth);
    // await app.register(users);
    // await app.register(exercises);
    // await app.register(workouts);
    // await app.register(statistics);

    const port = Number(process.env.PORT || 3000);
    //await app.listen({ port, host: "0.0.0.0" });
    await app.listen({ port: Number(process.env.PORT || 3000), host: "127.0.0.1" });
}

bootstrap().catch((err) => {
    console.error(err);
    process.exit(1);
});
