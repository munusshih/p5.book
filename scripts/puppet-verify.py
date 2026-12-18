import pymupdf as fitz
import json, sys, subprocess, unicodedata, difflib
from pathlib import Path
from collections import Counter
root = Path(sys.argv[1])
n = int(sys.argv[2])
pdf = root / f'Vanity-Fair-{n}.pdf'
expected = json.loads((root / f'text-{n}.json').read_text())
def normalized(value):
    return ''.join(unicodedata.normalize('NFC',value).split())
pages = subprocess.check_output(['pdftotext','-raw',str(pdf),'-']).decode().split('\f')
doc = fitz.open(pdf)
assert len(doc)==len(expected)==len(pages)-1==n
proof = root/'proof'
proof.mkdir(exist_ok=True)
mismatch=[]
count=matched=live=runs=0
for i,(page,entry) in enumerate(zip(doc,expected)):
    a=normalized(entry['text'])
    b=normalized(pages[i])
    count+=len(a)
    live+=bool(b)
    runs+=entry['runs']
    if a!=b:
        diffs=[(tag,a[j:k],b[l:m]) for tag,j,k,l,m in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if tag!='equal']
        mismatch.append([i+1,diffs])
        matched+=len(a)-sum(len(d[1]) for d in diffs)
    else:
        matched+=len(a)
    assert abs(page.trimbox.width*25.4/72-130)<.01 and abs(page.trimbox.height*25.4/72-180)<.01
    if (root/f'pages{n}/{i+1}.png').exists():
        pix=page.get_pixmap(matrix=fitz.Matrix(1607/page.rect.width,2197/page.rect.height))
        pix.save(proof/f'{i+1}.png')
rows=[r.split() for r in subprocess.check_output(['pdfimages','-list',str(pdf)]).decode().splitlines()[2:] if r.strip()]
assert set(int(r[0]) for r in rows)==set(range(1,n+1))
metrics=dict(pages=n,livePages=live,drawCalls=runs,characters=count,matched=matched,percent=100*matched/count,
    exactPages=n-len(mismatch),minPPI=min(min(map(int,r[12:14])) for r in rows),images=len(rows),bytes=pdf.stat().st_size)
print(metrics)
print(str(mismatch[:3])[:350])
(root/f'verification-{n}.json').write_text(json.dumps(dict(metrics=metrics,differences=mismatch),ensure_ascii=False,indent=2))
