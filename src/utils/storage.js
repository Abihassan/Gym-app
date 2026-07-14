import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  HISTORY: "@forge/history",
  TEMPLATES: "@forge/templates",
  ACTIVE_SESSION: "@forge/active_session",
  GOAL: "@forge/daily_goal_minutes",
};

async function safeGet(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn(`storage.get(${key}) failed`, e);
    return fallback;
  }
}

async function safeSet(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`storage.set(${key}) failed`, e);
    return false;
  }
}

// ---------- Workout history ----------
export async function getHistory() {
  return safeGet(KEYS.HISTORY, []);
}

export async function addWorkoutToHistory(entry) {
  const history = await getHistory();
  const next = [entry, ...history];
  await safeSet(KEYS.HISTORY, next);
  return next;
}

export async function clearHistory() {
  await safeSet(KEYS.HISTORY, []);
}

// ---------- Routine templates ----------
export async function getTemplates(defaults = []) {
  const stored = await safeGet(KEYS.TEMPLATES, null);
  if (stored) return stored;
  await safeSet(KEYS.TEMPLATES, defaults);
  return defaults;
}

export async function saveTemplates(templates) {
  await safeSet(KEYS.TEMPLATES, templates);
  return templates;
}

export async function upsertTemplate(template) {
  const templates = await getTemplates([]);
  const idx = templates.findIndex((t) => t.id === template.id);
  const next =
    idx >= 0
      ? templates.map((t, i) => (i === idx ? template : t))
      : [...templates, template];
  await saveTemplates(next);
  return next;
}

export async function deleteTemplate(id) {
  const templates = await getTemplates([]);
  const next = templates.filter((t) => t.id !== id);
  await saveTemplates(next);
  return next;
}

// ---------- In-progress session (survives app close) ----------
export async function getActiveSession() {
  return safeGet(KEYS.ACTIVE_SESSION, null);
}

export async function saveActiveSession(session) {
  await safeSet(KEYS.ACTIVE_SESSION, session);
}

export async function clearActiveSession() {
  try {
    await AsyncStorage.removeItem(KEYS.ACTIVE_SESSION);
  } catch (e) {
    console.warn("clearActiveSession failed", e);
  }
}

// ---------- Daily goal ----------
export async function getDailyGoalMinutes() {
  return safeGet(KEYS.GOAL, 45);
}

export async function setDailyGoalMinutes(minutes) {
  await safeSet(KEYS.GOAL, minutes);
}
