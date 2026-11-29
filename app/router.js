/* Home Ledger — hash router: one route per page, every page reached
   from the nav. After each render it raises window.__shotReady so a
   screenshot run knows the page has settled. */

import { mount as mountDashboard } from './views-dashboard.js';
import { mount as mountPlanner } from './views-planner.js';
import { mount as mountExpenses } from './views-expenses.js';
import { mount as mountGoals } from './views-goals.js';
import { mount as mountBills } from './views-bills.js';
import { mount as mountGuide } from './views-guide.js';

const ROUTES = {
  '': { mount: mountDashboard, title: 'Home Ledger — Household Budget', nav: 'dashboard' },
  '/': { mount: mountDashboard, title: 'Home Ledger — Household Budget', nav: 'dashboard' },
  '/planner': { mount: mountPlanner, title: 'Planner — Home Ledger', nav: 'planner' },
  '/expenses': { mount: mountExpenses, title: 'Expenses — Home Ledger', nav: 'expenses' },
  '/goals': { mount: mountGoals, title: 'Savings Goals — Home Ledger', nav: 'goals' },
  '/bills': { mount: mountBills, title: 'Bills — Home Ledger', nav: 'bills' },
  '/guide': { mount: mountGuide, title: 'Budget Guide — Home Ledger', nav: 'guide' },
};

function currentPath() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/';
}

export function renderRoute(ctx) {
  const path = currentPath();
  const route = ROUTES[path];
  const view = document.getElementById('view');
  window.__shotReady = false;
  route.mount(view, ctx);
  document.title = route.title;
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-nav') === route.nav);
  });
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.setTimeout(() => {
      window.__shotReady = true;
    }, 60);
  });
}
