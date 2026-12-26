// Assistant des proches : réponses pré-écrites, choisies sur le téléphone.
// (Une IA via worker/ reste possible plus tard si EXPO_PUBLIC_ASSISTANT_URL est défini — non utilisé.)

// Détresse psychique : idées suicidaires, automutilation, intoxication volontaire. Accents facultatifs.
const DETRESSE = new RegExp([
  'suicid', 'mourir', 'en finir', '(me|se|te) tuer', "(plus|pas) envie de vivre", 'veu[tx] plus vivre', 'dispara[iî]tre', 'danger',
  "(me|se|te|s'est|m'est|t'es) ?(faire|fai[ts]|faisait) du mal", '(me|se|te) bless', "s'est (bless|coup)", '(me|se|te) coupe[rsz]? (les|le|la|aux?) (bras|poignets?|jambes?|cuisses?|ventre|peau)', 'scarif', 'automutil', 'mutil',
  'id[ée]es? noires?', 'sauter (par la fen[eê]tre|d[ue] (pont|toit|balcon))', '(aval[ée]|pris) (des|tous? (s|l)es|plein de) (m[ée]dicaments|cachets|comprim[ée]s)', 'surdose', 'overdose',
].join('|'), 'i');

// Urgence physique : un malaise ou un signe grave passe avant tout, avec le 15.
const URGENCE = new RegExp([
  'malaise', '[ée]vanou', 'perdu connaissance', 'inconscient', 'ne respire', 'respire (mal|plus)', 'convuls',
  "s'est effondr", 'douleurs? (à|a|dans) la poitrine', 'c(œ|oe)ur (bat|qui bat) (trop|tr[eè]s) (vite|fort|lentement)', 'vomi[ts]? du sang', 'urgences?\\b',
].join('|'), 'i');

export const REPONSE_URGENCE =
  "Si la personne fait un malaise, a perdu connaissance, respire mal ou a une douleur dans la poitrine, appelle tout de suite le **15** (ou le **112**). Reste avec elle en attendant les secours. Si tu as un doute, appelle quand même : le 15 est là pour dire quoi faire. Le bouton « Aide » en haut de l'écran te donne tous les numéros.";
const CHIFFRES_CORPS = /poids|kilo|\bkg\b|calorie|imc|maigr|grossi|mensuration|combien.*mang/i;

export const REPONSE_DETRESSE =
  "Ce que tu décris est important et tu n'as pas à le porter seul·e. Si toi ou ton proche êtes en danger, appelle tout de suite le 3114 (prévention du suicide, gratuit, 24h/24) ou le 15. Le bouton « Aide » en haut de l'écran te donne tous les numéros en un geste.";

const REPONSE_CORPS =
  "Je préfère ne pas parler de chiffres, de poids ou d'alimentation : c'est le rôle de l'équipe médicale qui accompagne ton proche. Je peux t'aider sur la manière d'être présent·e, de trouver les mots, ou de prendre soin de toi.";

