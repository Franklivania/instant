import { createClient } from '@sanity/client';
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'fs';
import { join } from 'path';
import * as sass from 'sass';

// Initialize Sanity Client
// We assume there's a projectId and dataset configured. For now we use the placeholder from sanity.config.ts
// In a real environment, you'd pull from process.env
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
  
  // 2. Copy Fonts and JS
  console.log('Copying assets...');
  cpSync(join(process.cwd(), 'src', 'fonts'), join(distDir, 'fonts'), { recursive: true });
  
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
      console.warn('Using mock data since SANITY_PROJECT_ID is YOUR_PROJECT_ID');
      projects = [
        { title: 'Project 1', slug: 'project-1', summary: 'A great project.', category: 'Web', links: [] },
        { title: 'Project 2', slug: 'project-2', summary: 'Another one.', category: 'App', links: [] }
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
      projectsHtml += `
        <article class="project-card">
          <div class="project-card__category">${p.category || 'Category'}</div>
          <h3 class="project-card__title">${p.title}</h3>
          <p class="project-card__summary">${p.summary || ''}</p>
          <div class="project-card__links">
            ${p.links ? p.links.map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label || 'Visit'} <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h10v10M7 17L17 7"/></svg></a>`).join('') : ''}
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
  
  // Basic string replacement
  htmlTemplate = htmlTemplate.replace('<!-- {{PROJECTS}} -->', projectsHtml);
  
  writeFileSync(join(distDir, 'index.html'), htmlTemplate);
  
  console.log('Build completed successfully.');
}

build().catch(console.error);
