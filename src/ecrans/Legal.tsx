import { View } from 'react-native';
import type { PageLegale } from '@/contenu/legal';
import { useApp } from '@/store';
import { Ecran, H, LienRetour, T } from '@/ui';

/** Politique de confidentialité ou conditions : lisibles dans l'app, même sans connexion. */
export function EcranLegal({ page }: { page: PageLegale }) {
  const { c } = useApp();
  return (
    <Ecran>
      <LienRetour libelle="Retour" />
      <H size={28}>{page.titre}</H>
      <T size={15} lh={26} color={c.soft} style={{ marginTop: 12 }}>{page.intro}</T>
      <View style={{ marginTop: 24, gap: 24 }}>
        {page.sections.map((s) => (
          <View key={s.titre} style={{ gap: 8 }}>
            <H size={18}>{s.titre}</H>
            {s.paragraphes.map((p, i) => <T key={i} size={15} lh={26} weight="400" color={c.text}>{p}</T>)}
          </View>
        ))}
      </View>
    </Ecran>
  );
}
