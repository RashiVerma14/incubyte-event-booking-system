export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatEventDate(dateInput: string): string {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatEventTime(dateInput: string): string {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatDateTimeFull(dateInput: string): string {
  return `${formatEventDate(dateInput)} · ${formatEventTime(dateInput)}`;
}

export function isEventPast(dateInput: string): boolean {
  return new Date(dateInput).getTime() <= Date.now();
}
