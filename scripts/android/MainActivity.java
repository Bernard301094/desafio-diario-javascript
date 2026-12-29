package com.bernard.desafiodiario;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Al abrir, el mismo fondo que la pantalla de inicio del sistema y la bienvenida
        // (intro.js): así no hay un salto de color. Después, el de la app.
        if (getBridge() != null) {
            android.webkit.WebView web = getBridge().getWebView();
            web.setBackgroundColor(getColor(R.color.tinta));
            web.postDelayed(() -> web.setBackgroundColor(getColor(R.color.fondo)), 4000);
        }
    }
}
