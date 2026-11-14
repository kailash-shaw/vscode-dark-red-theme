const fs = require('fs');
const p = 'C:/Users/HP/AppData/Roaming/Code/User/settings.json';
let text = fs.readFileSync(p, 'utf8');

const jsUri = 'file:///d:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-tabs-handler.js';
const cssUri = 'file:///d:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-animations.css';

if (!text.includes(jsUri)) {
  text = text.replace(
    JSON.stringify(cssUri),
    JSON.stringify(cssUri) + ',\n    ' + JSON.stringify(jsUri)
  );
  fs.writeFileSync(p, text, 'utf8');
  console.log('Added jsUri to settings.json successfully');
} else {
  console.log('jsUri already present in settings.json');
}

// Verify
const updated = fs.readFileSync(p, 'utf8');
console.log('Verified js in settings.json:', updated.includes('kali-tabs-handler.js'));
