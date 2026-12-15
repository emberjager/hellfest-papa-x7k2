/* ============================================================
   HELLFEST 2027 — THE SECRET EXPERIENCE
   FICHIER DE CONFIGURATION — c'est le SEUL fichier à modifier.
   ------------------------------------------------------------
   Règles simples :
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   - Pour laisser un champ vide : ""  (deux guillemets collés).
   ============================================================ */

window.HF_CONFIG = {

  /* ---------- Le destinataire ---------- */
  destinataire: "Papa",            // Comment le site s'adresse à lui
  expediteur:   "Ton fils",        // Ta signature (ex. "Ton fils", ton prénom…)

  /* ---------- Code d'accès (facultatif) ----------
     Laisse "" pour un accès direct.
     Sinon, mets un code qu'il connaît (ex. son année de naissance).
     ⚠ C'est un jeu, pas une vraie sécurité : le code est lisible
     par quelqu'un qui fouille le code source. */
  codeAcces: "",
  indiceCode: "Indice : l'année où tout a commencé.",

  /* ---------- Le festival ---------- */
  festival: {
    nom: "HELLFEST",
    annee: "2027",
    sousTitre: "OPEN AIR FESTIVAL",
    pass: "PASS 4 JOURS",
    datesTexte: "17 — 20 JUIN 2027",
    lieu: "CLISSON · FRANCE",
    // Début du compte à rebours (heure de Paris, été = +02:00)
    dateDebut: "2027-06-17T00:00:00+02:00",
    phrase1: "4 JOURS EN ENFER.",
    phrase2: "ET TU VAS ADORER ÇA.",
    signature: "ÉDITION COLLECTOR CRÉÉE SPÉCIALEMENT POUR MON PÈRE"
  },

  /* ---------- Ta vidéo ----------
     Option A (recommandée) : un fichier MP4 dans assets/video/
       type: "mp4", fichier: "assets/video/video-revelation.mp4"
     Option B : une vidéo YouTube « non répertoriée »
       type: "youtube", youtubeId: "dQw4w9WgXcQ"  (l'identifiant après v=)
     affiche : image montrée avant la lecture (facultatif, ex. "assets/video/affiche.jpg") */
  video: {
    type: "mp4",
    fichier: "assets/video/video-revelation.mp4",
    youtubeId: "",
    affiche: ""
  },

  /* ---------- Playlist ----------
     Colle simplement le lien de partage de ta playlist
     Spotify (https://open.spotify.com/playlist/…) ou
     Deezer (https://www.deezer.com/fr/playlist/…).
     Laisse "" pour afficher « bientôt disponible ». */
  playlist: {
    titre: "La bande-son du voyage",
    description: "Les morceaux pour se chauffer les oreilles d'ici juin.",
    lien: ""
  },

  /* ---------- Informations pratiques ----------
     Ajoute, retire ou modifie des lignes librement.
     Chaque ligne : { titre: "…", texte: "…" } suivie d'une virgule. */
  infos: [
    { titre: "Dates",       texte: "Du jeudi 17 au dimanche 20 juin 2027." },
    { titre: "Lieu",        texte: "Clisson (Loire-Atlantique), à une trentaine de minutes de Nantes." },
    { titre: "Ton pass",    texte: "Pass 4 jours. Le vrai billet t'attend bien au chaud : ce site n'en est que l'annonce." },
    { titre: "Le trajet",   texte: "À définir ensemble." },
    { titre: "Le dodo",     texte: "Camping, hôtel ou van ? On en parle très vite." },
    { titre: "À prévoir",   texte: "Bouchons d'oreilles, crème solaire, K-way… et de l'énergie pour quatre jours." }
  ],
  lienOfficiel: "https://hellfest.fr/",

  /* ---------- Ton message personnel ----------
     Chaque élément de la liste = un paragraphe. */
  message: [
    "Joyeux Noël, Papa.",
    "Tu n'y es jamais allé. Cette fois, ce n'est plus un « un jour peut-être » : c'est réservé.",
    "Quatre jours de riffs, de poussière et de souvenirs. J'ai hâte de voir ta tête devant la Mainstage.",
    "Rendez-vous en enfer."
  ],

  /* ---------- Billet souvenir ---------- */
  billet: {
    numero: "N° 001 / 001",
    mention: "Billet souvenir — ne remplace pas le billet officiel d'entrée."
  },

  /* ---------- Ambiance ---------- */
  sonActiveParDefaut: true,   // true = sons activés au départ, false = coupés
  braises: true               // particules de braises en fond
};
