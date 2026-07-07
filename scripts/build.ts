import { createClient } from '@sanity/client';
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'fs';
import { join } from 'path';
import * as sass from 'sass';

// Initialize Sanity Client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'your-project-id',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2023-05-03',
  useCdn: false, // build time
});

const GROQ_QUERY = `
  *[_type == "project"] | order(group asc, orderRank asc) {
    title,
    "slug": slug.current,
    summary,
    "category": category->name,
    links
  }
`;

function parseMediaUrl(url: string): string {
  if (!url) return '';
  
  // Normalize YouTube URLs to embed
  const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return `<iframe class="project-card__video" src="https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&loop=1&playlist=${ytMatch[1]}" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  }

  // Normalize Vimeo URLs to embed
  const vimeoMatch = url.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return `<iframe class="project-card__video" src="https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&loop=1&muted=1&background=1" frameborder="0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  }

  // Video extensions
  if (url.match(/\.(mp4|webm|ogg)$/i)) {
    return `<video src="${url}" autoplay loop muted playsinline class="project-card__video"></video>`;
  }

  // Assume image otherwise
  return `<img src="${url}" alt="Project Media" class="project-card__image" loading="lazy" />`;
}

async function build() {
  console.log('Starting build...');
  
  const distDir = join(process.cwd(), 'dist');
  if (!existsSync(distDir)) {
    mkdirSync(distDir, { recursive: true });
  }

  // 1. Compile SCSS
  console.log('Compiling SCSS...');
  const cssResult = sass.compile(join(process.cwd(), 'src', 'sass', 'main.scss'), {
    style: 'compressed',
    loadPaths: [join(process.cwd(), 'src', 'sass')]
  });
  
  const cssDir = join(distDir, 'css');
  if (!existsSync(cssDir)) mkdirSync(cssDir, { recursive: true });
  writeFileSync(join(cssDir, 'styles.min.css'), cssResult.css);
  
  // 2. Copy Public Assets and JS
  console.log('Copying assets...');
  const publicDir = join(process.cwd(), 'public');
  if (existsSync(publicDir)) {
    cpSync(publicDir, distDir, { recursive: true });
  }
  
  const jsDir = join(distDir, 'js');
  if (!existsSync(jsDir)) mkdirSync(jsDir, { recursive: true });
  cpSync(join(process.cwd(), 'src', 'js'), jsDir, { recursive: true });

  // 3. Fetch Sanity Data
  console.log('Fetching data from Sanity...');
  let projects = [];
  try {
    if (client.config().projectId !== 'your-project-id') {
      projects = await client.fetch(GROQ_QUERY);
    } else {
      console.warn('Using mock data since SANITY_PROJECT_ID is your-project-id');
      projects = [
        { title: 'Project 1', slug: 'project-1', summary: 'A great project.', category: 'Web', links: { demo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' } },
        { title: 'Project 2', slug: 'project-2', summary: 'Another one.', category: 'App', links: { demo: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' } }
      ];
    }
  } catch(e) {
    console.error('Error fetching from Sanity:', e);
  }

  // Generate Projects HTML
  let projectsHtml = '';
  if (projects.length > 0) {
    projectsHtml = `<div class="projects-grid">`;
    projects.forEach(p => {
      let mediaHtml = '';
      if (p.links && p.links.demo) {
        const mediaElement = parseMediaUrl(p.links.demo);
        if (mediaElement) {
          mediaHtml = `<div class="project-card__media">${mediaElement}</div>`;
        }
      }

      // Filter out demo from links so it doesn't show in the 'Visit' button area (optional, but cleaner)
      let externalLinksHtml = '';
      if (p.links) {
        const externalLinks = Object.entries(p.links)
          .filter(([key, val]) => val && key !== 'demo' && key !== '_type')
          .map(([key, val]) => `<a href="${val}" target="_blank" rel="noopener noreferrer">${key === 'repo' ? 'Repository' : 'Live URL'} <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h10v10M7 17L17 7"/></svg></a>`);
        externalLinksHtml = externalLinks.join('');
      }

      projectsHtml += `
        <article class="project-card">
          ${mediaHtml}
          <div class="project-card__content">
            <div class="project-card__category">${p.category || 'Category'}</div>
            <h3 class="project-card__title">${p.title}</h3>
            <p class="project-card__summary">${p.summary || ''}</p>
            <div class="project-card__links">
              ${externalLinksHtml}
            </div>
          </div>
        </article>
      `;
    });
    projectsHtml += `</div>`;
  } else {
    projectsHtml = '<p>No projects found.</p>';
  }

  // 4. Read HTML Template and Inject Data
  console.log('Generating HTML...');
  let htmlTemplate = readFileSync(join(process.cwd(), 'src', 'templates', 'index.html'), 'utf-8');
  
  htmlTemplate = htmlTemplate.replace('<!-- {{PROJECTS}} -->', projectsHtml);
  
  writeFileSync(join(distDir, 'index.html'), htmlTemplate);
  
  console.log('Build completed successfully.');
}

build().catch(console.error);
