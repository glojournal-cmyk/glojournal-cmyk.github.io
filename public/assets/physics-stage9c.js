import {structuredMark} from './review-rule.js';
import {workbookRules} from './physics-stage9c-rules.js';

const root = 'physics-thermal-20261230';
// Rollback can pause new assignments while keeping the complete registry
// available to saved slots, dated Recovery and backup replay.
export const PHYSICS_WORKBOOK_ISSUANCE = true;
const idFor = reference => root + '-workbook-' + reference.toLowerCase().replace('.', '-');
const topicFor = unit => root + '-unit-' + unit;
const rulesById = new Map();
export const physicsWorkbookDailySupply = Object.entries(workbookRules).map(([unit, rules]) => {
  const topicId = topicFor(unit);
  const concepts = Object.entries(rules).map(([reference, groups]) => {
    const id = idFor(reference);
    rulesById.set(id, {topicId, groups});
    return {conceptId: id, ids: [id]};
  });
  return {subject: 'physics', year: 9, topicId, academicQA: 'approved', concepts};
});
const byTopic = new Set(physicsWorkbookDailySupply.map(entry => entry.topicId));
export const isPhysicsWorkbookTopic = topicId => byTopic.has(topicId);

const requests = new Map();
export function loadPhysicsMaterial(name) {
  if (!requests.has(name)) {
    const url = new URL('../content/physics-stage9c/' + name + '.json', import.meta.url);
    const request = fetch(url).then(response => {
      if (!response.ok) throw Error('Unable to load Physics ' + name.replace('_', ' ') + '.');
      return response.json();
    }).catch(error => {
      requests.delete(name);
      throw error;
    });
    requests.set(name, request);
  }
  return requests.get(name);
}
export function physicsDiagram(asset) {
  if (!/^assets\/(workbook|mock)-\d+\.png$/.test(asset)) throw Error('Unrecognised Physics diagram.');
  return '/content/diagrams/physics-stage9c/' + asset.split('/')[1];
}
export function physicsFigureContext(assets) {
  if (assets.includes('assets/workbook-273.png'))
    return 'The left pair of bars shows the start of the run. The right pair shows the halfway point.';
  if (assets.includes('assets/workbook-615.png'))
    return 'Figure C compares energy loss at rest and when running.';
  if (assets.includes('assets/mock-124.png'))
    return 'Figure 3 shows the runner’s energy loss at two stages of the race.';
  return '';
}
export function physicsContext(question, bank) {
  const seen = new Set([question.id]);
  const context = [];
  const visit = item => {
    for (const id of item.requires_context_ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const source = bank.get(id);
      if (!source) throw Error('Missing Physics prerequisite ' + id);
      visit(source);
      context.push({reference: source.source_question, prompt: source.prompt, assets: source.assets});
    }
  };
  visit(question);
  return context;
}
export function physicsDailyQuestion(question, bank) {
  const rule = rulesById.get(question.id);
  if (!rule) return null;
  if (question.bank !== 'workbook' || rule.topicId !== topicFor(question.unit) ||
      rule.groups.length !== question.marks || question.response_type === 'drawing')
    throw Error('Workbook marking scope changed for ' + question.id);
  const context = physicsContext(question, bank);
  const images = [...new Set([...context.flatMap(item => item.assets), ...question.assets])];
  if (images.length > 1) throw Error('Daily slot requires multiple Workbook diagrams.');
  const shared = physicsFigureContext(question.assets);
  const text = [...context.map(item => 'Context from ' + item.reference + '\n' + item.prompt), shared].filter(Boolean).join('\n\n');
  return {
    id: question.id, conceptId: question.id, subject: 'physics', year: 9,
    topicId: rule.topicId, workbookTopic: question.topic, workbookRef: 'Workbook '+question.source_question, prompt: question.prompt, status: 'enabled', formal: true, format: 'typed_short',
    stimulus: {text, marks: question.marks, ...(images.length ? {image: physicsDiagram(images[0]), imageAlt: 'Workbook figure for ' + question.source_question} : {})},
    answer: {modelAnswer: question.mark_scheme},
    physicsFields: rule.groups.flat()
  };
}
export async function loadPhysicsWorkbookDaily(topicId, pins) {
  const workbook = await loadPhysicsMaterial('workbook');
  const byId = new Map(workbook.map(q => [q.id, q]));
  return [...pins].map(([id, conceptId]) => {
    const source = byId.get(id);
    const item = source && physicsDailyQuestion(source, byId);
    if (!item || item.topicId !== topicId || item.conceptId !== conceptId)
      throw Error('An assigned Workbook question is unavailable.');
    return item;
  });
}

