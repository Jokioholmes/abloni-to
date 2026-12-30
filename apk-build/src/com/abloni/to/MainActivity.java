package com.abloni.to;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;

public class MainActivity extends Activity {
    // Ne pas changer : les données sont rattachées à cette adresse.
    private static final String HOST = "abloni.test";
    private static final int CHOOSE_FILE = 1;
    private static final int SAVE_FILE = 2;

    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        webView.addJavascriptInterface(new Bridge(), "AbloniAndroid");
        webView.setWebViewClient(new LocalClient());
        webView.setWebChromeClient(new FileClient());
        setContentView(webView);
        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl("https://" + HOST + "/index.html");
        }
    }

    /** Sert les fichiers embarqués et bloque toute autre adresse. */
    private class LocalClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            if (!HOST.equals(request.getUrl().getHost())) {
                return null;
            }
            String path = request.getUrl().getPath();
            if (path == null || path.equals("") || path.equals("/")) {
                path = "/index.html";
            }
            try {
                InputStream in = getAssets().open(path.substring(1));
                return new WebResourceResponse(mimeFor(path), "UTF-8", in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        new HashMap<String, String>(), null);
            }
        }

        // Sans @Override : la méthode date d'Android 7 (API 24), après la bibliothèque de compilation.
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost());
        }
    }

    /** Ouvre le sélecteur de fichiers pour la restauration d'une sauvegarde. */
    private class FileClient extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                         FileChooserParams params) {
            if (fileCallback != null) {
                fileCallback.onReceiveValue(null);
            }
            fileCallback = callback;
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("*/*");
            try {
                startActivityForResult(intent, CHOOSE_FILE);
            } catch (ActivityNotFoundException e) {
                fileCallback.onReceiveValue(null);
                fileCallback = null;
                show("Aucune application pour choisir un fichier.");
            }
            return true;
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void saveFile(final String name, final String content, final String type) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    chooseDestination(name, content, type);
                }
            });
        }

        @JavascriptInterface
        public void print() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    manager.print("abloni-to", webView.createPrintDocumentAdapter("abloni-to"), null);
                }
            });
        }
    }

    private File pendingFile() {
        return new File(getCacheDir(), "export");
    }

    private void chooseDestination(String name, String content, String type) {
        try {
            OutputStream out = new FileOutputStream(pendingFile());
            try {
                out.write(content.getBytes("UTF-8"));
            } finally {
                out.close();
            }
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType(type);
            intent.putExtra(Intent.EXTRA_TITLE, name);
            startActivityForResult(intent, SAVE_FILE);
        } catch (IOException | ActivityNotFoundException e) {
            show("Enregistrement impossible.");
        }
    }

    private void writeTo(Uri target) {
        try {
            InputStream in = new FileInputStream(pendingFile());
            try {
                OutputStream out = getContentResolver().openOutputStream(target);
                try {
                    byte[] buffer = new byte[8192];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                    }
                } finally {
                    out.close();
                }
            } finally {
                in.close();
            }
            show("Fichier enregistré.");
        } catch (Exception e) {
            show("Le fichier n'a pas pu être enregistré.");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
        if (requestCode == CHOOSE_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(uri == null ? null : new Uri[] {uri});
            fileCallback = null;
        } else if (requestCode == SAVE_FILE && uri != null) {
            writeTo(uri);
        }
    }

    private void show(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }

    private static String mimeFor(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
