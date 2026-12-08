
import { useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  CalendarDays
} from "lucide-react";

import { formatDate } from "../utils/dateUtils";

import {
  categories,
  priorities,
  getTaskStatus,
  getTaskStats,
  filterTasks,
  sortTasks
} from "../utils/taskUtils";

import "../styles/MyTasks.css";

const initialFilters = {
  search: "",
  status: "All",
  priority: "All",
  category: "All",
  date: "All Time"
};

function createEmptyTask() {
  return {
    title: "",
    date: formatDate(new Date()),
    time: "",
    priority: "Medium",
    category: "Personal"
  };
}

export default function MyTasks({ tasks, setTasks }) {

  const [filters, setFilters] = useState(initialFilters);

  const [sortBy, setSortBy] = useState("Date");

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(createEmptyTask);

  const stats = getTaskStats(tasks);

  const visibleTasks = sortTasks(
    filterTasks(tasks, filters),
    sortBy
  );

  function updateFilter(name, value) {
    setFilters(previous => ({
      ...previous,
      [name]: value
    }));
  }

  function updateForm(name, value) {
    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(createEmptyTask());
    setShowForm(true);
  }

  function openEditForm(task) {
    setEditingId(task.id);

    setForm({
      title: task.title,
      date: task.date,
      time: task.time || "",
      priority: task.priority || "Medium",
      category: task.category || "Other"
    });

    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(createEmptyTask());
  }

  function saveTask(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.date) return;

    const taskData = {
      ...form,
      title: form.title.trim()
    };

    if (editingId !== null) {

      setTasks(previous =>
        previous.map(task =>
          task.id === editingId
            ? { ...task, ...taskData }
            : task
        )
      );

    } else {

      setTasks(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          ...taskData,
          done: false
        }
      ]);

    }

    closeForm();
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

  function deleteTask(id) {
    if (!window.confirm("Delete this task permanently?")) {
      return;
    }

    setTasks(previous =>
      previous.filter(task => task.id !== id)
    );
  }

  const statCards = [
    {
      title: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      color: "#A78BFA"
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "#34d399"
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "#FBBF24"
    },
    {
      title: "Overdue",
      value: stats.overdue,
      icon: AlertTriangle,
      color: "#f87171"
    }
  ];

  return (
    <div className="mytasks-page">

      <header className="mytasks-header">

        <div>
          <p className="eyebrow">MANAGE YOUR MISSIONS</p>

          <h1>My Tasks</h1>

          <p>
            Organize, prioritize and accomplish your goals.
          </p>
        </div>

        <button
          className="mt-primary"
          onClick={openAddForm}
        >
          <Plus size={20} />
          Add New Task
        </button>

      </header>

      <section className="mytasks-stats">

        {statCards.map(
          ({ title, value, icon: Icon, color }) => (

            <div className="mt-stat" key={title}>

              <Icon size={27} style={{ color }} />

              <p>{title}</p>

              <h2>{value}</h2>

            </div>

          )
        )}

      </section>

      <section className="mt-panel">

        <div className="mt-search">

          <Search size={20} />

          <input
            placeholder="Search your tasks..."
            value={filters.search}
            onChange={e =>
              updateFilter("search", e.target.value)
            }
          />

        </div>

        <div className="mt-filters">

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={e =>
              updateFilter("status", e.target.value)
            }
          >
            <option value="All">All Status</option>
            <option>Completed</option>
            <option>Pending</option>
            <option>Overdue</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={e =>
              updateFilter("priority", e.target.value)
            }
          >
            <option value="All">All Priorities</option>

            {priorities.map(item => (
              <option key={item}>{item}</option>
            ))}

          </select>

          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={e =>
              updateFilter("category", e.target.value)
            }
          >
            <option value="All">All Categories</option>

            {categories.map(item => (
              <option key={item}>{item}</option>
            ))}

          </select>

          <select
            aria-label="Filter by date"
            value={filters.date}
            onChange={e =>
              updateFilter("date", e.target.value)
            }
          >
            <option>All Time</option>
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>Upcoming</option>
          </select>

          <select
            aria-label="Sort tasks"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="Date">Sort by Date</option>
            <option value="Newest">Latest Date</option>
            <option value="Priority">Priority</option>
            <option value="Name">Task Name</option>
          </select>

          <button
            className="mt-secondary"
            onClick={() => {
              setFilters(initialFilters);
              setSortBy("Date");
            }}
          >
            Clear Filters
          </button>

        </div>

      </section>

      <section className="mt-panel">

        <div className="mt-list-header">

          <h2>Task History</h2>

          <span>
            Showing {visibleTasks.length} of {tasks.length} tasks
          </span>

        </div>

        <div className="mt-table-wrapper">

          <table className="mt-table">

            <thead>
              <tr>
                <th>Done</th>
                <th>Task Name</th>
                <th>Category</th>
                <th>Date & Time</th>
                <th>Priority</th>
                <th>Status</th>
                <th>XP</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {visibleTasks.map(task => {

                const status = getTaskStatus(task);

                return (

                  <tr key={task.id}>

                    <td>
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        aria-label={`Complete ${task.title}`}
                      />
                    </td>

                    <td
                      className={
                        task.done ? "mt-done-title" : ""
                      }
                    >
                      {task.title}
                    </td>

                    <td>
                      <span className="mt-category">
                        {task.category || "Other"}
                      </span>
                    </td>

                    <td>
                      <div className="mt-date">
                        <CalendarDays size={15} />
                        {task.date}
                      </div>

                      <small>
                        {task.time || "Anytime"}
                      </small>
                    </td>

                    <td>
                      <span
                        className={`mt-priority ${
                          (task.priority || "Medium")
                            .toLowerCase()
                        }`}
                      >
                        {task.priority || "Medium"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`mt-status ${
                          status.toLowerCase()
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    <td className="mt-xp">
                      {task.done ? "+20 XP" : "—"}
                    </td>

                    <td>
                      <div className="mt-actions">

                        <button
                          className="mt-edit"
                          onClick={() => openEditForm(task)}
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="mt-delete"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        </div>

        {visibleTasks.length === 0 && (

          <div className="mt-empty">

            <ListTodo size={48} />

            <h3>No tasks found</h3>

            <p>
              Add a new task or change your filters.
            </p>

          </div>

        )}

      </section>

      {showForm && (

        <div className="mt-modal-overlay">

          <div
            className="mt-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mt-modal-title"
          >

            <div className="mt-modal-header">

              <h2 id="mt-modal-title">
                {editingId !== null
                  ? "Edit Task"
                  : "Create New Task"}
              </h2>

              <button
                className="mt-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={24} />
              </button>

            </div>

            <form onSubmit={saveTask}>

              <label>Task Name</label>

              <input
                autoFocus
                required
                placeholder="Enter your task..."
                value={form.title}
                onChange={e =>
                  updateForm("title", e.target.value)
                }
              />

              <div className="mt-form-grid">

                <div>

                  <label>Date</label>

                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={e =>
                      updateForm("date", e.target.value)
                    }
                  />

                </div>

                <div>

                  <label>Time</label>

                  <input
                    type="time"
                    value={form.time}
                    onChange={e =>
                      updateForm("time", e.target.value)
                    }
                  />

                </div>

                <div>

                  <label>Priority</label>

                  <select
                    value={form.priority}
                    onChange={e =>
                      updateForm("priority", e.target.value)
                    }
                  >
                    {priorities.map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>

                </div>

                <div>

                  <label>Category</label>

                  <select
                    value={form.category}
                    onChange={e =>
                      updateForm("category", e.target.value)
                    }
                  >
                    {categories.map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>

                </div>

              </div>

              <div className="mt-modal-actions">

                <button
                  type="button"
                  className="mt-secondary"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mt-primary"
                >
                  {editingId !== null
                    ? "Save Changes"
                    : "Create Task"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
