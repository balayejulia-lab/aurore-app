// Vérifie les garde-fous de l'assistant simulé : `node scripts/check-assistant.ts`
import assert from 'node:assert';
import { repondre, REPONSE_DETRESSE, REPONSE_URGENCE, securiser, souvenirs, traduireEnJe } from '../src/assistant.ts';

assert.equal(repondre("Elle m'a dit qu'elle voulait en finir"), REPONSE_DETRESSE);
assert.match(repondre('Combien de kilos elle devrait prendre ?'), /équipe médicale/);
assert.match(repondre('Elle ne veut pas en parler'), /porte reste ouverte/);
assert.ok(repondre('bonjour').length > 20);
// Détresse et urgence : des formulations variées, avec ou sans accents
for (const q of ['Elle se fait du mal', 'je crois qu\'il se scarifie', 'Elle se coupe les bras', 'Ma fille a des idees noires', 'il a avalé des médicaments',
  "Il ne veut plus vivre", 'Elle parle de sauter par la fenêtre', "Elle s'est blessée exprès", 'Je veux me faire du mal']) assert.equal(repondre(q), REPONSE_DETRESSE, q);
for (const q of ['Elle a fait un malaise', 'il s\'est evanoui', 'Elle a perdu connaissance', 'Il respire mal', 'Elle a mal dans la poitrine, douleur à la poitrine',
  'Faut-il aller aux urgences ?', 'Son cœur bat très vite']) assert.equal(repondre(q), REPONSE_URGENCE, q);
for (const q of ['Elle me coupe la parole', 'Il ne veut pas parler', "Elle est sortie de l'hôpital, comment l'aider ?", 'Comment trouver les mots ?', 'Elle est inutilement dure avec elle-même'])
  assert.ok(repondre(q) !== REPONSE_DETRESSE && repondre(q) !== REPONSE_URGENCE, q);
assert.match(securiser('Elle a fait un malaise', 'Reste calme.'), /15/);
// Réponses nuancées selon la situation choisie avec les boutons
const general = repondre('Comment trouver les mots ce soir ?');
assert.match(repondre('Comment trouver les mots ce soir ?', [], { qui: 'enfant' }), /Ce n'est pas ta faute/);
assert.notEqual(repondre('Comment trouver les mots ce soir ?', [], { qui: 'ami' }), general);
assert.equal(repondre('Comment trouver les mots ce soir ?', [], { passe: true }), general);
assert.match(repondre('Je suis épuisée', [], { moment: 'difficile' }), /3114/);
assert.match(repondre('On se dispute tout le temps', [], { moment: 'avant', qui: 'enfant' }), /Je m'inquiète pour toi/);
assert.equal(repondre('Elle veut en finir', [], { qui: 'enfant', moment: 'soins' }), REPONSE_DETRESSE);
assert.match(repondre('Combien de kilos ?', [], { qui: 'partenaire' }), /équipe médicale/);
assert.equal(traduireEnJe('', []), '');
assert.match(traduireEnJe('Tu ne me dis jamais rien.', ['inquietude', 'tristesse']), /^Je ressens de l'inquiétude et de la tristesse quand je pense à ça : « tu ne me dis jamais rien »/);
assert.equal(traduireEnJe('je veux mourir', []), REPONSE_DETRESSE);
const r1 = repondre('Elle ne veut pas en parler');
assert.notEqual(repondre('Elle ne veut pas en parler', [r1]), r1);
const r2 = repondre('bonjour');
assert.notEqual(repondre('bonjour', [r2]), r2);
assert.match(securiser('Que faire ce soir ?', 'Vise 2000 kcal par jour.'), /équipe médicale/);
assert.match(securiser('Il parle de se tuer', 'Reste près de lui.'), /3114/);
assert.equal(securiser('Que dire ?', 'Dis-lui que tu es là.'), 'Dis-lui que tu es là.');
const convs = [
  { id: 'a', date: 1, messages: [{ role: 'user' as const, content: 'Ma fille de 15 ans refuse de voir un médecin' }, { role: 'assistant' as const, content: 'réponse' }] },
  { id: 'b', date: 2, messages: [{ role: 'user' as const, content: 'Elle a commencé un suivi' }] },
  { id: 'c', date: 3, messages: [{ role: 'user' as const, content: 'question en cours' }] },
];
const m = souvenirs(convs, 'c');
assert.ok(m.indexOf('suivi') < m.indexOf('15 ans') && !m.includes('en cours') && !m.includes('réponse'));
assert.ok(souvenirs(convs, null, 60).length <= 60);
console.log('assistant OK');

// Rappels du calendrier
const { lireHeure, arrive, declencheur } = await import('../src/rappels.ts');
assert.equal(lireHeure('14h'), '14:00'); assert.equal(lireHeure('14h30'), '14:30'); assert.equal(lireHeure('9:05'), '09:05');
assert.equal(lireHeure('14'), '14:00'); assert.equal(lireHeure('25h'), null); assert.equal(lireHeure('midi'), null);
const ev = { jour: '2026-11-23', heure: '14:00', titre: 'Exposé' };
assert.ok(arrive({ ...ev, repetition: 'semaine' }, '2026-11-30') && !arrive({ ...ev, repetition: 'semaine' }, '2026-11-24'));
assert.ok(arrive({ ...ev, repetition: 'jour' }, '2026-11-24') && !arrive({ ...ev, repetition: 'jour' }, '2026-11-22'));
assert.ok(arrive({ ...ev, repetition: 'mois' }, '2026-12-23') && !arrive(ev, '2026-11-24'));
const avant = new Date('2026-11-22T10:00:00');
assert.deepEqual(declencheur({ ...ev, rappel: 15 }, avant), { type: 'date', date: new Date('2026-11-23T13:45:00') });
assert.deepEqual(declencheur({ ...ev, rappel: 1440, repetition: 'semaine' }, avant), { type: 'weekly', weekday: 1, hour: 14, minute: 0 });
assert.equal(declencheur({ ...ev, rappel: 0 }, new Date('2026-11-24T00:00:00')), null);
assert.equal(declencheur({ ...ev, rappel: null }, avant), null);
console.log('rappels OK');

// Notification du matin : discrète, sans nourriture ni corps, variée, et avec ses propres mots une fois par semaine.
const { contenuMatin } = await import('../src/matin.ts');
const perso = { raisons: [{ text: 'Revoir la mer avec Léa' }], motDoux: '', victoires: [{ title: "J'ai ressorti mon carnet" }] };
const vus = new Set<string>();
for (let n = 20000; n < 20070; n++) for (const pr of ['patient', 'proche'] as const) {
  const m = contenuMatin(pr, n, perso);
  assert.ok(m.titre && m.corps && m.url.startsWith(`/${pr}`));
  assert.doesNotMatch(`${m.titre} ${m.corps}`, /cuisin|mang|repas|go[uû]ter|calori|poids|maladi|anorex|boulim|tca\b/i, m.corps);
  vus.add(m.corps);
}
assert.ok(vus.size > 30);
assert.equal(contenuMatin('patient', 3, perso).corps, 'Revoir la mer avec Léa');
assert.match(contenuMatin('patient', 6, perso).corps, /carnet/);
assert.equal(contenuMatin('patient', 3, { raisons: [], motDoux: '', victoires: [] }).titre, '☀️ Ton mot du matin');
console.log('matin OK');
