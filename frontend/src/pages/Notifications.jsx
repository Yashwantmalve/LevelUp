
import { useState } from "react";

import {
  Bell,
  BellRing,
  Clock,
  CalendarDays,
  Trophy,
  Target,
  Timer,
  Flame,
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Trash2,
  RefreshCw,
  ArrowRight
} from "lucide-react";

import {
  formatNotificationTime
} from "../utils/notificationUtils";

import {
  loadSettings
} from "../utils/settingsUtils";

import "../styles/Notifications.css";

const TYPE_DETAILS = {
  task: {
    icon: Clock,
    color: "#60a5fa",
    label: "Task"
  },
  overdue: {
    icon: AlertTriangle,
    color: "#f87171",
    label: "Overdue"
  },
  habit: {
    icon: Flame,
    color: "#FB923C",
    label: "Habit"
  },
  weekly: {
    icon: CalendarDays,
    color: "#A78BFA",
    label: "Weekly Planner"
  },
  focus: {
    icon: Timer,
    color: "#34d399",
    label: "Focus"
  },
  achievement: {
    icon: Trophy,
    color: "#FBBF24",
    label: "Achievement"
  },
  goal: {
    icon: Target,
    color: "#A78BFA",
    label: "Daily Goal"
  }
};

const REMINDER_TYPES = [
  "task",
  "overdue",
  "habit",
  "weekly",
  "goal"
];

