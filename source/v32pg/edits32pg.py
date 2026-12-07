# Scraplines: an edition of Scrapline 2.0 with the darker jobs taken out. Runs after every other edit file (assemble32pg.py).
# What and why: docs/AUDIT.md. Every changed string, before and after: docs/TEXT_CHANGES.md.
# Code that is easier as code (crew events, the village fence, the Hollowtusk warden, save cleaning) is p32pg_a_edition.js.

def CUT(a, b, note=''):
    """Remove src[a_marker : b_marker) (both markers must occur exactly once); b stays."""
    global src
    assert src.count(a) == 1 and src.count(b) == 1, ('CUT', a[:60], src.count(a), b[:60], src.count(b))
    i, j = src.index(a), src.index(b)
    assert i < j, ('CUT order', a[:60])
    src = src[:i] + (note + '\n' if note else '') + src[j:]

def LINE(prefix, new, cnt=1):
    """Replace every whole line whose stripped text starts with prefix (exactly cnt of them); new keeps the indent."""
    global src
    lines = src.split('\n'); hit = 0
    for k, l in enumerate(lines):
        if l.lstrip().startswith(prefix):
            hit += 1; lines[k] = l[:len(l) - len(l.lstrip())] + new if new is not None else None
    if hit != cnt: print('LINE FAIL', hit, repr(prefix[:80])); sys.exit(1)
    src = '\n'.join(l for l in lines if l is not None)

# ---------- edition identity ----------
E('<title>Scrapline</title>', '<title>Scraplines</title>')
# both offline apps live on mirel65.github.io and share its storage: the Scraplines edition keeps its own save
E("const SAVE_KEY = 'scrapline-v14-save';", "const SAVE_KEY = 'scraplines-pg13-save';")

# ---------- (a) pressed labour -> hired Oskai crews ----------
E("'LABOUR CAMP · NO ENTRY'", "'CREW VILLAGE · PRIVATE'", 7)
E("'LABOUR PEN · NO ENTRY'", "'CREW VILLAGE · PRIVATE'")
E("// a pressed Oskai labourer: the natives' build and pale headdress, a rag kilt, no weapon",
  "// an Oskai crew hand (Scraplines edition: hired, paid in wages, rice and tools): the natives' build and pale headdress, a work kilt and the company's hi-vis sash")
E("ctx.fillStyle = '#6e5a3c'; ctx.beginPath(); ctx.ellipse(-1.2, 0, 2.6, 5.6, 0, 0, TAU); ctx.fill();",
  "ctx.fillStyle = '#6e5a3c'; ctx.beginPath(); ctx.ellipse(-1.2, 0, 2.6, 5.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(232,222,120,.85)'; ctx.fillRect(-1.6, -5.6, 1.4, 11.2);")
# the V28 labour-camp events: replaced by the crew events pushed in p32pg_a_edition.js (same ids, weights and effects)
CUT("DAY_EVENTS.push(\n  { id: 'escape', title: 'Escape from the pen'", "// ================= V29: soundtrack, ambience, and audio that comes back",
    "// (Scraplines edition: the crew events are in p32pg_a_edition.js)\n")
# the old 'deep' kit's camp (Kethra's picture before its V25 layout): a rail fence, not wire
E("    // the labour camp: Oskai huts inside a wire pen, our guard post at its gate", "    // the crew village: Oskai huts inside a rail fence, a company post at its gate")
E("g.strokeStyle = 'rgba(160,160,148,.5)'; g.lineWidth = 1; g.setLineDash([5, 3]); rrect(g, K.x - 85, K.y - 95, 170, 180, 8);", "g.strokeStyle = 'rgba(120,94,62,.6)'; g.lineWidth = 1; g.setLineDash([16, 10]); rrect(g, K.x - 85, K.y - 95, 170, 180, 8);")
E("g.fillStyle = '#2b2c28'; for (let k = 0; k < 14; k++) { const t = k / 14", "g.fillStyle = '#5a4630'; for (let k = 0; k < 14; k++) { const t = k / 14")
# Kethra: the city's people are hired after the battle, not put to work under guard
E("take the crater floor. Whoever survives will work the mine.'", "take the crater floor. Kestrel will hire whoever stays to work the mine.'")
E("take it while the crew lands. Whoever stays when it is over will work the mine.'", "take it while the crew lands. Kestrel will hire whoever stays when it is over to work the mine.'") if src.count("take it while the crew lands. Whoever stays when it is over will work the mine.'") else E("hold it while the crew lands. Whoever stays when it is over will work the mine.'", "hold it while the crew lands. Kestrel will hire whoever stays when it is over to work the mine.'")
E("['DISPATCH', 'The ones who stayed will work the seam. Kestrel wants numbers by morning.']", "['DISPATCH', 'Kestrel is already hiring the families who stayed to work the seam. They want numbers by morning.']")
E("Kethra has fallen. The Oskai who stayed are cutting kythite in the crater for us now, under our guards: ", "Kethra has fallen. The Oskai who stayed have signed on to cut kythite in the crater for wages, rice and tools: ")
E("take the crater floor. The Oskai who stay will work the mine.'", "take the crater floor. Kestrel will hire the Oskai who stay to work the mine.'")

