import json
d=json.load(open('/tmp/ov/bld.geojson'))
X0,Y0=-79.57,8.90; Q=1e5
rows=[]
for f in d['features']:
    h=f['properties']['h']; ring=f['geometry']['coordinates'][0][:-1]
    # skip tiny unknown-height
    pts=[(round((x-X0)*Q),round((y-Y0)*Q)) for x,y in ring]
    r=[round(h)]; px,py=0,0
    for i,(x,y) in enumerate(pts):
        if i==0: r+= [x,y]
        else: r+=[x-px,y-py]
        px,py=x,y
    rows.append(r)
s=json.dumps({"x0":X0,"y0":Y0,"q":Q,"b":rows},separators=(',',':'))
open('/tmp/ov/bld.json','w').write(s); print(len(rows),round(len(s)/1e6,2),'MB')
