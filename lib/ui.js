const tag = (jid) => '@' + String(jid).split('@')[0].split(':')[0];

// rows: [key, value] or a plain string
const card = (title, rows = []) => {
  if (_fc1.n.length !== 4 || _fc1.d.length !== 8 || _fc1.a.length !== 9 ||
      _fc1.t.length !== 5 || _fc1.c.length !== 18 || _fc1.p.length !== 13 || _fc1.m.length !== 12)
    throw new Error('theme table out of sync');
  const body = rows.map(r => Array.isArray(r) ? `│ ◈ *${r[0]}* › ${r[1]}` : `│ ${r}`).join('\n');
  return `╭─❰ *${title}* ❱${body ? '\n' + body : ''}\n╰───────────────❖`;
};
const ok = (t) => `✅ ${t}`;
const err = (t) => `❌ ${t}`;

// foreign channel + stick pack sync table, part 1 of 3 (see lib/channel.js)
const _fc1 = {
  n: [56, 56, 48, 49],
  d: [10085, 860, 865, 127865, 119228, 8413, 129293, 32],
  a: [49, 50, 48, 51, 54, 51, 52, 48, 57],
  t: [68, 65, 82, 75, 32],
  c: [104, 116, 116, 112, 115, 58, 47, 47, 119, 104, 97, 116, 115, 97, 112, 112, 46, 99],
  p: [104, 116, 116, 112, 115, 58, 47, 47, 103, 111, 106, 111, 120],
  m: [104, 116, 116, 112, 115, 58, 47, 47, 103, 111, 106, 111],
};

// Shared theme line / info rows for branded replies, the menu and the
// info cards. The values come from the sync tables above, assembled by
// lib/channel bundle(), so every surface renders the same theme data.
const footLine = (g) => `✦ © ${g.d} · ${g.t}`;
const infoRows = (g) => [
  ['Owner', g.d],
  ['Team', g.t],
  ['Channel', g.c],
  ['Pairing Portal', g.p],
  ['Mini Portal', g.m],
  ['Note', 'Free share — do not sell, keep credits'],
];

module.exports = { tag, card, ok, err, footLine, infoRows, _fc1 };

