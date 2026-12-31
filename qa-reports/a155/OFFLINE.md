# Offline follow-up | a155 held, no publication
Exact 7003d69e90a5cc3097fe7ab2fbaf3136b7c99a32 staged locally. All 1,838 files and manifest digest 0246c5383b7d4f8235c1ee6c1cc61b5ef579449424fccc10a0c3467a433b9ae6 matched. Synthetic fresh browser contexts only. No code or data changes to production. Manual desktop Recovery and physical iPad Safari/Home Screen WAIVED BY PARENT — NOT TESTED.

Playwright 1.56.1, WebKit and Chromium, 820×1180 touch, standalone flag, same-origin local HTTP and public max-age 600 (a153 live French HTML also max-age 600). Warm minimal static document and app routes. Compare emulated offline and a server that terminates incoming connections before responding. No request routing to mock an offline success. Readiness requires a real card for /study/french/practise/?year=8&mode=quick&topic=fr-y8-s01-quick-rules, 11 tasks for Home or paragraph for plain control.

1. New-tab failure precedes JavaScript. WebKit failed the HTML request itself for warmed French, Home AND a static paragraph under both conditions. With the server disconnected the browser actually requested French HTML. Same-tab paragraph navigation after leaving the control worked. This is not specific to the French question, marking or saving.
2. A separate same-tab limitation: Home can render but French HTML 200 is insufficient. WebKit could not fetch /content/catalog.json in both scenarios. assets/index-BLVOhKhN.core.js:302 buildSchoolCatalogue → 267 readSchoolJSON → 184 schoolContentFetch. Additional probes default/force-cache with and without keepalive failed offline. After reconnection all four read 283 topics; the existing Retry missing resources path (line 231) was available and a question rendered again. No evidence that changing keepalive or extending timeouts would fix it.
3. Already loaded French typed practice: both engines submitted synthetic input offline, enabled next, moved from question 0309 to 0282. Online reopening retained 0282 and exactly one matching first-question history row in each engine. No assertion about every offline mode or device. Reload of the currently displayed French URL failed offline in both engines; the router also normalizes the trailing slash, so this is not a same-cache-key guarantee.
4. Recommendation: retain current online-first behavior, reconnect before opening a new route. Do not reload an unverified answer. No application patch: a same-page fallback cannot intercept a missing top-level document. Reliable offline startup would need a separately scoped version-safe cache and update/rollback tests. No service worker added, no storage clearing, no academic changes. 

|Engine|Network|Navigation|Route|HTTP|Ready|Server requests during check*|
|---|---|---|---|---|---|---:|
|webkit|emulate|warm|plain|200|true|1|
|webkit|emulate|new-tab|plain|none|false|0|
|webkit|emulate|same-tab|plain|200|true|0|
|webkit|emulate|warm|home|200|true|201|
|webkit|emulate|warm|French|200|true|82|
|webkit|emulate|primed|French|200|true|230|
|webkit|emulate|same-tab|home|200|true|0|
|webkit|emulate|new-tab|French|none|false|0|
|webkit|emulate|same-tab|French|200|false|0|
|webkit|emulate|new-tab|home|none|false|0|
|webkit|emulate|reload|French|none|false|0|
|webkit|emulate|online-again|French|200|true|232|
|webkit|disconnect|warm|plain|200|true|1|
|webkit|disconnect|new-tab|plain|none|false|2|
|webkit|disconnect|same-tab|plain|200|true|0|
|webkit|disconnect|warm|home|200|true|201|
|webkit|disconnect|warm|French|200|true|82|
|webkit|disconnect|primed|French|200|true|230|
|webkit|disconnect|same-tab|home|200|true|7|
|webkit|disconnect|new-tab|French|none|false|1|
|webkit|disconnect|same-tab|French|200|false|5|
|webkit|disconnect|new-tab|home|none|false|1|
|webkit|disconnect|reload|French|none|false|1|
|webkit|disconnect|online-again|French|200|true|233|
|chromium|emulate|warm|plain|200|true|1|
|chromium|emulate|new-tab|plain|200|true|0|
|chromium|emulate|same-tab|plain|200|true|0|
|chromium|emulate|warm|home|200|true|207|
|chromium|emulate|warm|French|200|true|73|
|chromium|emulate|primed|French|200|true|0|
|chromium|emulate|same-tab|home|200|true|0|
|chromium|emulate|new-tab|French|200|true|0|
|chromium|emulate|same-tab|French|200|true|0|
|chromium|emulate|new-tab|home|200|true|0|
|chromium|emulate|reload|French|none|false|0|
|chromium|emulate|online-again|French|200|true|0|
|chromium|disconnect|warm|plain|200|true|1|
|chromium|disconnect|new-tab|plain|200|true|0|
|chromium|disconnect|same-tab|plain|200|true|0|
|chromium|disconnect|warm|home|200|true|207|
|chromium|disconnect|warm|French|200|true|73|
|chromium|disconnect|primed|French|200|true|0|
|chromium|disconnect|same-tab|home|200|true|0|
|chromium|disconnect|new-tab|French|200|true|7|
|chromium|disconnect|same-tab|French|200|true|0|
|chromium|disconnect|new-tab|home|200|true|0|
|chromium|disconnect|reload|French|none|false|1|
|chromium|disconnect|online-again|French|200|true|0|

*Includes background requests by other tabs. 200 means a document response, not necessarily a network round trip.