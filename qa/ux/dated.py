"""Generate an extended copy of the immutable synthetic test beside this file.
Run with ONLY=due-review,french-vocab (the pinned routes). Do not commit output."""
from pathlib import Path
here=Path(__file__).parent
s=(here.parent/'expansion/recover-time.mjs').read_text()
pos='\n  await home();'
assert s.count(pos)==3
s=s.replace(pos,'''
  if(id!=='maths-daily'){
    const exit=p.getByRole('link',{name:'Return to Recovery',exact:true}).first()
    await exit.waitFor()
    assert.equal(await exit.getAttribute('href'),'/?recoveryDate='+day)
    await exit.tap()
    await p.locator('#lux-recovery-date:visible').waitFor()
    assert.equal(await p.locator('#lux-recovery-date').inputValue(),day)
    console.log('RECOVERY_RETURN_OK',id,day)
  }'''+pos)
(here/'dated-generated.mjs').write_text(s)
