const {chromium,serve}=require('./perf-browser.cjs'),fs=require('fs')
const sites=process.argv.slice(2)
async function run(){
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-proxy-server']})
const data=[]
const servers=sites.map((s,i)=>serve(s,18841+i))
try{
for(let trial=0;trial<Number(process.env.N||1);trial++)for(let j=0;j<sites.length;j++){
const i=(trial+j)%sites.length,site=sites[i],cactus=site==='cactus'
for(const mode of process.env.CLICK ? ['click'] : ['load','click']){
const load=mode==='load'
const p=await b.newPage({viewport:{width:load?390:1440,height:900},deviceScaleFactor:load?2:1,colorScheme:'light',serviceWorkers:'block'})
const c=await p.context().newCDPSession(p)
await c.send('Emulation.setCPUThrottlingRate',{rate:4})
if(load){
await c.send('Network.enable')
await c.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:500000,uploadThroughput:125000})
}
const trace=[]
c.on('Tracing.dataCollected',e=>trace.push(...e.value))
const start=async()=>{if(process.env.TRACE)await c.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing,toplevel,v8.execute',transferMode:'ReportEvents'})}
await p.addInitScript(()=>{
window.lab={tasks:[],events:[],shift:0}
for(const type of ['longtask','first-input','event','largest-contentful-paint','layout-shift'])new PerformanceObserver(l=>{for(const e of l.getEntries()){
if(type==='longtask')lab.tasks.push([e.startTime,e.duration])
if(type==='largest-contentful-paint')lab.lcp=e.startTime
if(type==='layout-shift'&&!e.hadRecentInput)lab.shift+=e.value
if(e.interactionId||type==='first-input')lab.events.push([e.name,e.duration,e.processingStart-e.startTime,e.processingEnd-e.processingStart])
}}).observe({type,buffered:true,durationThreshold:16})
})
if(load)await start()
await p.goto('http://127.0.0.1:'+(18841+i)+'/')
if(load)await p.waitForTimeout(3000)
else{
const t=p.locator(cactus?'theme-toggle button':'#dark-theme-toggle')
await p.waitForTimeout(1300);await t.scrollIntoViewIfNeeded();await p.waitForTimeout(700)
await start()
await t.click();await p.waitForTimeout(500)
if(await t.getAttribute(cactus?'aria-checked':'aria-pressed')!=='true')throw Error('toggle')
}
if(process.env.TRACE){
const done=new Promise(r=>c.once('Tracing.tracingComplete',r));await c.send('Tracing.end');await done
fs.writeFileSync(site+'-'+mode+'.json',JSON.stringify(trace))
}
const m=await p.evaluate(()=>({...lab,paint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,bytes:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((s,r)=>s+r.transferSize,0),bg:getComputedStyle(document.body).backgroundColor}))
data.push({site,trial,mode,...m});console.log(site,mode,JSON.stringify(m))
fs.writeFileSync(process.env.OUT||'profile.json',JSON.stringify(data,null,2)+'\n')
await p.close()
}}
}finally{await b.close();servers.forEach(s=>s.close())}}
run().catch(e=>{console.error(e);process.exitCode=1})
