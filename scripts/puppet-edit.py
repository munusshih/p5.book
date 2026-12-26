"""Edit one live word and test visible text removal on every text-bearing page in memory."""
import pymupdf as pdf
from pathlib import Path
import re,sys,json
root=Path(sys.argv[1])
doc=pdf.open(root/'Vanity-Fair-1116.pdf')
page=doc[19]
glyphs={chr(c[0]): c[1] for s in page.get_texttrace() if s['font'].endswith('Regular') for c in s['chars']}
word='walked'
new=b'[<'+''.join(f'{glyphs[c]:04x}' for c in word).encode()+b'> 0] TJ'
stream=page.get_contents()[0]
data=page.read_contents()
clip=pdf.Rect(38,46,254,65)
for label in ['before','after']:
    if label=='after':
        doc.update_stream(stream,re.sub(rb'\[[^\]]+\] TJ',new,data,count=1))
    page.get_pixmap(matrix=pdf.Matrix(4,4),clip=clip).save(root/(label+'.png'))
    print(page.get_text().splitlines()[0])
assert 'walked off' in page.get_text()
assert (root/'before.png').read_bytes()!=(root/'after.png').read_bytes()
example=pdf.open()
example.insert_pdf(doc,from_page=19,to_page=19)
example.save(root/'edit-test-page-20.pdf',garbage=4,deflate=True)
doc.update_stream(stream,data)
changed=[]
for page in doc:
    data=page.read_contents()
    if b'] TJ' not in data: continue
    stream=page.get_contents()[0]
    before=page.get_pixmap().digest
    doc.update_stream(stream,re.sub(rb'\[[^\]]+\] TJ',b'[] TJ',data))
    if before!=page.get_pixmap().digest:changed.append(page.number+1)
print(len(changed),'pages changed visibly when text was removed')
(root/'visible-text.json').write_text(json.dumps(changed))
