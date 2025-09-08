const fs = require('fs');
const path = require('path');

// Critical parsing fixes for AttendEase frontend
const criticalFixes = [
  // Fix malformed import statements
  {
    pattern: /importfrom\s+(['"])/g,
    replacement: 'import React from $1',
    description: 'Fix malformed importfrom statements'
  },
  
  // Fix missing React imports
  {
    pattern: /^(?!.*import.*React)(?=.*useState|.*useEffect|.*JSX)/m,
    replacement: 'import React from \'react\';\n',
    description: 'Add missing React imports'
  },
  
  // Fix missing icon imports - Calendar
  {
    pattern: /Cannot find name 'Calendar'/,
    replacement: '',
    description: 'Calendar icon usage detected'
  },
  
  // Fix missing icon imports - AlertCircle
  {
    pattern: /Cannot find name 'AlertCircle'/,
    replacement: '',
    description: 'AlertCircle icon usage detected'
  },
  
  // Fix malformed JSX elements
  {
    pattern: /<(\w+)\s+className="[^"]*"\s*>/g,
    replacement: '<$1 className="$2">',
    description: 'Fix malformed JSX elements'
  },
  
  // Fix duplicate identifier imports
  {
    pattern: /import\s*{\s*([^}]*),\s*([^,\s]+)\s*,\s*\2\s*([^}]*)\s*}/g,
    replacement: 'import { $1, $2 $3 }',
    description: 'Remove duplicate imports'
  }
];

// Files that need critical fixes
const criticalFiles = [
  'src/components/student/CoursesTab.jsx',
  'src/components/student/DefaultersTab.jsx', 
  'src/components/student/AttendanceTab.jsx',
  'src/components/student/LeaveRequestsTab.jsx',
  'src/components/faculty/AnnouncementsTab.jsx',
  'src/components/faculty/AttendanceTab.jsx',
  'src/components/faculty/ClassHistoryTab.jsx',
  'src/pages/NewSignUpPage.jsx',
  'src/pages/AnalyticsReports.jsx'
];

// Missing icon imports to add
const iconImports = {
  'Calendar': 'lucide-react',
  'AlertCircle': 'lucide-react',
  'Clock': 'lucide-react',
  'CalendarClock': 'lucide-react',
  'Loader2': 'lucide-react',
  'PieChartIcon': 'lucide-react',
  'ChartJS': 'chart.js'
};

function addMissingIconImports(content, filePath) {
  const missingIcons = [];
  
  // Check for missing icons
  Object.keys(iconImports).forEach(icon => {
    if (content.includes(icon) && !content.includes(`import.*${icon}`)) {
      missingIcons.push(icon);
    }
  });
  
  if (missingIcons.length > 0) {
    const lucideIcons = missingIcons.filter(icon => iconImports[icon] === 'lucide-react');
    
    if (lucideIcons.length > 0) {
      // Check if there's already a lucide-react import
      const lucideImportMatch = content.match(/import\s*{\s*([^}]*)\s*}\s*from\s*['"]lucide-react['"]/);
      
      if (lucideImportMatch) {
        // Add to existing import
        const existingIcons = lucideImportMatch[1].split(',').map(s => s.trim());
        const newIcons = lucideIcons.filter(icon => !existingIcons.includes(icon));
        
        if (newIcons.length > 0) {
          const updatedImport = `import { ${[...existingIcons, ...newIcons].join(', ')} } from 'lucide-react'`;
          content = content.replace(lucideImportMatch[0], updatedImport);
        }
      } else {
        // Add new lucide-react import
        const importStatement = `import { ${lucideIcons.join(', ')} } from 'lucide-react';\n`;
        content = importStatement + content;
      }
    }
  }
  
  return content;
}

function fixCriticalParsingErrors() {
  console.log('🔧 Starting critical parsing error fixes...');
  
  criticalFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  File not found: ${file}`);
      return;
    }
    
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      let modified = false;
      
      // Apply critical fixes
      criticalFixes.forEach(fix => {
        if (fix.pattern.test(content)) {
          content = content.replace(fix.pattern, fix.replacement);
          modified = true;
          console.log(`✅ Applied fix: ${fix.description} in ${file}`);
        }
      });
      
      // Add missing icon imports
      const originalContent = content;
      content = addMissingIconImports(content, filePath);
      if (content !== originalContent) {
        modified = true;
        console.log(`✅ Added missing icon imports in ${file}`);
      }
      
      // Fix common UI component issues
      if (content.includes('Type \'{ children:') && content.includes('RefAttributes<any>')) {
        // This indicates missing UI component imports
        if (!content.includes('import { Button }') && content.includes('<Button')) {
          content = `import { Button } from '../ui/button';\n${content}`;
          modified = true;
          console.log(`✅ Added missing Button import in ${file}`);
        }
        
        if (!content.includes('import { Input }') && content.includes('<Input')) {
          content = `import { Input } from '../ui/input';\n${content}`;
          modified = true;
          console.log(`✅ Added missing Input import in ${file}`);
        }
        
        if (!content.includes('import { Card }') && content.includes('<Card')) {
          content = `import { Card } from '../ui/card';\n${content}`;
          modified = true;
          console.log(`✅ Added missing Card import in ${file}`);
        }
      }
      
      if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`💾 Saved fixes to ${file}`);
      }
      
    } catch (error) {
      console.error(`❌ Error processing ${file}:`, error.message);
    }
  });
  
  console.log('🎉 Critical parsing error fixes completed!');
}

// Run the fixes
fixCriticalParsingErrors();
