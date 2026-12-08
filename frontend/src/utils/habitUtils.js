
import { formatDate } from "./dateUtils";

const HABIT_KEY = "levelup-habits";

export const HABIT_CATEGORIES = [
  "Study",
  "Work",
  "Health",
  "Fitness",
  "Personal",
  "Other"
];

export const WEEKDAYS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
  { id: 0, label: "Sun" }
];

export function loadHabits() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(HABIT_KEY)
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveHabits(habits) {
  localStorage.setItem(
    HABIT_KEY,
    JSON.stringify(habits)
  );
}

export function isHabitScheduled(habit, date) {
  const dateString = formatDate(date);

  return (
    dateString >= habit.createdAt &&
    habit.days.includes(date.getDay())
  );
}

export function getHabitStreak(habit) {
  const completed = new Set(
    habit.completedDates || []
  );

  const today = new Date();
  const cursor = new Date(today);

  let streak = 0;

  // Today's unfinished habit does not break
  // the streak until the day ends.

  if (!completed.has(formatDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (formatDate(cursor) >= habit.createdAt) {
    if (isHabitScheduled(habit, cursor)) {
      if (!completed.has(formatDate(cursor))) {
        break;
      }

      streak++;
    }

    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getLongestStreak(habit) {
  const completed = new Set(
    habit.completedDates || []
  );

  const cursor = new Date(
    `${habit.createdAt}T00:00:00`
  );

  const today = formatDate(new Date());

  let current = 0;
  let longest = 0;

  while (formatDate(cursor) <= today) {
    if (isHabitScheduled(habit, cursor)) {
      if (completed.has(formatDate(cursor))) {
        current++;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  return longest;
}

export function getDailyStats(habits, date) {
  const dateString = formatDate(date);

  const scheduled = habits.filter(
    habit => isHabitScheduled(habit, date)
  );

  const completed = scheduled.filter(
    habit =>
      habit.completedDates.includes(dateString)
  ).length;

  const total = scheduled.length;

  return {
    total,
    completed,
    pending: total - completed,
    percentage: total
      ? Math.round((completed / total) * 100)
      : 0
  };
}

export function getWeekActivity(habits) {
  const monday = new Date();

  monday.setDate(
    monday.getDate() -
    ((monday.getDay() + 6) % 7)
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);

    date.setDate(monday.getDate() + index);

    return {
      date: formatDate(date),
      day: date.toLocaleDateString("en-US", {
        weekday: "short"
      }),
      ...getDailyStats(habits, date)
    };
  });
}

export function getMonthActivity(
  habits,
  offset = 0
) {
  const now = new Date();

  const firstDay = new Date(
    now.getFullYear(),
    now.getMonth() + offset,
    1
  );

  const year = firstDay.getFullYear();
  const month = firstDay.getMonth();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const days = Array.from(
    { length: totalDays },
    (_, index) => {
      const date = new Date(
        year,
        month,
        index + 1
      );

      return {
        day: index + 1,
        date: formatDate(date),
        future:
          formatDate(date) > formatDate(now),
        ...getDailyStats(habits, date)
      };
    }
  );

  const elapsedDays = days.filter(
    day => !day.future
  );

  const total = elapsedDays.reduce(
    (sum, day) => sum + day.total,
    0
  );

  const completed = elapsedDays.reduce(
    (sum, day) => sum + day.completed,
    0
  );

  return {
    label: firstDay.toLocaleDateString(
      "en-US",
      {
        month: "long",
        year: "numeric"
      }
    ),
    startOffset: (firstDay.getDay() + 6) % 7,
    days,
    total,
    completed,
    percentage: total
      ? Math.round((completed / total) * 100)
      : 0
  };
}

export function getHabitStats(habits) {
  const today = getDailyStats(
    habits,
    new Date()
  );

  const bestStreak = Math.max(
    0,
    ...habits.map(getLongestStreak)
  );

  const totalCompletions = habits.reduce(
    (sum, habit) =>
      sum + habit.completedDates.length,
    0
  );

  return {
    ...today,
    bestStreak,
    totalCompletions,
    totalHabits: habits.length
  };
}
