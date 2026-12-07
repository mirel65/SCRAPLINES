# V21: Marren squad draws in its own Jackal gear, and its army-tab card lays out with the portrait strip on the left
E("function drawSoldier(s) {\n  const sq = s.squad;\n", "function drawSoldier(s) {\n  const sq = s.squad;\n  if (sq.type === 'jackal') { drawMarren(s); return; }\n")
E(".c-type.dawn{", ".crew-row.marren{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center}\n.crew-row.marren img{border-radius:4px;border:1px solid var(--line)}\n.crew-row.marren b{display:block;margin-bottom:2px}\n.c-type.dawn{")
