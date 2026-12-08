
import { formatDate } from "./dateUtils";

export const categories = [
  "Study",
  "Work",
  "Health",
  "Personal",
  "Other"
];

export const priorities = [
  "High",
  "Medium",
  "Low"
];

export function getTaskStatus(task) {
  const today = formatDate(new Date());

  if (task.done) return "Completed";

  if (task.date < today) return "Overdue";

  return "Pending";
}

export function getTaskStats(tasks) {
  return {
    total: tasks.length,

    completed: tasks.filter(
      task => task.done
    ).length,

    pending: tasks.filter(
      task => !task.done
    ).length,

    overdue: tasks.filter(
      task => getTaskStatus(task) === "Overdue"
    ).length
  };
}

export function filterTasks(tasks, filters) {
  const today = formatDate(new Date());

  const weekStart = new Date();

  weekStart.setDate(
    weekStart.getDate() -
    ((weekStart.getDay() + 6) % 7)
  );

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const start = formatDate(weekStart);
  const end = formatDate(weekEnd);

  const month = today.slice(0, 7);

  return tasks.filter(task => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(filters.search.toLowerCase());

    const matchesStatus =
      filters.status === "All" ||
      getTaskStatus(task) === filters.status;

    const matchesPriority =
      filters.priority === "All" ||
      (task.priority || "Medium") === filters.priority;

    const matchesCategory =
      filters.category === "All" ||
      (task.category || "Other") === filters.category;

    let matchesDate = true;

    if (filters.date === "Today") {
      matchesDate = task.date === today;
    }

    if (filters.date === "This Week") {
      matchesDate =
        task.date >= start && task.date <= end;
    }

    if (filters.date === "This Month") {
      matchesDate = task.date.startsWith(month);
    }

    if (filters.date === "Upcoming") {
      matchesDate = task.date > today;
    }

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory &&
      matchesDate
    );
  });
}

export function sortTasks(tasks, sortBy) {
  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3
  };

  return [...tasks].sort((a, b) => {
    if (sortBy === "Priority") {
      return (
        priorityOrder[a.priority || "Medium"] -
        priorityOrder[b.priority || "Medium"]
      );
    }

    if (sortBy === "Newest") {
      return b.date.localeCompare(a.date);
    }

    if (sortBy === "Name") {
      return a.title.localeCompare(b.title);
    }

    return (
      a.date.localeCompare(b.date) ||
      (a.time || "").localeCompare(b.time || "")
    );
  });
}
