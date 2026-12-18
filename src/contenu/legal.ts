// Pages légales d'Aurore : la même source sert à l'app et aux pages du site (npm run pages-legales).
// shortcut: à compléter avant la publication — remplacer les deux valeurs ci-dessous.
export const EDITEUR = '[Prénom Nom]';
export const CONTACT = '[adresse email de contact]';
export const MAJ = '18 décembre 2026';

export type Section = { titre: string; paragraphes: string[] };
export type PageLegale = { titre: string; intro: string; sections: Section[] };

export const CONFIDENTIALITE: PageLegale = {
  titre: 'Politique de confidentialité',
  intro: `Aurore est un espace de soutien pour les personnes qui traversent un trouble des conduites alimentaires et pour leurs proches. Ce que tu y écris est intime : on en prend soin. Cette page t'explique simplement ce qu'on garde, pourquoi, où, et comment tout effacer.`,
  sections: [
    { titre: 'Qui est responsable de tes données', paragraphes: [
      `Aurore est éditée par ${EDITEUR}, qui est responsable du traitement de tes données. Pour toute question : ${CONTACT}.`,
    ] },
    { titre: "Ce qu'Aurore enregistre", paragraphes: [
      `Ton compte : ton adresse email, ou l'identifiant que te donne Apple si tu te connectes avec Apple (Apple peut masquer ta vraie adresse). Ton mot de passe n'est jamais stocké en clair.`,
      `Ton espace : le côté que tu as choisi (personne concernée ou proche), ton prénom ou surnom, et ce que tu écris dans l'app — journal, raisons d'avancer, victoires, objectifs, envies, mot doux, rendez-vous, contacts d'urgence, favoris, humeur, et tes conversations avec l'assistant des proches.`,
      `Tes réglages : ambiance, heure du petit mot du matin, rappels.`,
      `Tes photos restent sur ton téléphone : seule une référence interne est enregistrée, l'image n'est jamais envoyée sur nos serveurs.`,
      `Aurore ne demande jamais de poids, de calories ni aucune mesure du corps. Pas de publicité, pas de traceurs publicitaires, et on ne vend ni ne partage tes données à des fins commerciales.`,
    ] },
    { titre: 'Des données qui peuvent concerner ta santé', paragraphes: [
      `Ce que tu écris peut révéler des informations sur ta santé ou celle d'un proche. Ce sont des données sensibles : on ne les traite qu'avec ton consentement explicite, que tu donnes à la création de ton espace (article 9.2.a du RGPD). Tu peux le retirer à tout moment en supprimant ton compte.`,
    ] },
    { titre: 'Pourquoi', paragraphes: [
      `Uniquement pour faire fonctionner Aurore : garder ton espace, le retrouver si tu changes de téléphone, et te proposer les fonctionnalités que tu utilises. Les notifications (petit mot du matin, rappels) sont programmées directement sur ton téléphone.`,
      `Assistant des proches : quand tu lui écris, ton message et le fil de la conversation (avec un court résumé de vos échanges précédents, pour qu'il s'en souvienne) sont envoyés pour générer sa réponse. Évite d'y écrire le nom complet ou des informations permettant d'identifier la personne que tu accompagnes.`,
    ] },
    { titre: 'Où sont tes données', paragraphes: [
      `Ton espace est hébergé par Supabase, sur des serveurs situés en Irlande (Union européenne). Chaque compte n'a accès qu'à ses propres données.`,
      `Les messages de l'assistant des proches transitent par Cloudflare et sont traités par Anthropic (modèle Claude), aux États-Unis, uniquement pour produire la réponse. Anthropic n'utilise pas ces messages pour entraîner ses modèles. Ce transfert hors de l'Union européenne est encadré par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne).`,
      `Si tu te connectes avec Apple, Apple vérifie ton identité selon sa propre politique de confidentialité.`,
    ] },
    { titre: 'Combien de temps', paragraphes: [
      `Tes données sont gardées tant que ton compte existe. Quand tu supprimes ton compte (Réglages → Supprimer mon compte), tout est effacé de nos serveurs immédiatement et définitivement. Ce qui est enregistré sur ton téléphone disparaît quand tu supprimes l'app.`,
    ] },
    { titre: 'Tes droits', paragraphes: [
      `Tu peux à tout moment accéder à tes données, les corriger, les récupérer, t'opposer à leur traitement, retirer ton consentement ou tout effacer. La suppression se fait directement dans l'app ; pour le reste, écris à ${CONTACT}. On te répond sous un mois maximum.`,
      `Si tu penses que tes droits ne sont pas respectés, tu peux contacter la CNIL (cnil.fr).`,
    ] },
    { titre: 'Les plus jeunes', paragraphes: [
      `Aurore est ouverte à tous les âges. Si tu as moins de 15 ans, la loi demande que tu acceptes cette politique avec un de tes parents (ou la personne qui a l'autorité parentale) : lisez-la ensemble avant de créer ton espace.`,
    ] },
    { titre: 'Changements', paragraphes: [
      `Si cette politique change de façon importante, on te prévient dans l'app. Dernière mise à jour : ${MAJ}.`,
    ] },
  ],
};

