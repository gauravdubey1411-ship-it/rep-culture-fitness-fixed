import sys,zipfile,re,hashlib
apk,run=sys.argv[1:]
with zipfile.ZipFile(apk) as z:
    manifest=z.read('AndroidManifest.xml')
    for permission in ['android.permission.CAMERA','android.permission.RECORD_AUDIO','android.permission.POST_NOTIFICATIONS']:
        assert permission.encode() in manifest or permission.encode('utf-16le') in manifest, permission
    dex=b''.join(z.read(n) for n in z.namelist() if re.fullmatch(r'classes\d*\.dex',n))
    for native in ['RepSpeechPlugin','microphonePermission','cameraPermission','permissionStatus','RepRestReceiver','RepWidget','scheduleRest','updateWidget']:
        assert native.encode() in dex, native
    js=b''.join(z.read(n) for n in z.namelist() if n.startswith('assets/public/assets/') and n.endswith('.js'))
    for marker in ['Signature 4.4','Allow microphone','Allow camera','Meal camera','Speak to AI','REP Form','Intelligence','permissionStatus','REP Physique','REP Fuel','REP Rewind','Start Live','Copy bug-report diagnostics']:
        assert marker.encode() in js, marker
    assert ('assets/public/rep-pose/pose.task') in z.namelist()
    assert any(n.endswith('.wasm') for n in z.namelist() if n.startswith('assets/public/rep-pose/'))
print('Verified packaged APK: camera and microphone declarations, speech plugin, updated interface, pose model and WASM assets.')
print('SHA256:',hashlib.sha256(open(apk,'rb').read()).hexdigest())
