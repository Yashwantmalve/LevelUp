
import {
  useEffect,
  useState,
  useCallback,
  useRef
} from "react";

import {
  loadNotifications,
  saveNotifications,
  loadSeenNotifications,
  saveSeenNotifications,
  generateNotifications,
  showBrowserNotification,
  requestBrowserPermission
} from "../utils/notificationUtils";

export default function useNotifications(tasks = []) {
  const [notifications, setNotifications] =
    useState(loadNotifications);

  const [permission, setPermission] = useState(
    () =>
      "Notification" in window
        ? Notification.permission
        : "unsupported"
  );

  const seenRef = useRef(null);

  if (seenRef.current === null) {
    seenRef.current = new Set([
      ...loadSeenNotifications(),
      ...notifications.map(item => item.id)
    ]);
  }

  const checkNotifications = useCallback(() => {
    const generated = generateNotifications(tasks);

    const newNotifications = generated.filter(
      item => !seenRef.current.has(item.id)
    );

    if (newNotifications.length === 0) return;

    newNotifications.forEach(item => {
      seenRef.current.add(item.id);
    });

    saveSeenNotifications([
      ...seenRef.current
    ]);

    setNotifications(previous => [
      ...newNotifications,
      ...previous
    ]);

    newNotifications.forEach(
      showBrowserNotification
    );

  }, [tasks]);

  // Save notification history

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  // Automatic reminder checking

  useEffect(() => {
    checkNotifications();

    const interval = setInterval(
      checkNotifications,
      30000
    );

    window.addEventListener(
      "focus",
      checkNotifications
    );

    return () => {
      clearInterval(interval);

      window.removeEventListener(
        "focus",
        checkNotifications
      );
    };

  }, [checkNotifications]);

  function markAsRead(id) {
    setNotifications(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  }

  function markAllAsRead() {
    setNotifications(previous =>
      previous.map(item => ({
        ...item,
        read: true
      }))
    );
  }

  function deleteNotification(id) {
    setNotifications(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  function clearAll() {
    if (
      !window.confirm(
        "Clear all notification history?"
      )
    ) {
      return;
    }

    // Removing the history should also reset the generated-notification
    // registry. Otherwise a cleared reminder can never appear again.
    seenRef.current = new Set();
    saveSeenNotifications([]);
    setNotifications([]);
  }

  async function enableBrowserNotifications() {
    try {
      const result =
        await requestBrowserPermission();

      setPermission(result);

      return result;

    } catch {
      return "error";
    }
  }

  const unreadCount = notifications.filter(
    item => !item.read
  ).length;

  const reminderCount = notifications.filter(
    item =>
      [
        "task",
        "overdue",
        "habit",
        "weekly",
        "goal"
      ].includes(item.type)
  ).length;

  return {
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
  };
}
