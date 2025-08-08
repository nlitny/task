export const formatDate = (date: string | Date): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US");
};

export const formatTime = (timeInHours: number): string => {
  const hours = Math.floor(timeInHours);
  const minutes = Math.round((timeInHours - hours) * 60);
  return `${hours}:${minutes.toString().padStart(2, "0")}`;
};

export const formatDateTime = (date: string | Date): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const calculateDuration = (from: Date, to: Date): string => {
  const diff = to.getTime() - from.getTime();
  const hours = diff / (1000 * 60 * 60);
  return formatTime(hours);
};

export const calculateDeductions = (
  duration: string,
  percentage: number
): string => {
  // Parse duration "HH:MM" to hours
  const [hours, minutes] = duration.split(":").map(Number);
  const totalHours = hours + minutes / 60;

  // Calculate deduction based on effectiveness
  const deductionHours = (totalHours * (100 - percentage)) / 100;

  return formatTime(deductionHours);
};
