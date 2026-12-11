import pickle, json, re, unicodedata, shapely, numpy as np
import pyarrow.fs as pfs, pyarrow.parquet as pq
def norm(s): return unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()
NAMES=["maison","fendi","puerto ladera","dieci","pininfarina","awa","aurum","be living","bioma","bosco","celeste","corotu","euphoria","generation","guayacan","ipanema","madero","mova","oceana","the hub","ivy","the well","the woods","wanders","yoo","vibe","nuovo","armani","armonia","kyte"]
t=pickle.load(open('/tmp/ov/bld.pkl','rb'))
G=shapely.from_wkb(t.column('geometry').to_pylist()); nm=t.column('names').to_pylist()
print('== buildings')
for g,n in zip(G,nm):
    if not n or not n.get('primary'): continue
    p=norm(n['primary'])
    for k in NAMES:
        if re.search(r'\b'+k+r'\b',p): c=g.centroid; print(k,'|',n['primary'],'|',round(c.y,5),round(c.x,5)); break
fs=pfs.S3FileSystem(anonymous=True, region='us-west-2')
p,rgs=json.load(open('/tmp/ov/theme=places_type=place_.json'))[0]
pt=pq.ParquetFile(p,filesystem=fs).read_row_groups(rgs,columns=['geometry','names','categories','bbox'])
bb=pt.column('bbox').combine_chunks(); x=np.array(bb.field('xmin')); y=np.array(bb.field('ymin'))
m=(x>-79.57)&(x<-79.43)&(y>8.90)&(y<9.07); pt=pt.filter(m)
print('== places',pt.num_rows)
for g,n,c in zip(shapely.from_wkb(pt.column('geometry').to_pylist()),pt.column('names').to_pylist(),pt.column('categories').to_pylist()):
    if not n: continue
    pr=norm(n.get('primary'))
    for k in NAMES:
        if re.search(r'\b'+k+r'\b',pr):
            print(k,'|',n['primary'],'|',(c or {}).get('primary'),'|',round(g.y,5),round(g.x,5)); break
