# 24Moments

> **Avviso importante:** questo progetto è stato realizzato completamente tramite
> **vibe coding** ed è una copia non ufficiale del sito
> [tuadviento.com](https://tuadviento.com/).
>
> Non è il progetto originale, non è affiliato al sito originale e non dovrebbe
> essere utilizzato al posto di esso. Per usare il servizio ufficiale, visita
> direttamente **[tuadviento.com](https://tuadviento.com/)**.

## Un calendario dell'Avvento digitale, personale e condivisibile

24Moments trasforma il calendario dell'Avvento in una sorpresa digitale:
24 porticine da aprire giorno dopo giorno, ognuna personalizzabile con parole,
fotografie, audio, video, link e buoni regalo.

L'idea è semplice: chi crea il calendario prepara piccoli momenti personali,
mentre chi lo riceve scopre una sorpresa alla volta, direttamente dal telefono.
L'esperienza è pensata per essere romantica, immediata e condivisibile tramite un
semplice link.

## Funzionalità

- Calendario a mosaico con 24 porticine e apertura giornaliera.
- Copertine animate con busta, regalo o porta.
- Editor privato per personalizzare ogni giorno.
- Testi, fotografie, registrazioni audio, video e link personalizzati.
- Buoni regalo con titolo, codice, nota e validità mostrata nella cartolina.
- Anteprima completa prima di condividere il calendario.
- Link separati per editor e destinataria.
- Token stabili per mantenere validi i link tra dispositivi diversi.
- Layout responsive pensato anche per telefoni Android.
- Salvataggio manuale dei contenuti testuali e caricamento automatico dei media.
- Indicatore visivo sui giorni che contengono già una sorpresa.

## Come funziona

1. Il creatore inserisce il nome della destinataria, il proprio nome e l'email.
2. L'app crea un calendario e genera un link editor privato e un link destinataria.
3. Dal pannello editor vengono riempite le 24 porticine.
4. La destinataria apre il proprio link e scopre una porta alla volta.
5. I contenuti già preparati vengono mostrati in una cartolina ottimizzata per
   testo, immagini, audio, video, link e buoni.

## Architettura tecnica

- **Next.js App Router** con route server e componenti React client.
- **TypeScript** per componenti, API e modelli dei dati.
- **Supabase** per database PostgreSQL e storage dei media.
- **Framer Motion** e SVG per le animazioni della copertina e dell'interfaccia.
- Token casuali con hash SHA-256 per la ricerca e cifratura AES-256-GCM
  dei token salvati nel database.
- Route API server-side per impedire l'esposizione della service role key.
- URL firmati temporanei per proteggere fotografie, audio e video.
- Rate limiting in memoria sulle API di creazione e recupero.

I dati dei calendari vengono identificati tramite token, mentre i contenuti
vengono caricati dal database associato al calendario corretto. I media non sono
pubblici: l'app genera URL firmati solo quando servono.

## Configurazione locale

Installare le dipendenze:

```bash
npm install
```

Configurare le variabili d'ambiente nel file locale `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
TOKEN_ENCRYPTION_KEY=
```

`TOKEN_ENCRYPTION_KEY` deve essere una chiave esadecimale casuale di 32 byte
(64 caratteri) e non deve mai essere cambiata dopo la creazione dei calendari.

Applicare lo schema presente in `supabase/schema.sql` al progetto Supabase,
quindi avviare l'app:

```bash
npm run dev
```

Per una verifica di produzione:

```bash
npm run build
npm run start
```

## Deploy

Il progetto può essere distribuito su Vercel collegando il repository e
configurando le stesse variabili d'ambiente usate localmente. Prima del deploy
è necessario applicare lo schema Supabase e mantenere segreta la
`SUPABASE_SERVICE_ROLE_KEY`.

## Progetto originale e trasparenza

Questo repository è un progetto sperimentale, non ufficiale e non autorizzato.
È stato pubblicato per trasparenza e per documentare un'implementazione
realizzata completamente tramite vibe coding.

Il progetto originale è:

**[https://tuadviento.com/](https://tuadviento.com/)**

Per creare e condividere calendari reali, utilizzare il sito originale.
