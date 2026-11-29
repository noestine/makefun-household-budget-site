/* Home Ledger — saved state in localStorage, always wrapped so the
   site renders its defaults even when storage is unavailable. */

const KEYS = {
  addedExpenses: 'homeledger.added-expenses.v1',
  billPaid: 'homeledger.bill-paid.v1',
  goalExtra: 'homeledger.goal-extra.v1',
};

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    /* Storage full or blocked: the site keeps working in memory. */
  }
}

export function getAddedExpenses() {
  const list = read(KEYS.addedExpenses, []);
  return Array.isArray(list) ? list : [];
}

export function addExpense(expense) {
  const list = getAddedExpenses();
  list.push(expense);
  write(KEYS.addedExpenses, list);
  return list;
}

export function getBillPaidMap() {
  const map = read(KEYS.billPaid, {});
  return map && typeof map === 'object' ? map : {};
}

export function setBillPaid(id, paid) {
  const map = getBillPaidMap();
  map[id] = paid;
  write(KEYS.billPaid, map);
  return map;
}

export function getGoalExtraMap() {
  const map = read(KEYS.goalExtra, {});
  return map && typeof map === 'object' ? map : {};
}

export function addGoalExtra(id, amount) {
  const map = getGoalExtraMap();
  map[id] = (Number(map[id]) || 0) + amount;
  write(KEYS.goalExtra, map);
  return map;
}
