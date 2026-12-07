# Version 15
E('<title>Scrapline Version 14</title>', '<title>Scrapline Version 15</title>')
E('Beta · Version 14<br>', 'Beta · Version 15<br>')
# the Jackrabbit's arm guns sit wider and further forward than the Mule's
E("  const mx = m.x + ca * 40 - sa * 17 * m.side, my = m.y + sa * 40 + ca * 17 * m.side;",
  "  const gx = m.model === 'jackrabbit' ? JR_ARM.x : 40, gy = m.model === 'jackrabbit' ? JR_ARM.y : 17;\n  const mx = m.x + ca * gx - sa * gy * m.side, my = m.y + sa * gx + ca * gy * m.side;")
