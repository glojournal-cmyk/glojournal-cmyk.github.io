// Route-only Study bridge, shared across Pet and every React shell that can
// navigate back to Study. A failed optional import must never block Pet.
import('/assets/study-rpg-live-boot-20261020.js?v=20261026-bio-year9-savefix2&uxfix=20261022-priority-ux1&runtime=3d252bedc0210001')
  .catch(error => console.warn('Study route bridge unavailable', error));

import {STAGE_NAMES, clampPetLevel} from './pet-evolution-config-20261012.js?ux=20261013-corrections2';
import {spriteStyle} from '/pet/pet-art-hd-20261009.js?v=20261019-baphomet1&ux=20261013-corrections2';
import { getCareSummary } from "/pet/pet-care-state.js?v=20261003-care1&ux=20261013-corrections2";
import {readyHomeReaction} from '/pet/quest-home-reaction-20261010.js?ux=20261013-corrections2';
import {getHomePersonality} from '/pet/home-personality-20261010.js?v=20261019-baphomet1&ux=20261013-corrections2';

// The progression guard imports the React app bundle. Loading it on the
// standalone Pet page makes React replace that page with an empty root.
if (!location.pathname.startsWith("/pet")) {
  import("/assets/progression-guard-20260927.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=3d252bedc0210001").catch(() => {});
}

const APP_KEY = "lux-scholar-garden-v1";
const PET_KEY = "lux-pet-companion-v1";
const CELEBRATE_KEY = "lux-pet-pending-celebration";
const HOME_CSS_ID = "lux-home-companion-v2";
const HOME_CSS_HREF = "/pet/home-companion-v2.css?v=20261012-level10&ux=20261013-corrections2";

const pets = {
  "moss-hornling": "Moss Hornling",
  "antler-bean": "Baphomet",
  "inkling": "Inkling",
  "pebble-wisp": "Pebble Wisp",
  "moon-puff": "Moon Puff",
  "mothling": "Starling Fox",
  "bloom-snail": "Starlight Kitten",
  "velvet-batling": "Shadow Wolf",
  "sprig-dragon": "Celestial Unicorn",
  "star-toadlet": "Bookish Duck Healer",
  "snow-owl": "Moonveil Owl",
  "night-spider": "Nocturne Spider",
};

const stageNames = STAGE_NAMES;

function ensureCss() {
  if (document.getElementById(HOME_CSS_ID)) return;
  const link = document.createElement("link");
  link.id = HOME_CSS_ID;
  link.rel = "stylesheet";
  link.href = HOME_CSS_HREF;
  document.head.appendChild(link);
}

function readApp() {
  // Reuse the hydrated app state: JSON.parse of a multi-megabyte saved
  // progress on each companion/nav redraw previously stressed Chrome.
  const live=globalThis.__luxStore?.getState?.();
  if(live&&typeof live==="object")return live;
  try {
    const parsed = JSON.parse(localStorage.getItem(APP_KEY) || "{}");
    return parsed && parsed.state ? parsed.state : parsed || {};
  } catch {
    return {};
  }
}

function readPet() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PET_KEY) || "{}");
    const species = pets[parsed?.species] ? parsed.species : "moss-hornling";
    const levels = parsed?.petLevels && typeof parsed.petLevels === "object" ? { ...parsed.petLevels } : {};
    if (!levels[species] && Number(parsed?.highestStage) > 1) {
      levels[species] = clampPetLevel(parsed.highestStage);
    }
    return {
      ...parsed,
      species,
      name: String(parsed?.name || "").trim(),
      masteryPoints: Math.max(0, Number(parsed?.masteryPoints) || 0),
      petLevels: levels,
    };
  } catch {
    return { species: "moss-hornling", name: "", masteryPoints: 0, petLevels: {} };
  }
}

function masteryCount(state) {
  return Object.values(state.topicStats || {}).filter((row) => row?.state === "mastered").length;
}

function dueMastery(state) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return Object.values(state.skillStats || {}).filter((row) => row?.retentionDue && row.retentionDue <= today && (row.retentionReady || row.retentionPasses > 0)).length;
}

function displayName(pet) {
  const legacyDefault = (pet.species === "sprig-dragon" && pet.name === "Sprig Dragon") || (pet.species === "star-toadlet" && pet.name === "Star Toadlet") || (pet.species === "antler-bean" && pet.name === "Antler Bean");
  return (legacyDefault ? "" : pet.name) || pets[pet.species] || "Companion";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}