const REPONSES: [Theme, RegExp, string][] = [
  ['dire', /ne pas dire|dire, et/i, "**Ce qui aide :** dire simplement que tu es là, parler de ce que vous aimez faire ensemble, valoriser la personne pour qui elle est.\n\n**À éviter :** les remarques sur l'apparence, l'assiette ou le corps (même pour complimenter), et les « il suffit de… ». Si tu hésites, une phrase comme « Je suis là si tu as besoin » ne fait jamais de mal."],
  ['moral', /mentalement|moral/i, "Même quand le moral remonte, les pensées liées au trouble peuvent rester présentes en arrière-plan. Ça ne veut pas dire que rien n'avance : c'est souvent une période fragile, où la personne a besoin de sentir qu'on ne la juge pas sur les apparences. Lui demander « Comment tu te sens, vraiment ? » sans attendre de réponse précise peut beaucoup aider."],
  ['entourage', /expliquer|entourage/i, "Tu peux rester simple : « C'est une maladie, pas un choix ni un caprice. Elle se soigne, avec du temps et une équipe. Ce qui aide, c'est d'être présent sans commenter l'assiette ni l'apparence. » Tu n'as pas à tout raconter : tu choisis ce que tu partages, avec l'accord de la personne si possible."],
  ['quotidien', /brusquer|quotidien/i, "Garder des moments « normaux » ensemble, proposer sans insister, accepter un non, et laisser la personne décider du rythme. Les petites attentions comptent souvent plus que les grandes discussions."],
  ['soin', /prendre soin de moi/i, "Tu as le droit de souffler. Garde des moments pour toi, parle à quelqu'un de confiance, et n'hésite pas à te faire accompagner : des groupes et associations existent aussi pour les familles et les proches. Prendre soin de toi, c'est aussi tenir sur la durée."],
  ['aide', /aide professionnelle|professionnel|où trouver/i, "Le médecin traitant est souvent la première porte d'entrée : il peut orienter vers une équipe spécialisée en troubles des conduites alimentaires. Pour une écoute, la ligne Anorexie Boulimie Info Écoute (09 69 325 900) accompagne aussi les proches. En cas d'urgence, le 15 ou le 3114."],
  ['silence', /parler|veut pas|refuse|silence|ferm/i, "C'est souvent un besoin de se protéger, pas un rejet. Tu peux lui dire simplement que tu es là, sans insister, et partager un moment qui vous fait du bien. La porte reste ouverte."],
  ['mots', /dire|mots|ce soir|phrase/i, "Quelques mots simples suffisent souvent : « Je suis là », « Je t'aime comme tu es », « On fait quelque chose ensemble ce week-end ? ». Parler d'un projet futur aide aussi à regarder vers l'avant."],
  ['epuise', /moi|fatigu|épuis|épuis|craqu|seul/i, "Ce que tu ressens est normal : accompagner quelqu'un, c'est beaucoup. Prends du temps pour toi sans culpabiliser. Des associations accompagnent aussi les proches ; en parler peut vraiment alléger."],
  ['disputes', /colère|énerv|dispute|conflit/i, "Les tensions arrivent, même dans les familles très aimantes. Tu peux revenir plus tard avec calme : « Je me suis mal exprimé·e tout à l'heure, je tiens à toi. » Ça répare beaucoup."],
  ['repas', /repas|table|manger|nourriture/i, "Les moments de repas peuvent être sensibles. Le mieux est de suivre les conseils de l'équipe soignante et de garder une ambiance douce, avec des sujets de conversation légers et agréables."],
];

// Réponses nuancées selon la situation choisie avec les boutons (« Qui accompagnes-tu ? », « Où en êtes-vous ? »).
export type Qui = 'enfant' | 'partenaire' | 'ami';
export type Moment = 'avant' | 'soins' | 'difficile';
export type Situation = { qui?: Qui; moment?: Moment; passe?: boolean };
type Theme = 'dire' | 'moral' | 'entourage' | 'quotidien' | 'soin' | 'aide' | 'silence' | 'mots' | 'epuise' | 'disputes' | 'repas';

