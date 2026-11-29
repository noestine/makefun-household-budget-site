/* Home Ledger — charts drawn as inline SVG, no library, no images.
   A donut shows the share of each slice; a bar row compares planned
   against spent for one category or bucket. */

export function donutSVG(segments, size) {
  const total = segments.reduce((t, s) => t + s.value, 0) || 1;
  const radius = 42;
  const circle = 2 * Math.PI * radius;
  let offset = 0;
  const rings = segments
    .map((s) => {
      const frac = s.value / total;
      const len = Math.max(frac * circle - 1.5, 0);
      const ring =
        '<circle cx="60" cy="60" r="' + radius + '" fill="none" stroke="' + s.color +
        '" stroke-width="17" stroke-dasharray="' + len.toFixed(2) + ' ' + circle.toFixed(2) +
        '" stroke-dashoffset="' + (-offset).toFixed(2) + '" />';
      offset += frac * circle;
      return ring;
    })
    .join('');
  const legend = segments
    .map((s) => {
      const share = ((s.value / total) * 100).toFixed(1);
      return (
        '<div class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
        '<span class="legend-name">' + s.label + '</span>' +
        '<span class="legend-val">' + share + '%</span></div>'
      );
    })
    .join('');
  return (
    '<div class="donut-wrap">' +
    '<svg class="donut" width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Spending by bucket">' +
    '<circle cx="60" cy="60" r="' + radius + '" fill="none" stroke="#ece7db" stroke-width="17" />' +
    rings +
    '<text x="60" y="56" text-anchor="middle" class="donut-center-num">' + sTotal(total) + '</text>' +
    '<text x="60" y="72" text-anchor="middle" class="donut-center-lab">spent</text>' +
    '</svg>' +
    '<div class="legend">' + legend + '</div>' +
    '</div>'
  );
}

function sTotal(total) {
  return '$' + Math.round(total).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function planBar(label, planned, spent, color) {
  const top = Math.max(planned, spent, 1);
  const plannedW = (planned / top) * 100;
  const spentW = (spent / top) * 100;
  const over = spent > planned;
  return (
    '<div class="plan-row">' +
    '<div class="plan-head"><span class="plan-name">' + label + '</span>' +
    '<span class="plan-nums">' + sTotal(spent) + ' of ' + sTotal(planned) + (over ? ' — over by ' + sTotal(spent - planned) : '') + '</span></div>' +
    '<div class="plan-track"><div class="plan-planned" style="width:' + plannedW.toFixed(1) + '%"></div>' +
    '<div class="plan-spent' + (over ? ' over' : '') + '" style="width:' + spentW.toFixed(1) + '%;background:' + color + '"></div></div>' +
    '</div>'
  );
}

export function bucketBar(label, actual, target, color) {
  const top = Math.max(actual, target, 1);
  const actualW = (actual / top) * 100;
  const targetW = (target / top) * 100;
  return (
    '<div class="plan-row">' +
    '<div class="plan-head"><span class="plan-name">' + label + '</span>' +
    '<span class="plan-nums">' + actual.toFixed(1) + '% actual · ' + target.toFixed(1) + '% target</span></div>' +
    '<div class="plan-track"><div class="plan-planned" style="width:' + targetW.toFixed(1) + '%"></div>' +
    '<div class="plan-spent" style="width:' + actualW.toFixed(1) + '%;background:' + color + '"></div></div>' +
    '</div>'
  );
}