function petNavIcon() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true"><circle cx="11" cy="4" r="2"></circle><circle cx="18" cy="8" r="2"></circle><circle cx="4" cy="8" r="2"></circle><path d="M12 11c-3.6 0-6.5 2.5-6.5 5.5 0 2.1 1.6 3.5 3.6 3.5 1.2 0 2-.7 2.9-.7s1.7.7 2.9.7c2 0 3.6-1.4 3.6-3.5 0-3-2.9-5.5-6.5-5.5Z"></path></svg>';
}

function openPets(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.assign("/pet/");
}

function ensureNavigation() {
  document.querySelectorAll("nav").forEach((nav) => {
    const isAside = Boolean(nav.closest("aside"));
    if (!isAside && !nav.classList.contains("pet-side-nav")) nav.classList.add("lux-companion-bottom-nav");

    if (nav.querySelector('[data-pet-nav="true"]')) return;
    const play = [...nav.querySelectorAll('a[href="/play"],a[href="/play/"]')].find((a) => a.parentElement === nav);
    if (!play) return;

    const link = document.createElement("a");
    link.href = "/pet/";
    link.dataset.petNav = "true";
    link.setAttribute("aria-label", "Open Pets and Mastery Points");
    link.className = play.className;
    link.innerHTML = `${petNavIcon()}<span>Pets</span>`;
    link.addEventListener("click", openPets);
    play.insertAdjacentElement("afterend", link);
  });
}

function enhanceShell() {
  ensureCss();
  ensureNavigation();
  [...document.querySelectorAll("header")].find(node => !node.closest("#lux-rpg-live-home"))?.classList.add("lux-companion-header");
  document.querySelector("main")?.classList.add("lux-main-with-companion-nav");
}

function findHero() {
  const scholar = [...document.querySelectorAll('img[src^="/art/doll/"],img[src*="/art/doll/"]')].find((img) => img.closest("main"));
  if (!scholar) return null;
  const scholarWrap = scholar.parentElement;
  const host = scholarWrap?.parentElement;
  if (!host) return null;

  host.classList.add("lux-scholar-pet-scene");
  scholarWrap?.classList.add("lux-scholar-stage-scholar");
  scholar.classList.add("lux-scholar-character");
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  return host;
}

function enhanceHomeCards() {
  if (location.pathname !== "/") return;
  const main = document.querySelector("main");
  if (!main) return;

  [...main.querySelectorAll("h2")].forEach((heading) => {
    if (!/raise her today|scholar level/i.test(heading.textContent || "")) return;
    let node = heading.parentElement;
    while (node && node !== main) {
      if (String(node.className || "").includes("rounded-[28px]")) {
        node.classList.add("lux-home-card");
        break;
      }
      node = node.parentElement;
    }
  });

  [...main.querySelectorAll('a[href^="/study/"],a[href^="/play/"]')].forEach((link) => {
    const label = (link.textContent || "").trim();
    if (/Practise|Exercise|Play/i.test(label) && link.querySelector("svg")) link.classList.add("lux-home-quick-action");
  });
}

