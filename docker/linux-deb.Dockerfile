# Bookworm, not the Alpine CI image: electron-builder's deb target needs glibc.
FROM node:22-bookworm

ENV DEBIAN_FRONTEND=noninteractive \
    NPM_CONFIG_REGISTRY=https://registry.npmmirror.com \
    ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ \
    ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/ \
    CARGO_BUILD_JOBS=1 \
    CARGO_PROFILE_RELEASE_LTO=thin \
    CARGO_PROFILE_RELEASE_CODEGEN_UNITS=8 \
    CARGO_REGISTRIES_CRATES_IO_PROTOCOL=sparse \
    PATH="/root/.cargo/bin:${PATH}"

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential pkg-config python3 curl ca-certificates xz-utils git \
        fakeroot dpkg \
        libgtk-3-0 libnotify4 libnss3 libxss1 libasound2 libxtst6 libsecret-1-0 \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm@12.8.1 \
    && curl --proto '=https' --tlsv1.2 -fsSL https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable \
    && rustc --version \
    && pnpm -v

WORKDIR /src
COPY . .

RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    --mount=type=cache,target=/root/.cargo/registry \
    --mount=type=cache,target=/root/.cargo/git \
    --mount=type=cache,target=/root/.cache/electron \
    --mount=type=cache,target=/root/.cache/electron-builder \
    node scripts/check-one-pi-identity.mjs \
    && pnpm install --frozen-lockfile \
    && node -e "const p=require('path');const {execFileSync}=require('child_process');const d=p.dirname(require.resolve('electron/package.json',{paths:['/src/apps/desktop']}));execFileSync(process.execPath,[p.join(d,'install.js')],{stdio:'inherit'})" \
    && cargo build --release --locked -p host-core \
    && pnpm --filter "@pi-desktop/desktop^..." --fail-if-no-match build \
    && pnpm --filter @pi-desktop/desktop run bundle:runtime \
    && pnpm --filter @pi-desktop/desktop exec electron-vite build \
    && pnpm --filter @pi-desktop/desktop exec electron-builder -- --linux deb --x64 --publish never \
    && mkdir -p /out \
    && cp apps/desktop/release/one-pi_*_amd64.deb /out/ \
    && dpkg-deb -c /out/one-pi_*_amd64.deb > /out/contents.txt \
    && dpkg-deb -f /out/one-pi_*_amd64.deb Package Version > /out/control.txt \
    && grep -F '/opt/One-Pi/' /out/contents.txt >/dev/null \
    && grep -F '/usr/share/applications/one-pi.desktop' /out/contents.txt >/dev/null \
    && if grep -E '/opt/PI-Desktop/|/usr/share/applications/pi-desktop\.desktop' /out/contents.txt >/dev/null; then \
         echo 'deb still collides with the installed PI-Desktop paths'; \
         exit 1; \
       fi \
    && ls -l /out/one-pi_*_amd64.deb
