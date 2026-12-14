export function offsetDateISO(daysFromToday) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return offsetDateISO(0);
}

export function formatShortDate(dateStr) {
  if (!dateStr) return 'No date';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(dateStr) {
  if (!dateStr) return 'Not set';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTimestamp(isoString) {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isTaskOverdue(task, workflows = []) {
  if (!task?.dueDate) return false;
  if (isTaskCompleted(task, workflows)) return false;
  return task.dueDate < todayISO();
}

export function isTaskDueToday(task) {
  if (!task?.dueDate) return false;
  return task.dueDate === todayISO();
}

export function isTaskUpcoming(task, days = 7, workflows = []) {
  if (!task?.dueDate) return false;
  if (isTaskCompleted(task, workflows)) return false;
  const today = todayISO();
  const limit = offsetDateISO(days);
  return task.dueDate >= today && task.dueDate <= limit;
}

export function getStatusCategory(statusLabel, workflows = []) {
  if (!statusLabel) return 'pending';
  const normalized = statusLabel.toLowerCase();
  for (const wf of workflows) {
    const found = wf.statuses?.find((s) => s.label.toLowerCase() === normalized);
    if (found) return found.category;
  }
  if (normalized === 'completed' || normalized === 'done' || normalized === 'published' || normalized === 'resolved' || normalized === 'approved') {
    return 'completed';
  }
  if (normalized === 'in progress' || normalized === 'under review' || normalized === 'content creation' || normalized === 'review' || normalized === 'assigned' || normalized === 'processing') {
    return 'in_progress';
  }
  return 'pending';
}

export function isTaskCompleted(task, workflows = []) {
  return getStatusCategory(task?.status, workflows) === 'completed';
}

export function getDaysBetween(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  const s = new Date(sy, sm - 1, sd);
  const e = new Date(ey, em - 1, ed);
  return Math.round((e - s) / (1000 * 60 * 60 * 24));
}

export function getMonthDaysGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startWeekday; i++) {
    const d = new Date(year, month, 1 - (startWeekday - i));
    cells.push({ date: d, iso: toLocalISO(d), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({ date: d, iso: toLocalISO(d), inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].date;
    const d = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
    cells.push({ date: d, iso: toLocalISO(d), inMonth: false });
  }
  return cells;
}

export function toLocalISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
