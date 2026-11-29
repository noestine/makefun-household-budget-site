/* Home Ledger — Guide view: how to run a household budget, with a
   worked example at this household's own income. */

import { fmt } from './money.js';

export function mount(root, ctx) {
  root.innerHTML =
    '<section class="page-head"><h1>How to run a household budget</h1>' +
    '<p>Four rules that survive contact with a real month. No jargon, no app to install — a page, a pencil, and a payday routine.</p></section>' +
    '<section class="card"><h2>1. Split it 50 / 30 / 20</h2>' +
    '<p>After-tax pay goes three ways: 50% needs, 30% wants, 20% savings and extra debt payoff. Needs are the bills that keep the lights on — housing, groceries, transport, utilities, childcare, insurance and minimum debt payments. Wants are the choices — dining out, streaming, new clothes. The split comes from Warren and Tyagi’s <em>All Your Worth</em> (2005). Treat it as a compass, not a court order: if rent eats 35% of pay, needs will run over 50%, and the fix is to protect the savings slice first, not to pretend the numbers add up.</p></section>' +
    '<section class="card"><h2>2. Build the emergency fund before anything fancy</h2>' +
    '<p>Three to six months of essential spending, in a separate savings account you can reach in a day but never see on a debit card. Essentials for this household are ' + fmt(3970) + ' a month, so the targets are ' + fmt(11910) + ' (three months) and ' + fmt(23820) + ' (six months). Start with a ' + fmt(1000) + ' starter buffer — that alone turns most bad weeks into annoyances instead of debts.</p></section>' +
    '<section class="card"><h2>3. Pay yourself first</h2>' +
    '<p>Move the savings transfer to payday, before the month’s spending starts. This household moves ' + fmt(560) + ' to savings the day pay lands, plus ' + fmt(200) + ' extra against the loan. What is left is the budget — not the other way round. Saving “whatever is left at month end” reliably saves nothing.</p></section>' +
    '<section class="card"><h2>4. One weekly check, ten minutes</h2>' +
    '<p>Every Sunday: open the expenses page, add anything missing, and look at the two numbers that matter — spent so far and left to spend. If dining out is already over plan by the 15th, cook the rest of the month. Budgets fail quietly, in small daily amounts, and a weekly look is what catches them.</p></section>' +
    '<section class="card"><h2>Worked example — ' + fmt(ctx.income) + ' a month</h2>' +
    '<table class="data-table"><thead><tr><th>Bucket</th><th>Guideline</th><th>Target</th><th>This household</th></tr></thead><tbody>' +
    '<tr><td>Needs</td><td>50%</td><td>' + fmt(Math.round(ctx.income * 0.5)) + '</td><td>' + fmt(ctx.bucketTotals.needs.spent) + ' — over, mostly rent + childcare</td></tr>' +
    '<tr><td>Wants</td><td>30%</td><td>' + fmt(Math.round(ctx.income * 0.3)) + '</td><td>' + fmt(ctx.bucketTotals.wants.spent) + ' — under, already trimmed</td></tr>' +
    '<tr><td>Savings & debt</td><td>20%</td><td>' + fmt(Math.round(ctx.income * 0.2)) + '</td><td>' + fmt(ctx.bucketTotals.savings.spent) + ' — close, ' + fmt(Math.round(ctx.income * 0.2) - ctx.bucketTotals.savings.spent) + ' short</td></tr>' +
    '</tbody></table>' +
    '<p class="note">The Rivera numbers are an original worked example for this site. Your numbers will differ — the method is the same: write down what comes in, write down what goes out, and make the savings transfer before the spending starts.</p></section>';
}
