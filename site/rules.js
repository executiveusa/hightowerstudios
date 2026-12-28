/* Texas consumable hemp checks for a sale. Not legal advice.
   Sources: 25 TAC 300 (rules in force March 31, 2026) and the DSHS Consumable Hemp Program page. */
export const LIMIT = 0.3;            // percent total delta-9 THC, dry weight
export const FEDERAL_MG = 0.4;       // mg total THC per container, federal, from Dec 11, 2026
export const totalThc = p => 0.877 * (p.thca || 0) + (p.d9 || 0);   // 25 TAC 300.101

export function checkBuyer(id, today) {
  if (!id) return { ok: false, why: 'Check an ID first' };
  if (!id.dob || !id.expires) return { ok: false, why: 'The ID must show a birth date and an expiry date' };
  if (id.expires < today) return { ok: false, why: 'This ID has expired' };
  const turns21 = (+id.dob.slice(0, 4) + 21) + id.dob.slice(4);
  return turns21 <= today ? { ok: true, why: '21 or older, ID is current' } : { ok: false, why: 'Under 21' };
}

export function checkItem(p, holdFederal = true, today = '') {
  const stop = [], warn = [];
  if (p.recalled) stop.push('This lot was recalled');
  if (!p.lot) stop.push('No lot number');
  if (!p.coa) stop.push('No lab report on file');
  else if (p.exp && p.exp < today) stop.push('The lab report has expired'); // 25 TAC 300.301
  if (p.d8) stop.push('Delta-8 is a controlled substance in Texas');
  const t = totalThc(p);
  if (t > LIMIT) stop.push(`Total THC is ${t.toFixed(1)}%. The Texas limit is ${LIMIT}%`);
  if ((p.mg || 0) > FEDERAL_MG) (holdFederal ? stop : warn).push(`${p.mg} mg THC per container. The federal limit is ${FEDERAL_MG} mg`);
  return { ok: !stop.length, stop, warn };
}
