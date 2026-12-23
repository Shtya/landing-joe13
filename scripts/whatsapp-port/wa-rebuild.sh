#!/bin/sh
# Rebuilds the converted backend (wa-out) and the test copy's lib/whatsapp.
set -e
S="$(dirname "$0")"; cd "$S"
rm -rf wa-out
node wa-convert.cjs E:/.env/Me/So7baFit/backend "$PWD/wa-out" "$PWD/wa-backend-files.txt" "$PWD/wa-hand/overlay" > conv-report.txt 2>&1
node -e 'const t=require("fs").readFileSync("conv-report.txt","utf8");const r=JSON.parse(t.slice(t.indexOf("{")));console.log("files",r.files,"routes",r.routes,"missing",r.missingImports.length,"unknown",Object.keys(r.unknownDecorators).length)'
node wa-patch.cjs wa-out | grep -c patched
node wa-module-extra.cjs
rm -rf wa-test/lib/whatsapp; mkdir -p wa-test/lib/whatsapp
cp -r wa-out/. wa-test/lib/whatsapp/
cp -r wa-hand/joe13 wa-hand/runtime wa-hand/index.js wa-hand/module.js wa-test/lib/whatsapp/
printf '{\n  "type": "module"\n}\n' > wa-test/lib/whatsapp/package.json