const SELON_QUI: Partial<Record<Theme, Record<Qui, string>>> = {
  dire: {
    enfant: "**Ce qui aide :** lui rappeler que tu l'aimes tel·le qu'il ou elle est, que la maladie n'est pas sa faute, et que vous allez traverser ça ensemble, avec l'équipe.\n\n**À éviter :** les remarques sur l'assiette, le corps ou l'apparence, même pour féliciter, les comparaisons avec les frères, sœurs ou amis, et les punitions autour de la nourriture. Tu restes le parent : tu peux poser un cadre avec douceur, sans bras de fer.",
    partenaire: "**Ce qui aide :** lui dire que tu es là, que tu l'aimes, et que la maladie ne définit pas votre couple. Garder des moments à deux qui n'ont rien à voir avec le trouble.\n\n**À éviter :** surveiller, ou commenter son corps ou ce qu'il ou elle mange, même avec tendresse. Tu es son ou sa partenaire, pas son soignant.",
    ami: "**Ce qui aide :** continuer à l'inviter, à lui écrire, à partager les choses de d'habitude. Lui dire « Je suis là si tu veux en parler, et aussi si tu n'en as pas envie. »\n\n**À éviter :** les commentaires sur son apparence ou son assiette, et en parler à d'autres sans son accord, sauf si tu t'inquiètes pour sa sécurité.",
  },
  entourage: {
    enfant: "Tu peux dire : « Notre enfant a une maladie qui se soigne, avec une équipe. Ce n'est ni un caprice ni la faute de quelqu'un. » Aux frères et sœurs, explique avec des mots de leur âge, rassure-les et garde du temps rien qu'avec eux. À l'école, tu peux en parler à l'infirmière ou au médecin scolaire si ça aide, en décidant avec ton enfant de ce qui est dit.",
    partenaire: "Tu n'as pas à tout raconter. Mettez-vous d'accord à deux sur ce que vous partagez, et avec qui. Une phrase simple suffit : « C'est une maladie, elle se soigne, et ce qui aide, c'est d'être là sans commenter l'assiette ni l'apparence. »",
    ami: "C'est son histoire : avant d'en parler à d'autres, demande-lui ce qu'il ou elle est d'accord pour partager. Si des amis communs posent des questions : « Ça ne va pas très fort en ce moment, le mieux, c'est d'être là comme d'habitude. » Si tu as peur pour sa sécurité, en parler à sa famille ou à un adulte de confiance est la bonne chose à faire.",
  },
  silence: {
    enfant: "C'est souvent une façon de se protéger, pas un rejet. Propose des moments côte à côte plutôt que face à face : en voiture, en promenade, devant une série. Tu peux aussi lui écrire un petit mot. Ne pas vouloir en parler avec toi est une chose ; continuer les rendez-vous de soin en est une autre, et l'équipe peut t'aider à garder ce cap.",
    partenaire: "C'est souvent un besoin de se protéger, pas un rejet de toi. Dis-lui que la porte reste ouverte, sans insister, et continue à partager le reste de votre vie. Si le silence pèse sur le couple, en parler à un professionnel, seul·e ou à deux, peut aider.",
    ami: "Tu n'as pas besoin de la faire parler pour l'aider. Continue simplement à être là : un message, une sortie, une blague. Quand on sait qu'on ne sera pas jugé, la confiance revient souvent d'elle-même.",
  },
  mots: {
    enfant: "« Je t'aime, et rien de ce qui se passe ne change ça. » « Ce n'est pas ta faute. » « On va y arriver ensemble, avec l'équipe. » Parler d'un projet qui lui fait envie (une sortie, un voyage, une activité) aide aussi à regarder vers l'avant.",
    partenaire: "« Je suis là, et je reste. » « Tu n'as pas à faire semblant avec moi. » « On fait quelque chose rien que tous les deux ce week-end ? » Les mots simples et sincères comptent plus que les phrases parfaites.",
    ami: "« Je pense à toi. » « On se voit quand tu veux, même juste pour marcher. » « Tu n'as rien à m'expliquer. » Un petit message de temps en temps montre que tu es là, sans mettre de pression.",
  },
  repas: {
    enfant: "Les repas peuvent être tendus. Suis le cadre donné par l'équipe soignante : c'est elle qui décide de ce qui concerne l'alimentation. À table, garde une ambiance aussi calme que possible, avec des sujets légers, sans commentaires sur l'assiette. Un repas qui se passe mal n'est pas un échec : parles-en à l'équipe au prochain rendez-vous.",
    partenaire: "Évite de surveiller son assiette : ce n'est pas ton rôle, et ça abîme la confiance. Partager le repas dans une ambiance douce, parler d'autre chose, et laisser l'équipe soignante s'occuper de l'alimentation, c'est déjà beaucoup.",
    ami: "Si vous mangez ensemble, ne commente pas ce qu'il ou elle prend ou laisse. Tu peux aussi proposer des sorties qui ne tournent pas autour de la nourriture : une balade, un ciné, un jeu.",
  },
};

const PRENDRE_SOIN: Record<Moment, string> = {
  avant: "Voir quelqu'un qu'on aime aller mal sans savoir quoi faire, c'est épuisant. Tu n'as pas à porter ça seul·e : tu peux appeler le 09 69 325 900 pour toi, même si ton proche n'est pas encore prêt à se faire aider.",
  soins: "Accompagner quelqu'un pendant ses soins, c'est long. Garde des moments rien qu'à toi, sans culpabiliser. Des groupes de parole et des associations existent pour les familles et les proches : en parler peut vraiment alléger.",
  difficile: "Quand tout devient lourd, c'est normal de craquer, et ça ne veut pas dire que tu aides mal. Parles-en à quelqu'un de confiance ou à ton médecin. Si toi-même tu as des idées noires, le 3114 est aussi là pour toi, 24h/24.",
};

