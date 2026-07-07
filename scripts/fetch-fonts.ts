import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

async function fetchFonts() {
  const cssUrl = "https://api.fontshare.com/v2/css?f[]=supreme@300,400,500,700&f[]=chubbo@300,400,500,700&display=swap";
  
  console.log('Fetching CSS...');
  const response = await fetch(cssUrl);
  let cssText = await response.text();
  
  if (cssText.includes('Internal Server Error') || cssText.includes('errors')) {
     console.error('Error fetching css:', cssText);
     return;
  }
  
  const fontsDir = join(process.cwd(), 'public', 'fonts');
  if (!existsSync(fontsDir)) {
    mkdirSync(fontsDir, { recursive: true });
  }
  
  // Extract all URL links in the css
  const urlRegex = /url\((['"]?)(\/\/[^'")]+\.(woff2|woff))\1\)/g;
  let match;
  
  let i = 0;
  while ((match = urlRegex.exec(cssText)) !== null) {
    const fontUrl = match[2];
    const ext = match[3];
    const fileName = `font-${i}.${ext}`;
    const localPath = join(fontsDir, fileName);
    
    console.log(`Downloading https:${fontUrl} to ${fileName}...`);
    const fontRes = await fetch(`https:${fontUrl}`);
    const buffer = await fontRes.arrayBuffer();
    writeFileSync(localPath, Buffer.from(buffer));
    
    // Replace URL in CSS
    cssText = cssText.replace(fontUrl, `../fonts/${fileName}`);
    i++;
  }
  
  writeFileSync(join(process.cwd(), 'src', 'sass', '_fonts.scss'), cssText);
  console.log('Done.');
}

fetchFonts().catch(console.error);
