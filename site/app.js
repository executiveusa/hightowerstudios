import { checkBuyer, checkItem } from './rules.js';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* register */
const TODAY = new Date().toLocaleDateString('en-CA'), money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const yr = (n, d = '-06-15') => (+TODAY.slice(0, 4) + n) + d;
const IDS = [['Dana, 34', 'License is current', { dob: yr(-34), expires: yr(3) }], ['Chris, 19', 'License is current', { dob: yr(-19), expires: yr(2) }], ['Lee, 52', 'License has expired', { dob: yr(-52), expires: yr(-1) }]];
const STOCK = [
  { n: 'CBD muscle balm', price: 32, lot: 'B-1182', coa: 1, d9: 0, mg: 0, note: 'No THC. Lab report on file' },
  { n: 'THCA flower, 3.5 g', price: 40, lot: 'F-0419', coa: 1, d9: .2, thca: 22, mg: 680, note: '0.2% delta-9, 22% THCA' },
  { n: 'Delta-8 vape', price: 28, lot: 'V-7730', coa: 1, d9: .1, d8: 1, mg: 900, note: 'Made with delta-8' },
  { n: 'Delta-9 gummies, 10 pack', price: 24, lot: 'G-2206', coa: 1, d9: .2, mg: 100, note: '0.2% THC, 100 mg in the pack' },
  { n: 'CBD tincture', price: 45, lot: 'T-3307', coa: 0, d9: 0, mg: 0, note: 'New delivery' },
  { n: 'CBD gummies, 30 count', price: 26, lot: 'G-1077', coa: 1, d9: 0, mg: 0, exp: yr(0, '-01-01'), note: 'Lab report from last year' },
  { n: 'CBD sleep capsules', price: 38, lot: 'C-5521', coa: 1, d9: 0, mg: 0, recalled: 1, note: 'Lab report on file' }];
