Perfecto — entonces te preparo todas las instrucciones y comandos adaptados a Windows, sin usar utilidades Unix como cat <<EOF, mkdir -p, etc.

Esto funcionará en:

PowerShell (recomendado)

Bash de Git for Windows (opcional)

CMD (si quieres, también vale)

A continuación tienes todo lo que necesitas para crear carpetas, archivos y scripts en Windows.

✅ 1) Abrir PowerShell en la carpeta donde quieras crear el repo

En Windows:

Ve a la carpeta donde quieres trabajar.

Clic derecho → Open PowerShell window here
(o “Abrir en Terminal”)

✅ 2) Crear la estructura de carpetas (versión Windows/PowerShell)
mkdir different-burger-assets
cd different-burger-assets

mkdir docs
mkdir docs\products
mkdir docs\carousel
mkdir docs\home
mkdir docs\originals

mkdir scripts

✅ 3) Inicializar proyecto Node + instalar dependencias
npm init -y

npm install csv-parse node-fetch@2 slugify
npm install --save-dev sharp


⚠️ IMPORTANTE: En Windows, Sharp requiere herramientas de compilación.
Si falla, instala esto una sola vez:

npm install --global --production windows-build-tools

✅ 4) Crear .gitignore (método PowerShell)
Set-Content -Path ".gitignore" -Value @"
node_modules
*.log
.DS_Store
"@

✅ 5) Crear el script download-and-optimize.js
Set-Content -Path "scripts\download-and-optimize.js" -Value @"
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const fetch = require('node-fetch');
const sharp = require('sharp');
const slugify = require('slugify');

// Cambia la ruta del CSV si lo tienes en otra carpeta:
const CSV_PATH = 'wc-product-export.csv'; // <---- AJUSTA ESTO

const OUT_ROOT = path.join(__dirname, '..', 'docs');

function sanitizeFilename(name) {
  return slugify(name || 'image', { lower: true, strict: true });
}

function guessFolder(row) {
  const catCandidates = Object.keys(row).filter(k => /cat|categoria|category/i.test(k));
  for (const k of catCandidates) {
    if (row[k]) {
      const first = row[k].split(/[,|>]/)[0].trim();
      return sanitizeFilename(first || 'products');
    }
  }
  return 'products';
}

(async () => {
  console.log('Leyendo CSV:', CSV_PATH);
  const csvraw = fs.readFileSync(CSV_PATH, 'utf8');
  const records = parse(csvraw, { columns: true, skip_empty_lines: true });

  const headers = Object.keys(records[0] || {});
  const imageCols = headers.filter(h => /image|img|attachment|imagenes|imagen|gallery/i.test(h));

  console.log('Columnas de imagen detectadas:', imageCols);

  const downloaded = new Set();

  for (const row of records) {
    const folder = guessFolder(row);

    for (const col of imageCols) {
      const cell = (row[col] || '').trim();
      if (!cell) continue;

      const urls = cell.split(/,\s*/).map(s => s.trim()).filter(Boolean);

      for (let url of urls) {
        try {
          if (!/^https?:\/\//i.test(url)) {
            if (url.startsWith('//')) url = 'https:' + url;
            else {
              console.warn('URL no válida:', url);
              continue;
            }
          }

          const ext = path.extname(new URL(url).pathname).split('?')[0] || '.jpg';
          const base = sanitizeFilename(path.basename(new URL(url).pathname, ext));

          const outDir = path.join(OUT_ROOT, folder);
          fs.mkdirSync(outDir, { recursive: true });

          if (downloaded.has(url)) continue;
          downloaded.add(url);

          console.log('Descargando:', url);
          const res = await fetch(url);
          if (!res.ok) {
            console.warn('Error de descarga:', url, res.status);
            continue;
          }

          const buffer = await res.buffer();
          const img = sharp(buffer);

          // Guardar original
          fs.writeFileSync(path.join(outDir, `${base}${ext}`), buffer);

          const metadata = await img.metadata();
          const maxWidth = Math.min(metadata.width || 2000, 2000);

          // JPG optimizado
          await img.resize({ width: maxWidth }).jpeg({ quality: 80 })
            .toFile(path.join(outDir, `${base}.jpg`));

          // WebP
          await img.resize({ width: maxWidth }).webp({ quality: 75 })
            .toFile(path.join(outDir, `${base}.webp`));

          // AVIF
          await img.resize({ width: maxWidth }).avif({ quality: 60 })
            .toFile(path.join(outDir, `${base}.avif`));

          console.log('Procesado:', base);

        } catch (err) {
          console.error('Error con URL', url, err.message);
        }
      }
    }
  }

  console.log('\n✔ Proceso completado. Archivos guardados en /docs.');
})();
"@

✅ 6) Crear un README (opcional)
Set-Content -Path "README.md" -Value @"
# Different Burger Assets (Windows)

Repositorio donde se almacenan todas las imágenes optimizadas del proyecto.
Servido mediante GitHub Pages desde la carpeta \`docs\`.

## Comandos

Ejecutar optimización:



npm run optimize


## Estructura

- docs/products
- docs/carousel
- docs/home
- scripts/download-and-optimize.js

## Activación

1. Sube todo el contenido a GitHub
2. Ve a Settings → Pages
3. Selecciona:
   - Branch: main
   - Folder: /docs
4. Espera 1 minuto: las imágenes estarán públicas.
"@

✅ 7) Añadir un script al package.json (rápido)

Ejecuta esto:

npm pkg set scripts.optimize="node scripts/download-and-optimize.js"


Ahora puedes simplemente correr:

npm run optimize

🚀 8) Flujo final desde Windows
📌 Paso 1 — Copia tu CSV al repo

Ejemplo:

different-burger-assets/
  wc-product-export.csv

📌 Paso 2 — Ejecuta el script en Windows
npm run optimize

📌 Paso 3 — Subir a GitHub
git add -A
git commit -m "feat: added optimized images for GitHub Pages"
git push origin main

📌 Paso 4 — Activar GitHub Pages

Settings → Pages → Source: main / docs

🎉 Listo

Ya tienes un bucket estático gratuito, rápido y compatible con Vercel.