
import { useState, useRef } from "react";

import {
  User,
  Palette,
  Target,
  Bell,
  Gamepad2,
  Database,
  Download,
  Upload,
  Trash2,
  Save,
  Camera,
  Shield,
  CheckCircle2
} from "lucide-react";

import {
  loadSettings,
  saveSettings,
  applySettings,
  exportData,
  importData,
  resetData,
  defaultSettings
} from "../utils/settingsUtils";

import { getAchievementStats } from "../utils/achievementUtils";

import "../styles/Settings.css";

export default function Settings({ tasks = [] }) {

  const [settings, setSettings] = useState(loadSettings);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const photoInput = useRef(null);

  const backupInput = useRef(null);

  const stats = getAchievementStats(tasks);

  const colors = [
    { name: "Purple", value: "#8B5CF6" },
    { name: "Blue", value: "#2563eb" },
    { name: "Green", value: "#059669" },
    { name: "Orange", value: "#ea580c" },
    { name: "Pink", value: "#db2777" }
  ];

  function updateSetting(key, value) {

    const updated = {
      ...settings,
      [key]: value
    };

    setSettings(updated);

    if (key === "theme" || key === "accent") {
      applySettings(updated);
    }

    setMessage("");
    setError("");
  }

  function handleSave() {
    try {
      saveSettings(settings);
      setError("");
      setMessage("Settings saved successfully!");
    } catch {
      setError("Unable to save settings. Storage may be full.");
    }
  }

  function handlePhoto(event) {

    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("Profile photo must be under 1 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateSetting("photo", reader.result);
    };

    reader.readAsDataURL(file);
  }

  async function handleImport(event) {

    const file = event.target.files?.[0];

    if (!file) return;

    if (!window.confirm(
      "Import backup? Matching existing data will be overwritten."
    )) {
      event.target.value = "";
      return;
    }

    try {
      await importData(file);

      window.alert("Backup restored successfully!");

      window.location.reload();

    } catch (err) {
      setError(err.message || "Unable to restore backup.");
      event.target.value = "";
    }
  }

  function handleReset() {

    const confirmed = window.confirm(
      "Delete all LevelUp tasks, reports, settings and progress? This cannot be undone."
    );

    if (!confirmed) return;

    const secondConfirmation = window.confirm(
      "Are you absolutely sure? Export a backup first if needed."
    );

    if (!secondConfirmation) return;

    resetData();

    window.location.reload();
  }

  function handleDefaultSettings() {

    if (!window.confirm("Restore default preferences?")) {
      return;
    }

    const updated = { ...defaultSettings };

    setSettings(updated);

    saveSettings(updated);

    setMessage("Default settings restored.");
  }

  function Toggle({ label, description, settingKey }) {

    return (
      <div className="settings-toggle-row">

        <div>
          <h4>{label}</h4>
          <p>{description}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={settings[settingKey]}
          className={`settings-switch ${
            settings[settingKey] ? "enabled" : ""
          }`}
          onClick={() =>
            updateSetting(
              settingKey,
              !settings[settingKey]
            )
          }
        >
          <span />
        </button>

      </div>
    );
  }

  return (
    <div className="settings-page">

      <header className="settings-header">

        <div>
          <p className="eyebrow">MAKE IT YOURS</p>
          <h1>Settings</h1>
          <p>Customize your LevelUp experience.</p>
        </div>

        <button
          className="settings-primary"
          onClick={handleSave}
        >
          <Save size={19} />
          Save Settings
        </button>

      </header>

      {message && (
        <div className="settings-success" role="status">
          <CheckCircle2 size={20} />
          {message}
        </div>
      )}

      {error && (
        <div className="settings-error" role="alert">
          {error}
        </div>
      )}

      {/* PROFILE */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <User size={23} />
          <h2>Personal Profile</h2>
        </div>

        <div className="settings-profile">

          <div className="settings-avatar">

            {settings.photo ? (
              <img
                src={settings.photo}
                alt="Profile"
              />
            ) : (
              <User size={45} />
            )}

            <button
              className="settings-camera"
              aria-label="Upload profile photo"
              onClick={() => photoInput.current.click()}
            >
              <Camera size={17} />
            </button>

          </div>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            ref={photoInput}
            hidden
            onChange={handlePhoto}
          />

          <div>
            <h2>{settings.name || "LevelUp User"}</h2>
            <p>
              Level {stats.level} · {stats.rank}
            </p>

            <button
              className="settings-secondary"
              onClick={() => updateSetting("photo", "")}
            >
              Remove Photo
            </button>
          </div>

        </div>

        <div className="settings-form-grid">

          <label>
            Full Name

            <input
              value={settings.name}
              placeholder="Enter your name"
              onChange={e =>
                updateSetting("name", e.target.value)
              }
            />
          </label>

          <label>
            Email Address

            <input
              type="email"
              value={settings.email}
              placeholder="Enter your email"
              onChange={e =>
                updateSetting("email", e.target.value)
              }
            />
          </label>

        </div>

        <label className="settings-bio">
          About Me

          <textarea
            rows={3}
            maxLength={300}
            value={settings.bio}
            placeholder="Write something about yourself..."
            onChange={e =>
              updateSetting("bio", e.target.value)
            }
          />

        </label>

      </section>

      {/* APPEARANCE */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Palette size={23} />
          <h2>Appearance</h2>
        </div>

        <h4>Website Theme</h4>

        <div className="settings-theme-grid">

          {["dark", "light"].map(theme => (

            <button
              key={theme}
              className={`settings-theme-option ${
                settings.theme === theme ? "selected" : ""
              }`}
              onClick={() => updateSetting("theme", theme)}
            >

              <div className={`theme-preview ${theme}`}>

                <div className="preview-sidebar" />

                <div className="preview-content">
                  <div />
                  <div />
                  <div />
                </div>

              </div>

              {theme === "dark" ? "Dark Mode" : "Light Mode"}

            </button>

          ))}

        </div>

        <h4>Accent Color</h4>

        <div className="settings-colors">

          {colors.map(color => (

            <button
              key={color.name}
              title={color.name}
              aria-label={color.name}
              aria-pressed={settings.accent === color.value}
              className={`settings-color ${
                settings.accent === color.value
                  ? "selected"
                  : ""
              }`}
              style={{ background: color.value }}
              onClick={() =>
                updateSetting("accent", color.value)
              }
            >
              {settings.accent === color.value && (
                <CheckCircle2 size={22} color="white" />
              )}
            </button>

          ))}

        </div>

      </section>

      {/* PRODUCTIVITY GOALS */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Target size={23} />
          <h2>Productivity Goals</h2>
        </div>

        <div className="settings-form-grid">

          <label>
            Daily Task Target

            <input
              type="number"
              min="1"
              max="100"
              value={settings.dailyGoal}
              onChange={e =>
                updateSetting(
                  "dailyGoal",
                  Math.max(1, Math.min(100, Number(e.target.value)))
                )
              }
            />

            <small>Tasks to complete every day.</small>

          </label>

          <label>
            Weekly Task Target

            <input
              type="number"
              min="1"
              max="700"
              value={settings.weeklyGoal}
              onChange={e =>
                updateSetting(
                  "weeklyGoal",
                  Math.max(1, Math.min(700, Number(e.target.value)))
                )
              }
            />

            <small>Weekly productivity challenge.</small>

          </label>

        </div>

      </section>

      {/* NOTIFICATIONS */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Bell size={23} />
          <h2>Notifications</h2>
        </div>

        <Toggle
          label="Task Reminders"
          description="Preference for upcoming task reminders."
          settingKey="notifications"
        />

        <Toggle
          label="Sunday Planning Reminder"
          description="Preference for weekly schedule reminders."
          settingKey="sundayReminder"
        />

        <p className="settings-note">
          Reminder delivery will be available in a future update.
        </p>

      </section>

      {/* GAMIFICATION */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Gamepad2 size={23} />
          <h2>Gamification</h2>
        </div>

        <Toggle
          label="Celebration Animations"
          description="Celebrate achievement unlocks with confetti."
          settingKey="confetti"
        />

        <Toggle
          label="Sound Effects"
          description="Preference for game sound effects."
          settingKey="sound"
        />

        <p className="settings-note">
          Sound effects will be available in a future update.
        </p>

      </section>

      {/* DATA MANAGEMENT */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Database size={23} />
          <h2>Data Management</h2>
        </div>

        <div className="settings-data-row">

          <div>
            <h4>Export Backup</h4>
            <p>Download your saved LevelUp data as JSON.</p>
          </div>

          <button
            className="settings-secondary"
            onClick={exportData}
          >
            <Download size={18} />
            Export Data
          </button>

        </div>

        <div className="settings-data-row">

          <div>
            <h4>Restore Backup</h4>
            <p>Import a previously downloaded backup.</p>
          </div>

          <button
            className="settings-secondary"
            onClick={() => backupInput.current.click()}
          >
            <Upload size={18} />
            Import Data
          </button>

          <input
            type="file"
            accept=".json,application/json"
            hidden
            ref={backupInput}
            onChange={handleImport}
          />

        </div>

        <div className="settings-data-row">

          <div>
            <h4>Restore Default Settings</h4>
            <p>Reset preferences without deleting tasks.</p>
          </div>

          <button
            className="settings-secondary"
            onClick={handleDefaultSettings}
          >
            Restore Defaults
          </button>

        </div>

      </section>

      {/* PRIVACY */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <Shield size={23} />
          <h2>Privacy & Security</h2>
        </div>

        <p className="settings-note">
          Your data is currently stored in this browser.
          Account authentication and cloud synchronization
          are not enabled yet.
        </p>

      </section>

      {/* DANGER ZONE */}

      <section className="settings-card settings-danger">

        <div className="settings-card-heading">
          <Trash2 size={23} />
          <h2>Danger Zone</h2>
        </div>

        <div className="settings-data-row">

          <div>
            <h4>Delete All Data</h4>
            <p>
              Permanently delete all tasks and progress.
            </p>
          </div>

          <button
            className="settings-delete"
            onClick={handleReset}
          >
            <Trash2 size={18} />
            Reset Everything
          </button>

        </div>

      </section>

      <footer className="settings-footer">
        LevelUp v1.0 · Build a better version of yourself.
      </footer>

    </div>
  );
}
