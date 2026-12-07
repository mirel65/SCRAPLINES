# V31 missions B (Kiln Flats, the storm convoy, Sand Gate, the Glass Pan): engine hooks.
# The V29 "Send a detachment" button also answers Hold Kiln Flats (d_cdef). dispatchable is a const arrow, so it is
# renamed and wrapped here; the anchor is the name only, so another fork's change to its body does not break this.
import re as _re
_n = src.count('const dispatchable = c =>')
if _n == 1:
    src = src.replace('const dispatchable = c =>', 'const dispatchable0MB = c =>', 1)
    E('const outToday = key =>', "const dispatchable = c => (!!c && c.kind === 'd_cdef' && founded() && dsD().claim > 0) || dispatchable0MB(c);\nconst outToday = key =>")
else:
    raise SystemExit('EDIT FAIL missB: dispatchable anchor count %d' % _n)
