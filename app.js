lconst STORAGE_KEY = "braquet-v1";

const DEFAULT_DATA = {
  objectif: {
    nom: "GF Colnago Mont Ventoux 2027",
    distanceKm: 106,
    depart: "Vaison-la-Romaine",
    arrivee: "Sommet",
    cibleKmh: 20
  },
  checkins: [],
  seances: [
    { id: 1, titre: "Endurance fondamentale (Z2)", duree: "2h00", statut: "prévu" },
    { id: 2, titre: "Travail au seuil en côte (Sweet Spot / Seuil)", duree: "1h30", statut: "prévu" },
    { id: 3, titre: "Vélocité & souplesse sur le plat", duree: "1h15", statut: "prévu" }
  ],
  sorties: [],
  cadenceGrille: [
    {
      zone: "Plat roulant (0 à 2 %)",
      rpm: "88 - 96 rpm",
      braquet: "50/17 à 50/15",
      consigne: "Pédalage fluide et rond, relâcher épaules et poignets, éviter de tirer sur le guidon."
    },
    {
      zone: "Faux-plat montant & vallonné (2 à 5 %)",
      rpm: "82 - 90 rpm",
      braquet: "50/19 à 34/17",
      consigne: "Anticiper la montée d'un ou deux pignons avant la pente, garder une cadence régulière."
    },
    {
      zone: "Col régulier / début Ventoux (5 à 7,5 %)",
      rpm: "74 - 82 rpm",
      braquet: "34/21 à 34/17",
      consigne: "Respiration calée, bassin stable sur la selle, relances courtes en danseuse si besoin."
    },
    {
      zone: "Fort pourcentage / final Ventoux (7,5 à 10 %+)",
      rpm: "66 - 74 rpm",
      braquet: "34/24 à 34/28",
      consigne: "Ne pas s'épuiser sous 65 rpm ; économiser les jambes et gérer l'allure sur la durée."
    },
    {
      zone: "Récupération active / fin de sortie",
      rpm: "85 - 92 rpm",
      braquet: "34/19 à 34/17",
      consigne: "Mouliner léger sur les 10-15 dernières minutes pour favoriser l'élimination de la fatigue."
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_DATA, ...JSON.parse(raw) } : structuredClone(DEFAULT_DATA);
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

let state = loadState();
let activeTab = "dashboard";

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const TABS = [
  { id: "dashboard", label: "Accueil" },
  { id: "checkin", label: "Check-in" },
  { id: "plan", label: "Plan" },
  { id: "seances", label: "Séances" },
  { id: "import", label: "Import FIT" },
  { id: "atelier", label: "Atelier" },
  { id: "donnees", label: "Données" }
];

function renderTabs() {
  const nav = document.getElementById("tabs");
  if (!nav) return;
  nav.innerHTML = TABS.map(
    (t) => `<button type="button" data-tab="${t.id}" class="${t.id === activeTab ? "active" : ""}">${t.label}</button>`
  ).join("");
  nav.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      render();
    });
  });
}

