import re,sys
src=open(sys.argv[1]).read()
s=src[src.index('<script>'):]
names={}
for m in re.finditer(r'^(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*\s*=[^,;]*)*))',s,re.M):
    n=m.group(1) or m.group(2).split('=')[0].strip()
    names.setdefault(n,0); names[n]+=1
d=[k for k,v in names.items() if v>1]
print('DUPES',d)
