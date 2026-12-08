
import { formatDate } from "./dateUtils";

export const FOCUS_HISTORY_KEY = "levelup-focus-history";

export const TIMER_MODES = {
  focus: {
    label: "Focus",
    minutes: 25
  },
  short: {
    label: "Short Break",
    minutes: 5
  },
  long: {
    label: "Long Break",
    minutes: 15
  }
};

export function loadFocusHistory() {
  try {
    const data = JSON.parse(
      localStorage.getItem(FOCUS_HISTORY_KEY)
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveFocusSession(session) {
  const history = loadFocusHistory();

  if (history.some(item => item.id === session.id)) {
    return history;
  }

  const updated = [session, ...history];

  localStorage.setItem(
    FOCUS_HISTORY_KEY,
    JSON.stringify(updated)
  );

  return updated;
}

export function formatTimer(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds));

  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
}

export function formatFocusTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours > 0
    ? `${hours}h ${remaining}m`
    : `${remaining}m`;
}

export function getFocusStats(history) {
  const today = formatDate(new Date());

  const todaySessions = history.filter(
    session => session.date === today
  );

  const todayMinutes = todaySessions.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const totalMinutes = history.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const activeDates = new Set(
    history.map(session => session.date)
  );

  let streak = 0;
  const cursor = new Date();

  if (!activeDates.has(formatDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDates.has(formatDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const monday = new Date();

  monday.setDate(
    monday.getDate() - ((monday.getDay() + 6) % 7)
  );

  const weeklyActivity = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(monday);

      date.setDate(monday.getDate() + index);

      const dateString = formatDate(date);

      const minutes = history
        .filter(session => session.date === dateString)
        .reduce(
          (total, session) => total + session.minutes,
          0
        );

      return {
        day: date.toLocaleDateString("en-US", {
          weekday: "short"
        }),
        date: dateString,
        minutes
      };
    }
  );

  const weeklyMinutes = weeklyActivity.reduce(
    (total, day) => total + day.minutes,
    0
  );

  return {
    todayMinutes,
    todaySessions: todaySessions.length,
    totalMinutes,
    totalSessions: history.length,
    weeklyMinutes,
    streak,
    weeklyActivity
  };
}
