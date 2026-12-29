#!/usr/bin/env bash
# Crea el APK y lo deja en Descargas. Pensado para Termux; se puede repetir.
# La primera vez crea la clave de firma, la guarda en ~/clave-apk y la copia a los
# secretos de GitHub, donde se compila.
set -euo pipefail

repo="Bernard301094/desafio-diario-javascript"
carpeta="$HOME/clave-apk"
descargas="$HOME/storage/downloads"
[ -d "$descargas" ] || descargas="$HOME"

command -v openssl >/dev/null || pkg install -y openssl-tool
command -v gh >/dev/null || pkg install -y gh
gh auth status >/dev/null 2>&1 || { echo "❌ Primero inicia sesión: gh auth login"; exit 1; }

# Android solo acepta una actualización firmada con la misma clave, así que nunca se reemplaza.
secretos=$(gh secret list -R "$repo" --json name -q '.[].name')
if ! grep -qx APK_CLAVE <<<"$secretos" || ! grep -qx APK_CONTRASENA <<<"$secretos"; then
  if [ ! -f "$carpeta/clave.p12" ]; then
    echo "🔑 Creando la clave de firma…"
    umask 077
    mkdir -p "$carpeta"
    printf %s "$(openssl rand -hex 24)" > "$carpeta/contrasena.txt"
    openssl req -x509 -newkey rsa:3072 -sha256 -days 10950 -nodes -subj "/CN=Desafio Diario JavaScript" \
      -keyout "$carpeta/privada.pem" -out "$carpeta/certificado.pem" 2>/dev/null
    openssl pkcs12 -export -name desafio -inkey "$carpeta/privada.pem" -in "$carpeta/certificado.pem" \
      -out "$carpeta/clave.tmp" -passout "file:$carpeta/contrasena.txt"
    rm "$carpeta/privada.pem"
    mv "$carpeta/clave.tmp" "$carpeta/clave.p12"
  fi
  base64 < "$carpeta/clave.p12" | tr -d '\n' | gh secret set APK_CLAVE -R "$repo"
  gh secret set APK_CONTRASENA -R "$repo" < "$carpeta/contrasena.txt"
  echo "✓ Clave guardada en $carpeta y en GitHub"
fi

ultima() { gh run list -R "$repo" -w apk.yml -e workflow_dispatch -L 1 --json databaseId -q '.[0].databaseId // 0'; }
anterior=$(ultima)
gh workflow run apk.yml -R "$repo" --ref main >/dev/null
echo "⏳ Compilando en GitHub. Suele tardar entre 3 y 8 minutos; no cierres Termux."
id=$anterior
for _ in $(seq 30); do
  sleep 3
  id=$(ultima || echo "$anterior")
  [ "$id" != "$anterior" ] && break
done
[ "$id" != "$anterior" ] || { echo "❌ La compilación no empezó. Vuelve a intentarlo."; exit 1; }

while :; do
  # Un corte de conexión no debe terminar la espera.
  estado=$(gh run view "$id" -R "$repo" --json status,conclusion,number -q '"\(.status) \(.conclusion) \(.number)"' 2>/dev/null || true)
  [[ "$estado" == completed* ]] && break
  printf .
  sleep 15
done
echo
read -r _ resultado numero <<<"$estado"
if [ "$resultado" != success ]; then
  gh run view "$id" -R "$repo" --log-failed | cut -f3- | grep -v '^\S*\s*$' | tail -40 || true
  echo "❌ No se pudo compilar ($resultado). Copia estas líneas y envíalas."
  exit 1
fi
gh release download "apk-$numero" -R "$repo" -p "compila-1.$numero.apk" -D "$descargas" --clobber
echo "✓ Versión 1.$numero lista en Descargas: compila-1.$numero.apk"
