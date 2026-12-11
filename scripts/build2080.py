# Rehace tero-2080.js desde la maqueta (index.html). Uso: python3 scripts/build2080.py
import json,re
P='/mnt/project-files/prototipos/mapa-2080/'
s=open('tero-2080.js').read(); idx=open(P+'index.html').read()
a=idx.find('<script>\n{')+len('<script>\n'); b=idx.rfind('</script>')
js=idx[a:b].replace("container: 'map'","container: 't2080map'").replace("fetch('data/' + f)","fetch(BASE + 'data/' + f)")
st=s.find('function correr(BASE) {\n')+len('function correr(BASE) {\n'); en=s.rfind('\n  }\n  if (document.body)')
s=s[:st]+'\n'+js+s[en:]
open('tero-2080.js','w').write(s)