# ---------- (c) the Research Division's specimen jobs are not in this edition ----------
LINE("if (U || (SAVE.day >= 4 && Math.random() < 0.3)) add('cull');", None)
LINE("if (U || (SAVE.day >= 6 && Math.random() < 0.25)) add('captives');", None)
E("  // V19: the other clients. The Colonial Authority pays little but steadily, the Research Division pays well and asks\n  // for things nobody else would, and the Black Market pays in cash through a fence and never says where it came from.",
  "  // V19: the other clients. The Colonial Authority pays little but steadily, and the Black Market pays in cash through a\n  // fence and never says where it came from. (Scraplines edition: no Research Division work, no shrine job.)")
LINE("case 'cull': return { type: 'COLLECTION'", None)
LINE("case 'captives': return { type: 'CAPTURE'", None)
LINE("case 'cull': return win ?", None)
LINE("case 'captives': return win ?", None)
LINE(": M.id === 'captives' ? `<div><dt>Prisoners</dt>", None)
LINE("frd:    { name: 'Federation Research Division', c: '#d9e4e1' },", None)
LINE("SPEAKERS.ASHE = { tag: 'DR. ASHE', c: '#d9e4e1' };", None)
CUT("// ================= the Federation Research Division: specimens =================", "function paintStones(g, x, y, R, n, seed) {",
    "// (Scraplines edition: the Research Division's specimen jobs are not in this build; paintStones below is shared)")
CUT("// ---------- prisoners: Oskai who give up instead of running ----------", "// ================= the Black Market: work that comes through a fence, paid in cash =================")
E("Kestrel Mining, the Colonial Authority, the Federation Research Division and the Black Market all post work.", "Kestrel Mining, the Colonial Authority and the Black Market all post work.")
LINE("if (id === 'captives' && win) S.taken += G.ms.loaded || 0;", None)
LINE("${S.taken ? `<h3>Taken alive</h3>", None)
E("  ['Research Division', ['hunt', 'survey', 'cull', 'captives']],\n  ['Black market', ['trophy', 'relics', 'heist']],",
  "  ['Hunts and surveys', ['hunt', 'survey', 'trophy']],\n  ['Black market', ['heist']],")

# ---------- (d) the gorge shrine robbery is not in this edition ----------
LINE("if (U || (SAVE.day >= 4 && Math.random() < 0.3)) add('relics', newFence());", None)
LINE("case 'relics': return { type: 'HEIST'", None)
LINE("case 'relics': { const n = G.ms.home || 0; return win ?", None)
LINE(": M.id === 'relics' ? `<div><dt>Relics</dt>", None)
CUT("// ---------- the gorge shrine: three starglass relics ----------", "// ---------- Cutwater yard: river Jackals took a black-market crate ----------")

# ---------- (b) Old Hollowtusk: moved by the Colonial wardens, not killed for its tusks ----------
E("if (!F.tusk && (U || (SAVE.day >= 5 && Math.random() < 0.3))) add('trophy', newFence());", "if (!F.tusk && (U || (SAVE.day >= 5 && Math.random() < 0.3))) add('trophy');")
LINE("case 'trophy': return { type: 'HUNT', cls: 'venn', title: 'Old Hollowtusk'",
     "case 'trophy': return { type: 'RELOCATION', cls: 'colony', title: 'Old Hollowtusk', blurb: 'A Thornback bull older than the colony and twice the size of any we have seen has left the Saltfen and is wrecking the fish weirs on the river. The Colonial wardens want it moved, not killed. Wear it down until it drops, then hold while they dart it and rig the sling lift.', pay: '280,000 cr, half if explosives hurt it', client: 'Colonial Authority', tier: 3 };")
