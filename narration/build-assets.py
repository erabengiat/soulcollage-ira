import base64, gzip, re
from pathlib import Path
js=Path("espeak-ng.mjs").read_bytes()
data=Path("espeak-ng.data").read_bytes()
pattern=rb'loadPackage\(\{files:\[(.*?)\],remote_package_size:\d+\}\)'
match=re.search(pattern,js)
assert match
wanted={'intonations','phondata','phonindex','phontab','he_dict','en_dict','lang/sem/he','lang/gmw/en','lang/gmw/en-US','voices/!v/f3'}
assets=[]
small=bytearray()
for name,a,b in re.findall(rb'filename:"([^"]+)",start:(\d+),end:(\d+)',match.group(1)):
    path=name.decode().split('/espeak-ng-data/')[1]
    if path not in wanted:
        continue
    start=len(small)
    small.extend(data[int(a):int(b)])
    assets.append(b'{filename:"'+name+b'",start:'+str(start).encode()+b',end:'+str(len(small)).encode()+b'}')
assert len(assets)>=8
out=js[:match.start()]+b'loadPackage({files:['+b','.join(assets)+b'],remote_package_size:'+str(len(small)).encode()+b'})'+js[match.end():]
Path("trimmed.mjs").write_bytes(out)
Path("trimmed.data").write_bytes(small)
for name,content in [('engine',out),('hebrew',small)]:
    Path(name+'.b64').write_bytes(base64.b64encode(gzip.compress(content,mtime=0)))
