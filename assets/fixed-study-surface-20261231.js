// Stable frame for both sides of a dated question. Never leave a fake
// data-question-id in feedback: the progress and input observers use it.
// The original theme styles inputs only when [data-question-id] exists.
// Override its 62px field minimum inside this component, not in legacy quizzes.
const theme=`
html:root:has(body main .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable)) #lux-voice-cheer-toggle:disabled{
 display:none!important;
}
html:root:has(body .paper-wash main .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable)) body .paper-wash.min-h-dvh {
 background:linear-gradient(90deg,rgba(2,13,31,.23),rgba(5,15,34,.10) 45%,rgba(2,12,29,.17)),url('/assets/gloria-practice-night-academy-20261024.png') center/cover no-repeat #081a2d!important;
 min-height:100dvh!important;
}
html:root:has(body .paper-wash main .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable)) body .paper-wash.min-h-dvh>main{
 box-sizing:border-box!important;max-width:100%!important;width:100%!important;margin:0 auto!important;
 padding:clamp(12px,2vw,26px) clamp(12px,3vw,32px) calc(108px + env(safe-area-inset-bottom))!important;
}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable){
 box-sizing:border-box!important;width:100%!important;max-width:52rem!important;margin:0 auto!important;
 padding:clamp(16px,3vw,32px)!important;background:#fffbf1!important;color:#14283b!important;
 border:1px solid #d5bc85!important;border-radius:20px!important;box-shadow:0 10px 36px #04142340;
 display:flex!important;flex-direction:column!important;gap:16px!important;
 overflow-wrap:anywhere;line-height:1.5;font-size:17px;text-align:left;
}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) *{min-width:0;box-sizing:border-box;max-width:100%}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable)>*{margin:0!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :is(h1,h2,p,label,span){color:inherit!important;text-shadow:none!important;line-height:1.48!important;letter-spacing:normal!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) h1{font:600 18px/1.4 system-ui!important;color:#705127!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) h2{font:600 clamp(21px,2vw,25px)/1.35 Georgia,serif!important;white-space:pre-wrap!important;margin:4px 0!important;color:#122940!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :is(p,label,span){font-size:17px!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable)>div:first-of-type{padding-bottom:12px;border-bottom:1px solid #dacba9}
html:root body .paper-wash main .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id][data-question-id]{display:flex!important;flex-direction:column!important;gap:12px!important;padding:0!important;background:none!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id]>*{margin:0!important;width:100%!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] form{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important;padding:0!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] form:has([data-physics-field]){grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] label{display:grid;gap:4px;padding:0;margin:0;align-content:start;font-weight:600}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-question-id][data-slot-id] form label :is(input[data-physics-field],textarea){
 background:#fff!important;color:#14283b!important;-webkit-text-fill-color:#14283b!important;
 font:400 18px/1.35 system-ui!important;width:100%!important;min-height:46px!important;caret-color:#14283b!important;padding:9px 12px!important;
 border:1px solid #718395!important;border-radius:9px!important;box-shadow:none!important
}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] form input[data-physics-field]{height:46px!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] form textarea{min-height:90px!important;resize:vertical}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :is(button,a){box-sizing:border-box!important;display:inline-flex;align-items:center;justify-content:center;
 min-height:46px!important;padding:10px 18px!important;border:1px solid #38536c!important;border-radius:11px!important;
 background:#183a53!important;color:white!important;-webkit-text-fill-color:white!important;
 text-decoration:none;font:600 16px/1.35 system-ui!important;white-space:normal!important;align-self:start;touch-action:manipulation}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [data-slot-id] form button[type=submit]{grid-column:1/-1;justify-self:start;width:auto!important;margin:4px 0 0!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :is(a,.sg-keyboard){background:#f3ebd9!important;color:#15334c!important;-webkit-text-fill-color:#15334c!important;border:1px solid #c4b394!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) .sg-keyboard{grid-column:1/-1;justify-self:start;font-size:15px!important;padding:7px 14px!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [role=alert]{color:#922f20!important}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) [role=status]{font-weight:650}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) .sg-scheme{white-space:pre-wrap;line-height:1.65!important;border-left:4px solid #b68135;background:#f5ecd8;padding:14px 16px;border-radius:5px 12px 12px 5px}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) .sg-scheme strong{display:block;color:#6e4715;margin-bottom:4px}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) img{display:block;max-width:100%;height:auto;object-fit:contain}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :focus-visible{outline:3px solid #19799c!important;outline-offset:3px}
html body .sg-fixed:is(.approved-slot-view,.pinned-recovery-readable) :disabled{opacity:.72!important}
`;
export function fixedSurface(jsx,classes,children){
 return jsx.jsxs('section',{className:classes+' sg-fixed',children:[jsx.jsx('style',{children:theme}),...children]});
}
export function scheme(jsx,label,text){
 return jsx.jsxs('p',{className:'sg-scheme',children:[jsx.jsx('strong',{children:label+': '}),text]});
}
export function topicLine(q){
 if(!q)return '';
 const label=q.subject==='physics'?'Physics':'';
 return [label,q.workbookRef,q.workbookTopic].filter(Boolean).join(' · ');
}
