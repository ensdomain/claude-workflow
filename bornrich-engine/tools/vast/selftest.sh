#!/usr/bin/env bash
# On the GPU box: render 6 frames of Ch5 at 1440p with each GL backend and report which works and how fast.
set -uo pipefail
for gl in angle-egl angle vulkan swangle; do
  t0=$(date +%s.%N)
  if timeout 300 node scripts/render.mjs --id Ch5 --film selftest --name "gl_$gl" --quality 1 --scale 4/3 --outscale 4/3 --nocaps \
       --concurrency 6 --gl "$gl" --from 2880 --to 2885 >/tmp/st_$gl.log 2>&1; then
    echo "OK   $gl $(echo "$(date +%s.%N) - $t0" | bc 2>/dev/null || python3 -c "import time;print(round(time.time()-$t0,1))") s"
  else
    echo "FAIL $gl: $(grep -m1 -i 'error' /tmp/st_$gl.log | cut -c1-160)"
  fi
done
