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
    assert any('maplibre-gl-csp-worker' in n for n in names if n.startswith('assets/public/')), 'MapLibre worker missing from APK'
    dex=b''.join(z.read(n) for n in names if n.startswith('classes') and n.endswith('.dex'))
    for symbol in [b'RepRunJournalPlugin',b'RepRunJournalStore',b'BackgroundGeolocationService']:
        assert symbol in dex, 'Native tracking symbol missing: '+str(symbol)
    # Preserve the original high-resolution media and native audio in the actual shipped APK.
    bundled_hashes={hashlib.sha256(z.read(n)).hexdigest() for n in names if n.startswith('assets/public/') and n.lower().endswith(('.png','.webp','.wav','.jpg','.jpeg'))}
    for source in ['athletes.png','training-hd.png','fuel-hd.png','studio-upper.png','studio-lower.png','start.wav','rest.wav','pace.wav','finish.wav','artwork/sprint.webp']:
        raw=Path('src',source).read_bytes()
        assert hashlib.sha256(raw).hexdigest() in bundled_hashes, 'Original media not bundled: '+source
    # Release AAPT2 shortens resource paths. Verify the compiled logo itself.
    logo = 'M15 9H49Q59 9 55 19L50 29Q47 36 35 36L48 53H32L19 37L7 53H0L22 25H40Q43 25 45 20L46 19H9Z'
    def is_launcher(data):
        return (logo.encode() in data or logo.encode('utf-16le') in data) and bytes.fromhex('d9d4c9ff') in data
    assert any(is_launcher(z.read(n)) for n in names if n.startswith('res/') and n.endswith('.xml')), 'Native chrome launcher vector not found'
    js=''.join(p.read_text(errors='ignore') for p in out.rglob('*.js'))
    css=''.join(p.read_text(errors='ignore') for p in out.rglob('*.css'))
    for token in ['cinematic-onboard-art','PRECISION / ','cinematic-mission']:assert token in js,token
    for token in ['.cinematic-onboard-art','#c6ff2e']:assert token in css,token
print('Verified all built web assets byte-for-byte in APK; native icon included.')
print('APK SHA256:',hashlib.sha256(apk.read_bytes()).hexdigest())

print('APK size in bytes:',apk.stat().st_size)
print('APK size MB:',round(apk.stat().st_size/1_000_000,2))
if not 25_000_000 <= apk.stat().st_size <= 35_000_000:
    print('::notice::APK outside preferred 25–35 MB range. Review asset/feature inventory; never pad or delete features merely for file size.')
