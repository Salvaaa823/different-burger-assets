# Different Burger Assets

Repositorio donde se almacenan todas las imágenes optimizadas del proyecto.
Servido mediante GitHub Pages desde la carpeta `docs`.

## 🚀 Inicio Rápido

### 1. Instalar dependencias

```bash
npm install
```

**Nota para Windows:** Si `sharp` falla al instalar, ejecuta primero:
```bash
npm install --global --production windows-build-tools
```

### 2. Preparar el CSV

Coloca tu archivo CSV con las URLs de las imágenes en la raíz del proyecto con el nombre `wc-product-export.csv`.

Si tu CSV tiene otro nombre o ubicación, edita la constante `CSV_PATH` en `scripts/download-and-optimize.js`.

### 3. Ejecutar optimización

```bash
npm run optimize
```

Este script:
- Lee el CSV y detecta columnas con imágenes
- Descarga todas las imágenes desde las URLs
- Genera versiones optimizadas (JPG, WebP, AVIF)
- Organiza las imágenes en carpetas según categorías

### 4. Subir a GitHub

```bash
git add -A
git commit -m "feat: added optimized images for GitHub Pages"
git push origin main
```

### 5. Activar GitHub Pages

1. Ve a **Settings** → **Pages** en tu repositorio de GitHub
2. En **Source**, selecciona:
   - **Branch:** `main`
   - **Folder:** `/docs`
3. Guarda y espera 1-2 minutos

## 📁 Estructura

```
different-burger-assets/
├── docs/              # Carpeta servida por GitHub Pages
│   ├── products/      # Imágenes de productos
│   ├── carousel/      # Imágenes del carrusel
│   ├── home/          # Imágenes de la página principal
│   └── originals/     # Imágenes originales
├── scripts/
│   └── download-and-optimize.js
├── .gitignore
├── package.json
└── README.md
```

## 🌐 Consumir Imágenes

Una vez activado GitHub Pages, tus imágenes estarán disponibles en:

```
https://TU-USUARIO.github.io/different-burger-assets/products/imagen.jpg
https://TU-USUARIO.github.io/different-burger-assets/carousel/imagen.webp
https://TU-USUARIO.github.io/different-burger-assets/home/imagen.avif
```

### 📡 API de Imágenes (JSON)

El script genera automáticamente un archivo `images.json` con todas las URLs disponibles:

**Endpoint:** `https://TU-USUARIO.github.io/different-burger-assets/images.json`

Este JSON contiene:
- `images.jpg` - Array con todas las URLs JPG
- `images.webp` - Array con todas las URLs WebP  
- `images.avif` - Array con todas las URLs AVIF
- `images.originals` - Array con imágenes originales
- `byFolder` - Estructura organizada por carpetas

**Ejemplo de uso:**

```javascript
// Obtener todas las URLs de imágenes
fetch('https://TU-USUARIO.github.io/different-burger-assets/images.json')
  .then(res => res.json())
  .then(data => {
    console.log('Total JPG:', data.total.jpg);
    console.log('Total WebP:', data.total.webp);
    console.log('Total AVIF:', data.total.avif);
    
    // Usar una imagen específica
    const firstJpg = data.images.jpg[0];
    console.log('Primera imagen JPG:', firstJpg.url);
    
    // Filtrar por carpeta
    const productImages = data.images.jpg.filter(img => 
      img.path.startsWith('products/')
    );
  });
```

**Regenerar el índice manualmente:**

```bash
npm run generate-index
```

### Ejemplo de uso en HTML

```html
<picture>
  <source srcset="https://TU-USUARIO.github.io/different-burger-assets/products/burger.avif" type="image/avif">
  <source srcset="https://TU-USUARIO.github.io/different-burger-assets/products/burger.webp" type="image/webp">
  <img src="https://TU-USUARIO.github.io/different-burger-assets/products/burger.jpg" alt="Burger">
</picture>
```

### Ejemplo de uso en React/Next.js

```jsx
const imageUrl = 'https://TU-USUARIO.github.io/different-burger-assets/products/burger.jpg';

<img src={imageUrl} alt="Burger" />
```

## 📝 Notas

- Las imágenes se optimizan automáticamente a un máximo de 2000px de ancho
- Se generan 3 formatos: JPG (80% calidad), WebP (75% calidad), AVIF (60% calidad)
- El script evita descargar imágenes duplicadas
- Los nombres de archivo se sanitizan automáticamente (sin espacios, caracteres especiales, etc.)

## 🔧 Configuración

Puedes ajustar los parámetros de optimización editando `scripts/download-and-optimize.js`:

- **Calidad JPG:** Línea 139, `quality: 80`
- **Calidad WebP:** Línea 143, `quality: 75`
- **Calidad AVIF:** Línea 147, `quality: 60`
- **Ancho máximo:** Línea 136, `2000`

