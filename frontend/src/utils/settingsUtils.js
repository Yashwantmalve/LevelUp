
export const SETTINGS_KEY = "levelup-settings";

export const defaultSettings = {
  name: "",
  email: "",
  bio: "",
  photo: "",
  theme: "dark",
  accent: "#8B5CF6",
  dailyGoal: 5,
  weeklyGoal: 20,
  notifications: true,
  sundayReminder: true,
  confetti: true,
  sound: false
};

export function loadSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY)
    );

    const settings = {
      ...defaultSettings,
      ...saved
    };
    // Migrate the previous theme's default accent without changing other
    // explicitly selected colors or any saved application data.
    if (settings.accent?.toLowerCase() === "#22c55e") {
      settings.accent = defaultSettings.accent;
    }
    return settings;
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify(settings)
  );

  applySettings(settings);
}

export function applySettings(settings) {
  document.documentElement.dataset.theme =
    settings.theme;

  document.documentElement.style.setProperty(
    "--levelup-accent",
    settings.accent
  );
}

export function exportData() {
  const data = {};

  Object.keys(localStorage)
    .filter(key => key.startsWith("levelup-"))
    .forEach(key => {
      data[key] = localStorage.getItem(key);
    });

  const backup = {
    application: "LevelUp",
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = `LevelUp-Backup-${Date.now()}.json`;

  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importData(file) {
  const text = await file.text();
  const backup = JSON.parse(text);

  if (
    backup.application !== "LevelUp" ||
    backup.version !== 1 ||
    !backup.data ||
    typeof backup.data !== "object" ||
    Array.isArray(backup.data)
  ) {
    throw new Error("Invalid LevelUp backup file.");
  }

  const entries = Object.entries(backup.data);

  for (const [key, value] of entries) {
    if (
      !key.startsWith("levelup-") ||
      typeof value !== "string"
    ) {
      throw new Error("Invalid backup data.");
    }

    const parsed = JSON.parse(value);

    if (
      key === "levelup-tasks" &&
      (
        !Array.isArray(parsed) ||
        !parsed.every(task =>
          task &&
          typeof task.id === "string" &&
          typeof task.title === "string" &&
          typeof task.date === "string" &&
          typeof task.done === "boolean"
        )
      )
    ) {
      throw new Error("Invalid task data.");
    }
  }

  for (const [key, value] of entries) {
    localStorage.setItem(key, value);
  }
}

export function resetData() {
  Object.keys(localStorage)
    .filter(key => key.startsWith("levelup-"))
    .forEach(key => localStorage.removeItem(key));
}
