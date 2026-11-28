#!/usr/bin/env bash
# Instala el APK en el emulador, abre la app y comprueba que no se cierre.
set -u
APK="$1"
PKG="com.bio.app"

adb install -r "$APK"
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
sleep 30

adb exec-out screencap -p > smoke.png || true
adb logcat -d > smoke-logcat.txt

if grep -q "FATAL EXCEPTION" smoke-logcat.txt; then
  echo "La app se cerró con un error:"
  grep -B2 -A12 "FATAL EXCEPTION" smoke-logcat.txt | head -60
  exit 1
fi
if [ -z "$(adb shell pidof "$PKG")" ]; then
  echo "La app no está en ejecución tras abrirla."
  exit 1
fi
echo "La app abrió y sigue en ejecución sin errores fatales."
