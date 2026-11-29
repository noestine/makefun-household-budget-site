/* Home Ledger — entry point: builds the month's numbers from the data
   rows plus anything saved in this browser, then hands the page to the
   router. Every total is computed here, never typed in. */

import { HOUSEHOLD, CATEGORIES, BUCKETS, EXPENSES, BILLS, GOALS } from './data.js';
import { sum } from './money.js';
import {
  getAddedExpenses,
  addExpense as saveExpense,
  getBillPaidMap,
  setBillPaid as saveBillPaid,
  getGoalExtraMap,
  addGoalExtra as saveGoalExtra,
} from './store.js';
import { renderRoute } from './router.js';

let income = HOUSEHOLD.income;
let expenseFilter = 'all';

function buildCtx() {
  const expenses = EXPENSES.concat(getAddedExpenses());
  const billPaid = getBillPaidMap();
  const goalExtra = getGoalExtraMap();

  const spentByCategory = {};
  CATEGORIES.forEach((c) => {
    spentByCategory[c.id] = sum(
      expenses.filter((e) => e.category === c.id),
      (e) => e.amount,
    );
  });

  const bucketTotals = {};
  BUCKETS.forEach((b) => {
    const cats = CATEGORIES.filter((c) => c.bucket === b.id);
    bucketTotals[b.id] = {
      planned: sum(cats, (c) => c.planned),
      spent: sum(cats, (c) => spentByCategory[c.id] || 0),
    };
  });

  const totalPlanned = sum(CATEGORIES, (c) => c.planned);
  const totalSpent = sum(expenses, (e) => e.amount);

  const bills = BILLS.map((b) => ({
    id: b.id,
    name: b.name,
    amount: b.amount,
    due: b.due,
    paid: billPaid[b.id] !== undefined ? billPaid[b.id] : b.paid,
  }));

  const goals = GOALS.map((g) => ({
    id: g.id,
    name: g.name,
    note: g.note,
    target: g.target,
    saved: g.saved + (Number(goalExtra[g.id]) || 0),
    monthly: g.monthly,
    color: g.color,
  }));

  return {
    income,
    expenses,
    bills,
    goals,
    spentByCategory,
    bucketTotals,
    totalPlanned,
    totalSpent,
    expenseFilter,
    setIncome(value) {
      income = value;
      renderRoute(buildCtx());
    },
    setExpenseFilter(value) {
      expenseFilter = value;
      renderRoute(buildCtx());
    },
    addExpense(expense) {
      saveExpense(expense);
      renderRoute(buildCtx());
    },
    setBillPaid(id, paid) {
      saveBillPaid(id, paid);
      renderRoute(buildCtx());
    },
    addGoalContribution(id, amount) {
      saveGoalExtra(id, amount);
      renderRoute(buildCtx());
    },
  };
}

window.addEventListener('hashchange', () => renderRoute(buildCtx()));
renderRoute(buildCtx());
