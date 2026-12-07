# V25 sites: the HQ site panel reads each site's own layout (siteLay) instead of the shared kit at KIT_B
E('''  const cv = document.createElement('canvas'); cv.width = 700; cv.height = 538;
  const g = cv.getContext('2d'), x0 = KIT_B.x - 350, y0 = KIT_B.y - 270 + (site.inst === 'dredge' ? 50 : site.inst === 'mine' ? -95 : 0);
  g.drawImage(groundCv, x0, y0, 700, 538, 0, 0, 700, 538); g.globalAlpha = 0.94; g.drawImage(brushCv, x0, y0, 700, 538, 0, 0, 700, 538); g.globalAlpha = 1;
  groundCv = null; brushCv = null; gctx = null;
  return (previewCache[site.id] = { key, cv, x0, y0 });''', '''  const V = siteLay(site).view, vw = V.w, vh = vw * 538 / 700, cv = document.createElement('canvas'); cv.width = 700; cv.height = 538;
  const g = cv.getContext('2d'), x0 = V.x - vw / 2, y0 = V.y - vh / 2;
  g.drawImage(groundCv, x0, y0, vw, vh, 0, 0, 700, 538); g.globalAlpha = 0.94; g.drawImage(brushCv, x0, y0, vw, vh, 0, 0, 700, 538); g.globalAlpha = 1;
  groundCv = null; brushCv = null; gctx = null;
  return (previewCache[site.id] = { key, cv, x0, y0, vw });''')
E('''  const sc = canvas.width / 700; ctx = x; x.setTransform(sc, 0, 0, sc, -pc.x0 * sc, -pc.y0 * sc);
  const K = SITE_KITS[site.inst], B = KIT_B, ruins = st.status === 'overrun', rg = siteRing(site, st, ruins);
  if (rg) drawRingStatic(B.x, B.y, rg.R, rg.style, rg.team);
  if (ruins) for (const [dx, dy] of K.turrets) drawTurret({ x: B.x + dx, y: B.y + dy, aim: 1 }, true);
  else for (let i = 0; i < 1 + (st.turrets || 0); i++) drawTurret({ x: B.x + K.turrets[i][0], y: B.y + K.turrets[i][1], aim: -Math.PI / 2 + i * 0.9 }, false);
  drawStruct({ x: B.x + K.struct.dx, y: B.y + K.struct.dy, inst: site.inst, lv: ruins ? 1 : st.drill, dead: ruins || st.status === 'damaged', spin: 0.6 });''', '''  const sc = canvas.width / pc.vw; ctx = x; x.setTransform(sc, 0, 0, sc, -pc.x0 * sc, -pc.y0 * sc);
  drawSiteStatic(site, st);''')
E('''    const [sid, f] = d.sup.split(':'), st = SAVE.sites[sid], u = SITE_UP.find(x => x.f === f), site = siteDef(sid), K = SITE_KITS[site.inst], B = KIT_B;''', '''    const [sid, f] = d.sup.split(':'), st = SAVE.sites[sid], u = SITE_UP.find(x => x.f === f), site = siteDef(sid), L = siteLay(site);''')
E('''    const at = f === 'turrets' ? [B.x + K.turrets[st.turrets][0], B.y + K.turrets[st.turrets][1], 60, 60] : f === 'drill' ? [B.x + K.struct.dx, B.y + K.struct.dy, 150, 120] : [B.x, B.y, 420, 360];''', '''    const at = f === 'turrets' ? [L.turrets[st.turrets][0], L.turrets[st.turrets][1], 60, 60] : f === 'drill' ? [L.struct.x, L.struct.y, 150, 120] : [L.B.x, L.B.y, 420, 360];''')
E('''  if (d.repair) { const st = SAVE.sites[d.repair], K = SITE_KITS[siteDef(d.repair).inst]; if (st.status !== 'damaged' || !spend(siteRepairCost(st))) return; st.status = 'owned'; writeSave(); sfx('clank', 0.6); renderHQ(); startBuildFx(d.repair, KIT_B.x + K.struct.dx, KIT_B.y + K.struct.dy, 140, 120); return; }''', '''  if (d.repair) { const st = SAVE.sites[d.repair], L = siteLay(siteDef(d.repair)); if (st.status !== 'damaged' || !spend(siteRepairCost(st))) return; st.status = 'owned'; writeSave(); sfx('clank', 0.6); renderHQ(); startBuildFx(d.repair, L.struct.x, L.struct.y, 140, 120); return; }''')
