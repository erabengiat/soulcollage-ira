/* Hebrew fallback runs locally; this worker makes no text-to-speech service calls. */
let enginePromise;
async function loadPacked(asset){
  const response=await fetch(new URL(asset,import.meta.url));
  if(!response.ok)throw Error('Narration asset unavailable');
  const bytes=Uint8Array.from(atob((await response.text()).trim()),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
async function createEngine(){
  const [moduleBytes,data]=await Promise.all([loadPacked('./engine.b64'),loadPacked('./hebrew.b64')]);
  const moduleURL=URL.createObjectURL(new Blob([moduleBytes],{type:'text/javascript'}));
  try{
    const {default:init}=await import(moduleURL);
    const module=await init({getPreloadedPackage:()=>data});
    const engine=new module.eSpeakNGWorker();
    if(engine.set_voice('he')!==0)throw Error('Hebrew voice unavailable');
    engine.set_rate(145);
    return engine;
  }finally{URL.revokeObjectURL(moduleURL);}
}
self.onmessage=async event=>{
  const {id,text}=event.data||{};
  if(!Number.isSafeInteger(id)||typeof text!=='string'||!text.trim())return;
  try{
    const engine=await (enginePromise??=createEngine().catch(error=>{enginePromise=null;throw error;}));
    const chunks=[];
    let samples=0;
    const escaped=text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
    engine.synthesize(escaped,pcm=>{
      if(!pcm?.length)return;
      chunks.push(Int16Array.from(pcm));
      samples+=pcm.length;
    });
    if(!samples)throw Error('Narration is empty');
    const pcm=new Int16Array(samples);
    let position=0;
    for(const chunk of chunks){pcm.set(chunk,position);position+=chunk.length;}
    self.postMessage({id,pcm:pcm.buffer,sampleRate:22050},[pcm.buffer]);
  }catch(error){self.postMessage({id,error:true});}
};
