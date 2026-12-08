
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";

import {
  Trophy,
  Flame,
  Zap,
  Lock,
  CheckCircle2,
  Target,
  Star,
  CalendarDays
} from "lucide-react";

import {
  getAchievementStats,
  getAchievements
} from "../utils/achievementUtils";

import { loadSettings } from "../utils/settingsUtils";

import "../styles/Achievements.css";

export default function Achievements({ tasks = [] }) {
  const [filter, setFilter] = useState("All");
  const [notification, setNotification] = useState("");

  const settings = loadSettings();

  const stats = getAchievementStats(tasks);

  const achievements = getAchievements(stats);

  const unlocked = achievements.filter(
    item => item.unlocked
  );

  const unlockedIds = unlocked
    .map(item => item.id)
    .join(",");

  // Achievement notification and celebration

  useEffect(() => {
    let previous = [];

    try {
      const saved = JSON.parse(
        localStorage.getItem("levelup-celebrated")
      );

      previous = Array.isArray(saved) ? saved : [];

    } catch {
      previous = [];
    }

    const current = unlockedIds
      ? unlockedIds.split(",")
      : [];

    const newAchievements = current.filter(
      id => !previous.includes(id)
    );

    if (newAchievements.length > 0) {

      if (loadSettings().confetti) {
        confetti({
          particleCount: 150,
          spread: 85,
          origin: { y: 0.6 },
          disableForReducedMotion: true
        });
      }

      setNotification(
        `${newAchievements.length} new achievement(s) unlocked!`
      );

      localStorage.setItem(
        "levelup-celebrated",
        JSON.stringify([
          ...new Set([
            ...previous,
            ...current
          ])
        ])
      );
    }

  }, [unlockedIds]);

  // Filter achievements

  const visibleAchievements = achievements.filter(item => {
    if (filter === "Unlocked") return item.unlocked;

    if (filter === "Locked") return !item.unlocked;

    return true;
  });

  // Dynamic weekly target from Settings

  const savedTarget = Number(settings.weeklyGoal);

  const weeklyTarget =
    Number.isFinite(savedTarget) && savedTarget >= 1
      ? Math.floor(savedTarget)
      : 20;

  const weeklyProgress = Math.min(
    100,
    Math.floor(
      (stats.weeklyCompleted / weeklyTarget) * 100
    )
  );

  return (
    <div className="achievements-page">

      {/* PAGE HEADER */}

      <header className="achievements-header">

        <div>
          <p className="eyebrow">YOUR JOURNEY</p>

          <h1>Achievements</h1>

          <p>
            Complete missions. Unlock rewards. Level up.
          </p>
        </div>

        <Trophy size={42} color="#FBBF24" />

      </header>

      {/* ACHIEVEMENT NOTIFICATION */}

      {notification && (
        <div
          className="achievement-notification"
          role="status"
        >

          <Trophy size={24} />

          <span>{notification}</span>

          <button
            onClick={() => setNotification("")}
          >
            Dismiss
          </button>

        </div>
      )}

      {/* CURRENT RANK */}

      <section className="rank-banner">

        <div className="rank-emblem">
          <Trophy size={65} />
        </div>

        <div className="rank-details">

          <p>CURRENT RANK</p>

          <h2>{stats.rank}</h2>

          <h3>Level {stats.level}</h3>

          <div className="achievement-progress">

            <div
              style={{
                width: `${stats.levelProgress}%`
              }}
            />

          </div>

          <div className="rank-progress-text">

            <span>
              {stats.xp % 200} / 200 XP
            </span>

            <span>
              {stats.nextLevelXP} XP to next level
            </span>

          </div>

        </div>

        <div className="rank-total">

          <Zap size={28} />

          <h2>{stats.xp} XP</h2>

          <p>Total Experience</p>

        </div>

      </section>

      {/* ACHIEVEMENT STATISTICS */}

      <section className="achievement-stats">

        <div className="achievement-stat">

          <Flame
            color="#FB923C"
            size={28}
          />

          <p>Current Streak</p>

          <h2>{stats.currentStreak} Days</h2>

          <small>
            Keep your momentum going
          </small>

        </div>

        <div className="achievement-stat">

          <Star
            color="#FBBF24"
            size={28}
          />

          <p>Longest Streak</p>

          <h2>{stats.longestStreak} Days</h2>

          <small>
            Your personal best
          </small>

        </div>

        <div className="achievement-stat">

          <CheckCircle2
            color="#34d399"
            size={28}
          />

          <p>Completed Tasks</p>

          <h2>{stats.totalCompleted}</h2>

          <small>
            Lifetime completed missions
          </small>

        </div>

        <div className="achievement-stat">

          <Trophy
            color="#A78BFA"
            size={28}
          />

          <p>Achievements</p>

          <h2>
            {unlocked.length}/{achievements.length}
          </h2>

          <small>
            Rewards unlocked
          </small>

        </div>

      </section>

      {/* WEEKLY CHALLENGE */}

      <section className="weekly-challenge">

        <div className="challenge-heading">

          <div>

            <p className="eyebrow">
              WEEKLY CHALLENGE
            </p>

            <h2>
              Mission: Productive Week
            </h2>

            <p>
              Complete {weeklyTarget} tasks this week.
            </p>

          </div>

          <Target
            size={42}
            color="#A78BFA"
          />

        </div>

        <div className="achievement-progress">

          <div
            style={{
              width: `${weeklyProgress}%`
            }}
          />

        </div>

        <div className="challenge-footer">

          <span>
            {stats.weeklyCompleted}/{weeklyTarget} Tasks
          </span>

          <span>
            {stats.weeklyCompleted >= weeklyTarget
              ? "Challenge Completed!"
              : `${weeklyProgress}% Complete`}
          </span>

        </div>

      </section>

      {/* ACHIEVEMENT COLLECTION */}

      <section className="achievement-collection">

        <div className="collection-heading">

          <div>

            <h2>Achievement Collection</h2>

            <p>
              Unlock badges by staying consistent.
            </p>

          </div>

          <div className="achievement-filters">

            {["All", "Unlocked", "Locked"].map(item => (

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

        </div>

        {/* ACHIEVEMENT CARDS */}

        <div className="achievement-grid">

          {visibleAchievements.map(item => (

            <article
              key={item.id}
              className={`achievement-card ${
                item.unlocked ? "unlocked" : "locked"
              }`}
            >

              <div className="achievement-status">

                {item.unlocked ? (

                  <CheckCircle2
                    size={20}
                    color="#34d399"
                  />

                ) : (

                  <Lock
                    size={18}
                    color="#777c94"
                  />

                )}

              </div>

              <div className="achievement-icon">
                {item.icon}
              </div>

              <h3>{item.name}</h3>

              <p>{item.description}</p>

              <div className="achievement-progress">

                <div
                  style={{
                    width: `${item.percentage}%`
                  }}
                />

              </div>

              <small>
                {Math.min(item.progress, item.target)}
                /{item.target}
              </small>

              <span className="achievement-label">

                {item.unlocked
                  ? "Unlocked"
                  : "Locked"}

              </span>

            </article>

          ))}

        </div>

        {/* EMPTY STATE */}

        {visibleAchievements.length === 0 && (

          <div className="achievement-empty">

            No achievements in this category yet.

          </div>

        )}

      </section>

      {/* PRODUCTIVITY TIP */}

      <div className="achievement-tip">

        <CalendarDays
          size={23}
          color="#A78BFA"
        />

        <p>
          Complete at least one scheduled task every day
          to build your daily streak.
        </p>

      </div>

    </div>
  );
}
