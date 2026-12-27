const img = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&fit=crop`;
// ids match the homes in the KeyTrack CRM demo so enquiries land on the right record.
const HOMES = [
  { id: 1, name: '14 Harbour View', area: 'Waterfront', price: 425000, beds: 2, baths: 2, sqft: 1080, mins: 10, x: 150, y: 230, photo: '1512917774080-9991f1c4c750', fees: 220, about: 'A bright apartment with a private terrace, a short walk from the marina.' },
  { id: 2, name: '8 Maple Court', area: 'Oakridge', price: 610000, beds: 4, baths: 3, sqft: 2450, mins: 25, x: 420, y: 120, photo: '1570129477492-45c003edd2be', fees: 40, about: 'A family house with a wraparound porch and a large lawn on a quiet court.' },
  { id: 3, name: '22 King Street Loft', area: 'Old Town', price: 355000, beds: 1, baths: 1, sqft: 860, mins: 5, x: 280, y: 190, photo: '1522708323590-d24dbb6b0267', fees: 180, about: 'An open loft with tall windows above the cafés of Old Town.' },
  { id: 4, name: 'Willow Farm', area: 'North Fields', price: 940000, beds: 5, baths: 4, sqft: 3900, mins: 45, x: 300, y: 50, photo: '1564013799919-ab600027ffc6', fees: 0, about: 'A country home with a pool, gardens and room for a home office.' },
  { id: 5, name: '3 Orchard Lane', area: 'Oakridge', price: 515000, beds: 3, baths: 2, sqft: 1720, mins: 20, x: 465, y: 165, photo: '1600566753190-17f0baa2a6c3', fees: 60, about: 'A newly built townhouse with timber cladding and a sheltered courtyard.' },
  { id: 6, name: '41 Beacon Road', area: 'Waterfront', price: 780000, beds: 3, baths: 3, sqft: 1990, mins: 15, x: 105, y: 285, photo: '1600596542815-ffad4c1539a9', fees: 410, about: 'A penthouse-style home with a pool deck and open water views.' },
];
const RATE_PER_SQFT = { Waterfront: 390, Oakridge: 270, 'Old Town': 405, 'North Fields': 240 };
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const home = id => HOMES.find(h => h.id === Number(id));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: page still works */ } },
};
let saved = store.get('harbourline-saved', []);
const compare = new Set();

function costs(h) {
  const f = $('#money').elements;
  const deposit = Math.min(Math.max(Number(f.deposit.value) || 0, 0), h.price);
  const loan = h.price - deposit, r = (Number(f.rate.value) || 0) / 1200, n = Number(f.years.value) * 12;
  const mortgage = r ? loan * r / (1 - (1 + r) ** -n) : loan / n;
  const tax = h.price * .011 / 12, insurance = h.price * .0035 / 12;
  return { deposit, loan, mortgage, tax, insurance, fees: h.fees, total: mortgage + tax + insurance + h.fees, cash: deposit + h.price * .03 };
}
function filtered() {
  const f = $('#filters').elements;
  return HOMES.filter(h => costs(h).total <= f.max.value && h.mins <= f.commute.value && h.beds >= f.beds.value)
    .sort((a, b) => f.sort.value === 'high' ? b.price - a.price : f.sort.value === 'near' ? a.mins - b.mins : costs(a).total - costs(b).total);
}
const card = h => `<article class="card"><img src="${img(h.photo)}" alt="${h.name}" loading="lazy" data-open="${h.id}">
  <h3>${h.name}</h3><div class="monthly">${money(costs(h).total)} a month</div>
  <div class="muted">${money(h.price)} · ${h.beds} bed · ${h.baths} bath · ${h.sqft.toLocaleString('en-US')} sq ft<br>${h.area}, ${h.mins} minutes to the centre</div>
  <div class="actions"><button class="btn primary" data-open="${h.id}">View and book</button><button class="btn" data-save="${h.id}" aria-pressed="${saved.includes(h.id)}">${saved.includes(h.id) ? 'Saved' : 'Save'}</button><button class="btn" data-compare="${h.id}" aria-pressed="${compare.has(h.id)}">Compare</button></div></article>`;

function drawMap(list) {
  const on = new Set(list.map(h => h.id));
  $('#mapBox').innerHTML = `<svg viewBox="0 0 560 360" role="img" aria-label="Simple area map of the homes"><rect width="560" height="360" fill="#e8eefb"/>
    <path d="M0 215C90 205 110 300 215 360H0Z" fill="#a9c6ee"/><path d="M0 190C150 180 260 210 560 95M280 0V360M120 40L470 330" stroke="#fff" stroke-width="10" fill="none"/>
    <circle cx="280" cy="180" r="52" fill="none" stroke="#1746a2" stroke-dasharray="5 6"/><text x="300" y="250" font-size="13" fill="#55677a">City centre</text>
    ${HOMES.map(h => `<g class="pin" data-open="${h.id}" opacity="${on.has(h.id) ? 1 : .25}"><circle cx="${h.x}" cy="${h.y}" r="11" fill="#1746a2" stroke="#fff" stroke-width="3"/><text x="${h.x}" y="${h.y - 18}" text-anchor="middle" font-size="13" font-weight="600" fill="#102333">${Math.round(h.price / 1000)}k</text><title>${h.name}</title></g>`).join('')}</svg>`;
  $('#areas').innerHTML = Object.keys(RATE_PER_SQFT).map(a => `<li><b>${a}</b><br><span class="muted">${list.filter(h => h.area === a).length} matching, about ${money(RATE_PER_SQFT[a])} per sq ft</span></li>`).join('');
}
function drawCosts() {
  const c = costs(home($('#costHome').value));
  $('#costOut').innerHTML = [['Mortgage', c.mortgage], ['Property tax (about 1.1% a year)', c.tax], ['Insurance (about 0.35% a year)', c.insurance], ['Building or estate fees', c.fees]]
    .map(([k, v]) => `<div class="line"><span>${k}</span><b>${money(v)}</b></div>`).join('')
    + `<div class="line"><span>Total each month</span><span class="monthly">${money(c.total)}</span></div><p>Cash needed on day one: <b>${money(c.cash)}</b> (deposit plus about 3% closing costs).</p>`;
}
function render() {
  const list = filtered(), f = $('#filters').elements;
  $('#maxOut').textContent = money(f.max.value);
  $('#commuteOut').textContent = 'up to ' + f.commute.value;
  $('#count').textContent = `${list.length} of ${HOMES.length} homes match`;
  $('#grid').innerHTML = list.map(card).join('') || '<p>No homes match. Raise the monthly amount or allow a longer journey.</p>';
  drawMap(list); drawCosts();
  $('[data-saved]').textContent = `Saved (${saved.length})`;
  const tray = $('#tray');
  tray.hidden = !compare.size;
  tray.innerHTML = `<span>${compare.size} to compare (3 at most)</span><button class="btn" data-show-compare ${compare.size < 2 ? 'disabled' : ''}>Compare now</button><button class="btn" data-clear>Clear</button>`;
}

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 3200);
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<button class="btn close" data-close>Close</button>${html}`; if (!m.open) m.showModal(); m.scrollTop = 0; }
// Leaves the enquiry where the CRM demo picks it up (works when both are on the same website address).
function sendToCrm(lead) { store.set('keytrack-inbox', [...store.get('keytrack-inbox', []), { ...lead, at: Date.now() }]); }

