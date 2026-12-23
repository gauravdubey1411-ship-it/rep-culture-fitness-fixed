"""Preserve approved Build 233 media; deliberate replacements require review."""
import subprocess
from pathlib import Path
BASE='33b0eb6628bf4e955cd5001564ed40871b404b4f'
EXT={'.png','.webp','.jpg','.jpeg','.wav','.glb','.gltf','.woff2'}
records=subprocess.check_output(['git','ls-tree','-r',BASE],text=True).splitlines()
for record in records:
    meta,name=record.split('\t',1)
    if not name.startswith('src/') or Path(name).suffix.lower() not in EXT:
        continue
    assert Path(name).is_file(), 'Approved media removed: '+name
    expected=meta.split()[2]
    actual=subprocess.check_output(['git','hash-object',name],text=True).strip()
    assert actual==expected, 'Approved media changed; review asset replacement before release: '+name
print('Build 233 source media preserved.')
