/* Home Ledger — Dashboard view: the month at a glance. */

import { fmt, pct1, shortDate } from './money.js';
import { donutSVG, planBar } from './charts.js';
import { HOUSEHOLD, CATEGORIES, BUCKETS } from './data.js';

export function mount(root, ctx) {
  const left = ctx.income - ctx.totalSpent;
  const stats =
    '<section class="stats">' +
    stat('Take-home pay', fmt(ctx.income), 'per month') +
    stat('Spent so far', fmt(ctx.totalSpent), 'of ' + fmt(ctx.totalPlanned) + ' planned') +
    stat('Left to spend', fmt(left), left >= 0 ? 'still in the green' : 'over budget') +
    stat('Savings rate', pct1(ctx.bucketTotals.savings.spent, ctx.income) + '%', fmt(ctx.bucketTotals.savings.spent) + ' saved + extra debt') +
    '</section>';

  const donut = donutSVG(
    BUCKETS.map((b) => ({ label: b.label, value: ctx.bucketTotals[b.id].spent, color: b.color })),
    170,
  );

  const upcoming = ctx.bills
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, 4);
  const upcomingTotal = upcoming.reduce((t, b) => t + b.amount, 0);
  const billsRows = upcoming
    .map(
      (b) =>
        '<li><span class="bill-name">' + b.name + '</span><span class="bill-due">' + shortDate(b.due) + '</span><span class="bill-amt">' + fmt(b.amount) + '</span></li>',
    )
    .join('');

  const bars = CATEGORIES.map((c) =>
    planBar(c.name, c.planned, ctx.spentByCategory[c.id] || 0, c.color),
  ).join('');

  const goalMinis = ctx.goals
    .map((g) => {
      const share = Math.min(100, (g.saved / g.target) * 100);
      return (
        '<li><a href="#/goals"><span class="mini-name">' + g.name + '</span>' +
        '<span class="mini-track"><span class="mini-fill" style="width:' + share.toFixed(1) + '%;background:' + g.color + '"></span></span>' +
        '<span class="mini-num">' + fmt(g.saved) + ' / ' + fmt(g.target) + '</span></a></li>'
      );
    })
    .join('');

  root.innerHTML =
    '<section class="page-head"><h1>November at a glance</h1>' +
    '<p>' + HOUSEHOLD.name + ' · ' + HOUSEHOLD.members + ' people · take-home ' + fmt(ctx.income) + ' a month · as of Nov 28</p></section>' +
    stats +
    '<div class="cols-2">' +
    '<section class="card"><h2>Where the money went</h2>' + donut +
    '<p class="note">Needs run high this month — housing and childcare alone are ' + fmt(1650 + 600) + ' of ' + fmt(ctx.income) + '. See the honest verdict on the <a href="#/planner">planner</a>.</p></section>' +
    '<section class="card"><h2>Bills due in the next 7 days</h2><ul class="bill-list">' + billsRows + '</ul>' +
    '<p class="card-total">Due this week: <strong>' + fmt(upcomingTotal) + '</strong> · <a href="#/bills">all bills</a></p></section>' +
    '</div>' +
    '<section class="card"><h2>Planned vs spent by category</h2>' + bars +
    '<p class="note">Grey is the plan, colour is what actually left the account. Dining out is the only category over plan.</p></section>' +
    '<section class="card"><h2>Savings goals</h2><ul class="mini-goals">' + goalMinis + '</ul></section>';
}

function stat(label, value, sub) {
  return '<div class="stat"><span class="stat-label">' + label + '</span><span class="stat-value">' + value + '</span><span class="stat-sub">' + sub + '</span></div>';
}
