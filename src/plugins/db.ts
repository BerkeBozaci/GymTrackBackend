import * as admin from "firebase-admin";

if (!admin.apps.length) admin.initializeApp(); // uses GOOGLE_APPLICATION_CREDENTIALS
export const db = admin.firestore();
export const auth = admin.auth();
