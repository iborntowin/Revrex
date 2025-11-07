const fs = require('fs');
const path = require('path');

// Pattern to find and replace shadow styles
const fixShadowProps = (content) => {
  // Match shadow style blocks with various indentation
  const shadowPattern = /(\s+)(shadowColor: ['"]#000['"],\s*shadowOffset: \{ width: 0, height: 2 \},\s*shadowOpacity: 0\.1,\s*shadowRadius: [34],\s*elevation: [23],)/g;
  
  return content.replace(shadowPattern, (match, indent) => {
    return `${indent}...Platform.select({
${indent}  ios: {
${indent}    shadowColor: '#000',
${indent}    shadowOffset: { width: 0, height: 2 },
${indent}    shadowOpacity: 0.1,
${indent}    shadowRadius: 4,
${indent}  },
${indent}  android: {
${indent}    elevation: 3,
${indent}  },
${indent}  web: {
${indent}    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
${indent}  },
${indent}),`;
  });
};

// Ensure Platform is imported
const ensurePlatformImport = (content) => {
  // Check if Platform is already imported
  if (/import\s+{[^}]*Platform[^}]*}\s+from\s+['"]react-native['"]/.test(content)) {
    return content;
  }
  
  // Add Platform to existing react-native import
  return content.replace(
    /import\s+{([^}]+)}\s+from\s+['"]react-native['"]/,
    (match, imports) => {
      if (!imports.includes('Platform')) {
        return `import { ${imports.trim()}, Platform } from 'react-native'`;
      }
      return match;
    }
  );
};

// Files to fix
const files = [
  'src/screens/UsersScreen.tsx',
  'src/screens/ProfileScreen.tsx',
  'src/screens/PartsScreen.tsx',
  'src/screens/PartnerDashboardScreen.tsx',
  'src/screens/OrdersScreen.tsx',
  'src/screens/InventoryScreen.tsx',
  'src/screens/HomeScreen.tsx',
  'src/screens/CartScreen.tsx',
  'src/screens/AdminDashboardScreen.tsx',
  'src/screens/AddCarScreen.tsx',
];

let fixedCount = 0;

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  Skipped: ${file} (not found)`);
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  const originalContent = content;
  
  // Fix shadow props
  content = fixShadowProps(content);
  
  // Ensure Platform import
  content = ensurePlatformImport(content);
  
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed: ${file}`);
    fixedCount++;
  } else {
    console.log(`✓  No changes needed: ${file}`);
  }
});

console.log(`\n🎉 Fixed ${fixedCount} files!`);