export default function Notifications({
  notificationCenter,
  onNavigate
}) {
  const [filter, setFilter] = useState("All");

  const [feedback, setFeedback] =
    useState("");

  const settings = loadSettings();

  const {
    notifications,
    unreadCount,
    reminderCount,
    permission,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    checkNotifications,
    enableBrowserNotifications
  } = notificationCenter;

  const visibleNotifications =
    notifications.filter(item => {
      if (filter === "Unread") {
        return !item.read;
      }

      if (filter === "Reminders") {
        return REMINDER_TYPES.includes(
          item.type
        );
      }

      if (filter === "Achievements") {
        return item.type === "achievement";
      }

      return true;
    });

  async function handlePermission() {
    const result =
      await enableBrowserNotifications();

    if (result === "granted") {
      setFeedback(
        "Browser notifications enabled."
      );
    } else if (result === "denied") {
      setFeedback(
        "Permission blocked. Allow notifications in your browser site settings."
      );
    } else if (result === "unsupported") {
      setFeedback(
        "This browser does not support desktop notifications."
      );
    } else {
      setFeedback(
        "Notification permission was not granted."
      );
    }
  }

  function openNotification(item) {
    markAsRead(item.id);

    if (item.page && onNavigate) {
      onNavigate(item.page);
    }
  }

  function refreshNotifications() {
    checkNotifications();

    setFeedback(
      "Notification check completed."
    );
  }

  return (
    <div className="notification-page">

      {/* HEADER */}

      <header className="notification-header">

        <div>
          <p className="eyebrow">
            STAY ON TRACK
          </p>

          <h1>Notifications</h1>

          <p>
            Never miss an important mission.
          </p>
        </div>

        <BellRing
          size={42}
          color="#A78BFA"
        />

      </header>

      {/* STATISTICS */}

      <section className="notification-stats">

        <div className="notification-stat">

          <Bell size={27} color="#A78BFA" />

          <p>Total Notifications</p>

          <h2>{notifications.length}</h2>

        </div>

        <div className="notification-stat">

          <BellRing size={27} color="#60a5fa" />

          <p>Unread Notifications</p>

          <h2>{unreadCount}</h2>

        </div>

        <div className="notification-stat">

          <Clock size={27} color="#FB923C" />

          <p>Reminders</p>

          <h2>{reminderCount}</h2>

        </div>

      </section>

      {/* BROWSER NOTIFICATIONS */}

      <section className="notification-card">

        <div className="notification-permission">

          <div className="notification-permission-icon">
            <BellRing size={28} />
          </div>

          <div className="notification-permission-text">

            <h2>Desktop Notifications</h2>

            <p>
              Receive reminders while LevelUp
              is running in your browser.
            </p>

            <span className="notification-permission-status">
              Permission: {permission}
            </span>

          </div>

          <button
            className="notification-primary"
            onClick={handlePermission}
            disabled={
              permission === "granted" ||
              permission === "unsupported"
            }
          >
            {permission === "granted"
              ? "Enabled"
              : "Enable Notifications"}
          </button>

        </div>

        {!settings.notifications && (

          <div className="notification-warning">

            <AlertTriangle size={20} />

            <span>
              Reminders are disabled in Settings.
            </span>

            <button
              onClick={() =>
                onNavigate("Settings")
              }
            >
              Open Settings
            </button>

          </div>

        )}

        {feedback && (

          <p
            className="notification-feedback"
            role="status"
          >
            {feedback}
          </p>

        )}

      </section>

      {/* NOTIFICATION HISTORY */}

      <section className="notification-card">

        <div className="notification-section-heading">

          <div>

            <h2>Notification Center</h2>

            <p>
              Manage your reminders and updates.
            </p>

          </div>

          <div className="notification-toolbar">

            <button
              onClick={refreshNotifications}
              title="Check notifications"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={18} />
              Mark All Read
            </button>

            <button
              className="notification-danger"
              onClick={clearAll}
              disabled={
                notifications.length === 0
              }
            >
              <Trash2 size={17} />
              Clear All
            </button>

          </div>

        </div>

        {/* FILTERS */}

        <div className="notification-filters">

          {[
            "All",
            "Unread",
            "Reminders",
            "Achievements"
          ].map(item => (

            <button
              key={item}
              className={
                filter === item ? "active" : ""
              }
              onClick={() => setFilter(item)}
            >
              {item}

              {item === "Unread" &&
                unreadCount > 0 &&
                ` (${unreadCount})`}
            </button>

          ))}

        </div>

        {/* EMPTY STATE */}

        {visibleNotifications.length === 0 ? (

          <div className="notification-empty">

            <Bell size={48} />

            <h3>You're all caught up!</h3>

            <p>
              No notifications in this category.
            </p>

          </div>

        ) : (

          <div className="notification-list">

            {visibleNotifications.map(item => {
              const details =
                TYPE_DETAILS[item.type] || {
                  icon: Bell,
                  color: "#A78BFA",
                  label: "General"
                };

              const Icon = details.icon;

              return (

                <article
                  key={item.id}
                  className={`notification-row ${
                    !item.read ? "unread" : ""
                  }`}
                >

                  <div
                    className="notification-type-icon"
                    style={{
                      color: details.color,
                      background:
                        `${details.color}20`
                    }}
                  >
                    <Icon size={25} />
                  </div>

                  <div className="notification-details">

                    <div className="notification-title">

                      <h3>{item.title}</h3>

                      {!item.read && (
                        <span className="notification-dot" />
                      )}

                    </div>

                    <p>{item.message}</p>

                    <div className="notification-meta">

                      <span
                        style={{
                          color: details.color
                        }}
                      >
                        {details.label}
                      </span>

                      <span>
                        {formatNotificationTime(
                          item.createdAt
                        )}
                      </span>

                    </div>

                  </div>

                  <div className="notification-actions">

                    {item.page && (

                      <button
                        onClick={() =>
                          openNotification(item)
                        }
                        title={`Open ${item.page}`}
                        aria-label={`Open ${item.page}`}
                      >
                        <ArrowRight size={19} />
                      </button>

                    )}

                    {!item.read && (

                      <button
                        onClick={() =>
                          markAsRead(item.id)
                        }
                        title="Mark as read"
                        aria-label="Mark as read"
                      >
                        <CheckCircle2 size={19} />
                      </button>

                    )}

                    <button
                      className="notification-delete"
                      onClick={() =>
                        deleteNotification(item.id)
                      }
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                </article>

              );
            })}

          </div>

        )}

      </section>

      {/* REMINDER SCHEDULE */}

      <section className="notification-card">

        <div className="notification-section-heading">

          <div>

            <h2>Reminder Schedule</h2>

            <p>
              Automatic LevelUp reminders.
            </p>

          </div>

          <CalendarDays
            size={26}
            color="#A78BFA"
          />

        </div>

        <div className="notification-schedule">

          {[
            {
              title: "Upcoming Tasks",
              time: "15 minutes before",
              icon: Clock
            },
            {
              title: "Daily Task Reminder",
              time: "Every day at 6:00 PM",
              icon: CheckCircle2
            },
            {
              title: "Daily Goal Reminder",
              time: "Every day at 6:00 PM",
              icon: Target
            },
            {
              title: "Habit Reminder",
              time: "Every day at 6:00 PM",
              icon: Flame
            },
            {
              title: "Weekly Schedule",
              time: "Sunday at 6:00 PM",
              icon: CalendarDays
            },
            {
              title: "Focus & Achievements",
              time: "After completion or unlock",
              icon: Trophy
            }
          ].map(item => (

            <div
              className="notification-schedule-row"
              key={item.title}
            >

              <item.icon
                size={21}
                color="#A78BFA"
              />

              <div>
                <h3>{item.title}</h3>
                <p>{item.time}</p>
              </div>

            </div>

          ))}

        </div>

      </section>

      <footer className="notification-footer">
        LevelUp · Stay consistent. Stay on track.
      </footer>

    </div>
  );
}
