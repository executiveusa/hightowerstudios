// Which words in a company name do other licensed Houston-area AC companies use too?
const SKIP = new Set('the and of llc inc co corp company ltd dba services service'.split(' '));
export function checkName(name, data) {
  const words = [...new Set(name.toLowerCase().replace(/a\s*\/\s*c\b|a\.c\.?/g, 'ac').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' '))].filter(w => w.length > 1 && !SKIP.has(w));
  const rows = words.map(w => ({ word: w, count: data.words[w] ?? 0 })).sort((a, b) => b.count - a.count);
  return { rows, own: rows.filter(r => r.count < 5).map(r => r.word) };
}
