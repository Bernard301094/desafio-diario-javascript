package com.bernard.desafiodiario;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Sin esto la pantalla se ve blanca un instante al abrir, también en modo oscuro.
        if (getBridge() != null) {
            getBridge().getWebView().setBackgroundColor(getColor(R.color.fondo));
        }
    }
}
