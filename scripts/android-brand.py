from pathlib import Path
import re, json, os
from xml.sax.saxutils import escape
root=Path('android/app/src/main')
res=root/'res'
# Android launcher uses the same chrome R silhouette as the in-app mark.
drawable=res/'drawable'
drawable.mkdir(parents=True,exist_ok=True)
path='M15 9H49Q59 9 55 19L50 29Q47 36 35 36L48 53H32L19 37L7 53H0L22 25H40Q43 25 45 20L46 19H9Z'
# A silver fallback for older Android versions; optical chrome gradient on API 24+.
vector='<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#050607" android:pathData="M0,0H108V108H0Z"/><group android:translateX="23" android:translateY="23" android:scaleX=".97" android:scaleY=".97"><path android:fillColor="#C9D4D9" android:pathData="'+path+'"/><path android:fillColor="#C6FF2E" android:pathData="M7 53L19 37L17 45L11 53Z"/></group></vector>'
(drawable/'rep_launcher.xml').write_text(vector)
chrome=vector.replace('xmlns:android="http://schemas.android.com/apk/res/android"','xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt"').replace('<path android:fillColor="#C9D4D9" android:pathData="'+path+'"/>','<path android:pathData="'+path+'"><aapt:attr name="android:fillColor"><gradient android:type="linear" android:startX="10" android:startY="6" android:endX="48" android:endY="55"><item android:offset="0" android:color="#FAFFFF"/><item android:offset=".24" android:color="#87939F"/><item android:offset=".40" android:color="#F0F5F5"/><item android:offset=".55" android:color="#39434A"/><item android:offset=".73" android:color="#C9D4D9"/><item android:offset="1" android:color="#F1FFCA"/></gradient></aapt:attr></path>')
v24=res/'drawable-v24'
v24.mkdir(exist_ok=True)
(v24/'rep_launcher.xml').write_text(chrome)
# REP_NATIVE_LAUNCH: align the generated Android starting window with the
# default Pearl WebView instead of the stock dark/blank Capacitor transition.
# No timer or extra splash wait is introduced.
import xml.etree.ElementTree as ET
(drawable/'rep_launch_mark.xml').write_text(
    '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">'
    '<group android:translateX="26" android:translateY="26"><path android:fillColor="#222124" android:pathData="'+path+'"/></group></vector>')
(drawable/'rep_launch_background.xml').write_text(
    '<layer-list xmlns:android="http://schemas.android.com/apk/res/android">'
    '<item android:drawable="@android:color/transparent"><shape android:shape="rectangle"><solid android:color="#F4F3F6"/></shape></item>'
    '<item android:width="72dp" android:height="72dp" android:gravity="center" android:drawable="@drawable/rep_launch_mark"/></layer-list>'.replace(' android:drawable="@android:color/transparent"',''))
def theme_item(style,name,value):
    item=next((x for x in style.findall('item') if x.get('name')==name),None)
    if item is None:
        item=ET.SubElement(style,'item',{'name':name})
    item.text=value
for style_file in sorted(res.glob('values*/styles.xml')):
    tree=ET.parse(style_file)
    styles=tree.getroot()
    changed=False
    for style in styles.findall('style'):
        name=style.get('name')
        if name=='AppTheme.NoActionBarLaunch':
            theme_item(style,'android:background','@drawable/rep_launch_background')
            theme_item(style,'android:windowBackground','@drawable/rep_launch_background')
            if 'SplashScreen' in (style.get('parent') or ''):
                theme_item(style,'windowSplashScreenBackground','#F4F3F6')
                theme_item(style,'windowSplashScreenAnimatedIcon','@drawable/rep_launch_mark')
                theme_item(style,'postSplashScreenTheme','@style/AppTheme.NoActionBar')
            changed=True
        elif name=='AppTheme.NoActionBar':
            theme_item(style,'android:windowBackground','@drawable/rep_launch_background')
            changed=True
    if changed:
        tree.write(style_file,encoding='unicode',xml_declaration=True)

manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
s=re.sub(r'android:icon="[^"]+"','android:icon="@drawable/rep_launcher"',s)
if 'android:icon="@drawable/rep_launcher"' not in s:
    s=s.replace('<application','<application android:icon="@drawable/rep_launcher"',1)
s=re.sub(r'android:roundIcon="[^"]+"','android:roundIcon="@drawable/rep_launcher"',s)
for permission in ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION']:
    if f'android.permission.{permission}' not in s:
        s=s.replace('</manifest>',f'    <uses-permission android:name="android.permission.{permission}" />\n</manifest>')
if 'xmlns:tools=' not in s:
    s=s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ',1)
if 'BackgroundGeolocationService' not in s:
    s=s.replace('</application>', '<service android:name="com.equimaps.capacitor_background_geolocation.BackgroundGeolocationService" android:exported="false" android:foregroundServiceType="location" tools:replace="android:exported" /></application>')
# Google OAuth callback is delivered to the existing Capacitor MainActivity.
if 'android:scheme="com.repculture.app"' not in s:
    callback = '''<intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.repculture.app" android:host="auth" android:path="/callback" />
            </intent-filter>'''
    s = re.sub(r'(<activity\b[^>]*android:name="\.MainActivity"[^>]*>)',r'\1'+callback,s,count=1,flags=re.S)
    if 'android:scheme="com.repculture.app"' not in s:
        raise RuntimeError('OAuth callback intent filter could not be installed')
manifest.write_text(s)
gradle=Path('android/app/build.gradle')
s=gradle.read_text()
version=json.loads(Path('package.json').read_text())['version']
run=int(os.environ.get('GITHUB_RUN_NUMBER','510'))
s=re.sub(r'\bversionCode\s+\d+',f'versionCode {10000+run}',s)
s=re.sub(r'\bversionName\s+"[^"]+"',f'versionName "{version}"',s)
# Keep the original application assets byte-for-byte in the APK.
if 'REP_UNCOMPRESSED_MEDIA' not in s:
    s += """
// REP_UNCOMPRESSED_MEDIA
android {
    androidResources {
        noCompress += ['js', 'css', 'html', 'json', 'png', 'webp', 'jpg', 'jpeg', 'svg', 'woff2', 'ttf', 'glb', 'wasm']
    }
}
"""
gradle.write_text(s)

# Native steps are installed into the generated Capacitor project.
import runpy
runpy.run_path('scripts/android-steps.py',run_name='__main__')

runpy.run_path('scripts/android-live.py',run_name='__main__')

runpy.run_path('scripts/android-run-journal.py',run_name='__main__')

runpy.run_path('scripts/android-update-job.py',run_name='__main__')

runpy.run_path('scripts/android-apk-updater.py',run_name='__main__')
