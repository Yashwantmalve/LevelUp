
import { useState, useEffect } from "react";

import Notifications from "./pages/Notifications";
import useNotifications from "./hooks/useNotifications";

import FocusTimer from "./pages/FocusTimer";
import useFocusTimer from "./hooks/useFocusTimer";

import WeeklyPlanner from "./pages/WeeklyPlanner";
import Reports from "./pages/Reports";
import Achievements from "./pages/Achievements";
import MyTasks from "./pages/MyTasks";
import HabitTracker from "./pages/HabitTracker";
import SettingsPage from "./pages/Settings";

import { formatDate } from "./utils/dateUtils";

import {
  loadSettings,
  applySettings
} from "./utils/settingsUtils";

import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  BarChart3,
  Trophy,
  Settings,
  Zap,
  Target,
  CheckCircle2,
  Plus,
  Trash2,
  Flame,
  Timer,
  Activity,
  Bell,
  Menu,
  X
} from "lucide-react";

import "./App.css";
import "./premium.css";
import "./responsive.css";

function App() {

  // PAGE STATE

  const [activePage, setActivePage] =
    useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = event => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // TASK STATE

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("levelup-tasks")
      );

      return Array.isArray(saved) ? saved : [];

    } catch {
      return [];
    }
  });

  const [newTask, setNewTask] = useState("");

  // FOCUS TIMER ENGINE

  const focus = useFocusTimer();

  // NOTIFICATION ENGINE
  // Initialize only after tasks state.

  const notificationCenter =
    useNotifications(tasks);

  // APPLY SAVED SETTINGS

  useEffect(() => {
    applySettings(loadSettings());
  }, []);

  // SAVE TASKS

  useEffect(() => {
    localStorage.setItem(
      "levelup-tasks",
      JSON.stringify(tasks)
    );
  }, [tasks]);

  // DASHBOARD STATISTICS

  const today = formatDate(new Date());

  const todayTasks = tasks.filter(
    task => task.date === today
  );

  const completed = todayTasks.filter(
    task => task.done
  ).length;

  const productivity = todayTasks.length
    ? Math.round(
        (completed / todayTasks.length) * 100
      )
    : 0;

  const xp = tasks.filter(
    task => task.done
  ).length * 20;

  const level = Math.floor(xp / 200) + 1;
  const quotes = [
    "Progress is built one small win at a time.",
    "Show up for the person you're becoming.",
    "A little progress today adds up to a lot tomorrow.",
    "Your next level begins with your next step."
  ];
  const quote = quotes[Math.floor(Date.now() / 86400000) % quotes.length];

  // ADD TASK

  function addTask(e) {
    e.preventDefault();

    if (!newTask.trim()) return;

    setTasks(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        title: newTask.trim(),
        done: false,
        date: today,
        time: "",
        priority: "Medium"
      }
    ]);

    setNewTask("");
  }

  // COMPLETE / UNCOMPLETE TASK

  function toggleTask(id) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    );
  }

  // DELETE TASK

  function deleteTask(id) {
    if (
      !window.confirm("Delete this task?")
    ) {
      return;
    }

    setTasks(previous =>
      previous.filter(task => task.id !== id)
    );
  }

  // SIDEBAR MENU

  const menu = [
    {
      name: "Dashboard",
      icon: LayoutDashboard
    },
    {
      name: "My Tasks",
      icon: ListTodo
    },
    {
      name: "Weekly Planner",
      icon: CalendarDays
    },
    {
      name: "Reports",
      icon: BarChart3
    },
    {
      name: "Achievements",
      icon: Trophy
    },
    {
      name: "Focus Timer",
      icon: Timer
    },
    {
      name: "Habit Tracker",
      icon: Activity
    },
    {
      name: "Notifications",
      icon: Bell
    },
    {
      name: "Settings",
      icon: Settings
    }
  ];

  return (
    <div className="app">

      <header className="mobile-header">
        <div className="logo"><Zap size={26} /><h2>LevelUp</h2></div>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>
      {menuOpen && <button className="menu-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      {/* SIDEBAR */}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>

        {/* LOGO */}

        <div className="logo">

          <Zap size={30} />

          <h2>LevelUp</h2>

        </div>

        <p className="tagline">
          Become better every day.
        </p>

        {/* NAVIGATION */}

        <nav id="main-navigation" aria-label="Main navigation">

          {menu.map(({ name, icon: Icon }) => (

            <button
              key={name}
              className={`nav-item ${
                activePage === name
                  ? "active"
                  : ""
              }`}
              onClick={() => { setActivePage(name); setMenuOpen(false); }}
              aria-current={activePage === name ? "page" : undefined}
            >

              <Icon size={20} />

              {name}

              {/* UNREAD NOTIFICATION COUNT */}

              {name === "Notifications" &&
                notificationCenter.unreadCount > 0 && (

                  <span className="nav-notification-count">

                    {notificationCenter.unreadCount > 99
                      ? "99+"
                      : notificationCenter.unreadCount}

                  </span>

                )}

            </button>

          ))}

        </nav>

        {/* SIDEBAR LEVEL PROGRESS */}

        <div className="sidebar-level">

          <Trophy size={25} />

          <h3 key={level} className="level-number">Level {level}</h3>

          <p>{xp} Total XP</p>

          <div className="progress-track">

            <div
              className="progress-fill"
              style={{
                width: `${(xp % 200) / 2}%`
              }}
            />

          </div>

          <small>
            {200 - (xp % 200)} XP to next level
          </small>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* WEEKLY PLANNER */}

        {activePage === "Weekly Planner" ? (

          <WeeklyPlanner
            tasks={tasks}
            setTasks={setTasks}
          />

        /* REPORTS */

        ) : activePage === "Reports" ? (

          <Reports
            tasks={tasks}
          />

        /* ACHIEVEMENTS */

        ) : activePage === "Achievements" ? (

          <Achievements
            tasks={tasks}
          />

        /* MY TASKS */

        ) : activePage === "My Tasks" ? (

          <MyTasks
            tasks={tasks}
            setTasks={setTasks}
          />

        /* SETTINGS */

        ) : activePage === "Settings" ? (

          <SettingsPage
            tasks={tasks}
          />

        /* FOCUS TIMER */

        ) : activePage === "Focus Timer" ? (

          <FocusTimer
            tasks={tasks}
            focus={focus}
          />

        /* HABIT TRACKER */

        ) : activePage === "Habit Tracker" ? (

          <HabitTracker />

        /* NOTIFICATIONS */

        ) : activePage === "Notifications" ? (

          <Notifications
            notificationCenter={notificationCenter}
            onNavigate={setActivePage}
          />

        /* DASHBOARD */

        ) : (

          <>

            {/* DASHBOARD HEADER */}

            <header className="header">

              <div>

                <p className="eyebrow">
                  YOUR PERSONAL WORKSPACE
                </p>

                <h1>
                  Welcome back! 👋
                </h1>

                <p>
                  Small steps today.
                  Big results tomorrow.
                </p>

              </div>

              <div className="date-box">

                <CalendarDays size={19} />

                {new Date().toLocaleDateString(
                  "en-IN",
                  {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  }
                )}

              </div>

            </header>

            {/* HERO SECTION */}

            <section className="hero">

              <div>

                <p>DAILY MISSION</p>

                <h2>
                  Make today count.
                </h2>

                <span>
                  {quote}
                </span>

              </div>

              <Flame size={75} />

            </section>

            {/* DASHBOARD STATISTICS */}

            <section className="stats-grid">

              {/* PRODUCTIVITY */}

              <div className="stat-card">

                <Target className="purple" />

                <p>Today's Productivity</p>

                <h2>{productivity}%</h2>

                <div className="progress-track">

                  <div
                    className="progress-fill"
                    style={{
                      width: `${productivity}%`
                    }}
                  />

                </div>

              </div>

              {/* COMPLETED TASKS */}

              <div className="stat-card">

                <CheckCircle2 className="green" />

                <p>Completed Tasks</p>

                <h2>
                  {completed}/{todayTasks.length}
                </h2>

                <small>
                  Today's progress
                </small>

              </div>

              {/* EXPERIENCE POINTS */}

              <div className="stat-card">

                <Zap className="yellow" />

                <p>Experience Points</p>

                <h2>{xp} XP</h2>

                <small>
                  +20 XP per completed task
                </small>

              </div>

              {/* CURRENT LEVEL */}

              <div className="stat-card">

                <Trophy className="orange" />

                <p>Current Level</p>

                <h2>Level {level}</h2>

                <small>
                  Keep moving forward
                </small>

              </div>

            </section>

            {/* TODAY'S TASK PANEL */}

            <section className="task-panel">

              <div className="panel-header">

                <div>

                  <h2>Today's Tasks</h2>

                  <p>
                    Plan your day and track
                    your progress.
                  </p>

                </div>

                <span className="task-count">

                  {todayTasks.length - completed}
                  {" remaining"}

                </span>

              </div>

              {/* ADD TASK FORM */}

              <form
                className="task-form"
                onSubmit={addTask}
              >

                <input
                  value={newTask}
                  onChange={e =>
                    setNewTask(e.target.value)
                  }
                  placeholder="What do you want to accomplish today?"
                  required
                />

                <button type="submit">

                  <Plus size={20} />

                  Add Task

                </button>

              </form>

              {/* TASK LIST */}

              <div className="task-list">

                {/* EMPTY STATE */}

                {todayTasks.length === 0 && (

                  <div className="empty-state">

                    <ListTodo size={40} />

                    <h3>No tasks yet</h3>

                    <p>
                      Add your first task to start
                      your productive day.
                    </p>

                  </div>

                )}

                {/* DISPLAY TASKS */}

                {todayTasks.map(task => (

                  <div
                    key={task.id}
                    className={`task-row ${
                      task.done
                        ? "completed"
                        : ""
                    }`}
                  >

                    {/* COMPLETE CHECKBOX */}

                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() =>
                        toggleTask(task.id)
                      }
                      aria-label={`Complete ${task.title}`}
                    />

                    {/* TASK DETAILS */}

                    <span className="task-title">

                      {task.title}

                      {task.time && (

                        <small
                          style={{
                            display: "block",
                            color: "#A78BFA",
                            marginTop: "5px"
                          }}
                        >

                          {task.time}
                          {" · "}
                          {task.priority || "Medium"}
                          {" Priority"}

                        </small>

                      )}

                    </span>

                    {/* TASK XP */}

                    <span className="task-xp">
                      +20 XP
                    </span>

                    {/* DELETE BUTTON */}

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteTask(task.id)
                      }
                      aria-label={`Delete ${task.title}`}
                    >

                      <Trash2 size={18} />

                    </button>

                  </div>

                ))}

              </div>

            </section>

            {/* FOOTER */}

            <footer>

              LevelUp © 2026 ·
              Your journey to a better self.

            </footer>

          </>

        )}

      </main>

    </div>
  );
}

export default App;
