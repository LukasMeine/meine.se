const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");

const publicDir = path.join(projectRoot, "public");
const outputDir = path.resolve(projectRoot, "..");

const assetsDir = path.join(publicDir, "assets");
const componentsDir = path.join(publicDir, "components");
const metadataDir = path.join(publicDir, "metadata");
const pagesDir = path.join(publicDir, "pages");

const assetFolders = ["css", "fonts", "img", "js"];

/**
 * Ensures a directory exists.
 */
function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Deletes only the generated output targets.
 *
 * IMPORTANT:
 * Since outputDir points to "../", this must NOT delete everything inside it.
 */
function cleanOutputTargets() {
  ensureDir(outputDir);

  const foldersToClean = [
    "css",
    "fonts",
    "img",
    "js",
    "metadata",
    "posts",
    "share",
  ];

  const filesToClean = ["CNAME"];

  for (const folder of foldersToClean) {
    const folderPath = path.join(outputDir, folder);

    if (fs.existsSync(folderPath)) {
      console.log(`Cleaning generated folder: ${folderPath}`);

      fs.rmSync(folderPath, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      });
    }
  }

  for (const file of filesToClean) {
    const filePath = path.join(outputDir, file);

    if (fs.existsSync(filePath)) {
      console.log(`Cleaning generated file: ${filePath}`);

      fs.rmSync(filePath, {
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      });
    }
  }

  const entries = fs.readdirSync(outputDir);

  for (const entry of entries) {
    const entryPath = path.join(outputDir, entry);

    if (!fs.statSync(entryPath).isFile()) {
      continue;
    }

    if (path.extname(entry).toLowerCase() === ".html") {
      console.log(`Cleaning generated root HTML file: ${entryPath}`);

      fs.rmSync(entryPath, {
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      });
    }
  }
}

/**
 * Copies a file or folder recursively.
 */
function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`Skipping missing path: ${src}`);
    return;
  }

  const stat = fs.statSync(src);

  if (stat.isDirectory()) {
    ensureDir(dest);

    const entries = fs.readdirSync(src);

    for (const entry of entries) {
      const srcPath = path.join(src, entry);
      const destPath = path.join(dest, entry);

      copyRecursive(srcPath, destPath);
    }

    return;
  }

  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

/**
 * Loads a component by tag name.
 *
 * Example:
 * <headerComponent></headerComponent>
 *
 * Will look for:
 * public/components/header.html
 */
function getComponentHtml(componentName) {
  const componentPath = path.join(componentsDir, `${componentName}.html`);

  if (!fs.existsSync(componentPath)) {
    return null;
  }

  return fs.readFileSync(componentPath, "utf8");
}

/**
 * Gets the line number for a match index.
 */
function getLineNumberFromIndex(content, index) {
  return content.slice(0, index).split(/\r\n|\r|\n/).length;
}

/**
 * Replaces custom component tags inside HTML content.
 *
 * Example:
 * <headerComponent></headerComponent>
 *
 * Becomes the contents of:
 * public/components/header.html
 */
function replaceComponents(htmlContent, sourceFilePath) {
  const componentTagRegex =
    /<([a-zA-Z][a-zA-Z0-9_-]*)Component\s*><\/\1Component>/g;

  return htmlContent.replace(
    componentTagRegex,
    (fullMatch, componentName, offset) => {
      const lineNumber = getLineNumberFromIndex(htmlContent, offset);
      const sourceFileName = path.basename(sourceFilePath);

      const componentHtml = getComponentHtml(componentName);

      if (componentHtml === null) {
        console.warn(
          `Component "${componentName}" was found in ${sourceFileName} at line ${lineNumber}, but no corresponding component file exists. Replacing with empty string.`
        );

        return "";
      }

      console.log(
        `Component "${componentName}" inserted into ${sourceFileName} at line ${lineNumber}.`
      );

      return componentHtml;
    }
  );
}

/**
 * Copies an HTML file while applying component replacement.
 */
function copyHtmlWithComponents(src, dest) {
  const htmlContent = fs.readFileSync(src, "utf8");
  const finalHtml = replaceComponents(htmlContent, src);

  ensureDir(path.dirname(dest));
  fs.writeFileSync(dest, finalHtml, "utf8");
}