function showToast(title, body) {
  let toast = document.getElementById("mastery-pet-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "mastery-pet-toast";
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<b>🌿 ${escapeHtml(title)}</b><span>${escapeHtml(body || "")}</span>`;
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => toast.classList.remove("show"), 3600);
}

function consumeCelebration() {
  try {
    const raw = localStorage.getItem(CELEBRATE_KEY);
    if (!raw) return;
    const celebration = JSON.parse(raw);
    if (!celebration?.at || Date.now() - celebration.at > 28800000) {
      localStorage.removeItem(CELEBRATE_KEY);
      return;
    }
    localStorage.removeItem(CELEBRATE_KEY);
    showToast("A new Mastery Leaf", celebration.title ? `${celebration.title} is now mastered.` : "A topic reached formal Mastery.");
  } catch {}
}

function careSummary() {
  try {
    return getCareSummary();
  } catch {
    const pet = readPet();
    return {
      pet,
      care: { bond: 0, mood: 65, energy: 100 },
      mood: { icon: "🌿", label: "Content" },
      tier: { label: "Acquainted" },
    };
  }
}

function compactMetric(label, value) {
  return `<span class="mph-mini-stat"><small>${escapeHtml(label)}</small><b>${Math.round(Number(value) || 0)}</b></span>`;
}

function renderCompanion(host) {
  const state = readApp();
  const summary = careSummary();
  const pet = summary.pet || readPet();
  const care = summary.care || { bond: 0, mood: 65, energy: 100 };
  const leaves = masteryCount(state);
  const due = dueMastery(state);
  const stage = clampPetLevel(pet.petLevels?.[pet.species]);
  const name = displayName(pet);

  let card = document.getElementById("mastery-pet-home");
  if (!card) {
    card = document.createElement("a");
    card.id = "mastery-pet-home";
    card.href = "/pet/";
    card.setAttribute("aria-label", "Open Companion Corner");
    card.addEventListener("click", openPets);
    host.appendChild(card);
  } else if (card.parentElement !== host) {
    host.appendChild(card);
  }

  const status = due > 0 ? `${due} retention ready` : `${leaves} Mastery ${leaves === 1 ? "Leaf" : "Leaves"}`;
  const signature = [pet.species, stage, pet.masteryPoints, due, leaves, name, care.bond, care.mood, care.energy, summary.mood?.label, summary.tier?.label].join("|");
  card.dataset.stage = String(stage);
  card.dataset.mood = String(summary.mood?.label || "Content").toLowerCase().replace(/\s+/g, "-");

  if (card.dataset.renderSignature !== signature) {
    card.dataset.renderSignature = signature;
    card.innerHTML =
      '<span class="mph-glow"></span><span class="mph-star s1"></span><span class="mph-star s2"></span>' +
      `<span class="mph-art" style="${spriteStyle(pet.species, stage)}" aria-hidden="true"></span>` +
      (leaves > 0 ? `<span class="mph-leaf">${leaves}</span>` : "") +
      `<span class="mph-tag"><b>${escapeHtml(name)}</b><small>${escapeHtml(stageNames[stage - 1])} · ${escapeHtml(summary.mood?.icon || "🌿")} ${escapeHtml(summary.mood?.label || "Content")}</small></span>`;
  }

  let hud = document.getElementById("mastery-pet-home-hud");
  if (!hud) {
    hud = document.createElement("a");
    hud.id = "mastery-pet-home-hud";
    hud.href = "/pet/";
    hud.addEventListener("click", openPets);
    host.appendChild(hud);
  } else if (hud.parentElement !== host) {
    host.appendChild(hud);
  }
  const hudSignature = [name, summary.tier?.label, status, care.bond, care.mood, care.energy].join("|");
  if (hud.dataset.renderSignature !== hudSignature) {
    hud.dataset.renderSignature = hudSignature;
    hud.innerHTML =
      `<span class="mph-hud-title"><b>${escapeHtml(name)}</b><small>${escapeHtml(summary.tier?.label || "Acquainted")} · ${escapeHtml(status)}</small></span>` +
      `<span class="mph-mini-stats">${compactMetric("Bond", care.bond)}${compactMetric("Mood", care.mood)}${compactMetric("Energy", care.energy)}</span>`;
  }

  try {
    const key = "lux-pet-last-stage-v1";
    const previous = Math.max(1, Number(localStorage.getItem(key)) || stage);
    if (stage > previous) {
      card.classList.add("evolving");
      showToast("A new companion form", `${name} evolved into ${stageNames[stage - 1]}.`);
      setTimeout(() => card.classList.remove("evolving"), 2600);
    }
    localStorage.setItem(key, String(Math.max(previous, stage)));
  } catch {}

  consumeCelebration();
}

function showReturnReaction(host){
  let cue;
  try{
    const raw=sessionStorage.getItem('lux-phase1-home-reaction-v1');
    if(!raw)return;
    cue=JSON.parse(raw);
    sessionStorage.removeItem('lux-phase1-home-reaction-v1');
  }catch{return}
  const star=readyHomeReaction(cue,readApp());
  if(!star)return;
  const note=document.createElement('p');
  note.className='lux-home-quest-return';note.setAttribute('role','status');
  note.textContent='✦ '+star.text;host.appendChild(note);
  const quiet=document.documentElement.classList.contains('cx-quiet')||
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if(!quiet)host.classList.add('lux-home-quest-cheer');
  setTimeout(()=>{host.classList.remove('lux-home-quest-cheer');note.remove()},1900);
}
let homeGreetingCount=0;
let greetingCleanup=null;
function motionReduced(){
  try{return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches||
    document.documentElement.classList.contains('cx-quiet')}
  catch{return true}
}
function playGreetingTone(){
  // Gesture-only, short and soft. Reuse the app's saved Sound setting.
  if(readApp().sound===false || motionReduced())return;
  const AudioCtor=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtor)return;
  let audio=null;
  try{
    audio=new AudioCtor();
    const osc=audio.createOscillator(),volume=audio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(523.25,audio.currentTime);
    osc.frequency.linearRampToValueAtTime(659.25,audio.currentTime+0.14);
    volume.gain.setValueAtTime(0.0001,audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.032,audio.currentTime+0.025);
    volume.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+0.22);
    osc.connect(volume);volume.connect(audio.destination);
    osc.start();osc.stop(audio.currentTime+0.24);
    osc.onended=()=>audio.close().catch(()=>{});
  }catch{try{audio?.close()}catch{}}
}
function playHomeGreeting(host){
  if(location.pathname!=='/'||document.hidden)return;
  // Greeting itself must never advance the pet recovery ledger's timestamp.
  // Regular Home/Pet rendering keeps the existing automatic Energy recovery.
  let summary={pet:readPet(),mood:{label:'Content'}};
  try{summary=getCareSummary({persistRecovery:false})}catch{}
  const pet=summary.pet||readPet();
  const words=getHomePersonality(pet,summary.mood?.label,homeGreetingCount++);
  let line=host.querySelector('#lux-home-personality-line');
  if(!line)return;
  line.textContent=words.message;
  line.dataset.kind=words.kind;
  line.classList.add('is-visible');
  host.dataset.homePersonality=words.kind;
  host.classList.remove('lux-home-personality-playing');
  // CSS-only movements preserve the existing doll and flipped pet orientation.
  const animate=!motionReduced()&&!host.classList.contains('lux-home-quest-cheer')&&
     !host.querySelector('#mastery-pet-home.evolving');
  host.classList.toggle('lux-home-personality-playing',animate);
  if(greetingCleanup)clearTimeout(greetingCleanup);
  greetingCleanup=setTimeout(()=>{
    line.classList.remove('is-visible');
    host.classList.remove('lux-home-personality-playing');
    greetingCleanup=null;
  },3300);
  if(animate)playGreetingTone();
}
function ensureHomePersonality(host){
  // A single event handler and button across all React re-renders and observers.
  let control=host.querySelector('#lux-home-personality-greet');
  if(!control){
    control=document.createElement('button');
    control.type='button';
    control.id='lux-home-personality-greet';
    control.textContent='✧ Say hello';
    control.setAttribute('aria-label','Greet your Scholar and companion');
    control.addEventListener('click',()=>playHomeGreeting(host));
    host.append(control);
  }
  const pet=readPet();
  control.title='Greet '+displayName(pet);
  if(!host.querySelector('#lux-home-personality-line')){
    const line=document.createElement('p');
    line.id='lux-home-personality-line';
    line.setAttribute('role','status');
    line.setAttribute('aria-live','polite');
    line.setAttribute('aria-atomic','true');
    host.append(line);
  }
  host.classList.toggle('lux-home-personality-idle',!motionReduced());
}
let launchedScholarSettings = false;
function launchNativeScholarSettings() {
  // The RPG Home Settings shortcut must open the real Scholar Settings
  // tab instead of revealing the retired Home. No saved data is changed.
  if (launchedScholarSettings ||
      !/^\/scholar\/?$/.test(location.pathname) ||
      new URLSearchParams(location.search).get('open') !== 'settings' ||
      !window.__luxAppReady) return;
  const settings = [...document.querySelectorAll('main button')]
    .find(el => el.textContent.trim() === 'Settings');
  if (!settings) return;
  launchedScholarSettings = true;
  settings.click();
}
function render() {
  enhanceShell();
  launchNativeScholarSettings();
  enhanceHomeCards();

  const existing = document.getElementById("mastery-pet-home");
  const hud = document.getElementById("mastery-pet-home-hud");
  if (location.pathname !== "/") {
    existing?.remove();
    hud?.remove();
    return;
  }

  const host = findHero();
  if (!host) return;
  renderCompanion(host);
  showReturnReaction(host);
  ensureHomePersonality(host);
}

let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    render();
  });
}

new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener("popstate", schedule);
window.addEventListener("lux:app-ready", schedule);
window.addEventListener("storage", schedule);
window.addEventListener("focus", schedule);
window.addEventListener("scholar:pet-changed", schedule);
window.addEventListener("scholar:pet-care-changed", schedule);
window.addEventListener("scholar:mp-changed", schedule);
window.addEventListener("scholar:mastery-earned", (event) => {
  const detail = event.detail || {};
  if (detail.kind === "mastery") {
    try {
      localStorage.setItem(CELEBRATE_KEY, JSON.stringify({ at: Date.now(), title: detail.title || "" }));
    } catch {}
  }
  schedule();
});

render();

// Reuse the companion art rules for the selected evolution goal.
window.addEventListener('lux:reward-goal-rendered',()=>{
  document.querySelectorAll('.reward-goal-preview').forEach(el=>{
    el.style.cssText=spriteStyle(el.dataset.species,Number(el.dataset.stage));
  });
});
