# HELLFEST 2027 — THE SECRET EXPERIENCE

Mini-site cadeau, accessible par QR code depuis l'affiche.
Gratuit à héberger, sans abonnement, sans base de données.

## Le parcours

1. **Accès confidentiel** : bouton à maintenir appuyé (code d'accès facultatif).
2. **Introduction** : texte tapé à la machine.
3. **Ta vidéo** face caméra.
4. **Compte à rebours** en direct jusqu'au 17 juin 2027.
5. **Révélation** : séquence 3-2-1, flash, braises, accord de guitare.
6. **Bonus** : billet souvenir téléchargeable, playlist, infos pratiques, ton message.

Les sons sont générés par le navigateur : il n'y a aucun fichier audio à héberger. Un bouton « SON » en haut à droite les coupe.
Sur iPhone, le mode silencieux coupe aussi les sons du site.

## Contenu du dossier (version GitHub Pages)

```
index.html, config.js, css/, js/, assets/fonts/
config.js             ← LE SEUL FICHIER À MODIFIER (textes, liens, vidéo)
assets/video/         ← mets ta vidéo ici : video-revelation.mp4
.nojekyll             ← fichier caché, à garder (GitHub sert les fichiers tels quels)
robots.txt            ← demande aux moteurs de recherche de ne pas indexer le site
outils/generer-qr.py  ← génère ET teste le QR code final
```

## 1. Personnaliser

Ouvre `config.js` avec n'importe quel éditeur de texte. Tout y est commenté :

- comment il est appelé et ta signature ;
- le code d'accès (facultatif) ;
- le lien de la playlist : colle simplement le lien de partage Spotify ou Deezer, le lecteur s'intègre tout seul ;
- les infos pratiques : ajoute ou retire des lignes ;
- ton message personnel ;
- le son activé ou non au départ, et les braises.

## 2. La vidéo

- Nom : `video-revelation.mp4`, dans `assets/video/`.
- Format : MP4 (H.264), 720p ou 1080p. Le format vertical (filmé au téléphone) est géré.
- **Moins de 50 Mo**. Au-delà, GitHub affiche un avertissement, et il refuse tout fichier de plus de 100 Mo.
  Pour compresser : HandBrake (gratuit), préréglage « Fast 720p30 ».
- Alternative : une vidéo YouTube « non répertoriée ». Dans `config.js`, mets `type: "youtube"` et l'identifiant de la vidéo.

## 3. Publier gratuitement sur GitHub Pages

1. Sur github.com : **New repository**.
   Choisis un nom peu devinable (ex. `hellfest-papa-x7k2`), en **Public**, puis Create.
2. **Add file → Upload files**. Glisse **tout le contenu** de ce dossier (pas le dossier lui-même) : `index.html` doit être à la racine du dépôt.
   Vérifie que `.nojekyll` fait partie de l'envoi. C'est un fichier caché : sur Mac, Cmd + Maj + . les affiche.
3. **Commit changes**.
4. **Settings → Pages**. Dans « Build and deployment », choisis Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis Save.
5. Une ou deux minutes plus tard, le site est en ligne : `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/`

**Mettre à jour** : Add file → Upload files avec les fichiers modifiés, puis Commit.
**L'adresse ne change pas, donc le QR code imprimé reste valable.**
Ne renomme jamais le dépôt ni ton pseudo GitHub une fois l'affiche imprimée : l'adresse changerait.

Côté sécurité : le site est en HTTPS, ne collecte aucune donnée et n'a pas de formulaire. Une politique de sécurité (CSP) est intégrée à la page, ce qui bloque tout script extérieur. Le site refuse aussi d'être affiché à l'intérieur d'une autre page, et il n'est pas indexé par les moteurs de recherche.
⚠ Avec un compte gratuit, le dépôt est **public** : ses fichiers (vidéo et message compris) sont consultables par qui le trouve. Le code d'accès est un jeu, pas un verrou.

## 4. Le QR code (seulement quand l'adresse est définitive)

```
pip install segno pillow opencv-python-headless pyzbar
python3 outils/generer-qr.py https://TON-PSEUDO.github.io/NOM-DU-DEPOT/ qr
```

Le script produit :

- `qr-hellfest.svg` : vectoriel, net à n'importe quelle taille. C'est celui à donner à l'imprimeur.
- `qr-hellfest-HD.png` : 4724 × 4724 px (40 cm à 300 dpi).

Avant de produire quoi que ce soit, il **relit le QR** à 5 tailles différentes avec deux lecteurs (zbar et OpenCV). Il s'arrête en erreur si le contenu lu n'est pas exactement l'URL.

**Sur l'affiche de 118 × 84 cm**, l'emplacement du QR mesure environ 14 cm de côté, ce qui suffit pour un scan jusqu'à environ 1,4 m.
Garde la bordure ivoire autour du code (la « zone calme ») et ne le place pas sur une zone texturée.

## 5. Vérifier avant d'imprimer

- [ ] Le site s'ouvre en 4G (pas seulement en Wi-Fi), sur iPhone **et** Android.
- [ ] La vidéo se lit, avec le son.
- [ ] Le QR de l'**épreuve imprimée** se scanne avec 2 téléphones différents.
- [ ] Le billet se télécharge.

Billet affiché sur le site : souvenir uniquement, il ne remplace pas le billet officiel.
Site non officiel, sans lien avec l'organisation du festival.
