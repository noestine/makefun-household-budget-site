/* Home Ledger — the Rivera household budget data.
   Every total on the site is computed from these rows, never hard-coded:
   income 5,400 equals the sum of the planned category amounts. */

export const HOUSEHOLD = {
  name: 'The Rivera Family',
  members: 4,
  month: 'November 2026',
  income: 5400,
};

export const BUCKETS = [
  { id: 'needs', label: 'Needs', targetPct: 50, color: '#2e7d5b' },
  { id: 'wants', label: 'Wants', targetPct: 30, color: '#d97706' },
  { id: 'savings', label: 'Savings & debt', targetPct: 20, color: '#2563eb' },
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', bucket: 'needs', planned: 1650, color: '#1e5c46' },
  { id: 'groceries', name: 'Groceries', bucket: 'needs', planned: 720, color: '#2e7d5b' },
  { id: 'transport', name: 'Transport', bucket: 'needs', planned: 430, color: '#3f8f6b' },
  { id: 'utilities', name: 'Utilities', bucket: 'needs', planned: 260, color: '#57a773' },
  { id: 'childcare', name: 'Childcare', bucket: 'needs', planned: 600, color: '#7fb069' },
  { id: 'insurance', name: 'Insurance', bucket: 'needs', planned: 310, color: '#a3b86b' },
  { id: 'dining', name: 'Dining out', bucket: 'wants', planned: 220, color: '#d97706' },
  { id: 'entertainment', name: 'Entertainment', bucket: 'wants', planned: 150, color: '#e09132' },
  { id: 'clothing', name: 'Clothing', bucket: 'wants', planned: 120, color: '#e8a94e' },
  { id: 'personal', name: 'Personal care', bucket: 'wants', planned: 180, color: '#eda93f' },
  { id: 'savings', name: 'Savings', bucket: 'savings', planned: 560, color: '#2563eb' },
  { id: 'debt', name: 'Extra debt payoff', bucket: 'savings', planned: 200, color: '#5b83d6' },
];

/* November expenses, as of Nov 28. Category sums:
   housing 1650, groceries 684, transport 402, utilities 238, childcare 600,
   insurance 310, dining 246, entertainment 132, clothing 89, personal 164,
   savings 560, debt 200 — total spent 5,275 of 5,400 income. */
export const EXPENSES = [
  { date: '2026-11-01', name: 'Rent — Maple St apartment', category: 'housing', amount: 1650 },
  { date: '2026-11-01', name: 'Transfer to emergency savings', category: 'savings', amount: 560 },
  { date: '2026-11-02', name: 'Monthly transit pass', category: 'transport', amount: 120 },
  { date: '2026-11-03', name: 'Weekly groceries — Market Fresh', category: 'groceries', amount: 186 },
  { date: '2026-11-05', name: 'Gas — Route 9 station', category: 'transport', amount: 142 },
  { date: '2026-11-07', name: 'Dinner out — Taco Verde', category: 'dining', amount: 86 },
  { date: '2026-11-08', name: 'Electric bill — City Power', category: 'utilities', amount: 128 },
  { date: '2026-11-09', name: 'Movie night — family of four', category: 'entertainment', amount: 72 },
  { date: '2026-11-10', name: 'Weekly groceries — Market Fresh', category: 'groceries', amount: 174 },
  { date: '2026-11-12', name: 'Internet — Fiber 300', category: 'utilities', amount: 110 },
  { date: '2026-11-14', name: 'Gas — Route 9 station', category: 'transport', amount: 140 },
  { date: '2026-11-15', name: 'Childcare — Little Oaks', category: 'childcare', amount: 600 },
  { date: '2026-11-16', name: 'Takeout — Noodle House', category: 'dining', amount: 74 },
  { date: '2026-11-17', name: 'Weekly groceries — Market Fresh', category: 'groceries', amount: 159 },
  { date: '2026-11-18', name: 'Home & auto insurance', category: 'insurance', amount: 310 },
  { date: '2026-11-19', name: 'Kids’ shoes — Payless Corner', category: 'clothing', amount: 89 },
  { date: '2026-11-20', name: 'Pharmacy & haircut', category: 'personal', amount: 164 },
  { date: '2026-11-21', name: 'Streaming + game night snacks', category: 'entertainment', amount: 60 },
  { date: '2026-11-22', name: 'Sunday lunch out — Diner 54', category: 'dining', amount: 86 },
  { date: '2026-11-24', name: 'Weekly groceries — Market Fresh', category: 'groceries', amount: 165 },
  { date: '2026-11-25', name: 'Extra loan payment', category: 'debt', amount: 200 },
];

export const BILLS = [
  { id: 'b1', name: 'Rent — Maple St apartment', amount: 1650, due: '2026-11-01', paid: true },
  { id: 'b2', name: 'Electric — City Power', amount: 128, due: '2026-11-08', paid: true },
  { id: 'b3', name: 'Internet — Fiber 300', amount: 110, due: '2026-11-12', paid: true },
  { id: 'b4', name: 'Childcare — Little Oaks', amount: 600, due: '2026-11-15', paid: true },
  { id: 'b5', name: 'Home & auto insurance', amount: 310, due: '2026-11-18', paid: true },
  { id: 'b6', name: 'Water — City Water', amount: 64, due: '2026-11-21', paid: true },
  { id: 'b7', name: 'Mobile — two lines', amount: 85, due: '2026-11-28', paid: false },
  { id: 'b8', name: 'Credit card — minimum payment', amount: 240, due: '2026-11-30', paid: false },
  { id: 'b9', name: 'Gym — family plan', amount: 45, due: '2026-12-02', paid: false },
  { id: 'b10', name: 'School lunches — December', amount: 96, due: '2026-12-04', paid: false },
];

/* Essentials (needs) total 3,970 a month, so the emergency fund targets
   3 months = 11,910 and 6 months = 23,820. */
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: '3 months of essentials — the safety net first', target: 11910, saved: 8400, monthly: 300, color: '#2e7d5b' },
  { id: 'vacation', name: 'Summer vacation', note: 'Beach trip for four, flights included', target: 2400, saved: 1650, monthly: 120, color: '#d97706' },
  { id: 'car', name: 'Next car', note: 'Replace the 2012 sedan before it quits', target: 6000, saved: 1200, monthly: 140, color: '#2563eb' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function bucketById(id) {
  return BUCKETS.find((b) => b.id === id) || null;
}
