from pathlib import Path
root=Path('android/app/src/main')
java=root/'java/com/repculture/app'
lib=Path('node_modules/@capacitor-community/background-geolocation/android/src/main/java/com/equimaps/capacitor_background_geolocation')
service=lib/'BackgroundGeolocationService.java'
s=service.read_text()
hook='Location location = locationResult.getLastLocation();'
if s.count(hook)!=1: raise RuntimeError('Pinned geolocation source changed; review journal hook')
if 'RepRunJournalStore.append(' not in s:
    anchor='LocationCallback callback = new LocationCallback(){'
    if s.count(anchor)!=1: raise RuntimeError('Watcher source changed')
    s=s.replace(anchor,'final String repToken = RepRunJournalStore.active(BackgroundGeolocationService.this);\n            '+anchor)
    s=s.replace(hook,hook+'\n                    for (Location repFix : locationResult.getLocations()) RepRunJournalStore.append(BackgroundGeolocationService.this, repToken, repFix);')
    service.write_text(s)
(lib/'RepRunJournalStore.java').write_text("""package com.equimaps.capacitor_background_geolocation;
import android.content.Context;
import android.location.Location;
import android.database.sqlite.SQLiteDatabase;
import android.database.Cursor;
import android.content.ContentValues;
import org.json.JSONArray;
import org.json.JSONObject;
public final class RepRunJournalStore {
 private static final String PREF="rep_run_journal_v1";
 private static boolean valid(String t){return t!=null&&t.matches("[a-fA-F0-9-]{36}");}
 public static synchronized String active(Context c){return c.getSharedPreferences(PREF,0).getString("active","");}
 public static synchronized void begin(Context c,String t){if(!valid(t))throw new IllegalArgumentException("Invalid recording token");try(SQLiteDatabase d=db(c)){d.delete("fixes","t<?",new String[]{Long.toString(System.currentTimeMillis()-7L*86400000L)});}if(!c.getSharedPreferences(PREF,0).edit().putString("active",t).commit())throw new IllegalStateException("Cannot save recording state");}
 public static synchronized void end(Context c,String t){if(t.equals(active(c))&&!c.getSharedPreferences(PREF,0).edit().remove("active").commit())throw new IllegalStateException("Cannot stop recording state");}
 private static SQLiteDatabase db(Context c){SQLiteDatabase d=SQLiteDatabase.openOrCreateDatabase(new java.io.File(c.getNoBackupFilesDir(),PREF+".db"),null);d.execSQL("CREATE TABLE IF NOT EXISTS fixes(token TEXT NOT NULL,t INTEGER NOT NULL,lat REAL,lon REAL,accuracy REAL,alt REAL,PRIMARY KEY(token,t))");return d;}
 public static synchronized void append(Context c,String token,Location p){
  if(!valid(token)||!token.equals(active(c))||p==null||!p.hasAccuracy()||p.getAccuracy()>35||p.getAccuracy()<0||p.getTime()>System.currentTimeMillis()+3000||p.getTime()<System.currentTimeMillis()-7L*86400000L)return;
  try(SQLiteDatabase d=db(c)){
   ContentValues v=new ContentValues();v.put("token",token);v.put("t",p.getTime());v.put("lat",p.getLatitude());v.put("lon",p.getLongitude());v.put("accuracy",p.getAccuracy());
   if(android.os.Build.VERSION.SDK_INT>=26&&p.hasAltitude()&&p.hasVerticalAccuracy()&&p.getVerticalAccuracyMeters()<=15)v.put("alt",p.getAltitude());
   d.insertWithOnConflict("fixes",null,v,SQLiteDatabase.CONFLICT_IGNORE);
  }catch(Exception e){android.util.Log.e("RepRun","Native GPS journal write failed",e);}
 }
 public static synchronized JSONArray read(Context c,String t)throws Exception{
  if(!valid(t))throw new IllegalArgumentException("Invalid recording token");
  JSONArray rows=new JSONArray();
  try(SQLiteDatabase d=db(c);Cursor q=d.rawQuery("SELECT t,lat,lon,accuracy,alt FROM fixes WHERE token=? ORDER BY t LIMIT 50001",new String[]{t})){
   while(q.moveToNext()){if(rows.length()>=50000)throw new IllegalStateException("Recording exceeds recovery capacity");JSONObject p=new JSONObject();p.put("t",q.getLong(0));p.put("lat",q.getDouble(1));p.put("lon",q.getDouble(2));p.put("accuracy",q.getDouble(3));if(!q.isNull(4))p.put("alt",q.getDouble(4));rows.put(p);}
  }return rows;
 }
 public static synchronized void clear(Context c,String t){if(!valid(t))throw new IllegalArgumentException("Invalid recording token");end(c,t);try(SQLiteDatabase d=db(c)){d.delete("fixes","token=?",new String[]{t});}}
}
""")
(java/'RepRunJournalPlugin.java').write_text("""package com.repculture.app;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.equimaps.capacitor_background_geolocation.RepRunJournalStore;
@CapacitorPlugin(name="RepRunJournal")
public class RepRunJournalPlugin extends Plugin {
 @PluginMethod public void begin(PluginCall c){try{RepRunJournalStore.begin(getContext(),c.getString("token",""));c.resolve();}catch(Exception e){c.reject("Native journal start failed",e);}}
 @PluginMethod public void end(PluginCall c){try{RepRunJournalStore.end(getContext(),c.getString("token",""));c.resolve();}catch(Exception e){c.reject("Native journal stop failed",e);}}
 @PluginMethod public void read(PluginCall c){try{JSObject o=new JSObject();o.put("points",RepRunJournalStore.read(getContext(),c.getString("token","")));c.resolve(o);}catch(Exception e){c.reject("Native journal read failed",e);}}
 @PluginMethod public void clear(PluginCall c){try{RepRunJournalStore.clear(getContext(),c.getString("token",""));c.resolve();}catch(Exception e){c.reject("Native journal cleanup failed",e);}}
}
""")
activity=java/'MainActivity.java'
s=activity.read_text()
if 'registerPlugin(RepRunJournalPlugin.class)' not in s:
    anchor='registerPlugin(RepLivePlugin.class);'
    if anchor not in s: raise RuntimeError('Native journal plugin registration anchor missing')
    activity.write_text(s.replace(anchor,anchor+'registerPlugin(RepRunJournalPlugin.class);'))
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
for permission in ('FOREGROUND_SERVICE','FOREGROUND_SERVICE_LOCATION'):
    if 'android.permission.'+permission not in s:
        s=s.replace('</manifest>',f'<uses-permission android:name="android.permission.{permission}"/>\\n</manifest>'.replace('\\n','\n'))
manifest.write_text(s)
