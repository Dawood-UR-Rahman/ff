import fs from 'fs';
import path from 'path';

// Config
const baseUrl = process.env.SITE_URL || 'https://emailgenerator.online/';
const pagesDir = path.resolve(process.cwd(), 'client', 'src', 'pages');
const outPath = path.resolve(process.cwd(), 'client', 'public', 'sitemap.xml');

function slugFromFile(file) {
  const name = file.replace(/\.tsx?$/, '');
  if (name === 'home' || name === 'index') return '/';
  return '/' + name.replace(/index$/,'').replace(/__/g,'-').replace(/_/g,'-');
}

function shouldInclude(file) {
  const exclude = ['admin.tsx', 'dashboard.tsx', 'login.tsx', 'register.tsx', 'forgot-password.tsx', 'reset-password.tsx', 'not-found.tsx'];
  if (exclude.includes(file)) return false;
  if (!file.endsWith('.tsx') && !file.endsWith('.ts')) return false;
  return true;
}

function buildUrls() {
  const files = fs.readdirSync(pagesDir).filter(shouldInclude);
  const urls = files.map(f => slugFromFile(f));
  // Add some common static routes that may not have pages files
  const extras = ['/about', '/contact', '/privacy', '/terms', '/blog'];
  return Array.from(new Set([...urls, ...extras]));
}

function generate() {
  const urls = buildUrls();
  const now = new Date().toISOString();
  const xml = [`<?xml version="1.0" encoding="UTF-8"?>`, `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`];
  for (const u of urls) {
    xml.push('  <url>');
    xml.push(`    <loc>${baseUrl.replace(/\/$/, '')}${u}</loc>`);
    xml.push(`    <lastmod>${now}</lastmod>`);
    xml.push('    <changefreq>weekly</changefreq>');
    xml.push('    <priority>0.7</priority>');
    xml.push('  </url>');
  }
  xml.push('</urlset>');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, xml.join('\n'));
  console.log(`Sitemap written to ${outPath} (${urls.length} urls)`);
}

try {
  generate();
} catch (e) {
  console.error('Failed to generate sitemap:', e);
  process.exit(1);
}
