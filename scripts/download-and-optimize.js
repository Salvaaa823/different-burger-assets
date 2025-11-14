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
  const records = parse(csvraw, { 
    columns: true, 
    skip_empty_lines: true,
    delimiter: ';',
    quote: '"',
    escape: '"',
    relax_quotes: true,
    relax_column_count: true,
    trim: true
  });

  if (records.length === 0) {
    console.error('No se encontraron registros en el CSV');
    process.exit(1);
  }

  const headers = Object.keys(records[0] || {});
  console.log('Total de columnas encontradas:', headers.length);
  console.log('Primeras 10 columnas:', headers.slice(0, 10));
  
  // Normalizar nombres de columnas para buscar imágenes (sin tildes, minúsculas)
  const normalizeHeader = (h) => h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const imageCols = headers.filter(h => {
    const normalized = normalizeHeader(h);
    return /image|img|attachment|imagenes|imagen|gallery/i.test(normalized);
  });

  console.log('Columnas de imagen detectadas:', imageCols);
  
  if (imageCols.length === 0) {
    console.error('No se encontraron columnas de imagen. Columnas disponibles:', headers);
    process.exit(1);
  }

  const downloaded = new Set();
  let totalProcessed = 0;
  let totalErrors = 0;

  console.log(`\nProcesando ${records.length} registros...\n`);

  for (let i = 0; i < records.length; i++) {
    const row = records[i];
    const folder = guessFolder(row);
    
    if (i < 3) {
      console.log(`Fila ${i + 1} - Carpeta: ${folder}`);
    }

    for (const col of imageCols) {
      const cell = (row[col] || '').trim();
      if (!cell) {
        if (i < 3) {
          console.log(`  Columna "${col}": vacía`);
        }
        continue;
      }
      
      if (i < 3) {
        console.log(`  Columna "${col}": ${cell.substring(0, 100)}...`);
      }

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
          
          // Guardar original
          fs.writeFileSync(path.join(outDir, `${base}${ext}`), buffer);

          // Obtener metadata
          const img = sharp(buffer);
          const metadata = await img.metadata();
          const maxWidth = Math.min(metadata.width || 2000, 2000);

          // JPG optimizado (nueva instancia)
          await sharp(buffer)
            .resize({ width: maxWidth })
            .jpeg({ quality: 80 })
            .toFile(path.join(outDir, `${base}.jpg`));

          // WebP (nueva instancia)
          await sharp(buffer)
            .resize({ width: maxWidth })
            .webp({ quality: 75 })
            .toFile(path.join(outDir, `${base}.webp`));

          // AVIF (nueva instancia)
          await sharp(buffer)
            .resize({ width: maxWidth })
            .avif({ quality: 60 })
            .toFile(path.join(outDir, `${base}.avif`));

          totalProcessed++;
          console.log(`  ✓ Procesado: ${base}`);

        } catch (err) {
          totalErrors++;
          console.error(`  ✗ Error con URL ${url}:`, err.message);
        }
      }
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('✔ Proceso completado');
  console.log(`  - Imágenes procesadas: ${totalProcessed}`);
  console.log(`  - Errores: ${totalErrors}`);
  console.log(`  - Archivos guardados en: ${OUT_ROOT}`);
  console.log('='.repeat(50));

  // Generar índice de imágenes
  console.log('\n📋 Generando índice de imágenes...');
  const { execSync } = require('child_process');
  try {
    execSync('node scripts/generate-images-index.js', { stdio: 'inherit' });
  } catch (err) {
    console.warn('No se pudo generar el índice automáticamente. Ejecuta manualmente:');
    console.log('  npm run generate-index');
  }
})();

