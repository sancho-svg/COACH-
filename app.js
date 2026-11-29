const STORAGE_KEY = "braquet-v1";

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
    { id: 1, titre: "Endurance fondamentale", duree: "2h00", statut: "prévu" },
    { id: 2, titre: "Travail au seuil en côte", duree: "1h30", statut: "prévu" }
  ],
  sorties: [],
  cadenceGrille: [
    { zone: "Plat", rpm: "85-95 rpm" },
    { zone: "Faux-plat montant", rpm: "80-90 rpm" },
    { zone: "Ascension Ventoux", rpm: "70-80 rpm" }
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

function ajouterFichiersSorties(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return [];
  const dateStr = new Date().toLocaleDateString("fr-FR");
  files.forEach((file) => {
    state.sorties.push({
      nom: file.name,
      taille: file.size,
      source: "fichier",
      date: dateStr
    });
  });
  saveState();
  return files;
}

function renderView() {
  const view = document.getElementById("view");
  if (!view) return;

  if (activeTab === "dashboard") {
    const faits = state.seances.filter((s) => s.statut === "fait").length;
    view.innerHTML = `
      <div class="card">
        <h3>Résumé</h3>
        <p>Séances réalisées : <strong>${faits} / ${state.seances.length}</strong></p>
        <p>Check-ins enregistrés : <strong>${state.checkins.length}</strong></p>
        <p>Sorties importées : <strong>${state.sorties.length}</strong></p>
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
        <ul>${state.checkins.slice(-5).reverse().map((c) => `<li>${c.date} — Sommeil ${c.sommeil}/5, Énergie ${c.energie}/5, Fatigue ${c.fatigue}/5</li>`).join("") || "<li>Aucun check-in</li>"}</ul>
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
    view.innerHTML = `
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
    view.innerHTML = `
      <div class="card">
        <h3>Import activité (.fit / .zip / .gz)</h3>
        <p>Si Google Drive bloque la sélection directe dans Android, téléchargez le fichier depuis Drive vers <em>Téléchargements</em> ou collez ci-dessous le lien / nom de votre fichier Drive.</p>
        <label for="fit-input">Sélectionner un ou plusieurs fichiers :</label>
        <input type="file" id="fit-input" accept="*/*" multiple>
        <div id="drop-zone" style="margin-top:10px;padding:12px;border:1px dashed currentColor;border-radius:8px;text-align:center;">
          Glissez un fichier ici ou utilisez le sélecteur ci-dessus
        </div>
        <p id="fit-status"></p>
      </div>
      <form id="drive-link-form" class="card">
        <h4>Associer un fichier Google Drive par nom ou lien</h4>
        <input type="text" name="driveNom" placeholder="Ex. 2026-11-28_Ventoux.fit ou lien Drive" required>
        <button type="submit">Enregistrer la sortie Drive</button>
      </form>
      <div class="card">
        <h4>Sorties enregistrées (${state.sorties.length})</h4>
        <ul>
          ${state.sorties.slice(-8).reverse().map((s) => `
            <li>
              <strong>${s.nom}</strong>
              ${s.url ? ` — <a href="${s.url}" target="_blank" rel="noopener noreferrer">Ouvrir Drive</a>` : ""}
              — <em>${s.date}</em>
            </li>
          `).join("") || "<li>Aucune sortie enregistrée</li>"}
        </ul>
      </div>
    `;

    const fitInput = document.getElementById("fit-input");
    const dropZone = document.getElementById("drop-zone");
    const statusEl = document.getElementById("fit-status");

    fitInput.addEventListener("change", (e) => {
      const added = ajouterFichiersSorties(e.target.files);
      if (!added.length) return;
      renderView();
      const nextStatus = document.getElementById("fit-status");
      if (nextStatus) {
        nextStatus.textContent = `${added.length} fichier(s) ajouté(s) : ${added.map((f) => f.name).join(", ")}`;
      }
    });

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      const added = ajouterFichiersSorties(e.dataTransfer?.files);
      if (!added.length) {
        if (statusEl) statusEl.textContent = "Aucun fichier détecté au dépôt.";
        return;
      }
      renderView();
      const nextStatus = document.getElementById("fit-status");
      if (nextStatus) {
        nextStatus.textContent = `${added.length} fichier(s) déposé(s) : ${added.map((f) => f.name).join(", ")}`;
      }
    });

    document.getElementById("drive-link-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rawInput = String(fd.get("driveNom") || "").trim();
      if (!rawInput) return;
      const isUrl = /^https?:\/\//i.test(rawInput);
      state.sorties.push({
        nom: isUrl ? "Fichier Google Drive" : rawInput,
        url: isUrl ? rawInput : "",
        source: "drive",
        date: new Date().toLocaleDateString("fr-FR")
      });
      saveState();
      renderView();
    });
  } else if (activeTab === "atelier") {
    view.innerHTML = `
      <div class="card">
        <h3>Atelier — Grille de cadence (provisoire)</h3>
        <ul>${state.cadenceGrille.map((g) => `<li>${g.zone} : <strong>${g.rpm}</strong></li>`).join("")}</ul>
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
