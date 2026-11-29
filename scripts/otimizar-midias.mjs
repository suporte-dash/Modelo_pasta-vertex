import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const INPUT_DIR = path.join(ROOT_DIR, 'entrega-design');
const OUTPUT_IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// Extensões de imagem suportadas
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg']);
// Arquivos a ignorar
const IGNORE_FILES = new Set(['LEIA-ME.txt', 'rascunho.html', '.DS_Store', 'Thumbs.db']);

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

async function getAllFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await getAllFiles(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

/**
 * Gera um arquivo .ico básico embutindo o PNG de 48x48
 */
function createIcoFromPng(pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reservado
  header.writeUInt16LE(1, 2); // Tipo 1 = ICO
  header.writeUInt16LE(1, 4); // 1 imagem

  const dirEntry = Buffer.alloc(16);
  dirEntry.writeUInt8(48, 0); // Largura: 48px
  dirEntry.writeUInt8(48, 1); // Altura: 48px
  dirEntry.writeUInt8(0, 2);  // Cores (0 = sem paleta)
  dirEntry.writeUInt8(0, 3);  // Reservado
  dirEntry.writeUInt16LE(1, 4);  // Planos de cor
  dirEntry.writeUInt16LE(32, 6); // Bits por pixel
  dirEntry.writeUInt32LE(pngBuffer.length, 8); // Tamanho em bytes
  dirEntry.writeUInt32LE(22, 12); // Offset dos dados (6 + 16 = 22)

  return Buffer.concat([header, dirEntry, pngBuffer]);
}

async function main() {
  console.log('\n🚀 [web-media-standard] Iniciando otimização inteligente de mídias...\n');

  if (!fs.existsSync(INPUT_DIR)) {
    console.error(`❌ Pasta de entrada não encontrada: ${INPUT_DIR}`);
    process.exit(1);
  }

  // Garante que os diretórios de saída existam
  await fs.promises.mkdir(OUTPUT_IMAGES_DIR, { recursive: true });

  const allFiles = await getAllFiles(INPUT_DIR);
  const mediaFiles = allFiles.filter((filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const basename = path.basename(filePath);
    return IMAGE_EXTENSIONS.has(ext) && !IGNORE_FILES.has(basename);
  });

  if (mediaFiles.length === 0) {
    console.log(`ℹ️ Nenhuma imagem bruta encontrada em ${INPUT_DIR}`);
    console.log(`   (Adicione imagens em entrega-design/ para processar)\n`);
    return;
  }

  let totalOriginalSize = 0;
  let totalOptimizedSize = 0;
  let processedCount = 0;
  let faviconSource = null;

  for (const filePath of mediaFiles) {
    const ext = path.extname(filePath).toLowerCase();
    const rawBasename = path.basename(filePath, ext);
    const safeBasename = rawBasename.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const originalStats = await fs.promises.stat(filePath);
    totalOriginalSize += originalStats.size;

    // Detecta potencial fonte de favicon
    if (safeBasename.includes('favicon') || safeBasename.includes('logo')) {
      if (!faviconSource || safeBasename.includes('favicon')) {
        faviconSource = filePath;
      }
    }

    // 1. CASO SVG: Preserva vetor intacto (nitidez infinita)
    if (ext === '.svg') {
      const destPath = path.join(OUTPUT_IMAGES_DIR, `${safeBasename}.svg`);
      await fs.promises.copyFile(filePath, destPath);
      const newStats = await fs.promises.stat(destPath);
      totalOptimizedSize += newStats.size;
      processedCount++;
      console.log(`  ✓ [SVG Vetor]   ${path.basename(filePath)} → images/${safeBasename}.svg (${formatBytes(newStats.size)})`);
      continue;
    }

    // 2. CASO BITMAP: Otimiza para WebP
    try {
      const destPath = path.join(OUTPUT_IMAGES_DIR, `${safeBasename}.webp`);
      const image = sharp(filePath);
      const metadata = await image.metadata();

      let pipeline = image;

      // Redimensionamento inteligente conforme finalidade
      const isHero = safeBasename.includes('hero') || safeBasename.includes('banner') || safeBasename.includes('capa');
      const isCard = safeBasename.includes('card') || safeBasename.includes('moto') || safeBasename.includes('thumb') || safeBasename.includes('produto');

      if (isHero && metadata.width && metadata.width > 1280) {
        pipeline = pipeline.resize({ width: 1280, withoutEnlargement: true });
      } else if (isCard && metadata.width && metadata.width > 800) {
        pipeline = pipeline.resize({ width: 800, withoutEnlargement: true });
      } else if (metadata.width && metadata.width > 1920) {
        pipeline = pipeline.resize({ width: 1920, withoutEnlargement: true });
      }

      // Converte para WebP com qualidade 82 e esforço 6 (excelente compressão com fidelidade visual)
      await pipeline
        .webp({
          quality: 82,
          effort: 6,
          alphaQuality: 85,
        })
        .toFile(destPath);

      const newStats = await fs.promises.stat(destPath);
      totalOptimizedSize += newStats.size;
      processedCount++;

      const economia = (((originalStats.size - newStats.size) / originalStats.size) * 100).toFixed(0);
      console.log(`  ✓ [WebP 82%]   ${path.basename(filePath)} (${formatBytes(originalStats.size)}) → images/${safeBasename}.webp (${formatBytes(newStats.size)}) [-${economia}%]`);
    } catch (err) {
      console.error(`  ⚠️ Falha ao converter ${path.basename(filePath)}:`, err.message);
    }
  }

  // 3. GERAÇÃO AUTOMÁTICA DO KIT DE FAVICONS
  if (faviconSource) {
    console.log(`\n🎨 Gerando Kit Canônico de Favicons a partir de: ${path.basename(faviconSource)}...`);
    try {
      const sourceExt = path.extname(faviconSource).toLowerCase();
      
      // Favicon PNG 48x48 (Googlebot-Image guideline)
      const png48Path = path.join(PUBLIC_DIR, 'favicon-48.png');
      const png48Buffer = await sharp(faviconSource)
        .resize(48, 48, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      await fs.promises.writeFile(png48Path, png48Buffer);
      console.log(`  ✓ favicon-48.png (Googlebot 48x48) gerado em public/`);

      // Favicon WebP 48x48 (Abas modernas)
      const webpFaviconPath = path.join(PUBLIC_DIR, 'favicon.webp');
      await sharp(faviconSource)
        .resize(48, 48, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 90 })
        .toFile(webpFaviconPath);
      console.log(`  ✓ favicon.webp (Navegadores modernos) gerado em public/`);

      // Favicon.ico universal na raiz de public/
      const icoPath = path.join(PUBLIC_DIR, 'favicon.ico');
      const icoBuffer = createIcoFromPng(png48Buffer);
      await fs.promises.writeFile(icoPath, icoBuffer);
      console.log(`  ✓ favicon.ico (Compatibilidade universal) gerado em public/`);

      if (sourceExt === '.svg') {
        const svgFaviconPath = path.join(PUBLIC_DIR, 'favicon.svg');
        await fs.promises.copyFile(faviconSource, svgFaviconPath);
        console.log(`  ✓ favicon.svg copiado para public/`);
      }
    } catch (err) {
      console.error(`  ⚠️ Falha ao gerar kit de favicons:`, err.message);
    }
  }

  const totalSaved = totalOriginalSize - totalOptimizedSize;
  const pctSaved = totalOriginalSize > 0 ? ((totalSaved / totalOriginalSize) * 100).toFixed(1) : 0;

  console.log('\n======================================================');
  console.log(`✅ OTIMIZAÇÃO CONCLUÍDA: ${processedCount} arquivo(s) processado(s)`);
  console.log(`📦 Tamanho Original:  ${formatBytes(totalOriginalSize)}`);
  console.log(`⚡ Tamanho Otimizado: ${formatBytes(totalOptimizedSize)}`);
  console.log(`🎉 Economia Total:     ${formatBytes(totalSaved)} (-${pctSaved}%)`);
  console.log('======================================================\n');
}

main().catch((err) => {
  console.error('Erro fatal durante a otimização de mídias:', err);
  process.exit(1);
});
