const fs = require('fs');
const path = require('path');
const files = require('glob').sync('src/screens/**/*.tsx');

let fixed = 0;

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;
  
  // Fix the broken Platform.select blocks with extra newlines and missing })
  content = content.replace(
    /\.\.\.Platform\.select\(\{\s*\n\s*ios:\s*\{\s*\n\s*shadowColor:\s*'#000',\s*\n\s*shadowOffset:\s*\{\s*width:\s*0,\s*height:\s*2\s*\},\s*\n\s*shadowOpacity:\s*0\.1,\s*\n\s*shadowRadius:\s*[34],\s*\n\s*\},\s*\n\s*android:\s*\{\s*\n\s*elevation:\s*[23],\s*\n\s*\},\s*\n\s*web:\s*\{\s*\n\s*boxShadow:\s*'[^']+',\s*\n\s*\},\s*\n\s*\),/g,
    `...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
    }),`
  );
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed: ${file}`);
    fixed++;
  }
});

console.log(`\n🎉 Fixed ${fixed} files!`);