LINE("if (win) { SAVE.flags.tusk = true; return G.ms.tusks ? { t: 'Old Hollowtusk is dead and both tusks",
     "if (win) { SAVE.flags.tusk = true; return G.ms.tusks ? { t: 'Old Hollowtusk is asleep in a sling under the lift. It will wake up in the far fen, a long way from the river.', k: 'good' } : { t: 'Old Hollowtusk was moved to the far fen, but the blasts hurt it badly. The Authority paid half and made sure we noticed.', k: 'warn' }; }")
E("    : M.id === 'trophy' ? `<div><dt>Tusks</dt><dd>${ms.bull && ms.bull.dead ? (ms.tusks ? 'intact' : 'shattered') : '-'}</dd></div>`",
  "    : M.id === 'trophy' ? `<div><dt>The bull</dt><dd>${ms.bull && ms.bull.dead ? (ms.tusks ? 'moved, unhurt' : 'moved, hurt') : '-'}</dd></div>`")
E("bull: 'Old Hollowtusk' };", "bull: 'Old Hollowtusk, moved' };")
_a, _b = "MISSIONS.trophy = {", "// ---------- Cutwater yard: river Jackals took a black-market crate ----------"
_i, _j = src.index(_a), src.index(_b)
_T = src[_i:_j]
def T(old, new):
    global _T
    assert _T.count(old) == 1, ('TROPHY', _T.count(old), old[:70])
    _T = _T.replace(old, new)
T("id: 'trophy', type: 'Hunt',", "id: 'trophy', type: 'Relocation',")
T("lede: () => 'A Thornback bull older than the colony and twice the size of any we have seen, living in the Saltfen. The Oskai leave offerings at its wallows. A collector off-world wants the tusks, and the Black Market wants the money. Find its trail, bring it down, and hold the carcass while the fence\\'s cutters take the tusks. If an explosion finishes it, the tusks shatter and the price halves.',",
  "lede: () => 'A Thornback bull older than the colony and twice the size of any we have seen has left the Saltfen and is wrecking the fish weirs along the river. The Oskai leave offerings at its wallows and will fight anyone who goes near it. The Colonial wardens want it moved to the far fen, not killed. Its hide is a hand thick: rifle and cannon fire only stings and tires it. Find its trail, wear it down until it drops, then hold the ground while the wardens dart it and rig the sling lift. If an explosion drops it, it is badly hurt and the wardens pay half.',")
T("objectives: () => ['Find the trail in the fen', 'Bring down Old Hollowtusk', 'Hold the carcass while the cutters work'],",
  "objectives: () => ['Find the trail in the fen', 'Wear down Old Hollowtusk', 'Hold the ground while the wardens work'],")
T("start: [['VENN', 'Scrapline. {FENCE}. You do not need to know who I work for, so I will not waste your time.'], ['VENN', 'Old Hollowtusk. Big bull, older than your colony. My buyer wants the tusks in one piece. Do not blow it up.']],",
  "start: [['PELL', 'Scrapline, Pell. Old Hollowtusk has left the Saltfen and is flattening fish weirs all along the river. The wardens want it moved, not shot.'], ['PELL', 'It is older than the colony. Wear it out, keep the explosives off it, and the wardens will do the rest.']],")
T("['VENN', 'It is hurt. It goes where it feels safe. Follow it.']", "['PELL', 'It is tiring. It goes where it feels safe. Follow it.']")
T("o2: [['VENN', 'Beautiful. My cutters are coming in. Keep the locals off them.'], ['{S}', 'It is down. I did not think it could die.']],",
  "o2: [['WARDEN', 'It is down. We are coming in to dart it. Keep the locals off us while we work.'], ['{S}', 'It is down. I did not think it would ever stop.']],")
T("tusksOk: [['VENN', 'Both tusks whole. You can work for me again.']],", "tusksOk: [['WARDEN', 'Nothing on it that will not heal. Good work.']],")
T("tusksBroken: [['VENN', 'You blew the tusks to splinters. Half price. I am not a charity.']],", "tusksBroken: [['WARDEN', 'The blasts hurt it badly. It will live, but the Authority pays half for that.']],")
T("drumsTusk: [['{S}', 'Drums. They know their beast is dead.'], ['DISPATCH', 'Oskai coming from everywhere. Hold the carcass.']],",
  "drumsTusk: [['{S}', 'Drums. They think we killed their beast.'], ['DISPATCH', 'Oskai coming from everywhere. Hold the ground round the bull.']],")