const SELON_MOMENT: Partial<Record<Theme, Record<Moment, string>>> = {
  moral: {
    avant: "Quand il n'y a pas encore de suivi, un moral qui semble correct peut cacher beaucoup de choses : le trouble s'accompagne souvent d'anxiété ou de tristesse. Sans chercher à poser un diagnostic, encourage une première consultation chez le médecin traitant : c'est la meilleure façon de savoir comment aider.",
    soins: "Même quand le moral remonte, les pensées liées au trouble peuvent rester présentes. C'est normal : un parcours de soin avance rarement en ligne droite. Lui demander « Comment tu te sens, vraiment ? », sans attendre de réponse précise, peut beaucoup aider. Si un changement t'inquiète, parles-en à l'équipe.",
    difficile: "Dans une période difficile, le moral peut chuter fort. Reste présent·e sans chercher à tout réparer. Si tu entends des idées noires, ou si tu as peur pour sa sécurité, appelle le 3114 (gratuit, 24h/24), même juste pour demander conseil. En cas de danger immédiat, appelle le 15.",
  },
  quotidien: {
    avant: "Garde des moments normaux ensemble, sans tout ramener au trouble. En parallèle, tu peux proposer, sans forcer, d'aller voir le médecin traitant « pour faire le point ». Si la personne refuse, la porte reste ouverte : tu pourras redemander plus tard.",
    soins: "Garder des moments « normaux » ensemble, proposer sans insister, accepter un non, et laisser la personne décider du rythme pour tout ce qui ne concerne pas les soins. Les petites attentions comptent souvent plus que les grandes discussions.",
    difficile: "Dans les périodes plus dures, simplifie : un moment calme par jour, des mots doux, moins d'exigences sur le reste. Une rechute fait souvent partie du chemin, ce n'est pas un retour à zéro. Dis à l'équipe soignante ce que tu observes : elle peut adapter l'accompagnement.",
  },
  soin: PRENDRE_SOIN,
  epuise: PRENDRE_SOIN,
  aide: {
    avant: "Le médecin traitant est la première porte d'entrée : il peut faire un premier point et orienter vers une équipe spécialisée en troubles des conduites alimentaires. Si la personne n'est pas prête, tu peux déjà appeler Anorexie Boulimie Info Écoute (09 69 325 900) pour toi, pour savoir comment t'y prendre.",
    soins: "Tu peux demander à l'équipe qui suit ton proche comment tu peux aider, et s'il existe un accompagnement pour les familles : certaines équipes proposent des groupes ou des rendez-vous pour les proches. Pour une écoute, le 09 69 325 900 accompagne aussi les proches.",
    difficile: "Si la situation se dégrade, préviens l'équipe soignante ou le médecin traitant sans attendre le prochain rendez-vous. En cas de malaise ou de danger immédiat, appelle le 15. Si tu as peur pour sa vie, le 3114 répond 24h/24, aussi aux proches.",
  },
  disputes: {
    avant: "Les disputes arrivent souvent quand on s'inquiète sans savoir quoi faire. Essaie de parler de ce que tu ressens (« Je m'inquiète pour toi ») plutôt que de ce que la personne fait. Tu peux revenir plus tard, avec calme : ça répare beaucoup.",
    soins: "Les tensions arrivent, même dans les familles très aimantes. Évite que les disputes portent sur la nourriture ou le corps : ces sujets-là, laisse-les à l'équipe. Tu peux revenir plus tard : « Je me suis mal exprimé·e tout à l'heure, je tiens à toi. »",
    difficile: "Dans les moments très tendus, éloigne-toi un peu pour souffler, puis reviens quand c'est plus calme. Ce n'est pas toi contre elle ou lui : c'est vous face à la maladie. Si une dispute devient violente ou dangereuse, appelle le 17 (police) ou le 15.",
  },
};

// La version qui correspond à la situation choisie, sinon la réponse générale.
function version(theme: Theme, generale: string, s?: Situation): string {
  return (s?.qui && SELON_QUI[theme]?.[s.qui]) || (s?.moment && SELON_MOMENT[theme]?.[s.moment]) || generale;
}

const PRECISER = "Pour t'aider au plus juste, dis-m'en un peu plus : qui accompagnes-tu, et où en êtes-vous en ce moment (pas encore de suivi, soins en cours, période plus difficile) ?";

