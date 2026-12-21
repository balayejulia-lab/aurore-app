import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { Situation } from './assistant';
import { supabase } from './supabase';
import { clair, sombre } from './theme';

// Les données de chaque compte vivent sur le téléphone (accès immédiat, même hors connexion)
// et sont copiées sur le serveur Aurore pour les retrouver sur un autre téléphone.
export type Profil = 'patient' | 'proche';
export type Ambiance = 'system' | 'light' | 'dark';
export type Favori = { id: string; type: string; texte: string; auteur?: string; resume?: string; lien?: string };
export type Page = { id: string; content: string; date: number };
export type Raison = { id: string; text: string };
export type Victoire = { id: string; title: string; shared: string[] };
export type Evenement = { id: string; jour: string; titre: string; heure: string; lieu: string; note: string; rappel?: number | null; repetition?: 'non' | 'jour' | 'semaine' | 'mois'; notifs?: string[] };
export type Contact = { id: string; nom: string; tel: string };
export type Etape = { text: string; done: boolean };
export type Objectif = { id: string; title: string; completed: boolean; steps: Etape[] };
export type Envie = { id: string; question: string; answer: string; category: string; transformed: boolean };

export type Message = { role: 'user' | 'assistant'; content: string; id: string };
export type Conversation = { id: string; messages: Message[]; date: number };
export const nid = () => Math.random().toString(36).slice(2, 9);

// Tout ce qui appartient à UN compte. Le profil est choisi une seule fois et ne change jamais :
// un compte est soit patient, soit proche, jamais les deux.
type Donnees = {
  profil: Profil | null; surnom: string; partenaire: string | null; photos: string[]; fondHero: string;
  pages: Page[]; pin: string | null; verrouille: boolean; raisons: Raison[]; victoires: Victoire[];
  favoris: Favori[]; evenements: Evenement[]; contacts: Contact[]; motDoux: string; rappels: boolean;
  objectifs: Objectif[]; envies: Envie[]; scene: string | null; assistantUtilise?: boolean; _maj?: number; heureMatin?: string; conversations?: Conversation[]; consentement?: string; situation?: Situation;
};
const CLE = 'aurore-donnees-v2';
const VIDE: Donnees = {
  profil: null, surnom: '', partenaire: null, photos: [], fondHero: '#eef4f0', pages: [], pin: null, verrouille: false,
  raisons: [], victoires: [], favoris: [], evenements: [], contacts: [], motDoux: '', rappels: true, objectifs: [], envies: [], scene: null,
};
type Maj<T> = T | ((v: T) => T);

