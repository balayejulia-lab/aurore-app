// Connexion au serveur Aurore (Supabase, hébergé en Europe). La clé publique n'est pas un secret :
// ce sont les règles de sécurité de la base (chacun ne voit que ses propres données) qui protègent.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

export const supabase = createClient('https://antfgwqsdekndzmaofcq.supabase.co', 'sb_publishable_nqT24gcYgyL7ogvjB68a7g_TSQRAF-s', {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// La session se renouvelle seulement quand l'app est ouverte (recommandation Supabase pour React Native).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (etat) => (etat === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}

// Messages d'erreur de Supabase traduits pour l'utilisateur.
export function messageErreur(e: { message?: string; code?: string } | null | undefined): string {
  const m = `${e?.code ?? ''} ${e?.message ?? ''}`.toLowerCase();
  if (m.includes('invalid login') || m.includes('invalid_credentials')) return 'Email ou mot de passe incorrect.';
  if (m.includes('already registered') || m.includes('user_already_exists')) return 'Un compte existe déjà avec cet email. Connecte-toi.';
  if (m.includes('weak_password') || m.includes('password should')) return 'Choisis un mot de passe plus solide : au moins 8 caractères.';
  if (m.includes('email_not_confirmed')) return "Confirme d'abord ton email avec le lien reçu, puis connecte-toi.";
  if (m.includes('otp') || m.includes('token has expired') || m.includes('invalid token')) return 'Code incorrect ou expiré. Redemande un code.';
  if (m.includes('rate limit') || m.includes('over_email_send_rate')) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if (m.includes('network') || m.includes('fetch')) return "Pas de connexion internet. Vérifie ton réseau et réessaie.";
  return "Quelque chose n'a pas marché. Réessaie dans un instant.";
}
