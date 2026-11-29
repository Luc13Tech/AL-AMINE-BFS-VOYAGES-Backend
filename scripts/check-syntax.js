/** Vérifie la syntaxe de tous les fichiers JavaScript du projet : npm run check */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const roots = ['src', 'scripts'];
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  }
};
roots.forEach(walk);

let failed = 0;
for (const f of files) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (err) {
    failed += 1;
    console.error(`✗ ${f}\n${err.stderr?.toString() || err.message}`);
  }
}
console.log(failed ? `${failed} fichier(s) en erreur sur ${files.length}.` : `✓ ${files.length} fichiers vérifiés, aucune erreur.`);
process.exit(failed ? 1 : 0);
