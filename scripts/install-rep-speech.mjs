import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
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
let xml=readFileSync(manifest,'utf8');
if(!xml.includes('android.permission.CAMERA'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.CAMERA" />\n</manifest>');
if(!xml.includes('android.permission.RECORD_AUDIO'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n</manifest>');
if(!xml.includes('android.speech.RecognitionService')){
 const queries='<intent><action android:name="android.speech.RecognitionService" /></intent><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>';
 xml=xml.includes('</queries>')?xml.replace('</queries>',queries+'</queries>'):xml.replace('</manifest>','<queries>'+queries+'</queries>\n</manifest>');
}
writeFileSync(manifest,xml);
