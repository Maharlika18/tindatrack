// Usage: node tools/make-code.js DEVICE_ID DAYS   e.g. node tools/make-code.js K3F9QA 30
global.window={};require('../www/config.js');
const [id,d]=process.argv.slice(2);
if(!id||!d){console.log('Usage: node tools/make-code.js DEVICE_ID DAYS');process.exit(1)}
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36).toUpperCase().padStart(6,'0')};
console.log(d+'-'+hash(id.toUpperCase()+d+window.CFG.secret));
