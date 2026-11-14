const fs = require('fs');

const htmlPath = 'D:/Softwares Files/Microsoft VS Code/69047191fc/resources/app/out/vs/code/electron-browser/workbench/workbench.html';
const cssPath  = 'd:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-animations.css';
const dynamicCssPath = 'd:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-dynamic-settings.css';
const bridgeJsPath = 'd:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-settings-bridge.js';
const jsPath   = 'd:/VidyaTechLabs/vs-code-plugin/vscode-dark-red-theme/styles/kali-tabs-handler.js';

let html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const dynamicCss = fs.existsSync(dynamicCssPath) ? fs.readFileSync(dynamicCssPath, 'utf8') : '';
const bridgeJs = fs.existsSync(bridgeJsPath) ? fs.readFileSync(bridgeJsPath, 'utf8') : '';
const js  = fs.readFileSync(jsPath,  'utf8');

const START = '<!-- !! VSCODE-CUSTOM-CSS-START !! -->';
const END   = '<!-- !! VSCODE-CUSTOM-CSS-END !! -->';

const fullCss = css + (dynamicCss ? '\n' + dynamicCss : '');
const fullJs  = (bridgeJs ? bridgeJs + '\n' : '') + js;

const injection = START + '\n<style>\n' + fullCss + '\n</style>\n<script>\n' + fullJs + '\n</script>\n' + END;

const regex = /<!-- !! VSCODE-CUSTOM-CSS-START !! -->[\s\S]*?<!-- !! VSCODE-CUSTOM-CSS-END !! -->/;
html = html.replace(regex, injection);

fs.writeFileSync(htmlPath, html, 'utf8');

// Quick verify
const written = fs.readFileSync(htmlPath, 'utf8');
console.log('workbench.html updated:', written.includes('kali-tab-maximize'));
console.log('kali-tab-minimize present:', written.includes('kali-tab-minimize'));
console.log('deletedTab close logic:', written.includes('deletedTab'));
console.log('JS handler present:', written.includes('initTabsHandler'));
console.log('Spark effect present:', written.includes('createSpark') && written.includes('initSparkEffect'));
console.log('Hover positioning fix present:', written.includes('kali-hover-fade') && written.includes('.monaco-editor-hover'));
console.log('No will-change on editor-instance:', !written.includes('.editor-instance {\n  animation: kali-editor-maximize') || !written.substring(written.indexOf('.editor-instance {'), written.indexOf('.editor-instance {') + 120).includes('will-change'));
console.log('Flip-in list anim present:', written.includes('kali-list-flip-in'));
console.log('Flip-out list anim present:', written.includes('kali-list-flip-out'));
console.log('Reduced-motion present:', written.includes('prefers-reduced-motion'));
console.log('Top border glow present:', written.includes('kali-active-tab-glow-top'));
console.log('Tab hover glow present:', written.includes('kali-tab-hover-top'));
console.log('Smooth editor switch anim present:', written.includes('kali-editor-maximize 160ms'));
console.log('Dynamic CSS present:', written.includes('--kali-tab-anim') && written.includes('--kali-list-anim'));
console.log('Folder anim present:', written.includes('kali-folder-pop') && written.includes('--kali-folder-anim'));
console.log('Accordion anim present:', written.includes('kali-accordion-open-glow') && written.includes('--kali-accordion-anim'));
console.log('Find widget close fix present:', written.includes('.find-widget.visible') && written.includes('codicon-widget-close'));
console.log('Folder icon fix present:', written.includes('.monaco-tl-twistie:before') && written.includes('.folder-icon::before'));
console.log('Bridge JS present:', written.includes('__kaliSettings'));
console.log('File size (bytes):', fs.statSync(htmlPath).size);
