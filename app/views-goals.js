/* Home Ledger — Goals view: savings goals with progress, months to go
   and working contributions. */

import { fmt, monthsToGoal } from './money.js';

export function mount(root, ctx) {
  const cards = ctx.goals
    .map((g) => {
      const share = Math.min(100, (g.saved / g.target) * 100);
      const months = monthsToGoal(g);
      const done = g.saved >= g.target;
      return (
        '<article class="goal-card">' +
        '<div class="goal-top"><h2>' + g.name + '</h2><span class="goal-pct">' + share.toFixed(1) + '%</span></div>' +
        '<p class="goal-note">' + g.note + '</p>' +
        '<div class="goal-track"><div class="goal-fill" style="width:' + share.toFixed(1) + '%;background:' + g.color + '"></div></div>' +
        '<p class="goal-nums"><strong>' + fmt(g.saved) + '</strong> of ' + fmt(g.target) + ' · ' + fmt(g.target - g.saved) + ' to go</p>' +
        '<p class="goal-meta">' + (done ? 'Goal reached.' : months === null ? 'No monthly amount set.' : 'About ' + months + ' months to go at ' + fmt(g.monthly) + ' a month.') + '</p>' +
        '<form class="goal-form" data-goal="' + g.id + '">' +
        '<label>Add $<input type="number" min="1" max="10000" step="1" value="50" required></label>' +
        '<button class="btn" type="submit">Add to goal</button>' +
        '<span class="form-msg" role="status"></span>' +
        '</form>' +
        '</article>'
      );
    })
    .join('');

  root.innerHTML =
    '<section class="page-head"><h1>Savings goals</h1>' +
    '<p>Three goals, one order: the emergency fund first. Contributions you add here are saved in this browser and move the progress bars and the months-to-goal straight away.</p></section>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<section class="card"><h2>How big should the emergency fund be?</h2>' +
    '<p>Three to six months of <strong>essential</strong> spending — housing, utilities, groceries, insurance, transport and minimum debt payments. ' +
    'For this household essentials run ' + fmt(3970) + ' a month, so three months is <strong>' + fmt(11910) + '</strong> and six months is <strong>' + fmt(23820) + '</strong>. ' +
    'The fund now holds ' + fmt(8400) + ', which is 70.5% of the three-month target. Before the fund, keep a starter buffer of ' + fmt(1000) + ' in a separate account so a flat tyre never becomes credit-card debt.</p></section>';
  bind(root, ctx);
}

function bind(root, ctx) {
  root.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Math.round(Number(form.querySelector('input').value));
      const msg = form.querySelector('.form-msg');
      if (!amount || amount <= 0) {
        msg.textContent = 'Enter an amount above $0.';
        return;
      }
      ctx.addGoalContribution(form.getAttribute('data-goal'), amount);
      msg.textContent = 'Added ' + fmt(amount) + ' — progress updated.';
    });
  });
}
