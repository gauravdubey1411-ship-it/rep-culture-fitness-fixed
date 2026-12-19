package com.repculture.app;
import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.Locale;

@CapacitorPlugin(name="RepSpeech",permissions={@Permission(alias="microphone",strings={Manifest.permission.RECORD_AUDIO}),@Permission(alias="camera",strings={Manifest.permission.CAMERA})})
public class RepSpeechPlugin extends Plugin {
 private SpeechRecognizer recognizer;
 private PluginCall active;
 private TextToSpeech tts;
 private boolean ttsReady;
 @Override public void load(){getActivity().runOnUiThread(()->{tts=new TextToSpeech(getContext(),status->ttsReady=status==TextToSpeech.SUCCESS);});}
 @PluginMethod public void listen(PluginCall call){
  if(getPermissionState("microphone")!=PermissionState.GRANTED){requestPermissionForAlias("microphone",call,"micResult");return;}
  begin(call);
 }
 @PermissionCallback private void micResult(PluginCall call){if(getPermissionState("microphone")==PermissionState.GRANTED)begin(call);else call.reject("Microphone permission was denied.");}
 private void begin(PluginCall call){getActivity().runOnUiThread(()->{
  if(active!=null){call.reject("Already listening.");return;}
  boolean offline=Boolean.TRUE.equals(call.getBoolean("offline",false));
  try{
   if(offline&&(Build.VERSION.SDK_INT<31||!SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext()))){call.reject("Offline voice requires an available on-device Android speech model. Type commands instead.");return;}
   if(!offline&&!SpeechRecognizer.isRecognitionAvailable(getContext())){call.reject("Speech recognition is not available on this phone.");return;}
   if(tts!=null)tts.stop();
   recognizer=offline?SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext()):SpeechRecognizer.createSpeechRecognizer(getContext());
   active=call;
   recognizer.setRecognitionListener(new RecognitionListener(){
    public void onReadyForSpeech(Bundle p){}
    public void onBeginningOfSpeech(){}
    public void onRmsChanged(float v){}
    public void onBufferReceived(byte[] b){}
    public void onEndOfSpeech(){}
    public void onError(int e){finish(null,"Speech recognition failed ("+e+"). Check your language pack or type the command.");}
    public void onResults(Bundle b){ArrayList<String> r=b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);finish(r==null||r.isEmpty()?null:r.get(0),"No speech detected.");}
    public void onPartialResults(Bundle p){}
    public void onEvent(int t,Bundle b){}
   });
   Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
   intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
   intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,call.getString("language","en-IN"));
   intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
   intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,false);
   intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,offline);
   recognizer.startListening(intent);
  }catch(Exception e){if(active!=null)finish(null,"Could not start voice recognition.");else call.reject("Could not start voice recognition.");}
 });}
 private void finish(String text,String error){PluginCall call=active;active=null;if(recognizer!=null){recognizer.destroy();recognizer=null;}if(call==null)return;if(text==null||text.trim().isEmpty())call.reject(error);else{JSObject out=new JSObject();out.put("text",text);call.resolve(out);}}
 @PluginMethod public void permissionStatus(PluginCall call){JSObject out=new JSObject();out.put("camera",getPermissionState("camera")==PermissionState.GRANTED);out.put("microphone",getPermissionState("microphone")==PermissionState.GRANTED);call.resolve(out);}
 @PluginMethod public void microphonePermission(PluginCall call){if(getPermissionState("microphone")==PermissionState.GRANTED)call.resolve();else requestPermissionForAlias("microphone",call,"microphoneResult");}
 @PermissionCallback private void microphoneResult(PluginCall call){if(getPermissionState("microphone")==PermissionState.GRANTED)call.resolve();else call.reject("Microphone permission was denied. Enable it in Android Settings > Apps > REP CULTURE > Permissions.");}
 @PluginMethod public void cameraPermission(PluginCall call){if(getPermissionState("camera")==PermissionState.GRANTED)call.resolve();else requestPermissionForAlias("camera",call,"cameraResult");}
 @PermissionCallback private void cameraResult(PluginCall call){if(getPermissionState("camera")==PermissionState.GRANTED)call.resolve();else call.reject("Camera permission was denied. Enable it in Android Settings > Apps > REP CULTURE > Permissions.");}
 @PluginMethod public void stop(PluginCall call){getActivity().runOnUiThread(()->{if(active!=null)finish(null,"Voice stopped.");if(tts!=null)tts.stop();call.resolve();});}
 @PluginMethod public void speak(PluginCall call){getActivity().runOnUiThread(()->{String text=call.getString("text","");if(!ttsReady||tts==null||text.isEmpty()){call.reject("Voice output not available.");return;}Locale loc=Locale.forLanguageTag(call.getString("language","en-IN"));if(tts.setLanguage(loc)<0){call.reject("Voice language not installed.");return;}if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,"rep-reply")==TextToSpeech.ERROR){call.reject("Voice output failed.");return;}call.resolve();});}
 @Override protected void handleOnDestroy(){getActivity().runOnUiThread(()->{if(active!=null)finish(null,"Voice session closed.");if(tts!=null){tts.stop();tts.shutdown();tts=null;}});super.handleOnDestroy();}
}
