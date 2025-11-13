import { FastifyPluginAsync } from "fastify";
import { db } from "../plugins/db.js";
import { z } from "zod";

/**
 * Zod schemas
 */
const SexForEq = z.enum(["male", "female"]);
const UnitPref = z.enum(["metric", "imperial"]);
const Activity = z.enum(["sedentary", "light", "moderate", "active", "very_active"]);
const TrainingAge = z.enum(["new", "6-12m", "1-3y", "3y+"]);
const Goal = z.enum(["loss", "recomp", "hypertrophy", "strength", "maintain"]);

// PATCH body (all optional)
const UpdateProfile = z
    .object({
        displayName: z.string().min(1).max(64).optional(),
        sexForEq: SexForEq.optional(),
        ageYears: z.number().int().min(10).max(100).optional(),
        heightCm: z.number().int().min(100).max(230).optional(),
        weightKgCurrent: z.number().min(20).max(400).optional(),

        unitPref: UnitPref.optional(),
        tz: z.string().min(1).optional(),

        activityLevel: Activity.optional(),
        trainingAgeBand: TrainingAge.optional(),
        goal: Goal.optional(),
    })
    .strict();

/**
 * Default profile factory
 */
function defaultProfile(uid: string) {
    const now = Date.now();
    return {
        uid,
        displayName: "",
        sexForEq: undefined as "male" | "female" | undefined,
        ageYears: undefined as number | undefined,
        heightCm: undefined as number | undefined,
        weightKgCurrent: undefined as number | undefined,

        unitPref: "metric" as "metric" | "imperial",
        tz: "Europe/Istanbul",

        activityLevel: "moderate" as "sedentary" | "light" | "moderate" | "active" | "very_active",
        trainingAgeBand: "new" as "new" | "6-12m" | "1-3y" | "3y+",
        goal: "hypertrophy" as "loss" | "recomp" | "hypertrophy" | "strength" | "maintain",

        createdAt: now,
        updatedAt: now,
    };
}

/**
 * Route plugin
 */
const route: FastifyPluginAsync = async (f) => {
    // Get current user's profile (create if missing)
    f.get("/v1/users/me", async (req, reply) => {
        if (!req.uid)
            return reply.code(401).send({ success: false, error: { code: "UNAUTHORIZED" } });

        const uid = req.uid!;
        const ref = db.collection("users").doc(uid);
        const snap = await ref.get();

        if (!snap.exists) {
            const profile = defaultProfile(uid);
            await ref.set(profile, { merge: false });
            return { success: true, data: profile };
        }
        return { success: true, data: snap.data() };
    });

    // Update current user's profile
    f.patch("/v1/users/me", async (req, reply) => {
        if (!req.uid)
            return reply.code(401).send({ success: false, error: { code: "UNAUTHORIZED" } });

        const uid = req.uid!;
        let body;
        try {
            body = UpdateProfile.parse(req.body ?? {});
        } catch (e: any) {
            return reply.code(400).send({
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: e.errors?.[0]?.message ?? "Invalid body",
                },
            });
        }

        const ref = db.collection("users").doc(uid);
        const snap = await ref.get();
        if (!snap.exists) {
            // If somehow missing, create with defaults first
            await ref.set(defaultProfile(uid), { merge: false });
        }

        await ref.set({ ...body, updatedAt: Date.now() }, { merge: true });

        const updated = await ref.get();
        return { success: true, data: updated.data() };
    });
};

export default route;