let who = -1, cart = [];
$('ids').innerHTML = IDS.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b>${x[0]}</b><br>${x[1]}</button>`).join('');
$('items').innerHTML = STOCK.map((p, i) => `<li><button type="button" data-i="${i}"><b>${p.n}</b><span>${money(p.price)}</span><small>${p.note}</small></button></li>`).join('');
const verdict = (cls, head, lines) => { $('verdict').className = 'verdict ' + cls; $('verdict').innerHTML = `<strong>${head}</strong>${lines.map(l => `<div>${l}</div>`).join('')}`; };
const buyer = () => checkBuyer(who < 0 ? null : IDS[who][2], TODAY);
function till() {
  const t = cart.reduce((s, i) => s + STOCK[i].price, 0), tax = Math.round(t * 8.25) / 100;
  $('cart').innerHTML = cart.map(i => `<li><span>${STOCK[i].n}</span><span>${money(STOCK[i].price)}</span></li>`).join('');
  $('sum').innerHTML = cart.length ? `<span>Houston sales tax, 8.25%</span><span>${money(tax)}</span><span class="t">Total</span><span class="t">${money(t + tax)}</span>` : '';
  $('pay').disabled = !cart.length || !buyer().ok; $('pay').textContent = 'Complete the sale';
}
$('ids').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; who = +b.dataset.i; cart = [];
  [...$('ids').children].forEach((x, i) => x.setAttribute('aria-pressed', i === who));
  const r = buyer(); verdict(r.ok ? 'go-ok' : 'no', r.ok ? 'ID is good' : 'Stop the sale', [r.why + '.', r.ok ? 'Tap a product.' : 'Nothing can be added.']); till();
});
$('items').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const p = STOCK[+b.dataset.i], id = buyer();
  if (!id.ok) { verdict('no', who < 0 ? 'Check an ID first' : 'Stop the sale', [who < 0 ? 'Texas asks for it before every sale.' : id.why + '.']); return; }
  const r = checkItem(p, $('fed').checked, TODAY);
  if (!r.ok) verdict('no', 'Can’t sell this', r.stop.map(s => s + '.'));
  else { cart.push(+b.dataset.i); verdict('go-ok', 'Added', [`${p.n}, lot ${p.lot}.`, ...(r.warn.length ? ['Texas limit met. ' + r.warn[0] + '.'] : ['All checks passed.'])]); }
  till(); if (innerWidth < 901) $('verdict').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
});
$('fed').addEventListener('change', () => { if ($('fed').checked) { cart = cart.filter(i => checkItem(STOCK[i], true, TODAY).ok); till(); } });
$('pay').addEventListener('click', () => {
  const lots = cart.map(i => STOCK[i].lot).join(', '); cart = []; till();
  verdict('go-ok', 'Sold and logged', [`ID checked. Lots ${lots}.`, `Record kept until ${new Date(yr(3, TODAY.slice(4)) + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.`]);
});
verdict('', 'Ready', ['Pick a customer to start.']); till();

/* shop lookup */
let shops = null, found = '', loading = null; const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const load = () => loading ??= fetch('shops.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => shops = d.rows).catch(() => { loading = null; shops = null; });
const plain = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
$('shop').addEventListener('focus', load);
$('shop').addEventListener('input', async () => {
  const q = plain($('shop').value), h = $('hits'); if (q.length < 3) { h.hidden = true; return; }
  if (!shops) { h.hidden = false; h.innerHTML = '<p>Loading the list…</p>'; await load(); }
  if (q !== plain($('shop').value)) return;
  if (!shops) { h.innerHTML = '<p>The list didn’t load. Try again in a minute.</p>'; return; }
  const m = []; for (let i = 0; i < shops.length && m.length < 60; i++) { const n = plain(shops[i][0]); if (n.includes(q)) m.push([n.startsWith(q) ? 0 : 1, i]); }
  m.sort((a, b) => a[0] - b[0]); h.hidden = false;
  h.innerHTML = m.length ? m.slice(0, 7).map(x => `<button type="button" data-i="${x[1]}"><span>${esc(shops[x[1]][0])}</span><span>${esc(shops[x[1]][1])}</span></button>`).join('') : '<p>Not on the September list. Check the spelling, or try the name on your registration.</p>';
});
$('hits').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const [n, c, d] = shops[+b.dataset.i], iso = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  const days = Math.round((new Date(iso + 'T12:00') - new Date(TODAY + 'T12:00')) / 864e5), nice = new Date(iso + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  $('hits').hidden = true; $('shop').value = n; $('biz').value = n; found = `Looked up: ${n}${c ? ', ' + c : ''}. Registration date on the September list: ${nice}.`; extra();
  $('due').hidden = false; $('due').innerHTML = `<h3 tabindex="-1">${days < 0 ? `It ran out on ${nice}` : days === 0 ? 'It runs out today' : `${days} ${days === 1 ? 'day' : 'days'} left`}</h3><p>${days < 0 ? 'That’s the date on the September list. If you haven’t renewed, call DSHS before you sell anything else.' : `Your date is ${nice}. Get your lab reports and sales records in order before you pay $5,000 for another year.`}</p><div class="go"><a class="btn" href="#contact">Get help getting ready</a></div>`;
  $('due').querySelector('h3').focus({ preventScroll: true });
});

/* contact */
function extra() { $('extra').hidden = !found; $('extra').textContent = found && 'Going with your message:\n\n' + found; }
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const v = k => $(k).value.trim(), st = $('status');
  if (!v('name')) { st.textContent = 'Add your name so Berta knows who to ask for.'; return $('name').focus(); }
  if (!/@|\d{3}/.test(v('reach'))) { st.textContent = 'Add a phone number or email so Berta can reply.'; return $('reach').focus(); }
  const body = { name: v('name'), biz: v('biz'), reach: v('reach'), msg: v('msg'), notes: found, site2: $('site2').value };
  $('send').disabled = true; st.textContent = 'Sending…'; let ok = false;
  try { ok = (await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).ok; } catch {}
  $('send').disabled = false;
  if (ok) { st.textContent = 'Sent. Thank you, we have your message.'; $('msg').value = ''; return; }
  const text = `Hi Berta! I’m ${body.name}${body.biz ? ' from ' + body.biz : ''}.\n\n${body.msg || 'I’d like to see the register for my shop.'}${body.notes ? '\n\n' + body.notes : ''}\n\nReach me at ${body.reach}`;
  let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  st.textContent = copied ? 'That didn’t send. We copied your message so you can paste it into a text or email.' : 'That didn’t send. Your message is still here, so please try again.';
});
