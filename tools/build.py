"""sw.js의 파일 목록(해시)을 다시 쓴다. 사용법: python3 tools/build.py"""
import hashlib,json,os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
F={}
for d in('','data','fonts','icons'):
    for f in sorted(os.listdir(d or '.')):
        p=os.path.join(d,f)
        if os.path.isfile(p) and re.search(r'\.(html|js|css|json|woff2|png|webmanifest)$',f) and p!='sw.js':F[p]=hashlib.sha256(open(p,'rb').read()).hexdigest()[:12]
s=open('sw.js',encoding='utf8').read();s,n=re.subn(r'FILES=\{.*?\}',lambda m:'FILES='+json.dumps(F),s,count=1,flags=re.S);assert n==1
open('sw.js','w',encoding='utf8').write(s);print(len(F),'files')
