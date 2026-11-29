/* Home Ledger — Expenses view: the November tracker with a working
   add-expense form and bucket filters. */

import { fmt, shortDate } from './money.js';
import { CATEGORIES } from './data.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mount(root, ctx) {
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'needs', label: 'Needs' },
    { id: 'wants', label: 'Wants' },
    { id: 'savings', label: 'Savings & debt' },
  ];
  const buttons = filters
    .map(
      (f) =>
        '<button type="button" class="chip' + (ctx.expenseFilter === f.id ? ' active' : '') + '" data-filter="' + f.id + '">' + f.label + '</button>',
    )
    .join('');

  const rows = ctx.expenses
    .filter((e) => ctx.expenseFilter === 'all' || categoryBucket(e.category) === ctx.expenseFilter)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((e) => {
      const cat = CATEGORIES.find((c) => c.id === e.category);
      const catName = cat ? cat.name : e.category;
      return (
        '<tr><td>' + shortDate(e.date) + '</td><td>' + esc(e.name) + '</td><td>' + catName + '</td><td class="num">' + fmt(e.amount) + '</td></tr>'
      );
    })
    .join('');

  const shownTotal = ctx.expenses
    .filter((e) => ctx.expenseFilter === 'all' || categoryBucket(e.category) === ctx.expenseFilter)
    .reduce((t, e) => t + e.amount, 0);

  const options = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');

  root.innerHTML =
    '<section class="page-head"><h1>November expenses</h1>' +
    '<p>Every dollar that left the account, as of Nov 28. Add an expense and it is saved in this browser and counted in every total on the site.</p></section>' +
    '<section class="card"><div class="chip-row">' + buttons + '</div>' +
    '<table class="data-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td colspan="3">Shown total</td><td class="num"><strong>' + fmt(shownTotal) + '</strong></td></tr></tfoot></table>' +
    '<p class="note">' + ctx.expenses.length + ' expenses · ' + fmt(ctx.totalSpent) + ' spent in total · ' + fmt(ctx.income - ctx.totalSpent) + ' left of ' + fmt(ctx.income) + ' income.</p></section>' +
    '<section class="card"><h2>Add an expense</h2>' +
    '<form id="expense-form" class="form-grid">' +
    '<label>Date<input type="date" id="exp-date" value="2026-11-28" required></label>' +
    '<label>What<input type="text" id="exp-name" maxlength="80" placeholder="e.g. Weekly groceries" required></label>' +
    '<label>Category<select id="exp-category">' + options + '</select></label>' +
    '<label>Amount ($) <input type="number" id="exp-amount" min="1" max="10000" step="1" placeholder="0" required></label>' +
    '<button class="btn" type="submit">Add expense</button>' +
    '<span class="form-msg" id="exp-msg" role="status"></span>' +
    '</form></section>';
  bind(root, ctx);
}

function categoryBucket(categoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  return cat ? cat.bucket : '';
}

function bind(root, ctx) {
  root.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.setExpenseFilter(btn.getAttribute('data-filter'));
    });
  });
  const form = root.querySelector('#expense-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = root.querySelector('#exp-msg');
    const name = root.querySelector('#exp-name').value.trim();
    const amount = Math.round(Number(root.querySelector('#exp-amount').value));
    const date = root.querySelector('#exp-date').value;
    const category = root.querySelector('#exp-category').value;
    if (!name || !amount || amount <= 0 || !date || !category) {
      msg.textContent = 'Fill in what, how much and when — all four fields are needed.';
      return;
    }
    ctx.addExpense({ date, name, category, amount });
    msg.textContent = 'Added ' + fmt(amount) + ' for ' + name + '. Totals updated everywhere.';
    form.reset();
    root.querySelector('#exp-date').value = '2026-11-28';
  });
}
