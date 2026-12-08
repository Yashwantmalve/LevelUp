
import { useState } from "react";

import {
  Target,
  CheckCircle2,
  Zap,
  Trophy,
  Download,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  ClipboardList
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  calculateReport,
  downloadReport,
  getPlanComparison
} from "../utils/reportUtils";

import "../styles/Reports.css";

export default function Reports({ tasks }) {

  const [period, setPeriod] = useState("Weekly");
  const [offset, setOffset] = useState(0);

  const report = calculateReport(tasks, period, offset);

  const previous = calculateReport(
    tasks,
    period,
    offset - 1
  );

  const difference =
    report.productivity - previous.productivity;

  const plan = getPlanComparison(report);

  const pieData = [
    { name: "Completed", value: report.completed },
    { name: "Pending", value: report.pending }
  ];

  const colors = ["#8B5CF6", "#6473d9"];

  const stats = [
    {
      title: "Productivity",
      value: `${report.productivity}%`,
      icon: Target,
      color: "#A78BFA",
      description: "Task completion rate"
    },
    {
      title: "Completed Tasks",
      value: `${report.completed}/${report.total}`,
      icon: CheckCircle2,
      color: "#34d399",
      description: `${report.pending} tasks remaining`
    },
    {
      title: "XP Earned",
      value: `${report.xp} XP`,
      icon: Zap,
      color: "#FBBF24",
      description: "During selected period"
    },
    {
      title: "Best Performance",
      value: report.bestDay?.day || "N/A",
      icon: Trophy,
      color: "#FB923C",
      description: report.bestDay
        ? `${report.bestDay.productivity}% productivity`
        : "No recorded tasks"
    }
  ];

  function changePeriod(value) {
    setPeriod(value);
    setOffset(0);
  }

  return (
    <div className="reports-page">

      <div className="reports-header">

        <div>
          <p className="eyebrow">TRACK YOUR GROWTH</p>

          <h1>Productivity Analytics</h1>

          <p>
            Understand your performance and improve every day.
          </p>
        </div>

        <button
          className="download-report"
          onClick={() => downloadReport(report, period)}
        >
          <Download size={19} />
          Download PDF
        </button>

      </div>

      <div className="report-filters">

        <div className="period-tabs">

          {["Daily", "Weekly", "Monthly"].map(item => (
            <button
              key={item}
              className={period === item ? "active" : ""}
              onClick={() => changePeriod(item)}
            >
              {item}
            </button>
          ))}

        </div>

        <div className="report-navigation">

          <button
            onClick={() => setOffset(offset - 1)}
            aria-label="Previous period"
          >
            <ChevronLeft size={20} />
          </button>

          <span>
            <CalendarDays size={17} />
            {report.start} — {report.end}
          </span>

          <button
            disabled={offset >= 0}
            onClick={() => setOffset(offset + 1)}
            aria-label="Next period"
          >
            <ChevronRight size={20} />
          </button>

        </div>

      </div>

      <div className="report-stats">

        {stats.map(({ title, value, icon: Icon, color, description }) => (
          <div className="report-stat" key={title}>

            <Icon size={26} style={{ color }} />

            <p>{title}</p>

            <h2>{value}</h2>

            <small>{description}</small>

          </div>
        ))}

      </div>

      <div className="comparison-banner">

        {difference >= 0
          ? <TrendingUp size={28} />
          : <TrendingDown size={28} />
        }

        <div>
          <h3>Performance Comparison</h3>

          <p>
            {previous.total === 0
              ? "No tasks recorded in the previous period."
              : `${Math.abs(difference)} percentage points ${
                  difference >= 0 ? "higher" : "lower"
                } than the previous period.`
            }
          </p>
        </div>

      </div>

      <div className="report-charts">

        <div className="report-panel">

          <h2>{period} Productivity Trend</h2>

          <p>Task completion percentage by day</p>

          <div className="chart-container">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={report.chartData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  stroke="#9398af"
                  fontSize={11}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#9398af"
                  tickFormatter={value => `${value}%`}
                />

                <Tooltip
                  contentStyle={{
                    background: "#1B2038",
                    border: "1px solid #334155",
                    borderRadius: "10px",
                    color: "#ffffff"
                  }}
                  formatter={value => [
                    `${value}%`,
                    "Productivity"
                  ]}
                />

                <Bar
                  dataKey="productivity"
                  fill="#8B5CF6"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className="report-panel">

          <h2>Task Distribution</h2>

          <p>Completed versus pending tasks</p>

          <div className="chart-container">

            {report.total > 0 ? (

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={colors[index]}
                        stroke="none"
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      background: "#1B2038",
                      border: "1px solid #334155",
                      borderRadius: "10px"
                    }}
                    itemStyle={{ color: "#ffffff" }}
                  />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            ) : (

              <div className="report-empty">
                No tasks recorded for this period.
              </div>

            )}

          </div>

        </div>

      </div>

      <div className="report-panel">

        <h2>Planned vs Actual Performance</h2>

        <p>Based on your original submitted weekly schedules.</p>

        <div className="plan-comparison">

          <div>
            <ClipboardList color="#A78BFA" />
            <p>Originally Planned</p>
            <h2>{plan.planned}</h2>
          </div>

          <div>
            <CheckCircle2 color="#34d399" />
            <p>Original Tasks Completed</p>
            <h2>{plan.completed}</h2>
          </div>

          <div>
            <Target color="#FBBF24" />
            <p>Plan Completion</p>
            <h2>
              {plan.planned
                ? Math.round(plan.completed / plan.planned * 100)
                : 0}%
            </h2>
          </div>

        </div>

      </div>

      <div className="report-panel">

        <h2>Performance Insights</h2>

        <div className="insight-list">

          <div className="insight-item">
            <Trophy color="#FBBF24" />

            <div>
              <h3>Best Productive Day</h3>
              <p>
                {report.bestDay
                  ? `${report.bestDay.date} — ${report.bestDay.productivity}% productivity`
                  : "Not enough data yet."
                }
              </p>
            </div>
          </div>

          <div className="insight-item">
            <Target color="#A78BFA" />

            <div>
              <h3>Improvement Opportunity</h3>
              <p>
                {report.lowestDay
                  ? `${report.lowestDay.date} recorded ${report.lowestDay.productivity}% productivity.`
                  : "Start adding tasks to track your progress."
                }
              </p>
            </div>
          </div>

          <div className="insight-item">
            <CheckCircle2 color="#34d399" />

            <div>
              <h3>High Priority Tasks</h3>
              <p>
                {report.highPriorityCompleted} of{" "}
                {report.highPriorityTotal} high-priority tasks completed.
              </p>
            </div>
          </div>

          <div className="insight-item">
            <CalendarDays color="#60a5fa" />

            <div>
              <h3>Active Days</h3>
              <p>
                Tasks recorded on {report.activeDays} days
                during this period.
              </p>
            </div>
          </div>

        </div>

      </div>

      <div className="report-panel">

        <h2>Detailed Task Report</h2>

        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Task</th>
                <th>Time</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {report.tasks.map(task => (
                <tr key={task.id}>

                  <td>{task.date}</td>
                  <td>{task.title}</td>
                  <td>{task.time || "Anytime"}</td>
                  <td>{task.priority || "Medium"}</td>

                  <td>
                    <span className={
                      task.done
                        ? "report-completed"
                        : "report-pending"
                    }>
                      {task.done ? "Completed" : "Pending"}
                    </span>
                  </td>

                </tr>
              ))}

              {report.tasks.length === 0 && (
                <tr>
                  <td colSpan={5} className="report-empty">
                    No tasks found for this period.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}
