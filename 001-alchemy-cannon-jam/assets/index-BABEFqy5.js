var Kd=Object.defineProperty;var $d=(n,e,t)=>e in n?Kd(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var U=(n,e,t)=>$d(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Jd(){let n;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(n=t.data,typeof n?.getItem=="function"&&typeof n.setItem=="function")},getItem:e=>n.getItem(e),setItem:(e,t)=>n.setItem(e,t)}}function jd(){return{name:"local",getItem:n=>window.localStorage.getItem(n),setItem:(n,e)=>window.localStorage.setItem(n,e)}}function ef(){const n=new Map;return{name:"memory",getItem:e=>n.get(e)??null,setItem:(e,t)=>{n.set(e,t)}}}const Dc=9e5,tf=new TextEncoder;function nf(n){if(typeof n!="string"||n.length<3||n.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${n}:save`}function Ic(n){return n.length<Dc&&tf.encode(n).byteLength<Dc}function ps(n){return n!==null&&typeof n=="object"&&!Array.isArray(n)}function Uc(n){return typeof n=="boolean"||typeof n=="string"||Number.isFinite(n)}async function sf(n,e,t){if(!n.init)return!0;let i;try{return await Promise.race([n.init(e),new Promise(s=>{i=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(i)}}class rf{constructor(e){U(this,"options");U(this,"key");U(this,"platforms",[Jd()]);U(this,"local",jd());U(this,"memory",ef());U(this,"targets",[]);U(this,"initialization");U(this,"hydrated",!1);U(this,"timer");U(this,"data");U(this,"serialized");U(this,"persisted");U(this,"onExit",()=>this.flush());U(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=nf(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!ps(e.defaults)||!Object.values(e.defaults).every(Uc))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},i=JSON.stringify(t);if(!Ic(i))throw new RangeError("Save must be smaller than 900 KB");return i}merge(e,t){const i={...e};if(ps(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&Uc(r)&&(i[s]=r)}return i}normalize(e,t){const i=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(i)):i}restore(e,t){if(!Ic(e))throw new RangeError("Oversized save");let i;try{i=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!ps(i)||!ps(i.data)){if(t&&(!ps(i)||i.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=i.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=i.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!ps(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await sf(e,this.key,this.options.initTimeoutMs??3500))continue;const i=e.getItem(this.key);if(i!==null){const{data:s,migrated:r}=this.restore(i,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?i:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),i=this.encode(t);return i===this.serialized?!1:(this.serialized=i,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const af={tap:[10],slide:[10],spawn:[8],warn:[14,35,14],charge:[12,22,14],merge:[12,18,16],super_merge:[16,20,24,18,28],hit:[16],combo:[18,20,26],ice_melt:[14,18,12],unlock:[16,20,24],win:[25,45,55],boss_win:[28,36,40,36,65],fail:[40,30,40]},Nc={tap:0,slide:0,spawn:0,warn:0,hit:1,combo:1,charge:2,merge:2,ice_melt:2,unlock:3,super_merge:3,win:4,boss_win:4,fail:4},of=70,lf=95,cf=1200,hf=4,uf=200;class df{constructor(){U(this,"enabled",!0);U(this,"autoSuspended",!1);U(this,"nextPulseMs",0);U(this,"nextImpactMs",0);U(this,"comboAccentTick",0);U(this,"lastComboImpactMs",-1/0);U(this,"log",[]);U(this,"next",0)}trigger(e,t){(e==="hit"||e==="combo")&&t!==void 0&&(e=t>=4?"combo":"hit"),this.triggerBatch([e])}triggerBatch(e){if(!e.length)return;let t=0;for(let r=1;r<e.length;r++)Nc[e[r]]>Nc[e[t]]&&(t=r);const i=performance.now(),s=this.autoSuspended||typeof document<"u"&&(document.hidden||!document.hasFocus());e.forEach((r,a)=>{let o=r;const l=o==="hit"||o==="combo",c=o==="win"||o==="boss_win"||o==="fail";let h;s?h="suspended":this.enabled?a!==t?h="batch":!c&&i<this.nextPulseMs?h="cooldown":l&&i<this.nextImpactMs&&(h="impact_interval"):h="disabled",c||r==="hit"?this.resetCombo():r==="combo"&&!s&&this.enabled&&(i-this.lastComboImpactMs>cf&&(this.comboAccentTick=0),this.lastComboImpactMs=i,h||(this.comboAccentTick!==0&&(o="hit"),this.comboAccentTick=(this.comboAccentTick+1)%hf));const d=af[o];if(!h){const m=d.reduce((g,v)=>g+v,0);this.nextPulseMs=i+Math.max(of,m),l&&(this.nextImpactMs=i+lf)}let f=!1;try{f=typeof navigator<"u"&&typeof navigator.vibrate=="function",f&&!h&&navigator.vibrate(d)}catch{f=!1}this.log[this.next]={timeMs:i,event:o,pattern:d,supported:f,enabled:this.enabled,suspended:s,throttled:!!h,reason:h},this.next=(this.next+1)%uf})}stopMotor(){try{navigator.vibrate?.(0)}catch{}}resetCombo(){this.comboAccentTick=0,this.lastComboImpactMs=-1/0}setAutoSuspended(e){this.autoSuspended!==e&&(this.autoSuspended=e,e&&(this.resetCombo(),this.nextPulseMs=this.nextImpactMs=0,this.stopMotor()))}setEnabled(e){this.enabled!==e&&(this.enabled=e,!e&&!this.autoSuspended&&this.stopMotor())}isEnabled(){return this.enabled}toggle(){return this.setEnabled(!this.enabled),this.enabled}getLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e,pattern:[...e.pattern]}))}clearLog(){this.next=this.log.length=0}}const $a=.72,ff=600,pf=14,mf=28,ii=[523.25,587.33,659.26,783.99,880,1046.5,1174.66,1318.51,1567.98,1760],Ho=[0,2,4,7,9,12,14,16,19,24],Oc=["marimba","bell","chime"];function Ja(n){const e=Math.max(0,Math.floor(n)-1),t=1+(Math.random()*2-1)*.012;return ii[0]*2**(Ho[e%Ho.length]/12)*t}class gf{constructor(){U(this,"sources",new Set);U(this,"order",0);U(this,"impact",!1);U(this,"release",e=>{const t=e.target;t.disconnect(),this.sources.delete(t)})}cancel(){for(const e of this.sources)e.onended=null,e.stop(),e.disconnect();this.sources.clear()}}class _f{constructor(){U(this,"ctx",null);U(this,"master");U(this,"whiteNoise");U(this,"limiter");U(this,"voices",Array.from({length:pf},()=>new gf));U(this,"voice",this.voices[0]);U(this,"sequence",0);U(this,"userMuted",!1);U(this,"autoMuted",!1);U(this,"resumeFailed",!1);U(this,"log",[]);U(this,"next",0);U(this,"lastPlayMs",{slide:-1/0,cannon_shot:-1/0,voxel_shatter:-1/0,block_spawn:-1/0,cannon_merge:-1/0})}getAudioLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e}))}clearAudioLog(){this.next=this.log.length=0}isUnlocked(){return this.ctx?.state==="running"&&!this.resumeFailed}get activeVoices(){let e=0;for(const t of this.voices)t.sources.size&&e++;return e}reserveVoice(e){let t=this.voices[0];for(const i of this.voices){if(!i.sources.size){t=i;break}(i.impact===t.impact?i.order<t.order:i.impact)&&(t=i)}t.cancel(),t.order=++this.sequence,t.impact=e,this.voice=t}level(e,t,i,s=0,r){const a=performance.now(),o=this.isMuted(),l=e==="cannon_shot"||e==="voxel_shatter";if(!o&&(e==="slide"||l||e==="block_spawn"||e==="cannon_merge")){const f=e==="block_spawn"?60:e==="cannon_merge"?80:e==="slide"?55:mf;if(a-this.lastPlayMs[e]<f)return 0;this.lastPlayMs[e]=a}const c=this.ctx&&this.ctx.state!=="closed"&&!o&&!this.resumeFailed;c&&this.reserveVoice(l);const h=this.activeVoices+(c?1:0),d=c?i/Math.sqrt(Math.max(1,h)):0;return this.log[this.next]={timeMs:a,sound:e,freqHz:t,combo:s,gain:d*$a,muted:o,activeVoices:h,...r},this.next=(this.next+1)%ff,d}unlock(){if(!this.ctx||this.ctx.state==="closed"){this.cancelSources(),this.resumeFailed=!1;try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=this.isMuted()?0:$a,this.limiter=t.createWaveShaper();const i=new Float32Array(4097);for(let a=0;a<i.length;a++){const o=a*2/(i.length-1)-1;i[a]=.42*Math.tanh(o/.42)}this.limiter.curve=i;const s=t.createDynamicsCompressor();s.threshold.value=-14,s.knee.value=8,s.ratio.value=10,s.attack.value=.0015,s.release.value=.1,this.limiter.connect(s),s.connect(this.master),this.master.connect(t.destination),this.whiteNoise=t.createBuffer(1,t.sampleRate,t.sampleRate);const r=this.whiteNoise.getChannelData(0);for(let a=0;a<r.length;a++)r[a]=Math.random()*2-1}catch{this.ctx?.close?.().catch(()=>{}),this.ctx=null;return}}(this.ctx.state!=="running"||this.resumeFailed||this.isMuted())&&this.syncMute()}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncMute())}toggleMute(){return this.setUserMuted(!this.userMuted),this.userMuted}isMuted(){return this.userMuted||this.autoMuted||typeof document<"u"&&(document.hidden||!document.hasFocus())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncMute())}cancelSources(){for(const e of this.voices)e.cancel()}async syncMute(){const e=this.ctx;if(e)try{this.isMuted()?(this.master.gain.value=0,this.cancelSources(),await e.suspend()):(this.resumeFailed=!1,this.master.gain.value=$a,await e.resume())}catch{this.ctx===e&&e.state!=="running"&&(this.resumeFailed=!0,this.cancelSources())}}schedule(e,t,i){e.onended=this.voice.release,e.start(t),e.stop(i),this.voice.sources.add(e)}envelope(e,t,i,s,r,a=0){const o=e.createGain(),l=t+r;return o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(s,l),a>0&&o.gain.linearRampToValueAtTime(s*.78,l+a),o.gain.exponentialRampToValueAtTime(1e-4,t+i),o.connect(this.limiter),o}tone(e,t,i,s={}){const r=this.ctx;if(!r||!i)return;const a=r.currentTime+(s.delay??0),o=a+t,l=r.createOscillator();l.type=s.wave??"sine",l.frequency.setValueAtTime(e,a),s.bendHz&&l.frequency.exponentialRampToValueAtTime(s.bendHz,a+t*.24),s.endHz&&l.frequency.exponentialRampToValueAtTime(s.endHz,o),l.connect(this.envelope(r,a,t,i,s.attack??.004,s.hold)),this.schedule(l,a,o)}noise(e,t,i,s,r=0,a=!1){const o=this.ctx;if(!o||!s)return;const l=o.currentTime+r,c=o.createBufferSource();c.buffer=this.whiteNoise,c.loop=!0,c.playbackRate.value=.9+Math.random()*.2;const h=o.createBiquadFilter();h.type="bandpass",h.Q.value=a?.8:1.35,h.frequency.setValueAtTime(e,l),h.frequency.exponentialRampToValueAtTime(t,l+i),c.connect(h),h.connect(this.envelope(o,l,i,s,a?i*.1:.002,a?i*.65:0)),this.schedule(c,l,l+i)}mallet(e,t,i=0,s=.26,r=e){this.tone(e,s,t*.86,{delay:i,endHz:r,hold:.018});const a=e*4.01<=2350?e*4.01:e*2<=2350?e*2:e;this.tone(a,.062,t*.14,{delay:i,attack:.002})}bell(e,t,i){this.tone(e,.48,t*.82,{delay:i,attack:.008,hold:.025}),this.tone(e*2.01,.19,t*.18,{delay:i})}bubble(e,t,i=0){this.tone(e,.105,t,{bendHz:e*1.92,endHz:e*2.1,delay:i,hold:.009})}playPop(e=1){const t=Ja(e)*.5,i=this.level("pop",t,.19,e);this.bubble(t,i)}playSlide(){const e=this.level("slide",330,.26);e&&(this.noise(1450,580,.15,e*.29),this.tone(330,.14,e*.32,{wave:"triangle",endHz:196,attack:.012}),this.bubble(245,e*.39,.064))}playBlockSpawn(e=3){const t=300-6*(Math.max(1,Math.min(6,e))-3),i=this.level("block_spawn",t,.18,0,{count:e});i&&(this.noise(950,360,.022,i*.14),this.tone(t,.07,i*.68,{bendHz:440,endHz:460,attack:.002,hold:.013}),this.tone(460,.042,i*.18,{wave:"triangle",delay:.026,attack:.002}))}playCannonMerge(e=3){const t=this.level("cannon_merge",560,.24,0,{count:e,accentHz:880});t&&(this.tone(560,.11,t*.73,{bendHz:875,endHz:880,attack:.003,hold:.023}),this.tone(1120,.095,t*.27,{bendHz:1760,delay:.015,hold:.012}))}playSandPour(e=.32){const t=this.level("sand_pour",ii[0],.22);if(!t)return;const i=Number.isFinite(e)?Math.max(.05,e):.32;this.noise(1120,4100,i,t*.36,0,!0);const s=Math.min(8,Math.max(2,Math.round(i*15)));for(let r=0;r<s;r++){const a=i*r/s,o=ii[r];this.mallet(o,t*.36,a,.17),this.bubble(o*.5,t*.28,a+.015)}}playCannonReady(){const e=this.level("cannon_ready",659.26,.27);this.tone(659.26,.14,e*.45,{bendHz:988,endHz:1174.66,hold:.029}),this.mallet(1046.5,e*.55,.069)}playCannonShot(e=1){const t=Ja(e),i=Math.floor(Math.max(0,e-1)/Ho.length),s=Oc[i%Oc.length],r=s==="chime"||s==="bell"&&e%4===0,a=s==="chime"?e%2===0:e%8===0,o=t*(a?2:1.5),l=r?o>2350?o/2:o:void 0,c=this.level("cannon_shot",t,t>1100?.205:.24,e,{timbre:s,accentHz:l});if(!c)return;if(s==="marimba"){this.mallet(t,c*.62,.009,.21),this.bubble(t*.38,c*.38);return}const h=s==="chime";this.bubble(t*.38,c*.19),this.tone(t,h?.245:.32,c*(r?.46:.64),{attack:.002,hold:.012});const d=t*(h?1.5:2);this.tone(d>2350?d/2:d,.105,c*.17,{attack:.002}),l&&this.tone(l,.19,c*.18,{delay:.035,hold:.01})}playVoxelShatter(e=1){const t=Ja(e)*.75,i=this.level("voxel_shatter",t,.125,e);i&&(this.noise(3700,1650,.057,i*.46),this.tone(t,.135,i*.38,{delay:.017}),this.tone(t*(t*1.5<=2350?1.5:.75),.105,i*.16,{delay:.041}))}playIceBlocked(){const e=this.level("ice_blocked",1174.66,.17);this.noise(4100,2e3,.051,e*.24),this.tone(1174.66,.125,e*.54,{attack:.002,endHz:1046.5}),this.tone(2093,.08,e*.22,{delay:.012})}playIceMelt(e=1){const t=this.level("ice_melt",1318.51,.18,0,{count:e});if(!t)return;this.noise(5100,2100,.18,t*.3);const i=[1318.51,1567.98,1760,2093,2349.32],s=Math.min(e+1,i.length);for(let r=0;r<s;r++)this.tone(i[r],.18,t*.7/s,{delay:.038*r,attack:.002,hold:.012})}playKeyUnlock(e=0){const t=this.level("gate_unlock",783.99,.24,0,{delaySec:e});this.bell(783.99,t*.48,e),this.bell(1046.5,t*.5,e+.085),this.bell(1567.98,t*.48,e+.18)}playSlotWarn(){const e=this.level("slot_warn",392,.15);this.tone(392,.22,e,{wave:"triangle",bendHz:523.25,endHz:293.66,hold:.055}),this.tone(330,.26,e*.85,{wave:"triangle",delay:.158,bendHz:440,endHz:261.63,hold:.065})}playToolUse(){const e=this.level("tool_use",587.33,.25);this.bell(587.33,e*.53,0),this.bell(880,e*.29,.052),this.bell(1174.66,e*.18,.096)}playWin(e=!1){const t=ii[3]/2,i=this.level("win",ii[0],.31,0,e?{accentHz:t}:void 0);if(!i)return;[0,2,3,4,5,7].forEach((r,a)=>{const o=a*.084+(a===5?.065:0);this.mallet(ii[r],i*.57,o,a===5?.52:.34),a%2&&this.bell(ii[r]*2,i*.22,o+.012)});const s=.485;this.mallet(ii[0],i*.34,s,.5),e&&(this.tone(ii[0]/2,.62,i*.24,{delay:s,attack:.019,hold:.08}),this.bell(t,i*.23,s+.025))}playLose(){const e=this.level("lose",523.25,.21);this.mallet(523.25,e,0,.38,392),this.mallet(392,e*.9,.15,.4,330),this.mallet(330,e*.78,.32,.54,261.63)}}function pu(n){const e=n.map(s=>s.gx),t=n.map(s=>s.gy),i=n.map(s=>s.gz);return{minX:Math.min(...e),maxX:Math.max(...e),minY:Math.min(...t),maxY:Math.max(...t),minZ:Math.min(...i),maxZ:Math.max(...i)}}const ja=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],mu=31,Bc=16,Ir=Math.cos(52*Math.PI/180),vf=Math.tan(52*Math.PI/180),Wn=1e-9;function fa(n){const e=-Math.sin(n),t=Math.cos(n),i=(t>=Ir-Wn?1:-t>=Ir-Wn?2:0)|(e>=Ir-Wn?4:-e>=Ir-Wn?8:0);return{x:e,z:t,faces:i}}class Bl{constructor(e,t){U(this,"cx");U(this,"cz");U(this,"neighbors");U(this,"index");U(this,"width");U(this,"depth");this.bounds=t;const{minX:i,maxX:s,minY:r,maxY:a,minZ:o,maxZ:l}=t;this.cx=(i+s)/2,this.cz=(o+l)/2,this.width=s-i+1,this.depth=l-o+1,this.index=new Int32Array(this.width*this.depth*(a-r+1)).fill(-1),this.neighbors=new Int32Array(e.length*6),e.forEach(({gx:c,gy:h,gz:d},f)=>{this.index[this.offset(c,h,d)]=f}),e.forEach(({gx:c,gy:h,gz:d},f)=>{for(let m=0;m<6;m++){const[g,v,u]=ja[m];this.neighbors[f*6+m]=this.at(c+g,h+v,d+u)}})}offset(e,t,i){const s=this.bounds;return((t-s.minY)*this.depth+i-s.minZ)*this.width+e-s.minX}at(e,t,i){const s=this.bounds;return e<s.minX||e>s.maxX||i<s.minZ||i>s.maxZ||t<s.minY||t>s.maxY?-1:this.index[this.offset(e,t,i)]}shellDepths(){const e=new Int16Array(this.neighbors.length/6).fill(-1),t=[];for(let i=0;i<e.length;i++)for(let s=0;s<5;s++)if(this.neighbors[i*6+s]<0){e[i]=0,t.push(i);break}for(let i=0;i<t.length;i++){const s=t[i];for(let r=0;r<6;r++){const a=this.neighbors[s*6+r];a<0||e[a]!==-1||(e[a]=e[s]+1,t.push(a))}}return e}clearRay(e,t,i,s){const[r,,a]=ja[t],o=Math.sign(i.x),l=Math.sign(i.z),c=Math.abs(i.x)<Wn?1/0:1/Math.abs(i.x),h=Math.abs(i.z)<Wn?1/0:1/Math.abs(i.z);let d=r?c:c/2,f=a?h:h/2,m=e.gx+r,g=e.gz+a;const v=this.bounds;for(;m>=v.minX&&m<=v.maxX&&g>=v.minZ&&g<=v.maxZ;){const u=this.index[this.offset(m,e.gy,g)];if(u>=0&&s[u].alive)return!1;const p=Math.min(d,f)+Wn;d<=p&&(m+=o,d+=c),f<=p&&(g+=l,f+=h)}return!0}clearTop(e,t){const i=this.width*this.depth;for(let s=this.offset(e.gx,e.gy+2,e.gz);s<this.index.length;s+=i){const r=this.index[s];if(r>=0&&t[r].alive)return!1}return!0}openWedge(e,t,i,s){const[r,,a]=ja[t],o=this.bounds;let l=0;e:for(;l<vf;)for(let c=1;;c++){const h=Math.floor((c-1)*l+.5+Wn),d=Math.floor(c*l+.5+Wn);for(let f=h;f<=d;f++){const m=e.gx+r*c+i*a*f,g=e.gz+a*c-i*r*f;if(m<o.minX||m>o.maxX||g<o.minZ||g>o.maxZ)return!0;const v=this.index[this.offset(m,e.gy,g)];if(v>=0&&s[v].alive){if(c===1)return!1;l=(f+.5)/(c-1);continue e}}}return!1}hasOpening(e,t,i){if(t&Bc&&this.clearTop(e,i))return!0;for(let s=0;s<4;s++)if(t&1<<s&&(this.openWedge(e,s,1,i)||this.openWedge(e,s,-1,i)))return!0;return!1}isFrontFacing(e,t,i,s){const r=t&i.faces;if(r){for(let a=0;a<4;a++)if(r&1<<a&&this.clearRay(e,a,i,s))return!0}return!(t&Bc)||(e.gx-this.cx)*i.x+(e.gz-this.cz)*i.z<-Wn?!1:this.clearTop(e,s)}}const Mf=["cupcake","corgi","sundae","waffle","icecream","donut","macaron","bento","teapot","castlecake","penguin","duck","sailboat","lighthouse","whale","crab","submarine","anchor","octopus","pirateship","owl","boba","fox","balloon","tent","clowncar","carousel","popcorn","rollercoaster","ferriswheel","mushroom","cactus","pineapple","candyhouse","ufo","robot","satellite","train","rocket","starstation","pagoda","knight","airship","unicorn","phoenix","castle","dino","luckycat","crown","mechadragon"],kc={R:"red",G:"green",B:"blue",A:"amber",P:"purple",C:"cocoa"},Sf=["RAB","ARBG","RACBG","ARCGP","GACRP","PRCGB","GPCAB","RGCAB","BPCGR","RACGP","BAC","ARC","RBC","RAC","BGC","RAC","ABC","BGC","PRC","RAC","PAC","PBC","RAC","RGC","RPC","RBC","APC","RAC","BRC","PRC","RGC","GRC","AGC","ARC","GPC","BRC","BPC","RAC","BRC","PAC","RGC","BPC","ARC","PBC","RAC","PRC","GAC","ARC","APC","GRC"],Re=[-1,1],Sn=(n,e,t)=>(e*64+t)*64+n,Js=n=>n*n,xf=["2 13 1","1 046 1","2 126 02","3 13 1","1 0358 2","2 26 0","2 146 03","1 13 1","14 137 2","2 17 02","2 236 03","1 27 02","15 057a 1","2 158b 1","3 137 035","15 14 2","15 1369 2","15 358c 03","25 248 14","16 158a 1","2 249 1","2 147be 2","1 259 25","2 148a 03","3 0479 03","136 05 2","2 048a 03","1 0479 04","26 2579d 0","36 147ae 0","14 139 03","26 147ad 03","3 159b 02","3 146 2","25 26a 24","24 159d 0","258 137b 2","24 25a 2","24 158be 04","25 148 15","2 158d 03","24 169d 2","27 139 1","2 15ac 047","16 159d 25","2 289 3","2 26b 047","3 158c 26","15 27 04","26 059d 057"];function eo(n,e,t){const i=a=>n.includes(Math.abs(a).toString(16)),s=new Map;let r=e;for(let a=e;a<0;a++)i(a)&&r--;for(let a=e;a<=t;a++){const o=[r++];i(a)&&o.push(r++),s.set(a,o)}return s}function bf(n,e){const t=pu(n),[i,s,r]=xf[e-1].split(" "),a=eo(i,t.minX,t.maxX),o=eo(s,t.minY,t.maxY),l=eo(r,t.minZ,t.maxZ),c=[];for(const h of n){const d=a.get(h.gx),f=o.get(h.gy),m=l.get(h.gz);for(const g of d)for(const v of f)for(const u of m){const p={gx:g,gy:v,gz:u,part:h.part,color:h.color};h.accent&&g===d[h.gx<0?0:d.length-1]&&v===f[f.length-1]&&u===m[m.length-1]&&(p.accent=h.accent),c.push(p)}}return c}function yf(n){const e=Mf[n-1],t=[...Sf[n-1]].map(u=>kc[u]);if(n>10)for(const u of Object.values(kc))t.includes(u)||t.push(u);const i=new Map;function s(u,p,M,b=0,x="torso"){i.set(Sn(u,p,M),{gx:u+0,gy:p+0,gz:M+0,part:x,color:t[b]})}function r(u,p,M,b,x,A,S=0,_="torso"){for(let y=0;y<b;y++)for(let C=0;C<x;C++)for(let w=0;w<A;w++)s(Math.ceil(u-b/2)+y,p+C,Math.ceil(M-A/2)+w,S,_)}function a(u,p,M,b,x,A,S=0,_="torso"){for(let y=Math.ceil(p-x);y<=p+x;y++)for(let C=Math.ceil(M-A);C<=M+A;C++)for(let w=Math.ceil(u-b);w<=u+b;w++)Js((w-u)/b)+Js((y-p)/x)+Js((C-M)/A)<=1.00001&&s(w,y,C,S,_)}function o(u,p,M="",b=0,x=0){p.forEach((A,S)=>a(b,u+S,x,A,.5,A,Number(M[S]??0)))}function l(u,p,M,b){let x;for(const A of i.values())A.gx===u&&A.gy===p&&(!x||A.gz>x.gz)&&(x=A);if(!x)throw new Error("Missing "+M+" on "+e);x.accent=M,b!=null&&(x.color=t[b])}function c(u,p=1,M){for(const b of Re)l(p*b,u,"eye",2),l((p+1)*b,u-1,"cheek",1);M&&l(0,u-1,M,2)}function h(u,p){for(const M of u)for(const b of Re)a(M,1,p*b,1.5,1.5,.5,2),s(M,1,p*b,1)}function d(u,p,M){r(u,p,M,1,3,1,2),r(u+2,p+2,M,3,1,1),r(u+1,p+1,M,2,1,1,1)}switch(e){case"cupcake":o(0,[1.5,2,2.3,2.3,2,1],"222111");for(const u of Re)s(3*u,3,0,1),l(u,4,"sprinkle");c(2),l(0,5,"cherry");for(const u of i.values())u.gz>0&&(u.gy>=3||!u.gx)&&(u.color="red");break;case"corgi":r(0,1,-1,3,2,4),r(0,3,1,5,3,3,0,"head"),r(0,3,3,3,1,1,1),r(0,2,1,5,1,3,2),s(0,2,-3,1);for(const u of Re)r(u,0,-1,1,1,4,2),r(2*u,6,1,1,2,2,1,"ear");c(4,1,"nose");break;case"sundae":o(0,[2,1,1.5,2.3,3,2.9,1.5,.5],"21212010");for(const u of Re)s(2*u,6,0,1),s(2*u,6,-1,1),l(2*u,5,"sprinkle");for(const u of Re)l(u,3,"eye");l(0,7,"cherry");break;case"waffle":r(0,0,0,6,6,3,2);for(const u of Re)for(let p=-3;p<=2;p++)for(let M=0;M<6;M++)(p%2||M%2)&&s(p,M,u);r(0,6,0,4,1,3,1),r(1,4,2,1,3,1,1),r(-1,5,-2,1,2,1,1),r(0,7,0,3,1,1,1),c(3);break;case"icecream":o(0,[.5,1,1.5,2,2.3,2.5,3,2.5,1.5,1],"2111210001");for(const u of Re)r(3*u,5,0,1,1,3),l(u,7,"sprinkle");l(0,9,"cherry"),c(6);break;case"donut":for(let u=-4;u<=4;u++)for(let p=-4;p<=4;p++)for(let M=-2;M<=2;M++){const b=Math.hypot(u,p);Js(b-3)+Js(M)<=2.45&&!(M&&p===4)&&s(u,p+4,M,b<2||p<-2?2:p+u%2>0?0:1)}for(const u of Re)s(u,7,2),l(u,7,"sprinkle");break;case"macaron":o(0,[1.5,2.9,3.2,2.5,3.2,2.9,1.5],"0021200"),s(0,7,0,1),c(5,2),l(0,7,"cherry");break;case"bento":r(0,0,0,9,2,6,2),r(0,1,0,7,2,5,1);for(const u of[-2,1,3])r(u,3,-2,2,1,2),r(u,4,-2,2,1,1),r(u,3,1,2,1,2,2),s(u,4,1);c(1,2);break;case"teapot":o(0,[2,2.5,2.9,2.9,3,2.5,2,1],"20101021");for(const u of Re)r(4,3+u*2,0,4,1,1,2),s(5,3+u,0,1);s(5,3,0,1);for(let u=0;u<4;u++)r(-3-u,2+u,0,2,1,3,u===3?2:0);r(-3,3,0,1,1,3),l(0,3,"sprinkle");break;case"castlecake":o(0,[3.6,3.5,3.6,2.3,2.3,1.5,1.5,1.5],"20120102");for(const u of Re)for(const p of Re)r(2*u,3,2*p,1,3,1),s(2*u,6,2*p,2);l(0,7,"flame");break;case"penguin":o(1,[2.5,3,3.2,3,2.5,2.9,2.5,.5],"00002000"),r(0,2,2,3,3,1,1);for(const u of Re)r(u,0,1,1,1,2,1),r(u*3,2,0,1,3,2,2),r(u*3,6,0,1,2,2,1,"ear");c(6,1,"bill");break;case"duck":o(0,[3.6,3.6,3.2,3,2.3],"20000"),o(4,[2,2.5,2,1],"0001",0,1),r(0,4,4,3,1,1,1),r(0,7,1,3,1,1,1),r(0,8,1,3,1,1,1),r(0,3,-3,1,2,2,1),c(5,1,"bill");break;case"sailboat":case"pirateship":{const u=e==="pirateship";r(0,0,0,9,1,3,2),r(0,1,0,11,1,5,2),r(0,2,0,13,1,5,u?2:1);for(const p of Re){for(let M=-4;M<=4;M+=2)s(M,2,2*p,u?1:0);r(6*p,3,0,1,1,5,2)}u?(r(-4,3,0,3,2,5,1),r(-4,5,0,3,1,5,2),r(4,3,0,3,2,5,0),i.delete(Sn(5,4,0))):(r(-4,3,0,3,2,3,2),s(-4,5,0,1));for(const p of u?[2,-2]:[0]){const M=p<0?4:6;r(p,3,0,1,M,1,2);for(let b=0;b<M;b++){const x=u?4:8-b;r(p,4+b,1,x,1,1,b%3===0?1:0)}d(p,3+M,0)}break}case"lighthouse":o(0,[3.6,3,2.5,2.5,2.5,2,2,2,2.5,1.5,1.5,2,1,.5],"20011000211200");for(const u of Re)for(const p of Re)r(u,9,p,1,2,1,2);r(0,1,2,1,2,1,2),r(0,2,0,5,1,5,1);break;case"whale":a(0,3,0,4.6,3,3.2),a(0,2,2,3.9,2,2,1);for(const u of Re)a(u*2,3,-5,2.2,1,1.5,2);r(0,3,-4,2,1,2),r(0,6,0,1,3,1,1),r(0,8,0,5,1,1,1),c(3,2);break;case"crab":a(0,2,0,4.5,2.5,3.5);for(const u of Re){r(u*2,4,0,1,3,1,2);for(const p of[-2,0,2])r(u*4,1,p,3,1,1,1),s(u*5,0,p,2);r(u*5,2,1,2,2,2,2),a(u*6,4,1,1.8,1.7,1.5);for(const p of Re)r(u*6+p,5,1,1,2,2,1);l(u*2,6,"eye")}break;case"submarine":a(0,3,0,6.1,3.1,3),r(0,6,0,3,2,2,2),r(0,8,0,1,2,1,1),r(1,9,0,2,1,1,1),r(2,9,0,1,1,3,1);for(const u of Re)for(const p of[-3,0,3])s(p,3,u*3,1);r(-6,1,0,1,5,1,1);break;case"anchor":o(0,[4,4],"21"),s(0,5,2,1),r(0,2,0,3,8,3),r(0,7,0,9,1,3,2);for(const u of Re){for(let p=0;p<3;p++)r(u*(2+p),p+2,0,3,1,3);r(u*5,5,0,3,1,3,2),s(u*5,6,0,1)}for(let u=0;u<5;u++)for(let p=-2;p<=2;p++)Math.max(Math.abs(p),Math.abs(u-2))===2&&s(p,u+9,0,1);break;case"octopus":a(0,5,0,3.4,3.4,3.4);for(let u=0;u<8;u++){const p=u*Math.PI/4;for(let M=1;M<6;M++){const b=Math.round(Math.sin(p)*M),x=Math.round(Math.cos(p)*M);r(b,Math.abs(M-4),x,2,2,1,M===5?2:M%2)}}o(9,[1.5],"1"),c(5,2,"nose");break;case"owl":case"fox":{const u=e==="owl";o(1,[2.5,3,3.2,3,3.2,3.6,3,2.5],"00002000");for(const p of Re)r(p*2,0,0,2,1,3,2),i.delete(Sn(p*2,0,-1)),r(p*3,7,0,2,3,2,2,"ear"),s(p*3,10,0,1,"ear"),u&&a(p*3,3,0,1.2,2.1,1.7,2),a(p*2,6,2,1.8,1.6,1.5,1);u||(a(0,2,-4,2.1,1.5,1.8,0),a(-2,3,-4,1.3,1.9,1.3,1),i.delete(Sn(2,2,-4)),i.delete(Sn(-2,2,-4)),s(-1,4,-3)),c(6,2,u?"bill":"nose");break}case"boba":o(0,[2.5,3,3,3,3.2,3.2,3.2,3.6,3,2],"2200000011");for(let u=0;u<6;u++)r(Math.floor(u/2),10+u,0,2,1,1,u%2?1:2);for(const u of i.values())u.gy<4&&(u.gx+u.gz+u.gy)%3===0&&(u.color="cocoa");c(5,2);break;case"balloon":r(0,0,0,3,2,3,2),r(0,2,0,5,1,4,1),i.delete(Sn(0,2,-2));for(const u of Re)for(const p of Re)r(u,2,p,1,3,1,2);a(0,8,0,4,4.6,4);for(const u of i.values())u.gy>4&&Math.cos(6*Math.atan2(u.gz,u.gx))<0&&(u.color=t[1]);break;case"tent":o(0,[4,3.7,3.7,3.7,4.3,3.6,3,2,1.5],"200020000");for(const u of i.values())u.color!=="cocoa"&&Math.abs(u.gx+u.gz)%4<2&&(u.color=t[1]);r(0,1,3,3,3,1,2),d(0,9,0);break;case"clowncar":r(0,1,0,11,3,5),r(0,4,0,7,3,5,1),r(0,7,0,9,1,5,2);for(const u of Re)i.delete(Sn(4*u,7,-2));h([-4,4],3),s(6,2,0,2);for(const u of Re)r(0,4,u*2,1,3,1,2);break;case"carousel":o(0,[4.5,4.2,1.5,1.5,1.5,1.5,4.5,3.6,3,2,1],"20111120101");for(const u of Re)for(const p of Re)r(2*u,2,2*p,1,4,1,2),r(2*u,3,2*p,3,1,2,1),s(3*u,4,2*p);r(0,10,0,3,1,3,1),r(0,11,0,3,1,1),l(0,11,"cherry");break;case"popcorn":o(0,[2.5,3,3,3.2,3.6,3.7,4,4.2],"20000002");for(const u of i.values())(u.gx+u.gz)%3===0&&(u.color="cocoa");for(const u of[-2,0,2])for(const p of[-2,0,2])a(u,8,p,1.6,u||p?1.2:2,1.6,1);r(0,11,0,3,1,1,1),c(5,2);break;case"rollercoaster":r(0,0,0,15,2,5,2);for(let u=-7;u<=7;u++){const p=7+Math.round(3*Math.cos(u*.6));u%2===0&&r(u,2,0,1,p-2,1),r(u,p,0,1,3,3,2),r(u,p+2,0,1,1,3,1)}r(0,12,0,4,2,3),r(0,14,0,4,1,3,2);for(const u of Re)r(5*u,6,0,4,2,3),r(5*u,8,0,4,1,3,1),s(5*u,9,0,2);break;case"ferriswheel":r(0,0,0,9,2,5,2);for(const u of Re)for(let p=0;p<8;p++)r(u*Math.floor((8-p)/3),p+2,-1,2,1,2,2);for(let u=-7;u<=7;u++)for(let p=-7;p<=7;p++){const M=Math.hypot(p,u);M>=5.3&&M<=6.9?r(p,9+u,0,1,1,2,2):M<5.3&&(!p||!u||Math.abs(p)===Math.abs(u))&&(s(p,9+u,0),p&&u&&s(p-Math.sign(p),9+u,0))}a(0,9,0,2,2,2,1);for(let u=0;u<8;u++){const p=u*Math.PI/4,M=Math.round(6*Math.cos(p)),b=8+Math.round(6*Math.sin(p));r(M,b,1,3,2,2,u%2),r(M,b,2,1,2,1,1-u%2)}break;case"mushroom":o(0,[3.7,3,3,3,3,5,4.5,3.7,3,1.5],"2111120000");for(const u of Re)for(const p of Re)a(u*2,7,p*2,1.3,1.5,1.3,1),l(2*u,7,"sprinkle");r(0,1,3,3,3,1,2);break;case"cactus":o(0,[3.2,3.6,3.7,4,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2,1],"2112");for(const u of Re){const p=6+u;r(4*u,p,0,4,2,2),r(5*u,p+2,0,2,2,2),o(p+4,[1],"1",5*u)}o(13,[1.5,1,1.5],"111"),c(9);break;case"pineapple":a(0,5,0,4,5.2,4);for(const u of i.values())(u.gy+u.gx+u.gz)%4===0&&(u.color="cocoa");for(let u=0;u<4;u++)for(const p of Re)r(u*p,9+u,0,2,2,2,1),r(0,9+u,u*p,2,2,2,1);for(const u of Re)i.delete(Sn(4*u,5,0)),l(u*2,5,"sprinkle");break;case"candyhouse":r(0,0,0,7,5,7);for(let u=0;u<5;u++)r(0,5+u,0,9-2*u,1,7,u%2?1:2);r(2,7,-1,2,4,2,1),r(0,1,3,3,3,1,2);for(const u of Re)for(const p of Re)r(u*3,0,3*p,1,5,1,1),r(u*3,2,p,1,2,2,2);break;case"ufo":o(0,[2.5,3.2,5,6,5,3.2,3,2.5,1.5],"102020111");for(const u of i.values())u.gy===3&&(Math.abs(u.gx)+Math.abs(u.gz))%2&&(u.color=t[1]);r(0,9,0,3,1,3,2),r(0,10,0,2,1,1,1),c(6,2);break;case"robot":r(0,2,0,7,5,5),r(0,7,0,5,1,3,2),r(0,8,0,7,4,5),r(0,9,2,7,2,1,2),r(0,3,2,3,3,1,1),r(0,12,0,1,2,1,2),o(14,[1],"1"),s(0,15,0,1);for(const u of Re)r(u*2,0,0,2,2,4,2),r(u*4.5,3,0,2,4,3,1),r(u*4.5,1,0,2,2,3,2),r(u*4,5,0,1,2,2,2),r(u*4,9,0,1,2,2,1),l(2*u,10,"eye");break;case"satellite":o(0,[2.5,3,3,3,3,3,3,3,2,1],"2010201021");for(const u of Re){r(u*4,4,0,3,2,2,2),r(u*7,2,0,5,6,3);for(const p of Re){for(const M of[2,5,7])r(u*7,M,p,5,1,1,2);r(u*7,2,p,1,6,1,1)}}o(10,[1,1.5,2],"212"),i.delete(Sn(0,12,0));break;case"train":r(0,1,0,13,2,3,2),r(4,3,0,4,6,5),r(4,5,0,4,2,5,1),r(4,9,0,6,1,5,2);for(let u=-6;u<=1;u++)a(u,5,0,.5,2.5,2.5,u%4?0:1);o(8,[1,1,1.5],"221",-4),h([-5,-1,4],3);for(const u of[-5,-1,4])for(const p of Re)s(u,1,2*p,2);for(const u of[-6,-2,5])i.delete(Sn(u,0,3));for(const u of[-6,-2])i.delete(Sn(u,0,-3));l(-6,5,"sprinkle");break;case"rocket":o(0,[1,1.5,2.5,3,3.2,3.2,3.2,3.2,3.2,3.2,3,2.5,2,1.5,1],"112020000021111");for(const u of Re)for(let p=0;p<6;p++){const M=p<4?4:3;r(M*u,p+1,0,3,1,2,p?1:2),r(0,p+1,M*u,2,1,3,p?1:2)}o(15,[1.5,1],"12"),a(0,8,3,2,2,1,2),l(0,8,"sprinkle");break;case"starstation":o(0,[1.5,2,2.5,2.9,3,3,2.9,2.5,2,1.5],"2100200212");for(let u=-7;u<=7;u++)for(let p=-7;p<=7;p++){const M=Math.hypot(u,p);M<7.2&&(M>5.7||!u||!p)&&(s(u,3,p,2),s(u,6,p,1),s(u,7,p,2))}for(const u of Re)r(u*6,3,0,2,4,3),r(u*6,1,0,2,2,3,1),r(0,3,u*6,3,4,2);break;case"pagoda":for(let u=0;u<3;u++){const p=u*4,M=7-u*2;r(0,p,0,M,3,M),r(0,p+3,0,M+2,1,M+2,2);for(const b of Re)for(const x of Re){const A=(M+1)/2;s(b*A,p+4,x*A,1),r(b*(A-1),p,x*(A-1),1,3,1,1)}}o(12,[1.5,1,.5],"121"),r(0,0,0,9,2,9,2),o(15,[1],"1");break;case"knight":o(0,[3,3,3.2,3.2,3.2,3.2,2.5,3,3.2,3.2,3,2.5],"200120002000"),r(0,9,3,5,2,1,2);for(const u of[-2,0,2])s(u,9,3);a(0,13,-1,1.5,2,2.5,1),a(-4,5,2,2.4,3.6,1.7,1),r(-4,3,3,1,5,1,2),r(-4,6,3,3,1,1,2),r(4,4,0,3,2,2,2),r(5,6,0,1,8,3,1),r(5,6,0,5,1,1,2),r(5,14,0,1,2,1,1);break;case"airship":a(0,6,0,8.5,3.6,3.6);for(const u of i.values())u.gx%4===0&&(u.color="cocoa");r(0,0,0,7,2,3,1);for(const u of Re)r(u*3,2,0,1,2,3,2);r(-7,6,0,2,5,1,1),r(-7,6,0,2,1,7,1);break;case"unicorn":case"dino":case"mechadragon":{const u=e==="unicorn",p=e==="mechadragon";a(0,4,0,3.6,3.2,5.1),o(6,[2.5,2.5,2.5],"021",0,2),a(0,10,3,3.2,2.6,3.5,0,"head"),r(0,9,6,5,2,2,1);for(const M of Re){for(const b of Re)r(M*2,0,b*2,2,4,2,2),r(M*2,1,b*2,2,2,2,1);if(p){r(M*2,12,2,1,3,2,2),s(M*2,15,2,1);for(let b=0;b<6;b++)r((3+b)*M,5+b,0,1,2,2,2),r((3+b)*M,3+b%3,0,1,b+2-b%3,1,1)}}if(p&&a(0,5,5,1.5,1.5,1,1),u)o(12,[1,.5,.5,.5],"1211",0,4),r(0,7,0,2,5,2,1);else for(let M=0;M<4;M++)r(0,6,-2*M,2,4-M,1,1);if(a(0,4,-6,1.5,2,2.5,2),u?a(0,4,-6,2.6,3.2,2.6,1):p?a(0,4,-7,2,2,2,1):a(0,4,0,4,4,5.2),u)r(0,13,2,3,1,1,2);else if(p)r(0,6,-7,3,2,3,2);else for(const M of Re)r(M*4,4,0,1,2,2,1),s(M*4,4,1,2);c(11,2,"nose");break}case"phoenix":a(0,5,0,3.2,4.5,3.2),a(0,10,1,3,3,3);for(const u of Re){r(u,0,0,1,3,3,2);for(let p=0;p<6;p++){const M=u*(3+p);r(M,5+p,0,1,4,2,1),r(M,3+p%3,0,1,p+2-p%3,2,2)}r(u,12,0,1,3,2,1)}for(let u=-2;u>=-7;u--)r(0,7+u,u,3,2,1,Math.abs(u%2));o(13,[2,2,1.5],"121"),c(10,1,"bill");break;case"castle":r(0,0,0,9,4,7),r(0,4,0,5,4,5,1);for(const u of Re)for(const p of Re)r(u*3,4,p*3,3,4,3),o(8,[1.5,1,.5],"221",u*3,p*3);r(0,0,3,3,3,1,2),d(0,8,0),r(0,2,4,3,1,1,1);break;case"luckycat":o(0,[3.2,4,4,4,4,3.2,3],"2000011"),a(0,9,0,4.6,3,3.2,0,"head");for(const u of Re)r(u*3,11,0,2,3,2,2,"ear");r(-4,3,4,2,3,4,1,"arm_l"),r(-4,6,6,2,7,2,0,"arm_l"),a(3,4,3,1.6,2,1.5,1,"arm_r");for(const u of[-1,0,1])i.delete(Sn(u,0,-3));l(0,5,"cherry"),c(10,2,"nose");break;case"crown":o(0,[5,5.3,5.3,5.3,5.3],"20120"),o(5,[1.5,1,.5],"212");for(let u=0;u<8;u++){const p=Math.PI*u/4,M=Math.round(4*Math.cos(p)),b=Math.round(4*Math.sin(p));r(M,5,b,3,1,3),r(M,6,b,1,2,1,2),o(8,[1],"1",M,b)}break}const f=bf([...i.values()],n),m=pu(f),g=new Bl(f,m),v=g.shellDepths();return f.forEach((u,p)=>{const{gx:M,gy:b,gz:x}=u;n===1?(b===3&&x===2&&Math.abs(M)===1&&(u.color="red"),b===3&&x===-3&&!M&&(u.color="amber")):v[p]?(u.part="core",n===2&&(u.color=b===2&&x===-2?"red":"green")):n===2&&((b===5||b===6)&&!u.accent&&(u.color="amber"),(b===7&&x>=2||b===3&&x===-3&&Math.abs(M)===1)&&(u.color="red"))}),{theme:e,cells:f,palette:t,depths:v,bounds3d:m,grid:g}}const ui=4,Ef=["Sunny Bakery","Toy Harbor","Carnival Sky","Starlight Express","Wonder Kingdom"],Af=[["Berry Cream Cupcake","....5580005588822.66441..66411..3377 022121220 0212",{lead:0}],["Crowned Corgi",".58800.58.0.553316..3116..7444..7222 201301012 2031",{lead:0}],["Chocolate Sundae","55666.4443.1.4.3.17..3317220..7200.. 43210201 02413",{lead:1,band:27,buried:1,surplus:3,turn:2,filling:90}],["Honeycomb Waffle",".0077..0.55..6615533.12.34112..4422. 20134131 21430",{lead:4,band:19,buried:1,surplus:1,turn:7,filling:80}],["Double Scoop",".8881.16668111.6.00..99..0.....00572.24457222433. 0213420210 134020",{lead:3}],["Galaxy Donut","33.1aaa3..111a.4.4.562444556297..00.97770099.88.. 02341002210 103421 3 1 00003002",{lead:1,band:36,buried:1,turn:6}],["Mint Macaron","..11....611.4.8611.448...00233.00.233555.23355577 103240212 430211 0 4 022",{lead:-4,band:30,buried:1,surplus:3,turn:7,filling:70}],["Picnic Bento","..344..733.4..722..11a22.511a6.0519.6.055988.0.99 31420421411 304211 2 8 0200003",{lead:0,band:36,filling:75}],["Blossom Teapot","336555.996.511.884..1a88444.a22.bb..227700.22...0 102433212231 304213 4 6 000300000003",{lead:4,band:32,surplus:3,filling:90}],["Castle Cake",".3.967..39967.229.6.822..1182244118.aa011..aa055. 31204000012 143202 2 5 00012",{lead:4,band:30,turn:6,filling:80}],["Polar Penguin","5557.88337788.33.111.666111...6022244.022.4.00... 312054100 305421 3 3 0100101 8 0",{lead:-3,band:85,buried:1,turn:1,filling:85}],["Bubble Bath Duck","999.5aa66955a..6888..1170.22.170.2.11703..444.33. 12543002101 215043 0 8 10002001 3 7",{lead:4,band:48,surplus:3,turn:2}],["Cherry Sailboat","4.352..443522...355..811100.811100788..0.7..66677 025134101 452301 4 6 01300003 2 1",{lead:-7,band:12,buried:1,surplus:1,turn:2,filling:40}],["Beacon Light",".80077288077224.9611.4.9611.43961...3.555..3..5.. 1052430210 250134 5 5 3000001003 2 7",{lead:-2,band:60,buried:1}],["Lagoon Whale","666777.2.6.7..2.009992330588..3358811..54411...44 0513242000 204135 2 5 3100003 1 5",{lead:3}],["King Crab",".333599...559.7.1.44.711.44.7.2.448.220088.2.0666 3015240102 423501 2 3 0300300002 9 5",{lead:-1,band:12,buried:1,filling:75}],["Golden Submarine",".99.8..99.880..611.0266313026.333.2774445..7.4.55 1450230011 452130 5 8 10000031 9 4",{lead:4,band:13,buried:1,surplus:1,turn:3,filling:55}],["Coral Anchor",".22288...7.88..77..33..11.369.14446900554690055.. 5240131002 043512 2 8 3013 2 7",{lead:1,band:48,turn:1,wide:!0}],["Inky Octopus","...3335..63355446.152446.122.70.11..7000..77..888 240135102 154320 4 6 002300002 0 6",{lead:3,band:12,buried:1,surplus:1,filling:75}],["Pirate Ship",".0.222.40002.64333.6641555...155.77.118.77...887. 312450002 312504 1 4 00300303 7 0",{lead:-3,band:48,surplus:3,turn:6,filling:70,wide:!0}],["Starry Owl","111.33377..8.277.8822006..5.066.9554...999444.aaa 04153210000 153204 21 3 220003 3 6",{lead:-3,band:29,buried:0,filling:35}],["Rainbow Boba",".999555..9..50.111330..1..30.2844672284467.88..67 2145030021 532104 52 6 000030022 5 8",{lead:-5,band:13,buried:0,surplus:1,turn:2,filling:75,wide:!0}],["Festival Fox",".446555.44600..446600.37...8.3711.83377128....22. 510423201 230514 05 5 3010001 1 4",{lead:-4,band:36,turn:1,filling:80}],["Sunset Balloon","555.2.4335124433.12..3311..077.6.0087.6.0.88.66.. 531204112 301452 02 2 300000302 5 2",{lead:0,band:34,buried:1,surplus:1,turn:5,filling:55}],["Big Top","0..588800.52283335224.111..46.6.7.4666.777....999 0315241020 421503 35 0 030000021 8 2",{lead:3}],["Clown Car","440077940077992....882..668823336..55.3.1.55...11 5013241100 104253 53 7 2010000003 9 7",{lead:-7,band:16,buried:1,surplus:3,filling:70}],["Golden Carousel",".88804.771104.67.104466.....5..222.555.233..99933 4312500001 453021 41 5 110000001 3 0",{lead:1,band:19,turn:3,filling:85}],["Popcorn Party","444.888..496662.290062229100.7..111773555.7.335.. 0324510200 031542 14 1 002103 4 9",{lead:7,band:12,surplus:3,filling:55,wide:!0}],["Roller Coaster",".666888.2.611822..11..7771.....00..35550043335.44 210345231 015243 30 8 3303 3 5",{lead:-1,band:25,buried:0,turn:2,filling:75}],["Ferris Wheel","..22.aa.8.24.a18344.7183..671933.67.955.60995..00 53102401021 150342 14 1 00020000303 5 3",{lead:-4,band:24,surplus:3,turn:5}],["Fairy Toadstool","5.22.8854.2.88542266..4.336611173....1700...7700. 140352010 501234 25 6 100103 82 74",{lead:-3,band:41,buried:1,surplus:1,turn:7,filling:85,wide:!0}],["Fiesta Cactus",".00044.5.044..5552211...211.77666..7333.88.333..8 045123001 524310 24 8 0101002 68 2",{lead:-2,band:85,filling:90,wide:!0}],["Pineapple Punch","..5533.222553..111..4.111..400776.400.7699.888669 1254030001 340215 51 5 100000022 30 76",{lead:-5,band:76,buried:0,turn:6,filling:70}],["Candy House","966.2.496622.49..2..4003.111003....073.555.77.888 1250430120 541023 12 6 30000303 94 72",{lead:-5,band:29,buried:1,turn:6,filling:90,wide:!0}],["Mint UFO",".444555.224035.22.03..22003.776669..7.119..88819. 4301250001 253410 34 8 0100002003 86 14",{lead:3}],["Robo Buddy","aa55..3.a.5533177.44411700.8.290068.29..68229.66. 51203401021 432105 20 a 0000002301 64 59",{lead:-1,band:29,turn:6,filling:45,wide:!0}],["Moon Satellite","99..11.9.4.117.44.117.42..375.2233850..3685000668 4021351220 041325 12 1 30300001 85 31",{lead:-2,band:85,buried:1,filling:45,wide:!0}],["Steam Express","...66689111.88999.5557222.3.7.2.33.7.00344..0aaa4 05123410102 412035 42 7 0003011 86 a3",{lead:-5,band:25,buried:1}],["Pixel Rocket","...888..1444...11143322.55332775.99..70069.77.066 0145230120 451203 30 8 0010022 90 17",{lead:-3,band:29,turn:5,filling:40}],["Star Station","888.11.50007115522777.22.44.333.94...6.999..666.. 2541030120 215304 04 0 0102002 95 0",{lead:-4,band:13,buried:1,filling:55}],["Ruby Pagoda",".5666..5510.0.511000.2..4.8322.4.83.774483.7999.. 0124351000 140532 42 4 003000022 5 89",{lead:-2,band:25,buried:1,surplus:3,turn:2,filling:85}],["Sapphire Knight","333....55.6111556611.006..44.022774.822.7..88.77. 321504201 250431 50 5 00301002 82 67",{lead:-5,band:48,buried:1,turn:4,filling:85}],["Royal Airship","883...68339966.44496.2220.7..2.077.5..00..555.111 0423150210 034125 30 7 0000230003 54 09",{lead:-4,band:29,buried:1,surplus:1,turn:6,filling:55,wide:!0}],["Dream Unicorn","788....7788.669990.661100.6611..2243..52243335544 4205130002 043215 40 3 30000102 49 52",{lead:-5,band:85,buried:0,turn:2,filling:80}],["Fire Phoenix","44..77.433372..3330225...0885..00885111....11666. 401235120 241305 10 5 2032 41 37",{lead:7,band:22,buried:1,surplus:3,turn:5}],["Crystal Castle","88..555381.2..33122...112...777.00.7769900.669444 1042350021 451230 21 1 0002000021 87 92",{lead:-2,band:19,buried:1,turn:6,filling:80}],["Toy Stego","...77762111766222100.....00..3.5008.335588444..8. 035412032 301524 30 5 31000002 86 17",{lead:-1,band:13,buried:1,surplus:3,filling:55}],["Lucky Cat",".33000.553.1..522211.77...4.7888.446.8a.9966.aa99 23450102244 534120 53 6 0000300302 51 2a",{lead:1,band:85,buried:0,surplus:3,turn:1,filling:35,wide:!0}],["Royal Crown",".2.....92001..92.0111933447763344.763844..6.88555 4501325135 043512 42 2 0300003003 05 82",{lead:1,band:36,buried:1,surplus:1,filling:55}],["Mecha Dragon","447.6.844766.8.776.88222.000..2....331.155.31115. 510234555 531042 31 7 100300003 45 16",{lead:-3,band:85,buried:1,turn:4,filling:80}]];function Tf(n){return n.split("/").flatMap((e,t)=>[...e].flatMap((i,s)=>i==="#"?[{dr:t,dc:s}]:[]))}const to=[[],[],["##","#/#"],["###","#/#/#","##/#.","#./##","##/.#",".#/##"],["##/##","#./#./##",".#/.#/##","###/.#.",".##/##.","##./.##","#../###",".#/##/#.","###/..#"],["##/##/#.","#.#/###","###/##.","###/.#./.#.","#../#../###"],["###/###","##/##/##"]].map(n=>n.map(Tf));function wf(n,e,t){const[i,s,r,a="",o,l="",c="",h=""]=e.split(" "),d=n<=4?6:7,f=[...s].map((v,u)=>{const p=u.toString(36),M=[...i].flatMap((S,_)=>S===p?[{dr:Math.floor(_/d),dc:_%d}]:[]),b=M[0].dr,x=Math.min(...M.map(S=>S.dc)),A=M.map(S=>({dr:S.dr-b,dc:S.dc-x}));return{id:p,color:t[+v],r:b,c:x,cells:A,ammo:A.length*ui,iceCount:Number(l[u]??0),hasKey:o===p,axisLock:c.includes(p)?"horizontal":h.includes(p)?"vertical":null}}),m=["top","right","bottom","left","right","left"],g=[...r].map((v,u)=>{const p=m[u],M=m.indexOf(p)!==m.slice(0,r.length).lastIndexOf(p);return{id:p+(u>=4?"Lower":""),side:p,color:t[+v],locked:a.includes(v),start:M?u>=4?d-3:0:1,span:M?3:d-2}});return{rows:d,cols:d,blocks:f,gates:g}}function ur(n,e){return n.reduce((t,i)=>t+ +(i.color===e),0)}function Cf(n,e,t,i,s,r){const a=n.filter(S=>S.depthFromSurface),o=n.filter(S=>!S.depthFromSurface),l=t.slice(1,3).sort((S,_)=>ur(o,S)-ur(o,_));r.wide&&l.reverse();const c=t.slice(3),h=[...c,...l.slice(0,4-c.length)],d=S=>i.reduce((_,y)=>_+(y.color===S?y.ammo:0),0),f=new Map;n.forEach((S,_)=>{if(!S.depthFromSurface)return;const y=[];for(let C=0;C<5;C++){const w=n[e.neighbors[_*6+C]];!w.depthFromSurface&&h.includes(w.color)&&y.push(w)}f.set(S,y),S.color=t[0]});const m=S=>f.get(S).reduce((_,y)=>_+(y.accent?100:4),0)-S.depthFromSurface+.01*S.gy;a.sort((S,_)=>m(S)-m(_));const g=Math.round(a.length*(r.filling??65)/100);if(!s)for(const S of a.slice(0,g))for(const _ of f.get(S))_.accent||(_.color=t[0]);if(!s)for(const S of l){if(!h.includes(S))continue;const _=o.filter(C=>C.color===S).sort((C,w)=>+!!w.accent-+!!C.accent||w.gz-C.gz),y=r.band??(t.length===5?12:12+Math.round(n.length/20));for(const C of _.slice(y))C.color=t[0]}if(s)for(const S of o.filter(_=>_.color===t[0]&&!_.accent&&_.gz<0).slice(0,12))S.color=t[3];const v=ui,u=t.length===5?2:3,p=[...c,...l].map(S=>{const _=ur(o,S),y=d(S),C=_+(h.includes(S)?2*v:0),w=Math.ceil((C-y)/v),F=w<=0?0:Math.max(u,w);return{color:S,amount:y+F*v-_,increment:F?v:u*v}});let M=p.reduce((S,_)=>S+_.amount,0);if(M>a.length)throw new Error("Filling too small: "+a.length+" < "+M);for(;M<g;){const S=M;for(const _ of p)!h.includes(_.color)||M+_.increment>g||(M+=_.increment,_.amount+=_.increment,_.increment=v);if(S===M)break}const b=S=>{const _=Math.atan2(S.gz,S.gx);return r.turn?(_+Math.PI*(1+r.turn/4))%(2*Math.PI):_},x=a.slice(0,M).sort((S,_)=>b(S)-b(_)||S.gy-_.gy);let A=0;for(const{color:S,amount:_}of p)for(let y=0;y<_;y++)x[A++].color=S;return h}function Rf(n,e,t,i,s,r){const a=[],o=t.filter(d=>!d.depthFromSurface),l=n<3?3.4:n<=10?4.2:n<=20?4.9:n<=30?5.25:5.8,c=to.map((d,f)=>(n+f)%(d.length||1));for(const d of i){const f=e.reduce((M,b)=>M+(b.color===d?b.ammo:0),0);let m=(ur(t,d)-f)/ui;if(!Number.isInteger(m)||m!==0&&m<(n<=10?2:3))throw new Error("Lv "+n+" budget for "+d+": "+m);const g=ur(o,d),v=Math.max(Math.ceil(m/6),Math.round(m/l)),u=g?Math.max(1,Math.floor((g-f)/ui/l)+(r.surplus??2)):r.buried??2,p=s.includes(d)?Math.min(v,u):0;for(let M=0;M<v;M++){const b=v-1-M,x=Math.max(2,m-6*b,Math.min(6,Math.round(m/(b+1)),m-3*b)),A=to[x][c[x]++%to[x].length].map(_=>({..._})),S=M<p?(M+.5)/p-1:(M-p+.5)/(v-p)-(s.includes(d)?0:r.lead/v);a.push({color:d,cells:A,order:S}),m-=x}}const h=Math.max(3,Math.ceil(a.length/8));return a.sort((d,f)=>d.order-f.order).map(({color:d,cells:f},m)=>({color:d,cells:f,id:"q"+m,ammo:f.length*ui,iceCount:0,axisLock:null,hasKey:!1,waveIndex:1+Math.floor(m*h/a.length)}))}function Ff([n,e,t],i){const s=i+1,r=1+Math.floor(i/10),a=s%10===0?"boss":s%5===4?"hard":s%10===5?"relief":"normal",{theme:o,cells:l,palette:c,bounds3d:h,grid:d,depths:f}=yf(s),m=Math.max(...f),g=l.map((p,M)=>({...p,id:"v"+M,depthFromSurface:f[M],layer:m-f[M]})),v=wf(s,e,c),u=s<=2?[]:Cf(g,d,c,v.blocks,a==="relief",t);return{level:s,chapter:r,chapterName:Ef[r-1],levelTag:a,name:n,sculptureTheme:o,bounds3d:h,shotsPerCell:ui,fireInterval:s<=10?.06-i*4e-4:s<=30?.055-(s-11)*25e-5:.05-(s-31)*2e-4,...v,maxSlots:4,golemVoxels:g,spawnQueue:Rf(s,v.blocks,g,c,u,t),tutorialHint:i===0?{blockId:"0",gateId:"top"}:void 0,tools:{undo:3,melt:1,hint:2}}}const Bs=Af.map(Ff);function Zn(n){return Bs[Number.isFinite(n)?Math.max(0,Math.min(Bs.length-1,Math.trunc(n)-1)):0]}function ks(n,e){if(e.iceCount>0||e.draining)return[];const{rows:t,cols:i}=n,s=new Uint8Array(t*i);for(const l of n.blocks)if(!(l.id===e.id||l.draining))for(const{dr:c,dc:h}of l.cells)s[(l.r+c)*i+l.c+h]=1;const r=new Uint8Array(t*i),a=[{r:e.r,c:e.c,distance:0}];r[e.r*i+e.c]=1;function o(l,c,h){if(!(l<0||c<0||l>=t||c>=i||r[l*i+c])){r[l*i+c]=1;for(const{dr:d,dc:f}of e.cells){const m=l+d,g=c+f;if(m<0||m>=t||g<0||g>=i||s[m*i+g])return}a.push({r:l,c,previous:h,distance:h.distance+1})}}for(let l=0;l<a.length;l++){const c=a[l];e.axisLock!=="horizontal"&&(o(c.r-1,c.c,c),o(c.r+1,c.c,c)),e.axisLock!=="vertical"&&(o(c.r,c.c-1,c),o(c.r,c.c+1,c))}return a}function zs(n,e,t,i,s){let r=1/0,a=1/0,o=-1/0,l=-1/0;for(const{dr:c,dc:h}of e.cells)r=Math.min(r,t+c),o=Math.max(o,t+c),a=Math.min(a,i+h),l=Math.max(l,i+h);if(r<0||a<0||o>=n.rows||l>=n.cols)return null;for(const c of n.gates){if(c.locked||c.color!==e.color||s!==void 0&&c.id!==s)continue;const{side:h,start:d,span:f}=c;if(h==="top"||h==="bottom"){if((h==="top"?r===0:o===n.rows-1)&&a>=d&&l<d+f)return c}else if((h==="left"?a===0:l===n.cols-1)&&r>=d&&o<d+f)return c}return null}function gu(n){const e=[];for(let t=n;t;t=t.previous)e.push({r:t.r,c:t.c});return e.reverse()}function _u(n,e,t,i){const s=ks(n,e).find(r=>r.r===t&&r.c===i);return s?gu(s):null}function dr(n,e,t){for(const i of ks(n,e)){const s=zs(n,e,i.r,i.c,t);if(s)return{gateId:s.id,targetR:i.r,targetC:i.c,path:gu(i)}}return null}function Lf(n,e){const t=new Set(Va(n).map(r=>r.blockId));let i=-1/0,s=null;for(const r of ks(n,e)){if(r.distance<1||r.distance>2)continue;const a={...e,r:r.r,c:r.c},o={...n,blocks:n.blocks.map(c=>c===e?a:c)};let l=-r.distance;for(const c of o.blocks){if(c===a||t.has(c.id))continue;const h=ks(o,c);l+=h.length/(n.rows*n.cols),h.some(d=>zs(o,c,d.r,d.c))&&(l+=n.exposedColorCounts[c.color]?20:10)}l>i&&(i=l,s={r:r.r,c:r.c})}return s}class vu{constructor(e,t){U(this,"lo",0);U(this,"hi",0);U(this,"anchor",0);U(this,"boundsLo",0);U(this,"boundsHi",0);U(this,"exitLo",0);U(this,"exitHi",0);U(this,"lockedLo",0);U(this,"lockedHi",0);U(this,"validLo",0);U(this,"validHi",0);U(this,"target",0);U(this,"distance",0);this.block=t;const{rows:i,cols:s}=e;let r=1,a=1;for(const{dr:h,dc:d}of t.cells)r=Math.max(r,h+1),a=Math.max(a,d+1);const o=s-a+1,l=i-r+1;if(o<1||l<1)return;const c=((1<<o)-1)*16843009;this.boundsLo=c&-1>>>8*Math.max(4-l,0),this.boundsHi=l<=4?0:c&-1>>>8*(8-l);for(const h of e.gates){if(h.color!==t.color)continue;const d=h.side==="top"||h.side==="bottom",f=d?h.side==="top"?0:i-r:h.start,m=d?h.start:h.side==="left"?0:s-a,g=h.span-(d?a:r);let v=f*8+m;for(let u=0;u<=g;u++,v+=d?1:8)v<32?h.locked?this.lockedLo|=1<<v:this.exitLo|=1<<v:h.locked?this.lockedHi|=1<<v:this.exitHi|=1<<v}this.place(t.r*8+t.c)}place(e){this.anchor=e,this.lo=this.hi=0;for(const{dr:t,dc:i}of this.block.cells){const s=e+t*8+i;s<32?this.lo|=1<<s:this.hi|=1<<s}}fit(e,t){let i=this.boundsLo,s=this.boundsHi;for(const{dr:r,dc:a}of this.block.cells){const o=r*8+a;o>=32?i&=~(t>>>o):(i&=~(e>>>o|(o?t<<32-o:0)),s&=~(t>>>o))}this.validLo=i,this.validHi=s}reaches(e,t,i){this.fit(e^this.lo,t^this.hi);const s=this.validLo&(i?this.exitLo|this.lockedLo:this.exitLo),r=this.validHi&(i?this.exitHi|this.lockedHi:this.exitHi);if(!(s|r))return!1;const a=this.block.axisLock!=="horizontal",o=this.block.axisLock!=="vertical";let l=this.anchor<32?1<<this.anchor:0,c=this.anchor<32?0:1<<this.anchor;for(let h=0;;h++){const d=l&s,f=c&r;if(d|f){this.distance=h;const v=d&&f||d&d-1||f&f-1;return this.target=v?-1:d?31-Math.clz32(d):63-Math.clz32(f),!0}let m=l,g=c;if(o&&(m|=(l&2139062143)<<1|l>>>1&2139062143,g|=(c&2139062143)<<1|c>>>1&2139062143),a&&(m|=l<<8|l>>>8|c<<24,g|=c<<8|c>>>8|l>>>24),m&=this.validLo,g&=this.validHi,m===l&&g===c)return!1;l=m,c=g}}}function Mu(n){if(n.rows>8||n.cols>8)throw new RangeError("Board exceeds 8×8");const e=[];let t=0,i=0;for(const s of n.blocks){const r=new vu(n,s);e.push(r),s.draining||(t|=r.lo,i|=r.hi)}return{routes:e,lo:t,hi:i}}function Pf(n){const{routes:e,lo:t,hi:i}=Mu(n);return e.filter(s=>!s.block.draining&&!s.block.iceCount&&s.reaches(t,i,!1))}function Va(n){const e=[];for(const t of Pf(n)){const i=t.block,s=t.target>>>3,r=t.target&7,a=t.target<0?dr(n,i):{targetR:s,targetC:r,gateId:zs(n,i,s,r).id};e.push({blockId:i.id,gateId:a.gateId,distance:t.distance,targetR:a.targetR,targetC:a.targetC})}return e}function Df(n,e,t){let i=!1,s=0,r=-1;for(;s<n.length&&s>r;){r=s;for(const a of n)!(a.lo&e|a.hi&t)||a.block.draining||a.block.iceCount>s||a.reaches(e,t,i)&&(e^=a.lo,t^=a.hi,a.block.hasKey&&(i=!0),s++)}return s===n.length}function If(n,e){const{rows:t,cols:i,spawnQueue:s}=n,{routes:r,lo:a,hi:o}=Mu(n),l=c=>(c<32?a:o)>>>c&1;for(let c=0;c<Math.min(s.length,3);c++){const h={...s[c],r:0,c:0},d=new vu(n,h);d.fit(a,o);const f=[];for(let g=0;g<2;g++)for(let v=g?d.validHi:d.validLo;v;v&=v-1){const u=g*32+31-Math.clz32(v&-v);let p=0;for(const{dr:M,dc:b}of h.cells){const x=(u>>>3)+M,A=(u&7)+b,S=x*8+A,_=e.side==="top"?x:e.side==="bottom"?t-1-x:e.side==="left"?A:i-1-A;p+=_+(A?l(S-1):1)+(A<i-1?l(S+1):1)+(x?l(S-8):1)+(x<t-1?l(S+8):1)}f.push({anchor:u,score:p})}f.sort((g,v)=>v.score-g.score),r.push(d);let m=-1;for(const{anchor:g}of f){d.place(g);const v=a|d.lo,u=o|d.hi;let p=0;for(const M of r)if(!M.block.iceCount&&M.reaches(v,u,!1)&&++p===2)break;if(!(!p||p===1&&m>=0||!Df(r,v,u))&&(m=g,p>1))break}if(m>=0)return h.r=m>>>3,h.c=m&7,{index:c,block:h};r.pop()}return null}const no=.32,zc=.085,Uf={top:{dr:-1,dc:0},bottom:{dr:1,dc:0},left:{dr:0,dc:-1},right:{dr:0,dc:1}},xn=1e-9,Nf=3.5,Ta=["red","green","blue","amber","purple","cocoa"];function Xs(n,e){const t=n.cannons.findIndex(i=>i?.color===e);return t>=0?t:n.cannons.indexOf(null)}function Ur(n){return n.reduce((e,t)=>e+t.cells.length,0)}function fr(n){return{...n,cells:n.cells.map(e=>({...e}))}}function pr(){return{red:0,green:0,blue:0,amber:0,purple:0,cocoa:0}}function Of(n){const e=Ta.filter(l=>n.exposedColorCounts[l]>0).sort((l,c)=>n.exposedColorCounts[c]-n.exposedColorCounts[l]),t=Va(n),i=new Set(t.map(l=>n.blocks.find(c=>c.id===l.blockId).color)),s=e.find(l=>i.has(l))??e.find(l=>n.blocks.some(c=>c.color===l))??e[0],r=n.cannons.find(l=>l&&!n.exposedColorCounts[l.color])?.color;if(!s||!r)return"CHECK EXPOSED 3D COLORS FIRST!";const a=s.toUpperCase();if(!n.gates.some(l=>l.color===s&&!l.locked)&&n.blocks.some(l=>l.hasKey))return`USE KEY TO UNLOCK ${a} GATE!`;const o=n.blocks.filter(l=>l.color===s);return o.length&&o.every(l=>l.iceCount)?`THAW ICE FOR ${a} FIRST!`:`CLEAR ${a} FIRST. ${r.toUpperCase()} IS BURIED!`}const io=Math.PI*2;function Bf(n){const e=n%io;return e<0?(e+io)%io:e||0}function Su(n,e=!1,t=!1){return{...n,blocks:e?n.blocks.map(fr):n.blocks.map(i=>({...i})),spawnQueue:e?n.spawnQueue.map(fr):n.spawnQueue.slice(),gates:n.gates.map(i=>({...i})),cannons:n.cannons.map(i=>i&&{...i}),golemVoxels:t?n.golemVoxels.slice():n.golemVoxels.map(i=>({...i})),bounds3d:{...n.bounds3d},exposedColorCounts:{...n.exposedColorCounts},frontFacingColorCounts:{...n.frontFacingColorCounts},tools:{...n.tools},hintMove:n.hintMove&&{...n.hintMove}}}class Mr{constructor(e,t,i){U(this,"state");U(this,"grid");U(this,"masks");U(this,"occluded");U(this,"facing");U(this,"shattered");U(this,"exposedIndices");U(this,"warned",!1);this.events=t,this.state=e;const s=e.golemVoxels;if(this.facing=new Uint8Array(s.length),i){this.grid=i.grid,this.shattered=i.shattered,this.warned=i.warned,this.masks=i.masks.slice(),this.occluded=new Set(i.occluded);const{red:r,green:a,blue:o,amber:l,purple:c,cocoa:h}=i.exposedIndices;this.exposedIndices={red:r.slice(),green:a.slice(),blue:o.slice(),amber:l.slice(),purple:c.slice(),cocoa:h.slice()},this.facing.set(i.facing);return}this.grid=new Bl(s,e.bounds3d),this.shattered=s.map(r=>({...r,alive:!1,hp:0})),this.masks=new Uint8Array(s.length),this.occluded=new Set,this.exposedIndices={red:[],blue:[],green:[],amber:[],purple:[],cocoa:[]},e.exposedColorCounts=pr();for(let r=0;r<s.length;r++){if(!s[r].alive)continue;let a=mu;for(let o=0;o<5;o++)s[this.grid.neighbors[r*6+o]]?.alive&&(a&=~(1<<o));this.masks[r]=a,a&&this.expose(r)}this.refreshFacing()}static start(e,t,i){const{level:s,name:r,rows:a,cols:o,maxSlots:l,blocks:c,spawnQueue:h,gates:d,golemVoxels:f,tools:m}=e;return new Mr({sculptureTheme:e.sculptureTheme,bounds3d:{...e.bounds3d},shotsPerCell:e.shotsPerCell,fireInterval:e.fireInterval,turntableAngle:0,autoRotate:!0,autoRotateSpeed:Math.PI/9,autoRotateResumeIn:0,frontFacingColorCounts:pr(),needsRotate:!1,chapter:e.chapter,chapterName:e.chapterName,levelTag:e.levelTag,failTip:null,level:s,maxLevels:t,levelName:r,status:"playing",score:0,moves:0,combo:0,elapsedSec:0,rows:a,cols:o,maxSlots:l,initialBlockCount:c.length,hintsUsed:0,undosUsed:0,meltsUsed:0,maxCombo:0,idleSinceHitSec:0,efficiencyBonus:0,starsEarned:0,blocks:c.map(fr),spawnQueue:h.map(fr),initialTotalCells:Ur(c)+Ur(h),totalSpawnedCount:0,gates:d.map(g=>({...g})),cannons:Array(l).fill(null),golemVoxels:f.map(g=>({...g,alive:!0,hp:1})),totalVoxels:f.length,remainingVoxels:f.length,exposedColorCounts:pr(),tools:{...m},hintMove:null,tutorialActive:!!e.tutorialHint,canUndo:!1},i)}fork(e){return new Mr(Su(this.state,!1,!0),e,this)}exposureOrderKey(){return[...Ta.map(e=>this.exposedIndices[e]),[...this.occluded]].join("/")}expose(e){const t=this.state.golemVoxels;if(!this.grid.hasOpening(t[e],this.masks[e],t)){this.occluded.add(e);return}this.occluded.delete(e);const i=t[e].color;this.exposedIndices[i].push(e),this.state.exposedColorCounts[i]++}exposed(){return this.state.golemVoxels.filter((e,t)=>this.masks[t]&&!this.occluded.has(t))}getTargetableVoxels(e,t){if(!Number.isFinite(e))return[];const i=fa(e),s=this.state.golemVoxels;return s.filter((r,a)=>this.masks[a]&&!this.occluded.has(a)&&(!t||t===r.color)&&this.grid.isFrontFacing(r,this.masks[a],i,s))}setTurntableAngle(e,t=0){if(!Number.isFinite(e))return;const i=this.state;i.turntableAngle=Bf(e),Number.isFinite(t)&&(i.autoRotateResumeIn=Math.max(i.autoRotateResumeIn,t)),this.refreshFacing()}refreshFacing(){const e=this.state,t=e.golemVoxels,i=fa(e.turntableAngle),s=e.frontFacingColorCounts;for(const r of Ta){let a=0;for(const o of this.exposedIndices[r])this.facing[o]=this.grid.isFrontFacing(t[o],this.masks[o],i,t)?1:0,a+=this.facing[o];s[r]=a}e.needsRotate=!1;for(const r of e.cannons)!r||r.state==="charging"||(r.state=s[r.color]?"firing":"waiting",r.state==="waiting"&&e.exposedColorCounts[r.color]&&(e.needsRotate=!0))}move({blockId:e,targetR:t,targetC:i,gateId:s,path:r,viaDrag:a,distance:o}){const l=this.state,c=l.blocks.findIndex(b=>b.id===e),h=l.blocks[c],{color:d,r:f,c:m,ammo:g}=h,v=s?Xs(l,d):-1;if(s&&v<0)throw new Error("Cannot load a full rail");(this.events||o===void 0)&&(r??(r=_u(l,h,t,i)),o=Math.max(0,r.length-1));const u=a&&o===0?0:Math.min(.29,Math.max(.15,o*.048));if(l.moves++,l.tutorialActive=!1,l.hintMove=null,(f!==t||m!==i)&&(this.events&&r&&this.events.push({type:"block_moved",blockId:e,fromR:f,fromC:m,toR:t,toC:i,path:r,slideSec:u}),h.r=t,h.c=i),!s)return;const p=l.cannons[v],M=l.gates.find(b=>b.id===s);if(l.blocks.splice(c,1),p?(p.ammo+=g,p.maxAmmo+=g):l.cannons[v]={id:"cannon-"+e,slotIndex:v,color:d,ammo:g,maxAmmo:g,fireCooldown:0,state:"charging",chargeProgress:0,sourceGateId:s,lastTargetVoxelId:null,chargeDuration:Math.max(no,u+zc)},this.events&&r){const b=M.side;this.events.push({type:"sand_drain",merged:!!p,blockId:e,gateId:s,color:d,slotIndex:v,cells:h.cells.map(({dr:x,dc:A})=>({r:t+x,c:i+A})),cellsLocal:h.cells.map(x=>({...x})),ammo:g,hasKey:h.hasKey,axisLock:h.axisLock,path:r,exitSide:b,exitVector:{...Uf[b]},slideSec:u,suctionSec:zc})}for(const b of l.blocks)b.iceCount<=0||(b.iceCount--,this.events?.push({type:"ice_melt",blockId:b.id,remainingIce:b.iceCount}));if(h.hasKey)for(const b of l.gates)b.locked&&(b.locked=!1,this.events?.push({type:"gate_unlock",gateId:b.id}));this.replenish(M)}replenish(e){const t=this.state;let i=Ur(t.blocks);for(let s=0;s<3&&t.spawnQueue.length&&i<t.rows*t.cols*.78;s++){const r=If(t,e);if(!r)break;const{index:a,block:o}=r;if(t.spawnQueue.splice(a,1),t.blocks.push(o),t.totalSpawnedCount++,i+=o.cells.length,this.events){const{id:l,color:c,r:h,c:d,cells:f,ammo:m,hasKey:g,iceCount:v,axisLock:u}=fr(o);this.events.push({type:"block_spawned",blockId:l,color:c,r:h,c:d,cells:f,ammo:m,hasKey:g,iceCount:v,axisLock:u,queueRemainingBlocks:t.spawnQueue.length,queueRemainingCells:Ur(t.spawnQueue)})}}}aim(e,t){const i=this.state,s=fa(i.turntableAngle),r=(e.slotIndex-(i.maxSlots-1)/2)*2;let a=-1,o=-1/0,l=1/0,c=-1/0;for(let h=0;h<t.length;h++){const d=t[h];if(!this.facing[d])continue;const f=i.golemVoxels[d],m=f.gx-this.grid.cx,g=f.gz-this.grid.cz,v=m*s.x+g*s.z,u=Math.abs(m*s.z-g*s.x-r);(v>o+xn||Math.abs(v-o)<=xn&&(u<l-xn||Math.abs(u-l)<=xn&&f.gy>c))&&(a=h,o=v,l=u,c=f.gy)}return a}shoot(e,t){const i=this.state,{color:s,slotIndex:r}=e,a=i.golemVoxels,o=this.exposedIndices[s],l=t?o.length-1:this.aim(e,o),c=o[l];o[l]=o[o.length-1],o.pop();const h=a[c];a[c]=this.shattered[c],this.masks[c]=0,i.remainingVoxels--,i.exposedColorCounts[s]--;for(let f=0;f<6;f++){if(f===4)continue;const m=this.grid.neighbors[c*6+f];if(m<0||!a[m].alive)continue;const g=!this.masks[m];this.masks[m]|=1<<(f^1),g&&this.expose(m)}for(const f of this.occluded){const m=a[f];(m.gy===h.gy||m.gx===h.gx&&m.gz===h.gz)&&this.expose(f)}e.lastTargetVoxelId=h.id,e.fireCooldown=i.fireInterval,i.idleSinceHitSec=0,i.maxCombo=Math.max(i.maxCombo,++i.combo);const d=10+Math.min(20,i.combo);if(i.score+=d,this.events){const{id:f,gx:m,gy:g,gz:v}=h,u=Math.round(i.elapsedSec*1e9)/1e9;this.events.push({type:"cannon_fire",slotIndex:r,color:s,voxelId:f,gx:m,gy:g,gz:v,combo:i.combo,elapsedSec:u},{type:"voxel_shatter",voxelId:f,color:s,gx:m,gy:g,gz:v,damagePopup:d})}--e.ammo===0&&(i.cannons[r]=null,this.events?.push({type:"cannon_empty",slotIndex:r,color:s})),t||this.refreshFacing()}win(){const e=this.state,t=e.initialBlockCount+e.totalSpawnedCount+2,i=e.hintsUsed+e.undosUsed;e.status="won",e.starsEarned=i===0&&e.moves<=t?3:i<=1||e.moves<=t+2?2:1,e.efficiencyBonus=(e.hintsUsed?0:150)+(e.undosUsed?0:100)+50*Math.max(0,t-e.moves),e.score+=e.efficiencyBonus,this.events?.push({type:"level_won",level:e.level,score:e.score})}advance(e){this.step(e),e===void 0&&this.refreshFacing()}settleForSearch(){this.step()}step(e){const t=this.state,i=e===void 0,s=i?t.exposedColorCounts:t.frontFacingColorCounts;let r=e??1/0;for(;t.status==="playing";){for(const d of t.cannons)d?.state==="charging"&&d.chargeProgress>=1-xn&&(d.chargeProgress=1,d.state="waiting",this.events?.push({type:"cannon_charged",slotIndex:d.slotIndex,color:d.color}));let a=!1,o;for(const d of t.cannons)if(!(!d||d.state==="charging"||!s[d.color]||d.fireCooldown>xn)){if(!i&&!d.lastTargetVoxelId){o??(o=t.cannons.find(g=>g?.lastTargetVoxelId&&s[g.color])??d);const f=(d.slotIndex-o.slotIndex)*t.fireInterval*.25,m=(o.fireCooldown+f+t.fireInterval)%t.fireInterval;if(m>xn&&m<t.fireInterval-xn){d.fireCooldown=m;continue}}this.shoot(d,i),o??(o=d),a=!0}if(!t.remainingVoxels){this.win();break}if(a)continue;let l=1/0,c=0;t.needsRotate=!1;for(const d of t.cannons)d&&(d.state==="charging"?l=Math.min(l,(1-d.chargeProgress)*(d.chargeDuration??no)):s[d.color]?(d.state="firing",l=Math.min(l,d.fireCooldown)):(d.state="waiting",t.exposedColorCounts[d.color]?t.needsRotate=!0:c++));if(c===t.maxSlots){t.status="lost",t.failTip=Of(t),this.events?.push({type:"level_lost",level:t.level});break}if(c===t.maxSlots-1&&!this.warned&&this.events?.push({type:"slot_jam_warn",occupiedSlots:c}),this.warned=c===t.maxSlots-1,r<=xn||i&&l===1/0)break;let h=Math.min(l,r);if(!i){if(t.autoRotateResumeIn>0)h=Math.min(h,t.autoRotateResumeIn),t.autoRotateResumeIn-=h;else if(t.autoRotate){if(t.needsRotate){const d=Math.floor((t.elapsedSec+xn)*120)+1;for(const f of t.cannons)f?.state!=="waiting"||!t.exposedColorCounts[f.color]||(f.fireCooldown<=xn&&(f.fireCooldown=d/120-t.elapsedSec),h=Math.min(h,f.fireCooldown))}this.setTurntableAngle(t.turntableAngle+t.autoRotateSpeed*h)}t.elapsedSec+=h,l===1/0&&(t.idleSinceHitSec+=h,t.idleSinceHitSec>Nf+xn&&(t.combo=0))}for(const d of t.cannons)d?.state==="charging"?d.chargeProgress+=h/(d.chargeDuration??no):d&&(d.fireCooldown=Math.max(0,d.fireCooldown-h));r-=h}}}function kf(n,e){const t=[];for(const i of n.blocks)if(i.id!==e)for(const s of ks(n,i))!s.distance||zs(n,i,s.r,s.c)||t.push({blockId:i.id,gateId:"",targetR:s.r,targetC:s.c,distance:s.distance});return t.sort((i,s)=>i.distance-s.distance)}function Go(n,e){const t=n.blocks.find(r=>r.id===e.blockId),i=n.exposedColorCounts[t.color],s=n.cannons.some(r=>r?.color===t.color);return(i>=t.ammo?100:i?50:0)+(s?30:0)+(t.hasKey?20:0)+Math.min(15,i)-e.distance}function zf(n,e,t){const i=l=>l.blocks.map(c=>c.r*l.cols+c.c).join(","),s=new Set([i(n)]);let r=[{board:n}],a,o=-1;for(let l=1;l<=3&&r.length;l++){const c=[];let h,d=-1/0;for(const{board:f,first:m,moved:g}of r){const v=kf(f,g);l===2&&v.length>o&&(o=v.length,a=m);for(const u of v){if(!m&&t&&u.blockId===t.blockId&&u.targetR===t.fromR&&u.targetC===t.fromC)continue;const p=f.blocks.map(x=>x.id===u.blockId?{...x,r:u.targetR,c:u.targetC}:x),M={...f,blocks:p},b=i(M);if(!s.has(b)){s.add(b);for(const x of Va(M)){if(!e(x))continue;const A=Go(M,x);A>d&&(d=A,h=m??u)}if(s.size>=512)return h??a;!h&&l<3&&c.push({board:M,first:m??u,moved:u.blockId})}}}if(h)return h;r=c}return a}function Hf(n,e){if(n.status!=="playing")return null;const t=!n.cannons.includes(null),i=n.cannons.filter(v=>v&&!n.exposedColorCounts[v.color]).length,s=!t&&i===n.maxSlots-1,r=t||s?new Set(n.blocks.filter(v=>!v.iceCount&&!v.draining&&n.gates.some(u=>!u.locked&&u.color===v.color)&&(n.cannons.some(u=>u?.color===v.color)||s&&n.exposedColorCounts[v.color]>=v.ammo)).map(v=>v.id)):void 0;if(r?.size===0)return null;const a=v=>!r||r.has(v.blockId),o=Va(n).filter(a).sort((v,u)=>Go(n,u)-Go(n,v)),l=n.tutorialActive&&Zn(n.level).tutorialHint,h=l&&o.find(v=>v.blockId===l.blockId&&v.gateId===l.gateId)||o[0]||zf(n,a,e);if(!h)return null;const{blockId:d,gateId:f,targetR:m,targetC:g}=h;return{blockId:d,gateId:f,targetR:m,targetC:g}}function kl(n,e){return e&&n.cannons.some(t=>t?.color===e)?!1:!n.cannons.includes(null)&&(n.needsRotate||n.cannons.some(t=>t&&t.state!=="waiting"))}function zl(n){if(!n.tools.melt||n.status!=="playing")return null;const e=n.gates.find(i=>i.locked);if(e)return{gateId:e.id};let t;for(const i of n.blocks)i.iceCount>(t?.iceCount??0)&&(t=i);return t?{blockId:t.id}:null}function Gf(n){if(n.state.cannons.includes(null))return!1;const e=n.fork(),t=e.state,i=t.autoRotate?t.autoRotateResumeIn+2*Math.PI/t.autoRotateSpeed:0;let s=0;for(;t.status==="playing"&&!t.cannons.includes(null);){const r=t.remainingVoxels;if(e.advance(.5),s=t.remainingVoxels===r?s+.5:0,s>=i+.5)break}return t.status==="lost"}function Vf(n,e){return n.remainingVoxels===e.remainingVoxels&&n.cannons.every((t,i)=>{const s=e.cannons[i];return t&&s&&t.ammo===s.ammo&&t.fireCooldown===s.fireCooldown&&t.chargeProgress===s.chargeProgress})}class Wf{constructor(e=1,t=Bs.length){U(this,"engine");U(this,"lastSlide");U(this,"history",[]);U(this,"events",[]);const i=Zn(t).level;this.engine=Mr.start(Zn(Math.min(e,i)),i,this.events)}getState(){return Su(this.engine.state,!0)}reset(e=this.engine.state.level){const{maxLevels:t}=this.engine.state;this.history.length=this.events.length=0,this.lastSlide=void 0,this.engine=Mr.start(Zn(Math.min(e,t)),t,this.events)}tick(e){Number.isFinite(e)&&e>0&&this.engine.advance(e)}flushAnimations(){this.engine.advance()}drainEvents(){return this.events.splice(0)}getExposedVoxels(){return this.engine.exposed().map(e=>({...e}))}getExposedColors(){return{...this.engine.state.exposedColorCounts}}getTurntableAngle(){return this.engine.state.turntableAngle}setTurntableAngle(e,t=0){this.engine.setTurntableAngle(e,t)}rotateTurntableBy(e){this.setTurntableAngle(this.getTurntableAngle()+e,1.8)}setAutoRotate(e){this.engine.state.autoRotate=e}getTargetableVoxels(e=this.getTurntableAngle(),t){return this.engine.getTargetableVoxels(e,t).map(i=>({...i}))}getWaveQueueState(){const{blocks:e,spawnQueue:t,initialTotalCells:i,totalSpawnedCount:s,cannons:r,golemVoxels:a,shotsPerCell:o}=this.engine.state,l=pr();let c=o===ui;const h=m=>{let g=0;for(const v of m){const u=v.cells.length*ui;v.ammo!==u&&(c=!1),l[v.color]+=u,g+=v.cells.length}return g},d=h(e),f=h(t);for(const m of r)m&&(l[m.color]+=m.ammo);for(const m of a)m.alive&&l[m.color]--;return{shotsPerCell:o,initialTotalCells:i,totalSpawnedCount:s,queueRemainingBlocks:t.length,queueRemainingCells:f,onBoardBlocks:e.length,onBoardCells:d,nextPreview:t.slice(0,3).map(({id:m,color:g,cells:v,ammo:u,hasKey:p,iceCount:M,axisLock:b})=>({id:m,color:g,cells:v.map(x=>({...x})),ammo:u,hasKey:p,iceCount:M,axisLock:b})),exact1to1Verified:c&&Ta.every(m=>l[m]===0)}}get3DVoxelStats(){const e=this.engine.state;return{total:e.totalVoxels,remaining:e.remainingVoxels,exposedByColor:{...e.exposedColorCounts},frontFacingByColor:{...e.frontFacingColorCounts},turntableAngle:e.turntableAngle,autoRotate:e.autoRotate,needsRotate:e.needsRotate}}getReachablePositions(e){const t=this.engine.state,i=t.blocks.find(s=>s.id===e);return i?ks(t,i).map(({r:s,c:r})=>({r:s,c:r})):[]}canSlideTo(e,t,i){return this.getReachablePositions(e).some(s=>s.r===t&&s.c===i)}findMatchingGateAt(e,t,i){const s=zs(this.engine.state,e,t,i);return s&&{...s}}findDrainPath(e,t){const i=this.engine.state,s=i.blocks.find(r=>r.id===e);return s?dr(i,s,t):null}snapshot(){const e=this.engine.state;if(!e.tools.undo)return;this.history.push({engine:this.engine.fork(this.events),lastSlide:this.lastSlide});const t=this.history.length-e.tools.undo;t>0&&(this.history[t].engine.state.cannons.includes(null)?this.history.splice(0,t):Vf(this.history[t-1].engine.state,e)&&this.history.splice(t-1,1)),e.canUndo=!0}undo(){const{status:e,tools:t,hintsUsed:i,undosUsed:s,autoRotate:r,turntableAngle:a,autoRotateResumeIn:o}=this.engine.state;if(!t.undo||!this.history.length)return!1;do{const{engine:c,lastSlide:h}=this.history.pop();this.engine=c,this.lastSlide=h,c.state.autoRotate=r,c.state.autoRotateResumeIn=o,c.setTurntableAngle(a)}while(e==="lost"&&this.history.length&&Gf(this.engine));const l=this.engine.state;return l.tools={...t,undo:t.undo-1,melt:l.tools.melt},l.hintsUsed=i,l.undosUsed=s+1,l.canUndo=l.tools.undo>0&&this.history.length>0,this.events.length=0,!0}melt(){const e=this.engine.state,t=zl(e);if(!t)return!1;if(this.snapshot(),"gateId"in t){const i=e.gates.find(s=>s.id===t.gateId);i.locked=!1,this.events.push({type:"gate_unlock",gateId:i.id})}else{const i=e.blocks.find(s=>s.id===t.blockId);i.iceCount=0,this.events.push({type:"ice_melt",blockId:i.id,remainingIce:0})}return e.tools.melt--,e.meltsUsed++,e.hintMove=null,!0}resolveMove(e){const t=this.engine.state,[i,s,r,a,o]=e.split(":");if(o!==void 0)return null;const l=t.blocks.find(m=>m.id===s);if(!l||l.draining||l.iceCount>0)return null;const c=Xs(t,l.color)>=0;let h;if(i==="slide"&&/^\d+$/.test(r)&&/^\d+$/.test(a))h={r:Number(r),c:Number(a)};else if(i==="drain"&&r&&(a===void 0||a==="drag")&&c){const m=dr(t,l,r);return m&&{blockId:s,...m,viaDrag:a==="drag"}}else if(i==="tap_block"&&r===void 0){const m=dr(t,l);if(m&&c)return{blockId:s,...m};if(m||(h=Lf(t,l),!h))return null}else return null;const d=_u(t,l,h.r,h.c);if(!d)return null;const f=c?zs(t,l,h.r,h.c)?.id??"":"";return!f&&h.r===l.r&&h.c===l.c?null:{blockId:s,gateId:f,targetR:h.r,targetC:h.c,path:d}}applyAction(e){const t=this.engine.state,i=r=>{const{combo:a,status:o}=this.engine.state;return{accepted:r,clearedCount:0,combo:a,status:o}};if(e==="ui:retry")return this.reset(),i(!0);if(e==="ui:next"&&t.level<t.maxLevels)return this.reset(t.level+1),i(!0);if(e==="tool:undo")return i(this.undo());if(t.status!=="playing")return i(!1);if(e==="ui:autorotate")return this.setAutoRotate(!t.autoRotate),i(!0);if(e==="tool:melt")return i(this.melt());if(e==="tool:hint"){if(t.hintMove)return i(!0);if(!t.tools.hint)return i(!1);const r=Hf(t,this.lastSlide);return r?(t.hintMove=r,t.tools.hint--,t.hintsUsed++,i(!0)):i(!1)}const s=this.resolveMove(e);if(!s)return i(!1);if(this.snapshot(),this.lastSlide=void 0,!s.gateId){const r=t.blocks.find(a=>a.id===s.blockId);this.lastSlide={blockId:r.id,fromR:r.r,fromC:r.c}}return this.engine.move(s),i(!0)}}function Xf(n,e){const t=n.getState(),i=e.getControls();if(e.rulesOpen)return i;if(e.selecting)return i.filter(c=>c.id.startsWith("level:"));if(t.status!=="playing"){const c=t.level===t.maxLevels||e.justCompletedAll,h=t.status==="lost"?"ui:retry":c?"ui:levels":"ui:next";return i.filter(d=>d.id==="ui:skip"||d.id===h)}const s=[],r=[],a=[],o=[];for(const c of t.blocks){if(c.iceCount||c.draining||!e.isBlockInteractable(c.id))continue;const h=n.findDrainPath(c.id);if(h&&Xs(t,c.color)>=0)(t.frontFacingColorCounts[c.color]?s:t.exposedColorCounts[c.color]?r:a).push(e.blockTarget(c));else{if(h&&kl(t,c.color))continue;n.getReachablePositions(c.id).length>1&&o.push(e.blockTarget(c))}}const l=[...s,...r,...a,...o];return l.length?l:t.blocks.length?i.filter(c=>c.id==="tool:undo"&&t.canUndo||c.id==="tool:melt"&&t.tools.melt>0&&(t.gates.some(h=>h.locked)||t.blocks.some(h=>h.iceCount))):i.filter(c=>c.id==="ui:fast")}function qf(n,e,t,i,s){const r=a=>{const{left:o,top:l}=t.getBoundingClientRect();return a.map(c=>({...c,x:c.x+o,y:c.y+l}))};window.__GAME_DEBUG__={...s,version:"1.0",getTutorialState:()=>{const{left:a,top:o}=t.getBoundingClientRect(),{targetRect:l,handX:c,handY:h,...d}=e.getTutorialVisuals();return{...s.getTutorialState(),...d,handX:c===null?null:c+a,handY:h===null?null:h+o,targetRect:l&&{...l,x:l.x+a,y:l.y+o}}},isRulesOpen:()=>e.rulesOpen,getLayoutMetrics:()=>e.getLayoutMetrics(),getSlideAnimTelemetry:()=>e.getSlideAnimTelemetry(),getWaveQueueState:()=>n.getWaveQueueState(),getState:()=>n.getState(),getInteractiveTargets:()=>r(Xf(n,e)),getControls:()=>r(e.getControls()),loadLevel:i,resetLevel:()=>i(n.getState().level),getTurntableAngle:()=>n.getTurntableAngle(),get3DVoxelStats:()=>n.get3DVoxelStats(),getStageRect:()=>{const{left:a,top:o}=t.getBoundingClientRect(),{x:l,y:c,w:h,h:d}=e.stageRect;return{x:l+a,y:c+o,w:h,h:d}}}}const ji=1300,xu=["#F3D3A6","#E0B078","#C48A52","#8E5A31"],Ii={background:["#FFF8EC","#FFF1D9","#FFE3BE"],ink:"#4A2C2A",inkSoft:"#7A503C",wood:xu,tile:"#FFF6E6",tileAlt:"#F7E7CE",bevel:"#DFC19A",card:"#FFFDF7",border:"#D7A46E"},Ze={red:{main:"#FF4D6D",light:"#FF9AB0",dark:"#D9264B",deep:"#881337",glow:"rgba(255, 77, 109, 0.55)",rune:"diamond"},green:{main:"#22C55E",light:"#86EFAC",dark:"#15803D",deep:"#14532D",glow:"rgba(34, 197, 94, 0.55)",rune:"leaf"},blue:{main:"#3B82F6",light:"#93C5FD",dark:"#1D4ED8",deep:"#1E3A8A",glow:"rgba(59, 130, 246, 0.55)",rune:"droplet"},amber:{main:"#F59E0B",light:"#FDE68A",dark:"#D97706",deep:"#92400E",glow:"rgba(245, 158, 11, 0.55)",rune:"star"},purple:{main:"#9B5DE5",light:"#D8B4FE",dark:"#7C3AED",deep:"#4C1D95",glow:"rgba(155, 93, 229, 0.58)",rune:"grape"},cocoa:{main:"#5E3828",light:"#B07D62",dark:"#3D2217",deep:"#23110B",glow:"rgba(138, 86, 58, 0.56)",rune:"cocoa"}},gi=Object.keys(Ze),qs=Math.PI*2,[wa,Hc,Hl,es]=xu,{ink:Xe,inkSoft:Gl}=Ii,pt="#FFFFFF",mr=n=>Math.max(0,Math.min(n,1));function Bn(n,e,t,i,s,r){n.beginPath(),n.roundRect(e,t,i,s,Math.max(0,Math.min(r,i/2,s/2)))}function Dt(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Ys(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Dt(n,t,i)}function Pt(n,e,t,i,s,r,a,o,l=1){Bn(n,e,t,i,s,r),Ys(n,a,o,l)}function ft(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,qs),Ys(n,s,r,a)}function Le(n,e,t,i,s,r,a,o){const l=n.createLinearGradient(e,t,i,s);return l.addColorStop(0,r),o&&l.addColorStop(.52,a),l.addColorStop(1,o??a),l}function Ge(n,e,t,i,s,r,a,o=1,l=0){n.beginPath(),n.ellipse(e,t,i,s,l,0,qs),Ys(n,r,a,o)}const Gc=new Map;function bu(n){let e=Gc.get(n);return e||(e=new Path2D(n),Gc.set(n,e)),e}function ie(n,e,t,i,s=1){const r=bu(e);t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function an(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),ie(n,"M0 -1 Q.09 -.06 .85 0 Q.09 .06 0 1 Q-.09 .06 -.85 0 Q-.09 -.06 0 -1Z",pt),n.restore()}const Ui={0:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],1:[[1,3,4,0,4,12],[1,12,7,12]],2:[[0,2,2,0,6,0,8,2,8,4,0,11,0,12,8,12]],3:[[0,1,2,0,6,0,8,2,8,4,6,6,3,6],[6,6,8,8,8,10,6,12,2,12,0,11]],4:[[6,12,6,0,0,8,8,8]],5:[[8,0,1,0,0,6,3,5,6,5,8,7,8,10,6,12,2,12,0,11]],6:[[7,0,4,0,0,5,0,10,2,12,6,12,8,10,8,7,6,5,3,5,0,7]],7:[[0,0,8,0,3,12]],8:[[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],9:[[1,12,4,12,8,7,8,2,6,0,2,0,0,2,0,5,2,7,5,7,8,5]],"+":[[0,6,8,6],[4,2,4,10]],"=":[[0,3.5,8,3.5],[0,8.5,8,8.5]],"&":[[8,12,1,4,1,2,3,0,5,0,7,2,7,3,0,9,0,10,2,12,4,12,8,7]],"%":[[0,12,8,0],[0,1,.35,1.5],[7.65,10.5,8,11]],"°":[[3,0,5,0,6,1,6,3,5,4,3,4,2,3,2,1,3,0]],"±":[[0,4,8,4],[4,0,4,8],[0,12,8,12]],"?":[[0,2,2,0,6,0,8,2,8,4,4,7,4,8],[4,11.5,4,12]],A:[[0,12,0,5,3,0,5,0,8,5,8,12],[0,7,8,7]],B:[[0,0,6,0,8,2,8,4,6,6,0,6],[6,6,8,8,8,10,6,12,0,12,0,0]],C:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10]],D:[[0,0,5,0,8,3,8,9,5,12,0,12,0,0]],E:[[8,0,0,0,0,12,8,12],[0,6,6,6]],F:[[8,0,0,0,0,12],[0,6,6,6]],G:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10,8,7,5,7]],H:[[0,0,0,12],[0,6,8,6],[8,0,8,12]],I:[[1,0,7,0],[4,0,4,12],[1,12,7,12]],J:[[2,0,8,0,8,10,6,12,2,12,0,10]],K:[[0,0,0,12],[8,0,0,7],[3,5,8,12]],L:[[0,0,0,12,8,12]],M:[[0,12,0,0,4,7,8,0,8,12]],N:[[0,12,0,0,8,12,8,0]],P:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7]],Q:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0],[5,9,8,12]],R:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7],[4,7,8,12]],S:[[8,1,6,0,2,0,0,2,0,4,2,6,6,6,8,8,8,10,6,12,2,12,0,11]],T:[[0,0,8,0],[4,0,4,12]],U:[[0,0,0,10,2,12,6,12,8,10,8,0]],V:[[0,0,0,4,4,12,8,4,8,0]],W:[[0,0,0,12,4,6,8,12,8,0]],X:[[0,0,8,12],[8,0,0,12]],Y:[[0,0,4,6,8,0],[4,6,4,12]],Z:[[0,0,8,0,0,12,8,12]]," ":[],"-":[[1.5,6,6.5,6]],"—":[[0,6,8,6]],"(":[[6,0,3,3,3,9,6,12]],")":[[2,0,5,3,5,9,2,12]],",":[[4,10,3,12]],"'":[[4,0,4,3]],"·":[[4,6,4,6.5]],".":[[4,11,4,12]],":":[[4,3,4,4],[4,9,4,10]],"/":[[0,12,8,0]],"!":[[4,0,4,7],[4,11,4,12]]};Ui.O=Ui[0];Ui["×"]=Ui.X;for(const n of Object.keys(Ui))Ui[n.toLowerCase()]=Ui[n];function qt(n,e,t,i,s,r,a,o=1/0){if(!e||s<=0||o<=0)return;a===void 0&&r!==Xe&&r!==Gl&&(a=Xe),n.save(),n.lineJoin=n.lineCap="round";const l=Math.min(s/15,o/(e.length*12));n.beginPath();for(let c=0;c<e.length;c++){const h=Ui[e[c]];if(!h){n.textAlign="center",n.textBaseline="middle",n.font="900 "+s+"px system-ui, sans-serif";const m=Number.isFinite(o)?o:2*s*e.length;a&&(n.lineWidth=s*.2,n.strokeStyle=a,n.strokeText(e,t,i,m)),n.fillStyle=r,n.fillText(e,t,i,m),n.restore();return}const d=t+(12*c-6*e.length+2)*l,f=i-6*l;for(let m=0;m<h.length;m++){const g=h[m];n.moveTo(d+g[0]*l,f+g[1]*l);for(let v=2;v<g.length;v+=2)n.lineTo(d+g[v]*l,f+g[v+1]*l)}}a&&Dt(n,a,l*5.65),Dt(n,r,l*2.85),n.restore()}function Vo(n,e,t,i,s,r=!1){if(i<=0)return 0;const a=s==="hard",o=s==="boss",l=r?32:s==="relief"?108:96,c=a?"#A61D37":o?"#512284":"#096047",h=a?Le(n,0,1,0,31,"#FF9341","#FA402E","#CD1542"):o?Le(n,0,1,0,31,"#C98AFF","#8437DE","#56249D"):Le(n,0,1,0,31,"#7CF2BF","#12B787","#078864");n.save(),n.translate(e,t),n.scale(i/32,i/32),n.lineJoin=n.lineCap="round";const d=Le(n,0,4,0,28,"#FFFFCA","#FFDB49","#FF9D17");Pt(n,0,0,l,32,16,c),o&&Pt(n,.8,.8,l-1.6,29.7,15,d);const f=o?2.6:1.4;return Pt(n,f,f,l-2*f,31.3-2*f,16-f,h),ie(n,"M6 10Q9 4 16 4",null,"#FFFFFFA6",1.8),r||qt(n,a?"HARD":o?"BOSS":"BONUS",(l+23)/2,15.8,17,pt,c),n.translate(16,15.7),a?(ie(n,"M-2 -12Q6 -8 5 -2L8 -5C17 14 -13 17 -9 1L-6 -5L-5 -1Q0 -6 -2 -12Z",d,c,1.4),ie(n,"M1 -2C1 2 -5 3 -3 8Q0 12 3 8Q6 4 1 -2Z",pt)):o?(ie(n,"M-11 -7L-5 -2L0 -10L5 -2L11 -7L8 7H-8Z",d,c,1.4),ie(n,"M-7 8H7",null,"#FFF195",2.4),ie(n,"M0 -3L2.8 1L0 4L-2.8 1Z","#A136AF"),an(n,8,-7,5)):(ie(n,"M0 -11L3.4 -4L11 -3L5.5 2.5L7 10L0 6.5L-7 10L-5.5 2.5L-11 -3L-3.4 -4Z",d,c,1.4),an(n,-2,-2,4.5)),n.restore(),l*i/32}function Yf(n,e,t,i,s){const r=String(s),a=i*(r.length>1?2.34:1.95);Pt(n,e-a/2,t-i*.86,a,i*1.92,i*.73,"#C67932",Xe,i*.16),Pt(n,e-a*.48,t-i*.86,a*.96,i*1.65,i*.66,Le(n,e,t-i,e,t+i,"#FFFFCF","#FFDB66","#FFAB32")),qt(n,r,e,t-i*.04,i*1.2,Xe,void 0,a*.85)}function _i(n,e,t,i,s,r=1){if(s<=0||r<=0)return;const a=Ze[e];switch(n.save(),n.translate(t,i),n.scale(s/100,s/100),n.globalAlpha*=mr(r),n.lineJoin=n.lineCap="round",e){case"red":n.rotate(.38),ie(n,"M0 -28 C-35 -38 -54 -10 -24 30 Q0 66 24 30 C54 -10 35 -38 0 -28Z",Le(n,-20,-27,17,40,"#FFB5AB","#FF5360","#DF223E"),a.deep,5.8),ie(n,"M-28 -7 Q-26 -17 -18 -18",null,"#FFF5E2",5);for(let o=0;o<3;o++)for(let l=0;l<3-o;l++)Ge(n,(l-1+o/2)*16,o*14,2.8,4.3,"#FFE7D7");ie(n,"M-2 -32 Q-12 -57 -18 -46 Q-20 -42 -12 -35 Q-37 -41 -31 -32 Q-27 -24 -14 -23 Q-21 -12 -12 -13 Q-3 -14 2 -23 Q17 -13 24 -19 Q27 -22 17 -29 Q37 -37 27 -40 Q16 -43 4 -34Z",Le(n,0,-45,0,-16,"#D8FD6F","#55B535"),"#355921",4.8);break;case"green":n.rotate(.58),Ge(n,0,0,39,46,"#84D737",a.deep,5.4),Ge(n,0,0,32,39,Le(n,0,-38,0,39,"#EBFD99","#B4E64F"));for(let o=0;o<12;o++){const l=o*qs/12;Ge(n,Math.cos(l)*21,Math.sin(l)*26,4.8,2.5,Xe,void 0,1,l)}Ge(n,0,0,13,17,"#FFFBC1"),ie(n,"M-31 -13 Q-27 -27 -16 -32",null,"#FFFFFFA6",4.2);break;case"blue":n.rotate(-.24),Ge(n,0,4,42,41,Le(n,-14,-32,14,42,"#ADD9FF","#5484EC","#3440B8"),a.deep,5.4),ie(n,"M-22 -19 Q-27 -27 -13 -28 L-10 -37 Q-9 -44 1 -38 L8 -35 Q26 -43 23 -30 L21 -25 Q36 -14 20 -13 L12 -13 Q5 -1 -3 -12 L-6 -16Z","#3965BB",a.deep,4.4),Ge(n,3,-25,9,5,a.deep),Ge(n,-24,-4,5.1,9,"#F5FCFF",void 0,1,.46),ft(n,-15,-12,2.5,pt),ie(n,"M7 34 Q21 32 29 20",null,"#729BFF",4);break;case"amber":ie(n,"M-33 17 C-27 6 -36 -16 -15 -28 C2 -39 32 -29 36 -6 C41 26 9 48 -25 41 Q-51 34 -33 17Z",Le(n,-20,-30,20,36,"#FFF697","#FFD12D","#FF9E14"),a.deep,5.5),ie(n,"M4 -29 Q-1 -43 -8 -43",null,Gl,5.2),ie(n,"M4 -30 Q24 -56 43 -30 Q24 -18 4 -30Z",Le(n,10,-42,28,-24,"#C6F469","#58C549"),"#3E6119",4.8),ie(n,"M-22 -3 Q-21 -16 -9 -19",null,"#FFFFDE",5.6),an(n,12,9,12);break;case"purple":{const o=Le(n,-7,-14,6,15,"#F6D5FF",a.main,"#6824BC");for(let l=2;l>=0;l--)for(let c=0;c<3-l;c++)n.save(),n.translate((c-1+l/2)*29,-13+l*23),ft(n,0,0,15.6,o,a.deep,3.6),ie(n,"M-10 -2 Q-9 -9 -2 -10",null,"#FFF9FF",4.3),ie(n,"M4 10 Q10 8 10 3",null,"#E0ABFF",2.1),n.restore();ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#355921",7),ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#98D937",3),ie(n,"M-1 -30 Q6 -51 32 -45 Q25 -43 29 -37 Q18 -23 -1 -30Z",Le(n,8,-47,17,-26,"#DBFF76","#45B43D"),"#315925",3.7),ie(n,"M1 -31 Q8 -36 19 -39",null,"#F3FFB1",2.3);break}case"cocoa":{const o="M9 -45C-25 -39 -15 -23 -31 -14C-48 -3 -48 24 -33 36C-22 45 22 45 33 36C49 21 44 -2 29 -14Q2 -28 9 -45Z";ie(n,o,null,"#FFE6AD",10),ie(n,o,Le(n,-12,-27,12,39,"#CE8B63",a.main,a.dark),a.deep,4),ie(n,"M-31 20C-18 30 34 18 29 3C24 -12 -13 11 -19 1Q-25 -9 11 -18",null,"#FFDB89",9),ie(n,"M-22 23Q-9 26 7 20 M-18 -5Q-13 -10 -6 -11",null,"#FFFCDF",4),Ge(n,-31,5,4.5,7.5,pt,void 0,1,.31),an(n,18,-12,10);break}}n.restore()}function Zf(n,e){const t=Ze[e],i=t.deep+"59";for(let s=0;s<4;s++){const r=s%2?70:30,a=s<2?29:69;Ge(n,r,a+4,17,16,i),e==="purple"?(Ge(n,r,a+1,16.7,17.5,Le(n,r-5,a-16,r+6,a+17,"#F6D5FF","#B06BFC","#6724BE"),t.deep,2.3),Ge(n,r+6,a-14,8,4,"#B7EF5B","#36561F",1.8,-.54),Ge(n,r-7,a-5,3.4,5.2,pt,void 0,1,.57),ft(n,r-1,a-9,1.85,pt)):(_i(n,e,r,a,e==="red"?42:39),(e==="red"||e==="amber")&&Ge(n,r-7,a-4,2.2,3.6,"#FFFADF",void 0,1,.53))}}function yu(n,e,t,i,s){if(i<=0)return;const r=Math.min(22,Math.max(14,i*.34)),a=String(s),o=r*(.52+.54*a.length);n.save(),Pt(n,e-o/2,t-r/2,o,r,r/2,"#311C30","#FFF6CC",r*.09),qt(n,a,e,t,r*.69,"#FFF5A6","#311C30",o-r*.3),n.restore()}function Eu(n,e,t,i=0,s=0){const r=t/2,a=r-i;n.beginPath();for(const{dr:o,dc:l}of e){const c=(d,f)=>!e.some(m=>m.dr===d&&m.dc===f),h=[c(o-1,l),c(o,l+1),c(o+1,l),c(o,l-1)];n.save(),n.translate((l+.5)*t,(o+.5)*t);for(let d=0;d<4;d++)h[d]&&(h[(d+3)%4]?(n.moveTo(-a,-a+s),s&&n.arcTo(-a,-a,0,-a,s)):n.moveTo(-r-i,-a),n.lineTo(h[(d+1)%4]?a-s:r+i,-a)),n.rotate(Math.PI/2);n.restore()}}function Vc(n,e,t,i,s,r){n.save(),n.translate(e,t),n.beginPath();for(const{dr:l,dc:c}of i)n.rect(c*s,l*s,s,s);n.clip();const a=.5-.5*Math.cos(r),o=n.globalAlpha;n.lineCap=n.lineJoin="round",Eu(n,i,s,Math.min(2.5,s*.045),s*.15),n.shadowColor="#67E8F9",n.shadowBlur=5+6*(1-a),n.globalAlpha=o*(.98-.35*a),Dt(n,"#67E8F9",10-2*a),n.shadowColor="#FFD645",n.shadowBlur=3+9*a,n.globalAlpha=o*(.62+.38*a),Dt(n,"#FFD645",2.5+3*a),n.shadowBlur=0,Dt(n,"#FFFCE0",1+1.3*a),n.restore()}function Qf(n,e,t,i,s,r,a,o="#FFE066"){if(i<=0||s<=0)return;n.save();const l=n.globalAlpha,c=.5-.5*Math.cos(a),h=.5-.5*Math.cos(a*2),d=6+10*h+c*3;n.shadowColor="#67E8F9",n.shadowBlur=5+h*12,n.globalAlpha=l*(.95-.7*h),Bn(n,e-d,t-d,i+d*2,s+d*2,r+d),Dt(n,"#67E8F9",3+3*h),Dt(n,pt,1.4);const f=1.5+3*c;n.shadowColor=o,n.shadowBlur=4+16*c,n.globalAlpha=l*(.62+.38*c),Bn(n,e-f,t-f,i+f*2,s+f*2,r+f),Dt(n,o,3+5*c),n.shadowBlur=0,Dt(n,"#FFFFE6",1+1.6*c),n.restore()}function wi(n,e,t,i,s,r={}){if(i<=0)return;const a=Ze[s];n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round";const o=Math.min(6,180/i),l=o*.5+.68,c=r.connectLeft?-30:l,h=r.connectTop?-30:l,d=r.connectRight?130:100-l,f=r.connectBottom?130:100-l,m=d-c,g=f-h,v=l+o/2,u=r.connectLeft?-v:0,p=r.connectTop?-v:0;if(n.beginPath(),n.rect(u,0,100-u+(r.connectRight?v:0),100),n.rect(0,p,100,100-p+(r.connectBottom?v:0)),n.clip(),Bn(n,c,h,m,g,19),Dt(n,Xe,o),n.beginPath(),n.rect(-.4,-.4,100.8,100.8),n.clip(),Bn(n,c+o/2,h+o/2,m-o,g-o,19-o/2),Ys(n,a.main+"F3"),n.save(),n.clip(),!r.connectTop){const b=n.createRadialGradient(50,0,1,50,0,50);b.addColorStop(0,a.light),b.addColorStop(1,a.light+"00"),n.fillStyle=b,n.fillRect(0,0,100,50)}if(!r.connectBottom){const b=n.createRadialGradient(50,100,1,50,100,50);b.addColorStop(0,a.dark),b.addColorStop(1,a.dark+"00"),n.fillStyle=b,n.fillRect(0,50,100,50)}n.restore(),Bn(n,c+3.6,h+3,m-7.2,g-11,15.5),Dt(n,"#FFFFFF57",2.6);const M=n.createRadialGradient(50,49,2,50,49,45);M.addColorStop(0,"#FFFBE98C"),M.addColorStop(1,"#FFFFFF00"),ft(n,50,49,45,M),!r.connectTop&&!r.connectLeft&&(ie(n,"M11 26 Q11 11 26 11 L37 11",null,"#FFFFFFEB",6.3),ft(n,46,11,2.7,pt)),r.connectBottom||(ie(n,"M8 79 Q50 90 92 79 C83 95 17 95 8 79Z","#FFFFFF43"),r.connectRight||ie(n,"M76 87 Q87 87 88 78",null,"#FFFFFF8C",3.8)),r.showRune!==!1&&(r.berryCount===1?_i(n,s,50,49,61):Zf(n,s)),n.restore()}function pa(n,e,t,i,s,r,a,o){if(!a.length||i<=0||s<=0)return;let l=1/0,c=1/0,h=-1/0,d=-1/0;for(const F of a)l=Math.min(l,F.dr),h=Math.max(h,F.dr),c=Math.min(c,F.dc),d=Math.max(d,F.dc);const f=d-c+1,m=h-l+1,g=(o?.iceCount??0)>0,v=+!!o?.hasKey+Number(g)+ +!!o?.axisLock,u=Math.min(i,s)*.065,p=Math.min(6.5,s*.235,i*.16),M=v?Math.min(p,i*.12,s/(2.2*v)):0,b=Math.max(u,M*2.1),x=o?.showCount?p*2.6:u,A=i-b-x,S=Math.min(A/f,(s-u*2)/m),_=e+b+(A-f*S)/2,y=t+(s-m*S)/2,C=Ze[r];n.save(),n.lineJoin=n.lineCap="round";const w=Le(n,0,0,0,S,C.light,C.main,C.dark);for(const F of a)n.save(),n.translate(_+(F.dc-c)*S,y+(F.dr-l)*S),Pt(n,.06*S,.06*S,S*.88,S*.88,S*.22,w,C.deep,Math.min(1.4,S*.12)),Pt(n,S*.17,S*.16,S*.45,S*.13,S*.07,"#FFFFFFD9"),n.restore();v&&(n.translate(e+M*1.06,t+M*1.06),n.scale(M,M),o?.hasKey&&(Wa(n,0,0,1),n.translate(0,2.1)),g&&(ft(n,0,0,.93,"#68DAFF","#166695",.14),ie(n,"M0 -.69V.69M-.6 -.35L.6 .35M-.6 .35L.6 -.35",null,pt,.22),n.translate(0,2.1)),o?.axisLock&&(o.axisLock==="vertical"&&n.rotate(Math.PI/2),ft(n,0,0,.93,Gl,Xe,.14),ie(n,"M-.64 0H.64M-.32 -.32L-.64 0L-.32 .32M.32 -.32L.64 0L.32 .32",null,pt,.23))),n.restore(),o?.showCount&&qt(n,String(a.length*ui),e+i-1.28*p,t+s-p,1.46*p,pt,Xe,2.27*p)}function so(n,e,t,i,s){n.save(),n.translate(e,t),n.rotate(i),n.beginPath(),n.moveTo(0,0),n.lineTo(s*.35,3),n.lineTo(s*.61,-4),n.lineTo(s,2),n.moveTo(s*.35,3),n.lineTo(s*.44,12),n.lineTo(s*.59,17),Dt(n,Xe,5.2),Dt(n,"#FFFDED",1.9),n.restore()}function Au(n,e,t,i,s){s<=0||i<=0||(n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round",Pt(n,3,3,94,94,17,Le(n,8,0,92,100,"#E3FDFFAB","#A0EFFF49","#86DEFF8C"),"#358EC2",4),Pt(n,7,7,86,86,13,"#00000000","#E2FFFFED",3.6),n.save(),n.clip(),ie(n,"M0 6H62L22 17L7 55Z M102 1V64L84 24L64 5Z M4 97V56L19 83L44 96Z","#D9FBFFDD"),ie(n,"M7 86L19 71L15 60L27 48M19 71L32 68M89 11L74 22L78 31L72 37",null,"#F5FFFFDF",2.6),ie(n,"M13 41L43 11H54L11 54Z","#FFFFFF42"),an(n,82,17,12),an(n,16,78,8),n.restore(),ft(n,81,81,16.5,"#146298","#E9FFFF",3.4),qt(n,String(s),81,81,20,pt,"#084872"),n.restore())}function Tu(n,e,t,i,s){n.save(),n.translate(e,t),s&&n.rotate(Math.PI/2),n.scale(i/100,i/100),n.lineJoin="round";for(const r of[-1,1]){const a=s?r*5:0;n.beginPath(),n.moveTo(47*r,a),n.lineTo(29*r,a-13),n.lineTo(32*r,a),n.lineTo(29*r,a+13),n.closePath(),Ys(n,"#FFF5DA",Xe,3)}n.restore()}function Wa(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),n.lineCap=n.lineJoin="round",ft(n,0,1,47,Le(n,0,-45,0,47,"#FFFCD1","#FFE374","#F39D29"),Xe,6),ft(n,0,0,39,"#FFF7CB","#E59D34",3),n.rotate(Math.PI/4),n.beginPath(),n.arc(0,-16,13,0,qs),n.moveTo(0,-3),n.lineTo(0,29),n.lineTo(13,29),n.moveTo(0,15),n.lineTo(10,15),Dt(n,Xe,16),Dt(n,"#FFA51C",8.5),ie(n,"M-9 -18 Q-6 -28 4 -26 M-1 1 V26",null,"#FFF899",3.5),n.restore())}function Vl(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,Xe,19),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,Le(n,-23,-29,23,0,"#FFF9D9","#FFC04A","#E29034"),10),Pt(n,-42,-10,84,56,15,Le(n,0,-10,0,46,"#FFF0A6","#FFB73C","#D97727"),Xe,6),Pt(n,-32,-3,30,6,3,"#FFFEDA"),ft(n,0,14,10,Xe),Pt(n,-6,14,12,20,4,Xe),n.restore())}function Tr(n,e,t,i,s,r){const a=Math.min(r,i/6,s/6);if(a<=0)return;n.save(),n.translate(e,t),n.lineCap=n.lineJoin="round";const o=(l,c,h,d=0)=>{const f=l*a;Bn(n,f,f+d*a,i-f*2,s-f*2,1.84*a-f),Dt(n,h,a*c)};o(.5,1.06,"#9147263D",.42),o(.5,.98,es,.2),o(.5,.8,Le(n,0,0,0,s,Hc,Hl),.21),o(.5,1,es),o(.5,.78,Le(n,0,0,0,s,"#FFF1C7",wa,Hc)),o(.77,.22,"#BE764461"),o(.69,.08,"#FFF9DEB5"),o(.21,.12,"#FFFBE4D9");for(let l=0;l<4;l++){n.save(),n.translate(l===1||l===2?i:0,l>=2?s:0),n.rotate(l*Math.PI/2);const c=(l%2?s:i)/a-4;n.translate(2*a,0),n.scale(a,a);for(let h=0;h+1.7<c;h+=5.4){const d=Math.min(c-h,4.6);n.beginPath(),n.moveTo(h,.49),n.bezierCurveTo(h+d*.34,.31,h+d*.38,.67,h+d,.44),n.moveTo(h+d*.32,.38),n.quadraticCurveTo(h+d*.49,.32,h+d*.77,.43),Dt(n,"#AC633740",.052)}n.restore()}n.restore()}const Ci=n=>"x"in n?n.x:n[0],Ri=n=>"y"in n?n.y:n[1];function ro(n,e,t=1/0,i){const r=i?i.time*3:0,a=i?Math.max(i.width*.52,t/160):0,o=Math.ceil(-r);let l=0;const c=new Path2D;let h=Ci(n[0]),d=Ri(n[0]),f=0;c.moveTo(h,d);function m(g,v){const u=Math.hypot(g-h,v-d);if(!u||f>=t)return;const p=Math.min(t-f,u),M=(g-h)/u,b=(v-d)/u;if(i){const{width:x,time:A,rings:S,foam:_}=i,y=(f+p)/a-r;for(;l<160&&o+l<=y;l++){const C=o+l,w=(r+C)*a-f,F=Math.sin(C*4.13+A*2)*x*.21,D=x*(.067+.026*Math.sin(C*1.46));if(f+w<D||f+w+D>t)continue;const P=h+M*w-b*F,O=d+b*w+M*F,k=C%3?_:S;k.moveTo(P+D,O),k.arc(P,O,D,0,qs)}}h+=M*p,d+=b*p,f+=p,c.lineTo(h,d)}for(let g=1;g<n.length-1&&f<t;g++){const v=Ci(n[g]),u=Ri(n[g]),p=Ci(n[g-1])-v,M=Ri(n[g-1])-u,b=Ci(n[g+1])-v,x=Ri(n[g+1])-u,A=Math.hypot(p,M),S=Math.hypot(b,x);if(!A||!S)continue;const _=Math.min(e,A/2,S/2);m(v+p*_/A,u+M*_/A);for(let y=1;y<=8&&f<t;y++){const C=y/8,w=(1-C)**2*_/A,F=C*C*_/S;m(v+p*w+b*F,u+M*w+x*F)}}return m(Ci(n[n.length-1]),Ri(n[n.length-1])),{path:c,x:h,y:d,length:f}}function Wc(n,e,t,i){n.save(),n.translate(Ci(e),Ri(e)),n.rotate(Math.atan2(Ri(t)-Ri(e),Ci(t)-Ci(e))),n.scale(i/20,i/20),Pt(n,-4.5,-12.7,10,25.4,4.1,Le(n,0,-13,0,13,"#FFF1B9",wa,Hl),es,1.5),Pt(n,-2.4,-10.5,2,12.6,1,"#FFFBE6DE"),n.restore()}function Kf(n,e,t,i){n.save(),n.translate(e,t),n.rotate(.095);const s=Math.max(.72,Math.min(1.35,i/19));n.scale(s,s),Pt(n,-29,-13,58,27,9,"#D87B27",Xe,2),Pt(n,-28,-12,56,23.5,8,Le(n,0,-12,0,11,"#FFF3A0","#FFD350","#FFB042")),Pt(n,-23,-10,20,2,1,"#FFFFDF"),qt(n,"100%",0,-.4,14.8,pt,Xe),n.restore()}function Xc(n,e,t,i,s,r=!1,a=0,o=!0){if(e.length<2||t<=0)return;const l=Ze[i],c=mr(s),h=t*1.9,d=ro(e,h);if(!d.length)return;n.save(),n.lineCap="butt",n.lineJoin="round";const f=(g,v,u)=>{n.lineWidth=t*u,n.strokeStyle=v,n.stroke(g)};if(f(d.path,"#31516EBD",1.12),f(d.path,"#DBF5FEAF",.96),f(d.path,"#8BB3CE77",.76),f(d.path,"#F4FCFFB8",.56),c>0){const g=new Path2D,v=new Path2D,u=ro(e,h,d.length*c,{width:t,time:a,rings:g,foam:v});n.save(),n.globalAlpha*=r?.4:.93,f(u.path,l.dark,.81),f(u.path,l.main,.69),f(u.path,l.light+"91",.4),f(g,"#FFFCF3E8",.045),n.fillStyle="#FFFFFFD9",n.fill(v),c<1&&(ft(n,u.x,u.y,t*.35,l.light,l.dark,t*.04),ft(n,u.x-t*.12,u.y-t*.12,t*.09,pt)),n.restore()}n.save(),n.translate(-.24*t,-.24*t),f(d.path,"#FFFFFFC7",.105),n.translate(.55*t,.55*t),f(d.path,"#FFFFFF96",.05),n.restore();const m=e.length-1;if(Wc(n,e[0],e[1],t),Wc(n,e[m],e[m-1],t),r||o&&c===1){const g=ro(e,h,d.length/2);r?Vl(n,g.x,g.y,Math.max(10,t*.85)):Kf(n,g.x,g.y,t)}n.restore()}function $f(n,e){n.save(),n.scale(52/64,1),Ge(n,0,16,32,13.3,"#93471738"),Ge(n,0,13,31.2,14.8,Le(n,-30,13,30,13,e.dark,e.main,e.dark),Xe,1.6),Ge(n,0,9.6,31.2,14.2,Le(n,0,-4,0,24,e.main,e.light,e.main),e.deep,1.3),Ge(n,0,8.8,26.6,11.4,Le(n,0,5,0,21,e.deep,e.dark),e.dark),ie(n,"M-28 12 Q-24 19 -10 20.8 M-6 21.3 L-3 21.5",null,"#FFFFFFAB",1.5),n.restore()}function Jf(n,e,t,i){if(ie(n,"M-10 1 Q-8 13 -14 26 L14 26 Q8 13 10 1Z",Le(n,-12,0,12,0,e.light,e.light+"B8",e.dark),Xe,1.45),t>0){const s=23*(1-t);n.save(),Bn(n,-9,s,18,24-s,2),n.clip(),n.fillStyle=Le(n,-9,0,9,0,e.light,e.main,e.dark),n.fillRect(-9,s,18,24),Ge(n,0,s+1.5,9,1.5,"#FFFFFF91");for(let r=0;r<5;r++)ft(n,4.6*Math.sin(r*7.9),22-(r*4.8+i*14)%22,.74,"#FFFFFFC4");n.restore()}ie(n,"M-6 4 Q-5 10 -7 17",null,"#FFFFFFB8",2.2),e.rune==="cocoa"&&(ie(n,"M-10 3H10L9 12Q7 16 5 12V9Q3 7 1 11V15Q-1 19 -3 15V11Q-5 8 -7 12Q-9 13 -9 10Z",Le(n,0,4,0,14,e.light,e.main,e.dark),e.deep,1),ie(n,"M-8 7Q0 9 8 7",null,"#FFD891",1.55),ft(n,-1,12,1.1,"#FFEDCD"))}function jf(n,e,t){Ge(n,0,1.6,12.4,5.2,e.dark,Xe,1.4),Ge(n,0,0,12.2,4.9,Le(n,0,-5,0,5,e.light,e.main),Xe,1.15),Ge(n,0,0,8.1,2.8,Le(n,0,-2,0,3,e.deep,e.dark),e.deep,.85),ie(n,"M-10 0 Q-9 -3 -3 -3.4",null,"#FFFFFFE3",1.2),t>0&&(n.globalAlpha*=t,Ge(n,0,-.7,7.6,4.8,Le(n,0,-5,0,4,pt,e.light,e.main)),an(n,-6,-4,4.1),an(n,7,-7,2.5))}function ms(n,e,t,i){for(const s of[-1,1]){const r=e*s;Ge(n,r,t,i,i*1.19,"#38212B"),Ge(n,r,t+i*.61,i*.68,i*.34,"#865047"),ft(n,r-i*.28,t-i*.46,i*.39,pt),ft(n,r+i*.38,t+i*.32,i*.16,"#FFF6CF")}}function gs(n,e,t,i,s="#FF8D98"){for(const r of[-1,1])Ge(n,e*r,t,4.1+i,2.55+i,s,void 0,1,r*-.12),Ge(n,e*r-1.4,t-.85,1.1,.52,"#FFF7E5AB")}function ep(n,e,t){for(const i of[-1,1]){if(n.save(),n.scale(i,1),e==="red")ie(n,"M6 -17 Q14 -28 20 -27 Q25 -26 21 -5Z",Le(n,11,-28,18,-7,"#FFADAD","#FF5465"),Xe,1.5),ie(n,"M12 -18 Q18 -25 19 -23 Q21 -22 19 -13Z","#FFB0BD","#CC374F",.9);else if(e==="purple")ie(n,"M6 -16 Q11 -28 22 -33 Q25 -34 24 -20 L21 -5Z",Le(n,10,-28,20,-10,"#B976FB","#8541D3"),Xe,1.55),ie(n,"M13 -26 Q18 -31 22 -32 Q24 -32 23 -22 L20 -25 L18 -23Z","#4C1D95"),ie(n,"M10 -16 Q14 -23 20 -25 Q21 -20 19 -11Z","#FFF0D4","#713184",1),ie(n,"M14 -16 Q16 -21 19 -22 L17 -15Z","#FFB49A");else if(e==="cocoa"){const s=Ze.cocoa;ft(n,16.2,-16.6,9,Le(n,15,-25,17,-10,s.light,s.main),s.deep,1.5),ft(n,16.2,-16.6,5.5,Le(n,16,-22,16,-12,"#F6A15D","#FFDF9B"),s.dark,1.2),ie(n,"M13 -23Q16 -24.5 18 -23.5",null,"#FFDFBD",1.4)}else{const s=Math.max(0,Math.cos(t)*i*.46-Math.sin(t)*.888)**10;n.translate(9,-13),n.rotate(s*(.42-Math.cos(t)*i)*2),n.scale(1,1-Math.sqrt(s)*.44),n.translate(-9,13),Ge(n,12.4,-24.3,6.65,14.6,Le(n,10,-37,14,-14,"#FFE893","#FFB032"),Xe,1.5,.25),Ge(n,12.7,-25.1,3.45,10.3,"#FF99A8","#DD6555",.72,.25),Ge(n,11.8,-30.7,.86,2.4,"#FFE0CA",void 0,1,.25)}n.restore()}}const tp={red:["#FFB6AF","#FF727D","#E63B54"],green:["#D5F986","#8ED947","#459B43"],blue:["#ADDFFF","#599FF6","#3064CE"],amber:["#FFF3AC","#FFCA52","#F79023"],purple:["#E7C8FF","#A66AF0","#7231C9"],cocoa:["#D99B72","#814932","#482519"]};function np(n,e,t,i,s){e!=="green"&&e!=="blue"&&ep(n,e,s);const r=n.createRadialGradient(-8,-15,1.4,-3,-7,28),[a,o,l]=tp[e];r.addColorStop(0,a),r.addColorStop(.68,o),r.addColorStop(1,l);let c="M-24 1 C-24 -13 -14 -22 0 -22 C14 -22 24 -13 24 1 C24 23 -24 23 -24 1Z";switch(e==="green"&&(c="M-22 -9 C-26 -23 -16 -31 -6 -21 Q0 -22 6 -21 C16 -31 26 -23 22 -9 C34 26 -34 26 -22 -9Z"),e==="purple"&&(c="M-21 -5 C-19 -28 19 -28 21 -5 L26 -7 Q26 -2 22 1 L27 2 Q23 8 17 9 Q0 24 -17 9 Q-23 8 -27 2 L-22 1 Q-26 -2 -26 -7Z"),ie(n,c,r,e==="cocoa"?Ze.cocoa.deep:Xe,1.55),ie(n,"M-17 9 Q-4 19 12 12 Q-4 22 -17 9Z","#FFFFFF31"),e){case"red":ie(n,"M-1 -22 Q-6 -29 -3 -30 Q0 -31 2 -23 Q9 -25 10 -21 Q8 -19 4 -20 Q7 -14 3 -15 L0 -18 Q-4 -14 -6 -15 Q-8 -16 -5 -20 Q-11 -18 -10 -21 Q-8 -24 -1 -22Z",Le(n,0,-28,0,-16,"#D7F567","#61BD37"),"#3D5427",1.3);for(const h of[-1,1])Ge(n,h*12.2,-12,.78,1.4,"#FFEDC8",void 0,1,-.4*h),Ge(n,h*17.7,-8,.72,1.3,"#FFE7C3",void 0,1,-.25*h);gs(n,13,1.6,t,"#F64465"),i?ms(n,8.7,-4.6,3.05):ie(n,"M-13 -3 Q-9 -9 -5 -3 M5 -3 Q9 -9 13 -3",null,Xe,2.15),ie(n,"M-6 1 Q-4 6 0 2 Q4 6 6 1 M0 2 V0 M-17 1 L-24 -1 M-17 4 L-23 6 M17 1 L24 -1 M17 4 L23 6",null,Xe,1.36),ie(n,"M-2.6 -1.2 Q0 -3 2.6 -1.2 Q0 3 -2.6 -1.2Z",Xe);break;case"green":Ge(n,0,9.6,12.4,6.15,Le(n,0,3,0,16,"#F3F8A7","#C9E269"));for(const h of[-1,1])ft(n,13.8*h,-15.6,6.9,"#FFFEEC","#47752B",1.1),ft(n,2.3*h,-7.7,.75,"#406227");ms(n,13.5,-15.8,4.15),gs(n,15.5,-2.2,t),ie(n,"M-10 -3 Q0 5.4 10 -3",null,Xe,1.65);break;case"blue":ie(n,"M-9 -18 Q-15 -29 -4 -23 Q-1 -32 4 -23 Q14 -30 8 -18 Q0 -21 -9 -18Z",Le(n,0,-27,0,-17,"#80C5FF","#3375DD"),"#223F80",1.45),ms(n,10.5,-5.2,3.15),gs(n,15,1.7,t),ie(n,"M-10 3 Q0 15 10 3Z","#FF8A22",Xe,1.3),ie(n,"M-10 2 Q-5 0 -3 -2 Q0 -4 3 -2 Q5 0 10 2 Q12 6 0 5 Q-12 6 -10 2Z",Le(n,0,-3,0,5,"#FFF19B","#FFB220"),Xe,1.25),ie(n,"M-4 1 Q-2 -1 0 -1",null,"#FFFBE0",1.1);break;case"amber":ms(n,10,-5,3.35),gs(n,15,2.6,t),Ge(n,0,3.9,8.9,5.65,"#FFF3D4"),ie(n,"M-4 3 Q-2 7 0 3 Q2 7 4 3 M0 3 V1",null,Xe,1.25),ie(n,"M-2.8 -.5 Q0 -2.4 2.8 -.5 Q2 2 0 2.4 Q-2 2 -2.8 -.5Z","#FC8493","#AC5050",.9);break;case"purple":ie(n,"M-24 2 L-19 2 L-22 -3 Q-12 -2 -6 2 Q0 -2 6 2 Q12 -2 22 -3 L19 2 L24 2 Q18 8 15 8 Q0 21 -15 8 Q-18 8 -24 2Z",Le(n,0,-2,0,15,"#FFFDF1","#FFDEA9")),gs(n,15.8,2.2,t,"#FF98AB"),ms(n,9.3,-5.4,3.55),ie(n,"M-5 5 Q-2.5 9 0 5 Q2.5 9 5 5 M0 5 V3",null,Xe,1.4),ie(n,"M-3.5 1 C-4 -2 4 -2 3.5 1 Q0 7 -3.5 1Z","#341735"),Ge(n,-1.1,.4,1.18,.62,pt),_i(n,"purple",0,-17.5,14);break;case"cocoa":_i(n,"cocoa",0,-19,15);for(const h of[-1,1])Ge(n,h*10.3,-4.6,4.4,5.1,"#FFEACA");ms(n,10.3,-4.6,3.65),gs(n,15.7,2.3,t,"#FF91A0"),Ge(n,0,4.7,9.5,7.2,Le(n,0,-3,0,12,"#FFF9DA","#FFDAA0")),ie(n,"M-4.7 5Q-2.8 8.6 0 5Q2.8 8.6 4.7 5 M0 5V2",null,Xe,1.5),ie(n,"M-3.8 1C-4.2 -2.4 4.2 -2.4 3.8 1Q0 7 -3.8 1Z",Ze.cocoa.deep),Ge(n,-1.1,.1,1.3,.73,pt);break}e!=="green"&&(Ge(n,-14.6,-12.2,2.7,1.13,"#FFFFFF9C",void 0,1,-.73),ft(n,-18,-9,.92,"#FFFFFFA1"))}function Wo(n,e,t,i,s,r,a={}){if(i<=0)return;const o=Ze[r],l=mr(a.chargeProgress??(a.state==="charging"?0:1)),c=mr(a.recoil??0),h=mr(a.mergePulse??0),d=h*Math.cos((1-h)*qs*1.4),f=a.pulseTime??0,m=Math.sin(f*3.2),v=a.state==="waiting"&&a.crowded?Math.sin(f*7.6):0,u=40-6*c,p=a.state==="firing";if(n.save(),n.translate(e,t),n.scale(i,i),n.lineJoin=n.lineCap="round",h>0){n.save(),n.globalAlpha*=h;const M=31+14*(1-h),b=n.createRadialGradient(0,-3,14,0,-3,M+6);b.addColorStop(0,o.glow),b.addColorStop(.7,"#FFF2A4"),b.addColorStop(1,"#FFBE3800"),ft(n,0,-3,M+6,b),ft(n,0,-3,M,"#00000000","#FFB329",4),Dt(n,"#FFFDEA",2.2),an(n,-M*.9,-M*.44-3,8),an(n,M*.96,M*.28-3,6),n.restore()}$f(n,o),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),Jf(n,o,l,f),n.restore(),n.save(),n.translate(0,16),n.rotate(v*.065),n.scale(1+.14*c-.014*m+.12*d,1-.18*c+.031*m+.16*d),n.translate(0,-16),np(n,r,c,p,s),n.restore(),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),jf(n,o,p?c:0),n.restore(),a.state==="waiting"&&(n.save(),n.translate(Math.cos(s)>0?-24:24,-17-2*v),ie(n,"M0 -7 C-1 -4 -5 0 -4 3 C-3 8 4 7 4 2 Q4 -1 0 -7Z",Le(n,0,-6,0,6,"#DDFBFF","#40B6FF"),"#265D9C",1.1),Ge(n,-1.5,1.9,.85,1.7,pt),n.restore()),a.ammo!==void 0&&Yf(n,19.6,15.8,9.5,a.ammo),n.restore()}function xi(n,e,t,i,s,r={}){if(i<=0)return;const a=Ze[s],o=r.exposed!==!1;n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineJoin=n.lineCap="round";const l="M-48 -22 L0 -47 L48 -22 V21 Q48 25 43 28 L4 48 Q0 50 -4 48 L-43 28 Q-48 25 -48 21Z",c="M-46 -27 L-4 -48 Q0 -50 4 -48 L46 -27 Q50 -24 46 -21 L4 1 Q0 3 -4 1 L-46 -21 Q-50 -24 -46 -27Z";ie(n,l,o?Le(n,-34,-16,-28,44,a.light,a.main,a.main):a.dark),ie(n,"M0 0 L48 -24 V21 Q48 25 43 28 L4 48 L0 49Z",o?Le(n,0,0,28,42,a.main,a.dark):Le(n,0,0,44,36,a.dark,a.deep)),ie(n,l,null,a.deep,3.6),ie(n,c,o?Le(n,-30,-46,29,-4,"#FFF7DC",a.light,a.main):Le(n,0,-48,0,0,a.dark,a.main),a.deep,3),o?(ie(n,"M-44 -16 L-15 -1 L-41 21Z M4 6 L42 -14 L8 28Z","#FFFFFF2F"),ie(n,"M-45 -21 L0 2 L45 -21 M0 2 V45",null,"#FFFCE691",3.4),ie(n,"M-35 -26 L-4 -42 Q0 -44 5 -42 L10 -39",null,"#FFFDF1E0",4.3),ie(n,"M-43 10 V-9",null,"#FFFFFF83",3.4),an(n,-27,-29,10),ft(n,-12,-29,2.1,pt)):(ie(n,"M-46 -21 L0 2 L46 -21 M0 2 V46",null,a.deep,4.8),ie(n,l,"#56312934")),r.cracked&&(so(n,-44,-6,.49,48),so(n,0,18,-.57,46),so(n,0,18,1.21,23)),n.restore()}const ao=[[{dr:0,dc:0},{dr:0,dc:1}],[{dr:0,dc:0},{dr:1,dc:0},{dr:1,dc:1}],[{dr:0,dc:0},{dr:0,dc:1},{dr:0,dc:2},{dr:1,dc:1}]];function Nr(n,e,t,i=!1){n.save(),n.translate(e,t),i&&n.rotate(Math.PI/2),ie(n,"M-10 -3H0V-7L10 0L0 7V3H-10Z","#FFD744","#AD531E",1.7),ie(n,"M-8 -1H2",null,"#FFFFDB",1.5),n.restore()}function ip(n){wi(n,0,-28,25,"blue"),Au(n,0,-28,25,2),Wa(n,34,-21,10),Vl(n,44,-11,10),wi(n,54,-27,23,"green",{showRune:!1}),Tu(n,65.5,-15.5,23,!1),ie(n,"M61 -15.5H70",null,pt,2),ft(n,12,15,11.6,"#139DE0","#19588C",1.4),ie(n,"M10 8L4 13L10 18V15H14Q19 15 17 21Q23 12 14 11H10Z",pt,pt,1),ft(n,39,15,11.6,"#FF9732","#BC5114",1.4),ie(n,"M39 5C40 10 30 14 33 20C38 29 51 20 43 11L42 15Q42 8 39 5Z","#FFEE70","#CB4A1A",1),ie(n,"M39 15Q33 23 39 23Q45 23 39 15Z",pt),ft(n,66,15,11.6,"#A959EB","#672C90",1.4),ie(n,"M63 18A6 6 0 1 1 69 18V20H63Z","#FFEE73",Xe,1),ie(n,"M64 22H68M58 13H57M74 13H75M66 6V5",null,pt,1.8),ft(n,64,11,1.5,pt)}function sp(n,e){n.save(),n.lineJoin=n.lineCap="round";const t=Ze.red;if(e===0){for(let i=0;i<3;i++)wi(n,-74+i*28,-35,28,"red",{connectLeft:i>0,connectRight:i<2});Nr(n,23,-21),Wo(n,53,-14,.72,-Math.PI/2,"red"),yu(n,59,-1,45,12),_i(n,"red",-59,25,28),qt(n,"12+24",-13,25,15,Xe),Nr(n,30,25),Pt(n,42,12,36,26,9,Le(n,42,12,42,38,"#FFF9B6","#FFBE38"),t.deep,1.8),qt(n,"36+",60,25,14,Xe,void 0,31)}else if(e===1){const i=-Math.PI/2,s=52*Math.PI/180;n.beginPath(),n.moveTo(0,24),n.arc(0,24,49,i-s,i+s),n.closePath(),Ys(n,"#FFDC564D","#ECB553",1.5),n.beginPath(),n.arc(0,24,49,i-s,i+s),Dt(n,"#DA751E",7),Dt(n,"#FFE858",4);for(const a of[-1,1])xi(n,a*56,-19,25,"blue",{exposed:!1});const r=Ze.cocoa;xi(n,0,-36,28,"green");for(const a of[-1,1])n.save(),n.scale(a,1),n.translate(10,-26),n.rotate(.28),n.clip(bu("M1 -17L-3 -6L3 0L-2 7L1 17H20V-17Z")),xi(n,0,0,33,"cocoa"),ie(n,"M1 -17L-3 -6L3 0L-2 7L1 17",null,"#FFE3A3",3.5),n.restore();ie(n,"M0 -4V-22",null,r.main,7),ie(n,"M0 -4V-22",null,"#FFDB89",3),an(n,0,-22,10),Wo(n,0,24,.73,i,"cocoa",{state:"firing",ammo:24,mergePulse:.77}),_i(n,"cocoa",-59,9,21),qt(n,"+12",-57,29,14,pt,r.deep),Nr(n,-33,19),qt(n,"±52°",49,16,15,Xe)}else if(e===2)Pt(n,-72,-39,144,30,10,"#FFF9DE",es,1.8),qt(n,"NEXT",-46,-24,13,Xe),pa(n,-20,-36,29,24,"red",ao[0]),pa(n,11,-36,26,24,"purple",ao[1]),pa(n,39,-36,30,24,"green",ao[2]),Nr(n,-6,2,!0),Pt(n,-66,12,123,31,8,wa,es,1.6),wi(n,-62,16,23,"amber"),wi(n,30,16,23,"blue"),Pt(n,-32,13,52,29,7,"#FFF7A0","#FFA512",2),wi(n,-29,16,23,"red",{connectRight:!0}),wi(n,-6,16,23,"red",{connectLeft:!0}),ie(n,"M-34 0L-31 7M-45 6L-39 10M22 0L19 7M33 6L27 10",null,"#F59414",3.2),an(n,-31,15,8),an(n,19,16,10);else if(e===3){Ge(n,-40,17,35,13,Hl,es,1.5),Ge(n,-40,12,35,13,wa,es,1.5),xi(n,-40,-30,23,"purple");for(const s of[-1,1])xi(n,-40+s*12,-18,24,s<0?"green":"blue"),xi(n,-40+s*12,-1,24,"amber");xi(n,-40,-10,24,"red"),xi(n,-40,7,24,"cocoa");const i="M-72 12Q-40 33 -8 12";ie(n,i,null,"#AC5022",6),ie(n,i,null,"#FFE250",3.3),ie(n,"M-64 11L-77 8L-72 21Z M-16 11L-3 8L-8 21Z","#FFE250","#AC5022",1.5),qt(n,"360°",-40,37,13,Xe),n.translate(-1,0),ip(n)}n.restore()}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wl="188",rp=0,qc=1,ap=2,ma=1,op=2,lr=3,as=0,on=1,si=2,Us=0,gr=1,Yc=2,Zc=3,Qc=4,lp=5,Ps=100,cp=101,hp=102,up=103,dp=104,fp=200,pp=201,mp=202,gp=203,wu=204,Cu=205,_p=206,vp=207,Mp=208,Sp=209,xp=210,bp=211,yp=212,Ep=213,Ap=214,Xo=0,qo=1,Yo=2,Sr=3,Zo=4,Qo=5,Ko=6,$o=7,Ru=0,Tp=1,wp=2,di=0,Fu=1,Lu=2,Pu=3,Du=4,Iu=5,Uu=6,Nu=7,Ou=300,ki=301,os=302,ga=303,_a=304,Jo=1e3,ci=1001,jo=1002,Rt=1003,oo=1004,Kc=1005,rn=1006,Cp=1007,Hs=1008,fn=1009,Bu=1010,ku=1011,xr=1012,Xl=1013,Kn=1014,En=1015,$n=1016,ql=1017,Yl=1018,Gs=1020,zu=35902,Hu=35899,Gu=1021,Vu=1022,Yn=1023,vi=1026,ri=1027,Zl=1028,Ql=1029,ls=1030,Kl=1031,$l=1033,va=33776,Ma=33777,Sa=33778,xa=33779,el=35840,tl=35841,nl=35842,il=35843,sl=36196,rl=37492,al=37496,ol=37488,ll=37489,Ca=37490,cl=37491,hl=37808,ul=37809,dl=37810,fl=37811,pl=37812,ml=37813,gl=37814,_l=37815,vl=37816,Ml=37817,Sl=37818,xl=37819,bl=37820,yl=37821,El=36492,Al=36494,Tl=36495,wl=36283,Cl=36284,Ra=36285,Rl=36286,Rp=3200,Fl=0,Fp=1,Fi="",dn="srgb",Fa="srgb-linear",La="linear",dt="srgb",lo=7680,Lp=519,Pp=512,Dp=513,Ip=514,Wu=515,Up=516,Np=517,Xu=518,qu=519,Op=35044,$c=35048,Jc="300 es",Nn=2e3,br=2001;function Bp(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Pa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function kp(){const n=Pa("canvas");return n.style.display="block",n}const jc={};function eh(...n){const e="THREE."+n.shift();console.log(e,...n)}function Yu(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ke(...n){n=Yu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ot(...n){n=Yu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function hi(...n){const e=n.join(" ");e in jc||(jc[e]=!0,ke(...n))}function zp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const Hp={[Xo]:Xo,[Yo]:Ko,[Zo]:Zo,[Sr]:Qo,[qo]:qo,[Ko]:Yo,[$o]:$o,[Qo]:Sr};class us{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Qt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],co=Math.PI/180,Ll=180/Math.PI;function wr(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Qt[n&255]+Qt[n>>8&255]+Qt[n>>16&255]+Qt[n>>24&255]+"-"+Qt[e&255]+Qt[e>>8&255]+"-"+Qt[e>>16&15|64]+Qt[e>>24&255]+"-"+Qt[t&63|128]+Qt[t>>8&255]+"-"+Qt[t>>16&255]+Qt[t>>24&255]+Qt[i&255]+Qt[i>>8&255]+Qt[i>>16&255]+Qt[i>>24&255]).toLowerCase()}function tt(n,e,t){return Math.max(e,Math.min(t,n))}function Gp(n,e){return(n%e+e)%e}function ho(n,e,t){return(1-t)*n+t*e}function Pl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Jl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Vp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Jl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Wp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Jl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const vc=class vc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};vc.prototype.isVector2=!0;let Qe=vc;class ds{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],f=r[a+0],m=r[a+1],g=r[a+2],v=r[a+3];if(d!==v||l!==f||c!==m||h!==g){let u=l*f+c*m+h*g+d*v;u<0&&(f=-f,m=-m,g=-g,v=-v,u=-u);let p=1-o;if(u<.9995){const M=Math.acos(u),b=Math.sin(M);p=Math.sin(p*M)/b,o=Math.sin(o*M)/b,l=l*p+f*o,c=c*p+m*o,h=h*p+g*o,d=d*p+v*o}else{l=l*p+f*o,c=c*p+m*o,h=h*p+g*o,d=d*p+v*o;const M=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=M,c*=M,h*=M,d*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[a],f=r[a+1],m=r[a+2],g=r[a+3];return e[t]=o*g+h*d+l*m-c*f,e[t+1]=l*g+h*f+c*d-o*m,e[t+2]=c*g+h*m+o*f-l*d,e[t+3]=h*g-o*d-l*f-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),d=o(r/2),f=l(i/2),m=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*m*g,this._y=c*m*d-f*h*g,this._z=c*h*g+f*m*d,this._w=c*h*d-f*m*g;break;case"YXZ":this._x=f*h*d+c*m*g,this._y=c*m*d-f*h*g,this._z=c*h*g-f*m*d,this._w=c*h*d+f*m*g;break;case"ZXY":this._x=f*h*d-c*m*g,this._y=c*m*d+f*h*g,this._z=c*h*g+f*m*d,this._w=c*h*d-f*m*g;break;case"ZYX":this._x=f*h*d-c*m*g,this._y=c*m*d+f*h*g,this._z=c*h*g-f*m*d,this._w=c*h*d+f*m*g;break;case"YZX":this._x=f*h*d+c*m*g,this._y=c*m*d+f*h*g,this._z=c*h*g-f*m*d,this._w=c*h*d-f*m*g;break;case"XZY":this._x=f*h*d-c*m*g,this._y=c*m*d-f*h*g,this._z=c*h*g+f*m*d,this._w=c*h*d+f*m*g;break;default:ke("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],f=i+o+d;if(f>0){const m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(i>o&&i>d){const m=2*Math.sqrt(1+i-o-d);this._w=(h-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>d){const m=2*Math.sqrt(1+o-i-d);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+d-i-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Mc=class Mc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(th.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(th.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),d=2*(r*i-a*t);return this.x=t+l*c+a*d-o*h,this.y=i+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return uo.copy(this).projectOnVector(e),this.sub(uo)}reflect(e){return this.sub(uo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Mc.prototype.isVector3=!0;let G=Mc;const uo=new G,th=new ds,Sc=class Sc{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],d=i[7],f=i[2],m=i[5],g=i[8],v=s[0],u=s[3],p=s[6],M=s[1],b=s[4],x=s[7],A=s[2],S=s[5],_=s[8];return r[0]=a*v+o*M+l*A,r[3]=a*u+o*b+l*S,r[6]=a*p+o*x+l*_,r[1]=c*v+h*M+d*A,r[4]=c*u+h*b+d*S,r[7]=c*p+h*x+d*_,r[2]=f*v+m*M+g*A,r[5]=f*u+m*b+g*S,r[8]=f*p+m*x+g*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,f=o*l-h*r,m=c*r-a*l,g=t*d+i*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=d*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=m*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return hi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(fo.makeScale(e,t)),this}rotate(e){return hi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(fo.makeRotation(-e)),this}translate(e,t){return hi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(fo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Sc.prototype.isMatrix3=!0;let Be=Sc;const fo=new Be,nh=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ih=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xp(){const n={enabled:!0,workingColorSpace:Fa,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===dt&&(s.r=fi(s.r),s.g=fi(s.g),s.b=fi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===dt&&(s.r=Ns(s.r),s.g=Ns(s.g),s.b=Ns(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fi?La:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Fa]:{primaries:e,whitePoint:i,transfer:La,toXYZ:nh,fromXYZ:ih,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:dn},outputColorSpaceConfig:{drawingBufferColorSpace:dn}},[dn]:{primaries:e,whitePoint:i,transfer:dt,toXYZ:nh,fromXYZ:ih,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:dn}}}),n}const nt=Xp();function fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ns(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let _s;class qp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{_s===void 0&&(_s=Pa("canvas")),_s.width=e.width,_s.height=e.height;const s=_s.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=_s}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Pa("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=fi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(fi(t[i]/255)*255):t[i]=fi(t[i]);return{data:t,width:e.width,height:e.height}}else return ke("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Yp=0;class jl{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Yp++}),this.uuid=wr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(po(s[a].image)):r.push(po(s[a]))}else r=po(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function po(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?qp.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ke("Texture: Unable to serialize Texture."),{})}let Zp=0;const mo=new G;class Jt extends us{constructor(e=Jt.DEFAULT_IMAGE,t=Jt.DEFAULT_MAPPING,i=ci,s=ci,r=rn,a=Hs,o=Yn,l=fn,c=Jt.DEFAULT_ANISOTROPY,h=Fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Zp++}),this.uuid=wr(),this.name="",this.source=new jl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(mo).x}get height(){return this.source.getSize(mo).y}get depth(){return this.source.getSize(mo).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){ke(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ke(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ou)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Jo:e.x=e.x-Math.floor(e.x);break;case ci:e.x=e.x<0?0:1;break;case jo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Jo:e.y=e.y-Math.floor(e.y);break;case ci:e.y=e.y<0?0:1;break;case jo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Jt.DEFAULT_IMAGE=null;Jt.DEFAULT_MAPPING=Ou;Jt.DEFAULT_ANISOTROPY=1;const xc=class xc{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=tt(e.w,-1,1);this.w=2*Math.acos(t);const i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],h=l[4],d=l[8],f=l[1],m=l[5],g=l[9],v=l[2],u=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-v)<.01&&Math.abs(g-u)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+v)<.1&&Math.abs(g+u)<.1&&Math.abs(c+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const b=(c+1)/2,x=(m+1)/2,A=(p+1)/2,S=(h+f)/4,_=(d+v)/4,y=(g+u)/4;return b>x&&b>A?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=S/i,r=_/i):x>A?x<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),i=S/s,r=y/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=_/r,s=y/r),this.set(i,s,r,t),this}let M=Math.sqrt((u-g)*(u-g)+(d-v)*(d-v)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(u-g)/M,this.y=(d-v)/M,this.z=(f-h)/M,this.w=Math.acos((c+m+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};xc.prototype.isVector4=!0;let xt=xc;class Qp extends us{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Jt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new jl(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Qn extends Qp{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Zu extends Jt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Kp extends Jt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ga=class Ga{constructor(e,t,i,s,r,a,o,l,c,h,d,f,m,g,v,u){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,d,f,m,g,v,u)}set(e,t,i,s,r,a,o,l,c,h,d,f,m,g,v,u){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=f,p[3]=m,p[7]=g,p[11]=v,p[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ga().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/vs.setFromMatrixColumn(e,0).length(),r=1/vs.setFromMatrixColumn(e,1).length(),a=1/vs.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const f=a*h,m=a*d,g=o*h,v=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=m+g*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=g+m*c,t[10]=a*l}else if(e.order==="YXZ"){const f=l*h,m=l*d,g=c*h,v=c*d;t[0]=f+v*o,t[4]=g*o-m,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=m*o-g,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){const f=l*h,m=l*d,g=c*h,v=c*d;t[0]=f-v*o,t[4]=-a*d,t[8]=g+m*o,t[1]=m+g*o,t[5]=a*h,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const f=a*h,m=a*d,g=o*h,v=o*d;t[0]=l*h,t[4]=g*c-m,t[8]=f*c+v,t[1]=l*d,t[5]=v*c+f,t[9]=m*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const f=a*l,m=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-f*d,t[8]=g*d+m,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=m*d+g,t[10]=f-v*d}else if(e.order==="XZY"){const f=a*l,m=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=f*d+v,t[5]=a*h,t[9]=m*d-g,t[2]=g*d-m,t[6]=o*h,t[10]=v*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($p,e,Jp)}lookAt(e,t,i){const s=this.elements;return cn.subVectors(e,t),cn.lengthSq()===0&&(cn.z=1),cn.normalize(),bi.crossVectors(i,cn),bi.lengthSq()===0&&(Math.abs(i.z)===1?cn.x+=1e-4:cn.z+=1e-4,cn.normalize(),bi.crossVectors(i,cn)),bi.normalize(),Or.crossVectors(cn,bi),s[0]=bi.x,s[4]=Or.x,s[8]=cn.x,s[1]=bi.y,s[5]=Or.y,s[9]=cn.y,s[2]=bi.z,s[6]=Or.z,s[10]=cn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],d=i[5],f=i[9],m=i[13],g=i[2],v=i[6],u=i[10],p=i[14],M=i[3],b=i[7],x=i[11],A=i[15],S=s[0],_=s[4],y=s[8],C=s[12],w=s[1],F=s[5],D=s[9],P=s[13],O=s[2],k=s[6],K=s[10],B=s[14],J=s[3],X=s[7],j=s[11],_e=s[15];return r[0]=a*S+o*w+l*O+c*J,r[4]=a*_+o*F+l*k+c*X,r[8]=a*y+o*D+l*K+c*j,r[12]=a*C+o*P+l*B+c*_e,r[1]=h*S+d*w+f*O+m*J,r[5]=h*_+d*F+f*k+m*X,r[9]=h*y+d*D+f*K+m*j,r[13]=h*C+d*P+f*B+m*_e,r[2]=g*S+v*w+u*O+p*J,r[6]=g*_+v*F+u*k+p*X,r[10]=g*y+v*D+u*K+p*j,r[14]=g*C+v*P+u*B+p*_e,r[3]=M*S+b*w+x*O+A*J,r[7]=M*_+b*F+x*k+A*X,r[11]=M*y+b*D+x*K+A*j,r[15]=M*C+b*P+x*B+A*_e,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],f=e[10],m=e[14],g=e[3],v=e[7],u=e[11],p=e[15],M=l*m-c*f,b=o*m-c*d,x=o*f-l*d,A=a*m-c*h,S=a*f-l*h,_=a*d-o*h;return t*(v*M-u*b+p*x)-i*(g*M-u*A+p*S)+s*(g*b-v*A+p*_)-r*(g*x-v*S+u*_)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],f=e[10],m=e[11],g=e[12],v=e[13],u=e[14],p=e[15],M=t*o-i*a,b=t*l-s*a,x=t*c-r*a,A=i*l-s*o,S=i*c-r*o,_=s*c-r*l,y=h*v-d*g,C=h*u-f*g,w=h*p-m*g,F=d*u-f*v,D=d*p-m*v,P=f*p-m*u,O=M*P-b*D+x*F+A*w-S*C+_*y;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/O;return e[0]=(o*P-l*D+c*F)*k,e[1]=(s*D-i*P-r*F)*k,e[2]=(v*_-u*S+p*A)*k,e[3]=(f*S-d*_-m*A)*k,e[4]=(l*w-a*P-c*C)*k,e[5]=(t*P-s*w+r*C)*k,e[6]=(u*x-g*_-p*b)*k,e[7]=(h*_-f*x+m*b)*k,e[8]=(a*D-o*w+c*y)*k,e[9]=(i*w-t*D-r*y)*k,e[10]=(g*S-v*x+p*M)*k,e[11]=(d*x-h*S-m*M)*k,e[12]=(o*C-a*F-l*y)*k,e[13]=(t*F-i*C+s*y)*k,e[14]=(v*b-g*A-u*M)*k,e[15]=(h*A-d*b+f*M)*k,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,f=r*c,m=r*h,g=r*d,v=a*h,u=a*d,p=o*d,M=l*c,b=l*h,x=l*d,A=i.x,S=i.y,_=i.z;return s[0]=(1-(v+p))*A,s[1]=(m+x)*A,s[2]=(g-b)*A,s[3]=0,s[4]=(m-x)*S,s[5]=(1-(f+p))*S,s[6]=(u+M)*S,s[7]=0,s[8]=(g+b)*_,s[9]=(u-M)*_,s[10]=(1-(f+v))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=vs.set(s[0],s[1],s[2]).length();const o=vs.set(s[4],s[5],s[6]).length(),l=vs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fn.copy(this);const c=1/a,h=1/o,d=1/l;return Fn.elements[0]*=c,Fn.elements[1]*=c,Fn.elements[2]*=c,Fn.elements[4]*=h,Fn.elements[5]*=h,Fn.elements[6]*=h,Fn.elements[8]*=d,Fn.elements[9]*=d,Fn.elements[10]*=d,t.setFromRotationMatrix(Fn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Nn,l=!1){const c=this.elements,h=2*r/(t-e),d=2*r/(i-s),f=(t+e)/(t-e),m=(i+s)/(i-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===Nn)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===br)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Nn,l=!1){const c=this.elements,h=2/(t-e),d=2/(i-s),f=-(t+e)/(t-e),m=-(i+s)/(i-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===Nn)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===br)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=d,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ga.prototype.isMatrix4=!0;let mt=Ga;const vs=new G,Fn=new mt,$p=new G(0,0,0),Jp=new G(1,1,1),bi=new G,Or=new G,cn=new G,sh=new mt,rh=new ds;class Mi{constructor(e=0,t=0,i=0,s=Mi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(tt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-tt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:ke("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return sh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rh.setFromEuler(this),this.setFromQuaternion(rh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Mi.DEFAULT_ORDER="XYZ";class Qu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let jp=0;const ah=new G,Ms=new ds,Jn=new mt,Br=new G,js=new G,e0=new G,t0=new ds,oh=new G(1,0,0),lh=new G(0,1,0),ch=new G(0,0,1),hh={type:"added"},n0={type:"removed"},Ss={type:"childadded",child:null},go={type:"childremoved",child:null};let _o=!0,vo=!0;class mn extends us{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=wr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=mn.DEFAULT_UP.clone();const e=new G,t=new Mi,i=new ds,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new mt},normalMatrix:{value:new Be}}),this.matrix=new mt,this.matrixWorld=new mt,this.matrixAutoUpdate=_o,this.matrixWorldAutoUpdate=vo,this.matrixWorldNeedsUpdate=!1,this.layers=new Qu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ms.setFromAxisAngle(e,t),this.quaternion.multiply(Ms),this}rotateOnWorldAxis(e,t){return Ms.setFromAxisAngle(e,t),this.quaternion.premultiply(Ms),this}rotateX(e){return this.rotateOnAxis(oh,e)}rotateY(e){return this.rotateOnAxis(lh,e)}rotateZ(e){return this.rotateOnAxis(ch,e)}translateOnAxis(e,t){return ah.copy(e).applyQuaternion(this.quaternion),this.position.add(ah.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(oh,e)}translateY(e){return this.translateOnAxis(lh,e)}translateZ(e){return this.translateOnAxis(ch,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Jn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Br.copy(e):Br.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),js.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jn.lookAt(js,Br,this.up):Jn.lookAt(Br,js,this.up),this.quaternion.setFromRotationMatrix(Jn),s&&(Jn.extractRotation(s.matrixWorld),Ms.setFromRotationMatrix(Jn),this.quaternion.premultiply(Ms.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(hh),Ss.child=e,this.dispatchEvent(Ss),Ss.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(n0),go.child=e,this.dispatchEvent(go),go.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Jn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Jn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Jn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(hh),Ss.child=e,this.dispatchEvent(Ss),Ss.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(js,e,e0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(js,t0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),f=a(e.skeletons),m=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),m.length>0&&(i.animations=m),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_o}static set DEFAULT_MATRIX_AUTO_UPDATE(e){hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_o=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),vo=e}}mn.DEFAULT_UP=new G(0,1,0);class ts extends mn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const i0={type:"move"};class Mo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ts,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ts,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ts,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const u=t.getJointPose(v,i),p=this._getHandJoint(c,v);u!==null&&(p.matrix.fromArray(u.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=u.radius),p.visible=u!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),m=.02,g=.005;c.inputState.pinching&&f>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(i0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ts;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},Yi={h:0,s:0,l:0};function So(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class ze{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=dn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=nt.workingColorSpace){return this.r=e,this.g=t,this.b=i,nt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=nt.workingColorSpace){if(e=Gp(e,1),t=tt(t,0,1),i=tt(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=So(a,r,e+1/3),this.g=So(a,r,e),this.b=So(a,r,e-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(e,t=dn){function i(r){r!==void 0&&parseFloat(r)<1&&ke("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ke("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ke("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=dn){const i=Ku[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ke("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=Ns(e.r),this.g=Ns(e.g),this.b=Ns(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=dn){return nt.workingToColorSpace(Kt.copy(this),e),Math.round(tt(Kt.r*255,0,255))*65536+Math.round(tt(Kt.g*255,0,255))*256+Math.round(tt(Kt.b*255,0,255))}getHexString(e=dn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(Kt.copy(this),t);const i=Kt.r,s=Kt.g,r=Kt.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(Kt.copy(this),t),e.r=Kt.r,e.g=Kt.g,e.b=Kt.b,e}getStyle(e=dn){nt.workingToColorSpace(Kt.copy(this),e);const t=Kt.r,i=Kt.g,s=Kt.b;return e!==dn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ln),this.setHSL(Ln.h+e,Ln.s+t,Ln.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ln),e.getHSL(Yi),Ln.s===0&&(Ln.h=Yi.h),Yi.s===0&&(Yi.h=Ln.h);const i=ho(Ln.h,Yi.h,t),s=ho(Ln.s,Yi.s,t),r=ho(Ln.l,Yi.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Kt=new ze;ze.NAMES=Ku;class s0 extends mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mi,this.environmentIntensity=1,this.environmentRotation=new Mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Pn=new G,jn=new G,xo=new G,ei=new G,xs=new G,bs=new G,uh=new G,bo=new G,yo=new G,Eo=new G,Ao=new xt,To=new xt,wo=new xt;class Li{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Pn.subVectors(e,t),s.cross(Pn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Pn.subVectors(s,t),jn.subVectors(i,t),xo.subVectors(e,t);const a=Pn.dot(Pn),o=Pn.dot(jn),l=Pn.dot(xo),c=jn.dot(jn),h=jn.dot(xo),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const f=1/d,m=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,ei)===null?!1:ei.x>=0&&ei.y>=0&&ei.x+ei.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,ei)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ei.x),l.addScaledVector(a,ei.y),l.addScaledVector(o,ei.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Ao.setScalar(0),To.setScalar(0),wo.setScalar(0),Ao.fromBufferAttribute(e,t),To.fromBufferAttribute(e,i),wo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ao,r.x),a.addScaledVector(To,r.y),a.addScaledVector(wo,r.z),a}static isFrontFacing(e,t,i,s){return Pn.subVectors(i,t),jn.subVectors(e,t),Pn.cross(jn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Pn.subVectors(this.c,this.b),jn.subVectors(this.a,this.b),Pn.cross(jn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Li.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Li.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return Li.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return Li.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Li.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;xs.subVectors(s,i),bs.subVectors(r,i),bo.subVectors(e,i);const l=xs.dot(bo),c=bs.dot(bo);if(l<=0&&c<=0)return t.copy(i);yo.subVectors(e,s);const h=xs.dot(yo),d=bs.dot(yo);if(h>=0&&d<=h)return t.copy(s);const f=l*d-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(xs,a);Eo.subVectors(e,r);const m=xs.dot(Eo),g=bs.dot(Eo);if(g>=0&&m<=g)return t.copy(r);const v=m*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(bs,o);const u=h*g-m*d;if(u<=0&&d-h>=0&&m-g>=0)return uh.subVectors(r,s),o=(d-h)/(d-h+(m-g)),t.copy(s).addScaledVector(uh,o);const p=1/(u+v+f);return a=v*p,o=f*p,t.copy(i).addScaledVector(xs,a).addScaledVector(bs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class fs{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Dn):Dn.fromBufferAttribute(r,a),Dn.applyMatrix4(e.matrixWorld),this.expandByPoint(Dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),kr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),kr.copy(i.boundingBox)),kr.applyMatrix4(e.matrixWorld),this.union(kr)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Dn),Dn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(er),zr.subVectors(this.max,er),ys.subVectors(e.a,er),Es.subVectors(e.b,er),As.subVectors(e.c,er),!Co(r0,ys,Es,As,zr)))return!1;yi.subVectors(Es,ys),Ei.subVectors(As,Es),Zi.subVectors(ys,As);let t=[0,-yi.z,yi.y,0,-Ei.z,Ei.y,0,-Zi.z,Zi.y,yi.z,0,-yi.x,Ei.z,0,-Ei.x,Zi.z,0,-Zi.x,-yi.y,yi.x,0,-Ei.y,Ei.x,0,-Zi.y,Zi.x,0];return Co(t,ys,Es,As,zr)?(Hr.crossVectors(yi,Ei),t=[Hr.x,Hr.y,Hr.z],Co(t,ys,Es,As,zr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ti=[new G,new G,new G,new G,new G,new G,new G,new G],Dn=new G,kr=new fs,ys=new G,Es=new G,As=new G,yi=new G,Ei=new G,Zi=new G,er=new G,zr=new G,Hr=new G,Qi=new G,r0=[1,0,0,0,1,0,0,0,1];function Co(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Qi.fromArray(n,r);const o=s.x*Math.abs(Qi.x)+s.y*Math.abs(Qi.y)+s.z*Math.abs(Qi.z),l=e.dot(Qi),c=t.dot(Qi),h=i.dot(Qi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Nt=new G,Gr=new Qe;let a0=0;class Ni extends us{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:a0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Op,this.updateRanges=[],this.gpuType=En,this.version=0,this._normalizationScale=e!==void 0?Jl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Gr.fromBufferAttribute(this,t),Gr.applyMatrix3(e),this.setXY(t,Gr.x,Gr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix3(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix4(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyNormalMatrix(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.transformDirection(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Vp(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Wp(e,this.array)}}class $u extends Ni{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Ju extends Ni{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Tt extends Ni{constructor(e,t,i){super(new Float32Array(e),t,i)}}const o0=new fs,tr=new G,Ro=new G;class Cr{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):o0.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;tr.subVectors(e,this.center);const t=tr.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(tr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ro.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(tr.copy(e.center).add(Ro)),this.expandByPoint(tr.copy(e.center).sub(Ro))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let l0=0;const bn=new mt,Fo=new mn,Ts=new G,hn=new fs,nr=new fs,Hn=new G,Vr=new G,Wr=new G;class Tn extends us{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:l0++}),this.uuid=wr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Bp(e)?Ju:$u)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Be().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return bn.makeRotationFromQuaternion(e),this.applyMatrix4(bn),this}rotateX(e){return bn.makeRotationX(e),this.applyMatrix4(bn),this}rotateY(e){return bn.makeRotationY(e),this.applyMatrix4(bn),this}rotateZ(e){return bn.makeRotationZ(e),this.applyMatrix4(bn),this}translate(e,t,i){return bn.makeTranslation(e,t,i),this.applyMatrix4(bn),this}scale(e,t,i){return bn.makeScale(e,t,i),this.applyMatrix4(bn),this}lookAt(e){return Fo.lookAt(e),Fo.updateMatrix(),this.applyMatrix4(Fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ts).negate(),this.translate(Ts.x,Ts.y,Ts.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Tt(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ke("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];hn.setFromBufferAttribute(r),this.morphTargetsRelative?(Vr.addVectors(this.boundingBox.min,hn.min),Wr.addVectors(this.boundingBox.max,hn.max),this.boundingBox.expandByPoint(Vr),this.boundingBox.expandByPoint(Wr)):(this.boundingBox.expandByPoint(hn.min),this.boundingBox.expandByPoint(hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){const i=this.boundingSphere.center;if(hn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];nr.setFromBufferAttribute(o),this.morphTargetsRelative?(Vr.addVectors(hn.min,nr.min),Wr.addVectors(hn.max,nr.max),hn.expandByPoint(Vr),hn.expandByPoint(Wr)):(hn.expandByPoint(nr.min),hn.expandByPoint(nr.max))}hn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Hn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Hn));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Hn.fromBufferAttribute(o,c),l&&(Ts.fromBufferAttribute(e,c),Hn.add(Ts)),s=Math.max(s,i.distanceToSquared(Hn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ni(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)o[C]=new G,l[C]=new G;const h=new G,d=new G,f=new G,m=new Qe,g=new Qe,v=new Qe,u=new G,p=new G;function M(C,w,F){c[C]=c[w]=c[F]=1,h.fromBufferAttribute(i,C),d.fromBufferAttribute(i,w),f.fromBufferAttribute(i,F),m.fromBufferAttribute(r,C),g.fromBufferAttribute(r,w),v.fromBufferAttribute(r,F),d.sub(h),f.sub(h),g.sub(m),v.sub(m);const D=1/(g.x*v.y-v.x*g.y);isFinite(D)&&(u.copy(d).multiplyScalar(v.y).addScaledVector(f,-g.y).multiplyScalar(D),p.copy(f).multiplyScalar(g.x).addScaledVector(d,-v.x).multiplyScalar(D),o[C].add(u),o[w].add(u),o[F].add(u),l[C].add(p),l[w].add(p),l[F].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let C=0,w=b.length;C<w;++C){const F=b[C],D=F.start,P=F.count;for(let O=D,k=Math.min(e.count,D+P);O<k;O+=3)M(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const x=new G,A=new G,S=new G,_=new G;function y(C){S.fromBufferAttribute(s,C),_.copy(S);const w=o[C];x.copy(w),x.sub(S.multiplyScalar(S.dot(w))).normalize(),x.lengthSq()===0&&(Math.abs(_.x)<.9?x.set(1,0,0):x.set(0,1,0),x.crossVectors(_,x).normalize()),A.crossVectors(_,w);const D=A.dot(l[C])<0?-1:1;a.setXYZW(C,x.x,x.y,x.z,D)}for(let C=0,w=i.count;C<w;++C)c[C]&&y(C);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ni(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,m=i.count;f<m;f++)i.setXYZ(f,0,0,0);const s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,h=new G,d=new G;if(e)for(let f=0,m=e.count;f<m;f+=3){const g=e.getX(f+0),v=e.getX(f+1),u=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,u),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,u),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(u,c.x,c.y,c.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Hn.fromBufferAttribute(e,t),Hn.normalize(),e.setXYZ(t,Hn.x,Hn.y,Hn.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h);let m=0,g=0;for(let v=0,u=l.length;v<u;v++){o.isInterleavedBufferAttribute?m=l[v]*o.data.stride+o.offset:m=l[v]*h;for(let p=0;p<h;p++)f[g++]=c[m++]}return new Ni(f,h,d)}if(this.index===null)return ke("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Tn,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const f=c[h],m=e(f,i);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){const m=c[d];h.push(m.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],d=r[c];for(let f=0,m=d.length;f<m;f++)h.push(d[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Lo=new G,c0=new G,h0=new Be;class Ti{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Lo.subVectors(i,t).cross(c0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(Lo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||h0.getNormalMatrix(e),s=this.coplanarPoint(Lo).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let u0=0;class Rr extends us{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:u0++}),this.uuid=wr(),this.name="",this.type="Material",this.blending=gr,this.side=as,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wu,this.blendDst=Cu,this.blendEquation=Ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=Sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lo,this.stencilZFail=lo,this.stencilZPass=lo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){ke(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ke(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Ti().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Qe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Qe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const ni=new G,Po=new G,Xr=new G,qr=new G;class d0{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ni.copy(this.origin).addScaledVector(this.direction,t),ni.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Po.copy(e).add(t).multiplyScalar(.5),Xr.copy(t).sub(e).normalize(),qr.copy(this.origin).sub(Po);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Xr),o=qr.dot(this.direction),l=-qr.dot(Xr),c=qr.lengthSq(),h=Math.abs(1-a*a);let d,f,m,g;if(h>0)if(d=a*l-o,f=a*o-l,g=r*h,d>=0)if(f>=-g)if(f<=g){const v=1/h;d*=v,f*=v,m=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),m=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),m=-d*d+f*(f+2*l)+c;else f<=-g?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),m=-d*d+f*(f+2*l)+c):f<=g?(d=0,f=Math.min(Math.max(-r,-l),r),m=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),m=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),m=-d*d+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Po).addScaledVector(Xr,f),m}intersectSphere(e,t){if(e.radius<0)return null;ni.subVectors(e.center,this.origin);const i=ni.dot(this.direction),s=ni.dot(ni)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-f.z)*d,l=(e.max.z-f.z)*d):(o=(e.max.z-f.z)*d,l=(e.min.z-f.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ni)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,f=e.y-a.y,m=e.z-a.z,g=t.x-a.x,v=t.y-a.y,u=t.z-a.z,p=i.x-a.x,M=i.y-a.y,b=i.z-a.z,x=Math.abs(l),A=Math.abs(c),S=Math.abs(h);let _,y,C,w,F,D,P,O,k,K,B,J;if(x>=A&&x>=S?(C=l,D=d,k=g,J=p,l>=0?(_=c,y=h,w=f,F=m,P=v,O=u,K=M,B=b):(_=h,y=c,w=m,F=f,P=u,O=v,K=b,B=M)):A>=S?(C=c,D=f,k=v,J=M,c>=0?(_=h,y=l,w=m,F=d,P=u,O=g,K=b,B=p):(_=l,y=h,w=d,F=m,P=g,O=u,K=p,B=b)):(C=h,D=m,k=u,J=b,h>=0?(_=l,y=c,w=d,F=f,P=g,O=v,K=p,B=M):(_=c,y=l,w=f,F=d,P=v,O=g,K=M,B=p)),C===0)return null;const X=_/C,j=y/C,_e=1/C,Se=w-X*D,$e=F-j*D,Q=P-X*k,de=O-j*k,be=K-X*J,Fe=B-j*J,ve=be*de-Fe*Q,He=Se*Fe-$e*be,It=Q*$e-de*Se;if(s){if(ve<0||He<0||It<0)return null}else if((ve<0||He<0||It<0)&&(ve>0||He>0||It>0))return null;const Pe=ve+He+It;if(Pe===0)return null;const ht=_e*(ve*D+He*k+It*J);return(Pe>0?ht<0:ht>0)?null:this.at(ht/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ds extends Rr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.combine=Ru,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const dh=new mt,Ki=new d0,Yr=new Cr,fh=new G,Zr=new G,Qr=new G,Kr=new G,ph=new G,mh=new G,gh=new G,$r=new Qe,Jr=new Qe,jr=new Qe,Do=new xt,ea=new xt,_h=new G,ta=new G;class nn extends mn{constructor(e=new Tn,t=new Ds){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){ea.setScalar(0);for(let c=0,h=a.length;c<h;c++){const d=l[c];d!==0&&(Do.fromBufferAttribute(a[c],t),o?ea.addScaledVector(Do,d):ea.addScaledVector(Do.sub(i),d))}i.add(ea)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Yr.copy(i.boundingSphere),Yr.applyMatrix4(r),Ki.copy(e.ray).recast(e.near),!(Yr.containsPoint(Ki.origin)===!1&&(Ki.intersectSphere(Yr,fh)===null||Ki.origin.distanceToSquared(fh)>(e.far-e.near)**2))&&(dh.copy(r).invert(),Ki.copy(e.ray).applyMatrix4(dh),!(i.boundingBox!==null&&Ki.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ki)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const u=f[g],p=a[u.materialIndex],M=Math.max(u.start,m.start),b=Math.min(o.count,Math.min(u.start+u.count,m.start+m.count));for(let x=M,A=b;x<A;x+=3){const S=o.getX(x),_=o.getX(x+1),y=o.getX(x+2);s=na(this,p,e,i,c,h,d,S,_,y),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);for(let u=g,p=v;u<p;u+=3){const M=o.getX(u),b=o.getX(u+1),x=o.getX(u+2);s=na(this,a,e,i,c,h,d,M,b,x),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const u=f[g],p=a[u.materialIndex],M=Math.max(u.start,m.start),b=Math.min(l.count,Math.min(u.start+u.count,m.start+m.count));for(let x=M,A=b;x<A;x+=3){const S=x,_=x+1,y=x+2;s=na(this,p,e,i,c,h,d,S,_,y),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),v=Math.min(l.count,m.start+m.count);for(let u=g,p=v;u<p;u+=3){const M=u,b=u+1,x=u+2;s=na(this,a,e,i,c,h,d,M,b,x),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}}}function f0(n,e,t,i,s,r,a,o){let l;if(e.side===on?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===as,o),l===null)return null;ta.copy(o),ta.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(ta);return c<t.near||c>t.far?null:{distance:c,point:ta.clone(),object:n}}function na(n,e,t,i,s,r,a,o,l,c){n.getVertexAttribute("position",o,Zr),n.getVertexAttribute("position",l,Qr),n.getVertexAttribute("position",c,Kr);const h=f0(n,e,t,i,Zr,Qr,Kr,_h);if(h){const d=new G;Li.getBarycoord(_h,Zr,Qr,Kr,d),s&&(n.getVertexAttribute("uv",o,$r),n.getVertexAttribute("uv",l,Jr),n.getVertexAttribute("uv",c,jr),h.uv=new Qe().addScaledVector($r,d.x).addScaledVector(Jr,d.y).addScaledVector(jr,d.z)),r&&(n.getVertexAttribute("uv1",o,$r),n.getVertexAttribute("uv1",l,Jr),n.getVertexAttribute("uv1",c,jr),h.uv1=new Qe().addScaledVector($r,d.x).addScaledVector(Jr,d.y).addScaledVector(jr,d.z)),a&&(n.getVertexAttribute("normal",o,ph),n.getVertexAttribute("normal",l,mh),n.getVertexAttribute("normal",c,gh),h.normal=new G().addScaledVector(ph,d.x).addScaledVector(mh,d.y).addScaledVector(gh,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new G,materialIndex:0};Li.getNormal(Zr,Qr,Kr,f.normal),h.face=f,h.barycoord=d}return h}class ju extends Jt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Rt,h=Rt,d,f){super(null,a,o,l,c,h,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vh extends Ni{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const ws=new mt,Mh=new mt,ia=[],Sh=new fs,p0=new mt,ir=new nn,sr=new Cr;class ed extends nn{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vh(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,p0)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new fs),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ws),Sh.copy(e.boundingBox).applyMatrix4(ws),this.boundingBox.union(Sh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ws),sr.copy(e.boundingSphere).applyMatrix4(ws),this.boundingSphere.union(sr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(ir.geometry=this.geometry,ir.material=this.material,ir.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),sr.copy(this.boundingSphere),sr.applyMatrix4(i),e.ray.intersectsSphere(sr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ws),Mh.multiplyMatrices(i,ws),ir.matrixWorld=Mh,ir.raycast(e,ia);for(let a=0,o=ia.length;a<o;a++){const l=ia[a];l.instanceId=r,l.object=this,t.push(l)}ia.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ju(new Float32Array(s*this.count),s,this.count,Zl,En));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const $i=new Cr,m0=new Qe(.5,.5),sa=new G;class yr{constructor(e=new Ti,t=new Ti,i=new Ti,s=new Ti,r=new Ti,a=new Ti){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Nn,i=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],f=r[6],m=r[7],g=r[8],v=r[9],u=r[10],p=r[11],M=r[12],b=r[13],x=r[14],A=r[15];if(s[0].setComponents(c-a,m-h,p-g,A-M).normalize(),s[1].setComponents(c+a,m+h,p+g,A+M).normalize(),s[2].setComponents(c+o,m+d,p+v,A+b).normalize(),s[3].setComponents(c-o,m-d,p-v,A-b).normalize(),i)s[4].setComponents(l,f,u,x).normalize(),s[5].setComponents(c-l,m-f,p-u,A-x).normalize();else if(s[4].setComponents(c-l,m-f,p-u,A-x).normalize(),t===Nn)s[5].setComponents(c+l,m+f,p+u,A+x).normalize();else if(t===br)s[5].setComponents(l,f,u,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),$i.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),$i.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($i)}intersectsSprite(e){$i.center.set(0,0,0);const t=m0.distanceTo(e.center);return $i.radius=.7071067811865476+t,$i.applyMatrix4(e.matrixWorld),this.intersectsSphere($i)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(sa.x=s.normal.x>0?e.max.x:e.min.x,sa.y=s.normal.y>0?e.max.y:e.min.y,sa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(sa)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const xh=new mt;class ec{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];xh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new yr),i[s].setFromProjectionMatrix(xh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new yr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new ec().copy(this)}}class td extends Jt{constructor(e=[],t=ki,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class g0 extends Jt{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Vs extends Jt{constructor(e,t,i=Kn,s,r,a,o=Rt,l=Rt,c,h=vi,d=1){if(h!==vi&&h!==ri)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:e,height:t,depth:d};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new jl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class nd extends Vs{constructor(e,t=Kn,i=ki,s,r,a=Rt,o=Rt,l,c=vi){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class id extends Jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Zs extends Tn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let f=0,m=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(d,2));function g(v,u,p,M,b,x,A,S,_,y,C){const w=x/_,F=A/y,D=x/2,P=A/2,O=S/2,k=_+1,K=y+1;let B=0,J=0;const X=new G;for(let j=0;j<K;j++){const _e=j*F-P;for(let Se=0;Se<k;Se++){const $e=Se*w-D;X[v]=$e*M,X[u]=_e*b,X[p]=O,c.push(X.x,X.y,X.z),X[v]=0,X[u]=0,X[p]=S>0?1:-1,h.push(X.x,X.y,X.z),d.push(Se/_),d.push(1-j/y),B+=1}}for(let j=0;j<y;j++)for(let _e=0;_e<_;_e++){const Se=f+_e+k*j,$e=f+_e+k*(j+1),Q=f+(_e+1)+k*(j+1),de=f+(_e+1)+k*j;l.push(Se,$e,de),l.push($e,Q,de),J+=6}o.addGroup(m,J,C),m+=J,f+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Zs(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class tc extends Tn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new G,h=new Qe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,f=3;d<=t;d++,f+=3){const m=i+d/t*s;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Tt(a,3)),this.setAttribute("normal",new Tt(o,3)),this.setAttribute("uv",new Tt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tc(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class nc extends Tn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],f=[],m=[];let g=0;const v=[],u=i/2;let p=0;M(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Tt(d,3)),this.setAttribute("normal",new Tt(f,3)),this.setAttribute("uv",new Tt(m,2));function M(){const x=new G,A=new G;let S=0;const _=(t-e)/i;for(let y=0;y<=r;y++){const C=[],w=y/r,F=w*(t-e)+e;for(let D=0;D<=s;D++){const P=D/s,O=P*l+o,k=Math.sin(O),K=Math.cos(O);A.x=F*k,A.y=-w*i+u,A.z=F*K,d.push(A.x,A.y,A.z),x.set(k,_,K).normalize(),f.push(x.x,x.y,x.z),m.push(P,1-w),C.push(g++)}v.push(C)}for(let y=0;y<s;y++)for(let C=0;C<r;C++){const w=v[C][y],F=v[C+1][y],D=v[C+1][y+1],P=v[C][y+1];(e>0||C!==0)&&(h.push(w,F,P),S+=3),(t>0||C!==r-1)&&(h.push(F,D,P),S+=3)}c.addGroup(p,S,0),p+=S}function b(x){const A=g,S=new Qe,_=new G;let y=0;const C=x===!0?e:t,w=x===!0?1:-1;for(let D=1;D<=s;D++)d.push(0,u*w,0),f.push(0,w,0),m.push(.5,.5),g++;const F=g;for(let D=0;D<=s;D++){const O=D/s*l+o,k=Math.cos(O),K=Math.sin(O);_.x=C*K,_.y=u*w,_.z=C*k,d.push(_.x,_.y,_.z),f.push(0,w,0),S.x=k*.5+.5,S.y=K*.5*w+.5,m.push(S.x,S.y),g++}for(let D=0;D<s;D++){const P=A+D,O=F+D;x===!0?h.push(O,O+1,P):h.push(O+1,O,P),y+=3}c.addGroup(p,y,x===!0?1:2),p+=y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nc(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Xa extends Tn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,d=e/o,f=t/l,m=[],g=[],v=[],u=[];for(let p=0;p<h;p++){const M=p*f-a;for(let b=0;b<c;b++){const x=b*d-r;g.push(x,-M,0),v.push(0,0,1),u.push(b/o),u.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<o;M++){const b=M+c*p,x=M+c*(p+1),A=M+1+c*(p+1),S=M+1+c*p;m.push(b,x,S),m.push(x,A,S)}this.setIndex(m),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(v,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xa(e.width,e.height,e.widthSegments,e.heightSegments)}}class ic extends Tn{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let d=e;const f=(t-e)/s,m=new G,g=new Qe;for(let v=0;v<=s;v++){for(let u=0;u<=i;u++){const p=r+u/i*a;m.x=d*Math.cos(p),m.y=d*Math.sin(p),l.push(m.x,m.y,m.z),c.push(0,0,1),g.x=(m.x/t+1)/2,g.y=(m.y/t+1)/2,h.push(g.x,g.y)}d+=f}for(let v=0;v<s;v++){const u=v*(i+1);for(let p=0;p<i;p++){const M=p+u,b=M,x=M+i+1,A=M+i+2,S=M+1;o.push(b,x,S),o.push(x,A,S)}}this.setIndex(o),this.setAttribute("position",new Tt(l,3)),this.setAttribute("normal",new Tt(c,3)),this.setAttribute("uv",new Tt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ic(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Er extends Tn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],d=new G,f=new G,m=[],g=[],v=[],u=[];for(let p=0;p<=i;p++){const M=[],b=p/i,x=a+b*o,A=e*Math.cos(x),S=Math.sqrt(e*e-A*A);let _=0;p===0&&a===0?_=.5/t:p===i&&l===Math.PI&&(_=-.5/t);for(let y=0;y<=t;y++){const C=y/t,w=s+C*r;d.x=-S*Math.cos(w),d.y=A,d.z=S*Math.sin(w),g.push(d.x,d.y,d.z),f.copy(d).normalize(),v.push(f.x,f.y,f.z),u.push(C+_,1-b),M.push(c++)}h.push(M)}for(let p=0;p<i;p++)for(let M=0;M<t;M++){const b=h[p][M+1],x=h[p][M],A=h[p+1][M],S=h[p+1][M+1];(p!==0||a>0)&&m.push(b,x,S),(p!==i-1||l<Math.PI)&&m.push(x,A,S)}this.setIndex(m),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(v,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Er(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Ws(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(bh(s))s.isRenderTargetTexture?(ke("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(bh(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function tn(n){const e={};for(let t=0;t<n.length;t++){const i=Ws(n[t]);for(const s in i)e[s]=i[s]}return e}function bh(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function _0(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function sd(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:nt.workingColorSpace}const rd={clone:Ws,merge:tn};var v0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,M0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class zi extends Rr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=v0,this.fragmentShader=M0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ws(e.uniforms),this.uniformsGroups=_0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new Qe().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new xt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Be().fromArray(s.value);break;case"m4":this.uniforms[i].value=new mt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class S0 extends zi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class ad extends Rr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fl,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class x0 extends Rr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class b0 extends Rr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class od extends mn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class y0 extends od{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Io=new mt,yh=new G,Eh=new G;class E0{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Qe(512,512),this.mapType=fn,this.map=null,this.mapPass=null,this.matrix=new mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new Qe(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;yh.setFromMatrixPosition(e.matrixWorld),t.position.copy(yh),Eh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Eh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Io.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Io,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===br||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Io)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ra=new G,aa=new ds,Gn=new G;class ld extends mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new mt,this.projectionMatrix=new mt,this.projectionMatrixInverse=new mt,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ra,aa,Gn),Gn.x===1&&Gn.y===1&&Gn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,aa,Gn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){const s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(ra,aa,Gn),Gn.x===1&&Gn.y===1&&Gn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,aa,Gn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const Ai=new G,Ah=new Qe,Th=new Qe;class Un extends ld{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ll*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(co*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ll*2*Math.atan(Math.tan(co*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z),Ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z)}getViewSize(e,t){return this.getViewBounds(e,Ah,Th),t.subVectors(Th,Ah)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(co*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class cd extends ld{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class A0 extends E0{constructor(){super(new cd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wh extends od{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.target=new mn,this.shadow=new A0}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Cs=-90,Rs=1;class sc extends mn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Un(Cs,Rs,e,t);s.layers=this.layers,this.add(s);const r=new Un(Cs,Rs,e,t);r.layers=this.layers,this.add(r);const a=new Un(Cs,Rs,e,t);a.layers=this.layers,this.add(a);const o=new Un(Cs,Rs,e,t);o.layers=this.layers,this.add(o);const l=new Un(Cs,Rs,e,t);l.layers=this.layers,this.add(l);const c=new Un(Cs,Rs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Nn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===br)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let u=!1;e.isWebGLRenderer===!0?u=e.state.buffers.depth.getReversed():u=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,f,m),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class T0 extends Un{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Ch(n,e,t,i){const s=w0(i);switch(t){case Gu:return n*e;case Zl:return n*e/s.components*s.byteLength;case Ql:return n*e/s.components*s.byteLength;case ls:return n*e*2/s.components*s.byteLength;case Kl:return n*e*2/s.components*s.byteLength;case Vu:return n*e*3/s.components*s.byteLength;case Yn:return n*e*4/s.components*s.byteLength;case $l:return n*e*4/s.components*s.byteLength;case va:case Ma:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Sa:case xa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case tl:case il:return Math.max(n,16)*Math.max(e,8)/4;case el:case nl:return Math.max(n,8)*Math.max(e,8)/2;case sl:case rl:case ol:case ll:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case al:case Ca:case cl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case hl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ul:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case dl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case fl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case pl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case ml:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case gl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case _l:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case vl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ml:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Sl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case xl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case bl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case yl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case El:case Al:case Tl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case wl:case Cl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Ra:case Rl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function w0(n){switch(n){case fn:case Bu:return{byteLength:1,components:1};case xr:case ku:case $n:return{byteLength:2,components:1};case ql:case Yl:return{byteLength:2,components:4};case Kn:case Xl:case En:return{byteLength:4,components:1};case zu:case Hu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wl}}));typeof window<"u"&&(window.__THREE__?ke("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function hd(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function C0(n){const e=new WeakMap;function t(l,c){const h=l.array,d=l.usage,f=h.byteLength,m=n.createBuffer();n.bindBuffer(c,m),n.bufferData(c,h,d),l.onUploadCallback();let g;if(h instanceof Float32Array)g=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=n.HALF_FLOAT;else if(h instanceof Uint16Array)g=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=n.SHORT;else if(h instanceof Uint32Array)g=n.UNSIGNED_INT;else if(h instanceof Int32Array)g=n.INT;else if(h instanceof Int8Array)g=n.BYTE;else if(h instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:m,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function i(l,c,h){const d=c.array,f=c.updateRanges;if(n.bindBuffer(h,l),f.length===0)n.bufferSubData(h,0,d);else{f.sort(s);let m=0;for(let g=1;g<f.length;g++){const v=f[m],u=f[g];u.start<=v.start+v.count+1?v.count=Math.max(v.count,u.start+u.count-v.start):(++m,f[m]=u)}f.length=m+1;for(let g=0,v=f.length;g<v;g++){const u=f[g];n.bufferSubData(h,u.start*d.BYTES_PER_ELEMENT,d,u.start,u.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(n.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var R0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,F0=`#ifdef USE_ALPHAHASH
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
#endif`,L0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,P0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,D0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,I0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,U0=`#ifdef USE_AOMAP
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
#endif`,N0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,O0=`#ifdef USE_BATCHING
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
#endif`,B0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,k0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,z0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,H0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,G0=`#ifdef USE_IRIDESCENCE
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
#endif`,V0=`#ifdef USE_BUMPMAP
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
#endif`,W0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,X0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,q0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Y0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Z0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Q0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,K0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,$0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,J0=`#define PI 3.141592653589793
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
} // validated`,j0=`vec3 transformedNormal = objectNormal;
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
#endif`,em=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,nm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,im=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sm="gl_FragColor = linearToOutputTexel( gl_FragColor );",rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,am=`#ifdef USE_ENVMAP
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
#endif`,om=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,lm=`#ifdef USE_ENVMAP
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
#endif`,cm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hm=`#ifdef USE_ENVMAP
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
#endif`,um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,pm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,mm=`#ifdef USE_GRADIENTMAP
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
}`,gm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_m=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mm=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Sm=`#ifdef USE_ANISOTROPY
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
#endif`,xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ym=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Em=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Am=`PhysicalMaterial material;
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
#endif`,Tm=`uniform sampler2D dfgLUT;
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
}`,wm=`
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
#endif`,Cm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Rm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Lm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Pm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Im=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Um=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Nm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Om=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Bm=`#if defined( USE_POINTS_UV )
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
#endif`,km=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gm=`#if defined( USE_MORPHCOLORS )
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
#endif`,Vm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wm=`#ifdef USE_MORPHTARGETS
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
#endif`,Xm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ym=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Zm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Km=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$m=`#ifdef USE_NORMALMAP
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
#endif`,Jm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,jm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,eg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,tg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ng=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ig=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,sg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ag=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,og=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ug=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,fg=`float getShadowMask() {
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
}`,pg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mg=`#ifdef USE_SKINNING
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
#endif`,gg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_g=`#ifdef USE_SKINNING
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
#endif`,vg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Mg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Sg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bg=`#ifdef USE_TRANSMISSION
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
#endif`,yg=`#ifdef USE_TRANSMISSION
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
#endif`,Eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Cg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rg=`uniform sampler2D t2D;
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
}`,Fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lg=`uniform float backgroundBlurriness;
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
}`,Pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ig=`#include <common>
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
}`,Ug=`#if DEPTH_PACKING == 3200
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
}`,Ng=`#define DISTANCE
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
}`,Og=`#define DISTANCE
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
}`,Bg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,kg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`uniform float scale;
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
}`,Hg=`uniform vec3 diffuse;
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
}`,Gg=`#include <common>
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
}`,Vg=`uniform vec3 diffuse;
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
}`,Wg=`#define LAMBERT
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
}`,Xg=`#define LAMBERT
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
}`,qg=`#define MATCAP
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
}`,Yg=`#define MATCAP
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
}`,Zg=`#define NORMAL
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
}`,Qg=`#define NORMAL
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
}`,Kg=`#define PHONG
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
}`,$g=`#define PHONG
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
}`,Jg=`#define STANDARD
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
}`,jg=`#define STANDARD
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
}`,e1=`#define TOON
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
}`,t1=`#define TOON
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
}`,n1=`uniform float size;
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
}`,i1=`uniform vec3 diffuse;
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
}`,s1=`#include <common>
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
}`,r1=`uniform vec3 color;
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
}`,a1=`uniform float rotation;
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
}`,o1=`uniform vec3 diffuse;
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
}`,Ye={alphahash_fragment:R0,alphahash_pars_fragment:F0,alphamap_fragment:L0,alphamap_pars_fragment:P0,alphatest_fragment:D0,alphatest_pars_fragment:I0,aomap_fragment:U0,aomap_pars_fragment:N0,batching_pars_vertex:O0,batching_vertex:B0,begin_vertex:k0,beginnormal_vertex:z0,bsdfs:H0,iridescence_fragment:G0,bumpmap_pars_fragment:V0,clipping_planes_fragment:W0,clipping_planes_pars_fragment:X0,clipping_planes_pars_vertex:q0,clipping_planes_vertex:Y0,color_fragment:Z0,color_pars_fragment:Q0,color_pars_vertex:K0,color_vertex:$0,common:J0,defaultnormal_vertex:j0,displacementmap_pars_vertex:em,displacementmap_vertex:tm,emissivemap_fragment:nm,emissivemap_pars_fragment:im,colorspace_fragment:sm,colorspace_pars_fragment:rm,envmap_fragment:am,envmap_common_pars_fragment:om,envmap_pars_fragment:lm,envmap_pars_vertex:cm,envmap_physical_pars_fragment:Sm,envmap_vertex:hm,fog_vertex:um,fog_pars_vertex:dm,fog_fragment:fm,fog_pars_fragment:pm,gradientmap_pars_fragment:mm,lightmap_pars_fragment:gm,lights_lambert_fragment:_m,lights_lambert_pars_fragment:vm,lights_pars_begin:Mm,lights_toon_fragment:xm,lights_toon_pars_fragment:bm,lights_phong_fragment:ym,lights_phong_pars_fragment:Em,lights_physical_fragment:Am,lights_physical_pars_fragment:Tm,lights_fragment_begin:wm,lights_fragment_maps:Cm,lights_fragment_end:Rm,lightprobes_pars_fragment:Fm,logdepthbuf_fragment:Lm,logdepthbuf_pars_fragment:Pm,logdepthbuf_pars_vertex:Dm,logdepthbuf_vertex:Im,map_fragment:Um,map_pars_fragment:Nm,map_particle_fragment:Om,map_particle_pars_fragment:Bm,metalnessmap_fragment:km,metalnessmap_pars_fragment:zm,morphinstance_vertex:Hm,morphcolor_vertex:Gm,morphnormal_vertex:Vm,morphtarget_pars_vertex:Wm,morphtarget_vertex:Xm,normal_fragment_begin:qm,normal_fragment_maps:Ym,normal_pars_fragment:Zm,normal_pars_vertex:Qm,normal_vertex:Km,normalmap_pars_fragment:$m,clearcoat_normal_fragment_begin:Jm,clearcoat_normal_fragment_maps:jm,clearcoat_pars_fragment:eg,iridescence_pars_fragment:tg,opaque_fragment:ng,packing:ig,premultiplied_alpha_fragment:sg,project_vertex:rg,dithering_fragment:ag,dithering_pars_fragment:og,roughnessmap_fragment:lg,roughnessmap_pars_fragment:cg,shadowmap_pars_fragment:hg,shadowmap_pars_vertex:ug,shadowmap_vertex:dg,shadowmask_pars_fragment:fg,skinbase_vertex:pg,skinning_pars_vertex:mg,skinning_vertex:gg,skinnormal_vertex:_g,specularmap_fragment:vg,specularmap_pars_fragment:Mg,tonemapping_fragment:Sg,tonemapping_pars_fragment:xg,transmission_fragment:bg,transmission_pars_fragment:yg,uv_pars_fragment:Eg,uv_pars_vertex:Ag,uv_vertex:Tg,worldpos_vertex:wg,background_vert:Cg,background_frag:Rg,backgroundCube_vert:Fg,backgroundCube_frag:Lg,cube_vert:Pg,cube_frag:Dg,depth_vert:Ig,depth_frag:Ug,distance_vert:Ng,distance_frag:Og,equirect_vert:Bg,equirect_frag:kg,linedashed_vert:zg,linedashed_frag:Hg,meshbasic_vert:Gg,meshbasic_frag:Vg,meshlambert_vert:Wg,meshlambert_frag:Xg,meshmatcap_vert:qg,meshmatcap_frag:Yg,meshnormal_vert:Zg,meshnormal_frag:Qg,meshphong_vert:Kg,meshphong_frag:$g,meshphysical_vert:Jg,meshphysical_frag:jg,meshtoon_vert:e1,meshtoon_frag:t1,points_vert:n1,points_frag:i1,shadow_vert:s1,shadow_frag:r1,sprite_vert:a1,sprite_frag:o1};class rc extends Qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new td(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Zs(5,5,5),r=new zi({name:"CubemapFromEquirect",uniforms:Ws(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:on,blending:Us});r.uniforms.tEquirect.value=t;const a=new nn(s,r),o=t.minFilter;return t.minFilter===Hs&&(t.minFilter=rn),new sc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class ud{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new sc(1,10,null),this._boxMesh=new nn(new Zs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===ki||e.mapping===os?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fh(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Rh(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Da(n,e,t){return new rc(n,{minFilter:Hs,generateMipmaps:e,type:$n,colorSpace:Fa,depthBuffer:t})}function Qs(n,e,t){return new zi({name:n,uniforms:e,vertexShader:Ye.cube_vert,fragmentShader:t,side:on,blending:Us,depthTest:!1,depthWrite:!1})}function Rh(n){return Qs(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}const l1=256,Lh=256,c1=512;class h1{constructor(e){this._cubeMapGenerator=new ud(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Pl(6/r),16),l1),o=Math.min(2*a,Lh),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Da(a,!1,!1),i.texture.minFilter=rn);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=u1());const f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(d.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===ki||e.mapping===os?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Pl(s),Lh),c1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Da(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function u1(){return Qs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const me={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Xn={basic:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ze(0)},envMapIntensity:{value:1}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:tn([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:tn([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new ze(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:tn([me.points,me.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:tn([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:tn([me.common,me.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:tn([me.sprite,me.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distance:{uniforms:tn([me.common,me.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distance_vert,fragmentShader:Ye.distance_frag},shadow:{uniforms:tn([me.lights,me.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};Xn.physical={uniforms:tn([Xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const oa={r:0,b:0,g:0},d1=new mt,dd=new Be;dd.set(-1,0,0,0,1,0,0,0,1);function f1(n,e,t,i,s,r){const a=new ze(0);let o=s===!0?0:1,l,c,h=null,d=0,f=null,m=new WeakMap,g=null;function v(A){let S=A.isScene===!0?A.background:null;if(S&&S.isTexture){const _=S.mapping;(_===ki||_===os||_===ga||_===_a)&&A.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=u(A):S=e.get(S)}return S}function u(A){const S=A.background;let _=m.get(A);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},m.set(A,_));const y=A.backgroundBlurriness;if(_.texture!==S||_.version!==S.pmremVersion||_.blurriness!==y){const C=S.image;if(!(C&&(S.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;g===null&&(g=new h1(n)),_.renderTarget=g.fromTexture(S,y,_.renderTarget),_.texture!==S&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),S.addEventListener("dispose",_.onTextureDispose),_.texture=S),_.version=S.pmremVersion,_.blurriness=y}return _.renderTarget.texture}function p(A){let S=!1;const _=v(A);_===null?b(a,o):_&&_.isColor&&(b(_,1),S=!0);const y=n.xr.getEnvironmentBlendMode();y==="additive"?t.buffers.color.setClear(0,0,0,1,r):y==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(A,S){const _=v(S);_&&_.isCubeTexture?(c===void 0&&(c=new nn(new Zs(1,1,1),new zi({name:"BackgroundCubeMaterial",uniforms:Ws(Xn.backgroundCube.uniforms),vertexShader:Xn.backgroundCube.vertexShader,fragmentShader:Xn.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,C,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(d1.makeRotationFromEuler(S.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(dd),c.material.toneMapped=nt.getTransfer(_.colorSpace)!==dt,(h!==_||d!==_.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,d=_.version,f=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new nn(new Xa(2,2),new zi({name:"BackgroundMaterial",uniforms:Ws(Xn.background.uniforms),vertexShader:Xn.background.vertexShader,fragmentShader:Xn.background.fragmentShader,side:as,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=nt.getTransfer(_.colorSpace)!==dt,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||d!==_.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=_,d=_.version,f=n.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function b(A,S){A.getRGB(oa,sd(n)),t.buffers.color.setClear(oa.r,oa.g,oa.b,S,r)}function x(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),m=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(A,S=1){a.set(A),o=S,b(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,b(a,o)},render:p,addToRenderList:M,dispose:x}}function p1(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null);let r=s,a=!1;function o(F,D,P,O,k){let K=!1;const B=d(F,O,P,D);r!==B&&(r=B,c(r.object)),K=m(F,O,P,k),K&&g(F,O,P,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,x(F,D,P,O),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(F){return n.bindVertexArray(F)}function h(F){return n.deleteVertexArray(F)}function d(F,D,P,O){const k=O.wireframe===!0;let K=i[D.id];K===void 0&&(K={},i[D.id]=K);const B=F.isInstancedMesh===!0?F.id:0;let J=K[B];J===void 0&&(J={},K[B]=J);let X=J[P.id];X===void 0&&(X={},J[P.id]=X);let j=X[k];return j===void 0&&(j=f(l()),X[k]=j),j}function f(F){const D=[],P=[],O=[];for(let k=0;k<t;k++)D[k]=0,P[k]=0,O[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:P,attributeDivisors:O,object:F,attributes:{},index:null}}function m(F,D,P,O){const k=r.attributes,K=D.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){const _e=k[X];let Se=K[X];if(Se===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(Se=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(Se=F.instanceColor)),_e===void 0||_e.attribute!==Se||Se&&_e.data!==Se.data)return!0;B++}return r.attributesNum!==B||r.index!==O}function g(F,D,P,O){const k={},K=D.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){let _e=K[X];_e===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(_e=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(_e=F.instanceColor));const Se={};Se.attribute=_e,_e&&_e.data&&(Se.data=_e.data),k[X]=Se,B++}r.attributes=k,r.attributesNum=B,r.index=O}function v(){const F=r.newAttributes;for(let D=0,P=F.length;D<P;D++)F[D]=0}function u(F){p(F,0)}function p(F,D){const P=r.newAttributes,O=r.enabledAttributes,k=r.attributeDivisors;P[F]=1,O[F]===0&&(n.enableVertexAttribArray(F),O[F]=1),k[F]!==D&&(n.vertexAttribDivisor(F,D),k[F]=D)}function M(){const F=r.newAttributes,D=r.enabledAttributes;for(let P=0,O=D.length;P<O;P++)D[P]!==F[P]&&(n.disableVertexAttribArray(P),D[P]=0)}function b(F,D,P,O,k,K,B){B===!0?n.vertexAttribIPointer(F,D,P,k,K):n.vertexAttribPointer(F,D,P,O,k,K)}function x(F,D,P,O){v();const k=O.attributes,K=P.getAttributes(),B=D.defaultAttributeValues;for(const J in K){const X=K[J];if(X.location>=0){let j=k[J];if(j===void 0&&(J==="instanceMatrix"&&F.instanceMatrix&&(j=F.instanceMatrix),J==="instanceColor"&&F.instanceColor&&(j=F.instanceColor)),j!==void 0){const _e=j.normalized,Se=j.itemSize,$e=e.get(j);if($e===void 0)continue;const Q=$e.buffer,de=$e.type,be=$e.bytesPerElement,Fe=de===n.INT||de===n.UNSIGNED_INT||j.gpuType===Xl;if(j.isInterleavedBufferAttribute){const ve=j.data,He=ve.isInterleavedBuffer===!0?ve.stride:ve.itemSize,It=j.offset;if(ve.isInstancedInterleavedBuffer||ve.isInstancedBufferAttribute){for(let Pe=0;Pe<X.locationSize;Pe++)p(X.location+Pe,ve.meshPerAttribute);F.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let Pe=0;Pe<X.locationSize;Pe++)u(X.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let Pe=0;Pe<X.locationSize;Pe++)b(X.location+Pe,Se/X.locationSize,de,_e,He*be,(It+Se/X.locationSize*Pe)*be,Fe)}else{if(j.isInstancedBufferAttribute){for(let ve=0;ve<X.locationSize;ve++)p(X.location+ve,j.meshPerAttribute);F.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let ve=0;ve<X.locationSize;ve++)u(X.location+ve);n.bindBuffer(n.ARRAY_BUFFER,Q);for(let ve=0;ve<X.locationSize;ve++)b(X.location+ve,Se/X.locationSize,de,_e,Se*be,Se/X.locationSize*ve*be,Fe)}}else if(B!==void 0){const _e=B[J];if(_e!==void 0)switch(_e.length){case 2:n.vertexAttrib2fv(X.location,_e);break;case 3:n.vertexAttrib3fv(X.location,_e);break;case 4:n.vertexAttrib4fv(X.location,_e);break;default:n.vertexAttrib1fv(X.location,_e)}}}}M()}function A(){C();for(const F in i){const D=i[F];for(const P in D){const O=D[P];for(const k in O){const K=O[k];for(const B in K)h(K[B].object),delete K[B];delete O[k]}}delete i[F]}}function S(F){if(i[F.id]===void 0)return;const D=i[F.id];for(const P in D){const O=D[P];for(const k in O){const K=O[k];for(const B in K)h(K[B].object),delete K[B];delete O[k]}}delete i[F.id]}function _(F){for(const D in i){const P=i[D];for(const O in P){const k=P[O];if(k[F.id]===void 0)continue;const K=k[F.id];for(const B in K)h(K[B].object),delete K[B];delete k[F.id]}}}function y(F){for(const D in i){const P=i[D],O=F.isInstancedMesh===!0?F.id:0,k=P[O];if(k!==void 0){for(const K in k){const B=k[K];for(const J in B)h(B[J].object),delete B[J];delete k[K]}delete P[O],Object.keys(P).length===0&&delete i[D]}}}function C(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:w,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfObject:y,releaseStatesOfProgram:_,initAttributes:v,enableAttribute:u,disableUnusedAttributes:M}}function m1(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let m=0;m<h;m++)f+=c[m];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function g1(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Yn&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const y=_===$n&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==fn&&_!==En&&!y&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(ke("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&ke("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const m=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:m,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:u,maxAttributes:p,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:x,maxSamples:A,samples:S}}function _1(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new Ti,o=new Be,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const m=d.length!==0||f||i!==0||s;return s=f,i=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,m){const g=d.clippingPlanes,v=d.clipIntersection,u=d.clipShadows,p=n.get(d);if(!s||g===null||g.length===0||r&&!u)r?h(null):c();else{const M=r?0:i,b=M*4;let x=p.clippingState||null;l.value=x,x=h(g,f,b,m);for(let A=0;A!==b;++A)x[A]=t[A];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,f,m,g){const v=d!==null?d.length:0;let u=null;if(v!==0){if(u=l.value,g!==!0||u===null){const p=m+v*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(u===null||u.length<p)&&(u=new Float32Array(p));for(let b=0,x=m;b!==v;++b,x+=4)a.copy(d[b]).applyMatrix4(M,o),a.normal.toArray(u,x),u[x+3]=a.constant}l.value=u,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,u}}const Ph=256,v1=3,M1=20,fd=256,pd=16,S1=3,x1=new G,b1=new ze;class Ia{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ud(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:o=x1}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,f=l.autoClearColor,m=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(b1));const u=new sc(i,s,h);return u.position.copy(o),u.update(l,e),l.autoClear=d,l.autoClearColor=f,l.autoClearDepth=m,l.autoClearStencil=g,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ph,Pl(e))}_fromTexture(e,t){e.mapping===ki||e.mapping===os?this._setSize(e.image.length===0?Ph:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=Da(e,!1,!1),i=Math.log2(e)-v1;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Da(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=y1(),this._integrationMaterial=E1());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/pd);for(let a=0;a<=i;a++){const o=Ia.lodToRoughness(a,i);if(a>i-S1)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(fd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=A1());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}}function y1(){return Qs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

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
	`)}function E1(){return Qs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pd}},`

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
	`)}function A1(){return Qs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${M1}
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
	`)}function T1(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,m=!1){return f==null?null:m?a(f):r(f)}function r(f){if(f&&f.isTexture){const m=f.mapping;if(m===ga||m===_a)if(e.has(f)){const g=e.get(f).texture;return o(g,f.mapping)}else{const g=f.image;if(g&&g.height>0){const v=new rc(g.height);return v.fromEquirectangularTexture(n,f),e.set(f,v),f.addEventListener("dispose",c),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const m=f.mapping,g=m===ga||m===_a,v=m===ki||m===os;if(g||v){let u=t.get(f);const p=u!==void 0?u.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return i===null&&(i=new Ia(n)),u=g?i.fromEquirectangular(f,u):i.fromCubemap(f,u),u.texture.pmremVersion=f.pmremVersion,t.set(f,u),u.texture;if(u!==void 0)return u.texture;{const M=f.image;return g&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new Ia(n)),u=g?i.fromEquirectangular(f):i.fromCubemap(f),u.texture.pmremVersion=f.pmremVersion,t.set(f,u),f.addEventListener("dispose",h),u.texture):null}}}return f}function o(f,m){return m===ga?f.mapping=ki:m===_a&&(f.mapping=os),f}function l(f){let m=0;const g=6;for(let v=0;v<g;v++)f[v]!==void 0&&m++;return m===g}function c(f){const m=f.target;m.removeEventListener("dispose",c);const g=e.get(m);g!==void 0&&(e.delete(m),g.dispose())}function h(f){const m=f.target;m.removeEventListener("dispose",h);const g=t.get(m);g!==void 0&&(t.delete(m),g.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function w1(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&hi("WebGLRenderer: "+i+" extension not supported."),s}}}function C1(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const u in g.attributes)e.remove(g.attributes[u]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const v=r.get(g);v&&(e.remove(v),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(g){const v=g.attributes;for(const u in v)e.update(v[u],n.ARRAY_BUFFER)}function d(g){const v=g.index,u=g.attributes.position;let p=0;if(u===void 0)return;const M=v!==null?v.count:u.count-1,b=u.count>=65535?Ju:$u,x=new b(Math.ceil(M/3)*6,1),A=x.array;if(v!==null){const _=v.array;p=v.version;for(let y=0,C=0;y<M;y+=3){const w=_[y+0],F=_[y+1],D=_[y+2];A[C++]=w,A[C++]=F,A[C++]=F,A[C++]=D,A[C++]=D,A[C++]=w}}else{p=u.version;for(let _=0,y=0;_<M;_+=3){const C=_+0,w=_+1,F=_+2;A[y++]=C,A[y++]=w,A[y++]=w,A[y++]=F,A[y++]=F,A[y++]=C}}x.version=p;const S=r.get(g);S&&e.remove(S),r.set(g,x)}function f(g){const v=r.get(g);if(v){const u=g.index;u!==null&&v.version<u.version&&d(g)}else d(g);return r.get(g)}function m(){for(const g in s){const v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:f,dispose:m}}function R1(n,e,t){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){n.drawElements(i,f,r,d*a),t.update(f,i,1)}function c(d,f,m){m!==0&&(n.drawElementsInstanced(i,f,r,d*a,m),t.update(f,i,m))}function h(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,d,0,m);let v=0;for(let u=0;u<m;u++)v+=f[u];t.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function F1(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function L1(n,e,t){const i=new WeakMap,s=new xt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==d){let w=function(){y.dispose(),i.delete(o),o.removeEventListener("dispose",w)};var m=w;f!==void 0&&f.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,u=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),u===!0&&(x=3);let A=o.attributes.position.count*x,S=1;A>e.maxTextureSize&&(S=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);const _=new Float32Array(A*S*4*d),y=new Zu(_,A,S,d);y.type=En,y.needsUpdate=!0;const C=x*4;for(let F=0;F<d;F++){const D=p[F],P=M[F],O=b[F],k=A*S*4*F;for(let K=0;K<D.count;K++){const B=K*C;g===!0&&(s.fromBufferAttribute(D,K),_[k+B+0]=s.x,_[k+B+1]=s.y,_[k+B+2]=s.z,_[k+B+3]=0),v===!0&&(s.fromBufferAttribute(P,K),_[k+B+4]=s.x,_[k+B+5]=s.y,_[k+B+6]=s.z,_[k+B+7]=0),u===!0&&(s.fromBufferAttribute(O,K),_[k+B+8]=s.x,_[k+B+9]=s.y,_[k+B+10]=s.z,_[k+B+11]=O.itemSize===4?s.w:1)}}f={count:d,texture:y,size:new Qe(A,S)},i.set(o,f),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let u=0;u<c.length;u++)g+=c[u];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",v),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function P1(n,e,t,i,s){let r=new WeakMap;function a(c){const h=s.render.frame,d=c.geometry,f=e.get(c,d);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==h&&(m.update(),r.set(m,h))}return f}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const D1={[Fu]:"LINEAR_TONE_MAPPING",[Lu]:"REINHARD_TONE_MAPPING",[Pu]:"CINEON_TONE_MAPPING",[Du]:"ACES_FILMIC_TONE_MAPPING",[Uu]:"AGX_TONE_MAPPING",[Nu]:"NEUTRAL_TONE_MAPPING",[Iu]:"CUSTOM_TONE_MAPPING"};function I1(n,e,t,i,s,r){const a=new Qn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Tn;h.setAttribute("position",new Tt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Tt([0,2,0,0,2,0],2));const d=new S0({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new nn(h,d),m=new cd(-1,1,1,-1,0,1);let g=null,v=null,u=!1,p,M=null,b=[],x=!1,A=performance.now();this.setSize=function(S,_){a.setSize(S,_),o!==null&&o.setSize(S,_),l!==null&&l.setSize(S,_);for(let y=0;y<b.length;y++){const C=b[y];C.setSize&&C.setSize(S,_)}},this.setEffects=function(S){b=S,x=b.length>0&&b[0].isRenderPass===!0;const _=a.width,y=a.height;b.length>0&&o===null&&(o=new Qn(_,y,{type:$n,depthBuffer:!1,stencilBuffer:!1}),l=new Qn(_,y,{type:$n,depthBuffer:!1,stencilBuffer:!1}));const C=s===!0&&b.some(w=>w.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&c===null&&(c=new Vs(_,y),r===!0&&(c.format=ri,c.type=Gs)),a.dispose(),a.depthTexture=C?c:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let w=0;w<b.length;w++){const F=b[w];F.setSize&&F.setSize(_,y),C&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(c)}},this.begin=function(S,_){if(u||S.toneMapping===di&&b.length===0)return!1;if(M=_,_!==null){const y=_.width,C=_.height;(a.width!==y||a.height!==C)&&this.setSize(y,C)}return x===!1&&S.setRenderTarget(a),p=S.toneMapping,S.toneMapping=di,!0},this.hasRenderPass=function(){return x},this.end=function(S){S.toneMapping=p,u=!0;const _=performance.now(),y=(_-A)/1e3;A=_;let C=a,w=o;for(let F=0;F<b.length;F++){const D=b[F];D.enabled!==!1&&(D.render(S,w,C,y),D.needsSwap!==!1&&(C=w,w=w===o?l:o))}if(g!==S.outputColorSpace||v!==S.toneMapping){g=S.outputColorSpace,v=S.toneMapping,d.defines={},nt.getTransfer(g)===dt&&(d.defines.SRGB_TRANSFER="");const F=D1[v];F&&(d.defines[F]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=C.texture,S.setRenderTarget(M),S.render(f,m),M=null,u=!1},this.isCompositing=function(){return u},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const md=new Jt,gd=new Vs(1,1),_d=new nd(1),vd=new Zu,Md=new Kp,Sd=new td,Dh=[],Ih=[],Uh=new Float32Array(16),Nh=new Float32Array(9),Oh=new Float32Array(4);function Ks(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Dh[s];if(r===void 0&&(r=new Float32Array(s),Dh[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Ht(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Gt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function qa(n,e){let t=Ih[e];t===void 0&&(t=new Int32Array(e),Ih[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function U1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function N1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2fv(this.addr,e),Gt(t,e)}}function O1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ht(t,e))return;n.uniform3fv(this.addr,e),Gt(t,e)}}function B1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4fv(this.addr,e),Gt(t,e)}}function k1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;Oh.set(i),n.uniformMatrix2fv(this.addr,!1,Oh),Gt(t,i)}}function z1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;Nh.set(i),n.uniformMatrix3fv(this.addr,!1,Nh),Gt(t,i)}}function H1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ht(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Gt(t,e)}else{if(Ht(t,i))return;Uh.set(i),n.uniformMatrix4fv(this.addr,!1,Uh),Gt(t,i)}}function G1(n,e){const t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function V1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2iv(this.addr,e),Gt(t,e)}}function W1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3iv(this.addr,e),Gt(t,e)}}function X1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4iv(this.addr,e),Gt(t,e)}}function q1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Y1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;n.uniform2uiv(this.addr,e),Gt(t,e)}}function Z1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;n.uniform3uiv(this.addr,e),Gt(t,e)}}function Q1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;n.uniform4uiv(this.addr,e),Gt(t,e)}}function Ya(n){return n.version===0&&(n.compareFunction=qu,n.needsUpdate=!0),n}function K1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Ya(gd):r=md,t.setTexture2D(e||r,s)}function $1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Md,s)}function J1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Ya(_d):r=Sd,t.setTextureCube(e||r,s)}function j1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||vd,s)}function e_(n){switch(n){case 5126:return U1;case 35664:return N1;case 35665:return O1;case 35666:return B1;case 35674:return k1;case 35675:return z1;case 35676:return H1;case 5124:case 35670:return G1;case 35667:case 35671:return V1;case 35668:case 35672:return W1;case 35669:case 35673:return X1;case 5125:return q1;case 36294:return Y1;case 36295:return Z1;case 36296:return Q1;case 35678:case 36198:case 36298:case 36306:case 35682:return K1;case 35679:case 36299:case 36307:return $1;case 35680:case 36300:case 36308:case 36293:return J1;case 36289:case 36303:case 36311:case 36292:return j1}}function t_(n,e){n.uniform1fv(this.addr,e)}function n_(n,e){const t=Ks(e,this.size,2);n.uniform2fv(this.addr,t)}function i_(n,e){const t=Ks(e,this.size,3);n.uniform3fv(this.addr,t)}function s_(n,e){const t=Ks(e,this.size,4);n.uniform4fv(this.addr,t)}function r_(n,e){const t=Ks(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function a_(n,e){const t=Ks(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function o_(n,e){const t=Ks(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function l_(n,e){n.uniform1iv(this.addr,e)}function c_(n,e){n.uniform2iv(this.addr,e)}function h_(n,e){n.uniform3iv(this.addr,e)}function u_(n,e){n.uniform4iv(this.addr,e)}function d_(n,e){n.uniform1uiv(this.addr,e)}function f_(n,e){n.uniform2uiv(this.addr,e)}function p_(n,e){n.uniform3uiv(this.addr,e)}function m_(n,e){n.uniform4uiv(this.addr,e)}function g_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ya(gd):a=md;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function __(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Md,r[a])}function v_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Ya(_d):a=Sd;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function M_(n,e,t){const i=this.cache,s=e.length,r=qa(t,s);Ht(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||vd,r[a])}function S_(n){switch(n){case 5126:return t_;case 35664:return n_;case 35665:return i_;case 35666:return s_;case 35674:return r_;case 35675:return a_;case 35676:return o_;case 5124:case 35670:return l_;case 35667:case 35671:return c_;case 35668:case 35672:return h_;case 35669:case 35673:return u_;case 5125:return d_;case 36294:return f_;case 36295:return p_;case 36296:return m_;case 35678:case 36198:case 36298:case 36306:case 35682:return g_;case 35679:case 36299:case 36307:return __;case 35680:case 36300:case 36308:case 36293:return v_;case 36289:case 36303:case 36311:case 36292:return M_}}class x_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=e_(t.type)}}class b_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=S_(t.type)}}class y_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const Uo=/(\w+)(\])?(\[|\.)?/g;function Bh(n,e){n.seq.push(e),n.map[e.id]=e}function E_(n,e,t){const i=n.name,s=i.length;for(Uo.lastIndex=0;;){const r=Uo.exec(i),a=Uo.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Bh(t,c===void 0?new x_(o,n,e):new b_(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new y_(o),Bh(t,d)),t=d}}}class ba{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);E_(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function kh(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const A_=37297;let T_=0;function w_(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const zh=new Be;function C_(n){nt._getMatrix(zh,nt.workingColorSpace,n);const e=`mat3( ${zh.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(n)){case La:return[e,"LinearTransferOETF"];case dt:return[e,"sRGBTransferOETF"];default:return ke("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Hh(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+w_(n.getShaderSource(e),o)}else return r}function R_(n,e){const t=C_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const F_={[Fu]:"Linear",[Lu]:"Reinhard",[Pu]:"Cineon",[Du]:"ACESFilmic",[Uu]:"AgX",[Nu]:"Neutral",[Iu]:"Custom"};function L_(n,e){const t=F_[e];return t===void 0?(ke("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const la=new G;function P_(){nt.getLuminanceCoefficients(la);const n=la.x.toFixed(4),e=la.y.toFixed(4),t=la.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function D_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(cr).join(`
`)}function I_(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function U_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function cr(n){return n!==""}function Gh(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Vh(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const N_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dl(n){return n.replace(N_,O_)}function O_(n,e){const t=Ye[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Dl(t)}const B_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wh(n){return n.replace(B_,k_)}function k_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Xh(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const z_={[ma]:"SHADOWMAP_TYPE_PCF",[lr]:"SHADOWMAP_TYPE_VSM"};function H_(n){return z_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const G_={[os]:"ENVMAP_MODE_REFRACTION"};function V_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":G_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const W_={[Ru]:"ENVMAP_BLENDING_MULTIPLY",[Tp]:"ENVMAP_BLENDING_MIX",[wp]:"ENVMAP_BLENDING_ADD"};function X_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":W_[n.combine]||"ENVMAP_BLENDING_NONE"}function q_(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=H_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=V_(t),d=X_(t),f=D_(t),m=I_(r),g=s.createProgram();let v,u,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),v.length>0&&(v+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),u.length>0&&(u+=`
`)):(v=[Xh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(cr).join(`
`),u=[Xh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==di?"#define TONE_MAPPING":"",t.toneMapping!==di?Ye.tonemapping_pars_fragment:"",t.toneMapping!==di?L_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,R_("linearToOutputTexel",t.outputColorSpace),P_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(cr).join(`
`)),a=Dl(a),a=Gh(a,t),a=Vh(a,t),o=Dl(o),o=Gh(o,t),o=Vh(o,t),a=Wh(a),o=Wh(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,u=["#define varying in",t.glslVersion===Jc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Jc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const M=p+v+a,b=p+u+o,x=kh(s,s.VERTEX_SHADER,M),A=kh(s,s.FRAGMENT_SHADER,b);s.attachShader(g,x),s.attachShader(g,A),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function S(w){if(n.debug.checkShaderErrors){const F=s.getProgramInfoLog(g)||"",D=s.getShaderInfoLog(x)||"",P=s.getShaderInfoLog(A)||"",O=F.trim(),k=D.trim(),K=P.trim();let B=!0,J=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,x,A);else{const X=Hh(s,x,"vertex"),j=Hh(s,A,"fragment");ot("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+O+`
`+X+`
`+j)}else O!==""?ke("WebGLProgram: Program Info Log:",O):(k===""||K==="")&&(J=!1);J&&(w.diagnostics={runnable:B,programLog:O,vertexShader:{log:k,prefix:v},fragmentShader:{log:K,prefix:u}})}s.deleteShader(x),s.deleteShader(A),_=new ba(s,g),y=U_(s,g)}let _;this.getUniforms=function(){return _===void 0&&S(this),_};let y;this.getAttributes=function(){return y===void 0&&S(this),y};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(g,A_)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=T_++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=x,this.fragmentShader=A,this}let Y_=0;class Z_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Q_(e),t.set(e,i)),i}}class Q_{constructor(e){this.id=Y_++,this.code=e,this.usedTimes=0}}function K_(n){return n===ls||n===Ca||n===Ra}function $_(n,e,t,i,s,r){const a=new Qu,o=new Z_,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,y,C,w,F,D){const P=w.fog,O=F.geometry,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?w.environment:null,K=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,B=e.get(_.envMap||k,K),J=f[_.type];let X=i.precision;_.precision!==null&&(X=i.getMaxPrecision(_.precision),X!==_.precision&&ke("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));const j=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,_e=j!==void 0?j.length:0;let Se=0;O.morphAttributes.position!==void 0&&(Se=1),O.morphAttributes.normal!==void 0&&(Se=2),O.morphAttributes.color!==void 0&&(Se=3);let $e,Q,de,be;if(J){const pe=Xn[J];$e=pe.vertexShader,Q=pe.fragmentShader}else{$e=_.vertexShader,Q=_.fragmentShader;const pe=o.getVertexShaderStage(_),qe=o.getFragmentShaderStage(_);o.update(_,pe,qe),de=pe.id,be=qe.id}const Fe=n.getRenderTarget(),ve=n.state.buffers.depth.getReversed(),He=F.isInstancedMesh===!0,It=F.isBatchedMesh===!0,Pe=!!_.map,ht=!!_.matcap,bt=!!B,je=bt&&B.isPMREMTexture===!0,Wt=!!_.aoMap,wt=!!_.lightMap,gn=!!_.bumpMap&&_.wireframe===!1,yt=!!_.normalMap,wn=!!_.displacementMap,Xt=!!_.emissiveMap,ln=!!_.metalnessMap,_n=!!_.roughnessMap,vn=_.anisotropy>0,N=_.clearcoat>0,Mn=_.diffuseRoughness>0,Et=_.dispersion>0,At=_.retroreflectivity>0,oe=_.iridescence>0,Bt=_.sheen>0,De=_.transmission>0,Oe=vn&&!!_.anisotropyMap,R=N&&!!_.clearcoatMap,E=N&&!!_.clearcoatNormalMap,z=N&&!!_.clearcoatRoughnessMap,ee=Mn&&!!_.diffuseRoughnessMap,$=oe&&!!_.iridescenceMap,re=oe&&!!_.iridescenceThicknessMap,le=Bt&&!!_.sheenColorMap,Y=Bt&&!!_.sheenRoughnessMap,Z=!!_.specularMap,ae=!!_.specularColorMap,xe=!!_.specularIntensityMap,L=De&&!!_.transmissionMap,q=De&&!!_.thicknessMap,te=!!_.gradientMap,se=!!_.alphaMap,ue=_.alphaTest>0,fe=!!_.alphaHash,Ie=!!_.extensions;let ne=di;_.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(ne=n.toneMapping);const We=je?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,we={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:$e,fragmentShader:Q,defines:_.defines,customVertexShaderID:de,customFragmentShaderID:be,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:It,batchingColor:It&&F._colorsTexture!==null,instancing:He,instancingColor:He&&F.instanceColor!==null,instancingMorph:He&&F.morphTexture!==null,outputColorSpace:Fe===null?n.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Pe,matcap:ht,envMap:bt,envMapMode:bt&&B.mapping,envMapPMREM:je,envMapMaxLod:je?We.length-1:null,envMapSize:je?We[0].width:null,aoMap:Wt,lightMap:wt,bumpMap:gn,normalMap:yt,displacementMap:wn,emissiveMap:Xt,normalMapObjectSpace:yt&&_.normalMapType===Fp,normalMapTangentSpace:yt&&_.normalMapType===Fl,packedNormalMap:yt&&_.normalMapType===Fl&&K_(_.normalMap.format),metalnessMap:ln,roughnessMap:_n,anisotropy:vn,anisotropyMap:Oe,clearcoat:N,clearcoatMap:R,clearcoatNormalMap:E,clearcoatRoughnessMap:z,diffuseRoughness:Mn,diffuseRoughnessMap:ee,dispersion:Et,retroreflection:At,iridescence:oe,iridescenceMap:$,iridescenceThicknessMap:re,sheen:Bt,sheenColorMap:le,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:ae,specularIntensityMap:xe,transmission:De,transmissionMap:L,thicknessMap:q,gradientMap:te,opaque:_.transparent===!1&&_.blending===gr&&_.alphaToCoverage===!1,alphaMap:se,alphaTest:ue,alphaHash:fe,combine:_.combine,mapUv:Pe&&m(_.map.channel),aoMapUv:Wt&&m(_.aoMap.channel),lightMapUv:wt&&m(_.lightMap.channel),bumpMapUv:gn&&m(_.bumpMap.channel),normalMapUv:yt&&m(_.normalMap.channel),displacementMapUv:wn&&m(_.displacementMap.channel),emissiveMapUv:Xt&&m(_.emissiveMap.channel),metalnessMapUv:ln&&m(_.metalnessMap.channel),roughnessMapUv:_n&&m(_.roughnessMap.channel),anisotropyMapUv:Oe&&m(_.anisotropyMap.channel),clearcoatMapUv:R&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:E&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&m(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&m(_.diffuseRoughnessMap.channel),iridescenceMapUv:$&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:re&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:le&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:Y&&m(_.sheenRoughnessMap.channel),specularMapUv:Z&&m(_.specularMap.channel),specularColorMapUv:ae&&m(_.specularColorMap.channel),specularIntensityMapUv:xe&&m(_.specularIntensityMap.channel),transmissionMapUv:L&&m(_.transmissionMap.channel),thicknessMapUv:q&&m(_.thicknessMap.channel),alphaMapUv:se&&m(_.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(yt||vn),vertexNormals:!!O.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!O.attributes.uv&&(Pe||se),fog:!!P,useFog:_.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||O.attributes.normal===void 0&&yt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ve,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:_e,morphTextureStride:Se,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:ne,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&nt.getTransfer(_.map.colorSpace)===dt,decodeVideoTextureEmissive:Xt&&_.emissiveMap.isVideoTexture===!0&&nt.getTransfer(_.emissiveMap.colorSpace)===dt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===si,flipSided:_.side===on,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ie&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&_.extensions.multiDraw===!0||It)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return we.vertexUv1s=l.has(1),we.vertexUv2s=l.has(2),we.vertexUv3s=l.has(3),l.clear(),we}function v(_){const y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(const C in _.defines)y.push(C),y.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(u(y,_),p(y,_)),y.push(_.customProgramCacheKey),y.join()}function u(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapPMREM),_.push(y.envMapMaxLod),_.push(y.envMapSize),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.diffuseRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.numSunLights),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numSunLightShadows),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbeGrids),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function p(_,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.retroreflection&&a.enable(24),y.diffuseRoughness&&a.enable(25),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),y.packedNormalMap&&a.enable(22),y.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),y.numLightProbeGrids>0&&a.enable(22),y.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function M(_){const y=f[_.type];let C;if(y){const w=Xn[y];C=rd.clone(w.uniforms)}else C=_.uniforms;return C}function b(_,y){let C=h.get(y);return C!==void 0?++C.usedTimes:(C=new q_(n,y,_,s),c.push(C),h.set(y,C)),C}function x(_){if(--_.usedTimes===0){const y=c.indexOf(_);c[y]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function A(_){o.remove(_)}function S(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:M,acquireProgram:b,releaseProgram:x,releaseShaderCache:A,programs:c,dispose:S}}function J_(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function j_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function qh(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Yh(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let m=0;return f.isInstancedMesh&&(m+=2),f.isSkinnedMesh&&(m+=1),m}function o(f,m,g,v,u,p){let M=n[e];return M===void 0?(M={id:f.id,object:f,geometry:m,material:g,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:u,group:p},n[e]=M):(M.id=f.id,M.object=f,M.geometry=m,M.material=g,M.materialVariant=a(f),M.groupOrder=v,M.renderOrder=f.renderOrder,M.z=u,M.group=p),e++,M}function l(f,m,g,v,u,p,M){M.reversedDepth===!0&&(u=-u);const b=o(f,m,g,v,u,p);g.transmission>0?i.push(b):g.transparent===!0?s.push(b):t.push(b)}function c(f,m,g,v,u,p){const M=o(f,m,g,v,u,p);g.transmission>0?i.unshift(M):g.transparent===!0?s.unshift(M):t.unshift(M)}function h(f,m){t.length>1&&t.sort(f||j_),i.length>1&&i.sort(m||qh),s.length>1&&s.sort(m||qh)}function d(){for(let f=e,m=n.length;f<m;f++){const g=n[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function e2(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new Yh,n.set(i,[a])):s>=r.length?(a=new Yh,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function t2(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new G,color:new ze};break;case"SpotLight":t={position:new G,direction:new G,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function n2(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let i2=0;function s2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function r2(n){const e=new t2,t=n2(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new G,r=new mt,a=new mt;function o(c){let h=0,d=0,f=0,m=0,g=0,v=0,u=0,p=0,M=0,b=0,x=0,A=0,S=0,_=0,y=0,C=0;c.sort(s2);for(let F=0,D=c.length;F<D;F++){const P=c[F],O=P.color,k=P.intensity,K=P.distance;let B=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ls?B=P.shadow.map.texture:B=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=O.r*k,d+=O.g*k,f+=O.b*k;else if(P.isSunLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[g]=j,i.sunShadowMap[g]=B;const _e=X.getViewportCount();for(let Se=0;Se<_e;Se++)i.sunShadowMatrix[v+Se]=X.getMatrix(Se),i.sunShadowCascade[v+Se]=X._cascadeData[Se];v+=_e,g++}i.sun[m]=J,m++}else if(P.isDirectionalLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.directionalShadow[u]=j,i.directionalShadowMap[u]=B,i.directionalShadowMatrix[u]=P.shadow.matrix,A++}i.directional[u]=J,u++}else if(P.isSpotLight){const J=e.get(P);J.position.setFromMatrixPosition(P.matrixWorld),J.color.copy(O).multiplyScalar(k),J.distance=K,J.coneCos=Math.cos(P.angle),J.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),J.decay=P.decay,i.spot[M]=J;const X=P.shadow;if(P.map&&(i.spotLightMap[y]=P.map,y++,X.updateMatrices(P),P.castShadow&&C++),i.spotLightMatrix[M]=X.matrix,P.castShadow){const j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.spotShadow[M]=j,i.spotShadowMap[M]=B,_++}M++}else if(P.isRectAreaLight){const J=e.get(P);J.color.copy(O).multiplyScalar(k),J.halfWidth.set(P.width*.5,0,0),J.halfHeight.set(0,P.height*.5,0),i.rectArea[b]=J,b++}else if(P.isPointLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),J.distance=P.distance,J.decay=P.decay,P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,i.pointShadow[p]=j,i.pointShadowMap[p]=B,i.pointShadowMatrix[p]=P.shadow.matrix,S++}i.point[p]=J,p++}else if(P.isHemisphereLight){const J=e.get(P);J.skyColor.copy(P.color).multiplyScalar(k),J.groundColor.copy(P.groundColor).multiplyScalar(k),i.hemi[x]=J,x++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=f;const w=i.hash;(w.sunLength!==m||w.directionalLength!==u||w.pointLength!==p||w.spotLength!==M||w.rectAreaLength!==b||w.hemiLength!==x||w.numSunShadows!==g||w.numDirectionalShadows!==A||w.numPointShadows!==S||w.numSpotShadows!==_||w.numSpotMaps!==y)&&(i.sun.length=m,i.directional.length=u,i.spot.length=M,i.rectArea.length=b,i.point.length=p,i.hemi.length=x,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+y-C,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=C,w.sunLength=m,w.directionalLength=u,w.pointLength=p,w.spotLength=M,w.rectAreaLength=b,w.hemiLength=x,w.numSunShadows=g,w.numDirectionalShadows=A,w.numPointShadows=S,w.numSpotShadows=_,w.numSpotMaps=y,i.version=i2++)}function l(c,h){let d=0,f=0,m=0,g=0,v=0,u=0;const p=h.matrixWorldInverse;for(let M=0,b=c.length;M<b;M++){const x=c[M];if(x.isSunLight){const A=i.sun[d];A.direction.setFromMatrixPosition(x.matrixWorld),A.direction.transformDirection(p),d++}else if(x.isDirectionalLight){const A=i.directional[f];A.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(p),f++}else if(x.isSpotLight){const A=i.spot[g];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(p),A.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(p),g++}else if(x.isRectAreaLight){const A=i.rectArea[v];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(p),a.identity(),r.copy(x.matrixWorld),r.premultiply(p),a.extractRotation(r),A.halfWidth.set(x.width*.5,0,0),A.halfHeight.set(0,x.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),v++}else if(x.isPointLight){const A=i.point[m];A.position.setFromMatrixPosition(x.matrixWorld),A.position.applyMatrix4(p),m++}else if(x.isHemisphereLight){const A=i.hemi[u];A.direction.setFromMatrixPosition(x.matrixWorld),A.direction.transformDirection(p),u++}}}return{setup:o,setupView:l,state:i}}function Zh(n){const e=new r2(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){i.push(d)}function l(){e.setup(t),s.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function c(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function a2(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Zh(n),e.set(s,[o])):r>=a.length?(o=new Zh(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const o2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,l2=`uniform sampler2D shadow_pass;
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
}`,c2=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],h2=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Qh=new mt,rr=new G,No=new G;function u2(n,e,t){let i=new yr;const s=new Qe,r=new Qe,a=new xt,o=new x0,l=new b0,c={},h=t.maxTextureSize,d={[as]:on,[on]:as,[si]:si},f=new zi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:o2,fragmentShader:l2}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const g=new Tn;g.setAttribute("position",new Ni(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new nn(g,f),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ma;let p=this.type;this.render=function(S,_,y){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||S.length===0)return;this.type===op&&(ke("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ma);const C=n.getRenderTarget(),w=n.getActiveCubeFace(),F=n.getActiveMipmapLevel(),D=n.state;D.setBlending(Us),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const P=p!==this.type;P&&_.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(k=>k.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,k=S.length;O<k;O++){const K=S[O],B=K.shadow;if(B===void 0){ke("WebGLShadowMap:",K,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const J=B.getFrameExtents();s.multiply(J),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,B.mapSize.y=r.y));const X=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=X,B.map===null||P===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===lr){if(K.isPointLight){ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Qn(s.x,s.y,{format:ls,type:$n,minFilter:rn,magFilter:rn,generateMipmaps:!1}),B.map.texture.name=K.name+".shadowMap",B.map.depthTexture=new Vs(s.x,s.y,En),B.map.depthTexture.name=K.name+".shadowMapDepth",B.map.depthTexture.format=vi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Rt,B.map.depthTexture.magFilter=Rt}else K.isPointLight?(B.map=new rc(s.x),B.map.depthTexture=new nd(s.x,Kn)):(B.map=new Qn(s.x,s.y),B.map.depthTexture=new Vs(s.x,s.y,Kn)),B.map.depthTexture.name=K.name+".shadowMap",B.map.depthTexture.format=vi,this.type===ma?(B.map.depthTexture.compareFunction=X?Xu:Wu,B.map.depthTexture.minFilter=rn,B.map.depthTexture.magFilter=rn):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Rt,B.map.depthTexture.magFilter=Rt);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);const j=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();K.isPointLight!==!0&&B.updateMatrices(K,y);const _e=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:y.layers;for(let Se=0;Se<j;Se++){const $e=B.getCamera(Se);if(K.isPointLight){const Q=B.camera,de=B.matrix,be=K.distance||Q.far;be!==Q.far&&(Q.far=be,Q.updateProjectionMatrix()),rr.setFromMatrixPosition(K.matrixWorld),Q.position.copy(rr),No.copy(Q.position),No.add(c2[Se]),Q.up.copy(h2[Se]),Q.lookAt(No),Q.updateMatrixWorld(),de.makeTranslation(-rr.x,-rr.y,-rr.z),Qh.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Qh,Q.coordinateSystem,Q.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,Se),n.clear();else{Se===0&&(n.setRenderTarget(B.map),n.clear());const Q=B.getViewport(Se);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),D.viewport(a)}i=B.getFrustum(Se),x(_,y,$e,K,_e,this.type)}B.isPointLightShadow!==!0&&this.type===lr&&M(B,y),B.needsUpdate=!1}p=this.type,u.needsUpdate=!1,n.setRenderTarget(C,w,F)};function M(S,_){const y=e.update(v);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,m.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),S.mapPass===null?S.mapPass=new Qn(s.x,s.y,{format:ls,type:$n}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),f.uniforms.shadow_pass.value=S.map.depthTexture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(_,null,y,f,v,null),m.uniforms.shadow_pass.value=S.mapPass.texture,m.uniforms.resolution.value.set(S.map.width,S.map.height),m.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(_,null,y,m,v,null)}function b(S,_,y,C){let w=null;const F=y.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(F!==void 0)w=F;else if(w=y.isPointLight===!0?l:o,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const D=w.uuid,P=_.uuid;let O=c[D];O===void 0&&(O={},c[D]=O);let k=O[P];k===void 0&&(k=w.clone(),O[P]=k,_.addEventListener("dispose",A)),w=k}if(w.visible=_.visible,w.wireframe=_.wireframe,C===lr?w.side=_.shadowSide!==null?_.shadowSide:_.side:w.side=_.shadowSide!==null?_.shadowSide:d[_.side],w.alphaMap=_.alphaMap,w.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,w.map=_.map,w.clipShadows=_.clipShadows,w.clippingPlanes=_.clippingPlanes,w.clipIntersection=_.clipIntersection,w.displacementMap=_.displacementMap,w.displacementScale=_.displacementScale,w.displacementBias=_.displacementBias,w.wireframeLinewidth=_.wireframeLinewidth,w.linewidth=_.linewidth,y.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const D=n.properties.get(w);D.light=y}return w}function x(S,_,y,C,w,F){if(S.visible===!1)return;if(S.layers.test(w)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&F===lr)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,S.matrixWorld);const O=e.update(S),k=S.material;if(Array.isArray(k)){const K=O.groups;for(let B=0,J=K.length;B<J;B++){const X=K[B],j=k[X.materialIndex];if(j&&j.visible){const _e=b(S,j,C,F);S.onBeforeShadow(n,S,_,y,O,_e,X),n.renderBufferDirect(y,null,O,_e,S,X),S.onAfterShadow(n,S,_,y,O,_e,X)}}}else if(k.visible){const K=b(S,k,C,F);S.onBeforeShadow(n,S,_,y,O,K,null),n.renderBufferDirect(y,null,O,K,S,null),S.onAfterShadow(n,S,_,y,O,K,null)}}const P=S.children;for(let O=0,k=P.length;O<k;O++)x(P[O],_,y,C,w,F)}function A(S){S.target.removeEventListener("dispose",A);for(const y in c){const C=c[y],w=S.target.uuid;w in C&&(C[w].dispose(),delete C[w])}}}function d2(n,e){function t(){let L=!1;const q=new xt;let te=null;const se=new xt(0,0,0,0);return{setMask:function(ue){te!==ue&&!L&&(n.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){L=ue},setClear:function(ue,fe,Ie,ne,We){We===!0&&(ue*=ne,fe*=ne,Ie*=ne),q.set(ue,fe,Ie,ne),se.equals(q)===!1&&(n.clearColor(ue,fe,Ie,ne),se.copy(q))},reset:function(){L=!1,te=null,se.set(-1,0,0,0)}}}function i(){let L=!1,q=!1,te=null,se=null,ue=null;return{setReversed:function(fe){if(q!==fe){const Ie=e.get("EXT_clip_control");fe?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),q=fe;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return q},setTest:function(fe){fe?ve(n.DEPTH_TEST):He(n.DEPTH_TEST)},setMask:function(fe){te!==fe&&!L&&(n.depthMask(fe),te=fe)},setFunc:function(fe){if(q&&(fe=Hp[fe]),se!==fe){switch(fe){case Xo:n.depthFunc(n.NEVER);break;case qo:n.depthFunc(n.ALWAYS);break;case Yo:n.depthFunc(n.LESS);break;case Sr:n.depthFunc(n.LEQUAL);break;case Zo:n.depthFunc(n.EQUAL);break;case Qo:n.depthFunc(n.GEQUAL);break;case Ko:n.depthFunc(n.GREATER);break;case $o:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}se=fe}},setLocked:function(fe){L=fe},setClear:function(fe){ue!==fe&&(ue=fe,q&&(fe=1-fe),n.clearDepth(fe))},reset:function(){L=!1,te=null,se=null,ue=null,q=!1}}}function s(){let L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,We=null;return{setTest:function(we){L||(we?ve(n.STENCIL_TEST):He(n.STENCIL_TEST))},setMask:function(we){q!==we&&!L&&(n.stencilMask(we),q=we)},setFunc:function(we,pe,qe){(te!==we||se!==pe||ue!==qe)&&(n.stencilFunc(we,pe,qe),te=we,se=pe,ue=qe)},setOp:function(we,pe,qe){(fe!==we||Ie!==pe||ne!==qe)&&(n.stencilOp(we,pe,qe),fe=we,Ie=pe,ne=qe)},setLocked:function(we){L=we},setClear:function(we){We!==we&&(n.clearStencil(we),We=we)},reset:function(){L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,We=null}}}const r=new t,a=new i,o=new s;let l={};const c=new WeakMap;let h={},d={},f={},m=new WeakMap,g=[],v=null,u=!1,p=null,M=null,b=null,x=null,A=null,S=null,_=null,y=new ze(0,0,0),C=0,w=!1,F=null,D=null,P=null,O=null,k=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,J=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),B=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),B=J>=2);let j=null,_e={};const Se=n.getParameter(n.SCISSOR_BOX),$e=n.getParameter(n.VIEWPORT),Q=new xt().fromArray(Se),de=new xt().fromArray($e);function be(L,q,te,se){const ue=new Uint8Array(4),fe=n.createTexture();n.bindTexture(L,fe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ie=0;Ie<te;Ie++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(q,0,n.RGBA,1,1,se,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(q+Ie,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return fe}const Fe={};Fe[n.TEXTURE_2D]=be(n.TEXTURE_2D,n.TEXTURE_2D,1),Fe[n.TEXTURE_CUBE_MAP]=be(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[n.TEXTURE_2D_ARRAY]=be(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Fe[n.TEXTURE_3D]=be(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ve(n.DEPTH_TEST),a.setFunc(Sr),yt(!1),wn(qc),ve(n.CULL_FACE),wt(Us);function ve(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function He(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function It(L,q){return L===n.FRAMEBUFFER?f[n.DRAW_FRAMEBUFFER]===q&&f[n.READ_FRAMEBUFFER]===q?!1:(n.bindFramebuffer(n.FRAMEBUFFER,q),f[n.DRAW_FRAMEBUFFER]=q,f[n.READ_FRAMEBUFFER]=q,!0):f[L]===q?!1:(n.bindFramebuffer(L,q),f[L]=q,!0)}function Pe(L){return L===n.FRAMEBUFFER&&(L=n.DRAW_FRAMEBUFFER),f[L]||null}function ht(L,q){let te=g,se=!1;if(L){te=m.get(q),te===void 0&&(te=[],m.set(q,te));const ue=L.textures;if(te.length!==ue.length||te[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ie=ue.length;fe<Ie;fe++)te[fe]=n.COLOR_ATTACHMENT0+fe;te.length=ue.length,se=!0}}else te[0]!==n.BACK&&(te[0]=n.BACK,se=!0);se&&n.drawBuffers(te)}function bt(L){return v!==L?(n.useProgram(L),v=L,!0):!1}const je={[Ps]:n.FUNC_ADD,[cp]:n.FUNC_SUBTRACT,[hp]:n.FUNC_REVERSE_SUBTRACT};je[up]=n.MIN,je[dp]=n.MAX;const Wt={[fp]:n.ZERO,[pp]:n.ONE,[mp]:n.SRC_COLOR,[wu]:n.SRC_ALPHA,[xp]:n.SRC_ALPHA_SATURATE,[Mp]:n.DST_COLOR,[_p]:n.DST_ALPHA,[gp]:n.ONE_MINUS_SRC_COLOR,[Cu]:n.ONE_MINUS_SRC_ALPHA,[Sp]:n.ONE_MINUS_DST_COLOR,[vp]:n.ONE_MINUS_DST_ALPHA,[bp]:n.CONSTANT_COLOR,[yp]:n.ONE_MINUS_CONSTANT_COLOR,[Ep]:n.CONSTANT_ALPHA,[Ap]:n.ONE_MINUS_CONSTANT_ALPHA};function wt(L,q,te,se,ue,fe,Ie,ne,We,we){if(L===Us){u===!0&&(He(n.BLEND),u=!1);return}if(u===!1&&(ve(n.BLEND),u=!0),L!==lp){if(L!==p||we!==w){if((M!==Ps||A!==Ps)&&(n.blendEquation(n.FUNC_ADD),M=Ps,A=Ps),we)switch(L){case gr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Yc:n.blendFunc(n.ONE,n.ONE);break;case Zc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ot("WebGLState: Invalid blending: ",L);break}else switch(L){case gr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Yc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Zc:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Qc:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",L);break}b=null,x=null,S=null,_=null,y.set(0,0,0),C=0,p=L,w=we}return}ue=ue||q,fe=fe||te,Ie=Ie||se,(q!==M||ue!==A)&&(n.blendEquationSeparate(je[q],je[ue]),M=q,A=ue),(te!==b||se!==x||fe!==S||Ie!==_)&&(n.blendFuncSeparate(Wt[te],Wt[se],Wt[fe],Wt[Ie]),b=te,x=se,S=fe,_=Ie),(ne.equals(y)===!1||We!==C)&&(n.blendColor(ne.r,ne.g,ne.b,We),y.copy(ne),C=We),p=L,w=!1}function gn(L,q){L.side===si?He(n.CULL_FACE):ve(n.CULL_FACE);let te=L.side===on;q&&(te=!te),yt(te),L.blending===gr&&L.transparent===!1?wt(Us):wt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);const se=L.stencilWrite;o.setTest(se),se&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),ln(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ve(n.SAMPLE_ALPHA_TO_COVERAGE):He(n.SAMPLE_ALPHA_TO_COVERAGE)}function yt(L){F!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),F=L)}function wn(L){L!==rp?(ve(n.CULL_FACE),L!==D&&(L===qc?n.cullFace(n.BACK):L===ap?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):He(n.CULL_FACE),D=L}function Xt(L){L!==P&&(B&&n.lineWidth(L),P=L)}function ln(L,q,te){L?(ve(n.POLYGON_OFFSET_FILL),(O!==q||k!==te)&&(O=q,k=te,a.getReversed()&&(q=-q,te=-te),n.polygonOffset(q,te))):He(n.POLYGON_OFFSET_FILL)}function _n(L){L?ve(n.SCISSOR_TEST):He(n.SCISSOR_TEST)}function vn(L){L===void 0&&(L=n.TEXTURE0+K-1),j!==L&&(n.activeTexture(L),j=L)}function N(L,q,te){te===void 0&&(j===null?te=n.TEXTURE0+K-1:te=j);let se=_e[te];se===void 0&&(se={type:void 0,texture:void 0},_e[te]=se),(se.type!==L||se.texture!==q)&&(j!==te&&(n.activeTexture(te),j=te),n.bindTexture(L,q||Fe[L]),se.type=L,se.texture=q)}function Mn(){const L=_e[j];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Et(){try{n.compressedTexImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function At(){try{n.compressedTexImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function oe(){try{n.texSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Bt(){try{n.texSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function De(){try{n.compressedTexSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Oe(){try{n.compressedTexSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function R(){try{n.texStorage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function E(){try{n.texStorage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function z(){try{n.texImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function ee(){try{n.texImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function $(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function re(L,q){d[L]!==q&&(n.pixelStorei(L,q),d[L]=q)}function le(L){Q.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),Q.copy(L))}function Y(L){de.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),de.copy(L))}function Z(L,q){let te=c.get(q);te===void 0&&(te=new WeakMap,c.set(q,te));let se=te.get(L);se===void 0&&(se=n.getUniformBlockIndex(q,L.name),n.uniformBlockBinding(q,se,se),te.set(L,se))}function ae(L,q,te){const ue=c.get(q).get(L);l[ue]!==te&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,te),l[ue]=te)}function xe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},j=null,_e={},f={},l={},m=new WeakMap,g=[],v=null,u=!1,p=null,M=null,b=null,x=null,A=null,S=null,_=null,y=new ze(0,0,0),C=0,w=!1,F=null,D=null,P=null,O=null,k=null,Q.set(0,0,n.canvas.width,n.canvas.height),de.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ve,disable:He,bindFramebuffer:It,getBoundFramebuffer:Pe,drawBuffers:ht,useProgram:bt,setBlending:wt,setMaterial:gn,setFlipSided:yt,setCullFace:wn,setLineWidth:Xt,setPolygonOffset:ln,setScissorTest:_n,activeTexture:vn,bindTexture:N,unbindTexture:Mn,compressedTexImage2D:Et,compressedTexImage3D:At,texImage2D:z,texImage3D:ee,pixelStorei:re,getParameter:$,updateUBOMapping:Z,uniformBlockBinding:ae,texStorage2D:R,texStorage3D:E,texSubImage2D:oe,texSubImage3D:Bt,compressedTexSubImage2D:De,compressedTexSubImage3D:Oe,scissor:le,viewport:Y,reset:xe}}function f2(n,e,t,i,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Qe,h=new WeakMap,d=new Set;let f;const m=new WeakMap,g=new Set,v=new FinalizationRegistry(R=>g.delete(R));let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,E){return u?new OffscreenCanvas(R,E):Pa("canvas")}function M(R,E,z){let ee=1;const $=Oe(R);if(($.width>z||$.height>z)&&(ee=z/Math.max($.width,$.height)),ee<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const re=Math.floor(ee*$.width),le=Math.floor(ee*$.height);f===void 0&&(f=p(re,le));const Y=E?p(re,le):f;return Y.width=re,Y.height=le,Y.getContext("2d").drawImage(R,0,0,re,le),ke("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+re+"x"+le+")."),Y}else return"data"in R&&ke("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),R;return R}function b(R){return R.type===En&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function x(R){n.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(R,E,z,ee,$,re=!1){if(R!==null){if(n[R]!==void 0)return n[R];ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=E;if(E===n.RED&&(z===n.FLOAT&&(Y=n.R32F),z===n.HALF_FLOAT&&(Y=n.R16F),z===n.UNSIGNED_BYTE&&(Y=n.R8),z===n.UNSIGNED_SHORT&&le&&(Y=le.R16_EXT),z===n.SHORT&&le&&(Y=le.R16_SNORM_EXT)),E===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.R8UI),z===n.UNSIGNED_SHORT&&(Y=n.R16UI),z===n.UNSIGNED_INT&&(Y=n.R32UI),z===n.BYTE&&(Y=n.R8I),z===n.SHORT&&(Y=n.R16I),z===n.INT&&(Y=n.R32I)),E===n.RG&&(z===n.FLOAT&&(Y=n.RG32F),z===n.HALF_FLOAT&&(Y=n.RG16F),z===n.UNSIGNED_BYTE&&(Y=n.RG8),z===n.UNSIGNED_SHORT&&le&&(Y=le.RG16_EXT),z===n.SHORT&&le&&(Y=le.RG16_SNORM_EXT)),E===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RG8UI),z===n.UNSIGNED_SHORT&&(Y=n.RG16UI),z===n.UNSIGNED_INT&&(Y=n.RG32UI),z===n.BYTE&&(Y=n.RG8I),z===n.SHORT&&(Y=n.RG16I),z===n.INT&&(Y=n.RG32I)),E===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),z===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),z===n.UNSIGNED_INT&&(Y=n.RGB32UI),z===n.BYTE&&(Y=n.RGB8I),z===n.SHORT&&(Y=n.RGB16I),z===n.INT&&(Y=n.RGB32I)),E===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),z===n.UNSIGNED_INT&&(Y=n.RGBA32UI),z===n.BYTE&&(Y=n.RGBA8I),z===n.SHORT&&(Y=n.RGBA16I),z===n.INT&&(Y=n.RGBA32I)),E===n.RGB&&(z===n.UNSIGNED_SHORT&&le&&(Y=le.RGB16_EXT),z===n.SHORT&&le&&(Y=le.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),E===n.RGBA){const Z=re?La:nt.getTransfer($);z===n.FLOAT&&(Y=n.RGBA32F),z===n.HALF_FLOAT&&(Y=n.RGBA16F),z===n.UNSIGNED_BYTE&&(Y=Z===dt?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&le&&(Y=le.RGBA16_EXT),z===n.SHORT&&le&&(Y=le.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function _(R,E){let z;return R?E===null||E===Kn||E===Gs?z=n.DEPTH24_STENCIL8:E===En?z=n.DEPTH32F_STENCIL8:E===xr&&(z=n.DEPTH24_STENCIL8,ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Kn||E===Gs?z=n.DEPTH_COMPONENT24:E===En?z=n.DEPTH_COMPONENT32F:E===xr&&(z=n.DEPTH_COMPONENT16),z}function y(R,E){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==Rt&&R.minFilter!==rn?Math.log2(Math.max(E.width,E.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?E.mipmaps.length:1}function C(R){const E=new WeakRef(R);i.get(R).__ref=E,g.add(E),v.register(R,E,E)}function w(R){const E=i.get(R).__ref;E!==void 0&&(g.delete(E),v.unregister(E))}function F(R){P(R.target)}function D(R){O(R.target)}function P(R){R.removeEventListener("dispose",F),w(R),K(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&d.delete(R)}function O(R){R.removeEventListener("dispose",D),w(R),J(R)}function k(){for(const R of g){const E=R.deref();E!==void 0&&(E.isRenderTarget===!0?O(E):P(E))}g.clear(),d.clear()}function K(R){const E=i.get(R);if(E.__webglInit===void 0)return;const z=R.source,ee=m.get(z);if(ee){const $=ee[E.__cacheKey];$.usedTimes--,$.usedTimes===0&&B(R),Object.keys(ee).length===0&&m.delete(z)}i.remove(R)}function B(R){const E=i.get(R);n.deleteTexture(E.__webglTexture);const z=R.source,ee=m.get(z);delete ee[E.__cacheKey],a.memory.textures--}function J(R){const E=i.get(R);E.__depthDisposeCallback&&E.__depthDisposeCallback();const z=R.depthTexture;if(z&&z.renderTarget===R&&P(z),R.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(E.__webglFramebuffer[$]))for(let re=0;re<E.__webglFramebuffer[$].length;re++)n.deleteFramebuffer(E.__webglFramebuffer[$][re]);else n.deleteFramebuffer(E.__webglFramebuffer[$]);E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer[$])}else{if(Array.isArray(E.__webglFramebuffer))for(let $=0;$<E.__webglFramebuffer.length;$++)n.deleteFramebuffer(E.__webglFramebuffer[$]);else n.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&n.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let $=0;$<E.__webglColorRenderbuffer.length;$++)E.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(E.__webglColorRenderbuffer[$]);E.__webglDepthRenderbuffer&&n.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const ee=R.textures;for(let $=0,re=ee.length;$<re;$++){const le=i.get(ee[$]);le.__webglTexture&&(n.deleteTexture(le.__webglTexture),a.memory.textures--),i.remove(ee[$])}i.remove(R)}let X=0;function j(){X=0}function _e(){return X}function Se(R){X=R}function $e(){const R=X;return R>=s.maxTextures&&ke("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,R}function Q(R){const E=[];return E.push(R.wrapS),E.push(R.wrapT),E.push(R.wrapR||0),E.push(R.magFilter),E.push(R.minFilter),E.push(R.anisotropy),E.push(R.internalFormat),E.push(R.format),E.push(R.type),E.push(R.generateMipmaps),E.push(R.mipmapsAutoUpdate),E.push(R.premultiplyAlpha),E.push(R.flipY),E.push(R.unpackAlignment),E.push(R.colorSpace),E.join()}function de(R,E){const z=i.get(R);if(R.isVideoTexture&&Bt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&z.__version!==R.version){const ee=R.image;if(ee===null)ke("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)ke("WebGLRenderer: Texture marked for update but image is incomplete");else{wt(z,R,E);return}}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+E)}function be(R,E){const z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){wt(z,R,E);return}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+E)}function Fe(R,E){const z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){wt(z,R,E);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+E)}function ve(R,E){const z=i.get(R);if(R.version>0&&z.__version!==R.version){gn(z,R,E);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+E)}const He={[Jo]:n.REPEAT,[ci]:n.CLAMP_TO_EDGE,[jo]:n.MIRRORED_REPEAT},It={[Rt]:n.NEAREST,[oo]:n.NEAREST_MIPMAP_NEAREST,[Kc]:n.NEAREST_MIPMAP_LINEAR,[rn]:n.LINEAR,[Cp]:n.LINEAR_MIPMAP_NEAREST,[Hs]:n.LINEAR_MIPMAP_LINEAR},Pe={[Pp]:n.NEVER,[qu]:n.ALWAYS,[Dp]:n.LESS,[Wu]:n.LEQUAL,[Ip]:n.EQUAL,[Xu]:n.GEQUAL,[Up]:n.GREATER,[Np]:n.NOTEQUAL};function ht(R,E){let z=E.magFilter,ee=E.minFilter;if(E.type===En&&E.format!==vi&&E.format!==ri&&e.has("OES_texture_float_linear")===!1&&((z!==Rt||ee!==Rt&&ee!==oo)&&hi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=Rt,ee=ee!==Rt&&ee!==rn&&E.mipmaps.length>0?oo:Rt),n.texParameteri(R,n.TEXTURE_WRAP_S,He[E.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,He[E.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,He[E.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,It[z]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,It[ee]),E.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,Pe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Rt||E.minFilter!==Kc&&E.minFilter!==Hs||E.type===En&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||i.get(E).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy}}}function bt(R,E){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,E.addEventListener("dispose",F),C(E));const ee=E.source;let $=m.get(ee);$===void 0&&($={},m.set(ee,$));const re=Q(E);if(re!==R.__cacheKey){$[re]===void 0&&($[re]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[re].usedTimes++;const le=$[R.__cacheKey];le!==void 0&&($[R.__cacheKey].usedTimes--,le.usedTimes===0&&B(E)),R.__cacheKey=re,R.__webglTexture=$[re].texture}return z}function je(R,E,z){return Math.floor(Math.floor(R/z)/E)}function Wt(R,E,z,ee){const re=R.updateRanges;if(re.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,E.width,E.height,z,ee,E.data);else{re.sort((xe,L)=>xe.start-L.start);let le=0;for(let xe=1;xe<re.length;xe++){const L=re[le],q=re[xe],te=L.start+L.count,se=je(q.start,E.width,4),ue=je(L.start,E.width,4);q.start<=te+1&&se===ue&&je(q.start+q.count-1,E.width,4)===se?L.count=Math.max(L.count,q.start+q.count-L.start):(++le,re[le]=q)}re.length=le+1;const Y=t.getParameter(n.UNPACK_ROW_LENGTH),Z=t.getParameter(n.UNPACK_SKIP_PIXELS),ae=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,E.width);for(let xe=0,L=re.length;xe<L;xe++){const q=re[xe],te=Math.floor(q.start/4),se=Math.ceil(q.count/4),ue=te%E.width,fe=Math.floor(te/E.width),Ie=se,ne=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(n.UNPACK_SKIP_ROWS,fe),t.texSubImage2D(n.TEXTURE_2D,0,ue,fe,Ie,ne,z,ee,E.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Y),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(n.UNPACK_SKIP_ROWS,ae)}}function wt(R,E,z){let ee=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ee=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ee=n.TEXTURE_3D);const $=bt(R,E),re=E.source;t.bindTexture(ee,R.__webglTexture,n.TEXTURE0+z);const le=i.get(re);if(re.version!==le.__version||$===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){const ne=nt.getPrimaries(nt.workingColorSpace),We=E.colorSpace===Fi?null:nt.getPrimaries(E.colorSpace),we=E.colorSpace===Fi||ne===We?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment);let Z=M(E.image,!1,s.maxTextureSize);Z=De(E,Z);const ae=r.convert(E.format,E.colorSpace),xe=r.convert(E.type);let L=S(E.internalFormat,ae,xe,E.normalized,E.colorSpace,E.isVideoTexture);ht(ee,E);let q;const te=E.mipmaps,se=E.isVideoTexture!==!0,ue=le.__version===void 0||$===!0,fe=re.dataReady,Ie=y(E,Z);if(E.isDepthTexture)L=_(E.format===ri,E.type),ue&&(se?t.texStorage2D(n.TEXTURE_2D,1,L,Z.width,Z.height):t.texImage2D(n.TEXTURE_2D,0,L,Z.width,Z.height,0,ae,xe,null));else if(E.isDataTexture)if(te.length>0){se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,We=te.length;ne<We;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data);E.generateMipmaps=!1}else se?(ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,Z.width,Z.height),fe&&Wt(E,Z,ae,xe)):t.texImage2D(n.TEXTURE_2D,0,L,Z.width,Z.height,0,ae,xe,Z.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){se&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,te[0].width,te[0].height,Z.depth);for(let ne=0,We=te.length;ne<We;ne++)if(q=te[ne],E.format!==Yn)if(ae!==null)if(se){if(fe)if(E.layerUpdates.size>0){const we=Ch(q.width,q.height,E.format,E.type);for(const pe of E.layerUpdates){const qe=q.data.subarray(pe*we/q.data.BYTES_PER_ELEMENT,(pe+1)*we/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,pe,q.width,q.height,1,ae,qe)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,ae,q.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Z.depth,0,q.data,0,0);else ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?fe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,ae,xe,q.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Z.depth,0,ae,xe,q.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,We=te.length;ne<We;ne++)q=te[ne],E.format!==Yn?ae!==null?se?fe&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,q.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,q.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data)}else if(E.isDataArrayTexture)if(se){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,Z.width,Z.height,Z.depth),fe)if(E.layerUpdates.size>0){const ne=Ch(Z.width,Z.height,E.format,E.type);for(const We of E.layerUpdates){const we=Z.data.subarray(We*ne/Z.data.BYTES_PER_ELEMENT,(We+1)*ne/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,We,Z.width,Z.height,1,ae,xe,we)}E.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ae,xe,Z.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,L,Z.width,Z.height,Z.depth,0,ae,xe,Z.data);else if(E.isData3DTexture)se?(ue&&t.texStorage3D(n.TEXTURE_3D,Ie,L,Z.width,Z.height,Z.depth),fe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ae,xe,Z.data)):t.texImage3D(n.TEXTURE_3D,0,L,Z.width,Z.height,Z.depth,0,ae,xe,Z.data);else if(E.isFramebufferTexture){if(ue)if(se)t.texStorage2D(n.TEXTURE_2D,Ie,L,Z.width,Z.height);else{let ne=Z.width,We=Z.height;for(let we=0;we<Ie;we++)t.texImage2D(n.TEXTURE_2D,we,L,ne,We,0,ae,xe,null),ne>>=1,We>>=1}}else if(E.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const ne=n.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==ne){ne.appendChild(Z),d.add(E),ne.onpaint=qe=>{const Ut=qe.changedElements;for(const Cn of d)Ut.includes(Cn.image)&&(Cn.needsUpdate=!0)},ne.requestPaint();return}let We;try{We=ne.getElementImageDefaultSize(Z)}catch(qe){if(qe.name!=="InvalidStateError")throw qe;ne.requestPaint();return}const we=Math.ceil(We.width),pe=Math.ceil(We.height);if(we===0||pe===0)return;(ue||R.__width!==we||R.__height!==pe)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,we,pe,0,n.RGBA,n.UNSIGNED_BYTE,null),R.__width=we,R.__height=pe),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,Z,{width:we,height:pe}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(te.length>0){if(se&&ue){const ne=Oe(te[0]);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}for(let ne=0,We=te.length;ne<We;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,ae,xe,q):t.texImage2D(n.TEXTURE_2D,ne,L,ae,xe,q);E.generateMipmaps=!1}else if(se){if(ue){const ne=Oe(Z);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}fe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ae,xe,Z)}else t.texImage2D(n.TEXTURE_2D,0,L,ae,xe,Z);b(E)&&E.mipmapsAutoUpdate===!0&&x(ee),le.__version=re.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function gn(R,E,z){if(E.image.length!==6)return;const ee=bt(R,E),$=E.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+z);const re=i.get($);if($.version!==re.__version||ee===!0){t.activeTexture(n.TEXTURE0+z);const le=nt.getPrimaries(nt.workingColorSpace),Y=E.colorSpace===Fi?null:nt.getPrimaries(E.colorSpace),Z=E.colorSpace===Fi||le===Y?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const ae=E.isCompressedTexture||E.image[0].isCompressedTexture,xe=E.image[0]&&E.image[0].isDataTexture,L=[];for(let pe=0;pe<6;pe++)!ae&&!xe?L[pe]=M(E.image[pe],!0,s.maxCubemapSize):L[pe]=xe?E.image[pe].image:E.image[pe],L[pe]=De(E,L[pe]);const q=L[0],te=r.convert(E.format,E.colorSpace),se=r.convert(E.type);let ue=S(E.internalFormat,te,se,E.normalized,E.colorSpace);const fe=E.isVideoTexture!==!0,Ie=re.__version===void 0||ee===!0,ne=$.dataReady;let We=y(E,q);ht(n.TEXTURE_CUBE_MAP,E);let we;if(E.isDepthTexture){if(ue=_(E.format===ri,E.type),Ie)if(fe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ue,q.width,q.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,q.width,q.height,0,te,se,null)}else if(ae){fe&&Ie&&t.texStorage2D(n.TEXTURE_CUBE_MAP,We,ue,q.width,q.height);for(let pe=0;pe<6;pe++){we=L[pe].mipmaps;for(let qe=0;qe<we.length;qe++){const Ut=we[qe];E.format!==Yn?te!==null?fe?ne&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,0,0,Ut.width,Ut.height,te,Ut.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,ue,Ut.width,Ut.height,0,Ut.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,0,0,Ut.width,Ut.height,te,se,Ut.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe,ue,Ut.width,Ut.height,0,te,se,Ut.data)}}}else{if(we=E.mipmaps,fe&&Ie){we.length>0&&We++;const pe=Oe(L[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,We,ue,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(xe){fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,L[pe].width,L[pe].height,te,se,L[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,L[pe].width,L[pe].height,0,te,se,L[pe].data);for(let qe=0;qe<we.length;qe++){const Cn=we[qe].image[pe].image;fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,0,0,Cn.width,Cn.height,te,se,Cn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,ue,Cn.width,Cn.height,0,te,se,Cn.data)}}else{fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,te,se,L[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,te,se,L[pe]);for(let qe=0;qe<we.length;qe++){const Ut=we[qe];fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,0,0,te,se,Ut.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,qe+1,ue,te,se,Ut.image[pe])}}}b(E)&&E.mipmapsAutoUpdate===!0&&x(n.TEXTURE_CUBE_MAP),re.__version=$.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function yt(R,E,z,ee,$,re){const le=r.convert(z.format,z.colorSpace),Y=r.convert(z.type),Z=S(z.internalFormat,le,Y,z.normalized,z.colorSpace),ae=i.get(E),xe=i.get(z);if(xe.__renderTarget=E,!ae.__hasExternalTextures){const L=Math.max(1,E.width>>re),q=Math.max(1,E.height>>re);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?t.texImage3D($,re,Z,L,q,E.depth,0,le,Y,null):t.texImage2D($,re,Z,L,q,0,le,Y,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ee,$,xe.__webglTexture,0,At(E)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ee,$,xe.__webglTexture,re),t.bindFramebuffer(n.FRAMEBUFFER,null)}function wn(R,E,z){if(n.bindRenderbuffer(n.RENDERBUFFER,R),E.depthBuffer){const ee=E.depthTexture,$=ee&&ee.isDepthTexture?ee.type:null,re=_(E.stencilBuffer,$),le=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;oe(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(E),re,E.width,E.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(E),re,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,re,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,le,n.RENDERBUFFER,R)}else{const ee=E.textures;for(let $=0;$<ee.length;$++){const re=ee[$],le=r.convert(re.format,re.colorSpace),Y=r.convert(re.type),Z=S(re.internalFormat,le,Y,re.normalized,re.colorSpace);oe(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(E),Z,E.width,E.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(E),Z,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,Z,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Xt(R,E,z){const ee=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const $=i.get(E.depthTexture);$.__renderTarget=E;const re=ee?E.depthTexture.image[0]:E.depthTexture.image;(!$.__webglTexture||re.width!==E.width||re.height!==E.height)&&(re.width=E.width,re.height=E.height,E.depthTexture.needsUpdate=!0),ee?ve(E.depthTexture,0):de(E.depthTexture,0);const le=$.__webglTexture,Y=At(E),Z=ee?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,ae=E.depthTexture.format===ri?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(E.depthTexture.format===vi)oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Z,le,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Z,le,0);else if(E.depthTexture.format===ri)oe(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Z,le,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Z,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ln(R){const E=i.get(R),z=R.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==R.depthTexture){const ee=R.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ee){const $=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ee.removeEventListener("dispose",$)};ee.addEventListener("dispose",$),E.__depthDisposeCallback=$}E.__boundDepthTexture=ee}if(R.depthTexture&&!E.__autoAllocateDepthBuffer)if(z)for(let ee=0;ee<6;ee++)Xt(E.__webglFramebuffer[ee],R,ee);else R.texture.mipmaps.length>0?Xt(E.__webglFramebuffer[0],R,0):Xt(E.__webglFramebuffer,R,0);else if(z){E.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[ee]),E.__webglDepthbuffer[ee]===void 0)E.__webglDepthbuffer[ee]=n.createRenderbuffer(),wn(E.__webglDepthbuffer[ee],R,!1);else{const $=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=E.__webglDepthbuffer[ee];n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=n.createRenderbuffer(),wn(E.__webglDepthbuffer,R,!1);else{const $=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=E.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function _n(R,E,z){const ee=i.get(R);E!==void 0&&yt(ee.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&ln(R)}function vn(R){const E=R.texture,z=i.get(R),ee=i.get(E);R.addEventListener("dispose",D),C(R);const $=R.textures,re=R.isWebGLCubeRenderTarget===!0,le=$.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture()),ee.__version=E.version,a.memory.textures++),re){z.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(E.mipmaps.length>0){z.__webglFramebuffer[Y]=[];for(let Z=0;Z<E.mipmaps.length;Z++)z.__webglFramebuffer[Y][Z]=n.createFramebuffer()}else z.__webglFramebuffer[Y]=n.createFramebuffer()}else{if(E.mipmaps.length>0){z.__webglFramebuffer=[];for(let Y=0;Y<E.mipmaps.length;Y++)z.__webglFramebuffer[Y]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(le)for(let Y=0,Z=$.length;Y<Z;Y++){const ae=i.get($[Y]);ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&oe(R)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Y=0;Y<$.length;Y++){const Z=$[Y];z.__webglColorRenderbuffer[Y]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[Y]);const ae=r.convert(Z.format,Z.colorSpace),xe=r.convert(Z.type),L=S(Z.internalFormat,ae,xe,Z.normalized,Z.colorSpace,R.isXRRenderTarget===!0),q=At(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,q,L,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Y,n.RENDERBUFFER,z.__webglColorRenderbuffer[Y])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),wn(z.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(re){t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),ht(n.TEXTURE_CUBE_MAP,E);for(let Y=0;Y<6;Y++)if(E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(z.__webglFramebuffer[Y][Z],R,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else yt(z.__webglFramebuffer[Y],R,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);b(E)?x(n.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(le){for(let Y=0,Z=$.length;Y<Z;Y++){const ae=$[Y],xe=i.get(ae);let L=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(L=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(L,xe.__webglTexture),ht(L,ae),yt(z.__webglFramebuffer,R,ae,n.COLOR_ATTACHMENT0+Y,L,0),b(ae)&&x(L)}t.unbindTexture()}else{let Y=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Y=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Y,ee.__webglTexture),ht(Y,E),E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(z.__webglFramebuffer[Z],R,E,n.COLOR_ATTACHMENT0,Y,Z);else yt(z.__webglFramebuffer,R,E,n.COLOR_ATTACHMENT0,Y,0);b(E)?x(Y):E.mipmaps.length>0&&n.texParameteri(Y,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&ln(R)}function N(R){const E=R.textures;for(let z=0,ee=E.length;z<ee;z++){const $=E[z];if(b($)&&$.mipmapsAutoUpdate===!0){const re=A(R),le=i.get($).__webglTexture;t.bindTexture(re,le),x(re),t.unbindTexture()}}}const Mn=[];function Et(R){if(R.samples>0){if(oe(R)===!1){const E=R.textures,z=R.width,ee=R.height;let $=n.COLOR_BUFFER_BIT;const re=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=i.get(R),Y=E.length>1;if(Y)for(let ae=0;ae<E.length;ae++)t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<E.length;ae++){if(R.resolveDepthBuffer&&(R.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),Y){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(E[ae]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,xe,0)}n.blitFramebuffer(0,0,z,ee,0,0,z,ee,$,n.NEAREST),l===!0&&(Mn.length=0,Mn.push(n.COLOR_ATTACHMENT0+ae),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Mn.push(re),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Mn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Y)for(let ae=0;ae<E.length;ae++){t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(E[ae]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const E=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[E])}}}function At(R){return Math.min(s.maxSamples,R.samples)}function oe(R){const E=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Bt(R){const E=a.render.frame;h.get(R)!==E&&(h.set(R,E),R.update())}function De(R,E){const z=R.colorSpace,ee=R.format,$=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==Fa&&z!==Fi&&(nt.getTransfer(z)===dt?(ee!==Yn||$!==fn)&&ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",z)),E}function Oe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=$e,this.resetTextureUnits=j,this.getTextureUnits=_e,this.setTextureUnits=Se,this.setTexture2D=de,this.setTexture2DArray=be,this.setTexture3D=Fe,this.setTextureCube=ve,this.rebindTextures=_n,this.setupRenderTarget=vn,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=ln,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=oe,this.dispose=k}function p2(n,e){function t(i,s=Fi){let r;const a=nt.getTransfer(s);if(i===fn)return n.UNSIGNED_BYTE;if(i===ql)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Yl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===zu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Hu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Bu)return n.BYTE;if(i===ku)return n.SHORT;if(i===xr)return n.UNSIGNED_SHORT;if(i===Xl)return n.INT;if(i===Kn)return n.UNSIGNED_INT;if(i===En)return n.FLOAT;if(i===$n)return n.HALF_FLOAT;if(i===Gu)return n.ALPHA;if(i===Vu)return n.RGB;if(i===Yn)return n.RGBA;if(i===vi)return n.DEPTH_COMPONENT;if(i===ri)return n.DEPTH_STENCIL;if(i===Zl)return n.RED;if(i===Ql)return n.RED_INTEGER;if(i===ls)return n.RG;if(i===Kl)return n.RG_INTEGER;if(i===$l)return n.RGBA_INTEGER;if(i===va||i===Ma||i===Sa||i===xa)if(a===dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===va)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===va)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===xa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===el||i===tl||i===nl||i===il)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===el)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===tl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===nl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===il)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===sl||i===rl||i===al||i===ol||i===ll||i===Ca||i===cl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===sl||i===rl)return a===dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===al)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ol)return r.COMPRESSED_R11_EAC;if(i===ll)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Ca)return r.COMPRESSED_RG11_EAC;if(i===cl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===hl||i===ul||i===dl||i===fl||i===pl||i===ml||i===gl||i===_l||i===vl||i===Ml||i===Sl||i===xl||i===bl||i===yl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===hl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ul)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===dl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===fl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===pl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ml)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===gl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===_l)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===vl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ml)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Sl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===xl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===bl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===yl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===El||i===Al||i===Tl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===El)return a===dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Al)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===wl||i===Cl||i===Ra||i===Rl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===wl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Cl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ra)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Rl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Gs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const m2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,g2=`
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

}`;class _2{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new id(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new zi({vertexShader:m2,fragmentShader:g2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nn(new Xa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class v2 extends us{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,m=null,g=null;const v=typeof XRWebGLBinding<"u",u=new _2,p={},M=t.getContextAttributes();let b=null,x=null;const A=[],S=[],_=new Qe;let y=null,C=null;const w=new Un;w.viewport=new xt;const F=new Un;F.viewport=new xt;const D=[w,F],P=new T0;let O=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let de=A[Q];return de===void 0&&(de=new Mo,A[Q]=de),de.getTargetRaySpace()},this.getControllerGrip=function(Q){let de=A[Q];return de===void 0&&(de=new Mo,A[Q]=de),de.getGripSpace()},this.getHand=function(Q){let de=A[Q];return de===void 0&&(de=new Mo,A[Q]=de),de.getHandSpace()};function K(Q){const de=S.indexOf(Q.inputSource);if(de===-1)return;const be=A[de];be!==void 0&&(be.update(Q.inputSource,Q.frame,c||a),be.dispatchEvent({type:Q.type,data:Q.inputSource}))}function B(){s.removeEventListener("select",K),s.removeEventListener("selectstart",K),s.removeEventListener("selectend",K),s.removeEventListener("squeeze",K),s.removeEventListener("squeezestart",K),s.removeEventListener("squeezeend",K),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",J);for(let Q=0;Q<A.length;Q++){const de=S[Q];de!==null&&(S[Q]=null,A[Q].disconnect(de))}O=null,k=null,u.reset();for(const Q in p)delete p[Q];if(e.setRenderTarget(b),m=null,f=null,d=null,s=null,x=null,$e.stop(),i.isPresenting=!1,e.setPixelRatio(y),e.setSize(_.width,_.height,!1),C!==null){const Q=C.camera;Q.fov=C.fov,Q.zoom=C.zoom,Q.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,i.isPresenting===!0&&ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",K),s.addEventListener("selectstart",K),s.addEventListener("selectend",K),s.addEventListener("squeeze",K),s.addEventListener("squeezestart",K),s.addEventListener("squeezeend",K),s.addEventListener("end",B),s.addEventListener("inputsourceschange",J),M.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(_),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Fe=null,ve=null;M.depth&&(ve=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=M.stencil?ri:vi,Fe=M.stencil?Gs:Kn);const He={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(He),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),x=new Qn(f.textureWidth,f.textureHeight,{format:Yn,type:fn,depthTexture:new Vs(f.textureWidth,f.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const be={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),x=new Qn(m.framebufferWidth,m.framebufferHeight,{format:Yn,type:fn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),$e.setContext(s),$e.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function J(Q){for(let de=0;de<Q.removed.length;de++){const be=Q.removed[de],Fe=S.indexOf(be);Fe>=0&&(S[Fe]=null,A[Fe].disconnect(be))}for(let de=0;de<Q.added.length;de++){const be=Q.added[de];let Fe=S.indexOf(be);if(Fe===-1){for(let He=0;He<A.length;He++)if(He>=S.length){S.push(be),Fe=He;break}else if(S[He]===null){S[He]=be,Fe=He;break}if(Fe===-1)break}const ve=A[Fe];ve&&ve.connect(be)}}function X(Q,de){de===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(de.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let de=Q.near,be=Q.far;u.texture!==null&&(u.depthNear>0&&(de=u.depthNear),u.depthFar>0&&(be=u.depthFar)),P.near=F.near=w.near=de,P.far=F.far=w.far=be,(O!==P.near||k!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),O=P.near,k=P.far),P.layers.mask=Q.layers.mask|6,w.layers.mask=P.layers.mask&-5,F.layers.mask=P.layers.mask&-3;const Fe=Q.parent,ve=P.cameras;X(P,Fe);for(let He=0;He<ve.length;He++)X(ve[He],Fe);P.projectionMatrix.copy(w.projectionMatrix),P.projectionMatrixInverse.copy(w.projectionMatrixInverse),C===null&&Q.isPerspectiveCamera&&(C={camera:Q,fov:Q.fov,zoom:Q.zoom}),j(Q,P,Fe)};function j(Q,de,be){be===null?Q.matrix.copy(de.matrixWorld):(Q.matrix.copy(be.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(de.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(de.projectionMatrix),Q.projectionMatrixInverse.copy(de.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Ll*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(f===null&&m===null))return l},this.setFoveation=function(Q){l=Q,f!==null&&(f.fixedFoveation=Q),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=Q)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(P)},this.getCameraTexture=function(Q){return p[Q]};let _e=null;function Se(Q,de){if(h=de.getViewerPose(c||a),g=de,h!==null){const be=h.views;m!==null&&(e.setRenderTargetFramebuffer(x,m.framebuffer),e.setRenderTarget(x));let Fe=!1;be.length!==P.cameras.length&&(P.cameras.length=0,Fe=!0);for(let Pe=0;Pe<be.length;Pe++){const ht=be[Pe];let bt=null;if(m!==null)bt=m.getViewport(ht);else{const Wt=d.getViewSubImage(f,ht);bt=Wt.viewport,Pe===0&&(e.setRenderTargetTextures(x,Wt.colorTexture,Wt.depthStencilTexture),e.setRenderTarget(x))}let je=D[Pe];je===void 0&&(je=new Un,je.layers.enable(Pe),je.viewport=new xt,D[Pe]=je),je.matrix.fromArray(ht.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(ht.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(bt.x,bt.y,bt.width,bt.height),Pe===0&&(P.matrix.copy(je.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Fe===!0&&P.cameras.push(je)}const ve=s.enabledFeatures;if(ve&&ve.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=i.getBinding();const Pe=d.getDepthInformation(be[0]);Pe&&Pe.isValid&&Pe.texture&&u.init(Pe,s.renderState)}if(ve&&ve.includes("camera-access")&&v){e.state.unbindTexture(),d=i.getBinding();for(let Pe=0;Pe<be.length;Pe++){const ht=be[Pe].camera;if(ht){let bt=p[ht];bt||(bt=new id,p[ht]=bt);const je=d.getCameraImage(ht);bt.sourceTexture=je}}}}for(let be=0;be<A.length;be++){const Fe=S[be],ve=A[be];Fe!==null&&ve!==void 0&&ve.update(Fe,de,c||a)}_e&&_e(Q,de),de.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:de}),g=null}const $e=new hd;$e.setAnimationLoop(Se),this.setAnimationLoop=function(Q){_e=Q},this.dispose=function(){}}}const M2=new mt,xd=new Be;xd.set(-1,0,0,0,1,0,0,0,1);function S2(n,e){function t(u,p){u.matrixAutoUpdate===!0&&u.updateMatrix(),p.value.copy(u.matrix)}function i(u,p){p.color.getRGB(u.fogColor.value,sd(n)),p.isFog?(u.fogNear.value=p.near,u.fogFar.value=p.far):p.isFogExp2&&(u.fogDensity.value=p.density)}function s(u,p,M,b,x){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(u,p):p.isMeshLambertMaterial?(r(u,p),p.envMap&&(u.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(u,p),d(u,p)):p.isMeshPhongMaterial?(r(u,p),h(u,p),p.envMap&&(u.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(u,p),f(u,p),p.isMeshPhysicalMaterial&&m(u,p,x)):p.isMeshMatcapMaterial?(r(u,p),g(u,p)):p.isMeshDepthMaterial?r(u,p):p.isMeshDistanceMaterial?(r(u,p),v(u,p)):p.isMeshNormalMaterial?r(u,p):p.isLineBasicMaterial?(a(u,p),p.isLineDashedMaterial&&o(u,p)):p.isPointsMaterial?l(u,p,M,b):p.isSpriteMaterial?c(u,p):p.isShadowMaterial?(u.color.value.copy(p.color),u.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(u,p){u.opacity.value=p.opacity,p.color&&u.diffuse.value.copy(p.color),p.emissive&&u.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(u.map.value=p.map,t(p.map,u.mapTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.bumpMap&&(u.bumpMap.value=p.bumpMap,t(p.bumpMap,u.bumpMapTransform),u.bumpScale.value=p.bumpScale,p.side===on&&(u.bumpScale.value*=-1)),p.normalMap&&(u.normalMap.value=p.normalMap,t(p.normalMap,u.normalMapTransform),u.normalScale.value.copy(p.normalScale),p.side===on&&u.normalScale.value.negate()),p.displacementMap&&(u.displacementMap.value=p.displacementMap,t(p.displacementMap,u.displacementMapTransform),u.displacementScale.value=p.displacementScale,u.displacementBias.value=p.displacementBias),p.emissiveMap&&(u.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,u.emissiveMapTransform)),p.specularMap&&(u.specularMap.value=p.specularMap,t(p.specularMap,u.specularMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest);const M=e.get(p),b=M.envMap,x=M.envMapRotation;b&&(u.envMap.value=b,u.envMapRotation.value.setFromMatrix4(M2.makeRotationFromEuler(x)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(xd),u.reflectivity.value=p.reflectivity,u.ior.value=p.ior,u.refractionRatio.value=p.refractionRatio),p.lightMap&&(u.lightMap.value=p.lightMap,u.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,u.lightMapTransform)),p.aoMap&&(u.aoMap.value=p.aoMap,u.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,u.aoMapTransform))}function a(u,p){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,p.map&&(u.map.value=p.map,t(p.map,u.mapTransform))}function o(u,p){u.dashSize.value=p.dashSize,u.totalSize.value=p.dashSize+p.gapSize,u.scale.value=p.scale}function l(u,p,M,b){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,u.size.value=p.size*M,u.scale.value=b*.5,p.map&&(u.map.value=p.map,t(p.map,u.uvTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest)}function c(u,p){u.diffuse.value.copy(p.color),u.opacity.value=p.opacity,u.rotation.value=p.rotation,p.map&&(u.map.value=p.map,t(p.map,u.mapTransform)),p.alphaMap&&(u.alphaMap.value=p.alphaMap,t(p.alphaMap,u.alphaMapTransform)),p.alphaTest>0&&(u.alphaTest.value=p.alphaTest)}function h(u,p){u.specular.value.copy(p.specular),u.shininess.value=Math.max(p.shininess,1e-4)}function d(u,p){p.gradientMap&&(u.gradientMap.value=p.gradientMap)}function f(u,p){u.metalness.value=p.metalness,p.metalnessMap&&(u.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,u.metalnessMapTransform)),u.roughness.value=p.roughness,p.roughnessMap&&(u.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,u.roughnessMapTransform)),p.envMap&&(u.envMapIntensity.value=p.envMapIntensity)}function m(u,p,M){u.ior.value=p.ior,p.diffuseRoughness>0&&(u.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(u.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,u.diffuseRoughnessMapTransform))),p.sheen>0&&(u.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),u.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(u.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,u.sheenColorMapTransform)),p.sheenRoughnessMap&&(u.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,u.sheenRoughnessMapTransform))),p.clearcoat>0&&(u.clearcoat.value=p.clearcoat,u.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(u.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,u.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(u.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===on&&u.clearcoatNormalScale.value.negate())),p.dispersion>0&&(u.dispersion.value=p.dispersion),p.retroreflectivity>0&&(u.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(u.iridescence.value=p.iridescence,u.iridescenceIOR.value=p.iridescenceIOR,u.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,u.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(u.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,u.iridescenceMapTransform)),p.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),p.transmission>0&&(u.transmission.value=p.transmission,u.transmissionSamplerMap.value=M.texture,u.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(u.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,u.transmissionMapTransform)),u.thickness.value=p.thickness,p.thicknessMap&&(u.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=p.attenuationDistance,u.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(u.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(u.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=p.specularIntensity,u.specularColor.value.copy(p.specularColor),p.specularColorMap&&(u.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,u.specularColorMapTransform)),p.specularIntensityMap&&(u.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,u.specularIntensityMapTransform))}function g(u,p){p.matcap&&(u.matcap.value=p.matcap)}function v(u,p){const M=e.get(p).light;u.referencePosition.value.setFromMatrixPosition(M.matrixWorld),u.nearDistance.value=M.shadow.camera.near,u.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function x2(n,e,t,i){let s={},r={};function a(M,b){const x=b.program;i.uniformBlockBinding(M,x,s[M.id])}function o(M,b){let x=s[M.id];x===void 0&&(g(M),x=l(M),s[M.id]=x,M.addEventListener("dispose",u));const A=b.program;i.updateUBOMapping(M,A);const S=e.render.frame;r[M.id]!==S&&(c(M),r[M.id]=S)}function l(M){const b=n.createBuffer(),x=M.__size,A=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,x,A),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(M){const b=s[M.id],x=M.uniforms,A=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let S=0,_=x.length;S<_;S++){const y=x[S];if(Array.isArray(y))for(let C=0,w=y.length;C<w;C++)h(y[C],S,C,A);else h(y,S,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(M,b,x,A){if(f(M,b,x,A)===!0){const S=M.__offset,_=M.value;if(Array.isArray(_)){let y=0;for(let C=0;C<_.length;C++){const w=_[C],F=v(w,!0);d(w,M.__data,y),y+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else d(_,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,S,M.__data)}}function d(M,b,x){typeof M=="number"||typeof M=="boolean"?b[x]=M:M.isMatrix3?(b[x]=M.elements[0],b[x+1]=M.elements[1],b[x+2]=M.elements[2],b[x+3]=0,b[x+4]=M.elements[3],b[x+5]=M.elements[4],b[x+6]=M.elements[5],b[x+7]=0,b[x+8]=M.elements[6],b[x+9]=M.elements[7],b[x+10]=M.elements[8],b[x+11]=0):ArrayBuffer.isView(M)?b.set(M.subarray(0,b.length-x),x):M.toArray(b,x)}function f(M,b,x,A){const S=M.value,_=b+"_"+x;if(Array.isArray(S)){A[_]===void 0&&(A[_]=[]);const y=A[_];let C=!1;for(let w=0;w<S.length;w++)m(S[w],y,w)===!0&&(C=!0);return C}return m(S,A,_)}function m(M,b,x){if(b[x]===void 0)return typeof M=="number"||typeof M=="boolean"?b[x]=M:ArrayBuffer.isView(M)?b[x]=M.slice():b[x]=M.clone(),!0;{const A=b[x];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return b[x]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function g(M){const b=M.uniforms;let x=0;const A=16;for(let _=0,y=b.length;_<y;_++){const C=Array.isArray(b[_])?b[_]:[b[_]];for(let w=0,F=C.length;w<F;w++){const D=C[w],P=Array.isArray(D.value)?D.value:[D.value],O=Array.isArray(b[_])||Array.isArray(D.value);let k=x;for(let B=0,J=P.length;B<J;B++){const X=P[B],j=v(X,O),_e=x%A,Se=_e%j.boundary,$e=_e+Se;x+=Se,$e!==0&&A-$e<j.storage&&(x+=A-$e),B===0&&(k=x),x+=j.storage}const K=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new K((x-k)/Float32Array.BYTES_PER_ELEMENT),D.__offset=k}}const S=x%A;return S>0&&(x+=A-S),M.__size=x,M.__cache={},this}function v(M,b){const x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=16,x.storage=48):M.isMatrix4?(x.boundary=16,x.storage=64):M.isTexture?ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(x.boundary=16,x.storage=M.byteLength):ke("WebGLRenderer: Unsupported uniform value type.",M),b===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function u(M){const b=M.target;b.removeEventListener("dispose",u),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function p(){for(const M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:p}}const b2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Vn=null;function y2(){return Vn===null&&(Vn=new ju(b2,16,16,ls,$n),Vn.name="DFG_LUT",Vn.minFilter=rn,Vn.magFilter=rn,Vn.wrapS=ci,Vn.wrapT=ci,Vn.generateMipmaps=!1,Vn.needsUpdate=!0),Vn}class E2{constructor(e={}){const{canvas:t=kp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:m=fn}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const v=m,u=new Set([$l,Kl,Ql]),p=new Set([fn,Kn,xr,Gs,ql,Yl]),M=new Uint32Array(4),b=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]};let A=null,S=null;const _=[],y=[];let C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let F=!1,D=null,P=null,O=null,k=null;this._outputColorSpace=dn;let K=0,B=0,J=null,X=-1,j=null;const _e=new xt,Se=new xt;let $e=null;const Q=new ze(0);let de=0,be=t.width,Fe=t.height,ve=1,He=null,It=null;const Pe=new xt(0,0,be,Fe),ht=new xt(0,0,be,Fe);let bt=!1;const je=new yr,Wt=new ec;let wt=!1,gn=!1;const yt=new mt,wn=new G,Xt=new xt,ln={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let _n=!1;function vn(){return J===null?ve:1}let N=i;function Mn(T,I){return t.getContext(T,I)}let Et,At,oe,Bt,De,Oe,R,E,z,ee,$,re,le,Y,Z,ae,xe,L,q,te,se,ue,fe;try{const T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Wl}`),t.addEventListener("webglcontextlost",We,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",pe,!1),N===null){const I="webgl2";if(N=Mn(I,T),N===null)throw Mn(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(T){throw t.removeEventListener("webglcontextlost",We,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),ot("WebGLRenderer: "+T.message),T}function Ie(){Et=new w1(N),Et.init(),se=new p2(N,Et),At=new g1(N,Et,e,se),oe=new d2(N,Et),At.reversedDepthBuffer&&f&&oe.buffers.depth.setReversed(!0),P=N.createFramebuffer(),O=N.createFramebuffer(),k=N.createFramebuffer(),Bt=new F1(N),De=new J_,Oe=new f2(N,Et,oe,De,At,se,Bt),R=new T1(w),E=new C0(N),ue=new p1(N,E),z=new C1(N,E,Bt,ue),ee=new P1(N,z,E,ue,Bt),L=new L1(N,At,Oe),Z=new _1(De),$=new $_(w,R,Et,At,ue,Z),re=new S2(w,De),le=new e2,Y=new a2(Et),xe=new f1(w,R,oe,ee,g,l),ae=new u2(w,ee,At),fe=new x2(N,Bt,At,oe),q=new m1(N,Et,Bt),te=new R1(N,Et,Bt),Bt.programs=$.programs,w.capabilities=At,w.extensions=Et,w.properties=De,w.renderLists=le,w.shadowMap=ae,w.state=oe,w.info=Bt}v!==fn&&(C=new I1(v,t.width,t.height,o,s,r));const ne=new v2(w,N);this.xr=ne,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const T=Et.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Et.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(T){T===void 0||T===ve||(ve=T,this.setSize(be,Fe,!1))},this.getSize=function(T){return T.set(be,Fe)},this.setSize=function(T,I,W=!0){if(ne.isPresenting){ke("WebGLRenderer: Can't change size while VR device is presenting.");return}be=T,Fe=I,t.width=Math.floor(T*ve),t.height=Math.floor(I*ve),W===!0&&(t.style.width=T+"px",t.style.height=I+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,T,I)},this.getDrawingBufferSize=function(T){return T.set(be*ve,Fe*ve).floor()},this.setDrawingBufferSize=function(T,I,W){be=T,Fe=I,ve=W,t.width=Math.floor(T*W),t.height=Math.floor(I*W),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,T,I)},this.setEffects=function(T){if(v===fn){ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let I=0;I<T.length;I++)if(T[I].isOutputPass===!0){ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(_e)},this.getViewport=function(T){return T.copy(Pe)},this.setViewport=function(T,I,W,H){T.isVector4?Pe.set(T.x,T.y,T.z,T.w):Pe.set(T,I,W,H),oe.viewport(_e.copy(Pe).multiplyScalar(vn()).round())},this.getScissor=function(T){return T.copy(ht)},this.setScissor=function(T,I,W,H){T.isVector4?ht.set(T.x,T.y,T.z,T.w):ht.set(T,I,W,H),oe.scissor(Se.copy(ht).multiplyScalar(vn()).round())},this.getScissorTest=function(){return bt},this.setScissorTest=function(T){oe.setScissorTest(bt=T)},this.setOpaqueSort=function(T){He=T},this.setTransparentSort=function(T){It=T},this.getClearColor=function(T){return T.copy(xe.getClearColor())},this.setClearColor=function(){xe.setClearColor(...arguments)},this.getClearAlpha=function(){return xe.getClearAlpha()},this.setClearAlpha=function(){xe.setClearAlpha(...arguments)},this.clear=function(T=!0,I=!0,W=!0){let H=0;if(T){let V=!1;if(J!==null){const ce=J.texture.format;V=u.has(ce)}if(V){const ce=J.texture.type,ye=p.has(ce),he=xe.getClearColor(),Me=xe.getClearAlpha(),Ce=he.r,Ne=he.g,et=he.b;ye?(M[0]=Ce,M[1]=Ne,M[2]=et,M[3]=Me,N.clearBufferuiv(N.COLOR,0,M)):(b[0]=Ce,b[1]=Ne,b[2]=et,b[3]=Me,N.clearBufferiv(N.COLOR,0,b))}else H|=N.COLOR_BUFFER_BIT}I&&(H|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(H|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&N.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),D=T},this.dispose=function(){t.removeEventListener("webglcontextlost",We,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),C!==null&&C.dispose(),xe.dispose(),le.dispose(),Y.dispose(),Oe.dispose(),De.dispose(),R.dispose(),ee.dispose(),z.dispose(),ue.dispose(),fe.dispose(),$.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",yc),ne.removeEventListener("sessionend",Ec),Wi.stop()};function We(T){T.preventDefault(),eh("WebGLRenderer: Context Lost."),F=!0}function we(){eh("WebGLRenderer: Context Restored."),F=!1;const T=Bt.autoReset,I=ae.enabled,W=ae.autoUpdate,H=ae.needsUpdate,V=ae.type;Ie(),Bt.autoReset=T,ae.enabled=I,ae.autoUpdate=W,ae.needsUpdate=H,ae.type=V}function pe(T){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function qe(T){const I=T.target;I.removeEventListener("dispose",qe),Ut(I)}function Ut(T){Cn(T),De.remove(T)}function Cn(T){const I=De.get(T).programs;I!==void 0&&(I.forEach(function(W){$.releaseProgram(W)}),(T.isShaderMaterial||T.isNodeMaterial)&&$.releaseShaderCache(T))}this.renderBufferDirect=function(T,I,W,H,V,ce){I===null&&(I=ln);const ye=V.isMesh&&V.matrixWorld.determinantAffine()<0,he=Yd(T,I,W,H,V);oe.setMaterial(H,ye);let Me=W.index,Ce=1;if(H.wireframe===!0){if(Me=z.getWireframeAttribute(W),Me===void 0)return;Ce=2}const Ne=W.drawRange,et=W.attributes.position;let Te=Ne.start*Ce,Je=(Ne.start+Ne.count)*Ce;ce!==null&&(Te=Math.max(Te,ce.start*Ce),Je=Math.min(Je,(ce.start+ce.count)*Ce)),Me!==null?(Te=Math.max(Te,0),Je=Math.min(Je,Me.count)):et!=null&&(Te=Math.max(Te,0),Je=Math.min(Je,et.count));const Ct=Je-Te;if(Ct<0||Ct===1/0)return;ue.setup(V,H,he,W,Me);let _t,gt=q;if(Me!==null&&(_t=E.get(Me),gt=te,gt.setIndex(_t)),V.isMesh)H.wireframe===!0?(oe.setLineWidth(H.wireframeLinewidth*vn()),gt.setMode(N.LINES)):gt.setMode(N.TRIANGLES);else if(V.isLine){let Yt=H.linewidth;Yt===void 0&&(Yt=1),oe.setLineWidth(Yt*vn()),V.isLineSegments?gt.setMode(N.LINES):V.isLineLoop?gt.setMode(N.LINE_LOOP):gt.setMode(N.LINE_STRIP)}else V.isPoints?gt.setMode(N.POINTS):V.isSprite&&gt.setMode(N.TRIANGLES);if(V.isBatchedMesh)if(Et.get("WEBGL_multi_draw"))gt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Yt=V._multiDrawStarts,Ee=V._multiDrawCounts,jt=V._multiDrawCount,at=Me?E.get(Me).bytesPerElement:1,Xi=De.get(H).currentProgram.getUniforms();for(let Zt=0;Zt<jt;Zt++)Xi.setValue(N,"_gl_DrawID",Zt),gt.render(Yt[Zt]/at,Ee[Zt])}else if(V.isInstancedMesh)gt.renderInstances(Te,Ct,V.count);else if(W.isInstancedBufferGeometry){const Yt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ee=Math.min(W.instanceCount,Yt);gt.renderInstances(Te,Ct,Ee)}else gt.render(Te,Ct)};function bc(T,I,W,H){D!==null&&T.isNodeMaterial&&D.setObject(H,T),wt===!0&&Z.setState(T,W,!1),T.transparent===!0&&T.side===si&&T.forceSinglePass===!1?(T.side=on,T.needsUpdate=!0,$s(T,I,H),T.side=as,T.needsUpdate=!0,$s(T,I,H),T.side=si):$s(T,I,H)}this.compile=function(T,I,W=null){W===null&&(W=T),D!==null&&D.renderStart(T,I,W),S=Y.get(W),S.init(I),y.push(S),W.traverseVisible(function(V){V.isLight&&V.layers.test(I.layers)&&(S.pushLight(V),V.castShadow&&S.pushShadow(V))}),T!==W&&T.traverseVisible(function(V){V.isLight&&V.layers.test(I.layers)&&(S.pushLight(V),V.castShadow&&S.pushShadow(V))}),S.setupLights(),D!==null&&D.updateLights(S.state.lightsArray),gn=this.localClippingEnabled,wt=Z.init(this.clippingPlanes,gn),wt===!0&&Z.setGlobalState(this.clippingPlanes,I),D!==null&&ae.render(S.state.shadowsArray,W,I);const H=new Set;return T.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ce=V.material;if(ce)if(Array.isArray(ce))for(let ye=0;ye<ce.length;ye++){const he=ce[ye];bc(he,W,I,V),H.add(he)}else bc(ce,W,I,V),H.add(ce)}),S=y.pop(),D!==null&&D.renderEnd(),H},this.compileAsync=function(T,I,W=null){const H=this.compile(T,I,W);return new Promise(V=>{function ce(){if(H.forEach(function(ye){const Me=De.get(ye).currentProgram;(Me===void 0||Me.isReady())&&H.delete(ye)}),H.size===0){V(T);return}setTimeout(ce,10)}Et.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let Qa=null;function Xd(T){Qa&&Qa(T)}function yc(){Wi.stop()}function Ec(){Wi.start()}const Wi=new hd;Wi.setAnimationLoop(Xd),typeof self<"u"&&Wi.setContext(self),this.setAnimationLoop=function(T){Qa=T,ne.setAnimationLoop(T),T===null?Wi.stop():Wi.start()},ne.addEventListener("sessionstart",yc),ne.addEventListener("sessionend",Ec),this.render=function(T,I){if(I!==void 0&&I.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;D!==null&&D.renderStart(T,I);const W=ne.enabled===!0&&ne.isPresenting===!0,H=C!==null&&(J===null||W)&&C.begin(w,J);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(I),I=ne.getCamera()),T.isScene===!0&&T.onBeforeRender(w,T,I,J),S=Y.get(T,y.length),S.init(I),S.state.textureUnits=Oe.getTextureUnits(),y.push(S),yt.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?Wt.setFromArrayCamera(I):je.setFromProjectionMatrix(yt,Nn,I.reversedDepth),gn=this.localClippingEnabled,wt=Z.init(this.clippingPlanes,gn),A=le.get(T,_.length),A.init(),_.push(A),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const ye=w.xr.getDepthSensingMesh();ye!==null&&Ka(ye,I,-1/0,w.sortObjects)}Ka(T,I,0,w.sortObjects),A.finish(),D!==null&&D.updateLights(S.state.lightsArray),w.sortObjects===!0&&A.sort(He,It),_n=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,_n&&xe.addToRenderList(A,T),this.info.autoReset===!0&&this.info.reset(),wt===!0&&Z.beginShadows();const V=S.state.shadowsArray;if(ae.render(V,T,I),wt===!0&&Z.endShadows(),(H&&C.hasRenderPass())===!1){const ye=A.opaque,he=A.transmissive;if(S.setupLights(),I.isArrayCamera){const Me=I.cameras;if(he.length>0)for(let Ce=0,Ne=Me.length;Ce<Ne;Ce++){const et=Me[Ce];Tc(ye,he,T,et)}_n&&xe.render(T);for(let Ce=0,Ne=Me.length;Ce<Ne;Ce++){const et=Me[Ce];Ac(A,T,et,et.viewport)}}else he.length>0&&Tc(ye,he,T,I),_n&&xe.render(T),Ac(A,T,I)}J!==null&&B===0&&(Oe.updateMultisampleRenderTarget(J),Oe.updateRenderTargetMipmap(J)),H&&C.end(w),T.isScene===!0&&T.onAfterRender(w,T,I),ue.resetDefaultState(),X=-1,j=null,y.pop(),y.length>0?(S=y[y.length-1],Oe.setTextureUnits(S.state.textureUnits),wt===!0&&Z.setGlobalState(w.clippingPlanes,S.state.camera)):S=null,_.pop(),_.length>0?A=_[_.length-1]:A=null,D!==null&&D.renderEnd()};function Ka(T,I,W,H){if(T.visible===!1)return;if(T.layers.test(I.layers)){if(T.isGroup)W=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(I);else if(T.isLight)S.pushLight(T),T.castShadow&&S.pushShadow(T);else if(T.isSprite){const ye=I.isArrayCamera?Wt:je;if(!T.frustumCulled||T.intersectsFrustum(ye)){H&&Xt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(yt);const he=ee.update(T),Me=T.material;Me.visible&&A.push(T,he,Me,W,Xt.z,null,I)}}else if(T.isMesh||T.isLine||T.isPoints){const ye=I.isArrayCamera?Wt:je;if(!T.frustumCulled||T.intersectsFrustum(ye)){const he=ee.update(T),Me=T.material;if(H&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Xt.copy(T.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Xt.copy(he.boundingSphere.center)),Xt.applyMatrix4(T.matrixWorld).applyMatrix4(yt)),Array.isArray(Me)){const Ce=he.groups;for(let Ne=0,et=Ce.length;Ne<et;Ne++){const Te=Ce[Ne],Je=Me[Te.materialIndex];Je&&Je.visible&&A.push(T,he,Je,W,Xt.z,Te,I)}}else Me.visible&&A.push(T,he,Me,W,Xt.z,null,I)}}}const ce=T.children;for(let ye=0,he=ce.length;ye<he;ye++)Ka(ce[ye],I,W,H)}function Ac(T,I,W,H){const{opaque:V,transmissive:ce,transparent:ye}=T;S.setupLightsView(W),wt===!0&&Z.setGlobalState(w.clippingPlanes,W),H&&oe.viewport(_e.copy(H)),V.length>0&&Pr(V,I,W),ce.length>0&&Pr(ce,I,W),ye.length>0&&Pr(ye,I,W),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function Tc(T,I,W,H){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[H.id]===void 0){const Te=Et.has("EXT_color_buffer_half_float")||Et.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[H.id]=new Qn(1,1,{generateMipmaps:!0,type:Te?$n:fn,minFilter:Hs,samples:Math.max(4,At.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}const ce=S.state.transmissionRenderTarget[H.id],ye=H.viewport||_e;ce.setSize(ye.z*w.transmissionResolutionScale,ye.w*w.transmissionResolutionScale);const he=w.getRenderTarget(),Me=w.getActiveCubeFace(),Ce=w.getActiveMipmapLevel();w.setRenderTarget(ce),w.getClearColor(Q),de=w.getClearAlpha(),de<1&&w.setClearColor(16777215,.5),w.clear(),_n&&xe.render(W);const Ne=w.toneMapping;w.toneMapping=di;const et=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),S.setupLightsView(H),wt===!0&&Z.setGlobalState(w.clippingPlanes,H),Pr(T,W,H),Oe.updateMultisampleRenderTarget(ce),Oe.updateRenderTargetMipmap(ce),Et.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let Je=0,Ct=I.length;Je<Ct;Je++){const _t=I[Je],{object:gt,geometry:Yt,material:Ee,group:jt}=_t;if(Ee.side===si&&gt.layers.test(H.layers)){const at=Ee.side;Ee.side=on,Ee.needsUpdate=!0,wc(gt,W,H,Yt,Ee,jt),Ee.side=at,Ee.needsUpdate=!0,Te=!0}}Te===!0&&(Oe.updateMultisampleRenderTarget(ce),Oe.updateRenderTargetMipmap(ce))}w.setRenderTarget(he,Me,Ce),w.setClearColor(Q,de),et!==void 0&&(H.viewport=et),w.toneMapping=Ne}function Pr(T,I,W){const H=I.isScene===!0?I.overrideMaterial:null;for(let V=0,ce=T.length;V<ce;V++){const ye=T[V],{object:he,geometry:Me,group:Ce}=ye;let Ne=ye.material;Ne.allowOverride===!0&&H!==null&&(Ne=H),he.layers.test(W.layers)&&wc(he,I,W,Me,Ne,Ce)}}function wc(T,I,W,H,V,ce){D!==null&&V.isNodeMaterial&&D.setObject(T,V),T.onBeforeRender(w,I,W,H,V,ce),T.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),V.onBeforeRender(w,I,W,H,T,ce),V.transparent===!0&&V.side===si&&V.forceSinglePass===!1?(V.side=on,V.needsUpdate=!0,w.renderBufferDirect(W,I,H,V,T,ce),V.side=as,V.needsUpdate=!0,w.renderBufferDirect(W,I,H,V,T,ce),V.side=si):w.renderBufferDirect(W,I,H,V,T,ce),T.onAfterRender(w,I,W,H,V,ce)}function Cc(T){let I=0;for(const W of T)W.texture!==null&&I++;return I}function $s(T,I,W){I.isScene!==!0&&(I=ln);const H=De.get(T),V=S.state.lights,ce=S.state.shadowsArray,ye=V.state.version,he=$.getParameters(T,V.state,ce,I,W,S.state.lightProbeGridArray),Me=$.getProgramCacheKey(he);let Ce=H.programs;H.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?I.environment:null,H.fog=I.fog;const Ne=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;H.envMap=R.get(T.envMap||H.environment,Ne),H.envMapRotation=H.environment!==null&&T.envMap===null?I.environmentRotation:T.envMapRotation,Ce===void 0&&(T.addEventListener("dispose",qe),Ce=new Map,H.programs=Ce,H.programVariants=new Map);let et=Ce.get(Me);if(et!==void 0){if(H.currentProgram===et&&H.lightsStateVersion===ye)return Fc(T,he),et}else he.uniforms=$.getUniforms(T),D!==null&&T.isNodeMaterial&&D.build(T,W,he),T.onBeforeCompile(he,w),et=$.acquireProgram(he,Me),Ce.set(Me,et),H.uniforms=he.uniforms;const Te=H.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Te.clippingPlanes=Z.uniform),Fc(T,he),H.needsLights=Qd(T),H.lightsStateVersion=ye,H.needsLights&&(Te.ambientLightColor.value=V.state.ambient,Te.sunLights.value=V.state.sun,Te.sunLightShadows.value=V.state.sunShadow,Te.directionalLights.value=V.state.directional,Te.directionalLightShadows.value=V.state.directionalShadow,Te.spotLights.value=V.state.spot,Te.spotLightShadows.value=V.state.spotShadow,Te.rectAreaLights.value=V.state.rectArea,Te.ltc_1.value=V.state.rectAreaLTC1,Te.ltc_2.value=V.state.rectAreaLTC2,Te.pointLights.value=V.state.point,Te.pointLightShadows.value=V.state.pointShadow,Te.hemisphereLights.value=V.state.hemi,Te.sunShadowMatrix.value=V.state.sunShadowMatrix,Te.sunShadowCascade.value=V.state.sunShadowCascade,Te.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Te.spotLightMatrix.value=V.state.spotLightMatrix,Te.spotLightMap.value=V.state.spotLightMap,Te.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=Cc(S.state.lightProbeGridArray),H.currentProgram=et,H.uniformsList=null,et}function qd(T,I,W,H,V){const ce=De.get(T),ye=ce.currentProgram.id+","+H+","+V;let he=ce.programVariants.get(ye);return he===void 0?(he=$s(T,I,W),ce.programVariants.set(ye,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=H,ce.toneMapping=V),he}function Rc(T){if(T.uniformsList===null){const I=T.currentProgram.getUniforms();T.uniformsList=ba.seqWithValue(I.seq,T.uniforms)}return T.uniformsList}function Fc(T,I){const W=De.get(T);W.outputColorSpace=I.outputColorSpace,W.batching=I.batching,W.batchingColor=I.batchingColor,W.instancing=I.instancing,W.instancingColor=I.instancingColor,W.instancingMorph=I.instancingMorph,W.skinning=I.skinning,W.morphTargets=I.morphTargets,W.morphNormals=I.morphNormals,W.morphColors=I.morphColors,W.morphTargetsCount=I.morphTargetsCount,W.numClippingPlanes=I.numClippingPlanes,W.numIntersection=I.numClipIntersection,W.vertexAlphas=I.vertexAlphas,W.vertexTangents=I.vertexTangents,W.toneMapping=I.toneMapping}function Yd(T,I,W,H,V){I.isScene!==!0&&(I=ln),Oe.resetTextureUnits();const ce=I.fog,ye=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?I.environment:null,he=J===null?w.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:nt.workingColorSpace,Me=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ce=R.get(H.envMap||ye,Me),Ne=H.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,et=!!W.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Te=!!W.morphAttributes.position,Je=!!W.morphAttributes.normal,Ct=!!W.morphAttributes.color;let _t=di;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(_t=w.toneMapping);const gt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Yt=gt!==void 0?gt.length:0,Ee=De.get(H),jt=S.state.lights;if(wt===!0&&(gn===!0||T!==j)){const Mt=T===j&&H.id===X;Z.setState(H,T,Mt)}let at=!1,Xi=!1;H.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==jt.state.version||V.isBatchedMesh&&Ee.batching===!1||!V.isBatchedMesh&&Ee.batching===!0||V.isBatchedMesh&&Ee.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ee.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ee.instancing===!1||!V.isInstancedMesh&&Ee.instancing===!0||V.isSkinnedMesh&&Ee.skinning===!1||!V.isSkinnedMesh&&Ee.skinning===!0||V.isInstancedMesh&&Ee.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ee.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ee.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ee.instancingMorph===!1&&V.morphTexture!==null||Ee.envMap!==Ce||H.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Z.numPlanes||Ee.numIntersection!==Z.numIntersection)||Ee.vertexAlphas!==Ne||Ee.vertexTangents!==et||Ee.morphTargets!==Te||Ee.morphNormals!==Je||Ee.morphColors!==Ct||Ee.morphTargetsCount!==Yt||Ee.numLightProbeGrids!==Cc(S.state.lightProbeGridArray)?at=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==_t)&&(Xi=!0):(at=!0,Ee.__version=H.version);let Zt=Ee.currentProgram;(at===!0||Xi===!0)&&(Zt=Xi===!0?qd(H,I,V,he,_t):$s(H,I,V),D&&H.isNodeMaterial&&D.onUpdateProgram(H,Zt,Ee));let Dr=!1,Si=!1,qi=!1;const st=Zt.getUniforms(),Vt=Ee.uniforms;if(oe.useProgram(Zt.program)&&(Dr=!0,Si=!0,qi=!0),H.id!==X&&(X=H.id,Si=!0),Dr||j!==T){oe.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),st.setValue(N,"projectionMatrix",T.projectionMatrix),st.setValue(N,"viewMatrix",T.matrixWorldInverse);const kt=st.map.cameraPosition;kt!==void 0&&kt.setValue(N,wn.setFromMatrixPosition(T.matrixWorld)),At.logarithmicDepthBuffer&&st.setValue(N,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&st.setValue(N,"isOrthographic",T.isOrthographicCamera===!0),j!==T&&(j=T,Si=!0,qi=!0)}if(Ee.needsLights&&(jt.state.sunShadowMap.length>0&&st.setValue(N,"sunShadowMap",jt.state.sunShadowMap,Oe),jt.state.directionalShadowMap.length>0&&st.setValue(N,"directionalShadowMap",jt.state.directionalShadowMap,Oe),jt.state.spotShadowMap.length>0&&st.setValue(N,"spotShadowMap",jt.state.spotShadowMap,Oe),jt.state.pointShadowMap.length>0&&st.setValue(N,"pointShadowMap",jt.state.pointShadowMap,Oe)),V.isSkinnedMesh){st.setOptional(N,V,"bindMatrix"),st.setOptional(N,V,"bindMatrixInverse");const Mt=V.skeleton;Mt&&(Mt.boneTexture===null&&Mt.computeBoneTexture(),st.setValue(N,"boneTexture",Mt.boneTexture,Oe))}V.isBatchedMesh&&(st.setOptional(N,V,"batchingTexture"),st.setValue(N,"batchingTexture",V._matricesTexture,Oe),st.setOptional(N,V,"batchingIdTexture"),st.setValue(N,"batchingIdTexture",V._indirectTexture,Oe),st.setOptional(N,V,"batchingColorTexture"),V._colorsTexture!==null&&st.setValue(N,"batchingColorTexture",V._colorsTexture,Oe));const Rn=W.morphAttributes;if((Rn.position!==void 0||Rn.normal!==void 0||Rn.color!==void 0)&&L.update(V,W,Zt),(Si||Ee.receiveShadow!==V.receiveShadow)&&(Ee.receiveShadow=V.receiveShadow,st.setValue(N,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&I.environment!==null&&(Vt.envMapIntensity.value=I.environmentIntensity),Vt.dfgLUT!==void 0&&(Vt.dfgLUT.value=y2()),Si){if(st.setValue(N,"toneMappingExposure",w.toneMappingExposure),Ee.needsLights&&Zd(Vt,qi),ce&&H.fog===!0&&re.refreshFogUniforms(Vt,ce),re.refreshMaterialUniforms(Vt,H,ve,Fe,S.state.transmissionRenderTarget[T.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const Mt=x;let kt=0;for(const zn of S.state.lightProbeGridArray)zn.texture!==null&&(Mt.textures[kt]=zn.texture,Mt.min[kt]=zn.boundingBox.min,Mt.max[kt]=zn.boundingBox.max,Mt.resolution[kt]=zn.resolution,Mt.intensity[kt]=zn.intensity,kt++);for(const zn in Mt)Mt[zn].length=kt;Vt.probesSH.value=Mt.textures,Vt.probesMin.value=Mt.min,Vt.probesMax.value=Mt.max,Vt.probesResolution.value=Mt.resolution,Vt.probesIntensity.value=Mt.intensity}ba.upload(N,Rc(Ee),Vt,Oe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ba.upload(N,Rc(Ee),Vt,Oe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&st.setValue(N,"center",V.center),st.setValue(N,"modelViewMatrix",V.modelViewMatrix),st.setValue(N,"normalMatrix",V.normalMatrix),st.setValue(N,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const Mt=H.uniformsGroups;for(let kt=0,zn=Mt.length;kt<zn;kt++){const Pc=Mt[kt];fe.update(Pc,Zt),fe.bind(Pc,Zt)}}return Zt}function Zd(T,I){T.ambientLightColor.needsUpdate=I,T.sunLights.needsUpdate=I,T.sunLightShadows.needsUpdate=I,T.directionalLights.needsUpdate=I,T.directionalLightShadows.needsUpdate=I,T.pointLights.needsUpdate=I,T.pointLightShadows.needsUpdate=I,T.spotLights.needsUpdate=I,T.spotLightShadows.needsUpdate=I,T.rectAreaLights.needsUpdate=I,T.hemisphereLights.needsUpdate=I}function Qd(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(T,I,W){const H=De.get(T);H.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),De.get(T.texture).__webglTexture=I,De.get(T.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:W,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,I){const W=De.get(T);W.__webglFramebuffer=I,W.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(T,I=0,W=0){J=T,K=I,B=W;let H=null,V=!1,ce=!1;if(T){const he=De.get(T);if(he.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(N.FRAMEBUFFER,he.__webglFramebuffer),_e.copy(T.viewport),Se.copy(T.scissor),$e=T.scissorTest,oe.viewport(_e),oe.scissor(Se),oe.setScissorTest($e),X=-1;return}else if(he.__webglFramebuffer===void 0)Oe.setupRenderTarget(T);else if(he.__hasExternalTextures)Oe.rebindTextures(T,De.get(T.texture).__webglTexture,De.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ne=T.depthTexture;if(he.__boundDepthTexture!==Ne){if(Ne!==null&&De.has(Ne)&&(T.width!==Ne.image.width||T.height!==Ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Oe.setupDepthRenderbuffer(T)}}const Me=T.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(ce=!0);const Ce=De.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ce[I])?H=Ce[I][W]:H=Ce[I],V=!0):T.samples>0&&Oe.useMultisampledRTT(T)===!1?H=De.get(T).__webglMultisampledFramebuffer:Array.isArray(Ce)?H=Ce[W]:H=Ce,_e.copy(T.viewport),Se.copy(T.scissor),$e=T.scissorTest}else _e.copy(Pe).multiplyScalar(ve).round(),Se.copy(ht).multiplyScalar(ve).round(),$e=bt;if(W!==0&&(H=P),oe.bindFramebuffer(N.FRAMEBUFFER,H)&&oe.drawBuffers(T,H),oe.viewport(_e),oe.scissor(Se),oe.setScissorTest($e),V){const he=De.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+I,he.__webglTexture,W)}else if(ce){const he=I;for(let Me=0;Me<T.textures.length;Me++){const Ce=De.get(T.textures[Me]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Me,Ce.__webglTexture,W,he)}}else if(T!==null&&W!==0){const he=De.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,he.__webglTexture,W)}X=-1};function Lc(T){const I=De.get(T);return(I.__readFormat!==T.format||I.__readType!==T.type)&&(I.__readFormat=T.format,I.__readType=T.type,I.__formatReadable=At.textureFormatReadable(T.format),I.__typeReadable=At.textureTypeReadable(T.type)),I}this.readRenderTargetPixels=function(T,I,W,H,V,ce,ye,he=0){if(!(T&&T.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ye!==void 0&&(Me=Me[ye]),Array.isArray(Me)&&(Me=Me[0]),Me){const Ce=oe.getBoundFramebuffer(N.READ_FRAMEBUFFER);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Me);try{const Ne=T.textures[he],et=Ne.format,Te=Ne.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+he);const Je=Lc(Ne);if(Je.__formatReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Je.__typeReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=T.width-H&&W>=0&&W<=T.height-V&&N.readPixels(I,W,H,V,se.convert(et),se.convert(Te),ce)}finally{oe.bindFramebuffer(N.READ_FRAMEBUFFER,Ce)}}},this.readRenderTargetPixelsAsync=async function(T,I,W,H,V,ce,ye,he=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ye!==void 0&&(Me=Me[ye]),Array.isArray(Me)&&(Me=Me[0]),Me)if(I>=0&&I<=T.width-H&&W>=0&&W<=T.height-V){const Ce=oe.getBoundFramebuffer(N.READ_FRAMEBUFFER);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Me);const Ne=T.textures[he],et=Ne.format,Te=Ne.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+he);const Je=Lc(Ne);if(Je.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Je.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ct=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Ct),N.bufferData(N.PIXEL_PACK_BUFFER,ce.byteLength,N.STREAM_READ),N.readPixels(I,W,H,V,se.convert(et),se.convert(Te),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(N.READ_FRAMEBUFFER,Ce);const _t=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await zp(N,_t,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Ct),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ce),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(Ct),N.deleteSync(_t),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,I=null,W=0){const H=Math.pow(2,-W),V=Math.floor(T.image.width*H),ce=Math.floor(T.image.height*H),ye=I!==null?I.x:0,he=I!==null?I.y:0;Oe.setTexture2D(T,0),oe.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,W,0,0,ye,he,V,ce),oe.unbindTexture()},this.copyTextureToTexture=function(T,I,W=null,H=null,V=0,ce=0){let ye,he,Me,Ce,Ne,et,Te,Je,Ct;const _t=T.isCompressedTexture?T.mipmaps[ce]:T.image;if(W!==null)ye=W.max.x-W.min.x,he=W.max.y-W.min.y,Me=W.isBox3?W.max.z-W.min.z:1,Ce=W.min.x,Ne=W.min.y,et=W.isBox3?W.min.z:0;else{const st=Math.pow(2,-V);ye=Math.floor(T.width*st),he=Math.floor(T.height*st),T.isDataArrayTexture?Me=_t.depth:T.isData3DTexture?Me=Math.floor(_t.depth*st):Me=1,Ce=0,Ne=0,et=0}H!==null?(Te=H.x,Je=H.y,Ct=H.z):(Te=0,Je=0,Ct=0);const gt=se.convert(I.format),Yt=se.convert(I.type);let Ee;I.isData3DTexture?(Oe.setTexture3D(I,0),Ee=N.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Oe.setTexture2DArray(I,0),Ee=N.TEXTURE_2D_ARRAY):(Oe.setTexture2D(I,0),Ee=N.TEXTURE_2D),oe.activeTexture(N.TEXTURE0),oe.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,I.flipY),oe.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),oe.pixelStorei(N.UNPACK_ALIGNMENT,I.unpackAlignment);const jt=oe.getParameter(N.UNPACK_ROW_LENGTH),at=oe.getParameter(N.UNPACK_IMAGE_HEIGHT),Xi=oe.getParameter(N.UNPACK_SKIP_PIXELS),Zt=oe.getParameter(N.UNPACK_SKIP_ROWS),Dr=oe.getParameter(N.UNPACK_SKIP_IMAGES);oe.pixelStorei(N.UNPACK_ROW_LENGTH,_t.width),oe.pixelStorei(N.UNPACK_IMAGE_HEIGHT,_t.height),oe.pixelStorei(N.UNPACK_SKIP_PIXELS,Ce),oe.pixelStorei(N.UNPACK_SKIP_ROWS,Ne),oe.pixelStorei(N.UNPACK_SKIP_IMAGES,et);const Si=T.isDataArrayTexture||T.isData3DTexture,qi=I.isDataArrayTexture||I.isData3DTexture;if(T.isDepthTexture){const st=De.get(T),Vt=De.get(I),Rn=De.get(st.__renderTarget),Mt=De.get(Vt.__renderTarget);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Rn.__webglFramebuffer),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let kt=0;kt<Me;kt++)Si&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,De.get(T).__webglTexture,V,et+kt),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,De.get(I).__webglTexture,ce,Ct+kt)),N.blitFramebuffer(Ce,Ne,Ce+ye,Ne+he,Te,Je,Te+ye,Je+he,N.DEPTH_BUFFER_BIT,N.NEAREST);oe.bindFramebuffer(N.READ_FRAMEBUFFER,null),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(V!==0||T.isRenderTargetTexture||De.has(T)){const st=De.get(T),Vt=De.get(I);oe.bindFramebuffer(N.READ_FRAMEBUFFER,O),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,k);for(let Rn=0;Rn<Me;Rn++)Si?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,st.__webglTexture,V,et+Rn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,st.__webglTexture,V),qi?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Vt.__webglTexture,ce,Ct+Rn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Vt.__webglTexture,ce),V!==0?N.blitFramebuffer(Ce,Ne,Ce+ye,Ne+he,Te,Je,Te+ye,Je+he,N.COLOR_BUFFER_BIT,N.NEAREST):qi?N.copyTexSubImage3D(Ee,ce,Te,Je,Ct+Rn,Ce,Ne,ye,he):N.copyTexSubImage2D(Ee,ce,Te,Je,Ce,Ne,ye,he);oe.bindFramebuffer(N.READ_FRAMEBUFFER,null),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else qi?T.isDataTexture||T.isData3DTexture?N.texSubImage3D(Ee,ce,Te,Je,Ct,ye,he,Me,gt,Yt,_t.data):I.isCompressedArrayTexture?N.compressedTexSubImage3D(Ee,ce,Te,Je,Ct,_t.width,_t.height,Me,gt,_t.data):N.texSubImage3D(Ee,ce,Te,Je,Ct,ye,he,Me,gt,Yt,_t):T.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,ce,Te,Je,ye,he,gt,Yt,_t.data):T.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,ce,Te,Je,_t.width,_t.height,gt,_t.data):N.texSubImage2D(N.TEXTURE_2D,ce,Te,Je,ye,he,gt,Yt,_t);oe.pixelStorei(N.UNPACK_ROW_LENGTH,jt),oe.pixelStorei(N.UNPACK_IMAGE_HEIGHT,at),oe.pixelStorei(N.UNPACK_SKIP_PIXELS,Xi),oe.pixelStorei(N.UNPACK_SKIP_ROWS,Zt),oe.pixelStorei(N.UNPACK_SKIP_IMAGES,Dr),ce===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&N.generateMipmap(Ee),oe.unbindTexture()},this.initRenderTarget=function(T){De.get(T).__webglFramebuffer===void 0&&Oe.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Oe.setTextureCube(T,0):T.isData3DTexture?Oe.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Oe.setTexture2DArray(T,0):Oe.setTexture2D(T,0),oe.unbindTexture()},this.resetState=function(){K=0,B=0,J=null,oe.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}}const ai=Math.PI/180,Os=2*Math.PI,A2=22,sn=3676711,ut=16774102,un=16757538,ca=360,Kh=160,$h=.055,T2=new ze(2.15,1.95,1.48),Il={red:new ze(Ze.red.main),green:new ze(Ze.green.main),blue:new ze(Ze.blue.main),amber:new ze(Ze.amber.main),purple:new ze(Ze.purple.main),cocoa:new ze(Ze.cocoa.main)};for(const n of Object.values(Il))n.convertLinearToSRGB();function w2(){return new zi({lights:!0,uniforms:rd.clone(me.lights),vertexShader:`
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
      }`})}function C2(){const n=[],e=[],t=[],i=new G,s=new G;function r(l,c,h){i.subVectors(n[c],n[l]),s.subVectors(n[h],n[l]),i.cross(s).dot(n[l])>0?t.push(l,c,h):t.push(l,h,c)}function a(l,c,h,d){r(l,c,h),r(h,c,d)}for(let l=0;l<8;l++){const c=new G(l&1?1:-1,l&2?1:-1,l&4?1:-1);for(let h=0;h<3;h++){const d=new G().setComponent(h,c.getComponent(h));n.push(c.clone().multiplyScalar(.37).addScaledVector(d,.095)),e.push(d.x,d.y,d.z)}r(l*3,l*3+1,l*3+2)}for(let l=0;l<3;l++){const c=(l+1)%3,h=(l+2)%3;for(let d=0;d<8;d++){if(!(d&1<<l)){const f=d|1<<l;a(d*3+c,d*3+h,f*3+c,f*3+h)}if(!(d&(1<<c|1<<h))){const f=d*3+l,m=f+3*(1<<c),g=3*(1<<h);a(f,m,f+g,m+g)}}}const o=new Tn;return o.setAttribute("position",new Tt(n.flatMap(l=>l.toArray()),3)),o.setAttribute("normal",new Tt(e,3)),o.setIndex(t),o}function Jh(n){const e=document.createElement("canvas");e.width=e.height=n?128:512;const t=e.getContext("2d");t.scale(e.width/512,e.height/512),t.translate(256,256);const i=t.createRadialGradient(0,0,0,0,0,256);if(n)i.addColorStop(0,"#75331599"),i.addColorStop(.77,"#A1502180"),i.addColorStop(1,"#AF672700");else{t.fillStyle="#FFCB87",t.fillRect(-256,-256,512,512);for(let r=0;r<54;r++){const a=-253+9.5*r;t.lineWidth=r%6?1.8:3,t.strokeStyle=r%3?"#BE672437":"#FFF2B68C",t.beginPath(),t.moveTo(-256,a),t.bezierCurveTo(-80,a+12*Math.sin(r*.8),57,a-9,256,a),t.stroke(),r%5===0&&(t.beginPath(),t.ellipse(Math.sin(r)*156,a+4,23,2.8,0,0,Os),t.stroke())}for(const[r,a,o]of[[245,22,"#DF8B46"],[245,16,"#FFDB91"],[237,4,"#FFF3C5"],[230,4,"#B96A36"],[221,3,"#FFF6C8"],[199,2,"#D79154"]])t.beginPath(),t.arc(0,0,r,0,Os),t.strokeStyle=o,t.lineWidth=a,t.stroke();for(let r=0;r<36;r++)t.rotate(Os/36),t.fillStyle=r%3?"#D18748":"#FFF1C3",t.fillRect(-2,205,4,r%3?7:12);i.addColorStop(0,"#7A34179C"),i.addColorStop(.54,"#84360D60"),i.addColorStop(.83,"#A5541800")}t.fillStyle=i,t.fillRect(-256,-256,512,512);const s=new g0(e);return s.colorSpace=dn,s}function R2(){const n=new ts,e=new tc(1,48).rotateX(-Math.PI/2);n.add(new nn(e,new Ds({map:Jh(!1)})));function t(l,c,h,d,f){const m=new nn(new nc(l,c,d,48,1,!0),new ad({color:f,roughness:.62}));m.position.y=h-d/2,n.add(m)}t(1,1.005,0,.035,16760179),t(1.005,.995,-.035,.072,14515e3),t(.995,.96,-.107,.032,10768935);const i=new ts,s=new nn(e,new Ds({map:Jh(!0),transparent:!0,depthWrite:!1}));s.position.set(-.025,-.14,-.015),s.scale.setScalar(1.1),i.add(n,s);function r(l,c,h,d){const f=new nn(new ic(l,c,36,1,-142*ai,104*ai),new Ds({color:h}));return f.rotation.x=-Math.PI/2,f.position.y=d,i.add(f),f}r(.887,1.024,16158999,.006),r(.9,1.012,16766262,.01);const a=r(.927,.99,16776928,.014);a.material.transparent=!0;const o=new Er(1,12,8);for(const l of[-52,0,52]){const c=new nn(o,new Ds({color:16776939}));c.position.set(.96*Math.sin(l*ai),.021,.96*Math.cos(l*ai)),c.scale.set(.037,.033,.037),i.add(c)}return{base:i,wood:n,light:a}}function Oo(n,e,t){const i=new ed(n,e,t);return i.frustumCulled=!1,i.instanceMatrix.setUsage($c),i.setColorAt(0,new ze),i.instanceColor.setUsage($c),i.count=0,i}function Ua(n,e){n.clearUpdateRanges(),e&&(n.addUpdateRange(0,e*n.itemSize),n.needsUpdate=!0)}function jh(n,e){n.count=e,Ua(n.instanceMatrix,e),Ua(n.instanceColor,e)}class F2{constructor(){U(this,"position",new G);U(this,"velocity",new G);U(this,"spin",new G);U(this,"tint",new ze);U(this,"age",0);U(this,"life",0);U(this,"size",0)}}function ya(n){n(0,-.08,.48,.23,.186,.09,sn),n(0,-.157,.55,.139,.086,.04,16737671)}function Ea(n,e){for(let t=0;t<5;t++){const i=t*Os/5;n(-.21*Math.sin(i),.21*Math.cos(i),e*.48,.132,.227,.092,16756672,i)}n(0,0,e*.55,.154,.154,.095,un)}function en(n,e,t){n(0,0,e*.47,.4,.4,.12,un),n(0,0,e*.53,.3,.3,.15,t),n(-.09,.1,e*.66,.099,.066,.036,ut,.65)}function L2(n,e,t,i){const{gx:s,gy:r,gz:a}=e,o=Math.abs(s),l=Math.abs(a),c=Math.sign(a);switch(n){case"cupcake":case"sundae":case"icecream":case"cake":case"castlecake":{const h=n==="cupcake"?5:n==="sundae"?6:n==="icecream"?9:3;!s&&(n==="cupcake"&&r===3&&a===3||n==="sundae"&&r===5&&a===4||n==="icecream"&&r===8&&a===3)&&ya(t),i&&r===h&&o<=3&&!e.accent&&(h===3?t(0,-.27,c*.47,.36,.14,.11,ut):(t(0,.27,c*.47,.4,.145,.078,ut),t(.15*c,.13,c*.48,.125,o%2?.16:.26,.076,ut))),n==="castlecake"&&r===7&&o===3&&(a===4||a===-3)&&t(0,.53,0,.27,.32,.27,un),n==="icecream"&&r===3&&l===1&&(t(0,0,c*.47,.056,.47,.034,16768392,.79),t(0,0,c*.47,.056,.47,.034,16768392,-.79));break}case"lighthouse":r===12&&l===2&&t(0,0,c*.47,.29,.4,.1,16771972);break;case"submarine":r===5&&l===4&&(!s||o===4)&&en(t,c,1476540);break;case"anchor":!s&&r===6&&a===3&&en(t,1,sn);break;case"balloon":!s&&r===2&&a===2&&Ea(t,1);break;case"tent":r===5&&i&&o<=4&&t(0,0,c*.47,.19,.19,.12,16771972);break;case"rollercoaster":a===2&&(r===17&&(s===-2||!s)||r===9&&(o===5||o===7))&&en(t,1,1481416);break;case"candyhouse":r===3&&o===3&&l===4&&en(t,c,2202062),r===2&&s===1&&a===4&&t(-.2,0,.49,.16,.16,.12,un);break;case"satellite":!s&&r===5&&l===4&&en(t,c,9037567);break;case"pagoda":i&&(r===7&&o===2||r===12&&o===1)&&t(0,0,c*.47,.25,.42,.1,16767850);break;case"knight":r===11&&o===1&&a===4&&t(0,0,.48,.12,.38,.09,7402751);break;case"airship":r===2&&l===2&&(!s||o===2)&&en(t,c,1464206);break;case"crown":r===3&&i&&(!s||o===3||o===5)&&en(t,c,s?2146550:16724584);break;case"sailboat":case"pirateship":r===3&&l===3&&(!s||o===3||o===5)&&en(t,c,1464206);break;case"ferriswheel":r===12&&!s&&(a===3||a===-2)?en(t,c,16464218):a===3&&r===1&&o<=3?en(t,1,16772489):i&&a>=2&&(o<=1&&(r===4||r===20)||o>=3&&o<=6&&(r===7||r===17)||r===12&&o>=6&&o!==7)&&en(t,1,2326444);break;case"starstation":r===9&&s%2===0&&a%2===0&&o+l>=8&&t(0,.46,0,.26,.13,.26,16770920),r===7&&!s&&(a===8||a===-9)&&en(t,c,2403307);break;case"mechadragon":!s&&r===7&&a===8&&en(t,1,2542570),o===3&&r===19&&t(0,.43,0,.31,.37,.31,un),i&&(o===5&&r===9||o===8&&r===12||o===10&&r===14)&&t(0,0,c*.47,.24,.24,.11,un),r===12&&o===1&&a===8&&t(0,-.3,.49,.16,.27,.1,ut);break;case"corgi":s===0&&r===7&&a===3&&(t(0,0,.49,.347,.36,.1,ut),t(0,0,.54,.244,.279,.15,15281236),t(-.067,.095,.68,.077,.055,.036,16777215)),r===7&&o===2&&a===3&&t(0,-.24,.48,.27,.098,.074,ut,Math.sign(s)*.19);break;case"pineapple":case"mushroom":r===2&&!s&&a===(n==="pineapple"?4:5)&&(t(0,0,.47,.374,.425,.081,10438441),t(0,0,.534,.289,.352,.061,16363334),t(.17,-.06,.599,.072,.072,.04,ut)),n==="mushroom"&&r===9&&o===3&&a===-4&&t(0,0,-.47,.32,.32,.1,ut),n==="pineapple"&&i&&r===4&&o===1&&t(0,0,c*.48,.065,.335,.039,ut,s*.7);break;case"penguin":r===11&&!s&&a===1&&t(0,.51,0,.32,.32,.32,ut),(r===3||r===5)&&!s&&a===5&&t(0,0,.49,.14,.14,.07,sn),e.part==="ear"&&r===10&&a===1&&t(0,0,.47,.32,.34,.1,16761274);break;case"teapot":a===-3&&r===5&&!s&&Ea(t,-1),s===-9&&r===7&&!a&&t(0,.47,0,.29,.04,.4,sn);break;case"duck":r===0&&o===3&&(a===-3||a===4)&&(t(0,.15,c*.49,.29,.29,.29,13302527),t(.23,.26,c*.61,.147,.143,.15,ut));break;case"owl":if(r===13&&o===4&&t(0,0,.48,.136,.357,.073,16764326,-.55*Math.sign(s)),i&&r===3&&o<2)for(const h of[-1,1])t(.15*h,0,c*.47,.089,.24,.053,ut,-.85*h);break;case"boba":r===6&&s===0&&a===4&&ya(t),i&&(r===0||r===2||r===3)&&o<=3&&(t(0,0,c*.48,.308,.31,.142,4661563),t(-.09,.105,c*.6,.076,.066,.038,16768456)),r===20&&t(0,.47,0,.3,.034,.3,sn);break;case"fox":if(r===9&&!s&&a===4&&t(0,0,.49,.17,.36,.09,ut),r===5&&!s&&a===4){for(const h of[-1,1])t(h*.29,0,.5,.245,.29,.093,11953151,h*.46);t(0,0,.61,.138,.145,.1,un)}break;case"cactus":if(o===6&&r===(s<0?12:15)&&a===2&&Ea(t,1),r===11&&!s&&a===3&&ya(t),o===6&&l===1&&i&&r%2===0)for(const h of[-1,1])t(.1*h,0,c*.48,.057,.218,.04,ut,-.49*h);break;case"train":case"clowncar":l===4&&(n==="train"?r===1&&(s===-7||s===-1||s===6):r===2&&o===6)&&en(t,c,sn);break;case"carousel":if(r===8&&i&&o<=3&&(t(0,-.25,c*.48,.34,.178,.086,ut),t(0,.15,c*.48,.113,.113,.094,16773523)),r===4&&o===3&&(a===3||a===-4)){t(0,-.04,c*.5,.42,.212,.128,ut),t(c*.275,.159,c*.5,.155,.275,.125,ut,-c*.28),t(c*.34,.253,c*.52,.212,.12,.12,ut),t(c*.33,.295,c*.64,.05,.05,.037,sn);for(const h of[-1,1])t(h*.23,-.26,c*.496,.072,.19,.07,ut,h*.35)}break;case"dino":r===11&&o===1&&a===8&&t(0,-.3,.49,.128,.204,.07,ut),(r===2||r===3)&&o===4&&!a&&t(.48*Math.sign(s),0,0,.08,.24,.27,11922786);break;case"rocket":r===11&&a===-3&&!s&&en(t,-1,2196684),r===4&&o===6&&l===1&&t(0,0,c*.47,.29,.128,.06,ut,-Math.sign(s)*.65),r===21&&!s&&a===1&&t(0,.48,0,.216,.29,.216,16726347);break;case"castle":r===7&&o===4&&l===5&&(t(0,0,c*.48,.234,.39,.067,sn),t(0,0,c*.529,.166,.306,.053,16770937)),r===7&&o===5&&l===4&&t(Math.sign(s)*.48,0,0,.057,.313,.166,un),r===1&&a===4&&o===1&&t(0,0,.49,.14,.14,.087,un),r===13&&o===4&&l===4&&t(0,.482,0,.197,.255,.197,un);break;case"luckycat":if(r===16&&a===8&&s===-5){t(0,-.123,.48,.25,.19,.087,16548243);for(const h of[-1,1])t(h*.165,.19,.479,.095,.127,.07,16749209,-h*.34)}if(r===11&&o===2&&a===3)for(const h of[-1,1])t(0,h*.12,.48,.325,.047,.04,sn,h*s*.13);break}}class P2{constructor(){U(this,"canvas",document.getElementById("voxel-3d-canvas"));U(this,"scene",new s0);U(this,"camera",new Un(25,1,.1,120));U(this,"table",R2());U(this,"sculpture",new ts);U(this,"candy",w2());U(this,"cube",C2());U(this,"plainCube",new Zs(.93,.93,.93));U(this,"sphere",new Er(1,12,8));U(this,"smallSphere",new Er(1,8,6));U(this,"blocks",Oo(this.cube,this.candy,ji));U(this,"debris",Oo(this.cube,this.candy,ca));U(this,"caps",Oo(this.sphere,new ad({roughness:.3,metalness:.04}),Kh));U(this,"ornaments",Array.from({length:Kh},()=>({host:0,matrix:new mt,color:new ze})));U(this,"ornamentCount",0);U(this,"profile",[]);U(this,"pool",Array.from({length:ca},()=>new F2));U(this,"matrix",new mt);U(this,"rotation",new ds);U(this,"angles",new Mi);U(this,"vector",new G);U(this,"scale",new G);U(this,"tint",new ze);U(this,"index",new Map);U(this,"flashUntil",new Float64Array(ji));U(this,"flashEnd",0);U(this,"clock",0);U(this,"visibleVoxelIdx",new Uint16Array(ji));U(this,"lastLitAngle",NaN);U(this,"masks",new Uint8Array(ji));U(this,"fallbackDepth",new Float32Array(ji));U(this,"fallbackOrder",new Uint16Array(ji));U(this,"renderer");U(this,"lost",!1);U(this,"disposed",!1);U(this,"grid");U(this,"next",0);U(this,"remaining",-1);U(this,"pitch",24*ai);U(this,"pitchTarget",this.pitch);U(this,"radius",0);U(this,"portraitDial",!1);U(this,"floor",0);U(this,"impulse",0);U(this,"frameDirty",!0);U(this,"frameWidth",0);U(this,"frameHeight",0);U(this,"frameFooter",0);U(this,"softwareRenderer");U(this,"lowPower",!1);U(this,"slowTime",0);U(this,"onLost",e=>{e.preventDefault(),this.lost=!0});U(this,"onRestored",()=>{this.lost=!1,this.remaining=-1,this.frameDirty=!0});const e=new y0(16775920,15978408,1.15),t=new wh(16775403,1.25);t.position.set(6,12,10);const i=new wh(14677247,.45);i.position.set(-8,6,-6),this.scene.add(e,t,i,this.table.base,this.sculpture,this.debris),this.sculpture.add(this.blocks,this.caps);const s={alpha:!0,antialias:!0,preserveDrawingBuffer:!1,desynchronized:!0};let r=!1;try{const a=this.canvas.getContext("webgl2",s);if(a){this.renderer=new E2({canvas:this.canvas,context:a,...s});const o=a.getExtension("WEBGL_debug_renderer_info"),l=o?a.getParameter(o.UNMASKED_RENDERER_WEBGL):"";r=/swiftshader|llvmpipe|software|mesa offscreen/i.test(a.getParameter(a.RENDERER)+" "+l)}}catch{}this.softwareRenderer=r,this.canvas.addEventListener("webglcontextlost",this.onLost),this.canvas.addEventListener("webglcontextrestored",this.onRestored)}isWebGLActive(){return!!this.renderer&&!this.lost}dispose(){if(this.disposed)return;this.disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onRestored);const e=new Set([this.cube,this.plainCube,this.sphere,this.smallSphere]);this.scene.traverse(t=>{t instanceof nn&&(t instanceof ed&&t.dispose(),e.add(t.geometry),t.material instanceof Ds&&t.material.map?.dispose(),t!==this.debris&&t.material.dispose())});for(const t of e)t.dispose();this.scene.clear(),this.renderer?.dispose(),this.renderer=void 0,this.index.clear(),this.profile.length=0}include(e,t){const i=this.profile;for(let s=0;s<i.length;s+=2)if(i[s]===e){i[s+1]=Math.max(i[s+1],t);return}i.push(e,t)}reset(e,t){this.grid=new Bl(e.golemVoxels,e.bounds3d),this.index.clear(),this.profile.length=0,this.ornamentCount=0;let i=0,s=0;const r=e.bounds3d.maxY-e.bounds3d.minY+1;this.floor=e.bounds3d.minY-.465;for(let o=0;o<e.golemVoxels.length;o++){const l=e.golemVoxels[o];this.index.set(l.id,{voxelIndex:o,voxel:l,target:{x:0,y:0}});const c=this.extent(l);l.gy===e.bounds3d.minY&&(i=Math.max(i,c)),s=Math.max(s,c),this.include(l.gy+.5,c),this.include(l.gy-.5,c),this.decorate(e,l,o)}this.portraitDial=t,this.radius=Math.max(i*1.1,s*.8,Math.min(s*1.08,r*.48)),this.include(this.floor+.055*this.radius,this.radius*1.03),this.include(this.floor-.14*this.radius,this.radius*1.13),this.table.base.scale.setScalar(this.radius),this.table.base.position.y=this.floor,this.sculpture.position.set(0,this.floor,0),this.flashUntil.fill(0),this.clock=this.flashEnd=0;const a=e.sculptureTheme==="train"||e.sculptureTheme==="castle";this.pitchTarget=this.pitch=(a?25:19)*ai,this.impulse=this.next=0,this.remaining=-1,this.lastLitAngle=NaN,this.blocks.count=0,this.debris.count=0;for(const o of this.pool)o.life=0;this.frameDirty=!0}resize(e){const t=Math.min(window.devicePixelRatio||1,1.5),i=this.softwareRenderer||this.lowPower;this.blocks.geometry=this.debris.geometry=i?this.plainCube:this.cube,this.caps.geometry=i?this.smallSphere:this.sphere;const s=i?Math.min(t,1,Math.max(.6,650/Math.max(e.w,e.h))):t,r=Math.max(1,Math.round(e.w*s)),a=Math.max(1,Math.round(e.h*s));(this.canvas.width!==r||this.canvas.height!==a)&&this.renderer?.setSize(r,a,!1)}extent(e){return Math.hypot(Math.abs(e.gx-this.grid.cx)+.5,Math.abs(e.gz-this.grid.cz)+.5)}adjustPitch(e){this.pitchTarget=Math.max(15*ai,Math.min(38*ai,this.pitchTarget+e))}frame(e,t,i){const s=e.bounds3d.maxY-e.bounds3d.minY+1,r=this.floor+s/2,a=Math.max(s*3.5,this.radius*6),o=Math.sin(this.pitch),l=Math.cos(this.pitch);let c=0,h=-1/0,d=1/0,f=-1/0;for(let x=0;x<this.profile.length;x+=2){const A=this.profile[x],S=this.profile[x+1],_=A-r,y=a-o*_,C=y-l*S,w=y+l*S,F=(l*_-o*S)/C,D=(l*_+o*S)/w,P=S/Math.sqrt(C*w);f=Math.max(f,(F+D)/2+Math.hypot(P,(F-D)/2)),c=Math.max(c,P),h=Math.max(h,F,D),d=Math.min(d,F,D)}const m=t.h-i;let g=Math.min(t.w*.474/c,m*.968/(h-d));const v=!this.portraitDial&&t.x>0&&t.x<t.w,u=v||this.portraitDial?44:Math.min(58,t.h*.18),p=v?t.h*.135-t.x/2:this.portraitDial?u+6:u*1.63,M=(t.w+m)/2-p-Math.SQRT2*(u/2+A2);M>0&&(g=Math.min(g,M/(f-(h+d)/2)));const b=this.camera;b.position.set(0,r+o*a,l*a),b.lookAt(0,r,0),b.aspect=t.w/t.h,b.fov=2*Math.atan(t.h/(2*g))/ai,b.updateProjectionMatrix(),b.projectionMatrix.elements[9]=((h+d)*g-i)/t.h,b.projectionMatrixInverse.copy(b.projectionMatrix).invert(),b.updateMatrixWorld(),this.frameWidth=t.w,this.frameHeight=t.h,this.frameFooter=i,this.frameDirty=!1}world(e,t,i){return this.vector.set(e-this.grid.cx,t-this.floor,i-this.grid.cz).applyMatrix4(this.sculpture.matrixWorld)}projectVoxelToScreen(e,t,i,s,r={x:0,y:0}){const a=this.world(e,t,i).project(this.camera);return r.x=s.x+(1+a.x)*s.w/2,r.y=s.y+(1-a.y)*s.h/2,r}projectById(e,t){const{voxel:i,target:s}=this.index.get(e);return this.projectVoxelToScreen(i.gx,i.gy,i.gz,t,s)}decorate(e,t,i){if(t.depthFromSurface)return;const s=this.grid.neighbors[i*6+4],r=t.accent&&s>=0&&this.grid.neighbors[s*6]>=0?.15:0,a=(c,h,d,f,m,g,v,u=0)=>{const p=this.ornaments[this.ornamentCount++];p.host=i,h-=r,this.vector.set(t.gx-this.grid.cx+c,t.gy-this.floor+h,t.gz-this.grid.cz+d),this.rotation.setFromEuler(this.angles.set(0,0,u)),p.matrix.compose(this.vector,this.rotation,this.scale.set(f,m,g)),p.color.setHex(v).multiplyScalar(1.85);const M=Math.cos(u),b=Math.sin(u),x=Math.hypot(f*M,m*b),A=Math.hypot(f*b,m*M),S=Math.hypot(Math.abs(this.vector.x)+x,Math.abs(this.vector.z)+g);this.include(t.gy+h-A,S),this.include(t.gy+h+A,S)},o=e.sculptureTheme;switch(t.accent){case"eye":o==="owl"&&a(0,0,.455,.49,.5,.09,un),a(0,0,.48,.406,.458,.12,ut),a(0,0,.54,.34,.4,.22,sn),a(-.1,.16,.74,.108,.116,.056,16777215),a(.125,-.07,.745,.05,.055,.035,16774343);break;case"nose":if(o==="dino"||o==="mechadragon"){for(const c of[-1,1])a(c*.21,.16,.49,.09,.12,.06,sn,c*.3);ya(a);break}for(const c of[-1,1])a(c*.23,-.03,.465,.37,.28,.15,ut),a(c*.13,-.1,.61,.16,.052,.032,sn,c*.27);a(0,-.235,.57,.134,.15,.057,16737415),a(0,.11,.635,.247,.165,.16,sn),a(-.07,.19,.767,.069,.04,.03,16772060);break;case"cheek":a(0,.08,.5,.36,.19,.09,16746390),a(-.12,.14,.58,.09,.04,.02,16766645);break;case"cherry":o==="luckycat"?(a(0,0,.52,.46,.46,.31,16760084),a(0,.16,.76,.4,.065,.057,16770685),a(0,-.07,.81,.28,.045,.036,10048291),a(0,-.16,.8,.075,.1,.055,10048291)):(a(0,.66,0,.45,.4,.43,16717637),a(-.14,.86,.34,.1,.072,.053,16775395),a(.09,1.22,0,.045,.33,.045,7616288,-.4),a(-.13,1.3,0,.32,.13,.13,5360949,-.36));break;case"flame":a(0,.57,0,.044,.18,.044,sn),a(0,1,0,.306,.51,.3,16741648,-.19),a(-.03,.98,.19,.17,.32,.16,16772697,.16);break;case"sprinkle":if(o==="pineapple"||o==="train"||o==="rocket")a(0,0,.48,.446,.446,.1,o==="pineapple"?ut:un),a(0,0,.52,.336,.336,.14,o==="train"?16774808:2196684),a(-.11,.12,.648,.12,.065,.033,16777215,.72),a(.14,-.08,.646,.058,.052,.029,ut);else if(o==="teapot")Ea(a,1);else if(o==="mushroom")a(0,.04,.47,.345,.346,.105,ut);else{const c=Math.sign(t.gx);a(-c*.13,.09,.487,.096,.265,.085,ut,c*.7),a(c*.18,-.12,.487,.087,.215,.08,16749740,-c*.58)}break;case"bill":{const c=o==="owl"?.34:.51;a(0,-.1,.5,c*.86,.185,.18,13982220),a(0,.075,.52,c,.21,.24,un),a(-.12,.17,.72,.087,.037,.035,ut);break}default:t.part==="ear"&&t.gy===e.bounds3d.maxY&&t.gz>=0&&o!=="owl"&&this.grid.neighbors[i*6]<0&&a(0,-.03,.48,.285,.35,.074,16751257,-Math.sign(t.gx)*.3)}const l=this.grid.neighbors[i*6+(t.gz<0?1:0)];L2(o,t,a,t.gz!==0&&l<0)}rebuildInstances(e){const t=e.golemVoxels,i=this.grid.neighbors;let s=0;for(let a=0;a<t.length;a++){const o=t[a];if(!o.alive)continue;let l=mu;for(let h=0;h<5;h++){const d=i[a*6+h];d>=0&&t[d].alive&&(l&=~(1<<h))}const c=i[a*6+5];!l&&c>=0&&t[c].alive||(this.visibleVoxelIdx[s]=a,this.masks[s]=l&&this.grid.hasOpening(o,l,t)?l:0,this.blocks.setMatrixAt(s++,this.matrix.makeTranslation(o.gx-this.grid.cx,o.gy-this.floor,o.gz-this.grid.cz)))}this.blocks.count=s,Ua(this.blocks.instanceMatrix,s);let r=0;for(let a=0;a<this.ornamentCount;a++){const o=this.ornaments[a];t[o.host].alive&&(this.caps.setMatrixAt(r,o.matrix),this.caps.setColorAt(r++,o.color))}jh(this.caps,r),this.remaining=e.remainingVoxels}updateModel(e,t){const i=this.remaining!==e.remainingVoxels,s=Math.abs(e.turntableAngle-this.lastLitAngle);if(!i&&!t&&Math.min(s,Os-s)<.035)return;i&&this.rebuildInstances(e),this.lastLitAngle=e.turntableAngle;const r=e.golemVoxels,a=fa(e.turntableAngle);for(let o=0;o<this.blocks.count;o++){const l=this.visibleVoxelIdx[o],c=r[l],h=this.masks[o],d=h&&this.grid.isFrontFacing(c,h,a,r);this.tint.copy(Il[c.color]).multiplyScalar(d?1.08:h?1:.86);const f=this.flashUntil[l]-this.clock;f>0&&this.tint.lerp(T2,Math.min(1,f*1.65/$h)),this.blocks.setColorAt(o,this.tint)}Ua(this.blocks.instanceColor,this.blocks.count)}launch(e,t,i,s,r,a){const o=this.pool[this.next];this.next=(this.next+1)%ca,o.age=0,o.life=a?1.3:.72+Math.random()*.22,o.size=.3+Math.random()*.32,o.tint.copy(Il[s]),o.position.set(e,t,i);const l=2.5+Math.random()*3.4;o.velocity.set(Math.sin(r)*l,(a?10:1.4)+Math.random()*3,Math.cos(r)*l),o.spin.set(Math.random()*22-11,Math.random()*22-11,Math.random()*22-11)}fragments(e){let t=0;for(let i=0;i<ca;i++){const s=this.pool[i];if(s.age>=s.life||(s.age+=e,s.age>=s.life))continue;const r=s.position,a=s.velocity;r.addScaledVector(a,e),r.y-=11*e*e,a.y-=22*e;const o=Math.min(1,(1-s.age/s.life)*2.4),l=s.size*o*o*(3-2*o),c=this.floor+l*.46;r.y<c&&a.y<0&&r.x*r.x+r.z*r.z<this.radius*this.radius&&(r.y=c,a.y*=-.54),this.angles.set(s.spin.x*s.age,s.spin.y*s.age,s.spin.z*s.age),this.rotation.setFromEuler(this.angles),this.debris.setMatrixAt(t,this.matrix.compose(r,this.rotation,this.scale.setScalar(l))),this.debris.setColorAt(t++,s.tint)}(t||this.debris.count)&&jh(this.debris,t)}update(e,t,i,s,r,a){if(this.disposed||s.w<=0||s.h<=r)return;t=Math.min(t,.15),(this.frameWidth!==s.w||this.frameHeight!==s.h||this.frameFooter!==r)&&(this.frameDirty=!0),this.pitch!==this.pitchTarget&&(this.pitch+=(this.pitchTarget-this.pitch)*(1-Math.exp(-t*19)),Math.abs(this.pitchTarget-this.pitch)<1e-4&&(this.pitch=this.pitchTarget),this.frameDirty=!0);const o=this.clock<this.flashEnd;this.clock+=t,this.impulse*=Math.exp(-t*20);let l=!1;for(let f=0;f<i.length;f++){const m=i[f];if(m.type!=="voxel_shatter"&&m.type!=="cannon_fire")continue;const g=i[f+1];if(m.type==="cannon_fire"&&g?.type==="voxel_shatter"&&m.voxelId===g.voxelId)continue;const v=this.index.get(m.voxelId);if(v){this.impulse=Math.min(1,this.impulse+.72),l=!0,this.flashEnd=this.clock+$h,this.flashUntil[v.voxelIndex]=this.flashEnd;for(let u=0;u<6;u++){const p=this.grid.neighbors[v.voxelIndex*6+u];p>=0&&(this.flashUntil[p]=this.flashEnd)}}}const c=l||o||this.frameDirty||this.remaining!==e.remainingVoxels||this.sculpture.rotation.y!==e.turntableAngle;!this.softwareRenderer&&!this.lowPower&&(this.slowTime=Math.max(0,this.slowTime+(t>.036?t:-t)),this.slowTime>=.15&&(this.lowPower=!0)),this.resize(s),c&&(this.frameDirty&&this.frame(e,s,r),this.updateModel(e,l||o)),this.table.wood.rotation.y=this.sculpture.rotation.y=e.turntableAngle,this.table.light.material.opacity=.74+.26*Math.sin(4.5*a);const h=.055*this.impulse;this.sculpture.position.x=h*Math.cos(this.clock*69),this.sculpture.position.z=h*Math.sin(this.clock*69)*.6;const d=this.impulse*.012;this.sculpture.scale.set(1+d,1-d*1.5,1+d),this.sculpture.rotation.z=Math.sin(a*43)*d,this.sculpture.updateMatrixWorld();for(const f of i)if(f.type==="voxel_shatter"){const{x:m,y:g,z:v}=this.world(f.gx,f.gy,f.gz),u=Math.atan2(m,v);for(let p=0;p<5;p++)this.launch(m,g,v,f.color,u+(p+Math.random()-2.5)*.66,!1)}else if(f.type==="level_won")for(let m=0;m<84;m++){const g=m*Os/84;this.launch(Math.sin(g)*this.radius*.46,this.floor+.8,Math.cos(g)*this.radius*.46,gi[m%gi.length],g,!0)}this.fragments(t)}draw(e,t,i){if(this.disposed||i.w<=0||i.h<=0)return;if(this.renderer&&!this.lost){this.renderer.render(this.scene,this.camera),e.drawImage(this.canvas,i.x,i.y,i.w,i.h);return}const s=this.fallbackOrder,r=this.fallbackDepth,a=t.golemVoxels;let o=0;for(let c=0;c<this.blocks.count;c++){const h=this.visibleVoxelIdx[c],d=a[h];r[h]=-this.world(d.gx,d.gy,d.gz).applyMatrix4(this.camera.matrixWorldInverse).z;let f=o++;for(;f&&r[s[f-1]]<r[h];)s[f]=s[f-1],f--;s[f]=h}const l=i.h*this.camera.projectionMatrix.elements[5]*.48;for(let c=0;c<o;c++){const h=a[s[c]],d=Ze[h.color],f=this.world(h.gx,h.gy,h.gz).project(this.camera),m=i.x+(1+f.x)*i.w/2,g=i.y+(1-f.y)*i.h/2,v=l/r[s[c]];e.fillStyle=this.flashUntil[s[c]]>this.clock?"#FFFBE4":d.main,e.strokeStyle=d.deep,e.lineWidth=1.5,e.beginPath(),e.roundRect(m-v/2,g-v/2,v,v,v*.15),e.fill(),e.stroke()}}}const Ji=500,ar=36,Fs=40,oi=Math.PI*2,D2=.19,I2=.84,eu=Array.from({length:ji+1},(n,e)=>"+"+e),U2={...Ze.blue,main:"#BEEFFF",light:"#F5FFFF",dark:"#66BCE5",deep:"#377EA7"};class ac{constructor(){U(this,"age",0);U(this,"life",0);U(this,"x",0);U(this,"y",0);U(this,"color",Ze.red)}start(e,t,i,s){this.x=e,this.y=t,this.color=i,this.life=s,this.age=0}}class N2 extends ac{constructor(){super(...arguments);U(this,"kind","juice");U(this,"originX",0);U(this,"originY",0);U(this,"vx",0);U(this,"vy",0);U(this,"bendX",0);U(this,"bendY",0);U(this,"drag",0);U(this,"gravity",0);U(this,"angle",0);U(this,"spin",0);U(this,"size",0)}}class O2 extends ac{constructor(){super(...arguments);U(this,"toX",0);U(this,"toY",0)}}class B2 extends ac{constructor(){super(...arguments);U(this,"text","");U(this,"tilt",0);U(this,"besideDock",!1);U(this,"ammo",0);U(this,"slotX",0);U(this,"slotY",0)}}class k2{constructor(){U(this,"particles",Array.from({length:Ji},()=>new N2));U(this,"beams",Array.from({length:ar},()=>new O2));U(this,"popups",Array.from({length:Fs},()=>new B2));U(this,"nextParticle",0);U(this,"nextBeam",0);U(this,"nextPopup",0)}spawn(e,t,i,s,r){const a=this.particles[this.nextParticle];return this.nextParticle=(this.nextParticle+1)%Ji,a.start(t,i,s,r),a.kind=e,a.originX=t,a.originY=i,a.angle=Math.random()*oi,a}emitSandStream(e,t,i,s,r,a=36){const o=i-e,l=s-t,c=Math.hypot(o,l)||1,h=Math.min(Ji,Math.floor(a));for(let d=0;d<h;d++){const f=d%3===1,m=this.spawn(f?"foam":"juice",e+Math.random()*12-6,t+Math.random()*12-6,Ze[r],.17+Math.random()*.04);m.age=-.11*d/h,m.vx=i-m.x,m.vy=s-m.y;const g=(Math.min(40,c*.25)+Math.random()*14-7)/c;m.bendX=-l*g,m.bendY=o*g,m.size=f?1.25+Math.random()*1.6:2+Math.random()*3.5}}emitBlockSpawn(e,t,i){const s=Ze[i];this.spawn("puff",e,t,s,.28).size=39;for(let r=0;r<12;r++){const a=(r+Math.random()*.55)*oi/12,o=86+75*Math.random(),l=this.spawn(r%3?"spark":"star",e+Math.cos(a)*16,t+Math.sin(a)*11,r%2?s:Ze.amber,.22+.16*Math.random());l.vx=Math.cos(a)*o,l.vy=Math.sin(a)*o*.74-22,l.drag=3.8,l.gravity=96,l.spin=9,l.size=3+2*Math.random()}}emitCannonMerge(e,t,i,s,r){const a=Ze[i];let o;for(let l=0;l<Fs;l++){const c=this.popups[l];if(!(!c.ammo||c.age>=c.life||c.color!==a)&&(c.slotX-e)**2+(c.slotY-t)**2<=30**2){o=c;break}}o?(o.ammo+=s,o.text=eu[o.ammo],o.age=0):(o=this.emitPopup(r.x,r.y,eu[s],i),o.besideDock=r.besideDock,r.besideDock&&(o.life=.75),o.ammo=s,o.slotX=e,o.slotY=t);for(let l=0;l<18;l++){const c=(l+Math.random())/18*2.8-1.4,h=180+156*Math.random(),d=this.spawn(l%3?"spark":"splash",e+Math.sin(c)*8,t-16,l%4===1?Ze.amber:a,.29+.19*Math.random());d.vx=Math.sin(c)*h*.75,d.vy=-Math.cos(c)*h,d.drag=2.4,d.gravity=490,d.spin=12*Math.sin(c),d.size=3.5+2.8*Math.random()}}emitImpactFlash(e,t,i){const s=Ze[i],r=this.spawn("flash",e,t,s,.105);r.size=19;for(let a=0;a<5;a++){const o=r.angle+a*oi/5,l=150+Math.random()*110,c=this.spawn("spark",e,t,a%2?s:Ze.amber,.14+Math.random()*.06);c.vx=Math.cos(o)*l,c.vy=Math.sin(o)*l,c.drag=4,c.gravity=70,c.size=3+Math.random()*2,c.spin=14}}emitVoxelShatter(e,t,i,s=14){this.burst(e,t,Ze[i],s,"cube")}emitIceBurst(e,t){this.burst(e,t,U2,24,"ice")}emitKeyBurst(e,t){this.burst(e,t,Ze.amber,22,"star")}burst(e,t,i,s,r){const a=Math.min(Ji,Math.floor(s)),o=Math.random()*oi;for(let l=0;l<a;l++){const c=l%3===1,h=r==="cube"&&l%3===2,d=o+(l+Math.random()*.65)*oi/a,f=(c?185:94)+Math.random()*146,m=this.spawn(c?"spark":h?"splash":r,e,t,i,(c?.135:h?.2:.31)+Math.random()*.2);m.vx=Math.cos(d)*f,m.vy=Math.sin(d)*f-(c?0:70),m.gravity=c||r==="star"?92:670,m.drag=c?4.6:2.8,m.size=c?3+Math.random()*4:h?2+Math.random()*2.5:4+Math.random()*4.2,m.spin=Math.random()*20-10}}emitVictoryBurst(e,t,i,s){for(let r=0;r<144;r++){const a=r%2?1:-1,o=a*(Math.random()*1.1-.19),l=.38+Math.random()*.76,c=this.spawn(r%5===0?"star":"confetti",e+a*i*.31,t+s*.15,Ze[gi[r%gi.length]],1.05+Math.random()*.85);c.age=-(r%3)*.085,c.vx=Math.sin(o)*l*i*.87,c.vy=-(Math.cos(o)*l+.23)*s,c.gravity=1.58*s,c.drag=1.45,c.size=2.8+Math.random()*4,c.spin=Math.random()*23-11.5}}emitBeam(e,t,i,s,r){const a=this.beams[this.nextBeam];this.nextBeam=(this.nextBeam+1)%ar,a.start(e,t,Ze[r],D2),a.toX=i,a.toY=s,this.emitImpactFlash(i,s,r)}emitPopup(e,t,i,s){const r=this.popups[this.nextPopup];return this.nextPopup=(this.nextPopup+1)%Fs,r.start(e,t,Ze[s],I2),r.besideDock=!1,r.ammo=0,r.text=i,r.tilt=Math.random()*.25-.125,r}update(e){const t=Math.min(e,.05);if(t>0){for(let i=0;i<Ji;i++){const s=this.particles[i];if(!(s.age>=s.life)&&(s.age+=t,!(s.age<0||s.age>=s.life))){if(s.kind==="juice"||s.kind==="foam"){const r=s.age/s.life,a=r*(.6+.4*r),o=4*a*(1-a);s.x=s.originX+s.vx*a+s.bendX*o,s.y=s.originY+s.vy*a+s.bendY*o}else if(s.kind!=="puff"&&s.kind!=="flash"){const r=(1-Math.exp(-s.drag*s.age))/s.drag;s.x=s.originX+s.vx*r,s.y=s.originY+s.vy*r+s.gravity*(s.age-r)/s.drag}}}for(let i=0;i<ar;i++){const s=this.beams[i];s.age<s.life&&(s.age+=t)}for(let i=0;i<Fs;i++){const s=this.popups[i];s.age<s.life&&(s.age+=t,s.age>=s.life&&(s.text=""))}}}render(e){e.save(),e.lineCap=e.lineJoin="round";const t=e.globalAlpha;e.globalCompositeOperation="source-over";for(let i=0;i<ar;i++){const s=this.beams[i];s.age<s.life&&z2(e,s,t)}for(let i=0;i<Ji;i++){const s=this.particles[i];s.age>=0&&s.age<s.life&&G2(e,s,t)}for(let i=0;i<Fs;i++){const s=this.popups[i];s.age<s.life&&V2(e,s,t)}e.restore()}clear(){for(let e=0;e<Ji;e++)this.particles[e].age=this.particles[e].life;for(let e=0;e<ar;e++)this.beams[e].age=this.beams[e].life;for(let e=0;e<Fs;e++){const t=this.popups[e];t.age=t.life,t.text=""}this.nextParticle=this.nextBeam=this.nextPopup=0}}function hr(n,e,t){n.beginPath(),n.moveTo(0,-e),n.quadraticCurveTo(e*.09,-e*.09,e*.85,0),n.quadraticCurveTo(e*.09,e*.09,0,e),n.quadraticCurveTo(-e*.09,e*.09,-e*.85,0),n.quadraticCurveTo(-e*.09,-e*.09,0,-e),n.closePath(),n.fillStyle=t,n.fill()}function On(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,oi),n.fillStyle=s,n.fill()}function bd(n,e,t,i,s){On(n,e,t,i,s.dark),On(n,e,t-.045*i,i*.9,s.main),On(n,e-i*.17,t-i*.23,i*.63,s.light),On(n,e-i*.36,t-i*.44,i*.235,"#FFFFFF"),!(i<4)&&(n.beginPath(),n.arc(e,t,i*.72,.42,1.36),n.lineWidth=i*.14,n.strokeStyle=s.rune==="cocoa"?"#FFCC80":"#FFFFFFB8",n.stroke())}function yd(n,e,t,i,s,r){n.save(),n.translate(e,t),n.rotate(i),n.scale(s,s),n.beginPath(),n.moveTo(-2.2,0),n.bezierCurveTo(-1,-.4,.43,-1.7,1.07,-.53),n.bezierCurveTo(1.75,.85,-.01,1.32,-2.2,0),n.fillStyle=r.main,n.fill(),n.strokeStyle=r.dark,n.lineWidth=.18,n.stroke(),r.rune==="cocoa"&&On(n,.32,-.19,.54,r.light),On(n,.37,-.39,.26,"#FFF7EE"),n.restore()}function z2(n,e,t){const i=e.age/e.life,s=t*Math.min(1,(1-i)*1.65),r=1-i*.61,a=e.toX-e.x,o=e.toY-e.y,l=Math.hypot(a,o),c=Math.min(.078,12/(l||1)),h=-o*c,d=a*c,f=e.color;if(l>0){n.beginPath(),n.moveTo(e.x,e.y),n.quadraticCurveTo(e.x+a*.5+2*h,e.y+o*.5+2*d,e.toX,e.toY),n.globalAlpha=s*.42,n.strokeStyle=f.glow,n.lineWidth=r*18,n.stroke(),n.globalAlpha=s*.76,n.strokeStyle=f.main,n.lineWidth=r*9,n.stroke(),n.strokeStyle=f.light,n.lineWidth=r*4.8,n.stroke();const g=Math.max(2,Math.min(12,Math.ceil(l/29)));n.globalAlpha=s;for(let v=0;v<g;v++){const u=((v+.25)/g+i*1.14)%1,p=4*u*(1-u),M=e.x+a*u+h*p,b=e.y+o*u+d*p,x=(3.6+p*5+Math.sin(u*15-8*i))*r;bd(n,M,b,x,f),On(n,M-(a*9+o*2)/l,b-(o*9-a*2)/l,r*1.3,"#FFFDEF")}}n.save(),n.globalAlpha=s,n.translate(e.toX,e.toY);const m=9+26*i;for(let g=0;g<5;g++){const v=g*oi/5+.38;yd(n,Math.cos(v)*m,Math.sin(v)*m,v,r*(3.4+g%2),f)}n.restore()}function H2(n,e){n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.lineTo(-1,.54),n.closePath(),n.fillStyle=e.main,n.fill(),n.lineWidth=.22,n.strokeStyle=e.deep,n.stroke(),n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(0,0),n.fillStyle=e.light,n.fill(),n.beginPath(),n.moveTo(0,0),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.fillStyle=e.dark,n.fill(),hr(n,.45,"#FFF9E8")}function G2(n,e,t){const i=e.age/e.life,s=e.color,r=e.size;if(n.globalAlpha=t*Math.min(1,(1-i)*3.2),e.kind==="flash"){n.save(),n.translate(e.x,e.y),n.rotate(e.angle+i*.45),n.globalAlpha=t*(1-i*i),On(n,0,0,r*(.42+i*.68),s.glow),hr(n,r*(1.25-.7*i),"#FFE066"),n.rotate(Math.PI/4),hr(n,r*(1-.55*i),"#FFFFFF"),On(n,0,0,r*.4*(1-i),"#FFFCE5"),n.restore();return}if(e.kind==="puff"){const o=r*(1-.66*(1-i)**2);n.globalAlpha=t*(1-i),n.beginPath(),n.ellipse(e.x,e.y,o,o*.74,0,0,oi),n.lineWidth=8-i*6,n.strokeStyle=s.glow,n.stroke(),n.lineWidth=3-i*2,n.strokeStyle="#FFE392",n.stroke();for(let l=0;l<8;l++){const c=e.angle+l*oi/8;On(n,e.x+o*Math.cos(c),e.y+o*.74*Math.sin(c),5*(1-i),"#FFF9DF")}return}if(e.kind==="juice"||e.kind==="foam"){const o=r*(.91+Math.sin(e.angle+i*12)*.09);e.kind==="juice"?bd(n,e.x,e.y,o,s):(On(n,e.x,e.y,o,"#FFFFFFCA"),n.lineWidth=.75,n.strokeStyle=s.main,n.stroke());return}if(e.kind==="splash"){const o=Math.atan2(e.y-e.originY,e.x-e.originX);yd(n,e.x,e.y,o,r*(1-.5*i),s);return}const a=e.angle+e.age*e.spin;if(n.save(),n.translate(e.x,e.y),e.kind==="spark"||e.kind==="star"){const o=e.kind==="spark",l=r*(o?Math.sin(i*Math.PI)*1.5:1.3+.35*Math.sin(i*14));n.rotate(a*.25),hr(n,l,s.rune==="cocoa"?"#FFB332":o?s.light:s.main),hr(n,l*.72,"#FFFFFF")}else{n.rotate(a);const o=.42+Math.abs(Math.sin(a*1.4))*.58;n.scale(o*r,r),e.kind==="confetti"?(n.fillStyle=Math.cos(a)>0?s.main:s.light,n.fillRect(-.62,-1,1.24,2),n.fillStyle=s.light,n.fillRect(-.62,-1,.25,2)):H2(n,s)}n.restore()}function V2(n,e,t){const i=e.age/e.life,s=1-.64*Math.exp(-11*i)*Math.cos(26*i);n.save(),n.globalAlpha=t*Math.min(1,(1-i)*2.5);const r=i*(2-i);e.besideDock?n.translate(e.x+12*r,e.y-12*r):(n.translate(e.x,e.y-57*r),n.rotate(e.tilt)),n.scale(s,s);const a=n.createLinearGradient(0,-11,0,11);a.addColorStop(0,"#FFFBE8");const o=e.color.rune==="cocoa";a.addColorStop(.54,o?"#FFD590":e.color.light),a.addColorStop(1,o?e.color.light:e.color.main);const l=e.besideDock?20:23,c=e.besideDock?(e.text.length-2)*l*.4:0;qt(n,e.text,c,0,l,a,o?e.color.deep:Ii.ink),n.restore()}const Ed=3,W2=2,ha=.22,X2=.35,or=.65,tu=.55,Hi=Math.PI*2,{ink:rt,inkSoft:An,card:Na,border:_r}=Ii,[oc,lc,cc,cs]=Ii.wood,Oi="#FFF5DA",ct="#FFFFFF",Oa=["BAKERY","HARBOR","CARNIVAL","EXPRESS","KINGDOM"],Ba=10,Ft=(n,e)=>({x:n,y:e}),q2=(n,e,t,i=22)=>n+(e-n)*(1-Math.exp(-t*i));function Ke(n,e,t,...i){const s=n.createLinearGradient(0,e,0,e+t);return i.forEach((r,a)=>s.addColorStop(a/(i.length-1),r)),s}function $t(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Fr(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&$t(n,t,i)}function ge(n,e,t,i,s,r,a,o,l=1){Bn(n,e,t,i,s,r),Fr(n,a,o,l)}function Ot(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Hi),Fr(n,s,r,a)}function Is(n,e,t,i,s){const r=n.createRadialGradient(e,t,0,e,t,i);r.addColorStop(0,s),r.addColorStop(1,s.slice(0,7)+"00"),n.fillStyle=r,n.fillRect(e-i,t-i,2*i,2*i)}function qn(n,e,t,i,s,r,a,o=1){n.beginPath(),n.ellipse(e,t,i,s,0,0,Hi),Fr(n,r,a,o)}const nu=new Map;function it(n,e,t,i,s=1){let r=nu.get(e);r||(r=new Path2D(e),nu.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function ns(n,e,t,i,s=ct){n.save(),n.translate(e,t),n.scale(i,i),it(n,"M0 -1Q.09 -.06 .84 0Q.09 .06 0 1Q-.09 .06 -.84 0Q-.09 -.06 0 -1Z",s),n.restore()}function Bi(n,e,t,i,s=!0){n.save(),n.translate(e,t),n.scale(i/24,i/24);const r="M-4 -20Q0 -28 4 -20L9 -11L20 -9Q27 -8 22 -2L14 6L16 17Q17 25 10 21L0 16L-10 21Q-17 25 -16 17L-14 6L-22 -2Q-27 -8 -20 -9L-9 -11Z";if(!s){it(n,r,"#F6E3C2","#C39163",2.4),n.restore();return}n.translate(0,2),it(n,r,"#DF802A","#A25129",2.4),n.translate(0,-3),it(n,r,Ke(n,-23,45,"#FFFFA1","#FFCD37","#FF9621"),"#AF5926",2),n.scale(.79,.79),it(n,r,"#FFEC794D","#FFF89C",1.65),it(n,"M-18 -5L-8 -7L-3 -15Q-3 -3 -18 -5",ct),n.restore()}function Ve(n,e,t,i,s,r,a=1/0,o){n.save(),n.translate(t,i),n.scale(Math.min(1,a/(e.length*s*.8)),1),qt(n,e,0,0,s,r,o),n.restore()}function Ad(n,e,t){return{x:n.x-e/2,y:n.y-t/2,w:e,h:t}}function Y2(n,e,t){const i=1+Math.max(...n.cells.map(a=>a.dc)),s=1+Math.max(...n.cells.map(a=>a.dr)),r=t*.065;return{x:e.x-r,y:e.y-r,w:i*t+2*r,h:s*t+2*r}}function Z2(n,e){const t=n/e<1.05,i=t&&n/e>.515&&e>=560,s=i?Math.min(72,n*.17):0,r=t?Math.min(52,Math.max(46,e*.057)):Math.min(64,e*.098),a={x:0,y:0,w:n,h:r},o=t?Math.min(58,Math.max(50,e*.062)):Math.min(n*.21,e*.132,98),l=Math.min(n*.205,o*(t?.88:.79)),c=i?8:o,h=e-r-c,d=Math.min(n,(e-r)*2.14),f=(n-d)/2,m=Math.min(66,Math.max(56,e*.071)),g=t?Math.min(30,Math.max(26,e*.035)):Math.min(40,h*.066),v=h-m-g,u=t?Math.max(1,Math.min(n*.9,v*(i?.54:.516),v-e*.371)):Math.min(d*.32,h*.81)*1.12,p=u/(t?1.1:1.12),M=Ft(t?n/2:f+d*.196,t?e-c-u/2:r+h/2),b={x:M.x-u/2,y:M.y-u/2,w:u,h:u},x=t?Math.min(n*.216,u*.283):Math.min(d*.084,h*.218),A=t?Ft(M.x,b.y-m*.535):Ft(f+d*.46,M.y),S=Array.from({length:4},($e,Q)=>{const de=(Q-1.5)*x;return Ft(A.x+(t?de:0),A.y+(t?0:de))}),_=t?{x:A.x-x*2.09,y:b.y-m,w:x*4.18,h:m}:{x:b.x+u,y:A.y-x*2.03,w:A.x+x*.51-b.x-u,h:x*4.12},y=Math.min(u*.95,g*10),C={x:M.x-y/2,w:y,h:g,y:t?_.y-g:M.y+(h+u)/4-g/2+5},w=t?C.y-r:e-r-6,F=t?n-s*2:d*.484,D={x:t?s:f+d*.51,y:r,w:F,h:w},P=i?{x:n-s,y:r,w:s,h:w*.54}:{x:0,y:e-o,w:t?n:d*.4+f,h:o},O=t?Math.min(w*.091,i?s/2.65:n*.072,29):Math.min(F/(gi.length*2.52),w*.09,48),k=t?0:O*1.65,K=Ft(D.x+F/2,r+(w-k)/2),B=Math.min(F/245,(w-k)/240),J=Math.min(n/366,e/370,1.23),X=Ft(n/2,e/2),j=Math.min(n-Math.min(n*.04,r*.8),t?640:1320),_e=t?Math.max(22,r*.47):r/2,Se=r*(t?.78:.72);return{w:n,h:e,portrait:t,sideTools:i,hud:r,hudRect:a,hudWidth:j,hudY:_e,hudHeight:Se,shelf:o,toolD:l,step:x,size:p,board:M,rail:A,slots:S,hero:K,stageW:F,stageH:w,stageRect:D,stageFooter:k,chip:O,toyScale:B,modal:X,modalScale:J,nextRect:C,dockRect:_,boardRect:b,toolsRect:P}}function Q2(n,e){return n.portrait?{x:n.hero.x+(e.x-n.hero.x)*(n.sideTools?.5:.64),y:n.nextRect.y-Math.min(64,n.stageH*.23),besideDock:!1}:{x:n.dockRect.x+n.dockRect.w+22,y:e.y,besideDock:!0}}function Td(n,e){switch(e){case"tool:undo":return n.canUndo&&n.tools.undo>0;case"tool:hint":return n.status==="playing"&&n.tools.hint>0&&n.blocks.some(t=>!t.iceCount&&Xs(n,t.color)>=0&&(n.cannons.includes(null)||dr(n,t)));case"tool:melt":return!!zl(n);default:return!0}}function hc(n){const e=n.portrait?4:2,t=n.portrait?360:780,i=n.portrait?666:594,s=Math.min((n.w-18)/t,(n.h-20)/i,n.portrait?1.3:1.12);return{width:t,height:i,k:s,rows:e}}function wd(n,e,t=!1){if(n.portrait&&!t&&!e.cannons.slice(1).some(Boolean)){const i=Math.min(n.w-10,n.rail.x+220),s=e.cannons[0]?n.slots[0].x+n.step*.44:n.w-i;return{x:(s+i)/2,y:n.rail.y,w:i-s,h:39}}if(n.portrait){const i=n.sideTools?n.stageRect.x:8,s=Math.min(340,n.w-i-(n.sideTools?i:56));return{x:i+s/2,y:n.hud+27,w:s,h:40}}return{x:n.board.x,y:(n.hud+n.boardRect.y)/2,w:Math.min(490,n.boardRect.w),h:Math.min(40,n.boardRect.y-n.hud-9)}}function uc(n){const e=n.portrait?360:740,t=n.portrait?568:428,i=Math.min((n.w-16)/e,(n.h-18)/t,1.28),s=n.portrait?2:5,r=10,a=n.modal.x-e*i/2,o=n.modal.y-t*i/2,l=(e-40-(s-1)*r)/s,c=(t-166-60+r)/(Ba/s)-r,h=(e-40-20)/Oa.length;return{width:e,height:t,k:i,cols:s,gap:r,x:a,y:o,tileW:l,tileH:c,tabW:h}}function Cd(n,e){const t=e?544:492,i=Math.min((n.w-18)/356,(n.h-26)/t,1.3);return{height:t,k:i,top:n.modal.y-t*i/2}}function Bo(n,e,t,i=!1,s=!1,r=!1,a=0){const{w:o,h:l,hudWidth:c,hudY:h,hudHeight:d,portrait:f,modal:m,modalScale:g,shelf:v,board:u,toolD:p}=n,M=[];function b(A,S,_,y,C,w=C,F=!1){M.push({id:A,label:S,x:_,y,w:C,h:w,radius:Math.min(C,w)/2,round:F})}function x(A,S,_,y,C){b(A,S,_,y,C,C,!0)}if(r){const{width:A,height:S,k:_}=hc(n),y=m.y+(S/2-47)*_,C=(A/2-30)*_,w=(C+12*_)/2;x("ui:rules_x","Close rules",m.x+(A/2-37)*_,m.y-(S/2-38)*_,Math.max(44,44*_)),b("ui:replay_tutorial","Replay Tutorial",m.x-w,y,C,48*_),b("ui:close_rules","Got It!",m.x+w,y,C,48*_)}else if(i)b("ui:skip","Show results",o/2,l/2,o,l);else if(t){const{width:A,k:S,cols:_,gap:y,x:C,y:w,tileW:F,tileH:D,tabW:P}=uc(n);for(const[O,k]of Oa.entries())b("chapter:"+(O+1),"CH"+(O+1)+" "+k,C+(20+P/2+O*(P+5))*S,w+117*S,P*S,62*S);for(let O=0;O<Ba;O++){const k=(t-1)*Ba+O+1;b("level:"+k,String(k),C+(20+F/2+O%_*(F+y))*S,w+(166+D/2+Math.floor(O/_)*(D+y))*S,F*S,D*S)}x("ui:close","Close",C+(A-39)*S,w+40*S,Math.max(44,44*S))}else if(e.status==="playing"){const A=d*.18,S=f?e.levelTag==="normal"?Math.min(70,c*.18):Math.max(44,c*.126):Math.min(c*.265,d*5.16),_=f?44:Math.min(c*.087,Math.max(44,d*.8));b("ui:levels","Levels",(o-c+S)/2+A,h,S,_);const y=(o+c-_)/2-A,C=_+(f?1:Math.min(c*.009,_*.24));x("ui:rules","How to play",y-C*3,h,_),x("ui:mute","Sound",y-C*2,h,_),x("ui:haptics","Haptics",y-C,h,_),x("ui:retry","Restart",y,h,_);const w=f?44:Math.min(58,n.stageH*.18),F=w/2+3,D=n.toolsRect.w/2;x("ui:autorotate",e.autoRotate?"Pause rotation":"Resume rotation",n.sideTools?o-D:n.stageRect.x+n.stageW-(f?F:w*.8),n.stageRect.y+(n.sideTools?n.toolsRect.h/4:f?F:w*.83),w);for(const[P,O]of["Undo","Melt","Hint"].entries()){const k=n.sideTools?P<2?D:o-D:u.x+(P-1)*p*1.47,K=n.sideTools?n.hud+(P?.75:.25)*n.toolsRect.h:l-v*(f?.51:.54);x("tool:"+O.toLowerCase(),O,k,K,p)}if(a){const P=wd(n,e,a===3);b("ui:tutorial_skip","Skip",P.x+P.w/2-34,P.y,60,44)}!e.blocks.length&&e.remainingVoxels&&x("ui:fast","Fast forward",u.x,u.y,Math.min(p,n.size*.18))}else{const A=m.y+113*g;if(e.status==="won"){const S=s||e.level===e.maxLevels,{top:_,height:y,k:C}=Cd(n,S),w=_+(y-101)*C,F=_+(y-43)*C;b("ui:next",e.level===e.maxLevels?"Play Again":"Next Level",m.x,w,298*C,52*C),b("ui:retry","Replay",m.x-78*C,F,142*C,44*C),b("ui:save_card","Save Card",m.x+78*C,F,142*C,44*C),S&&b("ui:levels","Levels",m.x+103*C,_+382*C,92*C,44*C)}else b("ui:retry","Retry",m.x+(e.canUndo?72:0)*g,A,(e.canUndo?130:218)*g,52*g),e.canUndo&&b("tool:undo","Undo",m.x-72*g,A,130*g,52*g)}return M}function dc(n,e,t,i,s,r){for(let a=0;a<r;a++){const o=i*(.1+.85*(a*.618%1)),l=t+s*((a+.5)/r),c=Math.min(4,s*.03)*Math.sin(a*4);n.beginPath(),n.moveTo(e,l),n.bezierCurveTo(e+o*.6,l+c,e+o,l-c,e+i,l),$t(n,a%3?"#A9592517":"#FFF5CA55",1+a%2*.8),!(a%4)&&(n.beginPath(),n.moveTo(e+o-i*.09,l+2),n.quadraticCurveTo(e+o,l+4+c,e+o+i*.06,l+1),$t(n,"#AC632727",.8))}}function K2(n,e){const{w:t,h:i,hero:s,stageH:r,stageW:a,portrait:o}=e;n.fillStyle=Ke(n,0,i,...Ii.background),n.fillRect(0,0,t,i),Is(n,s.x,s.y,Math.min(a,r)*1.2,"#FFCD8366"),Is(n,t*.28,0,Math.max(t,i)*.68,"#FFDB9B7A"),Is(n,t*.39,i*.2,Math.max(t,i)*.48,"#FFFDF3CE"),n.save(),n.transform(1,0,-.55,1,0,0),n.fillStyle=Ke(n,0,i,"#FFFFFF38","#FFFFFF00");for(const l of[.14,.58,1.02])n.fillRect(t*l,0,t*.29,i),n.fillRect(t*(l+.315),0,t*.041,i);if(n.restore(),!o){const l=i*.653;ge(n,0,l,t,i-l,0,Ke(n,l,i-l,"#FFE9C7","#FFDBAB","#F8C790")),ge(n,0,l,t,3,0,"#FFF7DCA8"),dc(n,0,l,t,i-l,32),Is(n,t*.6,i*.9,t*.55,"#FFFBE982")}}function $2(n,e,t){const{w:i,h:s,hero:r,toyScale:a}=e;n.save();for(let o=0;o<36;o++){const l=i*(o*.618%1)+Math.sin(o+t*.5)*8,c=(o*.38263+t*.034)%1,h=(1-c)*(e.portrait?e.rail.y-e.step/2:s*.71);!e.portrait&&l<e.rail.x+e.step*.65||(n.globalAlpha=Math.sin(c*Math.PI)*.67,Ot(n,l,h,3+o%11,"rgba(255, 255, 255, 0.55)"))}n.translate(r.x,r.y),n.scale(a,a);for(const[o,[l,c,h]]of[[-87,-80,11],[89,-89,7],[103,-56,13],[-106,-32,6],[-99,10,12],[92,46,7],[118,20,5],[62,-111,5]].entries()){const d=Math.sin(t*2.9+o*1.65);n.globalAlpha=.76+d*.24,Is(n,l,c,h*2.1,"#FFBA3585"),ns(n,l,c,h*(1+d*.23))}n.restore()}function iu(n,e,t,i,s,r,a){ge(n,e,t+a+5,i,s,r,"#A958292E"),ge(n,e,t+a,i,s,r,Ke(n,t,s,"#E8BE8C","#D69F67","#BC763F"),cs,2),ge(n,e,t,i,s,r,Ke(n,t,s,"#FFE8B7",oc,lc),"#AD6334",2),ge(n,e+3,t+3,i-6,s-6,r-3,"#FFF4CF26","#FFF9DAAB",2),n.save(),n.clip(),dc(n,e,t,i,s,Math.ceil(s/9)),n.restore()}function su(n){const{rail:e,step:t,portrait:i}=n,s=t*(i?4.18:1.02),r=i?n.dockRect.h-19:t*4.12,a=i?n.dockRect.y+3:e.y-r/2+t*.03;return{x:e.x-s/2,y:a,w:s,h:r}}const ru={"tool:undo":["#38BDF8","#0284C7","#09638F"],"tool:melt":["#FBBF24","#F97316","#BB4A16"],"tool:hint":["#C084FC","#A855F7","#7430A8"]};function fc(n,e){it(n,"M14 3A14 14 0 1 1 10 -10",null,e,4.5),it(n,"M13 -17L15 -6L4 -8Z",e,e,1.6)}function J2(n,e,t){const i="#99562E";switch(e){case"ui:rules":it(n,"M-9 -8C-9 -19 10 -19 10 -8C10 -1 0 -3 0 4",null,i,5.8),Ot(n,0,13,3.3,i);break;case"ui:mute":it(n,"M-16 -5H-10L-3 -12V12L-10 5H-16Z",i,i,1.8),it(n,"M3 -6Q10 0 3 6M9 -11Q21 0 9 11",null,i,3.4);break;case"ui:haptics":ge(n,-6.7,-12.5,13.4,25,3,i,i,2),ge(n,-4.6,-10,9.2,15.5,1,Oi),Ot(n,0,9,1.6,Oi),it(n,"M11 -6Q15 0 11 6M15 -9Q21 0 15 9M-11 -6Q-15 0 -11 6M-15 -9Q-21 0 -15 9",null,i,2.5);break;case"ui:autorotate":ge(n,-10,-12,7,24,2.5,i),ge(n,3,-12,7,24,2.5,i);break;case"ui:resume":fc(n,i),it(n,"M-4 -6L6 0L-4 6Z",i,i,1.5);break;case"ui:retry":it(n,"M4 -10A11.2 11.2 0 1 0 11 1",null,i,4.5),it(n,"M0 -17L10 -11L0 -4Z",i,i,2);break;case"ui:rules_x":case"ui:close":it(n,"M-9 -9L9 9M-9 9L9 -9",null,i,4.7);break;case"ui:fast":it(n,"M-15 -11L0 0L-15 11ZM2 -11L17 0L2 11Z",i,i,2);break;case"tool:undo":it(n,"M-16 -4L-5 -15Q-3 -17 -3 -14V-9H3C21 -9 22 13 6 15H-2Q-6 15 -5 9Q-5 7 -2 7H4C10 7 10 -1 3 -1H-3V4Q-3 7 -6 5L-16 -4Z",Ke(n,-12,28,ct,"#C3F2FF"),"#19588C",1.9);break;case"tool:melt":n.save();for(let s=0;s<8;s++)n.rotate(Hi/8),ge(n,-1.5,-19,3,5.5,1.5,"#FFF9A5","#C05119",.9);n.restore(),Ot(n,0,0,11,"#FFF28C","#D45A1B",1.8),it(n,"M0 -9C-1 -5 -8 0 -6 5C-4 11 6 10 7 3Q8 1 5 -4L3 -1Q3 -6 0 -9Z",Ke(n,-7,14,"#FFA719","#FF6735"),"#D95417",1.3),it(n,"M1 0Q-5 6 0 7Q5 7 1 0Z","#FFF7AB");break;case"tool:hint":Is(n,0,-3,25,"#FFE896C9"),it(n,"M-5 8Q-5 6 -8 3A10.6 10.6 0 1 1 8 3Q5 6 5 8Z",Ke(n,-14,21,"#FFFEC8","#FFE44A","#FFA824"),"#86375F",1.8),it(n,"M-6 -6Q-5 -10 -1 -10M-15 -3H-18M15 -3H18M-11 -13L-13 -16M11 -13L13 -16M0 -17V-20",null,"#FFFCC1",2.15),it(n,"M-3 -2L0 1L3 -2M0 1V7",null,"#DA7418",1.9),ge(n,-5.5,8,11,6,2,ct,"#723873",1.8),ge(n,-3,14,6,2.5,1,"#723873");break}if(t){const s="M-15 -15L15 15";it(n,s,null,Oi,7.5),it(n,s,null,"#E5444A",4.8)}}function pc(n,e,t,i=!1,s){n.save(),n.translate(e.x,e.y+(t?2:0));const r=ru[e.id]&&i?["#E5D8C6","#BEA695","#987361"]:ru[e.id],a=e.radius/30*(t?.93:1)*(r?1:.89);if(n.scale(a,a),Ot(n,0,5,31,"#A55D3038"),Ot(n,0,3,30,lc,"#AC6938",1.9),Ot(n,0,0,30,Ke(n,-30,60,ct,Oi,"#FFDFA7"),"#B67343",1.9),r){const[o,l,c]=r;Ot(n,0,1,26,c,c,1.6),Ot(n,0,-1,26,Ke(n,-27,53,ct,o,l),c,1.6),Ot(n,0,-2,23.6,"#FFFFFF00","#FFFFFF69",1.2),it(n,"M-19 -13Q-16 -19 -10 -20M-6 -21H-5",null,ct,2.5),it(n,"M10 19Q16 17 19 11",null,"#FFFFFF70",1.75)}else Ot(n,0,-.5,26,"#FFFEF252","#FFFFF7",1.8),qn(n,-7,-18,8,3,ct);J2(n,e.id,i&&!r),s!==void 0&&(Ot(n,21,21,11.7,s&&!i?Ke(n,9,23,"#FF9283","#FF555B","#DF3B42"):cc,"#9E4329",1.6),qt(n,String(s),21,21,12.5,ct,"#9C372B")),n.restore()}function Rd(n,e,t){const{hudHeight:i,hudY:s,portrait:r}=n,a=t.find(g=>g.id==="ui:levels"),o=t.find(g=>g.id==="ui:rules");let l=a.x+a.w/2+i*(r?.12:.32);const c=o.x-o.radius-i*(r?.08:.32);let h=null,d=!1;if(e.levelTag!=="normal"){const g=e.levelTag==="relief"?3.375:3;d=c-l<60+g*16;const v=d?i*.62:Math.min(i*.62,(c-l-60)/g);h={x:l,y:s-v/2,w:v*(d?1:g),h:v},l+=h.w+(r?3:14)}const f=r?0:Math.min((c-l)*.4,i*4.6),m={x:l,y:s-i/2,w:c-f-l,h:i};return{level:a,tagRect:h,compact:d,progressRect:m,end:c,stats:f}}function j2(n,e,t){const i=t.y+t.h/2,s=t.w<78,r=Math.min(t.h*.49,t.w*.38),a=t.x+(s?4:r*.79),o=t.x+t.w-4-a;if(r<=0)return;ge(n,a-4,i-r/2-4,o+8,r+8,r,"#FFE7BE",_r,1.5),ge(n,a,i-r/2,o,r,r,Ke(n,i-r/2,r,"#BD8057","#EDC18B"),"#B87545",1.8),n.save(),n.clip();let l=a;const c=pr();for(const h of e.golemVoxels)h.alive&&c[h.color]++;for(const h of gi){const d=c[h];if(!d)continue;const f=o*d/e.totalVoxels,m=Ze[h];n.fillStyle=Ke(n,i-r/2,r,m.light,m.main,m.dark),n.fillRect(l,i-r/2,f,r),l+=f}for(let h=1;h<9;h++){const d=a+o*h/9;if(d>=l)break;n.fillStyle="#8E42384F",n.fillRect(d-1.4,i-r/2,1.4,r),n.fillStyle="#FFFCE87D",n.fillRect(d,i-r/2,1.6,r)}ge(n,a,i-r*.45,o,r*.22,r,"#FFFFFF65"),n.restore(),Ve(n,e.remainingVoxels+"/"+e.totalVoxels,a+o*(s?.5:.54),i,r*(s?.58:.64),ct,o*(s?.94:.74),rt),s||Bi(n,a-r*.05,i,r*.73)}function ev(n,e,t,i,s,r,a){const{w:o,hudWidth:l,hudHeight:c,hudY:h,portrait:d}=e,{level:f,tagRect:m,compact:g,progressRect:v,end:u,stats:p}=Rd(e,t,i),M=(o-l)/2,b=h-c/2;if(ge(n,M,b+8,l,c,c*.39,"#A457312B"),ge(n,M,b+4,l,c,c*.39,"#EFC28D",_r,2),ge(n,M,b,l,c,c*.39,Ke(n,b,c,Na,"#FFF4D8"),_r,2),ge(n,M+3,b+3,l-6,c-6,c*.33,"#FFFFFF00",ct,1.7),!d){const C=f.x,w=b+c*.06;ge(n,C-c*1.47,w-c*.17,c*2.94,c*.34,c*.14,Na,_r,1.5),Ve(n,"JUICY CRITTER JAM",C,w,c*.183,An);for(const F of[-1,1])ns(n,C+F*c*1.32,w,c*.09,"#E6872F")}const x=c*.64,A=f.x-f.w/2,S=h-x/2+(s===f.id?2:0);ge(n,A,S+2,f.w,x,x,"#E99431","#C0793F",1.5),ge(n,A,S,f.w,x,x,Ke(n,S,x,"#FFEC99","#FFCD5D"),"#D8943F",1.5),ge(n,A+4,S+3,f.w-8,x*.33,x,"#FFF8CD80");const _=(d&&m?"LV ":"LVL ")+t.level+(d?"":" · "+t.levelName.toUpperCase());Ve(n,_,f.x-x*.189,S+x/2,x*(d?.39:.43),rt,f.w-x*.86),n.beginPath();const y=A+f.w-x*.38;if(n.moveTo(y-x*.1,h-1),n.lineTo(y,h+x*.07),n.lineTo(y+x*.1,h-1),$t(n,rt,x*.077),m&&t.levelTag!=="normal"&&Vo(n,m.x,m.y,m.h,t.levelTag,g),j2(n,t,v),!d)for(const[C,w,F]of[[0,"SCORE",String(t.score)],[1,"COMBO","x"+t.combo]]){const D=u-p*(C?.23:.69);ge(n,D-p*.207,h-x*.55,p*.414,x*1.1,x*.4,C?"#FFE7C6":"#FFEDBB","#E7BD83",1.3),Ve(n,w,D,h-x*.23,x*.24,An,p*.35),Ve(n,F,D,h+x*.19,x*.39,rt,p*.35)}for(const C of i){if(!C.round)continue;const w=C.id.startsWith("tool:")?t.tools[C.id.slice(5)]:void 0,F=C.id==="ui:mute"&&r||C.id==="ui:haptics"&&!a,D=!Td(t,C.id);D&&(n.globalAlpha=.64);const P=C.id==="ui:autorotate"&&!t.autoRotate?{...C,id:"ui:resume"}:C;pc(n,d&&w!==void 0?{...P,radius:C.radius*.94}:P,C.id===s,F||D,w),n.globalAlpha=1,!D&&C.id==="tool:melt"&&t.gates.some(O=>O.locked)&&Wa(n,C.x-C.radius*.79,C.y-C.radius*.52,C.radius*.38)}}function au(n,e,t,i,s){n.save(),n.translate(e,t),n.scale(i,i);const r="M-68 -9Q0 28 68 -9";it(n,r,null,"#AF5129",10),it(n,r,null,"#FFD447",7),n.setLineDash([8,6]),n.lineDashOffset=-Math.sin(s*3.2)*56,it(n,r,null,"#FFFBE3",3),n.setLineDash([]);for(const a of[-1,1])n.save(),n.scale(a,1),it(n,"M54 -15L77 -13L65 6Z","#FFF678","#B7592A",2.6),n.restore();n.restore()}function ou(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),n.rotate(-.35);const s="M-5 24V5C-5 -2 5 -2 5 5V16C5 10 14 10 14 16C16 10 23 13 23 19C26 14 32 17 32 23V32Q32 38 26 45H3Q-1 42 -13 28C-19 21 -12 17 -5 24Z";n.translate(1,3),it(n,s,"#96482477"),n.translate(-1,-3),it(n,s,Ke(n,20,24,ct,"#FFE1A3"),rt,2.8),ge(n,1,42,27,9,4,"#FFB136",rt,2.4),it(n,"M5 16V20M14 16V20M23 19V22",null,rt,2.2),n.restore()}const lu=[["1. 1 CELL = 4 SHOTS","EACH CELL LOADS 4 RAPID SHOTS!","TAP TO SLIDE OR DRAG TO GATE","SAME COLOR MERGES 32-60+ AMMO!"],["2. FRONT BLAST","HITS FRONT CUBES ONLY (±52°)","CLEAR OUTER SHELL TO REVEAL INNER","TRAY JAMMED? UNDO OR RETRY"],["3. CONTINUOUS WAVES","NEW BLOCKS DROP IN AS YOU CLEAR","WATCH NEXT BAR FOR UPCOMING","MAKE ROOM FOR BIG BLOCKS"],["4. SPIN 360° & SPECIALS","DRAG 3D TOY TO AIM BACK","CLEAR TO THAW · KEY UNLOCKS","RAIL BLOCKS FOLLOW ARROWS"]];function tv(n,e,t,i){const{width:s,height:r,k:a,rows:o}=hc(e),l=o===4,c=4/o,h=(s-40-10*(c-1))/c,d=(r-154-10*(o-1))/o;n.save(),n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.translate(e.modal.x,e.modal.y),n.scale(a,a);const f=-s/2,m=-r/2;ge(n,f,m,s,r,28,"#FFF6DA"),Tr(n,f,m,s,r,13),Bi(n,f+39,m+38,17),Ve(n,"HOW TO PLAY",0,m+39,l?24:29,rt);for(const[g,[v,...u]]of lu.entries()){const p=["#C8274B","#BD530A","#246FC1","#16775B"][g],M=f+20+h/2+g%c*(h+10),b=m+68+d/2+Math.floor(g/c)*(d+10);n.save(),n.translate(M,b),ge(n,-h/2,-d/2+3,h,d,16,"#EEC893"),ge(n,-h/2,-d/2,h,d,16,Ke(n,-d/2,d,ct,"#FFFCF3"),"#E6B57C",1.6),n.save(),n.translate(l?-97:0,l?0:-19),n.scale(l?.76:1,l?.76:1),qn(n,0,0,78,53,p+"18"),sp(n,g),n.restore();const x=l?58:0,A=l?185:h-22;Ve(n,v,x,l?-34:-82,l?16.5:19,p,A,ct),u.forEach((S,_)=>{const y=l?-6+_*21:45+_*20;Ve(n,S,x,y,l?12.3:14,_?An:rt,A)}),n.restore()}n.restore();for(const g of t){if(g.round){pc(n,g,i===g.id);continue}const v=g.id==="ui:close_rules",u=v?"#117646":cs,p=g.y-g.h/2+(i===g.id?3:0),M=g.x-g.w/2,b=v?Ke(n,p,g.h,"#8CF0AE","#21C878","#129357"):Ke(n,p,g.h,"#FFEEBB","#FFCF73","#F6A742");ge(n,M,p+4,g.w,g.h,g.h/2,u),ge(n,M,p,g.w,g.h,g.h/2,b,u,2),ge(n,M+9,p+3,g.w-18,g.h*.38,g.h/4,"#FFFFFF40"),Ve(n,g.label.toUpperCase(),g.x,p+g.h/2,(v?19:16)*a,v?ct:rt,g.w*.86,v?u:void 0)}return"HOW TO PLAY. "+lu.flat().join(". ")}function Fd(n,e,t,i){const s=e.length*i*.8;Ve(n,e,-i*.79,t,i,An),Bi(n,s/2,t,i*.64)}function nv(n,e,t,i,s,r,a){const{x:o,y:l,width:c,height:h,k:d}=uc(e),f=Oa.map(()=>0);for(const[g,v]of Object.entries(r))f[Math.floor((Number(g)-1)/Ba)]+=v.stars;const m=f.reduce((g,v)=>g+v,0)+"/"+t.maxLevels*3;n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.save(),n.translate(o,l),n.scale(d,d),ge(n,0,0,c,h,26,Ke(n,0,h,"#FFFDF5","#FFEDCB")),Tr(n,0,0,c,h,12),n.translate(c/2,0),Ve(n,"SELECT LEVEL",0,36,23,rt),Fd(n,m,64,16),Bi(n,41-c/2,41,17);for(const[g,v]of["hard","relief","boss"].entries()){const u=e.portrait?24:29,p=(g-1)*u*3.95;Vo(n,p-u*(v==="relief"?1.6875:1.5),h-31-u/2,u,v)}n.restore();for(const g of i){if(g.round){pc(n,g,a===g.id);continue}const v=g.id.startsWith("chapter:"),u=Number(g.id.split(":")[1]),p=u===(v?s:t.level),[M,b,x,A]=p?v?["#78F2CE","#24BE99","#0B977F","#076652"]:["#FFF697","#FFD454","#FFAF2C","#B46C19"]:v?["#FFF5D9","#FFE6B3","#FFD394","#C78648"]:["#FFFFFF","#FFFAE8","#FFE9BE","#CF9058"];n.save(),n.translate(g.x,g.y+(a===g.id?3*d:0)),n.scale(d,d);const S=g.w/d,_=g.h/d,y=v?12:15;if(ge(n,-S/2,3-_/2,S,_,y,A),ge(n,-S/2,-_/2,S,_,y,Ke(n,-_/2,_,M,b,x),A,1.8),ge(n,4-S/2,3-_/2,S-8,_*.37,y,"#FFFFFF40"),v)Ve(n,"CH"+u,0,-16,14,p?ct:rt,S-9,p?A:void 0),Ve(n,Oa[u-1],0,1,e.portrait?10:12,p?ct:An,S-6,p?A:void 0),Ve(n,f[u-1]+"/30",-7,18,10,p?ct:rt,S-23,p?A:void 0),Bi(n,e.portrait?19:23,18,6.3);else{const{levelTag:C}=Zn(u),w=r[u],F=e.portrait?5:0,D=(e.portrait?0:19)-(w?.bestMoves?8:0);Ve(n,g.label,e.portrait?-50:0,e.portrait?0:-20,e.portrait?21:23,rt);for(let P=0;P<3;P++)Bi(n,F+(P-1)*22,D,9.5,P<(w?.stars??0));w?.bestMoves&&Ve(n,w.bestMoves+" MOVES",F,D+21,9,An,62),C!=="normal"&&Vo(n,S/2-36,e.portrait?-13:7-_/2,26,C,!0)}n.restore()}return"SELECT LEVEL · "+m+" ★ · "+i.filter(g=>g.id.startsWith("chapter:")).map((g,v)=>g.label+" "+f[v]+"/30 ★").join(" · ")+" · HARD · BONUS · BOSS"}function iv(n,e){Ve(n,"TRAY FULL!",0,-126,26,rt),Ve(n,"NO MATCHING FRUIT!",0,-98,14,An);const t=(r,a,o)=>{ge(n,-140,a-21,280,42,16,r==="TRAY"?"#FFE2CB":"#DDF6C7"),Ve(n,r,-92,a,15,rt);const l=Math.min(44,180/o.length);o.forEach((c,h)=>{const d=-26+h*l;Ot(n,d,a,17,Oi,Ze[c].dark,2),_i(n,c,d,a,29)})};t("TRAY",-59,e.cannons.flatMap(r=>r?[r.color]:[])),t("NEED",-10,gi.filter(r=>e.exposedColorCounts[r]));const i=e.failTip??"CHECK EXPOSED 3D COLORS FIRST!",s=306;ge(n,-s/2,24,s,44,22,"#FFF2C7","#E9AF59",1.8),Ve(n,i,0,46,13.5,rt,s-24)}function sv(){if(window.self===window.top)return"allowed";try{const n=window.frameElement;return n?n.hasAttribute("sandbox")?n.sandbox?.contains("allow-downloads")?"allowed":"blocked":"allowed":"blocked"}catch{return"blocked"}}function Ld(n,e,t){const i=Object.values(e),s=t||n.level===n.maxLevels,r=i.reduce((a,o)=>a+o.stars,0);return{ribbon:"JUICY CRITTER JAM · LV."+n.level+" "+n.levelName.toUpperCase(),heading:s?(i.length===n.maxLevels?"ALL ":"LEVEL ")+n.maxLevels+" CLEAR!":"SWEET VICTORY!",combo:n.maxCombo+"× COMBO",moves:n.moves+" MOVES",challenge:"CAN YOU MATCH IT IN "+n.moves+" MOVES?",progress:s?i.length+"/"+n.maxLevels+" LEVELS · "+r+"/"+n.maxLevels*3:""}}function Pd(n,e,t,i,s,r,a=356){ge(n,-a/2,0,a,r,23,Ke(n,0,r,Na,"#FFF2D7","#FFE3AE")),Tr(n,-a/2,0,a,r,11),ge(n,-159,19,318,30,15,"#783F31"),Ve(n,s.ribbon,0,34,12,"#FFF6D8",301,"#783F31"),Ve(n,s.heading,0,73,25,"#FF5676",302,"#841E3F");for(const l of[-1,1,0])Bi(n,l*63,l?130:125,l?24:29,l+1<e.starsEarned);for(const l of[-1,1])ns(n,l*109,119,10,"#F99B22"),ns(n,l*126,135,5,"#FFB51A");ge(n,-159,164,318,140,21,"#FFFCF1","#ECBB78",2),Ot(n,-91,234,59,Ke(n,175,118,"#FFF39B","#FFCA34","#FA8B20"),"#B96025",2),Ot(n,-91,234,53,Ke(n,181,106,"#FFFBE6","#FFE3AC"),ct,2),n.save(),n.clip(),n.drawImage(i,-144,181,106,106),n.restore(),ns(n,-132,193,9),ns(n,-49,272,7),Ve(n,e.maxCombo+"×",24,196,36,"#FFBD35",98,"#912B26"),Ve(n,"COMBO",113,199,17,"#FF6D46",70,"#912B26"),Ve(n,s.moves,62,231,20,rt,165),Ve(n,"SCORE "+e.score+"  +"+e.efficiencyBonus+" BONUS",62,263,12,An,173);const o=t[e.level];Ve(n,"BEST "+(o?.bestScore??e.score)+" · MIN "+(o?.bestMoves??e.moves)+" MOVES",62,284,11,An,173),ge(n,-159,314,318,38,19,"#FFDE79","#E79B35",1.8),Ve(n,s.challenge,0,333,15,rt,296)}function rv(n,e,t,i,s,r,a,o){const{w:l,h:c,modal:h}=e,d=t.status==="won"?Ld(t,s,a):null,f=!!d;let m=e.modalScale;if(n.fillStyle="rgba(74, 44, 42, 0.36)",n.fillRect(0,0,l,c),n.save(),d){const x=Cd(e,!!d.progress);m=x.k,n.translate(h.x,x.top),n.scale(m,m),Pd(n,t,s,o,d,x.height),d.progress&&(n.translate(-54,0),Fd(n,d.progress,382,11))}else n.translate(h.x,h.y),n.scale(m,m),ge(n,-170,-166,340,332,26,Na),Tr(n,-172,-168,344,336,12),iv(n,t);n.restore();for(const x of i){const A=x===i[0],S=x.y-x.h/2+(r===x.id?3:0),[_,y,C,w]=A?f?["#A7F7A7","#28CF78","#16A563","#19613D"]:["#FFA891","#FF645F","#EF4544","#A72B34"]:!f||x.id==="ui:save_card"?["#98E6FF","#38BDF8","#0284C7","#155883"]:["#F9CE89","#D88A46","#B96932","#7D421D"],F=x.x-x.w/2,D=x.h/2;ge(n,F,S+3*m,x.w,x.h,D,w),ge(n,F,S,x.w,x.h,D,Ke(n,S,x.h,_,y,C),w,1.8*m),ge(n,F+5*m,S+3*m,x.w-10*m,x.h*.39,D,"#FFFFFF3A"),Ve(n,x.label.toUpperCase(),x.x,S+x.h/2,m*(A?20:16.5),ct,x.w*.88,w)}if(!d)return"TRAY FULL! "+t.failTip;const{ribbon:g,heading:v,combo:u,moves:p,challenge:M,progress:b}=d;return[g,v,u,p,M,b&&b+" ★"].filter(Boolean).join(" · ")}function is(n,e,t){const{size:i,board:s}=n,r=t.side==="top"||t.side==="bottom"?e.cols:e.rows,a=i*((t.start+t.span/2)/r-.5),o=(n.boardRect.w+i)/4;switch(t.side){case"top":return Ft(s.x+a,s.y-o);case"bottom":return Ft(s.x+a,s.y+o);case"left":return Ft(s.x-o,s.y+a);case"right":return Ft(s.x+o,s.y+a)}}function av(n,e,t){const i=t.side==="top"||t.side==="bottom",s=n.size*(t.span/(i?e.cols:e.rows)+.022),r=n.size*.096;return Ad(is(n,e,t),i?s:r,i?r:s)}function ko(n,e,t,i,s){const r=is(e,t,i),a=Ze[i.color],o=e.size/100,l=t.gates.some(d=>d.side===i.side&&d.id!==i.id),c=i.span*100/(i.side==="top"||i.side==="bottom"?t.cols:t.rows)-(l?2:0);n.save(),n.translate(r.x,r.y),n.scale(o,o);const h={top:0,right:.25,bottom:.5,left:.75}[i.side]*Hi;if(n.rotate(h),s){const d=.9+s*.85,f=l?.6:d;ge(n,-c/2-f,-2.6-d,c+f*2,5.2+d*2,2.4,"#FFBB37BC","#F46938",.52),Ot(n,0,0,4.2+d,"#FFF478","#F46938",.55),n.shadowBlur=0}ge(n,-c/2,-2.5,c,5.2,1,Ke(n,-2.5,5.2,a.light,a.main,a.dark),s?"#FFFADD":a.deep,s?.74:.37),ge(n,-c/2+1,-1.87,c-2,.91,.45,"#FFFFFF61");for(const d of[-1,1]){ge(n,d*(c/2-.86)-1.2,-3.04,2.4,6.18,.8,Ke(n,-3.04,6.18,"#FFF9CB",oc,cc),cs,.35);for(const f of[.225,.352]){const m=d*c*f;n.beginPath(),n.moveTo(m-1.35,.85),n.lineTo(m,-.55-s*.3),n.lineTo(m+1.35,.85),$t(n,"#FFFEF3E0",.73)}}n.rotate(-h),e.portrait&&i.side==="bottom"&&n.scale(.79,.79),Ot(n,0,0,4.15,a.light,a.deep,.4),Ot(n,0,0,3.63,"#FFF5DE",ct,.42),i.locked?Vl(n,0,0,4.03):_i(n,i.color,0,0,5.6),n.restore()}function cu(n,e,t,i,s=!1){const{board:r,rail:a,slots:o,size:l,step:c,portrait:h}=e,d=Math.min(c*.183,l*.054),f=h?r.y-a.y:a.x-r.x,m=e.boardRect.w/2,g=t.gates.filter(p=>p.side===(h?"top":"right")).length>1,v=!h&&g?-m-d*.36:-m+1,u=h?v-13:-f+c*.51;n.save(),n.translate(r.x,r.y),h||n.rotate(Math.PI/2);for(const p of t.cannons){if(s||!p||p.state!=="charging")continue;const M=t.gates.find(B=>B.id===p.sourceGateId),b=is(e,t,M),x=h?b.x-r.x:b.y-r.y,A=h?b.y-r.y:r.x-b.x;if(A<-.5*l)continue;const S=A>l*.5,_=Math.sign(x)||-1,y=h?_<0?"left":"right":_<0?"top":"bottom",C=t.gates.filter(B=>B.side===y&&(S||(h?B.start<M.start:B.start>M.start))).length,w=Math.min(d*.42,h?(e.w/2-m)/5:3.8,5.6),F=_*(m+w*(1.65+C*1.28)),D=-m-w*(.8+C*1.25),P=_*c*(1.75+C*.12),O=h?-m-14-C*4:-f+c*.45,k=h&&!e.sideTools?m-w*.12:m+w*.8,K=[Ft(x,A)];S?K.push(Ft(x,k),Ft(F,k)):K.push(Ft(F,A)),K.push(Ft(F,D),Ft(P,D),Ft(P,O)),Xc(n,K,w,p.color,Math.min(1,p.chargeProgress*2),!1,i,!1)}s&&!h&&g&&ge(n,-l/4,v-2,l/2,d*.48,4,lc,cs,1.4);for(const[p,M]of t.cannons.entries()){if(!s&&!M)continue;const b=(p-1.5)*c,x=h?b:(p-1.5)*l*(g?.136:.166),A=(u-v)*.31,S=[[x,v],[x,v+A],[b,u-A],[b,u]];n.globalAlpha=!s&&M?.state==="waiting"?.5:1,Xc(n,S,d,M?.color??gi[p],s?0:M.chargeProgress,!1,i,!1)}if(n.restore(),!s)for(const[p,M]of t.cannons.entries()){if(M?.chargeProgress!==1)continue;const b=M.state==="waiting",x=b&&t.exposedColorCounts[M.color]>0,A=o[p],S=(v+u)/2,_=h?A.x-c*.06:r.x-S,y=h?e.boardRect.y-8:A.y,C=Math.min(c*.0116,h?.57:Math.abs(u-v)/55,1.19);n.save(),n.translate(_,y),n.rotate(h?0:.08),n.scale(C,C),ge(n,-27,-11,54,24,8,"#C17026","#984A21",1.6),ge(n,-27,-12,54,22,8,Ke(n,-12,23,"#FFF69E","#FFC038"),"#C17026",1.5),x?(Ve(n,"TURN",6,-1,12,rt,34),n.translate(-18,-1),n.scale(.37,.37),fc(n,rt)):qt(n,b?"WAIT":"100%",0,-1,13.4,b?rt:ct,b?void 0:rt),n.restore()}}function ov(n,e,t){const{board:i,size:s}=e,r=i.x-s/2,a=i.y-s/2,o=(e.boardRect.w-s)/2,l=s/t.cols;ge(n,r-o,a-o,s+2*o,s+2*o,o*1.84,Ii.bevel),Tr(n,r-o,a-o,s+2*o,s+2*o,o);for(let c=0;c<t.rows;c++)for(let h=0;h<t.cols;h++){const d=r+h*l,f=a+c*l,m=(c+h)%2?Ii.tile:Ii.tileAlt;ge(n,d+1,f+1,l-2,l-2,l*.14,"#FFFAE4"),ge(n,d+1,f+1,l-2,l*.975-2,l*.14,Ke(n,f,l,"#F8DFB7",m,m))}}function Ls(n,e,t,i){const s=(g,v)=>e.cells.some(u=>u.dr===g&&u.dc===v),r=e.cells[0],a=e.axisLock?e.hasKey?e.cells.at(-1):r:void 0;for(const g of e.cells){const{dr:v,dc:u}=g,p=t.x+u*i,M=t.y+v*i;wi(n,p,M,i,e.color,{connectLeft:s(v,u-1),connectRight:s(v,u+1),connectTop:s(v-1,u),connectBottom:s(v+1,u)}),e.iceCount&&Au(n,p,M,i,e.iceCount)}e.hasKey&&Wa(n,t.x+(r.dc+.78)*i,t.y+(r.dr+.22)*i,i*.22),a&&Tu(n,t.x+(a.dc+.5)*i,t.y+(a.dr+.5)*i,i,e.axisLock==="vertical");const o=e.cells.filter(g=>g!==a&&!(e.hasKey&&g===r)),l=o.find(g=>o.some(v=>v.dr===g.dr&&v.dc===g.dc+1)),c=!l&&!e.iceCount&&o.find(g=>o.some(v=>v.dc===g.dc&&v.dr===g.dr+1)),h=l||c||o[0]||r,d=t.x+(h.dc+(l?1:.5))*i,f=l?e.iceCount?.32:.5:c?1:.23,m=t.y+(h.dr+f)*i;yu(n,d,m,i,e.ammo)}function ua(n,e,t,i,s,r){n.save(),n.translate(t.x,t.y),Eu(n,e.cells,i),n.lineCap="round",$t(n,"#FB70299C",i*(.074+r*.035)),$t(n,s,i*(.033+r*.024)),n.restore()}function hu(n,e,t,i,s){const r=Math.hypot(e.x-t.x,e.y-t.y);if(r<1)return;n.save(),n.translate(e.x,e.y),n.rotate(Math.atan2(t.y-e.y,t.x-e.x));const a=Math.min(r,i),o=r-(.22+.06*Math.sin(s*5))*a;n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(o*.48,-a*.31,o,0),n.lineCap=n.lineJoin="round",n.setLineDash([a*.105,a*.146]),n.lineDashOffset=-s*a*.68,$t(n,"#FFF9BEAD",a*.18),$t(n,"#E95E37",a*.125),$t(n,"#FFEB69",a*.071),n.setLineDash([]),n.translate(o,0),n.rotate(Math.atan2(a*.62,o*1.04)),n.beginPath(),n.moveTo(-a*.19,-a*.177),n.lineTo(a*.098,0),n.lineTo(-a*.19,a*.177),n.closePath(),Fr(n,"#FFDE44","#E95E37",a*.04),n.restore()}function uu(n){return n.portrait?n.dockRect.h/98:n.step/80}function lv(n,{x:e,y:t,w:i,h:s},r){const a=t+s/2,o=s*.11,l=i*.2,c=i*.17;if(ge(n,e,t+2,i,s-3,s/2,cc,cs),ge(n,e,t+1,i,s-4,s/2,Ke(n,t,s,ct,Oi),_r),ge(n,e+o,t+o,l-o,s-o*2-1,s/2,Ke(n,t,s,"#FFEE93","#FFB231"),"#DF8D30"),Ve(n,"NEXT",e+(l+o)/2,a,s*.44,rt,l-o*3),!r.length){Ve(n,"ALL ON BOARD",e+(i+l)/2,a,s*.42,An,i-l-o*4);return}const h=Math.min(r.length,3),d=(i-l-c)/3;for(let m=0;m<h;m++){const g=r[m],v=e+l+(m+(3-h)/2)*d;m&&ge(n,v,t+s*.24,1.4,s*.46,1,"#E7BF8C"),pa(n,v+o,t+1,d-o*2,s-3,g.color,g.cells,{hasKey:g.hasKey,iceCount:g.iceCount,axisLock:g.axisLock,showCount:!0})}const f=r.length>h?"+"+(r.length-h):String(h);ge(n,e+i-c,t+o,c-o,s-o*2-1,s/2,An,cs),Ve(n,f,e+i-(c+o)/2,a,s*.45,ct,c-o*3,rt)}function cv(n,e,t){n.save(),n.translate(e.x,e.y+t*.063),n.scale(t/100,t/100),qn(n,0,4,40,24,"#FFF1BC","#DA9254",1.7),qn(n,0,1,40,24,Ke(n,-23,48,"#FBCB90","#FFDE9B"),"#A96236",1.8),qn(n,0,0,33.5,18.7,Ke(n,-19,39,"#A65931","#EEB06E"),"#A45C30",1.45),n.clip(),qn(n,0,7,32,17.5,Ke(n,-12,33,"#D89153","#F1BD80"),"#BA6F3A",1.35),qn(n,0,7.5,8,4,"#B8663454");for(let i=-1;i<=1;i++)qn(n,i*8,i?1:-1,2.9,2.4,"#B8663454");n.restore()}function Dd(n,e){const t=gi.filter(h=>e.exposedColorCounts[h]),{chip:i,portrait:s,hero:r,stageRect:a}=n,o=n.sideTools?a.x/2:i*1.39,l=i*2.34,c=i*1.34;return t.map((h,d)=>{const f=s?d%2?n.w-o:o:r.x+(d-(t.length-1)/2)*2.49*i,m=a.y+a.h-(s?i*(.85+1.44*Math.floor(d/2)):n.stageFooter/2);return{color:h,x:f-l/2,y:m-c/2,w:l,h:c}})}function hv(n,e,t,i){for(const{color:s,x:r,y:a,w:o,h:l}of Dd(e,t)){const c=Ze[s];if(n.save(),n.translate(r+o/2,a+l/2),n.scale(e.chip/40,e.chip/40),t.frontFacingColorCounts[s]&&(ge(n,-45,-25,90,50,25,"#FFE941","#E68D0A",2.5),ge(n,-43,-23,86,46,23,"#FFF8B7","#FFF976",2)),i){const h=2.3+2.7*i;ge(n,-40-h,-20-h,80+h*2,40+h*2,24+h,"#FFDE53","#EF6234",3)}ge(n,-40,-16,80,39,20,"#C374464F"),ge(n,-40,-20,80,40,20,Ke(n,-20,40,c.light,c.main,c.dark),ct,3),Ot(n,-19,0,16,Oi,ct,1.2),_i(n,s,-19,0,27.5),qt(n,String(t.exposedColorCounts[s]),15,0,18,ct,rt,33),n.restore()}}function In(n,e,t){const i=n.cells.reduce((o,l)=>o+l.dc,0)/n.cells.length,s=n.cells.reduce((o,l)=>o+l.dr,0)/n.cells.length,r=n.cells.reduce((o,l)=>Math.hypot(l.dc-i,l.dr-s)<Math.hypot(o.dc-i,o.dr-s)?l:o),a=Math.abs(r.dc-i)<=.5&&Math.abs(r.dr-s)<=.5;return Ft(e.x+((a?i:r.dc)+.5)*t,e.y+((a?s:r.dr)+.5)*t)}function Id(n,e){return e.merged===!0&&(n.cannons[e.slotIndex]?.ammo??0)>=32}function Aa(n){const{elapsed:e,slideSec:t,waypoints:i,drain:s}=n,r=t?Math.min(1,e/t):1,a=s?Math.max(0,Math.min(1,(e-t)/s.suctionSec)):0,o=(r-Math.sin(Hi*r)*.28/Hi)*(i.length-1),l=Math.min(Math.floor(o),i.length-1),c=i[l],h=i[l+1]??c,d=.42*a*a,f=r<1||!s?"slide":"suction";return{r:c.r+(h.r-c.r)*(o-l)+d*(s?.exitVector.dr??0),c:c.c+(h.c-c.c)*(o-l)+d*(s?.exitVector.dc??0),horizontal:c.c!==h.c||c===h&&!!s?.exitVector.dc,progress:r,suction:a,phase:f,i:l}}function uv(n,e){const{i:t}=Aa(n);for(let i=t;i<n.waypoints.length;i++){const{r:s,c:r}=n.waypoints[i];if(n.block.cells.some(a=>e.cells.some(o=>s+a.dr===e.r+o.dr&&r+a.dc===e.c+o.dc)))return!0}return!1}class dv{constructor(e,t,i){U(this,"ctx");U(this,"playLabel");U(this,"staticCache",document.createElement("canvas"));U(this,"cachedLevel",0);U(this,"boardLayer",document.createElement("canvas"));U(this,"boardKey","");U(this,"winRevealTimer",or);U(this,"hintStart",0);U(this,"waitStart",-1/0);U(this,"waitColor");U(this,"frost");U(this,"justCompletedAll",!1);U(this,"stage",new P2);U(this,"sculptureThumb",document.createElement("canvas"));U(this,"capturePending",!0);U(this,"saveFeedback");U(this,"vfx",new k2);U(this,"slides",new Map);U(this,"spawns",new Map);U(this,"lastSlide");U(this,"totalAnimatedDrains",0);U(this,"scoreBadge");U(this,"barrels",Array.from({length:4},()=>({angle:0,kick:0,mergePulse:0,firedAt:-1/0})));U(this,"pulsePhase",0);U(this,"shakePx",0);U(this,"l");U(this,"time",0);U(this,"dpr",1);U(this,"buttons",[]);U(this,"drag");U(this,"pressed","");U(this,"selectedChapter",0);U(this,"rulesOpen",!1);U(this,"records",{});this.canvas=e,this.state=t,this.tutorial=i;const s=e.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!s)throw new Error("2D Canvas context unavailable");this.ctx=s,this.playLabel=e.ariaLabel,this.resize()}get selecting(){return this.selectedChapter!==0}resize(){const e=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2),this.l=Z2(Math.max(1,e.width),Math.max(1,e.height)),this.canvas.width=this.staticCache.width=Math.ceil(this.l.w*this.dpr),this.canvas.height=this.staticCache.height=Math.ceil(this.l.h*this.dpr),this.boardLayer.width=this.boardLayer.height=Math.ceil(this.l.size*1.22*this.dpr),this.cachedLevel=0,this.boardKey="",this.cacheScene(),this.vfx.clear(),this.stage.reset(this.state,this.l.portrait&&!this.l.sideTools)}cacheScene(){const e=this.staticCache.getContext("2d",{alpha:!1,willReadFrequently:!0});for(const d of[this.ctx,e])d.setTransform(this.dpr,0,0,this.dpr,0,0),d.lineCap=d.lineJoin="round";K2(e,this.l);const{board:t,h:i,shelf:s,toolD:r,portrait:a}=this.l,o=r*4.44;this.l.sideTools||iu(e,t.x-o/2,i-s*.59,o,s*1.1,s*.29,4);const{slots:l,step:c}=this.l,h=su(this.l);iu(e,h.x,h.y,h.w,h.h,c*.27,a?4:c*.095),ov(e,this.l,this.state),cu(e,this.l,this.state,0,!0);for(const d of l)cv(e,d,a?Math.min(c,h.h*1.63):c);this.cachedLevel=this.state.level}reset(e){this.state=e,this.slides.clear(),this.spawns.clear(),this.lastSlide=void 0,this.shakePx=this.pulsePhase=0,this.cachedLevel!==e.level&&this.cacheScene(),this.scoreBadge=this.frost=void 0,this.waitStart=-1/0,this.skipReveal(),this.boardKey="",this.justCompletedAll=!1,this.saveFeedback=void 0,this.capturePending=e.remainingVoxels===e.totalVoxels,this.vfx.clear(),this.drag=void 0,this.pressed="",this.selectedChapter=0,this.rulesOpen=!1,this.stage.reset(e,this.l.portrait&&!this.l.sideTools),this.barrels.forEach((t,i)=>{t.kick=t.mergePulse=0,t.firedAt=-1/0,t.angle=this.aim(i,this.l.hero)})}captureSculpture(){const{stageRect:e,stageFooter:t}=this.l,i=this.sculptureThumb;i.width=i.height=224;const s=i.getContext("2d",{willReadFrequently:!0}),r=this.stage.isWebGLActive(),a=r?this.stage.canvas:this.canvas,o=r?a.width/e.w:this.dpr,l=Math.min(e.w,e.h-t),c=(r?0:e.x)+(e.w-l)/2,h=(r?0:e.y)+(e.h-t-l)/2;s.imageSmoothingQuality="high",s.drawImage(a,c*o,h*o,l*o,l*o,0,0,i.width,i.height),this.capturePending=!1}saveCard(){const e=this.state;if(e.status==="won"&&(this.saveFeedback={label:"Screenshot!",until:this.time+1.8},sv()==="allowed"))try{const t=document.createElement("canvas");t.width=t.height=720;const i=t.getContext("2d",{willReadFrequently:!0});i.fillStyle=oc,i.fillRect(0,0,720,720),i.translate(360,0);const s=372;i.scale(t.width/s,t.height/s);const r=Ld(e,this.records,this.justCompletedAll);Pd(i,e,this.records,this.sculptureThumb,r,s,s);const a=t.toDataURL("image/png").split(",")[1];if(!a)return;const o=Uint8Array.from(atob(a),h=>h.charCodeAt(0)),l=URL.createObjectURL(new Blob([o],{type:"image/png"}));setTimeout(()=>URL.revokeObjectURL(l),1e3);const c=document.createElement("a");c.download="juicy-critter-jam-lv"+e.level+".png",c.href=l,c.click(),this.saveFeedback={label:"Saved!",until:this.time+1.4}}catch{}}enabled(e){return Td(this.state,e)}skipReveal(){this.winRevealTimer=or}pulseHint(){this.hintStart=this.time}waitForSlot(e){this.waitColor=e,this.waitStart=this.time}knock(e){this.frost={id:e.id,time:this.time};const t=In(e,this.blockPosition(e),this.cell),i=Math.max(95,Math.min(this.l.w-95,t.x));this.vfx.emitPopup(i,Math.max(this.l.hud+76,t.y-this.cell*.3),"FROZEN "+e.iceCount,"blue")}canSwipeBelow(e){const{portrait:t,h:i,nextRect:s}=this.l;return t&&e>=Math.min(i/2,s.y)}get stageRect(){return this.l.stageRect}isWebGLActive(){return this.stage.isWebGLActive()}adjustPitch(e){this.stage.adjustPitch(e)}get cell(){return this.l.size/this.state.cols}corner(e){const{board:t,size:i}=this.l;return Ft(t.x-i/2+e.c*this.cell,t.y-i/2+e.r*this.cell)}blockPosition(e){const t=this.slides.get(e.id),i=this.corner(this.drag?.id===e.id?this.drag:t?Aa(t):e);if(this.frost?.id===e.id){const s=this.time-this.frost.time;i.x+=Math.sin(s*96)*Math.exp(-s*12)*this.cell*.12}return i}blockTarget(e){const t=In(e,this.blockPosition(e),this.cell);return{id:"tap_block:"+e.id,label:e.color+" · "+e.ammo,...t,radius:this.cell*.42}}isBlockInteractable(e){const t=this.spawns.get(e);return!t||(t.elapsed??0)>0}blockAt(e,t){if(!(this.rulesOpen||this.selecting||this.state.status!=="playing"))return this.state.blocks.find(i=>{if(!this.isBlockInteractable(i.id))return!1;const s=this.blockPosition(i);return i.cells.some(({dr:r,dc:a})=>Math.abs((e-s.x)/this.cell-a-.5)<=.5&&Math.abs((t-s.y)/this.cell-r-.5)<=.5)})}getLayoutMetrics(){const{w:e,h:t,portrait:i,hudRect:s,stageRect:r,nextRect:a,dockRect:o,boardRect:l,toolsRect:c}=this.l,h={hudRect:s,stageRect:r,nextRect:a,dockRect:o,boardRect:l,toolsRect:c};function d(M){const b=[];return M.forEach(([x,A],S)=>{for(const[_,y]of M.slice(S+1))Math.min(A.x+A.w,y.x+y.w)-Math.max(A.x,y.x)>1e-6&&Math.min(A.y+A.h,y.y+y.h)-Math.max(A.y,y.y)>1e-6&&b.push([x,_])}),b}const f=this.buttons.map(({id:M,x:b,y:x,w:A,h:S})=>[M,{x:b-A/2,y:x-S/2,w:A,h:S}]),m=Dd(this.l,this.state),g=!this.rulesOpen&&!this.selecting&&this.state.status==="playing",{tagRect:v,progressRect:u}=Rd(this.l,this.state,g?this.buttons:Bo(this.l,{...this.state,status:"playing"},0));if(g){v&&f.push(["levelTag",v]),f.push(["progress",u],["next",a]);for(const M of m)f.push(["chip:"+M.color,M])}const p=d(f);return{viewportW:e,viewportH:t,portrait:i,...structuredClone(h),tagRect:v,progressRect:u,chipRects:m,boardWidthRatio:l.w/e,stageHeightRatio:r.h/t,boardHeightRatio:l.h/t,overlapCount:d(Object.entries(h)).length+p.length,buttonOverlaps:p}}get sliding(){return this.slides.size>0}getSlideAnimTelemetry(){const e=this.lastSlide;return{last:e?{blockId:e.block.id,color:e.block.color,waypoints:e.waypoints.map(t=>({...t})),waypointCount:e.waypoints.length,durationMs:Math.round(e.slideSec*1e3),suctionMs:Math.round((e.drain?.suctionSec??0)*1e3),frameSampleCount:e.samples.length,samplePositions:e.samples.map(t=>({...t})),completed:e.completed}:null,active:Array.from(this.slides,([t,i])=>{const{phase:s,progress:r,suction:a,r:o,c:l}=Aa(i);return{blockId:t,phase:s,progress:s==="slide"?r:a,r:o,c:l}}),spawns:Array.from(this.spawns,([t,{elapsed:i}])=>({blockId:t,waiting:i===null,progress:(i??0)/ha,durationMs:ha*1e3})),mergePulse:this.barrels.map(t=>t.mergePulse),totalAnimatedDrains:this.totalAnimatedDrains}}getControls(){return this.buttons.map(({id:e,label:t,x:i,y:s,radius:r})=>({id:e,label:t,x:i,y:s,radius:r}))}controlAt(e,t){return this.buttons.find(i=>i.round?Math.hypot(e-i.x,t-i.y)<=i.radius:Math.abs(e-i.x)<=i.w/2&&Math.abs(t-i.y)<=i.h/2)}outsideRules(e,t){const{width:i,height:s,k:r}=hc(this.l);return Math.abs(e-this.l.modal.x)>i*r/2||Math.abs(t-this.l.modal.y)>s*r/2}outsideModal(e,t){const i=uc(this.l);return e<i.x||t<i.y||e>i.x+i.width*i.k||t>i.y+i.height*i.k}aim(e,t){const i=this.l.slots[e];return Math.atan2(t.y-i.y,t.x-i.x)}effect(e,t){const{slots:i,hero:s,stageW:r,stageH:a}=this.l,o=this.state;switch(e.type){case"block_spawned":this.spawns.set(e.blockId,{event:e,elapsed:null});break;case"block_moved":case"sand_drain":{const l=t.blocks.find(d=>d.id===e.blockId),c=e.type==="sand_drain"?e:void 0;if(this.slides.delete(l.id),this.spawns.delete(l.id),c&&(this.waitStart=-1/0,this.barrels[c.slotIndex].mergePulse=c.merged?1:0,c.merged)){const d=i[c.slotIndex];Id(o,c)&&(this.shakePx=3.5),this.vfx.emitCannonMerge(d.x,d.y,c.color,c.ammo,Q2(this.l,d))}if(!c&&!e.slideSec)break;const h={block:l,drain:c,waypoints:e.path,slideSec:e.slideSec,elapsed:0,samples:[],completed:!1};this.slides.set(l.id,h),c&&this.totalAnimatedDrains++,this.lastSlide=h;break}case"cannon_fire":{const l=this.stage.projectVoxelToScreen(e.gx,e.gy,e.gz,this.stageRect),c=i[e.slotIndex],h=this.barrels[e.slotIndex];h.firedAt=e.elapsedSec,this.barrels.some(f=>f!==h&&e.elapsedSec-f.firedAt<o.fireInterval*1.5)&&(this.shakePx=Math.max(this.shakePx,o.levelTag==="boss"?2.6:1.8)),h.kick=1,h.angle=this.aim(e.slotIndex,l);const d=(40-6*h.kick)*uu(this.l);this.vfx.emitBeam(c.x+d*Math.cos(h.angle),c.y+d*Math.sin(h.angle),l.x,l.y,e.color);break}case"voxel_shatter":{o.levelTag==="boss"&&(this.shakePx=Math.max(this.shakePx,1.6));const l=this.scoreBadge,c=l&&this.time-l.time<=.18?l.points:0;this.scoreBadge={points:c+e.damagePopup,time:this.time};break}case"ice_melt":{const l=o.blocks.find(h=>h.id===e.blockId),c=In(l,this.blockPosition(l),this.cell);this.vfx.emitIceBurst(c.x,c.y);break}case"gate_unlock":{const l=is(this.l,o,o.gates.find(c=>c.id===e.gateId));this.vfx.emitKeyBurst(l.x,l.y);break}case"level_won":o.levelTag==="boss"&&(this.shakePx=3.5),this.winRevealTimer=0,this.vfx.emitVictoryBurst(s.x,s.y,r,a);break}}drawTurnHint(){const{ctx:e,l:t,time:i}=this,s=Math.min(t.stageW/300,t.stageH/350,1.3);e.save(),e.translate(t.hero.x,t.hud+t.stageH-t.stageFooter-s*(31+3*Math.sin(i*5))),e.scale(s,s),ge(e,-94,-15,188,32,16,"#AE581D"),ge(e,-94,-17,188,31,16,Ke(e,-17,31,"#FFF9BA","#FFD23D"),"#C57026",1.7),Ve(e,"ROTATE TO AIM",0,-1,13.5,rt,132);for(const r of[-1,1])e.save(),e.translate(r*77,-1),e.scale(r*.53,.53),fc(e,rt),e.restore();e.restore()}drawTiles(){const{l:e,state:t,cell:i,ctx:s}=this,r=this.tutorial.target?.blockId,a=Math.round((e.board.x-e.size*.61)*this.dpr)/this.dpr,o=Math.round((e.board.y-e.size*.61)*this.dpr)/this.dpr,l=t.blocks.filter(d=>d.id!==r&&d.id!==this.drag?.id&&d.id!==this.frost?.id&&!this.slides.has(d.id)&&!this.spawns.has(d.id)),c=t.gates.map(d=>+d.locked).join("")+"/"+l.map(d=>d.id+":"+d.r+","+d.c+","+d.iceCount).join("/");if(c!==this.boardKey){const d=this.boardLayer.getContext("2d",{willReadFrequently:!0});d.resetTransform(),d.clearRect(0,0,this.boardLayer.width,this.boardLayer.height),d.scale(this.dpr,this.dpr),d.translate(-a,-o);for(const f of l)Ls(d,f,this.corner(f),i);d.lineCap=d.lineJoin="round";for(const f of t.gates)ko(d,e,t,f,0);this.boardKey=c}const h=this.boardLayer.width/this.dpr;this.ctx.drawImage(this.boardLayer,a,o,h,h);for(const d of t.blocks){if(l.includes(d)||this.slides.has(d.id)||d.id===this.drag?.id)continue;const f=this.spawns.get(d.id);if(d.id===r){const m=this.blockPosition(d),g=In(d,m,i);s.save(),s.translate(g.x,g.y),s.scale(this.breathScale,this.breathScale),s.translate(-g.x,-g.y),Ls(s,d,m,i),s.restore()}else f?f.elapsed!==null&&f.elapsed>0&&this.drawSpawn(d,f.elapsed/ha):Ls(s,d,this.blockPosition(d),i)}}drawSpawn(e,t){const{ctx:i,cell:s}=this,r=this.corner(e),a=In(e,r,s),o=1+2.70158*(t-1)**3+1.70158*(t-1)**2,l=.58+.42*o;i.save(),i.globalAlpha=Math.min(1,.3+t*3),i.beginPath();for(const{dr:c,dc:h}of e.cells)i.rect(r.x+h*s,r.y+c*s,s,s);i.clip(),i.translate(a.x,a.y-(1-o)*s*.26),i.scale(l,l),i.translate(-a.x,-a.y),Ls(i,e,r,s),i.restore(),i.save(),i.globalAlpha=1-t*t,i.shadowColor="#FFA917",i.shadowBlur=s*.22,ua(i,e,r,s,"#FFFA99",1-t),i.restore()}drawSlide(e){const{ctx:t,cell:i}=this,{block:s,elapsed:r,samples:a}=e,{r:o,c:l,progress:c,suction:h,horizontal:d,phase:f,i:m}=Aa(e),g=r*1e3;a.at(-1)?.tMs!==g&&a.push({tMs:g,r:o,c:l,phase:f});const v=this.corner({r:o,c:l}),u=In(s,v,i),p=Ze[s.color];if(t.save(),e.waypoints.length>1){t.globalAlpha=1-h,t.beginPath();for(let A=0;A<=m;A++){const S=In(s,this.corner(e.waypoints[A]),i);t.lineTo(S.x,S.y)}t.lineTo(u.x,u.y),t.shadowColor=p.main,t.shadowBlur=i*.22,$t(t,p.main+"59",i*.23),t.shadowBlur=0,t.setLineDash([i*.09,i*.18]),$t(t,p.main,i*.11),$t(t,"#FFFCDF",i*.05),t.setLineDash([])}const M=.07*Math.sin(c*Math.PI),b=(1+M)*(1-h*.94),x=(1-M*.55)*(1-h*.62);if(h&&e.drain){const{dr:A,dc:S}=e.drain.exitVector;A&&(u.y=v.y+i*(.5+A*Math.max(...s.cells.map(_=>_.dr*A)))),S&&(u.x=v.x+i*(.5+S*Math.max(...s.cells.map(_=>_.dc*S))))}t.globalAlpha=1-h*h,t.translate(u.x,u.y),t.scale(d?b:x,d?x:b),t.translate(-u.x,-u.y),Ls(t,s,v,i),t.restore()}drawBoard(){const{ctx:e,state:t,l:i,drag:s,cell:r,time:a}=this,o=a-this.hintStart,l=Math.cos(o*5.2)*.5+.5,c=this.pressed==="tool:melt"?zl(t):null,h=s||c?void 0:t.hintMove;this.drawTiles();for(const _ of t.gates){const y=h?.gateId===_.id||!s?.outside&&s?.gateId===_.id,C=s?.readyGateId===_.id||c&&"gateId"in c&&c.gateId===_.id;(C||y)&&ko(e,i,t,_,C?1.6+l:.45+.5*l)}if(c&&"blockId"in c){const _=t.blocks.find(y=>y.id===c.blockId);ua(e,_,this.blockPosition(_),r,"#FFED6A",1.5+l)}const d=t.blocks.find(_=>_.id===s?.id);if(s&&d){const _=Ze[d.color],y=new Set;for(const C of s.reachable)for(const w of d.cells){const F=C.r+w.dr,D=C.c+w.dc,P=F*t.cols+D;if(y.has(P))continue;y.add(P);const{x:O,y:k}=this.corner({r:F,c:D});ge(e,O+3,k+3,r-6,r-6,r*.12,_.main+"27",_.light+"59")}}for(const _ of this.slides.values())_.block.id!==d?.id&&this.drawSlide(_);if(d){const _=this.blockPosition(d);Ls(e,d,_,r),ua(e,d,_,r,Oi,.6)}const f=t.blocks.find(_=>_.id===h?.blockId);if(!h||!f)return;const m=this.blockPosition(f),g=t.hintMove?"#FF9F24":"#FFD83A";ua(e,f,m,r,g,l);const v=t.gates.find(_=>_.id===h.gateId),u=In(f,m,r);let p;if(v)p=is(i,t,v);else if(t.hintMove){const{targetR:_,targetC:y}=t.hintMove,C=this.corner({r:_,c:y});p=In(f,C,r),e.save();for(const{dr:w,dc:F}of f.cells){if(f.cells.some(O=>f.r+O.dr===_+w&&f.c+O.dc===y+F))continue;const D=C.x+F*r,P=C.y+w*r;Bn(e,D+3,P+3,r-6,r-6,r*.13),Fr(e,"#FFDF517A","#E24928",r*(.098+l*.04)),e.setLineDash([r*.17,r*.12]),e.lineDashOffset=-o*r*.58,$t(e,"#FFFF82",r*.063),e.setLineDash([])}e.restore()}else return;const M=p.x-u.x,b=p.y-u.y,x=r/(Math.hypot(M,b)||r),A=f.axisLock&&f.cells.length===1?.28:0,S=v?.21:.04;u.x+=(M*S-b*A)*x,u.y+=(b*S+M*A)*x,hu(e,u,p,r,o)}get breathScale(){return 1+.045*Math.sin(this.pulsePhase)}tutorialFocus(){const{tutorial:e,l:t,cell:i,state:s}=this,{age:r,step:a}=e;if(!a&&(!e.mechanicToast||r+1e-9>=W2))return;if(a<=2){const v=e.target,u=s.blocks.find(O=>O.id===(v?.blockId??e.mechanicBlockId));if(!u)return;const p=s.gates.find(O=>O.id===(v?.gateId??e.mechanicGateId)),M=this.blockPosition(u),b=Y2(u,M,i),x=p&&av(t,s,p),A=i*.21;if(!a||!p)return{kind:"mechanic",targetRect:b,radius:A,secondary:x,block:u,pos:M,hand:null};const S=In(u,M,i),_=is(t,s,p),y=p.side==="top"||p.side==="bottom"?"x":"y";_[y]=Math.max(_[y]-i,Math.min(_[y]+i,S[y]));const C=r%1.85,w=Math.min(1,C/.5),F=Math.max(0,Math.min(1,(C-.35)/1.12)),D=F*F*(3-2*F),P=this.drag?null:Ft(S.x+(_.x-S.x)*D-i*.16*Math.sin(Math.PI*D),S.y+(_.y-S.y+i*.14)*D-i*.11*Math.cos(w*Hi)*(1-D));return{kind:"load",targetRect:b,radius:A,secondary:x,gate:p,block:u,pos:M,from:S,to:_,hand:P,tap:w,cycle:C}}const o=t.stageH-t.stageFooter,l=Ad(t.hero,Math.min(t.stageW*.9,o*.94),o*.94),c=l.w*.32,h=t.portrait?(t.w/2-t.chip*2.6)/110:2.25,d=Math.min(o/350,t.stageW/330,h),f=t.hud+o*.81,m=Math.sin(r*3.2),g=Ft(t.hero.x+m*60*d,f+d*(9-14*m*m));return{kind:"rotate",targetRect:l,radius:c,scale:d,cy:f,hand:g}}getTutorialVisuals(){const e=this.tutorialFocus(),t=this.pulsePhase,i=e?.62+.38*(.5-.5*Math.cos(t)):0;return{spotlightActive:!!e&&e.kind!=="mechanic",mechanicFlashActive:e?.kind==="mechanic",pulsePhase:t,pulseAlpha:i,handX:e?.hand?.x??null,handY:e?.hand?.y??null,targetRect:e?.targetRect??null,targetScale:e?.kind==="load"&&this.drag?.id!==e.block.id&&!this.slides.has(e.block.id)?this.breathScale:1}}drawFocus(){const e=this.tutorialFocus();if(!e)return;const{ctx:t,l:i,cell:s,state:r,pulsePhase:a}=this,{hero:o}=i,{targetRect:l,radius:c}=e,{age:h}=this.tutorial,d=.5-.5*Math.cos(a),f=(m,g)=>Qf(t,m.x,m.y,m.w,m.h,g,a);if(e.kind==="mechanic"){Vc(t,e.pos.x,e.pos.y,e.block.cells,s,a),e.secondary&&f(e.secondary,s*.18);return}if(t.save(),t.beginPath(),t.rect(0,i.hud,i.w,i.h-i.hud),t.clip(),t.shadowColor="#FFAB09",t.shadowBlur=6+13*d,e.kind==="load"){const{gate:m,from:g,to:v,tap:u,hand:p,cycle:M,block:b,pos:x}=e;b.cells.every(A=>A.dr===0)?f(l,c):Vc(t,x.x,x.y,b.cells,s,a),ko(t,i,r,m,.65+d*1.5),p&&(hu(t,Ft(g.x,g.y-s*.18),v,s,h*1.8),u<1&&(t.globalAlpha=1-u,Ot(t,g.x,g.y,s*(.13+u*.55),"#FFF6A650",ct,4)),t.shadowBlur=0,t.globalAlpha=Math.min(1,(1.85-M)*4.5),ou(t,p.x,p.y,Math.min(1.42,s/42)*(1-.2*Math.sin(u*Math.PI))))}else{const{cy:m,scale:g,hand:v}=e;if(au(t,o.x,m,g*(.94+d*.1),h),t.shadowBlur=0,ou(t,v.x,v.y,g*(.88+d*.08)),i.portrait){const u=i.sideTools?i.nextRect.x:(i.w-i.toolD*4)/2,p=i.sideTools?i.nextRect.y+i.nextRect.h/2:i.h-i.shelf/2;t.globalAlpha=.7+d*.25,au(t,u/2,p,Math.min(.5,u/180),h)}}t.restore()}drawTutorial(){const{tutorial:e,ctx:t,l:i,state:s}=this,{age:r,step:a,mechanicToast:o,celebrate:l}=e;if(!a&&!o&&!l)return;const c=wd(i,s,a===3||l);if(o||l){const y=o??"YOU GOT IT!",C=l?178:Math.min(i.w-20,446),w=c.x,F=c.y;if(t.save(),t.globalAlpha=Math.min(1,((l?1.4:Ed)-r)*4),ge(t,w-C/2,F-17,C,34,17,"#FFF5CE",cs,2),Ve(t,y,w,F,l?16:13,rt,C-20),l)for(const D of[-1,1])Bi(t,w+D*82,F,13),ns(t,w+D*101,F-8,9+3*Math.sin(r*5),"#FFA219");return t.restore(),y}const h=this.buttons.find(y=>y.id==="ui:tutorial_skip");if(!h)return;const[d,f]=[["",""],[e.target?.color==="red"?"TAP RED, THEN BLUE!":"TAP THE GLOWING BLOCK!","1 CELL = 4 SHOTS"],["TAP "+(e.target?.color.toUpperCase()??"A FRUIT")+" FOR","DUAL-CRITTER BARRAGE!"],["KEEP TAPPING!",i.portrait?"SWIPE TO AIM":"SWIPE TO AIM 360°"]][a],m=a===3&&i.portrait,{x:g,y:v,h:u}=c,p=g-c.w/2,M=m?Math.min(122,c.w*.39):c.w;t.save(),ge(t,p,v-u/2+3,M,u,u/2,"#9B542B"),ge(t,p,v-u/2,M,u,u/2,Ke(t,v-u/2,u,"#FFFDF3","#FFE1A8"),"#C7803C",2),dc(t,p+12,v-u/2+2,M-24,u-4,5);const b=M<320;if(!b){const y=Math.min(40,u-4);ge(t,p+5,v-y/2,42,y,y/2,"#FFE075","#E59A33",1.5),Ve(t,a+"/3",p+26,v,13.5,rt)}const x=p+(b?10:52),A=m?p+M-10:h.x-34,S=(x+A)/2;Ve(t,d,S,v-8,m?11:13,rt,A-x),Ve(t,f,S,v+8,m?11:12,An,A-x);const _=v+(this.pressed===h.id?2:0);return t.shadowColor="#FFAB09",t.shadowBlur=8+4*Math.sin(this.pulsePhase),ge(t,h.x-28,_-15,56,30,15,Ke(t,_-15,30,"#EA5826","#AD3224"),"#FFEC82",2.5),t.shadowBlur=0,Ve(t,"SKIP",h.x,_,14,ct,49,"#80221B"),t.restore(),a+"/3 · "+d+" "+f+" · SKIP"}drawSlotWait(){const{ctx:e,l:t}=this,{step:i,rail:s,portrait:r}=t,a=(this.time-this.waitStart)/tu,{x:o,y:l,w:c,h}=su(t),d=i*(.025+.025*Math.sin(Math.PI*a));e.save(),e.globalAlpha=Math.min(1,(1-a)*3),Bn(e,o-d,l-d,c+d*2,h+d*2,i*.27),$t(e,"#FF962FA8",i*.065),$t(e,"#FFF4A9",i*.028);const f=r?t.nextRect.y-22-6*a:s.y+i*(.03-.09*a),m=Math.min(17,i*.18),g="WAIT SLOT!";return ge(e,s.x-m*4.6,f-m,m*9.2,m*2,m,"#FFF6C9","#D86D25",2),Ve(e,g,s.x,f,m,rt),e.restore(),g}drawScore(){if(!this.scoreBadge)return;const{ctx:e,l:t,scoreBadge:i}=this,s=this.time-i.time;if(s>=.64)return;const r=t.portrait?Math.min(t.w*.185,76):104,a=Math.min(t.stageRect.x+t.stageW-r/2-5,t.hero.x+91*t.toyScale+r*.35),o=t.hero.y+t.toyScale*((t.portrait?8:36)-58*s),l=r*(.4+Math.exp(-s*26)*.05);e.save(),e.globalAlpha=Math.min(1,(.64-s)*4),ge(e,a-r/2,o-l/2,r,l,l/2,"#FFF6C9","#D86D25",2),Ve(e,"+"+i.points,a,o,l*.58,rt,r*.83),e.restore()}update(e,t,i){const{l:s}=this,r=this.state;this.state=e,this.time+=t,(this.tutorial.step||this.tutorial.mechanicToast)&&(this.pulsePhase+=t*Hi*3.2),this.shakePx*=Math.exp(-16*t),this.shakePx<.02&&(this.shakePx=0),this.waitColor&&!kl(e,this.waitColor)&&(this.waitStart=-1/0),this.winRevealTimer=Math.min(or,this.winRevealTimer+t),this.stage.update(e,t,i,s.stageRect,s.stageFooter,this.time),this.vfx.update(t),this.frost&&this.time-this.frost.time>.24&&(this.frost=void 0);let a=0;for(const[c,h]of this.slides){const{drain:d,slideSec:f}=h,m=h.elapsed;h.elapsed+=t,d&&m<f&&h.elapsed>=f&&(this.pour(d),a++),h.elapsed>=f+(d?.suctionSec??0)&&(h.completed=!0,this.slides.delete(c))}e.cannons.forEach((c,h)=>{const d=c?.lastTargetVoxelId?this.stage.projectById(c.lastTargetVoxelId,s.stageRect):s.hero,f=this.barrels[h];f.angle=q2(f.angle,this.aim(h,d),t,24),f.kick*=Math.exp(-t*19),f.mergePulse=Math.max(0,f.mergePulse-t/X2)});for(const c of i)this.effect(c,r),c.type==="sand_drain"&&!c.slideSec&&(this.pour(c),a++);const o=[];for(const[c,h]of this.spawns){if(h.elapsed===null){if([...this.slides.values()].some(d=>uv(d,h.event)))continue;h.elapsed=0;continue}if(!(t<=0)){if(h.elapsed===0){const d=e.blocks.find(m=>m.id===c),f=In(d,this.corner(d),this.cell);this.vfx.emitBlockSpawn(f.x,f.y,h.event.color),o.push(h.event)}h.elapsed+=t,h.elapsed>=ha&&this.spawns.delete(c)}}const l=e.status==="won"&&this.winRevealTimer<or;if(this.buttons=Bo(s,e,this.selectedChapter,l,this.justCompletedAll,this.rulesOpen,this.tutorial.step),this.saveFeedback&&this.time<this.saveFeedback.until){const c=this.buttons.find(h=>h.id==="ui:save_card");c&&(c.label=this.saveFeedback.label)}return{pours:a,spawns:o}}pour(e){const t=is(this.l,this.state,this.state.gates.find(i=>i.id===e.gateId));for(const i of e.cells){const{x:s,y:r}=this.corner(i);this.vfx.emitSandStream(s+this.cell/2,r+this.cell/2,t.x,t.y,e.color,30)}}render(e,t){const{ctx:i,l:s,state:r}=this,a=this.selecting||r.status==="lost"||r.status==="won"&&this.winRevealTimer>=or;if(i.drawImage(this.staticCache,0,0,s.w,s.h),i.save(),this.shakePx&&!this.rulesOpen){const f=this.time*93;i.translate(this.shakePx*Math.cos(f),this.shakePx*Math.sin(f))}const o=this.drawScene();this.stage.draw(i,r,s.stageRect),this.capturePending&&r.remainingVoxels===r.totalVoxels&&this.captureSculpture(),i.beginPath(),i.rect(0,s.hud,s.w,s.h-s.hud),i.clip(),this.vfx.render(i),i.restore(),lv(i,s.nextRect,r.spawnQueue);const l=this.time-this.waitStart<tu,c=!this.rulesOpen&&!a&&!l;hv(i,s,r,o),r.needsRotate&&!this.tutorial.step&&!l&&this.drawTurnHint();const h=this.rulesOpen||this.selecting||r.status!=="playing"?Bo(s,{...r,status:"playing"},0):this.buttons;ev(i,s,r,h,this.pressed,e,t),c&&this.drawFocus(),this.drawScore();const d=this.rulesOpen?tv(i,s,this.buttons,this.pressed):this.selecting?nv(i,s,r,this.buttons,this.selectedChapter,this.records,this.pressed):a?rv(i,s,r,this.buttons,this.records,this.pressed,this.justCompletedAll,this.sculptureThumb):l?this.drawSlotWait():this.drawTutorial()??this.playLabel;this.canvas.ariaLabel!==d&&(this.canvas.ariaLabel=d)}drawScene(){const{ctx:e,l:t,state:i}=this,s=i.cannons.filter(o=>o?.state==="waiting"&&!i.exposedColorCounts[o.color]).length>=3?.55+.45*Math.sin(this.time*7):0;$2(e,t,this.time);const r=i.cannons.slice();for(const o of this.slides.values()){if(!o.drain||o.drain.merged)continue;const l=o.drain.slotIndex,c=r[l];if(c?.state!=="charging"||this.barrels[l].mergePulse)continue;const h=(o.elapsed-o.slideSec)/((c.chargeDuration??.32)-o.slideSec);r[l]=h<0?null:{...c,chargeProgress:Math.min(1,h)}}cu(e,t,{...i,cannons:r},this.time),this.drawBoard();const a=i.cannons.filter(Boolean).length>=3;return t.slots.forEach((o,l)=>{const c=r[l];if(!c){if(s){const g=t.step/100,v=o.y+g*7;qn(e,o.x,v,(41+s*3)*g,(25+s*3)*g,"#FF87512B","#F14B38",g*(3+2*s)),qn(e,o.x,v,39*g,23*g,"#FF744D","#FFF3AC",2*g),Ve(e,"1 SLOT!",o.x,v,13*g,ct,g*65,"#9E3925")}return}const{angle:h,kick:d,mergePulse:f}=this.barrels[l],m=c.state==="charging"?1-.72*Math.max(0,1-c.chargeProgress*2)**3:1;Wo(e,o.x,o.y,uu(t)*m,h,c.color,{chargeProgress:c.chargeProgress,recoil:d,ammo:c.ammo,state:c.state,crowded:a,pulseTime:this.time,mergePulse:f})}),s}}const Ud={currentLevel:1,highestUnlockedLevel:1,bestScore:0,totalStars:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,seenFlags:"",levelRecordsJson:"{}"};function ka(n,e=!1){const t={};let i;try{i=JSON.parse(n)}catch{return t}if(!i||typeof i!="object"||!e&&Array.isArray(i))return t;for(const{level:s}of Bs){const r=Array.isArray(i)?i.includes(s)?{stars:1,bestScore:0}:null:i[s];if(!r||typeof r!="object")continue;const{stars:a,bestScore:o,bestMoves:l}=r;typeof a!="number"||!Number.isInteger(a)||a<1||a>3||typeof o!="number"||!Number.isSafeInteger(o)||o<0||(t[s]=typeof l=="number"&&Number.isSafeInteger(l)&&l>0?{stars:a,bestScore:o,bestMoves:l}:{stars:a,bestScore:o})}return t}function Nd(n){const e=Object.values(n);return{levelRecordsJson:JSON.stringify(n),totalStars:e.reduce((t,i)=>t+i.stars,0),bestScore:Math.max(0,...e.map(t=>t.bestScore))}}const zt=new rf({gameId:"001-alchemy-cannon-jam",schemaVersion:1,defaults:Ud,normalize(n){return n.currentLevel=Zn(n.currentLevel).level,n.highestUnlockedLevel=Math.max(n.currentLevel,Zn(n.highestUnlockedLevel).level),n.bestScore=Math.max(0,Math.trunc(n.bestScore)),n.totalStars=Math.max(0,Math.min(Bs.length*3,Math.trunc(n.totalStars))),n.levelRecordsJson=JSON.stringify(ka(n.levelRecordsJson)),n},legacyMigrate(n){const e=ka(n("juicy-critter-jam:completed")??"{}",!0),t=n("juicy-critter-jam:tutorial_v5_done")==="1"||n("juicy-critter-jam:tutorial_v4_done")==="1",i=Math.max(0,...Object.keys(e).map(Number));if(!i&&!t)return null;const s=Zn(i+1).level;return{...Nd(e),currentLevel:s,highestUnlockedLevel:s,tutorialCompleted:t}}}),fv=performance.now(),yn=document.getElementById("game-canvas"),St=new _f,kn=new df;let Gi=Ud.hapticsEnabled;const Vi=()=>navigator.userActivation?.hasBeenActive??!0;function mc(n){Gi=n,Vi()&&kn.setEnabled(n)}let Lt,Ue,Ae;const hs=new Set;let Ar=!1,pi=!1,Lr=!1;const vt={step:0,age:0,mechanicToast:null,celebrate:!1};function Od(n){Ar=!1,hs.clear();for(const e of n.split(","))e&&hs.add(e)}function du(n){Ae.records=ka(n.levelRecordsJson),pi=n.tutorialCompleted,Lr=!1,Od(n.seenFlags),St.setUserMuted(!n.soundEnabled),mc(n.hapticsEnabled)}function pv(){const{step:n,mechanicToast:e}=vt;return{active:!!n,step:n,stepId:["done","load","front_fire","rotate_3d"][n],completed:pi,skipped:Lr,mechanicToast:e}}function Za(n){vt.step=n,vt.age=0,vt.celebrate=!1,vt.target=void 0,vt.mechanicToast=null,vt.mechanicBlockId=vt.mechanicGateId=void 0}function Bd(){if(Za(Ue.level===1&&!pi?1:0),Ue.level===1)return;const{blocks:n,gates:e}=Ue,t=(l,c,h,d)=>{hs.has(l)||(hs.add(l),Ar=!0,vt.mechanicToast=c,vt.mechanicBlockId=h?.id,vt.mechanicGateId=d)},i=n.find(l=>l.hasKey),s=n.find(l=>l.iceCount>0),r=n.find(l=>l.axisLock),a=e.find(l=>l.locked),o=new Set(e.map(l=>l.color));r||o.size===6&&o.has("purple")?t("rail","SLIDE ALONG ARROWS! ALL 6 COLORS ACTIVE!",r):s&&Ue.level!==8&&!(i&&Ue.exposedColorCounts[i.color]&&Lt.findDrainPath(i.id))?t("ice","CLEAR BLOCKS TO THAW ICE COUNTDOWN!",s):i||a?t("key","SLIDE KEY BLOCK OUT TO UNLOCK GATE!",i,a?.id):o.has("purple")?t("purple","GRAPE FOX! MATCH PURPLE TO ITS GATE!"):o.has("cocoa")&&t("cocoa","COCOA BEAR! CHECK EXPOSED 3D COLORS FIRST!",n.find(l=>l.color==="cocoa"))}function gc(n){vt.step&&(Za(0),Lr=n,pi=!0,vt.celebrate=!n,Ue.status!=="won"&&zt.patch({tutorialCompleted:!0}))}function mv(n,e){if(vt.age+=e,(vt.age+1e-9>=Ed||Ue.moves||Ue.meltsUsed)&&(vt.mechanicToast=null),vt.age>=1.4&&(vt.celebrate=!1),!vt.step)return;if(Ue.status==="won")return gc(!1);const t=Ue.initialBlockCount+Ue.totalSpawnedCount-Ue.blocks.length,i=t===0?1:t===1?2:3;if(i!==vt.step&&Za(i),i===3||vt.target&&!n.some(a=>a.type==="block_moved"))return;const s=Zn(1).tutorialHint.blockId,r=i===1?[s]:["6",s,"8","2"];for(const a of[...r,...Ue.blocks.map(o=>o.id)]){const o=Ue.blocks.find(c=>c.id===a);if(!o||o.iceCount||Xs(Ue,o.color)<0)continue;const l=Lt.findDrainPath(a);if(l){vt.target={blockId:a,gateId:l.gateId,color:o.color};return}}vt.target=void 0}const kd=[];let zo=0,Ul=null;const li={dragAttempts:0,dragSuccesses:0,dragMissteps:0,undoCount:0,totalActions:0};function gv(){const n=[...kd].sort((s,r)=>s-r),e=n.length,t=n.reduce((s,r)=>s+r,0),i=s=>{if(!e)return 0;const r=(e-1)*s,a=Math.floor(r);return n[a]+(n[Math.ceil(r)]-n[a])*(r-a)};return{...li,firstRewardSec:Ul,sampleCount:e,p50FrameMs:i(.5),p95FrameMs:i(.95),fpsEstimate:t?1e3*e/t:0,webglActive:Ae.isWebGLActive(),shakePx:Ae.shakePx,audioUnlocked:St.isUnlocked(),hapticsEnabled:Gi,muted:St.isMuted()}}function _v(n,e,{pours:t,spawns:i}){if(!n.length&&!e&&!t&&!i.length)return;const s=[];for(const d of i)s.push("spawn"),St.playBlockSpawn(d.ammo);let r=Ue.combo,a=0,o=!1,l=!1,c=!1,h=!1;for(const d of n)switch(Ul===null&&(d.type==="sand_drain"||d.type==="voxel_shatter")&&(Ul=(performance.now()-fv)/1e3),d.type){case"block_moved":case"sand_drain":d.type==="sand_drain"&&(l=!0,d.merged&&(s.push(Id(Ue,d)?"super_merge":"merge"),St.playCannonMerge(d.ammo))),d.slideSec>0&&(s.push("slide"),St.playSlide());break;case"cannon_charged":c=!0;break;case"cannon_fire":r=d.combo,s.push(r>=4?"combo":"hit"),St.playCannonShot(r);break;case"voxel_shatter":St.playVoxelShatter(r);break;case"ice_melt":a++;break;case"gate_unlock":o=!0;break;case"slot_jam_warn":h=!0;break;case"level_won":{s.push(Ue.levelTag==="boss"?"boss_win":"win"),St.playWin(Ue.levelTag==="boss");const f=Ae.records[d.level];Ae.records[d.level]={stars:Math.max(f?.stars??0,Ue.starsEarned),bestScore:Math.max(f?.bestScore??0,d.score),bestMoves:Math.min(f?.bestMoves??Ue.moves,Ue.moves)},Ae.justCompletedAll=!f&&Object.keys(Ae.records).length===Ue.maxLevels,queueMicrotask(()=>{const m=zt.get(),g=Nd(Ae.records);zt.patch({...g,bestScore:Math.max(m.bestScore,g.bestScore),highestUnlockedLevel:Math.max(m.highestUnlockedLevel,d.level+1),tutorialCompleted:pi,seenFlags:[...hs].join(",")})});break}case"level_lost":s.push("fail"),St.playLose();break}for(let d=0;d<t;d++)s.push("charge"),St.playSandPour(.18);a&&(s.push("ice_melt"),St.playIceMelt(a)),o&&(s.push("unlock"),St.playKeyUnlock(l?.08:0)),Ue.status==="playing"&&(h?(s.push("warn"),St.playSlotWarn()):c&&St.playCannonReady()),e&&s.push("tap"),Vi()&&kn.triggerBatch(s)}let lt,za=!1,pn=0;function mi(){const n=lt?.pointer;lt?.turn&&Ue.status==="playing"&&Lt.rotateTurntableBy(0),lt=void 0,Ae.drag=void 0,Ae.pressed="",n!==void 0&&yn.hasPointerCapture(n)&&yn.releasePointerCapture(n)}function Ha(n=0,e=!1,t=!1,i=!1){const s=Lt.drainEvents(),r=s.filter(o=>o.type!=="block_moved"||!s.some(l=>l.type==="sand_drain"&&l.blockId===o.blockId));if(i)for(const o of r)o.type!=="block_moved"&&o.type!=="sand_drain"||(o.path=o.path.slice(-1),o.slideSec=0);Ue=Lt.getState(),e&&(Ae.reset(Ue),t?vt.target=void 0:Bd()),(e||Ue.status!=="playing"||Ae.selecting)&&(pn=0),Ue.status!=="playing"&&(Ae.drag||lt?.turn||lt?.lowerSwipe)&&mi(),mv(r,n);const a=Ae.update(Ue,n,r);_v(r,t,a)}function Pi(n=!1){Ha(0,n),Ae.render(St.isMuted(),Gi)}function Di(n){mi(),za=!1,rs=void 0,kn.resetCombo();const e=Zn(n).level;Lt.reset(e),Pi(!0),zt.patch({currentLevel:e,highestUnlockedLevel:Math.max(zt.get().highestUnlockedLevel,e),seenFlags:[...hs].join(",")}),Ar=!1}function fu(n){const e=zt.get();if(!zt.patch(n))return;const t=zt.get();St.setUserMuted(!t.soundEnabled),mc(t.hapticsEnabled),t.seenFlags!==e.seenFlags&&Od(t.seenFlags),t.levelRecordsJson!==e.levelRecordsJson&&(Ae.records=ka(t.levelRecordsJson)),t.tutorialCompleted!==pi&&(pi=t.tutorialCompleted,Lr=!1,Ue.level===1&&Za(pi||Ue.moves?0:1)),t.currentLevel!==Ue.level?Di(t.currentLevel):Pi()}function vr(n){Ae.rulesOpen!==n&&(mi(),Ae.rulesOpen=n,rs=void 0,Pi())}function ss(n){if(li.totalActions++,Vi()&&n!=="ui:haptics"&&n!=="ui:autorotate"&&(n.startsWith("ui:")||n.startsWith("level:")||n.startsWith("chapter:"))&&kn.trigger("tap"),n==="ui:rules")return vr(!0);if(n==="ui:close_rules"||n==="ui:rules_x")return vr(!1);if(n==="ui:replay_tutorial")return pi=Lr=!1,zt.patch({tutorialCompleted:!1}),Di(1);if(n.startsWith("level:"))return Di(Number(n.slice(6)));if(n==="ui:next")return Di(Ue.level===Ue.maxLevels?1:Ue.level+1);if(n==="ui:save_card")return Ae.saveCard();if(n==="ui:retry")return Di(Ue.level);if(n==="ui:tutorial_skip")gc(!0);else if(n==="ui:skip")Ae.skipReveal();else{if(n==="ui:levels"||n==="ui:close"||n.startsWith("chapter:"))return Ae.selectedChapter=n==="ui:close"?0:n==="ui:levels"?Ue.chapter:Number(n.slice(8)),rs=void 0,Pi();if(n==="ui:mute")zt.patch({soundEnabled:!St.toggleMute()});else if(n==="ui:haptics")mc(!Gi),zt.patch({hapticsEnabled:Gi});else if(n==="ui:fast")za=!0;else{const e=Lt.applyAction(n);if((n.startsWith("slide:")||n.startsWith("drain:"))&&(li.dragAttempts++,e.accepted?li.dragSuccesses++:li.dragMissteps++),!e.accepted){if(n.startsWith("tap_block:")){const t=Ue.blocks.find(i=>i.id===n.slice(10));t&&Lt.findDrainPath(t.id)&&zd(t)}return}return Ar&&(zt.patch({seenFlags:[...hs].join(",")}),Ar=!1),n.startsWith("tool:")&&St.playToolUse(),n==="ui:autorotate"&&(pn=0),n==="tool:hint"&&Ae.pulseHint(),n==="tool:undo"&&(li.undoCount++,za=!1),Ha(0,n==="tool:undo",!0,n.startsWith("slide:")||n.startsWith("drain:"))}}Ha()}function zd(n){kl(Ue,n.color)&&(Ae.waitForSlot(n.color),Vi()&&kn.trigger("warn"))}function vv(n,e,t){return n<0||e<0||n>t.width||e>t.height}function _c(n){const e=yn.getBoundingClientRect(),t=n.clientX-e.left,i=n.clientY-e.top;return{x:t,y:i,outside:vv(t,i,e)}}function Hd(n,e){const t=Ae.stageRect;return Ue.status==="playing"&&!Ae.selecting&&!Ae.rulesOpen&&n>=t.x&&e>=t.y&&n<t.x+t.w&&e<t.y+t.h}function Gd(n,e,t,i){if(!n.turn){if(!n.lowerSwipe||Math.abs(e-n.x)<10)return;pn=0,n.turn={timeMs:n.downMs,speed:0,interval:0,radians:0}}n.lowerSwipe&&(t=n.y);const s=(e-n.x)*.011;s&&(Lt.rotateTurntableBy(s),n.turn.radians+=s,vt.step>=2&&Math.abs(n.turn.radians)>=10*.011&&gc(!1)),t!==n.y&&Ae.adjustPitch((t-n.y)*.8/Ae.stageRect.h);const r=Math.max(1,i-n.turn.timeMs);if(e===n.x&&t===n.y){const a=Math.max(0,r-Math.min(210,n.turn.interval));n.turn.speed*=r>280?0:Math.exp(-a/40)}else n.turn.speed+=(s*1e3/r-n.turn.speed)*(1-Math.exp(-r/40)),n.turn.interval=r;n.turn.timeMs=i,n.x=e,n.y=t}function Mv(n){if(lt?.turn)Ue.autoRotateResumeIn<=n&&Lt.rotateTurntableBy(0);else if(pn){const t=pn*Math.exp(-5.5*n);Lt.setTurntableAngle(Lt.getTurntableAngle()+(pn-t)/5.5),pn=Math.abs(t)<.01?0:t}}function Sv(n){if(lt||!n.isPrimary||n.button!==0)return;Vi()&&kn.setEnabled(Gi),St.unlock();const{x:e,y:t}=_c(n),i=Ae.controlAt(e,t);if(!i&&Ae.rulesOpen){Ae.outsideRules(e,t)&&ss("ui:close_rules");return}if(!i&&Ae.selecting){Ae.outsideModal(e,t)&&ss("ui:close");return}const s=i?void 0:Ae.blockAt(e,t),r=!i&&!s&&Hd(e,t),a=!i&&!s&&!r&&Ue.status==="playing"&&Ae.canSwipeBelow(t);if(!(i&&!Ae.enabled(i.id))&&!(!i&&!r&&!a&&(!s||s.draining))){if(s?.iceCount){Ae.knock(s),St.playIceBlocked(),Vi()&&kn.trigger("warn");return}if(yn.setPointerCapture(n.pointerId),lt={x:e,y:t,downMs:n.timeStamp,lowerSwipe:a,pointer:n.pointerId,block:s,button:i?.id,moved:!1,anchor:{r:s?.r??0,c:s?.c??0}},i&&(Ae.pressed=i.id),r&&(pn=0,Lt.rotateTurntableBy(0),lt.turn={timeMs:n.timeStamp,speed:0,interval:0,radians:0}),s){const o=Lt.getReachablePositions(s.id);Ae.drag={id:s.id,r:s.r,c:s.c,reachable:o,gateId:Lt.findDrainPath(s.id)?.gateId}}}}function Vd(n,{x:e,y:t,outside:i}){const s=Ae.drag;if(!n.block||!s)return;const{block:r,anchor:a}=n;if(s.outside=i,i){n.moved=!0,s.readyGateId=void 0,s.r=a.r=r.r,s.c=a.c=r.c;return}const o=e-n.x,l=t-n.y,c=Math.hypot(o,l);if(!n.moved&&c<10)return;n.moved=!0;const h=r.c+o/Ae.cell,d=r.r+l/Ae.cell,f=(p,M)=>s.reachable.some(b=>b.r===p&&b.c===M);for(s.readyGateId=void 0,c<10&&(a.r=r.r,a.c=r.c),s.r=a.r,s.c=a.c;;){const p=d-a.r,M=h-a.c,b=p!==0&&f(a.r+Math.sign(p),a.c),x=M!==0&&f(a.r,a.c+Math.sign(M));if(!b&&!x)break;const A=x&&(!b||Math.abs(M)>=Math.abs(p)),S=A?M:p,_=A?"c":"r";if(Math.abs(S)<=.5){s[_]=a[_]+S;break}a[_]+=Math.sign(S),s[_]=a[_]}const m=Lt.findMatchingGateAt(r,a.r,a.c);if(s.blocked=!1,!m)return;const g=a.r!==r.r||a.c!==r.c,v={left:-o,right:o,top:-l,bottom:l}[m.side],u=m.side==="top"||m.side==="bottom"?h-a.c:d-a.r;(g||v>=10&&Math.abs(u)<=.6)&&(Xs(Ue,r.color)>=0?s.readyGateId=m.id:s.blocked=!0)}function Nl(){li.totalActions++,li.dragAttempts++,li.dragMissteps++}function xv(n){const e=_c(n),{x:t,y:i}=e;if(lt?.pointer===n.pointerId)lt.button?Ae.pressed=Ae.controlAt(t,i)?.id===lt.button?lt.button:"":lt.turn||lt.lowerSwipe?Gd(lt,t,i,n.timeStamp):Vd(lt,e);else if(!lt&&n.pointerType==="mouse"){const s=Ae.blockAt(t,i),r=Ae.controlAt(t,i);yn.style.cursor=r?Ae.enabled(r.id)?"pointer":"default":s?.iceCount?"pointer":s||Hd(t,i)?"grab":"default"}}function bv(n){if(lt?.pointer!==n.pointerId)return;Vi()&&kn.setEnabled(Gi);const e=_c(n);if(lt.turn||lt.lowerSwipe){if(Gd(lt,e.x,e.y,n.timeStamp),lt.turn){const h=lt.turn.speed;pn=Math.abs(h)<.05?0:Math.max(-8,Math.min(8,h))}mi();return}if(e.outside){lt.block&&Nl(),mi();return}Vd(lt,e);const{button:t,block:i,anchor:s,moved:r}=lt,a=Ae.drag?.readyGateId,o=Ae.drag?.blocked,{x:l,y:c}=e;mi(),t?Ae.controlAt(l,c)?.id===t&&Ae.enabled(t)&&ss(t):i&&(o&&zd(i),r?a&&i.r===s.r&&i.c===s.c?ss("drain:"+i.id+":"+a+":drag"):i.r!==s.r||i.c!==s.c?ss("slide:"+i.id+":"+s.r+":"+s.c):Nl():ss("tap_block:"+i.id))}function Ol(){mi(),pn=0,St.setAutoMuted(!0),Vi()&&kn.setAutoSuspended(!0)}function da(){document.hidden||!document.hasFocus()?Ol():(St.setAutoMuted(!1),kn.setAutoSuspended(!1))}let rs;function Wd(n){const e=rs===void 0?0:n-rs;e>0&&!document.hidden&&(kd[zo]=e,zo=(zo+1)%120);const t=Math.min(Math.max(e/1e3,0),.15);if(rs=n,!document.hidden&&!Ae.rulesOpen){if(!Ae.selecting&&Ue.status==="playing"){Mv(t);const i=za&&!Ae.sliding&&!Ue.blocks.length&&!lt?.turn&&!Ue.autoRotateResumeIn;Lt.tick(i?t*2:t)}Ha(Ae.selecting?0:t),Ae.render(St.isMuted(),Gi)}requestAnimationFrame(Wd)}async function yv(){const n=new Promise(t=>requestAnimationFrame(()=>requestAnimationFrame(()=>t())));await zt.init(),await n;const e=zt.get();Lt=new Wf(e.currentLevel,Bs.length),Ue=Lt.getState(),Ae=new dv(yn,Ue,vt),du(e),Bd(),yn.addEventListener("pointerdown",Sv),yn.addEventListener("pointermove",xv),yn.addEventListener("pointerup",bv);for(const t of["pointercancel","lostpointercapture"])yn.addEventListener(t,i=>{lt?.pointer===i.pointerId&&(lt.moved&&Nl(),mi())});yn.addEventListener("contextmenu",t=>t.preventDefault()),window.addEventListener("keydown",t=>{t.key==="Escape"&&(Ae.rulesOpen?vr(!1):Ae.selecting&&ss("ui:close"))}),window.addEventListener("pagehide",Ol),window.addEventListener("blur",Ol),window.addEventListener("focus",da),window.addEventListener("pageshow",da),document.addEventListener("visibilitychange",()=>{rs=void 0,da()}),window.addEventListener("resize",()=>{mi(),pn=0,Ae.resize(),Pi()}),da(),Pi(),document.getElementById("boot-shell")?.remove(),qf(Lt,Ae,yn,Di,{save:{get:()=>zt.get(),meta:()=>zt.meta(),flush:()=>zt.flush(),jumpToLevel:Di,patch:fu,reset:()=>{zt.reset(),du(zt.get()),Di(1)}},getHapticsLog:()=>kn.getLog(),getAudioLog:()=>St.getAudioLog(),getTelemetry:gv,getTutorialState:pv,openRulesModal:()=>vr(!0),closeRulesModal:()=>vr(!1),setHapticsEnabled:t=>fu({hapticsEnabled:t}),setTurntableAngle:(t,i)=>{pn=0,Lt.setTurntableAngle(t,i),Pi()},setAutoRotate:t=>{pn=0,Lt.setAutoRotate(t),Pi()}}),requestAnimationFrame(Wd)}yv();
