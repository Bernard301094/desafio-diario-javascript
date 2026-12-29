package com.bernard.desafiodiario;

import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuInflater;
import android.view.MenuItem;
import android.view.View;
import android.widget.PopupMenu;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.LinkedHashMap;
import java.util.Map;

/* El menú de cortar, copiar y pegar lo dibuja la app (seleccion.js). Aquí no se muestra el de
   Android, pero se conserva lo que hace: cada botón ejecuta la acción original del sistema.
   Así sirve en cualquier campo y la app nunca lee el portapapeles.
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
        getActivity().runOnUiThread(() -> {
            if (modo != null) modo.hacer(accion);
            call.resolve();
        });
    }

    // Lo llama MainActivity cuando se selecciona texto. null: que lo muestre Android.
    ActionMode abrir(ActionMode.Callback pedido, int tipo) {
        if (!propio || tipo != ActionMode.TYPE_FLOATING) return null;
        Modo nuevo = new Modo(pedido);
        if (!pedido.onCreateActionMode(nuevo, nuevo.getMenu())) return null;
        pedido.onPrepareActionMode(nuevo, nuevo.getMenu());
        if (nuevo.acciones().isEmpty()) return null;
        modo = nuevo;
        nuevo.avisar(false);
        return nuevo;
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
            buscar(lista, "cortar", android.R.string.cut);
            buscar(lista, "copiar", android.R.string.copy);
            buscar(lista, "pegar", android.R.string.paste);
            buscar(lista, "todo", android.R.string.selectAll);
            return lista;
        }

        private void buscar(Map<String, MenuItem> lista, String accion, int nombre) {
            String buscado = getActivity().getString(nombre);
            for (int i = 0; i < menu.size(); i++) {
                MenuItem opcion = menu.getItem(i);
                if (opcion.isVisible() && opcion.isEnabled() && buscado.contentEquals(String.valueOf(opcion.getTitle()))) {
                    lista.put(accion, opcion);
                    return;
                }
            }
        }

        void hacer(String accion) {
            MenuItem opcion = acciones().get(accion);
            if (opcion != null && !terminado) pedido.onActionItemClicked(this, opcion);
        }

        void avisar(boolean oculto) {
            if (terminado || modo != this) return;
            View web = getBridge().getWebView();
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
        }

        @Override
        public void invalidate() {
            if (terminado) return;
            pedido.onPrepareActionMode(this, menu);
            avisar(false);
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
            pedido.onDestroyActionMode(this);
            getActivity().onActionModeFinished(this);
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