function useAppState() {
  const systeme = useColorScheme();
  const [ambiance, setAmbiance] = useState<Ambiance>('system');
  const [compte, setCompte] = useState<string | null>(null);
  const [comptes, setComptes] = useState<Record<string, Donnees>>({});
  const d = (compte && comptes[compte]) || VIDE;
  const [pret, setPret] = useState(false);

  const charges = useRef(new Set<string>());
  const comptesRef = useRef(comptes);
  comptesRef.current = comptes;

  // Récupère les données du compte sur le serveur. La version la plus récente gagne (téléphone ou serveur).
  // shortcut: « le plus récent gagne » sur tout le compte ; fusionner champ par champ si deux téléphones écrivent en même temps.
  const charger = async (id: string): Promise<Profil | null> => {
    const { data: ligne } = await supabase.from('donnees').select('data').eq('user_id', id).maybeSingle();
    const distant = ligne?.data as Donnees | undefined;
    const local = comptesRef.current[id];
    const garde = distant && (distant._maj ?? 0) >= (local?._maj ?? 0) ? { ...VIDE, ...distant } : local ?? VIDE;
    setComptes((m) => ({ ...m, [id]: garde }));
    charges.current.add(id);
    return garde.profil;
  };

  // Au lancement : les données du téléphone tout de suite, puis la session et le serveur.
  useEffect(() => {
    (async () => {
      try {
        const brut = await AsyncStorage.getItem(CLE);
        if (brut) { const v = JSON.parse(brut); setComptes(v.comptes ?? {}); setAmbiance(v.ambiance ?? 'system'); }
      } catch {}
      const { data } = await supabase.auth.getSession();
      const id = data.session?.user.id ?? null;
      setCompte(id);
      setPret(true);
      if (id) charger(id).catch(() => {});
    })();
    const { data: ecoute } = supabase.auth.onAuthStateChange((evenement) => { if (evenement === 'SIGNED_OUT') setCompte(null); });
    return () => ecoute.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (pret) AsyncStorage.setItem(CLE, JSON.stringify({ comptes, ambiance })).catch(() => {}); }, [pret, comptes, ambiance]);

  // Envoi au serveur 1,5 s après la dernière modification (jamais avant d'avoir lu la version du serveur).
  const donneesCompte = compte ? comptes[compte] : undefined;
  useEffect(() => {
    if (!compte || !donneesCompte || !charges.current.has(compte)) return;
    const t = setTimeout(() => {
      supabase.from('donnees').upsert({ user_id: compte, data: donneesCompte, updated_at: new Date().toISOString() }).then(() => {}, () => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [compte, donneesCompte]);

  const maj = (f: (x: Donnees) => Donnees) => { if (compte) setComptes((m) => ({ ...m, [compte]: { ...f(m[compte] ?? VIDE), _maj: Date.now() } })); };
  const champ = <K extends keyof Donnees>(k: K) => (v: Maj<Donnees[K]>) =>
    maj((x) => ({ ...x, [k]: typeof v === 'function' ? (v as (a: Donnees[K]) => Donnees[K])(x[k]) : v }));
  const liste = <K extends keyof Donnees>(k: K, f: (l: Donnees[K]) => Donnees[K]) => maj((x) => ({ ...x, [k]: f(x[k]) }));
  const majObjectif = (id: string, f: (o: Objectif) => Objectif) => liste('objectifs', (l) => l.map((o) => (o.id === id ? f(o) : o)));

  const nuit = ambiance === 'dark' || (ambiance === 'system' && systeme === 'dark');
  const c = nuit ? sombre : clair;

  return {
    pret, c, nuit, ambiance, setAmbiance,
    connecte: !!compte,
    /** Après une connexion réussie : charge le compte et renvoie son profil, s'il en a déjà un. */
    entrer: async (id: string): Promise<Profil | null> => { const p = await charger(id).catch(() => comptes[id]?.profil ?? null); setCompte(id); return p; },
    deconnecter: async () => { await supabase.auth.signOut().catch(() => {}); setCompte(null); },
    /** Supprime le compte et toutes ses données, sur le serveur et sur le téléphone. */
    supprimerCompte: async (): Promise<boolean> => {
      const { error } = await supabase.rpc('supprimer_mon_compte');
      if (error) return false;
      const id = compte;
      await supabase.auth.signOut().catch(() => {});
      setCompte(null);
      if (id) setComptes((m) => { const { [id]: _, ...reste } = m; return reste; });
      return true;
    },
    profil: d.profil,
    /** Fixe le profil à la fin de l'inscription ; ne remplace jamais un profil déjà choisi. */
    choisirProfil: (p: Profil) => maj((x) => (x.profil ? x : { ...x, profil: p })),
    surnom: d.surnom, setSurnom: champ('surnom'),
    /** Consentement explicite (RGPD art. 9) donné à la création de l'espace : date ISO. */
    consentir: () => maj((x) => ({ ...x, consentement: x.consentement ?? new Date().toISOString() })),
    partenaire: d.partenaire, setPartenaire: champ('partenaire'),
    visites: 6,
    photos: d.photos, fondHero: d.fondHero, setFondHero: champ('fondHero'), rappels: d.rappels, setRappels: champ('rappels'), heureMatin: d.heureMatin ?? '07:00', setHeureMatin: champ('heureMatin'),
    ajouterPhoto: (uri: string) => liste('photos', (l) => [uri, ...l]),
    retirerPhoto: (uri: string) => liste('photos', (l) => l.filter((x) => x !== uri)),
    pages: d.pages,
    ecrirePage: (content: string) => liste('pages', (l) => [...l, { id: nid(), content, date: Date.now() }]),
    modifierPage: (id: string, content: string) => liste('pages', (l) => l.map((x) => (x.id === id ? { ...x, content } : x))),
    supprimerPage: (id: string) => liste('pages', (l) => l.filter((x) => x.id !== id)),
    pin: d.pin, verrouille: d.verrouille,
    creerPin: (code: string) => maj((x) => ({ ...x, pin: code, verrouille: true })),
    deverrouiller: (code: string) => { if (code === d.pin) { maj((x) => ({ ...x, verrouille: false })); return true; } return false; },
    verrouiller: () => maj((x) => ({ ...x, verrouille: true })),
    raisons: d.raisons,
    ajouterRaison: (text: string) => liste('raisons', (l) => [{ id: nid(), text }, ...l]),
    supprimerRaison: (id: string) => liste('raisons', (l) => l.filter((x) => x.id !== id)),
    victoires: d.victoires,
    ajouterVictoire: (title: string) => liste('victoires', (l) => [{ id: nid(), title, shared: [] }, ...l]),
    supprimerVictoire: (id: string) => liste('victoires', (l) => l.filter((x) => x.id !== id)),
    partagerVictoire: (id: string) => liste('victoires', (l) => l.map((x) => (x.id === id ? { ...x, shared: ['lien'] } : x))),
    favoris: d.favoris,
    estFavori: (id: string) => d.favoris.some((f) => f.id === id),
    basculerFavori: (f: Favori) => liste('favoris', (l) => (l.some((x) => x.id === f.id) ? l.filter((x) => x.id !== f.id) : [f, ...l])),
    evenements: d.evenements,
    ajouterEvenement: (e: Omit<Evenement, 'id'>) => liste('evenements', (l) => [...l, { ...e, id: nid() }]),
    supprimerEvenement: (id: string) => liste('evenements', (l) => l.filter((x) => x.id !== id)),
    contacts: d.contacts,
    ajouterContact: (nom: string, tel: string) => liste('contacts', (l) => [...l, { id: nid(), nom, tel }]),
    supprimerContact: (id: string) => liste('contacts', (l) => l.filter((x) => x.id !== id)),
    motDoux: d.motDoux, setMotDoux: champ('motDoux'),
    objectifs: d.objectifs, scene: d.scene, setScene: champ('scene'),
    assistantUtilise: !!d.assistantUtilise, setAssistantUtilise: champ('assistantUtilise'),
    situation: d.situation, setSituation: champ('situation'),
    conversations: d.conversations ?? [], setConversations: (f: (l: Conversation[]) => Conversation[]) => maj((x) => ({ ...x, conversations: f(x.conversations ?? []) })),
    ajouterObjectif: (title: string) => liste('objectifs', (l) => [{ id: nid(), title, completed: false, steps: [] }, ...l]),
    basculerObjectif: (id: string) => majObjectif(id, (o) => ({ ...o, completed: !o.completed })),
    renommerObjectif: (id: string, title: string) => majObjectif(id, (o) => ({ ...o, title })),
    supprimerObjectif: (id: string) => liste('objectifs', (l) => l.filter((o) => o.id !== id)),
    ajouterEtape: (id: string, text: string) => majObjectif(id, (o) => ({ ...o, steps: [...o.steps, { text, done: false }] })),
    basculerEtape: (id: string, i: number) => majObjectif(id, (o) => ({ ...o, steps: o.steps.map((s, j) => (j === i ? { ...s, done: !s.done } : s)) })),
    modifierEtape: (id: string, i: number, text: string) => majObjectif(id, (o) => ({ ...o, steps: o.steps.map((s, j) => (j === i ? { ...s, text } : s)) })),
    supprimerEtape: (id: string, i: number) => majObjectif(id, (o) => ({ ...o, steps: o.steps.filter((_, j) => j !== i) })),
    envies: d.envies,
    garderEnvie: (question: string, answer: string, category: string) => liste('envies', (l) => [{ id: nid(), question, answer, category, transformed: false }, ...l]),
    modifierEnvie: (id: string, answer: string) => liste('envies', (l) => l.map((e) => (e.id === id ? { ...e, answer } : e))),
    supprimerEnvie: (id: string) => liste('envies', (l) => l.filter((e) => e.id !== id)),
    transformerEnvie: (e: Envie) => maj((x) => ({ ...x, objectifs: [{ id: nid(), title: e.answer, completed: false, steps: [] }, ...x.objectifs], envies: x.envies.map((y) => (y.id === e.id ? { ...y, transformed: true } : y)) })),
  };
}

type App = ReturnType<typeof useAppState>;
const Ctx = createContext<App | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const state = useAppState();
  // Rien n'est affiché avant la lecture des données, pour ne jamais router sur un état vide.
  return <Ctx.Provider value={state}>{state.pret ? children : null}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp hors AppProvider');
  return v;
}

export const useC = () => useApp().c;
