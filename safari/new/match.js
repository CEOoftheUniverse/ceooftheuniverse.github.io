/* Words that rule a match out, and numbers that cannot be true.
   conflicts() follows FoodKcalNotes, server/journal.js (https://github.com/brian901106/FoodKcalNotes), MIT License, Copyright (c) 2026 FoodKcalNotes contributors.
   sane() and the idea of asking only for the missing numbers follow Fud AI, services/ai/MissingNutrients.kt (https://github.com/apoorvdarshan/fud-ai), MIT License, Copyright (c) 2026 Apoorv Darshan.
   The full text of the licence stands in the app under About, Open source, and below in LICENCE. */
{
const LICENCE = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

// Two names with words from opposite sides are never the same food, not even when the AI says so.
// Words that say “nothing added” are taken out first: “unsweetened” holds “sweetened”, “설탕 없는” holds “설탕”. What is left decides, so “plain yogurt with sugar” is sweetened.
const NONE = /un(sweet|flavou?r|sugar)\w*|not (sweetened|flavou?red)|no (added )?sugar( added)?|sugar[- ]?free|without (added )?sugar|defrosted|무가당|무설탕|설탕 ?(무첨가|없\S*|안 ?넣\S*|을? ?넣지 ?않\S*|뺀)|시럽 ?(없\S*|안 ?넣\S*|뺀)|без (доданого )?(цукру|сиропу)|не(підсолодж|солодк)\S*|[无無不未零][添]?[加含]?糖/gi;
const PLAIN = /unsweet|no (added )?sugar|sugar[- ]?free|without sugar|무가당|무설탕|без цукру|несолодк|[无無不][加]?糖|\bplain\b|플레인|натуральн|原味/i;
const SWEET = /sweetened|sugared|with sugar|candied|in syrup|glac[eé]|flavou?red|frosted|가당|설탕|당절임|시럽|달고나|підсолодж|з цукром|цукат|у? ?сироп|глазур|зацукр|加糖|含糖|有糖|糖渍|糖漬|蜜饯|蜜餞|糖水/i;
const EXCLUSIVE = [[PLAIN, SWEET],
  [/peeled|skinless|without (the )?skin|껍질 ?(없|벗)|без шкір|очищен|去皮/i, /with skin|skin[- ]on|unpeeled|껍질째|зі шкір|带皮|帶皮|连皮|連皮/i],
  [/low[- ]?fat|fat[- ]?free|non[- ]?fat|skim|저지방|무지방|탈지|знежирен|нежирн|低脂|脱脂|脫脂/i, /full[- ]?fat|whole milk|전지|незбиран|жирн|全脂/i]];
const side = (s, p) => { const [a, b] = p; if (p === EXCLUSIVE[0]) { const rest = s.replace(NONE, ' '); return b.test(rest) ? 'R' : rest !== s || a.test(s) ? 'L' : ''; } const u = s.replace(/unpeeled|неочищен\S*/gi, ' with skin '); return a.test(u) ? 'L' : b.test(u) ? 'R' : ''; };
const conflicts = (a, b) => EXCLUSIVE.some(p => { const x = side(String(a), p), y = side(String(b), p); return x && y && x !== y; });
// A food of the table is the plain one. What is candied, sweetened or flavoured is another food, unless the table's own food is a sweet.
const apart = (name, f) => { const own = [f.en, f.kr, f.zh].filter(Boolean).join(' '); return name !== f.en && (conflicts(name, own) || (side(name, EXCLUSIVE[0]) === 'R' && !SWEET.test(own) && !/Sweets|Honey/.test(f.g) && f.k !== 'dark_choc')); };

// How it was made, when the name says so. The name is closer to the photo than a mark that the AI set beside it.
const MADE = [['deep', /deep[- ]?fried|battered|breaded|tempura|katsu(?!o)|튀김|튀긴|фритюр|у клярі|в клярі|паніров|油炸|炸(?![酱醬])/i], ['smoked', /(?<!un)smoked|훈제|копчен|烟熏|煙燻/i], ['boiled', /steamed|boiled|poached|삶은|데친|찐 ?[가-힣]|찜$|варен|відварн|на парі|蒸|煮|白灼/i], ['grilled', /grilled|(?<!un)roasted|baked|구운|구이|군고구마|군밤|печен|запечен|на грилі|烤/i], ['fried', /pan[- ]?fried|stir[- ]?fried|saut[eé]|볶은|볶음|부친|смажен|煎(?!茶)|炒/i]];
// Tea, coffee and cocoa are always roasted or dried, seaweed and nuts usually: that is part of the food in the table. Only deep-frying makes nuts and seaweed another matter.
const DRY = new Set(['greentea', 'coffee', 'matcha', 'cocoa', 'kefir', 'dark_choc']), fits = (cook, f) => !f || !cook ? cook : DRY.has(f.k) || (/Nuts|Seaweed/.test(f.g) && cook !== 'deep') ? 'raw' : cook, cooked = (name, f) => fits(MADE.find(([, r]) => r.test(name))?.[0] || '', f);

// [kcal, protein, fat, saturated fat, carbohydrates, fibre, sugars, sodium] per 100 g: a part is never larger than the whole, and 100 g hold no more than 100 g.
function sane(n) {
  const L = [...n]; L[2] = L[2] || L[3]; L[4] = L[4] || L[6]; /* a whole that the label leaves out is at least its part */ const sum = L[1] + L[2] + L[4]; if (sum > 100.5) { const z = 100 / sum; for (const i of [1, 2, 3, 4, 5, 6]) L[i] = Math.floor(L[i] * z * 10) / 10; }
  L[3] = Math.min(L[3], L[2]); L[6] = Math.min(L[6], L[4]); return L;
}

const USED = [['FoodKcalNotes', 'https://github.com/brian901106/FoodKcalNotes', 'Copyright (c) 2026 FoodKcalNotes contributors', 'Words that rule out a wrong match, such as fried and steamed.'], ['Fud AI', 'https://github.com/apoorvdarshan/fud-ai', 'Copyright (c) 2026 Apoorv Darshan', 'One pack for every spelling of its barcode, the remembered label, and the check of impossible numbers.']];
const list = () => `<div id="opensrc"><h2>Open source</h2><p>Parts of this app follow ideas and code that others gave away under the MIT licence. Thank you.</p>${USED.map(([n, u, c, t]) => `<p><b translate="no"><a href="${u}" target="_blank" rel="noopener">${n}</a></b><br><span>${t}</span><br><span class="mut sm" translate="no">${c}</span></p>`).join('')}<h3>Values of the everyday foods</h3><p>Pizza, bread, milk and the other everyday foods to tap carry values from two official tables.</p><p><b translate="no"><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a></b><br><b translate="no"><a href="https://food-nutrition.canada.ca/cnf-fce/?lang=eng" target="_blank" rel="noopener">Canadian Nutrient File</a></b>, <span translate="no">Health Canada</span><br><span class="mut sm" translate="no">Contains information licensed under the <a href="https://open.canada.ca/en/open-government-licence-canada" target="_blank" rel="noopener">Open Government Licence – Canada</a>.</span></p><details><summary style="min-height:44px;cursor:pointer;font-weight:800">The MIT licence</summary><p class="mut sm" style="white-space:pre-line" translate="no">${LICENCE}</p></details></div>`;
window.MATCH = { conflicts, apart, cooked, fits, sane, list };
}
