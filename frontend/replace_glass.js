const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'app', '(admin)'));
let count = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  // Simple replacement: just replace 'glass ' with our long tailwind string.
  // And also 'glass"' with the string + '"'
  let modified = false;

  // We want to replace the exact word "glass" only if it's acting as a class name.
  // The easiest way is to use a regex that matches "glass" with word boundaries.
  // But wait, what if "glass" is in a text like <p>glass</p>? We only want it inside className.
  // But honestly, "glass" as a standalone word inside this admin panel is probably only in className.
  // Let's just do a regex replace for the CSS class:
  const newClass = "bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]";

  // Replace exact word 'glass'
  const newContent = content.replace(/\bglass\b/g, newClass);
  
  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    count++;
    console.log(`Updated ${file}`);
  }
});

console.log(`Finished. Updated ${count} files.`);
