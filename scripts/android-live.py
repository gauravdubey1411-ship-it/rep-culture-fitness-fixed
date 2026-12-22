from pathlib import Path
root=Path('android/app/src/main')
java=root/'java/com/repculture/app'
res=root/'res'
for name in ('layout','xml','drawable'):(res/name).mkdir(parents=True,exist_ok=True)
(java/'RepLivePlugin.java').write_text("""package com.repculture.app;
import android.Manifest;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
@CapacitorPlugin(name="RepLive", permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class RepLivePlugin extends Plugin {
 static final int ID=918;
 static final String CHANNEL="rep_workout_live";
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("rep_live_v1",0);}
 static PendingIntent open(Context c,String route,int id,long session,long deadline){
  Intent i=new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  i.putExtra("rep_route",route);i.putExtra("rep_session",session);i.putExtra("rep_deadline",deadline);
  return PendingIntent.getActivity(c,id,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
 }
 @PluginMethod public void locationSettings(PluginCall call){
  getActivity().startActivity(new Intent(android.provider.Settings.ACTION_LOCATION_SOURCE_SETTINGS));
  call.resolve();
 }
 private NotificationManager nm(){return (NotificationManager)getContext().getSystemService(Context.NOTIFICATION_SERVICE);}
 private boolean allowed(){return Build.VERSION.SDK_INT<33||getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED;}
 @PluginMethod public void permit(PluginCall c){if(!allowed()){requestPermissionForAlias("notifications",c,"permissionResult");return;}permissionResult(c);}
 @PermissionCallback private void permissionResult(PluginCall c){JSObject o=new JSObject();o.put("allowed",allowed());c.resolve(o);}
 @PluginMethod public void clear(PluginCall c){prefs(getContext()).edit().clear().apply();nm().cancel(ID);nm().cancel(ID+1);RepPanelWidget.refresh(getContext());c.resolve();}
 @PluginMethod public void snapshot(PluginCall c){
  String uid=c.getString("uid","");
  if(!RepStepStore.valid(uid)||!uid.equals(RepStepStore.uid(getContext()))){c.reject("No active athlete");return;}
  boolean enabled=c.getBoolean("widgets",false);
  SharedPreferences.Editor e=prefs(getContext()).edit().putBoolean("widgets",enabled).putString("uid",uid).putString("day",RepStepStore.day());
  if(enabled)e.putString("training",c.getString("training","Training")).putString("trainingDetail",c.getString("trainingDetail","")).putString("nutrition",c.getString("nutrition","")).putString("nutritionDetail",c.getString("nutritionDetail","")).putString("week",c.getString("week","")).putLong("updated",System.currentTimeMillis());
  else e.remove("training").remove("trainingDetail").remove("nutrition").remove("nutritionDetail").remove("week");
  e.apply();RepPanelWidget.refresh(getContext());c.resolve();
 }
 @PluginMethod public void workout(PluginCall c){
  Context ctx=getContext();
  long session=c.getLong("session",0L),deadline=c.getLong("deadline",0L);
  if(session<=0||!c.getBoolean("enabled",false)||!allowed()||RepStepStore.uid(ctx).isEmpty()){nm().cancel(ID);c.resolve();return;}
  if(Build.VERSION.SDK_INT>=26)nm().createNotificationChannel(new NotificationChannel(CHANNEL,"Active workout",NotificationManager.IMPORTANCE_LOW));
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(ctx,CHANNEL):new Notification.Builder(ctx);
  b.setSmallIcon(android.R.drawable.ic_menu_recent_history).setContentTitle(c.getString("title","REP LIFT")).setContentText(c.getString("detail","Active workout")).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open(ctx,"workout",918,session,deadline)).setColor(0xffc6ff2e);
  if(deadline>System.currentTimeMillis()&&Build.VERSION.SDK_INT>=24){b.setWhen(deadline).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
   b.addAction(new Notification.Action.Builder(null,"+15 sec",open(ctx,"rest_add",919,session,deadline)).build());
   b.addAction(new Notification.Action.Builder(null,"Skip rest",open(ctx,"rest_skip",920,session,deadline)).build());
  }else b.setWhen(session).setShowWhen(true).setUsesChronometer(true);
  b.addAction(new Notification.Action.Builder(null,"Open workout",open(ctx,"workout",921,session,deadline)).build());
  nm().notify(ID,b.build());c.resolve();
 }
 @PluginMethod public void card(PluginCall c){
  Context ctx=getContext();ContentResolver cr=ctx.getContentResolver();android.net.Uri pending=null;
  try{
   byte[] bytes=android.util.Base64.decode(c.getString("data",""),0);
   if(bytes.length<8||bytes[0]!=-119||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71)throw new java.io.IOException();
   if(c.getBoolean("save",false)&&Build.VERSION.SDK_INT>=29){
    ContentValues v=new ContentValues();v.put("_display_name","REP-"+System.currentTimeMillis()+".png");v.put("mime_type","image/png");v.put("relative_path","Pictures/REP CULTURE");v.put("is_pending",1);
    pending=cr.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,v);
    try(java.io.OutputStream out=cr.openOutputStream(pending)){out.write(bytes);}
    v.clear();v.put("is_pending",0);if(cr.update(pending,v,null,null)<1)throw new java.io.IOException();c.resolve();return;
   }
   java.io.File dir=new java.io.File(ctx.getCacheDir(),"cards");dir.mkdirs();
   java.io.File[] old=dir.listFiles();if(old!=null)for(java.io.File f:old)if(f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
   java.io.File f=java.io.File.createTempFile("REP-",".png",dir);
   try(java.io.FileOutputStream out=new java.io.FileOutputStream(f)){out.write(bytes);}
   android.net.Uri uri=androidx.core.content.FileProvider.getUriForFile(ctx,ctx.getPackageName()+".fileprovider",f);
   Intent send=new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   getActivity().runOnUiThread(()->{try{getActivity().startActivity(Intent.createChooser(send,"Share card"));JSObject result=new JSObject();result.put("chooser",true);c.resolve(result);}catch(Exception ex){c.reject("Sharing unavailable");}});
  }catch(Exception e){if(pending!=null)cr.delete(pending,null,null);c.reject("Unable to export PNG");}
 }
 @PluginMethod public void running(PluginCall c){
  Context ctx=getContext();boolean active=c.getBoolean("active",false);
  if(!active||!allowed()||RepStepStore.uid(ctx).isEmpty()){nm().cancel(ID+1);c.resolve();return;}
  String channel="rep_run_session";if(Build.VERSION.SDK_INT>=26)nm().createNotificationChannel(new NotificationChannel(channel,"Running session",NotificationManager.IMPORTANCE_LOW));
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(ctx,channel):new Notification.Builder(ctx);
  b.setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentTitle(c.getString("title","REP RUN")).setContentText(c.getString("detail","Open activity")).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open(ctx,"run",924,0,0)).setColor(0xffc6ff2e).addAction(new Notification.Action.Builder(null,"Open activity",open(ctx,"run",925,0,0)).build());
  long token=c.getLong("token",0L);boolean paused=c.getBoolean("paused",false);
  if(!paused)b.setWhen(System.currentTimeMillis()-c.getLong("elapsed",0L)).setShowWhen(true).setUsesChronometer(true);
  if(token>0&&!c.getBoolean("locked",false))b.addAction(new Notification.Action.Builder(null,paused?"Resume":"Pause",open(ctx,paused?"run_resume":"run_pause",paused?928:927,token,0)).build());
  nm().notify(ID+1,b.build());c.resolve();
 }
 @PluginMethod public void consume(PluginCall c){getActivity().runOnUiThread(()->{
  Intent i=getActivity().getIntent();JSObject o=new JSObject();
  if(i!=null){o.put("route",i.getStringExtra("rep_route"));o.put("session",i.getLongExtra("rep_session",0));o.put("deadline",i.getLongExtra("rep_deadline",0));i.removeExtra("rep_route");i.removeExtra("rep_session");i.removeExtra("rep_deadline");}
  c.resolve(o);
 });}
 @PluginMethod public void pin(PluginCall c){
  if(Build.VERSION.SDK_INT<26){c.reject("Use your launcher widget picker");return;}
  if(!prefs(getContext()).getBoolean("widgets",false)){c.reject("Enable widget data first");return;}
  AppWidgetManager m=AppWidgetManager.getInstance(getContext());if(!m.isRequestPinAppWidgetSupported()){c.reject("Use your launcher widget picker");return;}
  String kind=c.getString("kind","quick");
  Class<?> cls="training".equals(kind)?RepTrainingWidget.class:"nutrition".equals(kind)?RepNutritionWidget.class:"week".equals(kind)?RepWeekWidget.class:RepQuickWidget.class;
  JSObject o=new JSObject();o.put("requested",m.requestPinAppWidget(new ComponentName(getContext(),cls),null,null));c.resolve(o);
 }
}
""")
(java/'RepPanelWidget.java').write_text("""package com.repculture.app;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
public abstract class RepPanelWidget extends AppWidgetProvider {
 static void refresh(Context c){
  AppWidgetManager m=AppWidgetManager.getInstance(c);
  for(Class<?> cls:new Class<?>[]{RepTrainingWidget.class,RepNutritionWidget.class,RepWeekWidget.class,RepQuickWidget.class}){
   for(int id:m.getAppWidgetIds(new ComponentName(c,cls)))render(c,m,id,cls);
  }
 }
 static void render(Context c,AppWidgetManager m,int id,Class<?> cls){
  android.content.SharedPreferences p=RepLivePlugin.prefs(c);boolean show=p.getBoolean("widgets",false)&&!RepStepStore.uid(c).isEmpty()&&RepStepStore.uid(c).equals(p.getString("uid",""))&&RepStepStore.day().equals(p.getString("day",""));
  boolean quick=cls==RepQuickWidget.class;
  RemoteViews v=new RemoteViews(c.getPackageName(),quick?R.layout.rep_quick_widget:R.layout.rep_panel_widget);
  if(quick){for(int j=0;j<4;j++){int view=new int[]{R.id.rep_quick_walk,R.id.rep_quick_run,R.id.rep_quick_sprint,R.id.rep_quick_lift}[j];String route=new String[]{"walk","run","sprint","workout"}[j];v.setOnClickPendingIntent(view,RepLivePlugin.open(c,route,1000+id*4+j,0,0));}}
  else{
   String kind=cls==RepTrainingWidget.class?"training":cls==RepNutritionWidget.class?"nutrition":"week";
   String title=kind.equals("training")?"TODAY'S TRAINING":kind.equals("nutrition")?"NUTRITION":"THIS WEEK";
   v.setTextViewText(R.id.rep_panel_title,title);v.setTextViewText(R.id.rep_panel_value,show?p.getString(kind,"—"):"—");v.setTextViewText(R.id.rep_panel_note,show?p.getString(kind+"Detail","Last saved in app"):"Open app to refresh");
   String route=kind.equals("training")?"workout":kind.equals("nutrition")?"nutrition":"progress";
   v.setOnClickPendingIntent(R.id.rep_panel_root,RepLivePlugin.open(c,route,2000+id,0,0));
  }
  m.updateAppWidget(id,v);
 }
 @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){for(int id:ids)render(c,m,id,getClass());}
}
""")
for name in ('Training','Nutrition','Week','Quick'):
    (java/f'Rep{name}Widget.java').write_text(f'package com.repculture.app; public class Rep{name}Widget extends RepPanelWidget {{}}')
