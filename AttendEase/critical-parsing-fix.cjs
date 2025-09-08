const fs = require('fs');
const path = require('path');

// Critical parsing fixes for AttendEase frontend
const criticalFixes = [
  // Fix malformed import statements
  {
    pattern: /importfrom\s+(['"])/g,
    replacement: 'import React from $1',
    description: 'Fix malformed importfrom statements'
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
  'PieChartIcon': 'lucide-react'
};

function addMissingIconImports(content, filePath) {
  const missingIcons = [];
  
  // Check for missing icons
  Object.keys(iconImports).forEach(icon => {
    if (content.includes(`<${icon}`) || content.includes(`{${icon}`) && !content.includes(`import.*${icon}`)) {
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
        // Add new lucide-react import after existing imports
        const importLines = content.split('\n');
        let insertIndex = 0;
        
        for (let i = 0; i < importLines.length; i++) {
          if (importLines[i].startsWith('import ')) {
            insertIndex = i + 1;
          } else if (importLines[i].trim() === '' && insertIndex > 0) {
            break;
          }
        }
        
        const importStatement = `import { ${lucideIcons.join(', ')} } from 'lucide-react';`;
        importLines.splice(insertIndex, 0, importStatement);
        content = importLines.join('\n');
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
      if (!content.includes('import { Button }') && content.includes('<Button')) {
        const importLines = content.split('\n');
        let insertIndex = 0;
        
        for (let i = 0; i < importLines.length; i++) {
          if (importLines[i].startsWith('import ')) {
            insertIndex = i + 1;
          }
        }
        
        importLines.splice(insertIndex, 0, "import { Button } from '../ui/button';");
        content = importLines.join('\n');
        modified = true;
        console.log(`✅ Added missing Button import in ${file}`);
      }
      
      if (!content.includes('import { Input }') && content.includes('<Input')) {
        const importLines = content.split('\n');
        let insertIndex = 0;
        
        for (let i = 0; i < importLines.length; i++) {
          if (importLines[i].startsWith('import ')) {
            insertIndex = i + 1;
          }
        }
        
        importLines.splice(insertIndex, 0, "import { Input } from '../ui/input';");
        content = importLines.join('\n');
        modified = true;
        console.log(`✅ Added missing Input import in ${file}`);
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
