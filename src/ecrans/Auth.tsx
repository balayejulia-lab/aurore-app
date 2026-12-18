import { router } from 'expo-router';
import * as AppleAuthentication from 'expo-apple-authentication';
import { ArrowLeft, KeyRound, Lock, Mail, Shield } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '@/store';
import { messageErreur, supabase } from '@/supabase';
import { H, SoleilEntier, T, t, tap } from '@/ui';

// Page de connexion de la 1re beta (bandeau de l'aube, soleil entier, gros boutons ronds),
// avec la connexion et la création de compte par email du site.
export function EcranAuth({ mode }: { mode: 'connexion' | 'inscription' }) {
  const { c, entrer: ouvrir } = useApp();
  const insets = useSafeAreaInsets();
  const [vue, setVue] = useState<'choix' | 'connexion' | 'inscription' | 'oubli'>(mode === 'inscription' ? 'inscription' : 'choix');
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [mdp2, setMdp2] = useState('');
  const [code, setCode] = useState('');
  const [codeEnvoye, setCodeEnvoye] = useState(false);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');
  const [attente, setAttente] = useState(false);
  const [apple, setApple] = useState(false);
  const inscription = vue === 'inscription';
  useEffect(() => { AppleAuthentication.isAvailableAsync().then(setApple, () => setApple(false)); }, []);

  // Un compte = un seul profil : s'il en a déjà un, on retrouve son côté (patient OU proche), sinon l'inscription.
  const entrer = async (id: string) => { Keyboard.dismiss(); const p = await ouvrir(id); router.replace(p ? (`/${p}` as const) : '/bienvenue'); };
  const essayer = async (f: () => Promise<void>) => {
    if (attente) return;
    setAttente(true); setErreur(''); setInfo('');
    try { await f(); } catch (e) { setErreur(messageErreur(e as Error)); } finally { setAttente(false); }
  };
  const adresse = () => {
    const a = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a)) throw { message: '', code: 'email' };
    return a;
  };

  const valider = () => essayer(async () => {
    let a: string;
    try { a = adresse(); } catch { return setErreur('Écris une adresse email valide.'); }
    if (mdp.length < 8) return setErreur('Le mot de passe doit faire au moins 8 caractères.');
    if (inscription && mdp !== mdp2) return setErreur(t('auth.passwordMismatch'));
    const { data, error } = inscription
      ? await supabase.auth.signUp({ email: a, password: mdp })
      : await supabase.auth.signInWithPassword({ email: a, password: mdp });
    if (error) throw error;
    if (data.session) return entrer(data.session.user.id);
    setInfo('Ton compte est créé. Ouvre le mail de confirmation, puis reviens te connecter.');
    setVue('connexion');
  });

  const avecApple = () => essayer(async () => {
    try {
      const cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL] });
      if (!cred.identityToken) throw new Error('apple');
      const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
      if (error) throw error;
      await entrer(data.user.id);
    } catch (e) {
      if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return; // fermé par l'utilisateur : pas une erreur
      throw e;
    }
  });

  // Mot de passe oublié : un code à 6 chiffres arrive par email, puis on choisit un nouveau mot de passe.
  const envoyerCode = () => essayer(async () => {
    let a: string;
    try { a = adresse(); } catch { return setErreur('Écris une adresse email valide.'); }
    const { error } = await supabase.auth.resetPasswordForEmail(a);
    if (error) throw error;
    setCodeEnvoye(true); setInfo("Si un compte existe avec cet email, tu vas recevoir un code. Regarde aussi dans les indésirables.");
  });
  const changerMdp = () => essayer(async () => {
    if (!/^\d{6,10}$/.test(code.trim())) return setErreur('Écris le code reçu par email.');
    if (mdp.length < 8) return setErreur('Le mot de passe doit faire au moins 8 caractères.');
    const { data, error } = await supabase.auth.verifyOtp({ email: adresse(), token: code.trim(), type: 'recovery' });
    if (error) throw error;
    const { error: e2 } = await supabase.auth.updateUser({ password: mdp });
    if (e2) throw e2;
    await entrer(data.user!.id);
  });
  const changer = (v: typeof vue) => { tap(); setVue(v); setErreur(''); setInfo(''); setCodeEnvoye(false); setCode(''); };
  const pilule = { height: 54, borderRadius: 27, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 10 };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ height: vue === 'choix' ? 320 : 210, backgroundColor: '#FBEFC2', borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingTop: insets.top }}>
          <Svg width="100%" height="100%" viewBox="0 0 390 330" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            <Path d="M0 250 C 80 210, 150 230, 210 250 S 330 280, 390 240 L 390 330 L 0 330 Z" fill="#FFE3CF" />
            <Path d="M0 285 C 90 260, 180 270, 260 290 S 360 300, 390 290 L 390 330 L 0 330 Z" fill={c.bg} />
          </Svg>
          <SoleilEntier size={vue === 'choix' ? 120 : 76} />
          {vue !== 'choix' && mode !== 'inscription' && (
            <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={() => changer(vue === 'oubli' ? 'connexion' : 'choix')} style={{ position: 'absolute', top: insets.top + 8, left: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowLeft size={20} color="#1E293B" />
            </Pressable>
          )}
        </View>

        <View style={{ flex: 1, padding: 28, paddingBottom: insets.bottom + 24, gap: 20 }}>
          <View style={{ gap: 8 }}>
            <H size={30} center>{vue === 'choix' ? 'Bienvenue sur Aurore' : vue === 'oubli' ? 'Mot de passe oublié' : inscription ? t('auth.createAccount') : t('auth.welcomeBack')}</H>
            {vue === 'choix' && <T color={c.muted} center>Un espace doux pour retrouver ce qui te fait vivre.</T>}
          </View>

          {vue === 'choix' ? (
            <View style={{ gap: 12 }}>
              {!!erreur && <Alerte texte={erreur} />}
              {apple && (
                <Pressable accessibilityRole="button" disabled={attente} onPress={() => { tap(); avecApple(); }} style={({ pressed }) => [pilule, { backgroundColor: '#000000', opacity: pressed || attente ? 0.85 : 1 }]}>
                  {attente ? <ActivityIndicator color="#FFFFFF" /> : <><LogoApple /><T size={17} weight="600" color="#FFFFFF">Continuer avec Apple</T></>}
                </Pressable>
              )}
              <Pressable accessibilityRole="button" onPress={() => changer('connexion')} style={({ pressed }) => [pilule, { backgroundColor: c.navPill, opacity: pressed ? 0.85 : 1 }]}>
                <Mail size={20} color={c.ink} /><T size={17} weight="600">Continuer avec un email</T>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {!!erreur && <Alerte texte={erreur} />}
              {!!info && <View style={{ padding: 12, borderRadius: 14, backgroundColor: c.accentSoft }}><T size={14} color={c.ink}>{info}</T></View>}
              <ChampIcone label={t('auth.email')} Icone={Mail} value={email} onChangeText={setEmail} placeholder={t('auth.emailPlaceholder')} email />
              {vue === 'oubli' ? (
                codeEnvoye ? (
                  <>
                    <ChampIcone label="Code reçu par email" Icone={KeyRound} value={code} onChangeText={setCode} placeholder="123456" chiffres />
                    <ChampIcone label="Nouveau mot de passe" Icone={Lock} value={mdp} onChangeText={setMdp} placeholder="8 caractères minimum" secret nouveau />
                    <BoutonFonce titre="Changer mon mot de passe" attente={attente} onPress={changerMdp} />
                  </>
                ) : <BoutonFonce titre="Recevoir un code" attente={attente} onPress={envoyerCode} />
              ) : (
                <>
                  <ChampIcone label={t('auth.password')} Icone={Lock} value={mdp} onChangeText={setMdp} placeholder={inscription ? '8 caractères minimum' : '••••••••'} secret nouveau={inscription}
                    droite={!inscription ? <T size={12} color={c.accent} onPress={() => changer('oubli')}>{t('auth.forgotPassword')}</T> : undefined} />
                  {inscription && <ChampIcone label={t('auth.confirmPassword')} Icone={Lock} value={mdp2} onChangeText={setMdp2} placeholder="••••••••" secret nouveau />}
                  <BoutonFonce titre={inscription ? t('auth.registerBtn') : t('auth.loginBtn')} attente={attente} onPress={valider} />
                  <T size={14} color={c.muted} center>
                    {inscription ? t('auth.alreadyAccount') : t('auth.noAccount')}{' '}
                    <T size={14} weight="700" color={c.ink} onPress={() => changer(inscription ? 'connexion' : 'inscription')}>{inscription ? t('auth.loginBtn') : t('auth.createOne')}</T>
                  </T>
                </>
              )}
            </View>
          )}

          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 }}>
            <Shield size={14} color={c.faint} />
            <T size={12} lh={18} color={c.muted} style={{ flexShrink: 1 }}>En continuant, tu acceptes les{' '}
              <T size={12} lh={18} color={c.ink} style={{ textDecorationLine: 'underline' }} onPress={() => router.push('/conditions')}>conditions d'utilisation</T> et la{' '}
              <T size={12} lh={18} color={c.ink} style={{ textDecorationLine: 'underline' }} onPress={() => router.push('/confidentialite')}>politique de confidentialité</T>.</T>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ChampIcone({ label, Icone, value, onChangeText, placeholder, secret, email, chiffres, nouveau, droite }: { label: string; Icone: typeof Mail; value: string; onChangeText: (v: string) => void; placeholder: string; secret?: boolean; email?: boolean; chiffres?: boolean; nouveau?: boolean; droite?: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T size={14} weight="600" color="#475569">{label}</T>
        {droite}
      </View>
      <View style={{ justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 12, zIndex: 1 }}><Icone size={16} color="#737373" /></View>
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#A3A3A3" accessibilityLabel={label}
          secureTextEntry={secret} keyboardType={email ? 'email-address' : chiffres ? 'number-pad' : 'default'} autoCapitalize="none"
          autoComplete={email ? 'email' : chiffres ? 'one-time-code' : secret ? (nouveau ? 'new-password' : 'current-password') : undefined}
          style={{ height: 52, borderRadius: 16, borderWidth: 1, borderColor: '#E8D9C6', backgroundColor: '#FFFFFF', paddingLeft: 40, paddingRight: 12, fontSize: 15, color: '#1E293B' }} />
      </View>
    </View>
  );
}

const LogoApple = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24"><Path fill="#FFFFFF" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.45-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.64zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.6-2.66 1.37-.58.67-1.09 1.75-.95 2.79 1.01.08 2.04-.51 2.67-1.27z" /></Svg>
);

function Alerte({ texte }: { texte: string }) {
  const { c } = useApp();
  return <View accessibilityLiveRegion="polite" style={{ padding: 12, borderRadius: 14, backgroundColor: c.rose50 }}><T size={14} color={c.rose600}>{texte}</T></View>;
}

function BoutonFonce({ titre, attente, onPress }: { titre: string; attente: boolean; onPress: () => void }) {
  const { c } = useApp();
  return (
    <Pressable accessibilityRole="button" disabled={attente} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: c.dark, opacity: pressed || attente ? 0.85 : 1 })}>
      {attente ? <ActivityIndicator color={c.bg} /> : <T size={16} weight="600" color={c.bg}>{titre}</T>}
    </Pressable>
  );
}
