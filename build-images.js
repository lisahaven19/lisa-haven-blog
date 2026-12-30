/* Runs before build.js on Netlify. Makes 640, 1080 and 1800 wide WebP copies of every site photo in /images/w/, then switches haven-img.js on.
   Finished copies are kept in node_modules/.cache between deploys, so only new photos take time. Never fails the deploy. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const W=[640,1080,1800],DIRS=['uploads','daily','widgets','press'],VER='1';
fs.writeFileSync(path.join(__dirname,'version.txt'),(process.env.COMMIT_REF||String(Date.now())).slice(0,20)+'\n');
(async()=>{
  try{
    const sharp=require('sharp');sharp.cache(false);
    const cache=path.join(__dirname,'node_modules','.cache','haven-img');fs.mkdirSync(cache,{recursive:true});
    const list=[];const walk=d=>{if(fs.existsSync(d))fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const f=path.join(d,e.name);e.isDirectory()?walk(f):/\.(jpe?g|png)$/i.test(e.name)&&list.push(f)})};
    DIRS.forEach(d=>walk(path.join(__dirname,'images',d)));
    let made=0,bad=0;const q=list.slice();
    const work=async()=>{let f;while((f=q.shift())){
      const buf=fs.readFileSync(f),h=crypto.createHash('md5').update(VER).update(buf).digest('hex'),rel=path.relative(path.join(__dirname,'images'),f);
      for(const w of W){
        const out=path.join(__dirname,'images','w',String(w),rel+'.webp'),c=path.join(cache,h+'-'+w+'.webp');fs.mkdirSync(path.dirname(out),{recursive:true});
        try{if(!fs.existsSync(c)){await sharp(buf).rotate().resize({width:w,withoutEnlargement:true}).webp({quality:86,effort:3}).toFile(c+'.tmp');fs.renameSync(c+'.tmp',c);made++}fs.copyFileSync(c,out)}
        catch(e){bad++;console.log('⚠️ '+rel+': '+e.message)}
      }}};
    await Promise.all(Array.from({length:Math.max(2,os.cpus().length)},work));
    const js=path.join(__dirname,'haven-img.js');fs.writeFileSync(js,fs.readFileSync(js,'utf-8').replace('ON=false/*build*/','ON=true/*build*/'));
    console.log(`✅ Fast photos: ${list.length} photos, ${made} new sizes made, ${bad} skipped`);
  }catch(e){console.log('⚠️ Fast photos skipped, originals will be used: '+e.message)}
})();
