#!/usr/bin/env bash
# Monta o projeto Android (Capacitor 7) do Jogo das Esferas a partir dos arquivos do jogo e deixa pronto para o Gradle.
# Usado pelo GitHub Actions (.github/workflows/apk.yml); também roda no PC com Node 20+, JDK 21 e Android SDK.
# Uso: bash android-app/montar.sh <numero-da-versao>
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"; NUM="${1:-1}"; DEST="$RAIZ/_apk"
rm -rf "$DEST"; mkdir -p "$DEST/www"
( cd "$RAIZ" && tar -cf - --exclude='./.git*' --exclude='./_apk' --exclude='./android-app' --exclude='./_backup_antes_02dez' --exclude='./testes' \
    --exclude='./ferramentas' --exclude='./docs' --exclude='./scripts' --exclude='./desktop' --exclude='./vscode' --exclude='./xodo-rebuild' \
    --exclude='*.apk' --exclude='*.bat' --exclude='./teste_celular*.html' --exclude='./README.md' \
    --exclude='./telas/inicio/index.html' --exclude='./telas/inicio/assets' --exclude='./ferramentas' . ) | tar -xf - -C "$DEST/www"
cd "$DEST"
cat > package.json <<'JSON'
{ "name": "jogo-das-esferas-apk", "private": true, "version": "1.0.0" }
JSON
npm i --no-audit --no-fund @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7 >/dev/null
cat > capacitor.config.json <<'JSON'
{ "appId": "br.nerael.esferas", "appName": "Jogo das Esferas", "webDir": "www", "backgroundColor": "#060418",
  "android": { "allowMixedContent": false, "webContentsDebuggingEnabled": false } }
JSON
npx cap add android >/dev/null
python3 "$RAIZ/android-app/ajustar_android.py" "$DEST/android" "$NUM" "$RAIZ/android-app/esferas.keystore"
echo "Projeto Android pronto em $DEST/android (versão 1.18.$NUM)"
