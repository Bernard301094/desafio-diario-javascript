package com.bernard.desafiodiario;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuInflater;
import android.view.MenuItem;
import android.view.View;
import android.webkit.WebView;
import android.widget.PopupMenu;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONArray;

/* El menú de cortar, copiar y pegar lo dibuja la app (seleccion.js). Aquí no se muestra el de
   Android, y las operaciones de portapapeles usan directamente ClipboardManager para evitar
   cierres inesperados en WebView/One UI al disparar MenuItems sintetizados.
   Si la página no lo pidió, o no se reconoce ninguna acción, sale el menú de Android. */
@CapacitorPlugin(name = "Texto")
public class TextoPlugin extends Plugin {

    private volatile boolean propio = false;
    private Modo modo;
    private final Handler reloj = new Handler(Looper.getMainLooper());

    @PluginMethod
    public void menuPropio(PluginCall call) {
        propio = Boolean.TRUE.equals(call.getBoolean("activo", false));
        call.resolve();
    }

    @PluginMethod
    public void hacer(PluginCall call) {
        String accion = call.getString("accion", "");
        String texto = call.getString("texto", "");
        Activity act = getActivity();
        if (act == null || act.isFinishing()) {
            call.resolve();
            return;
        }
        act.runOnUiThread(() -> {
            try {
                ejecutarAccion(accion, texto, call);
            } catch (Throwable ignored) {
                if (modo != null) modo.cerrarSeguro();
                call.resolve();
            }
        });
    }

    private void ejecutarAccion(String accion, String texto, PluginCall call) {
        if ("copiar".equals(accion)) {
            if (texto != null && !texto.isEmpty()) {
                copiarAlPortapapeles(texto);
                if (modo != null) modo.cerrarSeguro();
                call.resolve(new JSObject().put("copiado", true));
                return;
            }
            WebView web = getBridge() != null ? getBridge().getWebView() : null;
            if (web != null) {
                web.evaluateJavascript(
                    "(function(){var e=document.activeElement;if(e&&(e.tagName==='TEXTAREA'||e.tagName==='INPUT')&&typeof e.selectionStart==='number')return e.value.slice(e.selectionStart,e.selectionEnd);var s=window.getSelection&&window.getSelection();return s?s.toString():'';})()",
                    valor -> {
                        try {
                            String limpio = decodificarJsonString(valor);
                            if (limpio != null && !limpio.isEmpty()) {
                                copiarAlPortapapeles(limpio);
                                if (modo != null) modo.cerrarSeguro();
                                call.resolve(new JSObject().put("copiado", true));
                                return;
                            }
                            if (modo != null) modo.hacer("copiar");
                        } catch (Throwable ignored) {
                            if (modo != null) modo.cerrarSeguro();
                        }
                        call.resolve();
                    }
                );
                return;
            }
            if (modo != null) modo.hacer("copiar");
            call.resolve();
            return;
        }
        if ("cortar".equals(accion)) {
            if (texto != null && !texto.isEmpty()) {
                copiarAlPortapapeles(texto);
                if (modo != null) modo.cerrarSeguro();
                call.resolve(new JSObject().put("manual", true));
                return;
            }
            if (modo != null) modo.hacer("cortar");
            call.resolve();
            return;
        }
        if ("pegar".equals(accion)) {
            String pegado = leerPortapapeles();
            if (pegado != null) {
                if (modo != null) modo.cerrarSeguro();
                call.resolve(new JSObject().put("texto", pegado));
                return;
            }
            if (modo != null) modo.hacer("pegar");
            call.resolve();
            return;
        }
        if ("todo".equals(accion)) {
            boolean ok = modo != null && modo.hacer("todo");
            call.resolve(ok ? new JSObject() : new JSObject().put("manual", true));
            return;
        }
        if (modo != null) modo.hacer(accion);
        call.resolve();
    }

    private void copiarAlPortapapeles(String texto) {
        Context ctx = getContext();
        if (ctx == null) return;
        ClipboardManager cm = (ClipboardManager) ctx.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Compila", texto));
    }