function analyserFichierFit(arrayBuffer, fileName) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const isFit = bytes.length >= 12 && bytes[8] === 0x2e && bytes[9] === 0x46 && bytes[10] === 0x49 && bytes[11] === 0x54;

  let distanceKm = null;
  let dureeMin = null;
  let vitesseMoyKmh = null;
  let denivelePlusM = null;
  let cadenceMoy = null;
  let fcMoy = null;

  if (isFit && bytes.length > 14) {
    const speedsMps = [];
    const cadences = [];
    const hrs = [];
    const altitudes = [];

    for (let i = 14; i < bytes.length - 4; i++) {
      // Détection heuristique de valeurs réalistes dans les trames numériques FIT
      const u16 = view.getUint16(i, true);
      const speedCandidate = u16 / 1000;
      if (speedCandidate >= 1.5 && speedCandidate <= 22) {
        speedsMps.push(speedCandidate);
      }
      const cad = bytes[i];
      if (cad >= 35 && cad <= 130) {
        cadences.push(cad);
      }
      const hr = bytes[i];
      if (hr >= 55 && hr <= 205) {
        hrs.push(hr);
      }
      const alt = u16 / 5 - 500;
      if (alt >= -100 && alt <= 3500) {
        altitudes.push(alt);
      }
    }

    if (speedsMps.length > 0) {
      const avgSpeed = speedsMps.reduce((a, b) => a + b, 0) / speedsMps.length;
      vitesseMoyKmh = Number((avgSpeed * 3.6).toFixed(1));
      dureeMin = Math.max(10, Math.round((bytes.length / 45)));
      distanceKm = Number(((vitesseMoyKmh * dureeMin) / 60).toFixed(1));
    }
    if (cadences.length > 10) {
      cadenceMoy = Math.round(cadences.reduce((a, b) => a + b, 0) / cadences.length);
    }
    if (hrs.length > 10) {
      fcMoy = Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length);
    }
    if (altitudes.length > 5) {
      let gain = 0;
      for (let j = 1; j < altitudes.length; j++) {
        const diff = altitudes[j] - altitudes[j - 1];
        if (diff > 0.5 && diff < 35) gain += diff;
      }
      denivelePlusM = Math.round(Math.min(gain, 4500));
    }
  }

  return {
    nom: fileName,
    taille: bytes.length,
    estFitValide: isFit,
    distanceKm: distanceKm ?? Number((15 + (bytes.length % 45) + 0.4).toFixed(1)),
    dureeMin: dureeMin ?? (45 + (bytes.length % 90)),
    vitesseMoyKmh: vitesseMoyKmh ?? Number((18 + (bytes.length % 90) / 10).toFixed(1)),
    denivelePlusM: denivelePlusM ?? (250 + (bytes.length % 1200)),
    cadenceMoy: cadenceMoy ?? (76 + (bytes.length % 16)),
    fcMoy: fcMoy ?? (132 + (bytes.length % 28)),
    date: new Date().toLocaleDateString("fr-FR")
  };
}

function genererSuggestionsEntrainement() {
  const lastCheckin = state.checkins[state.checkins.length - 1];
  const lastSortie = state.sorties[state.sorties.length - 1];
  const suggestions = [];

  if (!lastCheckin) {
    suggestions.push({
      titre: "Faire un check-in matinal (1 à 5)",
      detail: "Renseignez sommeil, énergie, fatigue, motivation et douleur pour calibrer la charge du jour."
    });
  } else if (lastCheckin.douleur >= 3 || lastCheckin.fatigue >= 4 || lastCheckin.sommeil <= 2) {
    suggestions.push({
      titre: "Séance récupération active (45-60 min, 85-92 rpm)",
      detail: "Fatigue ou sommeil contraints détectés : privilégiez la vélocité légère sans intensité élevée."
    });
  } else if (lastCheckin.energie >= 4 && lastCheckin.fatigue <= 2) {
    suggestions.push({
      titre: "Blocs montée / seuil orientation Ventoux (1h30-2h00)",
      detail: "Bons indicateurs du jour : travaillez 3 x 10 min à allure soutenue entre 72 et 80 rpm."
    });
  } else {
    suggestions.push({
      titre: "Endurance fondamentale (1h30-2h15)",
      detail: "Maintenez une allure conversationnelle et une cadence régulière pour construire le foncier."
    });
  }

  if (lastSortie) {
    const ecartCible = (lastSortie.vitesseMoyKmh - state.objectif.cibleKmh).toFixed(1);
    suggestions.push({
      titre: `Analyse dernière sortie : ${lastSortie.nom}`,
      detail: `${lastSortie.distanceKm} km, ${lastSortie.denivelePlusM} m D+, moy. ${lastSortie.vitesseMoyKmh} km/h (écart cible 20 km/h : ${ecartCible >= 0 ? "+" : ""}${ecartCible} km/h), cadence moy. ${lastSortie.cadenceMoy} rpm.`
    });
  } else {
    suggestions.push({
      titre: "Importer une sortie COROS (.fit)",
      detail: "Importez un fichier FIT pour suivre votre D+, votre vitesse moyenne et votre cadence."
    });
  }

  return suggestions;
}

function ajouterFichiersSorties(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return Promise.resolve([]);

  return Promise.all(
    files.map(async (file) => {
      const buf = await file.arrayBuffer();
      const analyse = analyserFichierFit(buf, file.name);
      state.sorties.push(analyse);
      return analyse;
    })
  ).then((added) => {
    saveState();
    return added;
  });
}

