
import { useState, useEffect } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock
} from "lucide-react";

import {
  getWeekDates,
  formatDate,
  isSunday
} from "../utils/dateUtils";

import "../styles/WeeklyPlanner.css";

export default function WeeklyPlanner({ tasks, setTasks }) {

  const [weekOffset, setWeekOffset] = useState(
    isSunday() ? 1 : 0
  );

  const week = getWeekDates(weekOffset);

  const [selectedDay, setSelectedDay] = useState(
    isSunday() ? getWeekDates(1)[0].date : formatDate(new Date())
  );

  const [title, setTitle] = useState("");
  const [time, setTime] = useState("07:00");
  const [priority, setPriority] = useState("Medium");
  const [editingId, setEditingId] = useState(null);

  const [submissions, setSubmissions] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("levelup-weekly-plans")
      ) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "levelup-weekly-plans",
      JSON.stringify(submissions)
    );
  }, [submissions]);

  const weekKey = week[0].date;

  const weeklyTasks = tasks.filter(task =>
    week.some(day => day.date === task.date)
  );

  const dailyTasks = tasks
    .filter(task => task.date === selectedDay)
    .sort((a, b) =>
      (a.time || "").localeCompare(b.time || "")
    );

  const completed = weeklyTasks.filter(
    task => task.done
  ).length;

  const progress = weeklyTasks.length
    ? Math.round(completed / weeklyTasks.length * 100)
    : 0;

  const submission = submissions[weekKey];

  const submitted = Boolean(submission);

  function resetForm() {
    setTitle("");
    setTime("07:00");
    setPriority("Medium");
    setEditingId(null);
  }

  function changeWeek(amount) {
    const nextOffset = weekOffset + amount;

    setWeekOffset(nextOffset);
    setSelectedDay(getWeekDates(nextOffset)[0].date);

    resetForm();
  }

  function saveTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    if (editingId) {
      setTasks(previous =>
        previous.map(task =>
          task.id === editingId
            ? {
                ...task,
                title: title.trim(),
                time,
                priority,
                date: selectedDay
              }
            : task
        )
      );
    } else {
      setTasks(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          date: selectedDay,
          time,
          priority,
          done: false
        }
      ]);
    }

    resetForm();
  }

  function editTask(task) {
    setTitle(task.title);
    setTime(task.time || "07:00");
    setPriority(task.priority || "Medium");
    setEditingId(task.id);
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this scheduled task?")) {
      return;
    }

    setTasks(previous =>
      previous.filter(task => task.id !== id)
    );

    if (editingId === id) resetForm();
  }

  function toggleTask(id) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    );
  }

  function submitWeek() {
    if (!weeklyTasks.length) return;

    setSubmissions(previous => ({
      ...previous,
      [weekKey]: {
        original: previous[weekKey]?.original || weeklyTasks,
        latest: weeklyTasks,
        submittedAt: new Date().toISOString()
      }
    }));
  }

  return (
    <div className="weekly-planner">

      <div className="planner-heading">
        <div>
          <p className="eyebrow">PLAN YOUR SUCCESS</p>
          <h1>Weekly Planner</h1>
          <p>Organize your week. Achieve your goals.</p>
        </div>

        <span className={`plan-status ${submitted ? "submitted" : ""}`}>
          {submitted ? "Submitted" : "Draft"}
        </span>
      </div>

      <div className="planner-reminder">
        <CalendarDays size={25} />

        <div>
          <h3>Sunday Planning Ritual</h3>
          <p>Prepare your upcoming week every Sunday.</p>
        </div>
      </div>

      <div className="week-navigation">

        <button onClick={() => changeWeek(-1)}>
          <ChevronLeft />
        </button>

        <div>
          <h3>{week[0].label} - {week[6].label}</h3>
          <p>
            {weekOffset === 0
              ? "Current Week"
              : weekOffset === 1
                ? "Next Week"
                : "Weekly Schedule"}
          </p>
        </div>

        <button onClick={() => changeWeek(1)}>
          <ChevronRight />
        </button>

      </div>

      <div className="week-grid">

        {week.map(day => {

          const count = tasks.filter(
            task => task.date === day.date
          ).length;

          return (
            <button
              key={day.date}
              className={`day-card ${
                selectedDay === day.date ? "selected" : ""
              }`}
              onClick={() => {
                setSelectedDay(day.date);
                resetForm();
              }}
            >
              <span>{day.day.slice(0, 3)}</span>
              <h3>{day.label}</h3>
              <small>{count} Tasks</small>
            </button>
          );
        })}

      </div>

      <div className="planner-panel">

        <h2>
          {week.find(day => day.date === selectedDay)?.day}
          's Schedule
        </h2>

        <form className="planner-form" onSubmit={saveTask}>

          <div className="planner-field">
            <label>Task Name</label>

            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter your task"
              required
            />
          </div>

          <div className="planner-field">
            <label>Time</label>

            <input
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
              required
            />
          </div>

          <div className="planner-field">
            <label>Priority</label>

            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <button type="submit" className="planner-primary">
            <Plus size={18} />
            {editingId ? "Save Changes" : "Add Task"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}

        </form>

        {dailyTasks.length === 0 && (
          <p className="planner-empty">
            No tasks scheduled for this day.
          </p>
        )}

        {dailyTasks.map(task => (

          <div className="scheduled-task" key={task.id}>

            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task.id)}
              aria-label={`Complete ${task.title}`}
            />

            <div className="scheduled-time">
              <Clock size={16} />
              {task.time || "Anytime"}
            </div>

            <span className={`scheduled-title ${
              task.done ? "finished" : ""
            }`}>
              {task.title}
            </span>

            <span className={`priority ${
              (task.priority || "Medium").toLowerCase()
            }`}>
              {task.priority || "Medium"}
            </span>

            <button onClick={() => editTask(task)} aria-label="Edit task">
              <Pencil size={17} />
            </button>

            <button onClick={() => deleteTask(task.id)} aria-label="Delete task">
              <Trash2 size={17} />
            </button>

          </div>
        ))}

      </div>

      <div className="planner-panel">

        <h2>Weekly Overview</h2>

        <div className="weekly-summary">

          <div>
            <p>Planned Tasks</p>
            <h2>{weeklyTasks.length}</h2>
          </div>

          <div>
            <p>Completed Tasks</p>
            <h2>{completed}</h2>
          </div>

          <div>
            <p>Weekly Progress</p>
            <h2>{progress}%</h2>
          </div>

        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          className="submit-week"
          disabled={!weeklyTasks.length}
          onClick={submitWeek}
        >
          <CheckCircle2 size={20} />
          {submitted
            ? "Update Weekly Schedule"
            : "Submit Weekly Schedule"}
        </button>

        {submitted && (
          <p className="submission-message">
            Last submitted: {
              new Date(submission.submittedAt)
                .toLocaleString("en-IN")
            }
          </p>
        )}

      </div>

    </div>
  );
}
