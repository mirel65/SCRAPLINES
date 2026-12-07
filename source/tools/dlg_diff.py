import re, difflib, os, sys
A, B = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ('v10', 'v11')   # two version folders, e.g. v19 v20
pat = re.compile(r"\[\s*'(\{S\}|[A-Z0-9]+)'\s*,\s*(\"[^\"]*\"|'(?:[^'\\]|\\.)*'|`[^`]*`)")
def lines(f):
    if not os.path.exists(f): return []
    s = open(f).read(); return [(m.group(1), m.group(2)[1:-1]) for m in pat.finditer(s)]
for f in sorted(os.listdir(A)):
    if not f.startswith('p_') or not f.endswith('.js'): continue
    a, b = lines(A + '/' + f), lines(B + '/' + f)
    sm = difflib.SequenceMatcher(None, [x[1] for x in a], [x[1] for x in b], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal': continue
        print(f'--- {f} {op}')
        for x in a[i1:i2]: print('   -', x[0], '|', x[1])
        for x in b[j1:j2]: print('   +', x[0], '|', x[1])
