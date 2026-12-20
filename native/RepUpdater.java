package com.repculture.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

@CapacitorPlugin(name="RepUpdater")
public class RepUpdater extends Plugin {
    private static final String BASE = "https://rep-culture-website.pages.dev/downloads/";
    private final AtomicBoolean busy = new AtomicBoolean();
    private File pending;

    private HttpsURLConnection open(String file) throws Exception {
        HttpsURLConnection c=(HttpsURLConnection)new URL(BASE+file).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(25000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("Cache-Control","no-cache");
        if(c.getResponseCode()!=200){c.disconnect();throw new IOException();}
        return c;
    }
    private int current() throws Exception {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(),0).versionCode;
    }
    private JSONObject latest() throws Exception {
        HttpsURLConnection c=open("latest.json");
        try(InputStream in=c.getInputStream(); ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
            byte[] buf=new byte[1024];
            for(int n;(n=in.read(buf))!=-1;){
                if(bytes.size()+n>4096)throw new IOException();
                bytes.write(buf,0,n);
            }
            JSONObject m=new JSONObject(bytes.toString("UTF-8"));
            int code=m.getInt("versionCode");
            String version=m.getString("version");
            if(code<=10000 || !version.matches("[0-9]+[.][0-9]+[.][0-9]+") ||
                !m.getString("sha256").matches("[0-9a-f]{64}") ||
                !m.getString("file").equals("REP-CULTURE-"+version+"-"+(code-10000)+".apk"))
                throw new IOException();
            return m;
        }finally{c.disconnect();}
    }
    @PluginMethod public void check(PluginCall call){
        new Thread(()->{
            try{
                JSONObject m=latest();
                JSObject result=new JSObject();
                result.put("available",m.getInt("versionCode")>current());
                result.put("code",m.getInt("versionCode"));
                result.put("version",m.getString("version"));
                call.resolve(result);
            }catch(Exception ex){call.reject("Update check unavailable");}
        }).start();
    }
    private void verify(File file,int code) throws Exception {
        PackageManager pm=getContext().getPackageManager();
        String id=getContext().getPackageName();
        PackageInfo self=pm.getPackageInfo(id,PackageManager.GET_SIGNATURES);
        PackageInfo apk=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNATURES);
        if(apk==null || !id.equals(apk.packageName) || apk.versionCode!=code ||
            code<=self.versionCode || self.signatures==null || self.signatures.length!=1 ||
            !Arrays.equals(self.signatures,apk.signatures))throw new SecurityException();
    }
    private void fail(PluginCall call,String message){
        busy.set(false);
        call.reject(message);
    }
    @PluginMethod public void install(PluginCall call){
        if(!busy.compareAndSet(false,true)){call.reject("Update already in progress");return;}
        new Thread(()->{
            File file=null;
            try{
                JSONObject m=latest();
                int code=m.getInt("versionCode");
                if(code<=current() || code!=call.getInt("code",0))throw new IOException();
                file=new File(getContext().getCacheDir(),m.getString("file"));
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                HttpsURLConnection c=open(m.getString("file"));
                try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(file)){
                    byte[] buf=new byte[65536];long total=0;
                    for(int n;(n=in.read(buf))!=-1;){
                        total+=n;
                        if(total>100*1024*1024)throw new IOException();
                        digest.update(buf,0,n);
                        out.write(buf,0,n);
                    }
                }finally{c.disconnect();}
                StringBuilder hash=new StringBuilder();
                for(byte b:digest.digest())hash.append(String.format("%02x",b&255));
                if(!m.getString("sha256").equals(hash.toString()))throw new SecurityException();
                verify(file,code);
                pending=file;
                getActivity().runOnUiThread(()->launch(call,true));
            }catch(Exception e){
                if(file!=null)file.delete();
                fail(call,"Download or verification failed");
            }
        }).start();
    }
    private void launch(PluginCall call,boolean prompt){
        try{
            if(Build.VERSION.SDK_INT>=26&&!getContext().getPackageManager().canRequestPackageInstalls()){
                if(!prompt){fail(call,"Allow installation in Settings");return;}
                Intent settings=new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:"+getContext().getPackageName()));
                startActivityForResult(call,settings,"permissionResult");
                return;
            }
            if(pending==null || !pending.exists())throw new IOException();
            Uri uri=FileProvider.getUriForFile(getContext(),getContext().getPackageName()+".fileprovider",pending);
            Intent installer=new Intent(Intent.ACTION_VIEW)
                .setDataAndType(uri,"application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(installer);
            busy.set(false);
            call.resolve();
        }catch(Exception e){fail(call,"Android installer unavailable");}
    }
    @ActivityCallback private void permissionResult(PluginCall call,ActivityResult result){
        if(call!=null)launch(call,false);
        else busy.set(false);
    }
}
