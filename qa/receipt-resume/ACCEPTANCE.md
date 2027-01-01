# Scholar’s Garden｜a168 隔離驗收 • 2027-01-01

**只供隔離測試，不可切換學生。** [候選 8edc8ec6e499cb90c55ce10faabf538f750c2fc6](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/8edc8ec6e499cb90c55ce10faabf538f750c2fc6)；封存版 fe3152572766e6b4c32346112cf45b1f66625c7a；回退 480e26a2c72bfc5c261532b682f2b34f5b86cb1c。候選同封存版沿用 a168 顯示代號，以 SHA 區分。舊工作目錄未能取回，修復依據 GitHub 封存版及原驗收包重建。未部署，未改舊 App、題庫、真學生紀錄或 Emergency RAW。

## 兩個實際故障

1. 原先第一個入帳標記只含識別碼。若寫完標記便中斷，未必有足夠資料重播。現在第一次寫入已含完整前後狀態及獎勵意圖，仍核對世代、前像及入帳證明。WebKit 測試保留鎖物件並要求故障確實命中。見 [跨日](rollover.jsonl) 和 [五個中斷點](linked-stops.txt)。
2. 法文補做最後一題已存，主進度未寫。兩個引擎重開均有 30 筆不同正確作答，原日卻是 0/30。原先首頁會重讀作答，但沒用詞彙補做計分規則重建完成狀態。現在只對有作答證據、期限內、未完成的原日語言任務載入指定題目，重新使用原本計分器。法文、拉丁文雙引擎都復原為 30/30；今日進度不變，沒有補發 XP 或 MP。[修正前](recovery-before.txt) · [修正後](recovery-after.txt)

## R1–R10

PASS 只涵蓋該列實測。FAIL 表示有具體反例。NOT TESTED 指整套要求仍缺驗證，不等於已測部分失敗。沒有重跑已封存學術審查或把之前的 CI 當作新版本結果。

|項目|實測|尚未驗收或限制|
|---|---|---|
|R1 同時寫入|PASS：既有 32 次同 ID 競爭／引擎；本次兩頁重試同一獎勵只入一次|FAIL：a157 與新庫共用可寫區的舊版 Latin。禁止這種部署，未重試|
|R2 交易互相阻塞|PASS：封存版持有無關交易 9.7 秒，兩科仍能保存|佔用首答庫仍須等待或明確拒絕；完整故障耗時分佈 NOT TESTED|
|R3 中斷、重開、跨日|PASS：鎖前、首次標記後，各引擎都保留第一次作答 ID，原日 1、翌日 0、4 XP 一次|所有通道同時無法寫入時的突然斷電 NOT TESTED|
|R4 獨立網址|PASS：模擬 a157 正常匯出，從實際本機導入畫面接收，核對 3,002 筆、學習資料及 9,100 XP／67 MP。舊版離線增加 4 XP，再提交新匯出檔，新版保持 9,100，兩頁及重開均隔離|不能遙距停用離線舊 App。未收到更新檔不能偵測。實機切換 NOT TESTED。[核對](cutover.txt) · [學習紀錄](learning.txt) · [家長程序](PARENT.md)|
|R5 入帳一次|PASS：模擬獎勵在標記、主檔、安全副本、錢包、最後確認五處中斷，雙頁重試仍為 10,020 XP／52 MP 和五個新解鎖；還原途中斷後重試 42 MP 不變。法文 UI Finish 30 筆及一筆結算|模擬獎勵不是學生真實獲得資格。每種實際永久獎勵與還原交叉排列 NOT TESTED。[還原](wallet.txt) · [Finish](finish.txt)|
|R6 回退|PASS：未完成入帳由 a163 恢復，再回 a168，首答、4 XP、錢包及獎章一致|只驗證程式回退。不可回到 a157 寫入，不可在未完成還原時切換。[紀錄](rollback.txt)|
|R7 大量歷史|PASS：原有 20,001 筆回退證據；本次 3,000 筆後連做 Maths Daily 及 Recovery 各 10 題，重開 3,020 個 ID，兩題錯答仍在|所有封存批次逐批斷電 NOT TESTED。[數學](math-pair.txt)|
|R8 已判分位置|PASS：法文及拉丁文錯答後連拒三次前進寫入，重開再前進，原錯答 ID、XP、錢包不變|[雙引擎紀錄](wrong.txt)。另測兩科各 30 題首題故意答錯，Save & continue Daily 後補回原題，重開 31 個 ID、30/30、保留原錯答，兩引擎相符。[改正輪次](correct.txt)。初版測試選擇器漏了 Save & continue Daily，四次因找不到按鈕退出，補回後才列入結果。|
|R9 全流程|PASS：封存版每引擎 11 Daily 及 11 Recovery；新增原日期語言中斷、數學連做及法文 Finish|並非最終 SHA 上重新跑完整 22 條；所有年份及 72 小時各排列 NOT TESTED|
|R10 耗時|PASS：下列配對正常連答均在 2 秒提交、1 秒下一題內；沒有證據顯示整體快過 a157|獨立的持久確認至顯示分段、實機 Safari 及主畫面 PWA NOT TESTED|

## 3,000 筆歷史，同日同題序（毫秒）

每組 30 次提交、29 次下一題、1 次 Finish。中位／P95／最大；Finish 單次。最終配對 120/120 位置相同，雙版本各 4 輪重開都為 3,030 筆；手動 Retry 0，最終配對失敗 0。早期測試工具有 8 輪失敗，另列於[測試限制](bench-notes.md)。量測於 c62132a，之後只新增有補做證據的原日期重核邏輯及驗收檔；並非實體 iPad 或最終 SHA 獨佔效能測試。

|引擎／科目|a157 提交|修正版提交|修正版下一題|修正版 Finish|
|---|---:|---:|---:|---:|
|Chromium 法文|95.5/169/242|135/307/314|62/110/162|138|
|Chromium 拉丁文|139.5/215/301|148.5/224/345|68/119/122|109|
|WebKit 法文|97.5/224/372|328/621/804|113/211/301|399|
|WebKit 拉丁文|89/230/244|303/429/570|103/184/320|513|

[全部統計](summary.csv) · [逐題紀錄](measurements.csv)。保留首答及餘額驗證，重用同一操作中已解析的狀態，未下調驗證標準。模擬 WebKit 曾於重開時在 Star Map 畫廊 refresh 讀取尚未就緒的 store；紀錄已保留，該輪學習資料及回退核對均正常。沒有改動畫廊。

## GitHub Actions：8/8，13/13 jobs PASS

2027-01-01 11:00 UTC 核對。同一個候選 SHA 8edc8ec6e499cb90c55ce10faabf538f750c2fc6；分支 qa/receipt-resume-20270101。為觸發原有測試只加入精確分支名稱，沒有刪減測試。後續證據分支 qa/receipt-evidence-20270101 只加測試和文件，不改候選。

- [Daily critical regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006257)：3 jobs PASS
- [iPad Finish button and Daily receipt timeout QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006323)：1 jobs PASS
- [Daily quiz-to-Home receipt regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006267)：1 jobs PASS
- [Daily progress regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006252)：1 jobs PASS
- [Daily tasks and progress reliability](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006237)：1 jobs PASS
- [Recovery and Daily Record regression checks](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006241)：3 jobs PASS
- [Higher Maths Daily credit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006264)：1 jobs PASS
- [Recovery dates and compact backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53128006239)：2 jobs PASS

**決定：隔離候選保留；不部署、不切換。** 沒有實體 iPad 驗收。舊離線 App 仍能寫入自己的儲存區，必須另行核實所有裝置的最後資料。不可當成自動同步。
