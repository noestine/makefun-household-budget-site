/* Home Ledger — Planner view: the 50/30/20 rule against real numbers. */

import { fmt, pct1 } from './money.js';
import { bucketBar } from './charts.js';
import { BUCKETS } from './data.js';

export function mount(root, ctx) {
  const income = ctx.income;
  const needs = ctx.bucketTotals.needs;
  const wants = ctx.bucketTotals.wants;
  const savings = ctx.bucketTotals.savings;
  const needsPct = (needs.spent / income) * 100;
  const wantsPct = (wants.spent / income) * 100;
  const savingsPct = (savings.spent / income) * 100;
  const needsOver = needs.spent - income * 0.5;
  const savingsShort = income * 0.2 - savings.spent;

  const bars = BUCKETS.map((b) => {
    const actual = (ctx.bucketTotals[b.id].spent / income) * 100;
    return bucketBar(b.label + ' — ' + fmt(ctx.bucketTotals[b.id].spent), actual, b.targetPct, b.color);
  }).join('');

  const verdict =
    '<div class="verdict">' +
    '<h2>The honest verdict</h2>' +
    '<p>Needs take <strong>' + needsPct.toFixed(1) + '%</strong> of take-home pay — ' + fmt(Math.round(needsOver)) + ' over the 50% guideline. ' +
    'That is not a failure of willpower: housing (' + fmt(1650) + ') and childcare (' + fmt(600) + ') alone are 41.7% of income. ' +
    'For a family of four in a city, the 50% needs target is tight, and the plan shows it instead of hiding it.</p>' +
    '<p>Wants sit at <strong>' + wantsPct.toFixed(1) + '%</strong>, well under the 30% guideline — the family already trims fun before it trims savings. ' +
    'Savings and extra debt payoff reach <strong>' + savingsPct.toFixed(1) + '%</strong>, ' + fmt(Math.round(savingsShort)) + ' short of the 20% target. ' +
    'The practical move: keep the automatic ' + fmt(560) + ' savings transfer on payday, and put any month where needs come in under plan straight into the emergency fund.</p>' +
    '</div>';

  root.innerHTML =
    '<section class="page-head"><h1>50/30/20 planner</h1>' +
    '<p>The classic split — 50% needs, 30% wants, 20% savings and debt payoff — measured against this household’s real month. Change the income to see the targets move.</p></section>' +
    '<section class="card"><label class="field-label" for="income-input">Monthly take-home pay</label>' +
    '<div class="income-row"><span class="currency">$</span><input id="income-input" type="number" min="500" max="50000" step="50" value="' + income + '">' +
    '<button class="btn" id="income-apply" type="button">Apply</button>' +
    '<span class="field-hint">Targets below update from this number.</span></div></section>' +
    '<section class="card"><h2>Target vs actual</h2>' + bars +
    '<table class="data-table"><thead><tr><th>Bucket</th><th>Guideline</th><th>Target</th><th>Actual</th><th>Difference</th></tr></thead><tbody>' +
    bucketRow('Needs', 50, income * 0.5, needs.spent) +
    bucketRow('Wants', 30, income * 0.3, wants.spent) +
    bucketRow('Savings & debt', 20, income * 0.2, savings.spent) +
    '</tbody></table></section>' +
    verdict +
    '<section class="card"><h2>How the rule works</h2>' +
    '<p>50/30/20 splits <strong>after-tax</strong> income: half for needs (housing, groceries, transport, utilities, childcare, insurance, minimum debt payments), ' +
    '30% for wants (dining out, entertainment, clothing beyond basics, personal care), 20% for savings and paying down debt faster than the minimum. ' +
    'It is a guideline from Warren and Tyagi’s <em>All Your Worth</em> (2005), not a law — a household whose rent alone is a third of its pay will land over 50% on needs, and the honest response is to protect the 20% savings slice first, then work the biggest need down.</p></section>';
  bind(root, ctx);
}

function bucketRow(name, targetPct, target, actual) {
  const diff = actual - target;
  const cls = diff > 0 ? 'over' : 'under';
  const word = diff > 0 ? 'over by ' + fmt(Math.round(diff)) : 'under by ' + fmt(Math.round(-diff));
  return '<tr><td>' + name + '</td><td>' + targetPct + '%</td><td>' + fmt(Math.round(target)) + '</td><td>' + fmt(actual) + '</td><td class="' + cls + '">' + word + '</td></tr>';
}

function bind(root, ctx) {
  const input = root.querySelector('#income-input');
  const apply = root.querySelector('#income-apply');
  const applyIncome = () => {
    const value = Math.round(Number(input.value));
    if (!value || value < 500 || value > 50000) {
      input.setAttribute('aria-invalid', 'true');
      return;
    }
    ctx.setIncome(value);
  };
  apply.addEventListener('click', applyIncome);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyIncome();
  });
}
