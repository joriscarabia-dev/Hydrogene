# ⚛ Hydrogène

Application éducative interactive pour explorer **les échelles de distances dans l'Univers** et **les signatures spectrales des éléments chimiques**.

## fonctionnalities

### 🔭 Échelles cosmiques

Visualisation interactive et immersive sur échelle logarithmique, de la **longueur de Planck** (10⁻³⁵ m) à l'**univers observable** (10²⁷ m) :

- Plus de 30 objets célestes et microscopiques positionnés sur leur échelle réelle
- Navigation par curseur, boutons zoom, clic direct, ou **auto-tour** automatique
- **Temps de lumière** affiché pour chaque distance (8 min pour le Soleil, 4,2 ans pour Proxima, 100 000 ans pour la Voie lactée…)
- **Musique d'ambiance générative** (Web Audio API) qui évolue selon l'échelle explorée
- Étoiles scintillantes, halos lumineux, transitions fluides
- Fiches détaillées pour chaque objet (taille, description, temps de lumière, catégorie)
- Code couleur par catégorie : subatomique, atomique, microscopique, humain, terrestre, stellaire, galactique, cosmologique

### 🌈 Signatures spectrales

Tableau périodique **complet (118 éléments)** interactif affichant les **raies d'émission** de chaque élément :

- Les 118 éléments avec leurs raies spectrales (longueurs d'onde en nanomètres)
- Lanthanides et actinides affichés en dessous du tableau principal
- Rendu visuel du spectre d'émission sur canvas (couleurs correspondant aux longueurs d'onde)
- Intensité relative de chaque raie
- Distinction domaine visible / UV / infrarouge
- Classification par familles chimiques (alcalins, gaz nobles, métaux de transition, lanthanides, actinides, etc.)

### 📱 Application Android

Un APK installable est généré automatiquement via **Capacitor** à chaque release.

## 🚀 Démarrage

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

## 🛠 Stack technique

- **Vite** — build tool ultra-rapide
- **TypeScript** — typage strict
- **Canvas API** — rendu des visualisations (spectres, échelles)
- **CSS moderne** — grid, custom properties, animations

Aucune dépendance runtime — l'application est 100% vanilla.

## 📁 Structure

```
Hydrogene/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.ts              # Point d'entrée, navigation
    ├── style.css            # Styles globaux
    ├── data/
    │   ├── scales.ts        # Données des échelles cosmiques
    │   └── elements.ts      # Données spectrales des éléments
    └── views/
        ├── scalesView.ts    # Vue échelles (canvas interactif)
        └── spectraView.ts   # Vue spectres (tableau périodique)
```

## 📚 Sources des données

- **Raies spectrales** : longueurs d'onde issues des tables NIST (National Institute of Standards and Technology)
- **Tailles cosmiques** : ordre de grandeur issus de la littérature scientifique vulgarisée (NASA, ESA, IAU)

---

*De l'infiniment petit à l'infiniment grand — parce que comprendre l'Univers commence par pouvoir le visualiser.*
