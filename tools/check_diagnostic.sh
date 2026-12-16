#!/bin/bash
set -euo pipefail
node airplay/test_frontend_lifecycle.js
python3 test/test_store_contract.py
mkdir -p dist/app .build/check-cn
MGU_OUT="$PWD/dist/app" python3 tools/build_store.py --app pllana_airplay --version 0.6.5 --source apps/pllana_airplay --release-package
mv dist/app/*.tgz dist/
app=pllana_airplay@0.6.5.tgz
receiver=pllana-airplay-receiver@0.6.4.tgz
echo "de49290f2117e9bb43f347962fde8479be936064684a0af8a909d672c1685621  dist/$receiver" | sha256sum -c -
python3 test/check_cn.py "dist/$app"
tar xzf "dist/$app" -C .build/check-cn
node test/cn_home.js .build/check-cn/javascript
node test/store_package_check.js .store "dist/$app" "dist/$receiver"
python3 tools/make_catalog.py --dist dist --app-version 0.6.5 --runtime-version 0.6.4 --tag v0.6.5
(cd dist && sha256sum "$app" catalog.json > SHA256SUMS)