const units = {
  J: {J: 1, kJ: 1000, MJ: 1e6, joule: 1, joules: 1},
  kg: {kg: 1, g: 0.001, mg: 0.000001},
  g: {g: 1, kg: 1000, mg: 0.001},
  s: {s: 1, sec: 1, second: 1, seconds: 1, min: 60, minute: 60, minutes: 60, h: 3600},
  min: {min: 1, minute: 1, minutes: 1, s: 1/60, sec: 1/60, second: 1/60, seconds: 1/60, h: 60},
  '°C': {'°C': 1, C: 1, 'degreesCelsius': 1},
  W: {W: 1, kW: 1000, 'J/s': 1, 'kJ/s': 1000},
  'J/kg': {'J/kg': 1, 'Jkg-1': 1, 'kJ/kg': 1000, 'kJkg-1': 1000},
  SHC: {'J/(kg°C)': 1, 'J/kg°C': 1, 'J/(kgK)': 1, 'J/kgK': 1, 'Jkg-1K-1': 1, 'Jkg-1°C-1': 1,
    'kJ/(kg°C)': 1000, 'kJ/(kgK)': 1000, 'kJ/kg°C': 1000, 'kJ/kgK': 1000},
  '%': {'%': 1, percent: 1},
  '°C/s': {'°C/s': 1, 'K/s': 1, '°C/min': 1/60, 'K/min': 1/60},
  'g/min': {'g/min': 1, 'g/s': 60, 'kg/min': 1000}
};
const tidy = raw => raw.normalize('NFKC').replace(/−/g, '-').trim();
const numberPart = '[+-]?(?:\\d{1,3}(?:[ ,]\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
const quantity = new RegExp('^(' + numberPart + ')\\s*(?:[×x*]\\s*10\\s*\\^\\s*([+-]?\\d+)\\s*)?(.*)$', 'i');
export function physicsNumberMatches(input, rule) {
  const match = tidy(input).match(quantity);
  if (!match) return false;
  const unit = match[3].replace(/[\s·⋅^]/g, '');
  if (rule.required && unit !== (rule.required_output_unit || rule.unit)) return false;
  if (rule.canonical && unit && unit !== rule.unit) return false;
  const alternatives = rule.unit_factors || units[rule.unit];
  if (unit && (!alternatives || !Object.hasOwn(alternatives, unit))) return false;
  const value = Number(match[1].replace(/[ ,]/g, '')) * 10 ** Number(match[2] || 0) * (unit ? alternatives[unit] : 1);
  const tolerance = rule.tolerance ?? rule.absolute_tolerance ?? 0;
  return Number.isFinite(value) && Math.abs(value - rule.value) <= tolerance + Number.EPSILON * Math.max(1, Math.abs(value), Math.abs(rule.value)) * 4;
}
function formulaKey(raw) {
  const text = tidy(raw).replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/\s*[xX]\s*(?=\d)/g, '*')
    .replace(/\s+/g, '').toLowerCase();
  const parts = text.split('=');
  // Normalize only commutative products of explicit numbers. Keep division
  // and other operator order intact, so a matching result alone earns no method mark.
  const sortFactors = value => value.split('*').map(Number).sort((a,b) => a-b).join('*');
  const factors = '\\d+(?:\\.\\d+)?(?:\\*\\d+(?:\\.\\d+)?)+';
  const wholeProduct = new RegExp('^' + factors + '$');
  const groupedProduct = new RegExp('\\((' + factors + ')\\)', 'g');
  const product = value => wholeProduct.test(value) ? sortFactors(value) :
    value.replace(groupedProduct, (_, group) => '(' + sortFactors(group) + ')');
  return parts.map(product).join('=');
}
function matchesField(field, value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 1000) return false;
  if (!field.accept) return physicsNumberMatches(value, field);
  if (field.formula) {
    const actual = formulaKey(value);
    return field.accept.some(alias => {
      const wanted = formulaKey(alias);
      if (actual === wanted) return true;
      const steps = actual.split('=');
      if (steps.length < 2 || steps.length > 3 || steps.some(step => !step)) return false;
      const hasResult = quantity.test(steps.at(-1)) && /^[\d.]/.test(steps.at(-1));
      const work = hasResult && steps.length === 3 ? steps.slice(0, -1) : steps;
      if (wanted.includes('=')) return work.join('=') === wanted;
      return work[1] === wanted && /^[a-zδ]+$/.test(work[0]) ||
        hasResult && work.length === 2 && work[0] === wanted;
    });
  }
  const reviewRule = {id: 'physics-field', version: 'review-20261219.1', kind: 'word', total: 1,
    format: 'typed_short', values: field.accept.map(alias => tidy(alias).toLowerCase())};
  return structuredMark({id: reviewRule.id, format: reviewRule.format, answer: {reviewRule, totalMarks: 1}}, tidy(value)).ok;
}
export function validPhysicsResponse(q, answer) {
  if (!q.physicsFields) return true;
  try {
    const values = JSON.parse(answer);
    return Array.isArray(values) && values.length === q.physicsFields.length &&
      values.every(value => typeof value === 'string' && value.length <= 1000) &&
      values.some(value => value.trim());
  } catch {
    return false;
  }
}
export function markPhysicsWorkbook(q, answer) {
  const groups = rulesById.get(q.id)?.groups;
  if (!groups || !validPhysicsResponse(q, answer)) return null;
  const values = JSON.parse(answer);
  let index = 0;
  const fields = groups.flatMap(group => group.map(field => matchesField(field, values[index++])));
  index = 0;
  const pointResults = groups.map(group => {
    const start = index;
    index += group.length;
    return fields.slice(start, index).every(Boolean);
  });
  const score = pointResults.filter(Boolean).length;
  return {ok: score === groups.length, score, total: groups.length, pointResults, model: q.answer.modelAnswer};
}

