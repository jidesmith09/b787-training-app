const fs = require("fs");
const path = require("path");

const IMAGE_DIR = path.join(__dirname, "..", "public", "images", "ata24");
const CHAPTER_PATH = path.join(__dirname, "..", "src", "content", "chapters", "24.json");

// Read existing chapter content
const chapter = JSON.parse(fs.readFileSync(CHAPTER_PATH, "utf-8"));

// Scan images directory
const imageFiles = fs.readdirSync(IMAGE_DIR);
const images = [];

imageFiles.forEach((filename) => {
  const match = filename.match(/^page(\d+)_img(\d+)\.(png|jpe?g)$/i);
  if (match) {
    images.push({
      filename,
      caption: `ATA 24 Electrical Power — Page ${match[1]}, Figure ${match[2]}`,
      pageNumber: parseInt(match[1]),
    });
  }
});

// Sort by page number then figure number
images.sort((a, b) => a.pageNumber - b.pageNumber || a.filename.localeCompare(b.filename));

// Select curated subset: first image from each page (cover lots of ground)
// plus all images from key pages that likely have important diagrams
const curatedImages = [];
const seenPages = new Set();
const keyRanges = [
  [1, 10],    // Early overview pages
  [45, 55],   // Start sequence
  [95, 110],  // Power distribution
  [145, 160], // Bus architecture
  [200, 215], // DC system
  [250, 265], // Emergency power
  [300, 315], // Battery system
  [340, 360], // Final pages
];

// Add first image from every 5th page to cover the whole document
for (let p = 1; p <= 360; p += 5) {
  const pageImgs = images.filter((img) => img.pageNumber === p);
  if (pageImgs.length > 0) {
    const img = pageImgs[0];
    img.caption = `ATA 24 Electrical Power — Page ${p} (Distribution Diagram)`;
    curatedImages.push(img);
    seenPages.add(p);
  }
}

// Add all images from key page ranges
keyRanges.forEach(([start, end]) => {
  const rangeImages = images.filter(
    (img) => img.pageNumber >= start && img.pageNumber <= end && !seenPages.has(img.pageNumber)
  );
  rangeImages.slice(0, 3).forEach((img) => {
    img.caption = `ATA 24 Electrical Power — Page ${img.pageNumber}`;
    curatedImages.push(img);
    seenPages.add(img.pageNumber);
  });
});

chapter.images = curatedImages;

fs.writeFileSync(CHAPTER_PATH, JSON.stringify(chapter, null, 2), "utf-8");
console.log(`Updated with ${curatedImages.length} images (from ${images.length} total)`);
console.log(`Covering ${seenPages.size} unique pages`);
