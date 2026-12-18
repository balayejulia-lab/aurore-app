# Serveur de l'assistant des proches

Petit serveur Cloudflare qui envoie les questions des proches à Claude. La clé Anthropic reste ici, jamais dans l'app.
Il n'accepte que les comptes Aurore connectés (session Supabase vérifiée à chaque message).

## Mise en ligne (tout se fait dans le navigateur)

1. dash.cloudflare.com → Workers & Pages → Create → **Import a repository** → GitHub → `aurore-app`.
2. Nom : `aurore-assistant` · Root directory : `worker` · Branche : `claude/beta` · Deploy command : `npx wrangler deploy`.
3. Une fois déployé : Settings → Variables and Secrets → Add → **Secret** `ANTHROPIC_API_KEY` = la clé créée sur console.anthropic.com.
4. L'adresse `https://aurore-assistant.<compte>.workers.dev` va dans `src/assistant.ts` (constante `URL_IA`).

Chaque push sur `claude/beta` qui touche `worker/` redéploie le serveur automatiquement.
