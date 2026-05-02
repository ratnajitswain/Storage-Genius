# Storage Genius

Workspace root. Two sibling projects:

```
StorageGenius-Tauri/
├── storage-genius-tauri/   # Tauri desktop app (Rust + React)
│   └── src-tauri/target/release/bundle/   # built installers land here
└── landing/                # Next.js marketing + download site
    └── public/downloads/   # staged installers served to users
```

## Build the desktop app

```sh
cd storage-genius-tauri
npm run tauri build
```

Outputs:
- `src-tauri/target/release/storage-genius.exe` — raw executable (~5 MB)
- `src-tauri/target/release/bundle/nsis/StorageGenius_*-setup.exe` — recommended installer (~1.8 MB)
- `src-tauri/target/release/bundle/msi/StorageGenius_*.msi` — MSI installer (~2.5 MB)

## Run the landing site

```sh
cd landing
npm run dev      # http://localhost:3000
npm run build    # static prod build
```

Replace `landing/public/downloads/StorageGenius-setup.exe` whenever you cut a new desktop release. Update the `VERSION` constant in `landing/src/app/page.tsx` to match.

## Logo source

Vector and raster source live in `storage-genius-tauri/src-tauri/icons/`:
- `logo.svg` — canonical vector
- `source.png` — 1024×1024 raster used by `npx tauri icon` to regenerate every platform size
- `scripts/generate-logo.ps1` — PowerShell script that regenerates `source.png`
