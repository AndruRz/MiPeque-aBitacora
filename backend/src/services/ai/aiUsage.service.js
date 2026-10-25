import { env } from '../../config/env.js';
import { admin, getDb } from '../../config/firebase.js';
import { COLLECTIONS } from '../../utils/constants.js';
import { aiWarn } from './aiLog.js';

const WARN_RATIO = 0.9;

export const quotaDay = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

const memory = { day: null, identify: 0, chat: 0, loaded: false };

const resetIfNewDay = () => {
  const today = quotaDay();
  if (memory.day !== today) Object.assign(memory, { day: today, identify: 0, chat: 0, loaded: false });
};

async function loadFromFirestore() {
  if (memory.loaded) return;
  memory.loaded = true;
  try {
    const snap = await getDb().collection(COLLECTIONS.AI_USAGE).doc(memory.day).get();
    const data = snap.exists ? snap.data() : {};
    memory.identify = Math.max(memory.identify, data.identify ?? 0);
    memory.chat = Math.max(memory.chat, data.chat ?? 0);
  } catch (error) {
    aiWarn(`No se pudo leer aiUsage en Firestore (${error.message}); se cuenta solo en memoria.`);
  }
}

export async function totalToday() {
  resetIfNewDay();
  await loadFromFirestore();
  return memory.identify + memory.chat;
}

export async function isDailyCapReached() {
  const limit = env.ai.dailyLimit;
  if (!limit) return false;
  return (await totalToday()) >= Math.floor(limit * WARN_RATIO);
}

export async function recordCall(kind) {
  resetIfNewDay();
  memory[kind] += 1;
  try {
    await getDb()
      .collection(COLLECTIONS.AI_USAGE)
      .doc(memory.day)
      .set({ [kind]: admin.firestore.FieldValue.increment(1), updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
  } catch (error) {
    aiWarn(`No se pudo guardar aiUsage en Firestore (${error.message}).`);
  }
}

export const snapshotUsage = () => {
  resetIfNewDay();
  return { day: memory.day, identify: memory.identify, chat: memory.chat };
};
