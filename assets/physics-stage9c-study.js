import {loadPhysicsMaterial, physicsContext, physicsDiagram, physicsFigureContext, physicsDailyQuestion,
  numberKeyboard, numericHint, toggleNumberKeyboard, physicsNumberMatches, markPhysicsWorkbook} from './physics-stage9c.js?runtime=a153202612310001';

const query = new URLSearchParams(location.search);
const active = ['workbook', 'mock'].includes(query.get('view')) ? query.get('view') : 'notes';
const container = document.querySelector('#thermal-content');
document.querySelector('#thermal nav a[href="?view=' + active + '"]').setAttribute('aria-current', 'page');

const element = (tag, text, properties = {}) => {
  const node = Object.assign(document.createElement(tag), properties);
  if (text != null) node.textContent = text;
  return node;
};
const link = (text, href) => element('a', text, {href});
const button = (text, action) => element('button', text, {type: 'button', onclick: action});
const label = (text, control) => {
  const node = element('label', text);
  node.append(control);
  return node;
};
const status = () => {
  const node = element('p');
  node.setAttribute('role', 'status');
  return node;
};
const show = (...children) => container.replaceChildren(...children);
const questionURL = (view, question) => '?view=' + view + '&question=' + encodeURIComponent(question.source_question);

function figure(asset, caption) {
  const node = element('figure');
  node.append(element('img', null, {src: physicsDiagram(asset), alt: caption}), element('figcaption', caption));
  return node;
}
function showRevisionNotes(notes) {
  const heading = element('h1', 'Thermal Physics Revision Notes');
  const jump = element('select');
  jump.append(new Option('Choose a topic', ''));
  const sections = notes.map(note => {
    const id = 'unit-' + note.unit;
    jump.append(new Option(note.topic, id));
    const article = element('article', null, {id});
    article.append(element('h2', note.topic), element('h3', 'Must memorise'), element('p', note.must_memorise),
      element('h3', 'Worked example'), element('p', note.worked_example),
      link('Practise this topic in the Workbook', '?view=workbook&unit=' + note.unit));
    return article;
  });
  jump.onchange = () => {
    if (jump.value) location.hash = jump.value;
  };
  show(heading, label('Revision topic', jump), ...sections);
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
}

