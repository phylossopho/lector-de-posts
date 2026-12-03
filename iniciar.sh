#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "No se encontró Node.js. Instala Node.js 20.19+ o 22.12+ y vuelve a intentarlo." >&2
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "No se encontró npm. Reinstala Node.js incluyendo npm." >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Instalando dependencias por primera vez..."
  npm install
fi

echo
echo "Iniciando el lector en http://127.0.0.1:5173 ..."
echo "Pulsa Ctrl+C para detenerlo."
echo

# Abre el navegador cuando el servidor ya debería estar listo.
( sleep 3; xdg-open "http://127.0.0.1:5173" >/dev/null 2>&1 || true ) &

exec npm run dev -- --host 127.0.0.1 --port 5173
