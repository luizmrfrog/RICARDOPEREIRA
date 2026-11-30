#!/usr/bin/env bash
# Cria snapshot da versão em produção em archives/
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATE="$(date +%Y-%m-%d)"
DEST="$ROOT/archives/snapshot-$DATE"

if [[ -d "$DEST" ]]; then
  echo "Já existe: $DEST"
  exit 1
fi

mkdir -p "$DEST"
cp "$ROOT/index.html" "$DEST/"
cp -R "$ROOT/css" "$ROOT/js" "$ROOT/images" "$DEST/"
echo "Backup salvo em: $DEST"