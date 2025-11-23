const fs = require('fs');
const path = require('path');

const REPO_ROOT = __dirname;
const DIST_DIR = path.join(REPO_ROOT, 'dist');

// Directories to copy to dist/
const STATIC_DIRS = ['css', 'js', 'assets', 'images'];

/**
 * Recursively copy directory
 */
function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    return; // Skip if source doesn't exist
  }

  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Process SSI includes recursively
 * @param {string} htmlContent - The HTML content to process
 * @param {string} baseDir - Base directory for resolving relative paths
 * @returns {string} - Processed HTML content
 */
function processIncludes(htmlContent, baseDir) {
  const includeRegex = /<!--#include\s+file="([^"]+)"\s*-->/g;
  let result = htmlContent;
  let hasMore = true;

  // Keep processing until no more includes are found
  while (hasMore) {
    hasMore = false;
    const matches = [];
    
    // Find all matches in current result
    let match;
    const regex = new RegExp(includeRegex.source, includeRegex.flags);
    while ((match = regex.exec(result)) !== null) {
      matches.push({
        fullMatch: match[0],
        includePath: match[1]
      });
      hasMore = true;
    }

    // Process matches in reverse order to preserve string indices
    for (let i = matches.length - 1; i >= 0; i--) {
      const { fullMatch, includePath } = matches[i];
      const fullPath = path.resolve(baseDir, includePath);

      if (!fs.existsSync(fullPath)) {
        console.error(`⚠️  WARNING: Include file not found: ${includePath}`);
        console.error(`   Resolved to: ${fullPath}`);
        // Keep the original comment if file is missing
        continue;
      }

      const includedContent = fs.readFileSync(fullPath, 'utf8');
      // Recursively process includes in the included file
      const processedContent = processIncludes(includedContent, path.dirname(fullPath));
      
      // Replace this occurrence
      result = result.replace(fullMatch, processedContent);
    }
  }

  return result;
}

/**
 * Find all HTML files in a directory recursively
 */
function findHtmlFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) {
    return fileList;
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      findHtmlFiles(fullPath, fileList);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      fileList.push(fullPath);
    }
  }

  return fileList;
}

/**
 * Main build function
 */
function build() {
  console.log('🔨 Building SSI includes...\n');

  // Clean dist directory
  if (fs.existsSync(DIST_DIR)) {
    console.log('🧹 Cleaning dist/ directory...');
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Find all HTML files to process
  const htmlFiles = [];
  
  // HTML files in repo root
  const rootHtmlFiles = findHtmlFiles(REPO_ROOT);
  htmlFiles.push(...rootHtmlFiles.filter(f => path.dirname(f) === REPO_ROOT));

  // HTML files in html/pages/** if it exists
  const pagesDir = path.join(REPO_ROOT, 'html', 'pages');
  if (fs.existsSync(pagesDir)) {
    const pagesHtmlFiles = findHtmlFiles(pagesDir);
    htmlFiles.push(...pagesHtmlFiles);
  }

  console.log(`📄 Found ${htmlFiles.length} HTML file(s) to process\n`);

  // Process each HTML file
  for (const htmlFile of htmlFiles) {
    const relativePath = path.relative(REPO_ROOT, htmlFile);
    const distPath = path.join(DIST_DIR, relativePath);
    const distDir = path.dirname(distPath);

    console.log(`  Processing: ${relativePath}`);

    // Ensure destination directory exists
    fs.mkdirSync(distDir, { recursive: true });

    // Read and process the HTML file
    const htmlContent = fs.readFileSync(htmlFile, 'utf8');
    const baseDir = path.dirname(htmlFile);
    const processedContent = processIncludes(htmlContent, baseDir);

    // Write to dist
    fs.writeFileSync(distPath, processedContent, 'utf8');
  }

  // Copy static directories
  console.log('\n📦 Copying static assets...');
  for (const dir of STATIC_DIRS) {
    const srcDir = path.join(REPO_ROOT, dir);
    const destDir = path.join(DIST_DIR, dir);
    
    if (fs.existsSync(srcDir)) {
      console.log(`  Copying: ${dir}/`);
      copyDir(srcDir, destDir);
    }
  }

  // Optionally copy html/partials (for reference, though not needed for build)
  const partialsDir = path.join(REPO_ROOT, 'html', 'partials');
  const distPartialsDir = path.join(DIST_DIR, 'html', 'partials');
  if (fs.existsSync(partialsDir)) {
    console.log(`  Copying: html/partials/`);
    copyDir(partialsDir, distPartialsDir);
  }

  console.log('\n✅ Build complete!');
  console.log('\n📋 How to deploy:');
  console.log('   1. Run: npm run build');
  console.log('   2. Deploy the dist/ directory to your static host');
  console.log('   3. Set your build output directory to: dist');
  console.log('   4. For Cloudflare Pages: Set output directory to "dist"');
  console.log('   5. For Vercel: Set output directory to "dist" in vercel.json or dashboard\n');
}

// Run build
build();

