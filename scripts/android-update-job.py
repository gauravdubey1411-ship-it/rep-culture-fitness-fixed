from pathlib import Path
root=Path('android/app/src/main')
java=root/'java/com/repculture/app'
(java/'RepUpdateJob.java').write_text(r'''package com.repculture.app;
import android.Manifest;
import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import org.json.*;
import java.net.*;
import java.io.*;
import java.util.Calendar;
import java.util.regex.*;
public class RepUpdateJob extends JobService {
 static final int PERIODIC=732101, ONCE=732102, ALERT=732103;
 static final String CHANNEL="rep-personal-update-v2";
 static SharedPreferences store(Context c){return c.getSharedPreferences("rep_update_scheduler_v1",0);}
 static JobScheduler scheduler(Context c){return (JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);}
 static void clear(Context c){store(c).edit().clear().commit();scheduler(c).cancel(PERIODIC);scheduler(c).cancel(ONCE);((NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ALERT);}
 static int min(String s){try{if(!s.matches("([01]\\d|2[0-3]):[0-5]\\d"))return -1;return Integer.parseInt(s.substring(0,2))*60+Integer.parseInt(s.substring(3));}catch(Exception e){return -1;}}
 static boolean quiet(SharedPreferences p){if(!p.getBoolean("quiet",true))return false;int a=min(p.getString("start","22:00")),b=min(p.getString("end","08:00"));Calendar c=Calendar.getInstance();int m=c.get(Calendar.HOUR_OF_DAY)*60+c.get(Calendar.MINUTE);return a<0||b<0||a==b||(a<b?m>=a&&m<b:m>=a||m<b);}
 static boolean allowed(Context c){return (Build.VERSION.SDK_INT<33||c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)&&((NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE)).areNotificationsEnabled();}
 static final Pattern APK=Pattern.compile("^/gauravdubey1411-ship-it/rep-culture-fitness-fixed/releases/download/v([0-9]+\\.[0-9]+\\.[0-9]+)-(?:build|liquid-glass-preview-)([0-9]+)/REP-CULTURE-([0-9]+\\.[0-9]+\\.[0-9]+)-([0-9]+)\\.apk$");
 static int candidate(String url)throws Exception{URI u=new URI(url);if(!"https".equals(u.getScheme())||!"github.com".equals(u.getHost())||u.getPort()!=-1||u.getRawUserInfo()!=null||u.getRawQuery()!=null||u.getRawFragment()!=null)return 0;Matcher m=APK.matcher(u.getRawPath());return m.matches()&&m.group(1).equals(m.group(3))&&m.group(2).equals(m.group(4))?Integer.parseInt(m.group(2)):0;}
 private volatile boolean stopped=false;
 @Override public boolean onStartJob(JobParameters params){stopped=false;new Thread(()->{boolean retry=false;try{retry=check();}catch(Exception e){retry=true;}if(!stopped){try{jobFinished(params,retry);}catch(RuntimeException e){android.util.Log.w("RepUpdate","Unable to finish background check",e);}}},"rep-update-check").start();return true;}
 @Override public boolean onStopJob(JobParameters params){stopped=true;return true;}
 private boolean check()throws Exception{
  SharedPreferences p=store(this);if(!p.getBoolean("enabled",false)||!allowed(this)||quiet(p))return false;
  String endpoint=p.getString("endpoint",""),key=p.getString("key","");
  URI host=new URI(endpoint);if(!"https".equals(host.getScheme())||host.getHost()==null||!host.getHost().endsWith(".supabase.co")||host.getRawUserInfo()!=null||host.getPort()!=-1||key.isEmpty())return false;
  URL url=new URL("https",host.getHost(),"/rest/v1/product_config?product=eq.rep-web&select=release_url,release_version");
  HttpURLConnection c=(HttpURLConnection)url.openConnection();c.setConnectTimeout(12000);c.setReadTimeout(12000);c.setInstanceFollowRedirects(false);c.setRequestProperty("apikey",key);
  String data;try{if(c.getResponseCode()!=200)return true;try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[2048];int n;while((n=in.read(b))!=-1){if(out.size()+n>32768)return false;out.write(b,0,n);}data=out.toString("UTF-8");}}finally{c.disconnect();}
  JSONArray rows=new JSONArray(data);if(rows.length()==0)return false;
  int build=candidate(rows.getJSONObject(0).optString("release_url",""));
  android.content.pm.PackageInfo info=getPackageManager().getPackageInfo(getPackageName(),0);
  long installed=(Build.VERSION.SDK_INT>=28?info.getLongVersionCode():info.versionCode)-10000;
  synchronized(RepUpdateJob.class){if(stopped||!p.getBoolean("enabled",false)||!allowed(this)||quiet(p)||!endpoint.equals(p.getString("endpoint",""))||build<=installed||build<=p.getInt("notified",0)||build<=0)return false;
   NotificationManager nm=(NotificationManager)getSystemService(Context.NOTIFICATION_SERVICE);
   if(Build.VERSION.SDK_INT>=26)nm.createNotificationChannel(new NotificationChannel(CHANNEL,"App updates",NotificationManager.IMPORTANCE_DEFAULT));
   Intent i=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
   PendingIntent tap=PendingIntent.getActivity(this,ALERT,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
   Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);
   b.setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle("REP CULTURE update available").setContentText("Build "+build+" is available. Open REP CULTURE to review it.").setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(tap);
   nm.notify(ALERT,b.build());p.edit().putInt("notified",build).commit();
  }return false;
 }
}
''')
(java/'RepUpdatePlugin.java').write_text(r'''package com.repculture.app;
import android.app.job.*;
import android.content.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="RepUpdate")
public class RepUpdatePlugin extends Plugin {
 @PluginMethod public void configure(PluginCall call){
  try{configureSafely(call);}catch(RuntimeException e){android.util.Log.w("RepUpdate","Background scheduling unavailable",e);call.reject("Background update checks unavailable on this device");}
 }
 private void configureSafely(PluginCall call){
  Context c=getContext();boolean enabled=call.getBoolean("enabled",false);
  if(!enabled){synchronized(RepUpdateJob.class){RepUpdateJob.clear(c);}call.resolve();return;}
  android.content.SharedPreferences p=RepUpdateJob.store(c);
  p.edit().putBoolean("enabled",true).putString("endpoint",call.getString("endpoint","")).putString("key",call.getString("key","")).putBoolean("quiet",call.getBoolean("quiet",true)).putString("start",call.getString("start","22:00")).putString("end",call.getString("end","08:00")).apply();
  JobScheduler js=RepUpdateJob.scheduler(c);if(js==null){call.reject("Android scheduler unavailable");return;}ComponentName service=new ComponentName(c,RepUpdateJob.class);
  if(js.getPendingJob(RepUpdateJob.PERIODIC)==null&&js.schedule(new JobInfo.Builder(RepUpdateJob.PERIODIC,service).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setPeriodic(6*60*60*1000L).build())!=JobScheduler.RESULT_SUCCESS){call.reject("Could not schedule background update checks");return;}
  long now=System.currentTimeMillis();if(now-p.getLong("lastOneShot",0L)>=15*60*1000L&&js.getPendingJob(RepUpdateJob.ONCE)==null){if(js.schedule(new JobInfo.Builder(RepUpdateJob.ONCE,service).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setMinimumLatency(30000).build())==JobScheduler.RESULT_SUCCESS)p.edit().putLong("lastOneShot",now).apply();}
  call.resolve();
 }
}
''')
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
if 'android.permission.RECEIVE_BOOT_COMPLETED' not in s:s=s.replace('</manifest>','<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" /></manifest>')
if 'android:name=".RepUpdateJob"' not in s:s=s.replace('</application>','<service android:name=".RepUpdateJob" android:permission="android.permission.BIND_JOB_SERVICE" android:exported="true" /></application>')
manifest.write_text(s)
activity=java/'MainActivity.java'
s=activity.read_text()
if 'registerPlugin(RepUpdatePlugin.class)' not in s:
    if 'registerPlugin(RepLivePlugin.class);' not in s:raise RuntimeError('Native plugin registration missing')
    s=s.replace('registerPlugin(RepLivePlugin.class);','registerPlugin(RepLivePlugin.class);registerPlugin(RepUpdatePlugin.class);')
activity.write_text(s)
