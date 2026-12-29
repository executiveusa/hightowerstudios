const $ = id => document.getElementById(id);
export function contactForm({ notes, ask }) {
  $('form').addEventListener('submit', async e => {
    e.preventDefault(); const v = k => $(k).value.trim(), st = $('status');
    if (!v('name')) { st.textContent = 'Add your name so Berta knows who to ask for.'; return $('name').focus(); }
    if (!/@|\d{3}/.test(v('reach'))) { st.textContent = 'Add a phone number or email so Berta can reply.'; return $('reach').focus(); }
    const body = { name: v('name'), biz: v('biz'), reach: v('reach'), msg: v('msg'), notes: notes(), site2: $('site2').value };
    $('send').disabled = true; st.textContent = 'Sending…'; let ok = false;
    try { ok = (await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).ok; } catch {}
    $('send').disabled = false;
    if (ok) { st.textContent = 'Sent. Thank you, we have your message.'; $('msg').value = ''; return; }
    const text = `Hi Berta! I’m ${body.name}${body.biz ? ' from ' + body.biz : ''}.\n\n${body.msg || ask}${body.notes ? '\n\n' + body.notes : ''}\n\nReach me at ${body.reach}`;
    let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
    st.textContent = copied ? 'That didn’t send. We copied your message so you can paste it into a text or email.' : 'That didn’t send. Your message is still here, so please try again.';
  });
}
