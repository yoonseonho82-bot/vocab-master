"""단어 자료(data/L*.json)의 어원, 연상 풀이를 화면용으로 나눠 data/parts.json을 만든다.
w: 단어 → [조각들, 뿌리 자리]  조각=[글자, 뜻]
m: 단어 → 처음 화면에 크게 보일 우리말 소리, 또는 [숨은 글자 시작, 끝, 뜻]
사용법: python3 tools/parts.py"""
import json,os,re
from collections import Counter,defaultdict
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
W=[x for f in json.load(open('data/index.json'))['files'] for x in json.load(open('data/'+f))]
PRE=set('con com co col cor dis dif de pre pro sub suc sup sus suf per inter trans out over mis sur super under un in im ir il re ex e ef ec ad ab abs ac af ag al an ap ar as at non fore post anti ant be en em up down a ob oc op syn sym mono bi tri multi semi uni counter contra self intro intra extra para dia epi hyper hypo ultra micro macro auto ambi circum di se'.split())
SUF=set('less ful ness er or ist ship hood able ible ic al ly ment tion sion ion ation ive ous ify fy ize ise ty ity ance ence ancy ency ent ant ary ory age ward wards some y ish dom en ee eer ess ism ure ate ical ial ian like wise th ing ed s es'.split())
NO={'believe'}                                  # 소리가 달라 연상으로 쓰지 않기로 한 단어
P=r"[a-z]{1,}(?:\([^()]*\))?"
def pieces(t):
    m=re.search(rf"({P}(?:\s*\+\s*{P})+)",t)
    return [re.match(r'([a-z]+)(?:\(([^()]*)\))?',p.strip()).groups() for p in m[1].split('+')] if m else []
def align(w,ps):
    out=[];i=0
    for s,m in ps:
        m=m if m and re.search('[가-힣]',m) else ''
        for v in (s,s[:-1] if len(s)>3 and s[-1] in 'ey' else None):
            j=w.find(v,i) if v else -1
            if j>=0 and (j==i or (out and j-i<=2)):break
        else:return None
        if j<0:return None
        if j>i:out.append([w[i:j],''])          # 이어 주는 글자
        out.append([w[j:j+len(v)],m]);i=j+len(v)
    if i<len(w):
        if len(w)-i>5:return None
        out.append([w[i:],''])
    return out if sum(1 for o in out if o[1]) and len(out)>1 else None
A={}
for x in W:
    w=x['w']
    if not re.fullmatch('[a-z]+',w):continue
    a=align(w,pieces(re.split(r'\. ',x['t'])[0]))
    if a:A[w]=a
F=Counter(s for a in A.values() for s in {s for s,m in a if m})
def root(a):
    c=[i for i,(s,m) in enumerate(a) if m and len(s)>1 and not (i==0 and s in PRE) and not (i>0 and s in SUF)]
    return max(c,key=lambda i:(F[a[i][0]],len(a[i][0]))) if c else None
w={};G=defaultdict(list)
for k,a in A.items():
    r=root(a)
    if r is None:continue
    w[k]=[a,r];G[a[r][0]].append(k)
m={}
for x in W:
    k,t=x['w'],x.get('m')
    if not t or k in NO or k in w:continue
    h=next((g for g in re.finditer(r'([a-z]{3,})\(([가-힣][^()]*)\)',t) if g[1]!=k and g[1] in k),None)
    if h:i=k.index(h[1]);m[k]=[i,i+len(h[1]),h[2]];continue
    q=re.match(r'''["“]([가-힣 ]{1,8})[!?.~]*["”]''',t)
    if q:m[k]=q[1].strip()
R={r:Counter(w[k][0][w[k][1]][1] for k in l).most_common(1)[0][0] for r,l in G.items() if len(l)>=3}
json.dump({'w':w,'m':m,'r':R},open('data/parts.json','w'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    print('뿌리로 나눈 단어',len(w),'묶음',len(R),'묶인 단어',sum(len(G[r]) for r in R),'소리',sum(isinstance(v,str) for v in m.values()),'숨은 글자',sum(isinstance(v,list) for v in m.values()))
