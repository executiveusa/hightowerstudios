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
  const r = checkItem(p, $('fed').checked);
  if (!r.ok) verdict('no', 'Can’t sell this', r.stop.map(s => s + '.'));
  else { cart.push(+b.dataset.i); verdict('go-ok', 'Added', [`${p.n}, lot ${p.lot}.`, ...(r.warn.length ? ['Texas limit met. ' + r.warn[0] + '.'] : ['All checks passed.'])]); }
  till(); if (innerWidth < 901) $('verdict').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
});
$('fed').addEventListener('change', () => { if ($('fed').checked) { cart = cart.filter(i => checkItem(STOCK[i], true).ok); till(); } });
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

/* scorecard */
const Q = [
  ['role', 'What’s your role?', ['Founder or owner', 'Partner or CEO', 'I work for the founder']],
  ['work', 'What does the company do?', ['Professional services', 'Finance or insurance', 'Energy or manufacturing', 'Building or home services', 'Wholesale or logistics', 'Real estate', 'Health care', 'Something else']],
  ['size', 'How many people work there?', ['Just me', '2 to 9', '10 to 49', '50 to 249', '250 or more']],
  ['rev', 'What does it bring in each year?', ['Under $1 million', '$1 to $5 million', '$5 to $25 million', 'Over $25 million']],
  ['late', 'A customer asks a question at 9 pm. What happens?', ['It waits until morning', 'Someone might see it and reply', 'They get an automatic “we got it”', 'They get the answer']],
  ['speed', 'How fast does a new lead hear from a person?', ['The next day or later', 'The same day', 'Within an hour', 'Within minutes']],
  ['site', 'What does your website do for you?', ['It’s out of date, or we don’t have one', 'It says what we do', 'It takes requests', 'It answers questions and takes bookings']],
  ['know', 'Where does your team find answers?', ['They ask me', 'In email and old files', 'In a shared drive', 'In one place they can search']],
  ['use', 'How does your team use AI?', ['We don’t', 'A few people, on their own', 'We pay for tools and use them sometimes', 'It’s part of the daily work']],
  ['proof', 'Can you show what AI has saved or earned?', ['No', 'It feels useful', 'For one or two jobs', 'Yes, we measure it']],
  ['when', 'When do you want this fixed?', ['This month', 'In the next three months', 'I’m just looking']],
  ['cost', 'What would you put toward fixing it?', ['Under $2,500', '$2,500 to $10,000', '$10,000 to $25,000', 'Over $25,000']]];