    private String leerPortapapeles() {
        Context ctx = getContext();
        if (ctx == null) return null;
        ClipboardManager cm = (ClipboardManager) ctx.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm == null || !cm.hasPrimaryClip()) return null;
        ClipData clip = cm.getPrimaryClip();
        if (clip == null || clip.getItemCount() == 0) return null;
        CharSequence seq = clip.getItemAt(0).coerceToText(ctx);
        return seq != null ? seq.toString() : null;
    }

    private String decodificarJsonString(String raw) {
        if (raw == null || raw.isEmpty() || "null".equals(raw)) return "";
        try {
            return new JSONArray("[" + raw + "]").optString(0, "");
        } catch (Throwable ignored) {
            return "";
        }
    }

    // Lo llama MainActivity cuando se selecciona texto. null: que lo muestre Android.
    ActionMode abrir(ActionMode.Callback pedido, int tipo) {
        try {
            if (!propio || tipo != ActionMode.TYPE_FLOATING) return null;
            if (getActivity() == null || getBridge() == null || getBridge().getWebView() == null) return null;
            Modo nuevo = new Modo(pedido);
            if (!pedido.onCreateActionMode(nuevo, nuevo.getMenu())) return null;
            pedido.onPrepareActionMode(nuevo, nuevo.getMenu());
            if (nuevo.acciones().isEmpty()) return null;
            modo = nuevo;
            nuevo.avisar(false);
            return nuevo;
        } catch (Throwable ignored) {
            return null;
        }
    }

    // Un menú que no se ve: guarda las acciones y le cuenta a la página dónde está el texto.
    private class Modo extends ActionMode {

        private final ActionMode.Callback pedido;
        private final Menu menu = new PopupMenu(getActivity(), getBridge().getWebView()).getMenu();
        private final Runnable volver = () -> avisar(false);
        private boolean terminado = false;

        Modo(ActionMode.Callback pedido) {
            this.pedido = pedido;
            setType(TYPE_FLOATING);
        }

        // Por su nombre, que es el del sistema en el idioma del teléfono.
        Map<String, MenuItem> acciones() {
            Map<String, MenuItem> lista = new LinkedHashMap<>();
            Activity act = getActivity();
            if (act == null) return lista;
            buscar(lista, act, "cortar", android.R.string.cut);
            buscar(lista, act, "copiar", android.R.string.copy);
            buscar(lista, act, "pegar", android.R.string.paste);
            buscar(lista, act, "todo", android.R.string.selectAll);
            return lista;
        }

        private void buscar(Map<String, MenuItem> lista, Activity act, String accion, int nombre) {
            String buscado = act.getString(nombre);
            for (int i = 0; i < menu.size(); i++) {
                MenuItem opcion = menu.getItem(i);
                if (opcion != null && opcion.isVisible() && opcion.isEnabled() && buscado.contentEquals(String.valueOf(opcion.getTitle()))) {
                    lista.put(accion, opcion);
                    return;
                }
            }
        }

        boolean hacer(String accion) {
            try {
                MenuItem opcion = acciones().get(accion);
                if (opcion != null && !terminado) return pedido.onActionItemClicked(this, opcion);
            } catch (Throwable ignored) {
                cerrarSeguro();
            }
            return false;
        }

        void cerrarSeguro() {
            try {
                finish();
            } catch (Throwable ignored) {
                terminado = true;
                if (modo == this) modo = null;
                JSObject datos = new JSObject();
                datos.put("abierto", false);
                notifyListeners("menu", datos);
            }
        }

        void avisar(boolean oculto) {
            try {
                if (terminado || modo != this || getBridge() == null) return;
                View web = getBridge().getWebView();
                if (web == null) return;
                Rect lugar = new Rect(0, 0, web.getWidth(), web.getHeight());
                if (pedido instanceof ActionMode.Callback2) ((ActionMode.Callback2) pedido).onGetContentRect(this, web, lugar);
                float escala = web.getResources().getDisplayMetrics().density;
                JSObject datos = new JSObject();
                datos.put("abierto", !oculto);
                datos.put("acciones", new JSArray(acciones().keySet()));
                datos.put("izquierda", lugar.left / escala);
                datos.put("derecha", lugar.right / escala);
                datos.put("arriba", lugar.top / escala);
                datos.put("abajo", lugar.bottom / escala);
                notifyListeners("menu", datos);
            } catch (Throwable ignored) {}
        }

        @Override
        public void invalidate() {
            try {
                if (terminado) return;
                pedido.onPrepareActionMode(this, menu);
                avisar(false);
            } catch (Throwable ignored) {}
        }

        @Override
        public void invalidateContentRect() {
            avisar(false);
        }

        // Mientras se arrastra o se desplaza, el sistema pide esconderlo un rato.
        @Override
        public void hide(long duracion) {
            reloj.removeCallbacks(volver);
            if (duracion == DEFAULT_HIDE_DURATION) duracion = 2000;
            avisar(duracion > 0);
            if (duracion > 0) reloj.postDelayed(volver, duracion);
        }

        @Override
        public void finish() {
            if (terminado) return;
            terminado = true;
            reloj.removeCallbacks(volver);
            try {
                pedido.onDestroyActionMode(this);
            } catch (Throwable ignored) {}
            if (modo != this) return;
            modo = null;
            JSObject datos = new JSObject();
            datos.put("abierto", false);
            notifyListeners("menu", datos);
        }

        @Override
        public Menu getMenu() {
            return menu;
        }

        @Override
        public MenuInflater getMenuInflater() {
            return getActivity().getMenuInflater();
        }

        @Override
        public void setTitle(CharSequence titulo) {}

        @Override
        public void setTitle(int titulo) {}

        @Override
        public void setSubtitle(CharSequence titulo) {}

        @Override
        public void setSubtitle(int titulo) {}

        @Override
        public void setCustomView(View vista) {}

        @Override
        public CharSequence getTitle() {
            return null;
        }

        @Override
        public CharSequence getSubtitle() {
            return null;
        }

        @Override
        public View getCustomView() {
            return null;
        }
    }
}
