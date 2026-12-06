const fs = require('fs');
const path = require('path');

const DOMAIN = 'https://pdfmelt.dev';
const langs = ['en', 'es', 'fr', 'de', 'pt', 'ja'];

const baseHtml = fs.readFileSync('./index.html', 'utf-8');
let sitemapUrls = [];

langs.forEach((lang) => {
  const isDefault = lang === 'en';
  const folder = isDefault ? './' : `./${lang}`;
  
  if (!isDefault && !fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }

  const pageUrl = isDefault ? `${DOMAIN}/` : `${DOMAIN}/${lang}/`;
  sitemapUrls.push(`  <url><loc>${pageUrl}</loc><lastmod>${new Date().toISOString().split('T')[0]}</lastmod><priority>${isDefault ? '1.0' : '0.8'}</priority></url>`);

  let customHtml = baseHtml;

  // 1. Cambiar el atributo lang del HTML
  customHtml = customHtml.replace(/<html lang="[^"]*">/i, `<html lang="${lang}">`);

  // 2. Cambiar canonical y og:url
  customHtml = customHtml.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${pageUrl}">`);
  customHtml = customHtml.replace(/<meta property="og:url" content="[^"]*">/i, `<meta property="og:url" content="${pageUrl}">`);

  // 3. Traducir el título y descripción estática del <head> según el idioma para que Googlebot lo lea de inmediato
  if (lang === 'es') {
    customHtml = customHtml.replace(/<title>.*?<\/title>/i, `<title>PDFMelt - Tus archivos nunca salen de tu dispositivo | Herramienta PDF privada</title>`);
    customHtml = customHtml.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="Comprime, divide y une tus PDF en segundos directamente desde tu teléfono, sin internet y con privacidad total.">`);
  } else if (lang === 'fr') {
    customHtml = customHtml.replace(/<title>.*?<\/title>/i, `<title>PDFMelt - Vos fichiers ne quittent jamais votre appareil | Outil PDF local et privé</title>`);
    customHtml = customHtml.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="Compressez, divisez et fusionnez vos PDF directement sur votre téléphone, hors ligne et en toute confidentialité.">`);
  } else if (lang === 'de') {
    customHtml = customHtml.replace(/<title>.*?<\/title>/i, `<title>PDFMelt - Ihre Dateien verlassen niemals Ihr Gerät | Privates lokales PDF-Tool</title>`);
    customHtml = customHtml.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="Komprimieren, teilen und verbinden Sie PDFs direkt auf Ihrem Smartphone – komplett offline, privat und schnell.">`);
  } else if (lang === 'pt') {
    customHtml = customHtml.replace(/<title>.*?<\/title>/i, `<title>PDFMelt - Seus arquivos nunca saem do seu dispositivo | Ferramenta PDF privada</title>`);
    customHtml = customHtml.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="Comprima, divide e junte PDFs direto no seu celular — 100% offline, privado e rápido.">`);
  } else if (lang === 'ja') {
    customHtml = customHtml.replace(/<title>.*?<\/title>/i, `<title>PDFMelt - ファイルは端末から一切外に出ません | プライベートPDFツール</title>`);
    customHtml = customHtml.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="スマホ上でPDFを圧縮・分割・結合。完全オフラインで安全かつ高速に処理します。">`);
  }

  // 4. Forzar el idioma en el script del cliente reemplazando la lógica del navegador por el idioma fijo de la carpeta
  const browserDetectionBlock = `            const rawBrowserLang = (navigator.language || navigator.userLanguage || "en").toLowerCase();\n            const browserLang = rawBrowserLang.split("-")[0];\n            applyLanguage(browserLang);`;
  
  const forcedLanguageBlock = `            // Idioma forzado estáticamente para SEO\n            applyLanguage("${lang}");`;

  if (customHtml.includes(browserDetectionBlock)) {
    customHtml = customHtml.replace(browserDetectionBlock, forcedLanguageBlock);
  } else {
    // Plan B si el bloque tiene espacios o saltos de línea diferentes
    customHtml = customHtml.replace(/applyLanguage\(browserLang\);/i, `applyLanguage("${lang}");`);
  }

  // 5. Añadir hreflangs en el head para conectar los idiomas ante Google
  const hreflangTags = langs.map(l => {
    const lUrl = l === 'en' ? `${DOMAIN}/` : `${DOMAIN}/${l}/`;
    return `    <link rel="alternate" hreflang="${l}" href="${lUrl}">`;
  }).join('\n');

  customHtml = customHtml.replace(/<\/head>/i, `${hreflangTags}\n</head>`);

  // Guardar archivo
  const outputPath = isDefault ? './index.html' : path.join(folder, 'index.html');
  fs.writeFileSync(outputPath, customHtml);
  console.log(`✓ Generado correctamente: ${outputPath} (${lang.toUpperCase()})`);
});

/* Generar sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('\n')}
</urlset>`;

fs.writeFileSync('./sitemap.xml', sitemap); */
console.log(`\n¡Sitemap.xml actualizado con éxito para los ${langs.length} idiomas!`);