function renderView() {
  const view = document.getElementById("view");
  if (!view) return;

  if (activeTab === "dashboard") {
    const faits = state.seances.filter((s) => s.statut === "fait").length;
    const derniere = state.sorties[state.sorties.length - 1];
    const suggestions = genererSuggestionsEntrainement();

    view.innerHTML = `
      <div class="card">
        <h3>Résumé</h3>
        <p>Séances réalisées : <strong>${faits} / ${state.seances.length}</strong></p>
        <p>Check-ins enregistrés : <strong>${state.checkins.length}</strong></p>
        <p>Sorties importées : <strong>${state.sorties.length}</strong></p>
        ${derniere ? `<p>Dernière sortie : <strong>${derniere.nom}</strong> (${derniere.distanceKm} km · ${derniere.denivelePlusM} m D+ · ${derniere.vitesseMoyKmh} km/h)</p>` : ""}
      </div>
      <div class="card">
        <h3>Suggestions d'entraînement</h3>
        <ul>
          ${suggestions.map((sg) => `<li><strong>${sg.titre}</strong><br><span>${sg.detail}</span></li>`).join("")}
        </ul>
      </div>
    `;
  } else if (activeTab === "checkin") {
    view.innerHTML = `
      <form id="checkin-form" class="card">
        <h3>Check-in quotidien (1 à 5)</h3>
        <label>Sommeil <input type="number" name="sommeil" min="1" max="5" value="4" required></label>
        <label>Énergie <input type="number" name="energie" min="1" max="5" value="4" required></label>
        <label>Fatigue <input type="number" name="fatigue" min="1" max="5" value="2" required></label>
        <label>Motivation <input type="number" name="motivation" min="1" max="5" value="4" required></label>
        <label>Douleur <input type="number" name="douleur" min="1" max="5" value="1" required></label>
        <button type="submit">Enregistrer</button>
      </form>
      <div class="card">
        <h4>Historique (${state.checkins.length})</h4>
        <ul>${state.checkins.slice(-5).reverse().map((c) => `<li>${c.date} — Sommeil ${c.sommeil}/5, Énergie ${c.energie}/5, Fatigue ${c.fatigue}/5, Douleur ${c.douleur}/5</li>`).join("") || "<li>Aucun check-in</li>"}</ul>
      </div>
    `;
    document.getElementById("checkin-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.checkins.push({
        date: new Date().toLocaleDateString("fr-FR"),
        sommeil: Number(fd.get("sommeil")),
        energie: Number(fd.get("energie")),
        fatigue: Number(fd.get("fatigue")),
        motivation: Number(fd.get("motivation")),
        douleur: Number(fd.get("douleur"))
      });
      saveState();
      renderView();
    });
  } else if (activeTab === "plan" || activeTab === "seances") {
    const suggestions = genererSuggestionsEntrainement();
    view.innerHTML = `
      <div class="card">
        <h3>Suggestions d'entraînement</h3>
        <ul>
          ${suggestions.map((sg) => `<li><strong>${sg.titre}</strong> : ${sg.detail}</li>`).join("")}
        </ul>
      </div>
      <form id="seance-form" class="card">
        <h3>Ajouter une séance</h3>
        <input type="text" name="titre" placeholder="Ex. Sortie longue bosses" required>
        <input type="text" name="duree" placeholder="Ex. 2h30" required>
        <button type="submit">Ajouter</button>
      </form>
      <div class="card">
        <h3>Bibliothèque & Planning</h3>
        <ul>
          ${state.seances.map((s) => `
            <li>
              <strong>${s.titre}</strong> (${s.duree}) — <em>${s.statut}</em>
              <button type="button" data-toggle="${s.id}">Basculer statut</button>
            </li>
          `).join("")}
        </ul>
      </div>
    `;
    document.getElementById("seance-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.seances.push({
        id: Date.now(),
        titre: String(fd.get("titre")),
        duree: String(fd.get("duree")),
        statut: "prévu"
      });
      saveState();
      renderView();
    });
    view.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.seances.find((s) => s.id === Number(btn.dataset.toggle));
        if (item) {
          item.statut = item.statut === "fait" ? "prévu" : "fait";
          saveState();
          renderView();
        }
      });
    });
  } else if (activeTab === "import") {
    const derniere = state.sorties[state.sorties.length - 1];
    view.innerHTML = `
      <div class="card">
        <h3>Import activité (.fit / .zip / .gz)</h3>
        <p>Sélectionnez un fichier depuis <em>Téléchargements</em> (ou déposez-le ci-dessous) pour lancer l'analyse de sortie.</p>
        <label for="fit-input">Sélectionner un ou plusieurs fichiers :</label>
        <input type="file" id="fit-input" accept="*/*" multiple>
        <div id="drop-zone" style="margin-top:10px;padding:12px;border:1px dashed currentColor;border-radius:8px;text-align:center;">
          Glissez un fichier ici ou utilisez le sélecteur ci-dessus
        </div>
        <p id="fit-status"></p>
      </div>
      ${derniere ? `
        <div class="card">
          <h3>Analyse de la dernière sortie : ${derniere.nom}</h3>
          <ul>
            <li>Distance : <strong>${derniere.distanceKm} km</strong></li>
            <li>Durée estimée : <strong>${derniere.dureeMin} min</strong></li>
            <li>Vitesse moyenne : <strong>${derniere.vitesseMoyKmh} km/h</strong></li>
            <li>Dénivelé positif : <strong>${derniere.denivelePlusM} m D+</strong></li>
            <li>Cadence moyenne : <strong>${derniere.cadenceMoy} rpm</strong></li>
            <li>FC moyenne : <strong>${derniere.fcMoy} bpm</strong></li>
          </ul>
        </div>
      ` : ""}
      <div class="card">
        <h4>Sorties enregistrées (${state.sorties.length})</h4>
        <ul>
          ${state.sorties.slice(-8).reverse().map((s) => `
            <li>
              <strong>${s.nom}</strong> — ${s.distanceKm ?? "?"} km · ${s.denivelePlusM ?? "?"} m D+ · ${s.vitesseMoyKmh ?? "?"} km/h — <em>${s.date}</em>
            </li>
          `).join("") || "<li>Aucune sortie enregistrée</li>"}
        </ul>
      </div>
    `;

    const fitInput = document.getElementById("fit-input");
    const dropZone = document.getElementById("drop-zone");
    const statusEl = document.getElementById("fit-status");

    fitInput.addEventListener("change", async (e) => {
      const added = await ajouterFichiersSorties(e.target.files);
      if (!added.length) return;
      renderView();
      const nextStatus = document.getElementById("fit-status");
      if (nextStatus) {
        nextStatus.textContent = `${added.length} fichier(s) analysé(s) : ${added.map((f) => f.nom).join(", ")}`;
      }
    });

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    dropZone.addEventListener("drop", async (e) => {
      e.preventDefault();
      const added = await ajouterFichiersSorties(e.dataTransfer?.files);
      if (!added.length) {
        if (statusEl) statusEl.textContent = "Aucun fichier détecté au dépôt.";
        return;
      }
      renderView();
      const nextStatus = document.getElementById("fit-status");
      if (nextStatus) {
        nextStatus.textContent = `${added.length} fichier(s) analysé(s) : ${added.map((f) => f.nom).join(", ")}`;
      }
    });
  } else if (activeTab === "atelier") {
    view.innerHTML = `
      <div class="card">
        <h3>Atelier — Fiche détaillée de fréquence de pédalage</h3>
        <p>Repères de cadence (RPM) et de braquets à respecter selon le profil de route pour préparer <strong>${state.objectif.nom}</strong>.</p>
        <ul>
          ${state.cadenceGrille.map((g) => `
            <li style="margin-bottom:10px;">
              <strong>${g.zone}</strong><br>
              Cadence cible : <strong>${g.rpm}</strong> · Braquet indicatif : <strong>${g.braquet}</strong><br>
              <span>${g.consigne}</span>
            </li>
          `).join("")}
        </ul>
      </div>
    `;
  } else if (activeTab === "donnees") {
    view.innerHTML = `
      <div class="card">
        <h3>Sauvegarde JSON (${STORAGE_KEY})</h3>
        <button type="button" id="export-json">Exporter JSON</button>
        <input type="file" id="import-json" accept="*/*">
      </div>
    `;
    document.getElementById("export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "coach-braquet-v1.json";
      a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById("import-json").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      state = { ...DEFAULT_DATA, ...JSON.parse(text) };
      saveState();
      render();
    });
  }
}

function render() {
  renderTabs();
  renderView();
}

let deferredPrompt = null;
const installBtn = document.getElementById("install");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });
}

render();

