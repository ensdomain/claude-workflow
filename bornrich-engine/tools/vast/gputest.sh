#!/usr/bin/env bash
# Try the GPU with the full Chrome for Testing build (GPU-capable) and an NVIDIA Vulkan ICD file.
set -uo pipefail
mkdir -p /usr/share/vulkan/icd.d
[ -f /usr/share/vulkan/icd.d/nvidia_icd.json ] || echo '{"file_format_version":"1.0.0","ICD":{"library_path":"libGLX_nvidia.so.0","api_version":"1.3.0"}}' > /usr/share/vulkan/icd.d/nvidia_icd.json
npx remotion browser ensure --chrome-mode=chrome-for-testing >/dev/null 2>&1 || true
for gl in angle-egl vulkan angle egl; do
  t0=$(date +%s)
  if timeout 240 node scripts/render.mjs --id Ch5 --film selftest --name "cft_$gl" --quality 1 --scale 4/3 --outscale 4/3 --nocaps \
       --concurrency 6 --gl "$gl" --chrome-mode chrome-for-testing --from 2880 --to 2885 >/tmp/cft_$gl.log 2>&1; then
    echo "OK   $gl $(( $(date +%s)-t0 )) s"
  else
    echo "FAIL $gl: $(grep -m1 -iE 'error|fail' /tmp/cft_$gl.log | cut -c1-200)"
  fi
done
