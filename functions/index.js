// Fonctions serveur du CRM Nalisse : elles appellent Mistral avec la clé gardée dans le coffre à secrets.
// Une seule fonction « ia », réservée aux membres de l'équipe, avec quatre actions :
//   chat       : mise en forme, préparation de rendez-vous, angles, lecture de photos (Mistral Small)
//   veille     : recherche web sur une structure, avec les sources (Conversations API + web_search)
//   transcribe : dictée transcrite par Voxtral
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();
const MISTRAL_API_KEY = defineSecret("MISTRAL_API_KEY");
setGlobalOptions({ region: "europe-west9", maxInstances: 3 });

const API = "https://api.mistral.ai/v1";
const CHAT_MODEL = "mistral-small-latest";
const VEILLE_MODEL = "mistral-small-latest";
const STT_MODEL = "voxtral-mini-latest";

async function mistralJSON(path, body, key) {
  const r = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) throw new HttpsError("internal", "Mistral a répondu " + r.status + " : " + t.slice(0, 300));
  return JSON.parse(t);
}

function textOf(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.filter(c => c && c.type === "text").map(c => c.text).join("");
  return "";
}

function parseJSON(t) {
  try { return JSON.parse(t); } catch (e) {
    const m = String(t).match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch (e2) { /* ignore */ } }
  }
  return null;
}

async function chat(data, key) {
  const prompt = String(data.prompt || "").slice(0, 60000);
  if (!prompt) throw new HttpsError("invalid-argument", "Demande vide.");
  const images = (Array.isArray(data.images) ? data.images : []).filter(u => typeof u === "string" && u.startsWith("data:image/")).slice(0, 3);
  const content = images.length
    ? [{ type: "text", text: prompt }, ...images.map(u => ({ type: "image_url", image_url: u }))]
    : prompt;
  const r = await mistralJSON("/chat/completions", {
    model: CHAT_MODEL,
    temperature: 0.3,
    max_tokens: 1800,
    messages: [
      { role: "system", content: "Tu travailles pour Nalisse, bureau d’études en concertation publique. Tu réponds en français, de façon sobre et factuelle, sans inventer d’informations." },
      { role: "user", content }
    ]
  }, key);
  return { text: textOf(r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) };
}

async function veille(data, key) {
  const s = data.structure || {};
  if (!s.nom) throw new HttpsError("invalid-argument", "Structure sans nom.");
  const commune = s.type === "Commune";
  const prompt = `Fais une courte veille web sur cette structure française, pour un bureau d’études en concertation publique (aménagement, participation citoyenne, concertation, démarches et démocratie participatives).
Structure : ${s.nom} (${s.type || "type inconnu"}${s.departement ? ", département " + s.departement : ""}${s.habitants ? ", " + s.habitants + " habitants" : ""}).
Ce que nous savons déjà : ${s.deja_connu || "rien"}. Besoins déjà repérés : ${s.besoins_connus || "aucun"}.
Cherche : 1) les concertations, réunions publiques, budgets participatifs ou démarches participatives déjà menées ; 2) ce qu’elle annonce pour la suite${commune ? " (programme ou projet de mandat de l’équipe municipale élue en 2026, délibérations, site de la mairie)" : " (projets, délibérations, documents en cours)"} ; 3) les besoins probables en concertation qui en découlent.
N’invente rien. Si tu ne trouves pas, dis-le. Réponds UNIQUEMENT avec un objet JSON : {"fait": "2 à 4 phrases", "annonce": "2 à 4 phrases", "besoins": "1 à 3 phrases", "angles": "3 angles d’approche, une ligne chacun, séparés par des retours à la ligne"}.`;
  const r = await mistralJSON("/conversations", {
    model: VEILLE_MODEL,
    inputs: [{ role: "user", content: prompt }],
    tools: [{ type: "web_search" }],
    completion_args: { temperature: 0.2 },
    stream: false,
    store: false
  }, key);
  let text = "";
  const sources = [];
  const seen = new Set();
  for (const out of (r.outputs || [])) {
    if (out.type !== "message.output") continue;
    const chunks = Array.isArray(out.content) ? out.content : [{ type: "text", text: String(out.content || "") }];
    for (const c of chunks) {
      if (c.type === "text") text += c.text;
      if (c.type === "tool_reference" && c.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ title: c.title || c.url, url: c.url }); }
    }
  }
  const j = parseJSON(text) || { fait: text.slice(0, 1200) };
  const clip = v => (typeof v === "string" ? v.slice(0, 1500) : "");
  return { fait: clip(j.fait), annonce: clip(j.annonce), besoins: clip(j.besoins), angles: clip(j.angles), sources: sources.slice(0, 12) };
}

async function transcribe(data, key) {
  const b64 = String(data.audio || "");
  if (!b64) throw new HttpsError("invalid-argument", "Audio vide.");
  const buf = Buffer.from(b64, "base64");
  if (buf.length > 9 * 1024 * 1024) throw new HttpsError("invalid-argument", "Enregistrement trop long.");
  const mime = String(data.mime || "audio/webm").split(";")[0];
  const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
  const form = new FormData();
  form.append("model", STT_MODEL);
  form.append("language", "fr");
  form.append("file", new Blob([buf], { type: mime }), "dictee." + ext);
  const r = await fetch(API + "/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + key }, body: form });
  const t = await r.text();
  if (!r.ok) throw new HttpsError("internal", "Transcription refusée (" + r.status + ") : " + t.slice(0, 300));
  const j = JSON.parse(t);
  return { text: j.text || "" };
}

exports.ia = onCall({ secrets: [MISTRAL_API_KEY], timeoutSeconds: 180, memory: "512MiB" }, async (req) => {
  if (!req.auth || !req.auth.token.email) throw new HttpsError("unauthenticated", "Connexion requise.");
  const email = String(req.auth.token.email).toLowerCase();
  const eq = (await db.doc("config/equipe").get()).data();
  const membre = eq && eq.membres && eq.membres[email];
  if (!membre) throw new HttpsError("permission-denied", "Ce compte ne fait pas partie de l’équipe.");
  const key = MISTRAL_API_KEY.value();
  if (!key) throw new HttpsError("failed-precondition", "La clé Mistral n’est pas configurée sur le serveur.");

  const action = req.data && req.data.action;
  let res;
  if (action === "chat") res = await chat(req.data, key);
  else if (action === "veille") res = await veille(req.data, key);
  else if (action === "transcribe") res = await transcribe(req.data, key);
  else throw new HttpsError("invalid-argument", "Action inconnue.");

  const mois = new Date().toISOString().slice(0, 7);
  const inc = { [action]: FieldValue.increment(1), ["par_" + membre.id]: FieldValue.increment(1) };
  if (action === "transcribe") inc.transcribeSec = FieldValue.increment(Math.min(900, Math.max(0, Number(req.data.seconds) || 0)));
  await db.doc("usage/" + mois).set(inc, { merge: true });
  return res;
});
