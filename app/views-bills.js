/* Home Ledger — Bills view: what is due, what is paid, with working
   paid toggles saved in this browser. */

import { fmt, shortDate } from './money.js';

export function mount(root, ctx) {
  const paidCount = ctx.bills.filter((b) => b.paid).length;
  const unpaid = ctx.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((t, b) => t + b.amount, 0);
  const next = unpaid.slice().sort((a, b) => (a.due < b.due ? -1 : 1))[0];

  const rows = ctx.bills
    .slice()
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map((b) => {
      const status = b.paid ? '<span class="pill paid">Paid</span>' : '<span class="pill due">Unpaid</span>';
      const action = b.paid ? 'Mark unpaid' : 'Mark paid';
      return (
        '<tr><td>' + b.name + '</td><td>' + shortDate(b.due) + '</td><td class="num">' + fmt(b.amount) + '</td>' +
        '<td>' + status + '</td>' +
        '<td><button type="button" class="btn small" data-bill="' + b.id + '" data-paid="' + (b.paid ? '0' : '1') + '">' + action + '</button></td></tr>'
      );
    })
    .join('');

  root.innerHTML =
    '<section class="page-head"><h1>Bills & due dates</h1>' +
    '<p>' + paidCount + ' of ' + ctx.bills.length + ' bills paid · ' + fmt(unpaidTotal) + ' still to pay' +
    (next ? ' · next up: ' + next.name + ' (' + fmt(next.amount) + ', ' + shortDate(next.due) + ')' : '') +
    '. Tap a button to flip a bill — it stays flipped in this browser.</p></section>' +
    '<section class="card"><table class="data-table"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td colspan="2">Still to pay</td><td class="num"><strong>' + fmt(unpaidTotal) + '</strong></td><td colspan="2"></td></tr></tfoot></table>' +
    '<p class="note">Tip that actually works: set every bill to auto-pay at least the minimum, then check this page once a week. A missed due date costs more in late fees than a month of careful grocery shopping saves.</p></section>';
  bind(root, ctx);
}

function bind(root, ctx) {
  root.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.setBillPaid(btn.getAttribute('data-bill'), btn.getAttribute('data-paid') === '1');
    });
  });
}
