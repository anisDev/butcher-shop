#!/usr/bin/env bash
# Déploie un commit de server sur Render, puis attend que cette version réponde.
set -euo pipefail

: "${RENDER_DEPLOY_HOOK_URL:?Secret GitHub absent}"
: "${SERVER_URL:?Variable GitHub absente}"
: "${COMMIT:?Commit absent}"
attempts=${ATTEMPTS:-90}
delay=${DELAY_SECONDS:-10}

# L'adresse contient une clé : ne jamais l'afficher, même en cas d'erreur.
status=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 30 --request POST "${RENDER_DEPLOY_HOOK_URL}&ref=${COMMIT}") || true
if [[ $status != 200 && $status != 202 ]]; then
  echo "::error::Render a refusé le déploiement (réponse ${status})."
  exit 1
fi
echo "Déploiement demandé pour ${COMMIT}."

for ((i = 1; i <= attempts; i++)); do
  version=$(curl --silent --fail --max-time 30 "${SERVER_URL}/health" | jq --raw-output '.version // empty' 2>/dev/null) || true
  if [[ $version == "$COMMIT" ]]; then
    echo "La nouvelle version répond."
    exit 0
  fi
  sleep "$delay"
done

echo "::error::La nouvelle version ne répond pas. L'ancienne reste en ligne. Vérifier les migrations et les journaux de Render."
exit 1
