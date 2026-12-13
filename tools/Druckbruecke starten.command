#!/bin/bash
# CaSa Druck-Brücke auf dem Mac starten (Doppelklick). Erwartet den Ordner "tools" auf dem Schreibtisch.
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
clear
echo "CaSa Druck-Brücke"
echo
if [ ! -f "$HOME/Desktop/tools/druckbruecke.js" ]; then
  echo "Der Ordner \"tools\" mit druckbruecke.js liegt nicht auf dem Schreibtisch."
  echo "Bitte Nico oder Robin Bescheid sagen."
  read -p "Enter zum Schließen"; exit 1
fi
cd "$HOME/Desktop/tools"
node druckbruecke.js
echo
read -p "Die Druck-Brücke ist aus. Enter zum Schließen."
