"""Verify the intended release media before Gradle and again inside the APK."""
from pathlib import Path
import hashlib

def verify_media(files):
    hashes={hashlib.sha256(data).hexdigest() for data in files}
    original=['athletes.png','training-hd.png','fuel-hd.png','studio-upper.png','studio-lower.png','start.wav','rest.wav','pace.wav','finish.wav','artwork/sprint.webp']
    if Path('src/artwork/prism-athlete.svg').is_file():
        # Owner approved replacing decorative photos, not activity hero images or audio.
        required=['athletes.png','walk-hero.png','artwork/sprint.webp','start.wav','rest.wav','pace.wav','finish.wav'] + [
            'artwork/prism-'+name+'.svg' for name in ('athlete','profile','equipment','split','fuel','hydration','orb')
        ]
    else:
        required=original
    missing=[name for name in required if hashlib.sha256(Path('src',name).read_bytes()).hexdigest() not in hashes]
    assert not missing, 'Required media not bundled: '+', '.join(missing)
    print('Required release media verified: '+', '.join(required))

if __name__=='__main__':
    verify_media(p.read_bytes() for p in Path('dist').rglob('*') if p.is_file() and p.suffix.lower() in ('.png','.webp','.wav','.jpg','.jpeg','.svg'))