// Keep text semantics: the marker accepts units, powers and scientific notation.
// This cue is format-only. It never compares an entry against the answer key.
export const numberKeyboard=field=>!field.accept&&!field.unit?'decimal':'text';
export function numericHint(value){
 return value.trim()&&!quantity.test(tidy(value))?'Check the number format. You can use a decimal or scientific notation.':'';
}
export function toggleNumberKeyboard(button){
 const full=button.getAttribute('aria-pressed')!=='true';
 button.setAttribute('aria-pressed',String(full));
 button.textContent=full?'Use decimal keyboard':'Use full keyboard for symbols';
 for(const field of button.form.querySelectorAll('[data-plain-number]'))field.inputMode=full?'text':'decimal';
}
export function physicsAnswerFields({jsx, q, disabled}) {
 const {jsx:h,jsxs:hs}=jsx;
 const fields=q.physicsFields.map((field,index)=>{
  const numeric=!field.accept;
  const cue='physics-cue-'+index;
  return hs('label',{className:'sg-field',children:[
   h('span',{children:field.label}),
   h('input',{type:'text',inputMode:numberKeyboard(field),'data-physics-field':index,
    'data-plain-number':numberKeyboard(field)==='decimal'?'yes':undefined,maxLength:1000,disabled,
    autoComplete:'off',autoCapitalize:'none',spellCheck:false,'aria-label':field.label,
    ...(numeric?{'aria-describedby':cue,onInput:e=>{
     const hint=e.currentTarget.nextElementSibling;
     if(hint)hint.textContent=numericHint(e.currentTarget.value);
    }}:{})}),
   numeric?h('small',{id:cue,'aria-live':'polite'}):null
  ]},field.label+'-'+index);
 });
 if(q.physicsFields.some(field=>numberKeyboard(field)==='decimal')){
  fields.push(h('button',{type:'button',className:'sg-keyboard',disabled,'aria-pressed':'false',onClick:e=>toggleNumberKeyboard(e.currentTarget),children:'Use full keyboard for symbols'},'keyboard'));
 }
 return fields;
}
export function physicsFormValue(form) {
  return JSON.stringify([...form.querySelectorAll('[data-physics-field]')].map(field => field.value));
}
