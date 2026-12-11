import json, math
b=json.load(open('/tmp/ov/bld.json')); X0,Y0,Q=b['x0'],b['y0'],b['q']
cent=[]
for i,r in enumerate(b['b']):
    h=r[0]; x,y=r[1],r[2]; xs=[x];ys=[y]
    for j in range(3,len(r),2): x+=r[j]; y+=r[j+1]; xs.append(x); ys.append(y)
    cent.append((X0+sum(xs)/len(xs)/Q, Y0+sum(ys)/len(ys)/Q, h, i))
Z={ # centros ESTIMADOS
 "santa-maria":("Santa María",9.0300,-79.4840,True),
 "costa-del-este":("Costa del Este",9.0125,-79.4670,True),
 "san-miguelito":("San Miguelito",9.0360,-79.5050,True),
 "obarrio":("Obarrio",8.9880,-79.5200,True),
 "san-francisco":("San Francisco",8.9960,-79.5070,True),
 "cinta-costera":("Cinta Costera",8.9770,-79.5260,True),
 "punta-pacifica":("Punta Pacífica",8.9810,-79.5090,True),
 "ocean-reef-islands":("Ocean Reef Islands",8.9735,-79.5110,False),
 "coco-del-mar":("Coco del Mar",8.9965,-79.4975,False),
 "causeway-de-amador":("Causeway de Amador",8.9130,-79.5320,False),
}
P=[("La Maison by Fendi Casa","santa-maria",1537884,356,"3",1),("Puerto Ladera","san-miguelito",150000,53,"1-3",2),("Dieci by Pininfarina","costa-del-este",603563,112,"2-3",3),
("AWA by Living","cinta-costera",191717,45,"1-3",0),("Aurum","costa-del-este",381800,83,"2-3",0),("Be Living","san-francisco",209089,48,"1-2",0),("Bioma","costa-del-este",471500,89,"1-3",0),
("Bosco di Santa María","santa-maria",533264,102,"2-4",0),("Casa Bosco","santa-maria",2453912,759,"4",0),("Celeste","santa-maria",623580,190,"3",0),("Corotú","santa-maria",559462,147,"3",0),
("Euphoria","punta-pacifica",320000,80,"2-3",0),("Generation Tower","costa-del-este",265000,53,"Estudio",0),("Guayacán","santa-maria",1306840,370,"3-4",0),("Ipanema","costa-del-este",370558,92,"2-3",0),
("Madero","costa-del-este",528967,164,"3-4",0),("MOVA","obarrio",319000,67,"1-3",0),("Oceana","santa-maria",535896,130,"2-3",0),("The Hub","san-francisco",230000,51,"1-2",0),
("The Ivy","santa-maria",632600,160,"3",0),("The Well Panama","obarrio",300000,83,"2",0),("The Woods","santa-maria",1068312,318,"3-4",0),("Wanders & Yoo","cinta-costera",332384,80,"1-3",0),
("VIBE","cinta-costera",217240,59,"",0),("Nuovo by Armani Casa","cinta-costera",420000,105,"",0),("Armonía","cinta-costera",175768,55,"",0),("KYTE","obarrio",185140,None,"",0)]
def dist(a,b,c,d): return math.hypot((a-c)*111320*math.cos(math.radians(9)),(b-d)*111320)
used=set(); out=[]
for zs in Z:
    ps=[p for p in P if p[1]==zs]
    if not ps: continue
    _,la,lo,_=Z[zs]
    cands=sorted([c for c in cent if dist(c[0],c[1],lo,la)<1100 and c[2]>=25],key=lambda c:-c[2])
    if len(cands)<len(ps)*2: cands=sorted([c for c in cent if dist(c[0],c[1],lo,la)<1500 and c[2]>=10],key=lambda c:-c[2])
    sel=[]
    for c in cands:
        if all(dist(c[0],c[1],s[0],s[1])>110 for s in sel): sel.append(c)
        if len(sel)>=len(ps): break
    print(zs,len(ps),'cands',len(cands),'sel',[round(s[2]) for s in sel])
    for p,c in zip(sorted(ps,key=lambda p:(-p[5]!=0,-(p[5] or 0))),sel):
        out.append({"n":p[0],"z":zs,"p":p[2],"m2":p[3],"hab":p[4],"dest":p[5],"lng":round(c[0],5),"lat":round(c[1],5),"b":c[3],"h":c[2]})
zones=[{"id":k,"n":v[0],"lat":v[1],"lng":v[2]} for k,v in Z.items()]
json.dump({"zones":zones,"projects":out},open('/tmp/proto/data/projects.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out))
