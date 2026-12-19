package com.repculture.app;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
public class RepWidget extends AppWidgetProvider {
 static void update(Context ctx){
  AppWidgetManager m=AppWidgetManager.getInstance(ctx);
  int[] ids=m.getAppWidgetIds(new ComponentName(ctx,RepWidget.class));
  for(int id:ids)render(ctx,m,id);
 }
 static void render(Context ctx,AppWidgetManager m,int id){
  RemoteViews v=new RemoteViews(ctx.getPackageName(),R.layout.rep_widget);
  android.content.SharedPreferences p=ctx.getSharedPreferences("rep_widget",Context.MODE_PRIVATE);
  v.setTextViewText(R.id.rep_widget_status,p.getBoolean("enabled",false)?p.getString("status","Open your training system"):"Open your training system");
  Intent open=new Intent(ctx,MainActivity.class);open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  v.setOnClickPendingIntent(R.id.rep_widget_root,PendingIntent.getActivity(ctx,4030,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
  m.updateAppWidget(id,v);
 }
 @Override public void onUpdate(Context ctx,AppWidgetManager m,int[] ids){for(int id:ids)render(ctx,m,id);}
}
