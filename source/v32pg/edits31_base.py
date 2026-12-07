# V31 base fork (Redwell Station): the one engine hook it needs. Everything else is wrappers in p31_1_*.js.
# A Varr attack on Redwell (d_def) can be settled by a detachment, like a site defence or a base attack.
E("const dispatchable = c => !!c && (c.kind === 'defend' || c.kind === 'base') && founded();",
  "const dispatchable = c => !!c && (c.kind === 'defend' || c.kind === 'base' || (c.kind === 'd_def' && dsFounded())) && founded();")
