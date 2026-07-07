import { serve } from 'bun';
import { join, extname } from 'path';
import { readFileSync, existsSync } from 'fs';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml'
};

const port = process.env.PORT || 3000;
console.log(`Starting dev server on http://localhost:${port}`);

serve({
  port,
  fetch(req) {
    const url = new URL(req.url);
    let pathname = url.pathname;
    
    if (pathname === '/') {
      pathname = '/index.html';
    }
    
    let filePath = join(process.cwd(), 'dist', pathname);
    
    if (!existsSync(filePath)) {
      // Fallback to public directory for static assets not compiled
      const publicFilePath = join(process.cwd(), 'public', pathname);
      if (existsSync(publicFilePath)) {
        filePath = publicFilePath;
      }
    }

    if (existsSync(filePath)) {
      const ext = extname(filePath);
      const content = readFileSync(filePath);
      return new Response(content, {
        headers: { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' }
      });
    }
    
    return new Response('Not Found', { status: 404 });
  }
});