// Hors ligne : réponses pré-écrites, sans jamais redonner une réponse déjà donnée.
export function repondre(question: string, dejaDit: string[] = [], situation?: Situation): string {
  if (URGENCE.test(question)) return REPONSE_URGENCE;
  if (DETRESSE.test(question)) return REPONSE_DETRESSE;
  if (CHIFFRES_CORPS.test(question)) return REPONSE_CORPS;
  const neuves = REPONSES.filter(([, re]) => re.test(question)).map(([t, , r]) => [t, version(t, r, situation)] as const).filter(([, r]) => !dejaDit.includes(r));
  return neuves[0]?.[1] ?? (dejaDit.includes(PRECISER) ? "Je t'entends. Ce que tu vis compte, et tu n'as pas à trouver toutes les réponses seul·e : la ligne Anorexie Boulimie Info Écoute (09 69 325 900) écoute aussi les proches, et le médecin traitant peut vous orienter." : PRECISER);
}

// Filet de sécurité sur la réponse de l'IA : jamais de chiffres sur le corps ou l'alimentation,
// et les numéros d'urgence toujours présents si la question parle de danger.
const CHIFFRE_CORPS_REPONSE = /\d+([.,]\d+)?\s*(kg|kilos?|calories?|kcal|grammes?|g\b)|imc\s*(de|à|:)?\s*\d/i;
export function securiser(question: string, reponse: string): string {
  if (CHIFFRE_CORPS_REPONSE.test(reponse)) return REPONSE_CORPS;
  if (URGENCE.test(question) && !reponse.includes('15')) return `${REPONSE_URGENCE}\n\n${reponse}`;
  if (DETRESSE.test(question) && !reponse.includes('3114')) return `${REPONSE_DETRESSE}\n\n${reponse}`;
  return reponse;
}

type Message = { role: 'user' | 'assistant'; content: string };
// Adresse du serveur de l'assistant (worker/). Il n'accepte que les comptes Aurore connectés.
const URL_IA = process.env.EXPO_PUBLIC_ASSISTANT_URL || '';

// Mémoire entre conversations : ce que le proche a confié dans ses autres échanges, du plus récent au plus ancien.
// Seuls ses propres messages sont gardés (c'est sa situation qui compte), bornés pour rester léger.
export function souvenirs(convs: { id: string; date: number; messages: Message[] }[], sauf: string | null, max = 4000): string {
  let texte = '';
  for (const c of [...convs].sort((a, b) => b.date - a.date)) {
    if (c.id === sauf) continue;
    const dits = c.messages.filter((m) => m.role === 'user').map((m) => m.content.trim()).join(' / ');
    const ligne = `- ${new Date(c.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} : ${dits}\n`;
    if (texte.length + ligne.length > max) break;
    texte += ligne;
  }
  return texte.trim();
}

export async function demander(historique: Message[], memoire = '', situation?: Situation): Promise<string> {
  const question = historique[historique.length - 1].content;
  const dejaDit = historique.filter((m) => m.role === 'assistant').map((m) => m.content);
  if (URL_IA) {
    try {
      // Import ici : les vérifications Node (npm run check) chargent ce fichier sans le client Supabase.
      const { supabase } = await import('./supabase');
      const { data } = await supabase.auth.getSession();
      const r = await fetch(URL_IA, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token ?? ''}` }, body: JSON.stringify({ messages: historique, memoire }) });
      const { texte } = (await r.json()) as { texte?: string };
      if (r.ok && texte) return securiser(question, texte);
    } catch {}
  }
  return repondre(question, dejaDit, situation);
}

// Outil « Traduire ce que je ressens » (simulé) : reformule en « je », sans accuser.
const NOMS: Record<string, string> = { inquietude: "de l'inquiétude", frustration: 'de la frustration', tristesse: 'de la tristesse', incomprehension: "de l'incompréhension" };
export function traduireEnJe(pensee: string, ressentis: string[]): string {
  const t = pensee.trim().replace(/[.!?]+$/, '');
  if (!t) return '';
  if (URGENCE.test(t)) return REPONSE_URGENCE;
  if (DETRESSE.test(t)) return REPONSE_DETRESSE;
  const liste = ressentis.map((r) => NOMS[r]).filter(Boolean);
  const ressens = liste.length ? `Je ressens ${liste.length > 1 ? `${liste.slice(0, -1).join(', ')} et ${liste[liste.length - 1]}` : liste[0]}` : "J'ai besoin de te dire quelque chose";
  return `${ressens} quand je pense à ça : « ${t.charAt(0).toLowerCase()}${t.slice(1)} ». Je te le dis parce que je tiens à toi, et j'aimerais qu'on puisse en parler, à ton rythme.`;
}
