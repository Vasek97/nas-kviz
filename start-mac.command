#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo "Nejdřív nainstaluj Node.js z https://nodejs.org (verze LTS)."; read -n1; exit 1; fi
(sleep 1; open http://localhost:3000) &
node server.js
