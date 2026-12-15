#!/usr/bin/env bash
# On the rented GPU box (Ubuntu 22.04 + CUDA image): install Node, ffmpeg, Chrome's libraries, the npm packages and
# Remotion's headless browser. Run from the project folder: bash tools/vast/setup.sh
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl xz-utils ca-certificates ffmpeg python3 python3-numpy fonts-liberation >/dev/null
for p in libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 \
         libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2 libegl1 libgl1 libgles2 libvulkan1; do
  apt-get install -y -qq "$p" >/dev/null 2>&1 || echo "skip $p"
done
if ! command -v node >/dev/null || [ "$(node -v | cut -c2-3)" -lt 20 ]; then
  curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-x64.tar.xz | tar -xJ -C /opt
  ln -sf /opt/node-v22.12.0-linux-x64/bin/* /usr/local/bin/
fi
npm install --no-audit --no-fund --loglevel=error
npx remotion browser ensure >/dev/null
echo "setup ok: node $(node -v), $(ffmpeg -version | head -1 | cut -d' ' -f1-3), $(nproc) cpus"
nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
