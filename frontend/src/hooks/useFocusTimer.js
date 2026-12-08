
import { useEffect, useState, useRef } from "react";

import {
  TIMER_MODES,
  loadFocusHistory,
  saveFocusSession
} from "../utils/focusUtils";

import { formatDate } from "../utils/dateUtils";
import { loadSettings } from "../utils/settingsUtils";

const TIMER_KEY = "levelup-focus-timer";

function createTimer(mode = "focus", minutes = 25) {
  return {
    id: crypto.randomUUID(),
    mode,
    duration: minutes * 60,
    remaining: minutes * 60,
    running: false,
    endAt: null,
    startedAt: null,
    taskId: "",
    title: "",
    category: "Study"
  };
}

function loadTimer() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(TIMER_KEY)
    );

    if (
      saved &&
      TIMER_MODES[saved.mode] &&
      Number.isFinite(saved.duration) &&
      saved.duration > 0 &&
      Number.isFinite(saved.remaining) &&
      typeof saved.running === "boolean" &&
      (!saved.running || Number.isFinite(saved.endAt))
    ) {
      return saved;
    }
  } catch {
    // Use default timer if saved data is invalid.
  }

  return createTimer();
}

export default function useFocusTimer() {
  const [timer, setTimer] = useState(loadTimer);

  const [history, setHistory] = useState(
    loadFocusHistory
  );

  const [now, setNow] = useState(Date.now());

  const [message, setMessage] = useState("");

  const audioRef = useRef(null);

  const completedRef = useRef(null);

  const remaining = timer.running
    ? Math.max(
        0,
        Math.ceil((timer.endAt - now) / 1000)
      )
    : timer.remaining;

  const progress = Math.max(
    0,
    Math.min(
      100,
      (remaining / timer.duration) * 100
    )
  );

  // Save timer state.

  useEffect(() => {
    localStorage.setItem(
      TIMER_KEY,
      JSON.stringify(timer)
    );
  }, [timer]);

  // Timestamp-based countdown.

  useEffect(() => {
    if (!timer.running) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
  }, [timer.running]);

  // Release audio resources when the app closes.

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.close().catch(() => {});
        audioRef.current = null;
      }
    };
  }, []);

  // Handle completed sessions.

  useEffect(() => {
    if (!timer.running || remaining > 0) return;

    if (completedRef.current === timer.id) return;

    completedRef.current = timer.id;

    const finishedAt = new Date(timer.endAt);

    if (timer.mode === "focus") {
      const session = {
        id: timer.id,
        taskId: timer.taskId,
        title: timer.title || "Focus Session",
        category: timer.category,
        minutes: timer.duration / 60,
        date: formatDate(finishedAt),
        startedAt: timer.startedAt,
        completedAt: finishedAt.toISOString()
      };

      const updated = saveFocusSession(session);

      setHistory(updated);

      setMessage(
        `Great work! ${session.minutes} minutes of focus completed.`
      );
    } else {
      setMessage(
        "Break completed! Ready for your next focus session?"
      );
    }

    // Play completion sound if enabled.

    if (
      loadSettings().sound &&
      audioRef.current?.state === "running"
    ) {
      try {
        const audio = audioRef.current;

        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.type = "sine";
        oscillator.frequency.value = 660;

        gain.gain.setValueAtTime(
          0.15,
          audio.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
          0.001,
          audio.currentTime + 0.8
        );

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.8);
      } catch {
        // Timer completion still works without audio.
      }
    }

    setTimer(previous => ({
      ...previous,
      running: false,
      remaining: 0,
      endAt: null
    }));
  }, [remaining, timer]);

  function start() {
    if (timer.running || remaining <= 0) return;

    if (loadSettings().sound) {
      try {
        const AudioContext =
          window.AudioContext ||
          window.webkitAudioContext;

        if (AudioContext) {
          if (!audioRef.current) {
            audioRef.current = new AudioContext();
          }

          audioRef.current.resume().catch(() => {});
        }
      } catch {
        // Audio is optional.
      }
    }

    const timestamp = Date.now();

    setNow(timestamp);
    setMessage("");

    setTimer(previous => ({
      ...previous,
      running: true,
      startedAt:
        previous.startedAt ||
        new Date(timestamp).toISOString(),
      endAt: timestamp + previous.remaining * 1000
    }));
  }

  function pause() {
    if (!timer.running) return;

    const seconds = Math.ceil(
      (timer.endAt - Date.now()) / 1000
    );

    if (seconds <= 0) {
      setNow(Date.now());
      return;
    }

    setTimer(previous => ({
      ...previous,
      running: false,
      remaining: seconds,
      endAt: null
    }));
  }

  function reset() {
    if (
      timer.startedAt &&
      remaining > 0 &&
      !window.confirm("Reset the current session?")
    ) {
      return;
    }

    setMessage("");

    setTimer(previous => ({
      ...previous,
      id: crypto.randomUUID(),
      remaining: previous.duration,
      running: false,
      endAt: null,
      startedAt: null
    }));
  }

  function changeMode(mode) {
    if (!TIMER_MODES[mode]) return;

    if (mode === timer.mode) return;

    if (
      timer.startedAt &&
      remaining > 0 &&
      !window.confirm("Discard the current session?")
    ) {
      return;
    }

    setMessage("");

    setTimer(previous => ({
      ...createTimer(
        mode,
        TIMER_MODES[mode].minutes
      ),
      title: previous.title,
      taskId: previous.taskId,
      category: previous.category
    }));
  }

  function setDuration(minutes) {
    if (timer.startedAt || timer.running) return;

    const value = Math.max(
      1,
      Math.min(
        180,
        Math.floor(Number(minutes) || 1)
      )
    );

    setTimer(previous => ({
      ...previous,
      duration: value * 60,
      remaining: value * 60
    }));
  }

  function updateSession(details) {
    if (timer.startedAt || timer.running) return;

    setTimer(previous => ({
      ...previous,
      ...details
    }));
  }

  return {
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
    dismissMessage: () => setMessage("")
  };
}
