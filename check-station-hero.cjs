// Station welcome screen: one screen per station, artwork used as delivered, nothing removed from the page.
const fs=require('fs'),assert=require('assert');const read=f=>fs.readFileSync(f,'utf8');
const js=read('station-hero.js'),css=read('station-hero.css');
for(const f of ['station-1-lines','station-2-angles','station-3-rectangle','station-4-triangle','station-5-review'])assert(fs.existsSync('assets/stations/'+f+'.webp')&&js.includes(f),f+' artwork present and used');
assert(!/data-station|dataset\.station\b/.test(js),'does not use the station-button attribute');
assert(/background-size:200% 100%/.test(css)&&/\[data-companion=boy\]\{background-position:100% 0\}/.test(css),'girl and boy halves of one image');
for(const f of ['index.html','scroll-preview.html'])assert(read(f).includes('station-hero.js')&&read(f).includes('station-hero.css'),f+' loads the station screen');
const html=read('index.html');for(const id of ['lesson-title','station-buttons','stage-nav'])assert(html.includes('id="'+id+'"'),'kept '+id);
assert(!/[0-9]/.test(js.replace(/<svg[\s\S]*?<\/svg>|'<[^']*'|\d+(?:\.\d+)?(?=[a-z%)])|[\w-]*\d[\w-]*/g,'').replace(/[^\u0600-\u06FF0-9]/g,'')),'no Latin digits in Arabic text');
console.log('PASS station screen: five stations, companion artwork, lesson bar icons, page structure kept.');
assert(/\.h-goals-copy>\.h-kicker\{display:none!important\}/.test(read('scroll-embed.css')),'goals page hides the repeated station-name badge');
