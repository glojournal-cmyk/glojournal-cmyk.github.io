function startupLabel(e){
 const m=String(e?.message||'')
 const known=['Divergent reward participant: '+KEY,'Divergent reward participant: '+SAFETY,'Divergent reward participant: '+PET,'Reward reconciliation required; no new credit confirmed','Reward decision unknown','Receiver not admitted','inactive','busy','open timeout','unknown commit','Permanent history manifest is missing or invalid','Permanent historical answer is missing','Different progress detected. Keep this page open for reconciliation.','Publisher recovery required','Permanent history database open timed out','Permanent history transaction timed out','Incompatible Scholar release; retry without clearing data']
 const i=known.indexOf(m)
 const names=['QuotaExceededError','AbortError','TimeoutError','InvalidStateError','UnknownError','DataCloneError','NetworkError','TypeError','SyntaxError','VersionError','SecurityError']
 let stage='S'
 try{
  if(get(inflightKey)!==null)stage='P'
  else if(get(PROJECTION)!==null)stage='J'
  else if(get(UNDO)!==null)stage='U'
  else if(isArchive(main()))stage='H'
 }catch{}
 return stage+(i>=0?'R'+(i+1):'E'+(names.indexOf(e?.name)+1))
}
