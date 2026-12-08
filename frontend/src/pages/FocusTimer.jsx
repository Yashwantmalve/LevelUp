
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Target,
  Flame,
  CheckCircle2,
  Coffee,
  History,
  X,
  Zap
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

import {
  TIMER_MODES,
  formatTimer,
  formatFocusTime,
  getFocusStats
} from "../utils/focusUtils";

import "../styles/FocusTimer.css";

export default function FocusTimer({
  tasks = [],
  focus
}) {
  const {
    timer,
    remaining,
    progress,
    history,
    message,
    start,
    pause,
    reset,
    changeMode,
    setDuration,
    updateSession,
    dismissMessage
  } = focus;

  const stats = getFocusStats(history);

  const pendingTasks = tasks.filter(
    task => !task.done
  );

  const radius = 110;
  const circumference = 2 * Math.PI * radius;

  const sessionLocked = Boolean(timer.startedAt);

  return (
    <div className="focus-page">

      {/* HEADER */}

      <header className="focus-header">

        <div>
          <p className="eyebrow">STAY FOCUSED</p>

          <h1>Focus Timer</h1>

          <p>
            Focus on your goals, one session at a time.
          </p>
        </div>

        <Timer size={42} color="#A78BFA" />

      </header>

      {/* COMPLETION MESSAGE */}

      {message && (
        <div className="focus-notification" role="status">

          <CheckCircle2 size={23} />

          <span>{message}</span>

          <button
            onClick={dismissMessage}
            aria-label="Dismiss message"
          >
            <X size={19} />
          </button>

        </div>
      )}

      {/* STATISTICS */}

      <section className="focus-stats">

        <div className="focus-stat">
          <Clock color="#A78BFA" size={26} />
          <p>Today's Focus</p>
          <h2>{formatFocusTime(stats.todayMinutes)}</h2>
        </div>

        <div className="focus-stat">
          <Target color="#34d399" size={26} />
          <p>Today's Sessions</p>
          <h2>{stats.todaySessions}</h2>
        </div>

        <div className="focus-stat">
          <Flame color="#FB923C" size={26} />
          <p>Focus Streak</p>
          <h2>{stats.streak} Days</h2>
        </div>

        <div className="focus-stat">
          <Zap color="#FBBF24" size={26} />
          <p>Total Focus</p>
          <h2>{formatFocusTime(stats.totalMinutes)}</h2>
        </div>

      </section>

      {/* TIMER AND SESSION DETAILS */}

      <section className="focus-main-grid">

        <div className="focus-card focus-timer-card">

          <div className="focus-modes">

            {Object.entries(TIMER_MODES).map(
              ([key, mode]) => (

                <button
                  key={key}
                  className={
                    timer.mode === key ? "active" : ""
                  }
                  onClick={() => changeMode(key)}
                >
                  {mode.label}
                </button>

              )
            )}

          </div>

          <div className="focus-clock">

            <svg viewBox="0 0 260 260">

              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#334155"
                strokeWidth="9"
              />

              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke={
                  timer.mode === "focus"
                    ? "var(--levelup-accent, #8B5CF6)"
                    : "#34d399"
                }
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={
                  circumference *
                  (1 - progress / 100)
                }
                transform="rotate(-90 130 130)"
                className="focus-ring"
              />

            </svg>

            <div className="focus-clock-content">

              <p>{TIMER_MODES[timer.mode].label}</p>

              <h2>{formatTimer(remaining)}</h2>

              <span>
                {timer.running
                  ? "Session in progress"
                  : remaining === 0
                    ? "Session completed"
                    : timer.startedAt
                      ? "Paused"
                      : "Ready to begin"}
              </span>

            </div>

          </div>

          <div className="focus-controls">

            {timer.running ? (

              <button
                className="focus-primary"
                onClick={pause}
              >
                <Pause size={20} />
                Pause
              </button>

            ) : (

              <button
                className="focus-primary"
                onClick={remaining === 0 ? reset : start}
              >
                {remaining === 0
                  ? <RotateCcw size={20} />
                  : <Play size={20} />}

                {remaining === 0
                  ? "New Session"
                  : timer.startedAt
                    ? "Resume"
                    : "Start Session"}
              </button>

            )}

            <button
              className="focus-reset"
              onClick={reset}
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw size={21} />
            </button>

          </div>

          <p className="focus-timer-tip">
            {timer.mode === "focus"
              ? "Eliminate distractions and focus on one task."
              : "Relax, stretch and recharge your energy."}
          </p>

        </div>

        {/* SESSION CONFIGURATION */}

        <div className="focus-card">

          <h2>Session Details</h2>

          <p className="focus-muted">
            Plan what you want to accomplish.
          </p>

          <label className="focus-field">
            Session Title

            <input
              value={timer.title}
              disabled={sessionLocked}
              placeholder="e.g. Java Programming"
              onChange={event =>
                updateSession({
                  title: event.target.value
                })
              }
            />

          </label>

          <label className="focus-field">
            Link a Task (Optional)

            <select
              value={timer.taskId}
              disabled={sessionLocked}
              onChange={event => {
                const selected = tasks.find(
                  task => task.id === event.target.value
                );

                updateSession({
                  taskId: event.target.value,
                  title: selected
                    ? selected.title
                    : timer.title,
                  category:
                    selected?.category || timer.category
                });
              }}
            >

              <option value="">
                No linked task
              </option>

              {timer.taskId &&
                !pendingTasks.some(
                  task => task.id === timer.taskId
                ) && (
                  <option value={timer.taskId}>
                    Previously linked task
                  </option>
                )}

              {pendingTasks.map(task => (
                <option
                  key={task.id}
                  value={task.id}
                >
                  {task.title}
                </option>
              ))}

            </select>

          </label>

          <label className="focus-field">
            Category

            <select
              value={timer.category}
              disabled={sessionLocked}
              onChange={event =>
                updateSession({
                  category: event.target.value
                })
              }
            >

              {[
                "Study",
                "Work",
                "Health",
                "Personal",
                "Other"
              ].map(category => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}

            </select>

          </label>

          <label className="focus-field">
            Duration (Minutes)

            <input
              type="number"
              min="1"
              max="180"
              value={timer.duration / 60}
              disabled={sessionLocked}
              onChange={event =>
                setDuration(event.target.value)
              }
            />

          </label>

          <div className="focus-duration-options">

            {[15, 25, 45, 60, 90].map(minutes => (
              <button
                key={minutes}
                disabled={sessionLocked}
                className={
                  timer.duration / 60 === minutes
                    ? "active"
                    : ""
                }
                onClick={() => setDuration(minutes)}
              >
                {minutes}m
              </button>
            ))}

          </div>

          <div className="focus-info">

            <Coffee size={23} />

            <p>
              Take regular breaks between focus sessions
              to maintain your concentration.
            </p>

          </div>

        </div>

      </section>

      {/* WEEKLY FOCUS CHART */}

      <section className="focus-card">

        <div className="focus-section-heading">

          <div>
            <h2>Weekly Focus Activity</h2>

            <p className="focus-muted">
              Focus minutes completed this week.
            </p>
          </div>

          <span className="focus-week-total">
            {formatFocusTime(stats.weeklyMinutes)}
          </span>

        </div>

        <div className="focus-chart">

          <ResponsiveContainer width="100%" height={260}>

            <BarChart data={stats.weeklyActivity}>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                stroke="#9398af"
              />

              <YAxis
                stroke="#9398af"
                allowDecimals={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#1B2038",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#ffffff"
                }}
                formatter={value => [
                  `${value} min`,
                  "Focus"
                ]}
              />

              <Bar
                dataKey="minutes"
                fill="#8B5CF6"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </section>

      {/* SESSION HISTORY */}

      <section className="focus-card">

        <div className="focus-section-heading">

          <div>
            <h2>Focus Session History</h2>

            <p className="focus-muted">
              {stats.totalSessions} completed sessions
            </p>
          </div>

          <History size={25} color="#A78BFA" />

        </div>

        {history.length === 0 ? (

          <div className="focus-empty">

            <Timer size={42} />

            <h3>No focus sessions yet</h3>

            <p>
              Complete your first session to start
              building your focus history.
            </p>

          </div>

        ) : (

          <div className="focus-table-wrapper">

            <table className="focus-table">

              <thead>
                <tr>
                  <th>Session</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {history.map(session => (

                  <tr key={session.id}>

                    <td>{session.title}</td>

                    <td>{session.category}</td>

                    <td>{session.date}</td>

                    <td>{session.minutes} min</td>

                    <td>
                      <span className="focus-completed">
                        Completed
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      <footer className="focus-footer">
        LevelUp · Small sessions. Big results.
      </footer>

    </div>
  );
}
