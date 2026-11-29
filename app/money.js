/* Home Ledger — money formatting and small arithmetic helpers. */

export function fmt(n) {
  const v = Math.round(Number(n) || 0);
  return '$' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function fmtSigned(n) {
  const v = Math.round(Number(n) || 0);
  return (v < 0 ? '−$' : '+$') + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return (Number(part) / Number(whole)) * 100;
}

export function pct1(part, whole) {
  return pct(part, whole).toFixed(1);
}

export function sum(list, pick) {
  return list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);
}

export function clamp(n, low, high) {
  return Math.min(high, Math.max(low, n));
}

export function monthsToGoal(goal) {
  const left = goal.target - goal.saved;
  if (left <= 0) return 0;
  if (!goal.monthly || goal.monthly <= 0) return null;
  return Math.ceil(left / goal.monthly);
}

export function shortDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = Number(parts[1]);
  return months[m - 1] + ' ' + Number(parts[2]);
}
