package com.bernard.desafiodiario;

import android.os.Bundle;
import android.view.ActionMode;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginHandle;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TextoPlugin.class);
        super.onCreate(savedInstanceState);
        // Al abrir, el mismo fondo que la pantalla de inicio del sistema y la bienvenida
        // (intro.js): así no hay un salto de color. Después, el de la app.
        if (getBridge() != null) {
            android.webkit.WebView web = getBridge().getWebView();
            web.setBackgroundColor(getColor(R.color.tinta));
            web.postDelayed(() -> web.setBackgroundColor(getColor(R.color.fondo)), 4000);
        }
    }

    // Al seleccionar texto, el menú es el de la app (TextoPlugin.java).
    @Override
    public ActionMode onWindowStartingActionMode(ActionMode.Callback callback, int type) {
        try {
            PluginHandle texto = getBridge() == null ? null : getBridge().getPlugin("Texto");
            ActionMode propio = texto == null ? null : ((TextoPlugin) texto.getInstance()).abrir(callback, type);
            if (propio != null) return propio;
        } catch (Throwable ignored) {}
        return super.onWindowStartingActionMode(callback, type);
    }
}