/**
 * Copies a file.
 * If it is HTML, component replacement is applied.
 */
function copyFileWithHtmlProcessing(src, dest) {
  const ext = path.extname(src).toLowerCase();

  if (ext === ".html") {
    copyHtmlWithComponents(src, dest);
    return;
  }

  copyRecursive(src, dest);
}

/**
 * Copies a directory recursively.
 * HTML files get component replacement.
 */
function copyDirectoryWithHtmlProcessing(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) {
    console.warn(`Skipping missing directory: ${srcDir}`);
    return;
  }

  ensureDir(destDir);

  const entries = fs.readdirSync(srcDir);

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry);
    const destPath = path.join(destDir, entry);

    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirectoryWithHtmlProcessing(srcPath, destPath);
    } else {
      copyFileWithHtmlProcessing(srcPath, destPath);
    }
  }
}

/**
 * Copies public/assets/css   -> ../css
 * Copies public/assets/fonts -> ../fonts
 * Copies public/assets/img   -> ../img
 * Copies public/assets/js    -> ../js
 */
function copyAssets() {
  for (const folder of assetFolders) {
    const src = path.join(assetsDir, folder);
    const dest = path.join(outputDir, folder);

    copyRecursive(src, dest);
  }
}

/**
 * Copies public/metadata/* -> ../metadata/*
 *
 * Exception:
 * public/metadata/CNAME -> ../CNAME
 */
function copyMetadata() {
  if (!fs.existsSync(metadataDir)) {
    console.warn(`Skipping missing metadata directory: ${metadataDir}`);
    return;
  }

  ensureDir(path.join(outputDir, "metadata"));

  const entries = fs.readdirSync(metadataDir);

  for (const entry of entries) {
    const srcPath = path.join(metadataDir, entry);

    if (entry === "CNAME") {
      const destPath = path.join(outputDir, "CNAME");
      copyFileWithHtmlProcessing(srcPath, destPath);
      continue;
    }

    const destPath = path.join(outputDir, "metadata", entry);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirectoryWithHtmlProcessing(srcPath, destPath);
    } else {
      copyFileWithHtmlProcessing(srcPath, destPath);
    }
  }
}

/**
 * Copies public/share -> ../share
 */
function copyShare() {
  const src = path.join(publicDir, "share");
  const dest = path.join(outputDir, "share");

  copyDirectoryWithHtmlProcessing(src, dest);
}

/**
 * Copies root-level HTML files from public/*.html -> ../*.html
 */
function copyRootPublicHtmlFiles() {
  const entries = fs.readdirSync(publicDir);

  for (const entry of entries) {
    const srcPath = path.join(publicDir, entry);

    if (!fs.statSync(srcPath).isFile()) {
      continue;
    }

    if (path.extname(entry).toLowerCase() !== ".html") {
      continue;
    }

    const destPath = path.join(outputDir, entry);
    copyHtmlWithComponents(srcPath, destPath);
  }
}

/**
 * Copies contents of public/pages without copying the pages folder itself.
 *
 * Examples:
 * public/pages/index.html        -> ../index.html
 * public/pages/about.html        -> ../about.html
 * public/pages/posts/post.html   -> ../posts/post.html
 *
 * HTML files get component replacement.
 */
function copyPagesContents() {
  if (!fs.existsSync(pagesDir)) {
    console.warn(`Skipping missing pages directory: ${pagesDir}`);
    return;
  }

  const entries = fs.readdirSync(pagesDir);

  for (const entry of entries) {
    const srcPath = path.join(pagesDir, entry);
    const destPath = path.join(outputDir, entry);

    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirectoryWithHtmlProcessing(srcPath, destPath);
    } else {
      copyFileWithHtmlProcessing(srcPath, destPath);
    }
  }
}

function main() {
  cleanOutputTargets();

  copyAssets();
  copyMetadata();
  copyShare();

  copyRootPublicHtmlFiles();
  copyPagesContents();

  console.log(`Cleaned generated files and copied public files to: ${outputDir}`);
}

main();