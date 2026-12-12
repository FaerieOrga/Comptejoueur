// Panneau « Univers » sous une chronique, visible par les orgas uniquement
(function () {
  const ouvrirOriginal = window.ouvrirChronique;
  window.ouvrirChronique = function (i) {
    ouvrirOriginal(i);
    panneau();
  };

  function el(balise, texte, parent, style) {
    const e = document.createElement(balise);
    if (texte) e.textContent = texte;
    if (style) e.style.cssText = style;
    if (parent) parent.appendChild(e);
    return e;
  }

  async function panneau() {
    let box = document.getElementById('univers-panel');
    if (box) box.remove();
    if (state.role === 'joueur') return;

    const chronique = state.currentChronique;
    box = el('div', '', document.getElementById('chroniques-editor-view'),
      'margin-top:24px;border-top:2px solid var(--gold);padding-top:16px');
    box.id = 'univers-panel';
    el('div', 'Univers', box).className = 'section-title';
    const attente = el('p', 'Chargement…', box);

    const u = await gs('getUnivers');
    if (!u.ok) { attente.textContent = u.msg || 'Univers inaccessible.'; return; }
    attente.remove();

    const chemin = l => {
      const noms = [];
      for (let n = 0; l && n < 10; n++) {
        noms.unshift(l.Nom);
        l = u.lieux.find(x => x.id === l['id du lieu parent']);
      }
      return noms.join(' › ');
    };

    el('label', 'Lieu demandé', box);
    const choix = el('select', '', box);
    el('option', '— Choisir un lieu —', choix).value = '';
    u.lieux.forEach(l => { el('option', chemin(l), choix).value = l.id; });

    const infos = el('div', '', box, 'margin:12px 0;white-space:pre-wrap');
    choix.onchange = () => {
      infos.textContent = '';
      const l = u.lieux.find(x => x.id === choix.value);
      if (!l) return;
      const titre = t => el('label', t, infos, 'margin-top:12px');
      titre('Description');
      el('div', l['Description visible'] || '—', infos);
      titre('Secrets orga');
      el('div', l['Secrets orga'] || '—', infos).className = 'notes-orga-bloc';
      titre('PNJ du lieu');
      u.pnj.filter(p => p['id du lieu habituel'] === l.id).forEach(p => {
        el('div', p.Nom + ' · présence : ' + (p['Présence'] || '?') +
          ' · attitude : ' + (p.Attitude || '?') +
          '\nSait : ' + (p["Ce qu'il sait"] || '—') +
          '\nVeut : ' + (p["Ce qu'il veut"] || '—'), infos, 'margin-bottom:8px');
      });
      titre('Faits récents');
      u.faits.filter(f => f['id du lieu'] === l.id).slice(-5).forEach(f => {
        el('div', '• ' + f['Ce qui a changé'], infos);
      });
    };

    el('label', 'Réponse au joueur', box);
    const reponse = el('textarea', '', box, 'min-height:140px');
    el('label', 'Ce qui change dans l’univers (facultatif, orga)', box, 'margin-top:12px');
    const fait = el('input', '', box);
    fait.type = 'text';

    const bouton = el('button', 'Envoyer la réponse', box, 'margin-top:12px');
    bouton.className = 'btn btn-orga btn-full';
    bouton.onclick = async () => {
      if (!choix.value || !reponse.value.trim()) {
        showToast('Choisis un lieu et écris une réponse.');
        return;
      }
      bouton.disabled = true;
      const r = await gs('repondreVisite', state.email, state.perso.idPerso,
        chronique.idChronique, state.perso.nomPersonnage, choix.value,
        reponse.value.trim(), fait.value.trim());
      bouton.disabled = false;
      if (!r.ok) { showToast(r.msg || 'Erreur.'); return; }
      chronique.contenu = r.contenu;
      document.getElementById('chr-contenu').value = r.contenu;
      reponse.value = '';
      fait.value = '';
      showToast('✦ Réponse envoyée');
    };
  }
})();