// Optional Study and exam work is scoped to this tab. The Daily/Recovery
// evidence stores and the app's backups never read or write this form state.
function formState() {
  const key = 'lux-physics-stage9c-' + active;
  let data;
  try { data = JSON.parse(sessionStorage.getItem(key)); } catch {}
  if (!data || typeof data !== 'object' || !data.responses) data = {responses: {}};
  return {data, save() {
    try {
      sessionStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }};
}
function priorQuestions(question, bank) {
  const context = physicsContext(question, bank);
  const nodes = context.map(item => {
    const node = element('details', null, {open: true});
    node.append(element('summary', 'Context from ' + item.reference), element('p', item.prompt));
    for (const asset of item.assets) {
      if (!question.assets.includes(asset)) node.append(figure(asset, 'Figure for ' + item.reference));
    }
    return node;
  });
  const caption = physicsFigureContext(question.assets);
  if (caption) nodes.push(element('p', caption));
  return nodes;
}
function graphControls(question, response, save, locked) {
  const panel = element('div');
  const sheet = element('div', null, {className: 'graph-sheet'});
  const image = element('img', null, {alt: 'Original drawing grid for ' + question.source_question});
  const canvas = element('canvas');
  canvas.setAttribute('aria-label', 'Graph drawing surface');
  const context = canvas.getContext('2d');
  const strokes = response.strokes ||= [];
  let stroke = null, start = null;
  const draw = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = context.fillStyle = '#16398a';
    context.lineWidth = Math.max(canvas.width / 500, 2);
    for (const line of [...strokes, ...(stroke ? [stroke] : [])]) {
      const [from, ...path] = line;
      if (!from) continue;
      const x = from[0] * canvas.width, y = from[1] * canvas.height;
      context.beginPath();
      if (path.length) {
        context.moveTo(x, y);
        for (const point of path) context.lineTo(point[0] * canvas.width, point[1] * canvas.height);
        context.stroke();
      } else {
        context.arc(x, y, context.lineWidth * 1.6, 0, 2 * Math.PI);
        context.fill();
      }
    }
  };
  image.onload = () => {
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    draw();
  };
  image.src = physicsDiagram(question.assets[0]);
  sheet.append(image, canvas);
  const mode = element('select');
  for (const tool of ['Plot points', 'Join points with straight segments', 'Freehand']) mode.append(new Option(tool));
  const point = event => {
    const bounds = canvas.getBoundingClientRect();
    const clamp = value => Math.max(0, Math.min(value, 1));
    return [clamp((event.clientX - bounds.left) / bounds.width), clamp((event.clientY - bounds.top) / bounds.height)];
  };
  if (!locked) {
    canvas.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || !image.naturalWidth) return;
      canvas.setPointerCapture(event.pointerId);
      start = point(event);
      stroke = [start];
      draw();
    };
    canvas.onpointermove = event => {
      if (!stroke || !event.isPrimary || mode.selectedIndex === 0) return;
      if (mode.selectedIndex === 1) stroke = [start, point(event)];
      else if (stroke.length < 512) stroke.push(point(event));
      draw();
    };
    canvas.onpointerup = event => {
      if (!stroke || !event.isPrimary) return;
      if (mode.selectedIndex === 1) stroke = [start, point(event)];
      strokes.push(stroke);
      stroke = null;
      save();
      draw();
    };
    canvas.onpointercancel = () => { stroke = null; draw(); };
    panel.append(label('Drawing tool', mode));
  }
  panel.append(sheet);
  if (!locked) panel.append(button('Undo last stroke', () => { strokes.pop(); save(); draw(); }));
  return panel;
}
function rubricPanel(question, response, save, mark) {
  const box = element('section', null, {className: 'study-card'});
  box.append(element('h3', 'Original mark scheme'), element('p', question.mark_scheme));
  if (question.structured_rubric.level_descriptors)
    box.append(element('p', question.structured_rubric.level_descriptors));
  const checklist = question.manual_checklist_draft?.points;
  const grouped = question.complex_manual_rubric?.groups;
  const guidance = checklist?.map(p => [p.criterion_source_fragment, p.marks]) ||
    grouped?.map(p => [p.criterion, p.maximum_marks]);
  if (guidance?.length) {
    const list = element('ul');
    for (const [criterion, marks] of guidance) list.append(element('li', criterion + ' (' + marks + ')'));
    box.append(list);
  }
  if (question.manual_checklist_draft?.trailing_source_guidance)
    box.append(element('p', question.manual_checklist_draft.trailing_source_guidance));
  if (mark) box.append(element('p', 'Automatic feedback ' + mark.score + ' / ' + mark.total, {className: 'score'}));
  const score = element('input', null, {type: 'number', min: 0, max: question.marks, step: 1,
    value: response.score ?? ''});
  const saved = status();
  score.onchange = () => {
    if (!score.checkValidity()) {
      score.reportValidity();
      return;
    }
    response.score = score.value === '' ? null : Number(score.value);
    saved.textContent = save() ? 'Review mark saved.' : 'Review mark could not be saved in this tab.';
  };
  box.append(label('Review mark out of ' + question.marks, score), saved);
  return box;
}
function optionalChecks(question, response, persist) {
  const component = question.multipart_feedback?.fields;
  const finalRule = question.final_answer_check;
  if (!component?.length && !finalRule) return null;
  const fields = component?.length ? component : [{...finalRule, label: 'Final answer', kind: 'number',
    required: !!finalRule.required_output_unit}];
  const section = element('details');
  section.append(element('summary', 'Check answer components'));
  const values = response.components ||= [];
  const inputs = fields.map((field, index) => {
    const input = element('input', null, {value: values[index] || ''});
    input.oninput = () => { values[index] = input.value; persist(); };
    section.append(label(field.label, input));
    return input;
  });
  const feedback = status();
  section.append(button('Check components', () => {
    feedback.textContent = fields.map((field, index) => {
      const value = inputs[index].value.trim();
      const correct = field.kind === 'number' ? physicsNumberMatches(value, field) :
        field.accepted.some(answer => value.toLowerCase() === answer.toLowerCase());
      return field.label + ' — ' + (correct ? 'matches' : 'review with the source mark scheme');
    }).join('\n');
  }), feedback);
  return section;
}
function showQuestions(questions) {
  const exam = active === 'mock';
  const bank = new Map(questions.map(q => [q.id, q]));
  const {data, save} = formState();
  const unit = Number(query.get('unit'));
  const requested = questions.find(q => q.source_question === query.get('question')) ||
    questions.find(q => q.unit === unit) || questions.find(q => q.id === data.current) || questions[0];
  const index = questions.indexOf(requested);
  const question = questions[index];
  const response = data.responses[question.id] ||= {};
  const locked = exam && data.submitted === true;
  const drawing = question.response_type === 'drawing';
  data.current = question.id;
  save();
  const title = element('h1', exam ? 'Thermal Physics Mock Paper' : 'Thermal Physics Workbook');
  const draftNotice = element('p', 'Your work is saved in this browser tab. You can reload this page and continue. Closing the tab can end the session. Use Daily Tasks for work that counts toward Daily progress.');
  const jump = element('select');
  for (const item of questions)
    jump.append(new Option(item.source_question + ' · ' + item.topic, item.source_question, false, item === question));
  jump.onchange = () => { location.href = '?view=' + active + '&question=' + encodeURIComponent(jump.value); };
  const article = element('article');
  article.dataset.questionId = question.id;
  article.append(element('h2', question.source_question + ' · ' + question.topic), element('p', question.marks + (question.marks === 1 ? ' mark' : ' marks')));
  if (!exam) article.append(link('Revision Notes for this topic', '?view=notes#unit-' + question.unit));
  article.append(...priorQuestions(question, bank), element('p', question.prompt));
  if (!drawing) for (const asset of question.assets) article.append(figure(asset, 'Figure for ' + question.source_question));
  const daily = !exam && physicsDailyQuestion(question, bank);
  const form = element('form');
  const notice = status();
  const persist = () => {
    const saved = save();
    notice.textContent = saved ? '' : 'This browser could not save work in this tab.';
    return saved;
  };
  if (drawing) form.append(graphControls(question, response, persist, locked));
  if (daily) {
    const values = response.fields ||= Array(daily.physicsFields.length).fill('');
    daily.physicsFields.forEach((field, index) => {
      const input = element('input', null, {value: values[index], maxLength: 1000, inputMode:numberKeyboard(field)});
      if(input.inputMode==='decimal')input.dataset.plainNumber='yes';
      const hint=element('small',null,{id:'field-format-'+index});
      hint.setAttribute('aria-live','polite');
      input.setAttribute('aria-describedby',hint.id);
      input.oninput = () => {
        if(!field.accept)hint.textContent=numericHint(input.value);
        values[index] = input.value; persist();
      };
      form.append(label(field.label, input),hint);
    });
    if(daily.physicsFields.some(field=>numberKeyboard(field)==='decimal')){
      const keyboard=button('Use full keyboard for symbols',event=>toggleNumberKeyboard(event.currentTarget));
      keyboard.setAttribute('aria-pressed','false');form.append(keyboard);
    }
    form.append(element('p', 'Show calculations in the working fields and include units where needed.'));
  } else {
    const answer = element('textarea', null, {value: response.answer || '', readOnly: locked, maxLength: 16000});
    answer.oninput = () => { response.answer = answer.value; persist(); };
    form.append(label(drawing ? 'Graph labels or working' : 'Your answer and working', answer));
  }
  if (!exam && !daily) {
    const checks = optionalChecks(question, response, persist);
    if (checks) form.append(checks);
  }
  const review = element('div');
  const reveal = () => {
    const hasFields = daily && response.fields.some(value => value.trim());
    review.replaceChildren(rubricPanel(question, response, save,
      hasFields ? markPhysicsWorkbook(daily, JSON.stringify(response.fields)) : null));
  };
  const actions = element('div', null, {className: 'actions'});
  if (index > 0) actions.append(link('Previous question', questionURL(active, questions[index - 1])));
  if (!exam) actions.append(button('Review mark scheme', reveal));
  if (index + 1 < questions.length) {
    const next = questions[index + 1];
    if (locked) actions.append(link('Next question', questionURL(active, next)));
    else {
      form.onsubmit = event => {
        event.preventDefault();
        if (persist()) location.href = questionURL(active, next);
      };
      actions.append(element('button', 'Save & Continue', {type: 'submit'}));
    }
  } else if (exam && !locked) {
    actions.append(button('Submit Mock Paper', () => {
      const attempted = questions.filter(q => {
        const item = data.responses[q.id];
        return item?.answer?.trim() || item?.strokes?.length;
      }).length;
      if (!confirm('Submit the Mock Paper with ' + attempted + ' of ' + questions.length + ' questions answered? You can then review your marks.')) return;
      data.submitted = true;
      if (persist()) location.reload();
      else delete data.submitted;
    }));
  } else if (!exam) {
    actions.append(button('Save Workbook response', () => {
      if (persist()) notice.textContent = 'Workbook response saved.';
    }));
  }
  form.append(actions, notice);
  article.append(form, review);
  if (locked) {
    reveal();
    const total = questions.reduce((sum, q) => sum + (data.responses[q.id]?.score ?? 0), 0);
    const marked = questions.filter(q => data.responses[q.id]?.score != null).length;
    const summary = element('p', 'Mock submitted. ' + marked + ' of ' + questions.length + ' reviewed, ' + total + ' marks recorded so far.');
    show(title, draftNotice, summary, label('Go to question', jump), article);
  } else {
    show(title, draftNotice, element('p', questions.length + ' questions · ' + questions.reduce((sum, q) => sum + q.marks, 0) + ' marks'),
      label('Go to question', jump), article);
  }
}

loadPhysicsMaterial(active === 'notes' ? 'revision_notes' : active)
  .then(active === 'notes' ? showRevisionNotes : showQuestions)
  .catch(error => show(element('p', error.message, {className: 'error'}),
    button('Retry loading', () => location.reload())));
