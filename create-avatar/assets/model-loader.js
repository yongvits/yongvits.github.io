(async function(){
 const load=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Unable to load avatar model ('+r.status+')');return r};
 try{
  const m=await (await load('assets/model-manifest.json')).json();
  const parts=[];let i=0;
  // Keep concurrent requests limited for mobile memory.
  while(i<m.parts.length){const batch=await Promise.all(m.parts.slice(i,i+6).map(async p=>new Uint8Array(await (await load(p)).arrayBuffer())));parts.push(...batch);i+=batch.length;const small=document.querySelector('.loading small');if(small)small.textContent='Loading model '+Math.round(i/m.parts.length*100)+'%';}
  let z=new Uint8Array(m.bytes),n=0;for(const p of parts){z.set(p,n);n+=p.length}
  if(n!==m.bytes)throw Error('Incomplete model data');
  if(window.crypto?.subtle){const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',z));const hex=Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');if(hex!==m.sha256)throw Error('Model checksum mismatch')}
  let data;if(typeof DecompressionStream==='function'){data=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}else data=JSON.parse(new TextDecoder().decode(fflate.gunzipSync(z)));
  if(data.numVertices!==37105||data.numIdentityInteractive!==42||data.numExpressionInteractive!==16)throw Error('Invalid GNM source model');
  window.GNM_BODY_DATA=data;
  const app=document.createElement('script');app.src='app.js?v=07';document.body.append(app);
 }catch(e){document.querySelector('#editor').innerHTML='<div class="loading"><b>Unable to load avatar</b><small>Please reload and try again.</small></div>';console.error(e)}
})();
