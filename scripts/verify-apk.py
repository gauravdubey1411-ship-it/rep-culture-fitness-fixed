import zipfile,sys,hashlib,json,shutil
from pathlib import Path
apk=Path(sys.argv[1]);dist=Path('dist');out=Path('packaged-web')
if out.exists():shutil.rmtree(out)
with zipfile.ZipFile(apk) as z:
    names=set(z.namelist())
    for p in dist.rglob('*'):
        if not p.is_file():continue
        rel=p.relative_to(dist)
        name='assets/public/'+rel.as_posix()
        assert name in names, 'Missing bundled asset '+name
        data=z.read(name)
        assert data==p.read_bytes(), 'Stale bundled asset '+name
        target=out/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    assert any('rep_launcher' in n for n in names), 'Native lime launcher not found'
    js=''.join(p.read_text(errors='ignore') for p in out.rglob('*.js'))
    css=''.join(p.read_text(errors='ignore') for p in out.rglob('*.css'))
    for token in ['cinematic-onboard-art','PRECISION / ','cinematic-mission']:assert token in js,token
    for token in ['.cinematic-onboard-art','#c6ff2e']:assert token in css,token
print('Verified all built web assets byte-for-byte in APK; native icon included.')
print('APK SHA256:',hashlib.sha256(apk.read_bytes()).hexdigest())
