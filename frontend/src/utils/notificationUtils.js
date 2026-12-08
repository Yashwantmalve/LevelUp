
import { formatDate, getWeekDates } from "./dateUtils";
import { loadSettings } from "./settingsUtils";
import { loadHabits, getDailyStats } from "./habitUtils";
import { loadFocusHistory } from "./focusUtils";
import {
  getAchievementStats,
  getAchievements
} from "./achievementUtils";

const NOTIFICATION_KEY = "levelup-notifications";
const SEEN_KEY = "levelup-notification-seen";

function readStorage(key, fallback) {
  try {
    return JSON.parse(
      localStorage.getItem(key)
    ) ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadNotifications() {
  const data = readStorage(NOTIFICATION_KEY, []);

  return Array.isArray(data) ? data : [];
}

export function saveNotifications(notifications) {
  localStorage.setItem(
    NOTIFICATION_KEY,
    JSON.stringify(notifications)
  );
}

export function loadSeenNotifications() {
  const data = readStorage(SEEN_KEY, []);

  return Array.isArray(data) ? data : [];
}

export function saveSeenNotifications(ids) {
  localStorage.setItem(
    SEEN_KEY,
    JSON.stringify(ids)
  );
}

export function createNotification(
  id,
  type,
  title,
  message,
  page
) {
  return {
    id,
    type,
    title,
    message,
    page,
    read: false,
    createdAt: new Date().toISOString()
  };
}

export function generateNotifications(tasks = []) {
  const settings = loadSettings();

  if (!settings.notifications) return [];

  const now = new Date();
  const today = formatDate(now);
  const hour = now.getHours();

  const notifications = [];

  const todayTasks = tasks.filter(
    task => task.date === today
  );

  const completedTasks = todayTasks.filter(
    task => task.done
  );

  const pendingTasks = todayTasks.filter(
    task => !task.done
  );

  // Upcoming task reminders

  pendingTasks.forEach(task => {
    if (!task.time) return;

    const scheduled = new Date(
      `${task.date}T${task.time}`
    );

    const difference =
      (scheduled.getTime() - now.getTime()) / 60000;

    if (difference >= 0 && difference <= 15) {
      notifications.push(
        createNotification(
          `task-${task.id}-${task.date}-${task.time}`,
          "task",
          "Upcoming Task",
          `${task.title} starts at ${task.time}.`,
          "My Tasks"
        )
      );
    }
  });

  // Overdue task reminder

  const overdue = tasks.filter(
    task => !task.done && task.date < today
  );

  if (overdue.length > 0) {
    notifications.push(
      createNotification(
        `overdue-${today}`,
        "overdue",
        "Overdue Tasks",
        `You have ${overdue.length} overdue task(s). Review your pending work.`,
        "My Tasks"
      )
    );
  }

  // Daily pending task reminder

  if (hour >= 18 && pendingTasks.length > 0) {
    notifications.push(
      createNotification(
        `daily-tasks-${today}`,
        "task",
        "Daily Task Reminder",
        `You still have ${pendingTasks.length} pending task(s) today.`,
        "My Tasks"
      )
    );
  }

  // Daily productivity goal

  const dailyGoal = Math.max(
    1,
    Number(settings.dailyGoal) || 5
  );

  if (
    hour >= 18 &&
    completedTasks.length < dailyGoal
  ) {
    notifications.push(
      createNotification(
        `daily-goal-${today}`,
        "goal",
        "Daily Goal Reminder",
        `You have completed ${completedTasks.length} of your ${dailyGoal} daily goal tasks.`,
        "Dashboard"
      )
    );
  }

  // Daily habit reminder

  const habits = loadHabits();

  const habitStats = getDailyStats(habits, now);

  if (hour >= 18 && habitStats.pending > 0) {
    notifications.push(
      createNotification(
        `habits-${today}`,
        "habit",
        "Daily Habit Reminder",
        `You have ${habitStats.pending} pending habit(s) today.`,
        "Habit Tracker"
      )
    );
  }

  // Sunday weekly schedule reminder

  if (
    settings.sundayReminder &&
    now.getDay() === 0 &&
    hour >= 18
  ) {
    const nextWeek = getWeekDates(1);
    const weekKey = nextWeek[0].date;

    const plans = readStorage(
      "levelup-weekly-plans",
      {}
    );

    if (!plans[weekKey]?.submittedAt) {
      notifications.push(
        createNotification(
          `weekly-plan-${weekKey}`,
          "weekly",
          "Weekly Schedule Reminder",
          "Submit your schedule for the upcoming week.",
          "Weekly Planner"
        )
      );
    }
  }

  // Focus session notifications

  const focusHistory = loadFocusHistory();

  focusHistory.forEach(session => {
    if (session.date !== today) return;

    notifications.push(
      createNotification(
        `focus-${session.id}`,
        "focus",
        "Focus Session Completed",
        `${session.minutes} minutes completed: ${session.title}.`,
        "Focus Timer"
      )
    );
  });

  // Achievement notifications

  const achievementStats =
    getAchievementStats(tasks);

  const achievements =
    getAchievements(achievementStats);

  achievements
    .filter(item => item.unlocked)
    .forEach(item => {
      notifications.push(
        createNotification(
          `achievement-${item.id}`,
          "achievement",
          "Achievement Unlocked",
          `Congratulations! You unlocked ${item.name}.`,
          "Achievements"
        )
      );
    });

  return notifications;
}

export function showBrowserNotification(notification) {
  if (
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    return;
  }

  try {
    new Notification(notification.title, {
      body: notification.message,
      tag: notification.id
    });
  } catch {
    // In-app notifications remain available.
  }
}

export async function requestBrowserPermission() {
  if (!("Notification" in window)) {
    return "unsupported";
  }

  return await Notification.requestPermission();
}

export function formatNotificationTime(timestamp) {
  const date = new Date(timestamp);

  const minutes = Math.max(
    0,
    Math.floor(
      (Date.now() - date.getTime()) / 60000
    )
  );

  if (minutes < 1) return "Just now";

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  if (minutes < 1440) {
    return `${Math.floor(minutes / 60)}h ago`;
  }

  if (minutes < 2880) {
    return "Yesterday";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}
