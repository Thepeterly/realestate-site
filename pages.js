// Property pages, neighbourhoods and agents.
const ROOMS = [['1600607687939-ce8a6c25118c', 'Living space'], ['1502672260266-1c1ef2d93688', 'Sitting room and study']];
const HOODS = {
  Waterfront: { photo: '1512917774080-9991f1c4c750', line: 'Marina walks and sea air', facts: ['Boardwalk and marina', 'Cafés along the quay', 'Ferry to the centre'] },
  Oakridge: { photo: '1570129477492-45c003edd2be', line: 'Gardens and quiet streets', facts: ['Two primary schools nearby', 'Oakridge Park', 'Saturday farmers market'] },
  'Old Town': { photo: '1522708323590-d24dbb6b0267', line: 'Everything on foot', facts: ['Independent shops', 'Late-night dining', 'Central station'] },
  'North Fields': { photo: '1564013799919-ab600027ffc6', line: 'Space and open sky', facts: ['Footpaths and farmland', 'Village school', 'Large plots'] },
};
const AGENTS = [['Dana Cole', 'Waterfront and penthouses'], ['Marcus Reed', 'Family homes in Oakridge'], ['Priya Shah', 'First-time buyers and Old Town']];
const agentFor = h => AGENTS[{ Waterfront: 0, Oakridge: 1 }[h.area] ?? 2];

function propertyPage(h) {
  const min = new Date(Date.now() + 864e5).toLocaleDateString('en-CA'), [agent, focus] = agentFor(h), hood = HOODS[h.area];
  const shots = [[h.photo, h.name], ...ROOMS];
  return `<div class="property"><p><a href="#homes">Back to all homes</a></p>
    <div class="gallery">${shots.map(([p, alt], i) => `<button data-shot="${p}" aria-label="Enlarge photo: ${alt}"><img src="${img(p, i ? 600 : 1400)}" alt="${alt}"></button>`).join('')}</div>
    <p class="muted">Sample photos for this demo.</p>
    <div class="detail"><div>
      <h2>${h.name}</h2><p><span class="monthly">${money(costs(h).total)} a month</span><br>${money(h.price)}, ${h.type.toLowerCase()} in ${h.area}</p>
      <div class="facts"><div><b>${h.beds}</b>bedrooms</div><div><b>${h.baths}</b>bathrooms</div><div><b>${h.sqft.toLocaleString('en-US')}</b>sq ft</div><div><b>${h.mins}</b>min to centre</div></div>
      <p>${h.about}</p>
      <h3>Your monthly cost</h3><label class="inline">Deposit <input id="pageDeposit" type="number" min="0" step="1000" value="${Number($('#money').elements.deposit.value)}"></label><div id="pageCost"></div>
      <h3>Living in ${h.area}</h3><p>${hood.line}.</p><ul>${hood.facts.map(f => `<li>${f}</li>`).join('')}</ul>
    </div>
    <aside class="box"><h3>Book a viewing</h3><p><b>${agent}</b><br><span class="muted">${focus}</span></p>
      <form class="stacked" data-book="${h.id}"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Day<input name="day" type="date" min="${min}" value="${min}" required></label><label>Time<select name="time"><option>10:00</option><option>12:00</option><option>15:00</option><option>17:30</option></select></label><button class="btn primary">Request viewing</button></form>
      <div class="actions"><button class="btn" data-save="${h.id}">${saved.includes(h.id) ? 'Saved' : 'Save home'}</button><button class="btn" data-print>Print brochure</button></div>
    </aside></div>
    <h3>Similar homes</h3><div class="grid">${HOMES.filter(x => x.id !== h.id).sort((a, b) => Math.abs(a.price - h.price) - Math.abs(b.price - h.price)).slice(0, 3).map(card).join('')}</div></div>`;
}
function pageCost(h) {
  const c = costs(h);
  $('#pageCost').innerHTML = [['Mortgage', c.mortgage], ['Tax and insurance', c.tax + c.insurance], ['Fees', c.fees], ['Total each month', c.total], ['Cash needed on day one', c.cash]].map(([k, v]) => `<div class="line"><span>${k}</span><b>${money(v)}</b></div>`).join('');
}
let openId = 0;
function route() {
  const match = location.hash.match(/^#home\/(\d+)$/), h = match && home(match[1]);
  $('#page').hidden = !h; $('main').hidden = !!h; $('.hero').hidden = !!h;
  if (h) {
    openId = h.id; $('#page').innerHTML = propertyPage(h); pageCost(h);
    document.title = `${h.name} · Harbourline Homes (demo)`; scrollTo({ top: 0, behavior: 'instant' });
  } else {
    openId = 0; $('#page').innerHTML = ''; document.title = 'Harbourline Homes · Homes for sale (demo site)';
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}
window.addEventListener('hashchange', route);
document.addEventListener('input', e => {
  if (e.target.id !== 'pageDeposit') return;
  $('#money').elements.deposit.value = e.target.value; render(); pageCost(home(openId));
});
document.addEventListener('click', e => {
  const shot = e.target.closest('[data-shot]'), hood = e.target.closest('[data-hood]');
  if (shot) modal(`<img src="${img(shot.dataset.shot, 1400)}" alt="Larger view">`);
  if (hood) { $('#find').elements.q.value = hood.dataset.hood; render(); $('#homes').scrollIntoView(); }
  if (e.target.closest('[data-print]')) print();
  const save = e.target.closest('[data-save]');
  if (save && openId) { const on = saved.includes(Number(save.dataset.save)); document.querySelectorAll(`#page [data-save="${save.dataset.save}"]`).forEach(b => (b.textContent = on ? 'Saved' : 'Save home')); }
});
$('#find').addEventListener('submit', e => { e.preventDefault(); render(); $('#homes').scrollIntoView(); });
$('#hoodCards').innerHTML = Object.entries(HOODS).map(([name, d]) => `<button class="hood" data-hood="${name}"><img src="${img(d.photo, 600)}" alt="" loading="lazy"><span><b>${name}</b>${d.line}. ${HOMES.filter(h => h.area === name).length} for sale.</span></button>`).join('');
$('#agents').innerHTML = AGENTS.map(([n, f]) => `<div class="box"><span class="face">${n.split(' ').map(w => w[0]).join('')}</span><h3>${n}</h3><p class="muted">${f}</p><a href="#homes">See homes for sale</a></div>`).join('');
route();
