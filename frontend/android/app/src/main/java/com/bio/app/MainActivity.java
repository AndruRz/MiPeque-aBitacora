package com.bio.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        lockTextSize();
    }

    @Override
    public void onResume() {
        super.onResume();
        lockTextSize();
    }

    /**
     * Fija el texto de la app al 100 %: así no crece ni se achica cuando el celular
     * tiene el "Tamaño de fuente" del sistema en grande o pequeño.
     */
    private void lockTextSize() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        WebSettings settings = webView.getSettings();
        settings.setTextZoom(100);
    }
}