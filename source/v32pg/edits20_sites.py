# V20 site captures (p_sites2.js): engine hooks
# Jackals on the water ride a skiff (Saltmarsh Cut): drawn under the gunman when a canoe-route native is in the water
E("  if (JACKAL_KINDS.has(n.kind)) { if (n.kind === 'hopper')", "  if (JACKAL_KINDS.has(n.kind)) { if (n.canoe && n.wet) drawSkiff(n); if (n.kind === 'hopper')")
# a burnt map (Cinder Ridge) draws its trees as charred snags
E("function drawTree(g, t) {\n  const rnd = mulberry32(t.s + 1);\n", "function drawTree(g, t) {\n  if (SPEC && SPEC.burnt && drawBurntTree(g, t)) return;\n  const rnd = mulberry32(t.s + 1);\n")
