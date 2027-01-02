import { datesFor, inWindow, london } from './recovery-policy.js';
import { scholarMetrics } from './scholar-metrics-20261022.js';
import { dailyHistoryRecord, dailyHistorySummary, dailyHistoryTaskComplete } from './daily-history-display-20261030.js?runtime=a168202701010001';
import { recoveryHomeDate } from './recovery-home-route-20261230.js';
/* Lux et Labor RPG Home — presentation layer only.
 * Integrates the original App state, never awards credit or edits a daily record.
 * The native Recovery module remains authoritative for dated recovery.
 */
import './practice-drafts-20261004.js?runtime=a168202701010001';
import './home-journey-v2-logic-20261010.js?v=20261023-no-zero-flicker1';
import './journey-navigation-20261004.js?v=20261024-latin-ipad-date2';
import { A as wardrobeOutfits, C as store, Z as scholarLevelProgress, B as rewardScenes } from './index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=a168202701010001';
import { selectedRewardScene } from './rpg-scene-selection-20261019.js?v=20261024-festival-scene-allowlist1';
import { petArtUrl } from '/pet/pet-art-hd-20261009.js?v=20261019-baphomet1&ux=20261013-corrections2';
import { getHomePersonality } from '/pet/home-personality-20261010.js?v=20261019-rpg-greeting1';