const FIX = { late: ['Answer the 9 pm question', 'Put the three things people ask most on the first screen of your site.'], speed: ['Shorten the first reply', 'Send every inquiry to one phone. Time the first reply for a week.'], site: ['Give your site a job', 'Let people ask, book or request a price without calling.'], know: ['Write down what only you know', 'Start with the ten answers your team asks you for most.'], use: ['Pick one job for AI', 'Choose something your team does every day, like first drafts of quotes.'], proof: ['Time the job before and after', 'Without a “before” number, you can’t tell if the AI bill is worth it.'] };
const A = {}, quiz = $('quiz'), box = $('score'); let at = 0, card = '';
const pct = ks => Math.round(ks.reduce((s, k) => s + A[k], 0) / (ks.length * 3) * 100), told = k => Q.find(q => q[0] === k)[2][A[k]];
function step() {
  const [k, t, o] = Q[at];
  quiz.innerHTML = `<h2 tabindex="-1">${t}</h2><div class="opts">${o.map((x, i) => `<button type="button" data-o="${i}" aria-pressed="${A[k] === i}">${x}</button>`).join('')}</div><div class="bar" style="margin-top:18px">${at ? '<button class="link" type="button" data-back>Back</button>' : '<span></span>'}<span>Question ${at + 1} of ${Q.length}</span></div>`;
  box.scrollTop = 0; quiz.querySelector('h2').focus({ preventScroll: true });
}
quiz.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return;
  if ('back' in b.dataset) { at--; step(); } else if ('again' in b.dataset) { reset(); step(); } else if ('send' in b.dataset) { box.close(); $('contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } else if (b.dataset.o) { A[Q[at][0]] = +b.dataset.o; ++at < Q.length ? step() : result(); }
});
function reset() { for (const k in A) delete A[k]; at = 0; card = ''; extra(); }
function result() {
  const cu = ['late', 'speed', 'site'], te = ['know', 'use', 'proof'], c = pct(cu), t = pct(te), all = pct([...cu, ...te]);
  const pick = c >= 78 && t >= 78 ? 'monthly upkeep' : c < t ? 'a smart website' : 'AI setup and training', boss = A.role < 2, small = A.rev === 0 || A.cost === 0;
  const low = Object.keys(FIX).filter(k => A[k] < 3).sort((x, y) => A[x] - A[y]).slice(0, 3);
  const next = !boss ? 'Berta works directly with founders. Send your score and she’ll set up a call with yours.' : small ? 'You can do these yourself this month. If you’d still like a hand, Berta will tell you what makes sense at your size.' : A.when === 2 ? 'There’s no rush. Send your score now and Berta will have it when you’re ready.' : 'Send your score to Berta. She’ll walk you through it and give you a fixed price.';
  card = `Scorecard: ${all} out of 100 (customers ${c}, team ${t}). Suggested start: ${pick}.\n` + [['Role', 'role'], ['Company', 'work'], ['People', 'size'], ['Revenue', 'rev'], ['Timing', 'when'], ['Budget', 'cost']].map(r => `${r[0]}: ${told(r[1])}`).join('\n');
  quiz.innerHTML = `<div class="res"><div class="sign"><div class="board"><span>Customers <em style="font-style:normal">${c}</em></span><span>Team <em style="font-style:normal">${t}</em></span><span>AI ready <em style="font-style:normal">${all}</em></span></div></div><p>Out of 100. Customers covers replies, leads and your website. Team covers shared answers, AI use and proof.</p><h2 tabindex="-1">${boss && !small ? 'Start with ' + pick : 'Fix these first'}</h2><p class="lede" style="color:var(--ink)">${next}</p><div class="fix">${low.map(k => `<div><b>${FIX[k][0]}</b>${FIX[k][1]}</div>`).join('') || 'You answered at the top of every scale. The next step is keeping the numbers honest as you grow.'}</div><div class="go"><button class="btn" type="button" data-send>Send my score to Berta</button><button class="btn two" type="button" data-again>Start again</button></div></div>`;
  box.scrollTop = 0; quiz.querySelector('h2').focus({ preventScroll: true }); extra();
}
document.querySelectorAll('[data-score]').forEach(b => b.addEventListener('click', () => { box.showModal(); if (!card) step(); }));
$('close').onclick = () => box.close();

/* contact */
function notes() { return [found, card].filter(Boolean).join('\n\n'); }
function extra() { const n = notes(); $('extra').hidden = !n; $('extra').textContent = n && 'Going with your message:\n\n' + n; }
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const v = k => $(k).value.trim(), st = $('status');
  if (!v('name')) { st.textContent = 'Add your name so Berta knows who to ask for.'; return $('name').focus(); }
  if (!/@|\d{3}/.test(v('reach'))) { st.textContent = 'Add a phone number or email so Berta can reply.'; return $('reach').focus(); }
  const body = { name: v('name'), biz: v('biz'), reach: v('reach'), msg: v('msg'), notes: notes(), site2: $('site2').value };
  $('send').disabled = true; st.textContent = 'Sending…'; let ok = false;
  try { ok = (await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).ok; } catch {}
  $('send').disabled = false;
  if (ok) { st.textContent = 'Sent. Thank you, we have your message.'; $('msg').value = ''; return; }
  const text = `Hi Berta! I’m ${body.name}${body.biz ? ' from ' + body.biz : ''}.\n\n${body.msg || 'I’d like to see the register for my shop.'}${body.notes ? '\n\n' + body.notes : ''}\n\nReach me at ${body.reach}`;
  let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  st.textContent = copied ? 'That didn’t send. We copied your message so you can paste it into a text or email.' : 'That didn’t send. Your message is still here, so please try again.';
});