function openHome(id) {
  const h = home(id), c = costs(h), min = new Date(Date.now() + 864e5).toLocaleDateString('en-CA');
  modal(`<h2>${h.name}</h2><img src="${img(h.photo, 1200)}" alt="${h.name}"><p>${h.about}</p>
    <p><span class="monthly">${money(c.total)} a month</span> · ${money(h.price)} · ${h.beds} bed · ${h.sqft.toLocaleString('en-US')} sq ft</p>
    <h3>Book a viewing</h3><form class="fields" data-book="${h.id}"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Day<input name="day" type="date" min="${min}" value="${min}" required></label><label>Time<select name="time"><option>10:00</option><option>12:00</option><option>15:00</option><option>17:30</option></select></label><button class="btn primary wide">Request viewing</button></form>`);
}
function table(ids, title) {
  const list = ids.map(home);
  if (!list.length) return modal(`<h2>${title}</h2><p>Nothing here yet. Select Save on a home you like.</p>`);
  const rows = [['Monthly cost', h => money(costs(h).total)], ['Price', h => money(h.price)], ['Cash on day one', h => money(costs(h).cash)], ['Bedrooms', h => h.beds], ['Size', h => h.sqft.toLocaleString('en-US') + ' sq ft'], ['Price per sq ft', h => money(h.price / h.sqft)], ['Minutes to centre', h => h.mins]];
  modal(`<h2>${title}</h2><div class="scroll"><table><tr><th></th>${list.map(h => `<th><a href="#homes" data-open="${h.id}">${h.name}</a></th>`).join('')}</tr>${rows.map(([k, f]) => `<tr><td>${k}</td>${list.map(h => `<td>${f(h)}</td>`).join('')}</tr>`).join('')}</table></div>`);
}

document.addEventListener('click', e => {
  const hit = s => e.target.closest(s);
  let el;
  if ((el = hit('[data-open]'))) { e.preventDefault(); openHome(el.dataset.open); }
  else if (hit('[data-close]')) $('#modal').close();
  else if ((el = hit('[data-save]'))) { const id = Number(el.dataset.save); saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; store.set('harbourline-saved', saved); render(); }
  else if ((el = hit('[data-compare]'))) { const id = Number(el.dataset.compare); if (compare.has(id)) compare.delete(id); else if (compare.size < 3) compare.add(id); else toast('Compare up to 3 homes. Remove one first.'); render(); }
  else if (hit('[data-show-compare]')) table([...compare], 'Side by side');
  else if (hit('[data-clear]')) { compare.clear(); render(); }
  else if (hit('[data-saved]')) table(saved, 'Your saved homes');
});
$('#money').addEventListener('input', render);
$('#money').addEventListener('submit', e => e.preventDefault());
$('#filters').addEventListener('input', render);
$('#costHome').addEventListener('change', drawCosts);
document.addEventListener('submit', e => {
  const form = e.target;
  if (form.dataset.book) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form)), h = home(form.dataset.book);
    sendToCrm({ name: f.name, email: f.email, home: h.id, text: `Viewing request for ${h.name} on ${f.day} at ${f.time}` });
    modal(`<h2>Request received</h2><p>Thanks ${esc(f.name)}. This is a demo, so no booking was made and nothing was sent. In a live site the agent would confirm ${esc(f.day)} at ${esc(f.time)}.</p>`);
  }
  if (form.id === 'valuation') {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const mid = RATE_PER_SQFT[f.area] * f.sqft * Number(f.condition) * (1 + (f.beds - 3) * .03);
    $('#estimate').innerHTML = `Estimated range: <span class="monthly">${money(mid * .93)} to ${money(mid * 1.07)}</span><br><span class="muted">An illustration from made-up area averages, not a valuation.</span>`;
    sendToCrm({ name: f.name, email: f.email, home: 1, text: `Seller enquiry: ${f.sqft} sq ft, ${f.beds} bed in ${f.area}` });
  }
});

$('#costHome').innerHTML = HOMES.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
$('#valuation').elements.area.innerHTML = Object.keys(RATE_PER_SQFT).map(a => `<option>${a}</option>`).join('');
render();
