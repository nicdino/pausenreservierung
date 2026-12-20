#!/bin/bash
# CaSa Mondo-Server auf dem Mac starten (Doppelklick). Erwartet den Ordner "tools" auf dem Schreibtisch.
# Druck-Brücke plus CaSa Hub für alle Handys im Mondo-WLAN, ganz ohne Internet.
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
clear
echo "CaSa Mondo-Server"
echo
if [ ! -f "$HOME/Desktop/tools/druckbruecke.js" ]; then
  echo "Der Ordner \"tools\" mit druckbruecke.js liegt nicht auf dem Schreibtisch."
  echo "Bitte Nico oder Robin Bescheid sagen."
  read -p "Enter zum Schließen"; exit 1
fi
cd "$HOME/Desktop/tools"
HOST=0.0.0.0 PORT2=80 node druckbruecke.js
echo
read -p "Der Mondo-Server ist aus. Enter zum Schließen."
