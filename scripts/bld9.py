# Rehace data/bld9.json con UNA sola regla de altura para todos los edificios vecinos:
# altura publicada (Overture/CTBUH, o lista de Wikipedia por nombre) y, si solo hay pisos, pisos x 3,5 m (la misma regla de las torres TERO).
import pickle,shapely,numpy as np,json,unicodedata,re,sys
def norm(s): return re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower())
FH=3.5
# Alturas CTBUH/Wikipedia que Overture no trae (nombre normalizado exacto de Overture -> m)
FIX={'sky residences':180,'ph allure at the park':172,'dupont tower':170,'platinum tower':159,'evolution tower':217,'ph paramount':214,
     'oceania business plaza':207,'regalia':177,'ph miramar plaza':168,'ph punta roca':138,'megapolis hotel panama':230}
t=pickle.load(open('/tmp/ov/bld.pkl','rb'))
G=shapely.from_wkb(t.column('geometry').to_pylist()); nm=t.column('names').to_pylist()
h=np.array(t.column('height').to_pylist(),dtype=float); nf=np.array(t.column('num_floors').to_pylist(),dtype=float)
k=111320.0; kx=k*np.cos(np.radians(9.0)); area=shapely.area(G)*k*kx
X0,Y0,Q=-79.57,8.90,1e5; rows=[]; cambios=[]
for g,a,hh,f,n in zip(G,area,h,nf,nm):
    pn=norm((n or {}).get('primary'))
    src='h'
    if pn in FIX: hh=FIX[pn]; src='fix'
    elif np.isnan(hh) and not np.isnan(f): hh=f*FH; src='f'
    # Alturas sospechosas: más de 3,9 m por piso (fuera de lo normal en Panamá, mediana 3,4) salvo torres con aguja o corona verificada
    elif not np.isnan(f) and f>=15 and hh/f>3.9 and pn not in ('jw marriott panama','ph the point','ff tower'): print('sospechosa',pn,hh,f); hh=f*FH; src='cap'
    if np.isnan(hh):
        if a<170: continue
        hh=5 if a<400 else (8 if a<1500 else 12)
    if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda x:x.area)
    if g.geom_type!='Polygon': continue
    c=g.centroid; casco=(-79.539<c.x<-79.530 and 8.9495<c.y<8.9575)
    if hh<9 and not casco: continue
    if src!='h' and hh>=60: cambios.append((pn,src,round(hh),(f*3.2 if not np.isnan(f) else None)))
    g=g.simplify(0.000008); ring=list(g.exterior.coords)[:-1]
    pts=[(round((x-X0)*Q),round((y-Y0)*Q)) for x,y in ring]
    r=[round(float(hh))]; px=py=0
    for i,(x,y) in enumerate(pts):
        r+= [x,y] if i==0 else [x-px,y-py]; px,py=x,y
    rows.append(r)
json.dump({"x0":X0,"y0":Y0,"q":Q,"b":rows},open(sys.argv[1],'w'),separators=(',',':'))
print(len(rows)); json.dump(cambios,open('/tmp/w/cambios.json','w'))
print(sum(1 for c in cambios if c[1]=='f'),'con pisos x3,5 >=60m;', [c for c in cambios if c[1]=='fix'])
