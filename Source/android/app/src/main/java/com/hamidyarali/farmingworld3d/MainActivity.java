package com.hamidyarali.farmingworld3d;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Single-Activity WebView shell. Content is served from assets/www through the virtual HTTPS origin
 *  https://appassets.androidplatform.net/ (secure context, zero network). Author: Hamid & Hamed Yarali. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private static final Map<String, String> MIME = new HashMap<>();
    static {
        MIME.put("html", "text/html"); MIME.put("js", "text/javascript"); MIME.put("css", "text/css"); MIME.put("json", "application/json");
        MIME.put("png", "image/png"); MIME.put("wav", "audio/wav"); MIME.put("woff2", "font/woff2"); MIME.put("txt", "text/plain");
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {   // draw into the notch area (constants inlined: compiled against API 23 stubs)
            try {
                WindowManager.LayoutParams lp = w.getAttributes();
                lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1);   // SHORT_EDGES
                w.setAttributes(lp);
            } catch (Throwable ignored) { }
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0d1a10"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setSupportZoom(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r); }
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }   // never navigate away (API-24 default delegates here)
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage m) { return true; }
        });
        setContentView(web);
        immersive();
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse serve(WebResourceRequest r) {
        String host = r.getUrl().getHost(), path = r.getUrl().getPath();
        if (!HOST.equals(host)) return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", new HashMap<String, String>(), null);   // no external requests
        if (path == null || path.equals("/")) path = "/index.html";
        try {
            InputStream in = getAssets().open("www" + path);
            String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase();
            String mime = MIME.containsKey(ext) ? MIME.get(ext) : "application/octet-stream";
            if (ext.equals("wav")) return serveRanged(in, mime, r.getRequestHeaders().get("Range"));   // audio needs byte ranges to seek/loop
            return new WebResourceResponse(mime, ext.equals("png") || ext.equals("woff2") ? null : "utf-8", in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }
    }

    private WebResourceResponse serveRanged(InputStream in, String mime, String range) throws IOException {
        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[16384]; int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close();
        byte[] all = bo.toByteArray(); int total = all.length, start = 0, end = total - 1;
        Map<String, String> h = new HashMap<>();
        h.put("Accept-Ranges", "bytes");
        if (range != null && range.startsWith("bytes=")) {
            try {
                String[] p = range.substring(6).split("-", 2);
                if (p[0].length() > 0) start = Integer.parseInt(p[0].trim());
                if (p.length > 1 && p[1].trim().length() > 0) end = Math.min(total - 1, Integer.parseInt(p[1].trim()));
                if (start > end || start >= total) start = 0;
                byte[] part = java.util.Arrays.copyOfRange(all, start, end + 1);
                h.put("Content-Range", "bytes " + start + "-" + end + "/" + total);
                h.put("Content-Length", String.valueOf(part.length));
                return new WebResourceResponse(mime, null, 206, "Partial Content", h, new java.io.ByteArrayInputStream(part));
            } catch (NumberFormatException ignored) { }
        }
        h.put("Content-Length", String.valueOf(total));
        return new WebResourceResponse(mime, null, 200, "OK", h, new java.io.ByteArrayInputStream(all));
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 19) {
            web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }

    /** The page decides what Back means: 'exit' | 'game' | 'menu' | 'busy'. Only 'exit' closes the app. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){try{return window.__ic?window.__ic.back():'exit';}catch(e){return 'exit';}})()", new android.webkit.ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (v != null && v.contains("exit")) finish(); }
        });
    }

    @Override protected void onPause() {   // background: let the page save progress
        web.evaluateJavascript("window.dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'));", null);
        web.onPause(); super.onPause();
    }
    @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); } super.onDestroy(); }
}
