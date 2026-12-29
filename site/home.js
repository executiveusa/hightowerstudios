import { contactForm } from './contact.js';
import { checkName } from './names.js';
const $ = id => document.getElementById(id), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* the van */
document.querySelectorAll('[data-van]').forEach(b => b.addEventListener('click', () => {
  $('van').dataset.look = b.dataset.van;
  document.querySelectorAll('[data-van]').forEach(x => x.setAttribute('aria-pressed', x === b));
}));

/* name check */
let data = null, found = '';
const load = async () => data ??= await fetch('names.json').then(r => { if (!r.ok) throw 0; return r.json(); });
$('co').addEventListener('focus', () => load().catch(() => {}));
$('check').addEventListener('submit', async e => {
  e.preventDefault(); const name = $('co').value.trim(), out = $('result'); out.hidden = false;
  if (!name) { out.innerHTML = '<p>Type your company’s name first.</p>'; return; }
  try { await load(); } catch { out.innerHTML = '<p>The list didn’t load. Try again in a minute.</p>'; return; }
  const { rows, own } = checkName(name, data), n = x => x.toLocaleString('en-US'), cap = w => w === 'ac' ? 'AC' : w[0].toUpperCase() + w.slice(1);
  if (!rows.length) { out.innerHTML = '<p>There’s no full word in that name to check. Initials are hard for a customer to remember.</p>'; return; }
  const top = rows[0].count;
  const head = !own.length ? 'Every word is shared' : own.length === rows.length ? 'That’s all yours' : `Your word is ${esc(cap(own[0]))}`;
  const why = !own.length ? 'Nothing in the name is only yours, so a customer has to remember the whole thing.' : own.length === rows.length ? 'Hardly anyone else uses these words. Make sure the truck is as easy to remember.' : 'That’s the part customers can hold on to. It should be the biggest thing on your truck.';
  out.innerHTML = `<h3 tabindex="-1">${head}</h3><p>${why}</p><ul class="bars">${rows.map(r => `<li><b>${esc(cap(r.word))}</b><i style="width:${top ? Math.max(1, r.count / top * 100) : 1}%"></i><span>${r.count ? 'in ' + n(r.count) + ' names' : 'one name at most'}</span></li>`).join('')}</ul>`;
  found = `Checked the name: ${name}. ${head}.`; $('biz').value ||= name; $('extra').hidden = false; $('extra').textContent = 'Going with your message:\n\n' + found;
  out.querySelector('h3').focus({ preventScroll: true });
});
contactForm({ notes: () => found, ask: 'I’d like the $497 street test for my company.' });
