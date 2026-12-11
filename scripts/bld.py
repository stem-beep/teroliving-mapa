import pyarrow.fs as pfs, pyarrow.parquet as pq, json, shapely, numpy as np
fs=pfs.S3FileSystem(anonymous=True, region='us-west-2')
p,rgs=json.load(open('/tmp/ov/theme=buildings_type=building_.json'))[0]
f=pq.ParquetFile(p,filesystem=fs)
print(f.schema_arrow.names)
t=f.read_row_groups(rgs,columns=['geometry','height','num_floors','bbox','class','names'])
XMIN,XMAX,YMIN,YMAX=-79.57,-79.43,8.90,9.07
bb=t.column('bbox').combine_chunks()
xmin=np.array(bb.field('xmin')); ymin=np.array(bb.field('ymin'))
m=(xmin>=XMIN)&(xmin<=XMAX)&(ymin>=YMIN)&(ymin<=YMAX)
t=t.filter(m)
print('n',t.num_rows)
h=np.array(t.column('height').to_pylist(),dtype=float); nf=np.array(t.column('num_floors').to_pylist(),dtype=float)
print('with height',np.sum(~np.isnan(h)),'with floors',np.sum(~np.isnan(nf)),'h>40',np.sum(h>40),'h>100',np.sum(h>100))
import pickle; pickle.dump(t,open('/tmp/ov/bld.pkl','wb'))
