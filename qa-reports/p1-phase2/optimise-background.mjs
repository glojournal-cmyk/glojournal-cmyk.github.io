import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const {chromium}=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE||'playwright');
const asset=name=>new URL('../../assets/gloria-practice-night-academy-20261024.'+name,import.meta.url);
const source=fs.readFileSync(asset('png'));
const browser=await chromium.launch({headless:true,executablePath:process.env.SG_BROWSER_EXECUTABLE});
try{
  const page=await browser.newPage({viewport:{width:1280,height:485}});
  const result=await page.evaluate(async original=>{
    async function load(url){
      const img=new Image();
      img.src=url;
      await img.decode();
      return img;
    }
    const png=await load(original);
    const canvas=document.createElement('canvas');
    canvas.width=png.naturalWidth;
    canvas.height=png.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(png,0,0);
    const before=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const imageData=canvas.toDataURL('image/webp',0.97);
    const webp=await load(imageData);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(webp,0,0);
    const after=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let absolute=0,squared=0,max=0,alphaDelta=0;
    for(let i=0;i<before.length;i++){
      const difference=Math.abs(before[i]-after[i]);
      if(i%4===3){alphaDelta=Math.max(alphaDelta,difference);continue;}
      absolute+=difference;squared+=difference*difference;max=Math.max(max,difference);
    }
    const samples=canvas.width*canvas.height*3;
    document.body.style.cssText='margin:0;background:#081a2d;color:white;font:16px system-ui;display:flex;gap:4px';
    for(const [img,label] of [[png,'Original PNG'],[webp,'Candidate WebP']]){
      const figure=document.createElement('figure');
      figure.style.cssText='margin:0;flex:1;min-width:0';
      img.style.cssText='display:block;width:100%;height:auto';
      const subtitle=document.createElement('figcaption');
      subtitle.textContent=label;
      subtitle.style.padding='8px 12px';
      figure.append(img,subtitle);
      document.body.append(figure);
    }
    return {imageData,width:canvas.width,height:canvas.height,mae:absolute/samples,
      psnr:10*Math.log10(255**2/(squared/samples)),max,alphaDelta};
  },'data:image/png;base64,'+source.toString('base64'));
  const {imageData,...stats}=result;
  assert(imageData.startsWith('data:image/webp;base64,'));
  const bytes=Buffer.from(imageData.split(',')[1],'base64');
  assert(stats.psnr>37.5&&stats.mae<2,'Require low perceptual change: '+JSON.stringify(stats));
  assert.equal(stats.alphaDelta,0);
  assert(bytes.length<source.length*0.7,'Expected at least 30% savings: '+bytes.length);
  fs.writeFileSync(asset('webp'),bytes);
  const metrics={...stats,sourceBytes:source.length,candidateBytes:bytes.length,reducedFraction:1-bytes.length/source.length};
  await page.screenshot({path:new URL('background-comparison.jpg',import.meta.url).pathname.replace(/^\/([A-Z]:)/i,'$1'),
    type:'jpeg',quality:94});
  const homeArtwork=[];
  for(const file of ['art/stages/dusk.jpg','art/garden-1.jpg']){
    const before=execFileSync('git',['show','953357a6f:'+file],{
      cwd:fileURLToPath(new URL('../../',import.meta.url)),maxBuffer:16*1024*1024
    });
    const result=await page.evaluate(async original=>{
      const read=async src=>{const image=new Image();image.src=src;await image.decode();return image;};
      const image=await read(original),canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0);
      const previous=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      const data=canvas.toDataURL('image/jpeg',0.92);
      ctx.drawImage(await read(data),0,0);
      const changed=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let absolute=0,squared=0;
      for(let i=0;i<changed.length;i++){
        if(i%4===3)continue;
        const d=previous[i]-changed[i];absolute+=Math.abs(d);squared+=d*d;
      }
      const count=canvas.width*canvas.height*3;
      return {data,width:canvas.width,height:canvas.height,mae:absolute/count,psnr:10*Math.log10(255**2/(squared/count))};
    },'data:image/jpeg;base64,'+before.toString('base64'));
    const {data,...quality}=result;
    const after=Buffer.from(data.split(',')[1],'base64');
    const selected=quality.psnr>37.5&&quality.mae<2.5&&after.length<before.length*0.90;
    if(selected)fs.writeFileSync(new URL('../../'+file,import.meta.url),after);
    homeArtwork.push({file,...quality,sourceBytes:before.length,candidateBytes:after.length,selected});
  }
  fs.writeFileSync(new URL('background-metrics.json',import.meta.url),JSON.stringify({...metrics,homeArtwork},null,2)+'\n');
  console.log(metrics,homeArtwork);
}finally{await browser.close();}
