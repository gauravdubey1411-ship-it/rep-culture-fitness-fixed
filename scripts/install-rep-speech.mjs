import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
const base='android/app/src/main';
const main=base+'/java/com/repculture/app/MainActivity.java';
const manifest=base+'/AndroidManifest.xml';
let code=readFileSync(main,'utf8');
if(!code.includes('registerPlugin(RepSpeechPlugin.class)')){
 if(!/extends BridgeActivity\s*\{/.test(code))throw Error('Unexpected MainActivity template');
 code=code.replace(/extends BridgeActivity\s*\{/,'extends BridgeActivity {\n    @Override public void onCreate(android.os.Bundle state) {\n        registerPlugin(RepSpeechPlugin.class);\n        super.onCreate(state);\n    }');
 writeFileSync(main,code);
}
copyFileSync('native/RepSpeechPlugin.java',base+'/java/com/repculture/app/RepSpeechPlugin.java');
copyFileSync('native/RepRestReceiver.java',base+'/java/com/repculture/app/RepRestReceiver.java');
copyFileSync('native/RepWidget.java',base+'/java/com/repculture/app/RepWidget.java');
for(const dir of ['layout','xml','drawable'])mkdirSync(base+'/res/'+dir,{recursive:true});
copyFileSync('native/rep_widget.xml',base+'/res/layout/rep_widget.xml');
copyFileSync('native/rep_widget_info.xml',base+'/res/xml/rep_widget_info.xml');
copyFileSync('native/rep_widget_bg.xml',base+'/res/drawable/rep_widget_bg.xml');
let xml=readFileSync(manifest,'utf8');
if(!xml.includes('android:name=".RepWidget"'))xml=xml.replace('</application>','<receiver android:name=".RepWidget" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/rep_widget_info"/></receiver>\n</application>');
if(!xml.includes('android.permission.POST_NOTIFICATIONS'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>');
if(!xml.includes('RepRestReceiver'))xml=xml.replace('</application>','    <receiver android:name=".RepRestReceiver" android:exported="false" />\n</application>');
if(!xml.includes('android.permission.CAMERA'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.CAMERA" />\n</manifest>');
if(!xml.includes('android.permission.RECORD_AUDIO'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n</manifest>');
if(!xml.includes('android.speech.RecognitionService')){
 const queries='<intent><action android:name="android.speech.RecognitionService" /></intent><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>';
 xml=xml.includes('</queries>')?xml.replace('</queries>',queries+'</queries>'):xml.replace('</manifest>','<queries>'+queries+'</queries>\n</manifest>');
}
writeFileSync(manifest,xml);

// Use a monotonic CI versionCode and a human-readable matching build label.
const gradle='android/app/build.gradle';
let build=readFileSync(gradle,'utf8');
const run=Number(process.env.GITHUB_RUN_NUMBER||0);
if(!Number.isInteger(run)||run<0||run>100000000)throw Error('Invalid build number');
if(!/versionCode\s+\d+/.test(build)||!/versionName\s+["'][^"']+["']/.test(build))throw Error('Android version fields missing');
build=build.replace(/versionCode\s+\d+/,'versionCode '+(1000+run)).replace(/versionName\s+["'][^"']+["']/,'versionName "4.4.'+run+'"');
writeFileSync(gradle,build);
