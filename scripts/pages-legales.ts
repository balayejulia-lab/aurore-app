// Génère les pages légales pour auroresoutien.com à partir du texte de l'app : npm run pages-legales
import { mkdirSync, writeFileSync } from 'node:fs';
import { CONDITIONS, CONFIDENTIALITE, type PageLegale } from '../src/contenu/legal.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const page = (p: PageLegale) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titre)} · Aurore</title>
<style>
body{margin:0;background:#F6EED8;color:#1E293B;font:16px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 20px 80px}
h1{font-size:32px;line-height:1.2;margin:0 0 16px}h2{font-size:20px;margin:36px 0 8px}
.intro{color:#475569;font-size:17px}p{margin:0 0 12px}a{color:#1E293B}
</style></head><body><main>
<p><a href="/">← Aurore</a></p>
<h1>${esc(p.titre)}</h1>
<p class="intro">${esc(p.intro)}</p>
${p.sections.map((s) => `<h2>${esc(s.titre)}</h2>\n${s.paragraphes.map((x) => `<p>${esc(x)}</p>`).join('\n')}`).join('\n')}
</main></body></html>
`;
mkdirSync('pages-legales', { recursive: true });
writeFileSync('pages-legales/confidentialite.html', page(CONFIDENTIALITE));
writeFileSync('pages-legales/conditions.html', page(CONDITIONS));
console.log('pages-legales/confidentialite.html et pages-legales/conditions.html générées');
