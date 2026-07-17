const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const apiPath = path.join(__dirname, '../src/app/api');
const nextBuildPath = path.join(__dirname, '../.next');

function renameRouteFiles(dir, hide) {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir);
  let renamedFiles = [];

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      renamedFiles = renamedFiles.concat(renameRouteFiles(fullPath, hide));
    } else if (stat.isFile()) {
      if (hide && (file === 'route.ts' || file === 'route.js')) {
        const newPath = path.join(dir, '_' + file);
        fs.renameSync(fullPath, newPath);
        renamedFiles.push({ oldPath: fullPath, newPath: newPath });
      } else if (!hide && (file === '_route.ts' || file === '_route.js')) {
        const originalPath = path.join(dir, file.substring(1));
        fs.renameSync(fullPath, originalPath);
        renamedFiles.push({ oldPath: fullPath, newPath: originalPath });
      }
    }
  }
  return renamedFiles;
}

let buildError = null;
try {
  // Clean .next cache to avoid page manifest issues
  if (fs.existsSync(nextBuildPath)) {
    console.log('Cleaning .next build cache directory...');
    fs.rmSync(nextBuildPath, { recursive: true, force: true });
  }

  // Pre-restore any left-over hidden files from previous crashes
  console.log('Checking for any left-over hidden API routes...');
  const preRestored = renameRouteFiles(apiPath, false);
  if (preRestored.length > 0) {
    console.log(`Restored ${preRestored.length} left-over hidden route files.`);
  }

  console.log('Generating search index...');
  execSync('node scripts/generate-search-index.js', { stdio: 'inherit' });

  console.log('Generating static PDFs...');
  execSync('node scripts/pdf/generate-pdf.js', { stdio: 'inherit' });

  console.log('Hiding API route files...');
  const hiddenFiles = renameRouteFiles(apiPath, true);
  console.log(`Successfully hid ${hiddenFiles.length} route files.`);

  console.log('Running Next.js static build...');
  execSync('next build', { stdio: 'inherit' });
} catch (error) {
  buildError = error;
} finally {
  console.log('Restoring API route files...');
  try {
    const restored = renameRouteFiles(apiPath, false);
    console.log(`Successfully restored ${restored.length} route files.`);
  } catch (err) {
    console.error('Failed to restore API routes:', err.message);
  }

  if (buildError) {
    console.error('Build failed:', buildError.message);
    process.exit(1);
  }
}