(res/'layout/rep_panel_widget.xml').write_text('''<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/rep_panel_root" android:orientation="vertical" android:gravity="center_vertical" android:padding="16dp" android:layout_width="match_parent" android:layout_height="match_parent" android:background="@drawable/rep_steps_widget_bg"><TextView android:id="@+id/rep_panel_title" android:layout_width="match_parent" android:layout_height="wrap_content" android:textColor="#C6FF2E" android:textSize="11sp" android:textStyle="bold"/><TextView android:id="@+id/rep_panel_value" android:layout_width="match_parent" android:layout_height="wrap_content" android:maxLines="2" android:textColor="#FFFFFF" android:textSize="23sp" android:textStyle="bold"/><TextView android:id="@+id/rep_panel_note" android:layout_width="match_parent" android:layout_height="wrap_content" android:maxLines="2" android:textColor="#B0B8AB" android:textSize="12sp"/></LinearLayout>''')
(res/'layout/rep_quick_widget.xml').write_text('''<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" android:orientation="vertical" android:padding="12dp" android:layout_width="match_parent" android:layout_height="match_parent" android:background="@drawable/rep_steps_widget_bg"><TextView android:layout_width="match_parent" android:layout_height="wrap_content" android:text="QUICK ACTIVITY" android:textSize="11sp" android:textColor="#C6FF2E"/><LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:orientation="horizontal"><Button android:id="@+id/rep_quick_walk" android:layout_width="0dp" android:layout_weight="1" android:layout_height="match_parent" android:text="Walk" android:textSize="12sp"/><Button android:id="@+id/rep_quick_run" android:layout_width="0dp" android:layout_weight="1" android:layout_height="match_parent" android:text="Run" android:textSize="12sp"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:orientation="horizontal"><Button android:id="@+id/rep_quick_sprint" android:layout_width="0dp" android:layout_weight="1" android:layout_height="match_parent" android:text="Sprint" android:textSize="12sp"/><Button android:id="@+id/rep_quick_lift" android:layout_width="0dp" android:layout_weight="1" android:layout_height="match_parent" android:text="Lift" android:textSize="12sp"/></LinearLayout></LinearLayout>''')
for name in ('training','nutrition','week','quick'):
    layout='rep_quick_widget' if name=='quick' else 'rep_panel_widget'
    (res/f'xml/rep_{name}_widget_info.xml').write_text(f'<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:minWidth="180dp" android:minHeight="100dp" android:initialLayout="@layout/{layout}" android:resizeMode="horizontal|vertical" android:updatePeriodMillis="1800000" android:widgetCategory="home_screen"/>')
manifest=root/'AndroidManifest.xml'
s=manifest.read_text()
for name,label in [('Training','REP TRAINING'),('Nutrition','REP NUTRITION'),('Week','REP WEEK'),('Quick','REP QUICK')]:
    if f'android:name=".Rep{name}Widget"' not in s:
        s=s.replace('</application>',f'<receiver android:name=".Rep{name}Widget" android:exported="false" android:label="{label}"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/rep_{name.lower()}_widget_info"/></receiver>\n</application>')
manifest.write_text(s)
activity=java/'MainActivity.java'
s=activity.read_text()
if 'registerPlugin(RepLivePlugin.class)' not in s:
    s=s.replace('registerPlugin(RepStepsPlugin.class);','registerPlugin(RepStepsPlugin.class);registerPlugin(RepLivePlugin.class);')
if 'void onNewIntent' not in s:
    s=s.replace('extends BridgeActivity {','extends BridgeActivity {\n @Override public void onNewIntent(android.content.Intent intent){super.onNewIntent(intent);setIntent(intent);}\n')
activity.write_text(s)
