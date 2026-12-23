// ============================================================
//  univers.js — Chroniques de Faérie (côté orga uniquement)
//  1. Vue « 🗺 Univers » : arbre des lieux, fiches, création et modification
//  2. Panneau « Répondre à la visite » sous chaque chronique
//  À placer à côté de index.html.
// ============================================================
(function () {
  'use strict';

  const SEP   = ' › ';
  const ETATS = ['Présent', 'Absent', 'Caché', 'Disparu', 'Mort'];
  const VISIB = ['Visible', 'Caché', 'Sous condition'];
  const TYPES = ['Objet', 'Indice', 'Document', 'Trésor'];
  const ONGLET = { pnj: 'PNJ', objet: 'Objets & indices', evenement: 'Événements', scene: 'Scènes' };
  const NIV_MAX = 6;

  // Types de liens entre personnages (plusieurs choix possibles)
  const TYPES_LIENS = [
    ['Famille', ['Ancêtre', 'Cousin·e', 'Enfant', 'Frère / Sœur', 'Grand-parent', 'Neveu / Nièce', 'Oncle / Tante', 'Parent', 'Parent adoptif', 'Demi-frère / Demi-sœur']],
    ['Cœur', ['Amant·e', 'Amour à sens unique', 'Amour secret', 'Béguin', 'Conjoint·e', 'Ex', 'Fiancé·e']],
    ['Amitié et alliance', ['Allié·e', 'Ami·e', 'Ami·e d\'enfance', 'Associé·e', 'Compagnon d\'armes', 'Confident·e', 'Frère / Sœur d\'armes', 'Protecteur·rice', 'Protégé·e']],
    ['Savoir et métier', ['Apprenti·e', 'Client·e', 'Collègue', 'Employé·e', 'Employeur·euse', 'Fournisseur·euse', 'Maître', 'Mentor', 'Élève']],
    ['Pouvoir', ['Chef·fe', 'Seigneur', 'Serviteur·e', 'Subordonné·e', 'Supérieur·e', 'Vassal·e']],
    ['Tensions', ['Créancier·ère', 'Débiteur·rice', 'Ennemi·e', 'Jalousie', 'Méfiance', 'Rancune', 'Rival·e', 'Trahison', 'Vengeance']],
    ['Secrets', ['Chantage', 'Complice', 'Connaît un secret', 'Espion·ne', 'Partage un secret']],
    ['Sentiments', ['Admiration', 'Curiosité', 'Dette d\'honneur', 'Dévotion', 'Fascination', 'Indifférence', 'Peur', 'Pitié', 'Respect']],
    ['Autres', ['Connaissance', 'Croisé·e une fois', 'De réputation', 'Voisin·e']]
  ];

  // Liens utiles proposés par défaut dans chaque fiche personnage (3 emplacements)
  const LIENS_UTILES_DEFAUT = [
    { label: 'Règles de jeu de Lunaria', url: 'https://docs.google.com/document/d/1w0-00dpSyI1tNoQCZprNFoMHO1FWBst-cUOL0B2INQA/edit?usp=sharing' },
    { label: 'Résumé des règles de Lunaria', url: 'https://docs.google.com/document/d/1np_0db0uoQiHDxw-LJrsm_6R9y7s5Iwfqu-mNYsIYQI/edit?usp=sharing' },
    { label: 'Fiche personnage', url: '' }
  ];

  // Types de lieux proposés dans le menu déroulant (classés par catégorie)
  const TYPES_LIEUX = [
    ['Agglomérations', ['Bourg', 'Campement', 'Cité', 'Forteresse', 'Hameau', 'Port', 'Quartier', 'Région', 'Royaume', 'Village', 'Ville']],
    ['Habitations', ['Château', 'Chaumière', 'Demeure', 'Ferme', 'Grange', 'Hangar', 'Hutte', 'Maison', 'Manoir', 'Palais', 'Ruines']],
    ['Boire, manger, dormir', ['Auberge', 'Cuisine', 'Gargote', 'Relais', 'Taverne']],
    ['Commerce et artisanat', ['Atelier', 'Banque', 'Brasserie', 'Comptoir', 'Docks', 'Échoppe', 'Entrepôt', 'Forge', 'Magasin', 'Marché', 'Marché noir', 'Moulin', 'Tannerie']],
    ['Culte et savoir', ['Académie', 'Autel', 'Bibliothèque', 'Chapelle', 'Laboratoire', 'Musée', 'Observatoire', 'Orygium', 'Salle d\'étude', 'Sanctuaire', 'Temple']],
    ['Pouvoir et ordre', ['Arène', 'Caserne', 'Hôtel de ville', 'Porte', 'Poste de garde', 'Prison', 'Remparts', 'Salle du trône', 'Tour de guet', 'Tribunal']],
    ['Lieux publics', ['Bains', 'Cimetière', 'Écurie', 'Égouts', 'Fontaine', 'Hospice', 'Jardin', 'Place', 'Pont', 'Rue', 'Ruelle', 'Théâtre']],
    ['Lieux cachés', ['Cachot', 'Catacombes', 'Crypte', 'Donjon', 'Passage secret', 'Planque', 'Repaire', 'Tombeau', 'Tripot']],
    ['Pièces', ['Bureau', 'Cave', 'Chambre', 'Cour', 'Cuisine', 'Grenier', 'Réserve', 'Salle', 'Salle de réception', 'Salon']],
    ['Eau', ['Cascade', 'Côte', 'Crique', 'Étang', 'Fleuve', 'Gué', 'Île', 'Lac', 'Marais', 'Mer', 'Océan', 'Plage', 'Récif', 'Rivière', 'Source']],
    ['Terre', ['Bois', 'Champs', 'Clairière', 'Col', 'Colline', 'Désert', 'Falaise', 'Forêt', 'Glacier', 'Gorge', 'Lande', 'Montagne', 'Plaine', 'Prairie', 'Steppe', 'Toundra', 'Vallée', 'Volcan']],
    ['Sous terre', ['Carrière', 'Caverne', 'Galerie', 'Gouffre', 'Grotte', 'Mine']],
    ['Routes', ['Carrefour', 'Chemin', 'Frontière', 'Route', 'Sentier']],
    ['Mystique', ['Autre plan', 'Cercle de pierres', 'Faille', 'Lieu maudit', 'Lieu sacré', 'Portail', 'Tertre']]
  ];

  const UV = {
    d: null, enCours: null, ouverts: new Set(), sel: null, inclureSous: false,
    recherche: '', flash: null, origine: 'orga-screen', quitter: false,
    form: null, panneau: null
  };

  const $    = id => document.getElementById(id);
  const esc  = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const dernier = ch => String(ch || '').split(SEP).pop();
  const lienDoc = url => /^https?:\/\//i.test(String(url || '').trim())
    ? `<div class="uv-meta">📄 <a class="uv-lien" href="${esc(String(url).trim())}" target="_blank" rel="noopener noreferrer">Ouvrir le document</a></div>` : '';
  const estOrga = () => state.role === 'orga' || state.role === 'orga-view';

  // ── FORMULAIRES ───────────────────────────────────────────
  const AIDE_COND = 'ex : objet:Clé de bronze ; événement:Elgar est mort ; pnj:Elgar=Présent';
  const AIDE_EFF  = 'ex : donne:Lettre scellée ; déclenche:Coffre ouvert ; pnj:Elgar=Mort ; va:Eliès › Église';
  const choixScene = [1, 2, 3, 4].reduce((a, i) =>
    a.concat([{ k: 'Choix ' + i, ph: 'Texte du choix ' + i }, { k: '→ Scène ' + i, t: 'scene', ph: 'mène à la scène…' }]), []);

  const FORMS = {
    lieu: { titre: 'lieu', champs: [
      { k: 'Nom', req: 1 }, { k: 'Type', t: 'typeLieu' },
      { k: 'Description visible', t: 'area' },
      { k: 'Secret orga', t: 'area' },
      { k: 'Notes', t: 'area' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ] },
    grand: { titre: 'grand lieu', champs: [
      { k: 'Type', t: 'typeLieu' },
      { k: 'Description visible', t: 'area' },
      { k: 'Secret orga', t: 'area' },
      { k: 'Notes', t: 'area' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ] },
    pnj: { titre: 'PNJ', champs: [
      { k: 'Nom', req: 1 }, { k: 'État', t: 'select', o: ETATS },
      { k: 'Lieu actuel', t: 'lieu', large: 1 },
      { k: 'Habitudes / emploi du temps', large: 1, ph: 'ex : matin au marché, soir à la Taverne 1' },
      { k: 'Description visible', t: 'area' }, { k: 'Secret orga', t: 'area' }, { k: 'Notes', t: 'area' },
      { k: 'Photo', large: 1, ph: 'Adresse de la photo (Google Drive ou autre)' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ] },
    objet: { titre: 'objet ou indice', champs: [
      { k: 'Nom', req: 1 }, { k: 'Type', t: 'select', o: TYPES },
      { k: 'Lieu actuel', t: 'lieu', large: 1 },
      { k: 'Détenu par', t: 'nom', ph: 'PNJ ou personnage (laisser vide s\'il est dans un lieu)' },
      { k: 'Visibilité', t: 'select', o: VISIB },
      { k: 'Trouvable si…', large: 1, ph: AIDE_COND },
      { k: 'Déposé par' },
      { k: 'Description visible', t: 'area' }, { k: 'Secret orga', t: 'area' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ] },
    evenement: { titre: 'événement', champs: [
      { k: 'Événement', req: 1, large: 1 }, { k: 'Actif', t: 'check' },
      { k: 'Lieu concerné', t: 'lieu', large: 1 },
      { k: 'Depuis le' }, { k: 'Déclenché par' }, { k: 'Qui est au courant', large: 1 },
      { k: 'Notes', t: 'area' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ] },
    scene: { titre: 'scène', champs: [
      { k: 'Titre', req: 1 }, { k: 'Lieu', t: 'lieu' },
      { k: 'Texte pour le joueur', t: 'area' }
    ].concat(choixScene, [
      { k: 'Disponible si…', large: 1, ph: AIDE_COND },
      { k: 'Effets', large: 1, ph: AIDE_EFF },
      { k: 'Notes orga', t: 'area' },
      { k: 'Lien', large: 1, ph: 'Lien vers un Google Doc (https://docs.google.com/…)' }
    ]) }
  };

  // ── STYLE ─────────────────────────────────────────────────
  const CSS = `
  /* Fond parchemin (image 1241 × 1755 : bords déchirés, frise, entrelacs en haut à gauche
     et en bas à droite, corne et épée en filigrane). Sur une page longue, l'image ne grossit plus :
     - en haut : l'image à la largeur du cadre, qui se fond vers le bas (::after)
     - en bas : la même image calée en bas, qui se fond vers le haut (fond du cadre)
     - entre les deux : la couleur du papier, et les bords déchirés répétés (::before) */
  .parchment { container-type:inline-size; background:#ece1ba; }
  /* image du bas : un élément à part (les unités cqw ne marchent pas sur le fond du cadre lui-même) */
  .parchment > .uv-fond-bas {
    position:absolute; left:0; right:0; bottom:0; top:auto; z-index:0; pointer-events:none;
    height:120cqw; max-height:100%;
    background:var(--bg-img) center bottom / 100% auto no-repeat;
    -webkit-mask-image:linear-gradient(to top, #000 60%, transparent 100%);
    mask-image:linear-gradient(to top, #000 60%, transparent 100%);
  }
  .parchment::after {
    content:''; position:absolute; top:0; left:0; right:0; bottom:auto; opacity:1; font-size:0;
    width:auto; height:120cqw; max-height:100%; z-index:0; pointer-events:none;
    background:var(--bg-img) center top / 100% auto no-repeat;
    -webkit-mask-image:linear-gradient(to bottom, #000 60%, transparent 100%);
    mask-image:linear-gradient(to bottom, #000 60%, transparent 100%);
  }
  .parchment::before {
    content:''; top:0; left:0; right:0; bottom:0; opacity:1; font-size:0; line-height:0;
    pointer-events:none; z-index:1; box-sizing:border-box;
    border-style:solid; border-color:transparent;
    border-width:4.43cqw 3.38cqw 3.87cqw 3.63cqw;
    border-image-source:var(--bg-img); border-image-slice:55 42 48 45;
    border-image-width:4.43cqw 3.38cqw 3.87cqw 3.63cqw;
    border-image-repeat:stretch round;
  }
  .parchment > * { position:relative; z-index:2; }
  #univers-screen .uv-top { display:flex; gap:10px; align-items:center; margin-bottom:14px; flex-wrap:wrap; }
  #univers-screen .uv-top input[type=text] { flex:1; min-width:200px; }
  .uv-titre { font-family:'Cinzel',serif; font-size:1.4rem; font-weight:700; letter-spacing:2px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; }
  .uv-layout { display:grid; grid-template-columns: 270px 1fr; gap:18px; align-items:start; }
  .uv-arbre { border:1px solid var(--border); background:rgba(255,255,255,0.15); max-height:70vh; overflow:auto; padding:6px 0; }
  .uv-noeud { display:flex; align-items:center; gap:4px; padding:3px 6px; font-size:0.95rem; line-height:1.3; }
  .uv-noeud.sel { background:rgba(139,26,26,0.12); }
  .uv-noeud:hover { background:rgba(154,123,47,0.12); }
  .uv-chev { width:16px; flex-shrink:0; text-align:center; cursor:pointer; color:var(--ink-light); user-select:none; }
  .uv-nom { cursor:pointer; flex:1; }
  .uv-nom.racine { font-family:'Cinzel',serif; font-weight:700; letter-spacing:1px; }
  .uv-badges { font-size:0.72rem; color:var(--ink-light); white-space:nowrap; }
  .uv-res { padding:6px 10px; cursor:pointer; border-bottom:1px solid rgba(107,76,30,0.15); }
  .uv-res:hover { background:rgba(154,123,47,0.12); }
  .uv-res-sous { font-size:0.78rem; color:var(--ink-light); }
  .uv-fil { font-size:0.82rem; color:var(--ink-light); margin-bottom:6px; }
  .uv-fil a, .uv-lien { color:var(--red-blood); cursor:pointer; text-decoration:none; }
  .uv-fil a:hover, .uv-lien:hover { text-decoration:underline; }
  .uv-entete { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; }
  .uv-h1 { font-family:'Cinzel',serif; font-size:1.4rem; font-weight:700; letter-spacing:1.5px; }
  .uv-sous-titre { font-family:'IM Fell English',serif; font-style:italic; color:var(--ink-light); margin-bottom:12px; }
  .uv-desc { font-family:'IM Fell English',serif; font-size:1rem; line-height:1.7; white-space:pre-wrap; margin:6px 0; }
  .uv-secret { background:rgba(139,26,26,0.07); border-left:3px solid var(--red-blood); padding:6px 10px; margin:6px 0; white-space:pre-wrap; font-size:0.95rem; }
  .uv-notes { font-size:0.88rem; color:var(--ink-light); white-space:pre-wrap; margin:6px 0; }
  .uv-section { display:flex; justify-content:space-between; align-items:center; font-family:'Cinzel',serif; font-size:0.82rem; letter-spacing:1.5px; text-transform:uppercase; color:var(--red-blood); border-bottom:1px solid var(--gold); padding-bottom:3px; margin:20px 0 10px; }
  .uv-plus { font-family:'Cinzel',serif; font-size:0.7rem; letter-spacing:1px; background:none; border:1px solid var(--border); color:var(--ink-light); padding:2px 10px; cursor:pointer; text-transform:none; }
  .uv-plus:hover { background:rgba(154,123,47,0.15); }
  .uv-vide { font-style:italic; color:var(--ink-light); font-size:0.9rem; }
  .uv-chips { display:flex; flex-wrap:wrap; gap:6px; }
  .uv-chip { border:1px solid var(--border); padding:3px 10px; cursor:pointer; font-size:0.9rem; background:rgba(255,255,255,0.2); }
  .uv-chip:hover { background:rgba(154,123,47,0.18); }
  .uv-carte { border:1px solid var(--border); background:rgba(255,255,255,0.14); padding:10px 14px; margin-bottom:10px; transition:box-shadow .4s, background .4s; }
  .uv-carte.uv-flash { box-shadow:0 0 0 3px var(--gold-light); background:rgba(201,168,76,0.25); }
  .uv-carte-titre { font-family:'Cinzel',serif; font-weight:600; font-size:1rem; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .uv-carte-titre .uv-actions { margin-left:auto; display:flex; gap:6px; }
  .uv-meta { font-size:0.86rem; color:var(--ink-light); margin-top:3px; }
  .uv-meta b { font-family:'Cinzel',serif; font-size:0.72rem; letter-spacing:1px; text-transform:uppercase; font-weight:600; }
  .uv-badge { font-family:'Cinzel',serif; font-size:0.66rem; letter-spacing:1px; padding:1px 8px; border:1px solid var(--border); background:rgba(154,123,47,0.12); }
  .uv-b-present { background:#3a6b3a; color:#fff; border-color:#3a6b3a; }
  .uv-b-mort { background:#2a1a0a; color:#f2e8c9; }
  .uv-b-disparu { background:#d98a1c; color:#fff; border-color:#d98a1c; }
  .uv-b-cache { background:#4a5a7a; color:#fff; border-color:#4a5a7a; }
  .uv-b-actif { background:var(--red-blood); color:#fff; border-color:var(--red-blood); }
  .uv-choix { margin:6px 0 0 0; padding-left:18px; font-size:0.93rem; }
  .uv-choix a { color:var(--red-blood); cursor:pointer; }
  .uv-code { font-family:monospace; font-size:0.85rem; background:rgba(42,26,10,0.06); padding:1px 5px; }
  .uv-alerte { background:rgba(217,138,28,0.12); border:1px solid #d98a1c; padding:6px 12px; margin-bottom:12px; font-size:0.9rem; }
  .uv-alerte summary { cursor:pointer; font-weight:600; }
  .uv-journal { border-left:3px solid var(--gold); padding:4px 10px; margin-bottom:8px; font-size:0.9rem; }
  .uv-form { display:grid; grid-template-columns:1fr 1fr; gap:4px 14px; }
  .uv-form .large { grid-column:1 / -1; }
  .uv-form textarea { min-height:90px; }
  .uv-form .form-group { margin-bottom:10px; }
  .uv-panel { margin-top:24px; border-top:2px solid var(--gold); padding-top:16px; }
  .uv-panel-infos { margin:10px 0 16px; padding:12px 14px; border:1px solid var(--border); background:rgba(255,255,255,0.12); }
  .uv-recit { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:18px; align-items:start; margin-bottom:16px; }
  .uv-fil-lieu { font-family:'Cinzel',serif; font-size:0.72rem; letter-spacing:1px; color:var(--ink-light); margin:14px 0 4px; }
  .uv-fil-joueur { border-left:3px solid var(--gold); padding:6px 12px; margin-bottom:8px; white-space:pre-wrap; background:rgba(154,123,47,0.08); }
  .uv-fil-orga { border:1px solid var(--border); background:rgba(255,255,255,0.3); padding:10px 14px; margin-bottom:8px; white-space:pre-wrap; font-family:'IM Fell English',serif; font-size:1.02rem; line-height:1.75; }
  .uv-fil-date { font-family:'Cinzel',serif; font-size:0.66rem; letter-spacing:1px; color:var(--ink-light); margin-bottom:3px; }
  .uv-carnet { border:1px solid var(--border); background:rgba(255,255,255,0.15); padding:12px 14px; }
  .uv-carnet-titre { font-family:'Cinzel',serif; font-weight:700; letter-spacing:1.5px; margin-bottom:6px; }
  .uv-carnet-cat { font-family:'Cinzel',serif; font-size:0.7rem; letter-spacing:1.5px; text-transform:uppercase; color:var(--red-blood); margin:12px 0 4px; }
  .uv-carnet-item { margin-bottom:8px; }
  .uv-carnet-nom { font-weight:600; }
  .uv-souvenir { font-size:0.9rem; line-height:1.5; margin:2px 0 0 8px; white-space:pre-wrap; }
  .uv-souvenir-date { font-size:0.72rem; color:var(--ink-light); }
  /* Pied de page (identique à la page Événements) */
  .site-footer { position:relative; z-index:1; text-align:center; margin-top:36px; padding-bottom:10px; }
  .footer-orga-link { font-family:'Cinzel',serif; font-size:0.75rem; letter-spacing:1px; color:#ffffff;
    text-shadow:0 1px 3px rgba(0,0,0,0.6); cursor:pointer; border:none; background:none; transition:color 0.2s; text-decoration:none; }
  .footer-orga-link:hover { color:#bae6fd; text-decoration:underline; }
  .uv-lien-origine { font-family:'Cinzel',serif; font-size:0.62rem; letter-spacing:1px; padding:1px 7px; border:1px solid var(--border); margin-left:6px; vertical-align:middle; }
  .uv-lien-desc { font-size:0.95rem; line-height:1.5; margin:6px 0; white-space:pre-wrap; }
  .uv-revele { margin:10px 0 16px; padding:10px 14px; border:1px dashed var(--border); }
  .uv-revele label { display:flex; align-items:center; gap:6px; text-transform:none; letter-spacing:0; font-family:'Crimson Text',serif; font-size:0.95rem; margin:3px 0; color:var(--ink); }
  .uv-revele input[type=checkbox] { width:auto; }
  @media (max-width: 700px) {
    .uv-recit { grid-template-columns:1fr; }
    .uv-layout { grid-template-columns:1fr; }
    .uv-arbre { max-height:260px; }
    .uv-form { grid-template-columns:1fr; }
  }`;

  // ════════════════════════════════════════════════════════
  //  MISE EN PLACE
  // ════════════════════════════════════════════════════════
  function installer() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    // Écran Univers
    const ecran = document.createElement('div');
    ecran.id = 'univers-screen';
    ecran.style.display = 'none';
    ecran.innerHTML = `
      <div class="logout-bar">
        <span>🗺 Univers — Vue organisateur</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" data-act="retour" id="uv-btn-retour">← Retour</button>
          <button class="btn btn-sm" data-act="actualiser">↻ Actualiser</button>
          <button class="btn btn-sm" data-act="deconnexion">Déconnexion</button>
        </div>
      </div>
      <div class="parchment">
        <div class="uv-titre"><span>🗺 L'Univers <span id="uv-attente" class="uv-meta" style="font-family:'Crimson Text',serif;letter-spacing:0;font-weight:400"></span></span>
          <button class="btn btn-sm" data-act="grand-lieu">+ Nouveau grand lieu</button></div>
        <div class="uv-top">
          <input type="text" id="uv-recherche" placeholder="Rechercher un lieu, un PNJ, un objet, une scène…" autocomplete="off">
          <label style="display:flex;align-items:center;gap:6px;margin:0;text-transform:none;letter-spacing:0;font-family:'Crimson Text',serif;font-size:0.95rem">
            <input type="checkbox" id="uv-inclure"> Inclure les sous-lieux
          </label>
        </div>
        <div id="uv-alertes"></div>
        <div class="uv-layout">
          <div class="uv-arbre" id="uv-gauche"></div>
          <div id="uv-fiche"></div>
        </div>
      </div>`;
    $('app').appendChild(ecran);
    // couche « image du bas » dans chaque parchemin (voir le style plus haut)
    document.querySelectorAll('.parchment').forEach(p => {
      if (!p.querySelector(':scope > .uv-fond-bas')) p.insertAdjacentHTML('afterbegin', '<div class="uv-fond-bas" aria-hidden="true"></div>');
    });

    // Listes de suggestions partagées (lieux, PNJ, scènes)
    const listes = document.createElement('div');
    listes.innerHTML = '<datalist id="uv-chemins"></datalist><datalist id="uv-noms"></datalist><datalist id="uv-scenes"></datalist><datalist id="uv-objets"></datalist>';
    document.body.appendChild(listes);

    // Fenêtre de formulaire
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-univers';
    modal.innerHTML = `<div class="modal-box modal-box-wide">
      <button class="modal-close" data-act="form-fermer">✕</button>
      <div class="modal-title" id="uvf-titre"></div>
      <div id="uvf-contexte" class="uv-sous-titre"></div>
      <div class="uv-form" id="uvf-champs"></div>
      <button class="btn btn-full" id="uvf-ok" data-act="form-ok" style="margin-top:10px">Enregistrer</button>
      <div class="msg-error" id="uvf-err"></div>
    </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', surClic);

    // Bouton dans le tableau orga
    const barre = document.querySelector('#orga-screen .orga-toolbar');
    if (barre) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-sm';
      btn.textContent = '🗺 Univers';
      btn.addEventListener('click', () => ouvrir());
      barre.insertBefore(btn, $('orga-search') || null);
    }

    ecran.addEventListener('click', surClic);
    $('uv-recherche').addEventListener('input', e => { UV.recherche = e.target.value; rendreGauche(); });
    $('uv-inclure').addEventListener('change', e => { UV.inclureSous = e.target.checked; rendreFiche(); });

    // Le bouton « retour » du navigateur passe par index.html, qui appelle logout()
    // quand aucun de ses écrans n'est visible : depuis l'Univers on revient en arrière.
    // Seul le bouton Déconnexion déconnecte vraiment.
    const logoutOrigine = window.logout;
    window.logout = function () {
      if (ecran.style.display !== 'none' && !UV.quitter) {
        fermer();
        pushNavState('retour-univers');
        return;
      }
      UV.quitter = false;
      ecran.style.display = 'none';
      return logoutOrigine.apply(this, arguments);
    };

    // Préchargement : dès la connexion orga, l'univers se charge en arrière-plan
    const loginOrgaOrigine = window.doLoginOrga;
    window.doLoginOrga = async function () {
      const r = await loginOrgaOrigine.apply(this, arguments);
      if (state.role === 'orga') chargerDonnees().catch(() => {});
      return r;
    };

    installerLiens();
    installerLiensUtiles();
    installerSavoirFaire();
    installerGestion();
    installerPiedDePage();
    installerFichePerso();

    // Panneau sous les chroniques
    const ouvrirChroniqueOrigine = window.ouvrirChronique;
    window.ouvrirChronique = function (i) {
      ouvrirChroniqueOrigine(i);
      recit();
      panneau();
    };
    // Après une correction du texte complet, le fil se met à jour
    const saveChroniqueOrigine = window.saveChronique;
    window.saveChronique = async function () {
      const r = await saveChroniqueOrigine.apply(this, arguments);
      // index.html met à jour le contenu seulement si l'enregistrement a réussi
      if (state.currentChronique) rendreFil();
      return r;
    };
  }

  function ouvrir(chemin) {
    UV.origine = $('fiche-screen').style.display !== 'none' ? 'fiche-screen' : 'orga-screen';
    $(UV.origine).style.display = 'none';
    // index.html referme l'éditeur de chronique au bouton « retour » s'il est affiché :
    // on le masque le temps de la visite dans l'Univers, puis on le rétablit
    const editeur = $('chroniques-editor-view');
    UV.editeurMasque = UV.origine === 'fiche-screen' && editeur.style.display !== 'none';
    if (UV.editeurMasque) editeur.style.display = 'none';
    $('uv-btn-retour').textContent = UV.origine === 'fiche-screen' ? '← Retour à la chronique' : '← Tableau orga';
    $('univers-screen').style.display = '';
    pushNavState('univers');
    window.scrollTo(0, 0);
    if (chemin) { UV.sel = { chemin }; ouvrirAncetres(chemin); UV.recherche = ''; $('uv-recherche').value = ''; }
    if (UV.d) rendreTout(); else charger();
  }

  function fermer() {
    $('univers-screen').style.display = 'none';
    if (UV.origine === 'fiche-screen') {
      if (UV.editeurMasque) $('chroniques-editor-view').style.display = '';
      UV.editeurMasque = false;
      $('fiche-screen').style.display = '';
      if (UV.panneau) majPanneau();
    } else {
      retourTableau();
    }
  }

  // ════════════════════════════════════════════════════════
  //  DONNÉES
  // ════════════════════════════════════════════════════════
  function chargerDonnees(forcer) {
    if (UV.enCours) return UV.enCours;          // un chargement est déjà en route : on l'attend
    if (UV.d && !forcer) return Promise.resolve(UV.d);
    UV.enCours = gs('getUnivers').then(r => {
      UV.enCours = null;
      if (!r || r.ok === false) throw new Error((r && r.msg) || 'Univers inaccessible.');
      if (r.duree) console.log('[Univers] lecture du Sheet : ' + r.duree + ' ms');
      appliquerUnivers(r, true);
      return UV.d;
    }, e => { UV.enCours = null; throw e; });
    return UV.enCours;
  }

  async function charger(forcer) {
    $('uv-gauche').innerHTML = '<div class="uv-vide" style="padding:10px">Chargement de l\'univers…</div>';
    $('uv-fiche').innerHTML = '';
    try {
      await chargerDonnees(forcer);
      rendreTout();
    } catch (e) {
      $('uv-gauche').innerHTML = `<div class="uv-vide" style="padding:10px;color:var(--red-blood)">${esc(e.message)}</div>`;
    }
  }

  function appliquerUnivers(u, silencieux) {
    UV.brut = u;
    UV.d = preparer(u);
    if (!UV.sel || (UV.sel.chemin && !UV.d.noeuds[UV.sel.chemin])) {
      UV.sel = UV.d.racines.length ? { chemin: UV.d.racines[0].chemin } : null;
    }
    UV.d.racines.forEach(n => { if (!UV.ouverts.has('§' + n.chemin)) { UV.ouverts.add(n.chemin); UV.ouverts.add('§' + n.chemin); } });
    if (!silencieux && $('univers-screen').style.display !== 'none') rendreTout();
    rendreListes();
    if (UV.panneau && document.body.contains(UV.panneau)) majPanneau();
  }

  function preparer(r) {
    const d = {
      lieux: r.lieux || [], pnj: r.pnj || [], objets: r.objets || [],
      evenements: r.evenements || [], scenes: r.scenes || [], journal: r.journal || [],
      problemes: r.problemes || [], noeuds: {}, racines: [], parId: {}
    };
    const racine = nom => {
      if (!d.noeuds[nom]) {
        const g = (r.grands || []).find(x => x.nom === nom) || { nom: nom, description: '', secret: '', notes: '', lien: '' };
        d.noeuds[nom] = { chemin: nom, nom: nom, racine: true, enfants: [], lieu: null, onglet: nom, info: g };
        d.racines.push(d.noeuds[nom]);
      }
    };
    (r.onglets || []).forEach(racine);
    d.lieux.forEach(l => racine(l.onglet));
    d.lieux.forEach(l => {
      d.noeuds[l.chemin] = { chemin: l.chemin, nom: l.nom, enfants: [], lieu: l, onglet: l.onglet };
      d.parId[l.id] = l;
    });
    d.lieux.forEach(l => {
      const parentCh = l.chemin.split(SEP).slice(0, -1).join(SEP);
      const parent = d.noeuds[parentCh] || d.noeuds[l.onglet];
      if (parent && parent !== d.noeuds[l.chemin]) parent.enfants.push(d.noeuds[l.chemin]);
    });
    compter(d);
    return d;
  }

  function compter(d) {
    d.nb = {};
    const plus = (ch, k) => { if (!ch) return; (d.nb[ch] = d.nb[ch] || { p: 0, o: 0, s: 0 })[k]++; };
    d.pnj.forEach(p => plus(p.lieu, 'p'));
    d.objets.forEach(o => plus(o.lieu, 'o'));
    d.scenes.forEach(s => plus(s.lieu, 's'));
  }

  function dansLieu(chItem, chSel, inclure) {
    if (!chItem || !chSel) return false;
    if (chItem === chSel) return true;
    return inclure && chItem.indexOf(chSel + SEP) === 0;
  }

  function ouvrirAncetres(ch) {
    const parts = String(ch).split(SEP);
    for (let i = 1; i < parts.length; i++) UV.ouverts.add(parts.slice(0, i).join(SEP));
  }

  // ════════════════════════════════════════════════════════
  //  AFFICHAGE DE LA VUE UNIVERS
  // ════════════════════════════════════════════════════════
  function rendreTout() {
    rendreAlertes();
    rendreListes();
    rendreGauche();
    rendreFiche();
  }

  function rendreAlertes() {
    const p = UV.d.problemes;
    $('uv-alertes').innerHTML = p.length ? `
      <details class="uv-alerte"><summary>⚠ ${p.length} problème${p.length > 1 ? 's' : ''} à corriger dans le Sheet Univers</summary>
        <ul style="margin:6px 0 0 18px">${p.map(x => `<li>${esc(x.probleme)} <span class="uv-res-sous">(${esc(x.ou)})</span></li>`).join('')}</ul>
      </details>` : '';
  }

  // Ordre alphabétique sans tenir compte des accents ni des majuscules (« L'Ombre » avec les L…)
  const alpha = (a, b) => String(a).localeCompare(String(b), 'fr', { sensitivity: 'base', numeric: true });
  const trier = liste => liste.slice().sort(alpha);

  function rendreListes() {
    if (!UV.d) return;
    const options = liste => trier(liste.filter(Boolean)).map(x => `<option value="${esc(x)}">`).join('');
    $('uv-chemins').innerHTML = options(UV.d.racines.map(n => n.chemin).concat(UV.d.lieux.map(l => l.chemin)));
    $('uv-noms').innerHTML = options(UV.d.pnj.map(p => p.nom));
    $('uv-scenes').innerHTML = options(UV.d.scenes.map(s => s.titre));
    $('uv-objets').innerHTML = options(UV.d.objets.map(o => o.nom));
  }

  function rendreGauche() {
    if (!UV.d) return;
    const q = norm(UV.recherche.trim());
    $('uv-gauche').innerHTML = q ? resultats(q) : (UV.d.racines.map(n => ligneNoeud(n, 0)).join('') ||
      '<div class="uv-vide" style="padding:10px">Aucun lieu. Créez un grand lieu pour commencer.</div>');
  }

  function ligneNoeud(n, prof) {
    const ouvert = UV.ouverts.has(n.chemin);
    const sel = UV.sel && UV.sel.chemin === n.chemin;
    const nb = UV.d.nb[n.chemin];
    const badges = nb ? [nb.p ? '👤' + nb.p : '', nb.o ? '🗝' + nb.o : '', nb.s ? '🎭' + nb.s : ''].join(' ') : '';
    let h = `<div class="uv-noeud${sel ? ' sel' : ''}" style="padding-left:${prof * 14 + 4}px">
      <span class="uv-chev" data-act="plier" data-ch="${esc(n.chemin)}">${n.enfants.length ? (ouvert ? '▾' : '▸') : '·'}</span>
      <span class="uv-nom${n.racine ? ' racine' : ''}" data-act="lieu" data-ch="${esc(n.chemin)}" title="${esc((n.lieu || n.info || {}).type || '')}">${esc(n.nom)}</span>
      <span class="uv-badges">${badges}</span></div>`;
    if (n.enfants.length && ouvert) n.enfants.forEach(c => { h += ligneNoeud(c, prof + 1); });
    return h;
  }

  function resultats(q) {
    const d = UV.d, res = [];
    const parNom = (liste, k) => liste.slice().sort((x, y) => alpha(x[k], y[k]));
    const ligne = (ic, titre, sous, attrs) =>
      `<div class="uv-res" ${attrs}>${ic} ${esc(titre)}<div class="uv-res-sous">${esc(sous)}</div></div>`;
    parNom(d.lieux, 'nom').forEach(l => {
      if (norm(l.nom).includes(q) || norm(l.type).includes(q))
        res.push(ligne('📍', l.nom + (l.type ? ' (' + l.type + ')' : ''), l.chemin, `data-act="lieu" data-ch="${esc(l.chemin)}"`));
    });
    parNom(d.pnj, 'nom').forEach(p => { if (norm(p.nom).includes(q)) res.push(ligne('👤', p.nom, p.lieu || p.etat || 'sans lieu', `data-act="voir" data-type="pnj" data-id="${esc(p.id)}"`)); });
    parNom(d.objets, 'nom').forEach(o => { if (norm(o.nom).includes(q)) res.push(ligne('🗝', o.nom, o.lieu || (o.detenu ? 'détenu par ' + o.detenu : 'sans lieu'), `data-act="voir" data-type="objet" data-id="${esc(o.id)}"`)); });
    parNom(d.scenes, 'titre').forEach(s => { if (norm(s.titre).includes(q)) res.push(ligne('🎭', s.titre, s.lieu || 'sans lieu', `data-act="voir" data-type="scene" data-id="${esc(s.id)}"`)); });
    parNom(d.evenements, 'nom').forEach(e => { if (norm(e.nom).includes(q)) res.push(ligne('⚑', e.nom, e.lieu || '', `data-act="voir" data-type="evenement" data-id="${esc(e.id)}"`)); });
    return res.slice(0, 80).join('') || '<div class="uv-vide" style="padding:10px">Aucun résultat.</div>';
  }

  function rendreFiche() {
    const f = $('uv-fiche');
    if (!UV.d) return;
    if (UV.sel && UV.sel.seul) { f.innerHTML = ficheSeule(UV.sel.seul); flasher(); return; }
    const n = UV.sel && UV.d.noeuds[UV.sel.chemin];
    if (!n) { f.innerHTML = '<div class="uv-vide">Choisissez un lieu dans l\'arbre.</div>'; return; }

    const ch = n.chemin, l = n.lieu, d = UV.d;
    const info = l || n.info || {};
    const parts = ch.split(SEP);
    const fil = parts.slice(0, -1).map((p, i) =>
      `<a data-act="lieu" data-ch="${esc(parts.slice(0, i + 1).join(SEP))}">${esc(p)}</a>`).join(' › ');
    const peutAjouterLieu = !l || l.niveau < NIV_MAX;

    let h = fil ? `<div class="uv-fil">${fil} ›</div>` : '';
    h += `<div class="uv-entete"><div><div class="uv-h1">${esc(n.nom)}</div>
      <div class="uv-sous-titre">${info.type ? '<b>' + esc(info.type) + '</b> · ' : ''}${l ? 'Niveau ' + l.niveau + ' · ' + esc(l.onglet) : 'Grand lieu (onglet du Sheet)'}</div></div>
      ${l ? `<button class="btn btn-sm" data-act="editer-lieu" data-id="${esc(l.id)}">✏ Modifier ce lieu</button>`
          : `<button class="btn btn-sm" data-act="editer-grand" data-ch="${esc(ch)}">✏ Modifier ce grand lieu</button>`}</div>`;
    if (info.description) h += `<div class="uv-desc">${esc(info.description)}</div>`;
    if (info.secret) h += `<div class="uv-secret">🔒 ${esc(info.secret)}</div>`;
    if (info.notes) h += `<div class="uv-notes">📝 ${esc(info.notes)}</div>`;
    h += lienDoc(info.lien);

    h += section(`Lieux à l'intérieur (${n.enfants.length})`,
      peutAjouterLieu ? `<button class="uv-plus" data-act="creer-lieu" data-ch="${esc(ch)}">+ Ajouter un lieu</button>` : '');
    h += n.enfants.length
      ? '<div class="uv-chips">' + n.enfants.map(c => `<span class="uv-chip" data-act="lieu" data-ch="${esc(c.chemin)}">${esc(c.nom)}${c.enfants.length ? ' ▸' : ''}</span>`).join('') + '</div>'
      : '<div class="uv-vide">Aucun sous-lieu.</div>';

    const inclure = UV.inclureSous;
    const pnj = d.pnj.filter(p => dansLieu(p.lieu, ch, inclure));
    const obj = d.objets.filter(o => dansLieu(o.lieu, ch, inclure));
    const ev  = d.evenements.filter(e => dansLieu(e.lieu, ch, inclure));
    const sc  = d.scenes.filter(s => dansLieu(s.lieu, ch, inclure));
    const jr  = d.journal.filter(j => dansLieu(j.lieu, ch, inclure)).slice(-15).reverse();
    const vide = n.racine && !inclure
      ? '<div class="uv-vide">Rien directement ici. Cochez « Inclure les sous-lieux » pour tout voir dans ce grand lieu.</div>'
      : '<div class="uv-vide">Rien ici.</div>';
    const plus = type => `<button class="uv-plus" data-act="creer" data-type="${type}" data-ch="${esc(ch)}">+ Ajouter</button>`;

    h += section(`Personnages présents (${pnj.length})`, plus('pnj')) + (pnj.map(cartePnj).join('') || vide);
    h += section(`Objets & indices (${obj.length})`, plus('objet')) + (obj.map(carteObjet).join('') || vide);
    h += section(`Événements (${ev.length})`, plus('evenement')) + (ev.map(carteEvenement).join('') || vide);
    h += section(`Scènes préparées (${sc.length})`, plus('scene')) + (sc.map(carteScene).join('') || vide);
    if (jr.length) h += section('Derniers passages', '') + jr.map(carteJournal).join('');

    f.innerHTML = h;
    flasher();
  }

  const section = (titre, bouton) => `<div class="uv-section"><span>${titre}</span>${bouton}</div>`;

  function ficheSeule(s) {
    const x = trouver(s.type, s.id);
    if (!x) return '<div class="uv-vide">Élément introuvable.</div>';
    const rendu = { pnj: cartePnj, objet: carteObjet, evenement: carteEvenement, scene: carteScene }[s.type];
    return `<div class="uv-sous-titre">Cet élément n'est rattaché à aucun lieu.</div>` + rendu(x);
  }

  function trouver(type, id) {
    const liste = { pnj: UV.d.pnj, objet: UV.d.objets, scene: UV.d.scenes, evenement: UV.d.evenements }[type];
    return liste ? liste.find(i => i.id === id) : null;
  }

  function flasher() {
    if (!UV.flash) return;
    const el = $('uv-' + UV.flash);
    UV.flash = null;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('uv-flash');
    setTimeout(() => el.classList.remove('uv-flash'), 1800);
  }

  // ── CARTES ────────────────────────────────────────────────
  const classeEtat = e => ({ 'Présent': 'uv-b-present', 'Mort': 'uv-b-mort', 'Disparu': 'uv-b-disparu', 'Caché': 'uv-b-cache' }[e] || '');
  const lieuRef = () => UV.ctx !== undefined ? UV.ctx : (UV.sel && UV.sel.chemin);
  const ailleurs = lieu => (lieuRef() && lieu && lieu !== lieuRef())
    ? `<div class="uv-meta">📍 <a class="uv-lien" data-act="lieu" data-ch="${esc(lieu)}">${esc(lieu)}</a></div>` : '';
  const boutonEditer = (type, id) => id
    ? `<span class="uv-actions"><button class="uv-plus" data-act="editer" data-type="${type}" data-id="${esc(id)}">✏ Modifier</button></span>` : '';

  function cartePnj(p) {
    const porte = UV.d.objets.filter(o => o.detenu && norm(o.detenu) === norm(p.nom));
    const photo = p.photo ? `<img src="${esc(formatDriveImgUrl(p.photo))}" alt="" style="float:right;width:64px;height:80px;object-fit:cover;border:1px solid var(--border);margin:0 0 6px 10px">` : '';
    return `<div class="uv-carte" id="uv-pnj-${esc(p.id)}">${photo}
      <div class="uv-carte-titre">👤 ${esc(p.nom)} ${p.etat ? `<span class="uv-badge ${classeEtat(p.etat)}">${esc(p.etat)}</span>` : ''}${boutonEditer('pnj', p.id)}</div>
      ${ailleurs(p.lieu)}
      ${p.description ? `<div class="uv-desc">${esc(p.description)}</div>` : ''}
      ${p.secret ? `<div class="uv-secret">🔒 ${esc(p.secret)}</div>` : ''}
      ${p.habitudes ? `<div class="uv-meta"><b>Habitudes</b> ${esc(p.habitudes)}</div>` : ''}
      ${porte.length ? `<div class="uv-meta"><b>Porte sur lui</b> ${porte.map(o => `<a class="uv-lien" data-act="voir" data-type="objet" data-id="${esc(o.id)}">${esc(o.nom)}</a>`).join(', ')}</div>` : ''}
      ${p.notes ? `<div class="uv-notes">📝 ${esc(p.notes)}</div>` : ''}
      ${lienDoc(p.lien)}
    </div>`;
  }

  function carteObjet(o) {
    const ic = { 'Indice': '🔎', 'Document': '📜', 'Trésor': '💰' }[o.type] || '🗝';
    return `<div class="uv-carte" id="uv-objet-${esc(o.id)}">
      <div class="uv-carte-titre">${ic} ${esc(o.nom)}
        ${o.type ? `<span class="uv-badge">${esc(o.type)}</span>` : ''}
        ${o.visibilite ? `<span class="uv-badge ${o.visibilite === 'Caché' ? 'uv-b-cache' : ''}">${esc(o.visibilite)}</span>` : ''}${boutonEditer('objet', o.id)}</div>
      ${ailleurs(o.lieu)}
      ${o.detenu ? `<div class="uv-meta"><b>Détenu par</b> ${esc(o.detenu)}</div>` : ''}
      ${o.condition ? `<div class="uv-meta"><b>Trouvable si</b> <span class="uv-code">${esc(o.condition)}</span></div>` : ''}
      ${o.depose ? `<div class="uv-meta"><b>Déposé par</b> ${esc(o.depose)}</div>` : ''}
      ${o.description ? `<div class="uv-desc">${esc(o.description)}</div>` : ''}
      ${o.secret ? `<div class="uv-secret">🔒 ${esc(o.secret)}</div>` : ''}
      ${lienDoc(o.lien)}
    </div>`;
  }

  function carteEvenement(e) {
    return `<div class="uv-carte" id="uv-evenement-${esc(e.id)}">
      <div class="uv-carte-titre">⚑ ${esc(e.nom)} <span class="uv-badge ${e.actif ? 'uv-b-actif' : ''}">${e.actif ? 'Arrivé' : 'Pas encore arrivé'}</span>${boutonEditer('evenement', e.id)}</div>
      ${ailleurs(e.lieu)}
      ${e.depuis ? `<div class="uv-meta"><b>Depuis le</b> ${esc(e.depuis)}</div>` : ''}
      ${e.declenche ? `<div class="uv-meta"><b>Déclenché par</b> ${esc(e.declenche)}</div>` : ''}
      ${e.courant ? `<div class="uv-meta"><b>Au courant</b> ${esc(e.courant)}</div>` : ''}
      ${e.notes ? `<div class="uv-notes">📝 ${esc(e.notes)}</div>` : ''}
      ${lienDoc(e.lien)}
      ${e.id ? `<button class="btn-ghost" style="margin-top:8px" data-act="basculer" data-id="${esc(e.id)}">${e.actif ? 'Marquer comme pas arrivé' : 'Marquer comme arrivé'}</button>` : ''}
    </div>`;
  }

  function carteScene(s, avecUtiliser) {
    const choix = s.choix.map(c => {
      const cible = c.cible && UV.d.scenes.find(x => x.titre === c.cible);
      const lien = cible
        ? `<a data-act="voir" data-type="scene" data-id="${esc(cible.id)}">${esc(cible.titre)}</a>${cible.lieu !== s.lieu ? ` <span class="uv-res-sous">(${esc(dernier(cible.lieu))})</span>` : ''}`
        : (c.cible ? `${esc(c.cible)} <span class="uv-res-sous">(scène introuvable)</span>` : '<span class="uv-res-sous">réponse libre</span>');
      return `<li>${esc(c.texte || '…')} → ${lien}</li>`;
    }).join('');
    const actions = avecUtiliser === true
      ? `<span class="uv-actions"><button class="uv-plus" data-act="p-scene" data-id="${esc(s.id)}">↳ Utiliser dans la réponse</button></span>`
      : boutonEditer('scene', s.id);
    return `<div class="uv-carte" id="uv-scene-${esc(s.id)}">
      <div class="uv-carte-titre">🎭 ${esc(s.titre)}${actions}</div>
      ${avecUtiliser === true ? '' : ailleurs(s.lieu)}
      ${s.texte ? `<div class="uv-desc">${esc(s.texte)}</div>` : ''}
      ${choix ? `<ul class="uv-choix">${choix}</ul>` : ''}
      ${s.condition ? `<div class="uv-meta"><b>Disponible si</b> <span class="uv-code">${esc(s.condition)}</span></div>` : ''}
      ${s.effets ? `<div class="uv-meta"><b>Effets</b> <span class="uv-code">${esc(s.effets)}</span></div>` : ''}
      ${s.notes ? `<div class="uv-notes">📝 ${esc(s.notes)}</div>` : ''}
      ${lienDoc(s.lien)}
    </div>`;
  }

  function carteJournal(j) {
    return `<div class="uv-journal">
      <div class="uv-meta"><b>${esc(j.date)}</b> · ${esc(j.perso)}${j.statut ? ' · ' + esc(j.statut) : ''}${j.scene ? ' · 🎭 ' + esc(j.scene) : ''}${UV.sel && j.lieu !== UV.sel.chemin ? ' · ' + esc(dernier(j.lieu)) : ''}</div>
      ${j.demande ? `<div style="white-space:pre-wrap">🧙 ${esc(j.demande)}</div>` : ''}
      ${j.reponse ? `<div style="white-space:pre-wrap">⚔ ${esc(j.reponse)}</div>` : ''}
    </div>`;
  }

  // ════════════════════════════════════════════════════════
  //  ACTIONS
  // ════════════════════════════════════════════════════════
  function surClic(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const ch = el.dataset.ch;

    switch (act) {
      case 'retour': fermer(); return;
      case 'deconnexion': UV.quitter = true; logout(); return;
      case 'actualiser': charger(true); return;
      case 'plier':
        UV.ouverts.has(ch) ? UV.ouverts.delete(ch) : UV.ouverts.add(ch);
        rendreGauche();
        return;
      case 'lieu':
        UV.sel = { chemin: ch };
        ouvrirAncetres(ch);
        UV.ouverts.add(ch);
        rendreGauche();
        rendreFiche();
        if (window.innerWidth <= 700) $('uv-fiche').scrollIntoView({ behavior: 'smooth' });
        return;
      case 'voir': voir(el.dataset.type, el.dataset.id); return;
      case 'basculer': basculer(el); return;
      case 'grand-lieu': creerGrandLieu(); return;
      case 'creer-lieu': formLieu(null, ch); return;
      case 'editer-lieu': formLieu(UV.d.parId[el.dataset.id], null); return;
      case 'editer-grand': formGrand(UV.d.noeuds[ch]); return;
      case 'creer': formElement(el.dataset.type, null, ch); return;
      case 'editer': formElement(el.dataset.type, trouver(el.dataset.type, el.dataset.id), null); return;
      case 'form-fermer': closeModal('modal-univers'); return;
      case 'form-ok': validerForm(); return;
    }
  }

  function voir(type, id) {
    const x = trouver(type, id);
    if (!x) return;
    let lieu = x.lieu;
    if (!lieu && type === 'objet' && x.detenu) {
      const porteur = UV.d.pnj.find(p => norm(p.nom) === norm(x.detenu));
      if (porteur && porteur.lieu) { lieu = porteur.lieu; type = 'pnj'; id = porteur.id; }
    }
    UV.flash = type + '-' + id;
    if (lieu && UV.d.noeuds[lieu]) {
      UV.sel = { chemin: lieu };
      ouvrirAncetres(lieu);
    } else {
      UV.sel = { seul: { type, id } };
    }
    rendreGauche();
    rendreFiche();
  }

  function basculer(btn) {
    const ev = UV.brut.evenements.find(e => e.id === btn.dataset.id);
    if (!ev) return;
    const actif = !ev.actif;
    enFile({ fn: 'majUnivers', args: [ONGLET.evenement, ev.id, { 'Actif': actif }], libelle: ev.nom, local: null });
    ev.actif = actif;
    ev.brut['Actif'] = actif ? 'TRUE' : 'FALSE';
    UV.flash = 'evenement-' + ev.id;
    appliquerUnivers(UV.brut, true);
    if ($('univers-screen').style.display !== 'none') rendreFiche();
  }

  async function creerGrandLieu() {
    const nom = prompt('Nom du nouveau grand lieu (ville, hameau, forêt…) :\nIl deviendra un nouvel onglet du Sheet Univers.');
    if (!nom || !nom.trim()) return;
    const r = await appel('creerGrandLieu', nom.trim());
    if (r) {
      UV.sel = { chemin: nom.trim() };
      rendreTout();
      showToast('✦ Grand lieu créé');
    }
  }

  // Appel serveur. La réponse contient soit tout l'univers (après un renommage),
  // soit seulement ce qui a changé : on l'intègre sans tout recharger.
  const LISTE_PAR_ONGLET = { 'PNJ': 'pnj', 'Objets & indices': 'objets', 'Événements': 'evenements', 'Scènes': 'scenes' };

  function integrer(r, onglet) {
    if (r.univers) { appliquerUnivers(r.univers, true); return; }
    const u = UV.brut;
    if (!u) return;
    if (r.element && LISTE_PAR_ONGLET[onglet]) {
      const liste = u[LISTE_PAR_ONGLET[onglet]];
      const i = liste.findIndex(x => x.id === r.element.id);
      if (i >= 0) liste[i] = r.element; else liste.push(r.element);
    }
    if (r.renommage) renommerLocalement(u, r.renommage.ancien, r.renommage.nouveau);
    if (r.lieu) {
      const i = u.lieux.findIndex(x => x.id === r.lieu.id);
      if (i >= 0) u.lieux[i] = r.lieu; else u.lieux.push(r.lieu);
    }
    if (r.onglet && u.onglets.indexOf(r.onglet) === -1) u.onglets.push(r.onglet);
    if (r.grand) {
      u.grands = u.grands || [];
      const i = u.grands.findIndex(g => g.nom === r.grand.nom);
      if (i >= 0) u.grands[i] = r.grand; else u.grands.push(r.grand);
    }
    if (r.journal) u.journal.push(r.journal);
    if (r.evenement) u.evenements.push(r.evenement);
    appliquerUnivers(u, true);
  }

  // Un lieu renommé : on met à jour son chemin et celui de ses sous-lieux partout
  function renommerLocalement(u, ancien, nouveau) {
    const ch = x => {
      if (x === ancien) return nouveau;
      if (x && x.indexOf(ancien + SEP) === 0) return nouveau + x.slice(ancien.length);
      return x;
    };
    u.lieux.forEach(l => { l.chemin = ch(l.chemin); });
    ['pnj', 'objets', 'evenements', 'scenes', 'journal'].forEach(k => u[k].forEach(x => { x.lieu = ch(x.lieu); }));
    if (UV.sel && UV.sel.chemin) UV.sel.chemin = ch(UV.sel.chemin);
    UV.ouverts = new Set(Array.from(UV.ouverts).map(ch));
    const champ = $('uvp-lieu');
    if (champ) champ.value = ch(champ.value);
  }

  async function appel(fn, ...args) {
    try {
      const r = await gs(fn, ...args);
      if (r && r.ok) {
        integrer(r, args[0]);
        return r;
      }
      showToast((r && r.msg) || 'Erreur.');
      return null;
    } catch (e) {
      showToast('Erreur : ' + e.message);
      return null;
    }
  }

  // ── FORMULAIRES ───────────────────────────────────────────
  function formLieu(lieu, cheminParent) {
    const parent = lieu ? null : UV.d.noeuds[cheminParent];
    UV.form = { type: 'lieu', lieu, parent };
    const valeurs = lieu
      ? { 'Nom': lieu.nom, 'Type': lieu.type, 'Description visible': lieu.description, 'Secret orga': lieu.secret, 'Notes': lieu.notes, 'Lien': lieu.lien }
      : {};
    ouvrirForm(lieu ? '✏ Modifier le lieu' : '+ Nouveau lieu',
      lieu ? lieu.chemin : 'Dans : ' + parent.chemin, FORMS.lieu.champs, valeurs);
  }

  function formGrand(n) {
    if (!n) return;
    UV.form = { type: 'grand', noeud: n };
    const g = n.info || {};
    ouvrirForm('✏ Modifier le grand lieu : ' + n.nom, 'Visible dans l\'onglet « Grands lieux » du Sheet', FORMS.grand.champs,
      { 'Type': g.type, 'Description visible': g.description, 'Secret orga': g.secret, 'Notes': g.notes, 'Lien': g.lien });
  }

  function formElement(type, item, cheminPrerempli) {
    UV.form = { type, item };
    const valeurs = item ? Object.assign({}, item.brut) : {};
    if (!item && cheminPrerempli) {
      const cle = { pnj: 'Lieu actuel', objet: 'Lieu actuel', evenement: 'Lieu concerné', scene: 'Lieu' }[type];
      valeurs[cle] = cheminPrerempli;
      if (type === 'pnj') valeurs['État'] = 'Présent';
      if (type === 'objet') { valeurs['Type'] = 'Objet'; valeurs['Visibilité'] = 'Visible'; }
    }
    const f = FORMS[type];
    ouvrirForm((item ? '✏ Modifier : ' : '+ Nouveau ') + (item ? (item.nom || item.titre) : f.titre), '', f.champs, valeurs);
  }

  function ouvrirForm(titre, contexte, champs, valeurs) {
    $('uvf-titre').textContent = titre;
    $('uvf-contexte').textContent = contexte;
    hideMsg('uvf-err');
    $('uvf-champs').innerHTML = champs.map(c => {
      const v = valeurs[c.k] == null ? '' : valeurs[c.k];
      const large = (c.large || c.t === 'area') ? ' large' : '';
      const ph = c.ph ? ` placeholder="${esc(c.ph)}"` : '';
      const attr = `data-champ="${esc(c.k)}"`;
      let input;
      if (c.t === 'area') input = `<textarea ${attr}${ph}>${esc(v)}</textarea>`;
      else if (c.t === 'select') input = `<select ${attr}><option value=""></option>${c.o.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}${v && c.o.indexOf(v) === -1 ? `<option selected>${esc(v)}</option>` : ''}</select>`;
      else if (c.t === 'typeLieu') {
        const connu = TYPES_LIEUX.some(([, l]) => l.indexOf(v) !== -1);
        input = `<select ${attr}><option value="">— Choisir un type —</option>` +
          TYPES_LIEUX.map(([cat, l]) => `<optgroup label="${esc(cat)}">${l.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</optgroup>`).join('') +
          (v && !connu ? `<option selected>${esc(v)}</option>` : '') + '</select>';
      }
      else if (c.t === 'check') input = `<input type="checkbox" ${attr}${String(v).toUpperCase() === 'TRUE' || v === true ? ' checked' : ''} style="width:auto">`;
      else {
        const liste = { lieu: ' list="uv-chemins"', nom: ' list="uv-noms"', scene: ' list="uv-scenes"' }[c.t] || '';
        input = `<input type="text" ${attr}${liste}${ph} value="${esc(v)}" autocomplete="off">`;
      }
      return `<div class="form-group${large}"><label>${esc(c.k)}${c.req ? ' *' : ''}</label>${input}</div>`;
    }).join('');
    openModal('modal-univers');
    const premier = $('uvf-champs').querySelector('input[type=text], textarea');
    if (premier) setTimeout(() => premier.focus(), 50);
  }

  async function validerForm() {
    const F = UV.form;
    if (!F) return;
    const champs = {};
    $('uvf-champs').querySelectorAll('[data-champ]').forEach(el => {
      champs[el.dataset.champ] = el.type === 'checkbox' ? el.checked : el.value.trim();
    });

    const defs = FORMS[F.type].champs;
    const manquant = defs.find(c => c.req && !champs[c.k]);
    if (manquant) { showMsg('uvf-err', 'Le champ « ' + manquant.k + ' » est obligatoire.'); return; }
    if (champs['Lien'] && !/^https?:\/\//i.test(champs['Lien'])) {
      showMsg('uvf-err', 'Le lien doit commencer par https:// (copiez l\'adresse complète du document).');
      return;
    }
    const inconnu = defs.find(c => c.t === 'lieu' && champs[c.k] && !UV.d.noeuds[champs[c.k]]);
    if (inconnu && !confirm('Le lieu « ' + champs[inconnu.k] + ' » n\'existe pas. Enregistrer quand même ?')) return;
    const sceneInconnue = defs.find(c => c.t === 'scene' && champs[c.k] && !UV.d.scenes.some(s => s.titre === champs[c.k]));
    if (sceneInconnue && !confirm('La scène « ' + champs[sceneInconnue.k] + ' » n\'existe pas encore. Enregistrer quand même ? (Vous pourrez la créer ensuite.)')) return;

    const op = preparerOperation(F, champs);
    if (!op) return;          // problème détecté avant envoi (message déjà affiché)
    op.local();               // affichage immédiat
    closeModal('modal-univers');
    appliquerUnivers(UV.brut, true);
    if ($('univers-screen').style.display !== 'none') rendreTout();
    enFile(op);
  }

  // ── ENREGISTREMENT EN ARRIÈRE-PLAN ────────────────────────
  // L'appli affiche tout de suite le résultat, puis envoie au serveur dans l'ordre.
  // En cas de refus, elle prévient et recharge l'univers tel qu'il est dans le Sheet.
  function nouvelIdLocal(prefixe) {
    const a = new Uint8Array(4);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return prefixe + Array.from(a).map(x => ('0' + x.toString(16)).slice(-2)).join('');
  }

  function majAttente() {
    const n = UV.enAttente || 0;
    const el = $('uv-attente');
    if (el) el.textContent = n ? '⏳ enregistrement… (' + n + ')' : '';
  }

  function enFile(op) {
    UV.enAttente = (UV.enAttente || 0) + 1;
    majAttente();
    UV.file = (UV.file || Promise.resolve()).then(async () => {
      let ok = false, msg = '';
      try {
        const r = await gs(op.fn, ...op.args);
        ok = !!(r && r.ok);
        msg = (r && r.msg) || '';
      } catch (e) { msg = e.message; }
      UV.enAttente--;
      majAttente();
      if (ok) {
        if (!UV.enAttente) showToast('✦ Univers enregistré');
      } else {
        showToast('⚠ Non enregistré (' + op.libelle + ') : ' + (msg || 'erreur') + '. Rechargement…');
        try { await chargerDonnees(true); } catch (e) {}
        if ($('univers-screen').style.display !== 'none') rendreTout();
      }
    });
  }

  window.addEventListener('beforeunload', e => {
    if (UV.enAttente) { e.preventDefault(); e.returnValue = ''; }
  });

  // Construit un élément comme le fait le serveur (mêmes champs)
  function elementLocal(type, brut) {
    const v = k => String(brut[k] == null ? '' : brut[k]).trim();
    if (type === 'pnj') return { id: v('id'), nom: v('Nom'), lieu: v('Lieu actuel'), etat: v('État'),
      habitudes: v('Habitudes / emploi du temps'), description: v('Description visible'),
      secret: v('Secret orga'), notes: v('Notes'), lien: v('Lien'), photo: v('Photo'), brut };
    if (type === 'objet') return { id: v('id'), nom: v('Nom'), type: v('Type'), lieu: v('Lieu actuel'),
      detenu: v('Détenu par'), visibilite: v('Visibilité'), condition: v('Trouvable si…'),
      depose: v('Déposé par'), description: v('Description visible'), secret: v('Secret orga'), lien: v('Lien'), brut };
    if (type === 'evenement') return { id: v('id'), nom: v('Événement'), actif: v('Actif').toUpperCase() === 'TRUE',
      lieu: v('Lieu concerné'), depuis: v('Depuis le'), declenche: v('Déclenché par'),
      courant: v('Qui est au courant'), notes: v('Notes'), lien: v('Lien'), brut };
    const choix = [];
    for (let i = 1; i <= 4; i++) {
      const t = v('Choix ' + i), c = v('→ Scène ' + i);
      if (t || c) choix.push({ texte: t, cible: c });
    }
    return { id: v('id'), lieu: v('Lieu'), titre: v('Titre'), texte: v('Texte pour le joueur'), choix,
      condition: v('Disponible si…'), effets: v('Effets'), notes: v('Notes orga'), lien: v('Lien'), brut };
  }

  const LISTE = { pnj: 'pnj', objet: 'objets', evenement: 'evenements', scene: 'scenes' };
  const COL_NOM = { pnj: 'Nom', objet: 'Nom', evenement: 'Événement', scene: 'Titre' };

  function versBrut(champs) {
    const b = {};
    Object.keys(champs).forEach(k => {
      b[k] = champs[k] === true ? 'TRUE' : champs[k] === false ? 'FALSE' : String(champs[k]);
    });
    return b;
  }

  // Prépare l'envoi et la mise à jour locale ; renvoie null si un problème est détecté
  function preparerOperation(F, champs) {
    const u = UV.brut;
    const pareil = (a, b) => norm(a) === norm(b);

    if (F.type === 'grand') {
      const nom = F.noeud.chemin;
      return { fn: 'modifierGrandLieu', args: [nom, champs], libelle: nom, local: () => {
        u.grands = u.grands || [];
        const g = { nom, type: champs['Type'], description: champs['Description visible'], secret: champs['Secret orga'], notes: champs['Notes'], lien: champs['Lien'] };
        const i = u.grands.findIndex(x => x.nom === nom);
        if (i >= 0) u.grands[i] = g; else u.grands.push(g);
        UV.sel = { chemin: nom };
      } };
    }

    if (F.type === 'lieu') {
      const nom = champs['Nom'];
      if (F.lieu) {
        const l = F.lieu;
        const parentCh = l.chemin.split(SEP).slice(0, -1).join(SEP);
        const parent = UV.d.noeuds[parentCh];
        if (parent && parent.enfants.some(c => c.lieu && c.lieu.id !== l.id && pareil(c.nom, nom))) {
          showMsg('uvf-err', 'Un lieu « ' + nom + ' » existe déjà à cet endroit.'); return null;
        }
        return { fn: 'modifierLieu', args: [l.id, champs, l.onglet], libelle: nom, local: () => {
          const nouveau = parentCh + SEP + nom;
          if (nouveau !== l.chemin) renommerLocalement(u, l.chemin, nouveau);
          const x = u.lieux.find(y => y.id === l.id);
          Object.assign(x, { nom, type: champs['Type'], description: champs['Description visible'], secret: champs['Secret orga'],
            notes: champs['Notes'], lien: champs['Lien'] });
          UV.sel = { chemin: x.chemin };
        } };
      }
      const p = F.parent;
      if (p.enfants.some(c => pareil(c.nom, nom))) {
        showMsg('uvf-err', 'Un lieu « ' + nom + ' » existe déjà à cet endroit.'); return null;
      }
      const id = nouvelIdLocal('L_');
      return { fn: 'creerLieu', args: [p.onglet, p.lieu ? p.lieu.id : '', champs, id], libelle: nom, local: () => {
        const chemin = p.chemin + SEP + nom;
        u.lieux.push({ id, chemin, onglet: p.onglet, niveau: p.lieu ? p.lieu.niveau + 1 : 1, nom, type: champs['Type'] || '',
          description: champs['Description visible'] || '', secret: champs['Secret orga'] || '',
          notes: champs['Notes'] || '', lien: champs['Lien'] || '' });
        UV.sel = { chemin };
        ouvrirAncetres(chemin);
      } };
    }

    // PNJ, objets, événements, scènes
    const type = F.type, liste = u[LISTE[type]], colNom = COL_NOM[type];
    const nom = champs[colNom];
    if ((type === 'pnj' || type === 'scene') &&
        liste.some(x => (!F.item || x.id !== F.item.id) && pareil(type === 'pnj' ? x.nom : x.titre, nom))) {
      showMsg('uvf-err', (type === 'pnj' ? 'Un PNJ' : 'Une scène') + ' porte déjà le nom « ' + nom + ' ».'); return null;
    }
    if (F.item) {
      const item = F.item;
      const ancien = type === 'scene' ? item.titre : item.nom;
      return { fn: 'majUnivers', args: [ONGLET[type], item.id, champs], libelle: nom, local: () => {
        const brut = Object.assign({}, item.brut, versBrut(champs), { id: item.id });
        const i = liste.findIndex(x => x.id === item.id);
        liste[i] = elementLocal(type, brut);
        // renommages reportés, comme sur le serveur
        if (ancien && nom && ancien !== nom) {
          if (type === 'pnj') u.objets.forEach(o => {
            if (o.detenu === ancien) { o.detenu = nom; o.brut['Détenu par'] = nom; }
          });
          if (type === 'scene') {
            u.scenes.forEach(sc => {
              sc.choix.forEach(c => { if (c.cible === ancien) c.cible = nom; });
              [1, 2, 3, 4].forEach(k => { if (sc.brut['→ Scène ' + k] === ancien) sc.brut['→ Scène ' + k] = nom; });
            });
            u.journal.forEach(j => { if (j.scene === ancien) j.scene = nom; });
          }
        }
        UV.flash = type + '-' + item.id;
      } };
    }
    const prefixe = { pnj: 'N_', objet: 'O_', evenement: 'E_', scene: 'S_' }[type];
    const id = nouvelIdLocal(prefixe);
    return { fn: 'creerElement', args: [ONGLET[type], champs, id], libelle: nom, local: () => {
      liste.push(elementLocal(type, Object.assign({ id }, versBrut(champs))));
      UV.flash = type + '-' + id;
    } };
  }

  // ════════════════════════════════════════════════════════
  //  PANNEAU « RÉPONDRE À LA VISITE » SOUS UNE CHRONIQUE
  // ════════════════════════════════════════════════════════
  async function panneau() {
    const ancien = $('univers-panel');
    if (ancien) ancien.remove();
    UV.panneau = null;
    if (!estOrga()) return;

    const chronique = state.currentChronique;
    const box = document.createElement('div');
    box.id = 'univers-panel';
    box.className = 'uv-panel';
    box.innerHTML = `
      <div class="section-title">Univers — répondre à la visite</div>
      <div class="form-group">
        <label>Lieu où se trouve le personnage</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input type="text" id="uvp-lieu" list="uv-chemins" placeholder="Tapez pour chercher un lieu…" autocomplete="off" style="flex:1;min-width:220px">
          <button class="btn-ghost" data-act="p-univers">🗺 Voir dans l'Univers</button>
        </div>
      </div>
      <div id="uvp-infos" class="uv-panel-infos"><span class="uv-vide">Chargement de l'univers…</span></div>
      <div id="uvp-revele"></div>
      <div class="form-group">
        <label>Réponse au joueur</label>
        <textarea id="uvp-reponse" style="min-height:160px"></textarea>
        <div class="uv-meta" id="uvp-scene"></div>
      </div>
      <div class="form-group">
        <label>Ce qui change dans l'univers (facultatif)</label>
        <input type="text" id="uvp-fait" placeholder="ex : Elgar se méfie désormais de ce personnage">
      </div>
      <button class="btn btn-orga btn-full" id="uvp-envoyer" data-act="p-envoyer">Envoyer la réponse</button>`;
    $('chroniques-editor-view').appendChild(box);
    UV.panneau = box;
    UV.panneauScene = '';
    UV.reveleP = new Set();
    UV.reveleO = new Set();
    UV.panneauChronique = chronique;

    box.addEventListener('click', surClicPanneau);
    $('uvp-lieu').addEventListener('input', () => majPanneau());

    try {
      await chargerDonnees();
    } catch (e) {
      $('uvp-infos').innerHTML = `<span style="color:var(--red-blood)">${esc(e.message)}</span>`;
      return;
    }
    if (UV.panneau !== box) return;

    // Lieu par défaut : là où le personnage était lors de sa dernière visite
    const perso = state.perso && state.perso.nomPersonnage;
    const derniere = UV.d.journal.filter(j => j.perso === perso && j.lieu).pop();
    if (derniere && UV.d.noeuds[derniere.lieu]) $('uvp-lieu').value = derniere.lieu;
    majPanneau();
  }

  function majPanneau() {
    if (!UV.panneau || !UV.d) return;
    const ch = $('uvp-lieu').value.trim();
    const n = UV.d.noeuds[ch];
    const infos = $('uvp-infos');
    $('uvp-scene').innerHTML = UV.panneauScene
      ? `🎭 Scène utilisée : <b>${esc(UV.panneauScene)}</b> <a class="uv-lien" data-act="p-scene-retirer">(retirer)</a>` : '';

    if (!n) {
      infos.innerHTML = '<span class="uv-vide">Choisissez un lieu pour voir ce qui s\'y trouve.</span>';
      $('uvp-revele').innerHTML = '';
      return;
    }
    const l = n.lieu || n.info, d = UV.d;
    const pnj = d.pnj.filter(p => p.lieu === ch);
    const obj = d.objets.filter(o => o.lieu === ch);
    const ev  = d.evenements.filter(e => e.lieu === ch);
    const sc  = d.scenes.filter(s => s.lieu === ch);

    let h = `<div class="uv-h1" style="font-size:1.1rem">${esc(n.nom)}</div>`;
    if (l && l.type) h += `<div class="uv-sous-titre" style="margin-bottom:4px">${esc(l.type)}</div>`;
    if (l && l.description) h += `<div class="uv-desc">${esc(l.description)}</div>`;
    if (l && l.secret) h += `<div class="uv-secret">🔒 ${esc(l.secret)}</div>`;
    if (l) h += lienDoc(l.lien);
    if (n.enfants.length) {
      h += `<div class="uv-meta" style="margin-top:8px"><b>Lieux à l'intérieur</b></div><div class="uv-chips" style="margin-top:4px">` +
        n.enfants.map(c => `<span class="uv-chip" data-act="p-lieu" data-ch="${esc(c.chemin)}">${esc(c.nom)}</span>`).join('') + '</div>';
    }
    const parentCh = ch.split(SEP).slice(0, -1).join(SEP);
    if (d.noeuds[parentCh] && d.noeuds[parentCh].lieu) {
      h += `<div class="uv-meta" style="margin-top:6px">↑ <a class="uv-lien" data-act="p-lieu" data-ch="${esc(parentCh)}">${esc(dernier(parentCh))}</a></div>`;
    }
    UV.ctx = ch;
    h += section(`Personnages présents (${pnj.length})`, '') + (pnj.map(cartePnj).join('') || '<div class="uv-vide">Personne.</div>');
    if (obj.length) h += section(`Objets & indices (${obj.length})`, '') + obj.map(carteObjet).join('');
    if (ev.length) h += section(`Événements (${ev.length})`, '') + ev.map(carteEvenement).join('');
    h += section(`Scènes préparées (${sc.length})`, '') + (sc.map(s => carteScene(s, true)).join('') || '<div class="uv-vide">Aucune scène préparée ici.</div>');
    UV.ctx = undefined;
    infos.innerHTML = h;
    rendreRevele(n, pnj, obj);
  }

  // Cases à cocher : ce que le personnage découvre (va dans le carnet du joueur)
  function rendreRevele(n, pnj, obj) {
    const coche = (set, id) => set.has(id) ? ' checked' : '';
    // objets portés par les PNJ présents : le joueur peut aussi les découvrir
    const portes = UV.d.objets.filter(o => !o.lieu && o.detenu && pnj.some(p => norm(p.nom) === norm(o.detenu)));
    const tousObj = obj.concat(portes);
    const autresP = Array.from(UV.reveleP).map(id => UV.d.pnj.find(p => p.id === id)).filter(p => p && pnj.indexOf(p) === -1);
    const autresO = Array.from(UV.reveleO).map(id => UV.d.objets.find(o => o.id === id)).filter(o => o && tousObj.indexOf(o) === -1);
    let h = `<div class="uv-revele"><div class="uv-meta" style="margin:0 0 6px"><b>Pour le carnet du joueur</b> — le lieu y est ajouté automatiquement. Cochez ce que son personnage découvre :</div>`;
    h += '<div class="uv-meta"><b>Personnes rencontrées</b></div>';
    h += pnj.concat(autresP).map(p => `<label><input type="checkbox" data-revele="p" value="${esc(p.id)}"${coche(UV.reveleP, p.id)}> ${esc(p.nom)}</label>`).join('') ||
      '<div class="uv-vide">Aucun PNJ ici.</div>';
    h += `<div style="display:flex;gap:6px;margin:4px 0 10px"><input type="text" id="uvp-autre-pnj" list="uv-noms" placeholder="Autre PNJ rencontré…" style="flex:1"><button class="uv-plus" data-act="p-autre-pnj">+ Ajouter</button></div>`;
    h += '<div class="uv-meta"><b>Objets et indices découverts</b></div>';
    h += tousObj.concat(autresO).map(o => `<label><input type="checkbox" data-revele="o" value="${esc(o.id)}"${coche(UV.reveleO, o.id)}> ${esc(o.nom)}${o.type ? ' <span class="uv-res-sous">(' + esc(o.type) + (o.detenu ? ', porté par ' + esc(o.detenu) : '') + ')</span>' : ''}</label>`).join('') ||
      '<div class="uv-vide">Aucun objet ici.</div>';
    h += `<div style="display:flex;gap:6px;margin-top:4px"><input type="text" id="uvp-autre-obj" list="uv-objets" placeholder="Autre objet ou indice…" style="flex:1"><button class="uv-plus" data-act="p-autre-obj">+ Ajouter</button></div></div>`;
    $('uvp-revele').innerHTML = h;
    $('uvp-revele').querySelectorAll('[data-revele]').forEach(cb => cb.addEventListener('change', () => {
      const set = cb.dataset.revele === 'p' ? UV.reveleP : UV.reveleO;
      cb.checked ? set.add(cb.value) : set.delete(cb.value);
    }));
  }

  async function surClicPanneau(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;

    if (act === 'p-lieu') { $('uvp-lieu').value = el.dataset.ch; majPanneau(); return; }
    if (act === 'p-univers') {
      const ch = $('uvp-lieu').value.trim();
      ouvrir(UV.d && UV.d.noeuds[ch] ? ch : null);
      return;
    }
    if (act === 'p-scene') {
      const s = UV.d.scenes.find(x => x.id === el.dataset.id);
      if (!s) return;
      const zone = $('uvp-reponse');
      let texte = s.texte || '';
      const choix = s.choix.filter(c => c.texte).map(c => '• ' + c.texte);
      if (choix.length) texte += '\n\n' + choix.join('\n');
      zone.value = (zone.value.trim() ? zone.value.trim() + '\n\n' : '') + texte;
      UV.panneauScene = s.titre;
      majPanneau();
      zone.focus();
      return;
    }
    if (act === 'p-scene-retirer') { UV.panneauScene = ''; majPanneau(); return; }
    if (act === 'basculer') { basculer(el); majPanneau(); return; }
    if (act === 'editer') { formElement(el.dataset.type, trouver(el.dataset.type, el.dataset.id), null); return; }
    if (act === 'voir') {
      const x = trouver(el.dataset.type, el.dataset.id);
      if (x && x.lieu) { $('uvp-lieu').value = x.lieu; majPanneau(); }
      return;
    }
    if (act === 'p-envoyer') { envoyerReponse(el); return; }
    if (act === 'p-autre-pnj' || act === 'p-autre-obj') {
      const pnjOuObj = act === 'p-autre-pnj';
      const champ = $(pnjOuObj ? 'uvp-autre-pnj' : 'uvp-autre-obj');
      const liste = pnjOuObj ? UV.d.pnj : UV.d.objets;
      const x = liste.find(i => norm(i.nom) === norm(champ.value.trim()));
      if (!x) { showToast('Choisissez un nom dans la liste.'); return; }
      (pnjOuObj ? UV.reveleP : UV.reveleO).add(x.id);
      majPanneau();
      return;
    }
  }

  async function envoyerReponse(btn) {
    const ch = $('uvp-lieu').value.trim();
    const noeud = UV.d && UV.d.noeuds[ch];
    const lieu = noeud && (noeud.lieu || Object.assign({ id: '', chemin: ch }, noeud.info));
    const reponse = $('uvp-reponse').value.trim();
    if (!lieu || !reponse) { showToast('Choisis un lieu de la liste et écris une réponse.'); return; }

    const chronique = UV.panneauChronique;
    btn.disabled = true;
    btn.textContent = 'Envoi…';
    try {
      const revele = {
        lieu: { id: lieu.id, nom: lieu.nom, chemin: lieu.chemin, description: lieu.description },
        pnj: Array.from(UV.reveleP).map(id => UV.d.pnj.find(p => p.id === id)).filter(Boolean)
          .map(p => ({ id: p.id, nom: p.nom, description: p.description })),
        objets: Array.from(UV.reveleO).map(id => UV.d.objets.find(o => o.id === id)).filter(Boolean)
          .map(o => ({ id: o.id, nom: o.nom, description: o.description, type: o.type }))
      };
      const r = await gs('repondreVisite', state.email, state.perso.idPerso, chronique.idChronique,
        state.perso.nomPersonnage, lieu.chemin, reponse, $('uvp-fait').value.trim(), UV.panneauScene, revele);
      if (!r || !r.ok) { showToast((r && r.msg) || 'Erreur.'); return; }
      chronique.contenu = r.contenu;
      $('chr-contenu').value = r.contenu;
      if (state.cache.fiches[state.perso.idPerso]) {
        state.cache.fiches[state.perso.idPerso].chroniques = state.chroniques;
      }
      $('uvp-reponse').value = '';
      $('uvp-fait').value = '';
      UV.panneauScene = '';
      UV.reveleP = new Set();
      UV.reveleO = new Set();
      if (r.carnet && UV.carnet) UV.carnet.entrees = UV.carnet.entrees.concat(r.carnet);
      rendreFil();
      rendreCarnet();
      integrer(r);
      majPanneau();
      showToast('✦ Réponse envoyée');
    } catch (e) {
      showToast('Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Envoyer la réponse';
    }
  }

  // ════════════════════════════════════════════════════════
  //  RÉCIT ET CARNET D'UNE CHRONIQUE (joueurs et orgas)
  // ════════════════════════════════════════════════════════
  const MARQUEUR = /^— (Réponse de l'orga|Action du joueur) \(([^)]*)\)(?: · (.*?))? —[ \t]*$/gm;

  // Découpe le texte de la chronique en passages joueur / orga
  function decouper(contenu) {
    const blocs = [];
    let cur = { qui: 'joueur', date: '', lieu: '' }, debut = 0, m;
    const texte = String(contenu || '');
    MARQUEUR.lastIndex = 0;
    while ((m = MARQUEUR.exec(texte))) {
      const t = texte.slice(debut, m.index).trim();
      if (t) blocs.push(Object.assign({ texte: t }, cur));
      cur = { qui: m[1].indexOf('Réponse') === 0 ? 'orga' : 'joueur', date: m[2], lieu: m[3] || '' };
      debut = MARQUEUR.lastIndex;
    }
    const fin = texte.slice(debut).trim();
    if (fin) blocs.push(Object.assign({ texte: fin }, cur));
    return blocs;
  }

  function recit() {
    let box = $('uv-recit');
    const groupeTexte = $('chr-contenu').closest('.form-group');
    if (!box) {
      box = document.createElement('div');
      box.id = 'uv-recit';
      box.className = 'uv-recit';
      box.innerHTML = `
        <div>
          <div id="uv-fil"></div>
          <div class="form-group" id="uv-suite-groupe" style="margin-top:14px">
            <label>Ce que fait votre personnage ensuite</label>
            <textarea id="uv-suite" style="min-height:110px" placeholder="Décrivez ce que votre personnage fait, où il va, à qui il parle…"></textarea>
            <button class="btn btn-full" id="uv-suite-btn" style="margin-top:8px">Envoyer à l'orga</button>
          </div>
          <a class="uv-lien" id="uv-brut-lien" style="font-size:0.85rem">Afficher le texte complet (pour corriger)</a>
        </div>
        <div class="uv-carnet" id="uv-carnet"></div>`;
      groupeTexte.parentNode.insertBefore(box, groupeTexte);

      // Sous le texte complet : un bouton pour enregistrer les corrections
      const barre = document.createElement('div');
      barre.id = 'uv-brut-barre';
      barre.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:-8px 0 16px';
      barre.innerHTML = `<button class="btn btn-sm" id="uv-brut-save">Enregistrer les corrections</button>
        <span class="uv-meta" id="uv-brut-etat"></span>`;
      groupeTexte.parentNode.insertBefore(barre, groupeTexte.nextSibling);

      $('uv-suite-btn').addEventListener('click', envoyerSuite);
      $('uv-brut-lien').addEventListener('click', () => {
        const cache = groupeTexte.style.display === 'none';
        groupeTexte.style.display = cache ? '' : 'none';
        barre.style.display = cache ? 'flex' : 'none';
        $('uv-brut-lien').textContent = cache ? 'Masquer le texte complet' : 'Afficher le texte complet (pour corriger)';
        if (cache) $('chr-contenu').focus();
      });
      // Le fil se met à jour pendant la frappe
      $('chr-contenu').addEventListener('input', () => {
        rendreFil($('chr-contenu').value);
        $('uv-brut-etat').textContent = '● Corrections pas encore enregistrées';
        $('uv-brut-etat').style.color = 'var(--red-blood)';
      });
      $('uv-brut-save').addEventListener('click', async () => {
        const btn = $('uv-brut-save');
        btn.disabled = true;
        btn.textContent = 'Enregistrement…';
        try {
          await window.saveChronique();
          if (state.currentChronique && state.currentChronique.contenu === $('chr-contenu').value) {
            $('uv-brut-etat').textContent = '✓ Enregistré';
            $('uv-brut-etat').style.color = '';
          }
        } finally {
          btn.disabled = false;
          btn.textContent = 'Enregistrer les corrections';
        }
      });
    }
    groupeTexte.style.display = 'none';
    $('uv-brut-barre').style.display = 'none';
    $('uv-brut-etat').textContent = '';
    $('uv-brut-lien').textContent = 'Afficher le texte complet (pour corriger)';
    // Les orgas répondent par le panneau du dessous : pas de case « suite » pour eux
    $('uv-suite-groupe').style.display = estOrga() ? 'none' : '';
    $('uv-suite').value = '';
    rendreFil();
    chargerCarnet();
  }

  // texte : facultatif, pour afficher un aperçu pendant une correction
  function rendreFil(texte) {
    const fil = $('uv-fil');
    const c = state.currentChronique;
    if (!fil || !c) return;
    const blocs = decouper(texte != null ? texte : c.contenu);
    if (!blocs.length) {
      fil.innerHTML = `<div class="uv-vide">${estOrga() ? 'Le joueur n\'a encore rien écrit.' : 'Racontez ce que fait votre personnage : l\'orga vous répondra ici.'}</div>`;
      return;
    }
    let dernierLieu = '';
    fil.innerHTML = blocs.map(b => {
      let h = '';
      if (b.qui === 'orga' && b.lieu && b.lieu !== dernierLieu) {
        h += `<div class="uv-fil-lieu">📍 ${esc(b.lieu)}</div>`;
        dernierLieu = b.lieu;
      }
      const date = b.date ? `<div class="uv-fil-date">${b.qui === 'orga' ? '⚔ L\'orga' : '🧙 Vous'} · ${esc(b.date)}</div>` : '';
      return h + `<div class="${b.qui === 'orga' ? 'uv-fil-orga' : 'uv-fil-joueur'}">${date}${esc(b.texte)}</div>`;
    }).join('');
  }

  async function envoyerSuite() {
    const c = state.currentChronique;
    const texte = $('uv-suite').value.trim();
    if (!c || !texte) { showToast('Écrivez ce que fait votre personnage.'); return; }
    const btn = $('uv-suite-btn');
    btn.disabled = true;
    btn.textContent = 'Envoi…';
    try {
      const r = await gs('ajouterAuRecit', state.email, state.perso.idPerso, c.idChronique, texte);
      if (!r || !r.ok) { showToast((r && r.msg) || 'Erreur.'); return; }
      c.contenu = r.contenu;
      $('chr-contenu').value = r.contenu;
      $('uv-suite').value = '';
      rendreFil();
      showToast('✦ Envoyé à l\'orga');
    } catch (e) {
      showToast('Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Envoyer à l\'orga';
    }
  }

  async function chargerCarnet() {
    const c = state.currentChronique;
    UV.carnet = null;
    $('uv-carnet').innerHTML = '<div class="uv-carnet-titre">📖 Carnet</div><div class="uv-vide">Chargement…</div>';
    try {
      const r = await gs('getCarnet', state.email, state.perso.idPerso, c.idChronique);
      if (state.currentChronique !== c) return;
      UV.carnet = { entrees: (r && r.entrees) || [], notes: (r && r.notes) || '' };
    } catch (e) {
      UV.carnet = { entrees: [], notes: '' };
    }
    rendreCarnet();
  }

  function rendreCarnet() {
    const box = $('uv-carnet');
    if (!box || !UV.carnet) return;
    const cats = [
      ['Lieu', 'Lieux visités'], ['PNJ', 'Personnes rencontrées'],
      ['Objet', 'Objets'], ['Indice', 'Indices']
    ];
    let h = `<div class="uv-carnet-titre">📖 ${estOrga() ? 'Carnet du personnage' : 'Mon carnet'}</div>`;
    let vide = true;
    cats.forEach(([type, titre]) => {
      const groupes = [];
      UV.carnet.entrees.filter(e => e.type === type).forEach(e => {
        const cle = e.idRef || e.nom;
        let g = groupes.find(x => x.cle === cle);
        if (!g) { g = { cle, nom: e.nom, lieu: e.lieu, souvenirs: [] }; groupes.push(g); }
        g.nom = e.nom;
        g.souvenirs.push(e);
      });
      if (!groupes.length) return;
      vide = false;
      h += `<div class="uv-carnet-cat">${titre}</div>`;
      h += groupes.map(g => {
        let precedente = null;
        const souv = g.souvenirs.map(s => {
          const meme = precedente !== null && s.description === precedente;
          precedente = s.description;
          if (meme || !s.description) return `<div class="uv-souvenir"><span class="uv-souvenir-date">${type === 'Lieu' ? 'Visité' : 'Vu'} le ${esc(s.date)}</span></div>`;
          return `<div class="uv-souvenir"><span class="uv-souvenir-date">${esc(s.date)} — </span>${esc(s.description)}</div>`;
        }).join('');
        const sous = type === 'Lieu' && g.lieu ? `<div class="uv-souvenir-date">${esc(g.lieu)}</div>` : '';
        return `<div class="uv-carnet-item"><div class="uv-carnet-nom">${esc(g.nom)}</div>${sous}${souv}</div>`;
      }).join('');
    });
    if (vide) h += '<div class="uv-vide">Les lieux, personnes et indices découverts apparaîtront ici au fil des réponses de l\'orga.</div>';
    h += `<div class="uv-carnet-cat">${estOrga() ? 'Notes du joueur' : 'Mes notes'}</div>`;
    if (estOrga()) {
      h += `<div class="uv-souvenir" style="margin-left:0">${esc(UV.carnet.notes) || '<span class="uv-vide">Aucune note.</span>'}</div>`;
    } else {
      h += `<textarea id="uv-notes" style="min-height:110px" placeholder="Vos notes personnelles sur cette chronique">${esc(UV.carnet.notes)}</textarea>
        <button class="btn btn-sm" id="uv-notes-btn" style="margin-top:6px">Enregistrer mes notes</button>`;
    }
    box.innerHTML = h;
    const btn = $('uv-notes-btn');
    if (btn) btn.addEventListener('click', enregistrerNotes);
  }

  async function enregistrerNotes() {
    const c = state.currentChronique;
    const btn = $('uv-notes-btn');
    const notes = $('uv-notes').value;
    btn.disabled = true;
    btn.textContent = 'Enregistrement…';
    try {
      const r = await gs('saveNotesCarnet', state.email, state.perso.idPerso, c.idChronique, notes);
      if (r && r.ok) { UV.carnet.notes = notes; showToast('✦ Notes enregistrées'); }
      else showToast((r && r.msg) || 'Erreur.');
    } catch (e) {
      showToast('Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Enregistrer mes notes';
    }
  }

  // ════════════════════════════════════════════════════════
  //  PIED DE PAGE (mêmes liens que la page Événements)
  // ════════════════════════════════════════════════════════
  const LIENS_PIED = [
    { texte: 'Mentions légales', url: 'https://www.xn--farie-csa.fr/mentions-l%C3%A9gales' },
    { texte: 'Politique de confidentialité', url: 'https://www.xn--farie-csa.fr/politique-de-confidentialit%C3%A9' },
    { texte: 'Règlement intérieur', url: 'https://drive.google.com/drive/u/3/folders/1iGpv6AXKf3uceEdWHBIi1Ag-pN7H-Zds' },
    { texte: 'Charte', url: 'https://drive.google.com/drive/u/3/folders/1iGpv6AXKf3uceEdWHBIi1Ag-pN7H-Zds' },
    { texte: 'Statuts', url: 'https://drive.google.com/drive/u/3/folders/1iGpv6AXKf3uceEdWHBIi1Ag-pN7H-Zds' }
  ];

  function installerPiedDePage() {
    if (document.querySelector('#app > .site-footer')) return;
    const pied = document.createElement('div');
    pied.className = 'site-footer';
    pied.innerHTML = LIENS_PIED.map(l =>
      `<a class="footer-orga-link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.texte)}</a>`
    ).join('<span class="footer-orga-link" style="margin:0 6px">-</span>');
    $('app').appendChild(pied);
  }

  // ════════════════════════════════════════════════════════
  //  GESTION : comptes en pause, suppression de comptes et de personnages
  // ════════════════════════════════════════════════════════
  const vrai = v => v === true || ['1', 'true', 'vrai', 'oui'].indexOf(String(v == null ? '' : v).trim().toLowerCase()) !== -1;
  const enPause = j => String(j && j.statutCompte || '').trim() === 'En pause';

  function installerGestion() {
    // Message clair à la connexion d'un compte en pause
    const gsOrigine = window.gs;
    window.gs = async function (fn) {
      const r = await gsOrigine.apply(this, arguments);
      if (fn === 'loginJoueur') UV.msgLogin = r && !r.ok ? r.msg : '';
      return r;
    };
    const loginOrigine = window.doLoginJoueur;
    window.doLoginJoueur = async function () {
      UV.msgLogin = '';
      const r = await loginOrigine.apply(this, arguments);
      if (UV.msgLogin) showMsg('err-joueur', UV.msgLogin);
      return r;
    };

    // Tableau des joueurs : drapeau rouge, pause, suppression, dates de suivi
    const entete = document.querySelector('#orga-screen .orga-table thead tr');
    if (entete) entete.innerHTML = '<th>Joueur</th><th>Email</th><th>Persos</th><th>Suivi</th><th>Actions</th>';
    window.renderTableJoueurs = rendreTableJoueurs;
    $('orga-joueurs-body').addEventListener('click', surClicJoueurs);

    // Fiche : bouton de suppression du personnage (orga)
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm btn-danger';
    btn.id = 'uv-suppr-perso';
    btn.textContent = '🗑 Supprimer';
    btn.style.display = 'none';
    btn.addEventListener('click', supprimerPersoCourant);
    document.querySelector('.fiche-header-right').appendChild(btn);
    const renderOrigine = window.renderFiche;
    window.renderFiche = function () {
      renderOrigine.apply(this, arguments);
      btn.style.display = estOrga() ? '' : 'none';
    };

    // Fenêtre de suppression d'un compte joueur
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-suppr-joueur';
    modal.innerHTML = `<div class="modal-box">
      <button class="modal-close" onclick="closeModal('modal-suppr-joueur')">✕</button>
      <div class="modal-title" style="color:var(--red-blood)">🗑 Supprimer définitivement un compte</div>
      <div class="uv-desc" id="usj-texte"></div>
      <div class="form-group"><label>Retapez l'e-mail du joueur</label><input type="email" id="usj-email" autocomplete="off"></div>
      <div class="form-group"><label>Votre mot de passe orga</label><input type="password" id="usj-mdp" autocomplete="current-password"></div>
      <button class="btn btn-danger btn-full" id="usj-ok">Supprimer définitivement</button>
      <div class="msg-error" id="usj-err"></div>
    </div>`;
    document.body.appendChild(modal);
    $('usj-ok').addEventListener('click', confirmerSuppressionJoueur);
  }

  function rendreTableJoueurs(list) {
    const tbody = $('orga-joueurs-body');
    if (!list || !list.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:20px;font-style:italic;color:var(--ink-light);">Aucun joueur.</td></tr>';
      return;
    }
    // Suivi : une seule colonne, une ligne par date (jour seulement, l'heure au survol)
    const ligne = (lib, v) => {
      const t = String(v || '').trim();
      const jour = t ? t.split(' ')[0] : '—';
      return `<div style="white-space:nowrap"${t ? ` title="${esc(t)}"` : ''}><span style="opacity:.7">${lib}</span> ${esc(jour)}</div>`;
    };
    const suivi = j => `<td style="font-size:0.78rem;line-height:1.45;color:var(--ink-light)">` +
      ligne('Créé', j.dateCreation) + ligne('Connexion', j.derniereConnexion) +
      ligne('Activité', j.derniereActivite) + ligne('Mot de passe', j.dernierMdp) + '</td>';
    const icone = (act, em, txt, titre, style) =>
      `<button class="btn btn-sm btn-ghost" style="padding:4px 8px;min-width:0;letter-spacing:0;${style || ''}" title="${titre}" aria-label="${titre}" data-j="${act}" data-email="${em}">${txt}</button>`;
    const point = titre => `<span class="pastille-chr pastille-chr-new" title="${titre}">●</span>`;
    tbody.innerHTML = list.map(j => {
      const nom = `${j.prenomJoueur || ''} ${j.nomJoueur || ''}`.trim();
      const pause = enPause(j);
      const em = esc(j.email);
      return `<tr${pause ? ' style="background:rgba(139,26,26,0.08)"' : ''}>
        <td>${pause ? `<span title="${esc(j.noteCompte || 'Compte en pause')}">🚩</span> ` : ''}${esc(nom)}${pause ? '<div class="uv-meta" style="color:var(--red-blood)">En pause' + (j.noteCompte ? ' — ' + esc(j.noteCompte) : '') + '</div>' : ''}</td>
        <td>${em}</td>
        <td>${j.nbPersos !== undefined ? esc(j.nbPersos) : '—'}</td>
        ${suivi(j)}
        <td><div style="display:flex;flex-direction:column;gap:6px;align-items:stretch;min-width:170px">
          <div style="display:flex;gap:6px">
            <button class="btn btn-sm" style="flex:1;display:inline-flex;justify-content:center;align-items:center;gap:5px;white-space:nowrap" data-j="voir" data-email="${em}">Persos${vrai(j.notifChronique) ? point('Nouvelle activité non lue dans la chronique') : ''}</button>
            <button class="btn btn-sm btn-orga" style="flex:1;display:inline-flex;justify-content:center;align-items:center;gap:5px;white-space:nowrap" data-j="message" data-email="${em}">✉ Message${vrai(j.notifMessage) ? point('Nouveau message non lu') : ''}</button>
          </div>
          <div style="display:flex;gap:6px;justify-content:space-between">
            ${icone('mdp', em, '🔑', 'Réinitialiser le mot de passe', 'flex:1')}
            ${icone('pause', em, pause ? '▶' : '🚩', pause ? 'Réactiver le compte' : 'Mettre le compte en pause', 'flex:1')}
            ${icone('suppr', em, '🗑', 'Supprimer le compte', 'flex:1;color:var(--red-blood)')}
          </div>
        </div></td>
      </tr>`;
    }).join('');
  }

  function surClicJoueurs(e) {
    const b = e.target.closest('[data-j]');
    if (!b) return;
    const j = (state.allJoueurs || []).find(x => x.email === b.dataset.email);
    if (!j) return;
    const nom = `${j.prenomJoueur || ''} ${j.nomJoueur || ''}`.trim();
    const act = b.dataset.j;
    if (act === 'voir') orgaViewJoueur(j.email, j.nomJoueur, j.prenomJoueur);
    else if (act === 'message') openChatOrga(j.email, nom);
    else if (act === 'mdp') orgaResetMdp(j.email);
    else if (act === 'pause') basculerPause(j, nom, b);
    else if (act === 'suppr') ouvrirSuppressionJoueur(j, nom);
  }

  async function basculerPause(j, nom, btn) {
    const pause = !enPause(j);
    let note = null;
    if (pause) {
      note = prompt('Mettre en pause le compte de ' + nom + ' ?\n\n' +
        '• Il ne pourra plus se connecter (son compte est conservé).\n' +
        '• Ses personnages disparaissent des liens des autres joueurs.\n\n' +
        'Motif (visible des orgas seulement) :', j.noteCompte || '');
      if (note === null) return;
    } else if (!confirm('Réactiver le compte de ' + nom + ' ?')) return;
    btn.disabled = true;
    btn.textContent = 'Enregistrement…';
    try {
      const r = await gs('changerStatutJoueur', j.email, pause, note);
      if (!r || !r.ok) { showToast((r && r.msg) || 'Erreur.'); return; }
      j.statutCompte = r.statut;
      if (r.note !== undefined) j.noteCompte = r.note;
      showToast(pause ? '🚩 Compte de ' + nom + ' en pause' : '✦ Compte de ' + nom + ' réactivé');
    } catch (e) {
      showToast('Erreur : ' + e.message);
    } finally {
      rendreTableJoueurs(state.allJoueurs);
    }
  }

  function ouvrirSuppressionJoueur(j, nom) {
    UV.supprJoueur = j;
    $('usj-texte').innerHTML = `Vous allez supprimer <b>définitivement</b> le compte de <b>${esc(nom)}</b> (${esc(j.email)}) :
      ses personnages, leurs chroniques, notes, liens et carnets, et ses messages.<br><br>
      <b>C'est irréversible.</b> Pour simplement l'écarter, préférez « Mettre en pause ».`;
    $('usj-email').value = '';
    $('usj-mdp').value = '';
    hideMsg('usj-err');
    openModal('modal-suppr-joueur');
  }

  async function confirmerSuppressionJoueur() {
    const j = UV.supprJoueur;
    if (!j) return;
    const email = $('usj-email').value.trim(), mdp = $('usj-mdp').value;
    if (email.toLowerCase() !== String(j.email).toLowerCase()) { showMsg('usj-err', 'L\'e-mail retapé ne correspond pas.'); return; }
    if (!mdp) { showMsg('usj-err', 'Indiquez votre mot de passe orga.'); return; }
    const btn = $('usj-ok');
    btn.disabled = true;
    btn.textContent = 'Suppression…';
    try {
      const orgaEmail = state.orgaCreds && state.orgaCreds.email ? state.orgaCreds.email : '';
      const r = await gs('supprimerJoueur', orgaEmail, mdp, j.email, email);
      if (!r || !r.ok) { showMsg('usj-err', (r && r.msg) || 'Erreur.'); return; }
      state.allJoueurs = state.allJoueurs.filter(x => x.email !== j.email);
      delete state.cache.persosByEmail[String(j.email).toLowerCase()];
      closeModal('modal-suppr-joueur');
      rendreTableJoueurs(state.allJoueurs);
      showToast('✦ Compte supprimé (' + r.persos + ' personnage' + (r.persos > 1 ? 's' : '') + ')');
    } catch (e) {
      showMsg('usj-err', 'Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Supprimer définitivement';
      $('usj-mdp').value = '';
    }
  }

  async function supprimerPersoCourant() {
    const p = state.perso;
    if (!p || !estOrga()) return;
    const nom = p.nomPersonnage || '';
    const tape = prompt('Supprimer définitivement « ' + nom + ' » ?\n\n' +
      'Sa fiche, ses notes orga, ses chroniques, son carnet et tous les liens vers lui seront effacés.\n\n' +
      'Pour confirmer, tapez le nom du personnage :');
    if (tape === null) return;
    if (tape.trim().toLowerCase() !== nom.trim().toLowerCase()) { showToast('Nom différent : rien n\'a été supprimé.'); return; }
    const btn = $('uv-suppr-perso');
    btn.disabled = true;
    btn.textContent = 'Suppression…';
    try {
      const r = await gs('supprimerPersonnage', state.email, p.idPerso, tape);
      if (!r || !r.ok) { showToast((r && r.msg) || 'Erreur.'); return; }
      const cle = String(state.email).toLowerCase();
      const garder = x => x.idPerso !== p.idPerso;
      state.allPersos = (state.allPersos || []).filter(garder);
      if (state.cache.persosByEmail[cle]) state.cache.persosByEmail[cle] = state.cache.persosByEmail[cle].filter(garder);
      delete state.cache.fiches[p.idPerso];
      const j = (state.allJoueurs || []).find(x => String(x.email).toLowerCase() === cle);
      if (j && j.nbPersos) j.nbPersos = Number(j.nbPersos) - 1;
      showToast('✦ « ' + nom + ' » supprimé');
      orgaViewJoueur(state.email, state.nomJoueur, state.prenomJoueur);
    } catch (e) {
      showToast('Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = '🗑 Supprimer';
    }
  }

  // ════════════════════════════════════════════════════════
  //  SAVOIR-FAIRE : un nom + le lien vers le document (enregistrés « nom::lien »)
  // ════════════════════════════════════════════════════════
  function lireSF(valeur) {
    const v = String(valeur || '').trim();
    if (v.indexOf('::') !== -1) { const [label, url] = v.split('::'); return { label: label.trim(), url: (url || '').trim() }; }
    if (/^https?:\/\//i.test(v)) return { label: '', url: v };
    return { label: v, url: '' };
  }

  function installerSavoirFaire() {
    // Fenêtre « Modifier BG » : un champ pour le nom, à côté du lien
    const ligne = $('row-sf');
    ligne.querySelector('label').textContent = 'Savoir-faire (nom et lien du document)';
    const url = $('e-sf');
    const grille = document.createElement('div');
    grille.style.cssText = 'display:grid;grid-template-columns:1fr 2fr;gap:6px';
    url.parentNode.insertBefore(grille, url);
    grille.innerHTML = '<input type="text" id="e-sf-label" placeholder="ex : Herboriste">';
    grille.appendChild(url);

    const editOrigine = window.openEditFiche;
    window.openEditFiche = function () {
      editOrigine.apply(this, arguments);
      const sf = lireSF(state.perso && state.perso.savoirFaire);
      $('e-sf-label').value = sf.label;
      $('e-sf').value = sf.url;
    };
    // À l'enregistrement : on réunit nom et lien dans la même case du Sheet
    const saveOrigine = window.saveFicheJoueur;
    window.saveFicheJoueur = async function () {
      const url = $('e-sf').value.trim(), label = $('e-sf-label').value.trim();
      $('e-sf').value = label ? label + '::' + url : url;
      try { return await saveOrigine.apply(this, arguments); }
      finally { $('e-sf').value = url; }
    };
    // Affichage sur la fiche : le nom du savoir-faire, cliquable s'il y a un lien
    const renderOrigine = window.renderFiche;
    window.renderFiche = function (p) {
      renderOrigine.apply(this, arguments);
      const sf = lireSF(p && p.savoirFaire);
      const el = $('fi-sf');
      if (sf.url) el.innerHTML = `<a href="${esc(sf.url)}" target="_blank" rel="noopener" style="color:var(--red-blood);">${esc(sf.label || 'Voir le savoir-faire')}</a>`;
      else el.textContent = sf.label || '—';
    };
  }

  // Type de lien : liste à choix multiples, enregistrée « Rival·e, Méfiance »
  function typesDe(valeur) {
    return String(valeur || '').split(',').map(x => x.trim()).filter(Boolean);
  }

  function installerTypesLiens() {
    const champ = $('l-type');
    champ.placeholder = 'Choisissez dans la liste ou écrivez (séparés par des virgules)';
    const boite = document.createElement('details');
    boite.id = 'ul-types';
    boite.style.cssText = 'margin-top:6px;border:1px solid var(--border);background:rgba(255,255,255,0.25);padding:4px 10px';
    boite.innerHTML = '<summary style="cursor:pointer;font-family:\'Cinzel\',serif;font-size:0.75rem;letter-spacing:1px;color:var(--ink-light)">Choisir dans la liste…</summary>' +
      TYPES_LIENS.map(([cat, l]) => `<div class="uv-carnet-cat" style="margin-top:8px">${esc(cat)}</div>` +
        '<div style="display:flex;flex-wrap:wrap;gap:2px 14px">' +
        l.slice().sort(alpha).map(t => `<label style="display:flex;align-items:center;gap:5px;text-transform:none;letter-spacing:0;font-family:'Crimson Text',serif;font-size:0.95rem;color:var(--ink);margin:2px 0"><input type="checkbox" value="${esc(t)}" style="width:auto"> ${esc(t)}</label>`).join('') +
        '</div>').join('');
    champ.parentNode.appendChild(boite);
    boite.addEventListener('change', e => {
      if (e.target.type !== 'checkbox') return;
      const liste = typesDe(champ.value).filter(t => t !== e.target.value);
      if (e.target.checked) liste.push(e.target.value);
      champ.value = liste.join(', ');
    });
    champ.addEventListener('input', synchroniserTypes);
  }

  function synchroniserTypes() {
    const choisis = typesDe($('l-type').value);
    document.querySelectorAll('#ul-types input[type=checkbox]').forEach(cb => { cb.checked = choisis.indexOf(cb.value) !== -1; });
  }

  // ════════════════════════════════════════════════════════
  //  LIENS UTILES DE LA FICHE (règles, fiche personnage)
  // ════════════════════════════════════════════════════════
  function installerLiensUtiles() {
    // Dans « Modifier BG » (orga) : les emplacements vides sont préremplis
    const editOrigine = window.openEditFiche;
    window.openEditFiche = function () {
      editOrigine.apply(this, arguments);
      LIENS_UTILES_DEFAUT.forEach((d, i) => {
        const label = $('lu-label-' + (i + 1)), url = $('lu-url-' + (i + 1));
        if (!label || !url) return;
        if (!url.value.trim() && !label.value.trim()) { label.value = d.label; url.value = d.url; }
        else if (!label.value.trim()) label.value = d.label;
      });
    };
    // Sur la fiche : si aucun lien n'est encore enregistré, on montre les règles par défaut
    const rendreOrigine = window.renderLiensUtiles;
    window.renderLiensUtiles = function (str) {
      if (String(str || '').trim()) return rendreOrigine.apply(this, arguments);
      const defaut = LIENS_UTILES_DEFAUT.filter(d => d.url).map(d => d.label + '::' + d.url).join('|');
      return rendreOrigine.call(this, defaut);
    };
  }

  // ════════════════════════════════════════════════════════
  //  LIENS ENTRE PERSONNAGES (onglet « Les Liens » de la fiche)
  // ════════════════════════════════════════════════════════
  function installerLiens() {
    // Champs ajoutés à la fenêtre « Nouveau lien »
    const typeGroupe = $('l-type').closest('.form-group');
    const desc = document.createElement('div');
    desc.className = 'form-group';
    desc.innerHTML = '<label>Courte description</label><textarea id="l-desc" style="min-height:70px" placeholder="Qui est-ce, en quelques mots"></textarea>';
    typeGroupe.parentNode.insertBefore(desc, typeGroupe.nextSibling);

    const choix = document.createElement('div');
    choix.id = 'ul-choix';
    choix.className = 'form-group';
    choix.innerHTML = `<label>Personnage existant (orga)</label>
      <select id="ul-select"><option value="">— Saisie libre —</option></select>
      <div class="uv-meta" style="margin-top:4px">Choisir un PJ ou un PNJ remplit la fiche du lien. Vous pouvez ensuite tout modifier.</div>`;
    const premier = $('l-nom-perso').closest('.form-group');
    premier.parentNode.insertBefore(choix, premier);

    const recip = document.createElement('div');
    recip.id = 'ul-recip';
    recip.className = 'form-group';
    recip.style.display = 'none';
    recip.innerHTML = `<label style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-family:'Crimson Text',serif;font-size:1rem;color:var(--ink)">
        <input type="checkbox" id="ul-recip-check" style="width:auto"> <span id="ul-recip-texte">Ajouter aussi ce lien dans la fiche de l'autre personnage</span></label>
      <input type="text" id="ul-recip-type" placeholder="Type de lien vu par l'autre personnage (par défaut : le même)" style="margin-top:6px">`;
    $('btn-save-lien').parentNode.insertBefore(recip, $('btn-save-lien'));

    $('ul-select').addEventListener('change', choisirPersonnageLie);
    installerTypesLiens();

    // Savoir-faire du personnage lié : jamais le lien du document, et seulement si on le décide
    $('l-sf').closest('.form-group').querySelector('label').textContent = 'Savoir-faire connu (sans lien)';
    const sfConnu = document.createElement('label');
    sfConnu.id = 'ul-sf-connu';
    sfConnu.style.cssText = 'display:none;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-family:\'Crimson Text\',serif;font-size:0.95rem;color:var(--ink);margin-top:6px';
    sfConnu.innerHTML = '<input type="checkbox" id="ul-sf-check" style="width:auto"> <span id="ul-sf-texte"></span>';
    $('l-sf').parentNode.appendChild(sfConnu);
    $('ul-sf-check').addEventListener('change', () => {
      $('l-sf').value = $('ul-sf-check').checked ? (UV.sfLie || '') : '';
    });

    const ajoutOrigine = window.openAddLien, editOrigine = window.openEditLien;
    window.openAddLien = function () {
      ajoutOrigine.apply(this, arguments);
      UV.lienRef = { refType: '', refId: '' };
      $('l-desc').value = '';
      $('ul-sf-connu').style.display = 'none';
      synchroniserTypes();
      preparerChoix(false);
    };
    window.openEditLien = function (i) {
      editOrigine.apply(this, arguments);
      const l = state.liens[i] || {};
      UV.lienRef = { refType: l.refType || '', refId: l.refId || '' };
      $('l-desc').value = l.descriptionLie || '';
      $('l-sf').value = lireSF(l.savoirFaireLie).label;   // jamais de lien de document
      $('ul-sf-connu').style.display = 'none';
      synchroniserTypes();
      preparerChoix(true);
    };
    window.saveLienJoueur = enregistrerLien;
    window.renderLiens = rendreLiens;
  }

  // Menu déroulant : tous les PJ (sauf celui-ci) et tous les PNJ de l'univers
  async function preparerChoix(edition) {
    const orga = estOrga();
    $('ul-choix').style.display = orga ? '' : 'none';
    $('ul-recip').style.display = 'none';
    $('ul-recip-check').checked = false;
    $('ul-recip-type').value = '';
    if (!orga) return;
    const sel = $('ul-select');
    const remplir = () => {
      const joueurs = state.allJoueurs || [];
      const nomJoueur = em => {
        const j = joueurs.find(x => String(x.email).toLowerCase() === String(em).toLowerCase());
        return j ? (j.prenomJoueur + ' ' + j.nomJoueur).trim() : em;
      };
      const pj = [];
      Object.keys(state.cache.persosByEmail || {}).forEach(em => (state.cache.persosByEmail[em] || []).forEach(p => {
        // on ignore les lignes vides du Sheet (sans identifiant, sans joueur ou sans nom)
        const id = String(p.idPerso || '').trim();
        if (!id || !String(em).trim() || !String(p.nomPersonnage || '').trim()) return;
        const jj = joueurs.find(x => String(x.email).toLowerCase() === String(em).toLowerCase());
        if (id !== (state.perso && state.perso.idPerso)) pj.push({ v: 'PJ|' + id, t: p.nomPersonnage.trim() + ' — ' + nomJoueur(em) + (enPause(jj) ? ' 🚩 (en pause)' : '') });
      }));
      const pnj = (UV.d ? UV.d.pnj : []).map(p => ({ v: 'PNJ|' + p.id, t: p.nom + (p.etat && p.etat !== 'Présent' ? ' (' + p.etat + ')' : '') }));
      const opt = l => l.sort((a, b) => alpha(a.t, b.t)).map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join('');
      const actuel = UV.lienRef && UV.lienRef.refType ? UV.lienRef.refType + '|' + UV.lienRef.refId : '';
      sel.innerHTML = '<option value="">— Saisie libre —</option>' +
        (pj.length ? `<optgroup label="Personnages joueurs">${opt(pj)}</optgroup>` : '') +
        (pnj.length ? `<optgroup label="PNJ de l'univers">${opt(pnj)}</optgroup>` : (UV.d ? '' : '<option disabled>Chargement des PNJ…</option>'));
      sel.value = actuel;
    };
    remplir();
    if (!UV.d) { try { await chargerDonnees(); remplir(); } catch (e) {} }
  }

  function choisirPersonnageLie() {
    const [type, id] = $('ul-select').value.split('|');
    UV.lienRef = { refType: type || '', refId: id || '' };
    const fixer = (champ, val) => { if (val != null) $(champ).value = val; };
    const edition = state.editLienIndex >= 0;
    if (type === 'PJ') {
      let perso = null, email = '';
      Object.keys(state.cache.persosByEmail || {}).some(em => {
        perso = (state.cache.persosByEmail[em] || []).find(p => p.idPerso === id);
        email = em;
        return !!perso;
      });
      if (!perso) return;
      const j = (state.allJoueurs || []).find(x => String(x.email).toLowerCase() === String(email).toLowerCase());
      fixer('l-nom-perso', perso.nomPersonnage || '');
      fixer('l-nom-joueur', j ? (j.prenomJoueur + ' ' + j.nomJoueur).trim() : '');
      UV.sfLie = lireSF(perso.savoirFaire).label;
      fixer('l-sf', '');
      $('ul-sf-check').checked = false;
      $('ul-sf-texte').textContent = UV.sfLie
        ? 'Le personnage connaît son savoir-faire : « ' + UV.sfLie + ' »'
        : 'Aucun nom de savoir-faire renseigné sur sa fiche';
      $('ul-sf-check').disabled = !UV.sfLie;
      $('ul-sf-connu').style.display = 'flex';
      fixer('l-photo', perso.photoUrl || '');
      if (['PJ', 'PNJ fixe', 'PNJ volant', 'PNJ prestataire'].indexOf(perso.statutPerso) !== -1) $('l-statut').value = perso.statutPerso;
      else $('l-statut').value = 'PJ';
      $('ul-recip').style.display = edition ? 'none' : '';
      $('ul-recip-texte').textContent = 'Ajouter aussi ce lien dans la fiche de ' + (perso.nomPersonnage || 'l\'autre personnage');
      $('ul-recip-check').checked = true;
    } else if (type === 'PNJ') {
      const p = UV.d && UV.d.pnj.find(x => x.id === id);
      if (!p) return;
      fixer('l-nom-perso', p.nom);
      fixer('l-nom-joueur', '');
      fixer('l-sf', '');
      $('ul-sf-connu').style.display = 'none';
      fixer('l-photo', p.photo || '');
      $('l-statut').value = 'PNJ fixe';
      if (!$('l-desc').value.trim()) $('l-desc').value = p.description || '';
      $('ul-recip').style.display = 'none';
    } else {
      $('ul-recip').style.display = 'none';
    }
  }

  async function enregistrerLien() {
    const lien = {
      nomPersoLie:    $('l-nom-perso').value.trim(),
      nomJoueurLie:   $('l-nom-joueur').value.trim(),
      savoirFaireLie: lireSF($('l-sf').value).label,   // le lien du document n'est jamais transmis
      statutLie:      $('l-statut').value,
      ageLie:         $('l-age').value.trim(),
      typeLien:       $('l-type').value.trim(),
      notesLien:      $('l-notes').value,
      photoLienUrl:   $('l-photo').value.trim(),
      refType:        (UV.lienRef && UV.lienRef.refType) || '',
      refId:          (UV.lienRef && UV.lienRef.refId) || '',
      descriptionLie: $('l-desc').value.trim()
    };
    if (!lien.nomPersoLie) { showMsg('err-lien', 'Indiquez le nom du personnage lié.'); return; }
    const orga = estOrga();
    const recip = orga && lien.refType === 'PJ' && state.editLienIndex < 0 && $('ul-recip-check').checked
      ? { typeLien: $('ul-recip-type').value.trim() } : null;
    const btn = $('btn-save-lien');
    btn.disabled = true;
    btn.textContent = 'Sauvegarde…';
    try {
      const r = await gs('saveLienComplet', state.email, state.perso.idPerso, lien, state.editLienIndex, orga, recip);
      if (!r || !r.ok) { showMsg('err-lien', (r && r.msg) || 'Erreur lors de la sauvegarde.'); return; }
      if (state.editLienIndex >= 0) state.liens[state.editLienIndex] = lien; else state.liens.push(lien);
      if (state.cache.fiches[state.perso.idPerso]) state.cache.fiches[state.perso.idPerso].liens = state.liens;
      // la fiche de l'autre PJ a changé : on oublie sa version en mémoire
      if (r.reciproque && state.cache.fiches[lien.refId]) delete state.cache.fiches[lien.refId];
      rendreLiens(state.liens);
      closeModal('modal-lien');
      showToast(r.reciproque ? '✦ Lien ajouté dans les deux fiches' : '✦ Lien sauvegardé');
    } catch (e) {
      showMsg('err-lien', 'Erreur : ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sauvegarder ce lien';
    }
  }

  function rendreLiens(list) {
    const grid = $('fi-liens-grid');
    if (!list || !list.length) {
      grid.innerHTML = '<div style="font-family:\'IM Fell English\',serif;font-style:italic;color:var(--ink-light);">Aucun lien renseigné.</div>';
      return;
    }
    grid.innerHTML = list.map((l, i) => {
      const origine = l.refType === 'PJ' ? 'Personnage joueur' : l.refType === 'PNJ' ? 'PNJ' : '';
      const sf = esc(lireSF(l.savoirFaireLie).label);   // jamais le lien du document
      return `<div class="lien-card">
        <div>${l.photoLienUrl
          ? `<img class="lien-photo" src="${esc(formatDriveImgUrl(l.photoLienUrl))}" alt="${esc(l.nomPersoLie)}">`
          : '<div class="lien-photo-ph">📷</div>'}</div>
        <div class="lien-infos">
          <div class="lien-perso-nom">${esc(l.nomPersoLie || '—')}${origine ? `<span class="uv-lien-origine">${origine}</span>` : ''}</div>
          ${typesDe(l.typeLien).map(t => `<span class="lien-type" style="margin-right:4px">${esc(t)}</span>`).join('')}
          ${l.descriptionLie ? `<div class="uv-lien-desc">${esc(l.descriptionLie)}</div>` : ''}
          ${l.nomJoueurLie ? `<div class="info-ligne"><strong>Joueur·euse</strong> ${esc(l.nomJoueurLie)}</div>` : ''}
          ${l.statutLie ? `<div class="info-ligne"><strong>Statut</strong> ${esc(l.statutLie)}</div>` : ''}
          ${l.ageLie ? `<div class="info-ligne"><strong>Âge</strong> ${esc(l.ageLie)}</div>` : ''}
          ${sf ? `<div class="info-ligne"><strong>Savoir-faire</strong> ${sf}</div>` : ''}
          ${l.notesLien ? `<div class="lien-notes-txt" style="margin-top:8px">${esc(l.notesLien)}</div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <button class="btn btn-sm" onclick="openEditLien(${i})">✏</button>
          <button class="btn btn-sm btn-danger" onclick="doDeleteLien(${i})">🗑</button>
        </div>
      </div>`;
    }).join('');
  }

  // ════════════════════════════════════════════════════════
  //  ONGLET « FICHE PERSO » : la fiche Google Sheet du joueur,
  //  lue en direct, avec des notes de jeu et l'impression du livret
  // ════════════════════════════════════════════════════════
  const FP = { data: null, idPerso: null, modifie: false, enCours: null };
  const FP_BASES = [
    ['Physionomie', 'b_physionomie'], ['Psychologique', 'b_psychologique'],
    ['Personnalité', 'b_personnalite'], ['Philosophie', 'b_philosophie']
  ];
  const FP_BASE = ((document.querySelector('script[src*="univers.js"]') || {}).src || location.href).replace(/[^/]*$/, '');
  const FP_COULEURS = { Blanc: '#f4efe2', Bleu: '#3b6ea8', Gris: '#8a8a8a', Jaune: '#e2c044', Marron: '#7a4f2a',
    Noir: '#222', Orange: '#e07b2a', Rose: '#e48aa8', Rouge: '#a8261e', Turquoise: '#2fa7a0', Vert: '#4f8a3a', Violet: '#6d3f8f' };

  const FP_CSS = `
  .fp-barre { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:16px; }
  .fp-statut { font-family:'Cinzel',serif; font-size:0.78rem; letter-spacing:1px; padding:5px 10px; border:1px solid var(--gold); border-radius:3px; background:rgba(255,255,255,0.35); }
  .fp-statut.ok { border-color:#4f7a3a; color:#355a26; }
  .fp-grille > .fp-haut { display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:16px; align-items:start; margin-bottom:16px; }
  .fp-grille > .fp-haut > .fp-carte { margin-bottom:0; height:100%; box-sizing:border-box; }
  .fp-duo { display:grid; grid-template-columns:1fr 1fr; gap:16px; align-items:start; }
  .fp-prero .fp-txt { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:3; overflow:hidden; }
  .fp-prero .fp-txt.ouvert { display:block; }
  .fp-suite { display:none; font-size:0.78rem; color:var(--red-blood); cursor:pointer; margin-top:2px; font-style:italic; }
  .fp-suite.visible { display:inline-block; }
  .fp-carte { background:rgba(255,255,255,0.32); border:1px solid rgba(107,76,30,0.35); border-radius:4px; padding:14px 16px; margin-bottom:16px; }
  .fp-carte h3 { font-family:'Cinzel',serif; font-size:0.85rem; letter-spacing:1.5px; text-transform:uppercase; color:var(--ink); margin:0 0 10px; border-bottom:1px solid rgba(107,76,30,0.3); padding-bottom:6px; }
  .fp-nom { font-family:'Cinzel',serif; font-size:1.35rem; color:var(--ink); line-height:1.2; }
  .fp-jauge { display:grid; grid-template-columns:auto 1fr; gap:10px 14px; align-items:center; margin-bottom:12px; }
  .fp-max { width:64px; height:64px; border:2px solid var(--brown,#6b4c1e); border-radius:4px; display:flex; flex-direction:column; align-items:center; justify-content:center; background:rgba(255,255,255,0.45); font-family:'Cinzel',serif; font-size:1.7rem; line-height:1; }
  .fp-max small { font-size:0.55rem; letter-spacing:1px; margin-top:4px; text-transform:uppercase; }
  .fp-actuel { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
  .fp-actuel input { width:60px; text-align:center; font-size:1.1rem; padding:4px; }
  .fp-actuel button { padding:2px 10px; min-width:0; }
  .fp-sheet-note { font-family:'IM Fell English',serif; font-size:0.92rem; font-style:italic; color:var(--ink-light); white-space:pre-wrap; }
  .fp-couleur { display:flex; gap:10px; align-items:flex-start; margin-bottom:6px; }
  .fp-pastille { width:18px; height:18px; border-radius:50%; border:1px solid rgba(0,0,0,0.35); flex:none; margin-top:3px; }
  .fp-regles li { margin-bottom:4px; font-size:0.95rem; }
  .fp-securite { white-space:pre-wrap; font-size:0.85rem; line-height:1.45; margin-top:8px; }
  .fp-table { width:100%; border-collapse:collapse; font-size:0.93rem; }
  .fp-table th:nth-child(1) { width:14%; } .fp-table th:nth-child(2) { width:16%; } .fp-table th:nth-child(4) { width:54px; }
  .fp-table th { font-family:'Cinzel',serif; font-size:0.72rem; letter-spacing:1px; text-transform:uppercase; text-align:left; padding:6px 8px; border-bottom:2px solid var(--gold); }
  .fp-table td { padding:7px 8px; border-bottom:1px solid rgba(107,76,30,0.2); vertical-align:top; }
  .fp-base td { font-family:'Cinzel',serif; font-size:0.8rem; letter-spacing:1.5px; text-transform:uppercase; background:rgba(107,76,30,0.1); }
  .fp-trait { font-weight:600; white-space:pre-wrap; }
  .fp-prero { white-space:pre-wrap; line-height:1.4; font-size:0.9rem; }
  .fp-prero div + div { margin-top:4px; padding-top:4px; border-top:1px dotted rgba(107,76,30,0.3); }
  .fp-neutre { text-align:center; color:#355a26; font-weight:700; }
  .fp-note-base td { border-bottom:1px solid rgba(107,76,30,0.35); }
  .fp-note-base textarea, .fp-zone { width:100%; min-height:44px; font-size:0.92rem; background:rgba(255,253,240,0.6); border:1px dashed rgba(107,76,30,0.45); }
  .fp-zone { min-height:80px; }
  .fp-lib { font-family:'Cinzel',serif; font-size:0.68rem; letter-spacing:1px; text-transform:uppercase; color:var(--ink-light); margin:8px 0 3px; }
  .fp-cases { display:inline-flex; gap:4px; vertical-align:middle; margin-left:8px; }
  .fp-cases span { width:16px; height:16px; border:1px solid var(--ink); display:inline-flex; align-items:center; justify-content:center; font-size:0.75rem; background:rgba(255,255,255,0.4); }
  .fp-enreg { position:sticky; bottom:0; display:flex; gap:10px; align-items:center; justify-content:flex-end; padding:10px 0 2px; background:linear-gradient(to top, rgba(236,225,186,0.97) 70%, rgba(236,225,186,0)); z-index:3; }
  /* Pages du livret à l'écran */
  .fp-pages { display:flex; flex-direction:column; gap:18px; margin-bottom:18px; }
  .fp-feuille { position:relative; width:100%; aspect-ratio:297/210; container-type:inline-size; box-shadow:0 2px 10px rgba(0,0,0,0.35); }
  .fp-feuille > img { position:absolute; left:0; top:0; width:100%; height:100%; display:block; user-select:none; }
  .fp-recto.etroit { display:flex; flex-direction:column; gap:14px; }
  .fp-volet { width:100%; aspect-ratio:99/210; overflow:hidden; position:relative; box-shadow:0 2px 10px rgba(0,0,0,0.35); }
  .fp-volet .fp-feuille { box-shadow:none; }
  .fp-verso-boite { overflow-x:auto; -webkit-overflow-scrolling:touch; }
  .fp-verso-boite .fp-feuille { min-width:760px; }
  .fp-c { position:absolute; overflow:hidden; font-family:'IM Fell English',Georgia,serif; color:#2a1d0c; line-height:1.18; white-space:pre-wrap; }
  .fp-c.centre { display:flex; align-items:center; justify-content:center; text-align:center; }
  .fp-c b { font-weight:700; }
  .fp-c.coupe { cursor:pointer; }
  .fp-c.coupe::after { content:'▾ lire'; position:absolute; right:0; bottom:0; font:italic 600 max(9px, 0.9cqw)/1.3 'IM Fell English',serif; color:#8b1a1a; background:linear-gradient(to right, rgba(236,225,186,0), rgba(236,225,186,0.97) 30%); padding:0 3px 0 14px; }
  .fp-c.ouvert { height:auto !important; overflow:visible; z-index:6; background:#f3e8c4; box-shadow:0 4px 16px rgba(0,0,0,0.4); padding:0.6cqw 0.8cqw; margin:-0.6cqw -0.8cqw; border:1px solid #b08d4a; font-size:max(13px, 1.15cqw) !important; }
  .fp-c.ouvert::after { content:'▴ replier'; position:static; display:block; text-align:right; background:none; padding:2px 0 0; }
  .fp-notes-grille { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:4px 16px; }
  .fp-compteurs { display:flex; flex-wrap:wrap; gap:10px 24px; margin-bottom:6px; }
  .fp-compteur { display:flex; align-items:center; gap:6px; }
  .fp-compteur input { width:64px; text-align:center; font-size:1.05rem; padding:4px; }
  .fp-compteur button { padding:2px 10px; min-width:0; }
  @media (max-width: 760px) {
    .fp-duo { grid-template-columns:1fr; }
    .fp-table thead { display:none; }
    .fp-table tr:not(.fp-base):not(.fp-note-base) td { display:block; border:none; padding:2px 6px; }
    .fp-table tr:not(.fp-base):not(.fp-note-base) td:first-child { padding-top:8px; font-family:'Cinzel',serif; font-size:0.72rem; letter-spacing:1px; text-transform:uppercase; color:var(--ink-light); }
    .fp-table tr:not(.fp-base):not(.fp-note-base) { display:block; border-bottom:1px solid rgba(107,76,30,0.2); padding-bottom:6px; }
    .fp-neutre { text-align:left; }
  }`;

  function installerFichePerso() {
    const style = document.createElement('style');
    style.textContent = FP_CSS;
    document.head.appendChild(style);

    // Bouton d'onglet juste à droite de « Le BG »
    const btnBg = $('onglet-bg-btn');
    if (!btnBg) return;
    btnBg.insertAdjacentHTML('afterend', `<button class="onglet-btn" id="onglet-fiche-btn" onclick="showOnglet('fiche', this)">Fiche perso</button>`);
    const zone = document.createElement('div');
    zone.id = 'onglet-fiche';
    zone.style.display = 'none';
    $('onglet-bg').insertAdjacentElement('afterend', zone);
    zone.addEventListener('click', surClicFiche);
    let minuterie = null;
    zone.addEventListener('input', e => {
      if (!e.target.dataset.fp) return;
      marquerModifie();
      clearTimeout(minuterie); minuterie = setTimeout(majPages, 400);
    });
    let minuterieR = null;
    window.addEventListener('resize', () => {
      clearTimeout(minuterieR);
      minuterieR = setTimeout(() => {
        if (zone.style.display === 'none' || zone.clientWidth === FP.largeur) return;
        majPages();
      }, 250);
    });


    const showOrigine = window.showOnglet;
    window.showOnglet = function (id, btn) {
      if (id === 'fiche') {
        ['bg', 'orga', 'liens', 'chroniques'].forEach(o => { const el = $('onglet-' + o); if (el) el.style.display = 'none'; });
        zone.style.display = '';
        document.querySelectorAll('.onglet-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        chargerFiche(false);
        return;
      }
      if (FP.modifie && !confirm('Vos notes de jeu ne sont pas enregistrées. Quitter quand même ?')) return;
      FP.modifie = false;
      zone.style.display = 'none';
      return showOrigine.apply(this, arguments);
    };

    // Nouveau personnage affiché : on oublie la fiche précédente
    const renderOrigine = window.renderFiche;
    window.renderFiche = function (p) {
      renderOrigine.apply(this, arguments);
      if (!p || p.idPerso !== FP.idPerso) { FP.data = null; FP.idPerso = p ? p.idPerso : null; FP.modifie = false; zone.innerHTML = ''; }
    };
    window.addEventListener('beforeunload', e => { if (FP.modifie) { e.preventDefault(); e.returnValue = ''; } });
  }

  function emailFiche() { return (state.perso && state.perso.email) || state.email; }

  async function chargerFiche(forcer) {
    const zone = $('onglet-fiche');
    if (!state.perso) return;
    if (FP.data && !forcer && FP.idPerso === state.perso.idPerso) { rendreFichePerso(); return; }
    FP.idPerso = state.perso.idPerso;
    zone.innerHTML = `<div class="uv-vide" style="padding:20px">Lecture de la fiche${forcer ? ' (actualisation)' : ''}…</div>`;
    try {
      const id = FP.idPerso;
      const r = await gs('getFichePerso', emailFiche(), id, !!forcer);
      if (FP.idPerso !== id) return;
      if (!r || !r.ok) throw new Error((r && r.msg) || 'Erreur de lecture.');
      FP.data = r;
      FP.modifie = false;
      rendreFichePerso();
    } catch (e) {
      zone.innerHTML = `<div class="msg-error" style="display:block">${esc(e.message)}</div>`;
    }
  }

  // ── Les deux pages du livret, communes à l'écran et à l'impression ──
  // Coordonnées en millimètres sur une page A4 paysage (297 × 210),
  // mesurées sur le PDF « Fiche perso 1.3 ». Les tailles de texte suivent
  // la largeur de la page (unités cqw), donc tout s'agrandit ou se réduit avec elle.
  const FP_Y = { 'Constitution': [29.7, 40.6], 'Dextérité': [40.6, 52.5], 'Physique': [52.5, 64.2], 'Charisme': [64.2, 75.9],
    'Intellect': [75.9, 87.6], 'Savoir': [87.6, 99.2], 'Héritage culturel': [99.2, 119], 'Caractère': [119, 130.7],
    "Etat d'esprit": [130.7, 142.4], 'Convictions': [142.4, 154.1], 'Relations': [154.1, 165.7] };

  function notesJeuTexte(n) {
    return [
      n.general,
      ...FP_BASES.map(([base, cle]) => n[cle] ? base + ' : ' + n[cle] : ''),
      n.b_niveau ? 'Niveau de vie : ' + n.b_niveau : ''
    ].filter(Boolean).join('\n');
  }

  function pagesFiche(f, n) {
    const t = s => esc(s || '');
    const c = (x, y, w, h, html, pt, cls) => html === '' ? '' :
      `<div class="fp-c${cls ? ' ' + cls : ''}" data-fit="${pt}" style="left:${(x / 2.97).toFixed(3)}%;top:${(y / 2.1).toFixed(3)}%;width:${(w / 2.97).toFixed(3)}%;height:${(h / 2.1).toFixed(3)}%;font-size:${(pt * 0.1188).toFixed(4)}cqw">` +
      `<div class="fp-in">${html}</div></div>`;
    const actuel = (cle, max) => n[cle] !== undefined && n[cle] !== '' ? `<b>Actuel : ${t(n[cle])}</b> / ${t(max)}\n` : '';

    const recto = [
      c(17.8, 40.5, 27, 15.5, t(f.endurance), 24, 'centre'),
      c(47.5, 42.5, 50, 21, actuel('endActuelle', f.endurance) + t(f.notesEndurance), 8),
      c(17.8, 88.5, 27, 15.5, t(f.moral), 24, 'centre'),
      c(47.5, 90, 50, 21.5, actuel('moralActuel', f.moral) + t(f.notesMoral), 8),
      c(8, 125.5, 90, 9, f.couleurs.map(x => `<b>${t(x.couleur)}</b>${x.sens ? ' (' + t(x.sens) + ')' : ''}`).join(' · ') + (n.couleursJeu ? ' · ' + t(n.couleursJeu) : ''), 8.5),
      c(13, 161, 79, 42, t(notesJeuTexte(n)), 8),
      c(109, 37, 80, 126, (f.regles.length ? '<b>' + f.regles.map(t).join('\n') + '</b>\n\n' : '') + t(f.securite), 7),
      c(156, 171, 38, 8, t(f.nomJoueur), 11),
      c(218, 172, 58, 8, `<b>${t(f.nomPerso || (state.perso && state.perso.nomPersonnage))}</b>`, 13)
    ].join('');

    let verso = '';
    const nbNeutres = parseInt(f.neutresChoisis, 10) || 0;
    for (let i = 0; i < Math.min(nbNeutres, 7); i++) verso += c(212.2 + i * 7.45, 9.7, 6, 6, '✗', 11, 'centre');
    if (f.neutresObligatoires) verso += c(52, 15.2, 80, 5.5, '<b>Obligation : ' + t(f.neutresObligatoires).replace(/[()]/g, '').trim() + '</b>', 8.5);
    f.caracs.forEach(k => {
      const y = FP_Y[k.nom];
      if (!y) return;
      const h = y[1] - y[0] - 0.8;
      const details = k.details.filter(x => !/^Aucun choix secondaire/i.test(x));
      if (k.nom === 'Physique') {               // sur la fiche, la description prend toute la ligne
        verso += c(68, y[0] + 0.5, 191.5, h, t(k.trait), 8);
        return;
      }
      verso += c(68, y[0] + 0.4, 28.2, h, `<b>${t(k.trait)}</b>`, 8.5, 'centre');
      verso += c(98, y[0] + 0.7, 161.5, h - 0.4, t(details.join('\n')), 8);
      if (k.neutre) verso += c(261, y[0] + 0.4, 27, h, '✗', 14, 'centre');
    });
    const r = f.ressources || {};
    verso += c(68, 166.3, 28.2, 10.8, `<b>${t(r.troc)}</b>`, 9, 'centre');
    verso += c(131, 166.6, 129, 10.4, t(r.texte), 7.5);
    verso += c(68, 178, 28.2, 16.5, f.encombrement ? `Encombrement\n<b>${t(f.encombrement)}</b>` : '', 7.5, 'centre');
    verso += c(97.6, 178, 90, 16.5, t(f.paquetage.join(' · ')), 7.5);
    verso += c(190.2, 185.2, 70, 9.4, t(r.propositions), 7);
    return { recto, verso };
  }

  // Réduit le texte des cases trop remplies ; à l'écran, si ça ne suffit pas,
  // la case devient « rétractable » : un clic l'ouvre en entier.
  function ajusterCases(racine, minPt, ecran) {
    racine.querySelectorAll('.fp-c[data-fit]').forEach(el => {
      el.classList.remove('coupe', 'ouvert');
      let base = parseFloat(el.dataset.fit);
      // à l'écran, texte d'au moins 11 pixels (9,5 au plus serré) : au-delà, la case se replie
      if (ecran) {
        const pxParPt = (el.closest('.fp-feuille').clientWidth || 1000) * 0.001188;
        base = Math.max(base, 11 / pxParPt);
        minPt = Math.max(5.5, 9.5 / pxParPt);
      }
      let pt = base;
      el.style.fontSize = (pt * 0.1188) + 'cqw';
      while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && pt > minPt) {
        pt -= 0.25; el.style.fontSize = (pt * 0.1188) + 'cqw';
      }
      if (ecran && el.scrollHeight > el.clientHeight + 1) el.classList.add('coupe');
    });
  }

  function rendreFichePerso() {
    const zone = $('onglet-fiche');
    const d = FP.data || {};
    const f = d.fiche, n = d.notes || {};
    const formLien = `<div class="fp-carte">
        <h3>Lien de la fiche Google Sheet</h3>
        <div class="uv-desc" style="margin-top:0">Collez ici le lien de votre fiche personnage (le Google Sheet transmis par les orgas).</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input type="url" id="fp-lien" placeholder="https://docs.google.com/spreadsheets/d/…" value="${esc(d.lien || '')}" style="flex:1;min-width:220px">
          <button class="btn btn-sm" data-fp-act="lien">Enregistrer le lien</button>
          ${d.lien ? '<button class="btn btn-sm btn-ghost" data-fp-act="annuler-lien">Annuler</button>' : ''}
        </div>
        <div class="msg-error" id="fp-lien-err"></div>
      </div>`;
    if (!d.lien) { zone.innerHTML = formLien; return; }

    const barre = `<div class="fp-barre">
        ${f ? `<span class="fp-statut${/valid/i.test(f.statut) && !/pas encore/i.test(f.statut) ? ' ok' : ''}">${esc(f.statut || 'Statut inconnu')}</span>` : ''}
        <a class="btn btn-sm" href="${esc(d.lien)}" target="_blank" rel="noopener">Ouvrir le Google Sheet ↗</a>
        <button class="btn btn-sm" data-fp-act="actualiser">↻ Actualiser</button>
        ${f ? '<button class="btn btn-sm" data-fp-act="imprimer">🖨 Imprimer le livret</button>' : ''}
        <button class="btn btn-sm btn-ghost" data-fp-act="changer-lien">Changer le lien</button>
        ${f ? `<span class="uv-meta" style="margin-left:auto">Lue le ${esc(f.lu)}</span>` : ''}
      </div>`;
    if (!f) {
      zone.innerHTML = barre + `<div class="msg-error" style="display:block">${esc(d.erreur || 'Fiche illisible.')}</div>`;
      return;
    }

    const champ = (cle, lib, ph, zoneTexte) => `<div class="fp-lib">${lib}</div>` + (zoneTexte
      ? `<textarea class="fp-zone" data-fp="${cle}" placeholder="${esc(ph)}">${esc(n[cle] || '')}</textarea>`
      : `<input type="text" data-fp="${cle}" value="${esc(n[cle] || '')}" placeholder="${esc(ph)}">`);
    const compteur = (cle, lib, max) => `<div class="fp-compteur"><span class="fp-lib" style="margin:0">${lib} (max ${esc(max || '—')})</span>
        <button class="btn btn-sm btn-ghost" data-fp-act="moins" data-cle="${cle}">−</button>
        <input type="number" data-fp="${cle}" value="${esc(n[cle] != null ? n[cle] : '')}" placeholder="${esc(max || '')}">
        <button class="btn btn-sm btn-ghost" data-fp-act="plus" data-cle="${cle}">+</button></div>`;

    zone.innerHTML = barre + `
      <div class="fp-pages">
        <div class="fp-recto"></div>
        <div class="fp-verso-boite"><div class="fp-feuille fp-verso"><img src="${FP_BASE}fiche-verso.jpg" alt=""><div class="fp-cases-page"></div></div></div>
      </div>
      <div class="fp-carte fp-notes-jeu">
        <h3>Notes de jeu <span class="uv-meta" style="text-transform:none;letter-spacing:0">— ce qui change en GN, JdR ou chronique. Elles s'ajoutent au livret, la fiche Google Sheet ne bouge pas.</span></h3>
        <div class="fp-compteurs">${compteur('endActuelle', 'Endurance actuelle', f.endurance)}${compteur('moralActuel', 'Moral actuel', f.moral)}</div>
        <div class="fp-notes-grille">
          <div>${champ('general', 'Notes générales', 'Événements marquants, blessures, rencontres…', true)}</div>
          <div>${champ('b_niveau', 'Niveau de vie — lunaires, objets gagnés ou perdus', 'ex : +3 lunaires (vente de la dague)', true)}</div>
          ${FP_BASES.map(([base, cle]) => `<div>${champ(cle, base, 'Ce qui a changé…', true)}</div>`).join('')}
          <div>${champ('couleursJeu', 'Couleurs gagnées ou changées en jeu', 'ex : Bleu, gagné à Lunaria 2027')}</div>
        </div>
        <div class="fp-enreg">
          <span class="uv-meta" id="fp-etat">${n.majLe ? 'Notes enregistrées le ' + esc(n.majLe) : ''}</span>
          <button class="btn btn-sm btn-orga" data-fp-act="enregistrer" id="fp-btn-enreg">Enregistrer les notes</button>
        </div>
      </div>`;
    majPages();
  }

  // Met à jour les deux pages (à l'ouverture et quand on tape une note)
  function majPages() {
    const zone = $('onglet-fiche');
    const f = FP.data && FP.data.fiche;
    if (!f || !zone.querySelector('.fp-pages')) return;
    const n = notesEnCours();
    const p = pagesFiche(f, n);
    const etroit = zone.clientWidth < 700;
    FP.largeur = zone.clientWidth;
    const feuilleRecto = decal => `<div class="fp-feuille"${decal ? ` style="width:300%;margin-left:-${decal}00%"` : ''}><img src="${FP_BASE}fiche-recto.jpg" alt="">${p.recto}</div>`;
    zone.querySelector('.fp-recto').innerHTML = etroit
      ? [2, 0, 1].map(i => `<div class="fp-volet">${feuilleRecto(i || '0')}</div>`).join('')   // couverture, intérieur, résumé
      : feuilleRecto('');
    zone.querySelector('.fp-recto').classList.toggle('etroit', etroit);
    zone.querySelector('.fp-cases-page').innerHTML = p.verso;
    requestAnimationFrame(() => ajusterCases(zone.querySelector('.fp-pages'), 5.5, true));
  }

  function notesEnCours() {
    const n = Object.assign({}, (FP.data && FP.data.notes) || {});
    document.querySelectorAll('#onglet-fiche [data-fp]').forEach(el => { n[el.dataset.fp] = el.value; });
    return n;
  }

  function marquerModifie() {
    FP.modifie = true;
    const e = $('fp-etat');
    if (e) e.textContent = '● Notes non enregistrées';
  }

  async function surClicFiche(e) {
    const caseTxt = e.target.closest('.fp-c.coupe');
    if (caseTxt) {
      const ouvrir = !caseTxt.classList.contains('ouvert');
      document.querySelectorAll('#onglet-fiche .fp-c.ouvert').forEach(x => x.classList.remove('ouvert'));
      if (ouvrir) caseTxt.classList.add('ouvert');
      return;
    }
    const b = e.target.closest('[data-fp-act]');
    if (!b) return;
    const act = b.dataset.fpAct;
    if (act === 'actualiser') return chargerFiche(true);
    if (act === 'changer-lien') { const d = FP.data; FP.data = Object.assign({}, d, { lien: '' }); rendreFichePerso(); FP.data = d; $('fp-lien').value = d.lien || ''; return; }
    if (act === 'annuler-lien') return rendreFichePerso();
    if (act === 'imprimer') return imprimerLivret();
    if (act === 'plus' || act === 'moins') {
      const inp = document.querySelector(`#onglet-fiche [data-fp="${b.dataset.cle}"]`);
      const base = inp.value === '' ? (parseInt(inp.placeholder, 10) || 0) : (parseInt(inp.value, 10) || 0);
      inp.value = Math.max(0, base + (act === 'plus' ? 1 : -1));
      marquerModifie();
      majPages();
      return;
    }
    if (act === 'lien') {
      const lien = $('fp-lien').value.trim();
      const err = $('fp-lien-err');
      err.style.display = 'none';
      b.disabled = true; b.textContent = 'Lecture…';
      try {
        const r = await gs('setLienFiche', emailFiche(), state.perso.idPerso, lien);
        if (!r || !r.ok) throw new Error((r && r.msg) || 'Erreur.');
        FP.data = r;
        rendreFichePerso();
        showToast('✦ Fiche reliée');
      } catch (ex) {
        err.textContent = ex.message; err.style.display = 'block';
        b.disabled = false; b.textContent = 'Enregistrer le lien';
      }
      return;
    }
    if (act === 'enregistrer') {
      const notes = Object.assign({}, (FP.data && FP.data.notes) || {});
      delete notes.majLe;
      document.querySelectorAll('#onglet-fiche [data-fp]').forEach(el => { notes[el.dataset.fp] = el.value; });
      b.disabled = true; b.textContent = 'Enregistrement…';
      try {
        const r = await gs('saveNotesFiche', emailFiche(), state.perso.idPerso, notes);
        if (!r || !r.ok) throw new Error((r && r.msg) || 'Erreur.');
        FP.data.notes = r.notes;
        FP.modifie = false;
        $('fp-etat').textContent = 'Notes enregistrées le ' + r.notes.majLe;
        showToast('✦ Notes enregistrées');
      } catch (ex) {
        showToast('Erreur : ' + ex.message);
      } finally {
        b.disabled = false; b.textContent = 'Enregistrer les notes';
      }
    }
  }

  // ── Impression : reproduction du livret 3 volets (A4 paysage recto-verso) ──
  // Les fonds fiche-recto.jpg et fiche-verso.jpg sont à côté de index.html.
  // Positions en millimètres, mesurées sur le PDF « Fiche perso 1.3 ».
  function imprimerLivret() {
    const f = FP.data && FP.data.fiche;
    if (!f) return;
    const n = notesEnCours();
    const t = s => esc(s || '');
    const { recto, verso } = pagesFiche(f, n);
    const dossier = (document.querySelector('script[src*="univers.js"]') || {}).src || location.href;
    const base = dossier.replace(/[^/]*$/, '');
    const titre = 'Fiche perso — ' + (f.nomPerso || state.perso.nomPersonnage || '');
    // Cadre à part (invisible) : seules les deux pages, sans les styles de l'appli
    const ancien = document.getElementById('fp-cadre-impression');
    if (ancien) ancien.remove();
    const cadre = document.createElement('iframe');
    cadre.id = 'fp-cadre-impression';
    cadre.setAttribute('aria-hidden', 'true');
    cadre.style.cssText = 'position:fixed;left:-10000px;top:0;width:297mm;height:210mm;border:0;';
    document.body.appendChild(cadre);
    const w = cadre.contentWindow;
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${t(titre)}</title>
      <base href="${base}">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&display=swap">
      <style>
        @page { size: 297mm 210mm; margin: 0; }
        html, body { margin:0; padding:0; background:#777; }
        .fp-page { position:relative; width:297mm; height:210mm; overflow:hidden; margin:0 auto 8mm; background:#fff; page-break-after:always; break-after:page; }
        .fp-page:last-child { page-break-after:auto; break-after:auto; margin-bottom:0; }
        .fp-feuille { position:absolute; left:0; top:0; width:297mm; height:210mm; container-type:inline-size; }
        .fp-feuille > img { position:absolute; left:0; top:0; width:100%; height:100%; }
        .fp-c { position:absolute; overflow:hidden; font-family:'IM Fell English',Georgia,serif; color:#2a1d0c; line-height:1.18; white-space:pre-wrap; }
        .fp-c.centre { display:flex; align-items:center; justify-content:center; text-align:center; }
        .fp-c b { font-weight:700; }
        .aide { font:14px sans-serif; color:#fff; text-align:center; padding:10px; }
        @media print { html, body { background:none; } .aide { display:none; } .fp-page { margin:0; } }
      </style></head><body>
      <div class="aide">Imprimez en A4 paysage, marges « Aucune », échelle 100 %, recto-verso retournement bord court.</div>
      <div class="fp-page"><div class="fp-feuille"><img src="fiche-recto.jpg" alt="">${recto}</div></div>
      <div class="fp-page"><div class="fp-feuille"><img src="fiche-verso.jpg" alt="">${verso}</div></div>
      <script>
        function ajuster() {
          document.querySelectorAll('[data-fit]').forEach(function (el) {
            var pt = parseFloat(el.dataset.fit);
            while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && pt > 4.5) {
              pt -= 0.25; el.style.fontSize = (pt * 0.1188) + 'cqw';
            }
          });
        }
        var imgs = [].slice.call(document.images);
        Promise.all(imgs.map(function (im) { return im.complete ? 1 : new Promise(function (ok) { im.onload = im.onerror = ok; }); }))
          .then(function () { return document.fonts ? document.fonts.ready : 1; })
          .then(function () { ajuster(); window.pret = true; setTimeout(function () { window.focus(); window.print(); }, 100); });
      <\/script></body></html>`);
    w.document.close();
  }

  installer();
})();
