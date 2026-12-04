# Awa & Latif — Carte d'invitation digitale

Site de mariage **classique, simple et professionnel**, 100 % statique
(HTML / CSS / JavaScript), sans base de données et sans installation.
Il suffit d'ouvrir `index.html` ou de déposer le dossier chez n'importe quel hébergeur.

**Réalisation : SOB DEV — +228 92 88 91 12**

---

## 1. Ce que contient le site

| Section | Ce qu'elle fait |
|---|---|
| **Hero** | Photo plein écran, noms, date, compte à rebours, bouton pour confirmer. |
| **Invitation** | Carte digitale : date, heure, lieu, tenue + « Ajouter au calendrier » (.ics) et « Partager ». |
| **Programme** | Les 5 étapes du jour, en une ligne chacune. |
| **Lieu** | Adresse, plan stylisé, itinéraire Google Maps, copie de l'adresse. |
| **Galerie** | 4 photos + visionneuse plein écran (clavier ← → Échap). |
| **Les présents** | Liste compacte des invités confirmés et en attente. |
| **RSVP** | Formulaire qui envoie la confirmation sur WhatsApp **et** ajoute la personne à la liste. |
| **Cadeaux** | Contribution pour les absents : T-Money, Flooz, virement — avec bouton « Copier ». |
| **Footer** | Signature **SOB DEV** + bouton WhatsApp. |

Aucune donnée ne part sur un serveur : les réponses sont envoyées via WhatsApp,
les ajouts locaux sont conservés dans le `localStorage` du navigateur du visiteur.

---

## 2. Modifier le contenu (2 minutes)

**Tout se trouve dans `assets/js/config.js`.** Ouvrez-le avec un éditeur de texte.

### Les mariés
```js
couple: { bride: "Awa", groom: "Latif", hashtag: "#AwaEtLatif2027" }
```

### La date — IMPORTANT
```js
event: {
  dateISO: "2027-02-30",   // ← date technique (année-mois-jour)
  dateLabel: "30 Février 2027",
  rsvpBy: "31 janvier 2027", // date limite affichée pour répondre
  ...
}
```
> ⚠️ **Le 30 février n'existe pas dans le calendrier.** Le site affiche bien
> « 30 Février 2027 » comme demandé, mais le compte à rebours et le fichier
> calendrier ont besoin d'une date réelle. Il suffit de remplacer par la vraie
> date, par exemple `"2027-02-28"`, et d'ajuster `dateLabel`.

### Le lieu
```js
city: "Lomé", district: "Tokoin",
venue: "Cour familiale & Salle des fêtes",
mapsQuery: "Tokoin, Lomé, Togo"
```

### Les cadeaux (à remplacer avant la mise en ligne)
```js
gift: {
  tmoney: "90 00 00 00",   // numéro T-Money des mariés
  flooz:  "91 00 00 00",   // numéro Flooz des mariés
  bank:   "Ecobank Togo",
  iban:   "TG00 0000 0000 0000 0000 0000"
}
```

### La liste des présents
```js
guests: [
  { name: "Yawa Dogbé", side: "Awa", role: "Témoin de la mariée", status: "confirme" }
]
```
- `side` : `"Awa"`, `"Latif"`, `"Amis"` ou `"Temoins"`
- `status` : `"confirme"` ou `"attente"`

### Le programme
```js
programme: [
  { time: "09h00", title: "Le Dot", place: "Cour familiale · Tokoin" }
]
```

### Le numéro WhatsApp de réception des réponses
```js
contact: { whatsapp: "22892889112" }  // format international, sans + ni espaces
```

---

## 3. Mettre le site en ligne

Le site est 100 % statique. Trois options :

1. **Netlify Drop** (le plus simple) : ouvrez <https://app.netlify.com/drop>,
   glissez le dossier complet, c'est en ligne en 10 secondes.
2. **Vercel** : `vercel` dans le dossier, ou import du dossier sur vercel.com.
3. **Hébergement classique** (cPanel, o2switch…) : envoyez le contenu du dossier
   dans `public_html` par FTP.

Aucun build, aucune dépendance, aucun `npm install`.

---

## 4. Détails techniques

- **Polices** : Cormorant Garamond (titres) et Jost (texte), Google Fonts, avec repli système.
- **Palette** : papier ivoire, vert émeraude, or discret.
- **Images** : JPEG optimisés, chargement direct (4 photos seulement).
- **Animations** : apparitions discrètes via IntersectionObserver, aucune librairie.
- **Accessibilité** : navigation clavier, `aria-*`, respect de `prefers-reduced-motion`.
- **Impression** : `Ctrl + P` imprime proprement la carte d'invitation.
- **Mode capture** : ajoutez `?nofx` à l'URL pour figer les animations (utile pour
  les captures d'écran et le montage vidéo).

### Structure
```
index.html
assets/
  css/style.css
  js/config.js      ← tout le contenu modifiable
  js/app.js         ← les interactions
  img/              ← photos optimisées
tools/              ← scripts de développement (non nécessaires en ligne)
```

---

## 5. Personnalisation par SOB DEV

Ce modèle est déclinable pour : **mariage, baptême, anniversaire, dot,
événement professionnel, lancement de produit**, avec en option :

- album photo privé et galerie illimitée,
- plan de table interactif,
- plusieurs langues,
- vidéo motion design de présentation,
- nom de domaine et e-mail professionnel.

**WhatsApp : +228 92 88 91 12**
