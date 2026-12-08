
import { useEffect, useState } from "react";

import {
  Target,
  Flame,
  Plus,
  CheckCircle2,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Activity,
  BookOpen,
  Dumbbell,
  Briefcase,
  Heart,
  User,
  Star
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

import { formatDate } from "../utils/dateUtils";

import {
  HABIT_CATEGORIES,
  WEEKDAYS,
  loadHabits,
  saveHabits,
  isHabitScheduled,
  getHabitStreak,
  getLongestStreak,
  getHabitStats,
  getWeekActivity,
  getMonthActivity
} from "../utils/habitUtils";

import "../styles/HabitTracker.css";

const CATEGORY_ICONS = {
  Study: BookOpen,
  Work: Briefcase,
  Health: Heart,
  Fitness: Dumbbell,
  Personal: User,
  Other: Star
};

const CATEGORY_COLORS = {
  Study: "#A78BFA",
  Work: "#60a5fa",
  Health: "#34d399",
  Fitness: "#FB923C",
  Personal: "#f472b6",
  Other: "#FBBF24"
};

const emptyForm = () => ({
  name: "",
  target: "",
  category: "Study",
  days: [0, 1, 2, 3, 4, 5, 6]
});

export default function HabitTracker() {
  const [habits, setHabits] = useState(loadHabits);

  const [showModal, setShowModal] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);

  const [form, setForm] = useState(emptyForm);

  const [filter, setFilter] = useState("All");

  const [monthOffset, setMonthOffset] =
    useState(0);

  const [error, setError] = useState("");

  const today = formatDate(new Date());

  const stats = getHabitStats(habits);

  const weeklyActivity =
    getWeekActivity(habits);

  const monthlyActivity =
    getMonthActivity(habits, monthOffset);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm());
    setError("");
    setShowModal(true);
  }

  function openEditModal(habit) {
    setEditingId(habit.id);

    setForm({
      name: habit.name,
      target: habit.target,
      category: habit.category,
      days: [...habit.days]
    });

    setError("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setError("");
  }

  function toggleWeekday(day) {
    setForm(previous => ({
      ...previous,
      days: previous.days.includes(day)
        ? previous.days.filter(
            item => item !== day
          )
        : [...previous.days, day]
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a habit name.");
      return;
    }

    if (form.days.length === 0) {
      setError(
        "Please select at least one weekday."
      );
      return;
    }

    const details = {
      name: form.name.trim(),
      target: form.target.trim() || "Daily",
      category: form.category,
      days: [...form.days]
    };

    if (editingId) {
      setHabits(previous =>
        previous.map(habit =>
          habit.id === editingId
            ? { ...habit, ...details }
            : habit
        )
      );
    } else {
      const newHabit = {
        id: crypto.randomUUID(),
        ...details,
        createdAt: today,
        completedDates: []
      };

      setHabits(previous => [
        ...previous,
        newHabit
      ]);
    }

    closeModal();
  }

  function toggleHabit(id) {
    setHabits(previous =>
      previous.map(habit => {
        if (habit.id !== id) return habit;

        if (
          !isHabitScheduled(habit, new Date())
        ) {
          return habit;
        }

        const completed =
          habit.completedDates.includes(today);

        return {
          ...habit,
          completedDates: completed
            ? habit.completedDates.filter(
                date => date !== today
              )
            : [...habit.completedDates, today]
        };
      })
    );
  }

  function deleteHabit(id) {
    const confirmed = window.confirm(
      "Delete this habit and its completion history?"
    );

    if (!confirmed) return;

    setHabits(previous =>
      previous.filter(habit => habit.id !== id)
    );
  }

  const visibleHabits = habits.filter(habit => {
    const scheduled = isHabitScheduled(
      habit,
      new Date()
    );

    const completed =
      habit.completedDates.includes(today);

    if (filter === "Completed") {
      return scheduled && completed;
    }

    if (filter === "Pending") {
      return scheduled && !completed;
    }

    if (filter === "Today") {
      return scheduled;
    }

    return true;
  });

  function getHeatmapColor(day) {
    if (day.future || day.total === 0) {
      return "#292d43";
    }

    if (day.percentage === 0) return "#292d43";
    if (day.percentage <= 25) return "#4c1d95";
    if (day.percentage <= 50) return "#6d28d9";
    if (day.percentage < 100) return "#8B5CF6";

    return "#34d399";
  }

  return (
    <div className="habit-page">

      {/* HEADER */}

      <header className="habit-header">

        <div>
          <p className="eyebrow">
            BUILD BETTER HABITS
          </p>

          <h1>Habit Tracker</h1>

          <p>
            Small daily actions.
            Extraordinary results.
          </p>
        </div>

        <button
          className="habit-primary"
          onClick={openAddModal}
        >
          <Plus size={20} />
          Add Habit
        </button>

      </header>

      {/* STATISTICS */}

      <section className="habit-stats">

        <div className="habit-stat">

          <Target size={27} color="#A78BFA" />

          <p>Daily Progress</p>

          <h2>{stats.percentage}%</h2>

          <small>Today's completion rate</small>

        </div>

        <div className="habit-stat">

          <CheckCircle2
            size={27}
            color="#34d399"
          />

          <p>Completed Today</p>

          <h2>
            {stats.completed}/{stats.total}
          </h2>

          <small>Daily habits completed</small>

        </div>

        <div className="habit-stat">

          <Flame size={27} color="#FB923C" />

          <p>Best Streak</p>

          <h2>{stats.bestStreak} Days</h2>

          <small>Your personal record</small>

        </div>

        <div className="habit-stat">

          <Activity size={27} color="#60a5fa" />

          <p>Total Habits</p>

          <h2>{stats.totalHabits}</h2>

          <small>
            {stats.totalCompletions} completions
          </small>

        </div>

      </section>

      {/* DAILY HABITS */}

      <section className="habit-card">

        <div className="habit-section-heading">

          <div>
            <h2>My Habits</h2>

            <p className="habit-muted">
              Stay consistent and track your progress.
            </p>
          </div>

          <span className="habit-progress-label">
            {stats.completed}/{stats.total} Done
          </span>

        </div>

        <div className="habit-progress">

          <div
            style={{
              width: `${stats.percentage}%`
            }}
          />

        </div>

        <div className="habit-filters">

          {[
            "All",
            "Today",
            "Completed",
            "Pending"
          ].map(item => (

            <button
              key={item}
              className={
                filter === item ? "active" : ""
              }
              onClick={() => setFilter(item)}
            >
              {item}
            </button>

          ))}

        </div>

        {visibleHabits.length === 0 ? (

          <div className="habit-empty">

            <Target size={45} />

            <h3>
              {habits.length === 0
                ? "Start building better habits"
                : "No matching habits"}
            </h3>

            <p>
              {habits.length === 0
                ? "Create your first habit and begin your journey."
                : "Try selecting a different filter."}
            </p>

            {habits.length === 0 && (

              <button
                className="habit-primary"
                onClick={openAddModal}
              >
                <Plus size={18} />
                Create First Habit
              </button>

            )}

          </div>

        ) : (

          <div className="habit-list">

            {visibleHabits.map(habit => {
              const Icon =
                CATEGORY_ICONS[habit.category] ||
                Star;

              const color =
                CATEGORY_COLORS[habit.category] ||
                "#A78BFA";

              const completed =
                habit.completedDates.includes(today);

              const scheduled =
                isHabitScheduled(
                  habit,
                  new Date()
                );

              const streak =
                getHabitStreak(habit);

              return (

                <article
                  key={habit.id}
                  className={`habit-row ${
                    completed && scheduled
                      ? "completed"
                      : ""
                  }`}
                >

                  <div
                    className="habit-icon"
                    style={{
                      color,
                      background: `${color}20`
                    }}
                  >
                    <Icon size={25} />
                  </div>

                  <div className="habit-details">

                    <h3>{habit.name}</h3>

                    <p>
                      {habit.category}
                      {" · "}
                      {habit.target}
                    </p>

                    <div className="habit-row-meta">

                      <span className="habit-streak">
                        <Flame size={15} />
                        {streak} day streak
                      </span>

                      <span className="habit-schedule">
                        {habit.days.length === 7
                          ? "Every day"
                          : WEEKDAYS.filter(day =>
                              habit.days.includes(
                                day.id
                              )
                            )
                              .map(day => day.label)
                              .join(", ")}
                      </span>

                    </div>

                  </div>

                  <div className="habit-actions">

                    <button
                      className={`habit-check ${
                        completed && scheduled
                          ? "checked"
                          : ""
                      }`}
                      disabled={!scheduled}
                      onClick={() =>
                        toggleHabit(habit.id)
                      }
                      aria-label={
                        completed
                          ? "Mark incomplete"
                          : "Mark completed"
                      }
                      aria-pressed={
                        completed && scheduled
                      }
                      title={
                        !scheduled
                          ? "Not scheduled today"
                          : completed
                            ? "Mark incomplete"
                            : "Mark completed"
                      }
                    >
                      <CheckCircle2 size={23} />
                    </button>

                    <button
                      className="habit-edit"
                      onClick={() =>
                        openEditModal(habit)
                      }
                      title="Edit habit"
                      aria-label="Edit habit"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="habit-delete"
                      onClick={() =>
                        deleteHabit(habit.id)
                      }
                      title="Delete habit"
                      aria-label="Delete habit"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </article>

              );
            })}

          </div>

        )}

      </section>

      {/* WEEKLY PERFORMANCE */}

      <section className="habit-card">

        <div className="habit-section-heading">

          <div>

            <h2>Weekly Performance</h2>

            <p className="habit-muted">
              Your daily habit completion rate.
            </p>

          </div>

          <Activity size={26} color="#A78BFA" />

        </div>

        <div className="habit-chart">

          <ResponsiveContainer
            width="100%"
            height={260}
          >

            <BarChart data={weeklyActivity}>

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
                domain={[0, 100]}
                tickFormatter={value =>
                  `${value}%`
                }
                stroke="#9398af"
              />

              <Tooltip
                contentStyle={{
                  background: "#1B2038",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#ffffff"
                }}
                formatter={value => [
                  `${value}%`,
                  "Completion"
                ]}
              />

              <Bar
                dataKey="percentage"
                fill="#8B5CF6"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </section>

      {/* MONTHLY CONSISTENCY */}

      <section className="habit-card">

        <div className="habit-section-heading">

          <div>
            <h2>Monthly Consistency</h2>

            <p className="habit-muted">
              Visualize your habit completion history.
            </p>
          </div>

          <CalendarDays
            size={26}
            color="#A78BFA"
          />

        </div>

        <div className="habit-month-navigation">

          <button
            onClick={() =>
              setMonthOffset(value => value - 1)
            }
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>

          <h3>{monthlyActivity.label}</h3>

          <button
            disabled={monthOffset >= 0}
            onClick={() =>
              setMonthOffset(value => value + 1)
            }
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>

        </div>

        <div className="habit-calendar">

          {WEEKDAYS.map(day => (

            <div
              key={day.id}
              className="habit-calendar-heading"
            >
              {day.label}
            </div>

          ))}

          {Array.from({
            length: monthlyActivity.startOffset
          }).map((_, index) => (

            <div key={`empty-${index}`} />

          ))}

          {monthlyActivity.days.map(day => (

            <div
              key={day.date}
              className={`habit-calendar-day ${
                day.date === today
                  ? "today"
                  : ""
              }`}
              style={{
                background: getHeatmapColor(day),
                opacity: day.future ? 0.35 : 1
              }}
              title={
                day.future
                  ? `${day.date}: Upcoming`
                  : `${day.date}: ${day.completed}/${day.total} completed`
              }
            >

              <span>{day.day}</span>

              <small>
                {day.future || day.total === 0
                  ? "—"
                  : `${day.completed}/${day.total}`}
              </small>

            </div>

          ))}

        </div>

        <div className="habit-legend">

          <span>Less</span>

          {[
            "#292d43",
            "#4c1d95",
            "#6d28d9",
            "#8B5CF6",
            "#34d399"
          ].map(color => (

            <div
              key={color}
              style={{ background: color }}
            />

          ))}

          <span>More</span>

        </div>

        <div className="habit-month-summary">

          <div>
            <p>Monthly Completion</p>
            <h2>{monthlyActivity.percentage}%</h2>
          </div>

          <div>
            <p>Completed Habits</p>

            <h2>
              {monthlyActivity.completed}/
              {monthlyActivity.total}
            </h2>
          </div>

        </div>

      </section>

      {/* HABIT RECORDS */}

      <section className="habit-card">

        <div className="habit-section-heading">

          <div>

            <h2>Habit Records</h2>

            <p className="habit-muted">
              Your lifetime habit performance.
            </p>

          </div>

          <Flame size={26} color="#FB923C" />

        </div>

        {habits.length === 0 ? (

          <p className="habit-muted">
            No habit records available yet.
          </p>

        ) : (

          <div className="habit-table-wrapper">

            <table className="habit-table">

              <thead>
                <tr>
                  <th>Habit</th>
                  <th>Current Streak</th>
                  <th>Longest Streak</th>
                  <th>Total Completions</th>
                </tr>
              </thead>

              <tbody>

                {habits.map(habit => (

                  <tr key={habit.id}>

                    <td>{habit.name}</td>

                    <td>
                      {getHabitStreak(habit)} Days
                    </td>

                    <td>
                      {getLongestStreak(habit)} Days
                    </td>

                    <td>
                      {habit.completedDates.length}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div className="habit-modal-overlay">

          <div
            className="habit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="habit-modal-title"
          >

            <div className="habit-modal-header">

              <h2 id="habit-modal-title">
                {editingId
                  ? "Edit Habit"
                  : "Create New Habit"}
              </h2>

              <button
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={23} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label className="habit-field">

                Habit Name

                <input
                  autoFocus
                  required
                  maxLength={100}
                  placeholder="e.g. Java Practice"
                  value={form.name}
                  onChange={event =>
                    setForm(previous => ({
                      ...previous,
                      name: event.target.value
                    }))
                  }
                />

              </label>

              <label className="habit-field">

                Daily Target

                <input
                  maxLength={100}
                  placeholder="e.g. 2 hours"
                  value={form.target}
                  onChange={event =>
                    setForm(previous => ({
                      ...previous,
                      target: event.target.value
                    }))
                  }
                />

              </label>

              <label className="habit-field">

                Category

                <select
                  value={form.category}
                  onChange={event =>
                    setForm(previous => ({
                      ...previous,
                      category: event.target.value
                    }))
                  }
                >

                  {HABIT_CATEGORIES.map(
                    category => (

                      <option
                        key={category}
                        value={category}
                      >
                        {category}
                      </option>

                    )
                  )}

                </select>

              </label>

              <div className="habit-field">

                <span>Repeat On</span>

                <div className="habit-weekdays">

                  {WEEKDAYS.map(day => (

                    <button
                      key={day.id}
                      type="button"
                      className={
                        form.days.includes(day.id)
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        toggleWeekday(day.id)
                      }
                      aria-pressed={
                        form.days.includes(day.id)
                      }
                    >
                      {day.label}
                    </button>

                  ))}

                </div>

              </div>

              {error && (

                <p
                  className="habit-error"
                  role="alert"
                >
                  {error}
                </p>

              )}

              <div className="habit-modal-footer">

                <button
                  type="button"
                  className="habit-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="habit-primary"
                >
                  {editingId
                    ? "Save Changes"
                    : "Create Habit"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      <footer className="habit-footer">
        LevelUp · Consistency creates success.
      </footer>

    </div>
  );
}
