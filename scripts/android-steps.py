from pathlib import Path
import xml.etree.ElementTree as ET
root=Path('android/app/src/main')
java=root/'java/com/repculture/app'
java.mkdir(parents=True,exist_ok=True)
(java/'RepStepStore.java').write_text("""package com.repculture.app;
import android.content.*;
import android.hardware.*;
import android.os.SystemClock;
import android.provider.Settings;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.regex.Pattern;
final class RepStepStore {
 static final String PREF="rep_steps_v1";
 static android.content.SharedPreferences p(Context c){return c.getSharedPreferences(PREF,0);}
 static String day(){return new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(new Date());}
 static String uid(Context c){return p(c).getString("uid","");}
 static boolean valid(String u){return u!=null&&Pattern.matches("[a-zA-Z0-9-]{1,80}",u);}
 static boolean supported(Context c){return android.os.Build.VERSION.SDK_INT>=24&&((SensorManager)c.getSystemService(Context.SENSOR_SERVICE)).getDefaultSensor(Sensor.TYPE_STEP_COUNTER)!=null;}
 static int goal(Context c){return Math.max(1000,Math.min(50000,p(c).getInt(uid(c)+":goal",8000)));}
 static synchronized int steps(Context c){String u=uid(c);return u.isEmpty()?0:Math.max(0,p(c).getInt(u+":"+day(),0));}
 static synchronized void select(Context c,String u){
  String old=uid(c);if(old.equals(u))return;
  p(c).edit().putString("uid",u).putBoolean("continuous",false).putBoolean("enabled",false).remove("raw").remove("rawDay").remove("rawUid").apply();
  c.stopService(new Intent(c,RepStepService.class));RepStepWidget.refresh(c);
 }
 static synchronized void record(Context c,float value){
  String u=uid(c);if(u.isEmpty()||!p(c).getBoolean("enabled",false)||(Float.isNaN(value)||Float.isInfinite(value))||value<0)return;
  int raw=(int)value,prev=p(c).getInt("raw",-1),boot=Settings.Global.getInt(c.getContentResolver(),Settings.Global.BOOT_COUNT,-1);
  String d=day();long now=SystemClock.elapsedRealtime(),last=p(c).getLong("rawElapsed",0);
  int count=steps(c);
  boolean sameSource=prev>=0&&(boot<0||boot==p(c).getInt("boot",-2))&&u.equals(p(c).getString("rawUid",""))&&now>=last;
  // Two listeners can receive the same cumulative reading out of order.
  if(sameSource&&raw<prev)return;
  if(sameSource){
   int delta=raw-prev;
   // Across midnight, retain a single observed increment; do not guess how a
   // larger unsplit batch should be distributed between dates.
   boolean sameDay=d.equals(p(c).getString("rawDay",""));
   if(!sameDay&&delta>1)delta=0;
   // A conservative physiological ceiling; never invent distance or steps.
   if(delta<=Math.max(12L,(now-last)/1000L*5L+12L))count=(int)Math.min(Integer.MAX_VALUE,(long)count+delta);
  }
  p(c).edit().putInt(u+":"+d,count).putInt("raw",raw).putInt("boot",boot).putString("rawDay",d).putString("rawUid",u).putLong("rawElapsed",now).putLong("updated",System.currentTimeMillis()).apply();
 }
 static void enabled(Context c,boolean enabled){p(c).edit().putBoolean("enabled",enabled).remove("raw").apply();}
 // Persist the athlete's explicit background-tracking choice, not the process state.
 static void continuous(Context c,boolean enabled){p(c).edit().putBoolean("continuous",enabled).commit();}
 static boolean wantsBackground(Context c){return !uid(c).isEmpty()&&p(c).getBoolean("enabled",false)&&p(c).getBoolean("continuous",false);}
 static boolean canRun(Context c){return wantsBackground(c)&&supported(c)&&(android.os.Build.VERSION.SDK_INT<29||c.checkSelfPermission(android.Manifest.permission.ACTIVITY_RECOGNITION)==android.content.pm.PackageManager.PERMISSION_GRANTED);}
 static void restore(Context c){
  if(!canRun(c)||RepStepService.active)return;
  try{Intent i=new Intent(c,RepStepService.class);if(android.os.Build.VERSION.SDK_INT>=26)c.startForegroundService(i);else c.startService(i);}
  catch(RuntimeException e){android.util.Log.w("REP_STEPS","Background restore deferred until Android permits it",e);}
 }
}
""")
(java/'RepStepService.java').write_text("""package com.repculture.app;
import android.app.*;
import android.content.*;
import android.hardware.*;
import android.os.*;
import android.content.pm.ServiceInfo;
public class RepStepService extends Service implements SensorEventListener {
 static final String CHANNEL="rep_daily_steps";
 static volatile boolean active=false;
 private SensorManager sensors;
 private boolean registered=false;
 private long lastRender=0;
 private final Handler handler=new Handler(Looper.getMainLooper());
 private final Runnable tick=new Runnable(){public void run(){render();handler.postDelayed(this,30000);}};
 @Override public void onCreate(){super.onCreate();sensors=(SensorManager)getSystemService(SENSOR_SERVICE);NotificationManager n=getSystemService(NotificationManager.class);if(Build.VERSION.SDK_INT>=26)n.createNotificationChannel(new NotificationChannel(CHANNEL,"Daily step tracking",NotificationManager.IMPORTANCE_LOW));}
 private Notification notification(){
  Intent open=new Intent(this,MainActivity.class);open.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
  PendingIntent launch=PendingIntent.getActivity(this,901,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  PendingIntent stop=PendingIntent.getService(this,902,new Intent(this,RepStepService.class).setAction("STOP"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification.Builder builder=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);return builder.setSmallIcon(android.R.drawable.ic_menu_directions).setContentTitle("REP STEPS").setContentText(String.format(java.util.Locale.getDefault(),"%,d / %,d steps",RepStepStore.steps(this),RepStepStore.goal(this))).setProgress(RepStepStore.goal(this),Math.min(RepStepStore.goal(this),RepStepStore.steps(this)),false).setColor(0xffc6ff2e).setContentIntent(launch).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).addAction(new Notification.Action.Builder(null,"Pause tracking",stop).build()).build();
 }
 @Override public int onStartCommand(Intent i,int flags,int id){
  if(i!=null&&"STOP".equals(i.getAction())){RepStepStore.continuous(this,false);stopSelf();return START_NOT_STICKY;}
  if(!RepStepStore.canRun(this)){stopSelf();return START_NOT_STICKY;}
  try{
   if(Build.VERSION.SDK_INT>=34)startForeground(901,notification(),ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH);else startForeground(901,notification());
   Sensor sensor=sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
   if(sensor==null){stopSelf();return START_NOT_STICKY;}
   if(!registered)registered=sensors.registerListener(this,sensor,SensorManager.SENSOR_DELAY_NORMAL);
   if(!registered){stopSelf();return START_NOT_STICKY;}
   active=true;handler.removeCallbacks(tick);handler.post(tick);
  }catch(Exception e){android.util.Log.w("REP_STEPS","Unable to start step service",e);stopSelf();return START_NOT_STICKY;}
  return START_STICKY;
 }
 private void render(){if(RepStepStore.uid(this).isEmpty()||!RepStepStore.p(this).getBoolean("continuous",false)){stopSelf();return;}getSystemService(NotificationManager.class).notify(901,notification());RepStepWidget.refresh(this);}
 @Override public void onSensorChanged(SensorEvent e){RepStepStore.record(this,e.values[0]);long now=SystemClock.elapsedRealtime();if(now-lastRender>15000){lastRender=now;render();}}
 @Override public void onAccuracyChanged(Sensor s,int a){}
 @Override public IBinder onBind(Intent i){return null;}
 @Override public void onDestroy(){handler.removeCallbacks(tick);sensors.unregisterListener(this);registered=false;active=false;stopForeground(STOP_FOREGROUND_REMOVE);RepStepWidget.refresh(this);super.onDestroy();}
}
""")
(java/'RepStepRecoveryReceiver.java').write_text("""package com.repculture.app;
import android.content.*;
public class RepStepRecoveryReceiver extends BroadcastReceiver {
 @Override public void onReceive(Context c,Intent i){
  String action=i.getAction();
  if(Intent.ACTION_BOOT_COMPLETED.equals(action)||Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)){
   RepStepStore.restore(c);
   RepStepWidget.refresh(c);
  }
 }
}
""")
(java/'RepStepWidget.java').write_text("""package com.repculture.app;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
public class RepStepWidget extends AppWidgetProvider {
 static void refresh(Context c){
  AppWidgetManager m=AppWidgetManager.getInstance(c);
  int[] ids=m.getAppWidgetIds(new ComponentName(c,RepStepWidget.class));
  for(int id:ids)render(c,m,id);
 }
 private static void render(Context c,AppWidgetManager m,int id){
  RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.rep_steps_widget);
  boolean show=!RepStepStore.uid(c).isEmpty()&&RepStepStore.p(c).getBoolean("enabled",false);
  v.setTextViewText(R.id.rep_steps_count,show?String.format(java.util.Locale.getDefault(),"%,d",RepStepStore.steps(c)):"—");
  v.setTextViewText(R.id.rep_steps_note,show?"of "+String.format(java.util.Locale.getDefault(),"%,d",RepStepStore.goal(c))+" daily goal":"Open REP CULTURE");
  v.setProgressBar(R.id.rep_steps_progress,RepStepStore.goal(c),show?Math.min(RepStepStore.goal(c),RepStepStore.steps(c)):0,false);
  PendingIntent p=PendingIntent.getActivity(c,903,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  v.setOnClickPendingIntent(R.id.rep_steps_root,p);m.updateAppWidget(id,v);
 }
 @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){for(int id:ids)render(c,m,id);}
}
""")
(java/'RepStepsPlugin.java').write_text("""package com.repculture.app;
import android.Manifest;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.content.pm.PackageManager;
import android.hardware.*;
import android.os.Build;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
@CapacitorPlugin(name="RepSteps",permissions={@Permission(alias="motion",strings={Manifest.permission.ACTIVITY_RECOGNITION}),@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class RepStepsPlugin extends Plugin implements SensorEventListener {
 private SensorManager sensors;private boolean listening=false;private long lastWidget=0;
 @Override public void load(){sensors=(SensorManager)getContext().getSystemService(Context.SENSOR_SERVICE);}
 private boolean motion(){return Build.VERSION.SDK_INT<29||getContext().checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION)==PackageManager.PERMISSION_GRANTED;}
 private boolean notifications(){return Build.VERSION.SDK_INT<33||getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED;}
 private void listen(){if(!listening&&motion()&&RepStepStore.p(getContext()).getBoolean("enabled",false)&&!RepStepStore.uid(getContext()).isEmpty()){Sensor s=sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);if(s!=null)listening=sensors.registerListener(this,s,SensorManager.SENSOR_DELAY_NORMAL);}}
 private void unlisten(){if(listening){sensors.unregisterListener(this);listening=false;}}
 @Override protected void handleOnPause(){unlisten();}
 @Override protected void handleOnResume(){listen();RepStepStore.restore(getContext());}
 @Override protected void handleOnDestroy(){unlisten();}
 @Override public void onSensorChanged(SensorEvent e){RepStepStore.record(getContext(),e.values[0]);long now=android.os.SystemClock.elapsedRealtime();if(now-lastWidget>15000){lastWidget=now;RepStepWidget.refresh(getContext());}}
 @Override public void onAccuracyChanged(Sensor s,int a){}
 private void respond(PluginCall call){JSObject r=new JSObject();r.put("supported",RepStepStore.supported(getContext()));r.put("enabled",RepStepStore.p(getContext()).getBoolean("enabled",false)&&motion());r.put("continuous",RepStepStore.wantsBackground(getContext())&&motion());r.put("backgroundActive",RepStepService.active&&motion());r.put("steps",RepStepStore.steps(getContext()));r.put("day",RepStepStore.day());r.put("updated",RepStepStore.p(getContext()).getLong("updated",0));call.resolve(r);}
 @PluginMethod public void select(PluginCall call){String u=call.getString("uid","");if(!u.isEmpty()&&!RepStepStore.valid(u)){call.reject("Invalid athlete identity");return;}getActivity().runOnUiThread(()->{if(!u.equals(RepStepStore.uid(getContext()))){unlisten();RepStepStore.select(getContext(),u);}listen();RepStepStore.restore(getContext());respond(call);});}
 @PluginMethod public void status(PluginCall call){respond(call);}
 @PluginMethod public void goal(PluginCall call){String u=RepStepStore.uid(getContext());if(u.isEmpty()){call.reject("No active athlete");return;}int goal=Math.max(1000,Math.min(50000,call.getInt("goal",8000)));if(RepStepStore.goal(getContext())!=goal){RepStepStore.p(getContext()).edit().putInt(u+":goal",goal).apply();RepStepWidget.refresh(getContext());}respond(call);}
 @PluginMethod public void enable(PluginCall call){if(RepStepStore.uid(getContext()).isEmpty()||!RepStepStore.supported(getContext())){call.reject("Hardware step counter unavailable");return;}if(!motion()){requestPermissionForAlias("motion",call,"motionResult");return;}motionResult(call);}
 @PermissionCallback private void motionResult(PluginCall call){if(!motion()){call.reject("Physical activity permission required");return;}getActivity().runOnUiThread(()->{if(!RepStepStore.p(getContext()).getBoolean("enabled",false))RepStepStore.enabled(getContext(),true);listen();RepStepWidget.refresh(getContext());respond(call);});}
 @PluginMethod public void background(PluginCall call){if(!RepStepStore.p(getContext()).getBoolean("enabled",false)||!motion()){call.reject("Enable step tracking first");return;}if(!notifications()){requestPermissionForAlias("notifications",call,"notificationResult");return;}notificationResult(call);}
 @PermissionCallback private void notificationResult(PluginCall call){if(!notifications()){call.reject("Notification permission required for optional background tracking");return;}getActivity().runOnUiThread(()->{try{RepStepStore.continuous(getContext(),true);Intent i=new Intent(getContext(),RepStepService.class);if(Build.VERSION.SDK_INT>=26)getContext().startForegroundService(i);else getContext().startService(i);respond(call);}catch(Exception e){call.reject("Background tracking unavailable",e);}});}
 @PluginMethod public void stopBackground(PluginCall call){RepStepStore.continuous(getContext(),false);getContext().stopService(new Intent(getContext(),RepStepService.class));respond(call);}
 @PluginMethod public void disable(PluginCall call){getActivity().runOnUiThread(()->{unlisten();RepStepStore.enabled(getContext(),false);RepStepStore.continuous(getContext(),false);getContext().stopService(new Intent(getContext(),RepStepService.class));RepStepWidget.refresh(getContext());respond(call);});}
 @PluginMethod public void pin(PluginCall call){if(Build.VERSION.SDK_INT<26){call.reject("Add REP STEPS from your launcher widget picker");return;}AppWidgetManager m=AppWidgetManager.getInstance(getContext());if(!m.isRequestPinAppWidgetSupported()){call.reject("Add REP STEPS from your launcher widget picker");return;}JSObject o=new JSObject();o.put("requested",m.requestPinAppWidget(new ComponentName(getContext(),RepStepWidget.class),null,null));call.resolve(o);}
}
""")
res=root/'res'
for name in ('layout','xml','drawable'):(res/name).mkdir(parents=True,exist_ok=True)
(res/'drawable/rep_steps_widget_bg.xml').write_text('<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid android:color="#101310"/><stroke android:width="1dp" android:color="#38482B"/><corners android:radius="24dp"/></shape>')
(res/'layout/rep_steps_widget.xml').write_text('''<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/rep_steps_root" android:orientation="vertical" android:gravity="center_vertical" android:padding="18dp" android:layout_width="match_parent" android:layout_height="match_parent" android:background="@drawable/rep_steps_widget_bg"><TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="REP STEPS" android:textColor="#C6FF2E" android:textSize="12sp" android:textStyle="bold"/><TextView android:id="@+id/rep_steps_count" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="—" android:textSize="32sp" android:textColor="#FFFFFF" android:textStyle="bold"/><TextView android:id="@+id/rep_steps_note" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="Open REP CULTURE" android:textColor="#B0B8AB" android:textSize="11sp"/><ProgressBar android:id="@+id/rep_steps_progress" style="?android:attr/progressBarStyleHorizontal" android:layout_width="match_parent" android:layout_height="6dp" android:layout_marginTop="8dp" android:progressTint="#C6FF2E" android:progressBackgroundTint="#304027"/></LinearLayout>''')
(res/'xml/rep_steps_widget_info.xml').write_text('''<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:minWidth="110dp" android:minHeight="90dp" android:initialLayout="@layout/rep_steps_widget" android:resizeMode="horizontal|vertical" android:updatePeriodMillis="1800000" android:widgetCategory="home_screen"/>''')
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
for permission in ['ACTIVITY_RECOGNITION','POST_NOTIFICATIONS','FOREGROUND_SERVICE','FOREGROUND_SERVICE_HEALTH','RECEIVE_BOOT_COMPLETED']:
    if 'android.permission.'+permission not in s:s=s.replace('</manifest>','<uses-permission android:name="android.permission.'+permission+'"/>\\n</manifest>'.replace('\\n','\n'))
if 'android:name=".RepStepService"' not in s:s=s.replace('</application>','''<service android:name=".RepStepService" android:exported="false" android:foregroundServiceType="health" android:stopWithTask="false"/>
<receiver android:name=".RepStepWidget" android:exported="false" android:label="REP STEPS"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/rep_steps_widget_info"/></receiver>
</application>''')
if 'android:name=".RepStepRecoveryReceiver"' not in s:
    s=s.replace('</application>','''<receiver android:name=".RepStepRecoveryReceiver" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.MY_PACKAGE_REPLACED"/></intent-filter></receiver>
</application>''')
manifest.write_text(s)
activity=java/'MainActivity.java'
s=activity.read_text()
if 'registerPlugin(RepStepsPlugin.class)' not in s:
    if 'void onCreate' in s:raise RuntimeError('Existing MainActivity onCreate must be integrated manually')
    s=s.replace('extends BridgeActivity {','extends BridgeActivity {\n @Override public void onCreate(android.os.Bundle savedInstanceState){registerPlugin(RepStepsPlugin.class);super.onCreate(savedInstanceState);}\n')
    if 'registerPlugin(RepStepsPlugin.class)' not in s:raise RuntimeError('Steps plugin registration failed')
activity.write_text(s)
