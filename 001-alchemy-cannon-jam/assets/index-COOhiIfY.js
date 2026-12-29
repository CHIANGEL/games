var Yd=Object.defineProperty;var Zd=(n,e,t)=>e in n?Yd(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var N=(n,e,t)=>Zd(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Qd(){let n;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(n=t.data,typeof n?.getItem=="function"&&typeof n.setItem=="function")},getItem:e=>n.getItem(e),setItem:(e,t)=>n.setItem(e,t)}}function Kd(){return{name:"local",getItem:n=>window.localStorage.getItem(n),setItem:(n,e)=>window.localStorage.setItem(n,e)}}function $d(){const n=new Map;return{name:"memory",getItem:e=>n.get(e)??null,setItem:(e,t)=>{n.set(e,t)}}}const Ic=9e5,Jd=new TextEncoder;function jd(n){if(typeof n!="string"||n.length<3||n.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${n}:save`}function Nc(n){return n.length<Ic&&Jd.encode(n).byteLength<Ic}function ps(n){return n!==null&&typeof n=="object"&&!Array.isArray(n)}function Uc(n){return typeof n=="boolean"||typeof n=="string"||Number.isFinite(n)}async function ef(n,e,t){if(!n.init)return!0;let i;try{return await Promise.race([n.init(e),new Promise(s=>{i=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(i)}}class tf{constructor(e){N(this,"options");N(this,"key");N(this,"platforms",[Qd()]);N(this,"local",Kd());N(this,"memory",$d());N(this,"targets",[]);N(this,"initialization");N(this,"hydrated",!1);N(this,"timer");N(this,"data");N(this,"serialized");N(this,"persisted");N(this,"onExit",()=>this.flush());N(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=jd(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!ps(e.defaults)||!Object.values(e.defaults).every(Uc))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},i=JSON.stringify(t);if(!Nc(i))throw new RangeError("Save must be smaller than 900 KB");return i}merge(e,t){const i={...e};if(ps(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&Uc(r)&&(i[s]=r)}return i}normalize(e,t){const i=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(i)):i}restore(e,t){if(!Nc(e))throw new RangeError("Oversized save");let i;try{i=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!ps(i)||!ps(i.data)){if(t&&(!ps(i)||i.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=i.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=i.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!ps(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await ef(e,this.key,this.options.initTimeoutMs??3500))continue;const i=e.getItem(this.key);if(i!==null){const{data:s,migrated:r}=this.restore(i,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?i:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),i=this.encode(t);return i===this.serialized?!1:(this.serialized=i,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const nf={tap:[10],slide:[10],spawn:[8],warn:[14,35,14],charge:[12,22,14],merge:[12,18,16],super_merge:[16,20,24,18,28],hit:[16],combo:[18,20,26],ice_melt:[14,18,12],unlock:[16,20,24],win:[25,45,55],boss_win:[28,36,40,36,65],fail:[40,30,40]},Oc={tap:0,slide:0,spawn:0,warn:0,hit:1,combo:1,charge:2,merge:2,ice_melt:2,unlock:3,super_merge:3,win:4,boss_win:4,fail:4},sf=70,rf=95,af=1200,of=4,lf=200;class cf{constructor(){N(this,"enabled",!0);N(this,"autoSuspended",!1);N(this,"nextPulseMs",0);N(this,"nextImpactMs",0);N(this,"comboAccentTick",0);N(this,"lastComboImpactMs",-1/0);N(this,"log",[]);N(this,"next",0)}trigger(e,t){(e==="hit"||e==="combo")&&t!==void 0&&(e=t>=4?"combo":"hit"),this.triggerBatch([e])}triggerBatch(e){if(!e.length)return;let t=0;for(let r=1;r<e.length;r++)Oc[e[r]]>Oc[e[t]]&&(t=r);const i=performance.now(),s=this.autoSuspended||typeof document<"u"&&(document.hidden||!document.hasFocus());e.forEach((r,a)=>{let o=r;const l=o==="hit"||o==="combo",c=o==="win"||o==="boss_win"||o==="fail";let h;s?h="suspended":this.enabled?a!==t?h="batch":!c&&i<this.nextPulseMs?h="cooldown":l&&i<this.nextImpactMs&&(h="impact_interval"):h="disabled",c||r==="hit"?this.resetCombo():r==="combo"&&!s&&this.enabled&&(i-this.lastComboImpactMs>af&&(this.comboAccentTick=0),this.lastComboImpactMs=i,h||(this.comboAccentTick!==0&&(o="hit"),this.comboAccentTick=(this.comboAccentTick+1)%of));const d=nf[o];if(!h){const m=d.reduce((g,v)=>g+v,0);this.nextPulseMs=i+Math.max(sf,m),l&&(this.nextImpactMs=i+rf)}let p=!1;try{p=typeof navigator<"u"&&typeof navigator.vibrate=="function",p&&!h&&navigator.vibrate(d)}catch{p=!1}this.log[this.next]={timeMs:i,event:o,pattern:d,supported:p,enabled:this.enabled,suspended:s,throttled:!!h,reason:h},this.next=(this.next+1)%lf})}stopMotor(){try{navigator.vibrate?.(0)}catch{}}resetCombo(){this.comboAccentTick=0,this.lastComboImpactMs=-1/0}setAutoSuspended(e){this.autoSuspended!==e&&(this.autoSuspended=e,e&&(this.resetCombo(),this.nextPulseMs=this.nextImpactMs=0,this.stopMotor()))}setEnabled(e){this.enabled!==e&&(this.enabled=e,!e&&!this.autoSuspended&&this.stopMotor())}isEnabled(){return this.enabled}toggle(){return this.setEnabled(!this.enabled),this.enabled}getLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e,pattern:[...e.pattern]}))}clearLog(){this.next=this.log.length=0}}const $a=.72,hf=600,uf=14,df=28,ii=[523.25,587.33,659.26,783.99,880,1046.5,1174.66,1318.51,1567.98,1760],Go=[0,2,4,7,9,12,14,16,19,24],Bc=["marimba","bell","chime"];function Ja(n){const e=Math.max(0,Math.floor(n)-1),t=1+(Math.random()*2-1)*.012;return ii[0]*2**(Go[e%Go.length]/12)*t}class ff{constructor(){N(this,"sources",new Set);N(this,"order",0);N(this,"impact",!1);N(this,"release",e=>{const t=e.target;t.disconnect(),this.sources.delete(t)})}cancel(){for(const e of this.sources)e.onended=null,e.stop(),e.disconnect();this.sources.clear()}}class pf{constructor(){N(this,"ctx",null);N(this,"master");N(this,"whiteNoise");N(this,"limiter");N(this,"voices",Array.from({length:uf},()=>new ff));N(this,"voice",this.voices[0]);N(this,"sequence",0);N(this,"userMuted",!1);N(this,"autoMuted",!1);N(this,"resumeFailed",!1);N(this,"log",[]);N(this,"next",0);N(this,"lastPlayMs",{slide:-1/0,cannon_shot:-1/0,voxel_shatter:-1/0,block_spawn:-1/0,cannon_merge:-1/0})}getAudioLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e}))}clearAudioLog(){this.next=this.log.length=0}isUnlocked(){return this.ctx?.state==="running"&&!this.resumeFailed}get activeVoices(){let e=0;for(const t of this.voices)t.sources.size&&e++;return e}reserveVoice(e){let t=this.voices[0];for(const i of this.voices){if(!i.sources.size){t=i;break}(i.impact===t.impact?i.order<t.order:i.impact)&&(t=i)}t.cancel(),t.order=++this.sequence,t.impact=e,this.voice=t}level(e,t,i,s=0,r){const a=performance.now(),o=this.isMuted(),l=e==="cannon_shot"||e==="voxel_shatter";if(!o&&(e==="slide"||l||e==="block_spawn"||e==="cannon_merge")){const p=e==="block_spawn"?60:e==="cannon_merge"?80:e==="slide"?55:df;if(a-this.lastPlayMs[e]<p)return 0;this.lastPlayMs[e]=a}const c=this.ctx&&this.ctx.state!=="closed"&&!o&&!this.resumeFailed;c&&this.reserveVoice(l);const h=this.activeVoices+(c?1:0),d=c?i/Math.sqrt(Math.max(1,h)):0;return this.log[this.next]={timeMs:a,sound:e,freqHz:t,combo:s,gain:d*$a,muted:o,activeVoices:h,...r},this.next=(this.next+1)%hf,d}unlock(){if(!this.ctx||this.ctx.state==="closed"){this.cancelSources(),this.resumeFailed=!1;try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=this.isMuted()?0:$a,this.limiter=t.createWaveShaper();const i=new Float32Array(4097);for(let a=0;a<i.length;a++){const o=a*2/(i.length-1)-1;i[a]=.42*Math.tanh(o/.42)}this.limiter.curve=i;const s=t.createDynamicsCompressor();s.threshold.value=-14,s.knee.value=8,s.ratio.value=10,s.attack.value=.0015,s.release.value=.1,this.limiter.connect(s),s.connect(this.master),this.master.connect(t.destination),this.whiteNoise=t.createBuffer(1,t.sampleRate,t.sampleRate);const r=this.whiteNoise.getChannelData(0);for(let a=0;a<r.length;a++)r[a]=Math.random()*2-1}catch{this.ctx?.close?.().catch(()=>{}),this.ctx=null;return}}(this.ctx.state!=="running"||this.resumeFailed||this.isMuted())&&this.syncMute()}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncMute())}toggleMute(){return this.setUserMuted(!this.userMuted),this.userMuted}isMuted(){return this.userMuted||this.autoMuted||typeof document<"u"&&(document.hidden||!document.hasFocus())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncMute())}cancelSources(){for(const e of this.voices)e.cancel()}async syncMute(){const e=this.ctx;if(e)try{this.isMuted()?(this.master.gain.value=0,this.cancelSources(),await e.suspend()):(this.resumeFailed=!1,this.master.gain.value=$a,await e.resume())}catch{this.ctx===e&&e.state!=="running"&&(this.resumeFailed=!0,this.cancelSources())}}schedule(e,t,i){e.onended=this.voice.release,e.start(t),e.stop(i),this.voice.sources.add(e)}envelope(e,t,i,s,r,a=0){const o=e.createGain(),l=t+r;return o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(s,l),a>0&&o.gain.linearRampToValueAtTime(s*.78,l+a),o.gain.exponentialRampToValueAtTime(1e-4,t+i),o.connect(this.limiter),o}tone(e,t,i,s={}){const r=this.ctx;if(!r||!i)return;const a=r.currentTime+(s.delay??0),o=a+t,l=r.createOscillator();l.type=s.wave??"sine",l.frequency.setValueAtTime(e,a),s.bendHz&&l.frequency.exponentialRampToValueAtTime(s.bendHz,a+t*.24),s.endHz&&l.frequency.exponentialRampToValueAtTime(s.endHz,o),l.connect(this.envelope(r,a,t,i,s.attack??.004,s.hold)),this.schedule(l,a,o)}noise(e,t,i,s,r=0,a=!1){const o=this.ctx;if(!o||!s)return;const l=o.currentTime+r,c=o.createBufferSource();c.buffer=this.whiteNoise,c.loop=!0,c.playbackRate.value=.9+Math.random()*.2;const h=o.createBiquadFilter();h.type="bandpass",h.Q.value=a?.8:1.35,h.frequency.setValueAtTime(e,l),h.frequency.exponentialRampToValueAtTime(t,l+i),c.connect(h),h.connect(this.envelope(o,l,i,s,a?i*.1:.002,a?i*.65:0)),this.schedule(c,l,l+i)}mallet(e,t,i=0,s=.26,r=e){this.tone(e,s,t*.86,{delay:i,endHz:r,hold:.018});const a=e*4.01<=2350?e*4.01:e*2<=2350?e*2:e;this.tone(a,.062,t*.14,{delay:i,attack:.002})}bell(e,t,i){this.tone(e,.48,t*.82,{delay:i,attack:.008,hold:.025}),this.tone(e*2.01,.19,t*.18,{delay:i})}bubble(e,t,i=0){this.tone(e,.105,t,{bendHz:e*1.92,endHz:e*2.1,delay:i,hold:.009})}playPop(e=1){const t=Ja(e)*.5,i=this.level("pop",t,.19,e);this.bubble(t,i)}playSlide(){const e=this.level("slide",330,.26);e&&(this.noise(1450,580,.15,e*.29),this.tone(330,.14,e*.32,{wave:"triangle",endHz:196,attack:.012}),this.bubble(245,e*.39,.064))}playBlockSpawn(e=3){const t=300-6*(Math.max(1,Math.min(6,e))-3),i=this.level("block_spawn",t,.18,0,{count:e});i&&(this.noise(950,360,.022,i*.14),this.tone(t,.07,i*.68,{bendHz:440,endHz:460,attack:.002,hold:.013}),this.tone(460,.042,i*.18,{wave:"triangle",delay:.026,attack:.002}))}playCannonMerge(e=3){const t=this.level("cannon_merge",560,.24,0,{count:e,accentHz:880});t&&(this.tone(560,.11,t*.73,{bendHz:875,endHz:880,attack:.003,hold:.023}),this.tone(1120,.095,t*.27,{bendHz:1760,delay:.015,hold:.012}))}playSandPour(e=.32){const t=this.level("sand_pour",ii[0],.22);if(!t)return;const i=Number.isFinite(e)?Math.max(.05,e):.32;this.noise(1120,4100,i,t*.36,0,!0);const s=Math.min(8,Math.max(2,Math.round(i*15)));for(let r=0;r<s;r++){const a=i*r/s,o=ii[r];this.mallet(o,t*.36,a,.17),this.bubble(o*.5,t*.28,a+.015)}}playCannonReady(){const e=this.level("cannon_ready",659.26,.27);this.tone(659.26,.14,e*.45,{bendHz:988,endHz:1174.66,hold:.029}),this.mallet(1046.5,e*.55,.069)}playCannonShot(e=1){const t=Ja(e),i=Math.floor(Math.max(0,e-1)/Go.length),s=Bc[i%Bc.length],r=s==="chime"||s==="bell"&&e%4===0,a=s==="chime"?e%2===0:e%8===0,o=t*(a?2:1.5),l=r?o>2350?o/2:o:void 0,c=this.level("cannon_shot",t,t>1100?.205:.24,e,{timbre:s,accentHz:l});if(!c)return;if(s==="marimba"){this.mallet(t,c*.62,.009,.21),this.bubble(t*.38,c*.38);return}const h=s==="chime";this.bubble(t*.38,c*.19),this.tone(t,h?.245:.32,c*(r?.46:.64),{attack:.002,hold:.012});const d=t*(h?1.5:2);this.tone(d>2350?d/2:d,.105,c*.17,{attack:.002}),l&&this.tone(l,.19,c*.18,{delay:.035,hold:.01})}playVoxelShatter(e=1){const t=Ja(e)*.75,i=this.level("voxel_shatter",t,.125,e);i&&(this.noise(3700,1650,.057,i*.46),this.tone(t,.135,i*.38,{delay:.017}),this.tone(t*(t*1.5<=2350?1.5:.75),.105,i*.16,{delay:.041}))}playIceBlocked(){const e=this.level("ice_blocked",1174.66,.17);this.noise(4100,2e3,.051,e*.24),this.tone(1174.66,.125,e*.54,{attack:.002,endHz:1046.5}),this.tone(2093,.08,e*.22,{delay:.012})}playIceMelt(e=1){const t=this.level("ice_melt",1318.51,.18,0,{count:e});if(!t)return;this.noise(5100,2100,.18,t*.3);const i=[1318.51,1567.98,1760,2093,2349.32],s=Math.min(e+1,i.length);for(let r=0;r<s;r++)this.tone(i[r],.18,t*.7/s,{delay:.038*r,attack:.002,hold:.012})}playKeyUnlock(e=0){const t=this.level("gate_unlock",783.99,.24,0,{delaySec:e});this.bell(783.99,t*.48,e),this.bell(1046.5,t*.5,e+.085),this.bell(1567.98,t*.48,e+.18)}playSlotWarn(){const e=this.level("slot_warn",392,.15);this.tone(392,.22,e,{wave:"triangle",bendHz:523.25,endHz:293.66,hold:.055}),this.tone(330,.26,e*.85,{wave:"triangle",delay:.158,bendHz:440,endHz:261.63,hold:.065})}playToolUse(){const e=this.level("tool_use",587.33,.25);this.bell(587.33,e*.53,0),this.bell(880,e*.29,.052),this.bell(1174.66,e*.18,.096)}playWin(e=!1){const t=ii[3]/2,i=this.level("win",ii[0],.31,0,e?{accentHz:t}:void 0);if(!i)return;[0,2,3,4,5,7].forEach((r,a)=>{const o=a*.084+(a===5?.065:0);this.mallet(ii[r],i*.57,o,a===5?.52:.34),a%2&&this.bell(ii[r]*2,i*.22,o+.012)});const s=.485;this.mallet(ii[0],i*.34,s,.5),e&&(this.tone(ii[0]/2,.62,i*.24,{delay:s,attack:.019,hold:.08}),this.bell(t,i*.23,s+.025))}playLose(){const e=this.level("lose",523.25,.21);this.mallet(523.25,e,0,.38,392),this.mallet(392,e*.9,.15,.4,330),this.mallet(330,e*.78,.32,.54,261.63)}}function pu(n){const e=n.map(s=>s.gx),t=n.map(s=>s.gy),i=n.map(s=>s.gz);return{minX:Math.min(...e),maxX:Math.max(...e),minY:Math.min(...t),maxY:Math.max(...t),minZ:Math.min(...i),maxZ:Math.max(...i)}}const ja=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],mu=31,kc=16,Ir=Math.cos(52*Math.PI/180),mf=Math.tan(52*Math.PI/180),Xn=1e-9;function fa(n){const e=-Math.sin(n),t=Math.cos(n),i=(t>=Ir-Xn?1:-t>=Ir-Xn?2:0)|(e>=Ir-Xn?4:-e>=Ir-Xn?8:0);return{x:e,z:t,faces:i}}class Hl{constructor(e,t){N(this,"cx");N(this,"cz");N(this,"neighbors");N(this,"index");N(this,"width");N(this,"depth");this.bounds=t;const{minX:i,maxX:s,minY:r,maxY:a,minZ:o,maxZ:l}=t;this.cx=(i+s)/2,this.cz=(o+l)/2,this.width=s-i+1,this.depth=l-o+1,this.index=new Int32Array(this.width*this.depth*(a-r+1)).fill(-1),this.neighbors=new Int32Array(e.length*6),e.forEach(({gx:c,gy:h,gz:d},p)=>{this.index[this.offset(c,h,d)]=p}),e.forEach(({gx:c,gy:h,gz:d},p)=>{for(let m=0;m<6;m++){const[g,v,u]=ja[m];this.neighbors[p*6+m]=this.at(c+g,h+v,d+u)}})}offset(e,t,i){const s=this.bounds;return((t-s.minY)*this.depth+i-s.minZ)*this.width+e-s.minX}at(e,t,i){const s=this.bounds;return e<s.minX||e>s.maxX||i<s.minZ||i>s.maxZ||t<s.minY||t>s.maxY?-1:this.index[this.offset(e,t,i)]}shellDepths(){const e=new Int16Array(this.neighbors.length/6).fill(-1),t=[];for(let i=0;i<e.length;i++)for(let s=0;s<5;s++)if(this.neighbors[i*6+s]<0){e[i]=0,t.push(i);break}for(let i=0;i<t.length;i++){const s=t[i];for(let r=0;r<6;r++){const a=this.neighbors[s*6+r];a<0||e[a]!==-1||(e[a]=e[s]+1,t.push(a))}}return e}clearRay(e,t,i,s){const[r,,a]=ja[t],o=Math.sign(i.x),l=Math.sign(i.z),c=Math.abs(i.x)<Xn?1/0:1/Math.abs(i.x),h=Math.abs(i.z)<Xn?1/0:1/Math.abs(i.z);let d=r?c:c/2,p=a?h:h/2,m=e.gx+r,g=e.gz+a;const v=this.bounds;for(;m>=v.minX&&m<=v.maxX&&g>=v.minZ&&g<=v.maxZ;){const u=this.index[this.offset(m,e.gy,g)];if(u>=0&&s[u].alive)return!1;const f=Math.min(d,p)+Xn;d<=f&&(m+=o,d+=c),p<=f&&(g+=l,p+=h)}return!0}clearTop(e,t){const i=this.width*this.depth;for(let s=this.offset(e.gx,e.gy+2,e.gz);s<this.index.length;s+=i){const r=this.index[s];if(r>=0&&t[r].alive)return!1}return!0}openWedge(e,t,i,s){const[r,,a]=ja[t],o=this.bounds;let l=0;e:for(;l<mf;)for(let c=1;;c++){const h=Math.floor((c-1)*l+.5+Xn),d=Math.floor(c*l+.5+Xn);for(let p=h;p<=d;p++){const m=e.gx+r*c+i*a*p,g=e.gz+a*c-i*r*p;if(m<o.minX||m>o.maxX||g<o.minZ||g>o.maxZ)return!0;const v=this.index[this.offset(m,e.gy,g)];if(v>=0&&s[v].alive){if(c===1)return!1;l=(p+.5)/(c-1);continue e}}}return!1}hasOpening(e,t,i){if(t&kc&&this.clearTop(e,i))return!0;for(let s=0;s<4;s++)if(t&1<<s&&(this.openWedge(e,s,1,i)||this.openWedge(e,s,-1,i)))return!0;return!1}isFrontFacing(e,t,i,s){const r=t&i.faces;if(r){for(let a=0;a<4;a++)if(r&1<<a&&this.clearRay(e,a,i,s))return!0}return!(t&kc)||(e.gx-this.cx)*i.x+(e.gz-this.cz)*i.z<-Xn?!1:this.clearTop(e,s)}}const gf=["cupcake","corgi","sundae","waffle","icecream","donut","macaron","bento","teapot","castlecake","penguin","duck","sailboat","lighthouse","whale","crab","submarine","anchor","octopus","pirateship","owl","boba","fox","balloon","tent","clowncar","carousel","popcorn","rollercoaster","ferriswheel","mushroom","cactus","pineapple","candyhouse","ufo","robot","satellite","train","rocket","starstation","pagoda","knight","airship","unicorn","phoenix","castle","dino","luckycat","crown","mechadragon"],zc={R:"red",G:"green",B:"blue",A:"amber",P:"purple",C:"cocoa"},_f=["RAB","ARBG","RACBG","ARCGP","GACRP","PRCGB","GPCAB","RGCAB","BPCGR","RACGP","BAC","ARC","RBC","RAC","BGC","RAC","ABC","BGC","PRC","RAC","PAC","PBC","RAC","RGC","RPC","RBC","APC","RAC","BRC","PRC","RGC","GRC","AGC","ARC","GPC","BRC","BPC","RAC","BRC","PAC","RGC","BPC","ARC","PBC","RAC","PRC","GAC","ARC","APC","GRC"],Ce=[-1,1],Sn=(n,e,t)=>(e*64+t)*64+n,Js=n=>n*n,vf=["2 13 1","1 046 1","2 126 02","3 13 1","1 0358 2","2 26 0","2 146 03","1 13 1","14 137 2","2 17 02","2 236 03","1 27 02","15 057a 1","2 158b 1","3 137 035","15 14 2","15 1369 2","15 358c 03","25 248 14","16 158a 1","2 249 1","2 147be 2","1 259 25","2 148a 03","3 0479 03","136 05 2","2 048a 03","1 0479 04","26 2579d 0","36 147ae 0","14 139 03","26 147ad 03","3 159b 02","3 146 2","25 26a 24","24 159d 0","258 137b 2","24 25a 2","24 158be 04","25 148 15","2 158d 03","24 169d 2","27 139 1","2 15ac 047","16 159d 25","2 289 3","2 26b 047","3 158c 26","15 27 04","26 059d 057"];function eo(n,e,t){const i=a=>n.includes(Math.abs(a).toString(16)),s=new Map;let r=e;for(let a=e;a<0;a++)i(a)&&r--;for(let a=e;a<=t;a++){const o=[r++];i(a)&&o.push(r++),s.set(a,o)}return s}function Mf(n,e){const t=pu(n),[i,s,r]=vf[e-1].split(" "),a=eo(i,t.minX,t.maxX),o=eo(s,t.minY,t.maxY),l=eo(r,t.minZ,t.maxZ),c=[];for(const h of n){const d=a.get(h.gx),p=o.get(h.gy),m=l.get(h.gz);for(const g of d)for(const v of p)for(const u of m){const f={gx:g,gy:v,gz:u,part:h.part,color:h.color};h.accent&&g===d[h.gx<0?0:d.length-1]&&v===p[p.length-1]&&u===m[m.length-1]&&(f.accent=h.accent),c.push(f)}}return c}function Sf(n){const e=gf[n-1],t=[..._f[n-1]].map(u=>zc[u]);if(n>10)for(const u of Object.values(zc))t.includes(u)||t.push(u);const i=new Map;function s(u,f,M,x=0,b="torso"){i.set(Sn(u,f,M),{gx:u+0,gy:f+0,gz:M+0,part:b,color:t[x]})}function r(u,f,M,x,b,T,S=0,_="torso"){for(let y=0;y<x;y++)for(let R=0;R<b;R++)for(let w=0;w<T;w++)s(Math.ceil(u-x/2)+y,f+R,Math.ceil(M-T/2)+w,S,_)}function a(u,f,M,x,b,T,S=0,_="torso"){for(let y=Math.ceil(f-b);y<=f+b;y++)for(let R=Math.ceil(M-T);R<=M+T;R++)for(let w=Math.ceil(u-x);w<=u+x;w++)Js((w-u)/x)+Js((y-f)/b)+Js((R-M)/T)<=1.00001&&s(w,y,R,S,_)}function o(u,f,M="",x=0,b=0){f.forEach((T,S)=>a(x,u+S,b,T,.5,T,Number(M[S]??0)))}function l(u,f,M,x){let b;for(const T of i.values())T.gx===u&&T.gy===f&&(!b||T.gz>b.gz)&&(b=T);if(!b)throw new Error("Missing "+M+" on "+e);b.accent=M,x!=null&&(b.color=t[x])}function c(u,f=1,M){for(const x of Ce)l(f*x,u,"eye",2),l((f+1)*x,u-1,"cheek",1);M&&l(0,u-1,M,2)}function h(u,f){for(const M of u)for(const x of Ce)a(M,1,f*x,1.5,1.5,.5,2),s(M,1,f*x,1)}function d(u,f,M){r(u,f,M,1,3,1,2),r(u+2,f+2,M,3,1,1),r(u+1,f+1,M,2,1,1,1)}switch(e){case"cupcake":o(0,[1.5,2,2.3,2.3,2,1],"222111");for(const u of Ce)s(3*u,3,0,1),l(u,4,"sprinkle");c(2),l(0,5,"cherry");for(const u of i.values())u.gz>0&&(u.gy>=3||!u.gx)&&(u.color="red");break;case"corgi":r(0,1,-1,3,2,4),r(0,3,1,5,3,3,0,"head"),r(0,3,3,3,1,1,1),r(0,2,1,5,1,3,2),s(0,2,-3,1);for(const u of Ce)r(u,0,-1,1,1,4,2),r(2*u,6,1,1,2,2,1,"ear");c(4,1,"nose");break;case"sundae":o(0,[2,1,1.5,2.3,3,2.9,1.5,.5],"21212010");for(const u of Ce)s(2*u,6,0,1),s(2*u,6,-1,1),l(2*u,5,"sprinkle");for(const u of Ce)l(u,3,"eye");l(0,7,"cherry");break;case"waffle":r(0,0,0,6,6,3,2);for(const u of Ce)for(let f=-3;f<=2;f++)for(let M=0;M<6;M++)(f%2||M%2)&&s(f,M,u);r(0,6,0,4,1,3,1),r(1,4,2,1,3,1,1),r(-1,5,-2,1,2,1,1),r(0,7,0,3,1,1,1),c(3);break;case"icecream":o(0,[.5,1,1.5,2,2.3,2.5,3,2.5,1.5,1],"2111210001");for(const u of Ce)r(3*u,5,0,1,1,3),l(u,7,"sprinkle");l(0,9,"cherry"),c(6);break;case"donut":for(let u=-4;u<=4;u++)for(let f=-4;f<=4;f++)for(let M=-2;M<=2;M++){const x=Math.hypot(u,f);Js(x-3)+Js(M)<=2.45&&!(M&&f===4)&&s(u,f+4,M,x<2||f<-2?2:f+u%2>0?0:1)}for(const u of Ce)s(u,7,2),l(u,7,"sprinkle");break;case"macaron":o(0,[1.5,2.9,3.2,2.5,3.2,2.9,1.5],"0021200"),s(0,7,0,1),c(5,2),l(0,7,"cherry");break;case"bento":r(0,0,0,9,2,6,2),r(0,1,0,7,2,5,1);for(const u of[-2,1,3])r(u,3,-2,2,1,2),r(u,4,-2,2,1,1),r(u,3,1,2,1,2,2),s(u,4,1);c(1,2);break;case"teapot":o(0,[2,2.5,2.9,2.9,3,2.5,2,1],"20101021");for(const u of Ce)r(4,3+u*2,0,4,1,1,2),s(5,3+u,0,1);s(5,3,0,1);for(let u=0;u<4;u++)r(-3-u,2+u,0,2,1,3,u===3?2:0);r(-3,3,0,1,1,3),l(0,3,"sprinkle");break;case"castlecake":o(0,[3.6,3.5,3.6,2.3,2.3,1.5,1.5,1.5],"20120102");for(const u of Ce)for(const f of Ce)r(2*u,3,2*f,1,3,1),s(2*u,6,2*f,2);l(0,7,"flame");break;case"penguin":o(1,[2.5,3,3.2,3,2.5,2.9,2.5,.5],"00002000"),r(0,2,2,3,3,1,1);for(const u of Ce)r(u,0,1,1,1,2,1),r(u*3,2,0,1,3,2,2),r(u*3,6,0,1,2,2,1,"ear");c(6,1,"bill");break;case"duck":o(0,[3.6,3.6,3.2,3,2.3],"20000"),o(4,[2,2.5,2,1],"0001",0,1),r(0,4,4,3,1,1,1),r(0,7,1,3,1,1,1),r(0,8,1,3,1,1,1),r(0,3,-3,1,2,2,1),c(5,1,"bill");break;case"sailboat":case"pirateship":{const u=e==="pirateship";r(0,0,0,9,1,3,2),r(0,1,0,11,1,5,2),r(0,2,0,13,1,5,u?2:1);for(const f of Ce){for(let M=-4;M<=4;M+=2)s(M,2,2*f,u?1:0);r(6*f,3,0,1,1,5,2)}u?(r(-4,3,0,3,2,5,1),r(-4,5,0,3,1,5,2),r(4,3,0,3,2,5,0),i.delete(Sn(5,4,0))):(r(-4,3,0,3,2,3,2),s(-4,5,0,1));for(const f of u?[2,-2]:[0]){const M=f<0?4:6;r(f,3,0,1,M,1,2);for(let x=0;x<M;x++){const b=u?4:8-x;r(f,4+x,1,b,1,1,x%3===0?1:0)}d(f,3+M,0)}break}case"lighthouse":o(0,[3.6,3,2.5,2.5,2.5,2,2,2,2.5,1.5,1.5,2,1,.5],"20011000211200");for(const u of Ce)for(const f of Ce)r(u,9,f,1,2,1,2);r(0,1,2,1,2,1,2),r(0,2,0,5,1,5,1);break;case"whale":a(0,3,0,4.6,3,3.2),a(0,2,2,3.9,2,2,1);for(const u of Ce)a(u*2,3,-5,2.2,1,1.5,2);r(0,3,-4,2,1,2),r(0,6,0,1,3,1,1),r(0,8,0,5,1,1,1),c(3,2);break;case"crab":a(0,2,0,4.5,2.5,3.5);for(const u of Ce){r(u*2,4,0,1,3,1,2);for(const f of[-2,0,2])r(u*4,1,f,3,1,1,1),s(u*5,0,f,2);r(u*5,2,1,2,2,2,2),a(u*6,4,1,1.8,1.7,1.5);for(const f of Ce)r(u*6+f,5,1,1,2,2,1);l(u*2,6,"eye")}break;case"submarine":a(0,3,0,6.1,3.1,3),r(0,6,0,3,2,2,2),r(0,8,0,1,2,1,1),r(1,9,0,2,1,1,1),r(2,9,0,1,1,3,1);for(const u of Ce)for(const f of[-3,0,3])s(f,3,u*3,1);r(-6,1,0,1,5,1,1);break;case"anchor":o(0,[4,4],"21"),s(0,5,2,1),r(0,2,0,3,8,3),r(0,7,0,9,1,3,2);for(const u of Ce){for(let f=0;f<3;f++)r(u*(2+f),f+2,0,3,1,3);r(u*5,5,0,3,1,3,2),s(u*5,6,0,1)}for(let u=0;u<5;u++)for(let f=-2;f<=2;f++)Math.max(Math.abs(f),Math.abs(u-2))===2&&s(f,u+9,0,1);break;case"octopus":a(0,5,0,3.4,3.4,3.4);for(let u=0;u<8;u++){const f=u*Math.PI/4;for(let M=1;M<6;M++){const x=Math.round(Math.sin(f)*M),b=Math.round(Math.cos(f)*M);r(x,Math.abs(M-4),b,2,2,1,M===5?2:M%2)}}o(9,[1.5],"1"),c(5,2,"nose");break;case"owl":case"fox":{const u=e==="owl";o(1,[2.5,3,3.2,3,3.2,3.6,3,2.5],"00002000");for(const f of Ce)r(f*2,0,0,2,1,3,2),i.delete(Sn(f*2,0,-1)),r(f*3,7,0,2,3,2,2,"ear"),s(f*3,10,0,1,"ear"),u&&a(f*3,3,0,1.2,2.1,1.7,2),a(f*2,6,2,1.8,1.6,1.5,1);u||(a(0,2,-4,2.1,1.5,1.8,0),a(-2,3,-4,1.3,1.9,1.3,1),i.delete(Sn(2,2,-4)),i.delete(Sn(-2,2,-4)),s(-1,4,-3)),c(6,2,u?"bill":"nose");break}case"boba":o(0,[2.5,3,3,3,3.2,3.2,3.2,3.6,3,2],"2200000011");for(let u=0;u<6;u++)r(Math.floor(u/2),10+u,0,2,1,1,u%2?1:2);for(const u of i.values())u.gy<4&&(u.gx+u.gz+u.gy)%3===0&&(u.color="cocoa");c(5,2);break;case"balloon":r(0,0,0,3,2,3,2),r(0,2,0,5,1,4,1),i.delete(Sn(0,2,-2));for(const u of Ce)for(const f of Ce)r(u,2,f,1,3,1,2);a(0,8,0,4,4.6,4);for(const u of i.values())u.gy>4&&Math.cos(6*Math.atan2(u.gz,u.gx))<0&&(u.color=t[1]);break;case"tent":o(0,[4,3.7,3.7,3.7,4.3,3.6,3,2,1.5],"200020000");for(const u of i.values())u.color!=="cocoa"&&Math.abs(u.gx+u.gz)%4<2&&(u.color=t[1]);r(0,1,3,3,3,1,2),d(0,9,0);break;case"clowncar":r(0,1,0,11,3,5),r(0,4,0,7,3,5,1),r(0,7,0,9,1,5,2);for(const u of Ce)i.delete(Sn(4*u,7,-2));h([-4,4],3),s(6,2,0,2);for(const u of Ce)r(0,4,u*2,1,3,1,2);break;case"carousel":o(0,[4.5,4.2,1.5,1.5,1.5,1.5,4.5,3.6,3,2,1],"20111120101");for(const u of Ce)for(const f of Ce)r(2*u,2,2*f,1,4,1,2),r(2*u,3,2*f,3,1,2,1),s(3*u,4,2*f);r(0,10,0,3,1,3,1),r(0,11,0,3,1,1),l(0,11,"cherry");break;case"popcorn":o(0,[2.5,3,3,3.2,3.6,3.7,4,4.2],"20000002");for(const u of i.values())(u.gx+u.gz)%3===0&&(u.color="cocoa");for(const u of[-2,0,2])for(const f of[-2,0,2])a(u,8,f,1.6,u||f?1.2:2,1.6,1);r(0,11,0,3,1,1,1),c(5,2);break;case"rollercoaster":r(0,0,0,15,2,5,2);for(let u=-7;u<=7;u++){const f=7+Math.round(3*Math.cos(u*.6));u%2===0&&r(u,2,0,1,f-2,1),r(u,f,0,1,3,3,2),r(u,f+2,0,1,1,3,1)}r(0,12,0,4,2,3),r(0,14,0,4,1,3,2);for(const u of Ce)r(5*u,6,0,4,2,3),r(5*u,8,0,4,1,3,1),s(5*u,9,0,2);break;case"ferriswheel":r(0,0,0,9,2,5,2);for(const u of Ce)for(let f=0;f<8;f++)r(u*Math.floor((8-f)/3),f+2,-1,2,1,2,2);for(let u=-7;u<=7;u++)for(let f=-7;f<=7;f++){const M=Math.hypot(f,u);M>=5.3&&M<=6.9?r(f,9+u,0,1,1,2,2):M<5.3&&(!f||!u||Math.abs(f)===Math.abs(u))&&(s(f,9+u,0),f&&u&&s(f-Math.sign(f),9+u,0))}a(0,9,0,2,2,2,1);for(let u=0;u<8;u++){const f=u*Math.PI/4,M=Math.round(6*Math.cos(f)),x=8+Math.round(6*Math.sin(f));r(M,x,1,3,2,2,u%2),r(M,x,2,1,2,1,1-u%2)}break;case"mushroom":o(0,[3.7,3,3,3,3,5,4.5,3.7,3,1.5],"2111120000");for(const u of Ce)for(const f of Ce)a(u*2,7,f*2,1.3,1.5,1.3,1),l(2*u,7,"sprinkle");r(0,1,3,3,3,1,2);break;case"cactus":o(0,[3.2,3.6,3.7,4,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2,1],"2112");for(const u of Ce){const f=6+u;r(4*u,f,0,4,2,2),r(5*u,f+2,0,2,2,2),o(f+4,[1],"1",5*u)}o(13,[1.5,1,1.5],"111"),c(9);break;case"pineapple":a(0,5,0,4,5.2,4);for(const u of i.values())(u.gy+u.gx+u.gz)%4===0&&(u.color="cocoa");for(let u=0;u<4;u++)for(const f of Ce)r(u*f,9+u,0,2,2,2,1),r(0,9+u,u*f,2,2,2,1);for(const u of Ce)i.delete(Sn(4*u,5,0)),l(u*2,5,"sprinkle");break;case"candyhouse":r(0,0,0,7,5,7);for(let u=0;u<5;u++)r(0,5+u,0,9-2*u,1,7,u%2?1:2);r(2,7,-1,2,4,2,1),r(0,1,3,3,3,1,2);for(const u of Ce)for(const f of Ce)r(u*3,0,3*f,1,5,1,1),r(u*3,2,f,1,2,2,2);break;case"ufo":o(0,[2.5,3.2,5,6,5,3.2,3,2.5,1.5],"102020111");for(const u of i.values())u.gy===3&&(Math.abs(u.gx)+Math.abs(u.gz))%2&&(u.color=t[1]);r(0,9,0,3,1,3,2),r(0,10,0,2,1,1,1),c(6,2);break;case"robot":r(0,2,0,7,5,5),r(0,7,0,5,1,3,2),r(0,8,0,7,4,5),r(0,9,2,7,2,1,2),r(0,3,2,3,3,1,1),r(0,12,0,1,2,1,2),o(14,[1],"1"),s(0,15,0,1);for(const u of Ce)r(u*2,0,0,2,2,4,2),r(u*4.5,3,0,2,4,3,1),r(u*4.5,1,0,2,2,3,2),r(u*4,5,0,1,2,2,2),r(u*4,9,0,1,2,2,1),l(2*u,10,"eye");break;case"satellite":o(0,[2.5,3,3,3,3,3,3,3,2,1],"2010201021");for(const u of Ce){r(u*4,4,0,3,2,2,2),r(u*7,2,0,5,6,3);for(const f of Ce){for(const M of[2,5,7])r(u*7,M,f,5,1,1,2);r(u*7,2,f,1,6,1,1)}}o(10,[1,1.5,2],"212"),i.delete(Sn(0,12,0));break;case"train":r(0,1,0,13,2,3,2),r(4,3,0,4,6,5),r(4,5,0,4,2,5,1),r(4,9,0,6,1,5,2);for(let u=-6;u<=1;u++)a(u,5,0,.5,2.5,2.5,u%4?0:1);o(8,[1,1,1.5],"221",-4),h([-5,-1,4],3);for(const u of[-5,-1,4])for(const f of Ce)s(u,1,2*f,2);for(const u of[-6,-2,5])i.delete(Sn(u,0,3));for(const u of[-6,-2])i.delete(Sn(u,0,-3));l(-6,5,"sprinkle");break;case"rocket":o(0,[1,1.5,2.5,3,3.2,3.2,3.2,3.2,3.2,3.2,3,2.5,2,1.5,1],"112020000021111");for(const u of Ce)for(let f=0;f<6;f++){const M=f<4?4:3;r(M*u,f+1,0,3,1,2,f?1:2),r(0,f+1,M*u,2,1,3,f?1:2)}o(15,[1.5,1],"12"),a(0,8,3,2,2,1,2),l(0,8,"sprinkle");break;case"starstation":o(0,[1.5,2,2.5,2.9,3,3,2.9,2.5,2,1.5],"2100200212");for(let u=-7;u<=7;u++)for(let f=-7;f<=7;f++){const M=Math.hypot(u,f);M<7.2&&(M>5.7||!u||!f)&&(s(u,3,f,2),s(u,6,f,1),s(u,7,f,2))}for(const u of Ce)r(u*6,3,0,2,4,3),r(u*6,1,0,2,2,3,1),r(0,3,u*6,3,4,2);break;case"pagoda":for(let u=0;u<3;u++){const f=u*4,M=7-u*2;r(0,f,0,M,3,M),r(0,f+3,0,M+2,1,M+2,2);for(const x of Ce)for(const b of Ce){const T=(M+1)/2;s(x*T,f+4,b*T,1),r(x*(T-1),f,b*(T-1),1,3,1,1)}}o(12,[1.5,1,.5],"121"),r(0,0,0,9,2,9,2),o(15,[1],"1");break;case"knight":o(0,[3,3,3.2,3.2,3.2,3.2,2.5,3,3.2,3.2,3,2.5],"200120002000"),r(0,9,3,5,2,1,2);for(const u of[-2,0,2])s(u,9,3);a(0,13,-1,1.5,2,2.5,1),a(-4,5,2,2.4,3.6,1.7,1),r(-4,3,3,1,5,1,2),r(-4,6,3,3,1,1,2),r(4,4,0,3,2,2,2),r(5,6,0,1,8,3,1),r(5,6,0,5,1,1,2),r(5,14,0,1,2,1,1);break;case"airship":a(0,6,0,8.5,3.6,3.6);for(const u of i.values())u.gx%4===0&&(u.color="cocoa");r(0,0,0,7,2,3,1);for(const u of Ce)r(u*3,2,0,1,2,3,2);r(-7,6,0,2,5,1,1),r(-7,6,0,2,1,7,1);break;case"unicorn":case"dino":case"mechadragon":{const u=e==="unicorn",f=e==="mechadragon";a(0,4,0,3.6,3.2,5.1),o(6,[2.5,2.5,2.5],"021",0,2),a(0,10,3,3.2,2.6,3.5,0,"head"),r(0,9,6,5,2,2,1);for(const M of Ce){for(const x of Ce)r(M*2,0,x*2,2,4,2,2),r(M*2,1,x*2,2,2,2,1);if(f){r(M*2,12,2,1,3,2,2),s(M*2,15,2,1);for(let x=0;x<6;x++)r((3+x)*M,5+x,0,1,2,2,2),r((3+x)*M,3+x%3,0,1,x+2-x%3,1,1)}}if(f&&a(0,5,5,1.5,1.5,1,1),u)o(12,[1,.5,.5,.5],"1211",0,4),r(0,7,0,2,5,2,1);else for(let M=0;M<4;M++)r(0,6,-2*M,2,4-M,1,1);if(a(0,4,-6,1.5,2,2.5,2),u?a(0,4,-6,2.6,3.2,2.6,1):f?a(0,4,-7,2,2,2,1):a(0,4,0,4,4,5.2),u)r(0,13,2,3,1,1,2);else if(f)r(0,6,-7,3,2,3,2);else for(const M of Ce)r(M*4,4,0,1,2,2,1),s(M*4,4,1,2);c(11,2,"nose");break}case"phoenix":a(0,5,0,3.2,4.5,3.2),a(0,10,1,3,3,3);for(const u of Ce){r(u,0,0,1,3,3,2);for(let f=0;f<6;f++){const M=u*(3+f);r(M,5+f,0,1,4,2,1),r(M,3+f%3,0,1,f+2-f%3,2,2)}r(u,12,0,1,3,2,1)}for(let u=-2;u>=-7;u--)r(0,7+u,u,3,2,1,Math.abs(u%2));o(13,[2,2,1.5],"121"),c(10,1,"bill");break;case"castle":r(0,0,0,9,4,7),r(0,4,0,5,4,5,1);for(const u of Ce)for(const f of Ce)r(u*3,4,f*3,3,4,3),o(8,[1.5,1,.5],"221",u*3,f*3);r(0,0,3,3,3,1,2),d(0,8,0),r(0,2,4,3,1,1,1);break;case"luckycat":o(0,[3.2,4,4,4,4,3.2,3],"2000011"),a(0,9,0,4.6,3,3.2,0,"head");for(const u of Ce)r(u*3,11,0,2,3,2,2,"ear");r(-4,3,4,2,3,4,1,"arm_l"),r(-4,6,6,2,7,2,0,"arm_l"),a(3,4,3,1.6,2,1.5,1,"arm_r");for(const u of[-1,0,1])i.delete(Sn(u,0,-3));l(0,5,"cherry"),c(10,2,"nose");break;case"crown":o(0,[5,5.3,5.3,5.3,5.3],"20120"),o(5,[1.5,1,.5],"212");for(let u=0;u<8;u++){const f=Math.PI*u/4,M=Math.round(4*Math.cos(f)),x=Math.round(4*Math.sin(f));r(M,5,x,3,1,3),r(M,6,x,1,2,1,2),o(8,[1],"1",M,x)}break}const p=Mf([...i.values()],n),m=pu(p),g=new Hl(p,m),v=g.shellDepths();return p.forEach((u,f)=>{const{gx:M,gy:x,gz:b}=u;n===1?(x===3&&b===2&&Math.abs(M)===1&&(u.color="red"),x===3&&b===-3&&!M&&(u.color="amber")):v[f]?(u.part="core",n===2&&(u.color=x===2&&b===-2?"red":"green")):n===2&&((x===5||x===6)&&!u.accent&&(u.color="amber"),(x===7&&b>=2||x===3&&b===-3&&Math.abs(M)===1)&&(u.color="red"))}),{theme:e,cells:p,palette:t,depths:v,bounds3d:m,grid:g}}const ui=4,xf=["Sunny Bakery","Toy Harbor","Carnival Sky","Starlight Express","Wonder Kingdom"],bf=[["Berry Cream Cupcake","....5580005588822.66441..66411..3377 022121220 0212",{lead:0}],["Crowned Corgi",".58800.58.0.553316..3116..7444..7222 201301012 2031",{lead:0}],["Chocolate Sundae","55666.4443.1.4.3.17..3317220..7200.. 43210201 02413",{lead:1,band:27,buried:1,surplus:3,turn:2,filling:90}],["Honeycomb Waffle",".0077..0.55..6615533.12.34112..4422. 20134131 21430",{lead:4,band:19,buried:1,surplus:1,turn:7,filling:80}],["Double Scoop",".8881.16668111.6.00..99..0.....00572.24457222433. 0213420210 134020",{lead:3}],["Galaxy Donut","33.1aaa3..111a.4.4.562444556297..00.97770099.88.. 02341002210 103421 3 1 00003002",{lead:1,band:36,buried:1,turn:6}],["Mint Macaron","..11....611.4.8611.448...00233.00.233555.23355577 103240212 430211 0 4 022",{lead:-4,band:30,buried:1,surplus:3,turn:7,filling:70}],["Picnic Bento","..344..733.4..722..11a22.511a6.0519.6.055988.0.99 31420421411 304211 2 8 0200003",{lead:0,band:36,filling:75}],["Blossom Teapot","336555.996.511.884..1a88444.a22.bb..227700.22...0 102433212231 304213 4 6 000300000003",{lead:4,band:32,surplus:3,filling:90}],["Castle Cake",".3.967..39967.229.6.822..1182244118.aa011..aa055. 31204000012 143202 2 5 00012",{lead:4,band:30,turn:6,filling:80}],["Polar Penguin","5557.88337788.33.111.666111...6022244.022.4.00... 312054100 305421 3 3 0100101 8 0",{lead:-3,band:85,buried:1,turn:1,filling:85}],["Bubble Bath Duck","999.5aa66955a..6888..1170.22.170.2.11703..444.33. 12543002101 215043 0 8 10002001 3 7",{lead:4,band:48,surplus:3,turn:2}],["Cherry Sailboat","4.352..443522...355..811100.811100788..0.7..66677 025134101 452301 4 6 01300003 2 1",{lead:-7,band:12,buried:1,surplus:1,turn:2,filling:40}],["Beacon Light",".80077288077224.9611.4.9611.43961...3.555..3..5.. 1052430210 250134 5 5 3000001003 2 7",{lead:-2,band:60,buried:1}],["Lagoon Whale","666777.2.6.7..2.009992330588..3358811..54411...44 0513242000 204135 2 5 3100003 1 5",{lead:3}],["King Crab",".333599...559.7.1.44.711.44.7.2.448.220088.2.0666 3015240102 423501 2 3 0300300002 9 5",{lead:-1,band:12,buried:1,filling:75}],["Golden Submarine",".99.8..99.880..611.0266313026.333.2774445..7.4.55 1450230011 452130 5 8 10000031 9 4",{lead:4,band:13,buried:1,surplus:1,turn:3,filling:55}],["Coral Anchor",".22288...7.88..77..33..11.369.14446900554690055.. 5240131002 043512 2 8 3013 2 7",{lead:1,band:48,turn:1,wide:!0}],["Inky Octopus","...3335..63355446.152446.122.70.11..7000..77..888 240135102 154320 4 6 002300002 0 6",{lead:3,band:12,buried:1,surplus:1,filling:75}],["Pirate Ship",".0.222.40002.64333.6641555...155.77.118.77...887. 312450002 312504 1 4 00300303 7 0",{lead:-3,band:48,surplus:3,turn:6,filling:70,wide:!0}],["Starry Owl","111.33377..8.277.8822006..5.066.9554...999444.aaa 04153210000 153204 21 3 220003 3 6",{lead:-3,band:29,buried:0,filling:35}],["Rainbow Boba",".999555..9..50.111330..1..30.2844672284467.88..67 2145030021 532104 52 6 000030022 5 8",{lead:-5,band:13,buried:0,surplus:1,turn:2,filling:75,wide:!0}],["Festival Fox",".446555.44600..446600.37...8.3711.83377128....22. 510423201 230514 05 5 3010001 1 4",{lead:-4,band:36,turn:1,filling:80}],["Sunset Balloon","555.2.4335124433.12..3311..077.6.0087.6.0.88.66.. 531204112 301452 02 2 300000302 5 2",{lead:0,band:34,buried:1,surplus:1,turn:5,filling:55}],["Big Top","0..588800.52283335224.111..46.6.7.4666.777....999 0315241020 421503 35 0 030000021 8 2",{lead:3}],["Clown Car","440077940077992....882..668823336..55.3.1.55...11 5013241100 104253 53 7 2010000003 9 7",{lead:-7,band:16,buried:1,surplus:3,filling:70}],["Golden Carousel",".88804.771104.67.104466.....5..222.555.233..99933 4312500001 453021 41 5 110000001 3 0",{lead:1,band:19,turn:3,filling:85}],["Popcorn Party","444.888..496662.290062229100.7..111773555.7.335.. 0324510200 031542 14 1 002103 4 9",{lead:7,band:12,surplus:3,filling:55,wide:!0}],["Roller Coaster",".666888.2.611822..11..7771.....00..35550043335.44 210345231 015243 30 8 3303 3 5",{lead:-1,band:25,buried:0,turn:2,filling:75}],["Ferris Wheel","..22.aa.8.24.a18344.7183..671933.67.955.60995..00 53102401021 150342 14 1 00020000303 5 3",{lead:-4,band:24,surplus:3,turn:5}],["Fairy Toadstool","5.22.8854.2.88542266..4.336611173....1700...7700. 140352010 501234 25 6 100103 82 74",{lead:-3,band:41,buried:1,surplus:1,turn:7,filling:85,wide:!0}],["Fiesta Cactus",".00044.5.044..5552211...211.77666..7333.88.333..8 045123001 524310 24 8 0101002 68 2",{lead:-2,band:85,filling:90,wide:!0}],["Pineapple Punch","..5533.222553..111..4.111..400776.400.7699.888669 1254030001 340215 51 5 100000022 30 76",{lead:-5,band:76,buried:0,turn:6,filling:70}],["Candy House","966.2.496622.49..2..4003.111003....073.555.77.888 1250430120 541023 12 6 30000303 94 72",{lead:-5,band:29,buried:1,turn:6,filling:90,wide:!0}],["Mint UFO",".444555.224035.22.03..22003.776669..7.119..88819. 4301250001 253410 34 8 0100002003 86 14",{lead:3}],["Robo Buddy","aa55..3.a.5533177.44411700.8.290068.29..68229.66. 51203401021 432105 20 a 0000002301 64 59",{lead:-1,band:29,turn:6,filling:45,wide:!0}],["Moon Satellite","99..11.9.4.117.44.117.42..375.2233850..3685000668 4021351220 041325 12 1 30300001 85 31",{lead:-2,band:85,buried:1,filling:45,wide:!0}],["Steam Express","...66689111.88999.5557222.3.7.2.33.7.00344..0aaa4 05123410102 412035 42 7 0003011 86 a3",{lead:-5,band:25,buried:1}],["Pixel Rocket","...888..1444...11143322.55332775.99..70069.77.066 0145230120 451203 30 8 0010022 90 17",{lead:-3,band:29,turn:5,filling:40}],["Star Station","888.11.50007115522777.22.44.333.94...6.999..666.. 2541030120 215304 04 0 0102002 95 0",{lead:-4,band:13,buried:1,filling:55}],["Ruby Pagoda",".5666..5510.0.511000.2..4.8322.4.83.774483.7999.. 0124351000 140532 42 4 003000022 5 89",{lead:-2,band:25,buried:1,surplus:3,turn:2,filling:85}],["Sapphire Knight","333....55.6111556611.006..44.022774.822.7..88.77. 321504201 250431 50 5 00301002 82 67",{lead:-5,band:48,buried:1,turn:4,filling:85}],["Royal Airship","883...68339966.44496.2220.7..2.077.5..00..555.111 0423150210 034125 30 7 0000230003 54 09",{lead:-4,band:29,buried:1,surplus:1,turn:6,filling:55,wide:!0}],["Dream Unicorn","788....7788.669990.661100.6611..2243..52243335544 4205130002 043215 40 3 30000102 49 52",{lead:-5,band:85,buried:0,turn:2,filling:80}],["Fire Phoenix","44..77.433372..3330225...0885..00885111....11666. 401235120 241305 10 5 2032 41 37",{lead:7,band:22,buried:1,surplus:3,turn:5}],["Crystal Castle","88..555381.2..33122...112...777.00.7769900.669444 1042350021 451230 21 1 0002000021 87 92",{lead:-2,band:19,buried:1,turn:6,filling:80}],["Toy Stego","...77762111766222100.....00..3.5008.335588444..8. 035412032 301524 30 5 31000002 86 17",{lead:-1,band:13,buried:1,surplus:3,filling:55}],["Lucky Cat",".33000.553.1..522211.77...4.7888.446.8a.9966.aa99 23450102244 534120 53 6 0000300302 51 2a",{lead:1,band:85,buried:0,surplus:3,turn:1,filling:35,wide:!0}],["Royal Crown",".2.....92001..92.0111933447763344.763844..6.88555 4501325135 043512 42 2 0300003003 05 82",{lead:1,band:36,buried:1,surplus:1,filling:55}],["Mecha Dragon","447.6.844766.8.776.88222.000..2....331.155.31115. 510234555 531042 31 7 100300003 45 16",{lead:-3,band:85,buried:1,turn:4,filling:80}]];function yf(n){return n.split("/").flatMap((e,t)=>[...e].flatMap((i,s)=>i==="#"?[{dr:t,dc:s}]:[]))}const to=[[],[],["##","#/#"],["###","#/#/#","##/#.","#./##","##/.#",".#/##"],["##/##","#./#./##",".#/.#/##","###/.#.",".##/##.","##./.##","#../###",".#/##/#.","###/..#"],["##/##/#.","#.#/###","###/##.","###/.#./.#.","#../#../###"],["###/###","##/##/##"]].map(n=>n.map(yf));function Ef(n,e,t){const[i,s,r,a="",o,l="",c="",h=""]=e.split(" "),d=n<=4?6:7,p=[...s].map((v,u)=>{const f=u.toString(36),M=[...i].flatMap((S,_)=>S===f?[{dr:Math.floor(_/d),dc:_%d}]:[]),x=M[0].dr,b=Math.min(...M.map(S=>S.dc)),T=M.map(S=>({dr:S.dr-x,dc:S.dc-b}));return{id:f,color:t[+v],r:x,c:b,cells:T,ammo:T.length*ui,iceCount:Number(l[u]??0),hasKey:o===f,axisLock:c.includes(f)?"horizontal":h.includes(f)?"vertical":null}}),m=["top","right","bottom","left","right","left"],g=[...r].map((v,u)=>{const f=m[u],M=m.indexOf(f)!==m.slice(0,r.length).lastIndexOf(f);return{id:f+(u>=4?"Lower":""),side:f,color:t[+v],locked:a.includes(v),start:M?u>=4?d-3:0:1,span:M?3:d-2}});return{rows:d,cols:d,blocks:p,gates:g}}function ur(n,e){return n.reduce((t,i)=>t+ +(i.color===e),0)}function Af(n,e,t,i,s,r){const a=n.filter(S=>S.depthFromSurface),o=n.filter(S=>!S.depthFromSurface),l=t.slice(1,3).sort((S,_)=>ur(o,S)-ur(o,_));r.wide&&l.reverse();const c=t.slice(3),h=[...c,...l.slice(0,4-c.length)],d=S=>i.reduce((_,y)=>_+(y.color===S?y.ammo:0),0),p=new Map;n.forEach((S,_)=>{if(!S.depthFromSurface)return;const y=[];for(let R=0;R<5;R++){const w=n[e.neighbors[_*6+R]];!w.depthFromSurface&&h.includes(w.color)&&y.push(w)}p.set(S,y),S.color=t[0]});const m=S=>p.get(S).reduce((_,y)=>_+(y.accent?100:4),0)-S.depthFromSurface+.01*S.gy;a.sort((S,_)=>m(S)-m(_));const g=Math.round(a.length*(r.filling??65)/100);if(!s)for(const S of a.slice(0,g))for(const _ of p.get(S))_.accent||(_.color=t[0]);if(!s)for(const S of l){if(!h.includes(S))continue;const _=o.filter(R=>R.color===S).sort((R,w)=>+!!w.accent-+!!R.accent||w.gz-R.gz),y=r.band??(t.length===5?12:12+Math.round(n.length/20));for(const R of _.slice(y))R.color=t[0]}if(s)for(const S of o.filter(_=>_.color===t[0]&&!_.accent&&_.gz<0).slice(0,12))S.color=t[3];const v=ui,u=t.length===5?2:3,f=[...c,...l].map(S=>{const _=ur(o,S),y=d(S),R=_+(h.includes(S)?2*v:0),w=Math.ceil((R-y)/v),F=w<=0?0:Math.max(u,w);return{color:S,amount:y+F*v-_,increment:F?v:u*v}});let M=f.reduce((S,_)=>S+_.amount,0);if(M>a.length)throw new Error("Filling too small: "+a.length+" < "+M);for(;M<g;){const S=M;for(const _ of f)!h.includes(_.color)||M+_.increment>g||(M+=_.increment,_.amount+=_.increment,_.increment=v);if(S===M)break}const x=S=>{const _=Math.atan2(S.gz,S.gx);return r.turn?(_+Math.PI*(1+r.turn/4))%(2*Math.PI):_},b=a.slice(0,M).sort((S,_)=>x(S)-x(_)||S.gy-_.gy);let T=0;for(const{color:S,amount:_}of f)for(let y=0;y<_;y++)b[T++].color=S;return h}function Tf(n,e,t,i,s,r){const a=[],o=t.filter(d=>!d.depthFromSurface),l=n<3?3.4:n<=10?4.2:n<=20?4.9:n<=30?5.25:5.8,c=to.map((d,p)=>(n+p)%(d.length||1));for(const d of i){const p=e.reduce((M,x)=>M+(x.color===d?x.ammo:0),0);let m=(ur(t,d)-p)/ui;if(!Number.isInteger(m)||m!==0&&m<(n<=10?2:3))throw new Error("Lv "+n+" budget for "+d+": "+m);const g=ur(o,d),v=Math.max(Math.ceil(m/6),Math.round(m/l)),u=g?Math.max(1,Math.floor((g-p)/ui/l)+(r.surplus??2)):r.buried??2,f=s.includes(d)?Math.min(v,u):0;for(let M=0;M<v;M++){const x=v-1-M,b=Math.max(2,m-6*x,Math.min(6,Math.round(m/(x+1)),m-3*x)),T=to[b][c[b]++%to[b].length].map(_=>({..._})),S=M<f?(M+.5)/f-1:(M-f+.5)/(v-f)-(s.includes(d)?0:r.lead/v);a.push({color:d,cells:T,order:S}),m-=b}}const h=Math.max(3,Math.ceil(a.length/8));return a.sort((d,p)=>d.order-p.order).map(({color:d,cells:p},m)=>({color:d,cells:p,id:"q"+m,ammo:p.length*ui,iceCount:0,axisLock:null,hasKey:!1,waveIndex:1+Math.floor(m*h/a.length)}))}function wf([n,e,t],i){const s=i+1,r=1+Math.floor(i/10),a=s%10===0?"boss":s%5===4?"hard":s%10===5?"relief":"normal",{theme:o,cells:l,palette:c,bounds3d:h,grid:d,depths:p}=Sf(s),m=Math.max(...p),g=l.map((f,M)=>({...f,id:"v"+M,depthFromSurface:p[M],layer:m-p[M]})),v=Ef(s,e,c),u=s<=2?[]:Af(g,d,c,v.blocks,a==="relief",t);return{level:s,chapter:r,chapterName:xf[r-1],levelTag:a,name:n,sculptureTheme:o,bounds3d:h,shotsPerCell:ui,fireInterval:s<=10?.06-i*4e-4:s<=30?.055-(s-11)*25e-5:.05-(s-31)*2e-4,...v,maxSlots:4,golemVoxels:g,spawnQueue:Tf(s,v.blocks,g,c,u,t),tutorialHint:i===0?{blockId:"0",gateId:"top"}:void 0,tools:{undo:3,melt:1,hint:2}}}const Bs=bf.map(wf);function Bn(n){return Bs[Number.isFinite(n)?Math.max(0,Math.min(Bs.length-1,Math.trunc(n)-1)):0]}function ks(n,e){if(e.iceCount>0||e.draining)return[];const{rows:t,cols:i}=n,s=new Uint8Array(t*i);for(const l of n.blocks)if(!(l.id===e.id||l.draining))for(const{dr:c,dc:h}of l.cells)s[(l.r+c)*i+l.c+h]=1;const r=new Uint8Array(t*i),a=[{r:e.r,c:e.c,distance:0}];r[e.r*i+e.c]=1;function o(l,c,h){if(!(l<0||c<0||l>=t||c>=i||r[l*i+c])){r[l*i+c]=1;for(const{dr:d,dc:p}of e.cells){const m=l+d,g=c+p;if(m<0||m>=t||g<0||g>=i||s[m*i+g])return}a.push({r:l,c,previous:h,distance:h.distance+1})}}for(let l=0;l<a.length;l++){const c=a[l];e.axisLock!=="horizontal"&&(o(c.r-1,c.c,c),o(c.r+1,c.c,c)),e.axisLock!=="vertical"&&(o(c.r,c.c-1,c),o(c.r,c.c+1,c))}return a}function zs(n,e,t,i,s){let r=1/0,a=1/0,o=-1/0,l=-1/0;for(const{dr:c,dc:h}of e.cells)r=Math.min(r,t+c),o=Math.max(o,t+c),a=Math.min(a,i+h),l=Math.max(l,i+h);if(r<0||a<0||o>=n.rows||l>=n.cols)return null;for(const c of n.gates){if(c.locked||c.color!==e.color||s!==void 0&&c.id!==s)continue;const{side:h,start:d,span:p}=c;if(h==="top"||h==="bottom"){if((h==="top"?r===0:o===n.rows-1)&&a>=d&&l<d+p)return c}else if((h==="left"?a===0:l===n.cols-1)&&r>=d&&o<d+p)return c}return null}function gu(n){const e=[];for(let t=n;t;t=t.previous)e.push({r:t.r,c:t.c});return e.reverse()}function _u(n,e,t,i){const s=ks(n,e).find(r=>r.r===t&&r.c===i);return s?gu(s):null}function dr(n,e,t){for(const i of ks(n,e)){const s=zs(n,e,i.r,i.c,t);if(s)return{gateId:s.id,targetR:i.r,targetC:i.c,path:gu(i)}}return null}function Rf(n,e){const t=new Set(Ga(n).map(r=>r.blockId));let i=-1/0,s=null;for(const r of ks(n,e)){if(r.distance<1||r.distance>2)continue;const a={...e,r:r.r,c:r.c},o={...n,blocks:n.blocks.map(c=>c===e?a:c)};let l=-r.distance;for(const c of o.blocks){if(c===a||t.has(c.id))continue;const h=ks(o,c);l+=h.length/(n.rows*n.cols),h.some(d=>zs(o,c,d.r,d.c))&&(l+=n.exposedColorCounts[c.color]?20:10)}l>i&&(i=l,s={r:r.r,c:r.c})}return s}class vu{constructor(e,t){N(this,"lo",0);N(this,"hi",0);N(this,"anchor",0);N(this,"boundsLo",0);N(this,"boundsHi",0);N(this,"exitLo",0);N(this,"exitHi",0);N(this,"lockedLo",0);N(this,"lockedHi",0);N(this,"validLo",0);N(this,"validHi",0);N(this,"target",0);N(this,"distance",0);this.block=t;const{rows:i,cols:s}=e;let r=1,a=1;for(const{dr:h,dc:d}of t.cells)r=Math.max(r,h+1),a=Math.max(a,d+1);const o=s-a+1,l=i-r+1;if(o<1||l<1)return;const c=((1<<o)-1)*16843009;this.boundsLo=c&-1>>>8*Math.max(4-l,0),this.boundsHi=l<=4?0:c&-1>>>8*(8-l);for(const h of e.gates){if(h.color!==t.color)continue;const d=h.side==="top"||h.side==="bottom",p=d?h.side==="top"?0:i-r:h.start,m=d?h.start:h.side==="left"?0:s-a,g=h.span-(d?a:r);let v=p*8+m;for(let u=0;u<=g;u++,v+=d?1:8)v<32?h.locked?this.lockedLo|=1<<v:this.exitLo|=1<<v:h.locked?this.lockedHi|=1<<v:this.exitHi|=1<<v}this.place(t.r*8+t.c)}place(e){this.anchor=e,this.lo=this.hi=0;for(const{dr:t,dc:i}of this.block.cells){const s=e+t*8+i;s<32?this.lo|=1<<s:this.hi|=1<<s}}fit(e,t){let i=this.boundsLo,s=this.boundsHi;for(const{dr:r,dc:a}of this.block.cells){const o=r*8+a;o>=32?i&=~(t>>>o):(i&=~(e>>>o|(o?t<<32-o:0)),s&=~(t>>>o))}this.validLo=i,this.validHi=s}reaches(e,t,i){this.fit(e^this.lo,t^this.hi);const s=this.validLo&(i?this.exitLo|this.lockedLo:this.exitLo),r=this.validHi&(i?this.exitHi|this.lockedHi:this.exitHi);if(!(s|r))return!1;const a=this.block.axisLock!=="horizontal",o=this.block.axisLock!=="vertical";let l=this.anchor<32?1<<this.anchor:0,c=this.anchor<32?0:1<<this.anchor;for(let h=0;;h++){const d=l&s,p=c&r;if(d|p){this.distance=h;const v=d&&p||d&d-1||p&p-1;return this.target=v?-1:d?31-Math.clz32(d):63-Math.clz32(p),!0}let m=l,g=c;if(o&&(m|=(l&2139062143)<<1|l>>>1&2139062143,g|=(c&2139062143)<<1|c>>>1&2139062143),a&&(m|=l<<8|l>>>8|c<<24,g|=c<<8|c>>>8|l>>>24),m&=this.validLo,g&=this.validHi,m===l&&g===c)return!1;l=m,c=g}}}function Mu(n){if(n.rows>8||n.cols>8)throw new RangeError("Board exceeds 8×8");const e=[];let t=0,i=0;for(const s of n.blocks){const r=new vu(n,s);e.push(r),s.draining||(t|=r.lo,i|=r.hi)}return{routes:e,lo:t,hi:i}}function Cf(n){const{routes:e,lo:t,hi:i}=Mu(n);return e.filter(s=>!s.block.draining&&!s.block.iceCount&&s.reaches(t,i,!1))}function Ga(n){const e=[];for(const t of Cf(n)){const i=t.block,s=t.target>>>3,r=t.target&7,a=t.target<0?dr(n,i):{targetR:s,targetC:r,gateId:zs(n,i,s,r).id};e.push({blockId:i.id,gateId:a.gateId,distance:t.distance,targetR:a.targetR,targetC:a.targetC})}return e}function Ff(n,e,t){let i=!1,s=0,r=-1;for(;s<n.length&&s>r;){r=s;for(const a of n)!(a.lo&e|a.hi&t)||a.block.draining||a.block.iceCount>s||a.reaches(e,t,i)&&(e^=a.lo,t^=a.hi,a.block.hasKey&&(i=!0),s++)}return s===n.length}function Lf(n,e){const{rows:t,cols:i,spawnQueue:s}=n,{routes:r,lo:a,hi:o}=Mu(n),l=c=>(c<32?a:o)>>>c&1;for(let c=0;c<Math.min(s.length,3);c++){const h={...s[c],r:0,c:0},d=new vu(n,h);d.fit(a,o);const p=[];for(let g=0;g<2;g++)for(let v=g?d.validHi:d.validLo;v;v&=v-1){const u=g*32+31-Math.clz32(v&-v);let f=0;for(const{dr:M,dc:x}of h.cells){const b=(u>>>3)+M,T=(u&7)+x,S=b*8+T,_=e.side==="top"?b:e.side==="bottom"?t-1-b:e.side==="left"?T:i-1-T;f+=_+(T?l(S-1):1)+(T<i-1?l(S+1):1)+(b?l(S-8):1)+(b<t-1?l(S+8):1)}p.push({anchor:u,score:f})}p.sort((g,v)=>v.score-g.score),r.push(d);let m=-1;for(const{anchor:g}of p){d.place(g);const v=a|d.lo,u=o|d.hi;let f=0;for(const M of r)if(!M.block.iceCount&&M.reaches(v,u,!1)&&++f===2)break;if(!(!f||f===1&&m>=0||!Ff(r,v,u))&&(m=g,f>1))break}if(m>=0)return h.r=m>>>3,h.c=m&7,{index:c,block:h};r.pop()}return null}const no=.32,Hc=.085,Pf={top:{dr:-1,dc:0},bottom:{dr:1,dc:0},left:{dr:0,dc:-1},right:{dr:0,dc:1}},xn=1e-9,Df=3.5,Ta=["red","green","blue","amber","purple","cocoa"];function Tr(n,e){const t=n.cannons.findIndex(i=>i?.color===e);return t>=0?t:n.cannons.indexOf(null)}function Nr(n){return n.reduce((e,t)=>e+t.cells.length,0)}function fr(n){return{...n,cells:n.cells.map(e=>({...e}))}}function pr(){return{red:0,green:0,blue:0,amber:0,purple:0,cocoa:0}}function If(n){const e=Ta.filter(l=>n.exposedColorCounts[l]>0).sort((l,c)=>n.exposedColorCounts[c]-n.exposedColorCounts[l]),t=Ga(n),i=new Set(t.map(l=>n.blocks.find(c=>c.id===l.blockId).color)),s=e.find(l=>i.has(l))??e.find(l=>n.blocks.some(c=>c.color===l))??e[0],r=n.cannons.find(l=>l&&!n.exposedColorCounts[l.color])?.color;if(!s||!r)return"CHECK EXPOSED 3D COLORS FIRST!";const a=s.toUpperCase();if(!n.gates.some(l=>l.color===s&&!l.locked)&&n.blocks.some(l=>l.hasKey))return`USE KEY TO UNLOCK ${a} GATE!`;const o=n.blocks.filter(l=>l.color===s);return o.length&&o.every(l=>l.iceCount)?`THAW ICE FOR ${a} FIRST!`:`CLEAR ${a} FIRST. ${r.toUpperCase()} IS BURIED!`}const io=Math.PI*2;function Nf(n){const e=n%io;return e<0?(e+io)%io:e||0}function Su(n,e=!1,t=!1){return{...n,blocks:e?n.blocks.map(fr):n.blocks.map(i=>({...i})),spawnQueue:e?n.spawnQueue.map(fr):n.spawnQueue.slice(),gates:n.gates.map(i=>({...i})),cannons:n.cannons.map(i=>i&&{...i}),golemVoxels:t?n.golemVoxels.slice():n.golemVoxels.map(i=>({...i})),bounds3d:{...n.bounds3d},exposedColorCounts:{...n.exposedColorCounts},frontFacingColorCounts:{...n.frontFacingColorCounts},tools:{...n.tools},hintMove:n.hintMove&&{...n.hintMove}}}class Mr{constructor(e,t,i){N(this,"state");N(this,"grid");N(this,"masks");N(this,"occluded");N(this,"facing");N(this,"shattered");N(this,"exposedIndices");N(this,"warned",!1);this.events=t,this.state=e;const s=e.golemVoxels;if(this.facing=new Uint8Array(s.length),i){this.grid=i.grid,this.shattered=i.shattered,this.warned=i.warned,this.masks=i.masks.slice(),this.occluded=new Set(i.occluded);const{red:r,green:a,blue:o,amber:l,purple:c,cocoa:h}=i.exposedIndices;this.exposedIndices={red:r.slice(),green:a.slice(),blue:o.slice(),amber:l.slice(),purple:c.slice(),cocoa:h.slice()},this.facing.set(i.facing);return}this.grid=new Hl(s,e.bounds3d),this.shattered=s.map(r=>({...r,alive:!1,hp:0})),this.masks=new Uint8Array(s.length),this.occluded=new Set,this.exposedIndices={red:[],blue:[],green:[],amber:[],purple:[],cocoa:[]},e.exposedColorCounts=pr();for(let r=0;r<s.length;r++){if(!s[r].alive)continue;let a=mu;for(let o=0;o<5;o++)s[this.grid.neighbors[r*6+o]]?.alive&&(a&=~(1<<o));this.masks[r]=a,a&&this.expose(r)}this.refreshFacing()}static start(e,t,i){const{level:s,name:r,rows:a,cols:o,maxSlots:l,blocks:c,spawnQueue:h,gates:d,golemVoxels:p,tools:m}=e;return new Mr({sculptureTheme:e.sculptureTheme,bounds3d:{...e.bounds3d},shotsPerCell:e.shotsPerCell,fireInterval:e.fireInterval,turntableAngle:0,autoRotate:!0,autoRotateSpeed:Math.PI/9,autoRotateResumeIn:0,frontFacingColorCounts:pr(),needsRotate:!1,chapter:e.chapter,chapterName:e.chapterName,levelTag:e.levelTag,failTip:null,level:s,maxLevels:t,levelName:r,status:"playing",score:0,moves:0,combo:0,elapsedSec:0,rows:a,cols:o,maxSlots:l,initialBlockCount:c.length,hintsUsed:0,undosUsed:0,meltsUsed:0,maxCombo:0,idleSinceHitSec:0,efficiencyBonus:0,starsEarned:0,blocks:c.map(fr),spawnQueue:h.map(fr),initialTotalCells:Nr(c)+Nr(h),totalSpawnedCount:0,gates:d.map(g=>({...g})),cannons:Array(l).fill(null),golemVoxels:p.map(g=>({...g,alive:!0,hp:1})),totalVoxels:p.length,remainingVoxels:p.length,exposedColorCounts:pr(),tools:{...m},hintMove:null,tutorialActive:!!e.tutorialHint,canUndo:!1},i)}fork(e){return new Mr(Su(this.state,!1,!0),e,this)}exposureOrderKey(){return[...Ta.map(e=>this.exposedIndices[e]),[...this.occluded]].join("/")}expose(e){const t=this.state.golemVoxels;if(!this.grid.hasOpening(t[e],this.masks[e],t)){this.occluded.add(e);return}this.occluded.delete(e);const i=t[e].color;this.exposedIndices[i].push(e),this.state.exposedColorCounts[i]++}exposed(){return this.state.golemVoxels.filter((e,t)=>this.masks[t]&&!this.occluded.has(t))}getTargetableVoxels(e,t){if(!Number.isFinite(e))return[];const i=fa(e),s=this.state.golemVoxels;return s.filter((r,a)=>this.masks[a]&&!this.occluded.has(a)&&(!t||t===r.color)&&this.grid.isFrontFacing(r,this.masks[a],i,s))}setTurntableAngle(e,t=0){if(!Number.isFinite(e))return;const i=this.state;i.turntableAngle=Nf(e),Number.isFinite(t)&&(i.autoRotateResumeIn=Math.max(i.autoRotateResumeIn,t)),this.refreshFacing()}refreshFacing(){const e=this.state,t=e.golemVoxels,i=fa(e.turntableAngle),s=e.frontFacingColorCounts;for(const r of Ta){let a=0;for(const o of this.exposedIndices[r])this.facing[o]=this.grid.isFrontFacing(t[o],this.masks[o],i,t)?1:0,a+=this.facing[o];s[r]=a}e.needsRotate=!1;for(const r of e.cannons)!r||r.state==="charging"||(r.state=s[r.color]?"firing":"waiting",r.state==="waiting"&&e.exposedColorCounts[r.color]&&(e.needsRotate=!0))}move({blockId:e,targetR:t,targetC:i,gateId:s,path:r,viaDrag:a,distance:o}){const l=this.state,c=l.blocks.findIndex(x=>x.id===e),h=l.blocks[c],{color:d,r:p,c:m,ammo:g}=h,v=s?Tr(l,d):-1;if(s&&v<0)throw new Error("Cannot load a full rail");(this.events||o===void 0)&&(r??(r=_u(l,h,t,i)),o=Math.max(0,r.length-1));const u=a&&o===0?0:Math.min(.29,Math.max(.15,o*.048));if(l.moves++,l.tutorialActive=!1,l.hintMove=null,(p!==t||m!==i)&&(this.events&&r&&this.events.push({type:"block_moved",blockId:e,fromR:p,fromC:m,toR:t,toC:i,path:r,slideSec:u}),h.r=t,h.c=i),!s)return;const f=l.cannons[v],M=l.gates.find(x=>x.id===s);if(l.blocks.splice(c,1),f?(f.ammo+=g,f.maxAmmo+=g):l.cannons[v]={id:"cannon-"+e,slotIndex:v,color:d,ammo:g,maxAmmo:g,fireCooldown:0,state:"charging",chargeProgress:0,sourceGateId:s,lastTargetVoxelId:null,chargeDuration:Math.max(no,u+Hc)},this.events&&r){const x=M.side;this.events.push({type:"sand_drain",merged:!!f,blockId:e,gateId:s,color:d,slotIndex:v,cells:h.cells.map(({dr:b,dc:T})=>({r:t+b,c:i+T})),cellsLocal:h.cells.map(b=>({...b})),ammo:g,hasKey:h.hasKey,axisLock:h.axisLock,path:r,exitSide:x,exitVector:{...Pf[x]},slideSec:u,suctionSec:Hc})}for(const x of l.blocks)x.iceCount<=0||(x.iceCount--,this.events?.push({type:"ice_melt",blockId:x.id,remainingIce:x.iceCount}));if(h.hasKey)for(const x of l.gates)x.locked&&(x.locked=!1,this.events?.push({type:"gate_unlock",gateId:x.id}));this.replenish(M)}replenish(e){const t=this.state;let i=Nr(t.blocks);for(let s=0;s<3&&t.spawnQueue.length&&i<t.rows*t.cols*.78;s++){const r=Lf(t,e);if(!r)break;const{index:a,block:o}=r;if(t.spawnQueue.splice(a,1),t.blocks.push(o),t.totalSpawnedCount++,i+=o.cells.length,this.events){const{id:l,color:c,r:h,c:d,cells:p,ammo:m,hasKey:g,iceCount:v,axisLock:u}=fr(o);this.events.push({type:"block_spawned",blockId:l,color:c,r:h,c:d,cells:p,ammo:m,hasKey:g,iceCount:v,axisLock:u,queueRemainingBlocks:t.spawnQueue.length,queueRemainingCells:Nr(t.spawnQueue)})}}}aim(e,t){const i=this.state,s=fa(i.turntableAngle),r=(e.slotIndex-(i.maxSlots-1)/2)*2;let a=-1,o=-1/0,l=1/0,c=-1/0;for(let h=0;h<t.length;h++){const d=t[h];if(!this.facing[d])continue;const p=i.golemVoxels[d],m=p.gx-this.grid.cx,g=p.gz-this.grid.cz,v=m*s.x+g*s.z,u=Math.abs(m*s.z-g*s.x-r);(v>o+xn||Math.abs(v-o)<=xn&&(u<l-xn||Math.abs(u-l)<=xn&&p.gy>c))&&(a=h,o=v,l=u,c=p.gy)}return a}shoot(e,t){const i=this.state,{color:s,slotIndex:r}=e,a=i.golemVoxels,o=this.exposedIndices[s],l=t?o.length-1:this.aim(e,o),c=o[l];o[l]=o[o.length-1],o.pop();const h=a[c];a[c]=this.shattered[c],this.masks[c]=0,i.remainingVoxels--,i.exposedColorCounts[s]--;for(let p=0;p<6;p++){if(p===4)continue;const m=this.grid.neighbors[c*6+p];if(m<0||!a[m].alive)continue;const g=!this.masks[m];this.masks[m]|=1<<(p^1),g&&this.expose(m)}for(const p of this.occluded){const m=a[p];(m.gy===h.gy||m.gx===h.gx&&m.gz===h.gz)&&this.expose(p)}e.lastTargetVoxelId=h.id,e.fireCooldown=i.fireInterval,i.idleSinceHitSec=0,i.maxCombo=Math.max(i.maxCombo,++i.combo);const d=10+Math.min(20,i.combo);if(i.score+=d,this.events){const{id:p,gx:m,gy:g,gz:v}=h,u=Math.round(i.elapsedSec*1e9)/1e9;this.events.push({type:"cannon_fire",slotIndex:r,color:s,voxelId:p,gx:m,gy:g,gz:v,combo:i.combo,elapsedSec:u},{type:"voxel_shatter",voxelId:p,color:s,gx:m,gy:g,gz:v,damagePopup:d})}--e.ammo===0&&(i.cannons[r]=null,this.events?.push({type:"cannon_empty",slotIndex:r,color:s})),t||this.refreshFacing()}win(){const e=this.state,t=e.initialBlockCount+e.totalSpawnedCount+2,i=e.hintsUsed+e.undosUsed;e.status="won",e.starsEarned=i===0&&e.moves<=t?3:i<=1||e.moves<=t+2?2:1,e.efficiencyBonus=(e.hintsUsed?0:150)+(e.undosUsed?0:100)+50*Math.max(0,t-e.moves),e.score+=e.efficiencyBonus,this.events?.push({type:"level_won",level:e.level,score:e.score})}advance(e){this.step(e),e===void 0&&this.refreshFacing()}settleForSearch(){this.step()}step(e){const t=this.state,i=e===void 0,s=i?t.exposedColorCounts:t.frontFacingColorCounts;let r=e??1/0;for(;t.status==="playing";){for(const d of t.cannons)d?.state==="charging"&&d.chargeProgress>=1-xn&&(d.chargeProgress=1,d.state="waiting",this.events?.push({type:"cannon_charged",slotIndex:d.slotIndex,color:d.color}));let a=!1,o;for(const d of t.cannons)if(!(!d||d.state==="charging"||!s[d.color]||d.fireCooldown>xn)){if(!i&&!d.lastTargetVoxelId){o??(o=t.cannons.find(g=>g?.lastTargetVoxelId&&s[g.color])??d);const p=(d.slotIndex-o.slotIndex)*t.fireInterval*.25,m=(o.fireCooldown+p+t.fireInterval)%t.fireInterval;if(m>xn&&m<t.fireInterval-xn){d.fireCooldown=m;continue}}this.shoot(d,i),o??(o=d),a=!0}if(!t.remainingVoxels){this.win();break}if(a)continue;let l=1/0,c=0;t.needsRotate=!1;for(const d of t.cannons)d&&(d.state==="charging"?l=Math.min(l,(1-d.chargeProgress)*(d.chargeDuration??no)):s[d.color]?(d.state="firing",l=Math.min(l,d.fireCooldown)):(d.state="waiting",t.exposedColorCounts[d.color]?t.needsRotate=!0:c++));if(c===t.maxSlots){t.status="lost",t.failTip=If(t),this.events?.push({type:"level_lost",level:t.level});break}if(c===t.maxSlots-1&&!this.warned&&this.events?.push({type:"slot_jam_warn",occupiedSlots:c}),this.warned=c===t.maxSlots-1,r<=xn||i&&l===1/0)break;let h=Math.min(l,r);if(!i){if(t.autoRotateResumeIn>0)h=Math.min(h,t.autoRotateResumeIn),t.autoRotateResumeIn-=h;else if(t.autoRotate){if(t.needsRotate){const d=Math.floor((t.elapsedSec+xn)*120)+1;for(const p of t.cannons)p?.state!=="waiting"||!t.exposedColorCounts[p.color]||(p.fireCooldown<=xn&&(p.fireCooldown=d/120-t.elapsedSec),h=Math.min(h,p.fireCooldown))}this.setTurntableAngle(t.turntableAngle+t.autoRotateSpeed*h)}t.elapsedSec+=h,l===1/0&&(t.idleSinceHitSec+=h,t.idleSinceHitSec>Df+xn&&(t.combo=0))}for(const d of t.cannons)d?.state==="charging"?d.chargeProgress+=h/(d.chargeDuration??no):d&&(d.fireCooldown=Math.max(0,d.fireCooldown-h));r-=h}}}function Uf(n,e){const t=[];for(const i of n.blocks)if(i.id!==e)for(const s of ks(n,i))!s.distance||zs(n,i,s.r,s.c)||t.push({blockId:i.id,gateId:"",targetR:s.r,targetC:s.c,distance:s.distance});return t.sort((i,s)=>i.distance-s.distance)}function Vo(n,e){const t=n.blocks.find(r=>r.id===e.blockId),i=n.exposedColorCounts[t.color],s=n.cannons.some(r=>r?.color===t.color);return(i>=t.ammo?100:i?50:0)+(s?30:0)+(t.hasKey?20:0)+Math.min(15,i)-e.distance}function Of(n,e,t){const i=l=>l.blocks.map(c=>c.r*l.cols+c.c).join(","),s=new Set([i(n)]);let r=[{board:n}],a,o=-1;for(let l=1;l<=3&&r.length;l++){const c=[];let h,d=-1/0;for(const{board:p,first:m,moved:g}of r){const v=Uf(p,g);l===2&&v.length>o&&(o=v.length,a=m);for(const u of v){if(!m&&t&&u.blockId===t.blockId&&u.targetR===t.fromR&&u.targetC===t.fromC)continue;const f=p.blocks.map(b=>b.id===u.blockId?{...b,r:u.targetR,c:u.targetC}:b),M={...p,blocks:f},x=i(M);if(!s.has(x)){s.add(x);for(const b of Ga(M)){if(!e(b))continue;const T=Vo(M,b);T>d&&(d=T,h=m??u)}if(s.size>=512)return h??a;!h&&l<3&&c.push({board:M,first:m??u,moved:u.blockId})}}}if(h)return h;r=c}return a}function Bf(n,e){if(n.status!=="playing")return null;const t=!n.cannons.includes(null),i=n.cannons.filter(v=>v&&!n.exposedColorCounts[v.color]).length,s=!t&&i===n.maxSlots-1,r=t||s?new Set(n.blocks.filter(v=>!v.iceCount&&!v.draining&&n.gates.some(u=>!u.locked&&u.color===v.color)&&(n.cannons.some(u=>u?.color===v.color)||s&&n.exposedColorCounts[v.color]>=v.ammo)).map(v=>v.id)):void 0;if(r?.size===0)return null;const a=v=>!r||r.has(v.blockId),o=Ga(n).filter(a).sort((v,u)=>Vo(n,u)-Vo(n,v)),l=n.tutorialActive&&Bn(n.level).tutorialHint,h=l&&o.find(v=>v.blockId===l.blockId&&v.gateId===l.gateId)||o[0]||Of(n,a,e);if(!h)return null;const{blockId:d,gateId:p,targetR:m,targetC:g}=h;return{blockId:d,gateId:p,targetR:m,targetC:g}}function Gl(n,e){return e&&n.cannons.some(t=>t?.color===e)?!1:!n.cannons.includes(null)&&(n.needsRotate||n.cannons.some(t=>t&&t.state!=="waiting"))}function Vl(n){if(!n.tools.melt||n.status!=="playing")return null;const e=n.gates.find(i=>i.locked);if(e)return{gateId:e.id};let t;for(const i of n.blocks)i.iceCount>(t?.iceCount??0)&&(t=i);return t?{blockId:t.id}:null}function kf(n){if(n.state.cannons.includes(null))return!1;const e=n.fork(),t=e.state,i=t.autoRotate?t.autoRotateResumeIn+2*Math.PI/t.autoRotateSpeed:0;let s=0;for(;t.status==="playing"&&!t.cannons.includes(null);){const r=t.remainingVoxels;if(e.advance(.5),s=t.remainingVoxels===r?s+.5:0,s>=i+.5)break}return t.status==="lost"}function zf(n,e){return n.remainingVoxels===e.remainingVoxels&&n.cannons.every((t,i)=>{const s=e.cannons[i];return t&&s&&t.ammo===s.ammo&&t.fireCooldown===s.fireCooldown&&t.chargeProgress===s.chargeProgress})}class Hf{constructor(e=1,t=Bs.length){N(this,"engine");N(this,"lastSlide");N(this,"history",[]);N(this,"events",[]);const i=Bn(t).level;this.engine=Mr.start(Bn(Math.min(e,i)),i,this.events)}getState(){return Su(this.engine.state,!0)}reset(e=this.engine.state.level){const{maxLevels:t}=this.engine.state;this.history.length=this.events.length=0,this.lastSlide=void 0,this.engine=Mr.start(Bn(Math.min(e,t)),t,this.events)}tick(e){Number.isFinite(e)&&e>0&&this.engine.advance(e)}flushAnimations(){this.engine.advance()}drainEvents(){return this.events.splice(0)}getExposedVoxels(){return this.engine.exposed().map(e=>({...e}))}getExposedColors(){return{...this.engine.state.exposedColorCounts}}getTurntableAngle(){return this.engine.state.turntableAngle}setTurntableAngle(e,t=0){this.engine.setTurntableAngle(e,t)}rotateTurntableBy(e){this.setTurntableAngle(this.getTurntableAngle()+e,1.8)}setAutoRotate(e){this.engine.state.autoRotate=e}getTargetableVoxels(e=this.getTurntableAngle(),t){return this.engine.getTargetableVoxels(e,t).map(i=>({...i}))}getWaveQueueState(){const{blocks:e,spawnQueue:t,initialTotalCells:i,totalSpawnedCount:s,cannons:r,golemVoxels:a,shotsPerCell:o}=this.engine.state,l=pr();let c=o===ui;const h=m=>{let g=0;for(const v of m){const u=v.cells.length*ui;v.ammo!==u&&(c=!1),l[v.color]+=u,g+=v.cells.length}return g},d=h(e),p=h(t);for(const m of r)m&&(l[m.color]+=m.ammo);for(const m of a)m.alive&&l[m.color]--;return{shotsPerCell:o,initialTotalCells:i,totalSpawnedCount:s,queueRemainingBlocks:t.length,queueRemainingCells:p,onBoardBlocks:e.length,onBoardCells:d,nextPreview:t.slice(0,3).map(({id:m,color:g,cells:v,ammo:u,hasKey:f,iceCount:M,axisLock:x})=>({id:m,color:g,cells:v.map(b=>({...b})),ammo:u,hasKey:f,iceCount:M,axisLock:x})),exact1to1Verified:c&&Ta.every(m=>l[m]===0)}}get3DVoxelStats(){const e=this.engine.state;return{total:e.totalVoxels,remaining:e.remainingVoxels,exposedByColor:{...e.exposedColorCounts},frontFacingByColor:{...e.frontFacingColorCounts},turntableAngle:e.turntableAngle,autoRotate:e.autoRotate,needsRotate:e.needsRotate}}getReachablePositions(e){const t=this.engine.state,i=t.blocks.find(s=>s.id===e);return i?ks(t,i).map(({r:s,c:r})=>({r:s,c:r})):[]}canSlideTo(e,t,i){return this.getReachablePositions(e).some(s=>s.r===t&&s.c===i)}findMatchingGateAt(e,t,i){const s=zs(this.engine.state,e,t,i);return s&&{...s}}findDrainPath(e,t){const i=this.engine.state,s=i.blocks.find(r=>r.id===e);return s?dr(i,s,t):null}snapshot(){const e=this.engine.state;if(!e.tools.undo)return;this.history.push({engine:this.engine.fork(this.events),lastSlide:this.lastSlide});const t=this.history.length-e.tools.undo;t>0&&(this.history[t].engine.state.cannons.includes(null)?this.history.splice(0,t):zf(this.history[t-1].engine.state,e)&&this.history.splice(t-1,1)),e.canUndo=!0}undo(){const{status:e,tools:t,hintsUsed:i,undosUsed:s,autoRotate:r,turntableAngle:a,autoRotateResumeIn:o}=this.engine.state;if(!t.undo||!this.history.length)return!1;do{const{engine:c,lastSlide:h}=this.history.pop();this.engine=c,this.lastSlide=h,c.state.autoRotate=r,c.state.autoRotateResumeIn=o,c.setTurntableAngle(a)}while(e==="lost"&&this.history.length&&kf(this.engine));const l=this.engine.state;return l.tools={...t,undo:t.undo-1,melt:l.tools.melt},l.hintsUsed=i,l.undosUsed=s+1,l.canUndo=l.tools.undo>0&&this.history.length>0,this.events.length=0,!0}melt(){const e=this.engine.state,t=Vl(e);if(!t)return!1;if(this.snapshot(),"gateId"in t){const i=e.gates.find(s=>s.id===t.gateId);i.locked=!1,this.events.push({type:"gate_unlock",gateId:i.id})}else{const i=e.blocks.find(s=>s.id===t.blockId);i.iceCount=0,this.events.push({type:"ice_melt",blockId:i.id,remainingIce:0})}return e.tools.melt--,e.meltsUsed++,e.hintMove=null,!0}resolveMove(e){const t=this.engine.state,[i,s,r,a,o]=e.split(":");if(o!==void 0)return null;const l=t.blocks.find(m=>m.id===s);if(!l||l.draining||l.iceCount>0)return null;const c=Tr(t,l.color)>=0;let h;if(i==="slide"&&/^\d+$/.test(r)&&/^\d+$/.test(a))h={r:Number(r),c:Number(a)};else if(i==="drain"&&r&&(a===void 0||a==="drag")&&c){const m=dr(t,l,r);return m&&{blockId:s,...m,viaDrag:a==="drag"}}else if(i==="tap_block"&&r===void 0){const m=dr(t,l);if(m&&c)return{blockId:s,...m};if(m||(h=Rf(t,l),!h))return null}else return null;const d=_u(t,l,h.r,h.c);if(!d)return null;const p=c?zs(t,l,h.r,h.c)?.id??"":"";return!p&&h.r===l.r&&h.c===l.c?null:{blockId:s,gateId:p,targetR:h.r,targetC:h.c,path:d}}applyAction(e){const t=this.engine.state,i=r=>{const{combo:a,status:o}=this.engine.state;return{accepted:r,clearedCount:0,combo:a,status:o}};if(e==="ui:retry")return this.reset(),i(!0);if(e==="ui:next"&&t.level<t.maxLevels)return this.reset(t.level+1),i(!0);if(e==="tool:undo")return i(this.undo());if(t.status!=="playing")return i(!1);if(e==="ui:autorotate")return this.setAutoRotate(!t.autoRotate),i(!0);if(e==="tool:melt")return i(this.melt());if(e==="tool:hint"){if(t.hintMove)return i(!0);if(!t.tools.hint)return i(!1);const r=Bf(t,this.lastSlide);return r?(t.hintMove=r,t.tools.hint--,t.hintsUsed++,i(!0)):i(!1)}const s=this.resolveMove(e);if(!s)return i(!1);if(this.snapshot(),this.lastSlide=void 0,!s.gateId){const r=t.blocks.find(a=>a.id===s.blockId);this.lastSlide={blockId:r.id,fromR:r.r,fromC:r.c}}return this.engine.move(s),i(!0)}}function Gf(n,e){const t=n.getState(),i=e.getControls();if(e.rulesOpen)return i;if(e.selecting)return i.filter(c=>c.id.startsWith("level:"));if(t.status!=="playing"){const c=t.level===t.maxLevels||e.justCompletedAll,h=t.status==="lost"?"ui:retry":c?"ui:levels":"ui:next";return i.filter(d=>d.id==="ui:skip"||d.id===h)}const s=[],r=[],a=[],o=[];for(const c of t.blocks){if(c.iceCount||c.draining||!e.isBlockInteractable(c.id))continue;const h=n.findDrainPath(c.id);if(h&&Tr(t,c.color)>=0)(t.frontFacingColorCounts[c.color]?s:t.exposedColorCounts[c.color]?r:a).push(e.blockTarget(c));else{if(h&&Gl(t,c.color))continue;n.getReachablePositions(c.id).length>1&&o.push(e.blockTarget(c))}}const l=[...s,...r,...a,...o];return l.length?l:t.blocks.length?i.filter(c=>c.id==="tool:undo"&&t.canUndo||c.id==="tool:melt"&&t.tools.melt>0&&(t.gates.some(h=>h.locked)||t.blocks.some(h=>h.iceCount))):i.filter(c=>c.id==="ui:fast")}function Vf(n,e,t,i,s){const r=a=>{const{left:o,top:l}=t.getBoundingClientRect();return a.map(c=>({...c,x:c.x+o,y:c.y+l}))};window.__GAME_DEBUG__={...s,version:"1.0",getTutorialState:()=>{const{left:a,top:o}=t.getBoundingClientRect(),{targetRect:l,handX:c,handY:h,...d}=e.getTutorialVisuals();return{...s.getTutorialState(),...d,handX:c===null?null:c+a,handY:h===null?null:h+o,targetRect:l&&{...l,x:l.x+a,y:l.y+o}}},isRulesOpen:()=>e.rulesOpen,getLayoutMetrics:()=>e.getLayoutMetrics(),getSlideAnimTelemetry:()=>e.getSlideAnimTelemetry(),getWaveQueueState:()=>n.getWaveQueueState(),getState:()=>n.getState(),getInteractiveTargets:()=>r(Gf(n,e)),getControls:()=>r(e.getControls()),loadLevel:i,resetLevel:()=>i(n.getState().level),getTurntableAngle:()=>n.getTurntableAngle(),get3DVoxelStats:()=>n.get3DVoxelStats(),getStageRect:()=>{const{left:a,top:o}=t.getBoundingClientRect(),{x:l,y:c,w:h,h:d}=e.stageRect;return{x:l+a,y:c+o,w:h,h:d}}}}const es=1300,xu=["#F3D3A6","#E0B078","#C48A52","#8E5A31"],Ii={background:["#FFF8EC","#FFF1D9","#FFE3BE"],ink:"#4A2C2A",inkSoft:"#7A503C",wood:xu,tile:"#FFF6E6",tileAlt:"#F7E7CE",bevel:"#DFC19A",card:"#FFFDF7",border:"#D7A46E"},Ze={red:{main:"#FF4D6D",light:"#FF9AB0",dark:"#D9264B",deep:"#881337",glow:"rgba(255, 77, 109, 0.55)",rune:"diamond"},green:{main:"#22C55E",light:"#86EFAC",dark:"#15803D",deep:"#14532D",glow:"rgba(34, 197, 94, 0.55)",rune:"leaf"},blue:{main:"#3B82F6",light:"#93C5FD",dark:"#1D4ED8",deep:"#1E3A8A",glow:"rgba(59, 130, 246, 0.55)",rune:"droplet"},amber:{main:"#F59E0B",light:"#FDE68A",dark:"#D97706",deep:"#92400E",glow:"rgba(245, 158, 11, 0.55)",rune:"star"},purple:{main:"#9B5DE5",light:"#D8B4FE",dark:"#7C3AED",deep:"#4C1D95",glow:"rgba(155, 93, 229, 0.58)",rune:"grape"},cocoa:{main:"#5E3828",light:"#B07D62",dark:"#3D2217",deep:"#23110B",glow:"rgba(138, 86, 58, 0.56)",rune:"cocoa"}},gi=Object.keys(Ze),qs=Math.PI*2,[wa,Gc,Wl,ts]=xu,{ink:We,inkSoft:Xl}=Ii,ft="#FFFFFF",mr=n=>Math.max(0,Math.min(n,1));function kn(n,e,t,i,s,r){n.beginPath(),n.roundRect(e,t,i,s,Math.max(0,Math.min(r,i/2,s/2)))}function Dt(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Ys(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Dt(n,t,i)}function Lt(n,e,t,i,s,r,a,o,l=1){kn(n,e,t,i,s,r),Ys(n,a,o,l)}function dt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,qs),Ys(n,s,r,a)}function Le(n,e,t,i,s,r,a,o){const l=n.createLinearGradient(e,t,i,s);return l.addColorStop(0,r),o&&l.addColorStop(.52,a),l.addColorStop(1,o??a),l}function Ge(n,e,t,i,s,r,a,o=1,l=0){n.beginPath(),n.ellipse(e,t,i,s,l,0,qs),Ys(n,r,a,o)}const Vc=new Map;function bu(n){let e=Vc.get(n);return e||(e=new Path2D(n),Vc.set(n,e)),e}function ie(n,e,t,i,s=1){const r=bu(e);t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function on(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),ie(n,"M0 -1 Q.09 -.06 .85 0 Q.09 .06 0 1 Q-.09 .06 -.85 0 Q-.09 -.06 0 -1Z",ft),n.restore()}const Ni={0:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],1:[[1,3,4,0,4,12],[1,12,7,12]],2:[[0,2,2,0,6,0,8,2,8,4,0,11,0,12,8,12]],3:[[0,1,2,0,6,0,8,2,8,4,6,6,3,6],[6,6,8,8,8,10,6,12,2,12,0,11]],4:[[6,12,6,0,0,8,8,8]],5:[[8,0,1,0,0,6,3,5,6,5,8,7,8,10,6,12,2,12,0,11]],6:[[7,0,4,0,0,5,0,10,2,12,6,12,8,10,8,7,6,5,3,5,0,7]],7:[[0,0,8,0,3,12]],8:[[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],9:[[1,12,4,12,8,7,8,2,6,0,2,0,0,2,0,5,2,7,5,7,8,5]],"+":[[0,6,8,6],[4,2,4,10]],"=":[[0,3.5,8,3.5],[0,8.5,8,8.5]],"&":[[8,12,1,4,1,2,3,0,5,0,7,2,7,3,0,9,0,10,2,12,4,12,8,7]],"%":[[0,12,8,0],[0,1,.35,1.5],[7.65,10.5,8,11]],"°":[[3,0,5,0,6,1,6,3,5,4,3,4,2,3,2,1,3,0]],"±":[[0,4,8,4],[4,0,4,8],[0,12,8,12]],"?":[[0,2,2,0,6,0,8,2,8,4,4,7,4,8],[4,11.5,4,12]],A:[[0,12,0,5,3,0,5,0,8,5,8,12],[0,7,8,7]],B:[[0,0,6,0,8,2,8,4,6,6,0,6],[6,6,8,8,8,10,6,12,0,12,0,0]],C:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10]],D:[[0,0,5,0,8,3,8,9,5,12,0,12,0,0]],E:[[8,0,0,0,0,12,8,12],[0,6,6,6]],F:[[8,0,0,0,0,12],[0,6,6,6]],G:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10,8,7,5,7]],H:[[0,0,0,12],[0,6,8,6],[8,0,8,12]],I:[[1,0,7,0],[4,0,4,12],[1,12,7,12]],J:[[2,0,8,0,8,10,6,12,2,12,0,10]],K:[[0,0,0,12],[8,0,0,7],[3,5,8,12]],L:[[0,0,0,12,8,12]],M:[[0,12,0,0,4,7,8,0,8,12]],N:[[0,12,0,0,8,12,8,0]],P:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7]],Q:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0],[5,9,8,12]],R:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7],[4,7,8,12]],S:[[8,1,6,0,2,0,0,2,0,4,2,6,6,6,8,8,8,10,6,12,2,12,0,11]],T:[[0,0,8,0],[4,0,4,12]],U:[[0,0,0,10,2,12,6,12,8,10,8,0]],V:[[0,0,0,4,4,12,8,4,8,0]],W:[[0,0,0,12,4,6,8,12,8,0]],X:[[0,0,8,12],[8,0,0,12]],Y:[[0,0,4,6,8,0],[4,6,4,12]],Z:[[0,0,8,0,0,12,8,12]]," ":[],"-":[[1.5,6,6.5,6]],"—":[[0,6,8,6]],"(":[[6,0,3,3,3,9,6,12]],")":[[2,0,5,3,5,9,2,12]],",":[[4,10,3,12]],"'":[[4,0,4,3]],"·":[[4,6,4,6.5]],".":[[4,11,4,12]],":":[[4,3,4,4],[4,9,4,10]],"/":[[0,12,8,0]],"!":[[4,0,4,7],[4,11,4,12]]};Ni.O=Ni[0];Ni["×"]=Ni.X;for(const n of Object.keys(Ni))Ni[n.toLowerCase()]=Ni[n];function Yt(n,e,t,i,s,r,a,o=1/0){if(!e||s<=0||o<=0)return;a===void 0&&r!==We&&r!==Xl&&(a=We),n.save(),n.lineJoin=n.lineCap="round";const l=Math.min(s/15,o/(e.length*12));n.beginPath();for(let c=0;c<e.length;c++){const h=Ni[e[c]];if(!h){n.textAlign="center",n.textBaseline="middle",n.font="900 "+s+"px system-ui, sans-serif";const m=Number.isFinite(o)?o:2*s*e.length;a&&(n.lineWidth=s*.2,n.strokeStyle=a,n.strokeText(e,t,i,m)),n.fillStyle=r,n.fillText(e,t,i,m),n.restore();return}const d=t+(12*c-6*e.length+2)*l,p=i-6*l;for(let m=0;m<h.length;m++){const g=h[m];n.moveTo(d+g[0]*l,p+g[1]*l);for(let v=2;v<g.length;v+=2)n.lineTo(d+g[v]*l,p+g[v+1]*l)}}a&&Dt(n,a,l*5.65),Dt(n,r,l*2.85),n.restore()}function Wo(n,e,t,i,s,r=!1){if(i<=0)return 0;const a=s==="hard",o=s==="boss",l=r?32:s==="relief"?108:96,c=a?"#A61D37":o?"#512284":"#096047",h=a?Le(n,0,1,0,31,"#FF9341","#FA402E","#CD1542"):o?Le(n,0,1,0,31,"#C98AFF","#8437DE","#56249D"):Le(n,0,1,0,31,"#7CF2BF","#12B787","#078864");n.save(),n.translate(e,t),n.scale(i/32,i/32),n.lineJoin=n.lineCap="round";const d=Le(n,0,4,0,28,"#FFFFCA","#FFDB49","#FF9D17");Lt(n,0,0,l,32,16,c),o&&Lt(n,.8,.8,l-1.6,29.7,15,d);const p=o?2.6:1.4;return Lt(n,p,p,l-2*p,31.3-2*p,16-p,h),ie(n,"M6 10Q9 4 16 4",null,"#FFFFFFA6",1.8),r||Yt(n,a?"HARD":o?"BOSS":"BONUS",(l+23)/2,15.8,17,ft,c),n.translate(16,15.7),a?(ie(n,"M-2 -12Q6 -8 5 -2L8 -5C17 14 -13 17 -9 1L-6 -5L-5 -1Q0 -6 -2 -12Z",d,c,1.4),ie(n,"M1 -2C1 2 -5 3 -3 8Q0 12 3 8Q6 4 1 -2Z",ft)):o?(ie(n,"M-11 -7L-5 -2L0 -10L5 -2L11 -7L8 7H-8Z",d,c,1.4),ie(n,"M-7 8H7",null,"#FFF195",2.4),ie(n,"M0 -3L2.8 1L0 4L-2.8 1Z","#A136AF"),on(n,8,-7,5)):(ie(n,"M0 -11L3.4 -4L11 -3L5.5 2.5L7 10L0 6.5L-7 10L-5.5 2.5L-11 -3L-3.4 -4Z",d,c,1.4),on(n,-2,-2,4.5)),n.restore(),l*i/32}function Wf(n,e,t,i,s){const r=String(s),a=i*(r.length>1?2.34:1.95);Lt(n,e-a/2,t-i*.86,a,i*1.92,i*.73,"#C67932",We,i*.16),Lt(n,e-a*.48,t-i*.86,a*.96,i*1.65,i*.66,Le(n,e,t-i,e,t+i,"#FFFFCF","#FFDB66","#FFAB32")),Yt(n,r,e,t-i*.04,i*1.2,We,void 0,a*.85)}function _i(n,e,t,i,s,r=1){if(s<=0||r<=0)return;const a=Ze[e];switch(n.save(),n.translate(t,i),n.scale(s/100,s/100),n.globalAlpha*=mr(r),n.lineJoin=n.lineCap="round",e){case"red":n.rotate(.38),ie(n,"M0 -28 C-35 -38 -54 -10 -24 30 Q0 66 24 30 C54 -10 35 -38 0 -28Z",Le(n,-20,-27,17,40,"#FFB5AB","#FF5360","#DF223E"),a.deep,5.8),ie(n,"M-28 -7 Q-26 -17 -18 -18",null,"#FFF5E2",5);for(let o=0;o<3;o++)for(let l=0;l<3-o;l++)Ge(n,(l-1+o/2)*16,o*14,2.8,4.3,"#FFE7D7");ie(n,"M-2 -32 Q-12 -57 -18 -46 Q-20 -42 -12 -35 Q-37 -41 -31 -32 Q-27 -24 -14 -23 Q-21 -12 -12 -13 Q-3 -14 2 -23 Q17 -13 24 -19 Q27 -22 17 -29 Q37 -37 27 -40 Q16 -43 4 -34Z",Le(n,0,-45,0,-16,"#D8FD6F","#55B535"),"#355921",4.8);break;case"green":n.rotate(.58),Ge(n,0,0,39,46,"#84D737",a.deep,5.4),Ge(n,0,0,32,39,Le(n,0,-38,0,39,"#EBFD99","#B4E64F"));for(let o=0;o<12;o++){const l=o*qs/12;Ge(n,Math.cos(l)*21,Math.sin(l)*26,4.8,2.5,We,void 0,1,l)}Ge(n,0,0,13,17,"#FFFBC1"),ie(n,"M-31 -13 Q-27 -27 -16 -32",null,"#FFFFFFA6",4.2);break;case"blue":n.rotate(-.24),Ge(n,0,4,42,41,Le(n,-14,-32,14,42,"#ADD9FF","#5484EC","#3440B8"),a.deep,5.4),ie(n,"M-22 -19 Q-27 -27 -13 -28 L-10 -37 Q-9 -44 1 -38 L8 -35 Q26 -43 23 -30 L21 -25 Q36 -14 20 -13 L12 -13 Q5 -1 -3 -12 L-6 -16Z","#3965BB",a.deep,4.4),Ge(n,3,-25,9,5,a.deep),Ge(n,-24,-4,5.1,9,"#F5FCFF",void 0,1,.46),dt(n,-15,-12,2.5,ft),ie(n,"M7 34 Q21 32 29 20",null,"#729BFF",4);break;case"amber":ie(n,"M-33 17 C-27 6 -36 -16 -15 -28 C2 -39 32 -29 36 -6 C41 26 9 48 -25 41 Q-51 34 -33 17Z",Le(n,-20,-30,20,36,"#FFF697","#FFD12D","#FF9E14"),a.deep,5.5),ie(n,"M4 -29 Q-1 -43 -8 -43",null,Xl,5.2),ie(n,"M4 -30 Q24 -56 43 -30 Q24 -18 4 -30Z",Le(n,10,-42,28,-24,"#C6F469","#58C549"),"#3E6119",4.8),ie(n,"M-22 -3 Q-21 -16 -9 -19",null,"#FFFFDE",5.6),on(n,12,9,12);break;case"purple":{const o=Le(n,-7,-14,6,15,"#F6D5FF",a.main,"#6824BC");for(let l=2;l>=0;l--)for(let c=0;c<3-l;c++)n.save(),n.translate((c-1+l/2)*29,-13+l*23),dt(n,0,0,15.6,o,a.deep,3.6),ie(n,"M-10 -2 Q-9 -9 -2 -10",null,"#FFF9FF",4.3),ie(n,"M4 10 Q10 8 10 3",null,"#E0ABFF",2.1),n.restore();ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#355921",7),ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#98D937",3),ie(n,"M-1 -30 Q6 -51 32 -45 Q25 -43 29 -37 Q18 -23 -1 -30Z",Le(n,8,-47,17,-26,"#DBFF76","#45B43D"),"#315925",3.7),ie(n,"M1 -31 Q8 -36 19 -39",null,"#F3FFB1",2.3);break}case"cocoa":{const o="M9 -45C-25 -39 -15 -23 -31 -14C-48 -3 -48 24 -33 36C-22 45 22 45 33 36C49 21 44 -2 29 -14Q2 -28 9 -45Z";ie(n,o,null,"#FFE6AD",10),ie(n,o,Le(n,-12,-27,12,39,"#CE8B63",a.main,a.dark),a.deep,4),ie(n,"M-31 20C-18 30 34 18 29 3C24 -12 -13 11 -19 1Q-25 -9 11 -18",null,"#FFDB89",9),ie(n,"M-22 23Q-9 26 7 20 M-18 -5Q-13 -10 -6 -11",null,"#FFFCDF",4),Ge(n,-31,5,4.5,7.5,ft,void 0,1,.31),on(n,18,-12,10);break}}n.restore()}function Xf(n,e){const t=Ze[e],i=t.deep+"59";for(let s=0;s<4;s++){const r=s%2?70:30,a=s<2?29:69;Ge(n,r,a+4,17,16,i),e==="purple"?(Ge(n,r,a+1,16.7,17.5,Le(n,r-5,a-16,r+6,a+17,"#F6D5FF","#B06BFC","#6724BE"),t.deep,2.3),Ge(n,r+6,a-14,8,4,"#B7EF5B","#36561F",1.8,-.54),Ge(n,r-7,a-5,3.4,5.2,ft,void 0,1,.57),dt(n,r-1,a-9,1.85,ft)):(_i(n,e,r,a,e==="red"?42:39),(e==="red"||e==="amber")&&Ge(n,r-7,a-4,2.2,3.6,"#FFFADF",void 0,1,.53))}}function yu(n,e,t,i,s){if(i<=0)return;const r=Math.min(22,Math.max(14,i*.34)),a=String(s),o=r*(.52+.54*a.length);n.save(),Lt(n,e-o/2,t-r/2,o,r,r/2,"#311C30","#FFF6CC",r*.09),Yt(n,a,e,t,r*.69,"#FFF5A6","#311C30",o-r*.3),n.restore()}function Eu(n,e,t,i=0,s=0){const r=t/2,a=r-i;n.beginPath();for(const{dr:o,dc:l}of e){const c=(d,p)=>!e.some(m=>m.dr===d&&m.dc===p),h=[c(o-1,l),c(o,l+1),c(o+1,l),c(o,l-1)];n.save(),n.translate((l+.5)*t,(o+.5)*t);for(let d=0;d<4;d++)h[d]&&(h[(d+3)%4]?(n.moveTo(-a,-a+s),s&&n.arcTo(-a,-a,0,-a,s)):n.moveTo(-r-i,-a),n.lineTo(h[(d+1)%4]?a-s:r+i,-a)),n.rotate(Math.PI/2);n.restore()}}function qf(n,e,t,i,s,r){n.save(),n.translate(e,t),n.beginPath();for(const{dr:l,dc:c}of i)n.rect(c*s,l*s,s,s);n.clip();const a=.5-.5*Math.cos(r),o=n.globalAlpha;n.lineCap=n.lineJoin="round",Eu(n,i,s,Math.min(2.5,s*.045),s*.15),n.shadowColor="#67E8F9",n.shadowBlur=5+6*(1-a),n.globalAlpha=o*(.98-.35*a),Dt(n,"#67E8F9",10-2*a),n.shadowColor="#FFD645",n.shadowBlur=3+9*a,n.globalAlpha=o*(.62+.38*a),Dt(n,"#FFD645",2.5+3*a),n.shadowBlur=0,Dt(n,"#FFFCE0",1+1.3*a),n.restore()}function Yf(n,e,t,i,s,r,a,o="#FFE066"){if(i<=0||s<=0)return;n.save();const l=n.globalAlpha,c=.5-.5*Math.cos(a),h=.5-.5*Math.cos(a*2),d=6+10*h+c*3;n.shadowColor="#67E8F9",n.shadowBlur=5+h*12,n.globalAlpha=l*(.95-.7*h),kn(n,e-d,t-d,i+d*2,s+d*2,r+d),Dt(n,"#67E8F9",3+3*h),Dt(n,ft,1.4);const p=1.5+3*c;n.shadowColor=o,n.shadowBlur=4+16*c,n.globalAlpha=l*(.62+.38*c),kn(n,e-p,t-p,i+p*2,s+p*2,r+p),Dt(n,o,3+5*c),n.shadowBlur=0,Dt(n,"#FFFFE6",1+1.6*c),n.restore()}function wi(n,e,t,i,s,r={}){if(i<=0)return;const a=Ze[s];n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round";const o=Math.min(6,180/i),l=o*.5+.68,c=r.connectLeft?-30:l,h=r.connectTop?-30:l,d=r.connectRight?130:100-l,p=r.connectBottom?130:100-l,m=d-c,g=p-h,v=l+o/2,u=r.connectLeft?-v:0,f=r.connectTop?-v:0;if(n.beginPath(),n.rect(u,0,100-u+(r.connectRight?v:0),100),n.rect(0,f,100,100-f+(r.connectBottom?v:0)),n.clip(),kn(n,c,h,m,g,19),Dt(n,We,o),n.beginPath(),n.rect(-.4,-.4,100.8,100.8),n.clip(),kn(n,c+o/2,h+o/2,m-o,g-o,19-o/2),Ys(n,a.main+"F3"),n.save(),n.clip(),!r.connectTop){const x=n.createRadialGradient(50,0,1,50,0,50);x.addColorStop(0,a.light),x.addColorStop(1,a.light+"00"),n.fillStyle=x,n.fillRect(0,0,100,50)}if(!r.connectBottom){const x=n.createRadialGradient(50,100,1,50,100,50);x.addColorStop(0,a.dark),x.addColorStop(1,a.dark+"00"),n.fillStyle=x,n.fillRect(0,50,100,50)}n.restore(),kn(n,c+3.6,h+3,m-7.2,g-11,15.5),Dt(n,"#FFFFFF57",2.6);const M=n.createRadialGradient(50,49,2,50,49,45);M.addColorStop(0,"#FFFBE98C"),M.addColorStop(1,"#FFFFFF00"),dt(n,50,49,45,M),!r.connectTop&&!r.connectLeft&&(ie(n,"M11 26 Q11 11 26 11 L37 11",null,"#FFFFFFEB",6.3),dt(n,46,11,2.7,ft)),r.connectBottom||(ie(n,"M8 79 Q50 90 92 79 C83 95 17 95 8 79Z","#FFFFFF43"),r.connectRight||ie(n,"M76 87 Q87 87 88 78",null,"#FFFFFF8C",3.8)),r.showRune!==!1&&(r.berryCount===1?_i(n,s,50,49,61):Xf(n,s)),n.restore()}function pa(n,e,t,i,s,r,a,o){if(!a.length||i<=0||s<=0)return;let l=1/0,c=1/0,h=-1/0,d=-1/0;for(const F of a)l=Math.min(l,F.dr),h=Math.max(h,F.dr),c=Math.min(c,F.dc),d=Math.max(d,F.dc);const p=d-c+1,m=h-l+1,g=(o?.iceCount??0)>0,v=+!!o?.hasKey+Number(g)+ +!!o?.axisLock,u=Math.min(i,s)*.065,f=Math.min(6.5,s*.235,i*.16),M=v?Math.min(f,i*.12,s/(2.2*v)):0,x=Math.max(u,M*2.1),b=o?.showCount?f*2.6:u,T=i-x-b,S=Math.min(T/p,(s-u*2)/m),_=e+x+(T-p*S)/2,y=t+(s-m*S)/2,R=Ze[r];n.save(),n.lineJoin=n.lineCap="round";const w=Le(n,0,0,0,S,R.light,R.main,R.dark);for(const F of a)n.save(),n.translate(_+(F.dc-c)*S,y+(F.dr-l)*S),Lt(n,.06*S,.06*S,S*.88,S*.88,S*.22,w,R.deep,Math.min(1.4,S*.12)),Lt(n,S*.17,S*.16,S*.45,S*.13,S*.07,"#FFFFFFD9"),n.restore();v&&(n.translate(e+M*1.06,t+M*1.06),n.scale(M,M),o?.hasKey&&(Va(n,0,0,1),n.translate(0,2.1)),g&&(dt(n,0,0,.93,"#68DAFF","#166695",.14),ie(n,"M0 -.69V.69M-.6 -.35L.6 .35M-.6 .35L.6 -.35",null,ft,.22),n.translate(0,2.1)),o?.axisLock&&(o.axisLock==="vertical"&&n.rotate(Math.PI/2),dt(n,0,0,.93,Xl,We,.14),ie(n,"M-.64 0H.64M-.32 -.32L-.64 0L-.32 .32M.32 -.32L.64 0L.32 .32",null,ft,.23))),n.restore(),o?.showCount&&Yt(n,String(a.length*ui),e+i-1.28*f,t+s-f,1.46*f,ft,We,2.27*f)}function so(n,e,t,i,s){n.save(),n.translate(e,t),n.rotate(i),n.beginPath(),n.moveTo(0,0),n.lineTo(s*.35,3),n.lineTo(s*.61,-4),n.lineTo(s,2),n.moveTo(s*.35,3),n.lineTo(s*.44,12),n.lineTo(s*.59,17),Dt(n,We,5.2),Dt(n,"#FFFDED",1.9),n.restore()}function Au(n,e,t,i,s){s<=0||i<=0||(n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round",Lt(n,3,3,94,94,17,Le(n,8,0,92,100,"#E3FDFFAB","#A0EFFF49","#86DEFF8C"),"#358EC2",4),Lt(n,7,7,86,86,13,"#00000000","#E2FFFFED",3.6),n.save(),n.clip(),ie(n,"M0 6H62L22 17L7 55Z M102 1V64L84 24L64 5Z M4 97V56L19 83L44 96Z","#D9FBFFDD"),ie(n,"M7 86L19 71L15 60L27 48M19 71L32 68M89 11L74 22L78 31L72 37",null,"#F5FFFFDF",2.6),ie(n,"M13 41L43 11H54L11 54Z","#FFFFFF42"),on(n,82,17,12),on(n,16,78,8),n.restore(),dt(n,81,81,16.5,"#146298","#E9FFFF",3.4),Yt(n,String(s),81,81,20,ft,"#084872"),n.restore())}function Tu(n,e,t,i,s){n.save(),n.translate(e,t),s&&n.rotate(Math.PI/2),n.scale(i/100,i/100),n.lineJoin="round";for(const r of[-1,1]){const a=s?r*5:0;n.beginPath(),n.moveTo(47*r,a),n.lineTo(29*r,a-13),n.lineTo(32*r,a),n.lineTo(29*r,a+13),n.closePath(),Ys(n,"#FFF5DA",We,3)}n.restore()}function Va(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),n.lineCap=n.lineJoin="round",dt(n,0,1,47,Le(n,0,-45,0,47,"#FFFCD1","#FFE374","#F39D29"),We,6),dt(n,0,0,39,"#FFF7CB","#E59D34",3),n.rotate(Math.PI/4),n.beginPath(),n.arc(0,-16,13,0,qs),n.moveTo(0,-3),n.lineTo(0,29),n.lineTo(13,29),n.moveTo(0,15),n.lineTo(10,15),Dt(n,We,16),Dt(n,"#FFA51C",8.5),ie(n,"M-9 -18 Q-6 -28 4 -26 M-1 1 V26",null,"#FFF899",3.5),n.restore())}function ql(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,We,19),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,Le(n,-23,-29,23,0,"#FFF9D9","#FFC04A","#E29034"),10),Lt(n,-42,-10,84,56,15,Le(n,0,-10,0,46,"#FFF0A6","#FFB73C","#D97727"),We,6),Lt(n,-32,-3,30,6,3,"#FFFEDA"),dt(n,0,14,10,We),Lt(n,-6,14,12,20,4,We),n.restore())}function Wa(n,e,t,i,s,r){const a=Math.min(r,i/6,s/6);if(a<=0)return;n.save(),n.translate(e,t),n.lineCap=n.lineJoin="round";const o=(l,c,h,d=0)=>{const p=l*a;kn(n,p,p+d*a,i-p*2,s-p*2,1.84*a-p),Dt(n,h,a*c)};o(.5,1.06,"#9147263D",.42),o(.5,.98,ts,.2),o(.5,.8,Le(n,0,0,0,s,Gc,Wl),.21),o(.5,1,ts),o(.5,.78,Le(n,0,0,0,s,"#FFF1C7",wa,Gc)),o(.77,.22,"#BE764461"),o(.69,.08,"#FFF9DEB5"),o(.21,.12,"#FFFBE4D9");for(let l=0;l<4;l++){n.save(),n.translate(l===1||l===2?i:0,l>=2?s:0),n.rotate(l*Math.PI/2);const c=(l%2?s:i)/a-4;n.translate(2*a,0),n.scale(a,a);for(let h=0;h+1.7<c;h+=5.4){const d=Math.min(c-h,4.6);n.beginPath(),n.moveTo(h,.49),n.bezierCurveTo(h+d*.34,.31,h+d*.38,.67,h+d,.44),n.moveTo(h+d*.32,.38),n.quadraticCurveTo(h+d*.49,.32,h+d*.77,.43),Dt(n,"#AC633740",.052)}n.restore()}n.restore()}const Ri=n=>"x"in n?n.x:n[0],Ci=n=>"y"in n?n.y:n[1];function ro(n,e,t=1/0,i){const r=i?i.time*3:0,a=i?Math.max(i.width*.52,t/160):0,o=Math.ceil(-r);let l=0;const c=new Path2D;let h=Ri(n[0]),d=Ci(n[0]),p=0;c.moveTo(h,d);function m(g,v){const u=Math.hypot(g-h,v-d);if(!u||p>=t)return;const f=Math.min(t-p,u),M=(g-h)/u,x=(v-d)/u;if(i){const{width:b,time:T,rings:S,foam:_}=i,y=(p+f)/a-r;for(;l<160&&o+l<=y;l++){const R=o+l,w=(r+R)*a-p,F=Math.sin(R*4.13+T*2)*b*.21,I=b*(.067+.026*Math.sin(R*1.46));if(p+w<I||p+w+I>t)continue;const P=h+M*w-x*F,O=d+x*w+M*F,k=R%3?_:S;k.moveTo(P+I,O),k.arc(P,O,I,0,qs)}}h+=M*f,d+=x*f,p+=f,c.lineTo(h,d)}for(let g=1;g<n.length-1&&p<t;g++){const v=Ri(n[g]),u=Ci(n[g]),f=Ri(n[g-1])-v,M=Ci(n[g-1])-u,x=Ri(n[g+1])-v,b=Ci(n[g+1])-u,T=Math.hypot(f,M),S=Math.hypot(x,b);if(!T||!S)continue;const _=Math.min(e,T/2,S/2);m(v+f*_/T,u+M*_/T);for(let y=1;y<=8&&p<t;y++){const R=y/8,w=(1-R)**2*_/T,F=R*R*_/S;m(v+f*w+x*F,u+M*w+b*F)}}return m(Ri(n[n.length-1]),Ci(n[n.length-1])),{path:c,x:h,y:d,length:p}}function Wc(n,e,t,i){n.save(),n.translate(Ri(e),Ci(e)),n.rotate(Math.atan2(Ci(t)-Ci(e),Ri(t)-Ri(e))),n.scale(i/20,i/20),Lt(n,-4.5,-12.7,10,25.4,4.1,Le(n,0,-13,0,13,"#FFF1B9",wa,Wl),ts,1.5),Lt(n,-2.4,-10.5,2,12.6,1,"#FFFBE6DE"),n.restore()}function Zf(n,e,t,i){n.save(),n.translate(e,t),n.rotate(.095);const s=Math.max(.72,Math.min(1.35,i/19));n.scale(s,s),Lt(n,-29,-13,58,27,9,"#D87B27",We,2),Lt(n,-28,-12,56,23.5,8,Le(n,0,-12,0,11,"#FFF3A0","#FFD350","#FFB042")),Lt(n,-23,-10,20,2,1,"#FFFFDF"),Yt(n,"100%",0,-.4,14.8,ft,We),n.restore()}function Xc(n,e,t,i,s,r=!1,a=0,o=!0){if(e.length<2||t<=0)return;const l=Ze[i],c=mr(s),h=t*1.9,d=ro(e,h);if(!d.length)return;n.save(),n.lineCap="butt",n.lineJoin="round";const p=(g,v,u)=>{n.lineWidth=t*u,n.strokeStyle=v,n.stroke(g)};if(p(d.path,"#31516EBD",1.12),p(d.path,"#DBF5FEAF",.96),p(d.path,"#8BB3CE77",.76),p(d.path,"#F4FCFFB8",.56),c>0){const g=new Path2D,v=new Path2D,u=ro(e,h,d.length*c,{width:t,time:a,rings:g,foam:v});n.save(),n.globalAlpha*=r?.4:.93,p(u.path,l.dark,.81),p(u.path,l.main,.69),p(u.path,l.light+"91",.4),p(g,"#FFFCF3E8",.045),n.fillStyle="#FFFFFFD9",n.fill(v),c<1&&(dt(n,u.x,u.y,t*.35,l.light,l.dark,t*.04),dt(n,u.x-t*.12,u.y-t*.12,t*.09,ft)),n.restore()}n.save(),n.translate(-.24*t,-.24*t),p(d.path,"#FFFFFFC7",.105),n.translate(.55*t,.55*t),p(d.path,"#FFFFFF96",.05),n.restore();const m=e.length-1;if(Wc(n,e[0],e[1],t),Wc(n,e[m],e[m-1],t),r||o&&c===1){const g=ro(e,h,d.length/2);r?ql(n,g.x,g.y,Math.max(10,t*.85)):Zf(n,g.x,g.y,t)}n.restore()}function Qf(n,e){n.save(),n.scale(52/64,1),Ge(n,0,16,32,13.3,"#93471738"),Ge(n,0,13,31.2,14.8,Le(n,-30,13,30,13,e.dark,e.main,e.dark),We,1.6),Ge(n,0,9.6,31.2,14.2,Le(n,0,-4,0,24,e.main,e.light,e.main),e.deep,1.3),Ge(n,0,8.8,26.6,11.4,Le(n,0,5,0,21,e.deep,e.dark),e.dark),ie(n,"M-28 12 Q-24 19 -10 20.8 M-6 21.3 L-3 21.5",null,"#FFFFFFAB",1.5),n.restore()}function Kf(n,e,t,i){if(ie(n,"M-10 1 Q-8 13 -14 26 L14 26 Q8 13 10 1Z",Le(n,-12,0,12,0,e.light,e.light+"B8",e.dark),We,1.45),t>0){const s=23*(1-t);n.save(),kn(n,-9,s,18,24-s,2),n.clip(),n.fillStyle=Le(n,-9,0,9,0,e.light,e.main,e.dark),n.fillRect(-9,s,18,24),Ge(n,0,s+1.5,9,1.5,"#FFFFFF91");for(let r=0;r<5;r++)dt(n,4.6*Math.sin(r*7.9),22-(r*4.8+i*14)%22,.74,"#FFFFFFC4");n.restore()}ie(n,"M-6 4 Q-5 10 -7 17",null,"#FFFFFFB8",2.2),e.rune==="cocoa"&&(ie(n,"M-10 3H10L9 12Q7 16 5 12V9Q3 7 1 11V15Q-1 19 -3 15V11Q-5 8 -7 12Q-9 13 -9 10Z",Le(n,0,4,0,14,e.light,e.main,e.dark),e.deep,1),ie(n,"M-8 7Q0 9 8 7",null,"#FFD891",1.55),dt(n,-1,12,1.1,"#FFEDCD"))}function $f(n,e,t){Ge(n,0,1.6,12.4,5.2,e.dark,We,1.4),Ge(n,0,0,12.2,4.9,Le(n,0,-5,0,5,e.light,e.main),We,1.15),Ge(n,0,0,8.1,2.8,Le(n,0,-2,0,3,e.deep,e.dark),e.deep,.85),ie(n,"M-10 0 Q-9 -3 -3 -3.4",null,"#FFFFFFE3",1.2),t>0&&(n.globalAlpha*=t,Ge(n,0,-.7,7.6,4.8,Le(n,0,-5,0,4,ft,e.light,e.main)),on(n,-6,-4,4.1),on(n,7,-7,2.5))}function ms(n,e,t,i){for(const s of[-1,1]){const r=e*s;Ge(n,r,t,i,i*1.19,"#38212B"),Ge(n,r,t+i*.61,i*.68,i*.34,"#865047"),dt(n,r-i*.28,t-i*.46,i*.39,ft),dt(n,r+i*.38,t+i*.32,i*.16,"#FFF6CF")}}function gs(n,e,t,i,s="#FF8D98"){for(const r of[-1,1])Ge(n,e*r,t,4.1+i,2.55+i,s,void 0,1,r*-.12),Ge(n,e*r-1.4,t-.85,1.1,.52,"#FFF7E5AB")}function Jf(n,e,t){for(const i of[-1,1]){if(n.save(),n.scale(i,1),e==="red")ie(n,"M6 -17 Q14 -28 20 -27 Q25 -26 21 -5Z",Le(n,11,-28,18,-7,"#FFADAD","#FF5465"),We,1.5),ie(n,"M12 -18 Q18 -25 19 -23 Q21 -22 19 -13Z","#FFB0BD","#CC374F",.9);else if(e==="purple")ie(n,"M6 -16 Q11 -28 22 -33 Q25 -34 24 -20 L21 -5Z",Le(n,10,-28,20,-10,"#B976FB","#8541D3"),We,1.55),ie(n,"M13 -26 Q18 -31 22 -32 Q24 -32 23 -22 L20 -25 L18 -23Z","#4C1D95"),ie(n,"M10 -16 Q14 -23 20 -25 Q21 -20 19 -11Z","#FFF0D4","#713184",1),ie(n,"M14 -16 Q16 -21 19 -22 L17 -15Z","#FFB49A");else if(e==="cocoa"){const s=Ze.cocoa;dt(n,16.2,-16.6,9,Le(n,15,-25,17,-10,s.light,s.main),s.deep,1.5),dt(n,16.2,-16.6,5.5,Le(n,16,-22,16,-12,"#F6A15D","#FFDF9B"),s.dark,1.2),ie(n,"M13 -23Q16 -24.5 18 -23.5",null,"#FFDFBD",1.4)}else{const s=Math.max(0,Math.cos(t)*i*.46-Math.sin(t)*.888)**10;n.translate(9,-13),n.rotate(s*(.42-Math.cos(t)*i)*2),n.scale(1,1-Math.sqrt(s)*.44),n.translate(-9,13),Ge(n,12.4,-24.3,6.65,14.6,Le(n,10,-37,14,-14,"#FFE893","#FFB032"),We,1.5,.25),Ge(n,12.7,-25.1,3.45,10.3,"#FF99A8","#DD6555",.72,.25),Ge(n,11.8,-30.7,.86,2.4,"#FFE0CA",void 0,1,.25)}n.restore()}}const jf={red:["#FFB6AF","#FF727D","#E63B54"],green:["#D5F986","#8ED947","#459B43"],blue:["#ADDFFF","#599FF6","#3064CE"],amber:["#FFF3AC","#FFCA52","#F79023"],purple:["#E7C8FF","#A66AF0","#7231C9"],cocoa:["#D99B72","#814932","#482519"]};function ep(n,e,t,i,s){e!=="green"&&e!=="blue"&&Jf(n,e,s);const r=n.createRadialGradient(-8,-15,1.4,-3,-7,28),[a,o,l]=jf[e];r.addColorStop(0,a),r.addColorStop(.68,o),r.addColorStop(1,l);let c="M-24 1 C-24 -13 -14 -22 0 -22 C14 -22 24 -13 24 1 C24 23 -24 23 -24 1Z";switch(e==="green"&&(c="M-22 -9 C-26 -23 -16 -31 -6 -21 Q0 -22 6 -21 C16 -31 26 -23 22 -9 C34 26 -34 26 -22 -9Z"),e==="purple"&&(c="M-21 -5 C-19 -28 19 -28 21 -5 L26 -7 Q26 -2 22 1 L27 2 Q23 8 17 9 Q0 24 -17 9 Q-23 8 -27 2 L-22 1 Q-26 -2 -26 -7Z"),ie(n,c,r,e==="cocoa"?Ze.cocoa.deep:We,1.55),ie(n,"M-17 9 Q-4 19 12 12 Q-4 22 -17 9Z","#FFFFFF31"),e){case"red":ie(n,"M-1 -22 Q-6 -29 -3 -30 Q0 -31 2 -23 Q9 -25 10 -21 Q8 -19 4 -20 Q7 -14 3 -15 L0 -18 Q-4 -14 -6 -15 Q-8 -16 -5 -20 Q-11 -18 -10 -21 Q-8 -24 -1 -22Z",Le(n,0,-28,0,-16,"#D7F567","#61BD37"),"#3D5427",1.3);for(const h of[-1,1])Ge(n,h*12.2,-12,.78,1.4,"#FFEDC8",void 0,1,-.4*h),Ge(n,h*17.7,-8,.72,1.3,"#FFE7C3",void 0,1,-.25*h);gs(n,13,1.6,t,"#F64465"),i?ms(n,8.7,-4.6,3.05):ie(n,"M-13 -3 Q-9 -9 -5 -3 M5 -3 Q9 -9 13 -3",null,We,2.15),ie(n,"M-6 1 Q-4 6 0 2 Q4 6 6 1 M0 2 V0 M-17 1 L-24 -1 M-17 4 L-23 6 M17 1 L24 -1 M17 4 L23 6",null,We,1.36),ie(n,"M-2.6 -1.2 Q0 -3 2.6 -1.2 Q0 3 -2.6 -1.2Z",We);break;case"green":Ge(n,0,9.6,12.4,6.15,Le(n,0,3,0,16,"#F3F8A7","#C9E269"));for(const h of[-1,1])dt(n,13.8*h,-15.6,6.9,"#FFFEEC","#47752B",1.1),dt(n,2.3*h,-7.7,.75,"#406227");ms(n,13.5,-15.8,4.15),gs(n,15.5,-2.2,t),ie(n,"M-10 -3 Q0 5.4 10 -3",null,We,1.65);break;case"blue":ie(n,"M-9 -18 Q-15 -29 -4 -23 Q-1 -32 4 -23 Q14 -30 8 -18 Q0 -21 -9 -18Z",Le(n,0,-27,0,-17,"#80C5FF","#3375DD"),"#223F80",1.45),ms(n,10.5,-5.2,3.15),gs(n,15,1.7,t),ie(n,"M-10 3 Q0 15 10 3Z","#FF8A22",We,1.3),ie(n,"M-10 2 Q-5 0 -3 -2 Q0 -4 3 -2 Q5 0 10 2 Q12 6 0 5 Q-12 6 -10 2Z",Le(n,0,-3,0,5,"#FFF19B","#FFB220"),We,1.25),ie(n,"M-4 1 Q-2 -1 0 -1",null,"#FFFBE0",1.1);break;case"amber":ms(n,10,-5,3.35),gs(n,15,2.6,t),Ge(n,0,3.9,8.9,5.65,"#FFF3D4"),ie(n,"M-4 3 Q-2 7 0 3 Q2 7 4 3 M0 3 V1",null,We,1.25),ie(n,"M-2.8 -.5 Q0 -2.4 2.8 -.5 Q2 2 0 2.4 Q-2 2 -2.8 -.5Z","#FC8493","#AC5050",.9);break;case"purple":ie(n,"M-24 2 L-19 2 L-22 -3 Q-12 -2 -6 2 Q0 -2 6 2 Q12 -2 22 -3 L19 2 L24 2 Q18 8 15 8 Q0 21 -15 8 Q-18 8 -24 2Z",Le(n,0,-2,0,15,"#FFFDF1","#FFDEA9")),gs(n,15.8,2.2,t,"#FF98AB"),ms(n,9.3,-5.4,3.55),ie(n,"M-5 5 Q-2.5 9 0 5 Q2.5 9 5 5 M0 5 V3",null,We,1.4),ie(n,"M-3.5 1 C-4 -2 4 -2 3.5 1 Q0 7 -3.5 1Z","#341735"),Ge(n,-1.1,.4,1.18,.62,ft),_i(n,"purple",0,-17.5,14);break;case"cocoa":_i(n,"cocoa",0,-19,15);for(const h of[-1,1])Ge(n,h*10.3,-4.6,4.4,5.1,"#FFEACA");ms(n,10.3,-4.6,3.65),gs(n,15.7,2.3,t,"#FF91A0"),Ge(n,0,4.7,9.5,7.2,Le(n,0,-3,0,12,"#FFF9DA","#FFDAA0")),ie(n,"M-4.7 5Q-2.8 8.6 0 5Q2.8 8.6 4.7 5 M0 5V2",null,We,1.5),ie(n,"M-3.8 1C-4.2 -2.4 4.2 -2.4 3.8 1Q0 7 -3.8 1Z",Ze.cocoa.deep),Ge(n,-1.1,.1,1.3,.73,ft);break}e!=="green"&&(Ge(n,-14.6,-12.2,2.7,1.13,"#FFFFFF9C",void 0,1,-.73),dt(n,-18,-9,.92,"#FFFFFFA1"))}function Xo(n,e,t,i,s,r,a={}){if(i<=0)return;const o=Ze[r],l=mr(a.chargeProgress??(a.state==="charging"?0:1)),c=mr(a.recoil??0),h=mr(a.mergePulse??0),d=h*Math.cos((1-h)*qs*1.4),p=a.pulseTime??0,m=Math.sin(p*3.2),v=a.state==="waiting"&&a.crowded?Math.sin(p*7.6):0,u=40-6*c,f=a.state==="firing";if(n.save(),n.translate(e,t),n.scale(i,i),n.lineJoin=n.lineCap="round",h>0){n.save(),n.globalAlpha*=h;const M=31+14*(1-h),x=n.createRadialGradient(0,-3,14,0,-3,M+6);x.addColorStop(0,o.glow),x.addColorStop(.7,"#FFF2A4"),x.addColorStop(1,"#FFBE3800"),dt(n,0,-3,M+6,x),dt(n,0,-3,M,"#00000000","#FFB329",4),Dt(n,"#FFFDEA",2.2),on(n,-M*.9,-M*.44-3,8),on(n,M*.96,M*.28-3,6),n.restore()}Qf(n,o),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),Kf(n,o,l,p),n.restore(),n.save(),n.translate(0,16),n.rotate(v*.065),n.scale(1+.14*c-.014*m+.12*d,1-.18*c+.031*m+.16*d),n.translate(0,-16),ep(n,r,c,f,s),n.restore(),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),$f(n,o,f?c:0),n.restore(),a.state==="waiting"&&(n.save(),n.translate(Math.cos(s)>0?-24:24,-17-2*v),ie(n,"M0 -7 C-1 -4 -5 0 -4 3 C-3 8 4 7 4 2 Q4 -1 0 -7Z",Le(n,0,-6,0,6,"#DDFBFF","#40B6FF"),"#265D9C",1.1),Ge(n,-1.5,1.9,.85,1.7,ft),n.restore()),a.ammo!==void 0&&Wf(n,19.6,15.8,9.5,a.ammo),n.restore()}function xi(n,e,t,i,s,r={}){if(i<=0)return;const a=Ze[s],o=r.exposed!==!1;n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineJoin=n.lineCap="round";const l="M-48 -22 L0 -47 L48 -22 V21 Q48 25 43 28 L4 48 Q0 50 -4 48 L-43 28 Q-48 25 -48 21Z",c="M-46 -27 L-4 -48 Q0 -50 4 -48 L46 -27 Q50 -24 46 -21 L4 1 Q0 3 -4 1 L-46 -21 Q-50 -24 -46 -27Z";ie(n,l,o?Le(n,-34,-16,-28,44,a.light,a.main,a.main):a.dark),ie(n,"M0 0 L48 -24 V21 Q48 25 43 28 L4 48 L0 49Z",o?Le(n,0,0,28,42,a.main,a.dark):Le(n,0,0,44,36,a.dark,a.deep)),ie(n,l,null,a.deep,3.6),ie(n,c,o?Le(n,-30,-46,29,-4,"#FFF7DC",a.light,a.main):Le(n,0,-48,0,0,a.dark,a.main),a.deep,3),o?(ie(n,"M-44 -16 L-15 -1 L-41 21Z M4 6 L42 -14 L8 28Z","#FFFFFF2F"),ie(n,"M-45 -21 L0 2 L45 -21 M0 2 V45",null,"#FFFCE691",3.4),ie(n,"M-35 -26 L-4 -42 Q0 -44 5 -42 L10 -39",null,"#FFFDF1E0",4.3),ie(n,"M-43 10 V-9",null,"#FFFFFF83",3.4),on(n,-27,-29,10),dt(n,-12,-29,2.1,ft)):(ie(n,"M-46 -21 L0 2 L46 -21 M0 2 V46",null,a.deep,4.8),ie(n,l,"#56312934")),r.cracked&&(so(n,-44,-6,.49,48),so(n,0,18,-.57,46),so(n,0,18,1.21,23)),n.restore()}const ao=[[{dr:0,dc:0},{dr:0,dc:1}],[{dr:0,dc:0},{dr:1,dc:0},{dr:1,dc:1}],[{dr:0,dc:0},{dr:0,dc:1},{dr:0,dc:2},{dr:1,dc:1}]];function Ur(n,e,t,i=!1){n.save(),n.translate(e,t),i&&n.rotate(Math.PI/2),ie(n,"M-10 -3H0V-7L10 0L0 7V3H-10Z","#FFD744","#AD531E",1.7),ie(n,"M-8 -1H2",null,"#FFFFDB",1.5),n.restore()}function tp(n){wi(n,0,-28,25,"blue"),Au(n,0,-28,25,2),Va(n,34,-21,10),ql(n,44,-11,10),wi(n,54,-27,23,"green",{showRune:!1}),Tu(n,65.5,-15.5,23,!1),ie(n,"M61 -15.5H70",null,ft,2),dt(n,12,15,11.6,"#139DE0","#19588C",1.4),ie(n,"M10 8L4 13L10 18V15H14Q19 15 17 21Q23 12 14 11H10Z",ft,ft,1),dt(n,39,15,11.6,"#FF9732","#BC5114",1.4),ie(n,"M39 5C40 10 30 14 33 20C38 29 51 20 43 11L42 15Q42 8 39 5Z","#FFEE70","#CB4A1A",1),ie(n,"M39 15Q33 23 39 23Q45 23 39 15Z",ft),dt(n,66,15,11.6,"#A959EB","#672C90",1.4),ie(n,"M63 18A6 6 0 1 1 69 18V20H63Z","#FFEE73",We,1),ie(n,"M64 22H68M58 13H57M74 13H75M66 6V5",null,ft,1.8),dt(n,64,11,1.5,ft)}function np(n,e){n.save(),n.lineJoin=n.lineCap="round";const t=Ze.red;if(e===0){for(let i=0;i<3;i++)wi(n,-74+i*28,-35,28,"red",{connectLeft:i>0,connectRight:i<2});Ur(n,23,-21),Xo(n,53,-14,.72,-Math.PI/2,"red"),yu(n,59,-1,45,12),_i(n,"red",-59,25,28),Yt(n,"12+24",-13,25,15,We),Ur(n,30,25),Lt(n,42,12,36,26,9,Le(n,42,12,42,38,"#FFF9B6","#FFBE38"),t.deep,1.8),Yt(n,"36+",60,25,14,We,void 0,31)}else if(e===1){const i=-Math.PI/2,s=52*Math.PI/180;n.beginPath(),n.moveTo(0,24),n.arc(0,24,49,i-s,i+s),n.closePath(),Ys(n,"#FFDC564D","#ECB553",1.5),n.beginPath(),n.arc(0,24,49,i-s,i+s),Dt(n,"#DA751E",7),Dt(n,"#FFE858",4);for(const a of[-1,1])xi(n,a*56,-19,25,"blue",{exposed:!1});const r=Ze.cocoa;xi(n,0,-36,28,"green");for(const a of[-1,1])n.save(),n.scale(a,1),n.translate(10,-26),n.rotate(.28),n.clip(bu("M1 -17L-3 -6L3 0L-2 7L1 17H20V-17Z")),xi(n,0,0,33,"cocoa"),ie(n,"M1 -17L-3 -6L3 0L-2 7L1 17",null,"#FFE3A3",3.5),n.restore();ie(n,"M0 -4V-22",null,r.main,7),ie(n,"M0 -4V-22",null,"#FFDB89",3),on(n,0,-22,10),Xo(n,0,24,.73,i,"cocoa",{state:"firing",ammo:24,mergePulse:.77}),_i(n,"cocoa",-59,9,21),Yt(n,"+12",-57,29,14,ft,r.deep),Ur(n,-33,19),Yt(n,"±52°",49,16,15,We)}else if(e===2)Lt(n,-72,-39,144,30,10,"#FFF9DE",ts,1.8),Yt(n,"NEXT",-46,-24,13,We),pa(n,-20,-36,29,24,"red",ao[0]),pa(n,11,-36,26,24,"purple",ao[1]),pa(n,39,-36,30,24,"green",ao[2]),Ur(n,-6,2,!0),Lt(n,-66,12,123,31,8,wa,ts,1.6),wi(n,-62,16,23,"amber"),wi(n,30,16,23,"blue"),Lt(n,-32,13,52,29,7,"#FFF7A0","#FFA512",2),wi(n,-29,16,23,"red",{connectRight:!0}),wi(n,-6,16,23,"red",{connectLeft:!0}),ie(n,"M-34 0L-31 7M-45 6L-39 10M22 0L19 7M33 6L27 10",null,"#F59414",3.2),on(n,-31,15,8),on(n,19,16,10);else if(e===3){Ge(n,-40,17,35,13,Wl,ts,1.5),Ge(n,-40,12,35,13,wa,ts,1.5),xi(n,-40,-30,23,"purple");for(const s of[-1,1])xi(n,-40+s*12,-18,24,s<0?"green":"blue"),xi(n,-40+s*12,-1,24,"amber");xi(n,-40,-10,24,"red"),xi(n,-40,7,24,"cocoa");const i="M-72 12Q-40 33 -8 12";ie(n,i,null,"#AC5022",6),ie(n,i,null,"#FFE250",3.3),ie(n,"M-64 11L-77 8L-72 21Z M-16 11L-3 8L-8 21Z","#FFE250","#AC5022",1.5),Yt(n,"360°",-40,37,13,We),n.translate(-1,0),tp(n)}n.restore()}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Yl="188",ip=0,qc=1,sp=2,ma=1,rp=2,lr=3,as=0,ln=1,si=2,Ns=0,gr=1,Yc=2,Zc=3,Qc=4,ap=5,Ps=100,op=101,lp=102,cp=103,hp=104,up=200,dp=201,fp=202,pp=203,wu=204,Ru=205,mp=206,gp=207,_p=208,vp=209,Mp=210,Sp=211,xp=212,bp=213,yp=214,qo=0,Yo=1,Zo=2,Sr=3,Qo=4,Ko=5,$o=6,Jo=7,Cu=0,Ep=1,Ap=2,di=0,Fu=1,Lu=2,Pu=3,Du=4,Iu=5,Nu=6,Uu=7,Ou=300,zi=301,os=302,ga=303,_a=304,jo=1e3,ci=1001,el=1002,Ft=1003,oo=1004,Kc=1005,rn=1006,Tp=1007,Hs=1008,pn=1009,Bu=1010,ku=1011,xr=1012,Zl=1013,Kn=1014,En=1015,$n=1016,Ql=1017,Kl=1018,Gs=1020,zu=35902,Hu=35899,Gu=1021,Vu=1022,Zn=1023,vi=1026,ri=1027,$l=1028,Jl=1029,ls=1030,jl=1031,ec=1033,va=33776,Ma=33777,Sa=33778,xa=33779,tl=35840,nl=35841,il=35842,sl=35843,rl=36196,al=37492,ol=37496,ll=37488,cl=37489,Ra=37490,hl=37491,ul=37808,dl=37809,fl=37810,pl=37811,ml=37812,gl=37813,_l=37814,vl=37815,Ml=37816,Sl=37817,xl=37818,bl=37819,yl=37820,El=37821,Al=36492,Tl=36494,wl=36495,Rl=36283,Cl=36284,Ca=36285,Fl=36286,wp=3200,Ll=0,Rp=1,Fi="",fn="srgb",Fa="srgb-linear",La="linear",ht="srgb",lo=7680,Cp=519,Fp=512,Lp=513,Pp=514,Wu=515,Dp=516,Ip=517,Xu=518,qu=519,Np=35044,$c=35048,Jc="300 es",Un=2e3,br=2001;function Up(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Pa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Op(){const n=Pa("canvas");return n.style.display="block",n}const jc={};function eh(...n){const e="THREE."+n.shift();console.log(e,...n)}function Yu(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Be(...n){n=Yu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ot(...n){n=Yu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function hi(...n){const e=n.join(" ");e in jc||(jc[e]=!0,Be(...n))}function Bp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const kp={[qo]:qo,[Zo]:$o,[Qo]:Qo,[Sr]:Ko,[Yo]:Yo,[$o]:Zo,[Jo]:Jo,[Ko]:Sr};class us{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],co=Math.PI/180,Pl=180/Math.PI;function wr(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Kt[n&255]+Kt[n>>8&255]+Kt[n>>16&255]+Kt[n>>24&255]+"-"+Kt[e&255]+Kt[e>>8&255]+"-"+Kt[e>>16&15|64]+Kt[e>>24&255]+"-"+Kt[t&63|128]+Kt[t>>8&255]+"-"+Kt[t>>16&255]+Kt[t>>24&255]+Kt[i&255]+Kt[i>>8&255]+Kt[i>>16&255]+Kt[i>>24&255]).toLowerCase()}function et(n,e,t){return Math.max(e,Math.min(t,n))}function zp(n,e){return(n%e+e)%e}function ho(n,e,t){return(1-t)*n+t*e}function Dl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function tc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=tc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Gp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=tc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const Mc=class Mc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Mc.prototype.isVector2=!0;let Qe=Mc;class ds{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],p=r[a+0],m=r[a+1],g=r[a+2],v=r[a+3];if(d!==v||l!==p||c!==m||h!==g){let u=l*p+c*m+h*g+d*v;u<0&&(p=-p,m=-m,g=-g,v=-v,u=-u);let f=1-o;if(u<.9995){const M=Math.acos(u),x=Math.sin(M);f=Math.sin(f*M)/x,o=Math.sin(o*M)/x,l=l*f+p*o,c=c*f+m*o,h=h*f+g*o,d=d*f+v*o}else{l=l*f+p*o,c=c*f+m*o,h=h*f+g*o,d=d*f+v*o;const M=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=M,c*=M,h*=M,d*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[a],p=r[a+1],m=r[a+2],g=r[a+3];return e[t]=o*g+h*d+l*m-c*p,e[t+1]=l*g+h*p+c*d-o*m,e[t+2]=c*g+h*m+o*p-l*d,e[t+3]=h*g-o*d-l*p-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),d=o(r/2),p=l(i/2),m=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=p*h*d+c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d-p*m*g;break;case"YXZ":this._x=p*h*d+c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d+p*m*g;break;case"ZXY":this._x=p*h*d-c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d-p*m*g;break;case"ZYX":this._x=p*h*d-c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d+p*m*g;break;case"YZX":this._x=p*h*d+c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d-p*m*g;break;case"XZY":this._x=p*h*d-c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d+p*m*g;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],p=i+o+d;if(p>0){const m=.5/Math.sqrt(p+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(i>o&&i>d){const m=2*Math.sqrt(1+i-o-d);this._w=(h-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>d){const m=2*Math.sqrt(1+o-i-d);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+d-i-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(et(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Sc=class Sc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(th.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(th.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),d=2*(r*i-a*t);return this.x=t+l*c+a*d-o*h,this.y=i+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return uo.copy(this).projectOnVector(e),this.sub(uo)}reflect(e){return this.sub(uo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Sc.prototype.isVector3=!0;let G=Sc;const uo=new G,th=new ds,xc=class xc{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],d=i[7],p=i[2],m=i[5],g=i[8],v=s[0],u=s[3],f=s[6],M=s[1],x=s[4],b=s[7],T=s[2],S=s[5],_=s[8];return r[0]=a*v+o*M+l*T,r[3]=a*u+o*x+l*S,r[6]=a*f+o*b+l*_,r[1]=c*v+h*M+d*T,r[4]=c*u+h*x+d*S,r[7]=c*f+h*b+d*_,r[2]=p*v+m*M+g*T,r[5]=p*u+m*x+g*S,r[8]=p*f+m*b+g*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,p=o*l-h*r,m=c*r-a*l,g=t*d+i*p+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=d*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=p*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=m*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return hi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(fo.makeScale(e,t)),this}rotate(e){return hi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(fo.makeRotation(-e)),this}translate(e,t){return hi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(fo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};xc.prototype.isMatrix3=!0;let Oe=xc;const fo=new Oe,nh=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ih=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vp(){const n={enabled:!0,workingColorSpace:Fa,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ht&&(s.r=fi(s.r),s.g=fi(s.g),s.b=fi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ht&&(s.r=Us(s.r),s.g=Us(s.g),s.b=Us(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fi?La:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Fa]:{primaries:e,whitePoint:i,transfer:La,toXYZ:nh,fromXYZ:ih,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:fn},outputColorSpaceConfig:{drawingBufferColorSpace:fn}},[fn]:{primaries:e,whitePoint:i,transfer:ht,toXYZ:nh,fromXYZ:ih,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:fn}}}),n}const nt=Vp();function fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Us(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let _s;class Wp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{_s===void 0&&(_s=Pa("canvas")),_s.width=e.width,_s.height=e.height;const s=_s.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=_s}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Pa("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=fi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(fi(t[i]/255)*255):t[i]=fi(t[i]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Xp=0;class nc{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=wr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(po(s[a].image)):r.push(po(s[a]))}else r=po(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function po(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Wp.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}let qp=0;const mo=new G;class Jt extends us{constructor(e=Jt.DEFAULT_IMAGE,t=Jt.DEFAULT_MAPPING,i=ci,s=ci,r=rn,a=Hs,o=Zn,l=pn,c=Jt.DEFAULT_ANISOTROPY,h=Fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qp++}),this.uuid=wr(),this.name="",this.source=new nc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(mo).x}get height(){return this.source.getSize(mo).y}get depth(){return this.source.getSize(mo).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ou)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case jo:e.x=e.x-Math.floor(e.x);break;case ci:e.x=e.x<0?0:1;break;case el:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case jo:e.y=e.y-Math.floor(e.y);break;case ci:e.y=e.y<0?0:1;break;case el:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Jt.DEFAULT_IMAGE=null;Jt.DEFAULT_MAPPING=Ou;Jt.DEFAULT_ANISOTROPY=1;const bc=class bc{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=et(e.w,-1,1);this.w=2*Math.acos(t);const i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],h=l[4],d=l[8],p=l[1],m=l[5],g=l[9],v=l[2],u=l[6],f=l[10];if(Math.abs(h-p)<.01&&Math.abs(d-v)<.01&&Math.abs(g-u)<.01){if(Math.abs(h+p)<.1&&Math.abs(d+v)<.1&&Math.abs(g+u)<.1&&Math.abs(c+m+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(c+1)/2,b=(m+1)/2,T=(f+1)/2,S=(h+p)/4,_=(d+v)/4,y=(g+u)/4;return x>b&&x>T?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=S/i,r=_/i):b>T?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=S/s,r=y/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=_/r,s=y/r),this.set(i,s,r,t),this}let M=Math.sqrt((u-g)*(u-g)+(d-v)*(d-v)+(p-h)*(p-h));return Math.abs(M)<.001&&(M=1),this.x=(u-g)/M,this.y=(d-v)/M,this.z=(p-h)/M,this.w=Math.acos((c+m+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this.w=et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this.w=et(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};bc.prototype.isVector4=!0;let xt=bc;class Yp extends us{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Jt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new nc(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Qn extends Yp{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Zu extends Jt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Zp extends Jt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ha=class Ha{constructor(e,t,i,s,r,a,o,l,c,h,d,p,m,g,v,u){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,d,p,m,g,v,u)}set(e,t,i,s,r,a,o,l,c,h,d,p,m,g,v,u){const f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=d,f[14]=p,f[3]=m,f[7]=g,f[11]=v,f[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ha().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/vs.setFromMatrixColumn(e,0).length(),r=1/vs.setFromMatrixColumn(e,1).length(),a=1/vs.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const p=a*h,m=a*d,g=o*h,v=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=m+g*c,t[5]=p-v*c,t[9]=-o*l,t[2]=v-p*c,t[6]=g+m*c,t[10]=a*l}else if(e.order==="YXZ"){const p=l*h,m=l*d,g=c*h,v=c*d;t[0]=p+v*o,t[4]=g*o-m,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=m*o-g,t[6]=v+p*o,t[10]=a*l}else if(e.order==="ZXY"){const p=l*h,m=l*d,g=c*h,v=c*d;t[0]=p-v*o,t[4]=-a*d,t[8]=g+m*o,t[1]=m+g*o,t[5]=a*h,t[9]=v-p*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const p=a*h,m=a*d,g=o*h,v=o*d;t[0]=l*h,t[4]=g*c-m,t[8]=p*c+v,t[1]=l*d,t[5]=v*c+p,t[9]=m*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const p=a*l,m=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-p*d,t[8]=g*d+m,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=m*d+g,t[10]=p-v*d}else if(e.order==="XZY"){const p=a*l,m=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=p*d+v,t[5]=a*h,t[9]=m*d-g,t[2]=g*d-m,t[6]=o*h,t[10]=v*d+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Qp,e,Kp)}lookAt(e,t,i){const s=this.elements;return hn.subVectors(e,t),hn.lengthSq()===0&&(hn.z=1),hn.normalize(),bi.crossVectors(i,hn),bi.lengthSq()===0&&(Math.abs(i.z)===1?hn.x+=1e-4:hn.z+=1e-4,hn.normalize(),bi.crossVectors(i,hn)),bi.normalize(),Or.crossVectors(hn,bi),s[0]=bi.x,s[4]=Or.x,s[8]=hn.x,s[1]=bi.y,s[5]=Or.y,s[9]=hn.y,s[2]=bi.z,s[6]=Or.z,s[10]=hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],d=i[5],p=i[9],m=i[13],g=i[2],v=i[6],u=i[10],f=i[14],M=i[3],x=i[7],b=i[11],T=i[15],S=s[0],_=s[4],y=s[8],R=s[12],w=s[1],F=s[5],I=s[9],P=s[13],O=s[2],k=s[6],K=s[10],B=s[14],J=s[3],X=s[7],j=s[11],ge=s[15];return r[0]=a*S+o*w+l*O+c*J,r[4]=a*_+o*F+l*k+c*X,r[8]=a*y+o*I+l*K+c*j,r[12]=a*R+o*P+l*B+c*ge,r[1]=h*S+d*w+p*O+m*J,r[5]=h*_+d*F+p*k+m*X,r[9]=h*y+d*I+p*K+m*j,r[13]=h*R+d*P+p*B+m*ge,r[2]=g*S+v*w+u*O+f*J,r[6]=g*_+v*F+u*k+f*X,r[10]=g*y+v*I+u*K+f*j,r[14]=g*R+v*P+u*B+f*ge,r[3]=M*S+x*w+b*O+T*J,r[7]=M*_+x*F+b*k+T*X,r[11]=M*y+x*I+b*K+T*j,r[15]=M*R+x*P+b*B+T*ge,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],p=e[10],m=e[14],g=e[3],v=e[7],u=e[11],f=e[15],M=l*m-c*p,x=o*m-c*d,b=o*p-l*d,T=a*m-c*h,S=a*p-l*h,_=a*d-o*h;return t*(v*M-u*x+f*b)-i*(g*M-u*T+f*S)+s*(g*x-v*T+f*_)-r*(g*b-v*S+u*_)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],p=e[10],m=e[11],g=e[12],v=e[13],u=e[14],f=e[15],M=t*o-i*a,x=t*l-s*a,b=t*c-r*a,T=i*l-s*o,S=i*c-r*o,_=s*c-r*l,y=h*v-d*g,R=h*u-p*g,w=h*f-m*g,F=d*u-p*v,I=d*f-m*v,P=p*f-m*u,O=M*P-x*I+b*F+T*w-S*R+_*y;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/O;return e[0]=(o*P-l*I+c*F)*k,e[1]=(s*I-i*P-r*F)*k,e[2]=(v*_-u*S+f*T)*k,e[3]=(p*S-d*_-m*T)*k,e[4]=(l*w-a*P-c*R)*k,e[5]=(t*P-s*w+r*R)*k,e[6]=(u*b-g*_-f*x)*k,e[7]=(h*_-p*b+m*x)*k,e[8]=(a*I-o*w+c*y)*k,e[9]=(i*w-t*I-r*y)*k,e[10]=(g*S-v*b+f*M)*k,e[11]=(d*b-h*S-m*M)*k,e[12]=(o*R-a*F-l*y)*k,e[13]=(t*F-i*R+s*y)*k,e[14]=(v*x-g*T-u*M)*k,e[15]=(h*T-d*x+p*M)*k,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,p=r*c,m=r*h,g=r*d,v=a*h,u=a*d,f=o*d,M=l*c,x=l*h,b=l*d,T=i.x,S=i.y,_=i.z;return s[0]=(1-(v+f))*T,s[1]=(m+b)*T,s[2]=(g-x)*T,s[3]=0,s[4]=(m-b)*S,s[5]=(1-(p+f))*S,s[6]=(u+M)*S,s[7]=0,s[8]=(g+x)*_,s[9]=(u-M)*_,s[10]=(1-(p+v))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=vs.set(s[0],s[1],s[2]).length();const o=vs.set(s[4],s[5],s[6]).length(),l=vs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fn.copy(this);const c=1/a,h=1/o,d=1/l;return Fn.elements[0]*=c,Fn.elements[1]*=c,Fn.elements[2]*=c,Fn.elements[4]*=h,Fn.elements[5]*=h,Fn.elements[6]*=h,Fn.elements[8]*=d,Fn.elements[9]*=d,Fn.elements[10]*=d,t.setFromRotationMatrix(Fn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Un,l=!1){const c=this.elements,h=2*r/(t-e),d=2*r/(i-s),p=(t+e)/(t-e),m=(i+s)/(i-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===Un)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===br)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=d,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Un,l=!1){const c=this.elements,h=2/(t-e),d=2/(i-s),p=-(t+e)/(t-e),m=-(i+s)/(i-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===Un)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===br)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=p,c[1]=0,c[5]=d,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ha.prototype.isMatrix4=!0;let pt=Ha;const vs=new G,Fn=new pt,Qp=new G(0,0,0),Kp=new G(1,1,1),bi=new G,Or=new G,hn=new G,sh=new pt,rh=new ds;class Mi{constructor(e=0,t=0,i=0,s=Mi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],p=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-et(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(et(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-et(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(p,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return sh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rh.setFromEuler(this),this.setFromQuaternion(rh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Mi.DEFAULT_ORDER="XYZ";class Qu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let $p=0;const ah=new G,Ms=new ds,Jn=new pt,Br=new G,js=new G,Jp=new G,jp=new ds,oh=new G(1,0,0),lh=new G(0,1,0),ch=new G(0,0,1),hh={type:"added"},e0={type:"removed"},Ss={type:"childadded",child:null},go={type:"childremoved",child:null};let _o=!0,vo=!0;class mn extends us{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$p++}),this.uuid=wr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=mn.DEFAULT_UP.clone();const e=new G,t=new Mi,i=new ds,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new pt},normalMatrix:{value:new Oe}}),this.matrix=new pt,this.matrixWorld=new pt,this.matrixAutoUpdate=_o,this.matrixWorldAutoUpdate=vo,this.matrixWorldNeedsUpdate=!1,this.layers=new Qu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ms.setFromAxisAngle(e,t),this.quaternion.multiply(Ms),this}rotateOnWorldAxis(e,t){return Ms.setFromAxisAngle(e,t),this.quaternion.premultiply(Ms),this}rotateX(e){return this.rotateOnAxis(oh,e)}rotateY(e){return this.rotateOnAxis(lh,e)}rotateZ(e){return this.rotateOnAxis(ch,e)}translateOnAxis(e,t){return ah.copy(e).applyQuaternion(this.quaternion),this.position.add(ah.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(oh,e)}translateY(e){return this.translateOnAxis(lh,e)}translateZ(e){return this.translateOnAxis(ch,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Jn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Br.copy(e):Br.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),js.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jn.lookAt(js,Br,this.up):Jn.lookAt(Br,js,this.up),this.quaternion.setFromRotationMatrix(Jn),s&&(Jn.extractRotation(s.matrixWorld),Ms.setFromRotationMatrix(Jn),this.quaternion.premultiply(Ms.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(hh),Ss.child=e,this.dispatchEvent(Ss),Ss.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(e0),go.child=e,this.dispatchEvent(go),go.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Jn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Jn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Jn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(hh),Ss.child=e,this.dispatchEvent(Ss),Ss.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(js,e,Jp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(js,jp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),p=a(e.skeletons),m=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),p.length>0&&(i.skeletons=p),m.length>0&&(i.animations=m),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_o}static set DEFAULT_MATRIX_AUTO_UPDATE(e){hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_o=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vo=e}}mn.DEFAULT_UP=new G(0,1,0);class ns extends mn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const t0={type:"move"};class Mo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ns,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ns,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ns,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const u=t.getJointPose(v,i),f=this._getHandJoint(c,v);u!==null&&(f.matrix.fromArray(u.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=u.radius),f.visible=u!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],p=h.position.distanceTo(d.position),m=.02,g=.005;c.inputState.pinching&&p>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&p<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(t0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ns;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},Zi={h:0,s:0,l:0};function So(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class ze{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=fn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=nt.workingColorSpace){return this.r=e,this.g=t,this.b=i,nt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=nt.workingColorSpace){if(e=zp(e,1),t=et(t,0,1),i=et(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=So(a,r,e+1/3),this.g=So(a,r,e),this.b=So(a,r,e-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(e,t=fn){function i(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=fn){const i=Ku[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=Us(e.r),this.g=Us(e.g),this.b=Us(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=fn){return nt.workingToColorSpace($t.copy(this),e),Math.round(et($t.r*255,0,255))*65536+Math.round(et($t.g*255,0,255))*256+Math.round(et($t.b*255,0,255))}getHexString(e=fn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace($t.copy(this),t);const i=$t.r,s=$t.g,r=$t.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace($t.copy(this),t),e.r=$t.r,e.g=$t.g,e.b=$t.b,e}getStyle(e=fn){nt.workingToColorSpace($t.copy(this),e);const t=$t.r,i=$t.g,s=$t.b;return e!==fn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ln),this.setHSL(Ln.h+e,Ln.s+t,Ln.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ln),e.getHSL(Zi),Ln.s===0&&(Ln.h=Zi.h),Zi.s===0&&(Zi.h=Ln.h);const i=ho(Ln.h,Zi.h,t),s=ho(Ln.s,Zi.s,t),r=ho(Ln.l,Zi.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $t=new ze;ze.NAMES=Ku;class n0 extends mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mi,this.environmentIntensity=1,this.environmentRotation=new Mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Pn=new G,jn=new G,xo=new G,ei=new G,xs=new G,bs=new G,uh=new G,bo=new G,yo=new G,Eo=new G,Ao=new xt,To=new xt,wo=new xt;class Li{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Pn.subVectors(e,t),s.cross(Pn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Pn.subVectors(s,t),jn.subVectors(i,t),xo.subVectors(e,t);const a=Pn.dot(Pn),o=Pn.dot(jn),l=Pn.dot(xo),c=jn.dot(jn),h=jn.dot(xo),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const p=1/d,m=(c*l-o*h)*p,g=(a*h-o*l)*p;return r.set(1-m-g,g,m)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,ei)===null?!1:ei.x>=0&&ei.y>=0&&ei.x+ei.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,ei)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ei.x),l.addScaledVector(a,ei.y),l.addScaledVector(o,ei.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Ao.setScalar(0),To.setScalar(0),wo.setScalar(0),Ao.fromBufferAttribute(e,t),To.fromBufferAttribute(e,i),wo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ao,r.x),a.addScaledVector(To,r.y),a.addScaledVector(wo,r.z),a}static isFrontFacing(e,t,i,s){return Pn.subVectors(i,t),jn.subVectors(e,t),Pn.cross(jn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Pn.subVectors(this.c,this.b),jn.subVectors(this.a,this.b),Pn.cross(jn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Li.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Li.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return Li.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return Li.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Li.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;xs.subVectors(s,i),bs.subVectors(r,i),bo.subVectors(e,i);const l=xs.dot(bo),c=bs.dot(bo);if(l<=0&&c<=0)return t.copy(i);yo.subVectors(e,s);const h=xs.dot(yo),d=bs.dot(yo);if(h>=0&&d<=h)return t.copy(s);const p=l*d-h*c;if(p<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(xs,a);Eo.subVectors(e,r);const m=xs.dot(Eo),g=bs.dot(Eo);if(g>=0&&m<=g)return t.copy(r);const v=m*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(bs,o);const u=h*g-m*d;if(u<=0&&d-h>=0&&m-g>=0)return uh.subVectors(r,s),o=(d-h)/(d-h+(m-g)),t.copy(s).addScaledVector(uh,o);const f=1/(u+v+p);return a=v*f,o=p*f,t.copy(i).addScaledVector(xs,a).addScaledVector(bs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class fs{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Dn):Dn.fromBufferAttribute(r,a),Dn.applyMatrix4(e.matrixWorld),this.expandByPoint(Dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),kr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),kr.copy(i.boundingBox)),kr.applyMatrix4(e.matrixWorld),this.union(kr)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Dn),Dn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(er),zr.subVectors(this.max,er),ys.subVectors(e.a,er),Es.subVectors(e.b,er),As.subVectors(e.c,er),!Ro(i0,ys,Es,As,zr)))return!1;yi.subVectors(Es,ys),Ei.subVectors(As,Es),Qi.subVectors(ys,As);let t=[0,-yi.z,yi.y,0,-Ei.z,Ei.y,0,-Qi.z,Qi.y,yi.z,0,-yi.x,Ei.z,0,-Ei.x,Qi.z,0,-Qi.x,-yi.y,yi.x,0,-Ei.y,Ei.x,0,-Qi.y,Qi.x,0];return Ro(t,ys,Es,As,zr)?(Hr.crossVectors(yi,Ei),t=[Hr.x,Hr.y,Hr.z],Ro(t,ys,Es,As,zr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ti=[new G,new G,new G,new G,new G,new G,new G,new G],Dn=new G,kr=new fs,ys=new G,Es=new G,As=new G,yi=new G,Ei=new G,Qi=new G,er=new G,zr=new G,Hr=new G,Ki=new G,i0=[1,0,0,0,1,0,0,0,1];function Ro(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ki.fromArray(n,r);const o=s.x*Math.abs(Ki.x)+s.y*Math.abs(Ki.y)+s.z*Math.abs(Ki.z),l=e.dot(Ki),c=t.dot(Ki),h=i.dot(Ki);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Ut=new G,Gr=new Qe;let s0=0;class Ui extends us{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:s0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Np,this.updateRanges=[],this.gpuType=En,this.version=0,this._normalizationScale=e!==void 0?tc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Gr.fromBufferAttribute(this,t),Gr.applyMatrix3(e),this.setXY(t,Gr.x,Gr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix3(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Hp(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Gp(e,this.array)}}class $u extends Ui{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Ju extends Ui{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class wt extends Ui{constructor(e,t,i){super(new Float32Array(e),t,i)}}const r0=new fs,tr=new G,Co=new G;class Rr{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):r0.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;tr.subVectors(e,this.center);const t=tr.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(tr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Co.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(tr.copy(e.center).add(Co)),this.expandByPoint(tr.copy(e.center).sub(Co))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let a0=0;const bn=new pt,Fo=new mn,Ts=new G,un=new fs,nr=new fs,Gn=new G,Vr=new G,Wr=new G;class Tn extends us{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:a0++}),this.uuid=wr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Up(e)?Ju:$u)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Oe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return bn.makeRotationFromQuaternion(e),this.applyMatrix4(bn),this}rotateX(e){return bn.makeRotationX(e),this.applyMatrix4(bn),this}rotateY(e){return bn.makeRotationY(e),this.applyMatrix4(bn),this}rotateZ(e){return bn.makeRotationZ(e),this.applyMatrix4(bn),this}translate(e,t,i){return bn.makeTranslation(e,t,i),this.applyMatrix4(bn),this}scale(e,t,i){return bn.makeScale(e,t,i),this.applyMatrix4(bn),this}lookAt(e){return Fo.lookAt(e),Fo.updateMatrix(),this.applyMatrix4(Fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ts).negate(),this.translate(Ts.x,Ts.y,Ts.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new wt(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];un.setFromBufferAttribute(r),this.morphTargetsRelative?(Vr.addVectors(this.boundingBox.min,un.min),Wr.addVectors(this.boundingBox.max,un.max),this.boundingBox.expandByPoint(Vr),this.boundingBox.expandByPoint(Wr)):(this.boundingBox.expandByPoint(un.min),this.boundingBox.expandByPoint(un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Rr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){const i=this.boundingSphere.center;if(un.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];nr.setFromBufferAttribute(o),this.morphTargetsRelative?(Vr.addVectors(un.min,nr.min),Wr.addVectors(un.max,nr.max),un.expandByPoint(Vr),un.expandByPoint(Wr)):(un.expandByPoint(nr.min),un.expandByPoint(nr.max))}un.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Gn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Gn));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Gn.fromBufferAttribute(o,c),l&&(Ts.fromBufferAttribute(e,c),Gn.add(Ts)),s=Math.max(s,i.distanceToSquared(Gn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ui(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)o[R]=new G,l[R]=new G;const h=new G,d=new G,p=new G,m=new Qe,g=new Qe,v=new Qe,u=new G,f=new G;function M(R,w,F){c[R]=c[w]=c[F]=1,h.fromBufferAttribute(i,R),d.fromBufferAttribute(i,w),p.fromBufferAttribute(i,F),m.fromBufferAttribute(r,R),g.fromBufferAttribute(r,w),v.fromBufferAttribute(r,F),d.sub(h),p.sub(h),g.sub(m),v.sub(m);const I=1/(g.x*v.y-v.x*g.y);isFinite(I)&&(u.copy(d).multiplyScalar(v.y).addScaledVector(p,-g.y).multiplyScalar(I),f.copy(p).multiplyScalar(g.x).addScaledVector(d,-v.x).multiplyScalar(I),o[R].add(u),o[w].add(u),o[F].add(u),l[R].add(f),l[w].add(f),l[F].add(f))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let R=0,w=x.length;R<w;++R){const F=x[R],I=F.start,P=F.count;for(let O=I,k=Math.min(e.count,I+P);O<k;O+=3)M(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const b=new G,T=new G,S=new G,_=new G;function y(R){S.fromBufferAttribute(s,R),_.copy(S);const w=o[R];b.copy(w),b.sub(S.multiplyScalar(S.dot(w))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),T.crossVectors(_,w);const I=T.dot(l[R])<0?-1:1;a.setXYZW(R,b.x,b.y,b.z,I)}for(let R=0,w=i.count;R<w;++R)c[R]&&y(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ui(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let p=0,m=i.count;p<m;p++)i.setXYZ(p,0,0,0);const s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,h=new G,d=new G;if(e)for(let p=0,m=e.count;p<m;p+=3){const g=e.getX(p+0),v=e.getX(p+1),u=e.getX(p+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,u),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,u),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(u,c.x,c.y,c.z)}else for(let p=0,m=t.count;p<m;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),a.fromBufferAttribute(t,p+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),i.setXYZ(p+0,h.x,h.y,h.z),i.setXYZ(p+1,h.x,h.y,h.z),i.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Gn.fromBufferAttribute(e,t),Gn.normalize(),e.setXYZ(t,Gn.x,Gn.y,Gn.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,d=o.normalized,p=new c.constructor(l.length*h);let m=0,g=0;for(let v=0,u=l.length;v<u;v++){o.isInterleavedBufferAttribute?m=l[v]*o.data.stride+o.offset:m=l[v]*h;for(let f=0;f<h;f++)p[g++]=c[m++]}return new Ui(p,h,d)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Tn,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const p=c[h],m=e(p,i);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,p=c.length;d<p;d++){const m=c[d];h.push(m.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],d=r[c];for(let p=0,m=d.length;p<m;p++)h.push(d[p].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Lo=new G,o0=new G,l0=new Oe;class Ti{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Lo.subVectors(i,t).cross(o0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(Lo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||l0.getNormalMatrix(e),s=this.coplanarPoint(Lo).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let c0=0;class Cr extends us{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:c0++}),this.uuid=wr(),this.name="",this.type="Material",this.blending=gr,this.side=as,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wu,this.blendDst=Ru,this.blendEquation=Ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=Sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lo,this.stencilZFail=lo,this.stencilZPass=lo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Ti().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Qe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Qe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const ni=new G,Po=new G,Xr=new G,qr=new G;class h0{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ni.copy(this.origin).addScaledVector(this.direction,t),ni.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Po.copy(e).add(t).multiplyScalar(.5),Xr.copy(t).sub(e).normalize(),qr.copy(this.origin).sub(Po);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Xr),o=qr.dot(this.direction),l=-qr.dot(Xr),c=qr.lengthSq(),h=Math.abs(1-a*a);let d,p,m,g;if(h>0)if(d=a*l-o,p=a*o-l,g=r*h,d>=0)if(p>=-g)if(p<=g){const v=1/h;d*=v,p*=v,m=d*(d+a*p+2*o)+p*(a*d+p+2*l)+c}else p=r,d=Math.max(0,-(a*p+o)),m=-d*d+p*(p+2*l)+c;else p=-r,d=Math.max(0,-(a*p+o)),m=-d*d+p*(p+2*l)+c;else p<=-g?(d=Math.max(0,-(-a*r+o)),p=d>0?-r:Math.min(Math.max(-r,-l),r),m=-d*d+p*(p+2*l)+c):p<=g?(d=0,p=Math.min(Math.max(-r,-l),r),m=p*(p+2*l)+c):(d=Math.max(0,-(a*r+o)),p=d>0?r:Math.min(Math.max(-r,-l),r),m=-d*d+p*(p+2*l)+c);else p=a>0?-r:r,d=Math.max(0,-(a*p+o)),m=-d*d+p*(p+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Po).addScaledVector(Xr,p),m}intersectSphere(e,t){if(e.radius<0)return null;ni.subVectors(e.center,this.origin);const i=ni.dot(this.direction),s=ni.dot(ni)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,p=this.origin;return c>=0?(i=(e.min.x-p.x)*c,s=(e.max.x-p.x)*c):(i=(e.max.x-p.x)*c,s=(e.min.x-p.x)*c),h>=0?(r=(e.min.y-p.y)*h,a=(e.max.y-p.y)*h):(r=(e.max.y-p.y)*h,a=(e.min.y-p.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-p.z)*d,l=(e.max.z-p.z)*d):(o=(e.max.z-p.z)*d,l=(e.min.z-p.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ni)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,p=e.y-a.y,m=e.z-a.z,g=t.x-a.x,v=t.y-a.y,u=t.z-a.z,f=i.x-a.x,M=i.y-a.y,x=i.z-a.z,b=Math.abs(l),T=Math.abs(c),S=Math.abs(h);let _,y,R,w,F,I,P,O,k,K,B,J;if(b>=T&&b>=S?(R=l,I=d,k=g,J=f,l>=0?(_=c,y=h,w=p,F=m,P=v,O=u,K=M,B=x):(_=h,y=c,w=m,F=p,P=u,O=v,K=x,B=M)):T>=S?(R=c,I=p,k=v,J=M,c>=0?(_=h,y=l,w=m,F=d,P=u,O=g,K=x,B=f):(_=l,y=h,w=d,F=m,P=g,O=u,K=f,B=x)):(R=h,I=m,k=u,J=x,h>=0?(_=l,y=c,w=d,F=p,P=g,O=v,K=f,B=M):(_=c,y=l,w=p,F=d,P=v,O=g,K=M,B=f)),R===0)return null;const X=_/R,j=y/R,ge=1/R,Se=w-X*I,Ke=F-j*I,Q=P-X*k,de=O-j*k,be=K-X*J,Fe=B-j*J,_e=be*de-Fe*Q,He=Se*Fe-Ke*be,It=Q*Ke-de*Se;if(s){if(_e<0||He<0||It<0)return null}else if((_e<0||He<0||It<0)&&(_e>0||He>0||It>0))return null;const Pe=_e+He+It;if(Pe===0)return null;const lt=ge*(_e*I+He*k+It*J);return(Pe>0?lt<0:lt>0)?null:this.at(lt/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ds extends Cr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.combine=Cu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const dh=new pt,$i=new h0,Yr=new Rr,fh=new G,Zr=new G,Qr=new G,Kr=new G,ph=new G,mh=new G,gh=new G,$r=new Qe,Jr=new Qe,jr=new Qe,Do=new xt,ea=new xt,_h=new G,ta=new G;class nn extends mn{constructor(e=new Tn,t=new Ds){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){ea.setScalar(0);for(let c=0,h=a.length;c<h;c++){const d=l[c];d!==0&&(Do.fromBufferAttribute(a[c],t),o?ea.addScaledVector(Do,d):ea.addScaledVector(Do.sub(i),d))}i.add(ea)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Yr.copy(i.boundingSphere),Yr.applyMatrix4(r),$i.copy(e.ray).recast(e.near),!(Yr.containsPoint($i.origin)===!1&&($i.intersectSphere(Yr,fh)===null||$i.origin.distanceToSquared(fh)>(e.far-e.near)**2))&&(dh.copy(r).invert(),$i.copy(e.ray).applyMatrix4(dh),!(i.boundingBox!==null&&$i.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,$i)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,p=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=p.length;g<v;g++){const u=p[g],f=a[u.materialIndex],M=Math.max(u.start,m.start),x=Math.min(o.count,Math.min(u.start+u.count,m.start+m.count));for(let b=M,T=x;b<T;b+=3){const S=o.getX(b),_=o.getX(b+1),y=o.getX(b+2);s=na(this,f,e,i,c,h,d,S,_,y),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);for(let u=g,f=v;u<f;u+=3){const M=o.getX(u),x=o.getX(u+1),b=o.getX(u+2);s=na(this,a,e,i,c,h,d,M,x,b),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=p.length;g<v;g++){const u=p[g],f=a[u.materialIndex],M=Math.max(u.start,m.start),x=Math.min(l.count,Math.min(u.start+u.count,m.start+m.count));for(let b=M,T=x;b<T;b+=3){const S=b,_=b+1,y=b+2;s=na(this,f,e,i,c,h,d,S,_,y),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(l.count,m.start+m.count);for(let u=g,f=v;u<f;u+=3){const M=u,x=u+1,b=u+2;s=na(this,a,e,i,c,h,d,M,x,b),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}}}function u0(n,e,t,i,s,r,a,o){let l;if(e.side===ln?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===as,o),l===null)return null;ta.copy(o),ta.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(ta);return c<t.near||c>t.far?null:{distance:c,point:ta.clone(),object:n}}function na(n,e,t,i,s,r,a,o,l,c){n.getVertexAttribute("position",o,Zr),n.getVertexAttribute("position",l,Qr),n.getVertexAttribute("position",c,Kr);const h=u0(n,e,t,i,Zr,Qr,Kr,_h);if(h){const d=new G;Li.getBarycoord(_h,Zr,Qr,Kr,d),s&&(n.getVertexAttribute("uv",o,$r),n.getVertexAttribute("uv",l,Jr),n.getVertexAttribute("uv",c,jr),h.uv=new Qe().addScaledVector($r,d.x).addScaledVector(Jr,d.y).addScaledVector(jr,d.z)),r&&(n.getVertexAttribute("uv1",o,$r),n.getVertexAttribute("uv1",l,Jr),n.getVertexAttribute("uv1",c,jr),h.uv1=new Qe().addScaledVector($r,d.x).addScaledVector(Jr,d.y).addScaledVector(jr,d.z)),a&&(n.getVertexAttribute("normal",o,ph),n.getVertexAttribute("normal",l,mh),n.getVertexAttribute("normal",c,gh),h.normal=new G().addScaledVector(ph,d.x).addScaledVector(mh,d.y).addScaledVector(gh,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const p={a:o,b:l,c,normal:new G,materialIndex:0};Li.getNormal(Zr,Qr,Kr,p.normal),h.face=p,h.barycoord=d}return h}class ju extends Jt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Ft,h=Ft,d,p){super(null,a,o,l,c,h,s,r,d,p),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vh extends Ui{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const ws=new pt,Mh=new pt,ia=[],Sh=new fs,d0=new pt,ir=new nn,sr=new Rr;class ed extends nn{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vh(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,d0)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new fs),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ws),Sh.copy(e.boundingBox).applyMatrix4(ws),this.boundingBox.union(Sh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Rr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ws),sr.copy(e.boundingSphere).applyMatrix4(ws),this.boundingSphere.union(sr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(ir.geometry=this.geometry,ir.material=this.material,ir.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),sr.copy(this.boundingSphere),sr.applyMatrix4(i),e.ray.intersectsSphere(sr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ws),Mh.multiplyMatrices(i,ws),ir.matrixWorld=Mh,ir.raycast(e,ia);for(let a=0,o=ia.length;a<o;a++){const l=ia[a];l.instanceId=r,l.object=this,t.push(l)}ia.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ju(new Float32Array(s*this.count),s,this.count,$l,En));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ji=new Rr,f0=new Qe(.5,.5),sa=new G;class yr{constructor(e=new Ti,t=new Ti,i=new Ti,s=new Ti,r=new Ti,a=new Ti){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Un,i=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],p=r[6],m=r[7],g=r[8],v=r[9],u=r[10],f=r[11],M=r[12],x=r[13],b=r[14],T=r[15];if(s[0].setComponents(c-a,m-h,f-g,T-M).normalize(),s[1].setComponents(c+a,m+h,f+g,T+M).normalize(),s[2].setComponents(c+o,m+d,f+v,T+x).normalize(),s[3].setComponents(c-o,m-d,f-v,T-x).normalize(),i)s[4].setComponents(l,p,u,b).normalize(),s[5].setComponents(c-l,m-p,f-u,T-b).normalize();else if(s[4].setComponents(c-l,m-p,f-u,T-b).normalize(),t===Un)s[5].setComponents(c+l,m+p,f+u,T+b).normalize();else if(t===br)s[5].setComponents(l,p,u,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ji.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ji.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ji)}intersectsSprite(e){Ji.center.set(0,0,0);const t=f0.distanceTo(e.center);return Ji.radius=.7071067811865476+t,Ji.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ji)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(sa.x=s.normal.x>0?e.max.x:e.min.x,sa.y=s.normal.y>0?e.max.y:e.min.y,sa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(sa)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const xh=new pt;class ic{constructor(){this.coordinateSystem=Un,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];xh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new yr),i[s].setFromProjectionMatrix(xh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new yr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new ic().copy(this)}}class td extends Jt{constructor(e=[],t=zi,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class p0 extends Jt{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Vs extends Jt{constructor(e,t,i=Kn,s,r,a,o=Ft,l=Ft,c,h=vi,d=1){if(h!==vi&&h!==ri)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const p={width:e,height:t,depth:d};super(p,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new nc(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class nd extends Vs{constructor(e,t=Kn,i=zi,s,r,a=Ft,o=Ft,l,c=vi){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class id extends Jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Zs extends Tn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let p=0,m=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new wt(c,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(d,2));function g(v,u,f,M,x,b,T,S,_,y,R){const w=b/_,F=T/y,I=b/2,P=T/2,O=S/2,k=_+1,K=y+1;let B=0,J=0;const X=new G;for(let j=0;j<K;j++){const ge=j*F-P;for(let Se=0;Se<k;Se++){const Ke=Se*w-I;X[v]=Ke*M,X[u]=ge*x,X[f]=O,c.push(X.x,X.y,X.z),X[v]=0,X[u]=0,X[f]=S>0?1:-1,h.push(X.x,X.y,X.z),d.push(Se/_),d.push(1-j/y),B+=1}}for(let j=0;j<y;j++)for(let ge=0;ge<_;ge++){const Se=p+ge+k*j,Ke=p+ge+k*(j+1),Q=p+(ge+1)+k*(j+1),de=p+(ge+1)+k*j;l.push(Se,Ke,de),l.push(Ke,Q,de),J+=6}o.addGroup(m,J,R),m+=J,p+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Zs(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class sc extends Tn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new G,h=new Qe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,p=3;d<=t;d++,p+=3){const m=i+d/t*s;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[p]/e+1)/2,h.y=(a[p+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new wt(a,3)),this.setAttribute("normal",new wt(o,3)),this.setAttribute("uv",new wt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sc(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class rc extends Tn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],p=[],m=[];let g=0;const v=[],u=i/2;let f=0;M(),a===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new wt(d,3)),this.setAttribute("normal",new wt(p,3)),this.setAttribute("uv",new wt(m,2));function M(){const b=new G,T=new G;let S=0;const _=(t-e)/i;for(let y=0;y<=r;y++){const R=[],w=y/r,F=w*(t-e)+e;for(let I=0;I<=s;I++){const P=I/s,O=P*l+o,k=Math.sin(O),K=Math.cos(O);T.x=F*k,T.y=-w*i+u,T.z=F*K,d.push(T.x,T.y,T.z),b.set(k,_,K).normalize(),p.push(b.x,b.y,b.z),m.push(P,1-w),R.push(g++)}v.push(R)}for(let y=0;y<s;y++)for(let R=0;R<r;R++){const w=v[R][y],F=v[R+1][y],I=v[R+1][y+1],P=v[R][y+1];(e>0||R!==0)&&(h.push(w,F,P),S+=3),(t>0||R!==r-1)&&(h.push(F,I,P),S+=3)}c.addGroup(f,S,0),f+=S}function x(b){const T=g,S=new Qe,_=new G;let y=0;const R=b===!0?e:t,w=b===!0?1:-1;for(let I=1;I<=s;I++)d.push(0,u*w,0),p.push(0,w,0),m.push(.5,.5),g++;const F=g;for(let I=0;I<=s;I++){const O=I/s*l+o,k=Math.cos(O),K=Math.sin(O);_.x=R*K,_.y=u*w,_.z=R*k,d.push(_.x,_.y,_.z),p.push(0,w,0),S.x=k*.5+.5,S.y=K*.5*w+.5,m.push(S.x,S.y),g++}for(let I=0;I<s;I++){const P=T+I,O=F+I;b===!0?h.push(O,O+1,P):h.push(O+1,O,P),y+=3}c.addGroup(f,y,b===!0?1:2),f+=y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rc(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Xa extends Tn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,d=e/o,p=t/l,m=[],g=[],v=[],u=[];for(let f=0;f<h;f++){const M=f*p-a;for(let x=0;x<c;x++){const b=x*d-r;g.push(b,-M,0),v.push(0,0,1),u.push(x/o),u.push(1-f/l)}}for(let f=0;f<l;f++)for(let M=0;M<o;M++){const x=M+c*f,b=M+c*(f+1),T=M+1+c*(f+1),S=M+1+c*f;m.push(x,b,S),m.push(b,T,S)}this.setIndex(m),this.setAttribute("position",new wt(g,3)),this.setAttribute("normal",new wt(v,3)),this.setAttribute("uv",new wt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xa(e.width,e.height,e.widthSegments,e.heightSegments)}}class ac extends Tn{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let d=e;const p=(t-e)/s,m=new G,g=new Qe;for(let v=0;v<=s;v++){for(let u=0;u<=i;u++){const f=r+u/i*a;m.x=d*Math.cos(f),m.y=d*Math.sin(f),l.push(m.x,m.y,m.z),c.push(0,0,1),g.x=(m.x/t+1)/2,g.y=(m.y/t+1)/2,h.push(g.x,g.y)}d+=p}for(let v=0;v<s;v++){const u=v*(i+1);for(let f=0;f<i;f++){const M=f+u,x=M,b=M+i+1,T=M+i+2,S=M+1;o.push(x,b,S),o.push(b,T,S)}}this.setIndex(o),this.setAttribute("position",new wt(l,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ac(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Er extends Tn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],d=new G,p=new G,m=[],g=[],v=[],u=[];for(let f=0;f<=i;f++){const M=[],x=f/i,b=a+x*o,T=e*Math.cos(b),S=Math.sqrt(e*e-T*T);let _=0;f===0&&a===0?_=.5/t:f===i&&l===Math.PI&&(_=-.5/t);for(let y=0;y<=t;y++){const R=y/t,w=s+R*r;d.x=-S*Math.cos(w),d.y=T,d.z=S*Math.sin(w),g.push(d.x,d.y,d.z),p.copy(d).normalize(),v.push(p.x,p.y,p.z),u.push(R+_,1-x),M.push(c++)}h.push(M)}for(let f=0;f<i;f++)for(let M=0;M<t;M++){const x=h[f][M+1],b=h[f][M],T=h[f+1][M],S=h[f+1][M+1];(f!==0||a>0)&&m.push(x,b,S),(f!==i-1||l<Math.PI)&&m.push(b,T,S)}this.setIndex(m),this.setAttribute("position",new wt(g,3)),this.setAttribute("normal",new wt(v,3)),this.setAttribute("uv",new wt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Er(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Ws(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(bh(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(bh(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function tn(n){const e={};for(let t=0;t<n.length;t++){const i=Ws(n[t]);for(const s in i)e[s]=i[s]}return e}function bh(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function m0(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function sd(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:nt.workingColorSpace}const rd={clone:Ws,merge:tn};var g0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hi extends Cr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=g0,this.fragmentShader=_0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ws(e.uniforms),this.uniformsGroups=m0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new Qe().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new xt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Oe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new pt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class v0 extends Hi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class ad extends Cr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ll,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class M0 extends Cr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class S0 extends Cr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class od extends mn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class x0 extends od{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Io=new pt,yh=new G,Eh=new G;class b0{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Qe(512,512),this.mapType=pn,this.map=null,this.mapPass=null,this.matrix=new pt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new Qe(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;yh.setFromMatrixPosition(e.matrixWorld),t.position.copy(yh),Eh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Eh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Io.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Io,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===br||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Io)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ra=new G,aa=new ds,Vn=new G;class ld extends mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new pt,this.projectionMatrix=new pt,this.projectionMatrixInverse=new pt,this.coordinateSystem=Un,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ra,aa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,aa,Vn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){const s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(ra,aa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,aa,Vn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const Ai=new G,Ah=new Qe,Th=new Qe;class Nn extends ld{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Pl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(co*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Pl*2*Math.atan(Math.tan(co*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z),Ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z)}getViewSize(e,t){return this.getViewBounds(e,Ah,Th),t.subVectors(Th,Ah)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(co*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class cd extends ld{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class y0 extends b0{constructor(){super(new cd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wh extends od{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.target=new mn,this.shadow=new y0}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Rs=-90,Cs=1;class oc extends mn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Nn(Rs,Cs,e,t);s.layers=this.layers,this.add(s);const r=new Nn(Rs,Cs,e,t);r.layers=this.layers,this.add(r);const a=new Nn(Rs,Cs,e,t);a.layers=this.layers,this.add(a);const o=new Nn(Rs,Cs,e,t);o.layers=this.layers,this.add(o);const l=new Nn(Rs,Cs,e,t);l.layers=this.layers,this.add(l);const c=new Nn(Rs,Cs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Un)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===br)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),p=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let u=!1;e.isWebGLRenderer===!0?u=e.state.buffers.depth.getReversed():u=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,p,m),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class E0 extends Nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Rh(n,e,t,i){const s=A0(i);switch(t){case Gu:return n*e;case $l:return n*e/s.components*s.byteLength;case Jl:return n*e/s.components*s.byteLength;case ls:return n*e*2/s.components*s.byteLength;case jl:return n*e*2/s.components*s.byteLength;case Vu:return n*e*3/s.components*s.byteLength;case Zn:return n*e*4/s.components*s.byteLength;case ec:return n*e*4/s.components*s.byteLength;case va:case Ma:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Sa:case xa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case nl:case sl:return Math.max(n,16)*Math.max(e,8)/4;case tl:case il:return Math.max(n,8)*Math.max(e,8)/2;case rl:case al:case ll:case cl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ol:case Ra:case hl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ul:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case dl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case fl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case pl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case ml:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case gl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case _l:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case vl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ml:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Sl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case xl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case bl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case yl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case El:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Al:case Tl:case wl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Rl:case Cl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Ca:case Fl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function A0(n){switch(n){case pn:case Bu:return{byteLength:1,components:1};case xr:case ku:case $n:return{byteLength:2,components:1};case Ql:case Kl:return{byteLength:2,components:4};case Kn:case Zl:case En:return{byteLength:4,components:1};case zu:case Hu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Yl}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Yl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function hd(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function T0(n){const e=new WeakMap;function t(l,c){const h=l.array,d=l.usage,p=h.byteLength,m=n.createBuffer();n.bindBuffer(c,m),n.bufferData(c,h,d),l.onUploadCallback();let g;if(h instanceof Float32Array)g=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=n.HALF_FLOAT;else if(h instanceof Uint16Array)g=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=n.SHORT;else if(h instanceof Uint32Array)g=n.UNSIGNED_INT;else if(h instanceof Int32Array)g=n.INT;else if(h instanceof Int8Array)g=n.BYTE;else if(h instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:m,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:p}}function i(l,c,h){const d=c.array,p=c.updateRanges;if(n.bindBuffer(h,l),p.length===0)n.bufferSubData(h,0,d);else{p.sort(s);let m=0;for(let g=1;g<p.length;g++){const v=p[m],u=p[g];u.start<=v.start+v.count+1?v.count=Math.max(v.count,u.start+u.count-v.start):(++m,p[m]=u)}p.length=m+1;for(let g=0,v=p.length;g<v;g++){const u=p[g];n.bufferSubData(h,u.start*d.BYTES_PER_ELEMENT,d,u.start,u.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(n.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var w0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,R0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,C0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,F0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,P0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,D0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,I0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,N0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,U0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,O0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,B0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,k0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,z0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,H0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,G0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,V0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,W0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,X0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,q0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Y0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Z0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Q0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,K0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,$0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,J0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,j0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,em=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,nm="gl_FragColor = linearToOutputTexel( gl_FragColor );",im=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,rm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,am=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,om=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,cm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,um=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,fm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,pm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,_m=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,vm=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Mm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Sm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,xm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ym=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Em=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Am=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Tm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,wm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Cm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Fm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Dm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Im=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Um=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Om=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,km=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zm=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Xm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,qm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ym=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Qm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Km=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$m=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,tg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,ng=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ig=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,sg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,rg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ag=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,og=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,cg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,hg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ug=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,dg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,pg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,gg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,_g=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,vg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,xg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ag=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Tg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,wg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cg=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Dg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ig=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ng=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Og=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,kg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Hg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Xg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Yg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Zg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,$g=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,t1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,n1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,s1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,r1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ye={alphahash_fragment:w0,alphahash_pars_fragment:R0,alphamap_fragment:C0,alphamap_pars_fragment:F0,alphatest_fragment:L0,alphatest_pars_fragment:P0,aomap_fragment:D0,aomap_pars_fragment:I0,batching_pars_vertex:N0,batching_vertex:U0,begin_vertex:O0,beginnormal_vertex:B0,bsdfs:k0,iridescence_fragment:z0,bumpmap_pars_fragment:H0,clipping_planes_fragment:G0,clipping_planes_pars_fragment:V0,clipping_planes_pars_vertex:W0,clipping_planes_vertex:X0,color_fragment:q0,color_pars_fragment:Y0,color_pars_vertex:Z0,color_vertex:Q0,common:K0,defaultnormal_vertex:$0,displacementmap_pars_vertex:J0,displacementmap_vertex:j0,emissivemap_fragment:em,emissivemap_pars_fragment:tm,colorspace_fragment:nm,colorspace_pars_fragment:im,envmap_fragment:sm,envmap_common_pars_fragment:rm,envmap_pars_fragment:am,envmap_pars_vertex:om,envmap_physical_pars_fragment:vm,envmap_vertex:lm,fog_vertex:cm,fog_pars_vertex:hm,fog_fragment:um,fog_pars_fragment:dm,gradientmap_pars_fragment:fm,lightmap_pars_fragment:pm,lights_lambert_fragment:mm,lights_lambert_pars_fragment:gm,lights_pars_begin:_m,lights_toon_fragment:Mm,lights_toon_pars_fragment:Sm,lights_phong_fragment:xm,lights_phong_pars_fragment:bm,lights_physical_fragment:ym,lights_physical_pars_fragment:Em,lights_fragment_begin:Am,lights_fragment_maps:Tm,lights_fragment_end:wm,lightprobes_pars_fragment:Rm,logdepthbuf_fragment:Cm,logdepthbuf_pars_fragment:Fm,logdepthbuf_pars_vertex:Lm,logdepthbuf_vertex:Pm,map_fragment:Dm,map_pars_fragment:Im,map_particle_fragment:Nm,map_particle_pars_fragment:Um,metalnessmap_fragment:Om,metalnessmap_pars_fragment:Bm,morphinstance_vertex:km,morphcolor_vertex:zm,morphnormal_vertex:Hm,morphtarget_pars_vertex:Gm,morphtarget_vertex:Vm,normal_fragment_begin:Wm,normal_fragment_maps:Xm,normal_pars_fragment:qm,normal_pars_vertex:Ym,normal_vertex:Zm,normalmap_pars_fragment:Qm,clearcoat_normal_fragment_begin:Km,clearcoat_normal_fragment_maps:$m,clearcoat_pars_fragment:Jm,iridescence_pars_fragment:jm,opaque_fragment:eg,packing:tg,premultiplied_alpha_fragment:ng,project_vertex:ig,dithering_fragment:sg,dithering_pars_fragment:rg,roughnessmap_fragment:ag,roughnessmap_pars_fragment:og,shadowmap_pars_fragment:lg,shadowmap_pars_vertex:cg,shadowmap_vertex:hg,shadowmask_pars_fragment:ug,skinbase_vertex:dg,skinning_pars_vertex:fg,skinning_vertex:pg,skinnormal_vertex:mg,specularmap_fragment:gg,specularmap_pars_fragment:_g,tonemapping_fragment:vg,tonemapping_pars_fragment:Mg,transmission_fragment:Sg,transmission_pars_fragment:xg,uv_pars_fragment:bg,uv_pars_vertex:yg,uv_vertex:Eg,worldpos_vertex:Ag,background_vert:Tg,background_frag:wg,backgroundCube_vert:Rg,backgroundCube_frag:Cg,cube_vert:Fg,cube_frag:Lg,depth_vert:Pg,depth_frag:Dg,distance_vert:Ig,distance_frag:Ng,equirect_vert:Ug,equirect_frag:Og,linedashed_vert:Bg,linedashed_frag:kg,meshbasic_vert:zg,meshbasic_frag:Hg,meshlambert_vert:Gg,meshlambert_frag:Vg,meshmatcap_vert:Wg,meshmatcap_frag:Xg,meshnormal_vert:qg,meshnormal_frag:Yg,meshphong_vert:Zg,meshphong_frag:Qg,meshphysical_vert:Kg,meshphysical_frag:$g,meshtoon_vert:Jg,meshtoon_frag:jg,points_vert:e1,points_frag:t1,shadow_vert:n1,shadow_frag:i1,sprite_vert:s1,sprite_frag:r1};class lc extends Qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new td(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Zs(5,5,5),r=new Hi({name:"CubemapFromEquirect",uniforms:Ws(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ln,blending:Ns});r.uniforms.tEquirect.value=t;const a=new nn(s,r),o=t.minFilter;return t.minFilter===Hs&&(t.minFilter=rn),new oc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class ud{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new oc(1,10,null),this._boxMesh=new nn(new Zs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===zi||e.mapping===os?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fh(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ch(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ch(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Da(n,e,t){return new lc(n,{minFilter:Hs,generateMipmaps:e,type:$n,colorSpace:Fa,depthBuffer:t})}function Qs(n,e,t){return new Hi({name:n,uniforms:e,vertexShader:Ye.cube_vert,fragmentShader:t,side:ln,blending:Ns,depthTest:!1,depthWrite:!1})}function Ch(n){return Qs(n+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Fh(n){return Qs(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const a1=256,Lh=256,o1=512;class l1{constructor(e){this._cubeMapGenerator=new ud(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Dl(6/r),16),a1),o=Math.min(2*a,Lh),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Da(a,!1,!1),i.texture.minFilter=rn);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=c1());const p=this._blurMaterial.uniforms;return p.envMap.value=d.texture,p.falloff.value=-.5/(h*h),p.level.value=Math.log2(d.width/o),p.sourceSize.value=o,p.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===zi||e.mapping===os?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Dl(s),Lh),o1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Da(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function c1(){return Qs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const me={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},qn={basic:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ze(0)},envMapIntensity:{value:1}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:tn([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:tn([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new ze(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:tn([me.points,me.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:tn([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:tn([me.common,me.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:tn([me.sprite,me.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distance:{uniforms:tn([me.common,me.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distance_vert,fragmentShader:Ye.distance_frag},shadow:{uniforms:tn([me.lights,me.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};qn.physical={uniforms:tn([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const oa={r:0,b:0,g:0},h1=new pt,dd=new Oe;dd.set(-1,0,0,0,1,0,0,0,1);function u1(n,e,t,i,s,r){const a=new ze(0);let o=s===!0?0:1,l,c,h=null,d=0,p=null,m=new WeakMap,g=null;function v(T){let S=T.isScene===!0?T.background:null;if(S&&S.isTexture){const _=S.mapping;(_===zi||_===os||_===ga||_===_a)&&T.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=u(T):S=e.get(S)}return S}function u(T){const S=T.background;let _=m.get(T);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},m.set(T,_));const y=T.backgroundBlurriness;if(_.texture!==S||_.version!==S.pmremVersion||_.blurriness!==y){const R=S.image;if(!(R&&(S.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;g===null&&(g=new l1(n)),_.renderTarget=g.fromTexture(S,y,_.renderTarget),_.texture!==S&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),S.addEventListener("dispose",_.onTextureDispose),_.texture=S),_.version=S.pmremVersion,_.blurriness=y}return _.renderTarget.texture}function f(T){let S=!1;const _=v(T);_===null?x(a,o):_&&_.isColor&&(x(_,1),S=!0);const y=n.xr.getEnvironmentBlendMode();y==="additive"?t.buffers.color.setClear(0,0,0,1,r):y==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(T,S){const _=v(S);_&&_.isCubeTexture?(c===void 0&&(c=new nn(new Zs(1,1,1),new Hi({name:"BackgroundCubeMaterial",uniforms:Ws(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,R,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(h1.makeRotationFromEuler(S.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(dd),c.material.toneMapped=nt.getTransfer(_.colorSpace)!==ht,(h!==_||d!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,d=_.version,p=n.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new nn(new Xa(2,2),new Hi({name:"BackgroundMaterial",uniforms:Ws(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:as,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=nt.getTransfer(_.colorSpace)!==ht,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||d!==_.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=_,d=_.version,p=n.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function x(T,S){T.getRGB(oa,sd(n)),t.buffers.color.setClear(oa.r,oa.g,oa.b,S,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),m=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(T,S=1){a.set(T),o=S,x(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,x(a,o)},render:f,addToRenderList:M,dispose:b}}function d1(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=p(null);let r=s,a=!1;function o(F,I,P,O,k){let K=!1;const B=d(F,O,P,I);r!==B&&(r=B,c(r.object)),K=m(F,O,P,k),K&&g(F,O,P,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,b(F,I,P,O),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(F){return n.bindVertexArray(F)}function h(F){return n.deleteVertexArray(F)}function d(F,I,P,O){const k=O.wireframe===!0;let K=i[I.id];K===void 0&&(K={},i[I.id]=K);const B=F.isInstancedMesh===!0?F.id:0;let J=K[B];J===void 0&&(J={},K[B]=J);let X=J[P.id];X===void 0&&(X={},J[P.id]=X);let j=X[k];return j===void 0&&(j=p(l()),X[k]=j),j}function p(F){const I=[],P=[],O=[];for(let k=0;k<t;k++)I[k]=0,P[k]=0,O[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:P,attributeDivisors:O,object:F,attributes:{},index:null}}function m(F,I,P,O){const k=r.attributes,K=I.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){const ge=k[X];let Se=K[X];if(Se===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(Se=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(Se=F.instanceColor)),ge===void 0||ge.attribute!==Se||Se&&ge.data!==Se.data)return!0;B++}return r.attributesNum!==B||r.index!==O}function g(F,I,P,O){const k={},K=I.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){let ge=K[X];ge===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(ge=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(ge=F.instanceColor));const Se={};Se.attribute=ge,ge&&ge.data&&(Se.data=ge.data),k[X]=Se,B++}r.attributes=k,r.attributesNum=B,r.index=O}function v(){const F=r.newAttributes;for(let I=0,P=F.length;I<P;I++)F[I]=0}function u(F){f(F,0)}function f(F,I){const P=r.newAttributes,O=r.enabledAttributes,k=r.attributeDivisors;P[F]=1,O[F]===0&&(n.enableVertexAttribArray(F),O[F]=1),k[F]!==I&&(n.vertexAttribDivisor(F,I),k[F]=I)}function M(){const F=r.newAttributes,I=r.enabledAttributes;for(let P=0,O=I.length;P<O;P++)I[P]!==F[P]&&(n.disableVertexAttribArray(P),I[P]=0)}function x(F,I,P,O,k,K,B){B===!0?n.vertexAttribIPointer(F,I,P,k,K):n.vertexAttribPointer(F,I,P,O,k,K)}function b(F,I,P,O){v();const k=O.attributes,K=P.getAttributes(),B=I.defaultAttributeValues;for(const J in K){const X=K[J];if(X.location>=0){let j=k[J];if(j===void 0&&(J==="instanceMatrix"&&F.instanceMatrix&&(j=F.instanceMatrix),J==="instanceColor"&&F.instanceColor&&(j=F.instanceColor)),j!==void 0){const ge=j.normalized,Se=j.itemSize,Ke=e.get(j);if(Ke===void 0)continue;const Q=Ke.buffer,de=Ke.type,be=Ke.bytesPerElement,Fe=de===n.INT||de===n.UNSIGNED_INT||j.gpuType===Zl;if(j.isInterleavedBufferAttribute){const _e=j.data,He=_e.isInterleavedBuffer===!0?_e.stride:_e.itemSize,It=j.offset;if(_e.isInstancedInterleavedBuffer||_e.isInstancedBufferAttribute){for(let Pe=0;Pe<X.locationSize;Pe++)f(X.location+Pe,_e.meshPerAttribute);F.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=_e.meshPerAttribute*_e.count)}else for(let Pe=0;Pe<X.locationSize;Pe++)u(X.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let Pe=0;Pe<X.locationSize;Pe++)x(X.location+Pe,Se/X.locationSize,de,ge,He*be,(It+Se/X.locationSize*Pe)*be,Fe)}else{if(j.isInstancedBufferAttribute){for(let _e=0;_e<X.locationSize;_e++)f(X.location+_e,j.meshPerAttribute);F.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let _e=0;_e<X.locationSize;_e++)u(X.location+_e);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let _e=0;_e<X.locationSize;_e++)x(X.location+_e,Se/X.locationSize,de,ge,Se*be,Se/X.locationSize*_e*be,Fe)}}else if(B!==void 0){const ge=B[J];if(ge!==void 0)switch(ge.length){case 2:n.vertexAttrib2fv(X.location,ge);break;case 3:n.vertexAttrib3fv(X.location,ge);break;case 4:n.vertexAttrib4fv(X.location,ge);break;default:n.vertexAttrib1fv(X.location,ge)}}}}M()}function T(){R();for(const F in i){const I=i[F];for(const P in I){const O=I[P];for(const k in O){const K=O[k];for(const B in K)h(K[B].object),delete K[B];delete O[k]}}delete i[F]}}function S(F){if(i[F.id]===void 0)return;const I=i[F.id];for(const P in I){const O=I[P];for(const k in O){const K=O[k];for(const B in K)h(K[B].object),delete K[B];delete O[k]}}delete i[F.id]}function _(F){for(const I in i){const P=i[I];for(const O in P){const k=P[O];if(k[F.id]===void 0)continue;const K=k[F.id];for(const B in K)h(K[B].object),delete K[B];delete k[F.id]}}}function y(F){for(const I in i){const P=i[I],O=F.isInstancedMesh===!0?F.id:0,k=P[O];if(k!==void 0){for(const K in k){const B=k[K];for(const J in B)h(B[J].object),delete B[J];delete k[K]}delete P[O],Object.keys(P).length===0&&delete i[I]}}}function R(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:w,dispose:T,releaseStatesOfGeometry:S,releaseStatesOfObject:y,releaseStatesOfProgram:_,initAttributes:v,enableAttribute:u,disableUnusedAttributes:M}}function f1(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let p=0;for(let m=0;m<h;m++)p+=c[m];t.update(p,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function p1(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Zn&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const y=_===$n&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==pn&&_!==En&&!y&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(Be("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const m=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),x=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:p,reversedDepthBuffer:d,maxTextures:m,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:u,maxAttributes:f,maxVertexUniforms:M,maxVaryings:x,maxFragmentUniforms:b,maxSamples:T,samples:S}}function m1(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new Ti,o=new Oe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,p){const m=d.length!==0||p||i!==0||s;return s=p,i=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,p){t=h(d,p,0)},this.setState=function(d,p,m){const g=d.clippingPlanes,v=d.clipIntersection,u=d.clipShadows,f=n.get(d);if(!s||g===null||g.length===0||r&&!u)r?h(null):c();else{const M=r?0:i,x=M*4;let b=f.clippingState||null;l.value=b,b=h(g,p,x,m);for(let T=0;T!==x;++T)b[T]=t[T];f.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,p,m,g){const v=d!==null?d.length:0;let u=null;if(v!==0){if(u=l.value,g!==!0||u===null){const f=m+v*4,M=p.matrixWorldInverse;o.getNormalMatrix(M),(u===null||u.length<f)&&(u=new Float32Array(f));for(let x=0,b=m;x!==v;++x,b+=4)a.copy(d[x]).applyMatrix4(M,o),a.normal.toArray(u,b),u[b+3]=a.constant}l.value=u,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,u}}const Ph=256,g1=3,_1=20,fd=256,pd=16,v1=3,M1=new G,S1=new ze;class Ia{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ud(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:o=M1}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,p=l.autoClearColor,m=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(S1));const u=new oc(i,s,h);return u.position.copy(o),u.update(l,e),l.autoClear=d,l.autoClearColor=p,l.autoClearDepth=m,l.autoClearStencil=g,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ph,Dl(e))}_fromTexture(e,t){e.mapping===zi||e.mapping===os?this._setSize(e.image.length===0?Ph:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=Da(e,!1,!1),i=Math.log2(e)-g1;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Da(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=x1(),this._integrationMaterial=b1());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/pd);for(let a=0;a<=i;a++){const o=Ia.lodToRoughness(a,i);if(a>i-v1)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(fd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=y1());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}}function x1(){return Qs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function b1(){return Qs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function y1(){return Qs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function E1(n){let e=new WeakMap,t=new WeakMap,i=null;function s(p,m=!1){return p==null?null:m?a(p):r(p)}function r(p){if(p&&p.isTexture){const m=p.mapping;if(m===ga||m===_a)if(e.has(p)){const g=e.get(p).texture;return o(g,p.mapping)}else{const g=p.image;if(g&&g.height>0){const v=new lc(g.height);return v.fromEquirectangularTexture(n,p),e.set(p,v),p.addEventListener("dispose",c),o(v.texture,p.mapping)}else return null}}return p}function a(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){const m=p.mapping,g=m===ga||m===_a,v=m===zi||m===os;if(g||v){let u=t.get(p);const f=u!==void 0?u.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==f)return i===null&&(i=new Ia(n)),u=g?i.fromEquirectangular(p,u):i.fromCubemap(p,u),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),u.texture;if(u!==void 0)return u.texture;{const M=p.image;return g&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new Ia(n)),u=g?i.fromEquirectangular(p):i.fromCubemap(p),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),p.addEventListener("dispose",h),u.texture):null}}}return p}function o(p,m){return m===ga?p.mapping=zi:m===_a&&(p.mapping=os),p}function l(p){let m=0;const g=6;for(let v=0;v<g;v++)p[v]!==void 0&&m++;return m===g}function c(p){const m=p.target;m.removeEventListener("dispose",c);const g=e.get(m);g!==void 0&&(e.delete(m),g.dispose())}function h(p){const m=p.target;m.removeEventListener("dispose",h);const g=t.get(m);g!==void 0&&(t.delete(m),g.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function A1(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&hi("WebGLRenderer: "+i+" extension not supported."),s}}}function T1(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const u in g.attributes)e.remove(g.attributes[u]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const v=r.get(g);v&&(e.remove(v),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(g){const v=g.attributes;for(const u in v)e.update(v[u],n.ARRAY_BUFFER)}function d(g){const v=g.index,u=g.attributes.position;let f=0;if(u===void 0)return;const M=v!==null?v.count:u.count-1,x=u.count>=65535?Ju:$u,b=new x(Math.ceil(M/3)*6,1),T=b.array;if(v!==null){const _=v.array;f=v.version;for(let y=0,R=0;y<M;y+=3){const w=_[y+0],F=_[y+1],I=_[y+2];T[R++]=w,T[R++]=F,T[R++]=F,T[R++]=I,T[R++]=I,T[R++]=w}}else{f=u.version;for(let _=0,y=0;_<M;_+=3){const R=_+0,w=_+1,F=_+2;T[y++]=R,T[y++]=w,T[y++]=w,T[y++]=F,T[y++]=F,T[y++]=R}}b.version=f;const S=r.get(g);S&&e.remove(S),r.set(g,b)}function p(g){const v=r.get(g);if(v){const u=g.index;u!==null&&v.version<u.version&&d(g)}else d(g);return r.get(g)}function m(){for(const g in s){const v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:p,dispose:m}}function w1(n,e,t){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,p){n.drawElements(i,p,r,d*a),t.update(p,i,1)}function c(d,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,d*a,m),t.update(p,i,m))}function h(d,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,d,0,m);let v=0;for(let u=0;u<m;u++)v+=p[u];t.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function R1(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function C1(n,e,t){const i=new WeakMap,s=new xt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let p=i.get(o);if(p===void 0||p.count!==d){let w=function(){y.dispose(),i.delete(o),o.removeEventListener("dispose",w)};var m=w;p!==void 0&&p.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,u=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let b=0;g===!0&&(b=1),v===!0&&(b=2),u===!0&&(b=3);let T=o.attributes.position.count*b,S=1;T>e.maxTextureSize&&(S=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);const _=new Float32Array(T*S*4*d),y=new Zu(_,T,S,d);y.type=En,y.needsUpdate=!0;const R=b*4;for(let F=0;F<d;F++){const I=f[F],P=M[F],O=x[F],k=T*S*4*F;for(let K=0;K<I.count;K++){const B=K*R;g===!0&&(s.fromBufferAttribute(I,K),_[k+B+0]=s.x,_[k+B+1]=s.y,_[k+B+2]=s.z,_[k+B+3]=0),v===!0&&(s.fromBufferAttribute(P,K),_[k+B+4]=s.x,_[k+B+5]=s.y,_[k+B+6]=s.z,_[k+B+7]=0),u===!0&&(s.fromBufferAttribute(O,K),_[k+B+8]=s.x,_[k+B+9]=s.y,_[k+B+10]=s.z,_[k+B+11]=O.itemSize===4?s.w:1)}}p={count:d,texture:y,size:new Qe(T,S)},i.set(o,p),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let u=0;u<c.length;u++)g+=c[u];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",v),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",p.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}return{update:r}}function F1(n,e,t,i,s){let r=new WeakMap;function a(c){const h=s.render.frame,d=c.geometry,p=e.get(c,d);if(r.get(p)!==h&&(e.update(p),r.set(p,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==h&&(m.update(),r.set(m,h))}return p}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const L1={[Fu]:"LINEAR_TONE_MAPPING",[Lu]:"REINHARD_TONE_MAPPING",[Pu]:"CINEON_TONE_MAPPING",[Du]:"ACES_FILMIC_TONE_MAPPING",[Nu]:"AGX_TONE_MAPPING",[Uu]:"NEUTRAL_TONE_MAPPING",[Iu]:"CUSTOM_TONE_MAPPING"};function P1(n,e,t,i,s,r){const a=new Qn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Tn;h.setAttribute("position",new wt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new wt([0,2,0,0,2,0],2));const d=new v0({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new nn(h,d),m=new cd(-1,1,1,-1,0,1);let g=null,v=null,u=!1,f,M=null,x=[],b=!1,T=performance.now();this.setSize=function(S,_){a.setSize(S,_),o!==null&&o.setSize(S,_),l!==null&&l.setSize(S,_);for(let y=0;y<x.length;y++){const R=x[y];R.setSize&&R.setSize(S,_)}},this.setEffects=function(S){x=S,b=x.length>0&&x[0].isRenderPass===!0;const _=a.width,y=a.height;x.length>0&&o===null&&(o=new Qn(_,y,{type:$n,depthBuffer:!1,stencilBuffer:!1}),l=new Qn(_,y,{type:$n,depthBuffer:!1,stencilBuffer:!1}));const R=s===!0&&x.some(w=>w.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&c===null&&(c=new Vs(_,y),r===!0&&(c.format=ri,c.type=Gs)),a.dispose(),a.depthTexture=R?c:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let w=0;w<x.length;w++){const F=x[w];F.setSize&&F.setSize(_,y),R&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(c)}},this.begin=function(S,_){if(u||S.toneMapping===di&&x.length===0)return!1;if(M=_,_!==null){const y=_.width,R=_.height;(a.width!==y||a.height!==R)&&this.setSize(y,R)}return b===!1&&S.setRenderTarget(a),f=S.toneMapping,S.toneMapping=di,!0},this.hasRenderPass=function(){return b},this.end=function(S){S.toneMapping=f,u=!0;const _=performance.now(),y=(_-T)/1e3;T=_;let R=a,w=o;for(let F=0;F<x.length;F++){const I=x[F];I.enabled!==!1&&(I.render(S,w,R,y),I.needsSwap!==!1&&(R=w,w=w===o?l:o))}if(g!==S.outputColorSpace||v!==S.toneMapping){g=S.outputColorSpace,v=S.toneMapping,d.defines={},nt.getTransfer(g)===ht&&(d.defines.SRGB_TRANSFER="");const F=L1[v];F&&(d.defines[F]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=R.texture,S.setRenderTarget(M),S.render(p,m),M=null,u=!1},this.isCompositing=function(){return u},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const md=new Jt,gd=new Vs(1,1),_d=new nd(1),vd=new Zu,Md=new Zp,Sd=new td,Dh=[],Ih=[],Nh=new Float32Array(16),Uh=new Float32Array(9),Oh=new Float32Array(4);function Ks(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Dh[s];if(r===void 0&&(r=new Float32Array(s),Dh[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function zt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Ht(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function qa(n,e){let t=Ih[e];t===void 0&&(t=new Int32Array(e),Ih[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function D1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function I1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;n.uniform2fv(this.addr,e),Ht(t,e)}}function N1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zt(t,e))return;n.uniform3fv(this.addr,e),Ht(t,e)}}function U1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;n.uniform4fv(this.addr,e),Ht(t,e)}}function O1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(zt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,i))return;Oh.set(i),n.uniformMatrix2fv(this.addr,!1,Oh),Ht(t,i)}}function B1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(zt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,i))return;Uh.set(i),n.uniformMatrix3fv(this.addr,!1,Uh),Ht(t,i)}}function k1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(zt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,i))return;Nh.set(i),n.uniformMatrix4fv(this.addr,!1,Nh),Ht(t,i)}}function z1(n,e){const t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function H1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;n.uniform2iv(this.addr,e),Ht(t,e)}}function G1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;n.uniform3iv(this.addr,e),Ht(t,e)}}function V1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;n.uniform4iv(this.addr,e),Ht(t,e)}}function W1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function X1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;n.uniform2uiv(this.addr,e),Ht(t,e)}}function q1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;n.uniform3uiv(this.addr,e),Ht(t,e)}}function Y1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;n.uniform4uiv(this.addr,e),Ht(t,e)}}function Ya(n){return n.version===0&&(n.compareFunction=qu,n.needsUpdate=!0),n}function Z1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Ya(gd):r=md,t.setTexture2D(e||r,s)}function Q1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Md,s)}function K1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Ya(_d):r=Sd,t.setTextureCube(e||r,s)}function $1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||vd,s)}function J1(n){switch(n){case 5126:return D1;case 35664:return I1;case 35665:return N1;case 35666:return U1;case 35674:return O1;case 35675:return B1;case 35676:return k1;case 5124:case 35670:return z1;case 35667:case 35671:return H1;case 35668:case 35672:return G1;case 35669:case 35673:return V1;case 5125:return W1;case 36294:return X1;case 36295:return q1;case 36296:return Y1;case 35678:case 36198:case 36298:case 36306:case 35682:return Z1;case 35679:case 36299:case 36307:return Q1;case 35680:case 36300:case 36308:case 36293:return K1;case 36289:case 36303:case 36311:case 36292:return $1}}function j1(n,e){n.uniform1fv(this.addr,e)}function e_(n,e){const t=Ks(e,this.size,2);n.uniform2fv(this.addr,t)}function t_(n,e){const t=Ks(e,this.size,3);n.uniform3fv(this.addr,t)}function n_(n,e){const t=Ks(e,this.size,4);n.uniform4fv(this.addr,t)}function i_(n,e){const t=Ks(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function s_(n,e){const t=Ks(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function r_(n,e){const t=Ks(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function a_(n,e){n.uniform1iv(this.addr,e)}function o_(n,e){n.uniform2iv(this.addr,e)}function l_(n,e){n.uniform3iv(this.addr,e)}function c_(n,e){n.uniform4iv(this.addr,e)}function h_(n,e){n.uniform1uiv(this.addr,e)}function u_(n,e){n.uniform2uiv(this.addr,e)}function d_(n,e){n.uniform3uiv(this.addr,e)}function f_(n,e){n.uniform4uiv(this.addr,e)}function p_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);zt(i,r)||(n.uniform1iv(this.addr,r),Ht(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ya(gd):a=md;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function m_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);zt(i,r)||(n.uniform1iv(this.addr,r),Ht(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Md,r[a])}function g_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);zt(i,r)||(n.uniform1iv(this.addr,r),Ht(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Ya(_d):a=Sd;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function __(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);zt(i,r)||(n.uniform1iv(this.addr,r),Ht(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||vd,r[a])}function v_(n){switch(n){case 5126:return j1;case 35664:return e_;case 35665:return t_;case 35666:return n_;case 35674:return i_;case 35675:return s_;case 35676:return r_;case 5124:case 35670:return a_;case 35667:case 35671:return o_;case 35668:case 35672:return l_;case 35669:case 35673:return c_;case 5125:return h_;case 36294:return u_;case 36295:return d_;case 36296:return f_;case 35678:case 36198:case 36298:case 36306:case 35682:return p_;case 35679:case 36299:case 36307:return m_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return __}}class M_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=J1(t.type)}}class S_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=v_(t.type)}}class x_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const No=/(\w+)(\])?(\[|\.)?/g;function Bh(n,e){n.seq.push(e),n.map[e.id]=e}function b_(n,e,t){const i=n.name,s=i.length;for(No.lastIndex=0;;){const r=No.exec(i),a=No.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Bh(t,c===void 0?new M_(o,n,e):new S_(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new x_(o),Bh(t,d)),t=d}}}class ba{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);b_(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function kh(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const y_=37297;let E_=0;function A_(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const zh=new Oe;function T_(n){nt._getMatrix(zh,nt.workingColorSpace,n);const e=`mat3( ${zh.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(n)){case La:return[e,"LinearTransferOETF"];case ht:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Hh(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+A_(n.getShaderSource(e),o)}else return r}function w_(n,e){const t=T_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const R_={[Fu]:"Linear",[Lu]:"Reinhard",[Pu]:"Cineon",[Du]:"ACESFilmic",[Nu]:"AgX",[Uu]:"Neutral",[Iu]:"Custom"};function C_(n,e){const t=R_[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const la=new G;function F_(){nt.getLuminanceCoefficients(la);const n=la.x.toFixed(4),e=la.y.toFixed(4),t=la.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function L_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(cr).join(`
`)}function P_(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function D_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function cr(n){return n!==""}function Gh(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Vh(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const I_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Il(n){return n.replace(I_,N_)}function N_(n,e){const t=Ye[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Il(t)}const U_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wh(n){return n.replace(U_,O_)}function O_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Xh(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const B_={[ma]:"SHADOWMAP_TYPE_PCF",[lr]:"SHADOWMAP_TYPE_VSM"};function k_(n){return B_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const z_={[os]:"ENVMAP_MODE_REFRACTION"};function H_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":z_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const G_={[Cu]:"ENVMAP_BLENDING_MULTIPLY",[Ep]:"ENVMAP_BLENDING_MIX",[Ap]:"ENVMAP_BLENDING_ADD"};function V_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":G_[n.combine]||"ENVMAP_BLENDING_NONE"}function W_(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=k_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=H_(t),d=V_(t),p=L_(t),m=P_(r),g=s.createProgram();let v,u,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),v.length>0&&(v+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),u.length>0&&(u+=`
`)):(v=[Xh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(cr).join(`
`),u=[Xh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==di?"#define TONE_MAPPING":"",t.toneMapping!==di?Ye.tonemapping_pars_fragment:"",t.toneMapping!==di?C_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,w_("linearToOutputTexel",t.outputColorSpace),F_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(cr).join(`
`)),a=Il(a),a=Gh(a,t),a=Vh(a,t),o=Il(o),o=Gh(o,t),o=Vh(o,t),a=Wh(a),o=Wh(o),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,v=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,u=["#define varying in",t.glslVersion===Jc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Jc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const M=f+v+a,x=f+u+o,b=kh(s,s.VERTEX_SHADER,M),T=kh(s,s.FRAGMENT_SHADER,x);s.attachShader(g,b),s.attachShader(g,T),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function S(w){if(n.debug.checkShaderErrors){const F=s.getProgramInfoLog(g)||"",I=s.getShaderInfoLog(b)||"",P=s.getShaderInfoLog(T)||"",O=F.trim(),k=I.trim(),K=P.trim();let B=!0,J=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,b,T);else{const X=Hh(s,b,"vertex"),j=Hh(s,T,"fragment");ot("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+O+`
`+X+`
`+j)}else O!==""?Be("WebGLProgram: Program Info Log:",O):(k===""||K==="")&&(J=!1);J&&(w.diagnostics={runnable:B,programLog:O,vertexShader:{log:k,prefix:v},fragmentShader:{log:K,prefix:u}})}s.deleteShader(b),s.deleteShader(T),_=new ba(s,g),y=D_(s,g)}let _;this.getUniforms=function(){return _===void 0&&S(this),_};let y;this.getAttributes=function(){return y===void 0&&S(this),y};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(g,y_)),R},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=E_++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=T,this}let X_=0;class q_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Y_(e),t.set(e,i)),i}}class Y_{constructor(e){this.id=X_++,this.code=e,this.usedTimes=0}}function Z_(n){return n===ls||n===Ra||n===Ca}function Q_(n,e,t,i,s,r){const a=new Qu,o=new q_,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,y,R,w,F,I){const P=w.fog,O=F.geometry,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?w.environment:null,K=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,B=e.get(_.envMap||k,K),J=p[_.type];let X=i.precision;_.precision!==null&&(X=i.getMaxPrecision(_.precision),X!==_.precision&&Be("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));const j=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ge=j!==void 0?j.length:0;let Se=0;O.morphAttributes.position!==void 0&&(Se=1),O.morphAttributes.normal!==void 0&&(Se=2),O.morphAttributes.color!==void 0&&(Se=3);let Ke,Q,de,be;if(J){const pe=qn[J];Ke=pe.vertexShader,Q=pe.fragmentShader}else{Ke=_.vertexShader,Q=_.fragmentShader;const pe=o.getVertexShaderStage(_),qe=o.getFragmentShaderStage(_);o.update(_,pe,qe),de=pe.id,be=qe.id}const Fe=n.getRenderTarget(),_e=n.state.buffers.depth.getReversed(),He=F.isInstancedMesh===!0,It=F.isBatchedMesh===!0,Pe=!!_.map,lt=!!_.matcap,bt=!!B,Je=bt&&B.isPMREMTexture===!0,Xt=!!_.aoMap,Rt=!!_.lightMap,gn=!!_.bumpMap&&_.wireframe===!1,yt=!!_.normalMap,wn=!!_.displacementMap,qt=!!_.emissiveMap,cn=!!_.metalnessMap,_n=!!_.roughnessMap,vn=_.anisotropy>0,U=_.clearcoat>0,Mn=_.diffuseRoughness>0,Et=_.dispersion>0,At=_.retroreflectivity>0,oe=_.iridescence>0,Ot=_.sheen>0,De=_.transmission>0,Ue=vn&&!!_.anisotropyMap,C=U&&!!_.clearcoatMap,E=U&&!!_.clearcoatNormalMap,z=U&&!!_.clearcoatRoughnessMap,ee=Mn&&!!_.diffuseRoughnessMap,$=oe&&!!_.iridescenceMap,re=oe&&!!_.iridescenceThicknessMap,le=Ot&&!!_.sheenColorMap,Y=Ot&&!!_.sheenRoughnessMap,Z=!!_.specularMap,ae=!!_.specularColorMap,xe=!!_.specularIntensityMap,L=De&&!!_.transmissionMap,q=De&&!!_.thicknessMap,te=!!_.gradientMap,se=!!_.alphaMap,ue=_.alphaTest>0,fe=!!_.alphaHash,Ie=!!_.extensions;let ne=di;_.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(ne=n.toneMapping);const Ve=Je?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Te={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:Ke,fragmentShader:Q,defines:_.defines,customVertexShaderID:de,customFragmentShaderID:be,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:It,batchingColor:It&&F._colorsTexture!==null,instancing:He,instancingColor:He&&F.instanceColor!==null,instancingMorph:He&&F.morphTexture!==null,outputColorSpace:Fe===null?n.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Pe,matcap:lt,envMap:bt,envMapMode:bt&&B.mapping,envMapPMREM:Je,envMapMaxLod:Je?Ve.length-1:null,envMapSize:Je?Ve[0].width:null,aoMap:Xt,lightMap:Rt,bumpMap:gn,normalMap:yt,displacementMap:wn,emissiveMap:qt,normalMapObjectSpace:yt&&_.normalMapType===Rp,normalMapTangentSpace:yt&&_.normalMapType===Ll,packedNormalMap:yt&&_.normalMapType===Ll&&Z_(_.normalMap.format),metalnessMap:cn,roughnessMap:_n,anisotropy:vn,anisotropyMap:Ue,clearcoat:U,clearcoatMap:C,clearcoatNormalMap:E,clearcoatRoughnessMap:z,diffuseRoughness:Mn,diffuseRoughnessMap:ee,dispersion:Et,retroreflection:At,iridescence:oe,iridescenceMap:$,iridescenceThicknessMap:re,sheen:Ot,sheenColorMap:le,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:ae,specularIntensityMap:xe,transmission:De,transmissionMap:L,thicknessMap:q,gradientMap:te,opaque:_.transparent===!1&&_.blending===gr&&_.alphaToCoverage===!1,alphaMap:se,alphaTest:ue,alphaHash:fe,combine:_.combine,mapUv:Pe&&m(_.map.channel),aoMapUv:Xt&&m(_.aoMap.channel),lightMapUv:Rt&&m(_.lightMap.channel),bumpMapUv:gn&&m(_.bumpMap.channel),normalMapUv:yt&&m(_.normalMap.channel),displacementMapUv:wn&&m(_.displacementMap.channel),emissiveMapUv:qt&&m(_.emissiveMap.channel),metalnessMapUv:cn&&m(_.metalnessMap.channel),roughnessMapUv:_n&&m(_.roughnessMap.channel),anisotropyMapUv:Ue&&m(_.anisotropyMap.channel),clearcoatMapUv:C&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:E&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&m(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&m(_.diffuseRoughnessMap.channel),iridescenceMapUv:$&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:re&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:le&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:Y&&m(_.sheenRoughnessMap.channel),specularMapUv:Z&&m(_.specularMap.channel),specularColorMapUv:ae&&m(_.specularColorMap.channel),specularIntensityMapUv:xe&&m(_.specularIntensityMap.channel),transmissionMapUv:L&&m(_.transmissionMap.channel),thicknessMapUv:q&&m(_.thicknessMap.channel),alphaMapUv:se&&m(_.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(yt||vn),vertexNormals:!!O.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!O.attributes.uv&&(Pe||se),fog:!!P,useFog:_.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||O.attributes.normal===void 0&&yt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:_e,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:Se,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:I.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:ne,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&nt.getTransfer(_.map.colorSpace)===ht,decodeVideoTextureEmissive:qt&&_.emissiveMap.isVideoTexture===!0&&nt.getTransfer(_.emissiveMap.colorSpace)===ht,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===si,flipSided:_.side===ln,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ie&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&_.extensions.multiDraw===!0||It)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Te.vertexUv1s=l.has(1),Te.vertexUv2s=l.has(2),Te.vertexUv3s=l.has(3),l.clear(),Te}function v(_){const y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(const R in _.defines)y.push(R),y.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(u(y,_),f(y,_)),y.push(_.customProgramCacheKey),y.join()}function u(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapPMREM),_.push(y.envMapMaxLod),_.push(y.envMapSize),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.diffuseRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.numSunLights),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numSunLightShadows),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbeGrids),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function f(_,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.retroreflection&&a.enable(24),y.diffuseRoughness&&a.enable(25),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),y.packedNormalMap&&a.enable(22),y.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),y.numLightProbeGrids>0&&a.enable(22),y.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function M(_){const y=p[_.type];let R;if(y){const w=qn[y];R=rd.clone(w.uniforms)}else R=_.uniforms;return R}function x(_,y){let R=h.get(y);return R!==void 0?++R.usedTimes:(R=new W_(n,y,_,s),c.push(R),h.set(y,R)),R}function b(_){if(--_.usedTimes===0){const y=c.indexOf(_);c[y]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function T(_){o.remove(_)}function S(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:M,acquireProgram:x,releaseProgram:b,releaseShaderCache:T,programs:c,dispose:S}}function K_(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function $_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function qh(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Yh(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(p){let m=0;return p.isInstancedMesh&&(m+=2),p.isSkinnedMesh&&(m+=1),m}function o(p,m,g,v,u,f){let M=n[e];return M===void 0?(M={id:p.id,object:p,geometry:m,material:g,materialVariant:a(p),groupOrder:v,renderOrder:p.renderOrder,z:u,group:f},n[e]=M):(M.id=p.id,M.object=p,M.geometry=m,M.material=g,M.materialVariant=a(p),M.groupOrder=v,M.renderOrder=p.renderOrder,M.z=u,M.group=f),e++,M}function l(p,m,g,v,u,f,M){M.reversedDepth===!0&&(u=-u);const x=o(p,m,g,v,u,f);g.transmission>0?i.push(x):g.transparent===!0?s.push(x):t.push(x)}function c(p,m,g,v,u,f){const M=o(p,m,g,v,u,f);g.transmission>0?i.unshift(M):g.transparent===!0?s.unshift(M):t.unshift(M)}function h(p,m){t.length>1&&t.sort(p||$_),i.length>1&&i.sort(m||qh),s.length>1&&s.sort(m||qh)}function d(){for(let p=e,m=n.length;p<m;p++){const g=n[p];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function J_(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new Yh,n.set(i,[a])):s>=r.length?(a=new Yh,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function j_(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new G,color:new ze};break;case"SpotLight":t={position:new G,direction:new G,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function e2(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let t2=0;function n2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function i2(n){const e=new j_,t=e2(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new G,r=new pt,a=new pt;function o(c){let h=0,d=0,p=0,m=0,g=0,v=0,u=0,f=0,M=0,x=0,b=0,T=0,S=0,_=0,y=0,R=0;c.sort(n2);for(let F=0,I=c.length;F<I;F++){const P=c[F],O=P.color,k=P.intensity,K=P.distance;let B=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ls?B=P.shadow.map.texture:B=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=O.r*k,d+=O.g*k,p+=O.b*k;else if(P.isSunLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[g]=j,i.sunShadowMap[g]=B;const ge=X.getViewportCount();for(let Se=0;Se<ge;Se++)i.sunShadowMatrix[v+Se]=X.getMatrix(Se),i.sunShadowCascade[v+Se]=X._cascadeData[Se];v+=ge,g++}i.sun[m]=J,m++}else if(P.isDirectionalLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.directionalShadow[u]=j,i.directionalShadowMap[u]=B,i.directionalShadowMatrix[u]=P.shadow.matrix,T++}i.directional[u]=J,u++}else if(P.isSpotLight){const J=e.get(P);J.position.setFromMatrixPosition(P.matrixWorld),J.color.copy(O).multiplyScalar(k),J.distance=K,J.coneCos=Math.cos(P.angle),J.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),J.decay=P.decay,i.spot[M]=J;const X=P.shadow;if(P.map&&(i.spotLightMap[y]=P.map,y++,X.updateMatrices(P),P.castShadow&&R++),i.spotLightMatrix[M]=X.matrix,P.castShadow){const j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.spotShadow[M]=j,i.spotShadowMap[M]=B,_++}M++}else if(P.isRectAreaLight){const J=e.get(P);J.color.copy(O).multiplyScalar(k),J.halfWidth.set(P.width*.5,0,0),J.halfHeight.set(0,P.height*.5,0),i.rectArea[x]=J,x++}else if(P.isPointLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),J.distance=P.distance,J.decay=P.decay,P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,i.pointShadow[f]=j,i.pointShadowMap[f]=B,i.pointShadowMatrix[f]=P.shadow.matrix,S++}i.point[f]=J,f++}else if(P.isHemisphereLight){const J=e.get(P);J.skyColor.copy(P.color).multiplyScalar(k),J.groundColor.copy(P.groundColor).multiplyScalar(k),i.hemi[b]=J,b++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=p;const w=i.hash;(w.sunLength!==m||w.directionalLength!==u||w.pointLength!==f||w.spotLength!==M||w.rectAreaLength!==x||w.hemiLength!==b||w.numSunShadows!==g||w.numDirectionalShadows!==T||w.numPointShadows!==S||w.numSpotShadows!==_||w.numSpotMaps!==y)&&(i.sun.length=m,i.directional.length=u,i.spot.length=M,i.rectArea.length=x,i.point.length=f,i.hemi.length=b,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+y-R,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=R,w.sunLength=m,w.directionalLength=u,w.pointLength=f,w.spotLength=M,w.rectAreaLength=x,w.hemiLength=b,w.numSunShadows=g,w.numDirectionalShadows=T,w.numPointShadows=S,w.numSpotShadows=_,w.numSpotMaps=y,i.version=t2++)}function l(c,h){let d=0,p=0,m=0,g=0,v=0,u=0;const f=h.matrixWorldInverse;for(let M=0,x=c.length;M<x;M++){const b=c[M];if(b.isSunLight){const T=i.sun[d];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(f),d++}else if(b.isDirectionalLight){const T=i.directional[p];T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),p++}else if(b.isSpotLight){const T=i.spot[g];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(f),T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),g++}else if(b.isRectAreaLight){const T=i.rectArea[v];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(f),a.identity(),r.copy(b.matrixWorld),r.premultiply(f),a.extractRotation(r),T.halfWidth.set(b.width*.5,0,0),T.halfHeight.set(0,b.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),v++}else if(b.isPointLight){const T=i.point[m];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(f),m++}else if(b.isHemisphereLight){const T=i.hemi[u];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(f),u++}}}return{setup:o,setupView:l,state:i}}function Zh(n){const e=new i2(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){i.push(d)}function l(){e.setup(t),s.sort((d,p)=>d.priority-p.priority||d.id-p.id)}function c(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function s2(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Zh(n),e.set(s,[o])):r>=a.length?(o=new Zh(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const r2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,a2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,o2=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],l2=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Qh=new pt,rr=new G,Uo=new G;function c2(n,e,t){let i=new yr;const s=new Qe,r=new Qe,a=new xt,o=new M0,l=new S0,c={},h=t.maxTextureSize,d={[as]:ln,[ln]:as,[si]:si},p=new Hi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:r2,fragmentShader:a2}),m=p.clone();m.defines.HORIZONTAL_PASS=1;const g=new Tn;g.setAttribute("position",new Ui(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new nn(g,p),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ma;let f=this.type;this.render=function(S,_,y){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||S.length===0)return;this.type===rp&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ma);const R=n.getRenderTarget(),w=n.getActiveCubeFace(),F=n.getActiveMipmapLevel(),I=n.state;I.setBlending(Ns),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const P=f!==this.type;P&&_.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(k=>k.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,k=S.length;O<k;O++){const K=S[O],B=K.shadow;if(B===void 0){Be("WebGLShadowMap:",K,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const J=B.getFrameExtents();s.multiply(J),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,B.mapSize.y=r.y));const X=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=X,B.map===null||P===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===lr){if(K.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Qn(s.x,s.y,{format:ls,type:$n,minFilter:rn,magFilter:rn,generateMipmaps:!1}),B.map.texture.name=K.name+".shadowMap",B.map.depthTexture=new Vs(s.x,s.y,En),B.map.depthTexture.name=K.name+".shadowMapDepth",B.map.depthTexture.format=vi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ft,B.map.depthTexture.magFilter=Ft}else K.isPointLight?(B.map=new lc(s.x),B.map.depthTexture=new nd(s.x,Kn)):(B.map=new Qn(s.x,s.y),B.map.depthTexture=new Vs(s.x,s.y,Kn)),B.map.depthTexture.name=K.name+".shadowMap",B.map.depthTexture.format=vi,this.type===ma?(B.map.depthTexture.compareFunction=X?Xu:Wu,B.map.depthTexture.minFilter=rn,B.map.depthTexture.magFilter=rn):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ft,B.map.depthTexture.magFilter=Ft);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);const j=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();K.isPointLight!==!0&&B.updateMatrices(K,y);const ge=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:y.layers;for(let Se=0;Se<j;Se++){const Ke=B.getCamera(Se);if(K.isPointLight){const Q=B.camera,de=B.matrix,be=K.distance||Q.far;be!==Q.far&&(Q.far=be,Q.updateProjectionMatrix()),rr.setFromMatrixPosition(K.matrixWorld),Q.position.copy(rr),Uo.copy(Q.position),Uo.add(o2[Se]),Q.up.copy(l2[Se]),Q.lookAt(Uo),Q.updateMatrixWorld(),de.makeTranslation(-rr.x,-rr.y,-rr.z),Qh.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Qh,Q.coordinateSystem,Q.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,Se),n.clear();else{Se===0&&(n.setRenderTarget(B.map),n.clear());const Q=B.getViewport(Se);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),I.viewport(a)}i=B.getFrustum(Se),b(_,y,Ke,K,ge,this.type)}B.isPointLightShadow!==!0&&this.type===lr&&M(B,y),B.needsUpdate=!1}f=this.type,u.needsUpdate=!1,n.setRenderTarget(R,w,F)};function M(S,_){const y=e.update(v);p.defines.VSM_SAMPLES!==S.blurSamples&&(p.defines.VSM_SAMPLES=S.blurSamples,m.defines.VSM_SAMPLES=S.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),S.mapPass===null?S.mapPass=new Qn(s.x,s.y,{format:ls,type:$n}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),p.uniforms.shadow_pass.value=S.map.depthTexture,p.uniforms.resolution.value.set(S.map.width,S.map.height),p.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(_,null,y,p,v,null),m.uniforms.shadow_pass.value=S.mapPass.texture,m.uniforms.resolution.value.set(S.map.width,S.map.height),m.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(_,null,y,m,v,null)}function x(S,_,y,R){let w=null;const F=y.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(F!==void 0)w=F;else if(w=y.isPointLight===!0?l:o,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const I=w.uuid,P=_.uuid;let O=c[I];O===void 0&&(O={},c[I]=O);let k=O[P];k===void 0&&(k=w.clone(),O[P]=k,_.addEventListener("dispose",T)),w=k}if(w.visible=_.visible,w.wireframe=_.wireframe,R===lr?w.side=_.shadowSide!==null?_.shadowSide:_.side:w.side=_.shadowSide!==null?_.shadowSide:d[_.side],w.alphaMap=_.alphaMap,w.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,w.map=_.map,w.clipShadows=_.clipShadows,w.clippingPlanes=_.clippingPlanes,w.clipIntersection=_.clipIntersection,w.displacementMap=_.displacementMap,w.displacementScale=_.displacementScale,w.displacementBias=_.displacementBias,w.wireframeLinewidth=_.wireframeLinewidth,w.linewidth=_.linewidth,y.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const I=n.properties.get(w);I.light=y}return w}function b(S,_,y,R,w,F){if(S.visible===!1)return;if(S.layers.test(w)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&F===lr)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,S.matrixWorld);const O=e.update(S),k=S.material;if(Array.isArray(k)){const K=O.groups;for(let B=0,J=K.length;B<J;B++){const X=K[B],j=k[X.materialIndex];if(j&&j.visible){const ge=x(S,j,R,F);S.onBeforeShadow(n,S,_,y,O,ge,X),n.renderBufferDirect(y,null,O,ge,S,X),S.onAfterShadow(n,S,_,y,O,ge,X)}}}else if(k.visible){const K=x(S,k,R,F);S.onBeforeShadow(n,S,_,y,O,K,null),n.renderBufferDirect(y,null,O,K,S,null),S.onAfterShadow(n,S,_,y,O,K,null)}}const P=S.children;for(let O=0,k=P.length;O<k;O++)b(P[O],_,y,R,w,F)}function T(S){S.target.removeEventListener("dispose",T);for(const y in c){const R=c[y],w=S.target.uuid;w in R&&(R[w].dispose(),delete R[w])}}}function h2(n,e){function t(){let L=!1;const q=new xt;let te=null;const se=new xt(0,0,0,0);return{setMask:function(ue){te!==ue&&!L&&(n.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){L=ue},setClear:function(ue,fe,Ie,ne,Ve){Ve===!0&&(ue*=ne,fe*=ne,Ie*=ne),q.set(ue,fe,Ie,ne),se.equals(q)===!1&&(n.clearColor(ue,fe,Ie,ne),se.copy(q))},reset:function(){L=!1,te=null,se.set(-1,0,0,0)}}}function i(){let L=!1,q=!1,te=null,se=null,ue=null;return{setReversed:function(fe){if(q!==fe){const Ie=e.get("EXT_clip_control");fe?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),q=fe;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return q},setTest:function(fe){fe?_e(n.DEPTH_TEST):He(n.DEPTH_TEST)},setMask:function(fe){te!==fe&&!L&&(n.depthMask(fe),te=fe)},setFunc:function(fe){if(q&&(fe=kp[fe]),se!==fe){switch(fe){case qo:n.depthFunc(n.NEVER);break;case Yo:n.depthFunc(n.ALWAYS);break;case Zo:n.depthFunc(n.LESS);break;case Sr:n.depthFunc(n.LEQUAL);break;case Qo:n.depthFunc(n.EQUAL);break;case Ko:n.depthFunc(n.GEQUAL);break;case $o:n.depthFunc(n.GREATER);break;case Jo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}se=fe}},setLocked:function(fe){L=fe},setClear:function(fe){ue!==fe&&(ue=fe,q&&(fe=1-fe),n.clearDepth(fe))},reset:function(){L=!1,te=null,se=null,ue=null,q=!1}}}function s(){let L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,Ve=null;return{setTest:function(Te){L||(Te?_e(n.STENCIL_TEST):He(n.STENCIL_TEST))},setMask:function(Te){q!==Te&&!L&&(n.stencilMask(Te),q=Te)},setFunc:function(Te,pe,qe){(te!==Te||se!==pe||ue!==qe)&&(n.stencilFunc(Te,pe,qe),te=Te,se=pe,ue=qe)},setOp:function(Te,pe,qe){(fe!==Te||Ie!==pe||ne!==qe)&&(n.stencilOp(Te,pe,qe),fe=Te,Ie=pe,ne=qe)},setLocked:function(Te){L=Te},setClear:function(Te){Ve!==Te&&(n.clearStencil(Te),Ve=Te)},reset:function(){L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,Ve=null}}}const r=new t,a=new i,o=new s;let l={};const c=new WeakMap;let h={},d={},p={},m=new WeakMap,g=[],v=null,u=!1,f=null,M=null,x=null,b=null,T=null,S=null,_=null,y=new ze(0,0,0),R=0,w=!1,F=null,I=null,P=null,O=null,k=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,J=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),B=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),B=J>=2);let j=null,ge={};const Se=n.getParameter(n.SCISSOR_BOX),Ke=n.getParameter(n.VIEWPORT),Q=new xt().fromArray(Se),de=new xt().fromArray(Ke);function be(L,q,te,se){const ue=new Uint8Array(4),fe=n.createTexture();n.bindTexture(L,fe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ie=0;Ie<te;Ie++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(q,0,n.RGBA,1,1,se,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(q+Ie,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return fe}const Fe={};Fe[n.TEXTURE_2D]=be(n.TEXTURE_2D,n.TEXTURE_2D,1),Fe[n.TEXTURE_CUBE_MAP]=be(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[n.TEXTURE_2D_ARRAY]=be(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Fe[n.TEXTURE_3D]=be(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_e(n.DEPTH_TEST),a.setFunc(Sr),yt(!1),wn(qc),_e(n.CULL_FACE),Rt(Ns);function _e(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function He(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function It(L,q){return L===n.FRAMEBUFFER?p[n.DRAW_FRAMEBUFFER]===q&&p[n.READ_FRAMEBUFFER]===q?!1:(n.bindFramebuffer(n.FRAMEBUFFER,q),p[n.DRAW_FRAMEBUFFER]=q,p[n.READ_FRAMEBUFFER]=q,!0):p[L]===q?!1:(n.bindFramebuffer(L,q),p[L]=q,!0)}function Pe(L){return L===n.FRAMEBUFFER&&(L=n.DRAW_FRAMEBUFFER),p[L]||null}function lt(L,q){let te=g,se=!1;if(L){te=m.get(q),te===void 0&&(te=[],m.set(q,te));const ue=L.textures;if(te.length!==ue.length||te[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ie=ue.length;fe<Ie;fe++)te[fe]=n.COLOR_ATTACHMENT0+fe;te.length=ue.length,se=!0}}else te[0]!==n.BACK&&(te[0]=n.BACK,se=!0);se&&n.drawBuffers(te)}function bt(L){return v!==L?(n.useProgram(L),v=L,!0):!1}const Je={[Ps]:n.FUNC_ADD,[op]:n.FUNC_SUBTRACT,[lp]:n.FUNC_REVERSE_SUBTRACT};Je[cp]=n.MIN,Je[hp]=n.MAX;const Xt={[up]:n.ZERO,[dp]:n.ONE,[fp]:n.SRC_COLOR,[wu]:n.SRC_ALPHA,[Mp]:n.SRC_ALPHA_SATURATE,[_p]:n.DST_COLOR,[mp]:n.DST_ALPHA,[pp]:n.ONE_MINUS_SRC_COLOR,[Ru]:n.ONE_MINUS_SRC_ALPHA,[vp]:n.ONE_MINUS_DST_COLOR,[gp]:n.ONE_MINUS_DST_ALPHA,[Sp]:n.CONSTANT_COLOR,[xp]:n.ONE_MINUS_CONSTANT_COLOR,[bp]:n.CONSTANT_ALPHA,[yp]:n.ONE_MINUS_CONSTANT_ALPHA};function Rt(L,q,te,se,ue,fe,Ie,ne,Ve,Te){if(L===Ns){u===!0&&(He(n.BLEND),u=!1);return}if(u===!1&&(_e(n.BLEND),u=!0),L!==ap){if(L!==f||Te!==w){if((M!==Ps||T!==Ps)&&(n.blendEquation(n.FUNC_ADD),M=Ps,T=Ps),Te)switch(L){case gr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Yc:n.blendFunc(n.ONE,n.ONE);break;case Zc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ot("WebGLState: Invalid blending: ",L);break}else switch(L){case gr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Yc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Zc:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Qc:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",L);break}x=null,b=null,S=null,_=null,y.set(0,0,0),R=0,f=L,w=Te}return}ue=ue||q,fe=fe||te,Ie=Ie||se,(q!==M||ue!==T)&&(n.blendEquationSeparate(Je[q],Je[ue]),M=q,T=ue),(te!==x||se!==b||fe!==S||Ie!==_)&&(n.blendFuncSeparate(Xt[te],Xt[se],Xt[fe],Xt[Ie]),x=te,b=se,S=fe,_=Ie),(ne.equals(y)===!1||Ve!==R)&&(n.blendColor(ne.r,ne.g,ne.b,Ve),y.copy(ne),R=Ve),f=L,w=!1}function gn(L,q){L.side===si?He(n.CULL_FACE):_e(n.CULL_FACE);let te=L.side===ln;q&&(te=!te),yt(te),L.blending===gr&&L.transparent===!1?Rt(Ns):Rt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);const se=L.stencilWrite;o.setTest(se),se&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),cn(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?_e(n.SAMPLE_ALPHA_TO_COVERAGE):He(n.SAMPLE_ALPHA_TO_COVERAGE)}function yt(L){F!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),F=L)}function wn(L){L!==ip?(_e(n.CULL_FACE),L!==I&&(L===qc?n.cullFace(n.BACK):L===sp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):He(n.CULL_FACE),I=L}function qt(L){L!==P&&(B&&n.lineWidth(L),P=L)}function cn(L,q,te){L?(_e(n.POLYGON_OFFSET_FILL),(O!==q||k!==te)&&(O=q,k=te,a.getReversed()&&(q=-q,te=-te),n.polygonOffset(q,te))):He(n.POLYGON_OFFSET_FILL)}function _n(L){L?_e(n.SCISSOR_TEST):He(n.SCISSOR_TEST)}function vn(L){L===void 0&&(L=n.TEXTURE0+K-1),j!==L&&(n.activeTexture(L),j=L)}function U(L,q,te){te===void 0&&(j===null?te=n.TEXTURE0+K-1:te=j);let se=ge[te];se===void 0&&(se={type:void 0,texture:void 0},ge[te]=se),(se.type!==L||se.texture!==q)&&(j!==te&&(n.activeTexture(te),j=te),n.bindTexture(L,q||Fe[L]),se.type=L,se.texture=q)}function Mn(){const L=ge[j];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Et(){try{n.compressedTexImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function At(){try{n.compressedTexImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function oe(){try{n.texSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Ot(){try{n.texSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function De(){try{n.compressedTexSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Ue(){try{n.compressedTexSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function C(){try{n.texStorage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function E(){try{n.texStorage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function z(){try{n.texImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function ee(){try{n.texImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function $(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function re(L,q){d[L]!==q&&(n.pixelStorei(L,q),d[L]=q)}function le(L){Q.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),Q.copy(L))}function Y(L){de.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),de.copy(L))}function Z(L,q){let te=c.get(q);te===void 0&&(te=new WeakMap,c.set(q,te));let se=te.get(L);se===void 0&&(se=n.getUniformBlockIndex(q,L.name),n.uniformBlockBinding(q,se,se),te.set(L,se))}function ae(L,q,te){const ue=c.get(q).get(L);l[ue]!==te&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,te),l[ue]=te)}function xe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},j=null,ge={},p={},l={},m=new WeakMap,g=[],v=null,u=!1,f=null,M=null,x=null,b=null,T=null,S=null,_=null,y=new ze(0,0,0),R=0,w=!1,F=null,I=null,P=null,O=null,k=null,Q.set(0,0,n.canvas.width,n.canvas.height),de.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_e,disable:He,bindFramebuffer:It,getBoundFramebuffer:Pe,drawBuffers:lt,useProgram:bt,setBlending:Rt,setMaterial:gn,setFlipSided:yt,setCullFace:wn,setLineWidth:qt,setPolygonOffset:cn,setScissorTest:_n,activeTexture:vn,bindTexture:U,unbindTexture:Mn,compressedTexImage2D:Et,compressedTexImage3D:At,texImage2D:z,texImage3D:ee,pixelStorei:re,getParameter:$,updateUBOMapping:Z,uniformBlockBinding:ae,texStorage2D:C,texStorage3D:E,texSubImage2D:oe,texSubImage3D:Ot,compressedTexSubImage2D:De,compressedTexSubImage3D:Ue,scissor:le,viewport:Y,reset:xe}}function u2(n,e,t,i,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Qe,h=new WeakMap,d=new Set;let p;const m=new WeakMap,g=new Set,v=new FinalizationRegistry(C=>g.delete(C));let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(C,E){return u?new OffscreenCanvas(C,E):Pa("canvas")}function M(C,E,z){let ee=1;const $=Ue(C);if(($.width>z||$.height>z)&&(ee=z/Math.max($.width,$.height)),ee<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const re=Math.floor(ee*$.width),le=Math.floor(ee*$.height);p===void 0&&(p=f(re,le));const Y=E?f(re,le):p;return Y.width=re,Y.height=le,Y.getContext("2d").drawImage(C,0,0,re,le),Be("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+re+"x"+le+")."),Y}else return"data"in C&&Be("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),C;return C}function x(C){return C.type===En&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function b(C){n.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(C,E,z,ee,$,re=!1){if(C!==null){if(n[C]!==void 0)return n[C];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=E;if(E===n.RED&&(z===n.FLOAT&&(Y=n.R32F),z===n.HALF_FLOAT&&(Y=n.R16F),z===n.UNSIGNED_BYTE&&(Y=n.R8),z===n.UNSIGNED_SHORT&&le&&(Y=le.R16_EXT),z===n.SHORT&&le&&(Y=le.R16_SNORM_EXT)),E===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.R8UI),z===n.UNSIGNED_SHORT&&(Y=n.R16UI),z===n.UNSIGNED_INT&&(Y=n.R32UI),z===n.BYTE&&(Y=n.R8I),z===n.SHORT&&(Y=n.R16I),z===n.INT&&(Y=n.R32I)),E===n.RG&&(z===n.FLOAT&&(Y=n.RG32F),z===n.HALF_FLOAT&&(Y=n.RG16F),z===n.UNSIGNED_BYTE&&(Y=n.RG8),z===n.UNSIGNED_SHORT&&le&&(Y=le.RG16_EXT),z===n.SHORT&&le&&(Y=le.RG16_SNORM_EXT)),E===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RG8UI),z===n.UNSIGNED_SHORT&&(Y=n.RG16UI),z===n.UNSIGNED_INT&&(Y=n.RG32UI),z===n.BYTE&&(Y=n.RG8I),z===n.SHORT&&(Y=n.RG16I),z===n.INT&&(Y=n.RG32I)),E===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),z===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),z===n.UNSIGNED_INT&&(Y=n.RGB32UI),z===n.BYTE&&(Y=n.RGB8I),z===n.SHORT&&(Y=n.RGB16I),z===n.INT&&(Y=n.RGB32I)),E===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),z===n.UNSIGNED_INT&&(Y=n.RGBA32UI),z===n.BYTE&&(Y=n.RGBA8I),z===n.SHORT&&(Y=n.RGBA16I),z===n.INT&&(Y=n.RGBA32I)),E===n.RGB&&(z===n.UNSIGNED_SHORT&&le&&(Y=le.RGB16_EXT),z===n.SHORT&&le&&(Y=le.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),E===n.RGBA){const Z=re?La:nt.getTransfer($);z===n.FLOAT&&(Y=n.RGBA32F),z===n.HALF_FLOAT&&(Y=n.RGBA16F),z===n.UNSIGNED_BYTE&&(Y=Z===ht?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&le&&(Y=le.RGBA16_EXT),z===n.SHORT&&le&&(Y=le.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function _(C,E){let z;return C?E===null||E===Kn||E===Gs?z=n.DEPTH24_STENCIL8:E===En?z=n.DEPTH32F_STENCIL8:E===xr&&(z=n.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Kn||E===Gs?z=n.DEPTH_COMPONENT24:E===En?z=n.DEPTH_COMPONENT32F:E===xr&&(z=n.DEPTH_COMPONENT16),z}function y(C,E){return x(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ft&&C.minFilter!==rn?Math.log2(Math.max(E.width,E.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?E.mipmaps.length:1}function R(C){const E=new WeakRef(C);i.get(C).__ref=E,g.add(E),v.register(C,E,E)}function w(C){const E=i.get(C).__ref;E!==void 0&&(g.delete(E),v.unregister(E))}function F(C){P(C.target)}function I(C){O(C.target)}function P(C){C.removeEventListener("dispose",F),w(C),K(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&d.delete(C)}function O(C){C.removeEventListener("dispose",I),w(C),J(C)}function k(){for(const C of g){const E=C.deref();E!==void 0&&(E.isRenderTarget===!0?O(E):P(E))}g.clear(),d.clear()}function K(C){const E=i.get(C);if(E.__webglInit===void 0)return;const z=C.source,ee=m.get(z);if(ee){const $=ee[E.__cacheKey];$.usedTimes--,$.usedTimes===0&&B(C),Object.keys(ee).length===0&&m.delete(z)}i.remove(C)}function B(C){const E=i.get(C);n.deleteTexture(E.__webglTexture);const z=C.source,ee=m.get(z);delete ee[E.__cacheKey],a.memory.textures--}function J(C){const E=i.get(C);E.__depthDisposeCallback&&E.__depthDisposeCallback();const z=C.depthTexture;if(z&&z.renderTarget===C&&P(z),C.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(E.__webglFramebuffer[$]))for(let re=0;re<E.__webglFramebuffer[$].length;re++)n.deleteFramebuffer(E.__webglFramebuffer[$][re]);else n.deleteFramebuffer(E.__webglFramebuffer[$]);E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer[$])}else{if(Array.isArray(E.__webglFramebuffer))for(let $=0;$<E.__webglFramebuffer.length;$++)n.deleteFramebuffer(E.__webglFramebuffer[$]);else n.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&n.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let $=0;$<E.__webglColorRenderbuffer.length;$++)E.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(E.__webglColorRenderbuffer[$]);E.__webglDepthRenderbuffer&&n.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const ee=C.textures;for(let $=0,re=ee.length;$<re;$++){const le=i.get(ee[$]);le.__webglTexture&&(n.deleteTexture(le.__webglTexture),a.memory.textures--),i.remove(ee[$])}i.remove(C)}let X=0;function j(){X=0}function ge(){return X}function Se(C){X=C}function Ke(){const C=X;return C>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,C}function Q(C){const E=[];return E.push(C.wrapS),E.push(C.wrapT),E.push(C.wrapR||0),E.push(C.magFilter),E.push(C.minFilter),E.push(C.anisotropy),E.push(C.internalFormat),E.push(C.format),E.push(C.type),E.push(C.generateMipmaps),E.push(C.mipmapsAutoUpdate),E.push(C.premultiplyAlpha),E.push(C.flipY),E.push(C.unpackAlignment),E.push(C.colorSpace),E.join()}function de(C,E){const z=i.get(C);if(C.isVideoTexture&&Ot(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&z.__version!==C.version){const ee=C.image;if(ee===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{Rt(z,C,E);return}}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+E)}function be(C,E){const z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){Rt(z,C,E);return}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+E)}function Fe(C,E){const z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){Rt(z,C,E);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+E)}function _e(C,E){const z=i.get(C);if(C.version>0&&z.__version!==C.version){gn(z,C,E);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+E)}const He={[jo]:n.REPEAT,[ci]:n.CLAMP_TO_EDGE,[el]:n.MIRRORED_REPEAT},It={[Ft]:n.NEAREST,[oo]:n.NEAREST_MIPMAP_NEAREST,[Kc]:n.NEAREST_MIPMAP_LINEAR,[rn]:n.LINEAR,[Tp]:n.LINEAR_MIPMAP_NEAREST,[Hs]:n.LINEAR_MIPMAP_LINEAR},Pe={[Fp]:n.NEVER,[qu]:n.ALWAYS,[Lp]:n.LESS,[Wu]:n.LEQUAL,[Pp]:n.EQUAL,[Xu]:n.GEQUAL,[Dp]:n.GREATER,[Ip]:n.NOTEQUAL};function lt(C,E){let z=E.magFilter,ee=E.minFilter;if(E.type===En&&E.format!==vi&&E.format!==ri&&e.has("OES_texture_float_linear")===!1&&((z!==Ft||ee!==Ft&&ee!==oo)&&hi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=Ft,ee=ee!==Ft&&ee!==rn&&E.mipmaps.length>0?oo:Ft),n.texParameteri(C,n.TEXTURE_WRAP_S,He[E.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,He[E.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,He[E.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,It[z]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,It[ee]),E.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Pe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Ft||E.minFilter!==Kc&&E.minFilter!==Hs||E.type===En&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||i.get(E).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy}}}function bt(C,E){let z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,E.addEventListener("dispose",F),R(E));const ee=E.source;let $=m.get(ee);$===void 0&&($={},m.set(ee,$));const re=Q(E);if(re!==C.__cacheKey){$[re]===void 0&&($[re]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[re].usedTimes++;const le=$[C.__cacheKey];le!==void 0&&($[C.__cacheKey].usedTimes--,le.usedTimes===0&&B(E)),C.__cacheKey=re,C.__webglTexture=$[re].texture}return z}function Je(C,E,z){return Math.floor(Math.floor(C/z)/E)}function Xt(C,E,z,ee){const re=C.updateRanges;if(re.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,E.width,E.height,z,ee,E.data);else{re.sort((xe,L)=>xe.start-L.start);let le=0;for(let xe=1;xe<re.length;xe++){const L=re[le],q=re[xe],te=L.start+L.count,se=Je(q.start,E.width,4),ue=Je(L.start,E.width,4);q.start<=te+1&&se===ue&&Je(q.start+q.count-1,E.width,4)===se?L.count=Math.max(L.count,q.start+q.count-L.start):(++le,re[le]=q)}re.length=le+1;const Y=t.getParameter(n.UNPACK_ROW_LENGTH),Z=t.getParameter(n.UNPACK_SKIP_PIXELS),ae=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,E.width);for(let xe=0,L=re.length;xe<L;xe++){const q=re[xe],te=Math.floor(q.start/4),se=Math.ceil(q.count/4),ue=te%E.width,fe=Math.floor(te/E.width),Ie=se,ne=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(n.UNPACK_SKIP_ROWS,fe),t.texSubImage2D(n.TEXTURE_2D,0,ue,fe,Ie,ne,z,ee,E.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Y),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(n.UNPACK_SKIP_ROWS,ae)}}function Rt(C,E,z){let ee=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ee=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ee=n.TEXTURE_3D);const $=bt(C,E),re=E.source;t.bindTexture(ee,C.__webglTexture,n.TEXTURE0+z);const le=i.get(re);if(re.version!==le.__version||$===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){const ne=nt.getPrimaries(nt.workingColorSpace),Ve=E.colorSpace===Fi?null:nt.getPrimaries(E.colorSpace),Te=E.colorSpace===Fi||ne===Ve?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te)}t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment);let Z=M(E.image,!1,s.maxTextureSize);Z=De(E,Z);const ae=r.convert(E.format,E.colorSpace),xe=r.convert(E.type);let L=S(E.internalFormat,ae,xe,E.normalized,E.colorSpace,E.isVideoTexture);lt(ee,E);let q;const te=E.mipmaps,se=E.isVideoTexture!==!0,ue=le.__version===void 0||$===!0,fe=re.dataReady,Ie=y(E,Z);if(E.isDepthTexture)L=_(E.format===ri,E.type),ue&&(se?t.texStorage2D(n.TEXTURE_2D,1,L,Z.width,Z.height):t.texImage2D(n.TEXTURE_2D,0,L,Z.width,Z.height,0,ae,xe,null));else if(E.isDataTexture)if(te.length>0){se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data);E.generateMipmaps=!1}else se?(ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,Z.width,Z.height),fe&&Xt(E,Z,ae,xe)):t.texImage2D(n.TEXTURE_2D,0,L,Z.width,Z.height,0,ae,xe,Z.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){se&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,te[0].width,te[0].height,Z.depth);for(let ne=0,Ve=te.length;ne<Ve;ne++)if(q=te[ne],E.format!==Zn)if(ae!==null)if(se){if(fe)if(E.layerUpdates.size>0){const Te=Rh(q.width,q.height,E.format,E.type);for(const pe of E.layerUpdates){const qe=q.data.subarray(pe*Te/q.data.BYTES_PER_ELEMENT,(pe+1)*Te/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,pe,q.width,q.height,1,ae,qe)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,ae,q.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Z.depth,0,q.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?fe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,ae,xe,q.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Z.depth,0,ae,xe,q.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],E.format!==Zn?ae!==null?se?fe&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,q.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,q.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data)}else if(E.isDataArrayTexture)if(se){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,Z.width,Z.height,Z.depth),fe)if(E.layerUpdates.size>0){const ne=Rh(Z.width,Z.height,E.format,E.type);for(const Ve of E.layerUpdates){const Te=Z.data.subarray(Ve*ne/Z.data.BYTES_PER_ELEMENT,(Ve+1)*ne/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ve,Z.width,Z.height,1,ae,xe,Te)}E.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ae,xe,Z.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,L,Z.width,Z.height,Z.depth,0,ae,xe,Z.data);else if(E.isData3DTexture)se?(ue&&t.texStorage3D(n.TEXTURE_3D,Ie,L,Z.width,Z.height,Z.depth),fe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ae,xe,Z.data)):t.texImage3D(n.TEXTURE_3D,0,L,Z.width,Z.height,Z.depth,0,ae,xe,Z.data);else if(E.isFramebufferTexture){if(ue)if(se)t.texStorage2D(n.TEXTURE_2D,Ie,L,Z.width,Z.height);else{let ne=Z.width,Ve=Z.height;for(let Te=0;Te<Ie;Te++)t.texImage2D(n.TEXTURE_2D,Te,L,ne,Ve,0,ae,xe,null),ne>>=1,Ve>>=1}}else if(E.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const ne=n.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==ne){ne.appendChild(Z),d.add(E),ne.onpaint=qe=>{const Nt=qe.changedElements;for(const Rn of d)Nt.includes(Rn.image)&&(Rn.needsUpdate=!0)},ne.requestPaint();return}let Ve;try{Ve=ne.getElementImageDefaultSize(Z)}catch(qe){if(qe.name!=="InvalidStateError")throw qe;ne.requestPaint();return}const Te=Math.ceil(Ve.width),pe=Math.ceil(Ve.height);if(Te===0||pe===0)return;(ue||C.__width!==Te||C.__height!==pe)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Te,pe,0,n.RGBA,n.UNSIGNED_BYTE,null),C.__width=Te,C.__height=pe),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,Z,{width:Te,height:pe}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(te.length>0){if(se&&ue){const ne=Ue(te[0]);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,ae,xe,q):t.texImage2D(n.TEXTURE_2D,ne,L,ae,xe,q);E.generateMipmaps=!1}else if(se){if(ue){const ne=Ue(Z);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}fe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ae,xe,Z)}else t.texImage2D(n.TEXTURE_2D,0,L,ae,xe,Z);x(E)&&E.mipmapsAutoUpdate===!0&&b(ee),le.__version=re.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function gn(C,E,z){if(E.image.length!==6)return;const ee=bt(C,E),$=E.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+z);const re=i.get($);if($.version!==re.__version||ee===!0){t.activeTexture(n.TEXTURE0+z);const le=nt.getPrimaries(nt.workingColorSpace),Y=E.colorSpace===Fi?null:nt.getPrimaries(E.colorSpace),Z=E.colorSpace===Fi||le===Y?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const ae=E.isCompressedTexture||E.image[0].isCompressedTexture,xe=E.image[0]&&E.image[0].isDataTexture,L=[];for(let pe=0;pe<6;pe++)!ae&&!xe?L[pe]=M(E.image[pe],!0,s.maxCubemapSize):L[pe]=xe?E.image[pe].image:E.image[pe],L[pe]=De(E,L[pe]);const q=L[0],te=r.convert(E.format,E.colorSpace),se=r.convert(E.type);let ue=S(E.internalFormat,te,se,E.normalized,E.colorSpace);const fe=E.isVideoTexture!==!0,Ie=re.__version===void 0||ee===!0,ne=$.dataReady;let Ve=y(E,q);lt(n.TEXTURE_CUBE_MAP,E);let Te;if(E.isDepthTexture){if(ue=_(E.format===ri,E.type),Ie)if(fe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ue,q.width,q.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,q.width,q.height,0,te,se,null)}else if(ae){fe&&Ie&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ve,ue,q.width,q.height);for(let pe=0;pe<6;pe++){Te=L[pe].mipmaps;for(let qe=0;qe<Te.length;qe++){const Nt=Te[qe];E.format!==Zn?te!==null?fe?ne&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,0,0,Nt.width,Nt.height,te,Nt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,ue,Nt.width,Nt.height,0,Nt.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,0,0,Nt.width,Nt.height,te,se,Nt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,ue,Nt.width,Nt.height,0,te,se,Nt.data)}}}else{if(Te=E.mipmaps,fe&&Ie){Te.length>0&&Ve++;const pe=Ue(L[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ve,ue,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(xe){fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,L[pe].width,L[pe].height,te,se,L[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,L[pe].width,L[pe].height,0,te,se,L[pe].data);for(let qe=0;qe<Te.length;qe++){const Rn=Te[qe].image[pe].image;fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,0,0,Rn.width,Rn.height,te,se,Rn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,ue,Rn.width,Rn.height,0,te,se,Rn.data)}}else{fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,te,se,L[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,te,se,L[pe]);for(let qe=0;qe<Te.length;qe++){const Nt=Te[qe];fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,0,0,te,se,Nt.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,ue,te,se,Nt.image[pe])}}}x(E)&&E.mipmapsAutoUpdate===!0&&b(n.TEXTURE_CUBE_MAP),re.__version=$.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function yt(C,E,z,ee,$,re){const le=r.convert(z.format,z.colorSpace),Y=r.convert(z.type),Z=S(z.internalFormat,le,Y,z.normalized,z.colorSpace),ae=i.get(E),xe=i.get(z);if(xe.__renderTarget=E,!ae.__hasExternalTextures){const L=Math.max(1,E.width>>re),q=Math.max(1,E.height>>re);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?t.texImage3D($,re,Z,L,q,E.depth,0,le,Y,null):t.texImage2D($,re,Z,L,q,0,le,Y,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ee,$,xe.__webglTexture,0,At(E)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ee,$,xe.__webglTexture,re),t.bindFramebuffer(n.FRAMEBUFFER,null)}function wn(C,E,z){if(n.bindRenderbuffer(n.RENDERBUFFER,C),E.depthBuffer){const ee=E.depthTexture,$=ee&&ee.isDepthTexture?ee.type:null,re=_(E.stencilBuffer,$),le=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;oe(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(E),re,E.width,E.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(E),re,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,re,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,le,n.RENDERBUFFER,C)}else{const ee=E.textures;for(let $=0;$<ee.length;$++){const re=ee[$],le=r.convert(re.format,re.colorSpace),Y=r.convert(re.type),Z=S(re.internalFormat,le,Y,re.normalized,re.colorSpace);oe(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(E),Z,E.width,E.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(E),Z,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,Z,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function qt(C,E,z){const ee=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const $=i.get(E.depthTexture);$.__renderTarget=E;const re=ee?E.depthTexture.image[0]:E.depthTexture.image;(!$.__webglTexture||re.width!==E.width||re.height!==E.height)&&(re.width=E.width,re.height=E.height,E.depthTexture.needsUpdate=!0),ee?_e(E.depthTexture,0):de(E.depthTexture,0);const le=$.__webglTexture,Y=At(E),Z=ee?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,ae=E.depthTexture.format===ri?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(E.depthTexture.format===vi)oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Z,le,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Z,le,0);else if(E.depthTexture.format===ri)oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Z,le,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Z,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function cn(C){const E=i.get(C),z=C.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==C.depthTexture){const ee=C.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ee){const $=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ee.removeEventListener("dispose",$)};ee.addEventListener("dispose",$),E.__depthDisposeCallback=$}E.__boundDepthTexture=ee}if(C.depthTexture&&!E.__autoAllocateDepthBuffer)if(z)for(let ee=0;ee<6;ee++)qt(E.__webglFramebuffer[ee],C,ee);else C.texture.mipmaps.length>0?qt(E.__webglFramebuffer[0],C,0):qt(E.__webglFramebuffer,C,0);else if(z){E.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[ee]),E.__webglDepthbuffer[ee]===void 0)E.__webglDepthbuffer[ee]=n.createRenderbuffer(),wn(E.__webglDepthbuffer[ee],C,!1);else{const $=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=E.__webglDepthbuffer[ee];n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=n.createRenderbuffer(),wn(E.__webglDepthbuffer,C,!1);else{const $=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=E.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function _n(C,E,z){const ee=i.get(C);E!==void 0&&yt(ee.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&cn(C)}function vn(C){const E=C.texture,z=i.get(C),ee=i.get(E);C.addEventListener("dispose",I),R(C);const $=C.textures,re=C.isWebGLCubeRenderTarget===!0,le=$.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture()),ee.__version=E.version,a.memory.textures++),re){z.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(E.mipmaps.length>0){z.__webglFramebuffer[Y]=[];for(let Z=0;Z<E.mipmaps.length;Z++)z.__webglFramebuffer[Y][Z]=n.createFramebuffer()}else z.__webglFramebuffer[Y]=n.createFramebuffer()}else{if(E.mipmaps.length>0){z.__webglFramebuffer=[];for(let Y=0;Y<E.mipmaps.length;Y++)z.__webglFramebuffer[Y]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(le)for(let Y=0,Z=$.length;Y<Z;Y++){const ae=i.get($[Y]);ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&oe(C)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Y=0;Y<$.length;Y++){const Z=$[Y];z.__webglColorRenderbuffer[Y]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[Y]);const ae=r.convert(Z.format,Z.colorSpace),xe=r.convert(Z.type),L=S(Z.internalFormat,ae,xe,Z.normalized,Z.colorSpace,C.isXRRenderTarget===!0),q=At(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,q,L,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Y,n.RENDERBUFFER,z.__webglColorRenderbuffer[Y])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),wn(z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(re){t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),lt(n.TEXTURE_CUBE_MAP,E);for(let Y=0;Y<6;Y++)if(E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(z.__webglFramebuffer[Y][Z],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else yt(z.__webglFramebuffer[Y],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);x(E)?b(n.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(le){for(let Y=0,Z=$.length;Y<Z;Y++){const ae=$[Y],xe=i.get(ae);let L=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(L,xe.__webglTexture),lt(L,ae),yt(z.__webglFramebuffer,C,ae,n.COLOR_ATTACHMENT0+Y,L,0),x(ae)&&b(L)}t.unbindTexture()}else{let Y=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Y=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Y,ee.__webglTexture),lt(Y,E),E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(z.__webglFramebuffer[Z],C,E,n.COLOR_ATTACHMENT0,Y,Z);else yt(z.__webglFramebuffer,C,E,n.COLOR_ATTACHMENT0,Y,0);x(E)?b(Y):E.mipmaps.length>0&&n.texParameteri(Y,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&cn(C)}function U(C){const E=C.textures;for(let z=0,ee=E.length;z<ee;z++){const $=E[z];if(x($)&&$.mipmapsAutoUpdate===!0){const re=T(C),le=i.get($).__webglTexture;t.bindTexture(re,le),b(re),t.unbindTexture()}}}const Mn=[];function Et(C){if(C.samples>0){if(oe(C)===!1){const E=C.textures,z=C.width,ee=C.height;let $=n.COLOR_BUFFER_BIT;const re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=i.get(C),Y=E.length>1;if(Y)for(let ae=0;ae<E.length;ae++)t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<E.length;ae++){if(C.resolveDepthBuffer&&(C.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),Y){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(E[ae]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,xe,0)}n.blitFramebuffer(0,0,z,ee,0,0,z,ee,$,n.NEAREST),l===!0&&(Mn.length=0,Mn.push(n.COLOR_ATTACHMENT0+ae),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Mn.push(re),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Mn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Y)for(let ae=0;ae<E.length;ae++){t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(E[ae]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const E=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[E])}}}function At(C){return Math.min(s.maxSamples,C.samples)}function oe(C){const E=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Ot(C){const E=a.render.frame;h.get(C)!==E&&(h.set(C,E),C.update())}function De(C,E){const z=C.colorSpace,ee=C.format,$=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||z!==Fa&&z!==Fi&&(nt.getTransfer(z)===ht?(ee!==Zn||$!==pn)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",z)),E}function Ue(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ke,this.resetTextureUnits=j,this.getTextureUnits=ge,this.setTextureUnits=Se,this.setTexture2D=de,this.setTexture2DArray=be,this.setTexture3D=Fe,this.setTextureCube=_e,this.rebindTextures=_n,this.setupRenderTarget=vn,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=cn,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=oe,this.dispose=k}function d2(n,e){function t(i,s=Fi){let r;const a=nt.getTransfer(s);if(i===pn)return n.UNSIGNED_BYTE;if(i===Ql)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Kl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===zu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Hu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Bu)return n.BYTE;if(i===ku)return n.SHORT;if(i===xr)return n.UNSIGNED_SHORT;if(i===Zl)return n.INT;if(i===Kn)return n.UNSIGNED_INT;if(i===En)return n.FLOAT;if(i===$n)return n.HALF_FLOAT;if(i===Gu)return n.ALPHA;if(i===Vu)return n.RGB;if(i===Zn)return n.RGBA;if(i===vi)return n.DEPTH_COMPONENT;if(i===ri)return n.DEPTH_STENCIL;if(i===$l)return n.RED;if(i===Jl)return n.RED_INTEGER;if(i===ls)return n.RG;if(i===jl)return n.RG_INTEGER;if(i===ec)return n.RGBA_INTEGER;if(i===va||i===Ma||i===Sa||i===xa)if(a===ht)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===va)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===va)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===tl||i===nl||i===il||i===sl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===tl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===nl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===il)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===sl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===rl||i===al||i===ol||i===ll||i===cl||i===Ra||i===hl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===rl||i===al)return a===ht?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ol)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ll)return r.COMPRESSED_R11_EAC;if(i===cl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Ra)return r.COMPRESSED_RG11_EAC;if(i===hl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===ul||i===dl||i===fl||i===pl||i===ml||i===gl||i===_l||i===vl||i===Ml||i===Sl||i===xl||i===bl||i===yl||i===El)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ul)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===dl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===fl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===pl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ml)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===gl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===_l)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===vl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ml)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Sl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===xl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===bl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===yl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===El)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Al||i===Tl||i===wl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Al)return a===ht?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Tl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===wl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Rl||i===Cl||i===Ca||i===Fl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Rl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Cl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ca)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Fl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Gs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const f2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,p2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class m2{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new id(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Hi({vertexShader:f2,fragmentShader:p2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nn(new Xa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class g2 extends us{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,p=null,m=null,g=null;const v=typeof XRWebGLBinding<"u",u=new m2,f={},M=t.getContextAttributes();let x=null,b=null;const T=[],S=[],_=new Qe;let y=null,R=null;const w=new Nn;w.viewport=new xt;const F=new Nn;F.viewport=new xt;const I=[w,F],P=new E0;let O=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let de=T[Q];return de===void 0&&(de=new Mo,T[Q]=de),de.getTargetRaySpace()},this.getControllerGrip=function(Q){let de=T[Q];return de===void 0&&(de=new Mo,T[Q]=de),de.getGripSpace()},this.getHand=function(Q){let de=T[Q];return de===void 0&&(de=new Mo,T[Q]=de),de.getHandSpace()};function K(Q){const de=S.indexOf(Q.inputSource);if(de===-1)return;const be=T[de];be!==void 0&&(be.update(Q.inputSource,Q.frame,c||a),be.dispatchEvent({type:Q.type,data:Q.inputSource}))}function B(){s.removeEventListener("select",K),s.removeEventListener("selectstart",K),s.removeEventListener("selectend",K),s.removeEventListener("squeeze",K),s.removeEventListener("squeezestart",K),s.removeEventListener("squeezeend",K),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",J);for(let Q=0;Q<T.length;Q++){const de=S[Q];de!==null&&(S[Q]=null,T[Q].disconnect(de))}O=null,k=null,u.reset();for(const Q in f)delete f[Q];if(e.setRenderTarget(x),m=null,p=null,d=null,s=null,b=null,Ke.stop(),i.isPresenting=!1,e.setPixelRatio(y),e.setSize(_.width,_.height,!1),R!==null){const Q=R.camera;Q.fov=R.fov,Q.zoom=R.zoom,Q.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return p!==null?p:m},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(x=e.getRenderTarget(),s.addEventListener("select",K),s.addEventListener("selectstart",K),s.addEventListener("selectend",K),s.addEventListener("squeeze",K),s.addEventListener("squeezestart",K),s.addEventListener("squeezeend",K),s.addEventListener("end",B),s.addEventListener("inputsourceschange",J),M.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(_),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Fe=null,_e=null;M.depth&&(_e=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=M.stencil?ri:vi,Fe=M.stencil?Gs:Kn);const He={colorFormat:t.RGBA8,depthFormat:_e,scaleFactor:r};d=this.getBinding(),p=d.createProjectionLayer(He),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),b=new Qn(p.textureWidth,p.textureHeight,{format:Zn,type:pn,depthTexture:new Vs(p.textureWidth,p.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{const be={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),b=new Qn(m.framebufferWidth,m.framebufferHeight,{format:Zn,type:pn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ke.setContext(s),Ke.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function J(Q){for(let de=0;de<Q.removed.length;de++){const be=Q.removed[de],Fe=S.indexOf(be);Fe>=0&&(S[Fe]=null,T[Fe].disconnect(be))}for(let de=0;de<Q.added.length;de++){const be=Q.added[de];let Fe=S.indexOf(be);if(Fe===-1){for(let He=0;He<T.length;He++)if(He>=S.length){S.push(be),Fe=He;break}else if(S[He]===null){S[He]=be,Fe=He;break}if(Fe===-1)break}const _e=T[Fe];_e&&_e.connect(be)}}function X(Q,de){de===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(de.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let de=Q.near,be=Q.far;u.texture!==null&&(u.depthNear>0&&(de=u.depthNear),u.depthFar>0&&(be=u.depthFar)),P.near=F.near=w.near=de,P.far=F.far=w.far=be,(O!==P.near||k!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),O=P.near,k=P.far),P.layers.mask=Q.layers.mask|6,w.layers.mask=P.layers.mask&-5,F.layers.mask=P.layers.mask&-3;const Fe=Q.parent,_e=P.cameras;X(P,Fe);for(let He=0;He<_e.length;He++)X(_e[He],Fe);P.projectionMatrix.copy(w.projectionMatrix),P.projectionMatrixInverse.copy(w.projectionMatrixInverse),R===null&&Q.isPerspectiveCamera&&(R={camera:Q,fov:Q.fov,zoom:Q.zoom}),j(Q,P,Fe)};function j(Q,de,be){be===null?Q.matrix.copy(de.matrixWorld):(Q.matrix.copy(be.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(de.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(de.projectionMatrix),Q.projectionMatrixInverse.copy(de.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Pl*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(p===null&&m===null))return l},this.setFoveation=function(Q){l=Q,p!==null&&(p.fixedFoveation=Q),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=Q)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(P)},this.getCameraTexture=function(Q){return f[Q]};let ge=null;function Se(Q,de){if(h=de.getViewerPose(c||a),g=de,h!==null){const be=h.views;m!==null&&(e.setRenderTargetFramebuffer(b,m.framebuffer),e.setRenderTarget(b));let Fe=!1;be.length!==P.cameras.length&&(P.cameras.length=0,Fe=!0);for(let Pe=0;Pe<be.length;Pe++){const lt=be[Pe];let bt=null;if(m!==null)bt=m.getViewport(lt);else{const Xt=d.getViewSubImage(p,lt);bt=Xt.viewport,Pe===0&&(e.setRenderTargetTextures(b,Xt.colorTexture,Xt.depthStencilTexture),e.setRenderTarget(b))}let Je=I[Pe];Je===void 0&&(Je=new Nn,Je.layers.enable(Pe),Je.viewport=new xt,I[Pe]=Je),Je.matrix.fromArray(lt.transform.matrix),Je.matrix.decompose(Je.position,Je.quaternion,Je.scale),Je.projectionMatrix.fromArray(lt.projectionMatrix),Je.projectionMatrixInverse.copy(Je.projectionMatrix).invert(),Je.viewport.set(bt.x,bt.y,bt.width,bt.height),Pe===0&&(P.matrix.copy(Je.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Fe===!0&&P.cameras.push(Je)}const _e=s.enabledFeatures;if(_e&&_e.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=i.getBinding();const Pe=d.getDepthInformation(be[0]);Pe&&Pe.isValid&&Pe.texture&&u.init(Pe,s.renderState)}if(_e&&_e.includes("camera-access")&&v){e.state.unbindTexture(),d=i.getBinding();for(let Pe=0;Pe<be.length;Pe++){const lt=be[Pe].camera;if(lt){let bt=f[lt];bt||(bt=new id,f[lt]=bt);const Je=d.getCameraImage(lt);bt.sourceTexture=Je}}}}for(let be=0;be<T.length;be++){const Fe=S[be],_e=T[be];Fe!==null&&_e!==void 0&&_e.update(Fe,de,c||a)}ge&&ge(Q,de),de.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:de}),g=null}const Ke=new hd;Ke.setAnimationLoop(Se),this.setAnimationLoop=function(Q){ge=Q},this.dispose=function(){}}}const _2=new pt,xd=new Oe;xd.set(-1,0,0,0,1,0,0,0,1);function v2(n,e){function t(u,f){u.matrixAutoUpdate===!0&&u.updateMatrix(),f.value.copy(u.matrix)}function i(u,f){f.color.getRGB(u.fogColor.value,sd(n)),f.isFog?(u.fogNear.value=f.near,u.fogFar.value=f.far):f.isFogExp2&&(u.fogDensity.value=f.density)}function s(u,f,M,x,b){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(u,f):f.isMeshLambertMaterial?(r(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(u,f),d(u,f)):f.isMeshPhongMaterial?(r(u,f),h(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(u,f),p(u,f),f.isMeshPhysicalMaterial&&m(u,f,b)):f.isMeshMatcapMaterial?(r(u,f),g(u,f)):f.isMeshDepthMaterial?r(u,f):f.isMeshDistanceMaterial?(r(u,f),v(u,f)):f.isMeshNormalMaterial?r(u,f):f.isLineBasicMaterial?(a(u,f),f.isLineDashedMaterial&&o(u,f)):f.isPointsMaterial?l(u,f,M,x):f.isSpriteMaterial?c(u,f):f.isShadowMaterial?(u.color.value.copy(f.color),u.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(u,f){u.opacity.value=f.opacity,f.color&&u.diffuse.value.copy(f.color),f.emissive&&u.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.bumpMap&&(u.bumpMap.value=f.bumpMap,t(f.bumpMap,u.bumpMapTransform),u.bumpScale.value=f.bumpScale,f.side===ln&&(u.bumpScale.value*=-1)),f.normalMap&&(u.normalMap.value=f.normalMap,t(f.normalMap,u.normalMapTransform),u.normalScale.value.copy(f.normalScale),f.side===ln&&u.normalScale.value.negate()),f.displacementMap&&(u.displacementMap.value=f.displacementMap,t(f.displacementMap,u.displacementMapTransform),u.displacementScale.value=f.displacementScale,u.displacementBias.value=f.displacementBias),f.emissiveMap&&(u.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,u.emissiveMapTransform)),f.specularMap&&(u.specularMap.value=f.specularMap,t(f.specularMap,u.specularMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest);const M=e.get(f),x=M.envMap,b=M.envMapRotation;x&&(u.envMap.value=x,u.envMapRotation.value.setFromMatrix4(_2.makeRotationFromEuler(b)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(xd),u.reflectivity.value=f.reflectivity,u.ior.value=f.ior,u.refractionRatio.value=f.refractionRatio),f.lightMap&&(u.lightMap.value=f.lightMap,u.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,u.lightMapTransform)),f.aoMap&&(u.aoMap.value=f.aoMap,u.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,u.aoMapTransform))}function a(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform))}function o(u,f){u.dashSize.value=f.dashSize,u.totalSize.value=f.dashSize+f.gapSize,u.scale.value=f.scale}function l(u,f,M,x){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.size.value=f.size*M,u.scale.value=x*.5,f.map&&(u.map.value=f.map,t(f.map,u.uvTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function c(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.rotation.value=f.rotation,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function h(u,f){u.specular.value.copy(f.specular),u.shininess.value=Math.max(f.shininess,1e-4)}function d(u,f){f.gradientMap&&(u.gradientMap.value=f.gradientMap)}function p(u,f){u.metalness.value=f.metalness,f.metalnessMap&&(u.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,u.metalnessMapTransform)),u.roughness.value=f.roughness,f.roughnessMap&&(u.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,u.roughnessMapTransform)),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)}function m(u,f,M){u.ior.value=f.ior,f.diffuseRoughness>0&&(u.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(u.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,u.diffuseRoughnessMapTransform))),f.sheen>0&&(u.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),u.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(u.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,u.sheenColorMapTransform)),f.sheenRoughnessMap&&(u.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,u.sheenRoughnessMapTransform))),f.clearcoat>0&&(u.clearcoat.value=f.clearcoat,u.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(u.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,u.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(u.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===ln&&u.clearcoatNormalScale.value.negate())),f.dispersion>0&&(u.dispersion.value=f.dispersion),f.retroreflectivity>0&&(u.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(u.iridescence.value=f.iridescence,u.iridescenceIOR.value=f.iridescenceIOR,u.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,u.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(u.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,u.iridescenceMapTransform)),f.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),f.transmission>0&&(u.transmission.value=f.transmission,u.transmissionSamplerMap.value=M.texture,u.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(u.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,u.transmissionMapTransform)),u.thickness.value=f.thickness,f.thicknessMap&&(u.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=f.attenuationDistance,u.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(u.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(u.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=f.specularIntensity,u.specularColor.value.copy(f.specularColor),f.specularColorMap&&(u.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,u.specularColorMapTransform)),f.specularIntensityMap&&(u.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,u.specularIntensityMapTransform))}function g(u,f){f.matcap&&(u.matcap.value=f.matcap)}function v(u,f){const M=e.get(f).light;u.referencePosition.value.setFromMatrixPosition(M.matrixWorld),u.nearDistance.value=M.shadow.camera.near,u.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function M2(n,e,t,i){let s={},r={};function a(M,x){const b=x.program;i.uniformBlockBinding(M,b,s[M.id])}function o(M,x){let b=s[M.id];b===void 0&&(g(M),b=l(M),s[M.id]=b,M.addEventListener("dispose",u));const T=x.program;i.updateUBOMapping(M,T);const S=e.render.frame;r[M.id]!==S&&(c(M),r[M.id]=S)}function l(M){const x=n.createBuffer(),b=M.__size,T=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,b,T),n.bindBuffer(n.UNIFORM_BUFFER,null),x}function c(M){const x=s[M.id],b=M.uniforms,T=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let S=0,_=b.length;S<_;S++){const y=b[S];if(Array.isArray(y))for(let R=0,w=y.length;R<w;R++)h(y[R],S,R,T);else h(y,S,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(M,x,b,T){if(p(M,x,b,T)===!0){const S=M.__offset,_=M.value;if(Array.isArray(_)){let y=0;for(let R=0;R<_.length;R++){const w=_[R],F=v(w,!0);d(w,M.__data,y),y+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else d(_,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,S,M.__data)}}function d(M,x,b){typeof M=="number"||typeof M=="boolean"?x[b]=M:M.isMatrix3?(x[b]=M.elements[0],x[b+1]=M.elements[1],x[b+2]=M.elements[2],x[b+3]=0,x[b+4]=M.elements[3],x[b+5]=M.elements[4],x[b+6]=M.elements[5],x[b+7]=0,x[b+8]=M.elements[6],x[b+9]=M.elements[7],x[b+10]=M.elements[8],x[b+11]=0):ArrayBuffer.isView(M)?x.set(M.subarray(0,x.length-b),b):M.toArray(x,b)}function p(M,x,b,T){const S=M.value,_=x+"_"+b;if(Array.isArray(S)){T[_]===void 0&&(T[_]=[]);const y=T[_];let R=!1;for(let w=0;w<S.length;w++)m(S[w],y,w)===!0&&(R=!0);return R}return m(S,T,_)}function m(M,x,b){if(x[b]===void 0)return typeof M=="number"||typeof M=="boolean"?x[b]=M:ArrayBuffer.isView(M)?x[b]=M.slice():x[b]=M.clone(),!0;{const T=x[b];if(typeof M=="number"||typeof M=="boolean"){if(T!==M)return x[b]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(T.equals(M)===!1)return T.copy(M),!0}}return!1}function g(M){const x=M.uniforms;let b=0;const T=16;for(let _=0,y=x.length;_<y;_++){const R=Array.isArray(x[_])?x[_]:[x[_]];for(let w=0,F=R.length;w<F;w++){const I=R[w],P=Array.isArray(I.value)?I.value:[I.value],O=Array.isArray(x[_])||Array.isArray(I.value);let k=b;for(let B=0,J=P.length;B<J;B++){const X=P[B],j=v(X,O),ge=b%T,Se=ge%j.boundary,Ke=ge+Se;b+=Se,Ke!==0&&T-Ke<j.storage&&(b+=T-Ke),B===0&&(k=b),b+=j.storage}const K=I.type==="int"?Int32Array:I.type==="uint"?Uint32Array:Float32Array;I.__data=new K((b-k)/Float32Array.BYTES_PER_ELEMENT),I.__offset=k}}const S=b%T;return S>0&&(b+=T-S),M.__size=b,M.__cache={},this}function v(M,x){const b={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(b.boundary=4,b.storage=4):M.isVector2?(b.boundary=8,b.storage=8):M.isVector3||M.isColor?(b.boundary=16,b.storage=12):M.isVector4?(b.boundary=16,b.storage=16):M.isMatrix3?(b.boundary=16,b.storage=48):M.isMatrix4?(b.boundary=16,b.storage=64):M.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(b.boundary=16,b.storage=M.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",M),x===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function u(M){const x=M.target;x.removeEventListener("dispose",u),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function f(){for(const M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:f}}const S2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Wn=null;function x2(){return Wn===null&&(Wn=new ju(S2,16,16,ls,$n),Wn.name="DFG_LUT",Wn.minFilter=rn,Wn.magFilter=rn,Wn.wrapS=ci,Wn.wrapT=ci,Wn.generateMipmaps=!1,Wn.needsUpdate=!0),Wn}class b2{constructor(e={}){const{canvas:t=Op(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:p=!1,outputBufferType:m=pn}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const v=m,u=new Set([ec,jl,Jl]),f=new Set([pn,Kn,xr,Gs,Ql,Kl]),M=new Uint32Array(4),x=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]};let T=null,S=null;const _=[],y=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let F=!1,I=null,P=null,O=null,k=null;this._outputColorSpace=fn;let K=0,B=0,J=null,X=-1,j=null;const ge=new xt,Se=new xt;let Ke=null;const Q=new ze(0);let de=0,be=t.width,Fe=t.height,_e=1,He=null,It=null;const Pe=new xt(0,0,be,Fe),lt=new xt(0,0,be,Fe);let bt=!1;const Je=new yr,Xt=new ic;let Rt=!1,gn=!1;const yt=new pt,wn=new G,qt=new xt,cn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let _n=!1;function vn(){return J===null?_e:1}let U=i;function Mn(A,D){return t.getContext(A,D)}let Et,At,oe,Ot,De,Ue,C,E,z,ee,$,re,le,Y,Z,ae,xe,L,q,te,se,ue,fe;try{const A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Yl}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",Te,!1),t.addEventListener("webglcontextcreationerror",pe,!1),U===null){const D="webgl2";if(U=Mn(D,A),U===null)throw Mn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(A){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),ot("WebGLRenderer: "+A.message),A}function Ie(){Et=new A1(U),Et.init(),se=new d2(U,Et),At=new p1(U,Et,e,se),oe=new h2(U,Et),At.reversedDepthBuffer&&p&&oe.buffers.depth.setReversed(!0),P=U.createFramebuffer(),O=U.createFramebuffer(),k=U.createFramebuffer(),Ot=new R1(U),De=new K_,Ue=new u2(U,Et,oe,De,At,se,Ot),C=new E1(w),E=new T0(U),ue=new d1(U,E),z=new T1(U,E,Ot,ue),ee=new F1(U,z,E,ue,Ot),L=new C1(U,At,Ue),Z=new m1(De),$=new Q_(w,C,Et,At,ue,Z),re=new v2(w,De),le=new J_,Y=new s2(Et),xe=new u1(w,C,oe,ee,g,l),ae=new c2(w,ee,At),fe=new M2(U,Ot,At,oe),q=new f1(U,Et,Ot),te=new w1(U,Et,Ot),Ot.programs=$.programs,w.capabilities=At,w.extensions=Et,w.properties=De,w.renderLists=le,w.shadowMap=ae,w.state=oe,w.info=Ot}v!==pn&&(R=new P1(v,t.width,t.height,o,s,r));const ne=new g2(w,U);this.xr=ne,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const A=Et.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Et.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(A){A===void 0||A===_e||(_e=A,this.setSize(be,Fe,!1))},this.getSize=function(A){return A.set(be,Fe)},this.setSize=function(A,D,W=!0){if(ne.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}be=A,Fe=D,t.width=Math.floor(A*_e),t.height=Math.floor(D*_e),W===!0&&(t.style.width=A+"px",t.style.height=D+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,A,D)},this.getDrawingBufferSize=function(A){return A.set(be*_e,Fe*_e).floor()},this.setDrawingBufferSize=function(A,D,W){be=A,Fe=D,_e=W,t.width=Math.floor(A*W),t.height=Math.floor(D*W),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,A,D)},this.setEffects=function(A){if(v===pn){ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let D=0;D<A.length;D++)if(A[D].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ge)},this.getViewport=function(A){return A.copy(Pe)},this.setViewport=function(A,D,W,H){A.isVector4?Pe.set(A.x,A.y,A.z,A.w):Pe.set(A,D,W,H),oe.viewport(ge.copy(Pe).multiplyScalar(vn()).round())},this.getScissor=function(A){return A.copy(lt)},this.setScissor=function(A,D,W,H){A.isVector4?lt.set(A.x,A.y,A.z,A.w):lt.set(A,D,W,H),oe.scissor(Se.copy(lt).multiplyScalar(vn()).round())},this.getScissorTest=function(){return bt},this.setScissorTest=function(A){oe.setScissorTest(bt=A)},this.setOpaqueSort=function(A){He=A},this.setTransparentSort=function(A){It=A},this.getClearColor=function(A){return A.copy(xe.getClearColor())},this.setClearColor=function(){xe.setClearColor(...arguments)},this.getClearAlpha=function(){return xe.getClearAlpha()},this.setClearAlpha=function(){xe.setClearAlpha(...arguments)},this.clear=function(A=!0,D=!0,W=!0){let H=0;if(A){let V=!1;if(J!==null){const ce=J.texture.format;V=u.has(ce)}if(V){const ce=J.texture.type,ye=f.has(ce),he=xe.getClearColor(),Me=xe.getClearAlpha(),Re=he.r,Ne=he.g,je=he.b;ye?(M[0]=Re,M[1]=Ne,M[2]=je,M[3]=Me,U.clearBufferuiv(U.COLOR,0,M)):(x[0]=Re,x[1]=Ne,x[2]=je,x[3]=Me,U.clearBufferiv(U.COLOR,0,x))}else H|=U.COLOR_BUFFER_BIT}D&&(H|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(H|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&U.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),I=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),R!==null&&R.dispose(),xe.dispose(),le.dispose(),Y.dispose(),Ue.dispose(),De.dispose(),C.dispose(),ee.dispose(),z.dispose(),ue.dispose(),fe.dispose(),$.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Ec),ne.removeEventListener("sessionend",Ac),Xi.stop()};function Ve(A){A.preventDefault(),eh("WebGLRenderer: Context Lost."),F=!0}function Te(){eh("WebGLRenderer: Context Restored."),F=!1;const A=Ot.autoReset,D=ae.enabled,W=ae.autoUpdate,H=ae.needsUpdate,V=ae.type;Ie(),Ot.autoReset=A,ae.enabled=D,ae.autoUpdate=W,ae.needsUpdate=H,ae.type=V}function pe(A){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function qe(A){const D=A.target;D.removeEventListener("dispose",qe),Nt(D)}function Nt(A){Rn(A),De.remove(A)}function Rn(A){const D=De.get(A).programs;D!==void 0&&(D.forEach(function(W){$.releaseProgram(W)}),(A.isShaderMaterial||A.isNodeMaterial)&&$.releaseShaderCache(A))}this.renderBufferDirect=function(A,D,W,H,V,ce){D===null&&(D=cn);const ye=V.isMesh&&V.matrixWorld.determinantAffine()<0,he=Wd(A,D,W,H,V);oe.setMaterial(H,ye);let Me=W.index,Re=1;if(H.wireframe===!0){if(Me=z.getWireframeAttribute(W),Me===void 0)return;Re=2}const Ne=W.drawRange,je=W.attributes.position;let Ae=Ne.start*Re,$e=(Ne.start+Ne.count)*Re;ce!==null&&(Ae=Math.max(Ae,ce.start*Re),$e=Math.min($e,(ce.start+ce.count)*Re)),Me!==null?(Ae=Math.max(Ae,0),$e=Math.min($e,Me.count)):je!=null&&(Ae=Math.max(Ae,0),$e=Math.min($e,je.count));const Ct=$e-Ae;if(Ct<0||Ct===1/0)return;ue.setup(V,H,he,W,Me);let _t,mt=q;if(Me!==null&&(_t=E.get(Me),mt=te,mt.setIndex(_t)),V.isMesh)H.wireframe===!0?(oe.setLineWidth(H.wireframeLinewidth*vn()),mt.setMode(U.LINES)):mt.setMode(U.TRIANGLES);else if(V.isLine){let Zt=H.linewidth;Zt===void 0&&(Zt=1),oe.setLineWidth(Zt*vn()),V.isLineSegments?mt.setMode(U.LINES):V.isLineLoop?mt.setMode(U.LINE_LOOP):mt.setMode(U.LINE_STRIP)}else V.isPoints?mt.setMode(U.POINTS):V.isSprite&&mt.setMode(U.TRIANGLES);if(V.isBatchedMesh)if(Et.get("WEBGL_multi_draw"))mt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Zt=V._multiDrawStarts,Ee=V._multiDrawCounts,jt=V._multiDrawCount,at=Me?E.get(Me).bytesPerElement:1,qi=De.get(H).currentProgram.getUniforms();for(let Qt=0;Qt<jt;Qt++)qi.setValue(U,"_gl_DrawID",Qt),mt.render(Zt[Qt]/at,Ee[Qt])}else if(V.isInstancedMesh)mt.renderInstances(Ae,Ct,V.count);else if(W.isInstancedBufferGeometry){const Zt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ee=Math.min(W.instanceCount,Zt);mt.renderInstances(Ae,Ct,Ee)}else mt.render(Ae,Ct)};function yc(A,D,W,H){I!==null&&A.isNodeMaterial&&I.setObject(H,A),Rt===!0&&Z.setState(A,W,!1),A.transparent===!0&&A.side===si&&A.forceSinglePass===!1?(A.side=ln,A.needsUpdate=!0,$s(A,D,H),A.side=as,A.needsUpdate=!0,$s(A,D,H),A.side=si):$s(A,D,H)}this.compile=function(A,D,W=null){W===null&&(W=A),I!==null&&I.renderStart(A,D,W),S=Y.get(W),S.init(D),y.push(S),W.traverseVisible(function(V){V.isLight&&V.layers.test(D.layers)&&(S.pushLight(V),V.castShadow&&S.pushShadow(V))}),A!==W&&A.traverseVisible(function(V){V.isLight&&V.layers.test(D.layers)&&(S.pushLight(V),V.castShadow&&S.pushShadow(V))}),S.setupLights(),I!==null&&I.updateLights(S.state.lightsArray),gn=this.localClippingEnabled,Rt=Z.init(this.clippingPlanes,gn),Rt===!0&&Z.setGlobalState(this.clippingPlanes,D),I!==null&&ae.render(S.state.shadowsArray,W,D);const H=new Set;return A.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ce=V.material;if(ce)if(Array.isArray(ce))for(let ye=0;ye<ce.length;ye++){const he=ce[ye];yc(he,W,D,V),H.add(he)}else yc(ce,W,D,V),H.add(ce)}),S=y.pop(),I!==null&&I.renderEnd(),H},this.compileAsync=function(A,D,W=null){const H=this.compile(A,D,W);return new Promise(V=>{function ce(){if(H.forEach(function(ye){const Me=De.get(ye).currentProgram;(Me===void 0||Me.isReady())&&H.delete(ye)}),H.size===0){V(A);return}setTimeout(ce,10)}Et.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let Qa=null;function Gd(A){Qa&&Qa(A)}function Ec(){Xi.stop()}function Ac(){Xi.start()}const Xi=new hd;Xi.setAnimationLoop(Gd),typeof self<"u"&&Xi.setContext(self),this.setAnimationLoop=function(A){Qa=A,ne.setAnimationLoop(A),A===null?Xi.stop():Xi.start()},ne.addEventListener("sessionstart",Ec),ne.addEventListener("sessionend",Ac),this.render=function(A,D){if(D!==void 0&&D.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;I!==null&&I.renderStart(A,D);const W=ne.enabled===!0&&ne.isPresenting===!0,H=R!==null&&(J===null||W)&&R.begin(w,J);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),A.isScene===!0&&A.onBeforeRender(w,A,D,J),S=Y.get(A,y.length),S.init(D),S.state.textureUnits=Ue.getTextureUnits(),y.push(S),yt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?Xt.setFromArrayCamera(D):Je.setFromProjectionMatrix(yt,Un,D.reversedDepth),gn=this.localClippingEnabled,Rt=Z.init(this.clippingPlanes,gn),T=le.get(A,_.length),T.init(),_.push(T),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const ye=w.xr.getDepthSensingMesh();ye!==null&&Ka(ye,D,-1/0,w.sortObjects)}Ka(A,D,0,w.sortObjects),T.finish(),I!==null&&I.updateLights(S.state.lightsArray),w.sortObjects===!0&&T.sort(He,It),_n=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,_n&&xe.addToRenderList(T,A),this.info.autoReset===!0&&this.info.reset(),Rt===!0&&Z.beginShadows();const V=S.state.shadowsArray;if(ae.render(V,A,D),Rt===!0&&Z.endShadows(),(H&&R.hasRenderPass())===!1){const ye=T.opaque,he=T.transmissive;if(S.setupLights(),D.isArrayCamera){const Me=D.cameras;if(he.length>0)for(let Re=0,Ne=Me.length;Re<Ne;Re++){const je=Me[Re];wc(ye,he,A,je)}_n&&xe.render(A);for(let Re=0,Ne=Me.length;Re<Ne;Re++){const je=Me[Re];Tc(T,A,je,je.viewport)}}else he.length>0&&wc(ye,he,A,D),_n&&xe.render(A),Tc(T,A,D)}J!==null&&B===0&&(Ue.updateMultisampleRenderTarget(J),Ue.updateRenderTargetMipmap(J)),H&&R.end(w),A.isScene===!0&&A.onAfterRender(w,A,D),ue.resetDefaultState(),X=-1,j=null,y.pop(),y.length>0?(S=y[y.length-1],Ue.setTextureUnits(S.state.textureUnits),Rt===!0&&Z.setGlobalState(w.clippingPlanes,S.state.camera)):S=null,_.pop(),_.length>0?T=_[_.length-1]:T=null,I!==null&&I.renderEnd()};function Ka(A,D,W,H){if(A.visible===!1)return;if(A.layers.test(D.layers)){if(A.isGroup)W=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(D);else if(A.isLight)S.pushLight(A),A.castShadow&&S.pushShadow(A);else if(A.isSprite){const ye=D.isArrayCamera?Xt:Je;if(!A.frustumCulled||A.intersectsFrustum(ye)){H&&qt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(yt);const he=ee.update(A),Me=A.material;Me.visible&&T.push(A,he,Me,W,qt.z,null,D)}}else if(A.isMesh||A.isLine||A.isPoints){const ye=D.isArrayCamera?Xt:Je;if(!A.frustumCulled||A.intersectsFrustum(ye)){const he=ee.update(A),Me=A.material;if(H&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),qt.copy(A.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),qt.copy(he.boundingSphere.center)),qt.applyMatrix4(A.matrixWorld).applyMatrix4(yt)),Array.isArray(Me)){const Re=he.groups;for(let Ne=0,je=Re.length;Ne<je;Ne++){const Ae=Re[Ne],$e=Me[Ae.materialIndex];$e&&$e.visible&&T.push(A,he,$e,W,qt.z,Ae,D)}}else Me.visible&&T.push(A,he,Me,W,qt.z,null,D)}}}const ce=A.children;for(let ye=0,he=ce.length;ye<he;ye++)Ka(ce[ye],D,W,H)}function Tc(A,D,W,H){const{opaque:V,transmissive:ce,transparent:ye}=A;S.setupLightsView(W),Rt===!0&&Z.setGlobalState(w.clippingPlanes,W),H&&oe.viewport(ge.copy(H)),V.length>0&&Pr(V,D,W),ce.length>0&&Pr(ce,D,W),ye.length>0&&Pr(ye,D,W),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function wc(A,D,W,H){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[H.id]===void 0){const Ae=Et.has("EXT_color_buffer_half_float")||Et.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[H.id]=new Qn(1,1,{generateMipmaps:!0,type:Ae?$n:pn,minFilter:Hs,samples:Math.max(4,At.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}const ce=S.state.transmissionRenderTarget[H.id],ye=H.viewport||ge;ce.setSize(ye.z*w.transmissionResolutionScale,ye.w*w.transmissionResolutionScale);const he=w.getRenderTarget(),Me=w.getActiveCubeFace(),Re=w.getActiveMipmapLevel();w.setRenderTarget(ce),w.getClearColor(Q),de=w.getClearAlpha(),de<1&&w.setClearColor(16777215,.5),w.clear(),_n&&xe.render(W);const Ne=w.toneMapping;w.toneMapping=di;const je=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),S.setupLightsView(H),Rt===!0&&Z.setGlobalState(w.clippingPlanes,H),Pr(A,W,H),Ue.updateMultisampleRenderTarget(ce),Ue.updateRenderTargetMipmap(ce),Et.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let $e=0,Ct=D.length;$e<Ct;$e++){const _t=D[$e],{object:mt,geometry:Zt,material:Ee,group:jt}=_t;if(Ee.side===si&&mt.layers.test(H.layers)){const at=Ee.side;Ee.side=ln,Ee.needsUpdate=!0,Rc(mt,W,H,Zt,Ee,jt),Ee.side=at,Ee.needsUpdate=!0,Ae=!0}}Ae===!0&&(Ue.updateMultisampleRenderTarget(ce),Ue.updateRenderTargetMipmap(ce))}w.setRenderTarget(he,Me,Re),w.setClearColor(Q,de),je!==void 0&&(H.viewport=je),w.toneMapping=Ne}function Pr(A,D,W){const H=D.isScene===!0?D.overrideMaterial:null;for(let V=0,ce=A.length;V<ce;V++){const ye=A[V],{object:he,geometry:Me,group:Re}=ye;let Ne=ye.material;Ne.allowOverride===!0&&H!==null&&(Ne=H),he.layers.test(W.layers)&&Rc(he,D,W,Me,Ne,Re)}}function Rc(A,D,W,H,V,ce){I!==null&&V.isNodeMaterial&&I.setObject(A,V),A.onBeforeRender(w,D,W,H,V,ce),A.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),V.onBeforeRender(w,D,W,H,A,ce),V.transparent===!0&&V.side===si&&V.forceSinglePass===!1?(V.side=ln,V.needsUpdate=!0,w.renderBufferDirect(W,D,H,V,A,ce),V.side=as,V.needsUpdate=!0,w.renderBufferDirect(W,D,H,V,A,ce),V.side=si):w.renderBufferDirect(W,D,H,V,A,ce),A.onAfterRender(w,D,W,H,V,ce)}function Cc(A){let D=0;for(const W of A)W.texture!==null&&D++;return D}function $s(A,D,W){D.isScene!==!0&&(D=cn);const H=De.get(A),V=S.state.lights,ce=S.state.shadowsArray,ye=V.state.version,he=$.getParameters(A,V.state,ce,D,W,S.state.lightProbeGridArray),Me=$.getProgramCacheKey(he);let Re=H.programs;H.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?D.environment:null,H.fog=D.fog;const Ne=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;H.envMap=C.get(A.envMap||H.environment,Ne),H.envMapRotation=H.environment!==null&&A.envMap===null?D.environmentRotation:A.envMapRotation,Re===void 0&&(A.addEventListener("dispose",qe),Re=new Map,H.programs=Re,H.programVariants=new Map);let je=Re.get(Me);if(je!==void 0){if(H.currentProgram===je&&H.lightsStateVersion===ye)return Lc(A,he),je}else he.uniforms=$.getUniforms(A),I!==null&&A.isNodeMaterial&&I.build(A,W,he),A.onBeforeCompile(he,w),je=$.acquireProgram(he,Me),Re.set(Me,je),H.uniforms=he.uniforms;const Ae=H.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ae.clippingPlanes=Z.uniform),Lc(A,he),H.needsLights=qd(A),H.lightsStateVersion=ye,H.needsLights&&(Ae.ambientLightColor.value=V.state.ambient,Ae.sunLights.value=V.state.sun,Ae.sunLightShadows.value=V.state.sunShadow,Ae.directionalLights.value=V.state.directional,Ae.directionalLightShadows.value=V.state.directionalShadow,Ae.spotLights.value=V.state.spot,Ae.spotLightShadows.value=V.state.spotShadow,Ae.rectAreaLights.value=V.state.rectArea,Ae.ltc_1.value=V.state.rectAreaLTC1,Ae.ltc_2.value=V.state.rectAreaLTC2,Ae.pointLights.value=V.state.point,Ae.pointLightShadows.value=V.state.pointShadow,Ae.hemisphereLights.value=V.state.hemi,Ae.sunShadowMatrix.value=V.state.sunShadowMatrix,Ae.sunShadowCascade.value=V.state.sunShadowCascade,Ae.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ae.spotLightMatrix.value=V.state.spotLightMatrix,Ae.spotLightMap.value=V.state.spotLightMap,Ae.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=Cc(S.state.lightProbeGridArray),H.currentProgram=je,H.uniformsList=null,je}function Vd(A,D,W,H,V){const ce=De.get(A),ye=ce.currentProgram.id+","+H+","+V;let he=ce.programVariants.get(ye);return he===void 0?(he=$s(A,D,W),ce.programVariants.set(ye,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=H,ce.toneMapping=V),he}function Fc(A){if(A.uniformsList===null){const D=A.currentProgram.getUniforms();A.uniformsList=ba.seqWithValue(D.seq,A.uniforms)}return A.uniformsList}function Lc(A,D){const W=De.get(A);W.outputColorSpace=D.outputColorSpace,W.batching=D.batching,W.batchingColor=D.batchingColor,W.instancing=D.instancing,W.instancingColor=D.instancingColor,W.instancingMorph=D.instancingMorph,W.skinning=D.skinning,W.morphTargets=D.morphTargets,W.morphNormals=D.morphNormals,W.morphColors=D.morphColors,W.morphTargetsCount=D.morphTargetsCount,W.numClippingPlanes=D.numClippingPlanes,W.numIntersection=D.numClipIntersection,W.vertexAlphas=D.vertexAlphas,W.vertexTangents=D.vertexTangents,W.toneMapping=D.toneMapping}function Wd(A,D,W,H,V){D.isScene!==!0&&(D=cn),Ue.resetTextureUnits();const ce=D.fog,ye=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?D.environment:null,he=J===null?w.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:nt.workingColorSpace,Me=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Re=C.get(H.envMap||ye,Me),Ne=H.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,je=!!W.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ae=!!W.morphAttributes.position,$e=!!W.morphAttributes.normal,Ct=!!W.morphAttributes.color;let _t=di;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(_t=w.toneMapping);const mt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Zt=mt!==void 0?mt.length:0,Ee=De.get(H),jt=S.state.lights;if(Rt===!0&&(gn===!0||A!==j)){const Mt=A===j&&H.id===X;Z.setState(H,A,Mt)}let at=!1,qi=!1;H.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==jt.state.version||V.isBatchedMesh&&Ee.batching===!1||!V.isBatchedMesh&&Ee.batching===!0||V.isBatchedMesh&&Ee.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ee.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ee.instancing===!1||!V.isInstancedMesh&&Ee.instancing===!0||V.isSkinnedMesh&&Ee.skinning===!1||!V.isSkinnedMesh&&Ee.skinning===!0||V.isInstancedMesh&&Ee.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ee.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ee.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ee.instancingMorph===!1&&V.morphTexture!==null||Ee.envMap!==Re||H.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Z.numPlanes||Ee.numIntersection!==Z.numIntersection)||Ee.vertexAlphas!==Ne||Ee.vertexTangents!==je||Ee.morphTargets!==Ae||Ee.morphNormals!==$e||Ee.morphColors!==Ct||Ee.morphTargetsCount!==Zt||Ee.numLightProbeGrids!==Cc(S.state.lightProbeGridArray)?at=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==_t)&&(qi=!0):(at=!0,Ee.__version=H.version);let Qt=Ee.currentProgram;(at===!0||qi===!0)&&(Qt=qi===!0?Vd(H,D,V,he,_t):$s(H,D,V),I&&H.isNodeMaterial&&I.onUpdateProgram(H,Qt,Ee));let Dr=!1,Si=!1,Yi=!1;const rt=Qt.getUniforms(),Gt=Ee.uniforms;if(oe.useProgram(Qt.program)&&(Dr=!0,Si=!0,Yi=!0),H.id!==X&&(X=H.id,Si=!0),Dr||j!==A){oe.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),rt.setValue(U,"projectionMatrix",A.projectionMatrix),rt.setValue(U,"viewMatrix",A.matrixWorldInverse);const Bt=rt.map.cameraPosition;Bt!==void 0&&Bt.setValue(U,wn.setFromMatrixPosition(A.matrixWorld)),At.logarithmicDepthBuffer&&rt.setValue(U,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&rt.setValue(U,"isOrthographic",A.isOrthographicCamera===!0),j!==A&&(j=A,Si=!0,Yi=!0)}if(Ee.needsLights&&(jt.state.sunShadowMap.length>0&&rt.setValue(U,"sunShadowMap",jt.state.sunShadowMap,Ue),jt.state.directionalShadowMap.length>0&&rt.setValue(U,"directionalShadowMap",jt.state.directionalShadowMap,Ue),jt.state.spotShadowMap.length>0&&rt.setValue(U,"spotShadowMap",jt.state.spotShadowMap,Ue),jt.state.pointShadowMap.length>0&&rt.setValue(U,"pointShadowMap",jt.state.pointShadowMap,Ue)),V.isSkinnedMesh){rt.setOptional(U,V,"bindMatrix"),rt.setOptional(U,V,"bindMatrixInverse");const Mt=V.skeleton;Mt&&(Mt.boneTexture===null&&Mt.computeBoneTexture(),rt.setValue(U,"boneTexture",Mt.boneTexture,Ue))}V.isBatchedMesh&&(rt.setOptional(U,V,"batchingTexture"),rt.setValue(U,"batchingTexture",V._matricesTexture,Ue),rt.setOptional(U,V,"batchingIdTexture"),rt.setValue(U,"batchingIdTexture",V._indirectTexture,Ue),rt.setOptional(U,V,"batchingColorTexture"),V._colorsTexture!==null&&rt.setValue(U,"batchingColorTexture",V._colorsTexture,Ue));const Cn=W.morphAttributes;if((Cn.position!==void 0||Cn.normal!==void 0||Cn.color!==void 0)&&L.update(V,W,Qt),(Si||Ee.receiveShadow!==V.receiveShadow)&&(Ee.receiveShadow=V.receiveShadow,rt.setValue(U,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&D.environment!==null&&(Gt.envMapIntensity.value=D.environmentIntensity),Gt.dfgLUT!==void 0&&(Gt.dfgLUT.value=x2()),Si){if(rt.setValue(U,"toneMappingExposure",w.toneMappingExposure),Ee.needsLights&&Xd(Gt,Yi),ce&&H.fog===!0&&re.refreshFogUniforms(Gt,ce),re.refreshMaterialUniforms(Gt,H,_e,Fe,S.state.transmissionRenderTarget[A.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const Mt=b;let Bt=0;for(const Hn of S.state.lightProbeGridArray)Hn.texture!==null&&(Mt.textures[Bt]=Hn.texture,Mt.min[Bt]=Hn.boundingBox.min,Mt.max[Bt]=Hn.boundingBox.max,Mt.resolution[Bt]=Hn.resolution,Mt.intensity[Bt]=Hn.intensity,Bt++);for(const Hn in Mt)Mt[Hn].length=Bt;Gt.probesSH.value=Mt.textures,Gt.probesMin.value=Mt.min,Gt.probesMax.value=Mt.max,Gt.probesResolution.value=Mt.resolution,Gt.probesIntensity.value=Mt.intensity}ba.upload(U,Fc(Ee),Gt,Ue)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ba.upload(U,Fc(Ee),Gt,Ue),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&rt.setValue(U,"center",V.center),rt.setValue(U,"modelViewMatrix",V.modelViewMatrix),rt.setValue(U,"normalMatrix",V.normalMatrix),rt.setValue(U,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const Mt=H.uniformsGroups;for(let Bt=0,Hn=Mt.length;Bt<Hn;Bt++){const Dc=Mt[Bt];fe.update(Dc,Qt),fe.bind(Dc,Qt)}}return Qt}function Xd(A,D){A.ambientLightColor.needsUpdate=D,A.sunLights.needsUpdate=D,A.sunLightShadows.needsUpdate=D,A.directionalLights.needsUpdate=D,A.directionalLightShadows.needsUpdate=D,A.pointLights.needsUpdate=D,A.pointLightShadows.needsUpdate=D,A.spotLights.needsUpdate=D,A.spotLightShadows.needsUpdate=D,A.rectAreaLights.needsUpdate=D,A.hemisphereLights.needsUpdate=D}function qd(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(A,D,W){const H=De.get(A);H.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),De.get(A.texture).__webglTexture=D,De.get(A.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:W,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,D){const W=De.get(A);W.__webglFramebuffer=D,W.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(A,D=0,W=0){J=A,K=D,B=W;let H=null,V=!1,ce=!1;if(A){const he=De.get(A);if(he.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(U.FRAMEBUFFER,he.__webglFramebuffer),ge.copy(A.viewport),Se.copy(A.scissor),Ke=A.scissorTest,oe.viewport(ge),oe.scissor(Se),oe.setScissorTest(Ke),X=-1;return}else if(he.__webglFramebuffer===void 0)Ue.setupRenderTarget(A);else if(he.__hasExternalTextures)Ue.rebindTextures(A,De.get(A.texture).__webglTexture,De.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Ne=A.depthTexture;if(he.__boundDepthTexture!==Ne){if(Ne!==null&&De.has(Ne)&&(A.width!==Ne.image.width||A.height!==Ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(A)}}const Me=A.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(ce=!0);const Re=De.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Re[D])?H=Re[D][W]:H=Re[D],V=!0):A.samples>0&&Ue.useMultisampledRTT(A)===!1?H=De.get(A).__webglMultisampledFramebuffer:Array.isArray(Re)?H=Re[W]:H=Re,ge.copy(A.viewport),Se.copy(A.scissor),Ke=A.scissorTest}else ge.copy(Pe).multiplyScalar(_e).round(),Se.copy(lt).multiplyScalar(_e).round(),Ke=bt;if(W!==0&&(H=P),oe.bindFramebuffer(U.FRAMEBUFFER,H)&&oe.drawBuffers(A,H),oe.viewport(ge),oe.scissor(Se),oe.setScissorTest(Ke),V){const he=De.get(A.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+D,he.__webglTexture,W)}else if(ce){const he=D;for(let Me=0;Me<A.textures.length;Me++){const Re=De.get(A.textures[Me]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Me,Re.__webglTexture,W,he)}}else if(A!==null&&W!==0){const he=De.get(A.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,he.__webglTexture,W)}X=-1};function Pc(A){const D=De.get(A);return(D.__readFormat!==A.format||D.__readType!==A.type)&&(D.__readFormat=A.format,D.__readType=A.type,D.__formatReadable=At.textureFormatReadable(A.format),D.__typeReadable=At.textureTypeReadable(A.type)),D}this.readRenderTargetPixels=function(A,D,W,H,V,ce,ye,he=0){if(!(A&&A.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=De.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ye!==void 0&&(Me=Me[ye]),Array.isArray(Me)&&(Me=Me[0]),Me){const Re=oe.getBoundFramebuffer(U.READ_FRAMEBUFFER);oe.bindFramebuffer(U.READ_FRAMEBUFFER,Me);try{const Ne=A.textures[he],je=Ne.format,Ae=Ne.type;A.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+he);const $e=Pc(Ne);if($e.__formatReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if($e.__typeReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=A.width-H&&W>=0&&W<=A.height-V&&U.readPixels(D,W,H,V,se.convert(je),se.convert(Ae),ce)}finally{oe.bindFramebuffer(U.READ_FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(A,D,W,H,V,ce,ye,he=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=De.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ye!==void 0&&(Me=Me[ye]),Array.isArray(Me)&&(Me=Me[0]),Me)if(D>=0&&D<=A.width-H&&W>=0&&W<=A.height-V){const Re=oe.getBoundFramebuffer(U.READ_FRAMEBUFFER);oe.bindFramebuffer(U.READ_FRAMEBUFFER,Me);const Ne=A.textures[he],je=Ne.format,Ae=Ne.type;A.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+he);const $e=Pc(Ne);if($e.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if($e.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ct=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Ct),U.bufferData(U.PIXEL_PACK_BUFFER,ce.byteLength,U.STREAM_READ),U.readPixels(D,W,H,V,se.convert(je),se.convert(Ae),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(U.READ_FRAMEBUFFER,Re);const _t=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Bp(U,_t,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Ct),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ce),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(Ct),U.deleteSync(_t),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,D=null,W=0){const H=Math.pow(2,-W),V=Math.floor(A.image.width*H),ce=Math.floor(A.image.height*H),ye=D!==null?D.x:0,he=D!==null?D.y:0;Ue.setTexture2D(A,0),oe.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,ye,he,V,ce),oe.unbindTexture()},this.copyTextureToTexture=function(A,D,W=null,H=null,V=0,ce=0){let ye,he,Me,Re,Ne,je,Ae,$e,Ct;const _t=A.isCompressedTexture?A.mipmaps[ce]:A.image;if(W!==null)ye=W.max.x-W.min.x,he=W.max.y-W.min.y,Me=W.isBox3?W.max.z-W.min.z:1,Re=W.min.x,Ne=W.min.y,je=W.isBox3?W.min.z:0;else{const rt=Math.pow(2,-V);ye=Math.floor(A.width*rt),he=Math.floor(A.height*rt),A.isDataArrayTexture?Me=_t.depth:A.isData3DTexture?Me=Math.floor(_t.depth*rt):Me=1,Re=0,Ne=0,je=0}H!==null?(Ae=H.x,$e=H.y,Ct=H.z):(Ae=0,$e=0,Ct=0);const mt=se.convert(D.format),Zt=se.convert(D.type);let Ee;D.isData3DTexture?(Ue.setTexture3D(D,0),Ee=U.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Ue.setTexture2DArray(D,0),Ee=U.TEXTURE_2D_ARRAY):(Ue.setTexture2D(D,0),Ee=U.TEXTURE_2D),oe.activeTexture(U.TEXTURE0),oe.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,D.flipY),oe.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),oe.pixelStorei(U.UNPACK_ALIGNMENT,D.unpackAlignment);const jt=oe.getParameter(U.UNPACK_ROW_LENGTH),at=oe.getParameter(U.UNPACK_IMAGE_HEIGHT),qi=oe.getParameter(U.UNPACK_SKIP_PIXELS),Qt=oe.getParameter(U.UNPACK_SKIP_ROWS),Dr=oe.getParameter(U.UNPACK_SKIP_IMAGES);oe.pixelStorei(U.UNPACK_ROW_LENGTH,_t.width),oe.pixelStorei(U.UNPACK_IMAGE_HEIGHT,_t.height),oe.pixelStorei(U.UNPACK_SKIP_PIXELS,Re),oe.pixelStorei(U.UNPACK_SKIP_ROWS,Ne),oe.pixelStorei(U.UNPACK_SKIP_IMAGES,je);const Si=A.isDataArrayTexture||A.isData3DTexture,Yi=D.isDataArrayTexture||D.isData3DTexture;if(A.isDepthTexture){const rt=De.get(A),Gt=De.get(D),Cn=De.get(rt.__renderTarget),Mt=De.get(Gt.__renderTarget);oe.bindFramebuffer(U.READ_FRAMEBUFFER,Cn.__webglFramebuffer),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let Bt=0;Bt<Me;Bt++)Si&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,De.get(A).__webglTexture,V,je+Bt),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,De.get(D).__webglTexture,ce,Ct+Bt)),U.blitFramebuffer(Re,Ne,Re+ye,Ne+he,Ae,$e,Ae+ye,$e+he,U.DEPTH_BUFFER_BIT,U.NEAREST);oe.bindFramebuffer(U.READ_FRAMEBUFFER,null),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(V!==0||A.isRenderTargetTexture||De.has(A)){const rt=De.get(A),Gt=De.get(D);oe.bindFramebuffer(U.READ_FRAMEBUFFER,O),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,k);for(let Cn=0;Cn<Me;Cn++)Si?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,rt.__webglTexture,V,je+Cn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,rt.__webglTexture,V),Yi?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Gt.__webglTexture,ce,Ct+Cn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Gt.__webglTexture,ce),V!==0?U.blitFramebuffer(Re,Ne,Re+ye,Ne+he,Ae,$e,Ae+ye,$e+he,U.COLOR_BUFFER_BIT,U.NEAREST):Yi?U.copyTexSubImage3D(Ee,ce,Ae,$e,Ct+Cn,Re,Ne,ye,he):U.copyTexSubImage2D(Ee,ce,Ae,$e,Re,Ne,ye,he);oe.bindFramebuffer(U.READ_FRAMEBUFFER,null),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Yi?A.isDataTexture||A.isData3DTexture?U.texSubImage3D(Ee,ce,Ae,$e,Ct,ye,he,Me,mt,Zt,_t.data):D.isCompressedArrayTexture?U.compressedTexSubImage3D(Ee,ce,Ae,$e,Ct,_t.width,_t.height,Me,mt,_t.data):U.texSubImage3D(Ee,ce,Ae,$e,Ct,ye,he,Me,mt,Zt,_t):A.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,ce,Ae,$e,ye,he,mt,Zt,_t.data):A.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,ce,Ae,$e,_t.width,_t.height,mt,_t.data):U.texSubImage2D(U.TEXTURE_2D,ce,Ae,$e,ye,he,mt,Zt,_t);oe.pixelStorei(U.UNPACK_ROW_LENGTH,jt),oe.pixelStorei(U.UNPACK_IMAGE_HEIGHT,at),oe.pixelStorei(U.UNPACK_SKIP_PIXELS,qi),oe.pixelStorei(U.UNPACK_SKIP_ROWS,Qt),oe.pixelStorei(U.UNPACK_SKIP_IMAGES,Dr),ce===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&U.generateMipmap(Ee),oe.unbindTexture()},this.initRenderTarget=function(A){De.get(A).__webglFramebuffer===void 0&&Ue.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ue.setTextureCube(A,0):A.isData3DTexture?Ue.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ue.setTexture2DArray(A,0):Ue.setTexture2D(A,0),oe.unbindTexture()},this.resetState=function(){K=0,B=0,J=null,oe.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}}const ai=Math.PI/180,Os=2*Math.PI,y2=22,sn=3676711,ct=16774102,dn=16757538,ca=360,Kh=160,$h=.055,E2=new ze(2.15,1.95,1.48),Nl={red:new ze(Ze.red.main),green:new ze(Ze.green.main),blue:new ze(Ze.blue.main),amber:new ze(Ze.amber.main),purple:new ze(Ze.purple.main),cocoa:new ze(Ze.cocoa.main)};for(const n of Object.values(Nl))n.convertLinearToSRGB();function A2(){return new Hi({lights:!0,uniforms:rd.clone(me.lights),vertexShader:`
      struct DirectionalLight { vec3 direction; vec3 color; };
      struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; };
      uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
      uniform HemisphereLight hemisphereLights[NUM_HEMI_LIGHTS];
      varying vec3 tint;
      varying vec3 n;
      varying vec3 local;
      void main() {
        vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * p;
        n = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        local = position;
        HemisphereLight sky = hemisphereLights[0];
        float up = dot(n, sky.direction);
        vec3 light = mix(sky.groundColor, sky.skyColor, .5 + .5 * up) * .37;
        for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
          DirectionalLight lamp = directionalLights[i];
          light += lamp.color * max(dot(lamp.direction, n), 0.) * .49;
        }
        tint = instanceColor * (light + vec3(.165, .23, .31));
        tint += max(up, 0.) * vec3(.115, .102, .115);
      }`,fragmentShader:`
      varying vec3 tint;
      varying vec3 n;
      varying vec3 local;
      void main() {
        // Face normals have unit length, the interpolated chamfer normals
        // are shorter. A narrow highlight tracks the upper lip as it spins.
        float normalLengthSq = dot(n, n);
        float edge = clamp(2. * (1. - normalLengthSq), 0., 1.);
        if (normalLengthSq > .999) {
          // The largest component is the face plane. The second largest
          // approaches the rim even on a cube without chamfer triangles.
          vec3 a = abs(local);
          float m1 = max(a.x, max(a.y, a.z));
          float m2 = a.x + a.y + a.z - m1 - min(a.x, min(a.y, a.z));
          float bevel = smoothstep(.35, .455, m2);
          edge = max(edge, bevel * .85);
        }
        // Flat vertical faces need the upward glint of the missing top bevel.
        float gleam = max(smoothstep(-.12, .32, n.y), .75 * smoothstep(.37, .47, local.y)) * edge;
        float sheen = smoothstep(.13, .38, local.y) * .13;
        // A tiny catchlight on each vertical face keeps the chocolate trim
        // legible from the sides and back, without washing out its dark center.
        float u = abs(local.z) > abs(local.x) ? local.x * sign(local.z) : -local.z * sign(local.x);
        vec2 spot = vec2(u + .22, local.y - .263);
        sheen += .2 * (1. - smoothstep(.001, .01, dot(spot * vec2(.7, 1.45), spot)));
        vec3 rgb = tint * (.94 + .23 * local.y - .15 * edge);
        rgb = mix(rgb, vec3(1., .99, .92), .59 * gleam + sheen);
        gl_FragColor = vec4(rgb, 1.);
      }`})}function T2(){const n=[],e=[],t=[],i=new G,s=new G;function r(l,c,h){i.subVectors(n[c],n[l]),s.subVectors(n[h],n[l]),i.cross(s).dot(n[l])>0?t.push(l,c,h):t.push(l,h,c)}function a(l,c,h,d){r(l,c,h),r(h,c,d)}for(let l=0;l<8;l++){const c=new G(l&1?1:-1,l&2?1:-1,l&4?1:-1);for(let h=0;h<3;h++){const d=new G().setComponent(h,c.getComponent(h));n.push(c.clone().multiplyScalar(.37).addScaledVector(d,.095)),e.push(d.x,d.y,d.z)}r(l*3,l*3+1,l*3+2)}for(let l=0;l<3;l++){const c=(l+1)%3,h=(l+2)%3;for(let d=0;d<8;d++){if(!(d&1<<l)){const p=d|1<<l;a(d*3+c,d*3+h,p*3+c,p*3+h)}if(!(d&(1<<c|1<<h))){const p=d*3+l,m=p+3*(1<<c),g=3*(1<<h);a(p,m,p+g,m+g)}}}const o=new Tn;return o.setAttribute("position",new wt(n.flatMap(l=>l.toArray()),3)),o.setAttribute("normal",new wt(e,3)),o.setIndex(t),o}function Jh(n){const e=document.createElement("canvas");e.width=e.height=n?128:512;const t=e.getContext("2d");t.scale(e.width/512,e.height/512),t.translate(256,256);const i=t.createRadialGradient(0,0,0,0,0,256);if(n)i.addColorStop(0,"#75331599"),i.addColorStop(.77,"#A1502180"),i.addColorStop(1,"#AF672700");else{t.fillStyle="#FFCB87",t.fillRect(-256,-256,512,512);for(let r=0;r<54;r++){const a=-253+9.5*r;t.lineWidth=r%6?1.8:3,t.strokeStyle=r%3?"#BE672437":"#FFF2B68C",t.beginPath(),t.moveTo(-256,a),t.bezierCurveTo(-80,a+12*Math.sin(r*.8),57,a-9,256,a),t.stroke(),r%5===0&&(t.beginPath(),t.ellipse(Math.sin(r)*156,a+4,23,2.8,0,0,Os),t.stroke())}for(const[r,a,o]of[[245,22,"#DF8B46"],[245,16,"#FFDB91"],[237,4,"#FFF3C5"],[230,4,"#B96A36"],[221,3,"#FFF6C8"],[199,2,"#D79154"]])t.beginPath(),t.arc(0,0,r,0,Os),t.strokeStyle=o,t.lineWidth=a,t.stroke();for(let r=0;r<36;r++)t.rotate(Os/36),t.fillStyle=r%3?"#D18748":"#FFF1C3",t.fillRect(-2,205,4,r%3?7:12);i.addColorStop(0,"#7A34179C"),i.addColorStop(.54,"#84360D60"),i.addColorStop(.83,"#A5541800")}t.fillStyle=i,t.fillRect(-256,-256,512,512);const s=new p0(e);return s.colorSpace=fn,s}function w2(){const n=new ns,e=new sc(1,48).rotateX(-Math.PI/2);n.add(new nn(e,new Ds({map:Jh(!1)})));function t(l,c,h,d,p){const m=new nn(new rc(l,c,d,48,1,!0),new ad({color:p,roughness:.62}));m.position.y=h-d/2,n.add(m)}t(1,1.005,0,.035,16760179),t(1.005,.995,-.035,.072,14515e3),t(.995,.96,-.107,.032,10768935);const i=new ns,s=new nn(e,new Ds({map:Jh(!0),transparent:!0,depthWrite:!1}));s.position.set(-.025,-.14,-.015),s.scale.setScalar(1.1),i.add(n,s);function r(l,c,h,d){const p=new nn(new ac(l,c,36,1,-142*ai,104*ai),new Ds({color:h}));return p.rotation.x=-Math.PI/2,p.position.y=d,i.add(p),p}r(.887,1.024,16158999,.006),r(.9,1.012,16766262,.01);const a=r(.927,.99,16776928,.014);a.material.transparent=!0;const o=new Er(1,12,8);for(const l of[-52,0,52]){const c=new nn(o,new Ds({color:16776939}));c.position.set(.96*Math.sin(l*ai),.021,.96*Math.cos(l*ai)),c.scale.set(.037,.033,.037),i.add(c)}return{base:i,wood:n,light:a}}function Oo(n,e,t){const i=new ed(n,e,t);return i.frustumCulled=!1,i.instanceMatrix.setUsage($c),i.setColorAt(0,new ze),i.instanceColor.setUsage($c),i.count=0,i}function Na(n,e){n.clearUpdateRanges(),e&&(n.addUpdateRange(0,e*n.itemSize),n.needsUpdate=!0)}function jh(n,e){n.count=e,Na(n.instanceMatrix,e),Na(n.instanceColor,e)}class R2{constructor(){N(this,"position",new G);N(this,"velocity",new G);N(this,"spin",new G);N(this,"tint",new ze);N(this,"age",0);N(this,"life",0);N(this,"size",0)}}function ya(n){n(0,-.08,.48,.23,.186,.09,sn),n(0,-.157,.55,.139,.086,.04,16737671)}function Ea(n,e){for(let t=0;t<5;t++){const i=t*Os/5;n(-.21*Math.sin(i),.21*Math.cos(i),e*.48,.132,.227,.092,16756672,i)}n(0,0,e*.55,.154,.154,.095,dn)}function en(n,e,t){n(0,0,e*.47,.4,.4,.12,dn),n(0,0,e*.53,.3,.3,.15,t),n(-.09,.1,e*.66,.099,.066,.036,ct,.65)}function C2(n,e,t,i){const{gx:s,gy:r,gz:a}=e,o=Math.abs(s),l=Math.abs(a),c=Math.sign(a);switch(n){case"cupcake":case"sundae":case"icecream":case"cake":case"castlecake":{const h=n==="cupcake"?5:n==="sundae"?6:n==="icecream"?9:3;!s&&(n==="cupcake"&&r===3&&a===3||n==="sundae"&&r===5&&a===4||n==="icecream"&&r===8&&a===3)&&ya(t),i&&r===h&&o<=3&&!e.accent&&(h===3?t(0,-.27,c*.47,.36,.14,.11,ct):(t(0,.27,c*.47,.4,.145,.078,ct),t(.15*c,.13,c*.48,.125,o%2?.16:.26,.076,ct))),n==="castlecake"&&r===7&&o===3&&(a===4||a===-3)&&t(0,.53,0,.27,.32,.27,dn),n==="icecream"&&r===3&&l===1&&(t(0,0,c*.47,.056,.47,.034,16768392,.79),t(0,0,c*.47,.056,.47,.034,16768392,-.79));break}case"lighthouse":r===12&&l===2&&t(0,0,c*.47,.29,.4,.1,16771972);break;case"submarine":r===5&&l===4&&(!s||o===4)&&en(t,c,1476540);break;case"anchor":!s&&r===6&&a===3&&en(t,1,sn);break;case"balloon":!s&&r===2&&a===2&&Ea(t,1);break;case"tent":r===5&&i&&o<=4&&t(0,0,c*.47,.19,.19,.12,16771972);break;case"rollercoaster":a===2&&(r===17&&(s===-2||!s)||r===9&&(o===5||o===7))&&en(t,1,1481416);break;case"candyhouse":r===3&&o===3&&l===4&&en(t,c,2202062),r===2&&s===1&&a===4&&t(-.2,0,.49,.16,.16,.12,dn);break;case"satellite":!s&&r===5&&l===4&&en(t,c,9037567);break;case"pagoda":i&&(r===7&&o===2||r===12&&o===1)&&t(0,0,c*.47,.25,.42,.1,16767850);break;case"knight":r===11&&o===1&&a===4&&t(0,0,.48,.12,.38,.09,7402751);break;case"airship":r===2&&l===2&&(!s||o===2)&&en(t,c,1464206);break;case"crown":r===3&&i&&(!s||o===3||o===5)&&en(t,c,s?2146550:16724584);break;case"sailboat":case"pirateship":r===3&&l===3&&(!s||o===3||o===5)&&en(t,c,1464206);break;case"ferriswheel":r===12&&!s&&(a===3||a===-2)?en(t,c,16464218):a===3&&r===1&&o<=3?en(t,1,16772489):i&&a>=2&&(o<=1&&(r===4||r===20)||o>=3&&o<=6&&(r===7||r===17)||r===12&&o>=6&&o!==7)&&en(t,1,2326444);break;case"starstation":r===9&&s%2===0&&a%2===0&&o+l>=8&&t(0,.46,0,.26,.13,.26,16770920),r===7&&!s&&(a===8||a===-9)&&en(t,c,2403307);break;case"mechadragon":!s&&r===7&&a===8&&en(t,1,2542570),o===3&&r===19&&t(0,.43,0,.31,.37,.31,dn),i&&(o===5&&r===9||o===8&&r===12||o===10&&r===14)&&t(0,0,c*.47,.24,.24,.11,dn),r===12&&o===1&&a===8&&t(0,-.3,.49,.16,.27,.1,ct);break;case"corgi":s===0&&r===7&&a===3&&(t(0,0,.49,.347,.36,.1,ct),t(0,0,.54,.244,.279,.15,15281236),t(-.067,.095,.68,.077,.055,.036,16777215)),r===7&&o===2&&a===3&&t(0,-.24,.48,.27,.098,.074,ct,Math.sign(s)*.19);break;case"pineapple":case"mushroom":r===2&&!s&&a===(n==="pineapple"?4:5)&&(t(0,0,.47,.374,.425,.081,10438441),t(0,0,.534,.289,.352,.061,16363334),t(.17,-.06,.599,.072,.072,.04,ct)),n==="mushroom"&&r===9&&o===3&&a===-4&&t(0,0,-.47,.32,.32,.1,ct),n==="pineapple"&&i&&r===4&&o===1&&t(0,0,c*.48,.065,.335,.039,ct,s*.7);break;case"penguin":r===11&&!s&&a===1&&t(0,.51,0,.32,.32,.32,ct),(r===3||r===5)&&!s&&a===5&&t(0,0,.49,.14,.14,.07,sn),e.part==="ear"&&r===10&&a===1&&t(0,0,.47,.32,.34,.1,16761274);break;case"teapot":a===-3&&r===5&&!s&&Ea(t,-1),s===-9&&r===7&&!a&&t(0,.47,0,.29,.04,.4,sn);break;case"duck":r===0&&o===3&&(a===-3||a===4)&&(t(0,.15,c*.49,.29,.29,.29,13302527),t(.23,.26,c*.61,.147,.143,.15,ct));break;case"owl":if(r===13&&o===4&&t(0,0,.48,.136,.357,.073,16764326,-.55*Math.sign(s)),i&&r===3&&o<2)for(const h of[-1,1])t(.15*h,0,c*.47,.089,.24,.053,ct,-.85*h);break;case"boba":r===6&&s===0&&a===4&&ya(t),i&&(r===0||r===2||r===3)&&o<=3&&(t(0,0,c*.48,.308,.31,.142,4661563),t(-.09,.105,c*.6,.076,.066,.038,16768456)),r===20&&t(0,.47,0,.3,.034,.3,sn);break;case"fox":if(r===9&&!s&&a===4&&t(0,0,.49,.17,.36,.09,ct),r===5&&!s&&a===4){for(const h of[-1,1])t(h*.29,0,.5,.245,.29,.093,11953151,h*.46);t(0,0,.61,.138,.145,.1,dn)}break;case"cactus":if(o===6&&r===(s<0?12:15)&&a===2&&Ea(t,1),r===11&&!s&&a===3&&ya(t),o===6&&l===1&&i&&r%2===0)for(const h of[-1,1])t(.1*h,0,c*.48,.057,.218,.04,ct,-.49*h);break;case"train":case"clowncar":l===4&&(n==="train"?r===1&&(s===-7||s===-1||s===6):r===2&&o===6)&&en(t,c,sn);break;case"carousel":if(r===8&&i&&o<=3&&(t(0,-.25,c*.48,.34,.178,.086,ct),t(0,.15,c*.48,.113,.113,.094,16773523)),r===4&&o===3&&(a===3||a===-4)){t(0,-.04,c*.5,.42,.212,.128,ct),t(c*.275,.159,c*.5,.155,.275,.125,ct,-c*.28),t(c*.34,.253,c*.52,.212,.12,.12,ct),t(c*.33,.295,c*.64,.05,.05,.037,sn);for(const h of[-1,1])t(h*.23,-.26,c*.496,.072,.19,.07,ct,h*.35)}break;case"dino":r===11&&o===1&&a===8&&t(0,-.3,.49,.128,.204,.07,ct),(r===2||r===3)&&o===4&&!a&&t(.48*Math.sign(s),0,0,.08,.24,.27,11922786);break;case"rocket":r===11&&a===-3&&!s&&en(t,-1,2196684),r===4&&o===6&&l===1&&t(0,0,c*.47,.29,.128,.06,ct,-Math.sign(s)*.65),r===21&&!s&&a===1&&t(0,.48,0,.216,.29,.216,16726347);break;case"castle":r===7&&o===4&&l===5&&(t(0,0,c*.48,.234,.39,.067,sn),t(0,0,c*.529,.166,.306,.053,16770937)),r===7&&o===5&&l===4&&t(Math.sign(s)*.48,0,0,.057,.313,.166,dn),r===1&&a===4&&o===1&&t(0,0,.49,.14,.14,.087,dn),r===13&&o===4&&l===4&&t(0,.482,0,.197,.255,.197,dn);break;case"luckycat":if(r===16&&a===8&&s===-5){t(0,-.123,.48,.25,.19,.087,16548243);for(const h of[-1,1])t(h*.165,.19,.479,.095,.127,.07,16749209,-h*.34)}if(r===11&&o===2&&a===3)for(const h of[-1,1])t(0,h*.12,.48,.325,.047,.04,sn,h*s*.13);break}}class F2{constructor(){N(this,"canvas",document.getElementById("voxel-3d-canvas"));N(this,"scene",new n0);N(this,"camera",new Nn(25,1,.1,120));N(this,"table",w2());N(this,"sculpture",new ns);N(this,"candy",A2());N(this,"cube",T2());N(this,"plainCube",new Zs(.93,.93,.93));N(this,"sphere",new Er(1,12,8));N(this,"smallSphere",new Er(1,8,6));N(this,"blocks",Oo(this.cube,this.candy,es));N(this,"debris",Oo(this.cube,this.candy,ca));N(this,"caps",Oo(this.sphere,new ad({roughness:.3,metalness:.04}),Kh));N(this,"ornaments",Array.from({length:Kh},()=>({host:0,matrix:new pt,color:new ze})));N(this,"ornamentCount",0);N(this,"profile",[]);N(this,"pool",Array.from({length:ca},()=>new R2));N(this,"matrix",new pt);N(this,"rotation",new ds);N(this,"angles",new Mi);N(this,"vector",new G);N(this,"scale",new G);N(this,"tint",new ze);N(this,"index",new Map);N(this,"flashUntil",new Float64Array(es));N(this,"flashEnd",0);N(this,"clock",0);N(this,"visibleVoxelIdx",new Uint16Array(es));N(this,"lastLitAngle",NaN);N(this,"masks",new Uint8Array(es));N(this,"fallbackDepth",new Float32Array(es));N(this,"fallbackOrder",new Uint16Array(es));N(this,"renderer");N(this,"lost",!1);N(this,"disposed",!1);N(this,"grid");N(this,"next",0);N(this,"remaining",-1);N(this,"pitch",24*ai);N(this,"pitchTarget",this.pitch);N(this,"radius",0);N(this,"portraitDial",!1);N(this,"floor",0);N(this,"impulse",0);N(this,"frameDirty",!0);N(this,"frameWidth",0);N(this,"frameHeight",0);N(this,"frameFooter",0);N(this,"softwareRenderer");N(this,"lowPower",!1);N(this,"slowTime",0);N(this,"onLost",e=>{e.preventDefault(),this.lost=!0});N(this,"onRestored",()=>{this.lost=!1,this.remaining=-1,this.frameDirty=!0});const e=new x0(16775920,15978408,1.15),t=new wh(16775403,1.25);t.position.set(6,12,10);const i=new wh(14677247,.45);i.position.set(-8,6,-6),this.scene.add(e,t,i,this.table.base,this.sculpture,this.debris),this.sculpture.add(this.blocks,this.caps);const s={alpha:!0,antialias:!0,preserveDrawingBuffer:!1,desynchronized:!0};let r=!1;try{const a=this.canvas.getContext("webgl2",s);if(a){this.renderer=new b2({canvas:this.canvas,context:a,...s});const o=a.getExtension("WEBGL_debug_renderer_info"),l=o?a.getParameter(o.UNMASKED_RENDERER_WEBGL):"";r=/swiftshader|llvmpipe|software|mesa offscreen/i.test(a.getParameter(a.RENDERER)+" "+l)}}catch{}this.softwareRenderer=r,this.canvas.addEventListener("webglcontextlost",this.onLost),this.canvas.addEventListener("webglcontextrestored",this.onRestored)}isWebGLActive(){return!!this.renderer&&!this.lost}dispose(){if(this.disposed)return;this.disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onRestored);const e=new Set([this.cube,this.plainCube,this.sphere,this.smallSphere]);this.scene.traverse(t=>{t instanceof nn&&(t instanceof ed&&t.dispose(),e.add(t.geometry),t.material instanceof Ds&&t.material.map?.dispose(),t!==this.debris&&t.material.dispose())});for(const t of e)t.dispose();this.scene.clear(),this.renderer?.dispose(),this.renderer=void 0,this.index.clear(),this.profile.length=0}include(e,t){const i=this.profile;for(let s=0;s<i.length;s+=2)if(i[s]===e){i[s+1]=Math.max(i[s+1],t);return}i.push(e,t)}reset(e,t){this.grid=new Hl(e.golemVoxels,e.bounds3d),this.index.clear(),this.profile.length=0,this.ornamentCount=0;let i=0,s=0;const r=e.bounds3d.maxY-e.bounds3d.minY+1;this.floor=e.bounds3d.minY-.465;for(let o=0;o<e.golemVoxels.length;o++){const l=e.golemVoxels[o];this.index.set(l.id,{voxelIndex:o,voxel:l,target:{x:0,y:0}});const c=this.extent(l);l.gy===e.bounds3d.minY&&(i=Math.max(i,c)),s=Math.max(s,c),this.include(l.gy+.5,c),this.include(l.gy-.5,c),this.decorate(e,l,o)}this.portraitDial=t,this.radius=Math.max(i*1.1,s*.8,Math.min(s*1.08,r*.48)),this.include(this.floor+.055*this.radius,this.radius*1.03),this.include(this.floor-.14*this.radius,this.radius*1.13),this.table.base.scale.setScalar(this.radius),this.table.base.position.y=this.floor,this.sculpture.position.set(0,this.floor,0),this.flashUntil.fill(0),this.clock=this.flashEnd=0;const a=e.sculptureTheme==="train"||e.sculptureTheme==="castle";this.pitchTarget=this.pitch=(a?25:19)*ai,this.impulse=this.next=0,this.remaining=-1,this.lastLitAngle=NaN,this.blocks.count=0,this.debris.count=0;for(const o of this.pool)o.life=0;this.frameDirty=!0}resize(e){const t=Math.min(window.devicePixelRatio||1,1.5),i=this.softwareRenderer||this.lowPower;this.blocks.geometry=this.debris.geometry=i?this.plainCube:this.cube,this.caps.geometry=i?this.smallSphere:this.sphere;const s=i?Math.min(t,1,Math.max(.6,650/Math.max(e.w,e.h))):t,r=Math.max(1,Math.round(e.w*s)),a=Math.max(1,Math.round(e.h*s));(this.canvas.width!==r||this.canvas.height!==a)&&this.renderer?.setSize(r,a,!1)}extent(e){return Math.hypot(Math.abs(e.gx-this.grid.cx)+.5,Math.abs(e.gz-this.grid.cz)+.5)}adjustPitch(e){this.pitchTarget=Math.max(15*ai,Math.min(38*ai,this.pitchTarget+e))}frame(e,t,i){const s=e.bounds3d.maxY-e.bounds3d.minY+1,r=this.floor+s/2,a=Math.max(s*3.5,this.radius*6),o=Math.sin(this.pitch),l=Math.cos(this.pitch);let c=0,h=-1/0,d=1/0,p=-1/0;for(let b=0;b<this.profile.length;b+=2){const T=this.profile[b],S=this.profile[b+1],_=T-r,y=a-o*_,R=y-l*S,w=y+l*S,F=(l*_-o*S)/R,I=(l*_+o*S)/w,P=S/Math.sqrt(R*w);p=Math.max(p,(F+I)/2+Math.hypot(P,(F-I)/2)),c=Math.max(c,P),h=Math.max(h,F,I),d=Math.min(d,F,I)}const m=t.h-i;let g=Math.min(t.w*.474/c,m*.968/(h-d));const v=!this.portraitDial&&t.x>0&&t.x<t.w,u=v||this.portraitDial?44:Math.min(58,t.h*.18),f=v?t.h*.135-t.x/2:this.portraitDial?u+6:u*1.63,M=(t.w+m)/2-f-Math.SQRT2*(u/2+y2);M>0&&(g=Math.min(g,M/(p-(h+d)/2)));const x=this.camera;x.position.set(0,r+o*a,l*a),x.lookAt(0,r,0),x.aspect=t.w/t.h,x.fov=2*Math.atan(t.h/(2*g))/ai,x.updateProjectionMatrix(),x.projectionMatrix.elements[9]=((h+d)*g-i)/t.h,x.projectionMatrixInverse.copy(x.projectionMatrix).invert(),x.updateMatrixWorld(),this.frameWidth=t.w,this.frameHeight=t.h,this.frameFooter=i,this.frameDirty=!1}world(e,t,i){return this.vector.set(e-this.grid.cx,t-this.floor,i-this.grid.cz).applyMatrix4(this.sculpture.matrixWorld)}projectVoxelToScreen(e,t,i,s,r={x:0,y:0}){const a=this.world(e,t,i).project(this.camera);return r.x=s.x+(1+a.x)*s.w/2,r.y=s.y+(1-a.y)*s.h/2,r}projectById(e,t){const{voxel:i,target:s}=this.index.get(e);return this.projectVoxelToScreen(i.gx,i.gy,i.gz,t,s)}decorate(e,t,i){if(t.depthFromSurface)return;const s=this.grid.neighbors[i*6+4],r=t.accent&&s>=0&&this.grid.neighbors[s*6]>=0?.15:0,a=(c,h,d,p,m,g,v,u=0)=>{const f=this.ornaments[this.ornamentCount++];f.host=i,h-=r,this.vector.set(t.gx-this.grid.cx+c,t.gy-this.floor+h,t.gz-this.grid.cz+d),this.rotation.setFromEuler(this.angles.set(0,0,u)),f.matrix.compose(this.vector,this.rotation,this.scale.set(p,m,g)),f.color.setHex(v).multiplyScalar(1.85);const M=Math.cos(u),x=Math.sin(u),b=Math.hypot(p*M,m*x),T=Math.hypot(p*x,m*M),S=Math.hypot(Math.abs(this.vector.x)+b,Math.abs(this.vector.z)+g);this.include(t.gy+h-T,S),this.include(t.gy+h+T,S)},o=e.sculptureTheme;switch(t.accent){case"eye":o==="owl"&&a(0,0,.455,.49,.5,.09,dn),a(0,0,.48,.406,.458,.12,ct),a(0,0,.54,.34,.4,.22,sn),a(-.1,.16,.74,.108,.116,.056,16777215),a(.125,-.07,.745,.05,.055,.035,16774343);break;case"nose":if(o==="dino"||o==="mechadragon"){for(const c of[-1,1])a(c*.21,.16,.49,.09,.12,.06,sn,c*.3);ya(a);break}for(const c of[-1,1])a(c*.23,-.03,.465,.37,.28,.15,ct),a(c*.13,-.1,.61,.16,.052,.032,sn,c*.27);a(0,-.235,.57,.134,.15,.057,16737415),a(0,.11,.635,.247,.165,.16,sn),a(-.07,.19,.767,.069,.04,.03,16772060);break;case"cheek":a(0,.08,.5,.36,.19,.09,16746390),a(-.12,.14,.58,.09,.04,.02,16766645);break;case"cherry":o==="luckycat"?(a(0,0,.52,.46,.46,.31,16760084),a(0,.16,.76,.4,.065,.057,16770685),a(0,-.07,.81,.28,.045,.036,10048291),a(0,-.16,.8,.075,.1,.055,10048291)):(a(0,.66,0,.45,.4,.43,16717637),a(-.14,.86,.34,.1,.072,.053,16775395),a(.09,1.22,0,.045,.33,.045,7616288,-.4),a(-.13,1.3,0,.32,.13,.13,5360949,-.36));break;case"flame":a(0,.57,0,.044,.18,.044,sn),a(0,1,0,.306,.51,.3,16741648,-.19),a(-.03,.98,.19,.17,.32,.16,16772697,.16);break;case"sprinkle":if(o==="pineapple"||o==="train"||o==="rocket")a(0,0,.48,.446,.446,.1,o==="pineapple"?ct:dn),a(0,0,.52,.336,.336,.14,o==="train"?16774808:2196684),a(-.11,.12,.648,.12,.065,.033,16777215,.72),a(.14,-.08,.646,.058,.052,.029,ct);else if(o==="teapot")Ea(a,1);else if(o==="mushroom")a(0,.04,.47,.345,.346,.105,ct);else{const c=Math.sign(t.gx);a(-c*.13,.09,.487,.096,.265,.085,ct,c*.7),a(c*.18,-.12,.487,.087,.215,.08,16749740,-c*.58)}break;case"bill":{const c=o==="owl"?.34:.51;a(0,-.1,.5,c*.86,.185,.18,13982220),a(0,.075,.52,c,.21,.24,dn),a(-.12,.17,.72,.087,.037,.035,ct);break}default:t.part==="ear"&&t.gy===e.bounds3d.maxY&&t.gz>=0&&o!=="owl"&&this.grid.neighbors[i*6]<0&&a(0,-.03,.48,.285,.35,.074,16751257,-Math.sign(t.gx)*.3)}const l=this.grid.neighbors[i*6+(t.gz<0?1:0)];C2(o,t,a,t.gz!==0&&l<0)}rebuildInstances(e){const t=e.golemVoxels,i=this.grid.neighbors;let s=0;for(let a=0;a<t.length;a++){const o=t[a];if(!o.alive)continue;let l=mu;for(let h=0;h<5;h++){const d=i[a*6+h];d>=0&&t[d].alive&&(l&=~(1<<h))}const c=i[a*6+5];!l&&c>=0&&t[c].alive||(this.visibleVoxelIdx[s]=a,this.masks[s]=l&&this.grid.hasOpening(o,l,t)?l:0,this.blocks.setMatrixAt(s++,this.matrix.makeTranslation(o.gx-this.grid.cx,o.gy-this.floor,o.gz-this.grid.cz)))}this.blocks.count=s,Na(this.blocks.instanceMatrix,s);let r=0;for(let a=0;a<this.ornamentCount;a++){const o=this.ornaments[a];t[o.host].alive&&(this.caps.setMatrixAt(r,o.matrix),this.caps.setColorAt(r++,o.color))}jh(this.caps,r),this.remaining=e.remainingVoxels}updateModel(e,t){const i=this.remaining!==e.remainingVoxels,s=Math.abs(e.turntableAngle-this.lastLitAngle);if(!i&&!t&&Math.min(s,Os-s)<.035)return;i&&this.rebuildInstances(e),this.lastLitAngle=e.turntableAngle;const r=e.golemVoxels,a=fa(e.turntableAngle);for(let o=0;o<this.blocks.count;o++){const l=this.visibleVoxelIdx[o],c=r[l],h=this.masks[o],d=h&&this.grid.isFrontFacing(c,h,a,r);this.tint.copy(Nl[c.color]).multiplyScalar(d?1.08:h?1:.86);const p=this.flashUntil[l]-this.clock;p>0&&this.tint.lerp(E2,Math.min(1,p*1.65/$h)),this.blocks.setColorAt(o,this.tint)}Na(this.blocks.instanceColor,this.blocks.count)}launch(e,t,i,s,r,a){const o=this.pool[this.next];this.next=(this.next+1)%ca,o.age=0,o.life=a?1.3:.72+Math.random()*.22,o.size=.3+Math.random()*.32,o.tint.copy(Nl[s]),o.position.set(e,t,i);const l=2.5+Math.random()*3.4;o.velocity.set(Math.sin(r)*l,(a?10:1.4)+Math.random()*3,Math.cos(r)*l),o.spin.set(Math.random()*22-11,Math.random()*22-11,Math.random()*22-11)}fragments(e){let t=0;for(let i=0;i<ca;i++){const s=this.pool[i];if(s.age>=s.life||(s.age+=e,s.age>=s.life))continue;const r=s.position,a=s.velocity;r.addScaledVector(a,e),r.y-=11*e*e,a.y-=22*e;const o=Math.min(1,(1-s.age/s.life)*2.4),l=s.size*o*o*(3-2*o),c=this.floor+l*.46;r.y<c&&a.y<0&&r.x*r.x+r.z*r.z<this.radius*this.radius&&(r.y=c,a.y*=-.54),this.angles.set(s.spin.x*s.age,s.spin.y*s.age,s.spin.z*s.age),this.rotation.setFromEuler(this.angles),this.debris.setMatrixAt(t,this.matrix.compose(r,this.rotation,this.scale.setScalar(l))),this.debris.setColorAt(t++,s.tint)}(t||this.debris.count)&&jh(this.debris,t)}update(e,t,i,s,r,a){if(this.disposed||s.w<=0||s.h<=r)return;t=Math.min(t,.15),(this.frameWidth!==s.w||this.frameHeight!==s.h||this.frameFooter!==r)&&(this.frameDirty=!0),this.pitch!==this.pitchTarget&&(this.pitch+=(this.pitchTarget-this.pitch)*(1-Math.exp(-t*19)),Math.abs(this.pitchTarget-this.pitch)<1e-4&&(this.pitch=this.pitchTarget),this.frameDirty=!0);const o=this.clock<this.flashEnd;this.clock+=t,this.impulse*=Math.exp(-t*20);let l=!1;for(let p=0;p<i.length;p++){const m=i[p];if(m.type!=="voxel_shatter"&&m.type!=="cannon_fire")continue;const g=i[p+1];if(m.type==="cannon_fire"&&g?.type==="voxel_shatter"&&m.voxelId===g.voxelId)continue;const v=this.index.get(m.voxelId);if(v){this.impulse=Math.min(1,this.impulse+.72),l=!0,this.flashEnd=this.clock+$h,this.flashUntil[v.voxelIndex]=this.flashEnd;for(let u=0;u<6;u++){const f=this.grid.neighbors[v.voxelIndex*6+u];f>=0&&(this.flashUntil[f]=this.flashEnd)}}}const c=l||o||this.frameDirty||this.remaining!==e.remainingVoxels||this.sculpture.rotation.y!==e.turntableAngle;!this.softwareRenderer&&!this.lowPower&&(this.slowTime=Math.max(0,this.slowTime+(t>.036?t:-t)),this.slowTime>=.15&&(this.lowPower=!0)),this.resize(s),c&&(this.frameDirty&&this.frame(e,s,r),this.updateModel(e,l||o)),this.table.wood.rotation.y=this.sculpture.rotation.y=e.turntableAngle,this.table.light.material.opacity=.74+.26*Math.sin(4.5*a);const h=.055*this.impulse;this.sculpture.position.x=h*Math.cos(this.clock*69),this.sculpture.position.z=h*Math.sin(this.clock*69)*.6;const d=this.impulse*.012;this.sculpture.scale.set(1+d,1-d*1.5,1+d),this.sculpture.rotation.z=Math.sin(a*43)*d,this.sculpture.updateMatrixWorld();for(const p of i)if(p.type==="voxel_shatter"){const{x:m,y:g,z:v}=this.world(p.gx,p.gy,p.gz),u=Math.atan2(m,v);for(let f=0;f<5;f++)this.launch(m,g,v,p.color,u+(f+Math.random()-2.5)*.66,!1)}else if(p.type==="level_won")for(let m=0;m<84;m++){const g=m*Os/84;this.launch(Math.sin(g)*this.radius*.46,this.floor+.8,Math.cos(g)*this.radius*.46,gi[m%gi.length],g,!0)}this.fragments(t)}draw(e,t,i){if(this.disposed||i.w<=0||i.h<=0)return;if(this.renderer&&!this.lost){this.renderer.render(this.scene,this.camera),e.drawImage(this.canvas,i.x,i.y,i.w,i.h);return}const s=this.fallbackOrder,r=this.fallbackDepth,a=t.golemVoxels;let o=0;for(let c=0;c<this.blocks.count;c++){const h=this.visibleVoxelIdx[c],d=a[h];r[h]=-this.world(d.gx,d.gy,d.gz).applyMatrix4(this.camera.matrixWorldInverse).z;let p=o++;for(;p&&r[s[p-1]]<r[h];)s[p]=s[p-1],p--;s[p]=h}const l=i.h*this.camera.projectionMatrix.elements[5]*.48;for(let c=0;c<o;c++){const h=a[s[c]],d=Ze[h.color],p=this.world(h.gx,h.gy,h.gz).project(this.camera),m=i.x+(1+p.x)*i.w/2,g=i.y+(1-p.y)*i.h/2,v=l/r[s[c]];e.fillStyle=this.flashUntil[s[c]]>this.clock?"#FFFBE4":d.main,e.strokeStyle=d.deep,e.lineWidth=1.5,e.beginPath(),e.roundRect(m-v/2,g-v/2,v,v,v*.15),e.fill(),e.stroke()}}}const ji=500,ar=36,Fs=40,oi=Math.PI*2,L2=.19,P2=.84,eu=Array.from({length:es+1},(n,e)=>"+"+e),D2={...Ze.blue,main:"#BEEFFF",light:"#F5FFFF",dark:"#66BCE5",deep:"#377EA7"};class cc{constructor(){N(this,"age",0);N(this,"life",0);N(this,"x",0);N(this,"y",0);N(this,"color",Ze.red)}start(e,t,i,s){this.x=e,this.y=t,this.color=i,this.life=s,this.age=0}}class I2 extends cc{constructor(){super(...arguments);N(this,"kind","juice");N(this,"originX",0);N(this,"originY",0);N(this,"vx",0);N(this,"vy",0);N(this,"bendX",0);N(this,"bendY",0);N(this,"drag",0);N(this,"gravity",0);N(this,"angle",0);N(this,"spin",0);N(this,"size",0)}}class N2 extends cc{constructor(){super(...arguments);N(this,"toX",0);N(this,"toY",0)}}class U2 extends cc{constructor(){super(...arguments);N(this,"text","");N(this,"tilt",0);N(this,"besideDock",!1);N(this,"ammo",0);N(this,"slotX",0);N(this,"slotY",0)}}class O2{constructor(){N(this,"particles",Array.from({length:ji},()=>new I2));N(this,"beams",Array.from({length:ar},()=>new N2));N(this,"popups",Array.from({length:Fs},()=>new U2));N(this,"nextParticle",0);N(this,"nextBeam",0);N(this,"nextPopup",0)}spawn(e,t,i,s,r){const a=this.particles[this.nextParticle];return this.nextParticle=(this.nextParticle+1)%ji,a.start(t,i,s,r),a.kind=e,a.originX=t,a.originY=i,a.angle=Math.random()*oi,a}emitSandStream(e,t,i,s,r,a=36){const o=i-e,l=s-t,c=Math.hypot(o,l)||1,h=Math.min(ji,Math.floor(a));for(let d=0;d<h;d++){const p=d%3===1,m=this.spawn(p?"foam":"juice",e+Math.random()*12-6,t+Math.random()*12-6,Ze[r],.17+Math.random()*.04);m.age=-.11*d/h,m.vx=i-m.x,m.vy=s-m.y;const g=(Math.min(40,c*.25)+Math.random()*14-7)/c;m.bendX=-l*g,m.bendY=o*g,m.size=p?1.25+Math.random()*1.6:2+Math.random()*3.5}}emitBlockSpawn(e,t,i){const s=Ze[i];this.spawn("puff",e,t,s,.28).size=39;for(let r=0;r<12;r++){const a=(r+Math.random()*.55)*oi/12,o=86+75*Math.random(),l=this.spawn(r%3?"spark":"star",e+Math.cos(a)*16,t+Math.sin(a)*11,r%2?s:Ze.amber,.22+.16*Math.random());l.vx=Math.cos(a)*o,l.vy=Math.sin(a)*o*.74-22,l.drag=3.8,l.gravity=96,l.spin=9,l.size=3+2*Math.random()}}emitCannonMerge(e,t,i,s,r){const a=Ze[i];let o;for(let l=0;l<Fs;l++){const c=this.popups[l];if(!(!c.ammo||c.age>=c.life||c.color!==a)&&(c.slotX-e)**2+(c.slotY-t)**2<=30**2){o=c;break}}o?(o.ammo+=s,o.text=eu[o.ammo],o.age=0):(o=this.emitPopup(r.x,r.y,eu[s],i),o.besideDock=r.besideDock,r.besideDock&&(o.life=.75),o.ammo=s,o.slotX=e,o.slotY=t);for(let l=0;l<18;l++){const c=(l+Math.random())/18*2.8-1.4,h=180+156*Math.random(),d=this.spawn(l%3?"spark":"splash",e+Math.sin(c)*8,t-16,l%4===1?Ze.amber:a,.29+.19*Math.random());d.vx=Math.sin(c)*h*.75,d.vy=-Math.cos(c)*h,d.drag=2.4,d.gravity=490,d.spin=12*Math.sin(c),d.size=3.5+2.8*Math.random()}}emitImpactFlash(e,t,i){const s=Ze[i],r=this.spawn("flash",e,t,s,.105);r.size=19;for(let a=0;a<5;a++){const o=r.angle+a*oi/5,l=150+Math.random()*110,c=this.spawn("spark",e,t,a%2?s:Ze.amber,.14+Math.random()*.06);c.vx=Math.cos(o)*l,c.vy=Math.sin(o)*l,c.drag=4,c.gravity=70,c.size=3+Math.random()*2,c.spin=14}}emitVoxelShatter(e,t,i,s=14){this.burst(e,t,Ze[i],s,"cube")}emitIceBurst(e,t){this.burst(e,t,D2,24,"ice")}emitKeyBurst(e,t){this.burst(e,t,Ze.amber,22,"star")}burst(e,t,i,s,r){const a=Math.min(ji,Math.floor(s)),o=Math.random()*oi;for(let l=0;l<a;l++){const c=l%3===1,h=r==="cube"&&l%3===2,d=o+(l+Math.random()*.65)*oi/a,p=(c?185:94)+Math.random()*146,m=this.spawn(c?"spark":h?"splash":r,e,t,i,(c?.135:h?.2:.31)+Math.random()*.2);m.vx=Math.cos(d)*p,m.vy=Math.sin(d)*p-(c?0:70),m.gravity=c||r==="star"?92:670,m.drag=c?4.6:2.8,m.size=c?3+Math.random()*4:h?2+Math.random()*2.5:4+Math.random()*4.2,m.spin=Math.random()*20-10}}emitVictoryBurst(e,t,i,s){for(let r=0;r<144;r++){const a=r%2?1:-1,o=a*(Math.random()*1.1-.19),l=.38+Math.random()*.76,c=this.spawn(r%5===0?"star":"confetti",e+a*i*.31,t+s*.15,Ze[gi[r%gi.length]],1.05+Math.random()*.85);c.age=-(r%3)*.085,c.vx=Math.sin(o)*l*i*.87,c.vy=-(Math.cos(o)*l+.23)*s,c.gravity=1.58*s,c.drag=1.45,c.size=2.8+Math.random()*4,c.spin=Math.random()*23-11.5}}emitBeam(e,t,i,s,r){const a=this.beams[this.nextBeam];this.nextBeam=(this.nextBeam+1)%ar,a.start(e,t,Ze[r],L2),a.toX=i,a.toY=s,this.emitImpactFlash(i,s,r)}emitPopup(e,t,i,s){const r=this.popups[this.nextPopup];return this.nextPopup=(this.nextPopup+1)%Fs,r.start(e,t,Ze[s],P2),r.besideDock=!1,r.ammo=0,r.text=i,r.tilt=Math.random()*.25-.125,r}update(e){const t=Math.min(e,.05);if(t>0){for(let i=0;i<ji;i++){const s=this.particles[i];if(!(s.age>=s.life)&&(s.age+=t,!(s.age<0||s.age>=s.life))){if(s.kind==="juice"||s.kind==="foam"){const r=s.age/s.life,a=r*(.6+.4*r),o=4*a*(1-a);s.x=s.originX+s.vx*a+s.bendX*o,s.y=s.originY+s.vy*a+s.bendY*o}else if(s.kind!=="puff"&&s.kind!=="flash"){const r=(1-Math.exp(-s.drag*s.age))/s.drag;s.x=s.originX+s.vx*r,s.y=s.originY+s.vy*r+s.gravity*(s.age-r)/s.drag}}}for(let i=0;i<ar;i++){const s=this.beams[i];s.age<s.life&&(s.age+=t)}for(let i=0;i<Fs;i++){const s=this.popups[i];s.age<s.life&&(s.age+=t,s.age>=s.life&&(s.text=""))}}}render(e){e.save(),e.lineCap=e.lineJoin="round";const t=e.globalAlpha;e.globalCompositeOperation="source-over";for(let i=0;i<ar;i++){const s=this.beams[i];s.age<s.life&&B2(e,s,t)}for(let i=0;i<ji;i++){const s=this.particles[i];s.age>=0&&s.age<s.life&&z2(e,s,t)}for(let i=0;i<Fs;i++){const s=this.popups[i];s.age<s.life&&H2(e,s,t)}e.restore()}clear(){for(let e=0;e<ji;e++)this.particles[e].age=this.particles[e].life;for(let e=0;e<ar;e++)this.beams[e].age=this.beams[e].life;for(let e=0;e<Fs;e++){const t=this.popups[e];t.age=t.life,t.text=""}this.nextParticle=this.nextBeam=this.nextPopup=0}}function hr(n,e,t){n.beginPath(),n.moveTo(0,-e),n.quadraticCurveTo(e*.09,-e*.09,e*.85,0),n.quadraticCurveTo(e*.09,e*.09,0,e),n.quadraticCurveTo(-e*.09,e*.09,-e*.85,0),n.quadraticCurveTo(-e*.09,-e*.09,0,-e),n.closePath(),n.fillStyle=t,n.fill()}function On(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,oi),n.fillStyle=s,n.fill()}function bd(n,e,t,i,s){On(n,e,t,i,s.dark),On(n,e,t-.045*i,i*.9,s.main),On(n,e-i*.17,t-i*.23,i*.63,s.light),On(n,e-i*.36,t-i*.44,i*.235,"#FFFFFF"),!(i<4)&&(n.beginPath(),n.arc(e,t,i*.72,.42,1.36),n.lineWidth=i*.14,n.strokeStyle=s.rune==="cocoa"?"#FFCC80":"#FFFFFFB8",n.stroke())}function yd(n,e,t,i,s,r){n.save(),n.translate(e,t),n.rotate(i),n.scale(s,s),n.beginPath(),n.moveTo(-2.2,0),n.bezierCurveTo(-1,-.4,.43,-1.7,1.07,-.53),n.bezierCurveTo(1.75,.85,-.01,1.32,-2.2,0),n.fillStyle=r.main,n.fill(),n.strokeStyle=r.dark,n.lineWidth=.18,n.stroke(),r.rune==="cocoa"&&On(n,.32,-.19,.54,r.light),On(n,.37,-.39,.26,"#FFF7EE"),n.restore()}function B2(n,e,t){const i=e.age/e.life,s=t*Math.min(1,(1-i)*1.65),r=1-i*.61,a=e.toX-e.x,o=e.toY-e.y,l=Math.hypot(a,o),c=Math.min(.078,12/(l||1)),h=-o*c,d=a*c,p=e.color;if(l>0){n.beginPath(),n.moveTo(e.x,e.y),n.quadraticCurveTo(e.x+a*.5+2*h,e.y+o*.5+2*d,e.toX,e.toY),n.globalAlpha=s*.42,n.strokeStyle=p.glow,n.lineWidth=r*18,n.stroke(),n.globalAlpha=s*.76,n.strokeStyle=p.main,n.lineWidth=r*9,n.stroke(),n.strokeStyle=p.light,n.lineWidth=r*4.8,n.stroke();const g=Math.max(2,Math.min(12,Math.ceil(l/29)));n.globalAlpha=s;for(let v=0;v<g;v++){const u=((v+.25)/g+i*1.14)%1,f=4*u*(1-u),M=e.x+a*u+h*f,x=e.y+o*u+d*f,b=(3.6+f*5+Math.sin(u*15-8*i))*r;bd(n,M,x,b,p),On(n,M-(a*9+o*2)/l,x-(o*9-a*2)/l,r*1.3,"#FFFDEF")}}n.save(),n.globalAlpha=s,n.translate(e.toX,e.toY);const m=9+26*i;for(let g=0;g<5;g++){const v=g*oi/5+.38;yd(n,Math.cos(v)*m,Math.sin(v)*m,v,r*(3.4+g%2),p)}n.restore()}function k2(n,e){n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.lineTo(-1,.54),n.closePath(),n.fillStyle=e.main,n.fill(),n.lineWidth=.22,n.strokeStyle=e.deep,n.stroke(),n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(0,0),n.fillStyle=e.light,n.fill(),n.beginPath(),n.moveTo(0,0),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.fillStyle=e.dark,n.fill(),hr(n,.45,"#FFF9E8")}function z2(n,e,t){const i=e.age/e.life,s=e.color,r=e.size;if(n.globalAlpha=t*Math.min(1,(1-i)*3.2),e.kind==="flash"){n.save(),n.translate(e.x,e.y),n.rotate(e.angle+i*.45),n.globalAlpha=t*(1-i*i),On(n,0,0,r*(.42+i*.68),s.glow),hr(n,r*(1.25-.7*i),"#FFE066"),n.rotate(Math.PI/4),hr(n,r*(1-.55*i),"#FFFFFF"),On(n,0,0,r*.4*(1-i),"#FFFCE5"),n.restore();return}if(e.kind==="puff"){const o=r*(1-.66*(1-i)**2);n.globalAlpha=t*(1-i),n.beginPath(),n.ellipse(e.x,e.y,o,o*.74,0,0,oi),n.lineWidth=8-i*6,n.strokeStyle=s.glow,n.stroke(),n.lineWidth=3-i*2,n.strokeStyle="#FFE392",n.stroke();for(let l=0;l<8;l++){const c=e.angle+l*oi/8;On(n,e.x+o*Math.cos(c),e.y+o*.74*Math.sin(c),5*(1-i),"#FFF9DF")}return}if(e.kind==="juice"||e.kind==="foam"){const o=r*(.91+Math.sin(e.angle+i*12)*.09);e.kind==="juice"?bd(n,e.x,e.y,o,s):(On(n,e.x,e.y,o,"#FFFFFFCA"),n.lineWidth=.75,n.strokeStyle=s.main,n.stroke());return}if(e.kind==="splash"){const o=Math.atan2(e.y-e.originY,e.x-e.originX);yd(n,e.x,e.y,o,r*(1-.5*i),s);return}const a=e.angle+e.age*e.spin;if(n.save(),n.translate(e.x,e.y),e.kind==="spark"||e.kind==="star"){const o=e.kind==="spark",l=r*(o?Math.sin(i*Math.PI)*1.5:1.3+.35*Math.sin(i*14));n.rotate(a*.25),hr(n,l,s.rune==="cocoa"?"#FFB332":o?s.light:s.main),hr(n,l*.72,"#FFFFFF")}else{n.rotate(a);const o=.42+Math.abs(Math.sin(a*1.4))*.58;n.scale(o*r,r),e.kind==="confetti"?(n.fillStyle=Math.cos(a)>0?s.main:s.light,n.fillRect(-.62,-1,1.24,2),n.fillStyle=s.light,n.fillRect(-.62,-1,.25,2)):k2(n,s)}n.restore()}function H2(n,e,t){const i=e.age/e.life,s=1-.64*Math.exp(-11*i)*Math.cos(26*i);n.save(),n.globalAlpha=t*Math.min(1,(1-i)*2.5);const r=i*(2-i);e.besideDock?n.translate(e.x+12*r,e.y-12*r):(n.translate(e.x,e.y-57*r),n.rotate(e.tilt)),n.scale(s,s);const a=n.createLinearGradient(0,-11,0,11);a.addColorStop(0,"#FFFBE8");const o=e.color.rune==="cocoa";a.addColorStop(.54,o?"#FFD590":e.color.light),a.addColorStop(1,o?e.color.light:e.color.main);const l=e.besideDock?20:23,c=e.besideDock?(e.text.length-2)*l*.4:0;Yt(n,e.text,c,0,l,a,o?e.color.deep:Ii.ink),n.restore()}const Ed=3,G2=2,ha=.22,V2=.35,or=.65,tu=.55,Gi=Math.PI*2,{ink:st,inkSoft:an,card:Ul,border:_r}=Ii,[Ad,hc,uc,cs]=Ii.wood,Oi="#FFF5DA",ut="#FFFFFF",Ua=["BAKERY","HARBOR","CARNIVAL","EXPRESS","KINGDOM"],Oa=10,Tt=(n,e)=>({x:n,y:e}),W2=(n,e,t,i=22)=>n+(e-n)*(1-Math.exp(-t*i));function tt(n,e,t,...i){const s=n.createLinearGradient(0,e,0,e+t);return i.forEach((r,a)=>s.addColorStop(a/(i.length-1),r)),s}function Vt(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Fr(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Vt(n,t,i)}function ve(n,e,t,i,s,r,a,o,l=1){kn(n,e,t,i,s,r),Fr(n,a,o,l)}function Wt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Gi),Fr(n,s,r,a)}function Is(n,e,t,i,s){const r=n.createRadialGradient(e,t,0,e,t,i);r.addColorStop(0,s),r.addColorStop(1,s.slice(0,7)+"00"),n.fillStyle=r,n.fillRect(e-i,t-i,2*i,2*i)}function Yn(n,e,t,i,s,r,a,o=1){n.beginPath(),n.ellipse(e,t,i,s,0,0,Gi),Fr(n,r,a,o)}const nu=new Map;function it(n,e,t,i,s=1){let r=nu.get(e);r||(r=new Path2D(e),nu.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function Xs(n,e,t,i,s=ut){n.save(),n.translate(e,t),n.scale(i,i),it(n,"M0 -1Q.09 -.06 .84 0Q.09 .06 0 1Q-.09 .06 -.84 0Q-.09 -.06 0 -1Z",s),n.restore()}function Bi(n,e,t,i,s=!0){n.save(),n.translate(e,t),n.scale(i/24,i/24);const r="M-4 -20Q0 -28 4 -20L9 -11L20 -9Q27 -8 22 -2L14 6L16 17Q17 25 10 21L0 16L-10 21Q-17 25 -16 17L-14 6L-22 -2Q-27 -8 -20 -9L-9 -11Z";if(!s){it(n,r,"#F6E3C2","#C39163",2.4),n.restore();return}n.translate(0,2),it(n,r,"#DF802A","#A25129",2.4),n.translate(0,-3),it(n,r,tt(n,-23,45,"#FFFFA1","#FFCD37","#FF9621"),"#AF5926",2),n.scale(.79,.79),it(n,r,"#FFEC794D","#FFF89C",1.65),it(n,"M-18 -5L-8 -7L-3 -15Q-3 -3 -18 -5",ut),n.restore()}function Xe(n,e,t,i,s,r,a=1/0,o){n.save(),n.translate(t,i),n.scale(Math.min(1,a/(e.length*s*.8)),1),Yt(n,e,0,0,s,r,o),n.restore()}function Ol(n,e,t){return{x:n.x-e/2,y:n.y-t/2,w:e,h:t}}function X2(n,e,t){const i=1+Math.max(...n.cells.map(a=>a.dc)),s=1+Math.max(...n.cells.map(a=>a.dr)),r=t*.065;return{x:e.x-r,y:e.y-r,w:i*t+2*r,h:s*t+2*r}}function iu(n,e,t,i){n.beginPath(),n.rect(0,0,e.w,e.h),n.roundRect(t.x,t.y,t.w,t.h,i),n.clip("evenodd")}function q2(n,e){const t=n/e<1.05,i=t&&n/e>.515&&e>=560,s=i?Math.min(72,n*.17):0,r=t?Math.min(52,Math.max(46,e*.057)):Math.min(64,e*.098),a={x:0,y:0,w:n,h:r},o=t?Math.min(58,Math.max(50,e*.062)):Math.min(n*.21,e*.132,98),l=Math.min(n*.205,o*(t?.88:.79)),c=i?8:o,h=e-r-c,d=Math.min(n,(e-r)*2.14),p=(n-d)/2,m=Math.min(66,Math.max(56,e*.071)),g=t?Math.min(30,Math.max(26,e*.035)):Math.min(40,h*.066),v=h-m-g,u=t?Math.max(1,Math.min(n*.9,v*(i?.54:.516),v-e*.371)):Math.min(d*.32,h*.81)*1.12,f=u/(t?1.1:1.12),M=Tt(t?n/2:p+d*.196,t?e-c-u/2:r+h/2),x={x:M.x-u/2,y:M.y-u/2,w:u,h:u},b=t?Math.min(n*.216,u*.283):Math.min(d*.084,h*.218),T=t?Tt(M.x,x.y-m*.535):Tt(p+d*.46,M.y),S=Array.from({length:4},(Ke,Q)=>{const de=(Q-1.5)*b;return Tt(T.x+(t?de:0),T.y+(t?0:de))}),_=t?{x:T.x-b*2.09,y:x.y-m,w:b*4.18,h:m}:{x:x.x+u,y:T.y-b*2.03,w:T.x+b*.51-x.x-u,h:b*4.12},y=Math.min(u*.95,g*10),R={x:M.x-y/2,w:y,h:g,y:t?_.y-g:M.y+(h+u)/4-g/2+5},w=t?R.y-r:e-r-6,F=t?n-s*2:d*.484,I={x:t?s:p+d*.51,y:r,w:F,h:w},P=i?{x:n-s,y:r,w:s,h:w*.54}:{x:0,y:e-o,w:t?n:d*.4+p,h:o},O=t?Math.min(w*.091,i?s/2.65:n*.072,29):Math.min(F/(gi.length*2.52),w*.09,48),k=t?0:O*1.65,K=Tt(I.x+F/2,r+(w-k)/2),B=Math.min(F/245,(w-k)/240),J=Math.min(n/366,e/370,1.23),X=Tt(n/2,e/2),j=Math.min(n-Math.min(n*.04,r*.8),t?640:1320),ge=t?Math.max(22,r*.47):r/2,Se=r*(t?.78:.72);return{w:n,h:e,portrait:t,sideTools:i,hud:r,hudRect:a,hudWidth:j,hudY:ge,hudHeight:Se,shelf:o,toolD:l,step:b,size:f,board:M,rail:T,slots:S,hero:K,stageW:F,stageH:w,stageRect:I,stageFooter:k,chip:O,toyScale:B,modal:X,modalScale:J,nextRect:R,dockRect:_,boardRect:x,toolsRect:P}}function Y2(n,e){return n.portrait?{x:n.hero.x+(e.x-n.hero.x)*(n.sideTools?.5:.64),y:n.nextRect.y-Math.min(64,n.stageH*.23),besideDock:!1}:{x:n.dockRect.x+n.dockRect.w+22,y:e.y,besideDock:!0}}function Td(n,e){switch(e){case"tool:undo":return n.canUndo&&n.tools.undo>0;case"tool:hint":return n.status==="playing"&&n.tools.hint>0&&n.blocks.some(t=>!t.iceCount&&Tr(n,t.color)>=0&&(n.cannons.includes(null)||dr(n,t)));case"tool:melt":return!!Vl(n);default:return!0}}function dc(n){const e=n.portrait?4:2,t=n.portrait?360:780,i=n.portrait?666:594,s=Math.min((n.w-18)/t,(n.h-20)/i,n.portrait?1.3:1.12);return{width:t,height:i,k:s,rows:e}}function wd(n,e){if(n.portrait&&!e.cannons.slice(1).some(Boolean)){const i=Math.min(n.w-10,n.rail.x+220),s=e.cannons[0]?n.slots[0].x+n.step*.44:n.w-i;return{x:(s+i)/2,y:n.rail.y,w:i-s,h:39}}const t=n.portrait?Math.min(440,n.w-74):Math.min(490,n.boardRect.w);return n.portrait?{x:Math.min(n.w/2,n.w-64-t/2),y:n.hud+28,w:t,h:42}:{x:n.board.x,y:(n.hud+n.boardRect.y)/2,w:t,h:Math.min(40,n.boardRect.y-n.hud-9)}}function fc(n){const e=n.portrait?360:740,t=n.portrait?568:428,i=Math.min((n.w-16)/e,(n.h-18)/t,1.28),s=n.portrait?2:5,r=10,a=n.modal.x-e*i/2,o=n.modal.y-t*i/2,l=(e-40-(s-1)*r)/s,c=(t-166-60+r)/(Oa/s)-r,h=(e-40-20)/Ua.length;return{width:e,height:t,k:i,cols:s,gap:r,x:a,y:o,tileW:l,tileH:c,tabW:h}}function Bo(n,e,t,i=!1,s=!1,r=!1,a=!1){const{w:o,h:l,hudWidth:c,hudY:h,hudHeight:d,portrait:p,modal:m,modalScale:g,shelf:v,board:u,toolD:f}=n,M=[];function x(T,S,_,y,R,w=R,F=!1){M.push({id:T,label:S,x:_,y,w:R,h:w,radius:Math.min(R,w)/2,round:F})}function b(T,S,_,y,R){x(T,S,_,y,R,R,!0)}if(r){const{width:T,height:S,k:_}=dc(n),y=m.y+(S/2-47)*_,R=(T/2-30)*_,w=(R+12*_)/2;b("ui:rules_x","Close rules",m.x+(T/2-37)*_,m.y-(S/2-38)*_,Math.max(44,44*_)),x("ui:replay_tutorial","Replay Tutorial",m.x-w,y,R,48*_),x("ui:close_rules","Got It!",m.x+w,y,R,48*_)}else if(i)x("ui:skip","Show results",o/2,l/2,o,l);else if(t){const{width:T,k:S,cols:_,gap:y,x:R,y:w,tileW:F,tileH:I,tabW:P}=fc(n);for(const[O,k]of Ua.entries())x("chapter:"+(O+1),"CH"+(O+1)+" "+k,R+(20+P/2+O*(P+5))*S,w+117*S,P*S,62*S);for(let O=0;O<Oa;O++){const k=(t-1)*Oa+O+1;x("level:"+k,String(k),R+(20+F/2+O%_*(F+y))*S,w+(166+I/2+Math.floor(O/_)*(I+y))*S,F*S,I*S)}b("ui:close","Close",R+(T-39)*S,w+40*S,Math.max(44,44*S))}else if(e.status==="playing"){const T=d*.18,S=p?e.levelTag==="normal"?Math.min(70,c*.18):Math.max(44,c*.126):Math.min(c*.265,d*5.16),_=p?44:Math.min(c*.087,Math.max(44,d*.8));x("ui:levels","Levels",(o-c+S)/2+T,h,S,_);const y=(o+c-_)/2-T,R=_+(p?1:Math.min(c*.009,_*.24));b("ui:rules","How to play",y-R*3,h,_),b("ui:mute","Sound",y-R*2,h,_),b("ui:haptics","Haptics",y-R,h,_),b("ui:retry","Restart",y,h,_);const w=p?44:Math.min(58,n.stageH*.18),F=w/2+3,I=n.toolsRect.w/2;b("ui:autorotate",e.autoRotate?"Pause rotation":"Resume rotation",n.sideTools?o-I:n.stageRect.x+n.stageW-(p?F:w*.8),n.stageRect.y+(n.sideTools?n.toolsRect.h/4:p?F:w*.83),w);for(const[P,O]of["Undo","Melt","Hint"].entries()){const k=n.sideTools?P<2?I:o-I:u.x+(P-1)*f*1.47,K=n.sideTools?n.hud+(P?.75:.25)*n.toolsRect.h:l-v*(p?.51:.54);b("tool:"+O.toLowerCase(),O,k,K,f)}if(a){const P=wd(n,e);x("ui:tutorial_skip","Skip",P.x+P.w/2-34,P.y,60,44)}!e.blocks.length&&e.remainingVoxels&&b("ui:fast","Fast forward",u.x,u.y,Math.min(f,n.size*.18))}else{const T=m.y+113*g;if(e.status==="won"){const S=s||e.level===e.maxLevels;x(S?"ui:levels":"ui:next",S?"Level Select":"Next Level",m.x,m.y+59*g,245*g,49*g),x(S?"ui:next":"ui:retry",S?e.level===e.maxLevels?"Play Again":"Next Level":"Replay",m.x,m.y+115*g,195*g,42*g)}else x("ui:retry","Retry",m.x+(e.canUndo?72:0)*g,T,(e.canUndo?130:218)*g,52*g),e.canUndo&&x("tool:undo","Undo",m.x-72*g,T,130*g,52*g)}return M}function pc(n,e,t,i,s,r){for(let a=0;a<r;a++){const o=i*(.1+.85*(a*.618%1)),l=t+s*((a+.5)/r),c=Math.min(4,s*.03)*Math.sin(a*4);n.beginPath(),n.moveTo(e,l),n.bezierCurveTo(e+o*.6,l+c,e+o,l-c,e+i,l),Vt(n,a%3?"#A9592517":"#FFF5CA55",1+a%2*.8),!(a%4)&&(n.beginPath(),n.moveTo(e+o-i*.09,l+2),n.quadraticCurveTo(e+o,l+4+c,e+o+i*.06,l+1),Vt(n,"#AC632727",.8))}}function Z2(n,e){const{w:t,h:i,hero:s,stageH:r,stageW:a,portrait:o}=e;n.fillStyle=tt(n,0,i,...Ii.background),n.fillRect(0,0,t,i),Is(n,s.x,s.y,Math.min(a,r)*1.2,"#FFCD8366"),Is(n,t*.28,0,Math.max(t,i)*.68,"#FFDB9B7A"),Is(n,t*.39,i*.2,Math.max(t,i)*.48,"#FFFDF3CE"),n.save(),n.transform(1,0,-.55,1,0,0),n.fillStyle=tt(n,0,i,"#FFFFFF38","#FFFFFF00");for(const l of[.14,.58,1.02])n.fillRect(t*l,0,t*.29,i),n.fillRect(t*(l+.315),0,t*.041,i);if(n.restore(),!o){const l=i*.653;ve(n,0,l,t,i-l,0,tt(n,l,i-l,"#FFE9C7","#FFDBAB","#F8C790")),ve(n,0,l,t,3,0,"#FFF7DCA8"),pc(n,0,l,t,i-l,32),Is(n,t*.6,i*.9,t*.55,"#FFFBE982")}}function Q2(n,e,t){const{w:i,h:s,hero:r,toyScale:a}=e;n.save();for(let o=0;o<36;o++){const l=i*(o*.618%1)+Math.sin(o+t*.5)*8,c=(o*.38263+t*.034)%1,h=(1-c)*(e.portrait?e.rail.y-e.step/2:s*.71);!e.portrait&&l<e.rail.x+e.step*.65||(n.globalAlpha=Math.sin(c*Math.PI)*.67,Wt(n,l,h,3+o%11,"rgba(255, 255, 255, 0.55)"))}n.translate(r.x,r.y),n.scale(a,a);for(const[o,[l,c,h]]of[[-87,-80,11],[89,-89,7],[103,-56,13],[-106,-32,6],[-99,10,12],[92,46,7],[118,20,5],[62,-111,5]].entries()){const d=Math.sin(t*2.9+o*1.65);n.globalAlpha=.76+d*.24,Is(n,l,c,h*2.1,"#FFBA3585"),Xs(n,l,c,h*(1+d*.23))}n.restore()}function su(n,e,t,i,s,r,a){ve(n,e,t+a+5,i,s,r,"#A958292E"),ve(n,e,t+a,i,s,r,tt(n,t,s,"#E8BE8C","#D69F67","#BC763F"),cs,2),ve(n,e,t,i,s,r,tt(n,t,s,"#FFE8B7",Ad,hc),"#AD6334",2),ve(n,e+3,t+3,i-6,s-6,r-3,"#FFF4CF26","#FFF9DAAB",2),n.save(),n.clip(),pc(n,e,t,i,s,Math.ceil(s/9)),n.restore()}function ru(n){const{rail:e,step:t,portrait:i}=n,s=t*(i?4.18:1.02),r=i?n.dockRect.h-19:t*4.12,a=i?n.dockRect.y+3:e.y-r/2+t*.03;return{x:e.x-s/2,y:a,w:s,h:r}}const au={"tool:undo":["#38BDF8","#0284C7","#09638F"],"tool:melt":["#FBBF24","#F97316","#BB4A16"],"tool:hint":["#C084FC","#A855F7","#7430A8"]};function mc(n,e){it(n,"M14 3A14 14 0 1 1 10 -10",null,e,4.5),it(n,"M13 -17L15 -6L4 -8Z",e,e,1.6)}function K2(n,e,t){const i="#99562E";switch(e){case"ui:rules":it(n,"M-9 -8C-9 -19 10 -19 10 -8C10 -1 0 -3 0 4",null,i,5.8),Wt(n,0,13,3.3,i);break;case"ui:mute":it(n,"M-16 -5H-10L-3 -12V12L-10 5H-16Z",i,i,1.8),it(n,"M3 -6Q10 0 3 6M9 -11Q21 0 9 11",null,i,3.4);break;case"ui:haptics":ve(n,-6.7,-12.5,13.4,25,3,i,i,2),ve(n,-4.6,-10,9.2,15.5,1,Oi),Wt(n,0,9,1.6,Oi),it(n,"M11 -6Q15 0 11 6M15 -9Q21 0 15 9M-11 -6Q-15 0 -11 6M-15 -9Q-21 0 -15 9",null,i,2.5);break;case"ui:autorotate":ve(n,-10,-12,7,24,2.5,i),ve(n,3,-12,7,24,2.5,i);break;case"ui:resume":mc(n,i),it(n,"M-4 -6L6 0L-4 6Z",i,i,1.5);break;case"ui:retry":it(n,"M4 -10A11.2 11.2 0 1 0 11 1",null,i,4.5),it(n,"M0 -17L10 -11L0 -4Z",i,i,2);break;case"ui:rules_x":case"ui:close":it(n,"M-9 -9L9 9M-9 9L9 -9",null,i,4.7);break;case"ui:fast":it(n,"M-15 -11L0 0L-15 11ZM2 -11L17 0L2 11Z",i,i,2);break;case"tool:undo":it(n,"M-16 -4L-5 -15Q-3 -17 -3 -14V-9H3C21 -9 22 13 6 15H-2Q-6 15 -5 9Q-5 7 -2 7H4C10 7 10 -1 3 -1H-3V4Q-3 7 -6 5L-16 -4Z",tt(n,-12,28,ut,"#C3F2FF"),"#19588C",1.9);break;case"tool:melt":n.save();for(let s=0;s<8;s++)n.rotate(Gi/8),ve(n,-1.5,-19,3,5.5,1.5,"#FFF9A5","#C05119",.9);n.restore(),Wt(n,0,0,11,"#FFF28C","#D45A1B",1.8),it(n,"M0 -9C-1 -5 -8 0 -6 5C-4 11 6 10 7 3Q8 1 5 -4L3 -1Q3 -6 0 -9Z",tt(n,-7,14,"#FFA719","#FF6735"),"#D95417",1.3),it(n,"M1 0Q-5 6 0 7Q5 7 1 0Z","#FFF7AB");break;case"tool:hint":Is(n,0,-3,25,"#FFE896C9"),it(n,"M-5 8Q-5 6 -8 3A10.6 10.6 0 1 1 8 3Q5 6 5 8Z",tt(n,-14,21,"#FFFEC8","#FFE44A","#FFA824"),"#86375F",1.8),it(n,"M-6 -6Q-5 -10 -1 -10M-15 -3H-18M15 -3H18M-11 -13L-13 -16M11 -13L13 -16M0 -17V-20",null,"#FFFCC1",2.15),it(n,"M-3 -2L0 1L3 -2M0 1V7",null,"#DA7418",1.9),ve(n,-5.5,8,11,6,2,ut,"#723873",1.8),ve(n,-3,14,6,2.5,1,"#723873");break}if(t){const s="M-15 -15L15 15";it(n,s,null,Oi,7.5),it(n,s,null,"#E5444A",4.8)}}function Za(n,e,t,i=!1,s){n.save(),n.translate(e.x,e.y+(t?2:0));const r=au[e.id]&&i?["#E5D8C6","#BEA695","#987361"]:au[e.id],a=e.radius/30*(t?.93:1)*(r?1:.89);if(n.scale(a,a),Wt(n,0,5,31,"#A55D3038"),Wt(n,0,3,30,hc,"#AC6938",1.9),Wt(n,0,0,30,tt(n,-30,60,ut,Oi,"#FFDFA7"),"#B67343",1.9),r){const[o,l,c]=r;Wt(n,0,1,26,c,c,1.6),Wt(n,0,-1,26,tt(n,-27,53,ut,o,l),c,1.6),Wt(n,0,-2,23.6,"#FFFFFF00","#FFFFFF69",1.2),it(n,"M-19 -13Q-16 -19 -10 -20M-6 -21H-5",null,ut,2.5),it(n,"M10 19Q16 17 19 11",null,"#FFFFFF70",1.75)}else Wt(n,0,-.5,26,"#FFFEF252","#FFFFF7",1.8),Yn(n,-7,-18,8,3,ut);K2(n,e.id,i&&!r),s!==void 0&&(Wt(n,21,21,11.7,s&&!i?tt(n,9,23,"#FF9283","#FF555B","#DF3B42"):uc,"#9E4329",1.6),Yt(n,String(s),21,21,12.5,ut,"#9C372B")),n.restore()}function Rd(n,e,t){const{hudHeight:i,hudY:s,portrait:r}=n,a=t.find(g=>g.id==="ui:levels"),o=t.find(g=>g.id==="ui:rules");let l=a.x+a.w/2+i*(r?.12:.32);const c=o.x-o.radius-i*(r?.08:.32);let h=null,d=!1;if(e.levelTag!=="normal"){const g=e.levelTag==="relief"?3.375:3;d=c-l<60+g*16;const v=d?i*.62:Math.min(i*.62,(c-l-60)/g);h={x:l,y:s-v/2,w:v*(d?1:g),h:v},l+=h.w+(r?3:14)}const p=r?0:Math.min((c-l)*.4,i*4.6),m={x:l,y:s-i/2,w:c-p-l,h:i};return{level:a,tagRect:h,compact:d,progressRect:m,end:c,stats:p}}function $2(n,e,t){const i=t.y+t.h/2,s=t.w<78,r=Math.min(t.h*.49,t.w*.38),a=t.x+(s?4:r*.79),o=t.x+t.w-4-a;if(r<=0)return;ve(n,a-4,i-r/2-4,o+8,r+8,r,"#FFE7BE",_r,1.5),ve(n,a,i-r/2,o,r,r,tt(n,i-r/2,r,"#BD8057","#EDC18B"),"#B87545",1.8),n.save(),n.clip();let l=a;const c=pr();for(const h of e.golemVoxels)h.alive&&c[h.color]++;for(const h of gi){const d=c[h];if(!d)continue;const p=o*d/e.totalVoxels,m=Ze[h];n.fillStyle=tt(n,i-r/2,r,m.light,m.main,m.dark),n.fillRect(l,i-r/2,p,r),l+=p}for(let h=1;h<9;h++){const d=a+o*h/9;if(d>=l)break;n.fillStyle="#8E42384F",n.fillRect(d-1.4,i-r/2,1.4,r),n.fillStyle="#FFFCE87D",n.fillRect(d,i-r/2,1.6,r)}ve(n,a,i-r*.45,o,r*.22,r,"#FFFFFF65"),n.restore(),Xe(n,e.remainingVoxels+"/"+e.totalVoxels,a+o*(s?.5:.54),i,r*(s?.58:.64),ut,o*(s?.94:.74),st),s||Bi(n,a-r*.05,i,r*.73)}function J2(n,e,t,i,s,r,a){const{w:o,hudWidth:l,hudHeight:c,hudY:h,portrait:d}=e,{level:p,tagRect:m,compact:g,progressRect:v,end:u,stats:f}=Rd(e,t,i),M=(o-l)/2,x=h-c/2;if(ve(n,M,x+8,l,c,c*.39,"#A457312B"),ve(n,M,x+4,l,c,c*.39,"#EFC28D",_r,2),ve(n,M,x,l,c,c*.39,tt(n,x,c,Ul,"#FFF4D8"),_r,2),ve(n,M+3,x+3,l-6,c-6,c*.33,"#FFFFFF00",ut,1.7),!d){const R=p.x,w=x+c*.06;ve(n,R-c*1.47,w-c*.17,c*2.94,c*.34,c*.14,Ul,_r,1.5),Xe(n,"JUICY CRITTER JAM",R,w,c*.183,an);for(const F of[-1,1])Xs(n,R+F*c*1.32,w,c*.09,"#E6872F")}const b=c*.64,T=p.x-p.w/2,S=h-b/2+(s===p.id?2:0);ve(n,T,S+2,p.w,b,b,"#E99431","#C0793F",1.5),ve(n,T,S,p.w,b,b,tt(n,S,b,"#FFEC99","#FFCD5D"),"#D8943F",1.5),ve(n,T+4,S+3,p.w-8,b*.33,b,"#FFF8CD80");const _=(d&&m?"LV ":"LVL ")+t.level+(d?"":" · "+t.levelName.toUpperCase());Xe(n,_,p.x-b*.189,S+b/2,b*(d?.39:.43),st,p.w-b*.86),n.beginPath();const y=T+p.w-b*.38;if(n.moveTo(y-b*.1,h-1),n.lineTo(y,h+b*.07),n.lineTo(y+b*.1,h-1),Vt(n,st,b*.077),m&&t.levelTag!=="normal"&&Wo(n,m.x,m.y,m.h,t.levelTag,g),$2(n,t,v),!d)for(const[R,w,F]of[[0,"SCORE",String(t.score)],[1,"COMBO","x"+t.combo]]){const I=u-f*(R?.23:.69);ve(n,I-f*.207,h-b*.55,f*.414,b*1.1,b*.4,R?"#FFE7C6":"#FFEDBB","#E7BD83",1.3),Xe(n,w,I,h-b*.23,b*.24,an,f*.35),Xe(n,F,I,h+b*.19,b*.39,st,f*.35)}for(const R of i){if(!R.round)continue;const w=R.id.startsWith("tool:")?t.tools[R.id.slice(5)]:void 0,F=R.id==="ui:mute"&&r||R.id==="ui:haptics"&&!a,I=!Td(t,R.id);I&&(n.globalAlpha=.64);const P=R.id==="ui:autorotate"&&!t.autoRotate?{...R,id:"ui:resume"}:R;Za(n,d&&w!==void 0?{...P,radius:R.radius*.94}:P,R.id===s,F||I,w),n.globalAlpha=1,!I&&R.id==="tool:melt"&&t.gates.some(O=>O.locked)&&Va(n,R.x-R.radius*.79,R.y-R.radius*.52,R.radius*.38)}}function j2(n,e,t,i,s){n.save(),n.translate(e,t),n.scale(i,i);const r="M-68 -9Q0 28 68 -9";it(n,r,null,"#AF5129",10),it(n,r,null,"#FFD447",7),n.setLineDash([8,6]),n.lineDashOffset=-Math.sin(s*3.2)*56,it(n,r,null,"#FFFBE3",3),n.setLineDash([]);for(const a of[-1,1])n.save(),n.scale(a,1),it(n,"M54 -15L77 -13L65 6Z","#FFF678","#B7592A",2.6),n.restore();n.restore()}function ou(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),n.rotate(-.35);const s="M-5 24V5C-5 -2 5 -2 5 5V16C5 10 14 10 14 16C16 10 23 13 23 19C26 14 32 17 32 23V32Q32 38 26 45H3Q-1 42 -13 28C-19 21 -12 17 -5 24Z";n.translate(1,3),it(n,s,"#96482477"),n.translate(-1,-3),it(n,s,tt(n,20,24,ut,"#FFE1A3"),st,2.8),ve(n,1,42,27,9,4,"#FFB136",st,2.4),it(n,"M5 16V20M14 16V20M23 19V22",null,st,2.2),n.restore()}const lu=[["1. 1 CELL = 4 SHOTS","EACH CELL LOADS 4 RAPID SHOTS!","TAP TO SLIDE OR DRAG TO GATE","SAME COLOR MERGES 32-60+ AMMO!"],["2. FRONT BLAST","HITS FRONT CUBES ONLY (±52°)","CLEAR OUTER SHELL TO REVEAL INNER","TRAY JAMMED? UNDO OR RETRY"],["3. CONTINUOUS WAVES","NEW BLOCKS DROP IN AS YOU CLEAR","WATCH NEXT BAR FOR UPCOMING","MAKE ROOM FOR BIG BLOCKS"],["4. SPIN 360° & SPECIALS","DRAG 3D TOY TO AIM BACK","CLEAR TO THAW · KEY UNLOCKS","RAIL BLOCKS FOLLOW ARROWS"]];function ev(n,e,t,i){const{width:s,height:r,k:a,rows:o}=dc(e),l=o===4,c=4/o,h=(s-40-10*(c-1))/c,d=(r-154-10*(o-1))/o;n.save(),n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.translate(e.modal.x,e.modal.y),n.scale(a,a);const p=-s/2,m=-r/2;ve(n,p,m,s,r,28,"#FFF6DA"),Wa(n,p,m,s,r,13),Bi(n,p+39,m+38,17),Xe(n,"HOW TO PLAY",0,m+39,l?24:29,st);for(const[g,[v,...u]]of lu.entries()){const f=["#C8274B","#BD530A","#246FC1","#16775B"][g],M=p+20+h/2+g%c*(h+10),x=m+68+d/2+Math.floor(g/c)*(d+10);n.save(),n.translate(M,x),ve(n,-h/2,-d/2+3,h,d,16,"#EEC893"),ve(n,-h/2,-d/2,h,d,16,tt(n,-d/2,d,ut,"#FFFCF3"),"#E6B57C",1.6),n.save(),n.translate(l?-97:0,l?0:-19),n.scale(l?.76:1,l?.76:1),Yn(n,0,0,78,53,f+"18"),np(n,g),n.restore();const b=l?58:0,T=l?185:h-22;Xe(n,v,b,l?-34:-82,l?16.5:19,f,T,ut),u.forEach((S,_)=>{const y=l?-6+_*21:45+_*20;Xe(n,S,b,y,l?12.3:14,_?an:st,T)}),n.restore()}n.restore();for(const g of t){if(g.round){Za(n,g,i===g.id);continue}const v=g.id==="ui:close_rules",u=v?"#117646":cs,f=g.y-g.h/2+(i===g.id?3:0),M=g.x-g.w/2,x=v?tt(n,f,g.h,"#8CF0AE","#21C878","#129357"):tt(n,f,g.h,"#FFEEBB","#FFCF73","#F6A742");ve(n,M,f+4,g.w,g.h,g.h/2,u),ve(n,M,f,g.w,g.h,g.h/2,x,u,2),ve(n,M+9,f+3,g.w-18,g.h*.38,g.h/4,"#FFFFFF40"),Xe(n,g.label.toUpperCase(),g.x,f+g.h/2,(v?19:16)*a,v?ut:st,g.w*.86,v?u:void 0)}return"HOW TO PLAY. "+lu.flat().join(". ")}function Cd(n,e,t,i){const s=e.length*i*.8;Xe(n,e,-i*.79,t,i,an),Bi(n,s/2,t,i*.64)}function tv(n,e,t,i,s,r,a){const{x:o,y:l,width:c,height:h,k:d}=fc(e),p=Ua.map(()=>0);for(const[g,v]of Object.entries(r))p[Math.floor((Number(g)-1)/Oa)]+=v.stars;const m=p.reduce((g,v)=>g+v,0)+"/"+t.maxLevels*3;n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.save(),n.translate(o,l),n.scale(d,d),ve(n,0,0,c,h,26,tt(n,0,h,"#FFFDF5","#FFEDCB")),Wa(n,0,0,c,h,12),n.translate(c/2,0),Xe(n,"SELECT LEVEL",0,36,23,st),Cd(n,m,64,16),Bi(n,41-c/2,41,17);for(const[g,v]of["hard","relief","boss"].entries()){const u=e.portrait?24:29,f=(g-1)*u*3.95;Wo(n,f-u*(v==="relief"?1.6875:1.5),h-31-u/2,u,v)}n.restore();for(const g of i){if(g.round){Za(n,g,a===g.id);continue}const v=g.id.startsWith("chapter:"),u=Number(g.id.split(":")[1]),f=u===(v?s:t.level),[M,x,b,T]=f?v?["#78F2CE","#24BE99","#0B977F","#076652"]:["#FFF697","#FFD454","#FFAF2C","#B46C19"]:v?["#FFF5D9","#FFE6B3","#FFD394","#C78648"]:["#FFFFFF","#FFFAE8","#FFE9BE","#CF9058"];n.save(),n.translate(g.x,g.y+(a===g.id?3*d:0)),n.scale(d,d);const S=g.w/d,_=g.h/d,y=v?12:15;if(ve(n,-S/2,3-_/2,S,_,y,T),ve(n,-S/2,-_/2,S,_,y,tt(n,-_/2,_,M,x,b),T,1.8),ve(n,4-S/2,3-_/2,S-8,_*.37,y,"#FFFFFF40"),v)Xe(n,"CH"+u,0,-16,14,f?ut:st,S-9,f?T:void 0),Xe(n,Ua[u-1],0,1,e.portrait?10:12,f?ut:an,S-6,f?T:void 0),Xe(n,p[u-1]+"/30",-7,18,10,f?ut:st,S-23,f?T:void 0),Bi(n,e.portrait?19:23,18,6.3);else{const{levelTag:R}=Bn(u),w=r[u],F=e.portrait?5:0,I=(e.portrait?0:19)-(w?.bestMoves?8:0);Xe(n,g.label,e.portrait?-50:0,e.portrait?0:-20,e.portrait?21:23,st);for(let P=0;P<3;P++)Bi(n,F+(P-1)*22,I,9.5,P<(w?.stars??0));w?.bestMoves&&Xe(n,w.bestMoves+" MOVES",F,I+21,9,an,62),R!=="normal"&&Wo(n,S/2-36,e.portrait?-13:7-_/2,26,R,!0)}n.restore()}return"SELECT LEVEL · "+m+" ★ · "+i.filter(g=>g.id.startsWith("chapter:")).map((g,v)=>g.label+" "+p[v]+"/30 ★").join(" · ")+" · HARD · BONUS · BOSS"}function nv(n,e){Xe(n,"TRAY FULL!",0,-126,26,st),Xe(n,"NO MATCHING FRUIT!",0,-98,14,an);const t=(r,a,o)=>{ve(n,-140,a-21,280,42,16,r==="TRAY"?"#FFE2CB":"#DDF6C7"),Xe(n,r,-92,a,15,st);const l=Math.min(44,180/o.length);o.forEach((c,h)=>{const d=-26+h*l;Wt(n,d,a,17,Oi,Ze[c].dark,2),_i(n,c,d,a,29)})};t("TRAY",-59,e.cannons.flatMap(r=>r?[r.color]:[])),t("NEED",-10,gi.filter(r=>e.exposedColorCounts[r]));const i=e.failTip??"CHECK EXPOSED 3D COLORS FIRST!",s=306;ve(n,-s/2,24,s,44,22,"#FFF2C7","#E9AF59",1.8),Xe(n,i,0,46,13.5,st,s-24)}function iv(n,e,t,i,s,r,a){const{w:o,h:l,modal:c,modalScale:h}=e,d=t.status==="won",p=d&&(a||t.level===t.maxLevels),m=Object.values(s),g=m.reduce((f,M)=>f+M.stars,0),v=p?(m.length===t.maxLevels?"ALL ":"LEVEL ")+t.maxLevels+" CLEAR!":d?"SWEET VICTORY!":"TRAY FULL!",u=m.length+"/"+t.maxLevels+" LEVELS · "+g+"/"+t.maxLevels*3;if(n.fillStyle="rgba(74, 44, 42, 0.36)",n.fillRect(0,0,o,l),n.save(),n.translate(c.x,c.y),n.scale(h,h),ve(n,-170,-166,340,332,26,Ul),Wa(n,-172,-168,344,336,12),d){Xe(n,v,0,-125,25,st,280);for(const f of[-1,1,0])Bi(n,f*57,f?-74:-78,f?22:28,f+1<t.starsEarned);Xs(n,-92,-83,9,"#FFAC25"),Xs(n,91,-63,8,"#FFAC25"),ve(n,-137,-40,274,64,15,"#FFECCE"),Xe(n,"SCORE "+t.score,-65,p?-28:-24,15,st,130),Xe(n,"+"+t.efficiencyBonus+" BONUS",68,p?-28:-24,13,an,120),Xe(n,"MOVES "+t.moves,p?-65:-97,p?-9:5,11,an,65),Xe(n,"BEST "+(s[t.level]?.bestScore??t.score),p?68:-2,p?-9:5,12,an,91),p?Cd(n,u,11,14):Xe(n,"MIN "+(s[t.level]?.bestMoves??t.moves)+" MOVES",91,5,11,an,77)}else nv(n,t);n.restore();for(const f of i){const M=f===i[0],x=f.y-f.h/2+(r===f.id?3:0),[b,T,S,_]=M?d?["#A7F7A7","#28CF78","#16A563","#19613D"]:["#FFA891","#FF645F","#EF4544","#A72B34"]:d?["#F9CE89","#D88A46","#B96932","#7D421D"]:["#98E6FF","#38BDF8","#0284C7","#155883"],y=f.x-f.w/2,R=f.h/2;ve(n,y,x+3*h,f.w,f.h,R,_),ve(n,y,x,f.w,f.h,R,tt(n,x,f.h,b,T,S),_,1.8*h),ve(n,y+5*h,x+3*h,f.w-10*h,f.h*.39,R,"#FFFFFF3A"),Xe(n,f.label.toUpperCase(),f.x,x+f.h/2,h*(M?20:16.5),ut,f.w*.88,_)}return d?p?v+" · "+u+" ★":v:v+" "+t.failTip}function is(n,e,t){const{size:i,board:s}=n,r=t.side==="top"||t.side==="bottom"?e.cols:e.rows,a=i*((t.start+t.span/2)/r-.5),o=(n.boardRect.w+i)/4;switch(t.side){case"top":return Tt(s.x+a,s.y-o);case"bottom":return Tt(s.x+a,s.y+o);case"left":return Tt(s.x-o,s.y+a);case"right":return Tt(s.x+o,s.y+a)}}function sv(n,e,t){const i=t.side==="top"||t.side==="bottom",s=n.size*(t.span/(i?e.cols:e.rows)+.022),r=n.size*.096;return Ol(is(n,e,t),i?s:r,i?r:s)}function ko(n,e,t,i,s){const r=is(e,t,i),a=Ze[i.color],o=e.size/100,l=t.gates.some(d=>d.side===i.side&&d.id!==i.id),c=i.span*100/(i.side==="top"||i.side==="bottom"?t.cols:t.rows)-(l?2:0);n.save(),n.translate(r.x,r.y),n.scale(o,o);const h={top:0,right:.25,bottom:.5,left:.75}[i.side]*Gi;if(n.rotate(h),s){const d=.9+s*.85,p=l?.6:d;ve(n,-c/2-p,-2.6-d,c+p*2,5.2+d*2,2.4,"#FFBB37BC","#F46938",.52),Wt(n,0,0,4.2+d,"#FFF478","#F46938",.55),n.shadowBlur=0}ve(n,-c/2,-2.5,c,5.2,1,tt(n,-2.5,5.2,a.light,a.main,a.dark),s?"#FFFADD":a.deep,s?.74:.37),ve(n,-c/2+1,-1.87,c-2,.91,.45,"#FFFFFF61");for(const d of[-1,1]){ve(n,d*(c/2-.86)-1.2,-3.04,2.4,6.18,.8,tt(n,-3.04,6.18,"#FFF9CB",Ad,uc),cs,.35);for(const p of[.225,.352]){const m=d*c*p;n.beginPath(),n.moveTo(m-1.35,.85),n.lineTo(m,-.55-s*.3),n.lineTo(m+1.35,.85),Vt(n,"#FFFEF3E0",.73)}}n.rotate(-h),e.portrait&&i.side==="bottom"&&n.scale(.79,.79),Wt(n,0,0,4.15,a.light,a.deep,.4),Wt(n,0,0,3.63,"#FFF5DE",ut,.42),i.locked?ql(n,0,0,4.03):_i(n,i.color,0,0,5.6),n.restore()}function cu(n,e,t,i,s=!1){const{board:r,rail:a,slots:o,size:l,step:c,portrait:h}=e,d=Math.min(c*.183,l*.054),p=h?r.y-a.y:a.x-r.x,m=e.boardRect.w/2,g=t.gates.filter(f=>f.side===(h?"top":"right")).length>1,v=!h&&g?-m-d*.36:-m+1,u=h?v-13:-p+c*.51;n.save(),n.translate(r.x,r.y),h||n.rotate(Math.PI/2);for(const f of t.cannons){if(s||!f||f.state!=="charging")continue;const M=t.gates.find(B=>B.id===f.sourceGateId),x=is(e,t,M),b=h?x.x-r.x:x.y-r.y,T=h?x.y-r.y:r.x-x.x;if(T<-.5*l)continue;const S=T>l*.5,_=Math.sign(b)||-1,y=h?_<0?"left":"right":_<0?"top":"bottom",R=t.gates.filter(B=>B.side===y&&(S||(h?B.start<M.start:B.start>M.start))).length,w=Math.min(d*.42,h?(e.w/2-m)/5:3.8,5.6),F=_*(m+w*(1.65+R*1.28)),I=-m-w*(.8+R*1.25),P=_*c*(1.75+R*.12),O=h?-m-14-R*4:-p+c*.45,k=h&&!e.sideTools?m-w*.12:m+w*.8,K=[Tt(b,T)];S?K.push(Tt(b,k),Tt(F,k)):K.push(Tt(F,T)),K.push(Tt(F,I),Tt(P,I),Tt(P,O)),Xc(n,K,w,f.color,Math.min(1,f.chargeProgress*2),!1,i,!1)}s&&!h&&g&&ve(n,-l/4,v-2,l/2,d*.48,4,hc,cs,1.4);for(const[f,M]of t.cannons.entries()){if(!s&&!M)continue;const x=(f-1.5)*c,b=h?x:(f-1.5)*l*(g?.136:.166),T=(u-v)*.31,S=[[b,v],[b,v+T],[x,u-T],[x,u]];n.globalAlpha=!s&&M?.state==="waiting"?.5:1,Xc(n,S,d,M?.color??gi[f],s?0:M.chargeProgress,!1,i,!1)}if(n.restore(),!s)for(const[f,M]of t.cannons.entries()){if(M?.chargeProgress!==1)continue;const x=M.state==="waiting",b=x&&t.exposedColorCounts[M.color]>0,T=o[f],S=(v+u)/2,_=h?T.x-c*.06:r.x-S,y=h?e.boardRect.y-8:T.y,R=Math.min(c*.0116,h?.57:Math.abs(u-v)/55,1.19);n.save(),n.translate(_,y),n.rotate(h?0:.08),n.scale(R,R),ve(n,-27,-11,54,24,8,"#C17026","#984A21",1.6),ve(n,-27,-12,54,22,8,tt(n,-12,23,"#FFF69E","#FFC038"),"#C17026",1.5),b?(Xe(n,"TURN",6,-1,12,st,34),n.translate(-18,-1),n.scale(.37,.37),mc(n,st)):Yt(n,x?"WAIT":"100%",0,-1,13.4,x?st:ut,x?void 0:st),n.restore()}}function rv(n,e,t){const{board:i,size:s}=e,r=i.x-s/2,a=i.y-s/2,o=(e.boardRect.w-s)/2,l=s/t.cols;ve(n,r-o,a-o,s+2*o,s+2*o,o*1.84,Ii.bevel),Wa(n,r-o,a-o,s+2*o,s+2*o,o);for(let c=0;c<t.rows;c++)for(let h=0;h<t.cols;h++){const d=r+h*l,p=a+c*l,m=(c+h)%2?Ii.tile:Ii.tileAlt;ve(n,d+1,p+1,l-2,l-2,l*.14,"#FFFAE4"),ve(n,d+1,p+1,l-2,l*.975-2,l*.14,tt(n,p,l,"#F8DFB7",m,m))}}function Ls(n,e,t,i){const s=(g,v)=>e.cells.some(u=>u.dr===g&&u.dc===v),r=e.cells[0],a=e.axisLock?e.hasKey?e.cells.at(-1):r:void 0;for(const g of e.cells){const{dr:v,dc:u}=g,f=t.x+u*i,M=t.y+v*i;wi(n,f,M,i,e.color,{connectLeft:s(v,u-1),connectRight:s(v,u+1),connectTop:s(v-1,u),connectBottom:s(v+1,u)}),e.iceCount&&Au(n,f,M,i,e.iceCount)}e.hasKey&&Va(n,t.x+(r.dc+.78)*i,t.y+(r.dr+.22)*i,i*.22),a&&Tu(n,t.x+(a.dc+.5)*i,t.y+(a.dr+.5)*i,i,e.axisLock==="vertical");const o=e.cells.filter(g=>g!==a&&!(e.hasKey&&g===r)),l=o.find(g=>o.some(v=>v.dr===g.dr&&v.dc===g.dc+1)),c=!l&&!e.iceCount&&o.find(g=>o.some(v=>v.dc===g.dc&&v.dr===g.dr+1)),h=l||c||o[0]||r,d=t.x+(h.dc+(l?1:.5))*i,p=l?e.iceCount?.32:.5:c?1:.23,m=t.y+(h.dr+p)*i;yu(n,d,m,i,e.ammo)}function ua(n,e,t,i,s,r){n.save(),n.translate(t.x,t.y),Eu(n,e.cells,i),n.lineCap="round",Vt(n,"#FB70299C",i*(.074+r*.035)),Vt(n,s,i*(.033+r*.024)),n.restore()}function hu(n,e,t,i,s){const r=Math.hypot(e.x-t.x,e.y-t.y);if(r<1)return;n.save(),n.translate(e.x,e.y),n.rotate(Math.atan2(t.y-e.y,t.x-e.x));const a=Math.min(r,i),o=r-(.22+.06*Math.sin(s*5))*a;n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(o*.48,-a*.31,o,0),n.lineCap=n.lineJoin="round",n.setLineDash([a*.105,a*.146]),n.lineDashOffset=-s*a*.68,Vt(n,"#FFF9BEAD",a*.18),Vt(n,"#E95E37",a*.125),Vt(n,"#FFEB69",a*.071),n.setLineDash([]),n.translate(o,0),n.rotate(Math.atan2(a*.62,o*1.04)),n.beginPath(),n.moveTo(-a*.19,-a*.177),n.lineTo(a*.098,0),n.lineTo(-a*.19,a*.177),n.closePath(),Fr(n,"#FFDE44","#E95E37",a*.04),n.restore()}function zo(n){return n.portrait?n.dockRect.h/98:n.step/80}function av(n,{x:e,y:t,w:i,h:s},r){const a=t+s/2,o=s*.11,l=i*.2,c=i*.17;if(ve(n,e,t+2,i,s-3,s/2,uc,cs),ve(n,e,t+1,i,s-4,s/2,tt(n,t,s,ut,Oi),_r),ve(n,e+o,t+o,l-o,s-o*2-1,s/2,tt(n,t,s,"#FFEE93","#FFB231"),"#DF8D30"),Xe(n,"NEXT",e+(l+o)/2,a,s*.44,st,l-o*3),!r.length){Xe(n,"ALL ON BOARD",e+(i+l)/2,a,s*.42,an,i-l-o*4);return}const h=Math.min(r.length,3),d=(i-l-c)/3;for(let m=0;m<h;m++){const g=r[m],v=e+l+(m+(3-h)/2)*d;m&&ve(n,v,t+s*.24,1.4,s*.46,1,"#E7BF8C"),pa(n,v+o,t+1,d-o*2,s-3,g.color,g.cells,{hasKey:g.hasKey,iceCount:g.iceCount,axisLock:g.axisLock,showCount:!0})}const p=r.length>h?"+"+(r.length-h):String(h);ve(n,e+i-c,t+o,c-o,s-o*2-1,s/2,an,cs),Xe(n,p,e+i-(c+o)/2,a,s*.45,ut,c-o*3,st)}function ov(n,e,t){n.save(),n.translate(e.x,e.y+t*.063),n.scale(t/100,t/100),Yn(n,0,4,40,24,"#FFF1BC","#DA9254",1.7),Yn(n,0,1,40,24,tt(n,-23,48,"#FBCB90","#FFDE9B"),"#A96236",1.8),Yn(n,0,0,33.5,18.7,tt(n,-19,39,"#A65931","#EEB06E"),"#A45C30",1.45),n.clip(),Yn(n,0,7,32,17.5,tt(n,-12,33,"#D89153","#F1BD80"),"#BA6F3A",1.35),Yn(n,0,7.5,8,4,"#B8663454");for(let i=-1;i<=1;i++)Yn(n,i*8,i?1:-1,2.9,2.4,"#B8663454");n.restore()}function Fd(n,e){const t=gi.filter(h=>e.exposedColorCounts[h]),{chip:i,portrait:s,hero:r,stageRect:a}=n,o=n.sideTools?a.x/2:i*1.39,l=i*2.34,c=i*1.34;return t.map((h,d)=>{const p=s?d%2?n.w-o:o:r.x+(d-(t.length-1)/2)*2.49*i,m=a.y+a.h-(s?i*(.85+1.44*Math.floor(d/2)):n.stageFooter/2);return{color:h,x:p-l/2,y:m-c/2,w:l,h:c}})}function uu(n,e,t,i){for(const{color:s,x:r,y:a,w:o,h:l}of Fd(e,t)){const c=Ze[s];if(n.save(),n.translate(r+o/2,a+l/2),n.scale(e.chip/40,e.chip/40),t.frontFacingColorCounts[s]&&(ve(n,-45,-25,90,50,25,"#FFE941","#E68D0A",2.5),ve(n,-43,-23,86,46,23,"#FFF8B7","#FFF976",2)),i){const h=2.3+2.7*i;ve(n,-40-h,-20-h,80+h*2,40+h*2,24+h,"#FFDE53","#EF6234",3)}ve(n,-40,-16,80,39,20,"#C374464F"),ve(n,-40,-20,80,40,20,tt(n,-20,40,c.light,c.main,c.dark),ut,3),Wt(n,-19,0,16,Oi,ut,1.2),_i(n,s,-19,0,27.5),Yt(n,String(t.exposedColorCounts[s]),15,0,18,ut,st,33),n.restore()}}function In(n,e,t){const i=n.cells.reduce((o,l)=>o+l.dc,0)/n.cells.length,s=n.cells.reduce((o,l)=>o+l.dr,0)/n.cells.length,r=n.cells.reduce((o,l)=>Math.hypot(l.dc-i,l.dr-s)<Math.hypot(o.dc-i,o.dr-s)?l:o),a=Math.abs(r.dc-i)<=.5&&Math.abs(r.dr-s)<=.5;return Tt(e.x+((a?i:r.dc)+.5)*t,e.y+((a?s:r.dr)+.5)*t)}function Ld(n,e){return e.merged===!0&&(n.cannons[e.slotIndex]?.ammo??0)>=32}function Aa(n){const{elapsed:e,slideSec:t,waypoints:i,drain:s}=n,r=t?Math.min(1,e/t):1,a=s?Math.max(0,Math.min(1,(e-t)/s.suctionSec)):0,o=(r-Math.sin(Gi*r)*.28/Gi)*(i.length-1),l=Math.min(Math.floor(o),i.length-1),c=i[l],h=i[l+1]??c,d=.42*a*a,p=r<1||!s?"slide":"suction";return{r:c.r+(h.r-c.r)*(o-l)+d*(s?.exitVector.dr??0),c:c.c+(h.c-c.c)*(o-l)+d*(s?.exitVector.dc??0),horizontal:c.c!==h.c||c===h&&!!s?.exitVector.dc,progress:r,suction:a,phase:p,i:l}}function lv(n,e){const{i:t}=Aa(n);for(let i=t;i<n.waypoints.length;i++){const{r:s,c:r}=n.waypoints[i];if(n.block.cells.some(a=>e.cells.some(o=>s+a.dr===e.r+o.dr&&r+a.dc===e.c+o.dc)))return!0}return!1}class cv{constructor(e,t,i){N(this,"ctx");N(this,"playLabel");N(this,"staticCache",document.createElement("canvas"));N(this,"cachedLevel",0);N(this,"boardLayer",document.createElement("canvas"));N(this,"boardKey","");N(this,"winRevealTimer",or);N(this,"hintStart",0);N(this,"waitStart",-1/0);N(this,"waitColor");N(this,"frost");N(this,"justCompletedAll",!1);N(this,"stage",new F2);N(this,"vfx",new O2);N(this,"slides",new Map);N(this,"spawns",new Map);N(this,"lastSlide");N(this,"totalAnimatedDrains",0);N(this,"scoreBadge");N(this,"barrels",Array.from({length:4},()=>({angle:0,kick:0,mergePulse:0,firedAt:-1/0})));N(this,"pulsePhase",0);N(this,"shakePx",0);N(this,"l");N(this,"time",0);N(this,"dpr",1);N(this,"buttons",[]);N(this,"drag");N(this,"pressed","");N(this,"selectedChapter",0);N(this,"rulesOpen",!1);N(this,"records",{});this.canvas=e,this.state=t,this.tutorial=i;const s=e.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!s)throw new Error("2D Canvas context unavailable");this.ctx=s,this.playLabel=e.ariaLabel,this.resize()}get selecting(){return this.selectedChapter!==0}resize(){const e=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2),this.l=q2(Math.max(1,e.width),Math.max(1,e.height)),this.canvas.width=this.staticCache.width=Math.ceil(this.l.w*this.dpr),this.canvas.height=this.staticCache.height=Math.ceil(this.l.h*this.dpr),this.boardLayer.width=this.boardLayer.height=Math.ceil(this.l.size*1.22*this.dpr),this.cachedLevel=0,this.boardKey="",this.cacheScene(),this.vfx.clear(),this.stage.reset(this.state,this.l.portrait&&!this.l.sideTools)}cacheScene(){const e=this.staticCache.getContext("2d",{alpha:!1,willReadFrequently:!0});for(const d of[this.ctx,e])d.setTransform(this.dpr,0,0,this.dpr,0,0),d.lineCap=d.lineJoin="round";Z2(e,this.l);const{board:t,h:i,shelf:s,toolD:r,portrait:a}=this.l,o=r*4.44;this.l.sideTools||su(e,t.x-o/2,i-s*.59,o,s*1.1,s*.29,4);const{slots:l,step:c}=this.l,h=ru(this.l);su(e,h.x,h.y,h.w,h.h,c*.27,a?4:c*.095),rv(e,this.l,this.state),cu(e,this.l,this.state,0,!0);for(const d of l)ov(e,d,a?Math.min(c,h.h*1.63):c);this.cachedLevel=this.state.level}reset(e){this.state=e,this.slides.clear(),this.spawns.clear(),this.lastSlide=void 0,this.shakePx=this.pulsePhase=0,this.cachedLevel!==e.level&&this.cacheScene(),this.scoreBadge=this.frost=void 0,this.waitStart=-1/0,this.skipReveal(),this.boardKey="",this.justCompletedAll=!1,this.vfx.clear(),this.drag=void 0,this.pressed="",this.selectedChapter=0,this.rulesOpen=!1,this.stage.reset(e,this.l.portrait&&!this.l.sideTools),this.barrels.forEach((t,i)=>{t.kick=t.mergePulse=0,t.firedAt=-1/0,t.angle=this.aim(i,this.l.hero)})}enabled(e){return Td(this.state,e)}skipReveal(){this.winRevealTimer=or}pulseHint(){this.hintStart=this.time}waitForSlot(e){this.waitColor=e,this.waitStart=this.time}knock(e){this.frost={id:e.id,time:this.time};const t=In(e,this.blockPosition(e),this.cell),i=Math.max(95,Math.min(this.l.w-95,t.x));this.vfx.emitPopup(i,Math.max(this.l.hud+76,t.y-this.cell*.3),"FROZEN "+e.iceCount,"blue")}get stageRect(){return this.l.stageRect}isWebGLActive(){return this.stage.isWebGLActive()}adjustPitch(e){this.stage.adjustPitch(e)}get cell(){return this.l.size/this.state.cols}corner(e){const{board:t,size:i}=this.l;return Tt(t.x-i/2+e.c*this.cell,t.y-i/2+e.r*this.cell)}blockPosition(e){const t=this.slides.get(e.id),i=this.corner(this.drag?.id===e.id?this.drag:t?Aa(t):e);if(this.frost?.id===e.id){const s=this.time-this.frost.time;i.x+=Math.sin(s*96)*Math.exp(-s*12)*this.cell*.12}return i}blockTarget(e){const t=In(e,this.blockPosition(e),this.cell);return{id:"tap_block:"+e.id,label:e.color+" · "+e.ammo,...t,radius:this.cell*.42}}isBlockInteractable(e){const t=this.spawns.get(e);return!t||(t.elapsed??0)>0}blockAt(e,t){if(!(this.rulesOpen||this.selecting||this.state.status!=="playing"))return this.state.blocks.find(i=>{if(!this.isBlockInteractable(i.id))return!1;const s=this.blockPosition(i);return i.cells.some(({dr:r,dc:a})=>Math.abs((e-s.x)/this.cell-a-.5)<=.5&&Math.abs((t-s.y)/this.cell-r-.5)<=.5)})}getLayoutMetrics(){const{w:e,h:t,portrait:i,hudRect:s,stageRect:r,nextRect:a,dockRect:o,boardRect:l,toolsRect:c}=this.l,h={hudRect:s,stageRect:r,nextRect:a,dockRect:o,boardRect:l,toolsRect:c};function d(M){const x=[];return M.forEach(([b,T],S)=>{for(const[_,y]of M.slice(S+1))Math.min(T.x+T.w,y.x+y.w)-Math.max(T.x,y.x)>1e-6&&Math.min(T.y+T.h,y.y+y.h)-Math.max(T.y,y.y)>1e-6&&x.push([b,_])}),x}const p=this.buttons.map(({id:M,x,y:b,w:T,h:S})=>[M,{x:x-T/2,y:b-S/2,w:T,h:S}]),m=Fd(this.l,this.state),g=!this.rulesOpen&&!this.selecting&&this.state.status==="playing",{tagRect:v,progressRect:u}=Rd(this.l,this.state,g?this.buttons:Bo(this.l,{...this.state,status:"playing"},0));if(g){v&&p.push(["levelTag",v]),p.push(["progress",u],["next",a]);for(const M of m)p.push(["chip:"+M.color,M])}const f=d(p);return{viewportW:e,viewportH:t,portrait:i,...structuredClone(h),tagRect:v,progressRect:u,chipRects:m,boardWidthRatio:l.w/e,stageHeightRatio:r.h/t,boardHeightRatio:l.h/t,overlapCount:d(Object.entries(h)).length+f.length,buttonOverlaps:f}}get sliding(){return this.slides.size>0}getSlideAnimTelemetry(){const e=this.lastSlide;return{last:e?{blockId:e.block.id,color:e.block.color,waypoints:e.waypoints.map(t=>({...t})),waypointCount:e.waypoints.length,durationMs:Math.round(e.slideSec*1e3),suctionMs:Math.round((e.drain?.suctionSec??0)*1e3),frameSampleCount:e.samples.length,samplePositions:e.samples.map(t=>({...t})),completed:e.completed}:null,active:Array.from(this.slides,([t,i])=>{const{phase:s,progress:r,suction:a,r:o,c:l}=Aa(i);return{blockId:t,phase:s,progress:s==="slide"?r:a,r:o,c:l}}),spawns:Array.from(this.spawns,([t,{elapsed:i}])=>({blockId:t,waiting:i===null,progress:(i??0)/ha,durationMs:ha*1e3})),mergePulse:this.barrels.map(t=>t.mergePulse),totalAnimatedDrains:this.totalAnimatedDrains}}getControls(){return this.buttons.map(({id:e,label:t,x:i,y:s,radius:r})=>({id:e,label:t,x:i,y:s,radius:r}))}controlAt(e,t){return this.buttons.find(i=>i.round?Math.hypot(e-i.x,t-i.y)<=i.radius:Math.abs(e-i.x)<=i.w/2&&Math.abs(t-i.y)<=i.h/2)}outsideRules(e,t){const{width:i,height:s,k:r}=dc(this.l);return Math.abs(e-this.l.modal.x)>i*r/2||Math.abs(t-this.l.modal.y)>s*r/2}outsideModal(e,t){const i=fc(this.l);return e<i.x||t<i.y||e>i.x+i.width*i.k||t>i.y+i.height*i.k}aim(e,t){const i=this.l.slots[e];return Math.atan2(t.y-i.y,t.x-i.x)}effect(e,t){const{slots:i,hero:s,stageW:r,stageH:a}=this.l,o=this.state;switch(e.type){case"block_spawned":this.spawns.set(e.blockId,{event:e,elapsed:null});break;case"block_moved":case"sand_drain":{const l=t.blocks.find(d=>d.id===e.blockId),c=e.type==="sand_drain"?e:void 0;if(this.slides.delete(l.id),this.spawns.delete(l.id),c&&(this.waitStart=-1/0,this.barrels[c.slotIndex].mergePulse=c.merged?1:0,c.merged)){const d=i[c.slotIndex];Ld(o,c)&&(this.shakePx=3.5),this.vfx.emitCannonMerge(d.x,d.y,c.color,c.ammo,Y2(this.l,d))}if(!c&&!e.slideSec)break;const h={block:l,drain:c,waypoints:e.path,slideSec:e.slideSec,elapsed:0,samples:[],completed:!1};this.slides.set(l.id,h),c&&this.totalAnimatedDrains++,this.lastSlide=h;break}case"cannon_fire":{const l=this.stage.projectVoxelToScreen(e.gx,e.gy,e.gz,this.stageRect),c=i[e.slotIndex],h=this.barrels[e.slotIndex];h.firedAt=e.elapsedSec,this.barrels.some(p=>p!==h&&e.elapsedSec-p.firedAt<o.fireInterval*1.5)&&(this.shakePx=Math.max(this.shakePx,o.levelTag==="boss"?2.6:1.8)),h.kick=1,h.angle=this.aim(e.slotIndex,l);const d=(40-6*h.kick)*zo(this.l);this.vfx.emitBeam(c.x+d*Math.cos(h.angle),c.y+d*Math.sin(h.angle),l.x,l.y,e.color);break}case"voxel_shatter":{o.levelTag==="boss"&&(this.shakePx=Math.max(this.shakePx,1.6));const l=this.scoreBadge,c=l&&this.time-l.time<=.18?l.points:0;this.scoreBadge={points:c+e.damagePopup,time:this.time};break}case"ice_melt":{const l=o.blocks.find(h=>h.id===e.blockId),c=In(l,this.blockPosition(l),this.cell);this.vfx.emitIceBurst(c.x,c.y);break}case"gate_unlock":{const l=is(this.l,o,o.gates.find(c=>c.id===e.gateId));this.vfx.emitKeyBurst(l.x,l.y);break}case"level_won":o.levelTag==="boss"&&(this.shakePx=3.5),this.winRevealTimer=0,this.vfx.emitVictoryBurst(s.x,s.y,r,a);break}}drawTurnHint(){const{ctx:e,l:t,time:i}=this,s=Math.min(t.stageW/300,t.stageH/350,1.3);e.save(),e.translate(t.hero.x,t.hud+t.stageH-t.stageFooter-s*(31+3*Math.sin(i*5))),e.scale(s,s),ve(e,-94,-15,188,32,16,"#AE581D"),ve(e,-94,-17,188,31,16,tt(e,-17,31,"#FFF9BA","#FFD23D"),"#C57026",1.7),Xe(e,"ROTATE TO AIM",0,-1,13.5,st,132);for(const r of[-1,1])e.save(),e.translate(r*77,-1),e.scale(r*.53,.53),mc(e,st),e.restore();e.restore()}drawTiles(){const{l:e,state:t,cell:i,ctx:s}=this,r=this.tutorial.step===1?Bn(t.level).tutorialHint?.blockId:void 0,a=Math.round((e.board.x-e.size*.61)*this.dpr)/this.dpr,o=Math.round((e.board.y-e.size*.61)*this.dpr)/this.dpr,l=t.blocks.filter(d=>d.id!==r&&d.id!==this.drag?.id&&d.id!==this.frost?.id&&!this.slides.has(d.id)&&!this.spawns.has(d.id)),c=t.gates.map(d=>+d.locked).join("")+"/"+l.map(d=>d.id+":"+d.r+","+d.c+","+d.iceCount).join("/");if(c!==this.boardKey){const d=this.boardLayer.getContext("2d",{willReadFrequently:!0});d.resetTransform(),d.clearRect(0,0,this.boardLayer.width,this.boardLayer.height),d.scale(this.dpr,this.dpr),d.translate(-a,-o);for(const p of l)Ls(d,p,this.corner(p),i);d.lineCap=d.lineJoin="round";for(const p of t.gates)ko(d,e,t,p,0);this.boardKey=c}const h=this.boardLayer.width/this.dpr;this.ctx.drawImage(this.boardLayer,a,o,h,h);for(const d of t.blocks){if(l.includes(d)||this.slides.has(d.id)||d.id===this.drag?.id)continue;const p=this.spawns.get(d.id);if(d.id===r){const m=this.blockPosition(d),g=In(d,m,i);s.save(),s.translate(g.x,g.y),s.scale(this.breathScale,this.breathScale),s.translate(-g.x,-g.y),Ls(s,d,m,i),s.restore()}else p?p.elapsed!==null&&p.elapsed>0&&this.drawSpawn(d,p.elapsed/ha):Ls(s,d,this.blockPosition(d),i)}}drawSpawn(e,t){const{ctx:i,cell:s}=this,r=this.corner(e),a=In(e,r,s),o=1+2.70158*(t-1)**3+1.70158*(t-1)**2,l=.58+.42*o;i.save(),i.globalAlpha=Math.min(1,.3+t*3),i.beginPath();for(const{dr:c,dc:h}of e.cells)i.rect(r.x+h*s,r.y+c*s,s,s);i.clip(),i.translate(a.x,a.y-(1-o)*s*.26),i.scale(l,l),i.translate(-a.x,-a.y),Ls(i,e,r,s),i.restore(),i.save(),i.globalAlpha=1-t*t,i.shadowColor="#FFA917",i.shadowBlur=s*.22,ua(i,e,r,s,"#FFFA99",1-t),i.restore()}drawSlide(e){const{ctx:t,cell:i}=this,{block:s,elapsed:r,samples:a}=e,{r:o,c:l,progress:c,suction:h,horizontal:d,phase:p,i:m}=Aa(e),g=r*1e3;a.at(-1)?.tMs!==g&&a.push({tMs:g,r:o,c:l,phase:p});const v=this.corner({r:o,c:l}),u=In(s,v,i),f=Ze[s.color];if(t.save(),e.waypoints.length>1){t.globalAlpha=1-h,t.beginPath();for(let T=0;T<=m;T++){const S=In(s,this.corner(e.waypoints[T]),i);t.lineTo(S.x,S.y)}t.lineTo(u.x,u.y),t.shadowColor=f.main,t.shadowBlur=i*.22,Vt(t,f.main+"59",i*.23),t.shadowBlur=0,t.setLineDash([i*.09,i*.18]),Vt(t,f.main,i*.11),Vt(t,"#FFFCDF",i*.05),t.setLineDash([])}const M=.07*Math.sin(c*Math.PI),x=(1+M)*(1-h*.94),b=(1-M*.55)*(1-h*.62);if(h&&e.drain){const{dr:T,dc:S}=e.drain.exitVector;T&&(u.y=v.y+i*(.5+T*Math.max(...s.cells.map(_=>_.dr*T)))),S&&(u.x=v.x+i*(.5+S*Math.max(...s.cells.map(_=>_.dc*S))))}t.globalAlpha=1-h*h,t.translate(u.x,u.y),t.scale(d?x:b,d?b:x),t.translate(-u.x,-u.y),Ls(t,s,v,i),t.restore()}drawBoard(){const{ctx:e,state:t,l:i,drag:s,cell:r,time:a}=this,o=a-this.hintStart,l=Math.cos(o*5.2)*.5+.5,c=this.pressed==="tool:melt"?Vl(t):null,h=s||c?void 0:t.hintMove;this.drawTiles();for(const _ of t.gates){const y=h?.gateId===_.id||!s?.outside&&s?.gateId===_.id,R=s?.readyGateId===_.id||c&&"gateId"in c&&c.gateId===_.id;(R||y)&&ko(e,i,t,_,R?1.6+l:.45+.5*l)}if(c&&"blockId"in c){const _=t.blocks.find(y=>y.id===c.blockId);ua(e,_,this.blockPosition(_),r,"#FFED6A",1.5+l)}const d=t.blocks.find(_=>_.id===s?.id);if(s&&d){const _=Ze[d.color],y=new Set;for(const R of s.reachable)for(const w of d.cells){const F=R.r+w.dr,I=R.c+w.dc,P=F*t.cols+I;if(y.has(P))continue;y.add(P);const{x:O,y:k}=this.corner({r:F,c:I});ve(e,O+3,k+3,r-6,r-6,r*.12,_.main+"27",_.light+"59")}}for(const _ of this.slides.values())_.block.id!==d?.id&&this.drawSlide(_);if(d){const _=this.blockPosition(d);Ls(e,d,_,r),ua(e,d,_,r,Oi,.6)}const p=t.blocks.find(_=>_.id===h?.blockId);if(!h||!p)return;const m=this.blockPosition(p),g=t.hintMove?"#FF9F24":"#FFD83A";ua(e,p,m,r,g,l);const v=t.gates.find(_=>_.id===h.gateId),u=In(p,m,r);let f;if(v)f=is(i,t,v);else if(t.hintMove){const{targetR:_,targetC:y}=t.hintMove,R=this.corner({r:_,c:y});f=In(p,R,r),e.save();for(const{dr:w,dc:F}of p.cells){if(p.cells.some(O=>p.r+O.dr===_+w&&p.c+O.dc===y+F))continue;const I=R.x+F*r,P=R.y+w*r;kn(e,I+3,P+3,r-6,r-6,r*.13),Fr(e,"#FFDF517A","#E24928",r*(.098+l*.04)),e.setLineDash([r*.17,r*.12]),e.lineDashOffset=-o*r*.58,Vt(e,"#FFFF82",r*.063),e.setLineDash([])}e.restore()}else return;const M=f.x-u.x,x=f.y-u.y,b=r/(Math.hypot(M,x)||r),T=p.axisLock&&p.cells.length===1?.28:0,S=v?.21:.04;u.x+=(M*S-x*T)*b,u.y+=(x*S+M*T)*b,hu(e,u,f,r,o)}get breathScale(){return 1+.045*Math.sin(this.pulsePhase)}tutorialFocus(){const{tutorial:e,l:t,cell:i,state:s}=this,{age:r,step:a}=e;if(!a&&(!e.mechanicToast||r+1e-9>=G2))return;if(a<=1){const v=a?Bn(s.level).tutorialHint:void 0,u=s.blocks.find(P=>P.id===(v?.blockId??e.mechanicBlockId));if(!u)return;const f=s.gates.find(P=>P.id===(v?.gateId??e.mechanicGateId)),M=this.blockPosition(u),x=X2(u,M,i),b=f&&sv(t,s,f),T=i*.21;if(!a||!f)return{kind:"mechanic",targetRect:x,radius:T,secondary:b,block:u,pos:M,hand:null};const S=In(u,M,i),_=is(t,s,f);_.x=Math.max(_.x-i,Math.min(_.x+i,S.x));const y=r%1.85,R=Math.min(1,y/.5),w=Math.max(0,Math.min(1,(y-.35)/1.12)),F=w*w*(3-2*w),I=this.drag?null:Tt(S.x+(_.x-S.x)*F-i*.16*Math.sin(Math.PI*F),S.y+(_.y-S.y+i*.14)*F-i*.11*Math.cos(R*Gi)*(1-F));return{kind:"load",targetRect:x,radius:T,secondary:b,gate:f,block:u,from:S,to:_,hand:I,tap:R,cycle:y}}const o=t.stageH-t.stageFooter,l=Ol(t.hero,Math.min(t.stageW*.9,o*.94),o*.94),c=l.w*.32;if(a===2){const v=t.slots[e.slot],u=zo(t)*44,f=s.cannons[e.slot]&&Ol(Tt(v.x,v.y-u*.1),2*u,u*1.82);return{kind:"front",targetRect:f||l,radius:f?u*.85:c,secondary:f?l:void 0,hand:null}}const h=t.portrait?(t.w/2-t.chip*2.6)/110:2.25,d=Math.min(o/250,t.stageW/264,h),p=t.hud+o*.775,m=Math.sin(r*3.2),g=Tt(t.hero.x+m*60*d,p+d*(9-14*m*m));return{kind:"rotate",targetRect:l,radius:c,scale:d,cy:p,hand:g}}getTutorialVisuals(){const e=this.tutorialFocus(),t=this.pulsePhase,i=e?.62+.38*(.5-.5*Math.cos(t)):0;return{spotlightActive:!!e&&e.kind!=="mechanic",mechanicFlashActive:e?.kind==="mechanic",pulsePhase:t,pulseAlpha:i,handX:e?.hand?.x??null,handY:e?.hand?.y??null,targetRect:e?.targetRect??null,targetScale:e?.kind==="load"&&this.drag?.id!==e.block.id&&!this.slides.has(e.block.id)?this.breathScale:1}}drawFocus(){const e=this.tutorialFocus();if(!e)return;const{ctx:t,l:i,cell:s,state:r,pulsePhase:a}=this,{hero:o,stageRect:l}=i,{targetRect:c,radius:h}=e,{age:d}=this.tutorial,p=.5-.5*Math.cos(a),m=(v,u)=>Yf(t,v.x,v.y,v.w,v.h,u,a);if(e.kind==="mechanic"){qf(t,e.pos.x,e.pos.y,e.block.cells,s,a),e.secondary&&m(e.secondary,s*.18);return}if(t.save(),iu(t,i,c,h),e.secondary&&iu(t,i,e.secondary,e.kind==="front"?e.secondary.w*.32:s*.2),t.fillStyle="rgba(26, 13, 8, 0.56)",t.fillRect(0,0,i.w,i.h),t.restore(),t.save(),t.beginPath(),t.rect(0,i.hud,i.w,i.h-i.hud),t.clip(),m(c,h),t.shadowColor="#FFAB09",t.shadowBlur=6+13*p,e.kind==="load"){const{gate:v,from:u,to:f,tap:M,hand:x,cycle:b}=e;ko(t,i,r,v,.65+p*1.5),x&&(hu(t,Tt(u.x,u.y-s*.18),f,s,d*1.8),M<1&&(t.globalAlpha=1-M,Wt(t,u.x,u.y,s*(.13+M*.55),"#FFF6A650",ut,4)),t.shadowBlur=0,t.globalAlpha=Math.min(1,(1.85-b)*4.5),ou(t,x.x,x.y,Math.min(1.42,s/42)*(1-.2*Math.sin(M*Math.PI))))}else if(e.kind==="front"){const v=Math.min(l.w,l.h-i.stageFooter)*.285,u=l.y+(l.h-i.stageFooter)*.907;t.beginPath(),t.moveTo(o.x-v,u-v*.31),t.quadraticCurveTo(o.x,u+v*.3,o.x+v,u-v*.31),Vt(t,"#FFBC09",5+p*5),Vt(t,"#FFFECA",3);for(const f of[-1,1])Xs(t,o.x+f*v,u-v*.31,9+p*5);t.shadowBlur=0,ve(t,o.x-30,u-13,60,25,13,"#FFEA74","#BF6825",2),Xe(t,"±52°",o.x,u,14,st)}else{const{cy:v,scale:u,hand:f}=e;j2(t,o.x,v,u,d),t.shadowBlur=0,ou(t,f.x,f.y,u*(.96+p*.08))}t.restore();const g=this.buttons.find(v=>v.id==="ui:rules");g&&Za(t,g,this.pressed===g.id)}drawTutorial(){const{tutorial:e,ctx:t,l:i,state:s}=this,{age:r,step:a,mechanicToast:o,celebrate:l}=e;if(!a&&!o&&!l)return;const c=wd(i,s);if(o||l){const _=o??"YOU GOT IT!",y=l?178:Math.min(i.w-20,446),R=c.x,w=c.y;if(t.save(),t.globalAlpha=Math.min(1,((l?1.4:Ed)-r)*4),ve(t,R-y/2,w-17,y,34,17,"#FFF5CE",cs,2),Xe(t,_,R,w,l?16:13,st,y-20),l)for(const F of[-1,1])Bi(t,R+F*82,w,13),Xs(t,R+F*101,w-8,9+3*Math.sin(r*5),"#FFA219");return t.restore(),_}const h=this.buttons.find(_=>_.id==="ui:tutorial_skip");if(!h)return;const[d,p]=[["",""],["1 CELL = 4 SHOTS · SAME COLOR STACKS!","TAP OR DRAG TO BLAST 12+ RAPID SHOTS!"],["RAPID BARRAGE! NEW BLOCKS FLOW IN!","SAME COLOR MERGES 32-60+ SUPER CANNON!"],["DRAG 3D TOY TO AIM HIDDEN COLORS!","SPIN 360° TO CLEAR EVERY SIDE!"]][a],{x:m,y:g,w:v,h:u}=c,f=m-v/2;t.save(),ve(t,f,g-u/2+3,v,u,u/2,"#9B542B"),ve(t,f,g-u/2,v,u,u/2,tt(t,g-u/2,u,"#FFFDF3","#FFE1A8"),"#C7803C",2),pc(t,f+12,g-u/2+2,v-24,u-4,5);const M=v<320;if(!M){const _=Math.min(40,u-4);ve(t,f+5,g-_/2,42,_,_/2,"#FFE075","#E59A33",1.5),Xe(t,a+"/3",f+26,g,13.5,st)}const x=f+(M?12:52),b=h.x-34,T=(x+b)/2;Xe(t,d,T,g-8,13,st,b-x),Xe(t,p,T,g+8,12,an,b-x);const S=g+(this.pressed===h.id?2:0);return t.shadowColor="#FFAB09",t.shadowBlur=8+4*Math.sin(this.pulsePhase),ve(t,h.x-28,S-15,56,30,15,tt(t,S-15,30,"#EA5826","#AD3224"),"#FFEC82",2.5),t.shadowBlur=0,Xe(t,"SKIP",h.x,S,14,ut,49,"#80221B"),t.restore(),a+"/3 · "+d+" "+p+" · SKIP"}drawSlotWait(){const{ctx:e,l:t}=this,{step:i,rail:s,portrait:r}=t,a=(this.time-this.waitStart)/tu,{x:o,y:l,w:c,h}=ru(t),d=i*(.025+.025*Math.sin(Math.PI*a));e.save(),e.globalAlpha=Math.min(1,(1-a)*3),kn(e,o-d,l-d,c+d*2,h+d*2,i*.27),Vt(e,"#FF962FA8",i*.065),Vt(e,"#FFF4A9",i*.028);const p=r?t.nextRect.y-22-6*a:s.y+i*(.03-.09*a),m=Math.min(17,i*.18),g="WAIT SLOT!";return ve(e,s.x-m*4.6,p-m,m*9.2,m*2,m,"#FFF6C9","#D86D25",2),Xe(e,g,s.x,p,m,st),e.restore(),g}drawScore(){if(!this.scoreBadge)return;const{ctx:e,l:t,scoreBadge:i}=this,s=this.time-i.time;if(s>=.64)return;const r=t.portrait?Math.min(t.w*.185,76):104,a=Math.min(t.stageRect.x+t.stageW-r/2-5,t.hero.x+91*t.toyScale+r*.35),o=t.hero.y+t.toyScale*((t.portrait?8:36)-58*s),l=r*(.4+Math.exp(-s*26)*.05);e.save(),e.globalAlpha=Math.min(1,(.64-s)*4),ve(e,a-r/2,o-l/2,r,l,l/2,"#FFF6C9","#D86D25",2),Xe(e,"+"+i.points,a,o,l*.58,st,r*.83),e.restore()}update(e,t,i){const{l:s}=this,r=this.state;this.state=e,this.time+=t,(this.tutorial.step||this.tutorial.mechanicToast)&&(this.pulsePhase+=t*Gi*3.2),this.shakePx*=Math.exp(-16*t),this.shakePx<.02&&(this.shakePx=0),this.waitColor&&!Gl(e,this.waitColor)&&(this.waitStart=-1/0),this.winRevealTimer=Math.min(or,this.winRevealTimer+t),this.stage.update(e,t,i,s.stageRect,s.stageFooter,this.time),this.vfx.update(t),this.frost&&this.time-this.frost.time>.24&&(this.frost=void 0);let a=0;for(const[c,h]of this.slides){const{drain:d,slideSec:p}=h,m=h.elapsed;h.elapsed+=t,d&&m<p&&h.elapsed>=p&&(this.pour(d),a++),h.elapsed>=p+(d?.suctionSec??0)&&(h.completed=!0,this.slides.delete(c))}e.cannons.forEach((c,h)=>{const d=c?.lastTargetVoxelId?this.stage.projectById(c.lastTargetVoxelId,s.stageRect):s.hero,p=this.barrels[h];p.angle=W2(p.angle,this.aim(h,d),t,24),p.kick*=Math.exp(-t*19),p.mergePulse=Math.max(0,p.mergePulse-t/V2)});for(const c of i)this.effect(c,r),c.type==="sand_drain"&&!c.slideSec&&(this.pour(c),a++);const o=[];for(const[c,h]of this.spawns){if(h.elapsed===null){if([...this.slides.values()].some(d=>lv(d,h.event)))continue;h.elapsed=0;continue}if(!(t<=0)){if(h.elapsed===0){const d=e.blocks.find(m=>m.id===c),p=In(d,this.corner(d),this.cell);this.vfx.emitBlockSpawn(p.x,p.y,h.event.color),o.push(h.event)}h.elapsed+=t,h.elapsed>=ha&&this.spawns.delete(c)}}const l=e.status==="won"&&this.winRevealTimer<or;return this.buttons=Bo(s,e,this.selectedChapter,l,this.justCompletedAll,this.rulesOpen,!!this.tutorial.step),{pours:a,spawns:o}}pour(e){const t=is(this.l,this.state,this.state.gates.find(i=>i.id===e.gateId));for(const i of e.cells){const{x:s,y:r}=this.corner(i);this.vfx.emitSandStream(s+this.cell/2,r+this.cell/2,t.x,t.y,e.color,30)}}render(e,t){const{ctx:i,l:s,state:r}=this,a=this.selecting||r.status==="lost"||r.status==="won"&&this.winRevealTimer>=or;if(i.drawImage(this.staticCache,0,0,s.w,s.h),i.save(),this.shakePx&&!this.rulesOpen){const m=this.time*93;i.translate(this.shakePx*Math.cos(m),this.shakePx*Math.sin(m))}const o=this.drawScene();this.stage.draw(i,r,s.stageRect),i.beginPath(),i.rect(0,s.hud,s.w,s.h-s.hud),i.clip(),this.vfx.render(i),i.restore(),av(i,s.nextRect,r.spawnQueue);const l=this.time-this.waitStart<tu,c=!this.rulesOpen&&!a&&!l,h=c&&this.tutorial.step>=2;h||uu(i,s,r,o),r.needsRotate&&!this.tutorial.step&&!l&&this.drawTurnHint();const d=this.rulesOpen||this.selecting||r.status!=="playing"?Bo(s,{...r,status:"playing"},0):this.buttons;J2(i,s,r,d,this.pressed,e,t),c&&this.drawFocus(),h&&uu(i,s,r,o),this.drawScore();const p=this.rulesOpen?ev(i,s,this.buttons,this.pressed):this.selecting?tv(i,s,r,this.buttons,this.selectedChapter,this.records,this.pressed):a?iv(i,s,r,this.buttons,this.records,this.pressed,this.justCompletedAll):l?this.drawSlotWait():this.drawTutorial()??this.playLabel;this.canvas.ariaLabel!==p&&(this.canvas.ariaLabel=p)}drawScene(){const{ctx:e,l:t,state:i}=this,s=i.cannons.filter(o=>o?.state==="waiting"&&!i.exposedColorCounts[o.color]).length>=3?.55+.45*Math.sin(this.time*7):0;Q2(e,t,this.time);const r=i.cannons.slice();for(const o of this.slides.values()){if(!o.drain||o.drain.merged)continue;const l=o.drain.slotIndex,c=r[l];if(c?.state!=="charging"||this.barrels[l].mergePulse)continue;const h=(o.elapsed-o.slideSec)/((c.chargeDuration??.32)-o.slideSec);r[l]=h<0?null:{...c,chargeProgress:Math.min(1,h)}}cu(e,t,{...i,cannons:r},this.time),this.drawBoard();const a=i.cannons.filter(Boolean).length>=3;return t.slots.forEach((o,l)=>{const c=r[l];if(!c){if(s){const g=t.step/100,v=o.y+g*7;Yn(e,o.x,v,(41+s*3)*g,(25+s*3)*g,"#FF87512B","#F14B38",g*(3+2*s)),Yn(e,o.x,v,39*g,23*g,"#FF744D","#FFF3AC",2*g),Xe(e,"1 SLOT!",o.x,v,13*g,ut,g*65,"#9E3925")}return}const{angle:h,kick:d,mergePulse:p}=this.barrels[l],m=c.state==="charging"?1-.72*Math.max(0,1-c.chargeProgress*2)**3:1;Xo(e,o.x,o.y,zo(t)*m,h,c.color,{chargeProgress:c.chargeProgress,recoil:d,ammo:c.ammo,state:c.state,crowded:a,pulseTime:this.time,mergePulse:p})}),s}}const Pd={currentLevel:1,highestUnlockedLevel:1,bestScore:0,totalStars:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,seenFlags:"",levelRecordsJson:"{}"};function Ba(n,e=!1){const t={};let i;try{i=JSON.parse(n)}catch{return t}if(!i||typeof i!="object"||!e&&Array.isArray(i))return t;for(const{level:s}of Bs){const r=Array.isArray(i)?i.includes(s)?{stars:1,bestScore:0}:null:i[s];if(!r||typeof r!="object")continue;const{stars:a,bestScore:o,bestMoves:l}=r;typeof a!="number"||!Number.isInteger(a)||a<1||a>3||typeof o!="number"||!Number.isSafeInteger(o)||o<0||(t[s]=typeof l=="number"&&Number.isSafeInteger(l)&&l>0?{stars:a,bestScore:o,bestMoves:l}:{stars:a,bestScore:o})}return t}function Dd(n){const e=Object.values(n);return{levelRecordsJson:JSON.stringify(n),totalStars:e.reduce((t,i)=>t+i.stars,0),bestScore:Math.max(0,...e.map(t=>t.bestScore))}}const kt=new tf({gameId:"001-alchemy-cannon-jam",schemaVersion:1,defaults:Pd,normalize(n){return n.currentLevel=Bn(n.currentLevel).level,n.highestUnlockedLevel=Math.max(n.currentLevel,Bn(n.highestUnlockedLevel).level),n.bestScore=Math.max(0,Math.trunc(n.bestScore)),n.totalStars=Math.max(0,Math.min(Bs.length*3,Math.trunc(n.totalStars))),n.levelRecordsJson=JSON.stringify(Ba(n.levelRecordsJson)),n},legacyMigrate(n){const e=Ba(n("juicy-critter-jam:completed")??"{}",!0),t=n("juicy-critter-jam:tutorial_v5_done")==="1"||n("juicy-critter-jam:tutorial_v4_done")==="1",i=Math.max(0,...Object.keys(e).map(Number));if(!i&&!t)return null;const s=Bn(i+1).level;return{...Dd(e),currentLevel:s,highestUnlockedLevel:s,tutorialCompleted:t}}}),hv=performance.now(),yn=document.getElementById("game-canvas"),St=new pf,zn=new cf;let Vi=Pd.hapticsEnabled;const Wi=()=>navigator.userActivation?.hasBeenActive??!0;function gc(n){Vi=n,Wi()&&zn.setEnabled(n)}let Pt,ke,we;const hs=new Set;let Ar=!1,pi=!1,Lr=!1;const gt={step:0,age:0,slot:0,mechanicToast:null,celebrate:!1};function Id(n){Ar=!1,hs.clear();for(const e of n.split(","))e&&hs.add(e)}function du(n){we.records=Ba(n.levelRecordsJson),pi=n.tutorialCompleted,Lr=!1,Id(n.seenFlags),St.setUserMuted(!n.soundEnabled),gc(n.hapticsEnabled)}function uv(){const{step:n,mechanicToast:e}=gt;return{active:!!n,step:n,stepId:["done","load","front_fire","rotate_3d"][n],completed:pi,skipped:Lr,mechanicToast:e}}function ki(n){gt.step=n,gt.age=0,gt.celebrate=!1,gt.mechanicToast=null,gt.mechanicBlockId=gt.mechanicGateId=void 0}function Nd(){if(ki(ke.level===1&&!pi?1:0),ke.level===1)return;const{blocks:n,gates:e}=ke,t=(l,c,h,d)=>{hs.has(l)||(hs.add(l),Ar=!0,gt.mechanicToast=c,gt.mechanicBlockId=h?.id,gt.mechanicGateId=d)},i=n.find(l=>l.hasKey),s=n.find(l=>l.iceCount>0),r=n.find(l=>l.axisLock),a=e.find(l=>l.locked),o=new Set(e.map(l=>l.color));r||o.size===6&&o.has("purple")?t("rail","SLIDE ALONG ARROWS! ALL 6 COLORS ACTIVE!",r):s&&ke.level!==8&&!(i&&ke.exposedColorCounts[i.color]&&Pt.findDrainPath(i.id))?t("ice","CLEAR BLOCKS TO THAW ICE COUNTDOWN!",s):i||a?t("key","SLIDE KEY BLOCK OUT TO UNLOCK GATE!",i,a?.id):o.has("purple")?t("purple","GRAPE FOX! MATCH PURPLE TO ITS GATE!"):o.has("cocoa")&&t("cocoa","COCOA BEAR! CHECK EXPOSED 3D COLORS FIRST!",n.find(l=>l.color==="cocoa"))}function _c(n){gt.step&&(ki(0),Lr=n,pi=!0,gt.celebrate=!n,ke.status!=="won"&&kt.patch({tutorialCompleted:!0}))}function dv(n,e){if(gt.age+=e,(gt.age+1e-9>=Ed||ke.moves||ke.meltsUsed)&&(gt.mechanicToast=null),gt.age>=1.4&&(gt.celebrate=!1),!!gt.step){if(ke.status==="won")return _c(!1);for(const t of n)t.type==="sand_drain"&&(gt.step===1?(gt.slot=t.slotIndex,ki(2)):gt.step===2&&ki(3));gt.step===2&&gt.age>=1.8&&ki(3)}}const Ud=[];let Ho=0,Bl=null;const li={dragAttempts:0,dragSuccesses:0,dragMissteps:0,undoCount:0,totalActions:0};function fv(){const n=[...Ud].sort((s,r)=>s-r),e=n.length,t=n.reduce((s,r)=>s+r,0),i=s=>{if(!e)return 0;const r=(e-1)*s,a=Math.floor(r);return n[a]+(n[Math.ceil(r)]-n[a])*(r-a)};return{...li,firstRewardSec:Bl,sampleCount:e,p50FrameMs:i(.5),p95FrameMs:i(.95),fpsEstimate:t?1e3*e/t:0,webglActive:we.isWebGLActive(),shakePx:we.shakePx,audioUnlocked:St.isUnlocked(),hapticsEnabled:Vi,muted:St.isMuted()}}function pv(n,e,{pours:t,spawns:i}){if(!n.length&&!e&&!t&&!i.length)return;const s=[];for(const d of i)s.push("spawn"),St.playBlockSpawn(d.ammo);let r=ke.combo,a=0,o=!1,l=!1,c=!1,h=!1;for(const d of n)switch(Bl===null&&(d.type==="sand_drain"||d.type==="voxel_shatter")&&(Bl=(performance.now()-hv)/1e3),d.type){case"block_moved":case"sand_drain":d.type==="sand_drain"&&(l=!0,d.merged&&(s.push(Ld(ke,d)?"super_merge":"merge"),St.playCannonMerge(d.ammo))),d.slideSec>0&&(s.push("slide"),St.playSlide());break;case"cannon_charged":c=!0;break;case"cannon_fire":r=d.combo,s.push(r>=4?"combo":"hit"),St.playCannonShot(r);break;case"voxel_shatter":St.playVoxelShatter(r);break;case"ice_melt":a++;break;case"gate_unlock":o=!0;break;case"slot_jam_warn":h=!0;break;case"level_won":{s.push(ke.levelTag==="boss"?"boss_win":"win"),St.playWin(ke.levelTag==="boss");const p=we.records[d.level];we.records[d.level]={stars:Math.max(p?.stars??0,ke.starsEarned),bestScore:Math.max(p?.bestScore??0,d.score),bestMoves:Math.min(p?.bestMoves??ke.moves,ke.moves)},we.justCompletedAll=!p&&Object.keys(we.records).length===ke.maxLevels,queueMicrotask(()=>{const m=kt.get(),g=Dd(we.records);kt.patch({...g,bestScore:Math.max(m.bestScore,g.bestScore),highestUnlockedLevel:Math.max(m.highestUnlockedLevel,d.level+1),tutorialCompleted:pi,seenFlags:[...hs].join(",")})});break}case"level_lost":s.push("fail"),St.playLose();break}for(let d=0;d<t;d++)s.push("charge"),St.playSandPour(.18);a&&(s.push("ice_melt"),St.playIceMelt(a)),o&&(s.push("unlock"),St.playKeyUnlock(l?.08:0)),ke.status==="playing"&&(h?(s.push("warn"),St.playSlotWarn()):c&&St.playCannonReady()),e&&s.push("tap"),Wi()&&zn.triggerBatch(s)}let vt,ka=!1,An=0;function mi(){const n=vt?.pointer;vt?.turn&&ke.status==="playing"&&Pt.rotateTurntableBy(0),vt=void 0,we.drag=void 0,we.pressed="",n!==void 0&&yn.hasPointerCapture(n)&&yn.releasePointerCapture(n)}function za(n=0,e=!1,t=!1,i=!1){const s=Pt.drainEvents(),r=s.filter(o=>o.type!=="block_moved"||!s.some(l=>l.type==="sand_drain"&&l.blockId===o.blockId));if(i)for(const o of r)o.type!=="block_moved"&&o.type!=="sand_drain"||(o.path=o.path.slice(-1),o.slideSec=0);ke=Pt.getState(),e&&(we.reset(ke),t?gt.step&&ke.remainingVoxels===ke.totalVoxels&&ke.cannons.every(o=>!o)&&ki(1):Nd()),(e||ke.status!=="playing"||we.selecting)&&(An=0),ke.status!=="playing"&&(we.drag||vt?.turn)&&mi(),dv(r,n);const a=we.update(ke,n,r);pv(r,t,a)}function Pi(n=!1){za(0,n),we.render(St.isMuted(),Vi)}function Di(n){mi(),ka=!1,rs=void 0,zn.resetCombo();const e=Bn(n).level;Pt.reset(e),Pi(!0),kt.patch({currentLevel:e,highestUnlockedLevel:Math.max(kt.get().highestUnlockedLevel,e),seenFlags:[...hs].join(",")}),Ar=!1}function fu(n){const e=kt.get();if(!kt.patch(n))return;const t=kt.get();St.setUserMuted(!t.soundEnabled),gc(t.hapticsEnabled),t.seenFlags!==e.seenFlags&&Id(t.seenFlags),t.levelRecordsJson!==e.levelRecordsJson&&(we.records=Ba(t.levelRecordsJson)),t.tutorialCompleted!==pi&&(pi=t.tutorialCompleted,Lr=!1,ke.level===1&&ki(pi||ke.moves?0:1)),t.currentLevel!==ke.level?Di(t.currentLevel):Pi()}function vr(n){we.rulesOpen!==n&&(mi(),we.rulesOpen=n,rs=void 0,Pi())}function ss(n){if(li.totalActions++,Wi()&&n!=="ui:haptics"&&n!=="ui:autorotate"&&(n.startsWith("ui:")||n.startsWith("level:")||n.startsWith("chapter:"))&&zn.trigger("tap"),n==="ui:rules")return vr(!0);if(n==="ui:close_rules"||n==="ui:rules_x")return vr(!1);if(n==="ui:replay_tutorial")return pi=Lr=!1,kt.patch({tutorialCompleted:!1}),Di(1);if(n.startsWith("level:"))return Di(Number(n.slice(6)));if(n==="ui:next")return Di(ke.level===ke.maxLevels?1:ke.level+1);if(n==="ui:retry")return Di(ke.level);if(n==="ui:tutorial_skip")_c(!0);else if(n==="ui:skip")we.skipReveal();else{if(n==="ui:levels"||n==="ui:close"||n.startsWith("chapter:"))return we.selectedChapter=n==="ui:close"?0:n==="ui:levels"?ke.chapter:Number(n.slice(8)),rs=void 0,Pi();if(n==="ui:mute")kt.patch({soundEnabled:!St.toggleMute()});else if(n==="ui:haptics")gc(!Vi),kt.patch({hapticsEnabled:Vi});else if(n==="ui:fast")ka=!0;else{const e=Pt.applyAction(n);if((n.startsWith("slide:")||n.startsWith("drain:"))&&(li.dragAttempts++,e.accepted?li.dragSuccesses++:li.dragMissteps++),!e.accepted){if(n.startsWith("tap_block:")){const t=ke.blocks.find(i=>i.id===n.slice(10));t&&Pt.findDrainPath(t.id)&&Od(t)}return}return Ar&&(kt.patch({seenFlags:[...hs].join(",")}),Ar=!1),n.startsWith("tool:")&&St.playToolUse(),n==="ui:autorotate"&&(An=0),n==="tool:hint"&&we.pulseHint(),n==="tool:undo"&&(li.undoCount++,ka=!1),za(0,n==="tool:undo",!0,n.startsWith("slide:")||n.startsWith("drain:"))}}za()}function Od(n){Gl(ke,n.color)&&(we.waitForSlot(n.color),Wi()&&zn.trigger("warn"))}function mv(n,e,t){return n<0||e<0||n>t.width||e>t.height}function vc(n){const e=yn.getBoundingClientRect(),t=n.clientX-e.left,i=n.clientY-e.top;return{x:t,y:i,outside:mv(t,i,e)}}function Bd(n,e){const t=we.stageRect;return ke.status==="playing"&&!we.selecting&&!we.rulesOpen&&n>=t.x&&e>=t.y&&n<t.x+t.w&&e<t.y+t.h}function kd(n,e,t,i){if(!n.turn)return;const s=(e-n.x)*.011;s&&(Pt.rotateTurntableBy(s),n.turn.radians+=s,gt.step===2&&ki(3),gt.step===3&&Math.abs(n.turn.radians)>=.175&&_c(!1)),t!==n.y&&we.adjustPitch((t-n.y)*.8/we.stageRect.h);const r=Math.max(1,i-n.turn.timeMs);if(e===n.x&&t===n.y){const a=Math.max(0,r-Math.min(210,n.turn.interval));n.turn.speed*=r>280?0:Math.exp(-a/40)}else n.turn.speed+=(s*1e3/r-n.turn.speed)*(1-Math.exp(-r/40)),n.turn.interval=r;n.turn.timeMs=i,n.x=e,n.y=t}function gv(n){if(vt?.turn)ke.autoRotateResumeIn<=n&&Pt.rotateTurntableBy(0);else if(An){const t=An*Math.exp(-5.5*n);Pt.setTurntableAngle(Pt.getTurntableAngle()+(An-t)/5.5),An=Math.abs(t)<.01?0:t}}function _v(n){if(vt||!n.isPrimary||n.button!==0)return;Wi()&&zn.setEnabled(Vi),St.unlock();const{x:e,y:t}=vc(n),i=we.controlAt(e,t);if(!i&&we.rulesOpen){we.outsideRules(e,t)&&ss("ui:close_rules");return}if(!i&&we.selecting){we.outsideModal(e,t)&&ss("ui:close");return}const s=i?void 0:we.blockAt(e,t),r=!i&&!s&&Bd(e,t);if(!(i&&!we.enabled(i.id))&&!(!i&&!r&&(!s||s.draining))){if(s?.iceCount){we.knock(s),St.playIceBlocked(),Wi()&&zn.trigger("warn");return}if(yn.setPointerCapture(n.pointerId),vt={x:e,y:t,pointer:n.pointerId,block:s,button:i?.id,moved:!1,anchor:{r:s?.r??0,c:s?.c??0}},i&&(we.pressed=i.id),r&&(An=0,Pt.rotateTurntableBy(0),vt.turn={timeMs:n.timeStamp,speed:0,interval:0,radians:0}),s){const a=Pt.getReachablePositions(s.id);we.drag={id:s.id,r:s.r,c:s.c,reachable:a,gateId:Pt.findDrainPath(s.id)?.gateId}}}}function zd(n,{x:e,y:t,outside:i}){const s=we.drag;if(!n.block||!s)return;const{block:r,anchor:a}=n;if(s.outside=i,i){n.moved=!0,s.readyGateId=void 0,s.r=a.r=r.r,s.c=a.c=r.c;return}const o=e-n.x,l=t-n.y,c=Math.hypot(o,l);if(!n.moved&&c<10)return;n.moved=!0;const h=r.c+o/we.cell,d=r.r+l/we.cell,p=(f,M)=>s.reachable.some(x=>x.r===f&&x.c===M);for(s.readyGateId=void 0,c<10&&(a.r=r.r,a.c=r.c),s.r=a.r,s.c=a.c;;){const f=d-a.r,M=h-a.c,x=f!==0&&p(a.r+Math.sign(f),a.c),b=M!==0&&p(a.r,a.c+Math.sign(M));if(!x&&!b)break;const T=b&&(!x||Math.abs(M)>=Math.abs(f)),S=T?M:f,_=T?"c":"r";if(Math.abs(S)<=.5){s[_]=a[_]+S;break}a[_]+=Math.sign(S),s[_]=a[_]}const m=Pt.findMatchingGateAt(r,a.r,a.c);if(s.blocked=!1,!m)return;const g=a.r!==r.r||a.c!==r.c,v={left:-o,right:o,top:-l,bottom:l}[m.side],u=m.side==="top"||m.side==="bottom"?h-a.c:d-a.r;(g||v>=10&&Math.abs(u)<=.6)&&(Tr(ke,r.color)>=0?s.readyGateId=m.id:s.blocked=!0)}function kl(){li.totalActions++,li.dragAttempts++,li.dragMissteps++}function vv(n){const e=vc(n),{x:t,y:i}=e;if(vt?.pointer===n.pointerId)vt.button?we.pressed=we.controlAt(t,i)?.id===vt.button?vt.button:"":vt.turn?kd(vt,t,i,n.timeStamp):zd(vt,e);else if(!vt&&n.pointerType==="mouse"){const s=we.blockAt(t,i),r=we.controlAt(t,i);yn.style.cursor=r?we.enabled(r.id)?"pointer":"default":s?.iceCount?"pointer":s||Bd(t,i)?"grab":"default"}}function Mv(n){if(vt?.pointer!==n.pointerId)return;Wi()&&zn.setEnabled(Vi);const e=vc(n);if(vt.turn){kd(vt,e.x,e.y,n.timeStamp);const h=vt.turn.speed;An=Math.abs(h)<.05?0:Math.max(-8,Math.min(8,h)),mi();return}if(e.outside){vt.block&&kl(),mi();return}zd(vt,e);const{button:t,block:i,anchor:s,moved:r}=vt,a=we.drag?.readyGateId,o=we.drag?.blocked,{x:l,y:c}=e;mi(),t?we.controlAt(l,c)?.id===t&&we.enabled(t)&&ss(t):i&&(o&&Od(i),r?a&&i.r===s.r&&i.c===s.c?ss("drain:"+i.id+":"+a+":drag"):i.r!==s.r||i.c!==s.c?ss("slide:"+i.id+":"+s.r+":"+s.c):kl():ss("tap_block:"+i.id))}function zl(){mi(),An=0,St.setAutoMuted(!0),Wi()&&zn.setAutoSuspended(!0)}function da(){document.hidden||!document.hasFocus()?zl():(St.setAutoMuted(!1),zn.setAutoSuspended(!1))}let rs;function Hd(n){const e=rs===void 0?0:n-rs;e>0&&!document.hidden&&(Ud[Ho]=e,Ho=(Ho+1)%120);const t=Math.min(Math.max(e/1e3,0),.15);if(rs=n,!document.hidden&&!we.rulesOpen){if(!we.selecting&&ke.status==="playing"){gv(t);const i=ka&&!we.sliding&&!ke.blocks.length&&!vt?.turn&&!ke.autoRotateResumeIn;Pt.tick(i?t*2:t)}za(we.selecting?0:t),we.render(St.isMuted(),Vi)}requestAnimationFrame(Hd)}async function Sv(){await kt.init();const n=kt.get();Pt=new Hf(n.currentLevel,Bs.length),ke=Pt.getState(),we=new cv(yn,ke,gt),du(n),Nd(),yn.addEventListener("pointerdown",_v),yn.addEventListener("pointermove",vv),yn.addEventListener("pointerup",Mv);for(const e of["pointercancel","lostpointercapture"])yn.addEventListener(e,t=>{vt?.pointer===t.pointerId&&(vt.moved&&kl(),mi())});yn.addEventListener("contextmenu",e=>e.preventDefault()),window.addEventListener("keydown",e=>{e.key==="Escape"&&(we.rulesOpen?vr(!1):we.selecting&&ss("ui:close"))}),window.addEventListener("pagehide",zl),window.addEventListener("blur",zl),window.addEventListener("focus",da),window.addEventListener("pageshow",da),document.addEventListener("visibilitychange",()=>{rs=void 0,da()}),window.addEventListener("resize",()=>{mi(),An=0,we.resize(),Pi()}),da(),Pi(),Vf(Pt,we,yn,Di,{save:{get:()=>kt.get(),meta:()=>kt.meta(),flush:()=>kt.flush(),jumpToLevel:Di,patch:fu,reset:()=>{kt.reset(),du(kt.get()),Di(1)}},getHapticsLog:()=>zn.getLog(),getAudioLog:()=>St.getAudioLog(),getTelemetry:fv,getTutorialState:uv,openRulesModal:()=>vr(!0),closeRulesModal:()=>vr(!1),setHapticsEnabled:e=>fu({hapticsEnabled:e}),setTurntableAngle:(e,t)=>{An=0,Pt.setTurntableAngle(e,t),Pi()},setAutoRotate:e=>{An=0,Pt.setAutoRotate(e),Pi()}}),requestAnimationFrame(Hd)}Sv();