export const CONDITIONS: PageLegale = {
  titre: "Conditions générales d'utilisation",
  intro: `Ces conditions expliquent comment fonctionne Aurore et ce à quoi on s'engage, de chaque côté. En créant ton espace, tu les acceptes.`,
  sections: [
    { titre: "Ce qu'est Aurore", paragraphes: [
      `Aurore est une application gratuite de soutien, pour les personnes qui traversent un trouble des conduites alimentaires (TCA) et pour leurs proches. Elle propose des outils pour avancer à son rythme, des témoignages, des idées d'attention et, pour les proches, un assistant pour poser ses questions.`,
    ] },
    { titre: "Aurore n'est pas un service médical", paragraphes: [
      `Aurore t'accompagne mais ne remplace pas un suivi médical ou psychologique, un diagnostic ni un traitement. Les personnes qui ont créé Aurore ne sont pas des professionnels de santé.`,
      `En cas d'urgence, appelle le 15 ou le 112. Si tu as des idées suicidaires ou si tu t'inquiètes pour quelqu'un : 3114 (gratuit, 24h/24). Anorexie Boulimie Info Écoute : 09 69 325 900. Ces numéros sont toujours accessibles dans l'app.`,
    ] },
    { titre: 'Ton compte', paragraphes: [
      `Un compte correspond à un seul côté : personne concernée ou proche. Ce choix est fait une fois pour toutes ; pour l'autre côté, il faut un autre compte.`,
      `Garde ton mot de passe pour toi. Tu peux supprimer ton compte à tout moment depuis les Réglages : tout est alors effacé.`,
      `Aurore est ouverte à tous les âges. Avant 15 ans, ton espace doit être créé avec l'accord d'un de tes parents.`,
    ] },
    { titre: "L'assistant des proches", paragraphes: [
      `Ses réponses sont générées automatiquement par une intelligence artificielle. Elles sont pensées pour être prudentes et bienveillantes, mais elles peuvent contenir des erreurs : elles ne remplacent pas l'avis d'un professionnel, et ne doivent pas servir à prendre une décision médicale.`,
      `Il ne donne jamais de chiffres de poids ou de calories, et oriente vers l'aide d'urgence dès qu'une situation semble grave.`,
    ] },
    { titre: 'Les témoignages', paragraphes: [
      `Les témoignages sont des histoires réelles, partagées avec l'accord de leurs auteurs. Ils ne contiennent ni chiffres liés au corps ni images avant/après. Ils reflètent un parcours personnel, pas un conseil médical.`,
    ] },
    { titre: 'Bon usage', paragraphes: [
      `Aurore est un espace de douceur : n'y écris rien d'illégal ou de blessant envers quelqu'un, et n'essaie pas de détourner l'app ou l'assistant de leur but.`,
    ] },
    { titre: 'Ce que tu écris', paragraphes: [
      `Ce que tu écris dans Aurore t'appartient. On s'en sert seulement pour faire fonctionner ton espace, comme expliqué dans la politique de confidentialité.`,
    ] },
    { titre: 'Disponibilité et responsabilité', paragraphes: [
      `On fait de notre mieux pour qu'Aurore fonctionne sans interruption et sans erreur, sans pouvoir le garantir. Aurore ne peut pas être tenue responsable des décisions prises à partir de son contenu, qui reste un soutien et non un avis professionnel.`,
    ] },
    { titre: 'Changements', paragraphes: [
      `Ces conditions peuvent évoluer ; en cas de changement important, on te prévient dans l'app. Dernière mise à jour : ${MAJ}.`,
    ] },
    { titre: 'Mentions légales', paragraphes: [
      `Éditeur : ${EDITEUR}. Contact : ${CONTACT}.`,
      `Hébergement des données : Supabase Inc., serveurs situés en Irlande (Union européenne).`,
      `Ces conditions sont soumises au droit français.`,
    ] },
  ],
};
