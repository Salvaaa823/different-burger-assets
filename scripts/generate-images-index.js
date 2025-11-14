const fs = require('fs');
const path = require('path');

const DOCS_ROOT = path.join(__dirname, '..', 'docs');
const INDEX_FILE = path.join(DOCS_ROOT, 'images.json');
const INDEX_HTML = path.join(DOCS_ROOT, 'index.html');

// Configuración de GitHub Pages (ajusta esto con tu usuario/repo)
const GITHUB_USER = 'Salvaaa823'; // <---- AJUSTA ESTO
const GITHUB_REPO = 'different-burger-assets'; // <---- AJUSTA ESTO
const BASE_URL = `https://${GITHUB_USER}.github.io/${GITHUB_REPO}`;

function getAllImages(dir, basePath = '') {
  const images = {
    jpg: [],
    webp: [],
    avif: [],
    originals: []
  };

  const items = fs.readdirSync(dir, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    const relativePath = path.join(basePath, item.name).replace(/\\/g, '/');

    if (item.isDirectory()) {
      // Recursivamente buscar en subdirectorios
      const subImages = getAllImages(fullPath, relativePath);
      images.jpg.push(...subImages.jpg);
      images.webp.push(...subImages.webp);
      images.avif.push(...subImages.avif);
      images.originals.push(...subImages.originals);
    } else if (item.isFile()) {
      const ext = path.extname(item.name).toLowerCase();
      const url = `${BASE_URL}/${relativePath}`;
      const filename = item.name;

      if (ext === '.jpg' || ext === '.jpeg') {
        images.jpg.push({ url, filename, path: relativePath });
      } else if (ext === '.webp') {
        images.webp.push({ url, filename, path: relativePath });
      } else if (ext === '.avif') {
        images.avif.push({ url, filename, path: relativePath });
      } else if (['.png', '.gif', '.svg', '.bmp'].includes(ext)) {
        images.originals.push({ url, filename, path: relativePath });
      }
    }
  }

  return images;
}

function organizeByFolder(dir, basePath = '') {
  const structure = {};

  const items = fs.readdirSync(dir, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    const relativePath = path.join(basePath, item.name).replace(/\\/g, '/');

    if (item.isDirectory()) {
      structure[item.name] = organizeByFolder(fullPath, relativePath);
    } else {
      const ext = path.extname(item.name).toLowerCase();
      const url = `${BASE_URL}/${relativePath}`;
      
      if (!structure._files) {
        structure._files = [];
      }

      structure._files.push({
        filename: item.name,
        url,
        path: relativePath,
        format: ext.replace('.', '') || 'unknown',
        size: fs.statSync(fullPath).size
      });
    }
  }

  return structure;
}

(async () => {
  console.log('Generando índice de imágenes...');
  console.log('Carpeta base:', DOCS_ROOT);

  if (!fs.existsSync(DOCS_ROOT)) {
    console.error('La carpeta docs no existe');
    process.exit(1);
  }

  // Generar índice plano (todas las imágenes)
  const allImages = getAllImages(DOCS_ROOT);
  const totalImages = allImages.jpg.length + allImages.webp.length + allImages.avif.length + allImages.originals.length;

  const indexData = {
    generated: new Date().toISOString(),
    baseUrl: BASE_URL,
    total: {
      jpg: allImages.jpg.length,
      webp: allImages.webp.length,
      avif: allImages.avif.length,
      originals: allImages.originals.length,
      total: totalImages
    },
    images: allImages,
    byFolder: organizeByFolder(DOCS_ROOT)
  };

  // Guardar JSON
  fs.writeFileSync(INDEX_FILE, JSON.stringify(indexData, null, 2));
  console.log(`✓ Índice generado: ${INDEX_FILE}`);
  console.log(`  - JPG: ${allImages.jpg.length}`);
  console.log(`  - WebP: ${allImages.webp.length}`);
  console.log(`  - AVIF: ${allImages.avif.length}`);
  console.log(`  - Originales: ${allImages.originals.length}`);
  console.log(`  - Total: ${totalImages}`);

  // Crear HTML simple para servir el JSON
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Different Burger - Image Bucket API</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .header {
            background: white;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .endpoint {
            background: #2d3748;
            color: #68d391;
            padding: 15px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            margin: 10px 0;
            word-break: break-all;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .stat-number {
            font-size: 2em;
            font-weight: bold;
            color: #4299e1;
        }
        .stat-label {
            color: #718096;
            margin-top: 5px;
        }
        code {
            background: #edf2f7;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🍔 Different Burger - Image Bucket API</h1>
        <p>Repositorio de imágenes optimizadas servido mediante GitHub Pages</p>
        
        <h2>📡 Endpoints disponibles</h2>
        <div class="endpoint">GET ${BASE_URL}/images.json</div>
        <p>Devuelve un JSON con todas las URLs de imágenes disponibles</p>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">${allImages.jpg.length}</div>
                <div class="stat-label">Imágenes JPG</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${allImages.webp.length}</div>
                <div class="stat-label">Imágenes WebP</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${allImages.avif.length}</div>
                <div class="stat-label">Imágenes AVIF</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalImages}</div>
                <div class="stat-label">Total de imágenes</div>
            </div>
        </div>

        <h2>📖 Ejemplo de uso</h2>
        <pre><code>fetch('${BASE_URL}/images.json')
  .then(res => res.json())
  .then(data => {
    console.log('JPG:', data.images.jpg);
    console.log('WebP:', data.images.webp);
    console.log('AVIF:', data.images.avif);
  });</code></pre>

        <h2>📁 Estructura del JSON</h2>
        <ul>
            <li><code>images.jpg</code> - Array con todas las URLs JPG</li>
            <li><code>images.webp</code> - Array con todas las URLs WebP</li>
            <li><code>images.avif</code> - Array con todas las URLs AVIF</li>
            <li><code>images.originals</code> - Array con imágenes originales (PNG, GIF, etc.)</li>
            <li><code>byFolder</code> - Estructura organizada por carpetas</li>
        </ul>
    </div>
</body>
</html>`;

  fs.writeFileSync(INDEX_HTML, htmlContent);
  console.log(`✓ Página HTML generada: ${INDEX_HTML}`);

  console.log('\n✔ Índice de imágenes generado correctamente');
  console.log(`\n🌐 URLs disponibles:`);
  console.log(`   JSON: ${BASE_URL}/images.json`);
  console.log(`   HTML: ${BASE_URL}/index.html`);
})();

