import sys
class Ed:
    def __init__(s, p): s.p = p; s.s = open(p).read()
    def E(s, old, new, cnt=1):
        n = s.s.count(old)
        if n != cnt: print('EDIT FAIL', s.p, n, repr(old[:100])); sys.exit(1)
        s.s = s.s.replace(old, new)
    def save(s): open(s.p, 'w').write(s.s)
