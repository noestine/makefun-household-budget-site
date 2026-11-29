# Home Ledger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/noestine/makefun-household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/noestine/makefun-household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A working household budget site for the Rivera family — four people, $5,400 take-home a month, November 2026. Six pages, all reached from the nav: a dashboard of the month at a glance, a 50/30/20 planner with an honest verdict, an expense tracker you can add to, savings goals with months-to-go, bills with paid toggles, and a plain-English budgeting guide.

Every total is computed from the expense rows, never typed in. Needs run 73.5% of income this month — the site shows that instead of hiding it. Changes you make (added expenses, paid bills, goal contributions) are saved in the browser's local storage and counted everywhere on the site.

Static files only, no framework, no network requests: `app/` holds the site, `main.ts` hands it in, `screenshots/` holds four renders of it running. Serve it locally with `node serve.ts` and open http://localhost:8080.
