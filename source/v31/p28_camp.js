// ================= V28: labour camp events =================
// The sites taken from the Oskai run on pressed labour (V25). Now and then the morning report brings trouble from one
// of the pens: an escape, a sit-down, a fever. Each is a normal morning event (DAY_EVENTS) with a choice and a default.
// What they cost is credits now or a site's output for a few nights: SAVE.flags.camp holds { [siteId]: { k, until } },
// read by campK() in the overnight output (p_save.js advanceDay); until is the last day whose night is affected.
const CAMP_SITES = ['r9', 'bb', 'q3', 'tr', 'gw', 'dh', 'gf', 'oc'];
const campOwned = () => SITES.filter(s => CAMP_SITES.includes(s.id) && SAVE.sites[s.id].status === 'owned');
function campK(label) {
  const s = SITES.find(x => x.name === label), C = (SAVE.flags || {}).camp; if (!s || !C || !C[s.id]) return 1;
  const m = C[s.id]; if (SAVE.day > m.until) { delete C[s.id]; return 1; } return m.k;
}
function campSet(id, k, nights) { const F = SAVE.flags || (SAVE.flags = {}), C = F.camp || (F.camp = {}); C[id] = { k, until: SAVE.day + nights }; }
DAY_EVENTS.push(
  { id: 'escape', title: 'Escape from the pen', w: 3, ok: () => campOwned().length > 0,
    run() { const s = pick(campOwned());
      return { t: `Eleven labourers went through the wire at ${s.name} in last night's rain. The guards found the cut at the morning count.`, k: 'warn', data: { s: s.id },
        opts: [{ id: 'track', label: 'Send the guards after them', note: `−${money(6000)}` }, { id: 'let', label: 'Let them go', note: `${s.name} short-handed for 3 nights` }], def: 'let' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'track' && pay(6000)) {
        if (Math.random() < 0.6) { campSet(s.id, 0.85, 1); return { t: `The guards brought eight of them back from the river by noon. ${s.name} is short-handed tonight, and back to strength tomorrow.`, k: 'good' }; }
        campSet(s.id, 0.75, 3); return { t: `The trail went cold at the river. The guards came back empty-handed, and ${s.name} is short-handed for a few nights.`, k: 'warn' };
      }
      campSet(s.id, 0.75, 3); return { t: `Nobody went after them. ${s.name} is short-handed for a few nights.`, k: 'warn' };
    } },
  { id: 'sitdown', title: 'Sit-down at the pen', w: 2, ok: () => campOwned().length > 0 && SAVE.day >= 5,
    run() { const s = pick(campOwned());
      return { t: `The labourers at ${s.name} sat down at the morning count and will not go to work. Their elders want more rice and the sick kept in the pen.`, k: 'warn', data: { s: s.id },
        opts: [{ id: 'feed', label: 'Send rations, rest the sick', note: `−${money(10000)}` }, { id: 'break', label: 'Have the guards break it up', note: 'Every pen hears about it' }, { id: 'wait', label: 'Let them sit', note: `${s.name} idle tonight` }], def: 'wait' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'feed' && pay(10000)) return { t: `Rice and quinine went up on the supply truck. ${s.name} was working again by noon.`, k: 'good' };
      if (o === 'break') { for (const c of campOwned()) campSet(c.id, 0.9, 2); return { t: `The guards broke it up and put the elders in the lock-up. ${s.name} is working, and every pen had heard about it by nightfall. They are slow everywhere for a couple of nights.`, k: 'warn' }; }
      campSet(s.id, 0, 1); return { t: `The pen at ${s.name} sat out the day, and the site put out nothing tonight.`, k: 'bad' };
    } },
  { id: 'penfever', title: 'Fever in the pen', w: 2, ok: () => campOwned().length > 0,
    run() { const s = pick(campOwned()), c = B_('med') ? 5000 : 9000;
      return { t: `A fever is going through the labour pen at ${s.name}. Half the gang could not stand at the count.`, k: 'warn', data: { s: s.id, c },
        opts: [{ id: 'medic', label: 'Send a medic and quinine', note: `−${money(c)}` }, { id: 'close', label: 'Close the pen and wait', note: `${s.name} at half for 3 nights` }], def: 'close' }; },
    pick(o, d) { const s = siteDef(d.s);
      if (o === 'medic' && pay(d.c)) { campSet(s.id, 0.8, 1); return { t: `The medic set up in the longhouse with a crate of quinine. Most of the gang will be back on the line tomorrow.`, k: 'good' }; }
      campSet(s.id, 0.5, 3); return { t: `The pen was shut off and left to it. ${s.name} runs on half a gang for a few nights.`, k: 'warn' };
    } },
);
