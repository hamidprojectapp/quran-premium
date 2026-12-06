package com.hamidprojectapp.quran;

import com.getcapacitor.BridgeActivity;
import com.capacitorjs.plugins.geolocation.GeolocationPlugin;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(NativePickerPlugin.class);
        registerPlugin(NativeDashboardPlugin.class);
        registerPlugin(QiblaCompassPlugin.class);
        registerPlugin(PrayerReminderPlugin.class);
        registerPlugin(InspirationSharePlugin.class);
        registerPlugin(GeolocationPlugin.class);
        super.onCreate(savedInstanceState);

        // Keep the app surface fixed like a native Android screen; disable WebView pinch zoom.
        WebView webView = getBridge().getWebView();
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
        }
    }
}
