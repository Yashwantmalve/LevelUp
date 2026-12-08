export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getWeekDates(offset = 0) {
  const today = new Date();
  const day = today.getDay();

  const monday = new Date(today);

  monday.setDate(
    today.getDate() - ((day + 6) % 7) + offset * 7
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return {
      date: formatDate(date),
      day: date.toLocaleDateString("en-IN", {
        weekday: "long"
      }),
      label: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
      })
    };
  });
}

export function isSunday() {
  return new Date().getDay() === 0;
}