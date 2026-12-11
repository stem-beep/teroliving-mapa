import pyarrow.fs as pfs, pyarrow.parquet as pq, sys, json
from concurrent.futures import ThreadPoolExecutor
fs=pfs.S3FileSystem(anonymous=True, region='us-west-2')
R='overturemaps-us-west-2/release/2026-11-18.0/'
theme=sys.argv[1]
XMIN,XMAX,YMIN,YMAX=-79.95,-79.15,8.75,9.30
files=[f.path for f in fs.get_file_info(pfs.FileSelector(R+theme)) if f.path.endswith('.parquet') or 'part' in f.path]
def chk(p):
    try:
        md=pq.ParquetFile(p,filesystem=fs).metadata
        sch=md.schema.to_arrow_schema()
        hits=[]
        for i in range(md.num_row_groups):
            rg=md.row_group(i); st={}
            for c in range(rg.num_columns):
                col=rg.column(c); n=col.path_in_schema
                if n in('bbox.xmin','bbox.xmax','bbox.ymin','bbox.ymax') and col.statistics and col.statistics.has_min_max:
                    st[n]=(col.statistics.min,col.statistics.max)
            if len(st)==4 and st['bbox.xmin'][0]<=XMAX and st['bbox.xmax'][1]>=XMIN and st['bbox.ymin'][0]<=YMAX and st['bbox.ymax'][1]>=YMIN:
                hits.append(i)
        return p,hits
    except Exception as e: return p,'ERR '+str(e)[:80]
with ThreadPoolExecutor(32) as ex:
    res=[r for r in ex.map(chk,files) if r[1]]
print(len(files)); json.dump(res,open('/tmp/ov/ctx_'+theme.replace('/','_')+'.json','w')); print(res[:10])
