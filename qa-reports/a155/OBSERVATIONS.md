# Local synthetic evidence

20k roundtrip and general assessments used the first cut (unchanged transfer and assessment code). Mixed grammar used final source locally. Manual, cached and opfinal use final manifest. No device or student profile.

### round

```
export bytes, elapsed 3575726 11566
restore time 914
ROUNDTRIP chromium 20001 19001 [ 9100, 67, 90, 'x² + 2', 1, false ] true
export bytes, elapsed 3575726 14974
restore time 1233
ROUNDTRIP webkit 20001 19001 [ 9100, 67, 90, 'x² + 2', 1, false ] true
```

### assesslog

```
Chromium ASSESSMENT_PAPERS_BROWSER_QA_PASS {"papers":13,"checkedFirstFive":65,"draftsSaved":13,"viewport":"iPad landscape"}
iPad WebKit ASSESSMENT_PAPERS_BROWSER_QA_PASS {"papers":13,"checkedFirstFive":65,"draftsSaved":13,"viewport":"iPad landscape"}
```

### manlog

```
chromium manual review reopen next ok
STUDY_PASS chromium notes, Workbook, Mock, 820 and 1194px, touch drawing and storage
webkit manual review reopen next ok
STUDY_PASS webkit notes, Workbook, Mock, 820 and 1194px, touch drawing and storage
ASSESSMENT_RESULTS_CONTRAST_PASS {"engine":"Chromium","viewport":{"width":1024,"height":768},"lightCard":"rgb(255, 254, 250)","primaryContrast":10.88,"statusContrast":8.43,"feedbackContrast":12.55}
ASSESSMENT_RESULTS_CONTRAST_PASS {"engine":"Chromium","viewport":{"width":834,"height":1112},"lightCard":"rgb(255, 254, 250)","primaryContrast":10.88,"statusContrast":8.43,"feedbackContrast":12.55}
ASSESSMENT_RESULTS_CONTRAST_PASS {"engine":"iPad WebKit","viewport":{"width":1024,"height":768},"lightCard":"rgb(255, 254, 250)","primaryContrast":10.88,"statusContrast":8.43,"feedbackContrast":12.55}
ASSESSMENT_RESULTS_CONTRAST_PASS {"engine":"iPad WebKit","viewport":{"width":834,"height":1112},"lightCard":"rgb(255, 254, 250)","primaryContrast":10.88,"statusContrast":8.43,"feedbackContrast":12.55}
```

### langs

```
LANGUAGES_UI_RECOVERY_PASS chromium {"originalLatin":5,"originalFrench":2,"recoveredFrench":3,"extras":0,"reopened":true}
LANGUAGES_UI_RECOVERY_PASS webkit {"originalLatin":5,"originalFrench":2,"recoveredFrench":3,"extras":0,"reopened":true}
LANGUAGES_HOME_PASS chromium {"subject":"latin","target":5,"generatedByHome":true}
LANGUAGES_HOME_PASS chromium {"subject":"french","target":5,"generatedByHome":true}
LANGUAGES_HOME_PASS webkit {"subject":"latin","target":5,"generatedByHome":true}
LANGUAGES_HOME_PASS webkit {"subject":"french","target":5,"generatedByHome":true}
```

### cached

```
chromium 0 1833 [ 210, 0, 11058215, true ]
chromium 1 581 [ 203, 199, 0, true ]
chromium hit [ 210, 52, true, true ]
chromium back/forward ok
chromium cached Home ok
chromium cached route ok
chromium online ok
webkit 0 5504 [ 216, 0, 11227378, true ]
webkit 1 936 [ 194, 0, 7555, true ]
webkit hit [ 210, 52, true, true ]
webkit back/forward ok
webkit cached Home ok
webkit cached route failed page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://
webkit online ok
```

### opfinal

```
round 0 [ 82, 57 ]
round 1 [ 111, 60 ]
round 2 [ 107, 56 ]
round 3 [ 99, 48 ]
round 4 [ 72, 62 ]
round 5 [ 101, 43 ]
round 6 [ 69, 44 ]
round 7 [ 77, 56 ]
round 8 [ 70, 66 ]
round 9 [ 83, 60 ]
completed 678 [[82,57],[111,60],[107,56],[99,48],[72,62],[101,43],[69,44],[77,56],[70,66],[83,60]]
retained 10
offline reload unavailable page.reload: net::ERR_INTERNET_DISCONNECTED
online restored
```

### trans

```
chromium a153 -> a155 -> a153, stale competing answer, original mark preserved once
```
