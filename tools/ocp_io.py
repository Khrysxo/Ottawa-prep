# Load/save On Call Prep Cases data straight from the split JS files (source of truth = repo)
import re,json,os,glob
R='/home/claude/ottawa-prep'
def load():
    s=open(R+'/oncall-cases-data.js').read()
    return {k:json.loads(v) for k,v in re.findall(r'OCP\["([^"]+)"\]=(.*?);\n(?=OCP\[|$)',s+'\n',re.S)}
def save(D):
    out='window.OCP=window.OCP||{};\n'+''.join('OCP["%s"]=%s;\n'%(k,json.dumps(v,ensure_ascii=False)) for k,v in D.items())
    open(R+'/oncall-cases-data.js','w').write(out)
def imgkeys():
    ks=set()
    for f in glob.glob(R+'/oncall-cases-img*.js'):
        ks|=set(re.findall(r'"([0-9a-f]{8})": "data:',open(f).read()))
    return ks
def add_imgs(newimgs):
    """append images to new img shard(s) <1.8MB each and add script tags"""
    n=max(int(re.search(r'img(\d+)',f).group(1)) for f in glob.glob(R+'/oncall-cases-img*.js'))
    shard={};files=[]
    def flush():
        nonlocal n,shard
        if not shard: return
        n+=1;fn='oncall-cases-img%d.js'%n
        open(R+'/'+fn,'w').write('window.OCP=window.OCP||{};OCP["data-imgs"]=OCP["data-imgs"]||{};(function(o){for(var k in o)OCP["data-imgs"][k]=o[k];})('+json.dumps(shard)+');\n')
        files.append(fn);shard={}
    for k,v in newimgs.items():
        if sum(len(x) for x in shard.values())+len(v)>1_800_000: flush()
        shard[k]=v
    flush()
    h=open(R+'/On_Call_Prep_Cases.html').read()
    for fn in files:
        tag='<script src="%s" onerror="__m(\'%s\')"></script>'%(fn,fn)
        h=h.replace('<script src="oncall-cases-app.js"',tag+'\n<script src="oncall-cases-app.js"',1)
    open(R+'/On_Call_Prep_Cases.html','w').write(h)
    return files