if (!window.__luxRpgLiveHome) {
  window.__luxRpgLiveHome = true;
  if (!document.getElementById('lux-rpg-live-css')) {
    const css = document.createElement('link');
    css.id = 'lux-rpg-live-css';
    css.rel = 'stylesheet';
    css.href = '/assets/home-rpg-live-20261019.css?v=20261024-recovery-dialog1&touch=20261213-scroll1&runtime=a168202701010001';
    document.head.append(css);
  }
  const root = document.createElement('div');
  root.id = 'lux-rpg-live-home';
  root.className = 'rpg-home-live';
  let originalVisible = false;
  let gardenModal = null;
  let greetingCount = 0;
  let greetingMessage = '';
  let scheduled = false;
  let questTouch=false,questScrollAt=-Infinity,questPaintTimer=0;
  const inQuests=target=>!!target?.closest?.('.rpg-quests-live');
  root.addEventListener('touchstart',event=>{if(inQuests(event.target))questTouch=true},{passive:true,capture:true});
  const endQuestTouch=()=>{if(questTouch){questTouch=false;questScrollAt=performance.now();schedule()}};
  root.addEventListener('touchend',endQuestTouch,{passive:true,capture:true});
  root.addEventListener('touchcancel',endQuestTouch,{passive:true,capture:true});
  root.addEventListener('scroll',event=>{if(inQuests(event.target))questScrollAt=performance.now()},{passive:true,capture:true});

  let subscribed=false;
  let ready = !!window.__luxAppReady;
  let lastRenderSignature = '';
  let pendingPaint = 0;
  // A real pointer press on Recovery must survive a Home redraw between
  // pointerdown and the synthesized Safari click. Keep the same DOM alive
  // for the gesture, then open once from a verified pointer release.
  let recoveryPress=null,recoveryTouch=null;
  const recoveryButton=target=>target?.closest?.('button[data-lux-open-recovery]');
  const matchesRecoveryRelease=(press,x,y)=>onHome()&&!gardenModal&&
    press.button.isConnected&&press.button.contains(document.elementFromPoint(x,y))&&
    Math.hypot(x-press.x,y-press.y)<=12;
  const cancelRecoveryPress=()=>{if(recoveryPress||recoveryTouch){recoveryPress=null;recoveryTouch=null;schedule()}};
  root.addEventListener('pointerdown',event=>{
    if(event.isPrimary===false||event.button!==0||gardenModal)return;
    const button=recoveryButton(event.target);
    // Touch owns its own complete gesture. Opening during pointerup can hide
    // the nav before Safari has dispatched touchend and its compatibility click.
    if(button&&button.isConnected&&event.pointerType!=='touch')
      recoveryPress={button,id:event.pointerId,x:event.clientX,y:event.clientY};
  },true);
  document.addEventListener('pointerup',event=>{
    const press=recoveryPress;
    if(!press||press.id!==event.pointerId)return;
    recoveryPress=null;
    if(matchesRecoveryRelease(press,event.clientX,event.clientY))openNativeRecovery();
    schedule();
  },true);
  root.addEventListener('touchstart',event=>{
    if(event.touches.length!==1||gardenModal){cancelRecoveryPress();return}
    const button=recoveryButton(event.target),touch=event.changedTouches[0];
    if(button&&button.isConnected&&touch)recoveryTouch={button,id:touch.identifier,x:touch.clientX,y:touch.clientY};
  },{capture:true,passive:true});
  document.addEventListener('touchmove',event=>{
    if(!recoveryTouch)return;
    const touch=Array.from(event.touches).find(t=>t.identifier===recoveryTouch.id);
    if(event.touches.length!==1||!touch||Math.hypot(touch.clientX-recoveryTouch.x,touch.clientY-recoveryTouch.y)>12)
      cancelRecoveryPress();
  },{capture:true,passive:true});
  document.addEventListener('touchend',event=>{
    const press=recoveryTouch;
    if(!press)return;
    const touch=Array.from(event.changedTouches).find(t=>t.identifier===press.id);
    if(!touch)return;
    recoveryTouch=null;
    if(event.touches.length===0&&matchesRecoveryRelease(press,touch.clientX,touch.clientY)){
      // Only suppress the compatibility click for a verified stationary tap;
      // ordinary swipes and all other buttons retain native scrolling/clicks.
      if(event.cancelable)event.preventDefault();
      openNativeRecovery();
    }
    schedule();
  },{capture:true,passive:false});
  document.addEventListener('touchcancel',cancelRecoveryPress,true);
  document.addEventListener('pointercancel',event=>{if(event.pointerType!=='touch')cancelRecoveryPress()},true);
  window.addEventListener('blur',cancelRecoveryPress);

  const make = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value != null) node.textContent = String(value);
    return node;
  };
  const path = () => location.pathname.replace(/\/$/, '') || '/';
  const onHome = () => path() === '/' || path() === '/index.html';
  const number = v => Math.max(0, Number(v) || 0);
  const safeImage = (value, fallback) => /^[a-z\d-]+$/i.test(String(value)) ? String(value) : fallback;
  const localDay = () => globalThis.LuxJourney.day();
  const dayBefore = delta => {
    const d = new Date(`${localDay()}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - delta);
    return d.toISOString().slice(0,10);
  };
  // Ignore transient not-ready results while a same-day plan is being
  // reconciled. Safari storage/hydration may briefly return no plan between
  // two valid snapshots; that must not blink the Continue button.
  let lastReadyJourney = null;
  let lastReadyDay = '';
  const modelFor = state => {
    let result;
    try { result = window.LuxHomeJourneyV2Logic?.homeJourney(state, window.LuxJourney, localStorage); }
    catch { /* Treat transient read failures as not-ready. */ }
    const day = localDay();
    if (result?.ready) {
      lastReadyJourney = result;
      lastReadyDay = day;
      return result;
    }
    if (lastReadyJourney && lastReadyDay === day) return lastReadyJourney;
    return result || { ready:false, count:0, total:10, rows:[] };
  };
  const petState = () => {
    try { return JSON.parse(localStorage.getItem('lux-pet-companion-v1') || '{}') || {}; }
    catch { return {}; }
  };
  const historyLabels = {done:'Completed', partial:'Partly completed', 'not-started':'Not started', 'no-record':'No record'};
  let historyCache;
  function recentHistory(state) {
    const today=localDay(), {dailyLog, formalAttemptLog}=state;
    if(historyCache?.today===today&&historyCache.dailyLog===dailyLog&&historyCache.formalAttemptLog===formalAttemptLog) return historyCache.days;
    const dates=Array.from({length:30},(_,age)=>dayBefore(age));
    const attempted=new Map(dates.map(date=>[date,new Set()]));
    for(const answer of formalAttemptLog||[]) {
      if(answer?.questionId&&typeof answer.correct==='boolean'&&answer.formal!==false&&!answer.repair&&answer.dailyTaskId)
        attempted.get(answer.recoveryFor||answer.day)?.add(answer.dailyTaskId);
    }
    const days=dates.map(date=>({date,...dailyHistoryRecord(dailyLog?.[date],date,attempted.get(date))}));
    historyCache={today,dailyLog,formalAttemptLog,days};
    return days;
  }
  const recoveryCount = state => {
    // This is NOT the number of tasks available. Only the native Recovery
    // module calculates eligible tasks, which depend on saved evidence.
    const dates = datesFor(london(Date.now()));
    return dates.filter(date => {
      const row=state.dailyLog?.[date];
      const summary=dailyHistorySummary(row,date);
      // Rescue/import kept some old task rows. They are still in the backup
      // and native Recovery, but must not create a phantom Daily badge when
      // the genuine ten assignments were already completed.
      if(summary.canonicalOnly) return summary.done < summary.total;
      return row?.tasks?.some(t => !dailyHistoryTaskComplete(t));
    }).length;
  };

  // Keep React's REAL Recovery controls mounted in its own React tree.
  // CSS displays that existing panel above the RPG scene without reparenting
  // React nodes, replacing answers or touching the learner's saved record.
  // A direct dated return may mount before React hydrates the document.
  // Preserve only the live dialog's presentation flags; never reopen a closed dialog.
  let recoveryChrome = null;
  function closeGardenModal() {
    recoveryChrome?.disconnect();
    recoveryChrome = null;
    gardenModal = null;
    document.documentElement.classList.remove('lux-rpg-recovery-open','lux-rpg-record-open');
    root.querySelectorAll('.rpg-modal-dimmer-live,.rpg-record-modal-live,.rpg-modal-note-live').forEach(node => node.remove());
    document.getElementById('lux-rpg-modal-close')?.remove();
    schedule();
  }
  function modalChrome(label) {
    closeGardenModal();
    const shade = make('div','rpg-modal-dimmer-live');
    if(label==='Recovery'){
      // The opening gesture must not also dismiss its newly inserted shade.
      // A genuine subsequent tap/click on the shade is still a close action.
      let shadePressed=false;
      shade.addEventListener('pointerdown',()=>{shadePressed=true});
      shade.addEventListener('touchstart',()=>{shadePressed=true},{passive:true});
      shade.addEventListener('pointercancel',()=>{shadePressed=false});
      shade.addEventListener('touchcancel',()=>{shadePressed=false});
      shade.addEventListener('click',()=>{if(shadePressed)closeGardenModal();shadePressed=false});
    }else shade.addEventListener('click',closeGardenModal);
    root.append(shade);
    const back = make('button','rpg-modal-close-live','×  Back to garden');
    back.id = 'lux-rpg-modal-close';
    back.type = 'button';
    back.setAttribute('aria-label','Close ' + label + ' and return to RPG home');
    back.addEventListener('click',closeGardenModal);
    document.body.append(back);
  }
  const loadRecovery = (retry=false) => import('./quest-recovery-20261011.js?v=20261026-bio-year9-savefix2&ten=20261030-1&poolnote=20261206d&runtime=a168202701010001' + (retry ? '&recoveryRetry=1' : ''));
  function openNativeRecovery({date, taskId, retry=false}={}) {
    if(gardenModal==='recovery'||!onHome())return;
    modalChrome('Recovery');
    gardenModal = 'recovery';
    const showRecoveryChrome = () => {
      if (gardenModal !== 'recovery' || !onHome() || !root.isConnected) return;
      const flags = document.documentElement.classList;
      if (!flags.contains('lux-rpg-live-active') || !flags.contains('lux-rpg-recovery-open'))
        flags.add('lux-rpg-live-active','lux-rpg-recovery-open');
    };
    showRecoveryChrome();
    if (typeof MutationObserver !== 'undefined') {
      recoveryChrome = new MutationObserver(showRecoveryChrome);
      recoveryChrome.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    }
    const hint = make('p','rpg-modal-note-live','Checking your saved Recovery tasks…');
    root.append(hint);
    // Recovery was paused during the iPad memory emergency, so a DOM-only
    // poll reported "no tasks" even when the feature had never been loaded.
    // Import on demand: no background Recovery observer on ordinary Home.
    void loadRecovery(retry)
      .then(module => {
        if (gardenModal !== 'recovery' || !onHome() || !hint.isConnected) return;
        showRecoveryChrome();
        module.mountRecoveryPanel(date);
        const panel = document.getElementById('lux-recovery-quests');
        if (!panel) throw Error('Recovery panel did not mount');
        hint.remove();
        panel.hidden = false;
        panel.open = true;
        panel.setAttribute('aria-label','Quest Recovery · choose a date');
        const item = taskId && [...panel.querySelectorAll('[data-recovery-task]')].find(node => node.dataset.recoveryTask === taskId);
        const focus = item?.querySelector('button:not(:disabled),a[href]') || panel.querySelector('select');
        focus?.focus({preventScroll:true});
        if(item)(focus||item).scrollIntoView({block:'center',behavior:'instant'});
        if(date)void module.refreshReturnedRecovery(date).catch(error=>console.warn('Saved Recovery refresh unavailable',error));
      })
      .catch(error => {
        console.error('Recovery could not be opened',error);
        if (gardenModal === 'recovery' && hint.isConnected) {
          hint.textContent = 'Recovery could not load on this device. Your saved answers have not been cleared. ';
          const retry = make('button',null,'Retry Recovery');
          retry.type = 'button';
          retry.addEventListener('click',()=>{closeGardenModal();openNativeRecovery({date,taskId,retry:true});},{once:true});
          hint.append(retry);
        }
      });
  }
  function openThirtyDayRecord() {
    modalChrome('30-day record');
    gardenModal = 'record';
    document.documentElement.classList.add('lux-rpg-record-open');
    const record = make('section','rpg-record-modal-live');
    record.setAttribute('role','dialog');
    record.setAttribute('aria-modal','true');
    record.setAttribute('aria-label','Your past 30 days');
    record.append(make('h2',null,'Your past 30 days'));
    const state = store.getState?.() || {};
    const list = make('div','rpg-record-list-live');
    for (const day of recentHistory(state)) {
      const {date,status,total,done,tasks,archived}=day;
      const row=make('details','rpg-record-date-live');
      const toggle=make('summary','rpg-record-row-live '+status);
      const time=make('time',null,date);time.dateTime=date;
      toggle.append(time,make('span',null,historyLabels[status]+(total>0?' · '+done+'/'+total:'')));
      row.append(toggle);
      const taskList=make('ul','rpg-record-tasks-live');
      const unfinished=new Map();
      function appendTasks(parent, items, offerRecovery) {
        for(const task of items) {
          const complete=dailyHistoryTaskComplete(task);
          const item=make('li','rpg-record-task-live');
          item.append(make('strong',null,task.title||task.id));
          const progress=Number(task.target)>0?' · '+number(task.progress)+'/'+number(task.target):'';
          item.append(make('span',null,(complete?'Completed':task.supplyBlocked?'Assignment on hold':'Unfinished')+progress));
          if(offerRecovery&&!complete&&!task.supplyBlocked){
            unfinished.set(task.id,item);
            // Delegate only to the current native action, never an archived URL.
            item.addEventListener('click',event=>{
              if(!event.target.closest('button,a')&&!window.getSelection()?.toString())
                item.querySelector('button.rpg-record-recover-live')?.click();
            });
          }else if(!offerRecovery)item.append(make('span',null,'Archived · read only'));
          parent.append(item);
        }
      }
      if(tasks.length){appendTasks(taskList,tasks,true);row.append(taskList);}
      else row.append(make('p','rpg-record-note-live','No individual assignments were saved for this date.'));
      if(archived.length){
        const old=make('details','rpg-record-archive-live');
        const oldTasks=make('ul','rpg-record-tasks-live');
        appendTasks(oldTasks,archived,false);
        old.append(make('summary',null,'Older saved tasks ('+archived.length+')'),oldTasks);row.append(old);
      }
      if(unfinished.size){
        const note=make('p','rpg-record-note-live');note.setAttribute('role','status');row.append(note);
        let check=0;
        row.addEventListener('toggle',async()=>{
          const current=++check;
          if(!row.open)return;
          row.querySelectorAll('.rpg-record-recover-live').forEach(button=>button.remove());
          const today=london(Date.now());
          if(date>=today){
            note.textContent='Recovery opens for missed dates. Use Daily Tasks for today.';
            if(date!==today||store.getState().today!==date)return;
            for(const [id,item] of unfinished){
              const find=()=>[...root.querySelectorAll('[data-daily-quest][role="link"]')].find(node=>node.dataset.dailyQuestId===id);
              if(!find())continue;
              const show=make('button','rpg-record-recover-live','Show in Daily Tasks');
              show.type='button';
              show.setAttribute('aria-label','Show '+item.firstChild.textContent+' in Daily Tasks');
              show.addEventListener('click',()=>{
                const target=find();
                if(!target||london(Date.now())!==date||store.getState().today!==date){note.textContent='Daily Tasks changed. Reopen your record.';return}
                closeGardenModal();
                target.scrollIntoView({block:'center',behavior:'instant'});
                target.focus({preventScroll:true});
              });
              item.append(show);
            }
            return;
          }
          const recoveryOpen=inWindow(today,date);
          const maths=unfinished.get('maths-daily');
          if(!recoveryOpen)note.textContent='Recovery is closed for this date.';
          else note.textContent='Checking Recovery availability…';
          if(!recoveryOpen&&!maths)return;
          try{
            const recovery=await loadRecovery();
            if(current!==check||!row.isConnected)return;
            const live=store.getState();
            const review=maths&&recovery.mathsMistakeReviewLink(live,date,today);
            if(review){review.className='rpg-record-recover-live';maths.append(review);}
            if(!recoveryOpen)return;
            const eligible=recovery.recoveryTaskIdsForDate(live,date);
            for(const [taskId,item] of unfinished){
              if(!eligible.has(taskId)){
                if(!item.querySelector('a'))item.append(make('span','rpg-record-recover-live','No eligible saved Recovery plan'));
                continue;
              }
              const button=make('button','rpg-record-recover-live','Open Recovery');button.type='button';
              button.setAttribute('aria-label','Open Recovery for '+item.firstChild.textContent+' on '+date);
              button.addEventListener('click',()=>{
                if(!inWindow(london(Date.now()),date)||!recovery.recoveryTaskIdsForDate(store.getState(),date).has(taskId)){
                  note.textContent='This task is no longer eligible. Reopen the date to refresh.';return;
                }
                openNativeRecovery({date,taskId});
              });item.append(button);
            }
            note.textContent=eligible.size?'Recovery is available for the tasks marked above.':'No saved task is currently eligible for Recovery.';
          }catch{if(current===check&&recoveryOpen)note.textContent='Recovery availability could not be checked. Reopen this date to retry.';}
        });
      }
      list.append(row);
    }
    record.append(list);
    root.append(record);
  }
  // Read-only Star Map of recorded Weekly Boss results. Never fabricate a
  // week's stars or grant an award; the game's weeklyBoss engine stays authoritative.
  function openStarMap() {
    modalChrome('Star Map');
    gardenModal = 'star';
    const modal = make('section','rpg-record-modal-live rpg-star-modal-live');
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-label','Star Map · Weekly Boss progress');
    modal.append(make('h2',null,'Star Map'));
    modal.append(make('p','rpg-record-subtitle-live','Weekly Boss · your actual saved results'));
    const record = store.getState?.().weeklyBoss || {};
    const weeks = record.weeks && typeof record.weeks === 'object' ? record.weeks : {};
    const items = Object.entries(weeks)
      .filter(([week,result])=>week && result && typeof result==='object')
      .sort(([a],[b])=>String(b).localeCompare(String(a),undefined,{numeric:true}));
    const list = make('div','rpg-record-list-live rpg-star-list-live');
    if (!items.length) {
      list.append(make('p','rpg-star-empty-live',
        'No Weekly Boss results saved yet. Complete weekly challenges in Play to earn your stars.'));
    }
    for (const [week,result] of items.slice(0,20)) {
      const row = make('div','rpg-record-row-live ' + (result.passed ? 'done' : 'partial'));
      const descriptor = make('div','rpg-star-week-live');
      descriptor.append(make('strong',null,'Week ' + String(week)));
      const detail = [result.subject, result.missionId].filter(Boolean).map(String)[0];
      if (detail) descriptor.append(make('small',null,detail.slice(0,80)));
      const score = Number.isFinite(Number(result.bestScore)) && Number(result.attempts)>0
        ? ' · Best ' + Math.min(100,Math.max(0,Number(result.bestScore))) + '%' : '';
      const status = result.passed ? '★ Completed' : 'In progress';
      const outcome = make('span',null,status+score);
      row.append(descriptor,outcome);
      if (result.reward?.name) {
        row.append(make('small','rpg-star-reward-live','Reward: '+String(result.reward.name).slice(0,80)));
      }
      list.append(row);
    }
    modal.append(list);
    root.append(modal);
  }
  function nativePanel(kind) {
    if (kind === 'recovery') { openNativeRecovery(); return; }
    if (kind === 'record') { openThirtyDayRecord(); return; }
    if (kind === 'star') { openStarMap(); return; }
    // Show the real, existing React Home rather than imitating answer-credit UI.
    originalVisible = true;
    root.classList.add('show-native');
    document.documentElement.classList.remove('lux-rpg-live-active');
    root.replaceChildren();
    const back = make('button', 'rpg-return', '← Back to garden home');
    back.type = 'button';
    back.addEventListener('click', () => { originalVisible = false; repaint(); });
    root.append(back);
    queueMicrotask(() => {
      if (kind === 'recovery') {
        const panel = document.getElementById('lux-recovery-quests');
        if (panel) { panel.hidden = false; panel.open = true; panel.scrollIntoView({block:'center',behavior:'smooth'}); }
        else {
          back.insertAdjacentElement('afterend', make('p','rpg-native-hint','Recovery is still loading. Use the Recovery section on the original Home.'));
        }
      } else if (kind === 'record') {
        if (typeof window.__luxOpenDailyRecord === 'function') {
          window.__luxOpenDailyRecord();
          return;
        }
        const candidates = [...document.querySelectorAll('main button,main a')];
        const record = candidates.find(e => /30.day|daily.record|past.30|calendar/i.test(e.textContent.trim() + ' ' + (e.getAttribute('aria-label') || '')));
        if (record) record.click();
        else back.insertAdjacentElement('afterend',make('p','rpg-native-hint','Open your original 30-day record below. Historical records have not been changed.'));
      } else if (kind === 'backup') {
        const panel = document.getElementById('daily-save-panel');
        if(panel){
          panel.open=true;
          const section=document.getElementById('daily-recovery-options');
          if(section)section.open=true;
          panel.scrollIntoView({block:'center',behavior:'auto'});
          document.getElementById('daily-import-file-button')?.focus();
        } else {
          back.insertAdjacentElement('afterend',
            make('p','rpg-native-hint','Progress & backup is still loading. Open it from the original Home.'));
        }
      } else if (kind === 'settings') {
        const settings = [...document.querySelectorAll('main button,header button,aside button,nav button')].find(e => /^settings$/i.test((e.textContent || '').trim()) || /^settings$/i.test(e.getAttribute('aria-label') || ''));
        if (settings) settings.click();
        else back.insertAdjacentElement('afterend',make('p','rpg-native-hint','Use the settings controls on the original home page.'));
      } else if (kind === 'star') {
        back.insertAdjacentElement('afterend',make('p','rpg-native-hint','Use the original weekly Star Map on this page, if available. Its saved progress is not recreated by this design.'));
      }
    });
  }
  function stat(parent, label, value, unit, tip) {
    const line = make('div','rpg-stat'); line.title = tip;
    line.setAttribute('aria-label', `${label}: ${value} ${unit}. ${tip}`);
    line.append(make('span','rpg-stat-label',label),make('span','rpg-stat-unit',unit),make('strong','rpg-stat-value',value));
    parent.append(line);
  }
  function task(parent, row, icon) {
    // Isolate quest labels from native Home link/button decorators.
    const a = make('div',row.href ? 'rpg-task-live' : 'rpg-task-live rpg-task-unavailable');
    if (row.href) {
      a.setAttribute('role','link');
      a.tabIndex = 0;
      a.addEventListener('click', () => location.assign(row.href));
      a.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();location.assign(row.href);
        }
      });
    }
    if (row.done) a.classList.add('complete');
    const label = row.target === '' ? String(row.progress) : `${row.progress}/${row.target}`;
    a.setAttribute('aria-label',row.title+' · '+label);
    a.append(make('span','rpg-task-icon',row.done ? '✓' : icon),make('strong',null,row.title),make('em',null,label));
    parent.append(a);
  }
  function orb(parent, asset, title, label, action) {
    const btn = make('button','rpg-orb-live');btn.type = 'button';btn.addEventListener('click',action);
    const symbol = make('span','rpg-orb-face'); const pic = document.createElement('img');pic.alt='';pic.src=asset;symbol.append(pic);
    symbol.append(make('b','rpg-orb-badge',label));btn.append(symbol,make('span',null,title));parent.append(btn);
  }
  function render(state, historyDays, progress) {
    const scene = selectedRewardScene(state, rewardScenes);
    // Use the same equipped reward as Scholar and Garden, never a hardcoded scene.
    root.style.backgroundImage = 'url("' + scene.art + '")';
    root.style.backgroundPosition = scene.focus;
    root.dataset.equippedScene = scene.id;
    // Coordinate colour temperature with the actual reward art. No user settings
    // or owned backgrounds are changed; this affects sprite presentation only.
    const nightScenes = new Set(['chem-lab','sports-hall','boss-moon-garden','festival-scene-halloween','festival-scene-bonfire','festival-scene-new-year','festival-scene-mid-autumn']);
    const coldScenes = new Set(['bio-lab']);
    root.dataset.sceneMood = coldScenes.has(scene.id) ? 'cool' : nightScenes.has(scene.id) ? 'night' : 'warm';
    // Reuse already-decoded character sprites across store updates to prevent iPad flicker.
    const previousScholar = root.querySelector('img.rpg-scholar-live');
    // Preserve the Next Task control across unrelated Home state updates (iPad flicker).
    const previousContinue = root.querySelector('button.rpg-continue-live');
    const previousPet = root.querySelector('a.rpg-pet-live img');
    // Navigation is static. Keep the actual controls connected through
    // hydration, progress and pet repaints, including before pointerdown.
    const previousNav = root.querySelector(':scope > .rpg-nav-live');
    for(const child of Array.from(root.children))if(child!==previousNav)child.remove();
    const darken = make('div','rpg-shade-live');
    const world = make('section','rpg-world-live');
    const hud = make('div','rpg-hud-live'); // Not a native header: avoid lux-theme's automatic toolbar injection.
    const face = document.createElement('img'); face.alt=''; face.src='/art/scholar-avatar.jpg';
    const stats = make('div','rpg-hud-stats');
    const xp = number(state.xp);
    const metrics = scholarMetrics(state);
    const {level} = scholarLevelProgress(xp);
    stats.append(make('div','rpg-level',`Lv ${level}`));
    stat(stats,'MIND',metrics.mind,'XP','Study XP across all subjects');
    stat(stats,'BODY',metrics.body,'XP','Exercise XP');
    stat(stats,'SPARK',metrics.spark,'pts','Points earned in learning games');
    hud.append(face,stats);
    // Keep exactly one functional 30-day button in the stable Scholar HUD.
    const days = make('button','rpg-days-live');
    days.type = 'button';
    days.setAttribute('aria-label','Open your past 30-day study record');
    days.append(make('span','rpg-days-icon-live','▣'),make('span',null,'30 days'));
    days.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openThirtyDayRecord();});
    hud.append(days);
    world.append(hud);
    const sceneLink = make('a','rpg-scene-picker-live','Scene: ' + scene.name + ' · Change');
    sceneLink.href = '/scholar';
    sceneLink.setAttribute('aria-label', 'Change your equipped background reward in Scholar');
    world.append(sceneLink);
    // The original Companion reward picker belongs to the existing app.
    // Open that picker directly from the RPG Home, without sending the player
    // to the hidden legacy Home or duplicating reward goal save logic.
    const goalControl=make('button','rpg-goal-control-live','Reward goal');
    goalControl.type='button';
    goalControl.setAttribute('aria-label','Choose or change your companion reward goal');
    goalControl.addEventListener('click',()=>{
      const nativeChoose=document.querySelector('#chosen-reward-goal [data-choose]');
      if(nativeChoose) nativeChoose.click();
      else goalControl.textContent='Reward goal loading…';
    });
    world.append(goalControl);
    const importControl=make('button','rpg-import-control-live rpg-goal-control-live','Progress & backup');
    importControl.type='button';
    importControl.setAttribute('aria-label','Open progress & backup options');
    importControl.addEventListener('click',()=>nativePanel('backup'));
    world.append(importControl);
    // Rehome the original no-credit Pet personality greeting into the visible
    // RPG world. The old React Home greeting remains mounted but is hidden.
    const greet = make('button','rpg-greet-control-live','✧ Say hello');
    greet.type = 'button';
    greet.setAttribute('aria-label','Greet your Scholar and companion');
    const greeting = make('p','rpg-greeting-line-live');
    greeting.setAttribute('role','status');
    greeting.setAttribute('aria-live','polite');
    if (greetingMessage) { greeting.textContent = greetingMessage; greeting.classList.add('is-visible'); }
    greet.addEventListener('click', () => {
      // This is an explicit button/keyboard gesture, never autoplay.
      // iPad WebKit can transiently report document.hidden during PWA
      // restoration even while a user is interacting with the Home.
      if (!onHome()) return;
      greetingMessage = getHomePersonality(petState(),'',greetingCount++).message;
      greeting.textContent = greetingMessage;
      greeting.classList.add('is-visible');
    });
    world.append(greet,greeting);
    const cast = make('div','rpg-cast-live');
    // Transparent sprites need floor anchors, not flex alignment.
    // Offsets are presentation-only and keyed to the player's equipped reward.
    const floorPresets = {
      dusk:[49,63,8.5],classroom:[49,62,8],courtyard:[49,63,8],
      garden:[49,63,8],'library-hall':[49,63,9],
      'dusk-court':[49,63,8],'form-room':[49,63,8],
      conservatory:[49,63,8.5],fountain:[49,63,8],
      'chem-lab':[49,63,8],'bio-lab':[49,63,8],
      'phys-lab':[50,63,8],'sports-hall':[50,63,8],
      'herb-walk':[49,63,8],'boss-moon-garden':[49,63,8],
      'boss-grand-library':[50,63,8.5],'boss-observatory':[50,63,8]
    };
    const [scholarX, petX, floor] = floorPresets[scene.id] || floorPresets.dusk;
    cast.style.setProperty('--rpg-scholar-x', scholarX + '%');
    cast.style.setProperty('--rpg-pet-x', petX + '%');
    cast.style.setProperty('--rpg-ground', floor + '%');
    cast.dataset.sceneGround = scene.id;
    // Only the transparent Moss sprite has padding below the feet; use a
    // tiny optical adjustment without moving its actual floor anchor.
    cast.dataset.petSprite = safeImage(petState().species || 'moss-hornling','moss-hornling');
    const scholar = previousScholar || document.createElement('img');
    scholar.className='rpg-scholar-live';scholar.alt='Scholar';
    const outfit = safeImage(state.equippedOutfit || 'day','day');
    // If an old equipped outfit has no live sprite (or iPad kept a stale
    // image response), recover to the approved Scholar artwork, never hide her.
    const defaultScholarArt = '/art/home-rpg/scholar-clean.png?v=20261019-ipad-return1';
    scholar.alt = 'Scholar character';
    scholar.loading = 'eager';
    scholar.decoding = 'sync';
    if (!scholar.dataset.errorHandlerInstalled) {
      scholar.dataset.errorHandlerInstalled = '1';
      scholar.addEventListener('load', () => { scholar.style.visibility = 'visible'; });
      scholar.addEventListener('error', () => {
        if (scholar.dataset.fallbackArt) return;
        scholar.dataset.fallbackArt = 'true';
        if (scholar.getAttribute('src') !== defaultScholarArt) scholar.src = defaultScholarArt;
      });
    }
    const desiredScholarArt = outfit === 'day' ? defaultScholarArt : (wardrobeOutfits.find(item => item.id === outfit)?.art || defaultScholarArt);
    if (scholar.getAttribute('data-outfit-source') !== desiredScholarArt) {
      delete scholar.dataset.fallbackArt;
      scholar.dataset.outfitSource = desiredScholarArt;
      scholar.style.visibility = 'visible';
      scholar.src = desiredScholarArt;
      if (scholar.complete && scholar.naturalWidth > 0) scholar.style.visibility = 'visible';
    }
    const pet = petState();
    const species = safeImage(pet.species || 'moss-hornling','moss-hornling');
    const petLink = make('a','rpg-pet-live');petLink.href='/pet/'; petLink.setAttribute('aria-label','Open companion');
    const creature = previousPet || document.createElement('img');creature.alt='Companion';
    const stage = Number(pet.petLevels?.[species] || pet.highestStage) || 1;
    const desiredPetArt = petArtUrl(species, stage);
    if (creature.getAttribute('src') !== desiredPetArt) creature.src = desiredPetArt;
    petLink.append(creature);cast.append(scholar,petLink);world.append(cast);

    const rail = make('aside','rpg-rail-live');
    const panel = make('section','rpg-quests-live'); panel.setAttribute('aria-label',"Today's quests");
    panel.append(make('p','rpg-kicker-live',`RAISE YOUR SCHOLAR · ${progress.ready ? progress.count : '–'}/${progress.total || 10}`));
    panel.append(make('h1',null,"Today's quests"));
    if (progress.ready) {
      for (const row of progress.rows) {
        task(panel,row,/vocab/i.test(row.title) ? '⚑' : '▣');
        panel.lastElementChild.setAttribute('data-daily-quest','true');
        panel.lastElementChild.dataset.dailyQuestId=row.id;
      }
    } else {
      panel.append(make('p','rpg-loading-live',"Waiting for today's Daily Tasks…"));
      const link = make('a','rpg-open-study-live','Open Study →');link.href='/study';panel.append(link);
    }
    if (progress.ready && progress.next?.href) {
      const next = progress.next;
      const action = previousContinue || make('button','rpg-continue-live');
      action.type = 'button';
      const actionLabel = next.kind === 'resume' ? 'Resume saved question →' :
        next.kind === 'complete' ? 'Visit garden →' : 'Continue next task →';
      const actionDescription = next.title+' · '+next.subtitle;
      if (action.getAttribute('aria-label') !== actionDescription)
        action.setAttribute('aria-label',actionDescription);
      if (action.querySelector('strong')?.textContent !== actionLabel ||
          action.querySelector('span')?.textContent !== next.subtitle) {
        action.replaceChildren(make('strong',null,actionLabel),make('span',null,next.subtitle));
      }
      // Replace the handler rather than accumulating one per Home redraw.
      action.onclick = () => location.assign(next.href);
      panel.append(action);
    }
    // Limit notices to the actual November assessment dates. The independent
    // Assessment destination remains on the rail even after the cards expire.
    if(state.today>='2026-11-16' && state.today<'2026-11-23'){
      panel.append(make('p','rpg-kicker-live','SCHOOL'));
      if(state.today==='2026-11-16'){
        task(panel,{title:'Chemistry · Assessment 2 school mock',progress:'16 Nov · 20 min',target:'',href:'/study/chemistry/exam-revision/mock/'},'▣');
      }
      task(panel,{title:'Biology · cell structure assessment',progress:'w/c 16 Nov',target:'',href:'/assessment/?tab=tracker'},'▣');
    }
    // Read-only progress dots live outside the scrollable quest list, fixed to the rail.
    const timeline=make('div','rpg-days-timeline-live');
    timeline.append(make('span','rpg-timeline-label-live','Last 30 days'));
    const dots=make('span','rpg-dots-live');
    for(const {date,status} of [...historyDays].reverse()){
      const dot=make('i',status);dot.title=date+' · '+historyLabels[status];dots.append(dot);
    }
    timeline.append(dots);
    const orbs=make('div','rpg-orbs-live');
    // Avoid displaying an invented 0/4 or borrowing an old week's score.
    const starLabel='View'; // Native Star Map owns the current weekly progress.
    orb(orbs,'/art/home-rpg/shield-starmap.png','Star map',starLabel,()=>nativePanel('star'));
    orb(orbs,'/art/home-rpg/shield-cardigan.png','Cardigan','Next',()=>location.assign('/scholar'));
    // The native engine alone decides eligibility, including never-opened days.
    orb(orbs,'/art/home-rpg/shield-recovery.png','Recovery','Review',()=>nativePanel('recovery'));
    orbs.lastElementChild?.setAttribute('data-lux-open-recovery','1');
    rail.append(panel,timeline,orbs);

    if(previousNav){
      // Insert the changing scene before the stable nav without moving it.
      root.insertBefore(darken,previousNav);
      root.insertBefore(world,previousNav);
      root.insertBefore(rail,previousNav);
    }else{
      const nav=make('div','rpg-nav-live');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Home navigation');
      for(const [label,href] of [['Home','/'],['Study','/study'],['Play','/play'],['Garden','/garden'],['Pet','/pet/'],['Assessment','/assessment/'],['Recovery',null],['Settings','/scholar/?open=settings'],['Scholar','/scholar']]) {
        const item = href ? make('a',label==='Home'?'on':'',label) : make('button',null,label);
        if (href) item.href = href;
        else {item.type='button';if(label==='Recovery')item.dataset.luxOpenRecovery='1';item.addEventListener('click',()=>nativePanel(label === 'Settings' ? 'settings' : 'recovery'));}
        nav.append(item);
      }
      root.append(darken,world,rail,nav);
    }
  }
  // WebKit can paint a waiting panel before day hydration and never deliver
  // another usable frame. Only watch an actual waiting panel. No storage writes,
  // no re-issuance, no ongoing work after cards appear or the user leaves Home.
  let waitingTimer=0,waitingChecks=0;
  function watchWaitingPanel(){
    if(waitingTimer||waitingChecks>=24||!onHome()||!root.isConnected||
       !root.querySelector('.rpg-loading-live'))return;
    waitingTimer=setTimeout(()=>{
      waitingTimer=0;
      if(!onHome()||!root.isConnected||document.visibilityState==='hidden'||
         !root.querySelector('.rpg-loading-live'))return;
      waitingChecks++;
      const now=store.getState?.();
      if(now?.today===localDay()&&[10,11].includes(now.daily?.length)){
        lastRenderSignature='';
        if(scheduled){cancelAnimationFrame(pendingPaint);scheduled=false;}
        try{repaint()}catch(e){console.warn('Home task view not ready',e?.name)}
      }
      watchWaitingPanel();
    },waitingChecks<4?125:750);
  }
  function repaint(){
    scheduled = false;
    // The live module binding can still be undefined during a cold WebKit
    // import. Do not expose interactive Home before the listener is attached.
    if(!subscribeWhenReady())return;
    watchWaitingPanel();
    // Pages restored from iPad WebKit back-forward cache may miss the ready event.
    ready = ready || !!window.__luxAppReady;
    if (!onHome() || !ready) {
      if (!onHome()) { originalVisible = false; greetingMessage = ''; closeGardenModal(); }
      root.remove();document.documentElement.classList.remove('lux-rpg-live-active');return;
    }
    // Wait for saved wardrobe state before showing the Home character.
    if (store.persist?.hasHydrated && !store.persist.hasHydrated()) return;
    if (gardenModal || recoveryPress || recoveryTouch) return; // Preserve an open dialog or a real Recovery gesture.
    if (originalVisible) return;
    const state = store.getState?.() || {};
    const historyDays=recentHistory(state);
    const pet = petState();
    const progressView = modelFor(state);
    const signature = JSON.stringify({
      // Only visible Home values should trigger a full rebuild. Avoid flicker
      // from store writes that do not change the visible quest or CTA.
      visibleQuests: {ready: progressView.ready, count: progressView.count,
        total: progressView.total, rows: progressView.rows,
        next: progressView.next},
      outfit: state.equippedOutfit, scene: state.equippedScene,
      xp: state.xp, level: state.level, scholarLevel: state.scholarLevel,
      metrics: scholarMetrics(state),
      // Avoid repainting the entire Home, including the Continue button, for
      // unrelated in-progress answer/log writes. Official task totals, XP,
      // daily history and recovery state still trigger a visual refresh.
      today: state.today, record:historyDays.map(day=>day.status),
      // Today's progress is already represented by visibleQuests.
      petSpecies: pet.species,
      petLevels: pet.petLevels, petStage: pet.highestStage,
      greetingMessage, greetingCount
    });
    const returnDate=recoveryHomeDate(location.search);
    if (!returnDate && root.isConnected && signature === lastRenderSignature &&
        document.documentElement.classList.contains('lux-rpg-live-active')) {
      const img=root.querySelector('img.rpg-scholar-live');
      if(img?.complete && img.naturalWidth>0) img.style.visibility='visible';
      if(img && (!img.complete || img.naturalWidth>0))return;
    }
    // Replacing the touched DOM during a Safari swipe cancels native
    // scrolling. Wait until the touch and momentum have settled; keep the
    // actual scroll offset through a genuine progress/HUD repaint.
    const oldPanel=root.querySelector('.rpg-quests-live');
    if(oldPanel&&(questTouch||(performance.now()>=questScrollAt&&performance.now()-questScrollAt<250))){
      clearTimeout(questPaintTimer);questPaintTimer=setTimeout(schedule,300);
      return;
    }
    const previousTop=oldPanel?.scrollTop||0;
    render(state,historyDays,progressView);
    const nextPanel=root.querySelector('.rpg-quests-live');
    if(nextPanel)nextPanel.scrollTop=previousTop;
    lastRenderSignature = signature;
    if (!root.isConnected) document.body.append(root);
    document.documentElement.classList.add('lux-rpg-live-active');
    root.classList.remove('show-native');
    if(progressView.ready){clearTimeout(waitingTimer);waitingTimer=0;waitingChecks=0}
    else watchWaitingPanel();
    if(returnDate){
      const url=new URL(location.href);
      url.searchParams.delete('recoveryDate');
      history.replaceState(history.state,'',url);
      openNativeRecovery({date:returnDate});
    }
  }
  function schedule(){
    if (scheduled) return;
    scheduled = true;
    // Coalesce hydration and bursty startup changes into one animation frame.
    pendingPaint = requestAnimationFrame(repaint);
  }
  for(const key of ['pushState','replaceState']) {
    const previous=history[key];
    history[key]=function(){const val=previous.apply(this,arguments);schedule();return val;};
  }
  window.addEventListener('popstate',()=>{originalVisible=false;closeGardenModal();schedule();});
  window.addEventListener('keydown',event=>{
    if (event.key==='Escape' && gardenModal) { event.preventDefault();closeGardenModal(); }
  });
  window.addEventListener('lux:app-ready',()=>{ready=true;schedule();});
  window.addEventListener('pageshow',event=>{
    if(scheduled){cancelAnimationFrame(pendingPaint);scheduled=false;}
    if(onHome()&&event.persisted){lastRenderSignature='';}
    schedule();
  });
  window.addEventListener('storage',schedule);
  window.addEventListener('scholar:pet-changed',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')schedule();});
  window.LuxPracticeDrafts?.ready().then(schedule);
  // A dropped WebKit frame must not swallow the next visible progress change.
  // Coalesce the synchronous store batch; retain the gesture and modal gates.
  let progressQueued=false;
  function repaintBalance(){
    if(!onHome())return;
    lastRenderSignature='';
    // A UI failure must not propagate into a durable store writer.
    try{repaint()}catch(error){console.warn('Home refresh deferred',error?.name);schedule()}
  }
  function visibleProgressChanged(next,previous){
    // Do not let an earlier coalesced hydration callback consume a new XP
    // transition. Keep the same navigation element and all gesture gates.
    if(previous&&next&&next.xp!==previous.xp&&onHome()&&root.isConnected){
      const codec=window.__luxPrimaryProgressCodec;
      if(codec?.projecting?.())codec.afterAward(repaintBalance);
      else repaintBalance();
      return;
    }
    if(!onHome()||!previous||!next||(
       next.xp===previous.xp&&next.daily===previous.daily&&next.today===previous.today&&
       next.dailyLog===previous.dailyLog))return schedule();
    if(progressQueued)return;
    progressQueued=true;
    queueMicrotask(()=>{
      progressQueued=false;
      // Visibility can lag an interactive page during WebKit restoration.
      // Never consume an earned update without passing it to repaint().
      if(!onHome())return;
      if(scheduled){cancelAnimationFrame(pendingPaint);scheduled=false;}
      repaint();
    });
  }
  function subscribeWhenReady(){
    if(subscribed)return true;
    if(!store?.subscribe||!store?.getState)return false;
    store.subscribe(visibleProgressChanged);
    subscribed=true;
    store.persist?.onFinishHydration?.(() => { lastRenderSignature = ''; schedule(); });
    return true;
  }
  // The existing app-ready/pageshow callbacks also schedule a fresh check.
  subscribeWhenReady();
  schedule();
}