T("contested: [['CUTTER', 'Get them off me! I cannot cut with spears in my back!']],", "contested: [['WARDEN', 'Get them off us! I cannot rig a sling with spears in my back!']],")
T("win: [['CUTTER', 'Tusks are off and crated. We are gone.'], ['VENN', 'Pleasure. The money is already in your account. Do not look for where it came from.']],",
  "win: [['WARDEN', 'Collar on, sling rigged, lift is here. It wakes up in the far fen.'], ['PELL', 'The Authority thanks you. So will the river villages, once they stop shouting.']],")
T("lose: [['VENN', 'You lost my animal. Do not call me.']],", "lose: [['PELL', 'We lost track of it. The wardens will try again another day.']],")
T("ambient: [['VENN', 'If anyone asks, you were shooting game for the pot.'], ['CHARLIE', 'Why do I feel like the bad guys in this story?'], ['MULE', 'Mud up to my knees. Lovely.']],",
  "ambient: [['PELL', 'The wardens would like it alive. So would I. It was here before any of us.'], ['CHARLIE', 'First job where we are trying not to kill the big one.'], ['MULE', 'Mud up to my knees. Lovely.']],")
T("say('TIP', 'Old Hollowtusk shrugs off rifle fire and charges anything that hurts it. If an explosion finishes it, the tusks shatter and the fence pays half.', 1);",
  "say('TIP', 'Old Hollowtusk shrugs off rifle fire and charges anything that stings it. If an explosion drops it, it is badly hurt and the wardens pay half.', 1);")
T("label: 'CARCASS', prog: ms.beacon", "label: 'THE BULL', prog: ms.beacon")
T("txt: ms.contested ? 'cutters under attack' : ms.beaconOn ? `cutting ${Math.floor(ms.beacon * 100)}%` : ms.cutters.length ? 'no one at the carcass' : 'cutters inbound'",
  "txt: ms.contested ? 'wardens under attack' : ms.beaconOn ? `rigging ${Math.floor(ms.beacon * 100)}%` : ms.cutters.length ? 'no one at the bull' : 'wardens inbound'")
T("ledger(win) { return [['Cash, tusks ' + (G.ms.tusks ? 'whole' : 'shattered'), win ? (G.ms.tusks ? 280000 : 140000) : 0]]; },",
  "ledger(win) { return [['Warden fee, bull ' + (G.ms.tusks ? 'unhurt' : 'hurt'), win ? (G.ms.tusks ? 280000 : 140000) : 0]]; },")
T("start() { fenceSpeak(); for (const l of this.lines.start) sayLine(l, 2); },", "start() { for (const l of this.lines.start) sayLine(l, 2); },")
src = src[:_i] + _T + src[_j:]

# ---------- (d) small things ----------
E("['MULE', 'I see them. Ugly bunch.']", "['MULE', 'I see them. A lot of them.']")
E("The Deepmaw hunts the pan, and the Varr feed it their dead.", "The Deepmaw hunts the pan, and the Varr drum it up against their enemies.")

# ---------- the source's own comments say the same as the game now (comment-only lines; nothing a player sees) ----------
_CM = [('pressed Oskai labourers', 'hired Oskai crews'), ('pressed Oskai labourer', 'hired Oskai crew hand'), ('the pressed Oskai', 'the Oskai crews'),
       ('pressed labour', 'hired crews'), ('where the pressed', 'where the crew'), ('labour camp', 'crew village'), ('Labour camp', 'Crew village'), ('labour pen', 'crew village'),
       ('labour-camp', 'crew-village'), ('labourers', 'crew hands'), ('labourer', 'crew hand'), ('wire pen', 'village fence'), ('the Oskai who stayed, under our guards', 'Oskai hired from those who stayed'),
       ('the Federation Research Division and the Black Market', 'and the Black Market'), ('Dr. Ashe speaks for the Research Division', 'the Research Division is not in this edition'),
       ('of the pens: an escape, a sit-down, a fever', 'of the crew villages: a walk-off, a strike, a fever')]
_L = src.split('\n')
for _k, _l in enumerate(_L):
    if _l.lstrip().startswith('//'):
        for _a, _b in _CM: _l = _l.replace(_a, _b)
        _L[_k] = _l
src = '\n'.join(_L)
E("winT: 'The Tesh have sworn to Redwell. Their spears and their tribute are ours now.'", "winT: 'The Tesh have sworn to Redwell. They will send tribute and fight beside us.'")
