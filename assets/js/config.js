/* =========================================================================
   AWA & LATIF — Carte d'invitation digitale
   -------------------------------------------------------------------------
   TOUT SE MODIFIE ICI. Aucune base de données, aucun serveur requis.
   ========================================================================= */

window.CONFIG = {

  /* ---------- LES MARIÉS ---------- */
  couple: {
    bride: "Awa",
    groom: "Latif",
    hashtag: "#AwaEtLatif2027",
    monogram: "A&L"
  },

  /* ---------- LA DATE ----------
     ⚠️ IMPORTANT : le 30 février n'existe pas dans le calendrier.
     Mettez ici la vraie date (ex. "2027-02-28") et ajustez dateLabel.
     Le compte à rebours et le fichier calendrier utilisent dateISO. */
  event: {
    dateISO: "2027-02-30",
    dateLabel: "30 Février 2027",
    dateShort: "30.02.2027",
    dayLabel: "Samedi",
    timeLabel: "à partir de 09h00",
    city: "Lomé",
    district: "Tokoin",
    country: "Togo",
    venue: "Cour familiale & Salle des fêtes",
    address: "Tokoin, Lomé — Togo",
    mapsQuery: "Tokoin, Lomé, Togo",
    dressCode: "Pagne traditionnel",
    dressColors: ["#C6A15B", "#123B2E", "#A9502F"],
    doorsOpen: "08h30"
  },

  /* ---------- CONTACT / WHATSAPP ----------
     Numéro au format international sans "+" ni espaces (Togo = 228). */
  contact: {
    whatsapp: "22892889112",
    whatsappDisplay: "+228 92 88 91 12",
    owner: "SOB DEV",
    responseTime: "Réponse sous 2 h"
  },

  /* ---------- CADEAUX (pour les absents qui veulent contribuer) ----------
     ⚠️ REMPLACEZ ces numéros par ceux des mariés avant la mise en ligne. */
  gift: {
    tmoney: "90 00 00 00",
    flooz:  "91 00 00 00",
    holder: "Awa & Latif",
    bank: "Ecobank Togo",
    iban: "TG00 0000 0000 0000 0000 0000",
    note: "Chaque geste, même le plus discret, sera reçu avec une immense gratitude."
  },

  /* ---------- LISTE DES PRÉSENTS ----------
     status : "confirme" | "attente"
     side   : "Awa" | "Latif" | "Amis" | "Temoins" */
  guests: [
    { name: "Kossi & Adjo Amégan",      side: "Awa",    role: "Parents de la mariée", status: "confirme" },
    { name: "Mawuli & Sena Agbeko",     side: "Latif",  role: "Parents du marié",     status: "confirme" },
    { name: "Yawa Dogbé",               side: "Awa",    role: "Témoin de la mariée",  status: "confirme" },
    { name: "Komlan Attiogbé",          side: "Latif",  role: "Témoin du marié",      status: "confirme" },
    { name: "Afi & Kofi Aziablé",       side: "Awa",    role: "Famille",              status: "confirme" },
    { name: "Rolande Mensah",           side: "Amis",   role: "Demoiselle d'honneur", status: "confirme" },
    { name: "Éric Kouassi",             side: "Amis",   role: "Garçon d'honneur",     status: "confirme" },
    { name: "Fatoumata Bello",          side: "Amis",   role: "Amie des mariés",      status: "confirme" },
    { name: "Sylvain & Ama Tetteh",     side: "Awa",    role: "Oncle & tante",        status: "confirme" },
    { name: "Nadège Koumé",             side: "Latif",  role: "Cousine du marié",     status: "confirme" },
    { name: "Ibrahim Souleymane",       side: "Amis",   role: "Collègue",             status: "confirme" },
    { name: "Chantal & Yvon Aholou",    side: "Latif",  role: "Famille",              status: "confirme" },
    { name: "Grace Adjonou",            side: "Amis",   role: "Amie d'enfance",       status: "confirme" },
    { name: "Dodji & Léa Amouzou",      side: "Awa",    role: "Cousins",              status: "confirme" },
    { name: "Mariam Diallo",            side: "Amis",   role: "Amie de la mariée",    status: "confirme" },
    { name: "Serge & Bénédicte Kpodo",  side: "Latif",  role: "Voisins",              status: "confirme" },
    { name: "Akouvi Lawson",            side: "Amis",   role: "Caméra club",          status: "attente"  },
    { name: "Prince Agossou",           side: "Amis",   role: "Invité d'honneur",     status: "attente"  }
  ],

  /* ---------- LIVRE D'OR (messages de départ) ---------- */
  messages: [
    { name: "Yawa Dogbé",       text: "Deux belles âmes, une seule route. Que votre foyer soit une source de paix et de rires sans fin.", date: "12 nov. 2026" },
    { name: "Komlan Attiogbé",  text: "Frère, je te souhaite tout le bonheur du monde. Awa, prends soin de lui… il en a besoin !", date: "18 nov. 2026" },
    { name: "Fatoumata Bello",  text: "Le pagne sera beau, mais c'est votre amour qui sera le plus beau à regarder. Hâte d'y être.", date: "02 déc. 2026" }
  ],

  /* ---------- PROGRAMME ---------- */
  programme: [
    { time: "09h00", title: "Le Dot",                 desc: "Dotation traditionnelle et bénédiction des familles.", place: "Cour familiale · Tokoin" },
    { time: "11h00", title: "Cérémonie religieuse",   desc: "Échange des vœux et bénédiction nuptiale.",            place: "Salle des fêtes · Tokoin" },
    { time: "13h30", title: "Cocktail & photos",      desc: "Vin d'honneur, séance photo avec les invités.",        place: "Jardin de la salle" },
    { time: "16h00", title: "Réception & dîner",      desc: "Discours, prestations et grand repas traditionnel.",   place: "Salle des fêtes · Tokoin" },
    { time: "20h00", title: "Soirée dansante",        desc: "Musique live, DJ et piste ouverte jusqu'au bout de la nuit.", place: "Salle des fêtes · Tokoin" }
  ]
};
