"""글꼴을 화면에 쓰는 글자만 남기고, sw.js의 파일 목록(해시)을 다시 쓴다.
사용법: python3 tools/build.py [DoHyeon-Regular.ttf Fredoka.ttf]"""
import hashlib,json,os,re,subprocess,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
if len(sys.argv)>2:
    t=''.join(open(f,encoding='utf8').read() for f in('app.js','scene.js','index.html','pwa.js'))
    t=''.join(sorted(set(t)|set(map(chr,range(32,127)))))
    # 뜻에 나오는 글자도 제목 글꼴로 보인다
    for f in os.listdir('data'):
        if f[0]=='L':t+=''.join(w['k'] for w in json.load(open('data/'+f,encoding='utf8')))
    open('/tmp/sky.txt','w').write(''.join(sorted(set(t))))
    subprocess.run(['pyftsubset',sys.argv[1],'--text-file=/tmp/sky.txt','--flavor=woff2','--output-file=fonts/sky.woff2'],check=True)
    subprocess.run(['pyftsubset',sys.argv[2],'--unicodes=U+20-7E,U+B7,U+2018-201D','--flavor=woff2','--output-file=fonts/fredoka.woff2'],check=True)
F={}
for d in('','data','fonts','icons'):
    for f in sorted(os.listdir(d or '.')):
        p=os.path.join(d,f)
        if os.path.isfile(p) and re.search(r'\.(html|js|css|json|woff2|png|webmanifest)$',f) and p!='sw.js':F[p]=hashlib.sha256(open(p,'rb').read()).hexdigest()[:12]
s=open('sw.js',encoding='utf8').read();s,n=re.subn(r'FILES=\{.*?\}',lambda m:'FILES='+json.dumps(F),s,count=1,flags=re.S);assert n==1
open('sw.js','w',encoding='utf8').write(s);print(len(F),'files')
