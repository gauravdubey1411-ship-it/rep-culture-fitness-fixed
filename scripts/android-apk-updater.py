from pathlib import Path
root=Path('android/app/src/main')
java=root/'java/com/repculture/app'
res=root/'res/xml'
res.mkdir(parents=True,exist_ok=True)
(java/'RepApkProvider.java').write_text('package com.repculture.app; public class RepApkProvider extends androidx.core.content.FileProvider {}')
(res/'rep_update_paths.xml').write_text('<paths xmlns:android="http://schemas.android.com/apk/res/android"><files-path name="verified_update" path="rep-update/" /></paths>')
(java/'RepApkStore.java').write_text(r'''package com.repculture.app;
import android.content.*;
import android.content.pm.*;
import android.os.Build;
import android.net.*;
import java.net.*;
import java.io.*;
import java.security.MessageDigest;
import java.util.regex.*;
import org.json.*;
final class RepApkStore {
 static final String PIN="361175eecca7fb0d93376a0b14ce0cbfa7f31780253753fca38235787000a316";
 static final long MAX=100L*1024*1024;
 static final Pattern URL_PATTERN=Pattern.compile("^/gauravdubey1411-ship-it/rep-culture-fitness-fixed/releases/download/v([0-9]+\\.[0-9]+\\.[0-9]+)-(?:build|liquid-glass-preview-)([0-9]+)/REP-CULTURE-([0-9]+\\.[0-9]+\\.[0-9]+)-([0-9]+)\\.apk$");
 static volatile String status="idle";
 static volatile long downloaded=0;
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("rep_apk_update_v1",0);}
 static File folder(Context c){File f=new File(c.getFilesDir(),"rep-update");f.mkdirs();return f;}
 static File apk(Context c){SharedPreferences p=prefs(c);return named(c,p.getInt("build",0),p.getString("sha",""));}
 static File named(Context c,int build,String sha){return new File(folder(c),"verified-"+build+"-"+(sha.matches("[a-f0-9]{64}")?sha:"invalid")+".apk");}
 static int build(String value)throws Exception{URI u=new URI(value);if(!"https".equals(u.getScheme())||!"github.com".equals(u.getHost())||u.getPort()!=-1||u.getRawUserInfo()!=null||u.getRawQuery()!=null||u.getRawFragment()!=null)return 0;Matcher m=URL_PATTERN.matcher(u.getRawPath());if(!m.matches()||!m.group(1).equals(m.group(3))||!m.group(2).equals(m.group(4)))return 0;return Integer.parseInt(m.group(2));}
 static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
 static long installed(Context c)throws Exception{return code(c.getPackageManager().getPackageInfo(c.getPackageName(),0));}
 static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(java.util.Locale.ROOT,"%02x",x&255));return s.toString();}
 static HttpURLConnection connection(String value,String key,boolean config)throws Exception{
  URL u=new URL(value);
  for(int i=0;i<5;i++){
   String host=u.getHost();
   if(!"https".equals(u.getProtocol())||u.getUserInfo()!=null||u.getPort()!=-1||!(config?host.equals("nzwmktvdvvrtznrxjsvy.supabase.co"):(host.equals("github.com")||host.equals("release-assets.githubusercontent.com")||host.equals("objects.githubusercontent.com"))))throw new IOException("Untrusted release host");
   HttpURLConnection h=(HttpURLConnection)u.openConnection();h.setInstanceFollowRedirects(false);h.setConnectTimeout(15000);h.setReadTimeout(30000);if(config)h.setRequestProperty("apikey",key);h.setRequestProperty("Accept-Encoding","identity");
   int result=h.getResponseCode();if(result==200)return h;String next=h.getHeaderField("Location");h.disconnect();if(config||result<300||result>=400||next==null)throw new IOException("Release unavailable");u=new URL(u,next);
  }throw new IOException("Too many redirects");
 }
 static String small(String url,String key,boolean config,int max)throws Exception{HttpURLConnection h=connection(url,key,config);try(InputStream in=h.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[2048];int n;while((n=in.read(b))!=-1){if(out.size()+n>max)throw new IOException("Response too large");out.write(b,0,n);}return out.toString("UTF-8");}finally{h.disconnect();}}
 static String approved(Context c)throws Exception{SharedPreferences p=prefs(c);String key=p.getString("key","");if(key.isEmpty())throw new IOException("Update configuration missing");String raw=small("https://nzwmktvdvvrtznrxjsvy.supabase.co/rest/v1/product_config?product=eq.rep-web&select=release_url",key,true,32768);JSONArray rows=new JSONArray(raw);String url=rows.length()==1?rows.getJSONObject(0).optString("release_url",""):"";return !url.isEmpty()&&build(url)>0&&10000L+build(url)>installed(c)?url:"";}
 static boolean unmetered(Context c){ConnectivityManager m=(ConnectivityManager)c.getSystemService(Context.CONNECTIVITY_SERVICE);return m!=null&&(Build.VERSION.SDK_INT>=23?m.getActiveNetwork()!=null:m.getActiveNetworkInfo()!=null)&&!m.isActiveNetworkMetered();}
 static boolean verify(Context c,File f,int build,String sha)throws Exception{
  if(!f.isFile()||f.length()<=0||f.length()>MAX)return false;
  MessageDigest d=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(f)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)d.update(b,0,n);}
  if(!hex(d.digest()).equalsIgnoreCase(sha))return false;
  PackageManager pm=c.getPackageManager();int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;PackageInfo p=pm.getPackageArchiveInfo(f.getAbsolutePath(),flags);
  if(p==null||p.applicationInfo==null||!c.getPackageName().equals(p.packageName)||code(p)!=10000L+build||code(p)<=installed(c)||(p.applicationInfo.flags&ApplicationInfo.FLAG_DEBUGGABLE)!=0)return false;
  Signature[] signatures=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
  return signatures!=null&&signatures.length==1&&hex(MessageDigest.getInstance("SHA-256").digest(signatures[0].toByteArray())).equals(PIN);
 }
 static String checksum(String url)throws Exception{String s=small(url+".sha256","",false,4096).trim();String name=url.substring(url.lastIndexOf('/')+1);Matcher m=Pattern.compile("^([a-fA-F0-9]{64})\\s+\\*?"+Pattern.quote(name)+"$").matcher(s);if(!m.matches())throw new IOException("Missing matching release checksum");return m.group(1).toLowerCase(java.util.Locale.ROOT);}
 interface Cancelled {boolean get();}
 static synchronized void prepare(Context c,boolean automatic,Cancelled cancelled)throws Exception{
  SharedPreferences p=prefs(c);if(automatic&&(!p.getBoolean("auto",false)||!unmetered(c)))return;
  String url=approved(c);if(url.isEmpty()){status="idle";return;}int build=build(url);String sha=checksum(url);File dst=named(c,build,sha),tmp=new File(folder(c),"partial.apk");
  if(url.equals(p.getString("url",""))&&verify(c,dst,build,sha)){status="ready";return;}
  status="downloading";downloaded=0;
  try{HttpURLConnection h=connection(url,"",false);try(InputStream in=h.getInputStream();FileOutputStream out=new FileOutputStream(tmp)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1){if(cancelled.get()||(automatic&&(!p.getBoolean("auto",false)||!unmetered(c))))throw new IOException("Automatic download paused");downloaded+=n;if(downloaded>MAX)throw new IOException("APK exceeds limit");out.write(b,0,n);}out.getFD().sync();}finally{h.disconnect();}
   if(cancelled.get()||!verify(c,tmp,build,sha)||!url.equals(approved(c)))throw new IOException("APK verification or approval changed");
   if(dst.exists()){if(!verify(c,dst,build,sha))throw new IOException("Existing staged APK is invalid");}else if(!tmp.renameTo(dst))throw new IOException("Unable to stage update");
   p.edit().putString("url",url).putString("sha",sha).putInt("build",build).commit();status="ready";
  }finally{tmp.delete();}
 }
 static synchronized File readyToInstall(Context c)throws Exception{SharedPreferences p=prefs(c);String url=approved(c);if(url.isEmpty()||!url.equals(p.getString("url",""))||!verify(c,apk(c),build(url),p.getString("sha",""))){status="idle";throw new IOException("No current verified Admin release");}return apk(c);}
 static JSONObject state(Context c)throws Exception{SharedPreferences p=prefs(c);int b=p.getInt("build",0);boolean ready=apk(c).isFile()&&10000L+b>installed(c);if(!ready&&"ready".equals(status))status="idle";JSONObject j=new JSONObject();j.put("auto",p.getBoolean("auto",false));j.put("status",ready&&!"downloading".equals(status)&&!"error".equals(status)?"ready":status);j.put("build",ready?b:0);j.put("bytes",downloaded);return j;}
}
''')
(java/'RepApkDownloadJob.java').write_text(r'''package com.repculture.app;
import android.app.job.*;
public class RepApkDownloadJob extends JobService {
 private volatile boolean stopped;
 @Override public boolean onStartJob(JobParameters p){stopped=false;new Thread(()->{try{RepApkStore.prepare(getApplicationContext(),true,()->stopped);}catch(Exception e){RepApkStore.status="error";android.util.Log.w("RepApk","Background download unavailable");}finally{if(!stopped)try{jobFinished(p,false);}catch(RuntimeException ignored){}}},"rep-apk-download").start();return true;}
 @Override public boolean onStopJob(JobParameters p){stopped=true;return false;}
}
''')
(java/'RepInstallerPlugin.java').write_text(r'''package com.repculture.app;
import android.app.job.*;
import android.content.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="RepInstaller")
public class RepInstallerPlugin extends Plugin {
 static final int JOB=732120;
 @PluginMethod public void configure(PluginCall call){try{Context c=getContext();String key=call.getString("key","");boolean auto=call.getBoolean("auto",false);RepApkStore.prefs(c).edit().putString("key",key).putBoolean("auto",auto).apply();JobScheduler js=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);if(js==null)throw new IllegalStateException();if(!auto)js.cancel(JOB);else if(js.getPendingJob(JOB)==null&&js.schedule(new JobInfo.Builder(JOB,new ComponentName(c,RepApkDownloadJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED).setPersisted(true).setPeriodic(6*60*60*1000L).build())!=JobScheduler.RESULT_SUCCESS)throw new IllegalStateException();call.resolve();}catch(Exception e){call.reject("Automatic download scheduling unavailable");}}
 @PluginMethod public void status(PluginCall call){try{call.resolve(new JSObject(RepApkStore.state(getContext()).toString()));}catch(Exception e){call.reject("Update status unavailable");}}
 @PluginMethod public void prepare(PluginCall call){boolean auto=call.getBoolean("automatic",false);new Thread(()->{try{RepApkStore.prepare(getContext(),auto,()->false);call.resolve(new JSObject(RepApkStore.state(getContext()).toString()));}catch(Exception e){RepApkStore.status="error";call.reject("Download or APK verification failed. Try again.");}},"rep-apk-prepare").start();}
 @PluginMethod public void install(PluginCall call){new Thread(()->{try{java.io.File file=RepApkStore.readyToInstall(getContext());getActivity().runOnUiThread(()->{try{Context c=getContext();JSObject result=new JSObject();if(Build.VERSION.SDK_INT>=26&&!c.getPackageManager().canRequestPackageInstalls()){getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+c.getPackageName())));result.put("permission",true);call.resolve(result);return;}Uri uri=FileProvider.getUriForFile(c,c.getPackageName()+".repupdates",file);Intent i=new Intent(Intent.ACTION_VIEW);i.setDataAndType(uri,"application/vnd.android.package-archive");i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);getActivity().startActivity(i);result.put("prompt",true);call.resolve(result);}catch(Exception e){call.reject("Android installer unavailable");}});}catch(Exception e){call.reject("Update must be rechecked and verified before installing");}},"rep-apk-install").start();}
}
''')
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
for p in ['REQUEST_INSTALL_PACKAGES','ACCESS_NETWORK_STATE','RECEIVE_BOOT_COMPLETED']:
    if f'android.permission.{p}' not in s:s=s.replace('</manifest>',f'<uses-permission android:name="android.permission.{p}" /></manifest>')
if 'android:name=".RepApkDownloadJob"' not in s:
    s=s.replace('</application>','<service android:name=".RepApkDownloadJob" android:permission="android.permission.BIND_JOB_SERVICE" android:exported="true" /><provider android:name=".RepApkProvider" android:authorities="com.repculture.app.repupdates" android:exported="false" android:grantUriPermissions="true"><meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/rep_update_paths" /></provider></application>')
manifest.write_text(s)
activity=java/'MainActivity.java'
s=activity.read_text()
if 'registerPlugin(RepInstallerPlugin.class)' not in s:
    if 'registerPlugin(RepUpdatePlugin.class);' not in s:raise RuntimeError('Update plugin registration missing')
    s=s.replace('registerPlugin(RepUpdatePlugin.class);','registerPlugin(RepUpdatePlugin.class);registerPlugin(RepInstallerPlugin.class);')
activity.write_text(s)
