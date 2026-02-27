#!/usr/bin/env node
/**
 * Fixes all frontend fetch('/api/...') calls to use API_BASE for production.
 * Run from the project root: node fix-api-urls.js
 */
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'frontend', 'src');
const servicesDir = path.join(srcDir, 'services');

// 1. Create apiBase.js if it doesn't exist
const apiBasePath = path.join(servicesDir, 'apiBase.js');
if (!fs.existsSync(apiBasePath)) {
  fs.mkdirSync(servicesDir, { recursive: true });
  fs.writeFileSync(apiBasePath, [
    '// Shared API base URL.',
    '// In dev, empty string so requests go through the Vite proxy.',
    '// In production, VITE_API_URL must point to the backend.',
    "export const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');",
    ''
  ].join('\n'));
  console.log('Created apiBase.js');
} else {
  console.log('apiBase.js already exists');
}

// 2. Walk the src directory for JS/JSX/TS/TSX files
function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') {
      results = results.concat(walk(full));
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

let fixed = 0;
const files = walk(srcDir);

for (const file of files) {
  if (file === apiBasePath) continue;

  let content = fs.readFileSync(file, 'utf8');

  // Skip if already using API_BASE
  if (content.includes('API_BASE')) continue;

  // Check if file has hardcoded /api/ fetches
  const hasSingleQuoteFetch = content.includes("fetch('/api/");
  const hasTemplateFetch = content.includes('fetch(`/api/');
  const hasAssignment = /=\s*['"`]\/api\//.test(content);

  if (!hasSingleQuoteFetch && !hasTemplateFetch && !hasAssignment) continue;

  // Calculate relative import path from this file to services/apiBase
  const fileDir = path.dirname(file);
  let rel = path.relative(fileDir, servicesDir).replace(/\\/g, '/');
  if (!rel.startsWith('.')) rel = './' + rel;
  const importLine = "import { API_BASE } from '" + rel + "/apiBase';";

  // Add import after the first existing import statement
  const importRegex = /^(import\s+.+from\s+.+;?\n)/m;
  const match = content.match(importRegex);
  if (match) {
    content = content.replace(match[0], match[0] + importLine + '\n');
  } else {
    // No imports found, add at top
    content = importLine + '\n' + content;
  }

  // Fix: fetch('/api/xxx') -> fetch(`${API_BASE}/api/xxx`)
  // Handle single-quote strings: fetch('/api/foo')
  content = content.replace(/fetch\('\/api\/([^']+)'\)/g, 'fetch(`${API_BASE}/api/$1`)');

  // Handle template literals: fetch(`/api/foo`)
  content = content.replace(/fetch\(`\/api\//g, 'fetch(`${API_BASE}/api/');

  // Handle URL assignments: const url = `/api/foo`
  content = content.replace(/= `\/api\//g, '= `${API_BASE}/api/');
  content = content.replace(/= '\/api\/([^']+)'/g, '= `${API_BASE}/api/$1`');

  // Handle api.js style: (import.meta.env.VITE_API_URL || '')
  // Already uses API_URL pattern - skip those files (they'll be handled separately)

  fs.writeFileSync(file, content, 'utf8');
  console.log('Fixed:', path.relative(__dirname, file));
  fixed++;
}

console.log('\nDone! Fixed ' + fixed + ' files.');
console.log('\nNext steps:');
console.log('  1. npm run build --prefix frontend');
console.log('  2. firebase deploy --only hosting');
