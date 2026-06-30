const fs = require('fs');
const path = require('path');
const dirs = [
  'c:\\\\Users\\\\himes\\\\Desktop\\\\AttendEase\\\\AttendEase\\\\src\\\\components\\\\faculty',
  'c:\\\\Users\\\\himes\\\\Desktop\\\\AttendEase\\\\AttendEase\\\\src\\\\components\\\\student',
  'c:\\\\Users\\\\himes\\\\Desktop\\\\AttendEase\\\\AttendEase\\\\src\\\\components\\\\admin'
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;
  
  // Replace all shadows
  content = content.replace(/shadow-(2xl|xl|lg|md|sm)/g, 'shadow-elevation-1');
  content = content.replace(/drop-shadow-(2xl|xl|lg|md|sm|glow)/g, 'shadow-elevation-1');
  
  // Custom class replacement logic
  content = content.replace(/className=(['"])(.*?)\1/g, (match, quote, classNames) => {
    let classes = classNames.split(/\s+/);
    
    let isButton = classes.some(c => c.includes('hover:from-') || classes.includes('disabled:opacity-50') || c.includes('hover:bg-blue-') || c.includes('hover:bg-purple-'));
    let hasGradient = classes.some(c => c.startsWith('bg-gradient-to-'));
    
    // Remove all neon colors and bad shadows
    classes = classes.filter(c => {
      if (c.startsWith('bg-gradient-to-')) return false;
      if (c.startsWith('from-') || c.startsWith('hover:from-')) return false;
      if (c.startsWith('via-') || c.startsWith('hover:via-')) return false;
      if (c.startsWith('to-') || c.startsWith('hover:to-')) return false;
      if (c.startsWith('shadow-') && !c.includes('shadow-elevation-1') && !c.includes('shadow-glass-sm')) return false;
      if (c.startsWith('drop-shadow-')) return false;
      if (c.match(/bg-(purple|blue|indigo|pink|cyan|emerald|green|yellow|orange|amber|violet)-[0-9]+/)) return false;
      if (c.match(/hover:bg-(purple|blue|indigo|pink|cyan|emerald|green|yellow|orange|amber|violet)-[0-9]+/)) return false;
      if (c.match(/border-(purple|blue|indigo|pink|cyan|emerald|green|yellow|orange|amber|violet)-[0-9]+/)) return false;
      if (c.match(/hover:shadow-(purple|blue|indigo|pink|cyan|emerald|green|yellow|orange|amber|violet)-/)) return false;
      if (c === 'bg-white/5' || c === 'bg-white/10' || c === 'bg-white/20') return false;
      if (c === 'backdrop-blur-sm' || c === 'backdrop-blur-md' || c === 'backdrop-blur-lg') return false;
      return true;
    });
    
    if (hasGradient) {
      if (isButton || (classes.includes('px-6') && classes.includes('py-3') && classes.includes('text-white'))) {
        classes.push('bg-ae-accent', 'hover:bg-ae-accent-hover', 'text-white');
      } else {
        classes.push('bg-ae-bg-surface', 'border-ae-border-subtle');
      }
    }
    
    // De-duplicate
    classes = [...new Set(classes)].filter(Boolean);
    
    return 'className=' + quote + classes.join(' ') + quote;
  });
  
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated: ' + filePath);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.tsx') || fullPath.endsWith('.js')) {
      processFile(fullPath);
    }
  }
}

dirs.forEach(walk);
console.log('Done');
