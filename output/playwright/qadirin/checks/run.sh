set -e
D=output/playwright/qadirin/checks
export NODE_PATH=${NODE_PATH:-/tmp/qa-q/node_modules}
curl -fsS http://localhost:4414/ >/dev/null
fail=0
# Independent checks run together, one log each.
batch() {
  local pids=() names=() i
  while [ $# -gt 0 ]; do
    node $D/$2 >$D/$1.log 2>&1 & pids+=($!); names+=($1); shift 2
  done
  for i in "${!pids[@]}"; do wait ${pids[$i]} || { echo "FAILED ${names[$i]}"; fail=1; }; done
}
batch all "qa.cjs all" journey journey.cjs mobile mobile.cjs
batch axe "qa.cjs axe" zoom "qa.cjs zoom" offline offline.cjs retry retry.cjs rtl rtl.cjs
python3 $D/gallery.py
# Alone, so that other browsers do not distort the timings.
batch perf perf.cjs
exit $fail
