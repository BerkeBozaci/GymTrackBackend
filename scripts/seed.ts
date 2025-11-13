// scripts/seed.ts
import * as admin from "firebase-admin";

if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();

type Muscle =
    | "chest"
    | "lats"
    | "upper_back"
    | "lower_back"
    | "delts_ant"
    | "delts_lat"
    | "delts_post"
    | "biceps"
    | "triceps"
    | "forearms"
    | "glutes"
    | "quads"
    | "hamstrings"
    | "calves";

type ExerciseSeed = {
    id: string;
    name: string;
    primaryMuscle: Muscle;
    equipment: string[];
    aliases?: string[];
    muscleMap: Partial<Record<Muscle, number>>;
};

const seed: ExerciseSeed[] = [
    {
        id: "barbell-back-squat",
        name: "Barbell Back Squat",
        primaryMuscle: "quads",
        equipment: ["barbell", "rack"],
        muscleMap: { quads: 0.6, glutes: 0.3, hamstrings: 0.1 },
    },
    {
        id: "barbell-front-squat",
        name: "Barbell Front Squat",
        primaryMuscle: "quads",
        equipment: ["barbell", "rack"],
        muscleMap: { quads: 0.7, glutes: 0.2, hamstrings: 0.1 },
    },
    {
        id: "barbell-bench-press",
        name: "Barbell Bench Press",
        primaryMuscle: "chest",
        equipment: ["barbell", "bench"],
        muscleMap: { chest: 0.6, triceps: 0.25, delts_ant: 0.15 },
    },
    {
        id: "incline-dumbbell-press",
        name: "Incline Dumbbell Press",
        primaryMuscle: "chest",
        equipment: ["dumbbells", "bench"],
        muscleMap: { chest: 0.55, delts_ant: 0.25, triceps: 0.2 },
    },
    {
        id: "overhead-press",
        name: "Overhead Press (Barbell)",
        primaryMuscle: "delts_ant",
        equipment: ["barbell"],
        muscleMap: { delts_ant: 0.5, delts_lat: 0.3, triceps: 0.2 },
    },
    {
        id: "seated-dumbbell-press",
        name: "Seated Dumbbell Shoulder Press",
        primaryMuscle: "delts_ant",
        equipment: ["dumbbells", "bench"],
        muscleMap: { delts_ant: 0.5, delts_lat: 0.3, triceps: 0.2 },
    },
    {
        id: "conventional-deadlift",
        name: "Conventional Deadlift",
        primaryMuscle: "hamstrings",
        equipment: ["barbell"],
        muscleMap: { hamstrings: 0.4, glutes: 0.35, lower_back: 0.25 },
    },
    {
        id: "romanian-deadlift",
        name: "Romanian Deadlift",
        primaryMuscle: "hamstrings",
        equipment: ["barbell"],
        muscleMap: { hamstrings: 0.5, glutes: 0.3, lower_back: 0.2 },
    },
    {
        id: "barbell-row",
        name: "Barbell Row",
        primaryMuscle: "upper_back",
        equipment: ["barbell"],
        muscleMap: { upper_back: 0.45, lats: 0.35, biceps: 0.2 },
    },
    {
        id: "lat-pulldown",
        name: "Lat Pulldown",
        primaryMuscle: "lats",
        equipment: ["cable", "machine"],
        muscleMap: { lats: 0.55, biceps: 0.25, upper_back: 0.2 },
    },
    {
        id: "seated-cable-row",
        name: "Seated Cable Row",
        primaryMuscle: "upper_back",
        equipment: ["cable", "machine"],
        muscleMap: { upper_back: 0.45, lats: 0.35, biceps: 0.2 },
    },
    {
        id: "hip-thrust",
        name: "Barbell Hip Thrust",
        primaryMuscle: "glutes",
        equipment: ["barbell", "bench"],
        muscleMap: { glutes: 0.7, hamstrings: 0.2, quads: 0.1 },
    },
    {
        id: "bulgarian-split-squat",
        name: "Bulgarian Split Squat",
        primaryMuscle: "quads",
        equipment: ["dumbbells", "bench"],
        muscleMap: { quads: 0.5, glutes: 0.35, hamstrings: 0.15 },
    },
    {
        id: "pull-up",
        name: "Pull-up (BW)",
        primaryMuscle: "lats",
        equipment: ["bar"],
        muscleMap: { lats: 0.5, biceps: 0.25, upper_back: 0.25 },
    },
    {
        id: "chin-up",
        name: "Chin-up (BW)",
        primaryMuscle: "biceps",
        equipment: ["bar"],
        muscleMap: { biceps: 0.4, lats: 0.4, upper_back: 0.2 },
    },
    {
        id: "dip",
        name: "Dip (BW)",
        primaryMuscle: "triceps",
        equipment: ["dip-bars"],
        muscleMap: { triceps: 0.45, chest: 0.35, delts_ant: 0.2 },
    },
    {
        id: "lateral-raise",
        name: "Dumbbell Lateral Raise",
        primaryMuscle: "delts_lat",
        equipment: ["dumbbells"],
        muscleMap: { delts_lat: 0.8, delts_ant: 0.1, delts_post: 0.1 },
    },
    {
        id: "face-pull",
        name: "Face Pull (Cable)",
        primaryMuscle: "delts_post",
        equipment: ["cable"],
        muscleMap: { delts_post: 0.5, upper_back: 0.3, biceps: 0.2 },
    },
    {
        id: "barbell-curl",
        name: "Barbell Curl",
        primaryMuscle: "biceps",
        equipment: ["barbell"],
        muscleMap: { biceps: 0.8, forearms: 0.2 },
    },
    {
        id: "triceps-pushdown",
        name: "Triceps Pushdown",
        primaryMuscle: "triceps",
        equipment: ["cable"],
        muscleMap: { triceps: 0.85, delts_ant: 0.1, forearms: 0.05 },
    },
];

async function upsertSeeds() {
    const batch = db.batch();

    for (const ex of seed) {
        const exRef = db.collection("exercises").doc(ex.id);
        batch.set(
            exRef,
            {
                name: ex.name,
                primaryMuscle: ex.primaryMuscle,
                equipment: ex.equipment,
                aliases: ex.aliases ?? [],
                isUserCreated: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            },
            { merge: true }
        );

        const mmRef = db.collection("muscleMap").doc(ex.id);
        batch.set(mmRef, ex.muscleMap, { merge: true });
    }

    await batch.commit();
    console.log(`Seeded ${seed.length} exercises + muscle maps ✅`);
}

upsertSeeds()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
