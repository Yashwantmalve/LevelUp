
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate } from "./dateUtils";

export function getReportDates(period, offset = 0) {
  const today = new Date();
  let start;
  let end;

  if (period === "Daily") {
    start = new Date(today);
    start.setDate(today.getDate() + offset);
    end = new Date(start);
  } else if (period === "Weekly") {
    start = new Date(today);
    start.setDate(
      today.getDate() - ((today.getDay() + 6) % 7) + offset * 7
    );

    end = new Date(start);
    end.setDate(start.getDate() + 6);
  } else {
    start = new Date(
      today.getFullYear(),
      today.getMonth() + offset,
      1
    );

    end = new Date(
      start.getFullYear(),
      start.getMonth() + 1,
      0
    );
  }

  const dates = [];
  const current = new Date(start);

  while (current <= end) {
    dates.push(formatDate(current));
    current.setDate(current.getDate() + 1);
  }

  return {
    start: formatDate(start),
    end: formatDate(end),
    dates
  };
}

export function calculateReport(tasks, period, offset = 0) {
  const range = getReportDates(period, offset);

  const filtered = tasks.filter(
    task => task.date >= range.start &&
            task.date <= range.end
  );

  const total = filtered.length;
  const completed = filtered.filter(task => task.done).length;
  const pending = total - completed;

  const productivity = total
    ? Math.round(completed / total * 100)
    : 0;

  const xp = completed * 20;

  const chartData = range.dates.map(date => {
    const dailyTasks = filtered.filter(
      task => task.date === date
    );

    const done = dailyTasks.filter(task => task.done).length;

    return {
      date,
      day: new Date(date + "T00:00:00")
        .toLocaleDateString("en-IN", {
          weekday: period === "Weekly" ? "short" : undefined,
          day: period !== "Weekly" ? "numeric" : undefined,
          month: period !== "Weekly" ? "short" : undefined
        }),
      total: dailyTasks.length,
      completed: done,
      pending: dailyTasks.length - done,
      productivity: dailyTasks.length
        ? Math.round(done / dailyTasks.length * 100)
        : null
    };
  });

  const activeDays = chartData.filter(day => day.total > 0);

  const bestDay = [...activeDays].sort(
    (a, b) => b.productivity - a.productivity
  )[0];

  const lowestDay = [...activeDays].sort(
    (a, b) => a.productivity - b.productivity
  )[0];

  const highPriority = filtered.filter(
    task => task.priority === "High"
  );

  return {
    ...range,
    tasks: filtered,
    total,
    completed,
    pending,
    productivity,
    xp,
    chartData,
    bestDay,
    lowestDay,
    activeDays: activeDays.length,
    highPriorityTotal: highPriority.length,
    highPriorityCompleted: highPriority.filter(
      task => task.done
    ).length
  };
}

export function getPlanComparison(report) {
  try {
    const plans = JSON.parse(
      localStorage.getItem("levelup-weekly-plans")
    ) || {};

    const originalTasks = Object.values(plans)
      .flatMap(plan => plan.original || [])
      .filter(task =>
        task.date >= report.start &&
        task.date <= report.end
      );

    const uniqueTasks = [
      ...new Map(
        originalTasks.map(task => [task.id, task])
      ).values()
    ];

    const completed = uniqueTasks.filter(original =>
      report.tasks.some(
        task => task.id === original.id && task.done
      )
    ).length;

    return {
      planned: uniqueTasks.length,
      completed
    };
  } catch {
    return { planned: 0, completed: 0 };
  }
}

export function downloadReport(report, period) {
  const doc = new jsPDF();
  const plan = getPlanComparison(report);

  doc.setFillColor(85, 49, 166);
  doc.rect(0, 0, 210, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(25);
  doc.text("LevelUp", 14, 16);

  doc.setFontSize(12);
  doc.text(`${period} Productivity Report`, 14, 27);

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(11);

  doc.text(
    `Report Period: ${report.start} to ${report.end}`,
    14,
    48
  );

  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-IN")}`,
    14,
    56
  );

  autoTable(doc, {
    startY: 65,
    head: [["Performance Metric", "Result"]],
    body: [
      ["Total Tasks", report.total],
      ["Completed Tasks", report.completed],
      ["Pending Tasks", report.pending],
      ["Productivity", `${report.productivity}%`],
      ["Experience Points", `${report.xp} XP`],
      ["Active Days", report.activeDays],
      ["Best Day", report.bestDay?.date || "N/A"],
      ["Lowest Day", report.lowestDay?.date || "N/A"],
      ["Originally Planned Tasks", plan.planned],
      ["Original Tasks Completed", plan.completed]
    ],
    headStyles: {
      fillColor: [85, 49, 166]
    }
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 12,
    head: [
      ["Date", "Task", "Time", "Priority", "Status"]
    ],
    body: report.tasks.map(task => [
      task.date,
      task.title,
      task.time || "Anytime",
      task.priority || "Medium",
      task.done ? "Completed" : "Pending"
    ]),
    headStyles: {
      fillColor: [85, 49, 166]
    },
    styles: {
      fontSize: 9,
      overflow: "linebreak"
    }
  });

  const pages = doc.getNumberOfPages();

  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);

    doc.text(
      "LevelUp - Personal Productivity Tracker",
      14,
      288
    );

    doc.text(
      `${page} / ${pages}`,
      196,
      288,
      { align: "right" }
    );
  }

  doc.save(`LevelUp-${period}-${report.start}.pdf`);
}
