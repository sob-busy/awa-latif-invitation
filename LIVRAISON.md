# Livraison — Awa & Latif + promo SOB DEV

Deux livrables indépendants :

| Dossier | Contenu |
|---|---|
| `index.html` + `assets/` + `README.md` | Le site d'invitation (à ouvrir ou à héberger) |
| `video-promo-sobdev.mp4` | La vidéo promo (1920×1080, 30 i/s, ~96 s, voix off française) |

---

## 1. Le site d'invitation

**Ouvrir :** double-clic sur `index.html`.
**Mettre en ligne :** glisser le dossier complet sur Netlify Drop, Vercel, GitHub Pages ou n'importe quel hébergeur statique.

Version **classique, simple et professionnelle** : 6 sections courtes (invitation, programme,
lieu, galerie, présents, cadeaux), une seule information par écran, animations discrètes.
Tout le contenu modifiable est dans `assets/js/config.js` (noms, date, lieu, programme, invités, cadeaux).
Le guide détaillé est dans `README.md`.

### À remplacer avant publication

| Élément | Valeur actuelle | Où |
|---|---|---|
| Numéros Mobile Money | `90 00 00 00` / `91 00 00 00` | `config.js` → `gift` |
| IBAN | `TG00 0000 …` | `config.js` → `gift` |
| Date | **30 février 2027** (date inexistante) | `config.js` → `event` |

> ⚠️ Le 30 février n'existe pas : le compte à rebours et le fichier calendrier se basent sur
> `dateISO`. Remplacez-la par la vraie date (ex. `2027-02-28`) et ajustez `dateLabel`.

---

## 2. La vidéo promo SOB DEV

- Format : MP4 H.264 / AAC, 1920×1080, 30 i/s, 96,4 s, 50 Mo
- Voix off française, musique originale (piano feutré), aucun droits tiers
- Montage 9 scènes : accroche → problème → solution → fonctionnalités → cadeaux → exemple → personnalisation → prix → contact

**Utilisation :** WhatsApp, Instagram/Facebook (recadrage 9:16 possible), YouTube, écran en salon,
présentation client. Le numéro WhatsApp `+228 92 88 91 12` est affiché en fin de vidéo.

> ℹ️ La vidéo montre des captures de la version précédente du site (plus détaillée).
> Le site livré aujourd'hui est la version simplifiée ; les captures peuvent être
> remplacées lors d'un prochain rendu (`promo/`).

### Modifier la vidéo

Le projet HyperFrames est dans `promo/` :

```bash
cd promo
npm run dev      # prévisualisation
npm run render   # nouveau rendu MP4
```

Les textes sont directement dans `promo/index.html` ; la voix et la musique dans `promo/assets/audio/`.
Les scripts de génération sont dans `tools/` (`generate_vo.py`, `build_audio.py`).

---

Réalisation : **SOB DEV** — +228 92 88 91 12
