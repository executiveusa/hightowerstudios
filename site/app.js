(() => {
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* pain points: a = AI setup, s = smart website, c = custom app */
const PAINS = [
  ['We don’t know where to start with AI', 'We find the three jobs worth doing first.', 'a'],
  ['We pay for AI tools nobody uses', 'We cut the extras and put the rest to work.', 'a'],
  ['Calls and leads wait too long', 'Customers get an answer right away, and you get the lead.', 's'],
  ['Quotes and paperwork eat our nights', 'AI writes the first draft. You check it and send it.', 'a'],
  ['The team asks me the same things all day', 'They ask your own documents and get the answer.', 'a'],
  ['Our website doesn’t bring in work', 'We give it a job: quote, book or collect the lead.', 's'],
  ['People can’t find us on Google or ChatGPT', 'We make pages both of them can read.', 's'],
  ['We’re worried about private information', 'We write clear rules for what stays out of AI.', 'a'],
  ['We can’t tell if AI is paying off', 'We time the work before and after.', 'a'],
  ['The software we need doesn’t exist', 'We build it.', 'c']];
const picked = new Set();
$('pains').innerHTML = PAINS.map((p, i) => `<li><button type="button" class="pain" aria-pressed="false" data-i="${i}"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12l6 6L20 6" fill="none" stroke="#fff" stroke-width="4"/></svg></i><b>${p[0]}</b><span>${p[1]}</span></button></li>`).join('');
$('pains').addEventListener('click', e => {
  const b = e.target.closest('.pain'); if (!b) return;
  const i = +b.dataset.i, on = !picked.has(i);
  on ? picked.add(i) : picked.delete(i); b.setAttribute('aria-pressed', on); tally();
});
function lead() {
  const n = { a: 0, s: 0, c: 0 }; picked.forEach(i => n[PAINS[i][2]]++);
  return n.c > n.a && n.c > n.s ? ['Custom app', 'a custom app'] : n.s > n.a ? ['Smart website', 'a smart website'] : ['AI setup', 'AI setup'];
}
function tally() {
  const n = picked.size;
  $('tally').innerHTML = n ? `<span>${n} to fix</span><span>Start with</span><span>${lead()[0]}</span>` : '<span>Pick your</span><span>problems</span>';
  $('tallygo').hidden = !n; extra();
}

/* sample business */
const ASKS = ['How much is a cedar fence?', 'Can you come Friday?', 'Do you work in Katy?'], money = n => '$' + n.toLocaleString('en-US');
let feet = 120, quoted = false;
$('asks').innerHTML = ASKS.map((q, i) => `<button type="button" data-i="${i}" aria-pressed="false">${q}</button>`).join('');
const owner = rows => $('phone').innerHTML = rows.length ? rows.map(r => `<div class="note"><b>${r[0]}</b>${r[1]}</div>`).join('') : '<p class="quiet">Nothing yet. Ask the website a question.</p>';
owner([]); $('reply').innerHTML = '<p class="quiet">Pick a question above.</p>';
const cost = () => money(feet * 38), fence = () => `Cedar fence, ${feet} feet. Quoted ${cost()}.`;
$('asks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  [...$('asks').children].forEach(x => x.setAttribute('aria-pressed', x === b)); const r = $('reply');
  if (b.dataset.i === '0') {
    r.innerHTML = `<label for="feet">How long is it? <span id="ft">${feet} feet</span></label><input type="range" id="feet" min="40" max="300" step="10" value="${feet}"><p class="price" id="cost">${cost()}</p><p class="quiet">Sample price at $38 a foot.</p><button class="btn" type="button" id="save">Send me this quote</button>`;
    $('feet').oninput = v => { feet = +v.target.value; $('ft').textContent = feet + ' feet'; $('cost').textContent = cost(); };
    $('save').onclick = () => { quoted = true; owner([['New lead, 9:02 pm', fence()], ['Reply ready to send', `“Thanks for asking about the fence. ${cost()} covers ${feet} feet of cedar. Want me to come measure?”`]]); };
  } else if (b.dataset.i === '1') {
    r.innerHTML = '<p>Friday has two openings.</p><div class="asks"><button type="button">10 am</button><button type="button">2 pm</button></div>';
    r.querySelectorAll('button').forEach(t => t.onclick = () => { r.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === t)); owner([['Visit booked, 9:04 pm', `Friday at ${t.textContent}. It’s on your calendar.`], ...(quoted ? [['About this lead', fence()]] : [])]); });
  } else {
    r.innerHTML = '<p>Yes. We build in Katy, Cypress, Sugar Land and Houston.</p>';
    owner([['Question answered, 9:01 pm', 'Someone asked if you work in Katy. No reply needed.']]);
  }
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
function notes() { return [picked.size ? 'Slowing us down:\n' + [...picked].sort((a, b) => a - b).map(i => '- ' + PAINS[i][0]).join('\n') : '', card].filter(Boolean).join('\n\n'); }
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
  const text = `Hi Berta! I’m ${body.name}${body.biz ? ' from ' + body.biz : ''}.\n\n${body.msg || 'I’d like to get caught up on AI.'}${body.notes ? '\n\n' + body.notes : ''}\n\nReach me at ${body.reach}`;
  let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  st.textContent = copied ? 'That didn’t send. We copied your message so you can paste it into a text or email.' : 'That didn’t send. Your message is still here, so please try again.';
});
})();
