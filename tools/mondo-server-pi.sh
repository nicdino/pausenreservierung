#!/bin/bash
# Raspberry Pi als Mondo-Server (läuft immer, startet von selbst). Einmal mit Internet ausführen:
#   curl -fsSL https://raw.githubusercontent.com/nicdino/pausenreservierung/main/tools/mondo-server-pi.sh | bash
# Danach: Pi per Netzwerkkabel an den Mondo-Router, feste Adresse 192.168.0.10 (siehe docs/orderman.md).
set -e
sudo apt-get update
sudo apt-get install -y nodejs git
DIR="$HOME/pausenreservierung"
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull --ff-only; else git clone --depth 1 https://github.com/nicdino/pausenreservierung.git "$DIR"; fi
NODE="$(command -v node)"
sudo tee /etc/systemd/system/casa-mondo.service >/dev/null <<UNIT
[Unit]
Description=CaSa Mondo-Server (Druck-Brücke und CaSa Hub ohne Internet)
After=network-online.target
Wants=network-online.target

[Service]
User=$USER
WorkingDirectory=$DIR/tools
Environment=HOST=0.0.0.0
Environment=PORT2=80
Environment=DATA=$HOME/casa-daten.json
ExecStartPre=-/usr/bin/timeout 20 /usr/bin/git -C $DIR pull --ff-only
ExecStart=$NODE $DIR/tools/druckbruecke.js
AmbientCapabilities=CAP_NET_BIND_SERVICE
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now casa-mondo
echo
echo "Fertig. Der Mondo-Server läuft und startet bei jedem Einschalten von selbst."
hostname -I | tr ' ' '\n' | grep -E '^[0-9]' | sed 's#^#Handys öffnen: http://#'
