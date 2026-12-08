
import { formatDate } from "./dateUtils";

export function getRank(level) {
  if (level >= 51) return "Legend";
  if (level >= 25) return "Master";
  if (level >= 15) return "Professional";
  if (level >= 10) return "Achiever";
  if (level >= 5) return "Warrior";
  if (level >= 3) return "Explorer";
  if (level >= 2) return "Learner";

  return "Beginner";
}

export function calculateStreaks(tasks) {
  const today = formatDate(new Date());

  const dates = [...new Set(
    tasks
      .filter(task => task.done && task.date <= today)
      .map(task => task.date)
  )].sort();

  const completedDates = new Set(dates);

  let currentStreak = 0;
  let longestStreak = 0;
  let runningStreak = 0;

  const cursor = new Date();

  if (!completedDates.has(formatDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (completedDates.has(formatDate(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  dates.forEach((date, index) => {
    if (index === 0) {
      runningStreak = 1;
    } else {
      const previous = new Date(
        dates[index - 1] + "T00:00:00"
      );

      previous.setDate(previous.getDate() + 1);

      runningStreak = formatDate(previous) === date
        ? runningStreak + 1
        : 1;
    }

    longestStreak = Math.max(
      longestStreak,
      runningStreak
    );
  });

  return { currentStreak, longestStreak };
}

export function getAchievementStats(tasks) {
  const completed = tasks.filter(task => task.done);
  const totalCompleted = completed.length;

  const xp = totalCompleted * 20;
  const level = Math.floor(xp / 200) + 1;

  const { currentStreak, longestStreak } =
    calculateStreaks(tasks);

  const today = formatDate(new Date());

  const dates = [...new Set(
    tasks
      .filter(task => task.date <= today)
      .map(task => task.date)
  )];

  const perfectDays = dates.filter(date => {
    const daily = tasks.filter(task => task.date === date);

    return daily.length > 0 &&
      daily.every(task => task.done);
  }).length;

  const highPriorityCompleted = completed.filter(
    task => task.priority === "High"
  ).length;

  const weekStart = new Date();

  weekStart.setDate(
    weekStart.getDate() -
    ((weekStart.getDay() + 6) % 7)
  );

  const start = formatDate(weekStart);

  const weeklyCompleted = completed.filter(
    task => task.date >= start && task.date <= today
  ).length;

  return {
    totalCompleted,
    xp,
    level,
    rank: getRank(level),
    currentStreak,
    longestStreak,
    perfectDays,
    highPriorityCompleted,
    weeklyCompleted,
    levelProgress: (xp % 200) / 2,
    nextLevelXP: 200 - (xp % 200)
  };
}

export function getAchievements(stats) {
  const definitions = [
    {
      id: "first-mission",
      icon: "🎯",
      name: "First Mission",
      description: "Complete your first task",
      progress: stats.totalCompleted,
      target: 1
    },
    {
      id: "task-starter",
      icon: "🚀",
      name: "Task Starter",
      description: "Complete 10 tasks",
      progress: stats.totalCompleted,
      target: 10
    },
    {
      id: "task-master",
      icon: "🏆",
      name: "Task Master",
      description: "Complete 50 tasks",
      progress: stats.totalCompleted,
      target: 50
    },
    {
      id: "century",
      icon: "💯",
      name: "Century Club",
      description: "Complete 100 tasks",
      progress: stats.totalCompleted,
      target: 100
    },
    {
      id: "perfect-day",
      icon: "⚡",
      name: "Perfect Day",
      description: "Complete all tasks in one day",
      progress: stats.perfectDays,
      target: 1
    },
    {
      id: "on-fire",
      icon: "🔥",
      name: "On Fire",
      description: "Achieve a 3-day streak",
      progress: stats.longestStreak,
      target: 3
    },
    {
      id: "weekly-warrior",
      icon: "🛡️",
      name: "Weekly Warrior",
      description: "Achieve a 7-day streak",
      progress: stats.longestStreak,
      target: 7
    },
    {
      id: "consistency",
      icon: "💎",
      name: "Consistency King",
      description: "Achieve a 30-day streak",
      progress: stats.longestStreak,
      target: 30
    },
    {
      id: "priority",
      icon: "🎖️",
      name: "Priority Champion",
      description: "Complete 20 high-priority tasks",
      progress: stats.highPriorityCompleted,
      target: 20
    },
    {
      id: "level-five",
      icon: "⭐",
      name: "Rising Star",
      description: "Reach Level 5",
      progress: stats.level,
      target: 5
    },
    {
      id: "level-ten",
      icon: "🥇",
      name: "Elite Achiever",
      description: "Reach Level 10",
      progress: stats.level,
      target: 10
    },
    {
      id: "legend",
      icon: "👑",
      name: "Legend",
      description: "Earn 10,000 XP",
      progress: stats.xp,
      target: 10000
    }
  ];

  return definitions.map(item => ({
    ...item,
    unlocked: item.progress >= item.target,
    percentage: Math.min(
      100,
      Math.round(item.progress / item.target * 100)
    )
  }));
}
