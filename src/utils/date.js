// Whole days from today until the deadline (negative = already passed)
export const daysLeft = (deadline) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((new Date(deadline) - today) / 86400000);
};
export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
