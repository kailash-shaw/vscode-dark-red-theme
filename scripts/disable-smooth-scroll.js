const fs = require('fs');
const p = 'C:/Users/HP/AppData/Roaming/Code/User/settings.json';
let text = fs.readFileSync(p, 'utf8');

text = text.replace(/"editor\.smoothScrolling":\s*true/g, '"editor.smoothScrolling": false');
text = text.replace(/"workbench\.list\.smoothScrolling":\s*true/g, '"workbench.list.smoothScrolling": false');
text = text.replace(/"terminal\.integrated\.smoothScrolling":\s*true/g, '"terminal.integrated.smoothScrolling": false');

fs.writeFileSync(p, text, 'utf8');

const updated = fs.readFileSync(p, 'utf8');
console.log('editor.smoothScrolling:', updated.includes('"editor.smoothScrolling": false'));
console.log('workbench.list.smoothScrolling:', updated.includes('"workbench.list.smoothScrolling": false'));
console.log('terminal.integrated.smoothScrolling:', updated.includes('"terminal.integrated.smoothScrolling": false'));

