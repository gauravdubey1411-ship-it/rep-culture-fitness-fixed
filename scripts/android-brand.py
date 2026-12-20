from pathlib import Path
import re, json, os
from xml.sax.saxutils import escape
root=Path('android/app/src/main')
res=root/'res'
# Android launcher vector is the same lime R path used by the web and app mark.
drawable=res/'drawable'
drawable.mkdir(parents=True,exist_ok=True)
path='M15 9H49Q59 9 55 19L50 29Q47 36 35 36L48 53H32L19 37L7 53H0L22 25H40Q43 25 45 20L46 19H9Z'
vector='<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#050506" android:pathData="M0,0H108V108H0Z"/><group android:translateX="23" android:translateY="23" android:scaleX=".97" android:scaleY=".97"><path android:fillColor="#C6FF2E" android:pathData="'+path+'"/></group></vector>'
(drawable/'rep_launcher.xml').write_text(vector)
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
s=re.sub(r'android:icon="[^"]+"','android:icon="@drawable/rep_launcher"',s)
if 'android:icon="@drawable/rep_launcher"' not in s:
    s=s.replace('<application','<application android:icon="@drawable/rep_launcher"',1)
s=re.sub(r'android:roundIcon="[^"]+"','android:roundIcon="@drawable/rep_launcher"',s)
manifest.write_text(s)
gradle=Path('android/app/build.gradle')
s=gradle.read_text()
version=json.loads(Path('package.json').read_text())['version']
run=int(os.environ.get('GITHUB_RUN_NUMBER','510'))
s=re.sub(r'\bversionCode\s+\d+',f'versionCode {10000+run}',s)
s=re.sub(r'\bversionName\s+"[^"]+"',f'versionName "{version}"',s)
gradle.write_text(s)

# Install the local Capacitor updater before BridgeActivity builds the bridge.
import shutil
package=root/'java/com/repculture/app'
activity=package/'MainActivity.java'
java=activity.read_text()
if 'registerPlugin(RepUpdater.class)' not in java:
    marker='extends BridgeActivity {'
    assert marker in java and 'onCreate(' not in java
    activity.write_text(java.replace(marker,marker+"""
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(RepUpdater.class);
        super.onCreate(state);
    }
"""))
shutil.copyfile('native/RepUpdater.java',package/'RepUpdater.java')
s=manifest.read_text()
if 'android.permission.REQUEST_INSTALL_PACKAGES' not in s:
    manifest.write_text(s.replace('</manifest>', '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n</manifest>'))
