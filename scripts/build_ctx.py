# Contexto: tierra, agua y vías en un área más amplia para que no se vea el borde de los datos.
import pyarrow.fs as pfs, pyarrow.parquet as pq, json, shapely
from shapely.geometry import box, mapping
fs=pfs.S3FileSystem(anonymous=True, region='us-west-2')
BB=box(-79.95,8.75,-79.15,9.30); IN=box(-79.57,8.90,-79.43,9.07)
def rd(c):
    if isinstance(c,(list,tuple)) and c and isinstance(c[0],(int,float)): return [round(c[0],5),round(c[1],5)]
    return [rd(x) for x in c]
def feat(g,p):
    m=mapping(g); return {"type":"Feature","properties":p,"geometry":{"type":m["type"],"coordinates":rd(json.loads(json.dumps(m["coordinates"])))}}
def load(theme,cols):
    p,rgs=json.load(open('/tmp/ov/ctx_'+theme.replace('/','_')+'.json'))[0]
    return pq.ParquetFile(p,filesystem=fs).read_row_groups(rgs,columns=cols)
out={}
for name,theme,minA in (('land','theme=base/type=land/',1e-7),('water','theme=base/type=water/',2e-8)):
    t=load(theme,['geometry','subtype','class'])
    fs_=[]
    for g,st in zip(shapely.from_wkb(t.column('geometry').to_pylist()),t.column('subtype').to_pylist()):
        if g.geom_type not in('Polygon','MultiPolygon') or not g.intersects(BB): continue
        if st in ('reef','physical'): continue
        inner=g.intersects(IN) and g.intersection(IN).area>0.5*g.intersection(BB).area
        c=g.intersection(BB).simplify(0.00005 if inner else 0.0002)
        if c.is_empty or c.area<(minA if inner else 2e-6): continue
        fs_.append(feat(c,{"s":st}))
    out[name]=fs_
t=load('theme=transportation/type=segment/',['geometry','subtype','class'])
fs_=[]
for g,st,cl in zip(shapely.from_wkb(t.column('geometry').to_pylist()),t.column('subtype').to_pylist(),t.column('class').to_pylist()):
    if st!='road' or cl not in('motorway','trunk','primary','secondary','tertiary') or not g.intersects(BB): continue
    if not g.intersects(IN) and cl not in('motorway','trunk','primary'): continue
    c=g.intersection(BB).simplify(0.00003)
    if c.is_empty: continue
    fs_.append(feat(c,{"c":cl}))
out['roads']=fs_
for k,v in out.items():
    s=json.dumps({"type":"FeatureCollection","features":v},separators=(',',':'))
    open('/tmp/ov/ctx_'+k+'.geojson','w').write(s); print(k,len(v),round(len(s)/1e6,2),'MB')
