import pyarrow.fs as pfs, pyarrow.parquet as pq, json, shapely, numpy as np, pickle
from shapely.geometry import box, mapping
fs=pfs.S3FileSystem(anonymous=True, region='us-west-2')
BB=box(-79.57,8.90,-79.43,9.07)
def rd(c): 
    if isinstance(c,(list,tuple)) and c and isinstance(c[0],(int,float)): return [round(c[0],5),round(c[1],5)]
    return [rd(x) for x in c]
def feat(geom,props):
    m=mapping(geom); return {"type":"Feature","properties":props,"geometry":{"type":m["type"],"coordinates":rd(json.loads(json.dumps(m["coordinates"])))}}
def load(theme,cols):
    p,rgs=json.load(open('/tmp/ov/'+theme.replace('/','_')+'.json'))[0]
    return pq.ParquetFile(p,filesystem=fs).read_row_groups(rgs,columns=cols)
out={}
# land
t=load('theme=base/type=land/',['geometry','subtype','class'])
print('land subtypes',set(t.column('subtype').to_pylist()))
fs_=[]
for g,st,cl in zip(shapely.from_wkb(t.column('geometry').to_pylist()),t.column('subtype').to_pylist(),t.column('class').to_pylist()):
    if not g.intersects(BB): continue
    if g.geom_type not in('Polygon','MultiPolygon'): continue
    c=g.intersection(BB).simplify(0.00005)
    if c.is_empty or c.area<1e-7: continue
    fs_.append(feat(c,{"s":st}))
out['land']=fs_
# water
t=load('theme=base/type=water/',['geometry','subtype','class'])
print('water subtypes',set(t.column('subtype').to_pylist()))
fs_=[]
for g,st,cl in zip(shapely.from_wkb(t.column('geometry').to_pylist()),t.column('subtype').to_pylist(),t.column('class').to_pylist()):
    if not g.intersects(BB) or g.geom_type not in('Polygon','MultiPolygon'): continue
    c=g.intersection(BB).simplify(0.00005)
    if c.is_empty or c.area<2e-8: continue
    fs_.append(feat(c,{"s":st,"c":cl}))
out['water']=fs_
# roads
t=load('theme=transportation/type=segment/',['geometry','subtype','class','names'])
fs_=[]
for g,st,cl,nm in zip(shapely.from_wkb(t.column('geometry').to_pylist()),t.column('subtype').to_pylist(),t.column('class').to_pylist(),t.column('names').to_pylist()):
    if st!='road' or cl not in('motorway','trunk','primary','secondary','tertiary'): continue
    if not g.intersects(BB): continue
    c=g.intersection(BB).simplify(0.00003)
    if c.is_empty: continue
    fs_.append(feat(c,{"c":cl}))
out['roads']=fs_
# buildings
t=pickle.load(open('/tmp/ov/bld.pkl','rb'))
G=shapely.from_wkb(t.column('geometry').to_pylist())
k=111320.0; kx=k*np.cos(np.radians(9.0)); area=shapely.area(G)*k*kx
h=np.array(t.column('height').to_pylist(),dtype=float); nf=np.array(t.column('num_floors').to_pylist(),dtype=float)
H=np.where(~np.isnan(h),h,nf*3.2)
fs_=[]
for g,a,hh in zip(G,area,H):
    if np.isnan(hh):
        if a<170: continue
        hh=5 if a<400 else (8 if a<1500 else 12)
    if g.geom_type!='Polygon': 
        if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda x:x.area)
        else: continue
    g=g.simplify(0.000008)
    fs_.append(feat(g,{"h":round(float(hh),1)}))
out['bld']=fs_
for k_,v in out.items():
    s=json.dumps({"type":"FeatureCollection","features":v},separators=(',',':'))
    open('/tmp/ov/'+k_+'.geojson','w').write(s); print(k_,len(v),round(len(s)/1e6,2),'MB')
