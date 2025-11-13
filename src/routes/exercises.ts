import { FastifyPluginAsync } from "fastify";
import { db } from "../plugins/db.js";
import { z } from "zod";

const CreateExercise = z
    .object({
        name: z.string().min(2).max(80),
        primaryMuscle: z.enum([
            "chest",
            "lats",
            "upper_back",
            "lower_back",
            "delts_ant",
            "delts_lat",
            "delts_post",
            "biceps",
            "triceps",
            "forearms",
            "glutes",
            "quads",
            "hamstrings",
            "calves",
        ]),
        equipment: z.array(z.string()).default([]),
        aliases: z.array(z.string()).default([]),
    })
    .strict();

const route: FastifyPluginAsync = async (f) => {
    // List (simple search by name; returns muscleMap too)
    f.get("/v1/exercises", async (req) => {
        const { q = "", limit = "50" } = (req.query as any) ?? {};
        const lmt = Math.min(parseInt(String(limit), 10) || 50, 100);

        const snap = await db.collection("exercises").limit(lmt).get();
        const all = await Promise.all(
            snap.docs.map(async (d) => {
                const ex = { id: d.id, ...d.data() } as any;
                const mm = await db.collection("muscleMap").doc(d.id).get();
                ex.muscleMap = mm.exists ? mm.data() : {};
                return ex;
            })
        );

        const filtered = String(q).trim()
            ? all.filter((e: any) => e.name.toLowerCase().includes(String(q).toLowerCase()))
            : all;

        return { success: true, data: filtered };
    });

    // Create custom exercise (belongs to current user)
    f.post("/v1/exercises", async (req, reply) => {
        if (!req.uid)
            return reply.code(401).send({ success: false, error: { code: "UNAUTHORIZED" } });

        let body;
        try {
            body = CreateExercise.parse(req.body ?? {});
        } catch (e: any) {
            return reply.code(400).send({
                success: false,
                error: { code: "VALIDATION_ERROR", message: e.errors?.[0]?.message },
            });
        }

        const doc = await db.collection("exercises").add({
            ...body,
            isUserCreated: true,
            ownerUid: req.uid,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        // custom exercises won’t have a muscleMap unless user adds one later
        return { success: true, data: { id: doc.id } };
    });
};

export default route;
