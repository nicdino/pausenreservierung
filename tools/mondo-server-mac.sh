#!/bin/bash
# Einmal im Terminal ausführen (mit Internet), richtet den Mondo-Server auf dem Mac ein oder bringt ihn auf den neuesten Stand:
#   curl -fsSL https://raw.githubusercontent.com/nicdino/pausenreservierung/main/tools/mondo-server-mac.sh | bash
set -e
R="https://raw.githubusercontent.com/nicdino/pausenreservierung/main/tools"
mkdir -p "$HOME/Desktop/tools"
curl -fsSL "$R/druckbruecke.js" -o "$HOME/Desktop/tools/druckbruecke.js"
curl -fsSL "$R/Mondo-Server%20starten.command" -o "$HOME/Desktop/Mondo-Server starten.command"
curl -fsSL "$R/Druckbruecke%20starten.command" -o "$HOME/Desktop/tools/Druckbruecke starten.command"
chmod +x "$HOME/Desktop/Mondo-Server starten.command" "$HOME/Desktop/tools/Druckbruecke starten.command"
echo
echo "Fertig. Auf dem Schreibtisch liegt jetzt „Mondo-Server starten“."
if ! command -v node >/dev/null 2>&1 && [ ! -x /usr/local/bin/node ] && [ ! -x /opt/homebrew/bin/node ]; then
  echo "Achtung: Node fehlt noch. Von nodejs.org die LTS-Version (.pkg) installieren."
fi
