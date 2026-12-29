var Nd=Object.defineProperty;var Ud=(n,e,t)=>e in n?Nd(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var O=(n,e,t)=>Ud(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Od(){let n;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(n=t.data,typeof n?.getItem=="function"&&typeof n.setItem=="function")},getItem:e=>n.getItem(e),setItem:(e,t)=>n.setItem(e,t)}}function Bd(){return{name:"local",getItem:n=>window.localStorage.getItem(n),setItem:(n,e)=>window.localStorage.setItem(n,e)}}function kd(){const n=new Map;return{name:"memory",getItem:e=>n.get(e)??null,setItem:(e,t)=>{n.set(e,t)}}}const Fc=9e5,zd=new TextEncoder;function Hd(n){if(typeof n!="string"||n.length<3||n.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${n}:save`}function Lc(n){return n.length<Fc&&zd.encode(n).byteLength<Fc}function hs(n){return n!==null&&typeof n=="object"&&!Array.isArray(n)}function Pc(n){return typeof n=="boolean"||typeof n=="string"||Number.isFinite(n)}async function Gd(n,e,t){if(!n.init)return!0;let i;try{return await Promise.race([n.init(e),new Promise(s=>{i=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(i)}}class Vd{constructor(e){O(this,"options");O(this,"key");O(this,"platforms",[Od()]);O(this,"local",Bd());O(this,"memory",kd());O(this,"targets",[]);O(this,"initialization");O(this,"hydrated",!1);O(this,"timer");O(this,"data");O(this,"serialized");O(this,"persisted");O(this,"onExit",()=>this.flush());O(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=Hd(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!hs(e.defaults)||!Object.values(e.defaults).every(Pc))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},i=JSON.stringify(t);if(!Lc(i))throw new RangeError("Save must be smaller than 900 KB");return i}merge(e,t){const i={...e};if(hs(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&Pc(r)&&(i[s]=r)}return i}normalize(e,t){const i=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(i)):i}restore(e,t){if(!Lc(e))throw new RangeError("Oversized save");let i;try{i=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!hs(i)||!hs(i.data)){if(t&&(!hs(i)||i.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=i.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=i.data;for(let a=s;a<this.options.schemaVersion;a++){const l=this.options.migrations?.[a];if(!l)throw new Error(`Missing migration from v${a}`);if(r=l(r),!hs(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await Gd(e,this.key,this.options.initTimeoutMs??3500))continue;const i=e.getItem(this.key);if(i!==null){const{data:s,migrated:r}=this.restore(i,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?i:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),i=this.encode(t);return i===this.serialized?!1:(this.serialized=i,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const Wd={tap:[10],slide:[10],spawn:[8],warn:[14,35,14],charge:[12,22,14],merge:[12,18,16],hit:[16],combo:[18,20,26],ice_melt:[14,18,12],unlock:[16,20,24],win:[25,45,55],fail:[40,30,40]},Dc={tap:0,slide:0,spawn:0,warn:0,hit:1,combo:1,charge:2,merge:2,ice_melt:2,unlock:3,win:4,fail:4},Xd=70,qd=95,Yd=1200,Zd=4,Qd=200;class Kd{constructor(){O(this,"enabled",!0);O(this,"autoSuspended",!1);O(this,"nextPulseMs",0);O(this,"nextImpactMs",0);O(this,"comboAccentTick",0);O(this,"lastComboImpactMs",-1/0);O(this,"log",[]);O(this,"next",0)}trigger(e,t){(e==="hit"||e==="combo")&&t!==void 0&&(e=t>=4?"combo":"hit"),this.triggerBatch([e])}triggerBatch(e){if(!e.length)return;let t=0;for(let s=1;s<e.length;s++)Dc[e[s]]>Dc[e[t]]&&(t=s);const i=performance.now();e.forEach((s,r)=>{let a=s;const l=a==="hit"||a==="combo",o=a==="win"||a==="fail";let c;this.autoSuspended?c="suspended":this.enabled?r!==t?c="batch":!o&&i<this.nextPulseMs?c="cooldown":l&&i<this.nextImpactMs&&(c="impact_interval"):c="disabled",o||s==="hit"?this.resetCombo():s==="combo"&&!this.autoSuspended&&this.enabled&&(i-this.lastComboImpactMs>Yd&&(this.comboAccentTick=0),this.lastComboImpactMs=i,c||(this.comboAccentTick!==0&&(a="hit"),this.comboAccentTick=(this.comboAccentTick+1)%Zd));const h=Wd[a];if(!c){const p=h.reduce((m,g)=>m+g,0);this.nextPulseMs=i+Math.max(Xd,p),l&&(this.nextImpactMs=i+qd)}let d=!1;try{d=typeof navigator<"u"&&typeof navigator.vibrate=="function",d&&!c&&navigator.vibrate(h)}catch{d=!1}this.log[this.next]={timeMs:i,event:a,pattern:h,supported:d,enabled:this.enabled,suspended:this.autoSuspended,throttled:!!c,reason:c},this.next=(this.next+1)%Qd})}stopMotor(){try{navigator.vibrate?.(0)}catch{}}resetCombo(){this.comboAccentTick=0,this.lastComboImpactMs=-1/0}setAutoSuspended(e){this.autoSuspended!==e&&(this.autoSuspended=e,e&&(this.resetCombo(),this.nextPulseMs=this.nextImpactMs=0,this.stopMotor()))}setEnabled(e){this.enabled!==e&&(this.enabled=e,!e&&!this.autoSuspended&&this.stopMotor())}isEnabled(){return this.enabled}toggle(){return this.setEnabled(!this.enabled),this.enabled}getLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e,pattern:[...e.pattern]}))}clearLog(){this.next=this.log.length=0}}const Wa=.72,$d=300,Jd=55,Dn=[523.25,587.33,659.26,783.99,880,1046.5,1174.66,1318.51,1567.98,1760];function Xa(n){const e=Math.max(1,Math.floor(n));if(e<=10)return Dn[e-1];if(e<=20)return Dn[1+(e-8)%6];const t=e-21;return Dn[1+(t%4+Math.floor(t/4))%6]}class jd{constructor(){O(this,"ctx",null);O(this,"master");O(this,"whiteNoise");O(this,"active",new Set);O(this,"userMuted",!1);O(this,"autoMuted",!1);O(this,"resumeFailed",!1);O(this,"log",[]);O(this,"next",0);O(this,"lastPlayMs",{slide:-1/0,cannon_shot:-1/0,voxel_shatter:-1/0,block_spawn:-1/0,cannon_merge:-1/0});O(this,"release",e=>{const t=e.target;t.disconnect(),this.active.delete(t)})}getAudioLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e}))}clearAudioLog(){this.next=this.log.length=0}isUnlocked(){return this.ctx?.state==="running"&&!this.resumeFailed}level(e,t,i,s=0,r){const a=performance.now(),l=this.isMuted();if(e==="slide"||e==="cannon_shot"||e==="voxel_shatter"||!l&&(e==="block_spawn"||e==="cannon_merge")){const c=e==="block_spawn"?60:e==="cannon_merge"?80:Jd;if(a-this.lastPlayMs[e]<c)return 0;this.lastPlayMs[e]=a}const o=!this.ctx||this.ctx.state==="closed"||l||this.resumeFailed?0:i;return this.log[this.next]={timeMs:a,sound:e,freqHz:t,combo:s,gain:o*Wa,muted:l,...r},this.next=(this.next+1)%$d,o}unlock(){if(!this.ctx||this.ctx.state==="closed"){this.cancelSources(),this.resumeFailed=!1;try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=this.isMuted()?0:Wa;const i=t.createDynamicsCompressor();i.threshold.value=-15,i.knee.value=10,i.ratio.value=8,i.attack.value=.002,i.release.value=.12,this.master.connect(i),i.connect(t.destination),this.whiteNoise=t.createBuffer(1,t.sampleRate,t.sampleRate);const s=this.whiteNoise.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1}catch{this.ctx?.close?.().catch(()=>{}),this.ctx=null;return}}(this.ctx.state!=="running"||this.resumeFailed||this.isMuted())&&this.syncMute()}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncMute())}toggleMute(){return this.setUserMuted(!this.userMuted),this.userMuted}isMuted(){return this.userMuted||this.autoMuted}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncMute())}cancelSources(){for(const e of this.active)e.stop(),e.disconnect();this.active.clear()}async syncMute(){const e=this.ctx;if(e)try{this.isMuted()?(this.master.gain.value=0,this.cancelSources(),await e.suspend()):(this.resumeFailed=!1,this.master.gain.value=Wa,await e.resume())}catch{this.ctx===e&&e.state!=="running"&&(this.resumeFailed=!0,this.cancelSources())}}schedule(e,t,i){e.onended=this.release,e.start(t),e.stop(i),this.active.add(e)}envelope(e,t,i,s,r,a=0){const l=e.createGain(),o=t+r;return l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(s,o),a>0&&l.gain.linearRampToValueAtTime(s*.78,o+a),l.gain.exponentialRampToValueAtTime(1e-4,t+i),l.connect(this.master),l}tone(e,t,i,s={}){const r=this.ctx;if(!r||!i)return;const a=r.currentTime+(s.delay??0),l=a+t,o=r.createOscillator();o.type=s.wave??"sine",o.frequency.setValueAtTime(e,a),s.bendHz&&o.frequency.exponentialRampToValueAtTime(s.bendHz,a+t*.24),s.endHz&&o.frequency.exponentialRampToValueAtTime(s.endHz,l),o.connect(this.envelope(r,a,t,i,s.attack??.004,s.hold)),this.schedule(o,a,l)}noise(e,t,i,s,r=0,a=!1){const l=this.ctx;if(!l||!s)return;const o=l.currentTime+r,c=l.createBufferSource();c.buffer=this.whiteNoise,c.loop=!0,c.playbackRate.value=.9+Math.random()*.2;const h=l.createBiquadFilter();h.type="bandpass",h.Q.value=a?.8:1.35,h.frequency.setValueAtTime(e,o),h.frequency.exponentialRampToValueAtTime(t,o+i),c.connect(h),h.connect(this.envelope(l,o,i,s,a?i*.1:.002,a?i*.65:0)),this.schedule(c,o,o+i)}mallet(e,t,i=0,s=.26,r=e){this.tone(e,s,t*.86,{delay:i,endHz:r,hold:.018});const a=e*4.01<=2350?e*4.01:e*2<=2350?e*2:e;this.tone(a,.062,t*.14,{delay:i,attack:.002})}bell(e,t,i){this.tone(e,.48,t*.82,{delay:i,attack:.008,hold:.025}),this.tone(e*2.01,.19,t*.18,{delay:i})}bubble(e,t,i=0){this.tone(e,.105,t,{bendHz:e*1.92,endHz:e*2.1,delay:i,hold:.009})}playPop(e=1){const t=Xa(e)*.5,i=this.level("pop",t,.19,e);this.bubble(t,i)}playSlide(){const e=this.level("slide",330,.26);e&&(this.noise(1450,580,.15,e*.29),this.tone(330,.14,e*.32,{wave:"triangle",endHz:196,attack:.012}),this.bubble(245,e*.39,.064))}playBlockSpawn(e=3){const t=300-6*(Math.max(1,Math.min(6,e))-3),i=this.level("block_spawn",t,.18,0,{count:e});i&&(this.noise(950,360,.022,i*.14),this.tone(t,.07,i*.68,{bendHz:440,endHz:460,attack:.002,hold:.013}),this.tone(460,.042,i*.18,{wave:"triangle",delay:.026,attack:.002}))}playCannonMerge(e=3){const t=this.level("cannon_merge",560,.24,0,{count:e,accentHz:880});t&&(this.tone(560,.11,t*.73,{bendHz:875,endHz:880,attack:.003,hold:.023}),this.tone(1120,.095,t*.27,{bendHz:1760,delay:.015,hold:.012}))}playSandPour(e=.32){const t=this.level("sand_pour",Dn[0],.22);if(!t)return;const i=Number.isFinite(e)?Math.max(.05,e):.32;this.noise(1120,4100,i,t*.36,0,!0);const s=Math.min(8,Math.max(2,Math.round(i*15)));for(let r=0;r<s;r++){const a=i*r/s,l=Dn[r];this.mallet(l,t*.36,a,.17),this.bubble(l*.5,t*.28,a+.015)}}playCannonReady(){const e=this.level("cannon_ready",659.26,.27);this.tone(659.26,.14,e*.45,{bendHz:988,endHz:1174.66,hold:.029}),this.mallet(1046.5,e*.55,.069)}playCannonShot(e=1){const t=Xa(e),i=e<=10?0:e<=20?1:e<=30?2:Math.floor((e-1)/10)%3,s=i===0?"marimba":i===1?"bell":"chime",r=s==="chime"||s==="bell"&&e%4===0,a=s==="chime"?e%2===0:e%8===0,l=r?t*(a?2:1.5):void 0,o=this.level("cannon_shot",t,t>1100?.205:.24,e,{timbre:s,accentHz:l});if(!o)return;if(s==="marimba"){this.mallet(t,o*.62,.009,.21),this.bubble(t*.38,o*.38);return}const c=s==="chime";this.bubble(t*.38,o*.19),this.tone(t,c?.245:.32,o*(r?.46:.64),{attack:.002,hold:.012}),this.tone(t*(c?1.5:2),.105,o*.17,{attack:.002}),l&&this.tone(l,.19,o*.18,{delay:.035,hold:.01})}playVoxelShatter(e=1){const t=Xa(e),i=t<1050?t*2:t,s=this.level("voxel_shatter",i,.125,e);s&&(this.noise(3700,1650,.057,s*.46),this.tone(i,.135,s*.38,{delay:.017}),this.tone(i*(i*1.5<=2350?1.5:.75),.105,s*.16,{delay:.041}))}playIceBlocked(){const e=this.level("ice_blocked",1174.66,.17);this.noise(4100,2e3,.051,e*.24),this.tone(1174.66,.125,e*.54,{attack:.002,endHz:1046.5}),this.tone(2093,.08,e*.22,{delay:.012})}playIceMelt(e=1){const t=this.level("ice_melt",1318.51,.18,0,{count:e});if(!t)return;this.noise(5100,2100,.18,t*.3);const i=[1318.51,1567.98,1760,2093,2349.32],s=Math.min(e+1,i.length);for(let r=0;r<s;r++)this.tone(i[r],.18,t*.7/s,{delay:.038*r,attack:.002,hold:.012})}playKeyUnlock(e=0){const t=this.level("gate_unlock",783.99,.24,0,{delaySec:e});this.bell(783.99,t*.48,e),this.bell(1046.5,t*.5,e+.085),this.bell(1567.98,t*.48,e+.18)}playSlotWarn(){const e=this.level("slot_warn",392,.15);this.tone(392,.22,e,{wave:"triangle",bendHz:523.25,endHz:293.66,hold:.055}),this.tone(330,.26,e*.85,{wave:"triangle",delay:.158,bendHz:440,endHz:261.63,hold:.065})}playToolUse(){const e=this.level("tool_use",587.33,.25);this.bell(587.33,e*.53,0),this.bell(880,e*.29,.052),this.bell(1174.66,e*.18,.096)}playWin(e=!1){const t=Dn[3]/2,i=this.level("win",Dn[0],.31,0,e?{accentHz:t}:void 0);if(!i)return;[0,2,3,4,5,7].forEach((r,a)=>{const l=a*.084+(a===5?.065:0);this.mallet(Dn[r],i*.57,l,a===5?.52:.34),a%2&&this.bell(Dn[r]*2,i*.22,l+.012)});const s=.485;this.mallet(Dn[0],i*.34,s,.5),e&&(this.tone(Dn[0]/2,.62,i*.24,{delay:s,attack:.019,hold:.08}),this.bell(t,i*.23,s+.025))}playLose(){const e=this.level("lose",523.25,.21);this.mallet(523.25,e,0,.38,392),this.mallet(392,e*.9,.15,.4,330),this.mallet(330,e*.78,.32,.54,261.63)}}function ef(n){const e=n.map(s=>s.gx),t=n.map(s=>s.gy),i=n.map(s=>s.gz);return{minX:Math.min(...e),maxX:Math.max(...e),minY:Math.min(...t),maxY:Math.max(...t),minZ:Math.min(...i),maxZ:Math.max(...i)}}const qa=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],ru=31,Ic=16,Dr=Math.cos(52*Math.PI/180),tf=Math.tan(52*Math.PI/180),Gn=1e-9;function Ya(n){const e=-Math.sin(n),t=Math.cos(n),i=(t>=Dr-Gn?1:-t>=Dr-Gn?2:0)|(e>=Dr-Gn?4:-e>=Dr-Gn?8:0);return{x:e,z:t,faces:i}}class Nl{constructor(e,t){O(this,"cx");O(this,"cz");O(this,"neighbors");O(this,"index");O(this,"width");O(this,"depth");this.bounds=t;const{minX:i,maxX:s,minY:r,maxY:a,minZ:l,maxZ:o}=t;this.cx=(i+s)/2,this.cz=(l+o)/2,this.width=s-i+1,this.depth=o-l+1,this.index=new Int32Array(this.width*this.depth*(a-r+1)).fill(-1),this.neighbors=new Int32Array(e.length*6),e.forEach(({gx:c,gy:h,gz:d},p)=>{this.index[this.offset(c,h,d)]=p}),e.forEach(({gx:c,gy:h,gz:d},p)=>{for(let m=0;m<6;m++){const[g,M,u]=qa[m];this.neighbors[p*6+m]=this.at(c+g,h+M,d+u)}})}offset(e,t,i){const s=this.bounds;return((t-s.minY)*this.depth+i-s.minZ)*this.width+e-s.minX}at(e,t,i){const s=this.bounds;return e<s.minX||e>s.maxX||i<s.minZ||i>s.maxZ||t<s.minY||t>s.maxY?-1:this.index[this.offset(e,t,i)]}shellDepths(){const e=new Int16Array(this.neighbors.length/6).fill(-1),t=[];for(let i=0;i<e.length;i++)for(let s=0;s<5;s++)if(this.neighbors[i*6+s]<0){e[i]=0,t.push(i);break}for(let i=0;i<t.length;i++){const s=t[i];for(let r=0;r<6;r++){const a=this.neighbors[s*6+r];a<0||e[a]!==-1||(e[a]=e[s]+1,t.push(a))}}return e}clearRay(e,t,i,s){const[r,,a]=qa[t],l=Math.sign(i.x),o=Math.sign(i.z),c=Math.abs(i.x)<Gn?1/0:1/Math.abs(i.x),h=Math.abs(i.z)<Gn?1/0:1/Math.abs(i.z);let d=r?c:c/2,p=a?h:h/2,m=e.gx+r,g=e.gz+a;const M=this.bounds;for(;m>=M.minX&&m<=M.maxX&&g>=M.minZ&&g<=M.maxZ;){if(s[this.index[this.offset(m,e.gy,g)]]?.alive)return!1;const u=Math.min(d,p)+Gn;d<=u&&(m+=l,d+=c),p<=u&&(g+=o,p+=h)}return!0}clearTop(e,t){for(let i=e.gy+2;i<=this.bounds.maxY;i++)if(t[this.at(e.gx,i,e.gz)]?.alive)return!1;return!0}openWedge(e,t,i,s){const[r,,a]=qa[t],l=this.bounds;let o=0;e:for(;o<tf;)for(let c=1;;c++){const h=Math.floor((c-1)*o+.5+Gn),d=Math.floor(c*o+.5+Gn);for(let p=h;p<=d;p++){const m=e.gx+r*c+i*a*p,g=e.gz+a*c-i*r*p;if(m<l.minX||m>l.maxX||g<l.minZ||g>l.maxZ)return!0;if(s[this.index[this.offset(m,e.gy,g)]]?.alive){if(c===1)return!1;o=(p+.5)/(c-1);continue e}}}return!1}hasOpening(e,t,i){if(t&Ic&&this.clearTop(e,i))return!0;for(let s=0;s<4;s++)if(t&1<<s&&(this.openWedge(e,s,1,i)||this.openWedge(e,s,-1,i)))return!0;return!1}isFrontFacing(e,t,i,s){const r=t&i.faces;if(r){for(let a=0;a<4;a++)if(r&1<<a&&this.clearRay(e,a,i,s))return!0}return!(t&Ic)||(e.gx-this.cx)*i.x+(e.gz-this.cz)*i.z<-Gn?!1:this.clearTop(e,s)}}const nf=["cupcake","corgi","sundae","waffle","icecream","donut","macaron","bento","teapot","castlecake","penguin","duck","sailboat","lighthouse","whale","crab","submarine","anchor","octopus","pirateship","owl","boba","fox","balloon","tent","clowncar","carousel","popcorn","rollercoaster","ferriswheel","mushroom","cactus","pineapple","candyhouse","ufo","robot","satellite","train","rocket","starstation","pagoda","knight","airship","unicorn","phoenix","castle","dino","luckycat","crown","mechadragon"],Nc={R:"red",G:"green",B:"blue",A:"amber",P:"purple",C:"cocoa"},sf=["RAB","ARBG","RACBG","ARCGP","GACRP","PRCGB","GPCAB","RGCAB","BPCGR","RACGP","BAC","ARC","RBC","RAC","BGC","RAC","ABC","BGC","PRC","RAC","PAC","PBC","RAC","RGC","RPC","RBC","APC","RAC","BRC","PRC","RGC","GRC","AGC","ARC","GPC","BRC","BPC","RAC","BRC","PAC","RGC","BPC","ARC","PBC","RAC","PRC","GAC","ARC","APC","GRC"],Ce=[-1,1],vn=(n,e,t)=>(e*64+t)*64+n,Qs=n=>n*n;function rf(n){const e=nf[n-1],t=[...sf[n-1]].map(u=>Nc[u]);if(n>10)for(const u of Object.values(Nc))t.includes(u)||t.push(u);const i=new Map;function s(u,f,v,y=0,S="torso"){i.set(vn(u,f,v),{gx:u+0,gy:f+0,gz:v+0,part:S,color:t[y]})}function r(u,f,v,y,S,b,x=0,_="torso"){for(let E=0;E<y;E++)for(let R=0;R<S;R++)for(let w=0;w<b;w++)s(Math.ceil(u-y/2)+E,f+R,Math.ceil(v-b/2)+w,x,_)}function a(u,f,v,y,S,b,x=0,_="torso"){for(let E=Math.ceil(f-S);E<=f+S;E++)for(let R=Math.ceil(v-b);R<=v+b;R++)for(let w=Math.ceil(u-y);w<=u+y;w++)Qs((w-u)/y)+Qs((E-f)/S)+Qs((R-v)/b)<=1.00001&&s(w,E,R,x,_)}function l(u,f,v="",y=0,S=0){f.forEach((b,x)=>a(y,u+x,S,b,.5,b,Number(v[x]??0)))}function o(u,f,v,y){let S;for(const b of i.values())b.gx===u&&b.gy===f&&(!S||b.gz>S.gz)&&(S=b);if(!S)throw new Error("Missing "+v+" on "+e);S.accent=v,y!=null&&(S.color=t[y])}function c(u,f=1,v){for(const y of Ce)o(f*y,u,"eye",2),o((f+1)*y,u-1,"cheek",1);v&&o(0,u-1,v,2)}function h(u,f){for(const v of u)for(const y of Ce)a(v,1,f*y,1.5,1.5,.5,2),s(v,1,f*y,1)}function d(u,f,v){r(u,f,v,1,3,1,2),r(u+2,f+2,v,3,1,1),r(u+1,f+1,v,2,1,1,1)}switch(e){case"cupcake":l(0,[1.5,2,2.3,2.3,2,1],"222111");for(const u of Ce)s(3*u,3,0,1),o(u,4,"sprinkle");c(2),o(0,5,"cherry");for(const u of i.values())u.gz>0&&(u.gy>=3||!u.gx)&&(u.color="red");break;case"corgi":r(0,1,-1,3,2,4),r(0,3,1,5,3,3,0,"head"),r(0,3,3,3,1,1,1),r(0,2,1,5,1,3,2),s(0,2,-3,1);for(const u of Ce)r(u,0,-1,1,1,4,2),r(2*u,6,1,1,2,2,1,"ear");c(4,1,"nose");break;case"sundae":l(0,[2,1,1.5,2.3,3,2.9,1.5,.5],"21212010");for(const u of Ce)s(2*u,6,0,1),s(2*u,6,-1,1),o(2*u,5,"sprinkle");for(const u of Ce)o(u,3,"eye");o(0,7,"cherry");break;case"waffle":r(0,0,0,6,6,3,2);for(const u of Ce)for(let f=-3;f<=2;f++)for(let v=0;v<6;v++)(f%2||v%2)&&s(f,v,u);r(0,6,0,4,1,3,1),r(1,4,2,1,3,1,1),r(-1,5,-2,1,2,1,1),r(0,7,0,3,1,1,1),c(3);break;case"icecream":l(0,[.5,1,1.5,2,2.3,2.5,3,2.5,1.5,1],"2111210001");for(const u of Ce)r(3*u,5,0,1,1,3),o(u,7,"sprinkle");o(0,9,"cherry"),c(6);break;case"donut":for(let u=-4;u<=4;u++)for(let f=-4;f<=4;f++)for(let v=-2;v<=2;v++){const y=Math.hypot(u,f);Qs(y-3)+Qs(v)<=2.45&&!(v&&f===4)&&s(u,f+4,v,y<2||f<-2?2:f+u%2>0?0:1)}for(const u of Ce)s(u,7,2),o(u,7,"sprinkle");break;case"macaron":l(0,[1.5,2.9,3.2,2.5,3.2,2.9,1.5],"0021200"),s(0,7,0,1),c(5,2),o(0,7,"cherry");break;case"bento":r(0,0,0,9,2,6,2),r(0,1,0,7,2,5,1);for(const u of[-2,1,3])r(u,3,-2,2,1,2),r(u,4,-2,2,1,1),r(u,3,1,2,1,2,2),s(u,4,1);c(1,2);break;case"teapot":l(0,[2,2.5,2.9,2.9,3,2.5,2,1],"20101021");for(const u of Ce)r(4,3+u*2,0,4,1,1,2),s(5,3+u,0,1);s(5,3,0,1);for(let u=0;u<4;u++)r(-3-u,2+u,0,2,1,3,u===3?2:0);r(-3,3,0,1,1,3),o(0,3,"sprinkle");break;case"castlecake":l(0,[3.6,3.5,3.6,2.3,2.3,1.5,1.5,1.5],"20120102");for(const u of Ce)for(const f of Ce)r(2*u,3,2*f,1,3,1),s(2*u,6,2*f,2);o(0,7,"flame");break;case"penguin":l(1,[2.5,3,3.2,3,2.5,2.9,2.5,.5],"00002000"),r(0,2,2,3,3,1,1);for(const u of Ce)r(u,0,1,1,1,2,1),r(u*3,2,0,1,3,2,2),r(u*3,6,0,1,2,2,1,"ear");c(6,1,"bill");break;case"duck":l(0,[3.6,3.6,3.2,3,2.3],"20000"),l(4,[2,2.5,2,1],"0001",0,1),r(0,4,4,3,1,1,1),r(0,7,1,3,1,1,1),r(0,8,1,3,1,1,1),r(0,3,-3,1,2,2,1),c(5,1,"bill");break;case"sailboat":case"pirateship":{const u=e==="pirateship";r(0,0,0,9,1,3,2),r(0,1,0,11,1,5,2),r(0,2,0,13,1,5,u?2:1);for(const f of Ce){for(let v=-4;v<=4;v+=2)s(v,2,2*f,u?1:0);r(6*f,3,0,1,1,5,2)}u?(r(-4,3,0,3,2,5,1),r(-4,5,0,3,1,5,2),r(4,3,0,3,2,5,0),i.delete(vn(5,4,0))):(r(-4,3,0,3,2,3,2),s(-4,5,0,1));for(const f of u?[2,-2]:[0]){const v=f<0?4:6;r(f,3,0,1,v,1,2);for(let y=0;y<v;y++){const S=u?4:8-y;r(f,4+y,1,S,1,1,y%3===0?1:0)}d(f,3+v,0)}break}case"lighthouse":l(0,[3.6,3,2.5,2.5,2.5,2,2,2,2.5,1.5,1.5,2,1,.5],"20011000211200");for(const u of Ce)for(const f of Ce)r(u,9,f,1,2,1,2);r(0,1,2,1,2,1,2),r(0,2,0,5,1,5,1);break;case"whale":a(0,3,0,4.6,3,3.2),a(0,2,2,3.9,2,2,1);for(const u of Ce)a(u*2,3,-5,2.2,1,1.5,2);r(0,3,-4,2,1,2),r(0,6,0,1,3,1,1),r(0,8,0,5,1,1,1),c(3,2);break;case"crab":a(0,2,0,4.5,2.5,3.5);for(const u of Ce){r(u*2,4,0,1,3,1,2);for(const f of[-2,0,2])r(u*4,1,f,3,1,1,1),s(u*5,0,f,2);r(u*5,2,1,2,2,2,2),a(u*6,4,1,1.8,1.7,1.5);for(const f of Ce)r(u*6+f,5,1,1,2,2,1);o(u*2,6,"eye")}break;case"submarine":a(0,3,0,6.1,3.1,3),r(0,6,0,3,2,2,2),r(0,8,0,1,2,1,1),r(1,9,0,2,1,1,1),r(2,9,0,1,1,3,1);for(const u of Ce)for(const f of[-3,0,3])s(f,3,u*3,1);r(-6,1,0,1,5,1,1);break;case"anchor":l(0,[4,4],"21"),s(0,5,2,1),r(0,2,0,3,8,3),r(0,7,0,9,1,3,2);for(const u of Ce){for(let f=0;f<3;f++)r(u*(2+f),f+2,0,3,1,3);r(u*5,5,0,3,1,3,2),s(u*5,6,0,1)}for(let u=0;u<5;u++)for(let f=-2;f<=2;f++)Math.max(Math.abs(f),Math.abs(u-2))===2&&s(f,u+9,0,1);break;case"octopus":a(0,5,0,3.4,3.4,3.4);for(let u=0;u<8;u++){const f=u*Math.PI/4;for(let v=1;v<6;v++){const y=Math.round(Math.sin(f)*v),S=Math.round(Math.cos(f)*v);r(y,Math.abs(v-4),S,2,2,1,v===5?2:v%2)}}l(9,[1.5],"1"),c(5,2,"nose");break;case"owl":case"fox":{const u=e==="owl";l(1,[2.5,3,3.2,3,3.2,3.6,3,2.5],"00002000");for(const f of Ce)r(f*2,0,0,2,1,3,2),i.delete(vn(f*2,0,-1)),r(f*3,7,0,2,3,2,2,"ear"),s(f*3,10,0,1,"ear"),u&&a(f*3,3,0,1.2,2.1,1.7,2),a(f*2,6,2,1.8,1.6,1.5,1);u||(a(0,2,-4,2.1,1.5,1.8,0),a(-2,3,-4,1.3,1.9,1.3,1),i.delete(vn(2,2,-4)),i.delete(vn(-2,2,-4)),s(-1,4,-3)),c(6,2,u?"bill":"nose");break}case"boba":l(0,[2.5,3,3,3,3.2,3.2,3.2,3.6,3,2],"2200000011");for(let u=0;u<6;u++)r(Math.floor(u/2),10+u,0,2,1,1,u%2?1:2);for(const u of i.values())u.gy<4&&(u.gx+u.gz+u.gy)%3===0&&(u.color="cocoa");c(5,2);break;case"balloon":r(0,0,0,3,2,3,2),r(0,2,0,5,1,4,1),i.delete(vn(0,2,-2));for(const u of Ce)for(const f of Ce)r(u,2,f,1,3,1,2);a(0,8,0,4,4.6,4);for(const u of i.values())u.gy>4&&Math.cos(6*Math.atan2(u.gz,u.gx))<0&&(u.color=t[1]);break;case"tent":l(0,[4,3.7,3.7,3.7,4.3,3.6,3,2,1.5],"200020000");for(const u of i.values())u.color!=="cocoa"&&Math.abs(u.gx+u.gz)%4<2&&(u.color=t[1]);r(0,1,3,3,3,1,2),d(0,9,0);break;case"clowncar":r(0,1,0,11,3,5),r(0,4,0,7,3,5,1),r(0,7,0,9,1,5,2);for(const u of Ce)i.delete(vn(4*u,7,-2));h([-4,4],3),s(6,2,0,2);for(const u of Ce)r(0,4,u*2,1,3,1,2);break;case"carousel":l(0,[4.5,4.2,1.5,1.5,1.5,1.5,4.5,3.6,3,2,1],"20111120101");for(const u of Ce)for(const f of Ce)r(2*u,2,2*f,1,4,1,2),r(2*u,3,2*f,3,1,2,1),s(3*u,4,2*f);r(0,10,0,3,1,3,1),r(0,11,0,3,1,1),o(0,11,"cherry");break;case"popcorn":l(0,[2.5,3,3,3.2,3.6,3.7,4,4.2],"20000002");for(const u of i.values())(u.gx+u.gz)%3===0&&(u.color="cocoa");for(const u of[-2,0,2])for(const f of[-2,0,2])a(u,8,f,1.6,u||f?1.2:2,1.6,1);r(0,11,0,3,1,1,1),c(5,2);break;case"rollercoaster":r(0,0,0,15,2,5,2);for(let u=-7;u<=7;u++){const f=7+Math.round(3*Math.cos(u*.6));u%2===0&&r(u,2,0,1,f-2,1),r(u,f,0,1,3,3,2),r(u,f+2,0,1,1,3,1)}r(0,12,0,4,2,3),r(0,14,0,4,1,3,2);for(const u of Ce)r(5*u,6,0,4,2,3),r(5*u,8,0,4,1,3,1),s(5*u,9,0,2);break;case"ferriswheel":r(0,0,0,9,2,5,2);for(const u of Ce)for(let f=0;f<8;f++)r(u*Math.floor((8-f)/3),f+2,-1,2,1,2,2);for(let u=-7;u<=7;u++)for(let f=-7;f<=7;f++){const v=Math.hypot(f,u);v>=5.3&&v<=6.9?r(f,9+u,0,1,1,2,2):v<5.3&&(!f||!u||Math.abs(f)===Math.abs(u))&&(s(f,9+u,0),f&&u&&s(f-Math.sign(f),9+u,0))}a(0,9,0,2,2,2,1);for(let u=0;u<8;u++){const f=u*Math.PI/4,v=Math.round(6*Math.cos(f)),y=8+Math.round(6*Math.sin(f));r(v,y,1,3,2,2,u%2),r(v,y,2,1,2,1,1-u%2)}break;case"mushroom":l(0,[3.7,3,3,3,3,5,4.5,3.7,3,1.5],"2111120000");for(const u of Ce)for(const f of Ce)a(u*2,7,f*2,1.3,1.5,1.3,1),o(2*u,7,"sprinkle");r(0,1,3,3,3,1,2);break;case"cactus":l(0,[3.2,3.6,3.7,4,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2,1],"2112");for(const u of Ce){const f=6+u;r(4*u,f,0,4,2,2),r(5*u,f+2,0,2,2,2),l(f+4,[1],"1",5*u)}l(13,[1.5,1,1.5],"111"),c(9);break;case"pineapple":a(0,5,0,4,5.2,4);for(const u of i.values())(u.gy+u.gx+u.gz)%4===0&&(u.color="cocoa");for(let u=0;u<4;u++)for(const f of Ce)r(u*f,9+u,0,2,2,2,1),r(0,9+u,u*f,2,2,2,1);for(const u of Ce)i.delete(vn(4*u,5,0)),o(u*2,5,"sprinkle");break;case"candyhouse":r(0,0,0,7,5,7);for(let u=0;u<5;u++)r(0,5+u,0,9-2*u,1,7,u%2?1:2);r(2,7,-1,2,4,2,1),r(0,1,3,3,3,1,2);for(const u of Ce)for(const f of Ce)r(u*3,0,3*f,1,5,1,1),r(u*3,2,f,1,2,2,2);break;case"ufo":l(0,[2.5,3.2,5,6,5,3.2,3,2.5,1.5],"102020111");for(const u of i.values())u.gy===3&&(Math.abs(u.gx)+Math.abs(u.gz))%2&&(u.color=t[1]);r(0,9,0,3,1,3,2),r(0,10,0,2,1,1,1),c(6,2);break;case"robot":r(0,2,0,7,5,5),r(0,7,0,5,1,3,2),r(0,8,0,7,4,5),r(0,9,2,7,2,1,2),r(0,3,2,3,3,1,1),r(0,12,0,1,2,1,2),l(14,[1],"1"),s(0,15,0,1);for(const u of Ce)r(u*2,0,0,2,2,4,2),r(u*4.5,3,0,2,4,3,1),r(u*4.5,1,0,2,2,3,2),r(u*4,5,0,1,2,2,2),r(u*4,9,0,1,2,2,1),o(2*u,10,"eye");break;case"satellite":l(0,[2.5,3,3,3,3,3,3,3,2,1],"2010201021");for(const u of Ce){r(u*4,4,0,3,2,2,2),r(u*7,2,0,5,6,3);for(const f of Ce){for(const v of[2,5,7])r(u*7,v,f,5,1,1,2);r(u*7,2,f,1,6,1,1)}}l(10,[1,1.5,2],"212"),i.delete(vn(0,12,0));break;case"train":r(0,1,0,13,2,3,2),r(4,3,0,4,6,5),r(4,5,0,4,2,5,1),r(4,9,0,6,1,5,2);for(let u=-6;u<=1;u++)a(u,5,0,.5,2.5,2.5,u%4?0:1);l(8,[1,1,1.5],"221",-4),h([-5,-1,4],3);for(const u of[-5,-1,4])for(const f of Ce)s(u,1,2*f,2);for(const u of[-6,-2,5])i.delete(vn(u,0,3));for(const u of[-6,-2])i.delete(vn(u,0,-3));o(-6,5,"sprinkle");break;case"rocket":l(0,[1,1.5,2.5,3,3.2,3.2,3.2,3.2,3.2,3.2,3,2.5,2,1.5,1],"112020000021111");for(const u of Ce)for(let f=0;f<6;f++){const v=f<4?4:3;r(v*u,f+1,0,3,1,2,f?1:2),r(0,f+1,v*u,2,1,3,f?1:2)}l(15,[1.5,1],"12"),a(0,8,3,2,2,1,2),o(0,8,"sprinkle");break;case"starstation":l(0,[1.5,2,2.5,2.9,3,3,2.9,2.5,2,1.5],"2100200212");for(let u=-7;u<=7;u++)for(let f=-7;f<=7;f++){const v=Math.hypot(u,f);v<7.2&&(v>5.7||!u||!f)&&(s(u,3,f,2),s(u,6,f,1),s(u,7,f,2))}for(const u of Ce)r(u*6,3,0,2,4,3),r(u*6,1,0,2,2,3,1),r(0,3,u*6,3,4,2);break;case"pagoda":for(let u=0;u<3;u++){const f=u*4,v=7-u*2;r(0,f,0,v,3,v),r(0,f+3,0,v+2,1,v+2,2);for(const y of Ce)for(const S of Ce){const b=(v+1)/2;s(y*b,f+4,S*b,1),r(y*(b-1),f,S*(b-1),1,3,1,1)}}l(12,[1.5,1,.5],"121"),r(0,0,0,9,2,9,2),l(15,[1],"1");break;case"knight":l(0,[3,3,3.2,3.2,3.2,3.2,2.5,3,3.2,3.2,3,2.5],"200120002000"),r(0,9,3,5,2,1,2);for(const u of[-2,0,2])s(u,9,3);a(0,13,-1,1.5,2,2.5,1),a(-4,5,2,2.4,3.6,1.7,1),r(-4,3,3,1,5,1,2),r(-4,6,3,3,1,1,2),r(4,4,0,3,2,2,2),r(5,6,0,1,8,3,1),r(5,6,0,5,1,1,2),r(5,14,0,1,2,1,1);break;case"airship":a(0,6,0,8.5,3.6,3.6);for(const u of i.values())u.gx%4===0&&(u.color="cocoa");r(0,0,0,7,2,3,1);for(const u of Ce)r(u*3,2,0,1,2,3,2);r(-7,6,0,2,5,1,1),r(-7,6,0,2,1,7,1);break;case"unicorn":case"dino":case"mechadragon":{const u=e==="unicorn",f=e==="mechadragon";a(0,4,0,3.6,3.2,5.1),l(6,[2.5,2.5,2.5],"021",0,2),a(0,10,3,3.2,2.6,3.5,0,"head"),r(0,9,6,5,2,2,1);for(const v of Ce){for(const y of Ce)r(v*2,0,y*2,2,4,2,2),r(v*2,1,y*2,2,2,2,1);if(f){r(v*2,12,2,1,3,2,2),s(v*2,15,2,1);for(let y=0;y<6;y++)r((3+y)*v,5+y,0,1,2,2,2),r((3+y)*v,3+y%3,0,1,y+2-y%3,1,1)}}if(f&&a(0,5,5,1.5,1.5,1,1),u)l(12,[1,.5,.5,.5],"1211",0,4),r(0,7,0,2,5,2,1);else for(let v=0;v<4;v++)r(0,6,-2*v,2,4-v,1,1);if(a(0,4,-6,1.5,2,2.5,2),u?a(0,4,-6,2.6,3.2,2.6,1):f?a(0,4,-7,2,2,2,1):a(0,4,0,4,4,5.2),u)r(0,13,2,3,1,1,2);else if(f)r(0,6,-7,3,2,3,2);else for(const v of Ce)r(v*4,4,0,1,2,2,1),s(v*4,4,1,2);c(11,2,"nose");break}case"phoenix":a(0,5,0,3.2,4.5,3.2),a(0,10,1,3,3,3);for(const u of Ce){r(u,0,0,1,3,3,2);for(let f=0;f<6;f++){const v=u*(3+f);r(v,5+f,0,1,4,2,1),r(v,3+f%3,0,1,f+2-f%3,2,2)}r(u,12,0,1,3,2,1)}for(let u=-2;u>=-7;u--)r(0,7+u,u,3,2,1,Math.abs(u%2));l(13,[2,2,1.5],"121"),c(10,1,"bill");break;case"castle":r(0,0,0,9,4,7),r(0,4,0,5,4,5,1);for(const u of Ce)for(const f of Ce)r(u*3,4,f*3,3,4,3),l(8,[1.5,1,.5],"221",u*3,f*3);r(0,0,3,3,3,1,2),d(0,8,0),r(0,2,4,3,1,1,1);break;case"luckycat":l(0,[3.2,4,4,4,4,3.2,3],"2000011"),a(0,9,0,4.6,3,3.2,0,"head");for(const u of Ce)r(u*3,11,0,2,3,2,2,"ear");r(-4,3,4,2,3,4,1,"arm_l"),r(-4,6,6,2,7,2,0,"arm_l"),a(3,4,3,1.6,2,1.5,1,"arm_r");for(const u of[-1,0,1])i.delete(vn(u,0,-3));o(0,5,"cherry"),c(10,2,"nose");break;case"crown":l(0,[5,5.3,5.3,5.3,5.3],"20120"),l(5,[1.5,1,.5],"212");for(let u=0;u<8;u++){const f=Math.PI*u/4,v=Math.round(4*Math.cos(f)),y=Math.round(4*Math.sin(f));r(v,5,y,3,1,3),r(v,6,y,1,2,1,2),l(8,[1],"1",v,y)}break}const p=[...i.values()],m=ef(p),g=new Nl(p,m),M=g.shellDepths();return n>1&&p.forEach((u,f)=>{M[f]&&(n===2&&(u.color=t[3]),u.part="core")}),{theme:e,cells:p,palette:t,depths:M,bounds3d:m,grid:g}}const af=["Sunny Bakery","Toy Harbor","Carnival Sky","Starlight Express","Wonder Kingdom"],of=[["Berry Cream Cupcake","....5580005588822.66441..66411..3377 022121220 0212",{lead:0}],["Crowned Corgi",".58800.58.0.553316..3116..7444..7222 201301012 2031",{lead:0}],["Chocolate Sundae","55666.4443.1.4.3.17..3317220..7200.. 43210201 02413",{lead:-2,band:16,buried:1,turn:1}],["Honeycomb Waffle",".0077..0.55..6615533.12.34112..4422. 32104101 31402",{lead:-2,band:9,buried:1}],["Double Scoop",".8881.16668111.6.00..99..0.....00572.24457222433. 0213420210 134020",{lead:3}],["Galaxy Donut","33.1aaa3..111a.4.4.562444556297..00.97770099.88.. 02341002210 103421 3 1 00003002",{lead:-4,band:13,buried:1}],["Mint Macaron","..11....611.4.8611.448...00233.00.233555.23355577 103240212 430211 0 4 022",{lead:-4}],["Picnic Bento","..344..733.4..722..11a22.511a6.0519.6.055988.0.99 40213210200 432100 1 8 0200003",{lead:0}],["Blossom Teapot","336555.996.511.884..1a88444.a22.bb..227700.22...0 230411020012 134021 4 6 000300000003",{lead:-2,band:9,buried:1}],["Castle Cake",".3.967..39967.229.6.822..1182244118.aa011..aa055. 31204000012 143202 2 5 00012",{lead:-4}],["Polar Penguin","5557.88337788.33.111.666111...6022244.022.4.00... 312054100 305421 3 3 0100101 8 0",{lead:-2}],["Bubble Bath Duck","999.5aa66955a..6888..1170.22.170.2.11703..444.33. 12543002101 215043 0 8 10002001 3 7",{lead:0}],["Cherry Sailboat","4.352..443522...355..811100.811100788..0.7..66677 025134101 452301 4 6 01300003 2 1",{lead:3}],["Beacon Light",".80077288077224.9611.4.9611.43961...3.555..3..5.. 1052430210 250134 5 5 3000001003 2 7",{lead:-2,band:60,buried:1}],["Lagoon Whale","666777.2.6.7..2.009992330588..3358811..54411...44 0513242000 204135 2 5 3100003 1 5",{lead:3}],["King Crab",".333599...559.7.1.44.711.44.7.2.448.220088.2.0666 3015240102 423501 2 3 0300300002 9 5",{lead:0,band:100}],["Golden Submarine",".99.8..99.880..611.0266313026.333.2774445..7.4.55 1450230011 452130 5 8 10000031 9 4",{lead:4,band:34,buried:1,turn:4,filling:55,wide:!0}],["Coral Anchor",".22288...7.88..77..33..11.369.14446900554690055.. 5240131002 043512 2 8 3013 2 7",{lead:5,band:80}],["Inky Octopus","...3335..63355446.152446.122.70.11..7000..77..888 240135102 154320 4 6 002300002 0 6",{lead:-3,band:80}],["Pirate Ship",".0.222.40002.64333.6641555...155.77.118.77...887. 312450002 312504 1 4 00300303 7 0",{lead:-3,band:60}],["Starry Owl","111.33377..8.277.8822006..5.066.9554...999444.aaa 04153210000 153204 21 3 220003 3 6",{lead:0}],["Rainbow Boba",".999555..9..50.111330..1..30.2844672284467.88..67 2145030021 532104 52 6 000030022 5 8",{lead:-2}],["Festival Fox",".446555.44600..446600.37...8.3711.83377128....22. 510423201 230514 05 5 3010001 1 4",{lead:-2}],["Sunset Balloon","555.2.4335124433.12..3311..077.6.0087.6.0.88.66.. 531204112 301452 02 2 300000302 5 2",{lead:0,band:34,buried:1,surplus:1,turn:5,filling:55}],["Big Top","0..588800.52283335224.111..46.6.7.4666.777....999 0315241020 421503 35 0 030000021 8 2",{lead:3}],["Clown Car","440077940077992....882..668823336..55.3.1.55...11 5013241100 104253 53 7 2010000003 9 7",{lead:0}],["Golden Carousel",".88804.771104.67.104466.....5..222.555.233..99933 4312500001 453021 41 5 110000001 3 0",{lead:3,band:34}],["Popcorn Party","444.888..496662.290062229100.7..111773555.7.335.. 0324510200 031542 14 1 002103 4 9",{lead:-3}],["Roller Coaster",".666888.2.611822..11..7771.....00..35550043335.44 025134012 524031 15 8 3303 3 5",{lead:5,band:60,turn:2,filling:75}],["Ferris Wheel","..22.aa.8.24.a18344.7183..671933.67.955.60995..00 53102401021 150342 14 1 00020000303 5 3",{lead:-6,band:18}],["Fairy Toadstool","5.22.8854.2.88542266..4.336611173....1700...7700. 140352010 501234 25 6 100103 82 74",{lead:-3,band:12,buried:2,surplus:1,turn:3,filling:45}],["Fiesta Cactus",".00044.5.044..5552211...211.77666..7333.88.333..8 045123001 524310 24 8 0101002 68 2",{lead:3,band:18}],["Pineapple Punch","..5533.222553..111..4.111..400776.400.7699.888669 1254030001 340215 51 5 100000022 30 76",{lead:-1}],["Candy House","966.2.496622.49..2..4003.111003....073.555.77.888 1250430120 541023 12 6 30000303 94 72",{lead:-1,band:60,buried:0,surplus:1,turn:5,wide:!0}],["Mint UFO",".444555.224035.22.03..22003.776669..7.119..88819. 4301250001 253410 34 8 0100002003 86 14",{lead:3}],["Robo Buddy","aa55..3.a.5533177.44411700.8.290068.29..68229.66. 51203401021 432105 20 a 0000002301 64 59",{lead:-5,band:34,buried:1,surplus:1,turn:2,wide:!0}],["Moon Satellite","99..11.9.4.117.44.117.42..375.2233850..3685000668 4021351220 041325 12 1 30300001 85 31",{lead:2,band:44,buried:1}],["Steam Express","...66689111.88999.5557222.3.7.2.33.7.00344..0aaa4 05123410102 412035 42 7 0003011 86 a3",{lead:-5,band:25,buried:1}],["Pixel Rocket","...888..1444...11143322.55332775.99..70069.77.066 0145230120 451203 30 8 0010022 90 17",{lead:3}],["Star Station","888.11.50007115522777.22.44.333.94...6.999..666.. 2541030120 215304 04 0 0102002 95 0",{lead:-3}],["Ruby Pagoda",".5666..5510.0.511000.2..4.8322.4.83.774483.7999.. 0124351000 140532 42 4 003000022 5 89",{lead:4,band:34}],["Sapphire Knight","333....55.6111556611.006..44.022774.822.7..88.77. 321504201 250431 50 5 00301002 82 67",{lead:-4,band:100,buried:1}],["Royal Airship","883...68339966.44496.2220.7..2.077.5..00..555.111 0423150210 034125 30 7 0000230003 54 09",{lead:-1,band:18,buried:2,surplus:1,turn:7,filling:85}],["Dream Unicorn","788....7788.669990.661100.6611..2243..52243335544 4205130002 043215 40 3 30000102 49 52",{lead:2}],["Fire Phoenix","44..77.433372..3330225...0885..00885111....11666. 401235120 241305 10 5 2032 41 37",{lead:3}],["Crystal Castle","88..555381.2..33122...112...777.00.7769900.669444 1042350021 451230 21 1 0002000021 87 92",{lead:2,band:12,buried:0,surplus:1,turn:5,filling:45,wide:!0}],["Toy Stego","...77762111766222100.....00..3.5008.335588444..8. 214350210 125403 12 5 31000002 86 17",{lead:7,band:100,buried:1,turn:7,filling:45}],["Lucky Cat",".33000.553.1..522211.77...4.7888.446.8a.9966.aa99 24051312200 540321 54 6 0000300302 51 2a",{lead:-5,band:60,turn:6,filling:55,wide:!0}],["Royal Crown",".2.....92001..92.0111933447763344.763844..6.88555 3150241021 532104 34 2 0300003003 05 82",{lead:2,band:25,turn:4,filling:85}],["Mecha Dragon","447.6.844766.8.776.88222.000..2....331.155.31115. 013245000 041352 41 7 100300003 45 16",{lead:-3,band:44,buried:1,surplus:1,turn:6}]];function lf(n){return n.split("/").flatMap((e,t)=>[...e].flatMap((i,s)=>i==="#"?[{dr:t,dc:s}]:[]))}const Za=[[],[],["##","#/#"],["###","#/#/#","##/#.","#./##","##/.#",".#/##"],["##/##","#./#./##",".#/.#/##","###/.#.",".##/##.","##./.##","#../###",".#/##/#.","###/..#"],["##/##/#.","#.#/###","###/##.","###/.#./.#.","#../#../###"],["###/###","##/##/##"]].map(n=>n.map(lf));function cf(n,e,t){const[i,s,r,a="",l,o="",c="",h=""]=e.split(" "),d=n<=4?6:7,p=[...s].map((M,u)=>{const f=u.toString(36),v=[...i].flatMap((x,_)=>x===f?[{dr:Math.floor(_/d),dc:_%d}]:[]),y=v[0].dr,S=Math.min(...v.map(x=>x.dc)),b=v.map(x=>({dr:x.dr-y,dc:x.dc-S}));return{id:f,color:t[+M],r:y,c:S,cells:b,ammo:b.length,iceCount:Number(o[u]??0),hasKey:l===f,axisLock:c.includes(f)?"horizontal":h.includes(f)?"vertical":null}}),m=["top","right","bottom","left","right","left"],g=[...r].map((M,u)=>{const f=m[u],v=m.indexOf(f)!==m.slice(0,r.length).lastIndexOf(f);return{id:f+(u>=4?"Lower":""),side:f,color:t[+M],locked:a.includes(M),start:v?u>=4?d-3:0:1,span:v?3:d-2}});return{rows:d,cols:d,blocks:p,gates:g}}function Sa(n,e){return n.reduce((t,i)=>t+ +(i.color===e),0)}function hf(n,e,t,i,s,r){const a=n.filter(S=>S.depthFromSurface),l=n.filter(S=>!S.depthFromSurface),o=t.slice(1,3).sort((S,b)=>Sa(l,S)-Sa(l,b));r.wide&&o.reverse();const c=t.slice(3),h=[...c,...o.slice(0,4-c.length)],d=S=>i.reduce((b,x)=>b+(x.color===S?x.ammo:0),0),p=new Map;n.forEach((S,b)=>{if(!S.depthFromSurface)return;const x=[];for(let _=0;_<5;_++){const E=n[e.neighbors[b*6+_]];!E.depthFromSurface&&h.includes(E.color)&&x.push(E)}p.set(S,x),S.color=t[0]});const m=S=>p.get(S).reduce((b,x)=>b+(x.accent?100:4),0)-S.depthFromSurface+.01*S.gy;a.sort((S,b)=>m(S)-m(b));const g=h.map(S=>t.indexOf(S)>=3?d(S):2),M=g.reduce((S,b)=>S+b,0),u=a.slice(0,Math.max(M,Math.round(a.length*(r.filling??65)/100)));if(u.length<M)throw new Error("Filling too small: "+a.length+" < "+M);if(!s)for(const S of u)for(const b of p.get(S))b.color=t[0];if(!s)for(const S of o){if(!h.includes(S))continue;const b=l.filter(_=>_.color===S).sort((_,E)=>+!!E.accent-+!!_.accent||E.gz-_.gz),x=r.band??(t.length===5?12:12+Math.round(n.length/20));for(const _ of b.slice(x))_.color=t[0]}const f=S=>{const b=Math.atan2(S.gz,S.gx);return r.turn?(b+Math.PI*(1+r.turn/4))%(2*Math.PI):b};u.sort((S,b)=>f(S)-f(b)||S.gy-b.gy);let v=0;u.length-M<2*h.length&&(g[g.length-1]+=u.length-M);const y=u.length-g.reduce((S,b)=>S+b,0);if(h.forEach((S,b)=>{const x=g[b]+Math.floor((y+b)/h.length);for(let _=0;_<x;_++)u[v++].color=S}),s)for(const S of l.filter(b=>b.color===t[0]&&!b.accent&&b.gz<0).slice(0,6))S.color=t[3];return h}function uf(n,e,t,i,s,r){const a=[],l=t.filter(d=>!d.depthFromSurface),o=n<3?3.4:n<=10?4.2:n<=20?4.9:n<=30?5.25:5.8,c=Za.map((d,p)=>(n+p)%(d.length||1));for(const d of i){const p=e.reduce((v,y)=>v+(y.color===d?y.ammo:0),0);let m=Sa(t,d)-p;if(m<0||m===1)throw new Error("Lv "+n+" budget for "+d+": "+m);const g=Sa(l,d),M=Math.max(Math.ceil(m/6),Math.round(m/o)),u=g?Math.max(1,Math.floor((g-p)/o)+(r.surplus??2)):r.buried??2,f=s.includes(d)?Math.min(M,u):0;for(let v=0;v<M;v++){const y=M-1-v,S=Math.max(2,m-6*y,Math.min(6,Math.round(m/(y+1)),m-3*y)),b=Za[S][c[S]++%Za[S].length].map(_=>({..._})),x=v<f?(v+.5)/f-1:(v-f+.5)/(M-f)-(s.includes(d)?0:r.lead/M);a.push({color:d,cells:b,order:x}),m-=S}}const h=Math.max(3,Math.ceil(a.length/8));return a.sort((d,p)=>d.order-p.order).map(({color:d,cells:p},m)=>({color:d,cells:p,id:"q"+m,ammo:p.length,iceCount:0,axisLock:null,hasKey:!1,waveIndex:1+Math.floor(m*h/a.length)}))}function df([n,e,t],i){const s=i+1,r=1+Math.floor(i/10),a=s%10===0?"boss":s%5===4?"hard":s%10===5?"relief":"normal",{theme:l,cells:o,palette:c,bounds3d:h,grid:d,depths:p}=rf(s),m=Math.max(...p),g=o.map((f,v)=>({...f,id:"v"+v,depthFromSurface:p[v],layer:m-p[v]})),M=cf(s,e,c),u=s<=2?[]:hf(g,d,c,M.blocks,a==="relief",t);return{level:s,chapter:r,chapterName:af[r-1],levelTag:a,name:n,sculptureTheme:l,bounds3d:h,fireInterval:Math.max(.022,.044-(o.length-84)/18e3),...M,maxSlots:4,golemVoxels:g,spawnQueue:uf(s,M.blocks,g,c,u,t),tutorialHint:i===0?{blockId:"0",gateId:"top"}:void 0,tools:{undo:3,melt:1,hint:2}}}const Ns=of.map(df);function qn(n){return Ns[Number.isFinite(n)?Math.max(0,Math.min(Ns.length-1,Math.trunc(n)-1)):0]}function Us(n,e){if(e.iceCount>0||e.draining)return[];const{rows:t,cols:i}=n,s=new Uint8Array(t*i);for(const o of n.blocks)if(!(o.id===e.id||o.draining))for(const{dr:c,dc:h}of o.cells)s[(o.r+c)*i+o.c+h]=1;const r=new Uint8Array(t*i),a=[{r:e.r,c:e.c,distance:0}];r[e.r*i+e.c]=1;function l(o,c,h){if(!(o<0||c<0||o>=t||c>=i||r[o*i+c])){r[o*i+c]=1;for(const{dr:d,dc:p}of e.cells){const m=o+d,g=c+p;if(m<0||m>=t||g<0||g>=i||s[m*i+g])return}a.push({r:o,c,previous:h,distance:h.distance+1})}}for(let o=0;o<a.length;o++){const c=a[o];e.axisLock!=="horizontal"&&(l(c.r-1,c.c,c),l(c.r+1,c.c,c)),e.axisLock!=="vertical"&&(l(c.r,c.c-1,c),l(c.r,c.c+1,c))}return a}function Os(n,e,t,i,s){let r=1/0,a=1/0,l=-1/0,o=-1/0;for(const{dr:c,dc:h}of e.cells)r=Math.min(r,t+c),l=Math.max(l,t+c),a=Math.min(a,i+h),o=Math.max(o,i+h);if(r<0||a<0||l>=n.rows||o>=n.cols)return null;for(const c of n.gates){if(c.locked||c.color!==e.color||s!==void 0&&c.id!==s)continue;const{side:h,start:d,span:p}=c;if(h==="top"||h==="bottom"){if((h==="top"?r===0:l===n.rows-1)&&a>=d&&o<d+p)return c}else if((h==="left"?a===0:o===n.cols-1)&&r>=d&&l<d+p)return c}return null}function au(n){const e=[];for(let t=n;t;t=t.previous)e.push({r:t.r,c:t.c});return e.reverse()}function ou(n,e,t,i){const s=Us(n,e).find(r=>r.r===t&&r.c===i);return s?au(s):null}function hr(n,e,t){for(const i of Us(n,e)){const s=Os(n,e,i.r,i.c,t);if(s)return{gateId:s.id,targetR:i.r,targetC:i.c,path:au(i)}}return null}function ff(n,e){const t=new Set(Na(n).map(r=>r.blockId));let i=-1/0,s=null;for(const r of Us(n,e)){if(r.distance<1||r.distance>2)continue;const a={...e,r:r.r,c:r.c},l={...n,blocks:n.blocks.map(c=>c===e?a:c)};let o=-r.distance;for(const c of l.blocks){if(c===a||t.has(c.id))continue;const h=Us(l,c);o+=h.length/(n.rows*n.cols),h.some(d=>Os(l,c,d.r,d.c))&&(o+=n.exposedColorCounts[c.color]?20:10)}o>i&&(i=o,s={r:r.r,c:r.c})}return s}class lu{constructor(e,t){O(this,"lo",0);O(this,"hi",0);O(this,"anchor",0);O(this,"boundsLo",0);O(this,"boundsHi",0);O(this,"exitLo",0);O(this,"exitHi",0);O(this,"lockedLo",0);O(this,"lockedHi",0);O(this,"validLo",0);O(this,"validHi",0);O(this,"target",0);O(this,"distance",0);this.block=t;const{rows:i,cols:s}=e;let r=1,a=1;for(const{dr:h,dc:d}of t.cells)r=Math.max(r,h+1),a=Math.max(a,d+1);const l=s-a+1,o=i-r+1;if(l<1||o<1)return;const c=((1<<l)-1)*16843009;this.boundsLo=c&-1>>>8*Math.max(4-o,0),this.boundsHi=o<=4?0:c&-1>>>8*(8-o);for(const h of e.gates){if(h.color!==t.color)continue;const d=h.side==="top"||h.side==="bottom",p=d?h.side==="top"?0:i-r:h.start,m=d?h.start:h.side==="left"?0:s-a,g=h.span-(d?a:r);let M=p*8+m;for(let u=0;u<=g;u++,M+=d?1:8)M<32?h.locked?this.lockedLo|=1<<M:this.exitLo|=1<<M:h.locked?this.lockedHi|=1<<M:this.exitHi|=1<<M}this.place(t.r*8+t.c)}place(e){this.anchor=e,this.lo=this.hi=0;for(const{dr:t,dc:i}of this.block.cells){const s=e+t*8+i;s<32?this.lo|=1<<s:this.hi|=1<<s}}fit(e,t){let i=this.boundsLo,s=this.boundsHi;for(const{dr:r,dc:a}of this.block.cells){const l=r*8+a;l>=32?i&=~(t>>>l):(i&=~(e>>>l|(l?t<<32-l:0)),s&=~(t>>>l))}this.validLo=i,this.validHi=s}reaches(e,t,i){this.fit(e^this.lo,t^this.hi);const s=this.validLo&(i?this.exitLo|this.lockedLo:this.exitLo),r=this.validHi&(i?this.exitHi|this.lockedHi:this.exitHi);if(!(s|r))return!1;const a=this.block.axisLock!=="horizontal",l=this.block.axisLock!=="vertical";let o=this.anchor<32?1<<this.anchor:0,c=this.anchor<32?0:1<<this.anchor;for(let h=0;;h++){const d=o&s,p=c&r;if(d|p){this.distance=h;const M=d&&p||d&d-1||p&p-1;return this.target=M?-1:d?31-Math.clz32(d):63-Math.clz32(p),!0}let m=o,g=c;if(l&&(m|=(o&2139062143)<<1|o>>>1&2139062143,g|=(c&2139062143)<<1|c>>>1&2139062143),a&&(m|=o<<8|o>>>8|c<<24,g|=c<<8|c>>>8|o>>>24),m&=this.validLo,g&=this.validHi,m===o&&g===c)return!1;o=m,c=g}}}function cu(n){if(n.rows>8||n.cols>8)throw new RangeError("Board exceeds 8×8");const e=[];let t=0,i=0;for(const s of n.blocks){const r=new lu(n,s);e.push(r),s.draining||(t|=r.lo,i|=r.hi)}return{routes:e,lo:t,hi:i}}function pf(n){const{routes:e,lo:t,hi:i}=cu(n);return e.filter(s=>!s.block.draining&&!s.block.iceCount&&s.reaches(t,i,!1))}function Na(n){const e=[];for(const t of pf(n)){const i=t.block,s=t.target>>>3,r=t.target&7,a=t.target<0?hr(n,i):{targetR:s,targetC:r,gateId:Os(n,i,s,r).id};e.push({blockId:i.id,gateId:a.gateId,distance:t.distance,targetR:a.targetR,targetC:a.targetC})}return e}function mf(n,e,t){let i=!1,s=0,r=-1;for(;s<n.length&&s>r;){r=s;for(const a of n)!(a.lo&e|a.hi&t)||a.block.draining||a.block.iceCount>s||a.reaches(e,t,i)&&(e^=a.lo,t^=a.hi,a.block.hasKey&&(i=!0),s++)}return s===n.length}function gf(n,e){const{rows:t,cols:i,spawnQueue:s}=n,{routes:r,lo:a,hi:l}=cu(n),o=c=>(c<32?a:l)>>>c&1;for(let c=0;c<Math.min(s.length,3);c++){const h={...s[c],r:0,c:0},d=new lu(n,h);d.fit(a,l);const p=[];for(let g=0;g<2;g++)for(let M=g?d.validHi:d.validLo;M;M&=M-1){const u=g*32+31-Math.clz32(M&-M);let f=0;for(const{dr:v,dc:y}of h.cells){const S=(u>>>3)+v,b=(u&7)+y,x=S*8+b,_=e.side==="top"?S:e.side==="bottom"?t-1-S:e.side==="left"?b:i-1-b;f+=_+(b?o(x-1):1)+(b<i-1?o(x+1):1)+(S?o(x-8):1)+(S<t-1?o(x+8):1)}p.push({anchor:u,score:f})}p.sort((g,M)=>M.score-g.score),r.push(d);let m=-1;for(const{anchor:g}of p){d.place(g);const M=a|d.lo,u=l|d.hi;let f=0;for(const v of r)if(!v.block.iceCount&&v.reaches(M,u,!1)&&++f===2)break;if(!(!f||f===1&&m>=0||!mf(r,M,u))&&(m=g,f>1))break}if(m>=0)return h.r=m>>>3,h.c=m&7,{index:c,block:h};r.pop()}return null}const Qa=.32,Uc=.085,_f={top:{dr:-1,dc:0},bottom:{dr:1,dc:0},left:{dr:0,dc:-1},right:{dr:0,dc:1}},_i=1e-9,vf=3.5,Ul=["red","green","blue","amber","purple","cocoa"];function Er(n,e){const t=n.cannons.findIndex(i=>i?.color===e);return t>=0?t:n.cannons.indexOf(null)}function Rs(n){return n.reduce((e,t)=>e+t.cells.length,0)}function ur(n){return{...n,cells:n.cells.map(e=>({...e}))}}function dr(){return{red:0,green:0,blue:0,amber:0,purple:0,cocoa:0}}function Mf(n){const e=Ul.filter(o=>n.exposedColorCounts[o]>0).sort((o,c)=>n.exposedColorCounts[c]-n.exposedColorCounts[o]),t=Na(n),i=new Set(t.map(o=>n.blocks.find(c=>c.id===o.blockId).color)),s=e.find(o=>i.has(o))??e.find(o=>n.blocks.some(c=>c.color===o))??e[0],r=n.cannons.find(o=>o&&!n.exposedColorCounts[o.color])?.color;if(!s||!r)return"CHECK EXPOSED 3D COLORS FIRST!";const a=s.toUpperCase();if(!n.gates.some(o=>o.color===s&&!o.locked)&&n.blocks.some(o=>o.hasKey))return`USE KEY TO UNLOCK ${a} GATE!`;const l=n.blocks.filter(o=>o.color===s);return l.length&&l.every(o=>o.iceCount)?`THAW ICE FOR ${a} FIRST!`:`CLEAR ${a} FIRST. ${r.toUpperCase()} IS BURIED!`}const Ka=Math.PI*2;function Sf(n){const e=n%Ka;return e<0?(e+Ka)%Ka:e||0}function hu(n,e=!1,t=!1){return{...n,blocks:e?n.blocks.map(ur):n.blocks.map(i=>({...i})),spawnQueue:e?n.spawnQueue.map(ur):n.spawnQueue.slice(),gates:n.gates.map(i=>({...i})),cannons:n.cannons.map(i=>i&&{...i}),golemVoxels:t?n.golemVoxels.slice():n.golemVoxels.map(i=>({...i})),bounds3d:{...n.bounds3d},exposedColorCounts:{...n.exposedColorCounts},frontFacingColorCounts:{...n.frontFacingColorCounts},tools:{...n.tools},hintMove:n.hintMove&&{...n.hintMove}}}class vr{constructor(e,t,i){O(this,"state");O(this,"grid");O(this,"masks");O(this,"occluded");O(this,"facing");O(this,"shattered");O(this,"exposedIndices");O(this,"warned",!1);this.events=t,this.state=e;const s=e.golemVoxels;if(this.facing=new Uint8Array(s.length),i){this.grid=i.grid,this.shattered=i.shattered,this.warned=i.warned,this.masks=i.masks.slice(),this.occluded=new Set(i.occluded);const{red:r,green:a,blue:l,amber:o,purple:c,cocoa:h}=i.exposedIndices;this.exposedIndices={red:r.slice(),green:a.slice(),blue:l.slice(),amber:o.slice(),purple:c.slice(),cocoa:h.slice()},this.facing.set(i.facing);return}this.grid=new Nl(s,e.bounds3d),this.shattered=s.map(r=>({...r,alive:!1,hp:0})),this.masks=new Uint8Array(s.length),this.occluded=new Set,this.exposedIndices={red:[],blue:[],green:[],amber:[],purple:[],cocoa:[]},e.exposedColorCounts=dr();for(let r=0;r<s.length;r++){if(!s[r].alive)continue;let a=ru;for(let l=0;l<5;l++)s[this.grid.neighbors[r*6+l]]?.alive&&(a&=~(1<<l));this.masks[r]=a,a&&this.expose(r)}this.refreshFacing()}static start(e,t,i){const{level:s,name:r,rows:a,cols:l,maxSlots:o,blocks:c,spawnQueue:h,gates:d,golemVoxels:p,tools:m}=e;return new vr({sculptureTheme:e.sculptureTheme,bounds3d:{...e.bounds3d},fireInterval:e.fireInterval,turntableAngle:0,autoRotate:!0,autoRotateSpeed:Math.PI/9,autoRotateResumeIn:0,frontFacingColorCounts:dr(),needsRotate:!1,chapter:e.chapter,chapterName:e.chapterName,levelTag:e.levelTag,failTip:null,level:s,maxLevels:t,levelName:r,status:"playing",score:0,moves:0,combo:0,elapsedSec:0,rows:a,cols:l,maxSlots:o,initialBlockCount:c.length,hintsUsed:0,undosUsed:0,meltsUsed:0,maxCombo:0,idleSinceHitSec:0,efficiencyBonus:0,starsEarned:0,blocks:c.map(ur),spawnQueue:h.map(ur),initialTotalCells:Rs(c)+Rs(h),totalSpawnedCount:0,gates:d.map(g=>({...g})),cannons:Array(o).fill(null),golemVoxels:p.map(g=>({...g,alive:!0,hp:1})),totalVoxels:p.length,remainingVoxels:p.length,exposedColorCounts:dr(),tools:{...m},hintMove:null,tutorialActive:!!e.tutorialHint,canUndo:!1},i)}fork(e){return new vr(hu(this.state,!1,!0),e,this)}exposureOrderKey(){return[...Ul.map(e=>this.exposedIndices[e]),[...this.occluded]].join("/")}expose(e){const t=this.state.golemVoxels;if(!this.grid.hasOpening(t[e],this.masks[e],t)){this.occluded.add(e);return}this.occluded.delete(e);const i=t[e].color;this.exposedIndices[i].push(e),this.state.exposedColorCounts[i]++}exposed(){return this.state.golemVoxels.filter((e,t)=>this.masks[t]&&!this.occluded.has(t))}getTargetableVoxels(e,t){if(!Number.isFinite(e))return[];const i=Ya(e),s=this.state.golemVoxels;return s.filter((r,a)=>this.masks[a]&&!this.occluded.has(a)&&(!t||t===r.color)&&this.grid.isFrontFacing(r,this.masks[a],i,s))}setTurntableAngle(e,t=0){if(!Number.isFinite(e))return;const i=this.state;i.turntableAngle=Sf(e),Number.isFinite(t)&&(i.autoRotateResumeIn=Math.max(i.autoRotateResumeIn,t)),this.refreshFacing()}refreshFacing(){const e=this.state,t=e.golemVoxels,i=Ya(e.turntableAngle),s=e.frontFacingColorCounts;s.red=s.green=s.blue=s.amber=s.purple=s.cocoa=0;for(let r=0;r<t.length;r++){const a=this.masks[r],l=a&&!this.occluded.has(r)&&this.grid.isFrontFacing(t[r],a,i,t);this.facing[r]=l?1:0,l&&s[t[r].color]++}e.needsRotate=!1;for(const r of e.cannons)!r||r.state==="charging"||(r.state=s[r.color]?"firing":"waiting",r.state==="waiting"&&e.exposedColorCounts[r.color]&&(e.needsRotate=!0))}move({blockId:e,targetR:t,targetC:i,gateId:s,path:r,viaDrag:a,distance:l}){const o=this.state,c=o.blocks.findIndex(y=>y.id===e),h=o.blocks[c],{color:d,r:p,c:m,ammo:g}=h,M=s?Er(o,d):-1;if(s&&M<0)throw new Error("Cannot load a full rail");(this.events||l===void 0)&&(r??(r=ou(o,h,t,i)),l=Math.max(0,r.length-1));const u=a&&l===0?0:Math.min(.29,Math.max(.15,l*.048));if(o.moves++,o.tutorialActive=!1,o.hintMove=null,(p!==t||m!==i)&&(this.events&&r&&this.events.push({type:"block_moved",blockId:e,fromR:p,fromC:m,toR:t,toC:i,path:r,slideSec:u}),h.r=t,h.c=i),!s)return;const f=o.cannons[M],v=o.gates.find(y=>y.id===s);if(o.blocks.splice(c,1),f?(f.ammo+=g,f.maxAmmo+=g):o.cannons[M]={id:"cannon-"+e,slotIndex:M,color:d,ammo:g,maxAmmo:g,fireCooldown:0,state:"charging",chargeProgress:0,sourceGateId:s,lastTargetVoxelId:null,chargeDuration:Math.max(Qa,u+Uc)},this.events&&r){const y=v.side;this.events.push({type:"sand_drain",merged:!!f,blockId:e,gateId:s,color:d,slotIndex:M,cells:h.cells.map(({dr:S,dc:b})=>({r:t+S,c:i+b})),cellsLocal:h.cells.map(S=>({...S})),ammo:g,hasKey:h.hasKey,axisLock:h.axisLock,path:r,exitSide:y,exitVector:{..._f[y]},slideSec:u,suctionSec:Uc})}for(const y of o.blocks)y.iceCount<=0||(y.iceCount--,this.events?.push({type:"ice_melt",blockId:y.id,remainingIce:y.iceCount}));if(h.hasKey)for(const y of o.gates)y.locked&&(y.locked=!1,this.events?.push({type:"gate_unlock",gateId:y.id}));this.replenish(v)}replenish(e){const t=this.state;let i=Rs(t.blocks);for(let s=0;s<3&&t.spawnQueue.length&&i<t.rows*t.cols*.78;s++){const r=gf(t,e);if(!r)break;const{index:a,block:l}=r;if(t.spawnQueue.splice(a,1),t.blocks.push(l),t.totalSpawnedCount++,i+=l.cells.length,this.events){const{id:o,color:c,r:h,c:d,cells:p,ammo:m,hasKey:g,iceCount:M,axisLock:u}=ur(l);this.events.push({type:"block_spawned",blockId:o,color:c,r:h,c:d,cells:p,ammo:m,hasKey:g,iceCount:M,axisLock:u,queueRemainingBlocks:t.spawnQueue.length,queueRemainingCells:Rs(t.spawnQueue)})}}}aim(e,t){const i=this.state,s=Ya(i.turntableAngle),r=(e.slotIndex-(i.maxSlots-1)/2)*2;let a=-1,l=-1/0,o=1/0,c=-1/0;for(let h=0;h<t.length;h++){const d=t[h];if(!this.facing[d])continue;const p=i.golemVoxels[d],m=p.gx-this.grid.cx,g=p.gz-this.grid.cz,M=m*s.x+g*s.z,u=Math.abs(m*s.z-g*s.x-r);(M>l+_i||Math.abs(M-l)<=_i&&(u<o-_i||Math.abs(u-o)<=_i&&p.gy>c))&&(a=h,l=M,o=u,c=p.gy)}return a}shoot(e,t){const i=this.state,{color:s,slotIndex:r}=e,a=i.golemVoxels,l=this.exposedIndices[s],o=t?l.length-1:this.aim(e,l),c=l[o];l[o]=l[l.length-1],l.pop();const h=a[c];a[c]=this.shattered[c],this.masks[c]=0,i.remainingVoxels--,i.exposedColorCounts[s]--;for(let p=0;p<6;p++){if(p===4)continue;const m=this.grid.neighbors[c*6+p];if(m<0||!a[m].alive)continue;const g=!this.masks[m];this.masks[m]|=1<<(p^1),g&&this.expose(m)}for(const p of this.occluded){const m=a[p];(m.gy===h.gy||m.gx===h.gx&&m.gz===h.gz)&&this.expose(p)}e.lastTargetVoxelId=h.id,e.fireCooldown=i.fireInterval,i.idleSinceHitSec=0,i.maxCombo=Math.max(i.maxCombo,++i.combo);const d=10+Math.min(20,i.combo);if(i.score+=d,this.events){const{id:p,gx:m,gy:g,gz:M}=h;this.events.push({type:"cannon_fire",slotIndex:r,color:s,voxelId:p,gx:m,gy:g,gz:M,combo:i.combo},{type:"voxel_shatter",voxelId:p,color:s,gx:m,gy:g,gz:M,damagePopup:d})}--e.ammo===0&&(i.cannons[r]=null,this.events?.push({type:"cannon_empty",slotIndex:r,color:s})),t||this.refreshFacing()}win(){const e=this.state,t=e.initialBlockCount+e.totalSpawnedCount+2,i=e.hintsUsed+e.undosUsed;e.status="won",e.starsEarned=i===0&&e.moves<=t?3:i<=1||e.moves<=t+2?2:1,e.efficiencyBonus=(e.hintsUsed?0:150)+(e.undosUsed?0:100)+50*Math.max(0,t-e.moves),e.score+=e.efficiencyBonus,this.events?.push({type:"level_won",level:e.level,score:e.score})}advance(e){this.step(e),e===void 0&&this.refreshFacing()}settleForSearch(){this.step()}step(e){const t=this.state,i=e===void 0,s=i?t.exposedColorCounts:t.frontFacingColorCounts;let r=e??1/0;for(;t.status==="playing";){for(const h of t.cannons)h?.state==="charging"&&h.chargeProgress>=1-_i&&(h.chargeProgress=1,h.state="waiting",this.events?.push({type:"cannon_charged",slotIndex:h.slotIndex,color:h.color}));let a=!1;for(const h of t.cannons)!h||h.state==="charging"||s[h.color]&&h.fireCooldown<=_i&&(this.shoot(h,i),a=!0);if(!t.remainingVoxels){this.win();break}if(a)continue;let l=1/0,o=0;t.needsRotate=!1;for(const h of t.cannons)h&&(h.state==="charging"?l=Math.min(l,(1-h.chargeProgress)*(h.chargeDuration??Qa)):s[h.color]?(h.state="firing",l=Math.min(l,h.fireCooldown)):(h.state="waiting",t.exposedColorCounts[h.color]?t.needsRotate=!0:o++));if(o===t.maxSlots){t.status="lost",t.failTip=Mf(t),this.events?.push({type:"level_lost",level:t.level});break}if(o===t.maxSlots-1&&!this.warned&&this.events?.push({type:"slot_jam_warn",occupiedSlots:o}),this.warned=o===t.maxSlots-1,r<=_i||i&&l===1/0)break;let c=Math.min(l,r);i||(t.autoRotateResumeIn>0?(c=Math.min(c,t.autoRotateResumeIn),t.autoRotateResumeIn-=c):t.autoRotate&&(t.needsRotate&&(c=Math.min(c,1/120)),this.setTurntableAngle(t.turntableAngle+t.autoRotateSpeed*c)),t.elapsedSec+=c,l===1/0&&(t.idleSinceHitSec+=c,t.idleSinceHitSec>vf+_i&&(t.combo=0)));for(const h of t.cannons)h?.state==="charging"?h.chargeProgress+=c/(h.chargeDuration??Qa):h&&(h.fireCooldown=Math.max(0,h.fireCooldown-c));r-=c}}}function xf(n,e){const t=[];for(const i of n.blocks)if(i.id!==e)for(const s of Us(n,i))!s.distance||Os(n,i,s.r,s.c)||t.push({blockId:i.id,gateId:"",targetR:s.r,targetC:s.c,distance:s.distance});return t.sort((i,s)=>i.distance-s.distance)}function Bo(n,e){const t=n.blocks.find(r=>r.id===e.blockId),i=n.exposedColorCounts[t.color],s=n.cannons.some(r=>r?.color===t.color);return(i>=t.ammo?100:i?50:0)+(s?30:0)+(t.hasKey?20:0)+Math.min(15,i)-e.distance}function yf(n,e,t){const i=o=>o.blocks.map(c=>c.r*o.cols+c.c).join(","),s=new Set([i(n)]);let r=[{board:n}],a,l=-1;for(let o=1;o<=3&&r.length;o++){const c=[];let h,d=-1/0;for(const{board:p,first:m,moved:g}of r){const M=xf(p,g);o===2&&M.length>l&&(l=M.length,a=m);for(const u of M){if(!m&&t&&u.blockId===t.blockId&&u.targetR===t.fromR&&u.targetC===t.fromC)continue;const f=p.blocks.map(S=>S.id===u.blockId?{...S,r:u.targetR,c:u.targetC}:S),v={...p,blocks:f},y=i(v);if(!s.has(y)){s.add(y);for(const S of Na(v)){if(!e(S))continue;const b=Bo(v,S);b>d&&(d=b,h=m??u)}if(s.size>=512)return h??a;!h&&o<3&&c.push({board:v,first:m??u,moved:u.blockId})}}}if(h)return h;r=c}return a}function bf(n,e){if(n.status!=="playing")return null;const t=!n.cannons.includes(null),i=n.cannons.filter(M=>M&&!n.exposedColorCounts[M.color]).length,s=!t&&i===n.maxSlots-1,r=t||s?new Set(n.blocks.filter(M=>!M.iceCount&&!M.draining&&n.gates.some(u=>!u.locked&&u.color===M.color)&&(n.cannons.some(u=>u?.color===M.color)||s&&n.exposedColorCounts[M.color]>=M.ammo)).map(M=>M.id)):void 0;if(r?.size===0)return null;const a=M=>!r||r.has(M.blockId),l=Na(n).filter(a).sort((M,u)=>Bo(n,u)-Bo(n,M)),o=n.tutorialActive&&qn(n.level).tutorialHint,h=o&&l.find(M=>M.blockId===o.blockId&&M.gateId===o.gateId)||l[0]||yf(n,a,e);if(!h)return null;const{blockId:d,gateId:p,targetR:m,targetC:g}=h;return{blockId:d,gateId:p,targetR:m,targetC:g}}function Ol(n,e){return e&&n.cannons.some(t=>t?.color===e)?!1:!n.cannons.includes(null)&&(n.needsRotate||n.cannons.some(t=>t&&t.state!=="waiting"))}function Bl(n){if(!n.tools.melt||n.status!=="playing")return null;const e=n.gates.find(i=>i.locked);if(e)return{gateId:e.id};let t;for(const i of n.blocks)i.iceCount>(t?.iceCount??0)&&(t=i);return t?{blockId:t.id}:null}function Ef(n){if(n.state.cannons.includes(null))return!1;const e=n.fork(),t=e.state,i=t.autoRotate?t.autoRotateResumeIn+2*Math.PI/t.autoRotateSpeed:0;let s=0;for(;t.status==="playing"&&!t.cannons.includes(null);){const r=t.remainingVoxels;if(e.advance(.5),s=t.remainingVoxels===r?s+.5:0,s>=i+.5)break}return t.status==="lost"}function Af(n,e){return n.remainingVoxels===e.remainingVoxels&&n.cannons.every((t,i)=>{const s=e.cannons[i];return t&&s&&t.ammo===s.ammo&&t.fireCooldown===s.fireCooldown&&t.chargeProgress===s.chargeProgress})}class Tf{constructor(e=1,t=Ns.length){O(this,"engine");O(this,"lastSlide");O(this,"history",[]);O(this,"events",[]);const i=qn(t).level;this.engine=vr.start(qn(Math.min(e,i)),i,this.events)}getState(){return hu(this.engine.state,!0)}reset(e=this.engine.state.level){const{maxLevels:t}=this.engine.state;this.history.length=this.events.length=0,this.lastSlide=void 0,this.engine=vr.start(qn(Math.min(e,t)),t,this.events)}tick(e){Number.isFinite(e)&&e>0&&this.engine.advance(e)}flushAnimations(){this.engine.advance()}drainEvents(){return this.events.splice(0)}getExposedVoxels(){return this.engine.exposed().map(e=>({...e}))}getExposedColors(){return{...this.engine.state.exposedColorCounts}}getTurntableAngle(){return this.engine.state.turntableAngle}setTurntableAngle(e,t=0){this.engine.setTurntableAngle(e,t)}rotateTurntableBy(e){this.setTurntableAngle(this.getTurntableAngle()+e,1.8)}setAutoRotate(e){this.engine.state.autoRotate=e}getTargetableVoxels(e=this.getTurntableAngle(),t){return this.engine.getTargetableVoxels(e,t).map(i=>({...i}))}getWaveQueueState(){const{blocks:e,spawnQueue:t,initialTotalCells:i,totalSpawnedCount:s,cannons:r,golemVoxels:a}=this.engine.state,l=dr();let o=!0;for(const c of[...e,...t])c.ammo!==c.cells.length&&(o=!1),l[c.color]+=c.cells.length;for(const c of r)c&&(l[c.color]+=c.ammo);for(const c of a)c.alive&&l[c.color]--;return{initialTotalCells:i,totalSpawnedCount:s,queueRemainingBlocks:t.length,queueRemainingCells:Rs(t),onBoardBlocks:e.length,onBoardCells:Rs(e),nextPreview:t.slice(0,3).map(({id:c,color:h,cells:d,ammo:p,hasKey:m,iceCount:g,axisLock:M})=>({id:c,color:h,cells:d.map(u=>({...u})),ammo:p,hasKey:m,iceCount:g,axisLock:M})),exact1to1Verified:o&&Ul.every(c=>l[c]===0)}}get3DVoxelStats(){const e=this.engine.state;return{total:e.totalVoxels,remaining:e.remainingVoxels,exposedByColor:{...e.exposedColorCounts},frontFacingByColor:{...e.frontFacingColorCounts},turntableAngle:e.turntableAngle,autoRotate:e.autoRotate,needsRotate:e.needsRotate}}getReachablePositions(e){const t=this.engine.state,i=t.blocks.find(s=>s.id===e);return i?Us(t,i).map(({r:s,c:r})=>({r:s,c:r})):[]}canSlideTo(e,t,i){return this.getReachablePositions(e).some(s=>s.r===t&&s.c===i)}findMatchingGateAt(e,t,i){const s=Os(this.engine.state,e,t,i);return s&&{...s}}findDrainPath(e,t){const i=this.engine.state,s=i.blocks.find(r=>r.id===e);return s?hr(i,s,t):null}snapshot(){const e=this.engine.state;if(!e.tools.undo)return;this.history.push({engine:this.engine.fork(this.events),lastSlide:this.lastSlide});const t=this.history.length-e.tools.undo;t>0&&(this.history[t].engine.state.cannons.includes(null)?this.history.splice(0,t):Af(this.history[t-1].engine.state,e)&&this.history.splice(t-1,1)),e.canUndo=!0}undo(){const{status:e,tools:t,hintsUsed:i,undosUsed:s,autoRotate:r,turntableAngle:a,autoRotateResumeIn:l}=this.engine.state;if(!t.undo||!this.history.length)return!1;do{const{engine:c,lastSlide:h}=this.history.pop();this.engine=c,this.lastSlide=h,c.state.autoRotate=r,c.state.autoRotateResumeIn=l,c.setTurntableAngle(a)}while(e==="lost"&&this.history.length&&Ef(this.engine));const o=this.engine.state;return o.tools={...t,undo:t.undo-1,melt:o.tools.melt},o.hintsUsed=i,o.undosUsed=s+1,o.canUndo=o.tools.undo>0&&this.history.length>0,this.events.length=0,!0}melt(){const e=this.engine.state,t=Bl(e);if(!t)return!1;if(this.snapshot(),"gateId"in t){const i=e.gates.find(s=>s.id===t.gateId);i.locked=!1,this.events.push({type:"gate_unlock",gateId:i.id})}else{const i=e.blocks.find(s=>s.id===t.blockId);i.iceCount=0,this.events.push({type:"ice_melt",blockId:i.id,remainingIce:0})}return e.tools.melt--,e.meltsUsed++,e.hintMove=null,!0}resolveMove(e){const t=this.engine.state,[i,s,r,a,l]=e.split(":");if(l!==void 0)return null;const o=t.blocks.find(m=>m.id===s);if(!o||o.draining||o.iceCount>0)return null;const c=Er(t,o.color)>=0;let h;if(i==="slide"&&/^\d+$/.test(r)&&/^\d+$/.test(a))h={r:Number(r),c:Number(a)};else if(i==="drain"&&r&&(a===void 0||a==="drag")&&c){const m=hr(t,o,r);return m&&{blockId:s,...m,viaDrag:a==="drag"}}else if(i==="tap_block"&&r===void 0){const m=hr(t,o);if(m&&c)return{blockId:s,...m};if(m||(h=ff(t,o),!h))return null}else return null;const d=ou(t,o,h.r,h.c);if(!d)return null;const p=c?Os(t,o,h.r,h.c)?.id??"":"";return!p&&h.r===o.r&&h.c===o.c?null:{blockId:s,gateId:p,targetR:h.r,targetC:h.c,path:d}}applyAction(e){const t=this.engine.state,i=r=>{const{combo:a,status:l}=this.engine.state;return{accepted:r,clearedCount:0,combo:a,status:l}};if(e==="ui:retry")return this.reset(),i(!0);if(e==="ui:next"&&t.level<t.maxLevels)return this.reset(t.level+1),i(!0);if(e==="tool:undo")return i(this.undo());if(t.status!=="playing")return i(!1);if(e==="ui:autorotate")return this.setAutoRotate(!t.autoRotate),i(!0);if(e==="tool:melt")return i(this.melt());if(e==="tool:hint"){if(t.hintMove)return i(!0);if(!t.tools.hint)return i(!1);const r=bf(t,this.lastSlide);return r?(t.hintMove=r,t.tools.hint--,t.hintsUsed++,i(!0)):i(!1)}const s=this.resolveMove(e);if(!s)return i(!1);if(this.snapshot(),this.lastSlide=void 0,!s.gateId){const r=t.blocks.find(a=>a.id===s.blockId);this.lastSlide={blockId:r.id,fromR:r.r,fromC:r.c}}return this.engine.move(s),i(!0)}}function wf(n,e){const t=n.getState(),i=e.getControls();if(e.rulesOpen)return i;if(e.selecting)return i.filter(c=>c.id.startsWith("level:"));if(t.status!=="playing"){const c=t.level===t.maxLevels||e.justCompletedAll,h=t.status==="lost"?"ui:retry":c?"ui:levels":"ui:next";return i.filter(d=>d.id==="ui:skip"||d.id===h)}const s=[],r=[],a=[],l=[];for(const c of t.blocks){if(c.iceCount||c.draining||!e.isBlockInteractable(c.id))continue;const h=n.findDrainPath(c.id);if(h&&Er(t,c.color)>=0)(t.frontFacingColorCounts[c.color]?s:t.exposedColorCounts[c.color]?r:a).push(e.blockTarget(c));else{if(h&&Ol(t,c.color))continue;n.getReachablePositions(c.id).length>1&&l.push(e.blockTarget(c))}}const o=[...s,...r,...a,...l];return o.length?o:t.blocks.length?i.filter(c=>c.id==="tool:undo"&&t.canUndo||c.id==="tool:melt"&&t.tools.melt>0&&(t.gates.some(h=>h.locked)||t.blocks.some(h=>h.iceCount))):i.filter(c=>c.id==="ui:fast")}function Rf(n,e,t,i,s){const r=a=>{const{left:l,top:o}=t.getBoundingClientRect();return a.map(c=>({...c,x:c.x+l,y:c.y+o}))};window.__GAME_DEBUG__={...s,version:"1.0",isRulesOpen:()=>e.rulesOpen,getLayoutMetrics:()=>e.getLayoutMetrics(),getSlideAnimTelemetry:()=>e.getSlideAnimTelemetry(),getWaveQueueState:()=>n.getWaveQueueState(),getState:()=>n.getState(),getInteractiveTargets:()=>r(wf(n,e)),getControls:()=>r(e.getControls()),loadLevel:i,resetLevel:()=>i(n.getState().level),getTurntableAngle:()=>n.getTurntableAngle(),get3DVoxelStats:()=>n.get3DVoxelStats(),getStageRect:()=>{const{left:a,top:l}=t.getBoundingClientRect(),{x:o,y:c,w:h,h:d}=e.stageRect;return{x:o+a,y:c+l,w:h,h:d}}}}const or=720,uu=["#F3D3A6","#E0B078","#C48A52","#8E5A31"],Pi={background:["#FFF8EC","#FFF1D9","#FFE3BE"],ink:"#4A2C2A",inkSoft:"#7A503C",wood:uu,tile:"#FFF6E6",tileAlt:"#F7E7CE",bevel:"#DFC19A",card:"#FFFDF7",border:"#D7A46E"},Ke={red:{main:"#FF4D6D",light:"#FF9AB0",dark:"#D9264B",deep:"#881337",glow:"rgba(255, 77, 109, 0.55)",rune:"diamond"},green:{main:"#22C55E",light:"#86EFAC",dark:"#15803D",deep:"#14532D",glow:"rgba(34, 197, 94, 0.55)",rune:"leaf"},blue:{main:"#3B82F6",light:"#93C5FD",dark:"#1D4ED8",deep:"#1E3A8A",glow:"rgba(59, 130, 246, 0.55)",rune:"droplet"},amber:{main:"#F59E0B",light:"#FDE68A",dark:"#D97706",deep:"#92400E",glow:"rgba(245, 158, 11, 0.55)",rune:"star"},purple:{main:"#9B5DE5",light:"#D8B4FE",dark:"#7C3AED",deep:"#4C1D95",glow:"rgba(155, 93, 229, 0.58)",rune:"grape"},cocoa:{main:"#5E3828",light:"#B07D62",dark:"#3D2217",deep:"#23110B",glow:"rgba(138, 86, 58, 0.56)",rune:"cocoa"}},fi=Object.keys(Ke),Ws=Math.PI*2,[xa,Oc,kl,Ji]=uu,{ink:He,inkSoft:zl}=Pi,Mt="#FFFFFF",fr=n=>Math.max(0,Math.min(n,1));function li(n,e,t,i,s,r){n.beginPath(),n.roundRect(e,t,i,s,Math.max(0,Math.min(r,i/2,s/2)))}function an(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Xs(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&an(n,t,i)}function Ft(n,e,t,i,s,r,a,l,o=1){li(n,e,t,i,s,r),Xs(n,a,l,o)}function dt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Ws),Xs(n,s,r,a)}function Le(n,e,t,i,s,r,a,l){const o=n.createLinearGradient(e,t,i,s);return o.addColorStop(0,r),l&&o.addColorStop(.52,a),o.addColorStop(1,l??a),o}function $e(n,e,t,i,s,r,a,l=1,o=0){n.beginPath(),n.ellipse(e,t,i,s,o,0,Ws),Xs(n,r,a,l)}const Bc=new Map;function du(n){let e=Bc.get(n);return e||(e=new Path2D(n),Bc.set(n,e)),e}function ie(n,e,t,i,s=1){const r=du(e);t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function sn(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),ie(n,"M0 -1 Q.09 -.06 .85 0 Q.09 .06 0 1 Q-.09 .06 -.85 0 Q-.09 -.06 0 -1Z",Mt),n.restore()}const Di={0:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],1:[[1,3,4,0,4,12],[1,12,7,12]],2:[[0,2,2,0,6,0,8,2,8,4,0,11,0,12,8,12]],3:[[0,1,2,0,6,0,8,2,8,4,6,6,3,6],[6,6,8,8,8,10,6,12,2,12,0,11]],4:[[6,12,6,0,0,8,8,8]],5:[[8,0,1,0,0,6,3,5,6,5,8,7,8,10,6,12,2,12,0,11]],6:[[7,0,4,0,0,5,0,10,2,12,6,12,8,10,8,7,6,5,3,5,0,7]],7:[[0,0,8,0,3,12]],8:[[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],9:[[1,12,4,12,8,7,8,2,6,0,2,0,0,2,0,5,2,7,5,7,8,5]],"+":[[0,6,8,6],[4,2,4,10]],"=":[[0,3.5,8,3.5],[0,8.5,8,8.5]],"&":[[8,12,1,4,1,2,3,0,5,0,7,2,7,3,0,9,0,10,2,12,4,12,8,7]],"%":[[0,12,8,0],[0,1,.35,1.5],[7.65,10.5,8,11]],"°":[[3,0,5,0,6,1,6,3,5,4,3,4,2,3,2,1,3,0]],"±":[[0,4,8,4],[4,0,4,8],[0,12,8,12]],"?":[[0,2,2,0,6,0,8,2,8,4,4,7,4,8],[4,11.5,4,12]],A:[[0,12,0,5,3,0,5,0,8,5,8,12],[0,7,8,7]],B:[[0,0,6,0,8,2,8,4,6,6,0,6],[6,6,8,8,8,10,6,12,0,12,0,0]],C:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10]],D:[[0,0,5,0,8,3,8,9,5,12,0,12,0,0]],E:[[8,0,0,0,0,12,8,12],[0,6,6,6]],F:[[8,0,0,0,0,12],[0,6,6,6]],G:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10,8,7,5,7]],H:[[0,0,0,12],[0,6,8,6],[8,0,8,12]],I:[[1,0,7,0],[4,0,4,12],[1,12,7,12]],J:[[2,0,8,0,8,10,6,12,2,12,0,10]],K:[[0,0,0,12],[8,0,0,7],[3,5,8,12]],L:[[0,0,0,12,8,12]],M:[[0,12,0,0,4,7,8,0,8,12]],N:[[0,12,0,0,8,12,8,0]],P:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7]],Q:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0],[5,9,8,12]],R:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7],[4,7,8,12]],S:[[8,1,6,0,2,0,0,2,0,4,2,6,6,6,8,8,8,10,6,12,2,12,0,11]],T:[[0,0,8,0],[4,0,4,12]],U:[[0,0,0,10,2,12,6,12,8,10,8,0]],V:[[0,0,0,4,4,12,8,4,8,0]],W:[[0,0,0,12,4,6,8,12,8,0]],X:[[0,0,8,12],[8,0,0,12]],Y:[[0,0,4,6,8,0],[4,6,4,12]],Z:[[0,0,8,0,0,12,8,12]]," ":[],"-":[[1.5,6,6.5,6]],"—":[[0,6,8,6]],"(":[[6,0,3,3,3,9,6,12]],")":[[2,0,5,3,5,9,2,12]],",":[[4,10,3,12]],"'":[[4,0,4,3]],"·":[[4,6,4,6.5]],".":[[4,11,4,12]],":":[[4,3,4,4],[4,9,4,10]],"/":[[0,12,8,0]],"!":[[4,0,4,7],[4,11,4,12]]};Di.O=Di[0];Di["×"]=Di.X;for(const n of Object.keys(Di))Di[n.toLowerCase()]=Di[n];function Kt(n,e,t,i,s,r,a,l=1/0){if(!e||s<=0||l<=0)return;a===void 0&&r!==He&&r!==zl&&(a=He),n.save(),n.lineJoin=n.lineCap="round";const o=Math.min(s/15,l/(e.length*12));n.beginPath();for(let c=0;c<e.length;c++){const h=Di[e[c]];if(!h){n.textAlign="center",n.textBaseline="middle",n.font="900 "+s+"px system-ui, sans-serif";const m=Number.isFinite(l)?l:2*s*e.length;a&&(n.lineWidth=s*.2,n.strokeStyle=a,n.strokeText(e,t,i,m)),n.fillStyle=r,n.fillText(e,t,i,m),n.restore();return}const d=t+(12*c-6*e.length+2)*o,p=i-6*o;for(let m=0;m<h.length;m++){const g=h[m];n.moveTo(d+g[0]*o,p+g[1]*o);for(let M=2;M<g.length;M+=2)n.lineTo(d+g[M]*o,p+g[M+1]*o)}}a&&an(n,a,o*5.65),an(n,r,o*2.85),n.restore()}function ko(n,e,t,i,s,r=!1){if(i<=0)return 0;const a=s==="hard",l=s==="boss",o=r?32:s==="relief"?108:96,c=a?"#A61D37":l?"#512284":"#096047",h=a?Le(n,0,1,0,31,"#FF9341","#FA402E","#CD1542"):l?Le(n,0,1,0,31,"#C98AFF","#8437DE","#56249D"):Le(n,0,1,0,31,"#7CF2BF","#12B787","#078864");n.save(),n.translate(e,t),n.scale(i/32,i/32),n.lineJoin=n.lineCap="round";const d=Le(n,0,4,0,28,"#FFFFCA","#FFDB49","#FF9D17");Ft(n,0,0,o,32,16,c),l&&Ft(n,.8,.8,o-1.6,29.7,15,d);const p=l?2.6:1.4;return Ft(n,p,p,o-2*p,31.3-2*p,16-p,h),ie(n,"M6 10Q9 4 16 4",null,"#FFFFFFA6",1.8),r||Kt(n,a?"HARD":l?"BOSS":"BONUS",(o+23)/2,15.8,17,Mt,c),n.translate(16,15.7),a?(ie(n,"M-2 -12Q6 -8 5 -2L8 -5C17 14 -13 17 -9 1L-6 -5L-5 -1Q0 -6 -2 -12Z",d,c,1.4),ie(n,"M1 -2C1 2 -5 3 -3 8Q0 12 3 8Q6 4 1 -2Z",Mt)):l?(ie(n,"M-11 -7L-5 -2L0 -10L5 -2L11 -7L8 7H-8Z",d,c,1.4),ie(n,"M-7 8H7",null,"#FFF195",2.4),ie(n,"M0 -3L2.8 1L0 4L-2.8 1Z","#A136AF"),sn(n,8,-7,5)):(ie(n,"M0 -11L3.4 -4L11 -3L5.5 2.5L7 10L0 6.5L-7 10L-5.5 2.5L-11 -3L-3.4 -4Z",d,c,1.4),sn(n,-2,-2,4.5)),n.restore(),o*i/32}function Cf(n,e,t,i,s){const r=String(s),a=i*(r.length>1?2.34:1.95);Ft(n,e-a/2,t-i*.86,a,i*1.92,i*.73,"#C67932",He,i*.16),Ft(n,e-a*.48,t-i*.86,a*.96,i*1.65,i*.66,Le(n,e,t-i,e,t+i,"#FFFFCF","#FFDB66","#FFAB32")),Kt(n,r,e,t-i*.04,i*1.2,He,void 0,a*.85)}function Yn(n,e,t,i,s,r=1){if(s<=0||r<=0)return;const a=Ke[e];switch(n.save(),n.translate(t,i),n.scale(s/100,s/100),n.globalAlpha*=fr(r),n.lineJoin=n.lineCap="round",e){case"red":n.rotate(.38),ie(n,"M0 -28 C-35 -38 -54 -10 -24 30 Q0 66 24 30 C54 -10 35 -38 0 -28Z",Le(n,-20,-27,17,40,"#FFB5AB","#FF5360","#DF223E"),a.deep,5.8),ie(n,"M-28 -7 Q-26 -17 -18 -18",null,"#FFF5E2",5);for(let l=0;l<3;l++)for(let o=0;o<3-l;o++)$e(n,(o-1+l/2)*16,l*14,2.8,4.3,"#FFE7D7");ie(n,"M-2 -32 Q-12 -57 -18 -46 Q-20 -42 -12 -35 Q-37 -41 -31 -32 Q-27 -24 -14 -23 Q-21 -12 -12 -13 Q-3 -14 2 -23 Q17 -13 24 -19 Q27 -22 17 -29 Q37 -37 27 -40 Q16 -43 4 -34Z",Le(n,0,-45,0,-16,"#D8FD6F","#55B535"),"#355921",4.8);break;case"green":n.rotate(.58),$e(n,0,0,39,46,"#84D737",a.deep,5.4),$e(n,0,0,32,39,Le(n,0,-38,0,39,"#EBFD99","#B4E64F"));for(let l=0;l<12;l++){const o=l*Ws/12;$e(n,Math.cos(o)*21,Math.sin(o)*26,4.8,2.5,He,void 0,1,o)}$e(n,0,0,13,17,"#FFFBC1"),ie(n,"M-31 -13 Q-27 -27 -16 -32",null,"#FFFFFFA6",4.2);break;case"blue":n.rotate(-.24),$e(n,0,4,42,41,Le(n,-14,-32,14,42,"#ADD9FF","#5484EC","#3440B8"),a.deep,5.4),ie(n,"M-22 -19 Q-27 -27 -13 -28 L-10 -37 Q-9 -44 1 -38 L8 -35 Q26 -43 23 -30 L21 -25 Q36 -14 20 -13 L12 -13 Q5 -1 -3 -12 L-6 -16Z","#3965BB",a.deep,4.4),$e(n,3,-25,9,5,a.deep),$e(n,-24,-4,5.1,9,"#F5FCFF",void 0,1,.46),dt(n,-15,-12,2.5,Mt),ie(n,"M7 34 Q21 32 29 20",null,"#729BFF",4);break;case"amber":ie(n,"M-33 17 C-27 6 -36 -16 -15 -28 C2 -39 32 -29 36 -6 C41 26 9 48 -25 41 Q-51 34 -33 17Z",Le(n,-20,-30,20,36,"#FFF697","#FFD12D","#FF9E14"),a.deep,5.5),ie(n,"M4 -29 Q-1 -43 -8 -43",null,zl,5.2),ie(n,"M4 -30 Q24 -56 43 -30 Q24 -18 4 -30Z",Le(n,10,-42,28,-24,"#C6F469","#58C549"),"#3E6119",4.8),ie(n,"M-22 -3 Q-21 -16 -9 -19",null,"#FFFFDE",5.6),sn(n,12,9,12);break;case"purple":{const l=Le(n,-7,-14,6,15,"#F6D5FF",a.main,"#6824BC");for(let o=2;o>=0;o--)for(let c=0;c<3-o;c++)n.save(),n.translate((c-1+o/2)*29,-13+o*23),dt(n,0,0,15.6,l,a.deep,3.6),ie(n,"M-10 -2 Q-9 -9 -2 -10",null,"#FFF9FF",4.3),ie(n,"M4 10 Q10 8 10 3",null,"#E0ABFF",2.1),n.restore();ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#355921",7),ie(n,"M0 -24 Q-2 -39 -14 -43",null,"#98D937",3),ie(n,"M-1 -30 Q6 -51 32 -45 Q25 -43 29 -37 Q18 -23 -1 -30Z",Le(n,8,-47,17,-26,"#DBFF76","#45B43D"),"#315925",3.7),ie(n,"M1 -31 Q8 -36 19 -39",null,"#F3FFB1",2.3);break}case"cocoa":{const l="M9 -45C-25 -39 -15 -23 -31 -14C-48 -3 -48 24 -33 36C-22 45 22 45 33 36C49 21 44 -2 29 -14Q2 -28 9 -45Z";ie(n,l,null,"#FFE6AD",10),ie(n,l,Le(n,-12,-27,12,39,"#CE8B63",a.main,a.dark),a.deep,4),ie(n,"M-31 20C-18 30 34 18 29 3C24 -12 -13 11 -19 1Q-25 -9 11 -18",null,"#FFDB89",9),ie(n,"M-22 23Q-9 26 7 20 M-18 -5Q-13 -10 -6 -11",null,"#FFFCDF",4),$e(n,-31,5,4.5,7.5,Mt,void 0,1,.31),sn(n,18,-12,10);break}}n.restore()}function Ei(n,e,t,i,s,r={}){if(i<=0)return;const a=Ke[s];n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round";const l=Math.min(6,180/i),o=l*.5+.68,c=r.connectLeft?-30:o,h=r.connectTop?-30:o,d=r.connectRight?130:100-o,p=r.connectBottom?130:100-o,m=d-c,g=p-h,M=o+l/2,u=r.connectLeft?-M:0,f=r.connectTop?-M:0;if(n.beginPath(),n.rect(u,0,100-u+(r.connectRight?M:0),100),n.rect(0,f,100,100-f+(r.connectBottom?M:0)),n.clip(),li(n,c,h,m,g,19),an(n,He,l),n.beginPath(),n.rect(-.4,-.4,100.8,100.8),n.clip(),li(n,c+l/2,h+l/2,m-l,g-l,19-l/2),Xs(n,a.main+"F3"),n.save(),n.clip(),!r.connectTop){const y=n.createRadialGradient(50,0,1,50,0,50);y.addColorStop(0,a.light),y.addColorStop(1,a.light+"00"),n.fillStyle=y,n.fillRect(0,0,100,50)}if(!r.connectBottom){const y=n.createRadialGradient(50,100,1,50,100,50);y.addColorStop(0,a.dark),y.addColorStop(1,a.dark+"00"),n.fillStyle=y,n.fillRect(0,50,100,50)}n.restore(),li(n,c+3.6,h+3,m-7.2,g-11,15.5),an(n,"#FFFFFF57",2.6);const v=n.createRadialGradient(50,49,2,50,49,45);v.addColorStop(0,"#FFFBE98C"),v.addColorStop(1,"#FFFFFF00"),dt(n,50,49,45,v),!r.connectTop&&!r.connectLeft&&(ie(n,"M11 26 Q11 11 26 11 L37 11",null,"#FFFFFFEB",6.3),dt(n,46,11,2.7,Mt)),r.connectBottom||(ie(n,"M8 79 Q50 90 92 79 C83 95 17 95 8 79Z","#FFFFFF43"),r.connectRight||ie(n,"M76 87 Q87 87 88 78",null,"#FFFFFF8C",3.8)),r.showRune!==!1&&Yn(n,s,50,49,61),n.restore()}function ca(n,e,t,i,s,r,a,l){if(!a.length||i<=0||s<=0)return;let o=1/0,c=1/0,h=-1/0,d=-1/0;for(const R of a)o=Math.min(o,R.dr),h=Math.max(h,R.dr),c=Math.min(c,R.dc),d=Math.max(d,R.dc);const p=d-c+1,m=h-o+1,g=(l?.iceCount??0)>0,M=+!!l?.hasKey+Number(g)+ +!!l?.axisLock,u=Math.min(i,s)*.065,f=Math.min(6.5,s*.235,i*.16),v=M?Math.min(f,i*.12,s/(2.2*M)):0,y=Math.max(u,v*2.1,l?.showCount?f*1.62:0),S=Math.min((i-y*2)/p,(s-u*2)/m),b=e+(i-p*S)/2,x=t+(s-m*S)/2,_=Ke[r];n.save(),n.lineJoin=n.lineCap="round";const E=Le(n,0,0,0,S,_.light,_.main,_.dark);for(const R of a)n.save(),n.translate(b+(R.dc-c)*S,x+(R.dr-o)*S),Ft(n,.06*S,.06*S,S*.88,S*.88,S*.22,E,_.deep,Math.min(1.4,S*.12)),Ft(n,S*.17,S*.16,S*.45,S*.13,S*.07,"#FFFFFFD9"),n.restore();M&&(n.translate(e+v*1.06,t+v*1.06),n.scale(v,v),l?.hasKey&&(Ua(n,0,0,1),n.translate(0,2.1)),g&&(dt(n,0,0,.93,"#68DAFF","#166695",.14),ie(n,"M0 -.69V.69M-.6 -.35L.6 .35M-.6 .35L.6 -.35",null,Mt,.22),n.translate(0,2.1)),l?.axisLock&&(l.axisLock==="vertical"&&n.rotate(Math.PI/2),dt(n,0,0,.93,zl,He,.14),ie(n,"M-.64 0H.64M-.32 -.32L-.64 0L-.32 .32M.32 -.32L.64 0L.32 .32",null,Mt,.23))),n.restore(),l?.showCount&&Kt(n,String(a.length),e+i-f,t+s-f,1.56*f,Mt,He,1.55*f)}function $a(n,e,t,i,s){n.save(),n.translate(e,t),n.rotate(i),n.beginPath(),n.moveTo(0,0),n.lineTo(s*.35,3),n.lineTo(s*.61,-4),n.lineTo(s,2),n.moveTo(s*.35,3),n.lineTo(s*.44,12),n.lineTo(s*.59,17),an(n,He,5.2),an(n,"#FFFDED",1.9),n.restore()}function fu(n,e,t,i,s){s<=0||i<=0||(n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round",Ft(n,3,3,94,94,17,Le(n,8,0,92,100,"#E3FDFFAB","#A0EFFF49","#86DEFF8C"),"#358EC2",4),Ft(n,7,7,86,86,13,"#00000000","#E2FFFFED",3.6),n.save(),n.clip(),ie(n,"M0 6H62L22 17L7 55Z M102 1V64L84 24L64 5Z M4 97V56L19 83L44 96Z","#D9FBFFDD"),ie(n,"M7 86L19 71L15 60L27 48M19 71L32 68M89 11L74 22L78 31L72 37",null,"#F5FFFFDF",2.6),ie(n,"M13 41L43 11H54L11 54Z","#FFFFFF42"),sn(n,82,17,12),sn(n,16,78,8),n.restore(),dt(n,81,81,16.5,"#146298","#E9FFFF",3.4),Kt(n,String(s),81,81,20,Mt,"#084872"),n.restore())}function pu(n,e,t,i,s){n.save(),n.translate(e,t),s&&n.rotate(Math.PI/2),n.scale(i/100,i/100),n.lineJoin="round";for(const r of[-1,1]){const a=s?r*5:0;n.beginPath(),n.moveTo(47*r,a),n.lineTo(29*r,a-13),n.lineTo(32*r,a),n.lineTo(29*r,a+13),n.closePath(),Xs(n,"#FFF5DA",He,3)}n.restore()}function Ua(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),n.lineCap=n.lineJoin="round",dt(n,0,1,47,Le(n,0,-45,0,47,"#FFFCD1","#FFE374","#F39D29"),He,6),dt(n,0,0,39,"#FFF7CB","#E59D34",3),n.rotate(Math.PI/4),n.beginPath(),n.arc(0,-16,13,0,Ws),n.moveTo(0,-3),n.lineTo(0,29),n.lineTo(13,29),n.moveTo(0,15),n.lineTo(10,15),an(n,He,16),an(n,"#FFA51C",8.5),ie(n,"M-9 -18 Q-6 -28 4 -26 M-1 1 V26",null,"#FFF899",3.5),n.restore())}function Hl(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,He,19),ie(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,Le(n,-23,-29,23,0,"#FFF9D9","#FFC04A","#E29034"),10),Ft(n,-42,-10,84,56,15,Le(n,0,-10,0,46,"#FFF0A6","#FFB73C","#D97727"),He,6),Ft(n,-32,-3,30,6,3,"#FFFEDA"),dt(n,0,14,10,He),Ft(n,-6,14,12,20,4,He),n.restore())}function Oa(n,e,t,i,s,r){const a=Math.min(r,i/6,s/6);if(a<=0)return;n.save(),n.translate(e,t),n.lineCap=n.lineJoin="round";const l=(o,c,h,d=0)=>{const p=o*a;li(n,p,p+d*a,i-p*2,s-p*2,1.84*a-p),an(n,h,a*c)};l(.5,1.06,"#9147263D",.42),l(.5,.98,Ji,.2),l(.5,.8,Le(n,0,0,0,s,Oc,kl),.21),l(.5,1,Ji),l(.5,.78,Le(n,0,0,0,s,"#FFF1C7",xa,Oc)),l(.77,.22,"#BE764461"),l(.69,.08,"#FFF9DEB5"),l(.21,.12,"#FFFBE4D9");for(let o=0;o<4;o++){n.save(),n.translate(o===1||o===2?i:0,o>=2?s:0),n.rotate(o*Math.PI/2);const c=(o%2?s:i)/a-4;n.translate(2*a,0),n.scale(a,a);for(let h=0;h+1.7<c;h+=5.4){const d=Math.min(c-h,4.6);n.beginPath(),n.moveTo(h,.49),n.bezierCurveTo(h+d*.34,.31,h+d*.38,.67,h+d,.44),n.moveTo(h+d*.32,.38),n.quadraticCurveTo(h+d*.49,.32,h+d*.77,.43),an(n,"#AC633740",.052)}n.restore()}n.restore()}const Ai=n=>"x"in n?n.x:n[0],Ti=n=>"y"in n?n.y:n[1];function Ja(n,e,t=1/0,i){const r=i?i.time*3:0,a=i?Math.max(i.width*.52,t/160):0,l=Math.ceil(-r);let o=0;const c=new Path2D;let h=Ai(n[0]),d=Ti(n[0]),p=0;c.moveTo(h,d);function m(g,M){const u=Math.hypot(g-h,M-d);if(!u||p>=t)return;const f=Math.min(t-p,u),v=(g-h)/u,y=(M-d)/u;if(i){const{width:S,time:b,rings:x,foam:_}=i,E=(p+f)/a-r;for(;o<160&&l+o<=E;o++){const R=l+o,w=(r+R)*a-p,F=Math.sin(R*4.13+b*2)*S*.21,D=S*(.067+.026*Math.sin(R*1.46));if(p+w<D||p+w+D>t)continue;const P=h+v*w-y*F,U=d+y*w+v*F,k=R%3?_:x;k.moveTo(P+D,U),k.arc(P,U,D,0,Ws)}}h+=v*f,d+=y*f,p+=f,c.lineTo(h,d)}for(let g=1;g<n.length-1&&p<t;g++){const M=Ai(n[g]),u=Ti(n[g]),f=Ai(n[g-1])-M,v=Ti(n[g-1])-u,y=Ai(n[g+1])-M,S=Ti(n[g+1])-u,b=Math.hypot(f,v),x=Math.hypot(y,S);if(!b||!x)continue;const _=Math.min(e,b/2,x/2);m(M+f*_/b,u+v*_/b);for(let E=1;E<=8&&p<t;E++){const R=E/8,w=(1-R)**2*_/b,F=R*R*_/x;m(M+f*w+y*F,u+v*w+S*F)}}return m(Ai(n[n.length-1]),Ti(n[n.length-1])),{path:c,x:h,y:d,length:p}}function kc(n,e,t,i){n.save(),n.translate(Ai(e),Ti(e)),n.rotate(Math.atan2(Ti(t)-Ti(e),Ai(t)-Ai(e))),n.scale(i/20,i/20),Ft(n,-4.5,-12.7,10,25.4,4.1,Le(n,0,-13,0,13,"#FFF1B9",xa,kl),Ji,1.5),Ft(n,-2.4,-10.5,2,12.6,1,"#FFFBE6DE"),n.restore()}function Ff(n,e,t,i){n.save(),n.translate(e,t),n.rotate(.095);const s=Math.max(.72,Math.min(1.35,i/19));n.scale(s,s),Ft(n,-29,-13,58,27,9,"#D87B27",He,2),Ft(n,-28,-12,56,23.5,8,Le(n,0,-12,0,11,"#FFF3A0","#FFD350","#FFB042")),Ft(n,-23,-10,20,2,1,"#FFFFDF"),Kt(n,"100%",0,-.4,14.8,Mt,He),n.restore()}function zc(n,e,t,i,s,r=!1,a=0,l=!0){if(e.length<2||t<=0)return;const o=Ke[i],c=fr(s),h=t*1.9,d=Ja(e,h);if(!d.length)return;n.save(),n.lineCap="butt",n.lineJoin="round";const p=(g,M,u)=>{n.lineWidth=t*u,n.strokeStyle=M,n.stroke(g)};if(p(d.path,"#31516EBD",1.12),p(d.path,"#DBF5FEAF",.96),p(d.path,"#8BB3CE77",.76),p(d.path,"#F4FCFFB8",.56),c>0){const g=new Path2D,M=new Path2D,u=Ja(e,h,d.length*c,{width:t,time:a,rings:g,foam:M});n.save(),n.globalAlpha*=r?.4:.93,p(u.path,o.dark,.81),p(u.path,o.main,.69),p(u.path,o.light+"91",.4),p(g,"#FFFCF3E8",.045),n.fillStyle="#FFFFFFD9",n.fill(M),c<1&&(dt(n,u.x,u.y,t*.35,o.light,o.dark,t*.04),dt(n,u.x-t*.12,u.y-t*.12,t*.09,Mt)),n.restore()}n.save(),n.translate(-.24*t,-.24*t),p(d.path,"#FFFFFFC7",.105),n.translate(.55*t,.55*t),p(d.path,"#FFFFFF96",.05),n.restore();const m=e.length-1;if(kc(n,e[0],e[1],t),kc(n,e[m],e[m-1],t),r||l&&c===1){const g=Ja(e,h,d.length/2);r?Hl(n,g.x,g.y,Math.max(10,t*.85)):Ff(n,g.x,g.y,t)}n.restore()}function Lf(n,e){n.save(),n.scale(52/64,1),$e(n,0,16,32,13.3,"#93471738"),$e(n,0,13,31.2,14.8,Le(n,-30,13,30,13,e.dark,e.main,e.dark),He,1.6),$e(n,0,9.6,31.2,14.2,Le(n,0,-4,0,24,e.main,e.light,e.main),e.deep,1.3),$e(n,0,8.8,26.6,11.4,Le(n,0,5,0,21,e.deep,e.dark),e.dark),ie(n,"M-28 12 Q-24 19 -10 20.8 M-6 21.3 L-3 21.5",null,"#FFFFFFAB",1.5),n.restore()}function Pf(n,e,t,i){if(ie(n,"M-10 1 Q-8 13 -14 26 L14 26 Q8 13 10 1Z",Le(n,-12,0,12,0,e.light,e.light+"B8",e.dark),He,1.45),t>0){const s=23*(1-t);n.save(),li(n,-9,s,18,24-s,2),n.clip(),n.fillStyle=Le(n,-9,0,9,0,e.light,e.main,e.dark),n.fillRect(-9,s,18,24),$e(n,0,s+1.5,9,1.5,"#FFFFFF91");for(let r=0;r<5;r++)dt(n,4.6*Math.sin(r*7.9),22-(r*4.8+i*14)%22,.74,"#FFFFFFC4");n.restore()}ie(n,"M-6 4 Q-5 10 -7 17",null,"#FFFFFFB8",2.2),e.rune==="cocoa"&&(ie(n,"M-10 3H10L9 12Q7 16 5 12V9Q3 7 1 11V15Q-1 19 -3 15V11Q-5 8 -7 12Q-9 13 -9 10Z",Le(n,0,4,0,14,e.light,e.main,e.dark),e.deep,1),ie(n,"M-8 7Q0 9 8 7",null,"#FFD891",1.55),dt(n,-1,12,1.1,"#FFEDCD"))}function Df(n,e,t){$e(n,0,1.6,12.4,5.2,e.dark,He,1.4),$e(n,0,0,12.2,4.9,Le(n,0,-5,0,5,e.light,e.main),He,1.15),$e(n,0,0,8.1,2.8,Le(n,0,-2,0,3,e.deep,e.dark),e.deep,.85),ie(n,"M-10 0 Q-9 -3 -3 -3.4",null,"#FFFFFFE3",1.2),t>0&&(n.globalAlpha*=t,$e(n,0,-.7,7.6,4.8,Le(n,0,-5,0,4,Mt,e.light,e.main)),sn(n,-6,-4,4.1),sn(n,7,-7,2.5))}function us(n,e,t,i){for(const s of[-1,1]){const r=e*s;$e(n,r,t,i,i*1.19,"#38212B"),$e(n,r,t+i*.61,i*.68,i*.34,"#865047"),dt(n,r-i*.28,t-i*.46,i*.39,Mt),dt(n,r+i*.38,t+i*.32,i*.16,"#FFF6CF")}}function ds(n,e,t,i,s="#FF8D98"){for(const r of[-1,1])$e(n,e*r,t,4.1+i,2.55+i,s,void 0,1,r*-.12),$e(n,e*r-1.4,t-.85,1.1,.52,"#FFF7E5AB")}function If(n,e,t){for(const i of[-1,1]){if(n.save(),n.scale(i,1),e==="red")ie(n,"M6 -17 Q14 -28 20 -27 Q25 -26 21 -5Z",Le(n,11,-28,18,-7,"#FFADAD","#FF5465"),He,1.5),ie(n,"M12 -18 Q18 -25 19 -23 Q21 -22 19 -13Z","#FFB0BD","#CC374F",.9);else if(e==="purple")ie(n,"M6 -16 Q11 -28 22 -33 Q25 -34 24 -20 L21 -5Z",Le(n,10,-28,20,-10,"#B976FB","#8541D3"),He,1.55),ie(n,"M13 -26 Q18 -31 22 -32 Q24 -32 23 -22 L20 -25 L18 -23Z","#4C1D95"),ie(n,"M10 -16 Q14 -23 20 -25 Q21 -20 19 -11Z","#FFF0D4","#713184",1),ie(n,"M14 -16 Q16 -21 19 -22 L17 -15Z","#FFB49A");else if(e==="cocoa"){const s=Ke.cocoa;dt(n,16.2,-16.6,9,Le(n,15,-25,17,-10,s.light,s.main),s.deep,1.5),dt(n,16.2,-16.6,5.5,Le(n,16,-22,16,-12,"#F6A15D","#FFDF9B"),s.dark,1.2),ie(n,"M13 -23Q16 -24.5 18 -23.5",null,"#FFDFBD",1.4)}else{const s=Math.max(0,Math.cos(t)*i*.46-Math.sin(t)*.888)**10;n.translate(9,-13),n.rotate(s*(.42-Math.cos(t)*i)*2),n.scale(1,1-Math.sqrt(s)*.44),n.translate(-9,13),$e(n,12.4,-24.3,6.65,14.6,Le(n,10,-37,14,-14,"#FFE893","#FFB032"),He,1.5,.25),$e(n,12.7,-25.1,3.45,10.3,"#FF99A8","#DD6555",.72,.25),$e(n,11.8,-30.7,.86,2.4,"#FFE0CA",void 0,1,.25)}n.restore()}}const Nf={red:["#FFB6AF","#FF727D","#E63B54"],green:["#D5F986","#8ED947","#459B43"],blue:["#ADDFFF","#599FF6","#3064CE"],amber:["#FFF3AC","#FFCA52","#F79023"],purple:["#E7C8FF","#A66AF0","#7231C9"],cocoa:["#D99B72","#814932","#482519"]};function Uf(n,e,t,i,s){e!=="green"&&e!=="blue"&&If(n,e,s);const r=n.createRadialGradient(-8,-15,1.4,-3,-7,28),[a,l,o]=Nf[e];r.addColorStop(0,a),r.addColorStop(.68,l),r.addColorStop(1,o);let c="M-24 1 C-24 -13 -14 -22 0 -22 C14 -22 24 -13 24 1 C24 23 -24 23 -24 1Z";switch(e==="green"&&(c="M-22 -9 C-26 -23 -16 -31 -6 -21 Q0 -22 6 -21 C16 -31 26 -23 22 -9 C34 26 -34 26 -22 -9Z"),e==="purple"&&(c="M-21 -5 C-19 -28 19 -28 21 -5 L26 -7 Q26 -2 22 1 L27 2 Q23 8 17 9 Q0 24 -17 9 Q-23 8 -27 2 L-22 1 Q-26 -2 -26 -7Z"),ie(n,c,r,e==="cocoa"?Ke.cocoa.deep:He,1.55),ie(n,"M-17 9 Q-4 19 12 12 Q-4 22 -17 9Z","#FFFFFF31"),e){case"red":ie(n,"M-1 -22 Q-6 -29 -3 -30 Q0 -31 2 -23 Q9 -25 10 -21 Q8 -19 4 -20 Q7 -14 3 -15 L0 -18 Q-4 -14 -6 -15 Q-8 -16 -5 -20 Q-11 -18 -10 -21 Q-8 -24 -1 -22Z",Le(n,0,-28,0,-16,"#D7F567","#61BD37"),"#3D5427",1.3);for(const h of[-1,1])$e(n,h*12.2,-12,.78,1.4,"#FFEDC8",void 0,1,-.4*h),$e(n,h*17.7,-8,.72,1.3,"#FFE7C3",void 0,1,-.25*h);ds(n,13,1.6,t,"#F64465"),i?us(n,8.7,-4.6,3.05):ie(n,"M-13 -3 Q-9 -9 -5 -3 M5 -3 Q9 -9 13 -3",null,He,2.15),ie(n,"M-6 1 Q-4 6 0 2 Q4 6 6 1 M0 2 V0 M-17 1 L-24 -1 M-17 4 L-23 6 M17 1 L24 -1 M17 4 L23 6",null,He,1.36),ie(n,"M-2.6 -1.2 Q0 -3 2.6 -1.2 Q0 3 -2.6 -1.2Z",He);break;case"green":$e(n,0,9.6,12.4,6.15,Le(n,0,3,0,16,"#F3F8A7","#C9E269"));for(const h of[-1,1])dt(n,13.8*h,-15.6,6.9,"#FFFEEC","#47752B",1.1),dt(n,2.3*h,-7.7,.75,"#406227");us(n,13.5,-15.8,4.15),ds(n,15.5,-2.2,t),ie(n,"M-10 -3 Q0 5.4 10 -3",null,He,1.65);break;case"blue":ie(n,"M-9 -18 Q-15 -29 -4 -23 Q-1 -32 4 -23 Q14 -30 8 -18 Q0 -21 -9 -18Z",Le(n,0,-27,0,-17,"#80C5FF","#3375DD"),"#223F80",1.45),us(n,10.5,-5.2,3.15),ds(n,15,1.7,t),ie(n,"M-10 3 Q0 15 10 3Z","#FF8A22",He,1.3),ie(n,"M-10 2 Q-5 0 -3 -2 Q0 -4 3 -2 Q5 0 10 2 Q12 6 0 5 Q-12 6 -10 2Z",Le(n,0,-3,0,5,"#FFF19B","#FFB220"),He,1.25),ie(n,"M-4 1 Q-2 -1 0 -1",null,"#FFFBE0",1.1);break;case"amber":us(n,10,-5,3.35),ds(n,15,2.6,t),$e(n,0,3.9,8.9,5.65,"#FFF3D4"),ie(n,"M-4 3 Q-2 7 0 3 Q2 7 4 3 M0 3 V1",null,He,1.25),ie(n,"M-2.8 -.5 Q0 -2.4 2.8 -.5 Q2 2 0 2.4 Q-2 2 -2.8 -.5Z","#FC8493","#AC5050",.9);break;case"purple":ie(n,"M-24 2 L-19 2 L-22 -3 Q-12 -2 -6 2 Q0 -2 6 2 Q12 -2 22 -3 L19 2 L24 2 Q18 8 15 8 Q0 21 -15 8 Q-18 8 -24 2Z",Le(n,0,-2,0,15,"#FFFDF1","#FFDEA9")),ds(n,15.8,2.2,t,"#FF98AB"),us(n,9.3,-5.4,3.55),ie(n,"M-5 5 Q-2.5 9 0 5 Q2.5 9 5 5 M0 5 V3",null,He,1.4),ie(n,"M-3.5 1 C-4 -2 4 -2 3.5 1 Q0 7 -3.5 1Z","#341735"),$e(n,-1.1,.4,1.18,.62,Mt),Yn(n,"purple",0,-17.5,14);break;case"cocoa":Yn(n,"cocoa",0,-19,15);for(const h of[-1,1])$e(n,h*10.3,-4.6,4.4,5.1,"#FFEACA");us(n,10.3,-4.6,3.65),ds(n,15.7,2.3,t,"#FF91A0"),$e(n,0,4.7,9.5,7.2,Le(n,0,-3,0,12,"#FFF9DA","#FFDAA0")),ie(n,"M-4.7 5Q-2.8 8.6 0 5Q2.8 8.6 4.7 5 M0 5V2",null,He,1.5),ie(n,"M-3.8 1C-4.2 -2.4 4.2 -2.4 3.8 1Q0 7 -3.8 1Z",Ke.cocoa.deep),$e(n,-1.1,.1,1.3,.73,Mt);break}e!=="green"&&($e(n,-14.6,-12.2,2.7,1.13,"#FFFFFF9C",void 0,1,-.73),dt(n,-18,-9,.92,"#FFFFFFA1"))}function mu(n,e,t,i,s,r,a={}){if(i<=0)return;const l=Ke[r],o=fr(a.chargeProgress??(a.state==="charging"?0:1)),c=fr(a.recoil??0),h=fr(a.mergePulse??0),d=h*Math.cos((1-h)*Ws*1.4),p=a.pulseTime??0,m=Math.sin(p*3.2),M=a.state==="waiting"&&a.crowded?Math.sin(p*7.6):0,u=40-6*c,f=a.state==="firing";if(n.save(),n.translate(e,t),n.scale(i,i),n.lineJoin=n.lineCap="round",h>0){n.save(),n.globalAlpha*=h;const v=31+14*(1-h),y=n.createRadialGradient(0,-3,14,0,-3,v+6);y.addColorStop(0,l.glow),y.addColorStop(.7,"#FFF2A4"),y.addColorStop(1,"#FFBE3800"),dt(n,0,-3,v+6,y),dt(n,0,-3,v,"#00000000","#FFB329",4),an(n,"#FFFDEA",2.2),sn(n,-v*.9,-v*.44-3,8),sn(n,v*.96,v*.28-3,6),n.restore()}Lf(n,l),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),Pf(n,l,o,p),n.restore(),n.save(),n.translate(0,16),n.rotate(M*.065),n.scale(1+.14*c-.014*m+.12*d,1-.18*c+.031*m+.16*d),n.translate(0,-16),Uf(n,r,c,f,s),n.restore(),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-u),Df(n,l,f?c:0),n.restore(),a.state==="waiting"&&(n.save(),n.translate(Math.cos(s)>0?-24:24,-17-2*M),ie(n,"M0 -7 C-1 -4 -5 0 -4 3 C-3 8 4 7 4 2 Q4 -1 0 -7Z",Le(n,0,-6,0,6,"#DDFBFF","#40B6FF"),"#265D9C",1.1),$e(n,-1.5,1.9,.85,1.7,Mt),n.restore()),a.ammo!==void 0&&Cf(n,19.6,15.8,9.5,a.ammo),n.restore()}function vi(n,e,t,i,s,r={}){if(i<=0)return;const a=Ke[s],l=r.exposed!==!1;n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineJoin=n.lineCap="round";const o="M-48 -22 L0 -47 L48 -22 V21 Q48 25 43 28 L4 48 Q0 50 -4 48 L-43 28 Q-48 25 -48 21Z",c="M-46 -27 L-4 -48 Q0 -50 4 -48 L46 -27 Q50 -24 46 -21 L4 1 Q0 3 -4 1 L-46 -21 Q-50 -24 -46 -27Z";ie(n,o,l?Le(n,-34,-16,-28,44,a.light,a.main,a.main):a.dark),ie(n,"M0 0 L48 -24 V21 Q48 25 43 28 L4 48 L0 49Z",l?Le(n,0,0,28,42,a.main,a.dark):Le(n,0,0,44,36,a.dark,a.deep)),ie(n,o,null,a.deep,3.6),ie(n,c,l?Le(n,-30,-46,29,-4,"#FFF7DC",a.light,a.main):Le(n,0,-48,0,0,a.dark,a.main),a.deep,3),l?(ie(n,"M-44 -16 L-15 -1 L-41 21Z M4 6 L42 -14 L8 28Z","#FFFFFF2F"),ie(n,"M-45 -21 L0 2 L45 -21 M0 2 V45",null,"#FFFCE691",3.4),ie(n,"M-35 -26 L-4 -42 Q0 -44 5 -42 L10 -39",null,"#FFFDF1E0",4.3),ie(n,"M-43 10 V-9",null,"#FFFFFF83",3.4),sn(n,-27,-29,10),dt(n,-12,-29,2.1,Mt)):(ie(n,"M-46 -21 L0 2 L46 -21 M0 2 V46",null,a.deep,4.8),ie(n,o,"#56312934")),r.cracked&&($a(n,-44,-6,.49,48),$a(n,0,18,-.57,46),$a(n,0,18,1.21,23)),n.restore()}const ja=[[{dr:0,dc:0},{dr:0,dc:1}],[{dr:0,dc:0},{dr:1,dc:0},{dr:1,dc:1}],[{dr:0,dc:0},{dr:0,dc:1},{dr:0,dc:2},{dr:1,dc:1}]];function eo(n,e,t,i=!1){n.save(),n.translate(e,t),i&&n.rotate(Math.PI/2),ie(n,"M-10 -3H0V-7L10 0L0 7V3H-10Z","#FFD744","#AD531E",1.7),ie(n,"M-8 -1H2",null,"#FFFFDB",1.5),n.restore()}function Of(n){Ei(n,0,-28,25,"blue"),fu(n,0,-28,25,2),Ua(n,34,-21,10),Hl(n,44,-11,10),Ei(n,54,-27,23,"green",{showRune:!1}),pu(n,65.5,-15.5,23,!1),ie(n,"M61 -15.5H70",null,Mt,2),dt(n,12,15,11.6,"#139DE0","#19588C",1.4),ie(n,"M10 8L4 13L10 18V15H14Q19 15 17 21Q23 12 14 11H10Z",Mt,Mt,1),dt(n,39,15,11.6,"#FF9732","#BC5114",1.4),ie(n,"M39 5C40 10 30 14 33 20C38 29 51 20 43 11L42 15Q42 8 39 5Z","#FFEE70","#CB4A1A",1),ie(n,"M39 15Q33 23 39 23Q45 23 39 15Z",Mt),dt(n,66,15,11.6,"#A959EB","#672C90",1.4),ie(n,"M63 18A6 6 0 1 1 69 18V20H63Z","#FFEE73",He,1),ie(n,"M64 22H68M58 13H57M74 13H75M66 6V5",null,Mt,1.8),dt(n,64,11,1.5,Mt)}function Bf(n,e){n.save(),n.lineJoin=n.lineCap="round";const t=Ke.red;if(e===0){for(let i=0;i<3;i++)Ei(n,-67+i*26,-34,26,"red",{connectLeft:i>0,connectRight:i<2});eo(n,24,-21),Ft(n,43,-42,14,42,5,Le(n,43,0,57,0,t.light,t.main,t.dark),t.deep,2),dt(n,50,-21,12,"#FFF7E4",t.deep,1.7),Yn(n,"red",50,-21,20),Kt(n,"=",-57,19,21,He);for(let i=0;i<3;i++)Yn(n,"red",-33+i*24,19,26);Ft(n,30,7,36,25,9,Le(n,30,7,30,32,"#FFF9B6","#FFBE38"),He,1.8),Kt(n,"+3",48,19,16,He)}else if(e===1){const i=-Math.PI/2,s=52*Math.PI/180;n.beginPath(),n.moveTo(0,24),n.arc(0,24,49,i-s,i+s),n.closePath(),Xs(n,"#FFDC564D","#ECB553",1.5),n.beginPath(),n.arc(0,24,49,i-s,i+s),an(n,"#DA751E",7),an(n,"#FFE858",4);for(const a of[-1,1])vi(n,a*56,-19,25,"blue",{exposed:!1});const r=Ke.cocoa;vi(n,0,-36,28,"green");for(const a of[-1,1])n.save(),n.scale(a,1),n.translate(10,-26),n.rotate(.28),n.clip(du("M1 -17L-3 -6L3 0L-2 7L1 17H20V-17Z")),vi(n,0,0,33,"cocoa"),ie(n,"M1 -17L-3 -6L3 0L-2 7L1 17",null,"#FFE3A3",3.5),n.restore();ie(n,"M0 -4V-22",null,r.main,7),ie(n,"M0 -4V-22",null,"#FFDB89",3),sn(n,0,-22,10),mu(n,0,24,.73,i,"cocoa",{state:"firing",ammo:6,mergePulse:.77}),Yn(n,"cocoa",-59,9,21),Kt(n,"+3",-57,29,14,Mt,r.deep),eo(n,-33,19),Kt(n,"±52°",49,16,15,He)}else if(e===2)Ft(n,-72,-39,144,30,10,"#FFF9DE",Ji,1.8),Kt(n,"NEXT",-46,-24,13,He),ca(n,-20,-36,29,24,"red",ja[0]),ca(n,11,-36,26,24,"purple",ja[1]),ca(n,39,-36,30,24,"green",ja[2]),eo(n,-6,2,!0),Ft(n,-66,12,123,31,8,xa,Ji,1.6),Ei(n,-62,16,23,"amber"),Ei(n,30,16,23,"blue"),Ft(n,-32,13,52,29,7,"#FFF7A0","#FFA512",2),Ei(n,-29,16,23,"red",{connectRight:!0}),Ei(n,-6,16,23,"red",{connectLeft:!0}),ie(n,"M-34 0L-31 7M-45 6L-39 10M22 0L19 7M33 6L27 10",null,"#F59414",3.2),sn(n,-31,15,8),sn(n,19,16,10);else if(e===3){$e(n,-40,17,35,13,kl,Ji,1.5),$e(n,-40,12,35,13,xa,Ji,1.5),vi(n,-40,-30,23,"purple");for(const s of[-1,1])vi(n,-40+s*12,-18,24,s<0?"green":"blue"),vi(n,-40+s*12,-1,24,"amber");vi(n,-40,-10,24,"red"),vi(n,-40,7,24,"cocoa");const i="M-72 12Q-40 33 -8 12";ie(n,i,null,"#AC5022",6),ie(n,i,null,"#FFE250",3.3),ie(n,"M-64 11L-77 8L-72 21Z M-16 11L-3 8L-8 21Z","#FFE250","#AC5022",1.5),Kt(n,"360°",-40,37,13,He),n.translate(-1,0),Of(n)}n.restore()}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Gl="188",kf=0,Hc=1,zf=2,ha=1,Hf=2,lr=3,ns=0,rn=1,ni=2,Ps=0,pr=1,Gc=2,Vc=3,Wc=4,Gf=5,ws=100,Vf=101,Wf=102,Xf=103,qf=104,Yf=200,Zf=201,Qf=202,Kf=203,gu=204,_u=205,$f=206,Jf=207,jf=208,ep=209,tp=210,np=211,ip=212,sp=213,rp=214,zo=0,Ho=1,Go=2,Mr=3,Vo=4,Wo=5,Xo=6,qo=7,vu=0,ap=1,op=2,ci=0,Mu=1,Su=2,xu=3,yu=4,bu=5,Eu=6,Au=7,Tu=300,Bi=301,is=302,ua=303,da=304,Yo=1e3,ri=1001,Zo=1002,Ct=1003,to=1004,Xc=1005,tn=1006,lp=1007,Bs=1008,dn=1009,wu=1010,Ru=1011,Sr=1012,Vl=1013,Qn=1014,bn=1015,Kn=1016,Wl=1017,Xl=1018,ks=1020,Cu=35902,Fu=35899,Lu=1021,Pu=1022,Xn=1023,pi=1026,ii=1027,ql=1028,Yl=1029,ss=1030,Zl=1031,Ql=1033,fa=33776,pa=33777,ma=33778,ga=33779,Qo=35840,Ko=35841,$o=35842,Jo=35843,jo=36196,el=37492,tl=37496,nl=37488,il=37489,ya=37490,sl=37491,rl=37808,al=37809,ol=37810,ll=37811,cl=37812,hl=37813,ul=37814,dl=37815,fl=37816,pl=37817,ml=37818,gl=37819,_l=37820,vl=37821,Ml=36492,Sl=36494,xl=36495,yl=36283,bl=36284,ba=36285,El=36286,cp=3200,Al=0,hp=1,wi="",hn="srgb",Ea="srgb-linear",Aa="linear",ht="srgb",no=7680,up=519,dp=512,fp=513,pp=514,Du=515,mp=516,gp=517,Iu=518,Nu=519,_p=35044,qc=35048,Yc="300 es",Nn=2e3,xr=2001;function vp(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Ta(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Mp(){const n=Ta("canvas");return n.style.display="block",n}const Zc={};function Qc(...n){const e="THREE."+n.shift();console.log(e,...n)}function Uu(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Be(...n){n=Uu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ot(...n){n=Uu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ai(...n){const e=n.join(" ");e in Zc||(Zc[e]=!0,Be(...n))}function Sp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const xp={[zo]:zo,[Go]:Xo,[Vo]:Vo,[Mr]:Wo,[Ho]:Ho,[Xo]:Go,[qo]:qo,[Wo]:Mr};class os{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],io=Math.PI/180,Tl=180/Math.PI;function Ar(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Zt[n&255]+Zt[n>>8&255]+Zt[n>>16&255]+Zt[n>>24&255]+"-"+Zt[e&255]+Zt[e>>8&255]+"-"+Zt[e>>16&15|64]+Zt[e>>24&255]+"-"+Zt[t&63|128]+Zt[t>>8&255]+"-"+Zt[t>>16&255]+Zt[t>>24&255]+Zt[i&255]+Zt[i>>8&255]+Zt[i>>16&255]+Zt[i>>24&255]).toLowerCase()}function et(n,e,t){return Math.max(e,Math.min(t,n))}function yp(n,e){return(n%e+e)%e}function so(n,e,t){return(1-t)*n+t*e}function wl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Kl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function bp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Kl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Ep(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Kl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const mc=class mc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};mc.prototype.isVector2=!0;let Ye=mc;class ls{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,l){let o=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],p=r[a+0],m=r[a+1],g=r[a+2],M=r[a+3];if(d!==M||o!==p||c!==m||h!==g){let u=o*p+c*m+h*g+d*M;u<0&&(p=-p,m=-m,g=-g,M=-M,u=-u);let f=1-l;if(u<.9995){const v=Math.acos(u),y=Math.sin(v);f=Math.sin(f*v)/y,l=Math.sin(l*v)/y,o=o*f+p*l,c=c*f+m*l,h=h*f+g*l,d=d*f+M*l}else{o=o*f+p*l,c=c*f+m*l,h=h*f+g*l,d=d*f+M*l;const v=1/Math.sqrt(o*o+c*c+h*h+d*d);o*=v,c*=v,h*=v,d*=v}}e[t]=o,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){const l=i[s],o=i[s+1],c=i[s+2],h=i[s+3],d=r[a],p=r[a+1],m=r[a+2],g=r[a+3];return e[t]=l*g+h*d+o*m-c*p,e[t+1]=o*g+h*p+c*d-l*m,e[t+2]=c*g+h*m+l*p-o*d,e[t+3]=h*g-l*d-o*p-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,l=Math.cos,o=Math.sin,c=l(i/2),h=l(s/2),d=l(r/2),p=o(i/2),m=o(s/2),g=o(r/2);switch(a){case"XYZ":this._x=p*h*d+c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d-p*m*g;break;case"YXZ":this._x=p*h*d+c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d+p*m*g;break;case"ZXY":this._x=p*h*d-c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d-p*m*g;break;case"ZYX":this._x=p*h*d-c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d+p*m*g;break;case"YZX":this._x=p*h*d+c*m*g,this._y=c*m*d+p*h*g,this._z=c*h*g-p*m*d,this._w=c*h*d-p*m*g;break;case"XZY":this._x=p*h*d-c*m*g,this._y=c*m*d-p*h*g,this._z=c*h*g+p*m*d,this._w=c*h*d+p*m*g;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],l=t[5],o=t[9],c=t[2],h=t[6],d=t[10],p=i+l+d;if(p>0){const m=.5/Math.sqrt(p+1);this._w=.25/m,this._x=(h-o)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(i>l&&i>d){const m=2*Math.sqrt(1+i-l-d);this._w=(h-o)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(l>d){const m=2*Math.sqrt(1+l-i-d);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(o+h)/m}else{const m=2*Math.sqrt(1+d-i-l);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(o+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(et(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,l=t._x,o=t._y,c=t._z,h=t._w;return this._x=i*h+a*l+s*c-r*o,this._y=s*h+a*o+r*l-i*c,this._z=r*h+a*c+i*o-s*l,this._w=a*h-i*l-s*o-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,l=this.dot(e);l<0&&(i=-i,s=-s,r=-r,a=-a,l=-l);let o=1-t;if(l<.9995){const c=Math.acos(l),h=Math.sin(c);o=Math.sin(o*c)/h,t=Math.sin(t*c)/h,this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this._onChangeCallback()}else this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const gc=class gc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Kc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Kc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,l=e.z,o=e.w,c=2*(a*s-l*i),h=2*(l*t-r*s),d=2*(r*i-a*t);return this.x=t+o*c+a*d-l*h,this.y=i+o*h+l*c-r*d,this.z=s+o*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,l=t.y,o=t.z;return this.x=s*o-r*l,this.y=r*a-i*o,this.z=i*l-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return ro.copy(this).projectOnVector(e),this.sub(ro)}reflect(e){return this.sub(ro.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(et(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};gc.prototype.isVector3=!0;let G=gc;const ro=new G,Kc=new ls,_c=class _c{constructor(e,t,i,s,r,a,l,o,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,l,o,c)}set(e,t,i,s,r,a,l,o,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=l,h[3]=t,h[4]=r,h[5]=o,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],l=i[3],o=i[6],c=i[1],h=i[4],d=i[7],p=i[2],m=i[5],g=i[8],M=s[0],u=s[3],f=s[6],v=s[1],y=s[4],S=s[7],b=s[2],x=s[5],_=s[8];return r[0]=a*M+l*v+o*b,r[3]=a*u+l*y+o*x,r[6]=a*f+l*S+o*_,r[1]=c*M+h*v+d*b,r[4]=c*u+h*y+d*x,r[7]=c*f+h*S+d*_,r[2]=p*M+m*v+g*b,r[5]=p*u+m*y+g*x,r[8]=p*f+m*S+g*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8];return t*a*h-t*l*c-i*r*h+i*l*o+s*r*c-s*a*o}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8],d=h*a-l*c,p=l*o-h*r,m=c*r-a*o,g=t*d+i*p+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/g;return e[0]=d*M,e[1]=(s*c-h*i)*M,e[2]=(l*i-s*a)*M,e[3]=p*M,e[4]=(h*t-s*o)*M,e[5]=(s*r-l*t)*M,e[6]=m*M,e[7]=(i*o-c*t)*M,e[8]=(a*t-i*r)*M,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,l){const o=Math.cos(r),c=Math.sin(r);return this.set(i*o,i*c,-i*(o*a+c*l)+a+e,-s*c,s*o,-s*(-c*a+o*l)+l+t,0,0,1),this}scale(e,t){return ai("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ao.makeScale(e,t)),this}rotate(e){return ai("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ao.makeRotation(-e)),this}translate(e,t){return ai("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ao.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};_c.prototype.isMatrix3=!0;let Oe=_c;const ao=new Oe,$c=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jc=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ap(){const n={enabled:!0,workingColorSpace:Ea,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ht&&(s.r=hi(s.r),s.g=hi(s.g),s.b=hi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ht&&(s.r=Ds(s.r),s.g=Ds(s.g),s.b=Ds(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===wi?Aa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ea]:{primaries:e,whitePoint:i,transfer:Aa,toXYZ:$c,fromXYZ:Jc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:e,whitePoint:i,transfer:ht,toXYZ:$c,fromXYZ:Jc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),n}const tt=Ap();function hi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ds(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let fs;class Tp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{fs===void 0&&(fs=Ta("canvas")),fs.width=e.width,fs.height=e.height;const s=fs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=fs}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ta("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=hi(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(hi(t[i]/255)*255):t[i]=hi(t[i]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let wp=0;class $l{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:wp++}),this.uuid=Ar(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,l=s.length;a<l;a++)s[a].isDataTexture?r.push(oo(s[a].image)):r.push(oo(s[a]))}else r=oo(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function oo(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Tp.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}let Rp=0;const lo=new G;class $t extends os{constructor(e=$t.DEFAULT_IMAGE,t=$t.DEFAULT_MAPPING,i=ri,s=ri,r=tn,a=Bs,l=Xn,o=dn,c=$t.DEFAULT_ANISOTROPY,h=wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=Ar(),this.name="",this.source=new $l(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(lo).x}get height(){return this.source.getSize(lo).y}get depth(){return this.source.getSize(lo).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Tu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Yo:e.x=e.x-Math.floor(e.x);break;case ri:e.x=e.x<0?0:1;break;case Zo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Yo:e.y=e.y-Math.floor(e.y);break;case ri:e.y=e.y<0?0:1;break;case Zo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}$t.DEFAULT_IMAGE=null;$t.DEFAULT_MAPPING=Tu;$t.DEFAULT_ANISOTROPY=1;const vc=class vc{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=et(e.w,-1,1);this.w=2*Math.acos(t);const i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const o=e.elements,c=o[0],h=o[4],d=o[8],p=o[1],m=o[5],g=o[9],M=o[2],u=o[6],f=o[10];if(Math.abs(h-p)<.01&&Math.abs(d-M)<.01&&Math.abs(g-u)<.01){if(Math.abs(h+p)<.1&&Math.abs(d+M)<.1&&Math.abs(g+u)<.1&&Math.abs(c+m+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(c+1)/2,S=(m+1)/2,b=(f+1)/2,x=(h+p)/4,_=(d+M)/4,E=(g+u)/4;return y>S&&y>b?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=x/i,r=_/i):S>b?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=x/s,r=E/s):b<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),i=_/r,s=E/r),this.set(i,s,r,t),this}let v=Math.sqrt((u-g)*(u-g)+(d-M)*(d-M)+(p-h)*(p-h));return Math.abs(v)<.001&&(v=1),this.x=(u-g)/v,this.y=(d-M)/v,this.z=(p-h)/v,this.w=Math.acos((c+m+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this.w=et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this.w=et(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(et(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};vc.prototype.isVector4=!0;let St=vc;class Cp extends os{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new St(0,0,e,t),this.scissorTest=!1,this.viewport=new St(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new $t({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){const l=this.textures[r],o=l.images?l.images[0]:l.image;o.width=e,o.height=t,o.depth=i,l.isData3DTexture!==!0&&(l.isArrayTexture=o.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new $l(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Zn extends Cp{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Ou extends $t{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ct,this.minFilter=Ct,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Fp extends $t{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ct,this.minFilter=Ct,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ia=class Ia{constructor(e,t,i,s,r,a,l,o,c,h,d,p,m,g,M,u){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,l,o,c,h,d,p,m,g,M,u)}set(e,t,i,s,r,a,l,o,c,h,d,p,m,g,M,u){const f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=l,f[13]=o,f[2]=c,f[6]=h,f[10]=d,f[14]=p,f[3]=m,f[7]=g,f[11]=M,f[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ia().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/ps.setFromMatrixColumn(e,0).length(),r=1/ps.setFromMatrixColumn(e,1).length(),a=1/ps.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),l=Math.sin(i),o=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const p=a*h,m=a*d,g=l*h,M=l*d;t[0]=o*h,t[4]=-o*d,t[8]=c,t[1]=m+g*c,t[5]=p-M*c,t[9]=-l*o,t[2]=M-p*c,t[6]=g+m*c,t[10]=a*o}else if(e.order==="YXZ"){const p=o*h,m=o*d,g=c*h,M=c*d;t[0]=p+M*l,t[4]=g*l-m,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-l,t[2]=m*l-g,t[6]=M+p*l,t[10]=a*o}else if(e.order==="ZXY"){const p=o*h,m=o*d,g=c*h,M=c*d;t[0]=p-M*l,t[4]=-a*d,t[8]=g+m*l,t[1]=m+g*l,t[5]=a*h,t[9]=M-p*l,t[2]=-a*c,t[6]=l,t[10]=a*o}else if(e.order==="ZYX"){const p=a*h,m=a*d,g=l*h,M=l*d;t[0]=o*h,t[4]=g*c-m,t[8]=p*c+M,t[1]=o*d,t[5]=M*c+p,t[9]=m*c-g,t[2]=-c,t[6]=l*o,t[10]=a*o}else if(e.order==="YZX"){const p=a*o,m=a*c,g=l*o,M=l*c;t[0]=o*h,t[4]=M-p*d,t[8]=g*d+m,t[1]=d,t[5]=a*h,t[9]=-l*h,t[2]=-c*h,t[6]=m*d+g,t[10]=p-M*d}else if(e.order==="XZY"){const p=a*o,m=a*c,g=l*o,M=l*c;t[0]=o*h,t[4]=-d,t[8]=c*h,t[1]=p*d+M,t[5]=a*h,t[9]=m*d-g,t[2]=g*d-m,t[6]=l*h,t[10]=M*d+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Lp,e,Pp)}lookAt(e,t,i){const s=this.elements;return ln.subVectors(e,t),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),Mi.crossVectors(i,ln),Mi.lengthSq()===0&&(Math.abs(i.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),Mi.crossVectors(i,ln)),Mi.normalize(),Ir.crossVectors(ln,Mi),s[0]=Mi.x,s[4]=Ir.x,s[8]=ln.x,s[1]=Mi.y,s[5]=Ir.y,s[9]=ln.y,s[2]=Mi.z,s[6]=Ir.z,s[10]=ln.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],l=i[4],o=i[8],c=i[12],h=i[1],d=i[5],p=i[9],m=i[13],g=i[2],M=i[6],u=i[10],f=i[14],v=i[3],y=i[7],S=i[11],b=i[15],x=s[0],_=s[4],E=s[8],R=s[12],w=s[1],F=s[5],D=s[9],P=s[13],U=s[2],k=s[6],Y=s[10],B=s[14],J=s[3],X=s[7],j=s[11],ge=s[15];return r[0]=a*x+l*w+o*U+c*J,r[4]=a*_+l*F+o*k+c*X,r[8]=a*E+l*D+o*Y+c*j,r[12]=a*R+l*P+o*B+c*ge,r[1]=h*x+d*w+p*U+m*J,r[5]=h*_+d*F+p*k+m*X,r[9]=h*E+d*D+p*Y+m*j,r[13]=h*R+d*P+p*B+m*ge,r[2]=g*x+M*w+u*U+f*J,r[6]=g*_+M*F+u*k+f*X,r[10]=g*E+M*D+u*Y+f*j,r[14]=g*R+M*P+u*B+f*ge,r[3]=v*x+y*w+S*U+b*J,r[7]=v*_+y*F+S*k+b*X,r[11]=v*E+y*D+S*Y+b*j,r[15]=v*R+y*P+S*B+b*ge,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],l=e[5],o=e[9],c=e[13],h=e[2],d=e[6],p=e[10],m=e[14],g=e[3],M=e[7],u=e[11],f=e[15],v=o*m-c*p,y=l*m-c*d,S=l*p-o*d,b=a*m-c*h,x=a*p-o*h,_=a*d-l*h;return t*(M*v-u*y+f*S)-i*(g*v-u*b+f*x)+s*(g*y-M*b+f*_)-r*(g*S-M*x+u*_)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],l=e[9],o=e[2],c=e[6],h=e[10];return t*(a*h-l*c)-i*(r*h-l*o)+s*(r*c-a*o)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8],d=e[9],p=e[10],m=e[11],g=e[12],M=e[13],u=e[14],f=e[15],v=t*l-i*a,y=t*o-s*a,S=t*c-r*a,b=i*o-s*l,x=i*c-r*l,_=s*c-r*o,E=h*M-d*g,R=h*u-p*g,w=h*f-m*g,F=d*u-p*M,D=d*f-m*M,P=p*f-m*u,U=v*P-y*D+S*F+b*w-x*R+_*E;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/U;return e[0]=(l*P-o*D+c*F)*k,e[1]=(s*D-i*P-r*F)*k,e[2]=(M*_-u*x+f*b)*k,e[3]=(p*x-d*_-m*b)*k,e[4]=(o*w-a*P-c*R)*k,e[5]=(t*P-s*w+r*R)*k,e[6]=(u*S-g*_-f*y)*k,e[7]=(h*_-p*S+m*y)*k,e[8]=(a*D-l*w+c*E)*k,e[9]=(i*w-t*D-r*E)*k,e[10]=(g*x-M*S+f*v)*k,e[11]=(d*S-h*x-m*v)*k,e[12]=(l*R-a*F-o*E)*k,e[13]=(t*F-i*R+s*E)*k,e[14]=(M*y-g*b-u*v)*k,e[15]=(h*b-d*y+p*v)*k,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,l=e.y,o=e.z,c=r*a,h=r*l;return this.set(c*a+i,c*l-s*o,c*o+s*l,0,c*l+s*o,h*l+i,h*o-s*a,0,c*o-s*l,h*o+s*a,r*o*o+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,l=t._z,o=t._w,c=r+r,h=a+a,d=l+l,p=r*c,m=r*h,g=r*d,M=a*h,u=a*d,f=l*d,v=o*c,y=o*h,S=o*d,b=i.x,x=i.y,_=i.z;return s[0]=(1-(M+f))*b,s[1]=(m+S)*b,s[2]=(g-y)*b,s[3]=0,s[4]=(m-S)*x,s[5]=(1-(p+f))*x,s[6]=(u+v)*x,s[7]=0,s[8]=(g+y)*_,s[9]=(u-v)*_,s[10]=(1-(p+M))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=ps.set(s[0],s[1],s[2]).length();const l=ps.set(s[4],s[5],s[6]).length(),o=ps.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Cn.copy(this);const c=1/a,h=1/l,d=1/o;return Cn.elements[0]*=c,Cn.elements[1]*=c,Cn.elements[2]*=c,Cn.elements[4]*=h,Cn.elements[5]*=h,Cn.elements[6]*=h,Cn.elements[8]*=d,Cn.elements[9]*=d,Cn.elements[10]*=d,t.setFromRotationMatrix(Cn),i.x=a,i.y=l,i.z=o,this}makePerspective(e,t,i,s,r,a,l=Nn,o=!1){const c=this.elements,h=2*r/(t-e),d=2*r/(i-s),p=(t+e)/(t-e),m=(i+s)/(i-s);let g,M;if(o)g=r/(a-r),M=a*r/(a-r);else if(l===Nn)g=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(l===xr)g=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=d,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,l=Nn,o=!1){const c=this.elements,h=2/(t-e),d=2/(i-s),p=-(t+e)/(t-e),m=-(i+s)/(i-s);let g,M;if(o)g=1/(a-r),M=a/(a-r);else if(l===Nn)g=-2/(a-r),M=-(a+r)/(a-r);else if(l===xr)g=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=0,c[12]=p,c[1]=0,c[5]=d,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ia.prototype.isMatrix4=!0;let ft=Ia;const ps=new G,Cn=new ft,Lp=new G(0,0,0),Pp=new G(1,1,1),Mi=new G,Ir=new G,ln=new G,jc=new ft,eh=new ls;class mi{constructor(e=0,t=0,i=0,s=mi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],l=s[8],o=s[1],c=s[5],h=s[9],d=s[2],p=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-et(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,m),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(et(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-et(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(p,m),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(l,m));break;case"XZY":this._z=Math.asin(-et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return jc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(jc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return eh.setFromEuler(this),this.setFromQuaternion(eh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}mi.DEFAULT_ORDER="XYZ";class Bu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Dp=0;const th=new G,ms=new ls,$n=new ft,Nr=new G,Ks=new G,Ip=new G,Np=new ls,nh=new G(1,0,0),ih=new G(0,1,0),sh=new G(0,0,1),rh={type:"added"},Up={type:"removed"},gs={type:"childadded",child:null},co={type:"childremoved",child:null};let ho=!0,uo=!0;class fn extends os{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=Ar(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=fn.DEFAULT_UP.clone();const e=new G,t=new mi,i=new ls,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Oe}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=ho,this.matrixWorldAutoUpdate=uo,this.matrixWorldNeedsUpdate=!1,this.layers=new Bu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ms.setFromAxisAngle(e,t),this.quaternion.multiply(ms),this}rotateOnWorldAxis(e,t){return ms.setFromAxisAngle(e,t),this.quaternion.premultiply(ms),this}rotateX(e){return this.rotateOnAxis(nh,e)}rotateY(e){return this.rotateOnAxis(ih,e)}rotateZ(e){return this.rotateOnAxis(sh,e)}translateOnAxis(e,t){return th.copy(e).applyQuaternion(this.quaternion),this.position.add(th.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(nh,e)}translateY(e){return this.translateOnAxis(ih,e)}translateZ(e){return this.translateOnAxis(sh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4($n.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Nr.copy(e):Nr.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$n.lookAt(Ks,Nr,this.up):$n.lookAt(Nr,Ks,this.up),this.quaternion.setFromRotationMatrix($n),s&&($n.extractRotation(s.matrixWorld),ms.setFromRotationMatrix($n),this.quaternion.premultiply(ms.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rh),gs.child=e,this.dispatchEvent(gs),gs.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Up),co.child=e,this.dispatchEvent(co),co.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),$n.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),$n.multiply(e.parent.matrixWorld)),e.applyMatrix4($n),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rh),gs.child=e,this.dispatchEvent(gs),gs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,e,Ip),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,Np,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,l=r.length;a<l;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const o=l.shapes;if(Array.isArray(o))for(let c=0,h=o.length;c<h;c++){const d=o[c];r(e.shapes,d)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(e.materials,this.material[o]));s.material=l}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){const o=this.animations[l];s.animations.push(r(e.animations,o))}}if(t){const l=a(e.geometries),o=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),p=a(e.skeletons),m=a(e.animations),g=a(e.nodes);l.length>0&&(i.geometries=l),o.length>0&&(i.materials=o),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),p.length>0&&(i.skeletons=p),m.length>0&&(i.animations=m),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(l){const o=[];for(const c in l){const h=l[c];delete h.metadata,o.push(h)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ai('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ho}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ai('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ho=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ai('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ai('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uo=e}}fn.DEFAULT_UP=new G(0,1,0);class ji extends fn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Op={type:"move"};class fo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ji,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ji,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ji,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const l=this._targetRay,o=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const M of e.hand.values()){const u=t.getJointPose(M,i),f=this._getHandJoint(c,M);u!==null&&(f.matrix.fromArray(u.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=u.radius),f.visible=u!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],p=h.position.distanceTo(d.position),m=.02,g=.005;c.inputState.pinching&&p>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&p<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:e,target:this})));l!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(Op)))}return l!==null&&(l.visible=s!==null),o!==null&&(o.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ji;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fn={h:0,s:0,l:0},Xi={h:0,s:0,l:0};function po(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class ke{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=hn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=tt.workingColorSpace){if(e=yp(e,1),t=et(t,0,1),i=et(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=po(a,r,e+1/3),this.g=po(a,r,e),this.b=po(a,r,e-1/3)}return tt.colorSpaceToWorking(this,s),this}setStyle(e,t=hn){function i(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],l=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=hn){const i=ku[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=hi(e.r),this.g=hi(e.g),this.b=hi(e.b),this}copyLinearToSRGB(e){return this.r=Ds(e.r),this.g=Ds(e.g),this.b=Ds(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=hn){return tt.workingToColorSpace(Qt.copy(this),e),Math.round(et(Qt.r*255,0,255))*65536+Math.round(et(Qt.g*255,0,255))*256+Math.round(et(Qt.b*255,0,255))}getHexString(e=hn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tt.workingColorSpace){tt.workingToColorSpace(Qt.copy(this),t);const i=Qt.r,s=Qt.g,r=Qt.b,a=Math.max(i,s,r),l=Math.min(i,s,r);let o,c;const h=(l+a)/2;if(l===a)o=0,c=0;else{const d=a-l;switch(c=h<=.5?d/(a+l):d/(2-a-l),a){case i:o=(s-r)/d+(s<r?6:0);break;case s:o=(r-i)/d+2;break;case r:o=(i-s)/d+4;break}o/=6}return e.h=o,e.s=c,e.l=h,e}getRGB(e,t=tt.workingColorSpace){return tt.workingToColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=hn){tt.workingToColorSpace(Qt.copy(this),e);const t=Qt.r,i=Qt.g,s=Qt.b;return e!==hn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Fn),this.setHSL(Fn.h+e,Fn.s+t,Fn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Fn),e.getHSL(Xi),Fn.s===0&&(Fn.h=Xi.h),Xi.s===0&&(Xi.h=Fn.h);const i=so(Fn.h,Xi.h,t),s=so(Fn.s,Xi.s,t),r=so(Fn.l,Xi.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Qt=new ke;ke.NAMES=ku;class Bp extends fn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mi,this.environmentIntensity=1,this.environmentRotation=new mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Ln=new G,Jn=new G,mo=new G,jn=new G,_s=new G,vs=new G,ah=new G,go=new G,_o=new G,vo=new G,Mo=new St,So=new St,xo=new St;class Ri{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Ln.subVectors(e,t),s.cross(Ln);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Ln.subVectors(s,t),Jn.subVectors(i,t),mo.subVectors(e,t);const a=Ln.dot(Ln),l=Ln.dot(Jn),o=Ln.dot(mo),c=Jn.dot(Jn),h=Jn.dot(mo),d=a*c-l*l;if(d===0)return r.set(0,0,0),null;const p=1/d,m=(c*o-l*h)*p,g=(a*h-l*o)*p;return r.set(1-m-g,g,m)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,jn)===null?!1:jn.x>=0&&jn.y>=0&&jn.x+jn.y<=1}static getInterpolation(e,t,i,s,r,a,l,o){return this.getBarycoord(e,t,i,s,jn)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,jn.x),o.addScaledVector(a,jn.y),o.addScaledVector(l,jn.z),o)}static getInterpolatedAttribute(e,t,i,s,r,a){return Mo.setScalar(0),So.setScalar(0),xo.setScalar(0),Mo.fromBufferAttribute(e,t),So.fromBufferAttribute(e,i),xo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Mo,r.x),a.addScaledVector(So,r.y),a.addScaledVector(xo,r.z),a}static isFrontFacing(e,t,i,s){return Ln.subVectors(i,t),Jn.subVectors(e,t),Ln.cross(Jn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ln.subVectors(this.c,this.b),Jn.subVectors(this.a,this.b),Ln.cross(Jn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Ri.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Ri.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return Ri.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return Ri.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ri.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,l;_s.subVectors(s,i),vs.subVectors(r,i),go.subVectors(e,i);const o=_s.dot(go),c=vs.dot(go);if(o<=0&&c<=0)return t.copy(i);_o.subVectors(e,s);const h=_s.dot(_o),d=vs.dot(_o);if(h>=0&&d<=h)return t.copy(s);const p=o*d-h*c;if(p<=0&&o>=0&&h<=0&&o-h>0)return a=o/(o-h),t.copy(i).addScaledVector(_s,a);vo.subVectors(e,r);const m=_s.dot(vo),g=vs.dot(vo);if(g>=0&&m<=g)return t.copy(r);const M=m*c-o*g;if(M<=0&&c>=0&&g<=0)return l=c/(c-g),t.copy(i).addScaledVector(vs,l);const u=h*g-m*d;if(u<=0&&d-h>=0&&m-g>=0)return ah.subVectors(r,s),l=(d-h)/(d-h+(m-g)),t.copy(s).addScaledVector(ah,l);const f=1/(u+M+p);return a=M*f,l=p*f,t.copy(i).addScaledVector(_s,a).addScaledVector(vs,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class cs{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Pn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Pn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Pn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,l=r.count;a<l;a++)e.isMesh===!0?e.getVertexPosition(a,Pn):Pn.fromBufferAttribute(r,a),Pn.applyMatrix4(e.matrixWorld),this.expandByPoint(Pn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ur.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ur.copy(i.boundingBox)),Ur.applyMatrix4(e.matrixWorld),this.union(Ur)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Pn),Pn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter($s),Or.subVectors(this.max,$s),Ms.subVectors(e.a,$s),Ss.subVectors(e.b,$s),xs.subVectors(e.c,$s),!yo(kp,Ms,Ss,xs,Or)))return!1;Si.subVectors(Ss,Ms),xi.subVectors(xs,Ss),qi.subVectors(Ms,xs);let t=[0,-Si.z,Si.y,0,-xi.z,xi.y,0,-qi.z,qi.y,Si.z,0,-Si.x,xi.z,0,-xi.x,qi.z,0,-qi.x,-Si.y,Si.x,0,-xi.y,xi.x,0,-qi.y,qi.x,0];return yo(t,Ms,Ss,xs,Or)?(Br.crossVectors(Si,xi),t=[Br.x,Br.y,Br.z],yo(t,Ms,Ss,xs,Or)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Pn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Pn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ei),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ei=[new G,new G,new G,new G,new G,new G,new G,new G],Pn=new G,Ur=new cs,Ms=new G,Ss=new G,xs=new G,Si=new G,xi=new G,qi=new G,$s=new G,Or=new G,Br=new G,Yi=new G,kp=[1,0,0,0,1,0,0,0,1];function yo(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Yi.fromArray(n,r);const l=s.x*Math.abs(Yi.x)+s.y*Math.abs(Yi.y)+s.z*Math.abs(Yi.z),o=e.dot(Yi),c=t.dot(Yi),h=i.dot(Yi);if(Math.max(-Math.max(o,c,h),Math.min(o,c,h))>l)return!1}return!0}const Nt=new G,kr=new Ye;let zp=0;class Ii extends os{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:zp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=_p,this.updateRanges=[],this.gpuType=bn,this.version=0,this._normalizationScale=e!==void 0?Kl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)kr.fromBufferAttribute(this,t),kr.applyMatrix3(e),this.setXY(t,kr.x,kr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix3(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyMatrix4(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.applyNormalMatrix(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Nt.fromBufferAttribute(this,t),Nt.transformDirection(e),this.setXYZ(t,Nt.x,Nt.y,Nt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):bp(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ep(e,this.array)}}class zu extends Ii{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Hu extends Ii{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Tt extends Ii{constructor(e,t,i){super(new Float32Array(e),t,i)}}const Hp=new cs,Js=new G,bo=new G;class Tr{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Hp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Js.subVectors(e,this.center);const t=Js.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Js,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(bo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Js.copy(e.center).add(bo)),this.expandByPoint(Js.copy(e.center).sub(bo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Gp=0;const Mn=new ft,Eo=new fn,ys=new G,cn=new cs,js=new cs,Bn=new G,zr=new G,Hr=new G;class An extends os{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Gp++}),this.uuid=Ar(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(vp(e)?Hu:zu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Oe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Mn.makeRotationFromQuaternion(e),this.applyMatrix4(Mn),this}rotateX(e){return Mn.makeRotationX(e),this.applyMatrix4(Mn),this}rotateY(e){return Mn.makeRotationY(e),this.applyMatrix4(Mn),this}rotateZ(e){return Mn.makeRotationZ(e),this.applyMatrix4(Mn),this}translate(e,t,i){return Mn.makeTranslation(e,t,i),this.applyMatrix4(Mn),this}scale(e,t,i){return Mn.makeScale(e,t,i),this.applyMatrix4(Mn),this}lookAt(e){return Eo.lookAt(e),Eo.updateMatrix(),this.applyMatrix4(Eo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ys).negate(),this.translate(ys.x,ys.y,ys.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Tt(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(zr.addVectors(this.boundingBox.min,cn.min),Hr.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(zr),this.boundingBox.expandByPoint(Hr)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){const i=this.boundingSphere.center;if(cn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const l=t[r];js.setFromBufferAttribute(l),this.morphTargetsRelative?(zr.addVectors(cn.min,js.min),Hr.addVectors(cn.max,js.max),cn.expandByPoint(zr),cn.expandByPoint(Hr)):(cn.expandByPoint(js.min),cn.expandByPoint(js.max))}cn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Bn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Bn));if(t)for(let r=0,a=t.length;r<a;r++){const l=t[r],o=this.morphTargetsRelative;for(let c=0,h=l.count;c<h;c++)Bn.fromBufferAttribute(l,c),o&&(ys.fromBufferAttribute(e,c),Bn.add(ys)),s=Math.max(s,i.distanceToSquared(Bn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ii(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const l=[],o=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)l[R]=new G,o[R]=new G;const h=new G,d=new G,p=new G,m=new Ye,g=new Ye,M=new Ye,u=new G,f=new G;function v(R,w,F){c[R]=c[w]=c[F]=1,h.fromBufferAttribute(i,R),d.fromBufferAttribute(i,w),p.fromBufferAttribute(i,F),m.fromBufferAttribute(r,R),g.fromBufferAttribute(r,w),M.fromBufferAttribute(r,F),d.sub(h),p.sub(h),g.sub(m),M.sub(m);const D=1/(g.x*M.y-M.x*g.y);isFinite(D)&&(u.copy(d).multiplyScalar(M.y).addScaledVector(p,-g.y).multiplyScalar(D),f.copy(p).multiplyScalar(g.x).addScaledVector(d,-M.x).multiplyScalar(D),l[R].add(u),l[w].add(u),l[F].add(u),o[R].add(f),o[w].add(f),o[F].add(f))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let R=0,w=y.length;R<w;++R){const F=y[R],D=F.start,P=F.count;for(let U=D,k=Math.min(e.count,D+P);U<k;U+=3)v(e.getX(U+0),e.getX(U+1),e.getX(U+2))}const S=new G,b=new G,x=new G,_=new G;function E(R){x.fromBufferAttribute(s,R),_.copy(x);const w=l[R];S.copy(w),S.sub(x.multiplyScalar(x.dot(w))).normalize(),S.lengthSq()===0&&(Math.abs(_.x)<.9?S.set(1,0,0):S.set(0,1,0),S.crossVectors(_,S).normalize()),b.crossVectors(_,w);const D=b.dot(o[R])<0?-1:1;a.setXYZW(R,S.x,S.y,S.z,D)}for(let R=0,w=i.count;R<w;++R)c[R]&&E(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ii(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let p=0,m=i.count;p<m;p++)i.setXYZ(p,0,0,0);const s=new G,r=new G,a=new G,l=new G,o=new G,c=new G,h=new G,d=new G;if(e)for(let p=0,m=e.count;p<m;p+=3){const g=e.getX(p+0),M=e.getX(p+1),u=e.getX(p+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,M),a.fromBufferAttribute(t,u),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),l.fromBufferAttribute(i,g),o.fromBufferAttribute(i,M),c.fromBufferAttribute(i,u),l.add(h),o.add(h),c.add(h),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(M,o.x,o.y,o.z),i.setXYZ(u,c.x,c.y,c.z)}else for(let p=0,m=t.count;p<m;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),a.fromBufferAttribute(t,p+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),i.setXYZ(p+0,h.x,h.y,h.z),i.setXYZ(p+1,h.x,h.y,h.z),i.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Bn.fromBufferAttribute(e,t),Bn.normalize(),e.setXYZ(t,Bn.x,Bn.y,Bn.z)}toNonIndexed(){function e(l,o){const c=l.array,h=l.itemSize,d=l.normalized,p=new c.constructor(o.length*h);let m=0,g=0;for(let M=0,u=o.length;M<u;M++){l.isInterleavedBufferAttribute?m=o[M]*l.data.stride+l.offset:m=o[M]*h;for(let f=0;f<h;f++)p[g++]=c[m++]}return new Ii(p,h,d)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new An,i=this.index.array,s=this.attributes;for(const l in s){const o=s[l],c=e(o,i);t.setAttribute(l,c)}const r=this.morphAttributes;for(const l in r){const o=[],c=r[l];for(let h=0,d=c.length;h<d;h++){const p=c[h],m=e(p,i);o.push(m)}t.morphAttributes[l]=o}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let l=0,o=a.length;l<o;l++){const c=a[l];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const o=this.parameters;for(const c in o)o[c]!==void 0&&(e[c]=o[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const o in i){const c=i[o];e.data.attributes[o]=c.toJSON(e.data)}const s={};let r=!1;for(const o in this.morphAttributes){const c=this.morphAttributes[o],h=[];for(let d=0,p=c.length;d<p;d++){const m=c[d];h.push(m.toJSON(e.data))}h.length>0&&(s[o]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const l=this.boundingSphere;return l!==null&&(e.data.boundingSphere=l.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],d=r[c];for(let p=0,m=d.length;p<m;p++)h.push(d[p].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());const o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ao=new G,Vp=new G,Wp=new Oe;class bi{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Ao.subVectors(i,t).cross(Vp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(Ao),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Wp.getNormalMatrix(e),s=this.coplanarPoint(Ao).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Xp=0;class wr extends os{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=Ar(),this.name="",this.type="Material",this.blending=pr,this.side=ns,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gu,this.blendDst=_u,this.blendEquation=ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ke(0,0,0),this.blendAlpha=0,this.depthFunc=Mr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=up,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=no,this.stencilZFail=no,this.stencilZPass=no,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const l in r){const o=r[l];delete o.metadata,a.push(o)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ke().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new bi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const ti=new G,To=new G,Gr=new G,Vr=new G;class qp{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ti.copy(this.origin).addScaledVector(this.direction,t),ti.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){To.copy(e).add(t).multiplyScalar(.5),Gr.copy(t).sub(e).normalize(),Vr.copy(this.origin).sub(To);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Gr),l=Vr.dot(this.direction),o=-Vr.dot(Gr),c=Vr.lengthSq(),h=Math.abs(1-a*a);let d,p,m,g;if(h>0)if(d=a*o-l,p=a*l-o,g=r*h,d>=0)if(p>=-g)if(p<=g){const M=1/h;d*=M,p*=M,m=d*(d+a*p+2*l)+p*(a*d+p+2*o)+c}else p=r,d=Math.max(0,-(a*p+l)),m=-d*d+p*(p+2*o)+c;else p=-r,d=Math.max(0,-(a*p+l)),m=-d*d+p*(p+2*o)+c;else p<=-g?(d=Math.max(0,-(-a*r+l)),p=d>0?-r:Math.min(Math.max(-r,-o),r),m=-d*d+p*(p+2*o)+c):p<=g?(d=0,p=Math.min(Math.max(-r,-o),r),m=p*(p+2*o)+c):(d=Math.max(0,-(a*r+l)),p=d>0?r:Math.min(Math.max(-r,-o),r),m=-d*d+p*(p+2*o)+c);else p=a>0?-r:r,d=Math.max(0,-(a*p+l)),m=-d*d+p*(p+2*o)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(To).addScaledVector(Gr,p),m}intersectSphere(e,t){if(e.radius<0)return null;ti.subVectors(e.center,this.origin);const i=ti.dot(this.direction),s=ti.dot(ti)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),l=i-a,o=i+a;return o<0?null:l<0?this.at(o,t):this.at(l,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,l,o;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,p=this.origin;return c>=0?(i=(e.min.x-p.x)*c,s=(e.max.x-p.x)*c):(i=(e.max.x-p.x)*c,s=(e.min.x-p.x)*c),h>=0?(r=(e.min.y-p.y)*h,a=(e.max.y-p.y)*h):(r=(e.max.y-p.y)*h,a=(e.min.y-p.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(l=(e.min.z-p.z)*d,o=(e.max.z-p.z)*d):(l=(e.max.z-p.z)*d,o=(e.min.z-p.z)*d),i>o||l>s)||((l>i||i!==i)&&(i=l),(o<s||s!==s)&&(s=o),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ti)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,l=this.direction,o=l.x,c=l.y,h=l.z,d=e.x-a.x,p=e.y-a.y,m=e.z-a.z,g=t.x-a.x,M=t.y-a.y,u=t.z-a.z,f=i.x-a.x,v=i.y-a.y,y=i.z-a.z,S=Math.abs(o),b=Math.abs(c),x=Math.abs(h);let _,E,R,w,F,D,P,U,k,Y,B,J;if(S>=b&&S>=x?(R=o,D=d,k=g,J=f,o>=0?(_=c,E=h,w=p,F=m,P=M,U=u,Y=v,B=y):(_=h,E=c,w=m,F=p,P=u,U=M,Y=y,B=v)):b>=x?(R=c,D=p,k=M,J=v,c>=0?(_=h,E=o,w=m,F=d,P=u,U=g,Y=y,B=f):(_=o,E=h,w=d,F=m,P=g,U=u,Y=f,B=y)):(R=h,D=m,k=u,J=y,h>=0?(_=o,E=c,w=d,F=p,P=g,U=M,Y=f,B=v):(_=c,E=o,w=p,F=d,P=M,U=g,Y=v,B=f)),R===0)return null;const X=_/R,j=E/R,ge=1/R,Se=w-X*D,Ze=F-j*D,K=P-X*k,de=U-j*k,ye=Y-X*J,Fe=B-j*J,_e=ye*de-Fe*K,ze=Se*Fe-Ze*ye,Dt=K*Ze-de*Se;if(s){if(_e<0||ze<0||Dt<0)return null}else if((_e<0||ze<0||Dt<0)&&(_e>0||ze>0||Dt>0))return null;const Pe=_e+ze+Dt;if(Pe===0)return null;const ct=ge*(_e*D+ze*k+Dt*J);return(Pe>0?ct<0:ct>0)?null:this.at(ct/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Cs extends wr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.combine=vu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const oh=new ft,Zi=new qp,Wr=new Tr,lh=new G,Xr=new G,qr=new G,Yr=new G,ch=new G,hh=new G,uh=new G,Zr=new Ye,Qr=new Ye,Kr=new Ye,wo=new St,$r=new St,dh=new G,Jr=new G;class en extends fn{constructor(e=new An,t=new Cs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],l=s.morphTargetsRelative;i.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(a&&o){$r.setScalar(0);for(let c=0,h=a.length;c<h;c++){const d=o[c];d!==0&&(wo.fromBufferAttribute(a[c],t),l?$r.addScaledVector(wo,d):$r.addScaledVector(wo.sub(i),d))}i.add($r)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Wr.copy(i.boundingSphere),Wr.applyMatrix4(r),Zi.copy(e.ray).recast(e.near),!(Wr.containsPoint(Zi.origin)===!1&&(Zi.intersectSphere(Wr,lh)===null||Zi.origin.distanceToSquared(lh)>(e.far-e.near)**2))&&(oh.copy(r).invert(),Zi.copy(e.ray).applyMatrix4(oh),!(i.boundingBox!==null&&Zi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Zi)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,p=r.groups,m=r.drawRange;if(l!==null)if(Array.isArray(a))for(let g=0,M=p.length;g<M;g++){const u=p[g],f=a[u.materialIndex],v=Math.max(u.start,m.start),y=Math.min(l.count,Math.min(u.start+u.count,m.start+m.count));for(let S=v,b=y;S<b;S+=3){const x=l.getX(S),_=l.getX(S+1),E=l.getX(S+2);s=jr(this,f,e,i,c,h,d,x,_,E),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),M=Math.min(l.count,m.start+m.count);for(let u=g,f=M;u<f;u+=3){const v=l.getX(u),y=l.getX(u+1),S=l.getX(u+2);s=jr(this,a,e,i,c,h,d,v,y,S),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let g=0,M=p.length;g<M;g++){const u=p[g],f=a[u.materialIndex],v=Math.max(u.start,m.start),y=Math.min(o.count,Math.min(u.start+u.count,m.start+m.count));for(let S=v,b=y;S<b;S+=3){const x=S,_=S+1,E=S+2;s=jr(this,f,e,i,c,h,d,x,_,E),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=u.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),M=Math.min(o.count,m.start+m.count);for(let u=g,f=M;u<f;u+=3){const v=u,y=u+1,S=u+2;s=jr(this,a,e,i,c,h,d,v,y,S),s&&(s.faceIndex=Math.floor(u/3),t.push(s))}}}}function Yp(n,e,t,i,s,r,a,l){let o;if(e.side===rn?o=i.intersectTriangle(a,r,s,!0,l):o=i.intersectTriangle(s,r,a,e.side===ns,l),o===null)return null;Jr.copy(l),Jr.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Jr);return c<t.near||c>t.far?null:{distance:c,point:Jr.clone(),object:n}}function jr(n,e,t,i,s,r,a,l,o,c){n.getVertexAttribute("position",l,Xr),n.getVertexAttribute("position",o,qr),n.getVertexAttribute("position",c,Yr);const h=Yp(n,e,t,i,Xr,qr,Yr,dh);if(h){const d=new G;Ri.getBarycoord(dh,Xr,qr,Yr,d),s&&(n.getVertexAttribute("uv",l,Zr),n.getVertexAttribute("uv",o,Qr),n.getVertexAttribute("uv",c,Kr),h.uv=new Ye().addScaledVector(Zr,d.x).addScaledVector(Qr,d.y).addScaledVector(Kr,d.z)),r&&(n.getVertexAttribute("uv1",l,Zr),n.getVertexAttribute("uv1",o,Qr),n.getVertexAttribute("uv1",c,Kr),h.uv1=new Ye().addScaledVector(Zr,d.x).addScaledVector(Qr,d.y).addScaledVector(Kr,d.z)),a&&(n.getVertexAttribute("normal",l,ch),n.getVertexAttribute("normal",o,hh),n.getVertexAttribute("normal",c,uh),h.normal=new G().addScaledVector(ch,d.x).addScaledVector(hh,d.y).addScaledVector(uh,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const p={a:l,b:o,c,normal:new G,materialIndex:0};Ri.getNormal(Xr,qr,Yr,p.normal),h.face=p,h.barycoord=d}return h}class Gu extends $t{constructor(e=null,t=1,i=1,s,r,a,l,o,c=Ct,h=Ct,d,p){super(null,a,l,o,c,h,s,r,d,p),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class fh extends Ii{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const bs=new ft,ph=new ft,ea=[],mh=new cs,Zp=new ft,er=new en,tr=new Tr;class Vu extends en{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new fh(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Zp)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new cs),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,bs),mh.copy(e.boundingBox).applyMatrix4(bs),this.boundingBox.union(mh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,bs),tr.copy(e.boundingSphere).applyMatrix4(bs),this.boundingSphere.union(tr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let l=0;l<i.length;l++)i[l]=s[a+l]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(er.geometry=this.geometry,er.material=this.material,er.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tr.copy(this.boundingSphere),tr.applyMatrix4(i),e.ray.intersectsSphere(tr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,bs),ph.multiplyMatrices(i,bs),er.matrixWorld=ph,er.raycast(e,ea);for(let a=0,l=ea.length;a<l;a++){const o=ea[a];o.instanceId=r,o.object=this,t.push(o)}ea.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new fh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Gu(new Float32Array(s*this.count),s,this.count,ql,bn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const l=this.geometry.morphTargetsRelative?1:1-a,o=s*e;return r[o]=l,r.set(i,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Qi=new Tr,Qp=new Ye(.5,.5),ta=new G;class yr{constructor(e=new bi,t=new bi,i=new bi,s=new bi,r=new bi,a=new bi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(i),l[3].copy(s),l[4].copy(r),l[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Nn,i=!1){const s=this.planes,r=e.elements,a=r[0],l=r[1],o=r[2],c=r[3],h=r[4],d=r[5],p=r[6],m=r[7],g=r[8],M=r[9],u=r[10],f=r[11],v=r[12],y=r[13],S=r[14],b=r[15];if(s[0].setComponents(c-a,m-h,f-g,b-v).normalize(),s[1].setComponents(c+a,m+h,f+g,b+v).normalize(),s[2].setComponents(c+l,m+d,f+M,b+y).normalize(),s[3].setComponents(c-l,m-d,f-M,b-y).normalize(),i)s[4].setComponents(o,p,u,S).normalize(),s[5].setComponents(c-o,m-p,f-u,b-S).normalize();else if(s[4].setComponents(c-o,m-p,f-u,b-S).normalize(),t===Nn)s[5].setComponents(c+o,m+p,f+u,b+S).normalize();else if(t===xr)s[5].setComponents(o,p,u,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Qi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qi)}intersectsSprite(e){Qi.center.set(0,0,0);const t=Qp.distanceTo(e.center);return Qi.radius=.7071067811865476+t,Qi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qi)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(ta.x=s.normal.x>0?e.max.x:e.min.x,ta.y=s.normal.y>0?e.max.y:e.min.y,ta.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ta)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const gh=new ft;class Jl{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];gh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new yr),i[s].setFromProjectionMatrix(gh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new yr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new Jl().copy(this)}}class Wu extends $t{constructor(e=[],t=Bi,i,s,r,a,l,o,c,h){super(e,t,i,s,r,a,l,o,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Kp extends $t{constructor(e,t,i,s,r,a,l,o,c){super(e,t,i,s,r,a,l,o,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class zs extends $t{constructor(e,t,i=Qn,s,r,a,l=Ct,o=Ct,c,h=pi,d=1){if(h!==pi&&h!==ii)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const p={width:e,height:t,depth:d};super(p,s,r,a,l,o,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new $l(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Xu extends zs{constructor(e,t=Qn,i=Bi,s,r,a=Ct,l=Ct,o,c=pi){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,l,o,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class qu extends $t{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Rr extends An{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const l=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const o=[],c=[],h=[],d=[];let p=0,m=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(o),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(d,2));function g(M,u,f,v,y,S,b,x,_,E,R){const w=S/_,F=b/E,D=S/2,P=b/2,U=x/2,k=_+1,Y=E+1;let B=0,J=0;const X=new G;for(let j=0;j<Y;j++){const ge=j*F-P;for(let Se=0;Se<k;Se++){const Ze=Se*w-D;X[M]=Ze*v,X[u]=ge*y,X[f]=U,c.push(X.x,X.y,X.z),X[M]=0,X[u]=0,X[f]=x>0?1:-1,h.push(X.x,X.y,X.z),d.push(Se/_),d.push(1-j/E),B+=1}}for(let j=0;j<E;j++)for(let ge=0;ge<_;ge++){const Se=p+ge+k*j,Ze=p+ge+k*(j+1),K=p+(ge+1)+k*(j+1),de=p+(ge+1)+k*j;o.push(Se,Ze,de),o.push(Ze,K,de),J+=6}l.addGroup(m,J,R),m+=J,p+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Rr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class jl extends An{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],l=[],o=[],c=new G,h=new Ye;a.push(0,0,0),l.push(0,0,1),o.push(.5,.5);for(let d=0,p=3;d<=t;d++,p+=3){const m=i+d/t*s;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),l.push(0,0,1),h.x=(a[p]/e+1)/2,h.y=(a[p+1]/e+1)/2,o.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Tt(a,3)),this.setAttribute("normal",new Tt(l,3)),this.setAttribute("uv",new Tt(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new jl(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class ec extends An{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:l,thetaLength:o};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],p=[],m=[];let g=0;const M=[],u=i/2;let f=0;v(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Tt(d,3)),this.setAttribute("normal",new Tt(p,3)),this.setAttribute("uv",new Tt(m,2));function v(){const S=new G,b=new G;let x=0;const _=(t-e)/i;for(let E=0;E<=r;E++){const R=[],w=E/r,F=w*(t-e)+e;for(let D=0;D<=s;D++){const P=D/s,U=P*o+l,k=Math.sin(U),Y=Math.cos(U);b.x=F*k,b.y=-w*i+u,b.z=F*Y,d.push(b.x,b.y,b.z),S.set(k,_,Y).normalize(),p.push(S.x,S.y,S.z),m.push(P,1-w),R.push(g++)}M.push(R)}for(let E=0;E<s;E++)for(let R=0;R<r;R++){const w=M[R][E],F=M[R+1][E],D=M[R+1][E+1],P=M[R][E+1];(e>0||R!==0)&&(h.push(w,F,P),x+=3),(t>0||R!==r-1)&&(h.push(F,D,P),x+=3)}c.addGroup(f,x,0),f+=x}function y(S){const b=g,x=new Ye,_=new G;let E=0;const R=S===!0?e:t,w=S===!0?1:-1;for(let D=1;D<=s;D++)d.push(0,u*w,0),p.push(0,w,0),m.push(.5,.5),g++;const F=g;for(let D=0;D<=s;D++){const U=D/s*o+l,k=Math.cos(U),Y=Math.sin(U);_.x=R*Y,_.y=u*w,_.z=R*k,d.push(_.x,_.y,_.z),p.push(0,w,0),x.x=k*.5+.5,x.y=Y*.5*w+.5,m.push(x.x,x.y),g++}for(let D=0;D<s;D++){const P=b+D,U=F+D;S===!0?h.push(U,U+1,P):h.push(U+1,U,P),E+=3}c.addGroup(f,E,S===!0?1:2),f+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ec(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Ba extends An{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,l=Math.floor(i),o=Math.floor(s),c=l+1,h=o+1,d=e/l,p=t/o,m=[],g=[],M=[],u=[];for(let f=0;f<h;f++){const v=f*p-a;for(let y=0;y<c;y++){const S=y*d-r;g.push(S,-v,0),M.push(0,0,1),u.push(y/l),u.push(1-f/o)}}for(let f=0;f<o;f++)for(let v=0;v<l;v++){const y=v+c*f,S=v+c*(f+1),b=v+1+c*(f+1),x=v+1+c*f;m.push(y,S,x),m.push(S,b,x)}this.setIndex(m),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(M,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ba(e.width,e.height,e.widthSegments,e.heightSegments)}}class tc extends An{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const l=[],o=[],c=[],h=[];let d=e;const p=(t-e)/s,m=new G,g=new Ye;for(let M=0;M<=s;M++){for(let u=0;u<=i;u++){const f=r+u/i*a;m.x=d*Math.cos(f),m.y=d*Math.sin(f),o.push(m.x,m.y,m.z),c.push(0,0,1),g.x=(m.x/t+1)/2,g.y=(m.y/t+1)/2,h.push(g.x,g.y)}d+=p}for(let M=0;M<s;M++){const u=M*(i+1);for(let f=0;f<i;f++){const v=f+u,y=v,S=v+i+1,b=v+i+2,x=v+1;l.push(y,S,x),l.push(S,b,x)}}this.setIndex(l),this.setAttribute("position",new Tt(o,3)),this.setAttribute("normal",new Tt(c,3)),this.setAttribute("uv",new Tt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tc(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class ka extends An{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:l},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const o=Math.min(a+l,Math.PI);let c=0;const h=[],d=new G,p=new G,m=[],g=[],M=[],u=[];for(let f=0;f<=i;f++){const v=[],y=f/i,S=a+y*l,b=e*Math.cos(S),x=Math.sqrt(e*e-b*b);let _=0;f===0&&a===0?_=.5/t:f===i&&o===Math.PI&&(_=-.5/t);for(let E=0;E<=t;E++){const R=E/t,w=s+R*r;d.x=-x*Math.cos(w),d.y=b,d.z=x*Math.sin(w),g.push(d.x,d.y,d.z),p.copy(d).normalize(),M.push(p.x,p.y,p.z),u.push(R+_,1-y),v.push(c++)}h.push(v)}for(let f=0;f<i;f++)for(let v=0;v<t;v++){const y=h[f][v+1],S=h[f][v],b=h[f+1][v],x=h[f+1][v+1];(f!==0||a>0)&&m.push(y,S,x),(f!==i-1||o<Math.PI)&&m.push(S,b,x)}this.setIndex(m),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(M,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ka(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Hs(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(_h(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(_h(s[0])){const r=[];for(let a=0,l=s.length;a<l;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function jt(n){const e={};for(let t=0;t<n.length;t++){const i=Hs(n[t]);for(const s in i)e[s]=i[s]}return e}function _h(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function $p(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Yu(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:tt.workingColorSpace}const Zu={clone:Hs,merge:jt};var Jp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ki extends wr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Jp,this.fragmentShader=jp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Hs(e.uniforms),this.uniformsGroups=$p(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new ke().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ye().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new St().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Oe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ft().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class e0 extends ki{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Qu extends wr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Al,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class t0 extends wr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=cp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class n0 extends wr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Ku extends fn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ke(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class i0 extends Ku{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(fn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Ro=new ft,vh=new G,Mh=new G;class s0{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ye(512,512),this.mapType=dn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new Ye(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;vh.setFromMatrixPosition(e.matrixWorld),t.position.copy(vh),Mh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Mh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Ro.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Ro,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,l=s?s.w/r.y:1,o=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===xr||e.reversedDepth?t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,.5,.5,0,0,0,1),t.multiply(Ro)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const na=new G,ia=new ls,kn=new G;class $u extends fn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(na,ia,kn),kn.x===1&&kn.y===1&&kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,kn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){const s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(na,ia,kn),kn.x===1&&kn.y===1&&kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,kn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const yi=new G,Sh=new Ye,xh=new Ye;class In extends $u{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Tl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(io*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Tl*2*Math.atan(Math.tan(io*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){yi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(yi.x,yi.y).multiplyScalar(-e/yi.z),yi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(yi.x,yi.y).multiplyScalar(-e/yi.z)}getViewSize(e,t){return this.getViewBounds(e,Sh,xh),t.subVectors(xh,Sh)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(io*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const o=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/o,t-=a.offsetY*i/c,s*=a.width/o,i*=a.height/c}const l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Ju extends $u{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,l=s+t,o=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,l-=h*this.view.offsetY,o=l-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class r0 extends s0{constructor(){super(new Ju(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class yh extends Ku{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(fn.DEFAULT_UP),this.updateMatrix(),this.target=new fn,this.shadow=new r0}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Es=-90,As=1;class nc extends fn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new In(Es,As,e,t);s.layers=this.layers,this.add(s);const r=new In(Es,As,e,t);r.layers=this.layers,this.add(r);const a=new In(Es,As,e,t);a.layers=this.layers,this.add(a);const l=new In(Es,As,e,t);l.layers=this.layers,this.add(l);const o=new In(Es,As,e,t);o.layers=this.layers,this.add(o);const c=new In(Es,As,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,l,o]=t;for(const c of t)this.remove(c);if(e===Nn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,l,o,c,h]=this.children,d=e.getRenderTarget(),p=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const M=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let u=!1;e.isWebGLRenderer===!0?u=e.state.buffers.depth.getReversed():u=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,3,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,4,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=M,e.setRenderTarget(i,5,s),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,p,m),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class a0 extends In{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function bh(n,e,t,i){const s=o0(i);switch(t){case Lu:return n*e;case ql:return n*e/s.components*s.byteLength;case Yl:return n*e/s.components*s.byteLength;case ss:return n*e*2/s.components*s.byteLength;case Zl:return n*e*2/s.components*s.byteLength;case Pu:return n*e*3/s.components*s.byteLength;case Xn:return n*e*4/s.components*s.byteLength;case Ql:return n*e*4/s.components*s.byteLength;case fa:case pa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ma:case ga:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ko:case Jo:return Math.max(n,16)*Math.max(e,8)/4;case Qo:case $o:return Math.max(n,8)*Math.max(e,8)/2;case jo:case el:case nl:case il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case tl:case ya:case sl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case rl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case al:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case ol:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ll:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case cl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case hl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case ul:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case dl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case fl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case pl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ml:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case gl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case _l:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case vl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Ml:case Sl:case xl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case yl:case bl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case ba:case El:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function o0(n){switch(n){case dn:case wu:return{byteLength:1,components:1};case Sr:case Ru:case Kn:return{byteLength:2,components:1};case Wl:case Xl:return{byteLength:2,components:4};case Qn:case Vl:case bn:return{byteLength:4,components:1};case Cu:case Fu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Gl}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Gl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function ju(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function l0(n){const e=new WeakMap;function t(o,c){const h=o.array,d=o.usage,p=h.byteLength,m=n.createBuffer();n.bindBuffer(c,m),n.bufferData(c,h,d),o.onUploadCallback();let g;if(h instanceof Float32Array)g=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=n.HALF_FLOAT;else if(h instanceof Uint16Array)g=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=n.SHORT;else if(h instanceof Uint32Array)g=n.UNSIGNED_INT;else if(h instanceof Int32Array)g=n.INT;else if(h instanceof Int8Array)g=n.BYTE;else if(h instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:m,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:p}}function i(o,c,h){const d=c.array,p=c.updateRanges;if(n.bindBuffer(h,o),p.length===0)n.bufferSubData(h,0,d);else{p.sort(s);let m=0;for(let g=1;g<p.length;g++){const M=p[m],u=p[g];u.start<=M.start+M.count+1?M.count=Math.max(M.count,u.start+u.count-M.start):(++m,p[m]=u)}p.length=m+1;for(let g=0,M=p.length;g<M;g++){const u=p[g];n.bufferSubData(h,u.start*d.BYTES_PER_ELEMENT,d,u.start,u.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o,c){return o.start-c.start}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(n.deleteBuffer(c.buffer),e.delete(o))}function l(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const h=e.get(o);if(h===void 0)e.set(o,t(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,o,c),h.version=o.version}}return{get:r,remove:a,update:l}}var c0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,h0=`#ifdef USE_ALPHAHASH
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
#endif`,u0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,d0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,f0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,p0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,m0=`#ifdef USE_AOMAP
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
#endif`,g0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_0=`#ifdef USE_BATCHING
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
#endif`,v0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,M0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,S0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,x0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,y0=`#ifdef USE_IRIDESCENCE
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
#endif`,b0=`#ifdef USE_BUMPMAP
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
#endif`,E0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,A0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,T0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,w0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,R0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,C0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,F0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,L0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,P0=`#define PI 3.141592653589793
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
} // validated`,D0=`vec3 transformedNormal = objectNormal;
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
#endif`,I0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,N0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,U0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,O0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,B0="gl_FragColor = linearToOutputTexel( gl_FragColor );",k0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,z0=`#ifdef USE_ENVMAP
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
#endif`,H0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,G0=`#ifdef USE_ENVMAP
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
#endif`,V0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,W0=`#ifdef USE_ENVMAP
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
#endif`,X0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,q0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Y0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Z0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Q0=`#ifdef USE_GRADIENTMAP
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
}`,K0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,J0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,j0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,em=`#ifdef USE_ANISOTROPY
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
#endif`,tm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,im=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rm=`PhysicalMaterial material;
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
#endif`,am=`uniform sampler2D dfgLUT;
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
}`,om=`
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
#endif`,lm=`#if defined( RE_IndirectDiffuse )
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
#endif`,cm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,um=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_m=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,vm=`#if defined( USE_POINTS_UV )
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
#endif`,Mm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Sm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ym=`#if defined( USE_MORPHCOLORS )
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
#endif`,bm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Em=`#ifdef USE_MORPHTARGETS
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
#endif`,Am=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Rm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Lm=`#ifdef USE_NORMALMAP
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
#endif`,Pm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Im=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Um=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Om=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Bm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,km=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Hm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Gm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,qm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ym=`float getShadowMask() {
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
}`,Zm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Qm=`#ifdef USE_SKINNING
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
#endif`,Km=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,$m=`#ifdef USE_SKINNING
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
#endif`,Jm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,eg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ng=`#ifdef USE_TRANSMISSION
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
#endif`,ig=`#ifdef USE_TRANSMISSION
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
#endif`,sg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,og=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const lg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cg=`uniform sampler2D t2D;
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
}`,hg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ug=`uniform float backgroundBlurriness;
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
}`,dg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pg=`#include <common>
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
}`,mg=`#if DEPTH_PACKING == 3200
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
}`,gg=`#define DISTANCE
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
}`,_g=`#define DISTANCE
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
}`,vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sg=`uniform float scale;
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
}`,xg=`uniform vec3 diffuse;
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
}`,yg=`#include <common>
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
}`,bg=`uniform vec3 diffuse;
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
}`,Eg=`#define LAMBERT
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
}`,Ag=`#define LAMBERT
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
}`,Tg=`#define MATCAP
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
}`,wg=`#define MATCAP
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
}`,Rg=`#define NORMAL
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
}`,Cg=`#define NORMAL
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
}`,Fg=`#define PHONG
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
}`,Lg=`#define PHONG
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
}`,Pg=`#define STANDARD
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
}`,Dg=`#define STANDARD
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
}`,Ig=`#define TOON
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
}`,Ng=`#define TOON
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
}`,Ug=`uniform float size;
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
}`,Og=`uniform vec3 diffuse;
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
}`,Bg=`#include <common>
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
}`,kg=`uniform vec3 color;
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
}`,zg=`uniform float rotation;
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
}`,Hg=`uniform vec3 diffuse;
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
}`,qe={alphahash_fragment:c0,alphahash_pars_fragment:h0,alphamap_fragment:u0,alphamap_pars_fragment:d0,alphatest_fragment:f0,alphatest_pars_fragment:p0,aomap_fragment:m0,aomap_pars_fragment:g0,batching_pars_vertex:_0,batching_vertex:v0,begin_vertex:M0,beginnormal_vertex:S0,bsdfs:x0,iridescence_fragment:y0,bumpmap_pars_fragment:b0,clipping_planes_fragment:E0,clipping_planes_pars_fragment:A0,clipping_planes_pars_vertex:T0,clipping_planes_vertex:w0,color_fragment:R0,color_pars_fragment:C0,color_pars_vertex:F0,color_vertex:L0,common:P0,defaultnormal_vertex:D0,displacementmap_pars_vertex:I0,displacementmap_vertex:N0,emissivemap_fragment:U0,emissivemap_pars_fragment:O0,colorspace_fragment:B0,colorspace_pars_fragment:k0,envmap_fragment:z0,envmap_common_pars_fragment:H0,envmap_pars_fragment:G0,envmap_pars_vertex:V0,envmap_physical_pars_fragment:em,envmap_vertex:W0,fog_vertex:X0,fog_pars_vertex:q0,fog_fragment:Y0,fog_pars_fragment:Z0,gradientmap_pars_fragment:Q0,lightmap_pars_fragment:K0,lights_lambert_fragment:$0,lights_lambert_pars_fragment:J0,lights_pars_begin:j0,lights_toon_fragment:tm,lights_toon_pars_fragment:nm,lights_phong_fragment:im,lights_phong_pars_fragment:sm,lights_physical_fragment:rm,lights_physical_pars_fragment:am,lights_fragment_begin:om,lights_fragment_maps:lm,lights_fragment_end:cm,lightprobes_pars_fragment:hm,logdepthbuf_fragment:um,logdepthbuf_pars_fragment:dm,logdepthbuf_pars_vertex:fm,logdepthbuf_vertex:pm,map_fragment:mm,map_pars_fragment:gm,map_particle_fragment:_m,map_particle_pars_fragment:vm,metalnessmap_fragment:Mm,metalnessmap_pars_fragment:Sm,morphinstance_vertex:xm,morphcolor_vertex:ym,morphnormal_vertex:bm,morphtarget_pars_vertex:Em,morphtarget_vertex:Am,normal_fragment_begin:Tm,normal_fragment_maps:wm,normal_pars_fragment:Rm,normal_pars_vertex:Cm,normal_vertex:Fm,normalmap_pars_fragment:Lm,clearcoat_normal_fragment_begin:Pm,clearcoat_normal_fragment_maps:Dm,clearcoat_pars_fragment:Im,iridescence_pars_fragment:Nm,opaque_fragment:Um,packing:Om,premultiplied_alpha_fragment:Bm,project_vertex:km,dithering_fragment:zm,dithering_pars_fragment:Hm,roughnessmap_fragment:Gm,roughnessmap_pars_fragment:Vm,shadowmap_pars_fragment:Wm,shadowmap_pars_vertex:Xm,shadowmap_vertex:qm,shadowmask_pars_fragment:Ym,skinbase_vertex:Zm,skinning_pars_vertex:Qm,skinning_vertex:Km,skinnormal_vertex:$m,specularmap_fragment:Jm,specularmap_pars_fragment:jm,tonemapping_fragment:eg,tonemapping_pars_fragment:tg,transmission_fragment:ng,transmission_pars_fragment:ig,uv_pars_fragment:sg,uv_pars_vertex:rg,uv_vertex:ag,worldpos_vertex:og,background_vert:lg,background_frag:cg,backgroundCube_vert:hg,backgroundCube_frag:ug,cube_vert:dg,cube_frag:fg,depth_vert:pg,depth_frag:mg,distance_vert:gg,distance_frag:_g,equirect_vert:vg,equirect_frag:Mg,linedashed_vert:Sg,linedashed_frag:xg,meshbasic_vert:yg,meshbasic_frag:bg,meshlambert_vert:Eg,meshlambert_frag:Ag,meshmatcap_vert:Tg,meshmatcap_frag:wg,meshnormal_vert:Rg,meshnormal_frag:Cg,meshphong_vert:Fg,meshphong_frag:Lg,meshphysical_vert:Pg,meshphysical_frag:Dg,meshtoon_vert:Ig,meshtoon_frag:Ng,points_vert:Ug,points_frag:Og,shadow_vert:Bg,shadow_frag:kg,sprite_vert:zg,sprite_frag:Hg};class ic extends Zn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Wu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Rr(5,5,5),r=new ki({name:"CubemapFromEquirect",uniforms:Hs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:rn,blending:Ps});r.uniforms.tEquirect.value=t;const a=new en(s,r),l=t.minFilter;return t.minFilter===Bs&&(t.minFilter=tn),new nc(1,10,this).update(e,a),t.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class ed{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new nc(1,10,null),this._boxMesh=new en(new Rr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===Bi||e.mapping===is?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ah(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Eh(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ah(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Eh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function wa(n,e,t){return new ic(n,{minFilter:Bs,generateMipmaps:e,type:Kn,colorSpace:Ea,depthBuffer:t})}function qs(n,e,t){return new ki({name:n,uniforms:e,vertexShader:qe.cube_vert,fragmentShader:t,side:rn,blending:Ps,depthTest:!1,depthWrite:!1})}function Eh(n){return qs(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ah(n){return qs(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const Gg=256,Th=256,Vg=512;class Wg{constructor(e){this._cubeMapGenerator=new ed(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(wl(6/r),16),Gg),l=Math.min(2*a,Th),o=2/l,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-o*o/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=wa(a,!1,!1),i.texture.minFilter=tn);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Xg());const p=this._blurMaterial.uniforms;return p.envMap.value=d.texture,p.falloff.value=-.5/(h*h),p.level.value=Math.log2(d.width/l),p.sourceSize.value=l,p.radius.value=a>16?Math.ceil(4*h/o):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===Bi||e.mapping===is?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(wl(s),Th),Vg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=wa(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function Xg(){return qs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const me={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},Vn={basic:{uniforms:jt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:qe.meshbasic_vert,fragmentShader:qe.meshbasic_frag},lambert:{uniforms:jt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ke(0)},envMapIntensity:{value:1}}]),vertexShader:qe.meshlambert_vert,fragmentShader:qe.meshlambert_frag},phong:{uniforms:jt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:qe.meshphong_vert,fragmentShader:qe.meshphong_frag},standard:{uniforms:jt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag},toon:{uniforms:jt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new ke(0)}}]),vertexShader:qe.meshtoon_vert,fragmentShader:qe.meshtoon_frag},matcap:{uniforms:jt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:qe.meshmatcap_vert,fragmentShader:qe.meshmatcap_frag},points:{uniforms:jt([me.points,me.fog]),vertexShader:qe.points_vert,fragmentShader:qe.points_frag},dashed:{uniforms:jt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qe.linedashed_vert,fragmentShader:qe.linedashed_frag},depth:{uniforms:jt([me.common,me.displacementmap]),vertexShader:qe.depth_vert,fragmentShader:qe.depth_frag},normal:{uniforms:jt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:qe.meshnormal_vert,fragmentShader:qe.meshnormal_frag},sprite:{uniforms:jt([me.sprite,me.fog]),vertexShader:qe.sprite_vert,fragmentShader:qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qe.background_vert,fragmentShader:qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:qe.backgroundCube_vert,fragmentShader:qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qe.cube_vert,fragmentShader:qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qe.equirect_vert,fragmentShader:qe.equirect_frag},distance:{uniforms:jt([me.common,me.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qe.distance_vert,fragmentShader:qe.distance_frag},shadow:{uniforms:jt([me.lights,me.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:qe.shadow_vert,fragmentShader:qe.shadow_frag}};Vn.physical={uniforms:jt([Vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag};const sa={r:0,b:0,g:0},qg=new ft,td=new Oe;td.set(-1,0,0,0,1,0,0,0,1);function Yg(n,e,t,i,s,r){const a=new ke(0);let l=s===!0?0:1,o,c,h=null,d=0,p=null,m=new WeakMap,g=null;function M(b){let x=b.isScene===!0?b.background:null;if(x&&x.isTexture){const _=x.mapping;(_===Bi||_===is||_===ua||_===da)&&b.backgroundBlurriness>0&&x.isPMREMTexture===!1?x=u(b):x=e.get(x)}return x}function u(b){const x=b.background;let _=m.get(b);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},m.set(b,_));const E=b.backgroundBlurriness;if(_.texture!==x||_.version!==x.pmremVersion||_.blurriness!==E){const R=x.image;if(!(R&&(x.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;g===null&&(g=new Wg(n)),_.renderTarget=g.fromTexture(x,E,_.renderTarget),_.texture!==x&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),x.addEventListener("dispose",_.onTextureDispose),_.texture=x),_.version=x.pmremVersion,_.blurriness=E}return _.renderTarget.texture}function f(b){let x=!1;const _=M(b);_===null?y(a,l):_&&_.isColor&&(y(_,1),x=!0);const E=n.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||x)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(b,x){const _=M(x);_&&_.isCubeTexture?(c===void 0&&(c=new en(new Rr(1,1,1),new ki({name:"BackgroundCubeMaterial",uniforms:Hs(Vn.backgroundCube.uniforms),vertexShader:Vn.backgroundCube.vertexShader,fragmentShader:Vn.backgroundCube.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,R,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(qg.makeRotationFromEuler(x.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(td),c.material.toneMapped=tt.getTransfer(_.colorSpace)!==ht,(h!==_||d!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,d=_.version,p=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(o===void 0&&(o=new en(new Ba(2,2),new ki({name:"BackgroundMaterial",uniforms:Hs(Vn.background.uniforms),vertexShader:Vn.background.vertexShader,fragmentShader:Vn.background.fragmentShader,side:ns,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(o)),o.material.uniforms.t2D.value=_,o.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,o.material.toneMapped=tt.getTransfer(_.colorSpace)!==ht,_.matrixAutoUpdate===!0&&_.updateMatrix(),o.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||d!==_.version||p!==n.toneMapping)&&(o.material.needsUpdate=!0,h=_,d=_.version,p=n.toneMapping),o.layers.enableAll(),b.unshift(o,o.geometry,o.material,0,0,null))}function y(b,x){b.getRGB(sa,Yu(n)),t.buffers.color.setClear(sa.r,sa.g,sa.b,x,r)}function S(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),m=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(b,x=1){a.set(b),l=x,y(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,y(a,l)},render:f,addToRenderList:v,dispose:S}}function Zg(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=p(null);let r=s,a=!1;function l(F,D,P,U,k){let Y=!1;const B=d(F,U,P,D);r!==B&&(r=B,c(r.object)),Y=m(F,U,P,k),Y&&g(F,U,P,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,S(F,D,P,U),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function o(){return n.createVertexArray()}function c(F){return n.bindVertexArray(F)}function h(F){return n.deleteVertexArray(F)}function d(F,D,P,U){const k=U.wireframe===!0;let Y=i[D.id];Y===void 0&&(Y={},i[D.id]=Y);const B=F.isInstancedMesh===!0?F.id:0;let J=Y[B];J===void 0&&(J={},Y[B]=J);let X=J[P.id];X===void 0&&(X={},J[P.id]=X);let j=X[k];return j===void 0&&(j=p(o()),X[k]=j),j}function p(F){const D=[],P=[],U=[];for(let k=0;k<t;k++)D[k]=0,P[k]=0,U[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:P,attributeDivisors:U,object:F,attributes:{},index:null}}function m(F,D,P,U){const k=r.attributes,Y=D.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){const ge=k[X];let Se=Y[X];if(Se===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(Se=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(Se=F.instanceColor)),ge===void 0||ge.attribute!==Se||Se&&ge.data!==Se.data)return!0;B++}return r.attributesNum!==B||r.index!==U}function g(F,D,P,U){const k={},Y=D.attributes;let B=0;const J=P.getAttributes();for(const X in J)if(J[X].location>=0){let ge=Y[X];ge===void 0&&(X==="instanceMatrix"&&F.instanceMatrix&&(ge=F.instanceMatrix),X==="instanceColor"&&F.instanceColor&&(ge=F.instanceColor));const Se={};Se.attribute=ge,ge&&ge.data&&(Se.data=ge.data),k[X]=Se,B++}r.attributes=k,r.attributesNum=B,r.index=U}function M(){const F=r.newAttributes;for(let D=0,P=F.length;D<P;D++)F[D]=0}function u(F){f(F,0)}function f(F,D){const P=r.newAttributes,U=r.enabledAttributes,k=r.attributeDivisors;P[F]=1,U[F]===0&&(n.enableVertexAttribArray(F),U[F]=1),k[F]!==D&&(n.vertexAttribDivisor(F,D),k[F]=D)}function v(){const F=r.newAttributes,D=r.enabledAttributes;for(let P=0,U=D.length;P<U;P++)D[P]!==F[P]&&(n.disableVertexAttribArray(P),D[P]=0)}function y(F,D,P,U,k,Y,B){B===!0?n.vertexAttribIPointer(F,D,P,k,Y):n.vertexAttribPointer(F,D,P,U,k,Y)}function S(F,D,P,U){M();const k=U.attributes,Y=P.getAttributes(),B=D.defaultAttributeValues;for(const J in Y){const X=Y[J];if(X.location>=0){let j=k[J];if(j===void 0&&(J==="instanceMatrix"&&F.instanceMatrix&&(j=F.instanceMatrix),J==="instanceColor"&&F.instanceColor&&(j=F.instanceColor)),j!==void 0){const ge=j.normalized,Se=j.itemSize,Ze=e.get(j);if(Ze===void 0)continue;const K=Ze.buffer,de=Ze.type,ye=Ze.bytesPerElement,Fe=de===n.INT||de===n.UNSIGNED_INT||j.gpuType===Vl;if(j.isInterleavedBufferAttribute){const _e=j.data,ze=_e.isInterleavedBuffer===!0?_e.stride:_e.itemSize,Dt=j.offset;if(_e.isInstancedInterleavedBuffer||_e.isInstancedBufferAttribute){for(let Pe=0;Pe<X.locationSize;Pe++)f(X.location+Pe,_e.meshPerAttribute);F.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=_e.meshPerAttribute*_e.count)}else for(let Pe=0;Pe<X.locationSize;Pe++)u(X.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,K);for(let Pe=0;Pe<X.locationSize;Pe++)y(X.location+Pe,Se/X.locationSize,de,ge,ze*ye,(Dt+Se/X.locationSize*Pe)*ye,Fe)}else{if(j.isInstancedBufferAttribute){for(let _e=0;_e<X.locationSize;_e++)f(X.location+_e,j.meshPerAttribute);F.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let _e=0;_e<X.locationSize;_e++)u(X.location+_e);n.bindBuffer(n.ARRAY_BUFFER,K);for(let _e=0;_e<X.locationSize;_e++)y(X.location+_e,Se/X.locationSize,de,ge,Se*ye,Se/X.locationSize*_e*ye,Fe)}}else if(B!==void 0){const ge=B[J];if(ge!==void 0)switch(ge.length){case 2:n.vertexAttrib2fv(X.location,ge);break;case 3:n.vertexAttrib3fv(X.location,ge);break;case 4:n.vertexAttrib4fv(X.location,ge);break;default:n.vertexAttrib1fv(X.location,ge)}}}}v()}function b(){R();for(const F in i){const D=i[F];for(const P in D){const U=D[P];for(const k in U){const Y=U[k];for(const B in Y)h(Y[B].object),delete Y[B];delete U[k]}}delete i[F]}}function x(F){if(i[F.id]===void 0)return;const D=i[F.id];for(const P in D){const U=D[P];for(const k in U){const Y=U[k];for(const B in Y)h(Y[B].object),delete Y[B];delete U[k]}}delete i[F.id]}function _(F){for(const D in i){const P=i[D];for(const U in P){const k=P[U];if(k[F.id]===void 0)continue;const Y=k[F.id];for(const B in Y)h(Y[B].object),delete Y[B];delete k[F.id]}}}function E(F){for(const D in i){const P=i[D],U=F.isInstancedMesh===!0?F.id:0,k=P[U];if(k!==void 0){for(const Y in k){const B=k[Y];for(const J in B)h(B[J].object),delete B[J];delete k[Y]}delete P[U],Object.keys(P).length===0&&delete i[D]}}}function R(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:R,resetDefaultState:w,dispose:b,releaseStatesOfGeometry:x,releaseStatesOfObject:E,releaseStatesOfProgram:_,initAttributes:M,enableAttribute:u,disableUnusedAttributes:v}}function Qg(n,e,t){let i;function s(o){i=o}function r(o,c){n.drawArrays(i,o,c),t.update(c,i,1)}function a(o,c,h){h!==0&&(n.drawArraysInstanced(i,o,c,h),t.update(c,i,h))}function l(o,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,o,0,c,0,h);let p=0;for(let m=0;m<h;m++)p+=c[m];t.update(p,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=l}function Kg(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Xn&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(_){const E=_===Kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==dn&&_!==bn&&!E&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function o(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=o(c);h!==c&&(Be("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const m=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),b=n.getParameter(n.MAX_SAMPLES),x=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:p,reversedDepthBuffer:d,maxTextures:m,maxVertexTextures:g,maxTextureSize:M,maxCubemapSize:u,maxAttributes:f,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:S,maxSamples:b,samples:x}}function $g(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new bi,l=new Oe,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(d,p){const m=d.length!==0||p||i!==0||s;return s=p,i=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,p){t=h(d,p,0)},this.setState=function(d,p,m){const g=d.clippingPlanes,M=d.clipIntersection,u=d.clipShadows,f=n.get(d);if(!s||g===null||g.length===0||r&&!u)r?h(null):c();else{const v=r?0:i,y=v*4;let S=f.clippingState||null;o.value=S,S=h(g,p,y,m);for(let b=0;b!==y;++b)S[b]=t[b];f.clippingState=S,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=v}};function c(){o.value!==t&&(o.value=t,o.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,p,m,g){const M=d!==null?d.length:0;let u=null;if(M!==0){if(u=o.value,g!==!0||u===null){const f=m+M*4,v=p.matrixWorldInverse;l.getNormalMatrix(v),(u===null||u.length<f)&&(u=new Float32Array(f));for(let y=0,S=m;y!==M;++y,S+=4)a.copy(d[y]).applyMatrix4(v,l),a.normal.toArray(u,S),u[S+3]=a.constant}o.value=u,o.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,u}}const wh=256,Jg=3,jg=20,nd=256,id=16,e1=3,t1=new G,n1=new ke;class Ra{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ed(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:l=t1}=r,o=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=o.autoClear,p=o.autoClearColor,m=o.autoClearDepth,g=o.autoClearStencil,M=e.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,M===null&&(e.background=o.getClearColor(n1));const u=new nc(i,s,h);return u.position.copy(l),u.update(o,e),o.autoClear=d,o.autoClearColor=p,o.autoClearDepth=m,o.autoClearStencil=g,e.background=M,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(wh,wl(e))}_fromTexture(e,t){e.mapping===Bi||e.mapping===is?this._setSize(e.image.length===0?wh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=wa(e,!1,!1),i=Math.log2(e)-Jg;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=wa(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=i1(),this._integrationMaterial=s1());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/id);for(let a=0;a<=i;a++){const l=Ra.lodToRoughness(a,i);if(a>i-e1)r.roughness.value=l,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const o=l>0?Math.log2(t)+.5*Math.log2(6/(nd*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=o,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=r1());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}}function i1(){return qs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${nd}u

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
	`)}function s1(){return qs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:id}},`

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
	`)}function r1(){return qs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jg}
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
	`)}function a1(n){let e=new WeakMap,t=new WeakMap,i=null;function s(p,m=!1){return p==null?null:m?a(p):r(p)}function r(p){if(p&&p.isTexture){const m=p.mapping;if(m===ua||m===da)if(e.has(p)){const g=e.get(p).texture;return l(g,p.mapping)}else{const g=p.image;if(g&&g.height>0){const M=new ic(g.height);return M.fromEquirectangularTexture(n,p),e.set(p,M),p.addEventListener("dispose",c),l(M.texture,p.mapping)}else return null}}return p}function a(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){const m=p.mapping,g=m===ua||m===da,M=m===Bi||m===is;if(g||M){let u=t.get(p);const f=u!==void 0?u.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==f)return i===null&&(i=new Ra(n)),u=g?i.fromEquirectangular(p,u):i.fromCubemap(p,u),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),u.texture;if(u!==void 0)return u.texture;{const v=p.image;return g&&v&&v.height>0||M&&v&&o(v)?(i===null&&(i=new Ra(n)),u=g?i.fromEquirectangular(p):i.fromCubemap(p),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),p.addEventListener("dispose",h),u.texture):null}}}return p}function l(p,m){return m===ua?p.mapping=Bi:m===da&&(p.mapping=is),p}function o(p){let m=0;const g=6;for(let M=0;M<g;M++)p[M]!==void 0&&m++;return m===g}function c(p){const m=p.target;m.removeEventListener("dispose",c);const g=e.get(m);g!==void 0&&(e.delete(m),g.dispose())}function h(p){const m=p.target;m.removeEventListener("dispose",h);const g=t.get(m);g!==void 0&&(t.delete(m),g.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function o1(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&ai("WebGLRenderer: "+i+" extension not supported."),s}}}function l1(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function l(g){o(g.target)}function o(g){g.index!==null&&e.remove(g.index);for(const u in g.attributes)e.remove(g.attributes[u]);g.removeEventListener("dispose",l),delete s[g.id],a.unregister(g);const M=r.get(g);M&&(e.remove(M),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,M){return s[M.id]!==void 0||(M.addEventListener("dispose",l),s[M.id]=new WeakRef(M),a.register(M,M.id,M),t.memory.geometries++),M}function h(g){const M=g.attributes;for(const u in M)e.update(M[u],n.ARRAY_BUFFER)}function d(g){const M=g.index,u=g.attributes.position;let f=0;if(u===void 0)return;const v=M!==null?M.count:u.count-1,y=u.count>=65535?Hu:zu,S=new y(Math.ceil(v/3)*6,1),b=S.array;if(M!==null){const _=M.array;f=M.version;for(let E=0,R=0;E<v;E+=3){const w=_[E+0],F=_[E+1],D=_[E+2];b[R++]=w,b[R++]=F,b[R++]=F,b[R++]=D,b[R++]=D,b[R++]=w}}else{f=u.version;for(let _=0,E=0;_<v;_+=3){const R=_+0,w=_+1,F=_+2;b[E++]=R,b[E++]=w,b[E++]=w,b[E++]=F,b[E++]=F,b[E++]=R}}S.version=f;const x=r.get(g);x&&e.remove(x),r.set(g,S)}function p(g){const M=r.get(g);if(M){const u=g.index;u!==null&&M.version<u.version&&d(g)}else d(g);return r.get(g)}function m(){for(const g in s){const M=s[g].deref();M!==void 0&&o(M)}}return{get:c,update:h,getWireframeAttribute:p,dispose:m}}function c1(n,e,t){let i;function s(d){i=d}let r,a;function l(d){r=d.type,a=d.bytesPerElement}function o(d,p){n.drawElements(i,p,r,d*a),t.update(p,i,1)}function c(d,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,d*a,m),t.update(p,i,m))}function h(d,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,d,0,m);let M=0;for(let u=0;u<m;u++)M+=p[u];t.update(M,i,1)}this.setMode=s,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=h}function h1(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,l){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=l*(r/3);break;case n.LINES:t.lines+=l*(r/2);break;case n.LINE_STRIP:t.lines+=l*(r-1);break;case n.LINE_LOOP:t.lines+=l*r;break;case n.POINTS:t.points+=l*r;break;default:ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function u1(n,e,t){const i=new WeakMap,s=new St;function r(a,l,o){const c=a.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,d=h!==void 0?h.length:0;let p=i.get(l);if(p===void 0||p.count!==d){let w=function(){E.dispose(),i.delete(l),l.removeEventListener("dispose",w)};var m=w;p!==void 0&&p.texture.dispose();const g=l.morphAttributes.position!==void 0,M=l.morphAttributes.normal!==void 0,u=l.morphAttributes.color!==void 0,f=l.morphAttributes.position||[],v=l.morphAttributes.normal||[],y=l.morphAttributes.color||[];let S=0;g===!0&&(S=1),M===!0&&(S=2),u===!0&&(S=3);let b=l.attributes.position.count*S,x=1;b>e.maxTextureSize&&(x=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);const _=new Float32Array(b*x*4*d),E=new Ou(_,b,x,d);E.type=bn,E.needsUpdate=!0;const R=S*4;for(let F=0;F<d;F++){const D=f[F],P=v[F],U=y[F],k=b*x*4*F;for(let Y=0;Y<D.count;Y++){const B=Y*R;g===!0&&(s.fromBufferAttribute(D,Y),_[k+B+0]=s.x,_[k+B+1]=s.y,_[k+B+2]=s.z,_[k+B+3]=0),M===!0&&(s.fromBufferAttribute(P,Y),_[k+B+4]=s.x,_[k+B+5]=s.y,_[k+B+6]=s.z,_[k+B+7]=0),u===!0&&(s.fromBufferAttribute(U,Y),_[k+B+8]=s.x,_[k+B+9]=s.y,_[k+B+10]=s.z,_[k+B+11]=U.itemSize===4?s.w:1)}}p={count:d,texture:E,size:new Ye(b,x)},i.set(l,p),l.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let u=0;u<c.length;u++)g+=c[u];const M=l.morphTargetsRelative?1:1-g;o.getUniforms().setValue(n,"morphTargetBaseInfluence",M),o.getUniforms().setValue(n,"morphTargetInfluences",c)}o.getUniforms().setValue(n,"morphTargetsTexture",p.texture,t),o.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}return{update:r}}function d1(n,e,t,i,s){let r=new WeakMap;function a(c){const h=s.render.frame,d=c.geometry,p=e.get(c,d);if(r.get(p)!==h&&(e.update(p),r.set(p,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==h&&(m.update(),r.set(m,h))}return p}function l(){r=new WeakMap}function o(c){const h=c.target;h.removeEventListener("dispose",o),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:l}}const f1={[Mu]:"LINEAR_TONE_MAPPING",[Su]:"REINHARD_TONE_MAPPING",[xu]:"CINEON_TONE_MAPPING",[yu]:"ACES_FILMIC_TONE_MAPPING",[Eu]:"AGX_TONE_MAPPING",[Au]:"NEUTRAL_TONE_MAPPING",[bu]:"CUSTOM_TONE_MAPPING"};function p1(n,e,t,i,s,r){const a=new Zn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let l=null,o=null,c=null;const h=new An;h.setAttribute("position",new Tt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Tt([0,2,0,0,2,0],2));const d=new e0({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),p=new en(h,d),m=new Ju(-1,1,1,-1,0,1);let g=null,M=null,u=!1,f,v=null,y=[],S=!1,b=performance.now();this.setSize=function(x,_){a.setSize(x,_),l!==null&&l.setSize(x,_),o!==null&&o.setSize(x,_);for(let E=0;E<y.length;E++){const R=y[E];R.setSize&&R.setSize(x,_)}},this.setEffects=function(x){y=x,S=y.length>0&&y[0].isRenderPass===!0;const _=a.width,E=a.height;y.length>0&&l===null&&(l=new Zn(_,E,{type:Kn,depthBuffer:!1,stencilBuffer:!1}),o=new Zn(_,E,{type:Kn,depthBuffer:!1,stencilBuffer:!1}));const R=s===!0&&y.some(w=>w.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&c===null&&(c=new zs(_,E),r===!0&&(c.format=ii,c.type=ks)),a.dispose(),a.depthTexture=R?c:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let w=0;w<y.length;w++){const F=y[w];F.setSize&&F.setSize(_,E),R&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(c)}},this.begin=function(x,_){if(u||x.toneMapping===ci&&y.length===0)return!1;if(v=_,_!==null){const E=_.width,R=_.height;(a.width!==E||a.height!==R)&&this.setSize(E,R)}return S===!1&&x.setRenderTarget(a),f=x.toneMapping,x.toneMapping=ci,!0},this.hasRenderPass=function(){return S},this.end=function(x){x.toneMapping=f,u=!0;const _=performance.now(),E=(_-b)/1e3;b=_;let R=a,w=l;for(let F=0;F<y.length;F++){const D=y[F];D.enabled!==!1&&(D.render(x,w,R,E),D.needsSwap!==!1&&(R=w,w=w===l?o:l))}if(g!==x.outputColorSpace||M!==x.toneMapping){g=x.outputColorSpace,M=x.toneMapping,d.defines={},tt.getTransfer(g)===ht&&(d.defines.SRGB_TRANSFER="");const F=f1[M];F&&(d.defines[F]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=R.texture,x.setRenderTarget(v),x.render(p,m),v=null,u=!1},this.isCompositing=function(){return u},this.dispose=function(){a.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const sd=new $t,rd=new zs(1,1),ad=new Xu(1),od=new Ou,ld=new Fp,cd=new Wu,Rh=[],Ch=[],Fh=new Float32Array(16),Lh=new Float32Array(9),Ph=new Float32Array(4);function Ys(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Rh[s];if(r===void 0&&(r=new Float32Array(s),Rh[s]=r),e!==0){i.toArray(r,0);for(let a=1,l=0;a!==e;++a)l+=t,n[a].toArray(r,l)}return r}function kt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function zt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function za(n,e){let t=Ch[e];t===void 0&&(t=new Int32Array(e),Ch[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function m1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function g1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;n.uniform2fv(this.addr,e),zt(t,e)}}function _1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(kt(t,e))return;n.uniform3fv(this.addr,e),zt(t,e)}}function v1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;n.uniform4fv(this.addr,e),zt(t,e)}}function M1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(kt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,i))return;Ph.set(i),n.uniformMatrix2fv(this.addr,!1,Ph),zt(t,i)}}function S1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(kt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,i))return;Lh.set(i),n.uniformMatrix3fv(this.addr,!1,Lh),zt(t,i)}}function x1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(kt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),zt(t,e)}else{if(kt(t,i))return;Fh.set(i),n.uniformMatrix4fv(this.addr,!1,Fh),zt(t,i)}}function y1(n,e){const t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function b1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;n.uniform2iv(this.addr,e),zt(t,e)}}function E1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(kt(t,e))return;n.uniform3iv(this.addr,e),zt(t,e)}}function A1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;n.uniform4iv(this.addr,e),zt(t,e)}}function T1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function w1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(kt(t,e))return;n.uniform2uiv(this.addr,e),zt(t,e)}}function R1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(kt(t,e))return;n.uniform3uiv(this.addr,e),zt(t,e)}}function C1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(kt(t,e))return;n.uniform4uiv(this.addr,e),zt(t,e)}}function Ha(n){return n.version===0&&(n.compareFunction=Nu,n.needsUpdate=!0),n}function F1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Ha(rd):r=sd,t.setTexture2D(e||r,s)}function L1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||ld,s)}function P1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Ha(ad):r=cd,t.setTextureCube(e||r,s)}function D1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||od,s)}function I1(n){switch(n){case 5126:return m1;case 35664:return g1;case 35665:return _1;case 35666:return v1;case 35674:return M1;case 35675:return S1;case 35676:return x1;case 5124:case 35670:return y1;case 35667:case 35671:return b1;case 35668:case 35672:return E1;case 35669:case 35673:return A1;case 5125:return T1;case 36294:return w1;case 36295:return R1;case 36296:return C1;case 35678:case 36198:case 36298:case 36306:case 35682:return F1;case 35679:case 36299:case 36307:return L1;case 35680:case 36300:case 36308:case 36293:return P1;case 36289:case 36303:case 36311:case 36292:return D1}}function N1(n,e){n.uniform1fv(this.addr,e)}function U1(n,e){const t=Ys(e,this.size,2);n.uniform2fv(this.addr,t)}function O1(n,e){const t=Ys(e,this.size,3);n.uniform3fv(this.addr,t)}function B1(n,e){const t=Ys(e,this.size,4);n.uniform4fv(this.addr,t)}function k1(n,e){const t=Ys(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function z1(n,e){const t=Ys(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function H1(n,e){const t=Ys(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function G1(n,e){n.uniform1iv(this.addr,e)}function V1(n,e){n.uniform2iv(this.addr,e)}function W1(n,e){n.uniform3iv(this.addr,e)}function X1(n,e){n.uniform4iv(this.addr,e)}function q1(n,e){n.uniform1uiv(this.addr,e)}function Y1(n,e){n.uniform2uiv(this.addr,e)}function Z1(n,e){n.uniform3uiv(this.addr,e)}function Q1(n,e){n.uniform4uiv(this.addr,e)}function K1(n,e,t){const i=this.cache,s=e.length,r=za(t,s);kt(i,r)||(n.uniform1iv(this.addr,r),zt(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ha(rd):a=sd;for(let l=0;l!==s;++l)t.setTexture2D(e[l]||a,r[l])}function $1(n,e,t){const i=this.cache,s=e.length,r=za(t,s);kt(i,r)||(n.uniform1iv(this.addr,r),zt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||ld,r[a])}function J1(n,e,t){const i=this.cache,s=e.length,r=za(t,s);kt(i,r)||(n.uniform1iv(this.addr,r),zt(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Ha(ad):a=cd;for(let l=0;l!==s;++l)t.setTextureCube(e[l]||a,r[l])}function j1(n,e,t){const i=this.cache,s=e.length,r=za(t,s);kt(i,r)||(n.uniform1iv(this.addr,r),zt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||od,r[a])}function e_(n){switch(n){case 5126:return N1;case 35664:return U1;case 35665:return O1;case 35666:return B1;case 35674:return k1;case 35675:return z1;case 35676:return H1;case 5124:case 35670:return G1;case 35667:case 35671:return V1;case 35668:case 35672:return W1;case 35669:case 35673:return X1;case 5125:return q1;case 36294:return Y1;case 36295:return Z1;case 36296:return Q1;case 35678:case 36198:case 36298:case 36306:case 35682:return K1;case 35679:case 36299:case 36307:return $1;case 35680:case 36300:case 36308:case 36293:return J1;case 36289:case 36303:case 36311:case 36292:return j1}}class t_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=I1(t.type)}}class n_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=e_(t.type)}}class i_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const l=s[r];l.setValue(e,t[l.id],i)}}}const Co=/(\w+)(\])?(\[|\.)?/g;function Dh(n,e){n.seq.push(e),n.map[e.id]=e}function s_(n,e,t){const i=n.name,s=i.length;for(Co.lastIndex=0;;){const r=Co.exec(i),a=Co.lastIndex;let l=r[1];const o=r[2]==="]",c=r[3];if(o&&(l=l|0),c===void 0||c==="["&&a+2===s){Dh(t,c===void 0?new t_(l,n,e):new n_(l,n,e));break}else{let d=t.map[l];d===void 0&&(d=new i_(l),Dh(t,d)),t=d}}}class _a{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const l=e.getActiveUniform(t,a),o=e.getUniformLocation(t,l.name);s_(l,o,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const l=t[r],o=i[l.id];o.needsUpdate!==!1&&l.setValue(e,o.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function Ih(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const r_=37297;let a_=0;function o_(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const l=a+1;i.push(`${l===e?">":" "} ${l}: ${t[a]}`)}return i.join(`
`)}const Nh=new Oe;function l_(n){tt._getMatrix(Nh,tt.workingColorSpace,n);const e=`mat3( ${Nh.elements.map(t=>t.toFixed(4))} )`;switch(tt.getTransfer(n)){case Aa:return[e,"LinearTransferOETF"];case ht:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Uh(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const l=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+o_(n.getShaderSource(e),l)}else return r}function c_(n,e){const t=l_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const h_={[Mu]:"Linear",[Su]:"Reinhard",[xu]:"Cineon",[yu]:"ACESFilmic",[Eu]:"AgX",[Au]:"Neutral",[bu]:"Custom"};function u_(n,e){const t=h_[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const ra=new G;function d_(){tt.getLuminanceCoefficients(ra);const n=ra.x.toFixed(4),e=ra.y.toFixed(4),t=ra.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function f_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(cr).join(`
`)}function p_(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function m_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let l=1;r.type===n.FLOAT_MAT2&&(l=2),r.type===n.FLOAT_MAT3&&(l=3),r.type===n.FLOAT_MAT4&&(l=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:l}}return t}function cr(n){return n!==""}function Oh(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Bh(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const g_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Rl(n){return n.replace(g_,__)}function __(n,e){const t=qe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Rl(t)}const v_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kh(n){return n.replace(v_,M_)}function M_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function zh(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const S_={[ha]:"SHADOWMAP_TYPE_PCF",[lr]:"SHADOWMAP_TYPE_VSM"};function x_(n){return S_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const y_={[is]:"ENVMAP_MODE_REFRACTION"};function b_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":y_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const E_={[vu]:"ENVMAP_BLENDING_MULTIPLY",[ap]:"ENVMAP_BLENDING_MIX",[op]:"ENVMAP_BLENDING_ADD"};function A_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":E_[n.combine]||"ENVMAP_BLENDING_NONE"}function T_(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,l=t.fragmentShader;const o=x_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=b_(t),d=A_(t),p=f_(t),m=p_(r),g=s.createProgram();let M,u,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),M.length>0&&(M+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(cr).join(`
`),u.length>0&&(u+=`
`)):(M=[zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(cr).join(`
`),u=[zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ci?"#define TONE_MAPPING":"",t.toneMapping!==ci?qe.tonemapping_pars_fragment:"",t.toneMapping!==ci?u_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qe.colorspace_pars_fragment,c_("linearToOutputTexel",t.outputColorSpace),d_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(cr).join(`
`)),a=Rl(a),a=Oh(a,t),a=Bh(a,t),l=Rl(l),l=Oh(l,t),l=Bh(l,t),a=kh(a),l=kh(l),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,M=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,u=["#define varying in",t.glslVersion===Yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const v=f+M+a,y=f+u+l,S=Ih(s,s.VERTEX_SHADER,v),b=Ih(s,s.FRAGMENT_SHADER,y);s.attachShader(g,S),s.attachShader(g,b),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function x(w){if(n.debug.checkShaderErrors){const F=s.getProgramInfoLog(g)||"",D=s.getShaderInfoLog(S)||"",P=s.getShaderInfoLog(b)||"",U=F.trim(),k=D.trim(),Y=P.trim();let B=!0,J=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,S,b);else{const X=Uh(s,S,"vertex"),j=Uh(s,b,"fragment");ot("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+U+`
`+X+`
`+j)}else U!==""?Be("WebGLProgram: Program Info Log:",U):(k===""||Y==="")&&(J=!1);J&&(w.diagnostics={runnable:B,programLog:U,vertexShader:{log:k,prefix:M},fragmentShader:{log:Y,prefix:u}})}s.deleteShader(S),s.deleteShader(b),_=new _a(s,g),E=m_(s,g)}let _;this.getUniforms=function(){return _===void 0&&x(this),_};let E;this.getAttributes=function(){return E===void 0&&x(this),E};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(g,r_)),R},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=a_++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=b,this}let w_=0;class R_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new C_(e),t.set(e,i)),i}}class C_{constructor(e){this.id=w_++,this.code=e,this.usedTimes=0}}function F_(n){return n===ss||n===ya||n===ba}function L_(n,e,t,i,s,r){const a=new Bu,l=new R_,o=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return o.add(_),_===0?"uv":`uv${_}`}function g(_,E,R,w,F,D){const P=w.fog,U=F.geometry,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?w.environment:null,Y=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,B=e.get(_.envMap||k,Y),J=p[_.type];let X=i.precision;_.precision!==null&&(X=i.getMaxPrecision(_.precision),X!==_.precision&&Be("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));const j=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ge=j!==void 0?j.length:0;let Se=0;U.morphAttributes.position!==void 0&&(Se=1),U.morphAttributes.normal!==void 0&&(Se=2),U.morphAttributes.color!==void 0&&(Se=3);let Ze,K,de,ye;if(J){const pe=Vn[J];Ze=pe.vertexShader,K=pe.fragmentShader}else{Ze=_.vertexShader,K=_.fragmentShader;const pe=l.getVertexShaderStage(_),Xe=l.getFragmentShaderStage(_);l.update(_,pe,Xe),de=pe.id,ye=Xe.id}const Fe=n.getRenderTarget(),_e=n.state.buffers.depth.getReversed(),ze=F.isInstancedMesh===!0,Dt=F.isBatchedMesh===!0,Pe=!!_.map,ct=!!_.matcap,xt=!!B,Je=xt&&B.isPMREMTexture===!0,Wt=!!_.aoMap,wt=!!_.lightMap,pn=!!_.bumpMap&&_.wireframe===!1,yt=!!_.normalMap,Tn=!!_.displacementMap,Xt=!!_.emissiveMap,on=!!_.metalnessMap,mn=!!_.roughnessMap,gn=_.anisotropy>0,N=_.clearcoat>0,_n=_.diffuseRoughness>0,bt=_.dispersion>0,Et=_.retroreflectivity>0,oe=_.iridescence>0,Ut=_.sheen>0,De=_.transmission>0,Ue=gn&&!!_.anisotropyMap,C=N&&!!_.clearcoatMap,A=N&&!!_.clearcoatNormalMap,z=N&&!!_.clearcoatRoughnessMap,ee=_n&&!!_.diffuseRoughnessMap,$=oe&&!!_.iridescenceMap,re=oe&&!!_.iridescenceThicknessMap,le=Ut&&!!_.sheenColorMap,Z=Ut&&!!_.sheenRoughnessMap,Q=!!_.specularMap,ae=!!_.specularColorMap,xe=!!_.specularIntensityMap,L=De&&!!_.transmissionMap,q=De&&!!_.thicknessMap,te=!!_.gradientMap,se=!!_.alphaMap,ue=_.alphaTest>0,fe=!!_.alphaHash,Ie=!!_.extensions;let ne=ci;_.toneMapped&&(Fe===null||Fe.isXRRenderTarget===!0)&&(ne=n.toneMapping);const Ve=Je?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Te={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:Ze,fragmentShader:K,defines:_.defines,customVertexShaderID:de,customFragmentShaderID:ye,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:Dt,batchingColor:Dt&&F._colorsTexture!==null,instancing:ze,instancingColor:ze&&F.instanceColor!==null,instancingMorph:ze&&F.morphTexture!==null,outputColorSpace:Fe===null?n.outputColorSpace:Fe.isXRRenderTarget===!0?Fe.texture.colorSpace:tt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Pe,matcap:ct,envMap:xt,envMapMode:xt&&B.mapping,envMapPMREM:Je,envMapMaxLod:Je?Ve.length-1:null,envMapSize:Je?Ve[0].width:null,aoMap:Wt,lightMap:wt,bumpMap:pn,normalMap:yt,displacementMap:Tn,emissiveMap:Xt,normalMapObjectSpace:yt&&_.normalMapType===hp,normalMapTangentSpace:yt&&_.normalMapType===Al,packedNormalMap:yt&&_.normalMapType===Al&&F_(_.normalMap.format),metalnessMap:on,roughnessMap:mn,anisotropy:gn,anisotropyMap:Ue,clearcoat:N,clearcoatMap:C,clearcoatNormalMap:A,clearcoatRoughnessMap:z,diffuseRoughness:_n,diffuseRoughnessMap:ee,dispersion:bt,retroreflection:Et,iridescence:oe,iridescenceMap:$,iridescenceThicknessMap:re,sheen:Ut,sheenColorMap:le,sheenRoughnessMap:Z,specularMap:Q,specularColorMap:ae,specularIntensityMap:xe,transmission:De,transmissionMap:L,thicknessMap:q,gradientMap:te,opaque:_.transparent===!1&&_.blending===pr&&_.alphaToCoverage===!1,alphaMap:se,alphaTest:ue,alphaHash:fe,combine:_.combine,mapUv:Pe&&m(_.map.channel),aoMapUv:Wt&&m(_.aoMap.channel),lightMapUv:wt&&m(_.lightMap.channel),bumpMapUv:pn&&m(_.bumpMap.channel),normalMapUv:yt&&m(_.normalMap.channel),displacementMapUv:Tn&&m(_.displacementMap.channel),emissiveMapUv:Xt&&m(_.emissiveMap.channel),metalnessMapUv:on&&m(_.metalnessMap.channel),roughnessMapUv:mn&&m(_.roughnessMap.channel),anisotropyMapUv:Ue&&m(_.anisotropyMap.channel),clearcoatMapUv:C&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:A&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&m(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&m(_.diffuseRoughnessMap.channel),iridescenceMapUv:$&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:re&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:le&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:Z&&m(_.sheenRoughnessMap.channel),specularMapUv:Q&&m(_.specularMap.channel),specularColorMapUv:ae&&m(_.specularColorMap.channel),specularIntensityMapUv:xe&&m(_.specularIntensityMap.channel),transmissionMapUv:L&&m(_.transmissionMap.channel),thicknessMapUv:q&&m(_.thicknessMap.channel),alphaMapUv:se&&m(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(yt||gn),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!U.attributes.uv&&(Pe||se),fog:!!P,useFog:_.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&yt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:_e,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:Se,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:ne,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&tt.getTransfer(_.map.colorSpace)===ht,decodeVideoTextureEmissive:Xt&&_.emissiveMap.isVideoTexture===!0&&tt.getTransfer(_.emissiveMap.colorSpace)===ht,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===ni,flipSided:_.side===rn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ie&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&_.extensions.multiDraw===!0||Dt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Te.vertexUv1s=o.has(1),Te.vertexUv2s=o.has(2),Te.vertexUv3s=o.has(3),o.clear(),Te}function M(_){const E=[];if(_.shaderID?E.push(_.shaderID):(E.push(_.customVertexShaderID),E.push(_.customFragmentShaderID)),_.defines!==void 0)for(const R in _.defines)E.push(R),E.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(u(E,_),f(E,_)),E.push(_.customProgramCacheKey),E.join()}function u(_,E){_.push(E.precision),_.push(E.outputColorSpace),_.push(E.envMapMode),_.push(E.envMapPMREM),_.push(E.envMapMaxLod),_.push(E.envMapSize),_.push(E.mapUv),_.push(E.alphaMapUv),_.push(E.lightMapUv),_.push(E.aoMapUv),_.push(E.bumpMapUv),_.push(E.normalMapUv),_.push(E.displacementMapUv),_.push(E.emissiveMapUv),_.push(E.metalnessMapUv),_.push(E.roughnessMapUv),_.push(E.anisotropyMapUv),_.push(E.clearcoatMapUv),_.push(E.clearcoatNormalMapUv),_.push(E.clearcoatRoughnessMapUv),_.push(E.diffuseRoughnessMapUv),_.push(E.iridescenceMapUv),_.push(E.iridescenceThicknessMapUv),_.push(E.sheenColorMapUv),_.push(E.sheenRoughnessMapUv),_.push(E.specularMapUv),_.push(E.specularColorMapUv),_.push(E.specularIntensityMapUv),_.push(E.transmissionMapUv),_.push(E.thicknessMapUv),_.push(E.combine),_.push(E.fogExp2),_.push(E.sizeAttenuation),_.push(E.morphTargetsCount),_.push(E.numSunLights),_.push(E.numDirLights),_.push(E.numPointLights),_.push(E.numSpotLights),_.push(E.numSpotLightMaps),_.push(E.numHemiLights),_.push(E.numRectAreaLights),_.push(E.numSunLightShadows),_.push(E.numDirLightShadows),_.push(E.numPointLightShadows),_.push(E.numSpotLightShadows),_.push(E.numSpotLightShadowsWithMaps),_.push(E.numLightProbeGrids),_.push(E.shadowMapType),_.push(E.toneMapping),_.push(E.numClippingPlanes),_.push(E.numClipIntersection),_.push(E.depthPacking)}function f(_,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.diffuseRoughness&&a.enable(25),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function v(_){const E=p[_.type];let R;if(E){const w=Vn[E];R=Zu.clone(w.uniforms)}else R=_.uniforms;return R}function y(_,E){let R=h.get(E);return R!==void 0?++R.usedTimes:(R=new T_(n,E,_,s),c.push(R),h.set(E,R)),R}function S(_){if(--_.usedTimes===0){const E=c.indexOf(_);c[E]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function b(_){l.remove(_)}function x(){l.dispose()}return{getParameters:g,getProgramCacheKey:M,getUniforms:v,acquireProgram:y,releaseProgram:S,releaseShaderCache:b,programs:c,dispose:x}}function P_(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let l=n.get(a);return l===void 0&&(l={},n.set(a,l)),l}function i(a){n.delete(a)}function s(a,l,o){n.get(a)[l]=o}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function D_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Hh(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Gh(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(p){let m=0;return p.isInstancedMesh&&(m+=2),p.isSkinnedMesh&&(m+=1),m}function l(p,m,g,M,u,f){let v=n[e];return v===void 0?(v={id:p.id,object:p,geometry:m,material:g,materialVariant:a(p),groupOrder:M,renderOrder:p.renderOrder,z:u,group:f},n[e]=v):(v.id=p.id,v.object=p,v.geometry=m,v.material=g,v.materialVariant=a(p),v.groupOrder=M,v.renderOrder=p.renderOrder,v.z=u,v.group=f),e++,v}function o(p,m,g,M,u,f,v){v.reversedDepth===!0&&(u=-u);const y=l(p,m,g,M,u,f);g.transmission>0?i.push(y):g.transparent===!0?s.push(y):t.push(y)}function c(p,m,g,M,u,f){const v=l(p,m,g,M,u,f);g.transmission>0?i.unshift(v):g.transparent===!0?s.unshift(v):t.unshift(v)}function h(p,m){t.length>1&&t.sort(p||D_),i.length>1&&i.sort(m||Hh),s.length>1&&s.sort(m||Hh)}function d(){for(let p=e,m=n.length;p<m;p++){const g=n[p];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:c,finish:d,sort:h}}function I_(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new Gh,n.set(i,[a])):s>=r.length?(a=new Gh,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function N_(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new G,color:new ke};break;case"SpotLight":t={position:new G,direction:new G,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function U_(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let O_=0;function B_(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function k_(n){const e=new N_,t=U_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new G,r=new ft,a=new ft;function l(c){let h=0,d=0,p=0,m=0,g=0,M=0,u=0,f=0,v=0,y=0,S=0,b=0,x=0,_=0,E=0,R=0;c.sort(B_);for(let F=0,D=c.length;F<D;F++){const P=c[F],U=P.color,k=P.intensity,Y=P.distance;let B=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ss?B=P.shadow.map.texture:B=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=U.r*k,d+=U.g*k,p+=U.b*k;else if(P.isSunLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[g]=j,i.sunShadowMap[g]=B;const ge=X.getViewportCount();for(let Se=0;Se<ge;Se++)i.sunShadowMatrix[M+Se]=X.getMatrix(Se),i.sunShadowCascade[M+Se]=X._cascadeData[Se];M+=ge,g++}i.sun[m]=J,m++}else if(P.isDirectionalLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.directionalShadow[u]=j,i.directionalShadowMap[u]=B,i.directionalShadowMatrix[u]=P.shadow.matrix,b++}i.directional[u]=J,u++}else if(P.isSpotLight){const J=e.get(P);J.position.setFromMatrixPosition(P.matrixWorld),J.color.copy(U).multiplyScalar(k),J.distance=Y,J.coneCos=Math.cos(P.angle),J.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),J.decay=P.decay,i.spot[v]=J;const X=P.shadow;if(P.map&&(i.spotLightMap[E]=P.map,E++,X.updateMatrices(P),P.castShadow&&R++),i.spotLightMatrix[v]=X.matrix,P.castShadow){const j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.spotShadow[v]=j,i.spotShadowMap[v]=B,_++}v++}else if(P.isRectAreaLight){const J=e.get(P);J.color.copy(U).multiplyScalar(k),J.halfWidth.set(P.width*.5,0,0),J.halfHeight.set(0,P.height*.5,0),i.rectArea[y]=J,y++}else if(P.isPointLight){const J=e.get(P);if(J.color.copy(P.color).multiplyScalar(P.intensity),J.distance=P.distance,J.decay=P.decay,P.castShadow){const X=P.shadow,j=t.get(P);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,i.pointShadow[f]=j,i.pointShadowMap[f]=B,i.pointShadowMatrix[f]=P.shadow.matrix,x++}i.point[f]=J,f++}else if(P.isHemisphereLight){const J=e.get(P);J.skyColor.copy(P.color).multiplyScalar(k),J.groundColor.copy(P.groundColor).multiplyScalar(k),i.hemi[S]=J,S++}}y>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=p;const w=i.hash;(w.sunLength!==m||w.directionalLength!==u||w.pointLength!==f||w.spotLength!==v||w.rectAreaLength!==y||w.hemiLength!==S||w.numSunShadows!==g||w.numDirectionalShadows!==b||w.numPointShadows!==x||w.numSpotShadows!==_||w.numSpotMaps!==E)&&(i.sun.length=m,i.directional.length=u,i.spot.length=v,i.rectArea.length=y,i.point.length=f,i.hemi.length=S,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.directionalShadowMatrix.length=b,i.pointShadow.length=x,i.pointShadowMap.length=x,i.pointShadowMatrix.length=x,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+E-R,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=R,w.sunLength=m,w.directionalLength=u,w.pointLength=f,w.spotLength=v,w.rectAreaLength=y,w.hemiLength=S,w.numSunShadows=g,w.numDirectionalShadows=b,w.numPointShadows=x,w.numSpotShadows=_,w.numSpotMaps=E,i.version=O_++)}function o(c,h){let d=0,p=0,m=0,g=0,M=0,u=0;const f=h.matrixWorldInverse;for(let v=0,y=c.length;v<y;v++){const S=c[v];if(S.isSunLight){const b=i.sun[d];b.direction.setFromMatrixPosition(S.matrixWorld),b.direction.transformDirection(f),d++}else if(S.isDirectionalLight){const b=i.directional[p];b.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(f),p++}else if(S.isSpotLight){const b=i.spot[g];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(f),b.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(f),g++}else if(S.isRectAreaLight){const b=i.rectArea[M];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(f),a.identity(),r.copy(S.matrixWorld),r.premultiply(f),a.extractRotation(r),b.halfWidth.set(S.width*.5,0,0),b.halfHeight.set(0,S.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),M++}else if(S.isPointLight){const b=i.point[m];b.position.setFromMatrixPosition(S.matrixWorld),b.position.applyMatrix4(f),m++}else if(S.isHemisphereLight){const b=i.hemi[u];b.direction.setFromMatrixPosition(S.matrixWorld),b.direction.transformDirection(f),u++}}}return{setup:l,setupView:o,state:i}}function Vh(n){const e=new k_(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function l(d){i.push(d)}function o(){e.setup(t),s.sort((d,p)=>d.priority-p.priority||d.id-p.id)}function c(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:o,setupLightsView:c,pushLight:a,pushShadow:l}}function z_(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let l;return a===void 0?(l=new Vh(n),e.set(s,[l])):r>=a.length?(l=new Vh(n),a.push(l)):l=a[r],l}function i(){e=new WeakMap}return{get:t,dispose:i}}const H_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,G_=`uniform sampler2D shadow_pass;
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
}`,V_=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],W_=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Wh=new ft,nr=new G,Fo=new G;function X_(n,e,t){let i=new yr;const s=new Ye,r=new Ye,a=new St,l=new t0,o=new n0,c={},h=t.maxTextureSize,d={[ns]:rn,[rn]:ns,[ni]:ni},p=new ki({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:H_,fragmentShader:G_}),m=p.clone();m.defines.HORIZONTAL_PASS=1;const g=new An;g.setAttribute("position",new Ii(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new en(g,p),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ha;let f=this.type;this.render=function(x,_,E){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||x.length===0)return;this.type===Hf&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ha);const R=n.getRenderTarget(),w=n.getActiveCubeFace(),F=n.getActiveMipmapLevel(),D=n.state;D.setBlending(Ps),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const P=f!==this.type;P&&_.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(k=>k.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,k=x.length;U<k;U++){const Y=x[U],B=Y.shadow;if(B===void 0){Be("WebGLShadowMap:",Y,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const J=B.getFrameExtents();s.multiply(J),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,B.mapSize.y=r.y));const X=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=X,B.map===null||P===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===lr){if(Y.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Zn(s.x,s.y,{format:ss,type:Kn,minFilter:tn,magFilter:tn,generateMipmaps:!1}),B.map.texture.name=Y.name+".shadowMap",B.map.depthTexture=new zs(s.x,s.y,bn),B.map.depthTexture.name=Y.name+".shadowMapDepth",B.map.depthTexture.format=pi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ct,B.map.depthTexture.magFilter=Ct}else Y.isPointLight?(B.map=new ic(s.x),B.map.depthTexture=new Xu(s.x,Qn)):(B.map=new Zn(s.x,s.y),B.map.depthTexture=new zs(s.x,s.y,Qn)),B.map.depthTexture.name=Y.name+".shadowMap",B.map.depthTexture.format=pi,this.type===ha?(B.map.depthTexture.compareFunction=X?Iu:Du,B.map.depthTexture.minFilter=tn,B.map.depthTexture.magFilter=tn):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ct,B.map.depthTexture.magFilter=Ct);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);const j=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();Y.isPointLight!==!0&&B.updateMatrices(Y,E);const ge=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:E.layers;for(let Se=0;Se<j;Se++){const Ze=B.getCamera(Se);if(Y.isPointLight){const K=B.camera,de=B.matrix,ye=Y.distance||K.far;ye!==K.far&&(K.far=ye,K.updateProjectionMatrix()),nr.setFromMatrixPosition(Y.matrixWorld),K.position.copy(nr),Fo.copy(K.position),Fo.add(V_[Se]),K.up.copy(W_[Se]),K.lookAt(Fo),K.updateMatrixWorld(),de.makeTranslation(-nr.x,-nr.y,-nr.z),Wh.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Wh,K.coordinateSystem,K.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,Se),n.clear();else{Se===0&&(n.setRenderTarget(B.map),n.clear());const K=B.getViewport(Se);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),D.viewport(a)}i=B.getFrustum(Se),S(_,E,Ze,Y,ge,this.type)}B.isPointLightShadow!==!0&&this.type===lr&&v(B,E),B.needsUpdate=!1}f=this.type,u.needsUpdate=!1,n.setRenderTarget(R,w,F)};function v(x,_){const E=e.update(M);p.defines.VSM_SAMPLES!==x.blurSamples&&(p.defines.VSM_SAMPLES=x.blurSamples,m.defines.VSM_SAMPLES=x.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),x.mapPass===null?x.mapPass=new Zn(s.x,s.y,{format:ss,type:Kn}):(x.mapPass.width!==x.map.width||x.mapPass.height!==x.map.height)&&x.mapPass.setSize(x.map.width,x.map.height),p.uniforms.shadow_pass.value=x.map.depthTexture,p.uniforms.resolution.value.set(x.map.width,x.map.height),p.uniforms.radius.value=x.radius,n.setRenderTarget(x.mapPass),n.clear(),n.renderBufferDirect(_,null,E,p,M,null),m.uniforms.shadow_pass.value=x.mapPass.texture,m.uniforms.resolution.value.set(x.map.width,x.map.height),m.uniforms.radius.value=x.radius,n.setRenderTarget(x.map),n.clear(),n.renderBufferDirect(_,null,E,m,M,null)}function y(x,_,E,R){let w=null;const F=E.isPointLight===!0?x.customDistanceMaterial:x.customDepthMaterial;if(F!==void 0)w=F;else if(w=E.isPointLight===!0?o:l,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const D=w.uuid,P=_.uuid;let U=c[D];U===void 0&&(U={},c[D]=U);let k=U[P];k===void 0&&(k=w.clone(),U[P]=k,_.addEventListener("dispose",b)),w=k}if(w.visible=_.visible,w.wireframe=_.wireframe,R===lr?w.side=_.shadowSide!==null?_.shadowSide:_.side:w.side=_.shadowSide!==null?_.shadowSide:d[_.side],w.alphaMap=_.alphaMap,w.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,w.map=_.map,w.clipShadows=_.clipShadows,w.clippingPlanes=_.clippingPlanes,w.clipIntersection=_.clipIntersection,w.displacementMap=_.displacementMap,w.displacementScale=_.displacementScale,w.displacementBias=_.displacementBias,w.wireframeLinewidth=_.wireframeLinewidth,w.linewidth=_.linewidth,E.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const D=n.properties.get(w);D.light=E}return w}function S(x,_,E,R,w,F){if(x.visible===!1)return;if(x.layers.test(w)&&(x.isMesh||x.isLine||x.isPoints)&&(x.castShadow||x.receiveShadow&&F===lr)&&(!x.frustumCulled||x.intersectsFrustum(i))){x.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,x.matrixWorld);const U=e.update(x),k=x.material;if(Array.isArray(k)){const Y=U.groups;for(let B=0,J=Y.length;B<J;B++){const X=Y[B],j=k[X.materialIndex];if(j&&j.visible){const ge=y(x,j,R,F);x.onBeforeShadow(n,x,_,E,U,ge,X),n.renderBufferDirect(E,null,U,ge,x,X),x.onAfterShadow(n,x,_,E,U,ge,X)}}}else if(k.visible){const Y=y(x,k,R,F);x.onBeforeShadow(n,x,_,E,U,Y,null),n.renderBufferDirect(E,null,U,Y,x,null),x.onAfterShadow(n,x,_,E,U,Y,null)}}const P=x.children;for(let U=0,k=P.length;U<k;U++)S(P[U],_,E,R,w,F)}function b(x){x.target.removeEventListener("dispose",b);for(const E in c){const R=c[E],w=x.target.uuid;w in R&&(R[w].dispose(),delete R[w])}}}function q_(n,e){function t(){let L=!1;const q=new St;let te=null;const se=new St(0,0,0,0);return{setMask:function(ue){te!==ue&&!L&&(n.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){L=ue},setClear:function(ue,fe,Ie,ne,Ve){Ve===!0&&(ue*=ne,fe*=ne,Ie*=ne),q.set(ue,fe,Ie,ne),se.equals(q)===!1&&(n.clearColor(ue,fe,Ie,ne),se.copy(q))},reset:function(){L=!1,te=null,se.set(-1,0,0,0)}}}function i(){let L=!1,q=!1,te=null,se=null,ue=null;return{setReversed:function(fe){if(q!==fe){const Ie=e.get("EXT_clip_control");fe?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),q=fe;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return q},setTest:function(fe){fe?_e(n.DEPTH_TEST):ze(n.DEPTH_TEST)},setMask:function(fe){te!==fe&&!L&&(n.depthMask(fe),te=fe)},setFunc:function(fe){if(q&&(fe=xp[fe]),se!==fe){switch(fe){case zo:n.depthFunc(n.NEVER);break;case Ho:n.depthFunc(n.ALWAYS);break;case Go:n.depthFunc(n.LESS);break;case Mr:n.depthFunc(n.LEQUAL);break;case Vo:n.depthFunc(n.EQUAL);break;case Wo:n.depthFunc(n.GEQUAL);break;case Xo:n.depthFunc(n.GREATER);break;case qo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}se=fe}},setLocked:function(fe){L=fe},setClear:function(fe){ue!==fe&&(ue=fe,q&&(fe=1-fe),n.clearDepth(fe))},reset:function(){L=!1,te=null,se=null,ue=null,q=!1}}}function s(){let L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,Ve=null;return{setTest:function(Te){L||(Te?_e(n.STENCIL_TEST):ze(n.STENCIL_TEST))},setMask:function(Te){q!==Te&&!L&&(n.stencilMask(Te),q=Te)},setFunc:function(Te,pe,Xe){(te!==Te||se!==pe||ue!==Xe)&&(n.stencilFunc(Te,pe,Xe),te=Te,se=pe,ue=Xe)},setOp:function(Te,pe,Xe){(fe!==Te||Ie!==pe||ne!==Xe)&&(n.stencilOp(Te,pe,Xe),fe=Te,Ie=pe,ne=Xe)},setLocked:function(Te){L=Te},setClear:function(Te){Ve!==Te&&(n.clearStencil(Te),Ve=Te)},reset:function(){L=!1,q=null,te=null,se=null,ue=null,fe=null,Ie=null,ne=null,Ve=null}}}const r=new t,a=new i,l=new s;let o={};const c=new WeakMap;let h={},d={},p={},m=new WeakMap,g=[],M=null,u=!1,f=null,v=null,y=null,S=null,b=null,x=null,_=null,E=new ke(0,0,0),R=0,w=!1,F=null,D=null,P=null,U=null,k=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,J=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),B=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),B=J>=2);let j=null,ge={};const Se=n.getParameter(n.SCISSOR_BOX),Ze=n.getParameter(n.VIEWPORT),K=new St().fromArray(Se),de=new St().fromArray(Ze);function ye(L,q,te,se){const ue=new Uint8Array(4),fe=n.createTexture();n.bindTexture(L,fe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ie=0;Ie<te;Ie++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(q,0,n.RGBA,1,1,se,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(q+Ie,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return fe}const Fe={};Fe[n.TEXTURE_2D]=ye(n.TEXTURE_2D,n.TEXTURE_2D,1),Fe[n.TEXTURE_CUBE_MAP]=ye(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Fe[n.TEXTURE_2D_ARRAY]=ye(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Fe[n.TEXTURE_3D]=ye(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),_e(n.DEPTH_TEST),a.setFunc(Mr),yt(!1),Tn(Hc),_e(n.CULL_FACE),wt(Ps);function _e(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function ze(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function Dt(L,q){return L===n.FRAMEBUFFER?p[n.DRAW_FRAMEBUFFER]===q&&p[n.READ_FRAMEBUFFER]===q?!1:(n.bindFramebuffer(n.FRAMEBUFFER,q),p[n.DRAW_FRAMEBUFFER]=q,p[n.READ_FRAMEBUFFER]=q,!0):p[L]===q?!1:(n.bindFramebuffer(L,q),p[L]=q,!0)}function Pe(L){return L===n.FRAMEBUFFER&&(L=n.DRAW_FRAMEBUFFER),p[L]||null}function ct(L,q){let te=g,se=!1;if(L){te=m.get(q),te===void 0&&(te=[],m.set(q,te));const ue=L.textures;if(te.length!==ue.length||te[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ie=ue.length;fe<Ie;fe++)te[fe]=n.COLOR_ATTACHMENT0+fe;te.length=ue.length,se=!0}}else te[0]!==n.BACK&&(te[0]=n.BACK,se=!0);se&&n.drawBuffers(te)}function xt(L){return M!==L?(n.useProgram(L),M=L,!0):!1}const Je={[ws]:n.FUNC_ADD,[Vf]:n.FUNC_SUBTRACT,[Wf]:n.FUNC_REVERSE_SUBTRACT};Je[Xf]=n.MIN,Je[qf]=n.MAX;const Wt={[Yf]:n.ZERO,[Zf]:n.ONE,[Qf]:n.SRC_COLOR,[gu]:n.SRC_ALPHA,[tp]:n.SRC_ALPHA_SATURATE,[jf]:n.DST_COLOR,[$f]:n.DST_ALPHA,[Kf]:n.ONE_MINUS_SRC_COLOR,[_u]:n.ONE_MINUS_SRC_ALPHA,[ep]:n.ONE_MINUS_DST_COLOR,[Jf]:n.ONE_MINUS_DST_ALPHA,[np]:n.CONSTANT_COLOR,[ip]:n.ONE_MINUS_CONSTANT_COLOR,[sp]:n.CONSTANT_ALPHA,[rp]:n.ONE_MINUS_CONSTANT_ALPHA};function wt(L,q,te,se,ue,fe,Ie,ne,Ve,Te){if(L===Ps){u===!0&&(ze(n.BLEND),u=!1);return}if(u===!1&&(_e(n.BLEND),u=!0),L!==Gf){if(L!==f||Te!==w){if((v!==ws||b!==ws)&&(n.blendEquation(n.FUNC_ADD),v=ws,b=ws),Te)switch(L){case pr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gc:n.blendFunc(n.ONE,n.ONE);break;case Vc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Wc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ot("WebGLState: Invalid blending: ",L);break}else switch(L){case pr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Gc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Vc:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Wc:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",L);break}y=null,S=null,x=null,_=null,E.set(0,0,0),R=0,f=L,w=Te}return}ue=ue||q,fe=fe||te,Ie=Ie||se,(q!==v||ue!==b)&&(n.blendEquationSeparate(Je[q],Je[ue]),v=q,b=ue),(te!==y||se!==S||fe!==x||Ie!==_)&&(n.blendFuncSeparate(Wt[te],Wt[se],Wt[fe],Wt[Ie]),y=te,S=se,x=fe,_=Ie),(ne.equals(E)===!1||Ve!==R)&&(n.blendColor(ne.r,ne.g,ne.b,Ve),E.copy(ne),R=Ve),f=L,w=!1}function pn(L,q){L.side===ni?ze(n.CULL_FACE):_e(n.CULL_FACE);let te=L.side===rn;q&&(te=!te),yt(te),L.blending===pr&&L.transparent===!1?wt(Ps):wt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);const se=L.stencilWrite;l.setTest(se),se&&(l.setMask(L.stencilWriteMask),l.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),l.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),on(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?_e(n.SAMPLE_ALPHA_TO_COVERAGE):ze(n.SAMPLE_ALPHA_TO_COVERAGE)}function yt(L){F!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),F=L)}function Tn(L){L!==kf?(_e(n.CULL_FACE),L!==D&&(L===Hc?n.cullFace(n.BACK):L===zf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ze(n.CULL_FACE),D=L}function Xt(L){L!==P&&(B&&n.lineWidth(L),P=L)}function on(L,q,te){L?(_e(n.POLYGON_OFFSET_FILL),(U!==q||k!==te)&&(U=q,k=te,a.getReversed()&&(q=-q,te=-te),n.polygonOffset(q,te))):ze(n.POLYGON_OFFSET_FILL)}function mn(L){L?_e(n.SCISSOR_TEST):ze(n.SCISSOR_TEST)}function gn(L){L===void 0&&(L=n.TEXTURE0+Y-1),j!==L&&(n.activeTexture(L),j=L)}function N(L,q,te){te===void 0&&(j===null?te=n.TEXTURE0+Y-1:te=j);let se=ge[te];se===void 0&&(se={type:void 0,texture:void 0},ge[te]=se),(se.type!==L||se.texture!==q)&&(j!==te&&(n.activeTexture(te),j=te),n.bindTexture(L,q||Fe[L]),se.type=L,se.texture=q)}function _n(){const L=ge[j];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function bt(){try{n.compressedTexImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Et(){try{n.compressedTexImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function oe(){try{n.texSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Ut(){try{n.texSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function De(){try{n.compressedTexSubImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function Ue(){try{n.compressedTexSubImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function C(){try{n.texStorage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function A(){try{n.texStorage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function z(){try{n.texImage2D(...arguments)}catch(L){ot("WebGLState:",L)}}function ee(){try{n.texImage3D(...arguments)}catch(L){ot("WebGLState:",L)}}function $(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function re(L,q){d[L]!==q&&(n.pixelStorei(L,q),d[L]=q)}function le(L){K.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),K.copy(L))}function Z(L){de.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),de.copy(L))}function Q(L,q){let te=c.get(q);te===void 0&&(te=new WeakMap,c.set(q,te));let se=te.get(L);se===void 0&&(se=n.getUniformBlockIndex(q,L.name),n.uniformBlockBinding(q,se,se),te.set(L,se))}function ae(L,q,te){const ue=c.get(q).get(L);o[ue]!==te&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,te),o[ue]=te)}function xe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},j=null,ge={},p={},o={},m=new WeakMap,g=[],M=null,u=!1,f=null,v=null,y=null,S=null,b=null,x=null,_=null,E=new ke(0,0,0),R=0,w=!1,F=null,D=null,P=null,U=null,k=null,K.set(0,0,n.canvas.width,n.canvas.height),de.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:_e,disable:ze,bindFramebuffer:Dt,getBoundFramebuffer:Pe,drawBuffers:ct,useProgram:xt,setBlending:wt,setMaterial:pn,setFlipSided:yt,setCullFace:Tn,setLineWidth:Xt,setPolygonOffset:on,setScissorTest:mn,activeTexture:gn,bindTexture:N,unbindTexture:_n,compressedTexImage2D:bt,compressedTexImage3D:Et,texImage2D:z,texImage3D:ee,pixelStorei:re,getParameter:$,updateUBOMapping:Q,uniformBlockBinding:ae,texStorage2D:C,texStorage3D:A,texSubImage2D:oe,texSubImage3D:Ut,compressedTexSubImage2D:De,compressedTexSubImage3D:Ue,scissor:le,viewport:Z,reset:xe}}function Y_(n,e,t,i,s,r,a){const l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ye,h=new WeakMap,d=new Set;let p;const m=new WeakMap,g=new Set,M=new FinalizationRegistry(C=>g.delete(C));let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(C,A){return u?new OffscreenCanvas(C,A):Ta("canvas")}function v(C,A,z){let ee=1;const $=Ue(C);if(($.width>z||$.height>z)&&(ee=z/Math.max($.width,$.height)),ee<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const re=Math.floor(ee*$.width),le=Math.floor(ee*$.height);p===void 0&&(p=f(re,le));const Z=A?f(re,le):p;return Z.width=re,Z.height=le,Z.getContext("2d").drawImage(C,0,0,re,le),Be("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+re+"x"+le+")."),Z}else return"data"in C&&Be("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),C;return C}function y(C){return C.type===bn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function S(C){n.generateMipmap(C)}function b(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function x(C,A,z,ee,$,re=!1){if(C!==null){if(n[C]!==void 0)return n[C];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=A;if(A===n.RED&&(z===n.FLOAT&&(Z=n.R32F),z===n.HALF_FLOAT&&(Z=n.R16F),z===n.UNSIGNED_BYTE&&(Z=n.R8),z===n.UNSIGNED_SHORT&&le&&(Z=le.R16_EXT),z===n.SHORT&&le&&(Z=le.R16_SNORM_EXT)),A===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.R8UI),z===n.UNSIGNED_SHORT&&(Z=n.R16UI),z===n.UNSIGNED_INT&&(Z=n.R32UI),z===n.BYTE&&(Z=n.R8I),z===n.SHORT&&(Z=n.R16I),z===n.INT&&(Z=n.R32I)),A===n.RG&&(z===n.FLOAT&&(Z=n.RG32F),z===n.HALF_FLOAT&&(Z=n.RG16F),z===n.UNSIGNED_BYTE&&(Z=n.RG8),z===n.UNSIGNED_SHORT&&le&&(Z=le.RG16_EXT),z===n.SHORT&&le&&(Z=le.RG16_SNORM_EXT)),A===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RG8UI),z===n.UNSIGNED_SHORT&&(Z=n.RG16UI),z===n.UNSIGNED_INT&&(Z=n.RG32UI),z===n.BYTE&&(Z=n.RG8I),z===n.SHORT&&(Z=n.RG16I),z===n.INT&&(Z=n.RG32I)),A===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),z===n.UNSIGNED_INT&&(Z=n.RGB32UI),z===n.BYTE&&(Z=n.RGB8I),z===n.SHORT&&(Z=n.RGB16I),z===n.INT&&(Z=n.RGB32I)),A===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),z===n.UNSIGNED_INT&&(Z=n.RGBA32UI),z===n.BYTE&&(Z=n.RGBA8I),z===n.SHORT&&(Z=n.RGBA16I),z===n.INT&&(Z=n.RGBA32I)),A===n.RGB&&(z===n.UNSIGNED_SHORT&&le&&(Z=le.RGB16_EXT),z===n.SHORT&&le&&(Z=le.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),A===n.RGBA){const Q=re?Aa:tt.getTransfer($);z===n.FLOAT&&(Z=n.RGBA32F),z===n.HALF_FLOAT&&(Z=n.RGBA16F),z===n.UNSIGNED_BYTE&&(Z=Q===ht?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&le&&(Z=le.RGBA16_EXT),z===n.SHORT&&le&&(Z=le.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function _(C,A){let z;return C?A===null||A===Qn||A===ks?z=n.DEPTH24_STENCIL8:A===bn?z=n.DEPTH32F_STENCIL8:A===Sr&&(z=n.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Qn||A===ks?z=n.DEPTH_COMPONENT24:A===bn?z=n.DEPTH_COMPONENT32F:A===Sr&&(z=n.DEPTH_COMPONENT16),z}function E(C,A){return y(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ct&&C.minFilter!==tn?Math.log2(Math.max(A.width,A.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?A.mipmaps.length:1}function R(C){const A=new WeakRef(C);i.get(C).__ref=A,g.add(A),M.register(C,A,A)}function w(C){const A=i.get(C).__ref;A!==void 0&&(g.delete(A),M.unregister(A))}function F(C){P(C.target)}function D(C){U(C.target)}function P(C){C.removeEventListener("dispose",F),w(C),Y(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&d.delete(C)}function U(C){C.removeEventListener("dispose",D),w(C),J(C)}function k(){for(const C of g){const A=C.deref();A!==void 0&&(A.isRenderTarget===!0?U(A):P(A))}g.clear(),d.clear()}function Y(C){const A=i.get(C);if(A.__webglInit===void 0)return;const z=C.source,ee=m.get(z);if(ee){const $=ee[A.__cacheKey];$.usedTimes--,$.usedTimes===0&&B(C),Object.keys(ee).length===0&&m.delete(z)}i.remove(C)}function B(C){const A=i.get(C);n.deleteTexture(A.__webglTexture);const z=C.source,ee=m.get(z);delete ee[A.__cacheKey],a.memory.textures--}function J(C){const A=i.get(C);A.__depthDisposeCallback&&A.__depthDisposeCallback();const z=C.depthTexture;if(z&&z.renderTarget===C&&P(z),C.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(A.__webglFramebuffer[$]))for(let re=0;re<A.__webglFramebuffer[$].length;re++)n.deleteFramebuffer(A.__webglFramebuffer[$][re]);else n.deleteFramebuffer(A.__webglFramebuffer[$]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[$])}else{if(Array.isArray(A.__webglFramebuffer))for(let $=0;$<A.__webglFramebuffer.length;$++)n.deleteFramebuffer(A.__webglFramebuffer[$]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let $=0;$<A.__webglColorRenderbuffer.length;$++)A.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[$]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const ee=C.textures;for(let $=0,re=ee.length;$<re;$++){const le=i.get(ee[$]);le.__webglTexture&&(n.deleteTexture(le.__webglTexture),a.memory.textures--),i.remove(ee[$])}i.remove(C)}let X=0;function j(){X=0}function ge(){return X}function Se(C){X=C}function Ze(){const C=X;return C>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,C}function K(C){const A=[];return A.push(C.wrapS),A.push(C.wrapT),A.push(C.wrapR||0),A.push(C.magFilter),A.push(C.minFilter),A.push(C.anisotropy),A.push(C.internalFormat),A.push(C.format),A.push(C.type),A.push(C.generateMipmaps),A.push(C.mipmapsAutoUpdate),A.push(C.premultiplyAlpha),A.push(C.flipY),A.push(C.unpackAlignment),A.push(C.colorSpace),A.join()}function de(C,A){const z=i.get(C);if(C.isVideoTexture&&Ut(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&z.__version!==C.version){const ee=C.image;if(ee===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{wt(z,C,A);return}}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+A)}function ye(C,A){const z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){wt(z,C,A);return}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+A)}function Fe(C,A){const z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){wt(z,C,A);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+A)}function _e(C,A){const z=i.get(C);if(C.version>0&&z.__version!==C.version){pn(z,C,A);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+A)}const ze={[Yo]:n.REPEAT,[ri]:n.CLAMP_TO_EDGE,[Zo]:n.MIRRORED_REPEAT},Dt={[Ct]:n.NEAREST,[to]:n.NEAREST_MIPMAP_NEAREST,[Xc]:n.NEAREST_MIPMAP_LINEAR,[tn]:n.LINEAR,[lp]:n.LINEAR_MIPMAP_NEAREST,[Bs]:n.LINEAR_MIPMAP_LINEAR},Pe={[dp]:n.NEVER,[Nu]:n.ALWAYS,[fp]:n.LESS,[Du]:n.LEQUAL,[pp]:n.EQUAL,[Iu]:n.GEQUAL,[mp]:n.GREATER,[gp]:n.NOTEQUAL};function ct(C,A){let z=A.magFilter,ee=A.minFilter;if(A.type===bn&&A.format!==pi&&A.format!==ii&&e.has("OES_texture_float_linear")===!1&&((z!==Ct||ee!==Ct&&ee!==to)&&ai("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=Ct,ee=ee!==Ct&&ee!==tn&&A.mipmaps.length>0?to:Ct),n.texParameteri(C,n.TEXTURE_WRAP_S,ze[A.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,ze[A.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,ze[A.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,Dt[z]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,Dt[ee]),A.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Pe[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Ct||A.minFilter!==Xc&&A.minFilter!==Bs||A.type===bn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function xt(C,A){let z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,A.addEventListener("dispose",F),R(A));const ee=A.source;let $=m.get(ee);$===void 0&&($={},m.set(ee,$));const re=K(A);if(re!==C.__cacheKey){$[re]===void 0&&($[re]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[re].usedTimes++;const le=$[C.__cacheKey];le!==void 0&&($[C.__cacheKey].usedTimes--,le.usedTimes===0&&B(A)),C.__cacheKey=re,C.__webglTexture=$[re].texture}return z}function Je(C,A,z){return Math.floor(Math.floor(C/z)/A)}function Wt(C,A,z,ee){const re=C.updateRanges;if(re.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,A.width,A.height,z,ee,A.data);else{re.sort((xe,L)=>xe.start-L.start);let le=0;for(let xe=1;xe<re.length;xe++){const L=re[le],q=re[xe],te=L.start+L.count,se=Je(q.start,A.width,4),ue=Je(L.start,A.width,4);q.start<=te+1&&se===ue&&Je(q.start+q.count-1,A.width,4)===se?L.count=Math.max(L.count,q.start+q.count-L.start):(++le,re[le]=q)}re.length=le+1;const Z=t.getParameter(n.UNPACK_ROW_LENGTH),Q=t.getParameter(n.UNPACK_SKIP_PIXELS),ae=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,A.width);for(let xe=0,L=re.length;xe<L;xe++){const q=re[xe],te=Math.floor(q.start/4),se=Math.ceil(q.count/4),ue=te%A.width,fe=Math.floor(te/A.width),Ie=se,ne=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(n.UNPACK_SKIP_ROWS,fe),t.texSubImage2D(n.TEXTURE_2D,0,ue,fe,Ie,ne,z,ee,A.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Z),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(n.UNPACK_SKIP_ROWS,ae)}}function wt(C,A,z){let ee=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(ee=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&(ee=n.TEXTURE_3D);const $=xt(C,A),re=A.source;t.bindTexture(ee,C.__webglTexture,n.TEXTURE0+z);const le=i.get(re);if(re.version!==le.__version||$===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const ne=tt.getPrimaries(tt.workingColorSpace),Ve=A.colorSpace===wi?null:tt.getPrimaries(A.colorSpace),Te=A.colorSpace===wi||ne===Ve?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te)}t.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment);let Q=v(A.image,!1,s.maxTextureSize);Q=De(A,Q);const ae=r.convert(A.format,A.colorSpace),xe=r.convert(A.type);let L=x(A.internalFormat,ae,xe,A.normalized,A.colorSpace,A.isVideoTexture);ct(ee,A);let q;const te=A.mipmaps,se=A.isVideoTexture!==!0,ue=le.__version===void 0||$===!0,fe=re.dataReady,Ie=E(A,Q);if(A.isDepthTexture)L=_(A.format===ii,A.type),ue&&(se?t.texStorage2D(n.TEXTURE_2D,1,L,Q.width,Q.height):t.texImage2D(n.TEXTURE_2D,0,L,Q.width,Q.height,0,ae,xe,null));else if(A.isDataTexture)if(te.length>0){se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data);A.generateMipmaps=!1}else se?(ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,Q.width,Q.height),fe&&Wt(A,Q,ae,xe)):t.texImage2D(n.TEXTURE_2D,0,L,Q.width,Q.height,0,ae,xe,Q.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){se&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,te[0].width,te[0].height,Q.depth);for(let ne=0,Ve=te.length;ne<Ve;ne++)if(q=te[ne],A.format!==Xn)if(ae!==null)if(se){if(fe)if(A.layerUpdates.size>0){const Te=bh(q.width,q.height,A.format,A.type);for(const pe of A.layerUpdates){const Xe=q.data.subarray(pe*Te/q.data.BYTES_PER_ELEMENT,(pe+1)*Te/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,pe,q.width,q.height,1,ae,Xe)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Q.depth,ae,q.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Q.depth,0,q.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?fe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Q.depth,ae,xe,q.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,L,q.width,q.height,Q.depth,0,ae,xe,q.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{se&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,L,te[0].width,te[0].height);for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],A.format!==Xn?ae!==null?se?fe&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,q.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,q.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,ae,xe,q.data):t.texImage2D(n.TEXTURE_2D,ne,L,q.width,q.height,0,ae,xe,q.data)}else if(A.isDataArrayTexture)if(se){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,L,Q.width,Q.height,Q.depth),fe)if(A.layerUpdates.size>0){const ne=bh(Q.width,Q.height,A.format,A.type);for(const Ve of A.layerUpdates){const Te=Q.data.subarray(Ve*ne/Q.data.BYTES_PER_ELEMENT,(Ve+1)*ne/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ve,Q.width,Q.height,1,ae,xe,Te)}A.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ae,xe,Q.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,L,Q.width,Q.height,Q.depth,0,ae,xe,Q.data);else if(A.isData3DTexture)se?(ue&&t.texStorage3D(n.TEXTURE_3D,Ie,L,Q.width,Q.height,Q.depth),fe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ae,xe,Q.data)):t.texImage3D(n.TEXTURE_3D,0,L,Q.width,Q.height,Q.depth,0,ae,xe,Q.data);else if(A.isFramebufferTexture){if(ue)if(se)t.texStorage2D(n.TEXTURE_2D,Ie,L,Q.width,Q.height);else{let ne=Q.width,Ve=Q.height;for(let Te=0;Te<Ie;Te++)t.texImage2D(n.TEXTURE_2D,Te,L,ne,Ve,0,ae,xe,null),ne>>=1,Ve>>=1}}else if(A.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const ne=n.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==ne){ne.appendChild(Q),d.add(A),ne.onpaint=Xe=>{const It=Xe.changedElements;for(const wn of d)It.includes(wn.image)&&(wn.needsUpdate=!0)},ne.requestPaint();return}let Ve;try{Ve=ne.getElementImageDefaultSize(Q)}catch(Xe){if(Xe.name!=="InvalidStateError")throw Xe;ne.requestPaint();return}const Te=Math.ceil(Ve.width),pe=Math.ceil(Ve.height);if(Te===0||pe===0)return;(ue||C.__width!==Te||C.__height!==pe)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Te,pe,0,n.RGBA,n.UNSIGNED_BYTE,null),C.__width=Te,C.__height=pe),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,Q,{width:Te,height:pe}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(te.length>0){if(se&&ue){const ne=Ue(te[0]);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}for(let ne=0,Ve=te.length;ne<Ve;ne++)q=te[ne],se?fe&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,ae,xe,q):t.texImage2D(n.TEXTURE_2D,ne,L,ae,xe,q);A.generateMipmaps=!1}else if(se){if(ue){const ne=Ue(Q);t.texStorage2D(n.TEXTURE_2D,Ie,L,ne.width,ne.height)}fe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ae,xe,Q)}else t.texImage2D(n.TEXTURE_2D,0,L,ae,xe,Q);y(A)&&A.mipmapsAutoUpdate===!0&&S(ee),le.__version=re.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function pn(C,A,z){if(A.image.length!==6)return;const ee=xt(C,A),$=A.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+z);const re=i.get($);if($.version!==re.__version||ee===!0){t.activeTexture(n.TEXTURE0+z);const le=tt.getPrimaries(tt.workingColorSpace),Z=A.colorSpace===wi?null:tt.getPrimaries(A.colorSpace),Q=A.colorSpace===wi||le===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const ae=A.isCompressedTexture||A.image[0].isCompressedTexture,xe=A.image[0]&&A.image[0].isDataTexture,L=[];for(let pe=0;pe<6;pe++)!ae&&!xe?L[pe]=v(A.image[pe],!0,s.maxCubemapSize):L[pe]=xe?A.image[pe].image:A.image[pe],L[pe]=De(A,L[pe]);const q=L[0],te=r.convert(A.format,A.colorSpace),se=r.convert(A.type);let ue=x(A.internalFormat,te,se,A.normalized,A.colorSpace);const fe=A.isVideoTexture!==!0,Ie=re.__version===void 0||ee===!0,ne=$.dataReady;let Ve=E(A,q);ct(n.TEXTURE_CUBE_MAP,A);let Te;if(A.isDepthTexture){if(ue=_(A.format===ii,A.type),Ie)if(fe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ue,q.width,q.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,q.width,q.height,0,te,se,null)}else if(ae){fe&&Ie&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ve,ue,q.width,q.height);for(let pe=0;pe<6;pe++){Te=L[pe].mipmaps;for(let Xe=0;Xe<Te.length;Xe++){const It=Te[Xe];A.format!==Xn?te!==null?fe?ne&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe,0,0,It.width,It.height,te,It.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe,ue,It.width,It.height,0,It.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe,0,0,It.width,It.height,te,se,It.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe,ue,It.width,It.height,0,te,se,It.data)}}}else{if(Te=A.mipmaps,fe&&Ie){Te.length>0&&Ve++;const pe=Ue(L[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ve,ue,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(xe){fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,L[pe].width,L[pe].height,te,se,L[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,L[pe].width,L[pe].height,0,te,se,L[pe].data);for(let Xe=0;Xe<Te.length;Xe++){const wn=Te[Xe].image[pe].image;fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe+1,0,0,wn.width,wn.height,te,se,wn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe+1,ue,wn.width,wn.height,0,te,se,wn.data)}}else{fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,te,se,L[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ue,te,se,L[pe]);for(let Xe=0;Xe<Te.length;Xe++){const It=Te[Xe];fe?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe+1,0,0,te,se,It.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Xe+1,ue,te,se,It.image[pe])}}}y(A)&&A.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),re.__version=$.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function yt(C,A,z,ee,$,re){const le=r.convert(z.format,z.colorSpace),Z=r.convert(z.type),Q=x(z.internalFormat,le,Z,z.normalized,z.colorSpace),ae=i.get(A),xe=i.get(z);if(xe.__renderTarget=A,!ae.__hasExternalTextures){const L=Math.max(1,A.width>>re),q=Math.max(1,A.height>>re);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?t.texImage3D($,re,Q,L,q,A.depth,0,le,Z,null):t.texImage2D($,re,Q,L,q,0,le,Z,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),oe(A)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ee,$,xe.__webglTexture,0,Et(A)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ee,$,xe.__webglTexture,re),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Tn(C,A,z){if(n.bindRenderbuffer(n.RENDERBUFFER,C),A.depthBuffer){const ee=A.depthTexture,$=ee&&ee.isDepthTexture?ee.type:null,re=_(A.stencilBuffer,$),le=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;oe(A)?l.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Et(A),re,A.width,A.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,Et(A),re,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,re,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,le,n.RENDERBUFFER,C)}else{const ee=A.textures;for(let $=0;$<ee.length;$++){const re=ee[$],le=r.convert(re.format,re.colorSpace),Z=r.convert(re.type),Q=x(re.internalFormat,le,Z,re.normalized,re.colorSpace);oe(A)?l.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Et(A),Q,A.width,A.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,Et(A),Q,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Q,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Xt(C,A,z){const ee=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const $=i.get(A.depthTexture);$.__renderTarget=A;const re=ee?A.depthTexture.image[0]:A.depthTexture.image;(!$.__webglTexture||re.width!==A.width||re.height!==A.height)&&(re.width=A.width,re.height=A.height,A.depthTexture.needsUpdate=!0),ee?_e(A.depthTexture,0):de(A.depthTexture,0);const le=$.__webglTexture,Z=Et(A),Q=ee?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,ae=A.depthTexture.format===ii?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(A.depthTexture.format===pi)oe(A)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Q,le,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Q,le,0);else if(A.depthTexture.format===ii)oe(A)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,Q,le,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,ae,Q,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function on(C){const A=i.get(C),z=C.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==C.depthTexture){const ee=C.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),ee){const $=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,ee.removeEventListener("dispose",$)};ee.addEventListener("dispose",$),A.__depthDisposeCallback=$}A.__boundDepthTexture=ee}if(C.depthTexture&&!A.__autoAllocateDepthBuffer)if(z)for(let ee=0;ee<6;ee++)Xt(A.__webglFramebuffer[ee],C,ee);else C.texture.mipmaps.length>0?Xt(A.__webglFramebuffer[0],C,0):Xt(A.__webglFramebuffer,C,0);else if(z){A.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[ee]),A.__webglDepthbuffer[ee]===void 0)A.__webglDepthbuffer[ee]=n.createRenderbuffer(),Tn(A.__webglDepthbuffer[ee],C,!1);else{const $=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=A.__webglDepthbuffer[ee];n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),Tn(A.__webglDepthbuffer,C,!1);else{const $=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,re),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,re)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function mn(C,A,z){const ee=i.get(C);A!==void 0&&yt(ee.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&on(C)}function gn(C){const A=C.texture,z=i.get(C),ee=i.get(A);C.addEventListener("dispose",D),R(C);const $=C.textures,re=C.isWebGLCubeRenderTarget===!0,le=$.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture()),ee.__version=A.version,a.memory.textures++),re){z.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(A.mipmaps.length>0){z.__webglFramebuffer[Z]=[];for(let Q=0;Q<A.mipmaps.length;Q++)z.__webglFramebuffer[Z][Q]=n.createFramebuffer()}else z.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(A.mipmaps.length>0){z.__webglFramebuffer=[];for(let Z=0;Z<A.mipmaps.length;Z++)z.__webglFramebuffer[Z]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(le)for(let Z=0,Q=$.length;Z<Q;Z++){const ae=i.get($[Z]);ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&oe(C)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Z=0;Z<$.length;Z++){const Q=$[Z];z.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[Z]);const ae=r.convert(Q.format,Q.colorSpace),xe=r.convert(Q.type),L=x(Q.internalFormat,ae,xe,Q.normalized,Q.colorSpace,C.isXRRenderTarget===!0),q=Et(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,q,L,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,z.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Tn(z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(re){t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),ct(n.TEXTURE_CUBE_MAP,A);for(let Z=0;Z<6;Z++)if(A.mipmaps.length>0)for(let Q=0;Q<A.mipmaps.length;Q++)yt(z.__webglFramebuffer[Z][Q],C,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Q);else yt(z.__webglFramebuffer[Z],C,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);y(A)?S(n.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(le){for(let Z=0,Q=$.length;Z<Q;Z++){const ae=$[Z],xe=i.get(ae);let L=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(L,xe.__webglTexture),ct(L,ae),yt(z.__webglFramebuffer,C,ae,n.COLOR_ATTACHMENT0+Z,L,0),y(ae)&&S(L)}t.unbindTexture()}else{let Z=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Z=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,ee.__webglTexture),ct(Z,A),A.mipmaps.length>0)for(let Q=0;Q<A.mipmaps.length;Q++)yt(z.__webglFramebuffer[Q],C,A,n.COLOR_ATTACHMENT0,Z,Q);else yt(z.__webglFramebuffer,C,A,n.COLOR_ATTACHMENT0,Z,0);y(A)?S(Z):A.mipmaps.length>0&&n.texParameteri(Z,n.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&on(C)}function N(C){const A=C.textures;for(let z=0,ee=A.length;z<ee;z++){const $=A[z];if(y($)&&$.mipmapsAutoUpdate===!0){const re=b(C),le=i.get($).__webglTexture;t.bindTexture(re,le),S(re),t.unbindTexture()}}}const _n=[];function bt(C){if(C.samples>0){if(oe(C)===!1){const A=C.textures,z=C.width,ee=C.height;let $=n.COLOR_BUFFER_BIT;const re=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=i.get(C),Z=A.length>1;if(Z)for(let ae=0;ae<A.length;ae++)t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<A.length;ae++){if(C.resolveDepthBuffer&&(C.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(A[ae]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,xe,0)}n.blitFramebuffer(0,0,z,ee,0,0,z,ee,$,n.NEAREST),o===!0&&(_n.length=0,_n.push(n.COLOR_ATTACHMENT0+ae),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&_n.push(re),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,_n))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let ae=0;ae<A.length;ae++){t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const xe=i.get(A[ae]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ae,n.TEXTURE_2D,xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&o){const A=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function Et(C){return Math.min(s.maxSamples,C.samples)}function oe(C){const A=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Ut(C){const A=a.render.frame;h.get(C)!==A&&(h.set(C,A),C.update())}function De(C,A){const z=C.colorSpace,ee=C.format,$=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||z!==Ea&&z!==wi&&(tt.getTransfer(z)===ht?(ee!==Xn||$!==dn)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",z)),A}function Ue(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ze,this.resetTextureUnits=j,this.getTextureUnits=ge,this.setTextureUnits=Se,this.setTexture2D=de,this.setTexture2DArray=ye,this.setTexture3D=Fe,this.setTextureCube=_e,this.rebindTextures=mn,this.setupRenderTarget=gn,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=on,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=oe,this.dispose=k}function Z_(n,e){function t(i,s=wi){let r;const a=tt.getTransfer(s);if(i===dn)return n.UNSIGNED_BYTE;if(i===Wl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Xl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Cu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Fu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===wu)return n.BYTE;if(i===Ru)return n.SHORT;if(i===Sr)return n.UNSIGNED_SHORT;if(i===Vl)return n.INT;if(i===Qn)return n.UNSIGNED_INT;if(i===bn)return n.FLOAT;if(i===Kn)return n.HALF_FLOAT;if(i===Lu)return n.ALPHA;if(i===Pu)return n.RGB;if(i===Xn)return n.RGBA;if(i===pi)return n.DEPTH_COMPONENT;if(i===ii)return n.DEPTH_STENCIL;if(i===ql)return n.RED;if(i===Yl)return n.RED_INTEGER;if(i===ss)return n.RG;if(i===Zl)return n.RG_INTEGER;if(i===Ql)return n.RGBA_INTEGER;if(i===fa||i===pa||i===ma||i===ga)if(a===ht)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===fa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===fa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ga)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Qo||i===Ko||i===$o||i===Jo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Qo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===$o)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Jo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===jo||i===el||i===tl||i===nl||i===il||i===ya||i===sl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===jo||i===el)return a===ht?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===tl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===nl)return r.COMPRESSED_R11_EAC;if(i===il)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ya)return r.COMPRESSED_RG11_EAC;if(i===sl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===rl||i===al||i===ol||i===ll||i===cl||i===hl||i===ul||i===dl||i===fl||i===pl||i===ml||i===gl||i===_l||i===vl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===rl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===al)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ol)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ll)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===cl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===hl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ul)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===dl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===fl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===pl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ml)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===gl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===_l)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===vl)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ml||i===Sl||i===xl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Ml)return a===ht?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===xl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yl||i===bl||i===ba||i===El)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===yl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===bl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ba)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===El)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ks?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const Q_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,K_=`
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

}`;class $_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new qu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new ki({vertexShader:Q_,fragmentShader:K_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new en(new Ba(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class J_ extends os{constructor(e,t){super();const i=this;let s=null,r=1,a=null,l="local-floor",o=1,c=null,h=null,d=null,p=null,m=null,g=null;const M=typeof XRWebGLBinding<"u",u=new $_,f={},v=t.getContextAttributes();let y=null,S=null;const b=[],x=[],_=new Ye;let E=null,R=null;const w=new In;w.viewport=new St;const F=new In;F.viewport=new St;const D=[w,F],P=new a0;let U=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let de=b[K];return de===void 0&&(de=new fo,b[K]=de),de.getTargetRaySpace()},this.getControllerGrip=function(K){let de=b[K];return de===void 0&&(de=new fo,b[K]=de),de.getGripSpace()},this.getHand=function(K){let de=b[K];return de===void 0&&(de=new fo,b[K]=de),de.getHandSpace()};function Y(K){const de=x.indexOf(K.inputSource);if(de===-1)return;const ye=b[de];ye!==void 0&&(ye.update(K.inputSource,K.frame,c||a),ye.dispatchEvent({type:K.type,data:K.inputSource}))}function B(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",J);for(let K=0;K<b.length;K++){const de=x[K];de!==null&&(x[K]=null,b[K].disconnect(de))}U=null,k=null,u.reset();for(const K in f)delete f[K];if(e.setRenderTarget(y),m=null,p=null,d=null,s=null,S=null,Ze.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(_.width,_.height,!1),R!==null){const K=R.camera;K.fov=R.fov,K.zoom=R.zoom,K.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){l=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return p!==null?p:m},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",B),s.addEventListener("inputsourceschange",J),v.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(_),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,Fe=null,_e=null;v.depth&&(_e=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=v.stencil?ii:pi,Fe=v.stencil?ks:Qn);const ze={colorFormat:t.RGBA8,depthFormat:_e,scaleFactor:r};d=this.getBinding(),p=d.createProjectionLayer(ze),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),S=new Zn(p.textureWidth,p.textureHeight,{format:Xn,type:dn,depthTexture:new zs(p.textureWidth,p.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{const ye={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),S=new Zn(m.framebufferWidth,m.framebufferHeight,{format:Xn,type:dn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(o),c=null,a=await s.requestReferenceSpace(l),Ze.setContext(s),Ze.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function J(K){for(let de=0;de<K.removed.length;de++){const ye=K.removed[de],Fe=x.indexOf(ye);Fe>=0&&(x[Fe]=null,b[Fe].disconnect(ye))}for(let de=0;de<K.added.length;de++){const ye=K.added[de];let Fe=x.indexOf(ye);if(Fe===-1){for(let ze=0;ze<b.length;ze++)if(ze>=x.length){x.push(ye),Fe=ze;break}else if(x[ze]===null){x[ze]=ye,Fe=ze;break}if(Fe===-1)break}const _e=b[Fe];_e&&_e.connect(ye)}}function X(K,de){de===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(de.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let de=K.near,ye=K.far;u.texture!==null&&(u.depthNear>0&&(de=u.depthNear),u.depthFar>0&&(ye=u.depthFar)),P.near=F.near=w.near=de,P.far=F.far=w.far=ye,(U!==P.near||k!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),U=P.near,k=P.far),P.layers.mask=K.layers.mask|6,w.layers.mask=P.layers.mask&-5,F.layers.mask=P.layers.mask&-3;const Fe=K.parent,_e=P.cameras;X(P,Fe);for(let ze=0;ze<_e.length;ze++)X(_e[ze],Fe);P.projectionMatrix.copy(w.projectionMatrix),P.projectionMatrixInverse.copy(w.projectionMatrixInverse),R===null&&K.isPerspectiveCamera&&(R={camera:K,fov:K.fov,zoom:K.zoom}),j(K,P,Fe)};function j(K,de,ye){ye===null?K.matrix.copy(de.matrixWorld):(K.matrix.copy(ye.matrixWorld),K.matrix.invert(),K.matrix.multiply(de.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(de.projectionMatrix),K.projectionMatrixInverse.copy(de.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Tl*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(p===null&&m===null))return o},this.setFoveation=function(K){o=K,p!==null&&(p.fixedFoveation=K),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=K)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(P)},this.getCameraTexture=function(K){return f[K]};let ge=null;function Se(K,de){if(h=de.getViewerPose(c||a),g=de,h!==null){const ye=h.views;m!==null&&(e.setRenderTargetFramebuffer(S,m.framebuffer),e.setRenderTarget(S));let Fe=!1;ye.length!==P.cameras.length&&(P.cameras.length=0,Fe=!0);for(let Pe=0;Pe<ye.length;Pe++){const ct=ye[Pe];let xt=null;if(m!==null)xt=m.getViewport(ct);else{const Wt=d.getViewSubImage(p,ct);xt=Wt.viewport,Pe===0&&(e.setRenderTargetTextures(S,Wt.colorTexture,Wt.depthStencilTexture),e.setRenderTarget(S))}let Je=D[Pe];Je===void 0&&(Je=new In,Je.layers.enable(Pe),Je.viewport=new St,D[Pe]=Je),Je.matrix.fromArray(ct.transform.matrix),Je.matrix.decompose(Je.position,Je.quaternion,Je.scale),Je.projectionMatrix.fromArray(ct.projectionMatrix),Je.projectionMatrixInverse.copy(Je.projectionMatrix).invert(),Je.viewport.set(xt.x,xt.y,xt.width,xt.height),Pe===0&&(P.matrix.copy(Je.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Fe===!0&&P.cameras.push(Je)}const _e=s.enabledFeatures;if(_e&&_e.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){d=i.getBinding();const Pe=d.getDepthInformation(ye[0]);Pe&&Pe.isValid&&Pe.texture&&u.init(Pe,s.renderState)}if(_e&&_e.includes("camera-access")&&M){e.state.unbindTexture(),d=i.getBinding();for(let Pe=0;Pe<ye.length;Pe++){const ct=ye[Pe].camera;if(ct){let xt=f[ct];xt||(xt=new qu,f[ct]=xt);const Je=d.getCameraImage(ct);xt.sourceTexture=Je}}}}for(let ye=0;ye<b.length;ye++){const Fe=x[ye],_e=b[ye];Fe!==null&&_e!==void 0&&_e.update(Fe,de,c||a)}ge&&ge(K,de),de.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:de}),g=null}const Ze=new ju;Ze.setAnimationLoop(Se),this.setAnimationLoop=function(K){ge=K},this.dispose=function(){}}}const j_=new ft,hd=new Oe;hd.set(-1,0,0,0,1,0,0,0,1);function ev(n,e){function t(u,f){u.matrixAutoUpdate===!0&&u.updateMatrix(),f.value.copy(u.matrix)}function i(u,f){f.color.getRGB(u.fogColor.value,Yu(n)),f.isFog?(u.fogNear.value=f.near,u.fogFar.value=f.far):f.isFogExp2&&(u.fogDensity.value=f.density)}function s(u,f,v,y,S){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(u,f):f.isMeshLambertMaterial?(r(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(u,f),d(u,f)):f.isMeshPhongMaterial?(r(u,f),h(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(u,f),p(u,f),f.isMeshPhysicalMaterial&&m(u,f,S)):f.isMeshMatcapMaterial?(r(u,f),g(u,f)):f.isMeshDepthMaterial?r(u,f):f.isMeshDistanceMaterial?(r(u,f),M(u,f)):f.isMeshNormalMaterial?r(u,f):f.isLineBasicMaterial?(a(u,f),f.isLineDashedMaterial&&l(u,f)):f.isPointsMaterial?o(u,f,v,y):f.isSpriteMaterial?c(u,f):f.isShadowMaterial?(u.color.value.copy(f.color),u.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(u,f){u.opacity.value=f.opacity,f.color&&u.diffuse.value.copy(f.color),f.emissive&&u.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.bumpMap&&(u.bumpMap.value=f.bumpMap,t(f.bumpMap,u.bumpMapTransform),u.bumpScale.value=f.bumpScale,f.side===rn&&(u.bumpScale.value*=-1)),f.normalMap&&(u.normalMap.value=f.normalMap,t(f.normalMap,u.normalMapTransform),u.normalScale.value.copy(f.normalScale),f.side===rn&&u.normalScale.value.negate()),f.displacementMap&&(u.displacementMap.value=f.displacementMap,t(f.displacementMap,u.displacementMapTransform),u.displacementScale.value=f.displacementScale,u.displacementBias.value=f.displacementBias),f.emissiveMap&&(u.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,u.emissiveMapTransform)),f.specularMap&&(u.specularMap.value=f.specularMap,t(f.specularMap,u.specularMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest);const v=e.get(f),y=v.envMap,S=v.envMapRotation;y&&(u.envMap.value=y,u.envMapRotation.value.setFromMatrix4(j_.makeRotationFromEuler(S)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(hd),u.reflectivity.value=f.reflectivity,u.ior.value=f.ior,u.refractionRatio.value=f.refractionRatio),f.lightMap&&(u.lightMap.value=f.lightMap,u.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,u.lightMapTransform)),f.aoMap&&(u.aoMap.value=f.aoMap,u.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,u.aoMapTransform))}function a(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform))}function l(u,f){u.dashSize.value=f.dashSize,u.totalSize.value=f.dashSize+f.gapSize,u.scale.value=f.scale}function o(u,f,v,y){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.size.value=f.size*v,u.scale.value=y*.5,f.map&&(u.map.value=f.map,t(f.map,u.uvTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function c(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.rotation.value=f.rotation,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function h(u,f){u.specular.value.copy(f.specular),u.shininess.value=Math.max(f.shininess,1e-4)}function d(u,f){f.gradientMap&&(u.gradientMap.value=f.gradientMap)}function p(u,f){u.metalness.value=f.metalness,f.metalnessMap&&(u.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,u.metalnessMapTransform)),u.roughness.value=f.roughness,f.roughnessMap&&(u.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,u.roughnessMapTransform)),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)}function m(u,f,v){u.ior.value=f.ior,f.diffuseRoughness>0&&(u.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(u.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,u.diffuseRoughnessMapTransform))),f.sheen>0&&(u.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),u.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(u.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,u.sheenColorMapTransform)),f.sheenRoughnessMap&&(u.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,u.sheenRoughnessMapTransform))),f.clearcoat>0&&(u.clearcoat.value=f.clearcoat,u.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(u.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,u.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(u.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===rn&&u.clearcoatNormalScale.value.negate())),f.dispersion>0&&(u.dispersion.value=f.dispersion),f.retroreflectivity>0&&(u.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(u.iridescence.value=f.iridescence,u.iridescenceIOR.value=f.iridescenceIOR,u.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,u.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(u.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,u.iridescenceMapTransform)),f.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),f.transmission>0&&(u.transmission.value=f.transmission,u.transmissionSamplerMap.value=v.texture,u.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(u.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,u.transmissionMapTransform)),u.thickness.value=f.thickness,f.thicknessMap&&(u.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=f.attenuationDistance,u.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(u.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(u.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=f.specularIntensity,u.specularColor.value.copy(f.specularColor),f.specularColorMap&&(u.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,u.specularColorMapTransform)),f.specularIntensityMap&&(u.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,u.specularIntensityMapTransform))}function g(u,f){f.matcap&&(u.matcap.value=f.matcap)}function M(u,f){const v=e.get(f).light;u.referencePosition.value.setFromMatrixPosition(v.matrixWorld),u.nearDistance.value=v.shadow.camera.near,u.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function tv(n,e,t,i){let s={},r={};function a(v,y){const S=y.program;i.uniformBlockBinding(v,S,s[v.id])}function l(v,y){let S=s[v.id];S===void 0&&(g(v),S=o(v),s[v.id]=S,v.addEventListener("dispose",u));const b=y.program;i.updateUBOMapping(v,b);const x=e.render.frame;r[v.id]!==x&&(c(v),r[v.id]=x)}function o(v){const y=n.createBuffer(),S=v.__size,b=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,S,b),n.bindBuffer(n.UNIFORM_BUFFER,null),y}function c(v){const y=s[v.id],S=v.uniforms,b=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let x=0,_=S.length;x<_;x++){const E=S[x];if(Array.isArray(E))for(let R=0,w=E.length;R<w;R++)h(E[R],x,R,b);else h(E,x,0,b)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,y,S,b){if(p(v,y,S,b)===!0){const x=v.__offset,_=v.value;if(Array.isArray(_)){let E=0;for(let R=0;R<_.length;R++){const w=_[R],F=M(w,!0);d(w,v.__data,E),E+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else d(_,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,x,v.__data)}}function d(v,y,S){typeof v=="number"||typeof v=="boolean"?y[S]=v:v.isMatrix3?(y[S]=v.elements[0],y[S+1]=v.elements[1],y[S+2]=v.elements[2],y[S+3]=0,y[S+4]=v.elements[3],y[S+5]=v.elements[4],y[S+6]=v.elements[5],y[S+7]=0,y[S+8]=v.elements[6],y[S+9]=v.elements[7],y[S+10]=v.elements[8],y[S+11]=0):ArrayBuffer.isView(v)?y.set(v.subarray(0,y.length-S),S):v.toArray(y,S)}function p(v,y,S,b){const x=v.value,_=y+"_"+S;if(Array.isArray(x)){b[_]===void 0&&(b[_]=[]);const E=b[_];let R=!1;for(let w=0;w<x.length;w++)m(x[w],E,w)===!0&&(R=!0);return R}return m(x,b,_)}function m(v,y,S){if(y[S]===void 0)return typeof v=="number"||typeof v=="boolean"?y[S]=v:ArrayBuffer.isView(v)?y[S]=v.slice():y[S]=v.clone(),!0;{const b=y[S];if(typeof v=="number"||typeof v=="boolean"){if(b!==v)return y[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(b.equals(v)===!1)return b.copy(v),!0}}return!1}function g(v){const y=v.uniforms;let S=0;const b=16;for(let _=0,E=y.length;_<E;_++){const R=Array.isArray(y[_])?y[_]:[y[_]];for(let w=0,F=R.length;w<F;w++){const D=R[w],P=Array.isArray(D.value)?D.value:[D.value],U=Array.isArray(y[_])||Array.isArray(D.value);let k=S;for(let B=0,J=P.length;B<J;B++){const X=P[B],j=M(X,U),ge=S%b,Se=ge%j.boundary,Ze=ge+Se;S+=Se,Ze!==0&&b-Ze<j.storage&&(S+=b-Ze),B===0&&(k=S),S+=j.storage}const Y=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new Y((S-k)/Float32Array.BYTES_PER_ELEMENT),D.__offset=k}}const x=S%b;return x>0&&(S+=b-x),v.__size=S,v.__cache={},this}function M(v,y){const S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",v),y===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function u(v){const y=v.target;y.removeEventListener("dispose",u),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(const v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:l,dispose:f}}const nv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let zn=null;function iv(){return zn===null&&(zn=new Gu(nv,16,16,ss,Kn),zn.name="DFG_LUT",zn.minFilter=tn,zn.magFilter=tn,zn.wrapS=ri,zn.wrapT=ri,zn.generateMipmaps=!1,zn.needsUpdate=!0),zn}class sv{constructor(e={}){const{canvas:t=Mp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:p=!1,outputBufferType:m=dn}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const M=m,u=new Set([Ql,Zl,Yl]),f=new Set([dn,Qn,Sr,ks,Wl,Xl]),v=new Uint32Array(4),y=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[],intensity:[]};let b=null,x=null;const _=[],E=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let F=!1,D=null,P=null,U=null,k=null;this._outputColorSpace=hn;let Y=0,B=0,J=null,X=-1,j=null;const ge=new St,Se=new St;let Ze=null;const K=new ke(0);let de=0,ye=t.width,Fe=t.height,_e=1,ze=null,Dt=null;const Pe=new St(0,0,ye,Fe),ct=new St(0,0,ye,Fe);let xt=!1;const Je=new yr,Wt=new Jl;let wt=!1,pn=!1;const yt=new ft,Tn=new G,Xt=new St,on={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let mn=!1;function gn(){return J===null?_e:1}let N=i;function _n(T,I){return t.getContext(T,I)}let bt,Et,oe,Ut,De,Ue,C,A,z,ee,$,re,le,Z,Q,ae,xe,L,q,te,se,ue,fe;try{const T={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Gl}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",Te,!1),t.addEventListener("webglcontextcreationerror",pe,!1),N===null){const I="webgl2";if(N=_n(I,T),N===null)throw _n(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(T){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),ot("WebGLRenderer: "+T.message),T}function Ie(){bt=new o1(N),bt.init(),se=new Z_(N,bt),Et=new Kg(N,bt,e,se),oe=new q_(N,bt),Et.reversedDepthBuffer&&p&&oe.buffers.depth.setReversed(!0),P=N.createFramebuffer(),U=N.createFramebuffer(),k=N.createFramebuffer(),Ut=new h1(N),De=new P_,Ue=new Y_(N,bt,oe,De,Et,se,Ut),C=new a1(w),A=new l0(N),ue=new Zg(N,A),z=new l1(N,A,Ut,ue),ee=new d1(N,z,A,ue,Ut),L=new u1(N,Et,Ue),Q=new $g(De),$=new L_(w,C,bt,Et,ue,Q),re=new ev(w,De),le=new I_,Z=new z_(bt),xe=new Yg(w,C,oe,ee,g,o),ae=new X_(w,ee,Et),fe=new tv(N,Ut,Et,oe),q=new Qg(N,bt,Ut),te=new c1(N,bt,Ut),Ut.programs=$.programs,w.capabilities=Et,w.extensions=bt,w.properties=De,w.renderLists=le,w.shadowMap=ae,w.state=oe,w.info=Ut}M!==dn&&(R=new p1(M,t.width,t.height,l,s,r));const ne=new J_(w,N);this.xr=ne,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const T=bt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=bt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(T){T===void 0||T===_e||(_e=T,this.setSize(ye,Fe,!1))},this.getSize=function(T){return T.set(ye,Fe)},this.setSize=function(T,I,W=!0){if(ne.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}ye=T,Fe=I,t.width=Math.floor(T*_e),t.height=Math.floor(I*_e),W===!0&&(t.style.width=T+"px",t.style.height=I+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,I)},this.getDrawingBufferSize=function(T){return T.set(ye*_e,Fe*_e).floor()},this.setDrawingBufferSize=function(T,I,W){ye=T,Fe=I,_e=W,t.width=Math.floor(T*W),t.height=Math.floor(I*W),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,I)},this.setEffects=function(T){if(M===dn){ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let I=0;I<T.length;I++)if(T[I].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ge)},this.getViewport=function(T){return T.copy(Pe)},this.setViewport=function(T,I,W,H){T.isVector4?Pe.set(T.x,T.y,T.z,T.w):Pe.set(T,I,W,H),oe.viewport(ge.copy(Pe).multiplyScalar(gn()).round())},this.getScissor=function(T){return T.copy(ct)},this.setScissor=function(T,I,W,H){T.isVector4?ct.set(T.x,T.y,T.z,T.w):ct.set(T,I,W,H),oe.scissor(Se.copy(ct).multiplyScalar(gn()).round())},this.getScissorTest=function(){return xt},this.setScissorTest=function(T){oe.setScissorTest(xt=T)},this.setOpaqueSort=function(T){ze=T},this.setTransparentSort=function(T){Dt=T},this.getClearColor=function(T){return T.copy(xe.getClearColor())},this.setClearColor=function(){xe.setClearColor(...arguments)},this.getClearAlpha=function(){return xe.getClearAlpha()},this.setClearAlpha=function(){xe.setClearAlpha(...arguments)},this.clear=function(T=!0,I=!0,W=!0){let H=0;if(T){let V=!1;if(J!==null){const ce=J.texture.format;V=u.has(ce)}if(V){const ce=J.texture.type,be=f.has(ce),he=xe.getClearColor(),Me=xe.getClearAlpha(),Re=he.r,Ne=he.g,je=he.b;be?(v[0]=Re,v[1]=Ne,v[2]=je,v[3]=Me,N.clearBufferuiv(N.COLOR,0,v)):(y[0]=Re,y[1]=Ne,y[2]=je,y[3]=Me,N.clearBufferiv(N.COLOR,0,y))}else H|=N.COLOR_BUFFER_BIT}I&&(H|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(H|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&N.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),D=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),R!==null&&R.dispose(),xe.dispose(),le.dispose(),Z.dispose(),Ue.dispose(),De.dispose(),C.dispose(),ee.dispose(),z.dispose(),ue.dispose(),fe.dispose(),$.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Sc),ne.removeEventListener("sessionend",xc),Gi.stop()};function Ve(T){T.preventDefault(),Qc("WebGLRenderer: Context Lost."),F=!0}function Te(){Qc("WebGLRenderer: Context Restored."),F=!1;const T=Ut.autoReset,I=ae.enabled,W=ae.autoUpdate,H=ae.needsUpdate,V=ae.type;Ie(),Ut.autoReset=T,ae.enabled=I,ae.autoUpdate=W,ae.needsUpdate=H,ae.type=V}function pe(T){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Xe(T){const I=T.target;I.removeEventListener("dispose",Xe),It(I)}function It(T){wn(T),De.remove(T)}function wn(T){const I=De.get(T).programs;I!==void 0&&(I.forEach(function(W){$.releaseProgram(W)}),(T.isShaderMaterial||T.isNodeMaterial)&&$.releaseShaderCache(T))}this.renderBufferDirect=function(T,I,W,H,V,ce){I===null&&(I=on);const be=V.isMesh&&V.matrixWorld.determinantAffine()<0,he=Pd(T,I,W,H,V);oe.setMaterial(H,be);let Me=W.index,Re=1;if(H.wireframe===!0){if(Me=z.getWireframeAttribute(W),Me===void 0)return;Re=2}const Ne=W.drawRange,je=W.attributes.position;let Ae=Ne.start*Re,Qe=(Ne.start+Ne.count)*Re;ce!==null&&(Ae=Math.max(Ae,ce.start*Re),Qe=Math.min(Qe,(ce.start+ce.count)*Re)),Me!==null?(Ae=Math.max(Ae,0),Qe=Math.min(Qe,Me.count)):je!=null&&(Ae=Math.max(Ae,0),Qe=Math.min(Qe,je.count));const Rt=Qe-Ae;if(Rt<0||Rt===1/0)return;ue.setup(V,H,he,W,Me);let mt,pt=q;if(Me!==null&&(mt=A.get(Me),pt=te,pt.setIndex(mt)),V.isMesh)H.wireframe===!0?(oe.setLineWidth(H.wireframeLinewidth*gn()),pt.setMode(N.LINES)):pt.setMode(N.TRIANGLES);else if(V.isLine){let qt=H.linewidth;qt===void 0&&(qt=1),oe.setLineWidth(qt*gn()),V.isLineSegments?pt.setMode(N.LINES):V.isLineLoop?pt.setMode(N.LINE_LOOP):pt.setMode(N.LINE_STRIP)}else V.isPoints?pt.setMode(N.POINTS):V.isSprite&&pt.setMode(N.TRIANGLES);if(V.isBatchedMesh)if(bt.get("WEBGL_multi_draw"))pt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const qt=V._multiDrawStarts,Ee=V._multiDrawCounts,Jt=V._multiDrawCount,at=Me?A.get(Me).bytesPerElement:1,Vi=De.get(H).currentProgram.getUniforms();for(let Yt=0;Yt<Jt;Yt++)Vi.setValue(N,"_gl_DrawID",Yt),pt.render(qt[Yt]/at,Ee[Yt])}else if(V.isInstancedMesh)pt.renderInstances(Ae,Rt,V.count);else if(W.isInstancedBufferGeometry){const qt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ee=Math.min(W.instanceCount,qt);pt.renderInstances(Ae,Rt,Ee)}else pt.render(Ae,Rt)};function Mc(T,I,W,H){D!==null&&T.isNodeMaterial&&D.setObject(H,T),wt===!0&&Q.setState(T,W,!1),T.transparent===!0&&T.side===ni&&T.forceSinglePass===!1?(T.side=rn,T.needsUpdate=!0,Zs(T,I,H),T.side=ns,T.needsUpdate=!0,Zs(T,I,H),T.side=ni):Zs(T,I,H)}this.compile=function(T,I,W=null){W===null&&(W=T),D!==null&&D.renderStart(T,I,W),x=Z.get(W),x.init(I),E.push(x),W.traverseVisible(function(V){V.isLight&&V.layers.test(I.layers)&&(x.pushLight(V),V.castShadow&&x.pushShadow(V))}),T!==W&&T.traverseVisible(function(V){V.isLight&&V.layers.test(I.layers)&&(x.pushLight(V),V.castShadow&&x.pushShadow(V))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),pn=this.localClippingEnabled,wt=Q.init(this.clippingPlanes,pn),wt===!0&&Q.setGlobalState(this.clippingPlanes,I),D!==null&&ae.render(x.state.shadowsArray,W,I);const H=new Set;return T.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ce=V.material;if(ce)if(Array.isArray(ce))for(let be=0;be<ce.length;be++){const he=ce[be];Mc(he,W,I,V),H.add(he)}else Mc(ce,W,I,V),H.add(ce)}),x=E.pop(),D!==null&&D.renderEnd(),H},this.compileAsync=function(T,I,W=null){const H=this.compile(T,I,W);return new Promise(V=>{function ce(){if(H.forEach(function(be){const Me=De.get(be).currentProgram;(Me===void 0||Me.isReady())&&H.delete(be)}),H.size===0){V(T);return}setTimeout(ce,10)}bt.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let Ga=null;function Fd(T){Ga&&Ga(T)}function Sc(){Gi.stop()}function xc(){Gi.start()}const Gi=new ju;Gi.setAnimationLoop(Fd),typeof self<"u"&&Gi.setContext(self),this.setAnimationLoop=function(T){Ga=T,ne.setAnimationLoop(T),T===null?Gi.stop():Gi.start()},ne.addEventListener("sessionstart",Sc),ne.addEventListener("sessionend",xc),this.render=function(T,I){if(I!==void 0&&I.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;D!==null&&D.renderStart(T,I);const W=ne.enabled===!0&&ne.isPresenting===!0,H=R!==null&&(J===null||W)&&R.begin(w,J);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(I),I=ne.getCamera()),T.isScene===!0&&T.onBeforeRender(w,T,I,J),x=Z.get(T,E.length),x.init(I),x.state.textureUnits=Ue.getTextureUnits(),E.push(x),yt.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?Wt.setFromArrayCamera(I):Je.setFromProjectionMatrix(yt,Nn,I.reversedDepth),pn=this.localClippingEnabled,wt=Q.init(this.clippingPlanes,pn),b=le.get(T,_.length),b.init(),_.push(b),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const be=w.xr.getDepthSensingMesh();be!==null&&Va(be,I,-1/0,w.sortObjects)}Va(T,I,0,w.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),w.sortObjects===!0&&b.sort(ze,Dt),mn=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,mn&&xe.addToRenderList(b,T),this.info.autoReset===!0&&this.info.reset(),wt===!0&&Q.beginShadows();const V=x.state.shadowsArray;if(ae.render(V,T,I),wt===!0&&Q.endShadows(),(H&&R.hasRenderPass())===!1){const be=b.opaque,he=b.transmissive;if(x.setupLights(),I.isArrayCamera){const Me=I.cameras;if(he.length>0)for(let Re=0,Ne=Me.length;Re<Ne;Re++){const je=Me[Re];bc(be,he,T,je)}mn&&xe.render(T);for(let Re=0,Ne=Me.length;Re<Ne;Re++){const je=Me[Re];yc(b,T,je,je.viewport)}}else he.length>0&&bc(be,he,T,I),mn&&xe.render(T),yc(b,T,I)}J!==null&&B===0&&(Ue.updateMultisampleRenderTarget(J),Ue.updateRenderTargetMipmap(J)),H&&R.end(w),T.isScene===!0&&T.onAfterRender(w,T,I),ue.resetDefaultState(),X=-1,j=null,E.pop(),E.length>0?(x=E[E.length-1],Ue.setTextureUnits(x.state.textureUnits),wt===!0&&Q.setGlobalState(w.clippingPlanes,x.state.camera)):x=null,_.pop(),_.length>0?b=_[_.length-1]:b=null,D!==null&&D.renderEnd()};function Va(T,I,W,H){if(T.visible===!1)return;if(T.layers.test(I.layers)){if(T.isGroup)W=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(I);else if(T.isLight)x.pushLight(T),T.castShadow&&x.pushShadow(T);else if(T.isSprite){const be=I.isArrayCamera?Wt:Je;if(!T.frustumCulled||T.intersectsFrustum(be)){H&&Xt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(yt);const he=ee.update(T),Me=T.material;Me.visible&&b.push(T,he,Me,W,Xt.z,null,I)}}else if(T.isMesh||T.isLine||T.isPoints){const be=I.isArrayCamera?Wt:Je;if(!T.frustumCulled||T.intersectsFrustum(be)){const he=ee.update(T),Me=T.material;if(H&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Xt.copy(T.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Xt.copy(he.boundingSphere.center)),Xt.applyMatrix4(T.matrixWorld).applyMatrix4(yt)),Array.isArray(Me)){const Re=he.groups;for(let Ne=0,je=Re.length;Ne<je;Ne++){const Ae=Re[Ne],Qe=Me[Ae.materialIndex];Qe&&Qe.visible&&b.push(T,he,Qe,W,Xt.z,Ae,I)}}else Me.visible&&b.push(T,he,Me,W,Xt.z,null,I)}}}const ce=T.children;for(let be=0,he=ce.length;be<he;be++)Va(ce[be],I,W,H)}function yc(T,I,W,H){const{opaque:V,transmissive:ce,transparent:be}=T;x.setupLightsView(W),wt===!0&&Q.setGlobalState(w.clippingPlanes,W),H&&oe.viewport(ge.copy(H)),V.length>0&&Lr(V,I,W),ce.length>0&&Lr(ce,I,W),be.length>0&&Lr(be,I,W),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function bc(T,I,W,H){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[H.id]===void 0){const Ae=bt.has("EXT_color_buffer_half_float")||bt.has("EXT_color_buffer_float");x.state.transmissionRenderTarget[H.id]=new Zn(1,1,{generateMipmaps:!0,type:Ae?Kn:dn,minFilter:Bs,samples:Math.max(4,Et.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tt.workingColorSpace})}const ce=x.state.transmissionRenderTarget[H.id],be=H.viewport||ge;ce.setSize(be.z*w.transmissionResolutionScale,be.w*w.transmissionResolutionScale);const he=w.getRenderTarget(),Me=w.getActiveCubeFace(),Re=w.getActiveMipmapLevel();w.setRenderTarget(ce),w.getClearColor(K),de=w.getClearAlpha(),de<1&&w.setClearColor(16777215,.5),w.clear(),mn&&xe.render(W);const Ne=w.toneMapping;w.toneMapping=ci;const je=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),x.setupLightsView(H),wt===!0&&Q.setGlobalState(w.clippingPlanes,H),Lr(T,W,H),Ue.updateMultisampleRenderTarget(ce),Ue.updateRenderTargetMipmap(ce),bt.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let Qe=0,Rt=I.length;Qe<Rt;Qe++){const mt=I[Qe],{object:pt,geometry:qt,material:Ee,group:Jt}=mt;if(Ee.side===ni&&pt.layers.test(H.layers)){const at=Ee.side;Ee.side=rn,Ee.needsUpdate=!0,Ec(pt,W,H,qt,Ee,Jt),Ee.side=at,Ee.needsUpdate=!0,Ae=!0}}Ae===!0&&(Ue.updateMultisampleRenderTarget(ce),Ue.updateRenderTargetMipmap(ce))}w.setRenderTarget(he,Me,Re),w.setClearColor(K,de),je!==void 0&&(H.viewport=je),w.toneMapping=Ne}function Lr(T,I,W){const H=I.isScene===!0?I.overrideMaterial:null;for(let V=0,ce=T.length;V<ce;V++){const be=T[V],{object:he,geometry:Me,group:Re}=be;let Ne=be.material;Ne.allowOverride===!0&&H!==null&&(Ne=H),he.layers.test(W.layers)&&Ec(he,I,W,Me,Ne,Re)}}function Ec(T,I,W,H,V,ce){D!==null&&V.isNodeMaterial&&D.setObject(T,V),T.onBeforeRender(w,I,W,H,V,ce),T.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),V.onBeforeRender(w,I,W,H,T,ce),V.transparent===!0&&V.side===ni&&V.forceSinglePass===!1?(V.side=rn,V.needsUpdate=!0,w.renderBufferDirect(W,I,H,V,T,ce),V.side=ns,V.needsUpdate=!0,w.renderBufferDirect(W,I,H,V,T,ce),V.side=ni):w.renderBufferDirect(W,I,H,V,T,ce),T.onAfterRender(w,I,W,H,V,ce)}function Ac(T){let I=0;for(const W of T)W.texture!==null&&I++;return I}function Zs(T,I,W){I.isScene!==!0&&(I=on);const H=De.get(T),V=x.state.lights,ce=x.state.shadowsArray,be=V.state.version,he=$.getParameters(T,V.state,ce,I,W,x.state.lightProbeGridArray),Me=$.getProgramCacheKey(he);let Re=H.programs;H.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?I.environment:null,H.fog=I.fog;const Ne=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;H.envMap=C.get(T.envMap||H.environment,Ne),H.envMapRotation=H.environment!==null&&T.envMap===null?I.environmentRotation:T.envMapRotation,Re===void 0&&(T.addEventListener("dispose",Xe),Re=new Map,H.programs=Re,H.programVariants=new Map);let je=Re.get(Me);if(je!==void 0){if(H.currentProgram===je&&H.lightsStateVersion===be)return wc(T,he),je}else he.uniforms=$.getUniforms(T),D!==null&&T.isNodeMaterial&&D.build(T,W,he),T.onBeforeCompile(he,w),je=$.acquireProgram(he,Me),Re.set(Me,je),H.uniforms=he.uniforms;const Ae=H.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ae.clippingPlanes=Q.uniform),wc(T,he),H.needsLights=Id(T),H.lightsStateVersion=be,H.needsLights&&(Ae.ambientLightColor.value=V.state.ambient,Ae.sunLights.value=V.state.sun,Ae.sunLightShadows.value=V.state.sunShadow,Ae.directionalLights.value=V.state.directional,Ae.directionalLightShadows.value=V.state.directionalShadow,Ae.spotLights.value=V.state.spot,Ae.spotLightShadows.value=V.state.spotShadow,Ae.rectAreaLights.value=V.state.rectArea,Ae.ltc_1.value=V.state.rectAreaLTC1,Ae.ltc_2.value=V.state.rectAreaLTC2,Ae.pointLights.value=V.state.point,Ae.pointLightShadows.value=V.state.pointShadow,Ae.hemisphereLights.value=V.state.hemi,Ae.sunShadowMatrix.value=V.state.sunShadowMatrix,Ae.sunShadowCascade.value=V.state.sunShadowCascade,Ae.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ae.spotLightMatrix.value=V.state.spotLightMatrix,Ae.spotLightMap.value=V.state.spotLightMap,Ae.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=Ac(x.state.lightProbeGridArray),H.currentProgram=je,H.uniformsList=null,je}function Ld(T,I,W,H,V){const ce=De.get(T),be=ce.currentProgram.id+","+H+","+V;let he=ce.programVariants.get(be);return he===void 0?(he=Zs(T,I,W),ce.programVariants.set(be,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=H,ce.toneMapping=V),he}function Tc(T){if(T.uniformsList===null){const I=T.currentProgram.getUniforms();T.uniformsList=_a.seqWithValue(I.seq,T.uniforms)}return T.uniformsList}function wc(T,I){const W=De.get(T);W.outputColorSpace=I.outputColorSpace,W.batching=I.batching,W.batchingColor=I.batchingColor,W.instancing=I.instancing,W.instancingColor=I.instancingColor,W.instancingMorph=I.instancingMorph,W.skinning=I.skinning,W.morphTargets=I.morphTargets,W.morphNormals=I.morphNormals,W.morphColors=I.morphColors,W.morphTargetsCount=I.morphTargetsCount,W.numClippingPlanes=I.numClippingPlanes,W.numIntersection=I.numClipIntersection,W.vertexAlphas=I.vertexAlphas,W.vertexTangents=I.vertexTangents,W.toneMapping=I.toneMapping}function Pd(T,I,W,H,V){I.isScene!==!0&&(I=on),Ue.resetTextureUnits();const ce=I.fog,be=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?I.environment:null,he=J===null?w.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:tt.workingColorSpace,Me=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Re=C.get(H.envMap||be,Me),Ne=H.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,je=!!W.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ae=!!W.morphAttributes.position,Qe=!!W.morphAttributes.normal,Rt=!!W.morphAttributes.color;let mt=ci;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(mt=w.toneMapping);const pt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,qt=pt!==void 0?pt.length:0,Ee=De.get(H),Jt=x.state.lights;if(wt===!0&&(pn===!0||T!==j)){const _t=T===j&&H.id===X;Q.setState(H,T,_t)}let at=!1,Vi=!1;H.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Jt.state.version||V.isBatchedMesh&&Ee.batching===!1||!V.isBatchedMesh&&Ee.batching===!0||V.isBatchedMesh&&Ee.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ee.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ee.instancing===!1||!V.isInstancedMesh&&Ee.instancing===!0||V.isSkinnedMesh&&Ee.skinning===!1||!V.isSkinnedMesh&&Ee.skinning===!0||V.isInstancedMesh&&Ee.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ee.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ee.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ee.instancingMorph===!1&&V.morphTexture!==null||Ee.envMap!==Re||H.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Q.numPlanes||Ee.numIntersection!==Q.numIntersection)||Ee.vertexAlphas!==Ne||Ee.vertexTangents!==je||Ee.morphTargets!==Ae||Ee.morphNormals!==Qe||Ee.morphColors!==Rt||Ee.morphTargetsCount!==qt||Ee.numLightProbeGrids!==Ac(x.state.lightProbeGridArray)?at=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==mt)&&(Vi=!0):(at=!0,Ee.__version=H.version);let Yt=Ee.currentProgram;(at===!0||Vi===!0)&&(Yt=Vi===!0?Ld(H,I,V,he,mt):Zs(H,I,V),D&&H.isNodeMaterial&&D.onUpdateProgram(H,Yt,Ee));let Pr=!1,gi=!1,Wi=!1;const rt=Yt.getUniforms(),Ht=Ee.uniforms;if(oe.useProgram(Yt.program)&&(Pr=!0,gi=!0,Wi=!0),H.id!==X&&(X=H.id,gi=!0),Pr||j!==T){oe.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),rt.setValue(N,"projectionMatrix",T.projectionMatrix),rt.setValue(N,"viewMatrix",T.matrixWorldInverse);const Ot=rt.map.cameraPosition;Ot!==void 0&&Ot.setValue(N,Tn.setFromMatrixPosition(T.matrixWorld)),Et.logarithmicDepthBuffer&&rt.setValue(N,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&rt.setValue(N,"isOrthographic",T.isOrthographicCamera===!0),j!==T&&(j=T,gi=!0,Wi=!0)}if(Ee.needsLights&&(Jt.state.sunShadowMap.length>0&&rt.setValue(N,"sunShadowMap",Jt.state.sunShadowMap,Ue),Jt.state.directionalShadowMap.length>0&&rt.setValue(N,"directionalShadowMap",Jt.state.directionalShadowMap,Ue),Jt.state.spotShadowMap.length>0&&rt.setValue(N,"spotShadowMap",Jt.state.spotShadowMap,Ue),Jt.state.pointShadowMap.length>0&&rt.setValue(N,"pointShadowMap",Jt.state.pointShadowMap,Ue)),V.isSkinnedMesh){rt.setOptional(N,V,"bindMatrix"),rt.setOptional(N,V,"bindMatrixInverse");const _t=V.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),rt.setValue(N,"boneTexture",_t.boneTexture,Ue))}V.isBatchedMesh&&(rt.setOptional(N,V,"batchingTexture"),rt.setValue(N,"batchingTexture",V._matricesTexture,Ue),rt.setOptional(N,V,"batchingIdTexture"),rt.setValue(N,"batchingIdTexture",V._indirectTexture,Ue),rt.setOptional(N,V,"batchingColorTexture"),V._colorsTexture!==null&&rt.setValue(N,"batchingColorTexture",V._colorsTexture,Ue));const Rn=W.morphAttributes;if((Rn.position!==void 0||Rn.normal!==void 0||Rn.color!==void 0)&&L.update(V,W,Yt),(gi||Ee.receiveShadow!==V.receiveShadow)&&(Ee.receiveShadow=V.receiveShadow,rt.setValue(N,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&I.environment!==null&&(Ht.envMapIntensity.value=I.environmentIntensity),Ht.dfgLUT!==void 0&&(Ht.dfgLUT.value=iv()),gi){if(rt.setValue(N,"toneMappingExposure",w.toneMappingExposure),Ee.needsLights&&Dd(Ht,Wi),ce&&H.fog===!0&&re.refreshFogUniforms(Ht,ce),re.refreshMaterialUniforms(Ht,H,_e,Fe,x.state.transmissionRenderTarget[T.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const _t=S;let Ot=0;for(const On of x.state.lightProbeGridArray)On.texture!==null&&(_t.textures[Ot]=On.texture,_t.min[Ot]=On.boundingBox.min,_t.max[Ot]=On.boundingBox.max,_t.resolution[Ot]=On.resolution,_t.intensity[Ot]=On.intensity,Ot++);for(const On in _t)_t[On].length=Ot;Ht.probesSH.value=_t.textures,Ht.probesMin.value=_t.min,Ht.probesMax.value=_t.max,Ht.probesResolution.value=_t.resolution,Ht.probesIntensity.value=_t.intensity}_a.upload(N,Tc(Ee),Ht,Ue)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(_a.upload(N,Tc(Ee),Ht,Ue),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&rt.setValue(N,"center",V.center),rt.setValue(N,"modelViewMatrix",V.modelViewMatrix),rt.setValue(N,"normalMatrix",V.normalMatrix),rt.setValue(N,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const _t=H.uniformsGroups;for(let Ot=0,On=_t.length;Ot<On;Ot++){const Cc=_t[Ot];fe.update(Cc,Yt),fe.bind(Cc,Yt)}}return Yt}function Dd(T,I){T.ambientLightColor.needsUpdate=I,T.sunLights.needsUpdate=I,T.sunLightShadows.needsUpdate=I,T.directionalLights.needsUpdate=I,T.directionalLightShadows.needsUpdate=I,T.pointLights.needsUpdate=I,T.pointLightShadows.needsUpdate=I,T.spotLights.needsUpdate=I,T.spotLightShadows.needsUpdate=I,T.rectAreaLights.needsUpdate=I,T.hemisphereLights.needsUpdate=I}function Id(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(T,I,W){const H=De.get(T);H.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),De.get(T.texture).__webglTexture=I,De.get(T.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:W,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,I){const W=De.get(T);W.__webglFramebuffer=I,W.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(T,I=0,W=0){J=T,Y=I,B=W;let H=null,V=!1,ce=!1;if(T){const he=De.get(T);if(he.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(N.FRAMEBUFFER,he.__webglFramebuffer),ge.copy(T.viewport),Se.copy(T.scissor),Ze=T.scissorTest,oe.viewport(ge),oe.scissor(Se),oe.setScissorTest(Ze),X=-1;return}else if(he.__webglFramebuffer===void 0)Ue.setupRenderTarget(T);else if(he.__hasExternalTextures)Ue.rebindTextures(T,De.get(T.texture).__webglTexture,De.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ne=T.depthTexture;if(he.__boundDepthTexture!==Ne){if(Ne!==null&&De.has(Ne)&&(T.width!==Ne.image.width||T.height!==Ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(T)}}const Me=T.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(ce=!0);const Re=De.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Re[I])?H=Re[I][W]:H=Re[I],V=!0):T.samples>0&&Ue.useMultisampledRTT(T)===!1?H=De.get(T).__webglMultisampledFramebuffer:Array.isArray(Re)?H=Re[W]:H=Re,ge.copy(T.viewport),Se.copy(T.scissor),Ze=T.scissorTest}else ge.copy(Pe).multiplyScalar(_e).round(),Se.copy(ct).multiplyScalar(_e).round(),Ze=xt;if(W!==0&&(H=P),oe.bindFramebuffer(N.FRAMEBUFFER,H)&&oe.drawBuffers(T,H),oe.viewport(ge),oe.scissor(Se),oe.setScissorTest(Ze),V){const he=De.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+I,he.__webglTexture,W)}else if(ce){const he=I;for(let Me=0;Me<T.textures.length;Me++){const Re=De.get(T.textures[Me]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Me,Re.__webglTexture,W,he)}}else if(T!==null&&W!==0){const he=De.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,he.__webglTexture,W)}X=-1};function Rc(T){const I=De.get(T);return(I.__readFormat!==T.format||I.__readType!==T.type)&&(I.__readFormat=T.format,I.__readType=T.type,I.__formatReadable=Et.textureFormatReadable(T.format),I.__typeReadable=Et.textureTypeReadable(T.type)),I}this.readRenderTargetPixels=function(T,I,W,H,V,ce,be,he=0){if(!(T&&T.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&be!==void 0&&(Me=Me[be]),Array.isArray(Me)&&(Me=Me[0]),Me){const Re=oe.getBoundFramebuffer(N.READ_FRAMEBUFFER);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Me);try{const Ne=T.textures[he],je=Ne.format,Ae=Ne.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+he);const Qe=Rc(Ne);if(Qe.__formatReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qe.__typeReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=T.width-H&&W>=0&&W<=T.height-V&&N.readPixels(I,W,H,V,se.convert(je),se.convert(Ae),ce)}finally{oe.bindFramebuffer(N.READ_FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(T,I,W,H,V,ce,be,he=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&be!==void 0&&(Me=Me[be]),Array.isArray(Me)&&(Me=Me[0]),Me)if(I>=0&&I<=T.width-H&&W>=0&&W<=T.height-V){const Re=oe.getBoundFramebuffer(N.READ_FRAMEBUFFER);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Me);const Ne=T.textures[he],je=Ne.format,Ae=Ne.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+he);const Qe=Rc(Ne);if(Qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Rt=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Rt),N.bufferData(N.PIXEL_PACK_BUFFER,ce.byteLength,N.STREAM_READ),N.readPixels(I,W,H,V,se.convert(je),se.convert(Ae),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(N.READ_FRAMEBUFFER,Re);const mt=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Sp(N,mt,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Rt),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ce),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(Rt),N.deleteSync(mt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,I=null,W=0){const H=Math.pow(2,-W),V=Math.floor(T.image.width*H),ce=Math.floor(T.image.height*H),be=I!==null?I.x:0,he=I!==null?I.y:0;Ue.setTexture2D(T,0),oe.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,W,0,0,be,he,V,ce),oe.unbindTexture()},this.copyTextureToTexture=function(T,I,W=null,H=null,V=0,ce=0){let be,he,Me,Re,Ne,je,Ae,Qe,Rt;const mt=T.isCompressedTexture?T.mipmaps[ce]:T.image;if(W!==null)be=W.max.x-W.min.x,he=W.max.y-W.min.y,Me=W.isBox3?W.max.z-W.min.z:1,Re=W.min.x,Ne=W.min.y,je=W.isBox3?W.min.z:0;else{const rt=Math.pow(2,-V);be=Math.floor(T.width*rt),he=Math.floor(T.height*rt),T.isDataArrayTexture?Me=mt.depth:T.isData3DTexture?Me=Math.floor(mt.depth*rt):Me=1,Re=0,Ne=0,je=0}H!==null?(Ae=H.x,Qe=H.y,Rt=H.z):(Ae=0,Qe=0,Rt=0);const pt=se.convert(I.format),qt=se.convert(I.type);let Ee;I.isData3DTexture?(Ue.setTexture3D(I,0),Ee=N.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Ue.setTexture2DArray(I,0),Ee=N.TEXTURE_2D_ARRAY):(Ue.setTexture2D(I,0),Ee=N.TEXTURE_2D),oe.activeTexture(N.TEXTURE0),oe.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,I.flipY),oe.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),oe.pixelStorei(N.UNPACK_ALIGNMENT,I.unpackAlignment);const Jt=oe.getParameter(N.UNPACK_ROW_LENGTH),at=oe.getParameter(N.UNPACK_IMAGE_HEIGHT),Vi=oe.getParameter(N.UNPACK_SKIP_PIXELS),Yt=oe.getParameter(N.UNPACK_SKIP_ROWS),Pr=oe.getParameter(N.UNPACK_SKIP_IMAGES);oe.pixelStorei(N.UNPACK_ROW_LENGTH,mt.width),oe.pixelStorei(N.UNPACK_IMAGE_HEIGHT,mt.height),oe.pixelStorei(N.UNPACK_SKIP_PIXELS,Re),oe.pixelStorei(N.UNPACK_SKIP_ROWS,Ne),oe.pixelStorei(N.UNPACK_SKIP_IMAGES,je);const gi=T.isDataArrayTexture||T.isData3DTexture,Wi=I.isDataArrayTexture||I.isData3DTexture;if(T.isDepthTexture){const rt=De.get(T),Ht=De.get(I),Rn=De.get(rt.__renderTarget),_t=De.get(Ht.__renderTarget);oe.bindFramebuffer(N.READ_FRAMEBUFFER,Rn.__webglFramebuffer),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let Ot=0;Ot<Me;Ot++)gi&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,De.get(T).__webglTexture,V,je+Ot),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,De.get(I).__webglTexture,ce,Rt+Ot)),N.blitFramebuffer(Re,Ne,Re+be,Ne+he,Ae,Qe,Ae+be,Qe+he,N.DEPTH_BUFFER_BIT,N.NEAREST);oe.bindFramebuffer(N.READ_FRAMEBUFFER,null),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(V!==0||T.isRenderTargetTexture||De.has(T)){const rt=De.get(T),Ht=De.get(I);oe.bindFramebuffer(N.READ_FRAMEBUFFER,U),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,k);for(let Rn=0;Rn<Me;Rn++)gi?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,rt.__webglTexture,V,je+Rn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,rt.__webglTexture,V),Wi?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ht.__webglTexture,ce,Rt+Rn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Ht.__webglTexture,ce),V!==0?N.blitFramebuffer(Re,Ne,Re+be,Ne+he,Ae,Qe,Ae+be,Qe+he,N.COLOR_BUFFER_BIT,N.NEAREST):Wi?N.copyTexSubImage3D(Ee,ce,Ae,Qe,Rt+Rn,Re,Ne,be,he):N.copyTexSubImage2D(Ee,ce,Ae,Qe,Re,Ne,be,he);oe.bindFramebuffer(N.READ_FRAMEBUFFER,null),oe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else Wi?T.isDataTexture||T.isData3DTexture?N.texSubImage3D(Ee,ce,Ae,Qe,Rt,be,he,Me,pt,qt,mt.data):I.isCompressedArrayTexture?N.compressedTexSubImage3D(Ee,ce,Ae,Qe,Rt,mt.width,mt.height,Me,pt,mt.data):N.texSubImage3D(Ee,ce,Ae,Qe,Rt,be,he,Me,pt,qt,mt):T.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,ce,Ae,Qe,be,he,pt,qt,mt.data):T.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,ce,Ae,Qe,mt.width,mt.height,pt,mt.data):N.texSubImage2D(N.TEXTURE_2D,ce,Ae,Qe,be,he,pt,qt,mt);oe.pixelStorei(N.UNPACK_ROW_LENGTH,Jt),oe.pixelStorei(N.UNPACK_IMAGE_HEIGHT,at),oe.pixelStorei(N.UNPACK_SKIP_PIXELS,Vi),oe.pixelStorei(N.UNPACK_SKIP_ROWS,Yt),oe.pixelStorei(N.UNPACK_SKIP_IMAGES,Pr),ce===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&N.generateMipmap(Ee),oe.unbindTexture()},this.initRenderTarget=function(T){De.get(T).__webglFramebuffer===void 0&&Ue.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ue.setTextureCube(T,0):T.isData3DTexture?Ue.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ue.setTexture2DArray(T,0):Ue.setTexture2D(T,0),oe.unbindTexture()},this.resetState=function(){Y=0,B=0,J=null,oe.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=tt._getUnpackColorSpace()}}const Wn=Math.PI/180,mr=2*Math.PI,Xh=Math.cos(52*Wn)-1e-9,rv=18,un=3676711,lt=16774102,Sn=16757538,aa=260,qh=96,Cl={red:new ke(Ke.red.main),green:new ke(Ke.green.main),blue:new ke(Ke.blue.main),amber:new ke(Ke.amber.main),purple:new ke(Ke.purple.main),cocoa:new ke(Ke.cocoa.main)};for(const n of Object.values(Cl))n.convertLinearToSRGB();function av(){return new ki({lights:!0,uniforms:Zu.clone(me.lights),vertexShader:`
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
        float edge = clamp(2. * (1. - dot(n, n)), 0., 1.);
        float gleam = smoothstep(-.12, .32, n.y) * edge;
        float sheen = smoothstep(.13, .38, local.y) * .13;
        // A tiny catchlight on each vertical face keeps the chocolate trim
        // legible from the sides and back, without washing out its dark center.
        float u = abs(local.z) > abs(local.x) ? local.x * sign(local.z) : -local.z * sign(local.x);
        vec2 spot = vec2(u + .22, local.y - .263);
        sheen += .2 * (1. - smoothstep(.001, .01, dot(spot * vec2(.7, 1.45), spot)));
        vec3 rgb = tint * (.94 + .23 * local.y - .15 * edge);
        rgb = mix(rgb, vec3(1., .99, .92), .59 * gleam + sheen);
        gl_FragColor = vec4(rgb, 1.);
      }`})}function ov(){const n=[],e=[],t=[],i=new G,s=new G;function r(o,c,h){i.subVectors(n[c],n[o]),s.subVectors(n[h],n[o]),i.cross(s).dot(n[o])>0?t.push(o,c,h):t.push(o,h,c)}function a(o,c,h,d){r(o,c,h),r(h,c,d)}for(let o=0;o<8;o++){const c=new G(o&1?1:-1,o&2?1:-1,o&4?1:-1);for(let h=0;h<3;h++){const d=new G().setComponent(h,c.getComponent(h));n.push(c.clone().multiplyScalar(.37).addScaledVector(d,.095)),e.push(d.x,d.y,d.z)}r(o*3,o*3+1,o*3+2)}for(let o=0;o<3;o++){const c=(o+1)%3,h=(o+2)%3;for(let d=0;d<8;d++){if(!(d&1<<o)){const p=d|1<<o;a(d*3+c,d*3+h,p*3+c,p*3+h)}if(!(d&(1<<c|1<<h))){const p=d*3+o,m=p+3*(1<<c),g=3*(1<<h);a(p,m,p+g,m+g)}}}const l=new An;return l.setAttribute("position",new Tt(n.flatMap(o=>o.toArray()),3)),l.setAttribute("normal",new Tt(e,3)),l.setIndex(t),l}function Yh(n){const e=document.createElement("canvas");e.width=e.height=n?128:512;const t=e.getContext("2d");t.scale(e.width/512,e.height/512),t.translate(256,256);const i=t.createRadialGradient(0,0,0,0,0,256);if(n)i.addColorStop(0,"#75331599"),i.addColorStop(.77,"#A1502180"),i.addColorStop(1,"#AF672700");else{t.fillStyle="#FFCB87",t.fillRect(-256,-256,512,512);for(let r=0;r<54;r++){const a=-253+9.5*r;t.lineWidth=r%6?1.8:3,t.strokeStyle=r%3?"#BE672437":"#FFF2B68C",t.beginPath(),t.moveTo(-256,a),t.bezierCurveTo(-80,a+12*Math.sin(r*.8),57,a-9,256,a),t.stroke(),r%5===0&&(t.beginPath(),t.ellipse(Math.sin(r)*156,a+4,23,2.8,0,0,mr),t.stroke())}for(const[r,a,l]of[[245,22,"#DF8B46"],[245,16,"#FFDB91"],[237,4,"#FFF3C5"],[230,4,"#B96A36"],[221,3,"#FFF6C8"],[199,2,"#D79154"]])t.beginPath(),t.arc(0,0,r,0,mr),t.strokeStyle=l,t.lineWidth=a,t.stroke();for(let r=0;r<36;r++)t.rotate(mr/36),t.fillStyle=r%3?"#D18748":"#FFF1C3",t.fillRect(-2,205,4,r%3?7:12);i.addColorStop(0,"#7A34179C"),i.addColorStop(.54,"#84360D60"),i.addColorStop(.83,"#A5541800")}t.fillStyle=i,t.fillRect(-256,-256,512,512);const s=new Kp(e);return s.colorSpace=hn,s}function lv(){const n=new ji,e=new jl(1,96).rotateX(-Math.PI/2);n.add(new en(e,new Cs({map:Yh(!1)})));function t(o,c,h,d,p){const m=new en(new ec(o,c,d,96,1,!0),new Qu({color:p,roughness:.62}));m.position.y=h-d/2,n.add(m)}t(1,1.005,0,.035,16760179),t(1.005,.995,-.035,.072,14515e3),t(.995,.96,-.107,.032,10768935);const i=new ji,s=new en(e,new Cs({map:Yh(!0),transparent:!0,depthWrite:!1}));s.position.set(-.025,-.14,-.015),s.scale.setScalar(1.1),i.add(n,s);function r(o,c,h,d){const p=new en(new tc(o,c,64,1,-142*Wn,104*Wn),new Cs({color:h}));return p.rotation.x=-Math.PI/2,p.position.y=d,i.add(p),p}r(.887,1.024,16158999,.006),r(.9,1.012,16766262,.01);const a=r(.927,.99,16776928,.014);a.material.transparent=!0;const l=new ka(1,12,8);for(const o of[-52,0,52]){const c=new en(l,new Cs({color:16776939}));c.position.set(.96*Math.sin(o*Wn),.021,.96*Math.cos(o*Wn)),c.scale.set(.037,.033,.037),i.add(c)}return{base:i,wood:n,light:a}}function Lo(n,e,t){const i=new Vu(n,e,t);return i.frustumCulled=!1,i.instanceMatrix.setUsage(qc),i.setColorAt(0,new ke),i.instanceColor.setUsage(qc),i.count=0,i}function Po(n,e){n.count=e,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0}class cv{constructor(){O(this,"position",new G);O(this,"velocity",new G);O(this,"spin",new G);O(this,"tint",new ke);O(this,"age",0);O(this,"life",0);O(this,"size",0)}}function va(n){n(0,-.08,.48,.23,.186,.09,un),n(0,-.157,.55,.139,.086,.04,16737671)}function Fl(n,e){for(let t=0;t<5;t++){const i=t*mr/5;n(-.21*Math.sin(i),.21*Math.cos(i),e*.48,.132,.227,.092,16756672,i)}n(0,0,e*.55,.154,.154,.095,Sn)}function Ki(n,e,t){n(0,0,e*.47,.4,.4,.12,Sn),n(0,0,e*.53,.3,.3,.15,t),n(-.09,.1,e*.66,.099,.066,.036,lt,.65)}function hv(n,e,t){const{gx:i,gy:s,gz:r}=e,a=Math.abs(i),l=Math.abs(r),o=Math.sign(r);switch(n){case"cupcake":case"sundae":case"icecream":case"cake":case"castlecake":{const c=n==="cupcake"?3:n==="sundae"?4:n==="icecream"?6:2;c>2&&i===0&&s===c-1&&r===2&&va(t),s===c&&(l===2||a===2&&l===1)&&c>2&&!e.accent&&(t(0,.27,o*.47,.4,.145,.078,lt),t(.15*o,.13,o*.48,.125,a%2?.16:.26,.076,lt)),c===2&&s===c&&(l===3||a===2&&l===2)&&t(0,-.27,o*.47,.36,.14,.11,lt),n==="castlecake"&&s===6&&a===2&&l===2&&t(0,.53,0,.27,.32,.27,Sn),n==="icecream"&&s===2&&l===1&&(t(0,0,o*.47,.056,.47,.034,16768392,.79),t(0,0,o*.47,.056,.47,.034,16768392,-.79));break}case"sailboat":case"pirateship":s===2&&l===2&&a<=4&&i%2===0&&Ki(t,o,1464206);break;case"ferriswheel":s===9&&!i&&l===2?Ki(t,o,16464218):r===2&&s>1&&s%2===1&&Ki(t,1,2326444);break;case"starstation":s===7&&i%2===0&&r%2===0&&a+l>=6&&t(0,.46,0,.26,.13,.26,16770920),s===5&&!i&&l===6&&Ki(t,o,2403307);break;case"mechadragon":!i&&s===5&&r===6&&Ki(t,1,2542570),a===2&&s===15&&t(0,.43,0,.31,.37,.31,Sn),a>=4&&a%2===0&&s===a+3&&t(0,0,r?-.47:.47,.24,.24,.11,Sn),s===9&&a===1&&r===6&&t(0,-.3,.49,.16,.27,.1,lt);break;case"corgi":i===0&&s===7&&(t(0,0,.49,.347,.36,.1,lt),t(0,0,.54,.244,.279,.15,15281236),t(-.067,.095,.68,.077,.055,.036,16777215)),s===5&&a===1&&r===2&&t(0,-.24,.48,.27,.098,.074,lt,i*.19);break;case"pineapple":case"mushroom":s===1&&!i&&r===(n==="pineapple"?2:3)&&(t(0,0,.47,.374,.425,.081,10438441),t(0,0,.534,.289,.352,.061,16363334),t(.17,-.06,.599,.072,.072,.04,lt)),n==="mushroom"&&s===7&&a===2&&r===-3&&t(0,0,-.47,.32,.32,.1,lt),n==="pineapple"&&s===3&&a===1&&l===3&&t(0,0,o*.48,.065,.335,.039,lt,i*.7);break;case"penguin":s===8&&!i&&!r&&t(0,.51,0,.32,.32,.32,lt),(s===2||s===3)&&i===0&&r===3&&t(0,0,.49,.14,.14,.07,un),e.part==="ear"&&s===7&&r===0&&t(0,0,.47,.32,.34,.1,16761274);break;case"teapot":r===-2&&s===3&&!i&&Fl(t,-1),i===-7&&s===5&&!r&&t(0,.47,0,.29,.04,.4,un);break;case"duck":s===0&&a===2&&l===2&&(t(0,.5,0,.29,.29,.29,13302527),t(.3,.51,.16,.147,.143,.15,lt));break;case"owl":if(s===10&&a===3&&t(0,0,.48,.136,.357,.073,16764326,-.55*Math.sign(i)),s===2&&a<2&&l===2)for(const c of[-1,1])t(.15*c,0,o*.47,.089,.24,.053,lt,-.85*c);break;case"boba":s===4&&i===0&&r===3&&va(t),s<=2&&(l===(s&&!i?3:2)||a===2&&l===1&&!s)&&(t(0,0,o*.48,.308,.31,.142,4661563),t(-.09,.105,o*.6,.076,.066,.038,16768456)),s===15&&t(0,.47,0,.3,.034,.3,un);break;case"fox":if(s===7&&!i&&r===3&&t(0,0,.49,.17,.36,.09,lt),s===4&&!i&&r===3){for(const c of[-1,1])t(c*.29,0,.5,.245,.29,.093,11953151,c*.46);t(0,0,.61,.138,.145,.1,Sn)}break;case"cactus":if(a===5&&s===(i<0?9:11)&&r===1&&Fl(t,1),s===8&&!i&&r===2&&va(t),a===5&&l===1&&s%2===0)for(const c of[-1,1])t(.1*c,0,o*.48,.057,.218,.04,lt,-.49*c);break;case"train":case"clowncar":s===1&&l===3&&(n==="train"?i===-5||i===-1||i===4:a===4)&&Ki(t,o,un);break;case"carousel":if(s===6&&l===4&&a<=2&&(t(0,-.25,o*.48,.34,.178,.086,lt),t(0,.15,o*.48,.113,.113,.094,16773523)),s===3&&a===2&&l===2){t(0,-.04,o*.5,.42,.212,.128,lt),t(o*.275,.159,o*.5,.155,.275,.125,lt,-o*.28),t(o*.34,.253,o*.52,.212,.12,.12,lt),t(o*.33,.295,o*.64,.05,.05,.037,un);for(const c of[-1,1])t(c*.23,-.26,o*.496,.072,.19,.07,lt,c*.35)}break;case"dino":s===9&&a===1&&r===6&&t(0,-.3,.49,.128,.204,.07,lt),(s===2||s===3)&&a===3&&!r&&t(.48*Math.sign(i),0,0,.08,.24,.27,11922786);break;case"rocket":s===8&&r===-3&&!i&&Ki(t,-1,2196684),s===3&&a===4&&(t(0,0,.47,.29,.128,.06,lt,-Math.sign(i)*.65),t(0,0,-.47,.29,.128,.06,lt,-Math.sign(i)*.65)),s===16&&!i&&!r&&t(0,.48,0,.216,.29,.216,16726347);break;case"castle":s===6&&a===3&&l===4&&(t(0,0,o*.48,.234,.39,.067,un),t(0,0,o*.529,.166,.306,.053,16770937)),s===6&&a===4&&l===3&&t(Math.sign(i)*.48,0,0,.057,.313,.166,Sn),s===1&&r===3&&a===1&&t(0,0,.49,.14,.14,.087,Sn),s===10&&a===3&&l===3&&t(0,.482,0,.197,.255,.197,Sn);break;case"luckycat":if(s===12&&r===6&&i===-4){t(0,-.123,.48,.25,.19,.087,16548243);for(const c of[-1,1])t(c*.165,.19,.479,.095,.127,.07,16749209,-c*.34)}if(s===8&&a===2&&r===2)for(const c of[-1,1])t(0,c*.12,.48,.325,.047,.04,un,c*i*.13);break}}class uv{constructor(){O(this,"canvas",document.getElementById("voxel-3d-canvas"));O(this,"scene",new Bp);O(this,"camera",new In(25,1,.1,120));O(this,"table",lv());O(this,"sculpture",new ji);O(this,"candy",av());O(this,"cube",ov());O(this,"blocks",Lo(this.cube,this.candy,or));O(this,"debris",Lo(this.cube,this.candy,aa));O(this,"caps",Lo(new ka(1,12,8),new Qu({roughness:.3,metalness:.04}),qh));O(this,"ornaments",Array.from({length:qh},()=>({host:0,matrix:new ft,color:new ke})));O(this,"ornamentCount",0);O(this,"profile",[]);O(this,"pool",Array.from({length:aa},()=>new cv));O(this,"matrix",new ft);O(this,"rotation",new ls);O(this,"angles",new mi);O(this,"vector",new G);O(this,"scale",new G);O(this,"tint",new ke);O(this,"view",{x:0,z:1,faces:1});O(this,"index",new Map);O(this,"masks",new Uint8Array(or));O(this,"fallbackDepth",new Float32Array(or));O(this,"fallbackOrder",new Uint16Array(or));O(this,"renderer");O(this,"lost",!1);O(this,"disposed",!1);O(this,"grid");O(this,"next",0);O(this,"remaining",-1);O(this,"pitch",24*Wn);O(this,"pitchTarget",this.pitch);O(this,"radius",0);O(this,"portraitDial",!1);O(this,"floor",0);O(this,"impulse",0);O(this,"frameDirty",!0);O(this,"frameWidth",0);O(this,"frameHeight",0);O(this,"frameFooter",0);O(this,"lowPower",!1);O(this,"slowTime",0);O(this,"stillTime",0);O(this,"onLost",e=>{e.preventDefault(),this.lost=!0});O(this,"onRestored",()=>{this.lost=!1,this.remaining=-1,this.frameDirty=!0});const e=new i0(16775920,15978408,1.15),t=new yh(16775403,1.25);t.position.set(6,12,10);const i=new yh(14677247,.45);i.position.set(-8,6,-6),this.scene.add(e,t,i,this.table.base,this.sculpture,this.debris),this.sculpture.add(this.blocks,this.caps);const s={alpha:!0,antialias:!0,preserveDrawingBuffer:!1,desynchronized:!0};try{const r=this.canvas.getContext("webgl2",s);r&&(this.renderer=new sv({canvas:this.canvas,context:r,...s}))}catch{}this.canvas.addEventListener("webglcontextlost",this.onLost),this.canvas.addEventListener("webglcontextrestored",this.onRestored)}isWebGLActive(){return!!this.renderer&&!this.lost}dispose(){if(this.disposed)return;this.disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onRestored);const e=new Set;this.scene.traverse(t=>{t instanceof en&&(t instanceof Vu&&t.dispose(),e.add(t.geometry),t.material instanceof Cs&&t.material.map?.dispose(),t!==this.debris&&t.material.dispose())});for(const t of e)t.dispose();this.scene.clear(),this.renderer?.dispose(),this.renderer=void 0,this.index.clear(),this.profile.length=0}include(e,t){const i=this.profile;for(let s=0;s<i.length;s+=2)if(i[s]===e){i[s+1]=Math.max(i[s+1],t);return}i.push(e,t)}reset(e,t){this.grid=new Nl(e.golemVoxels,e.bounds3d),this.index.clear(),this.profile.length=0,this.ornamentCount=0;let i=0,s=0;const r=e.bounds3d.maxY-e.bounds3d.minY+1;this.floor=e.bounds3d.minY-.465;for(let l=0;l<e.golemVoxels.length;l++){const o=e.golemVoxels[l];this.index.set(o.id,{voxel:o,target:{x:0,y:0}});const c=this.extent(o);o.gy===e.bounds3d.minY&&(i=Math.max(i,c)),s=Math.max(s,c),this.include(o.gy+.5,c),this.include(o.gy-.5,c),this.decorate(e,o,l)}this.portraitDial=t,this.radius=Math.max(i*1.1,s*.8,Math.min(s*1.08,r*.48)),this.include(this.floor+.055*this.radius,this.radius*1.03),this.include(this.floor-.14*this.radius,this.radius*1.13),this.table.base.scale.setScalar(this.radius),this.table.base.position.y=this.floor,this.sculpture.position.y=this.floor;const a=e.sculptureTheme==="train"||e.sculptureTheme==="castle";this.pitchTarget=this.pitch=(a?25:19)*Wn,this.impulse=this.next=0,this.remaining=-1,this.debris.count=0;for(const l of this.pool)l.life=0;this.stillTime=0,this.frameDirty=!0}resize(e,t){const i=Math.min(window.devicePixelRatio||1,1.5),s=t&&this.lowPower?Math.min(i,Math.max(.75,400/Math.max(e.w,e.h))):i,r=Math.max(1,Math.round(e.w*s)),a=Math.max(1,Math.round(e.h*s));(this.canvas.width!==r||this.canvas.height!==a)&&this.renderer?.setSize(r,a,!1)}extent(e){return Math.hypot(Math.abs(e.gx-this.grid.cx)+.5,Math.abs(e.gz-this.grid.cz)+.5)}adjustPitch(e){this.pitchTarget=Math.max(15*Wn,Math.min(38*Wn,this.pitchTarget+e))}frame(e,t,i){const s=e.bounds3d.maxY-e.bounds3d.minY+1,r=this.floor+s/2,a=Math.max(s*3.5,this.radius*6),l=Math.sin(this.pitch),o=Math.cos(this.pitch);let c=0,h=-1/0,d=1/0,p=-1/0;for(let S=0;S<this.profile.length;S+=2){const b=this.profile[S],x=this.profile[S+1],_=b-r,E=a-l*_,R=E-o*x,w=E+o*x,F=(o*_-l*x)/R,D=(o*_+l*x)/w,P=x/Math.sqrt(R*w);p=Math.max(p,(F+D)/2+Math.hypot(P,(F-D)/2)),c=Math.max(c,P),h=Math.max(h,F,D),d=Math.min(d,F,D)}const m=t.h-i;let g=Math.min(t.w*.474/c,m*.968/(h-d));const M=!this.portraitDial&&t.x>0&&t.x<t.w,u=M||this.portraitDial?44:Math.min(58,t.h*.18),f=M?t.h/8-t.x/2:this.portraitDial?u+6:u*1.63,v=(t.w+m)/2-f-Math.SQRT2*(u/2+rv);v>0&&(g=Math.min(g,v/(p-(h+d)/2)));const y=this.camera;y.position.set(0,r+l*a,o*a),y.lookAt(0,r,0),y.aspect=t.w/t.h,y.fov=2*Math.atan(t.h/(2*g))/Wn,y.updateProjectionMatrix(),y.projectionMatrix.elements[9]=((h+d)*g-i)/t.h,y.projectionMatrixInverse.copy(y.projectionMatrix).invert(),y.updateMatrixWorld(),this.frameWidth=t.w,this.frameHeight=t.h,this.frameFooter=i,this.frameDirty=!1}world(e,t,i){return this.vector.set(e-this.grid.cx,t-this.floor,i-this.grid.cz).applyMatrix4(this.sculpture.matrixWorld)}projectVoxelToScreen(e,t,i,s,r={x:0,y:0}){const a=this.world(e,t,i).project(this.camera);return r.x=s.x+(1+a.x)*s.w/2,r.y=s.y+(1-a.y)*s.h/2,r}projectById(e,t){const{voxel:i,target:s}=this.index.get(e);return this.projectVoxelToScreen(i.gx,i.gy,i.gz,t,s)}decorate(e,t,i){if(t.depthFromSurface)return;const s=this.grid.neighbors[i*6+4],r=t.accent&&s>=0&&this.grid.neighbors[s*6]>=0?.15:0,a=(o,c,h,d,p,m,g,M=0)=>{const u=this.ornaments[this.ornamentCount++];u.host=i,c-=r,this.vector.set(t.gx-this.grid.cx+o,t.gy-this.floor+c,t.gz-this.grid.cz+h),this.rotation.setFromEuler(this.angles.set(0,0,M)),u.matrix.compose(this.vector,this.rotation,this.scale.set(d,p,m)),u.color.setHex(g).multiplyScalar(1.85);const f=Math.cos(M),v=Math.sin(M),y=Math.hypot(d*f,p*v),S=Math.hypot(d*v,p*f),b=Math.hypot(Math.abs(this.vector.x)+y,Math.abs(this.vector.z)+m);this.include(t.gy+c-S,b),this.include(t.gy+c+S,b)},l=e.sculptureTheme;switch(t.accent){case"eye":l==="owl"&&a(0,0,.455,.49,.5,.09,Sn),a(0,0,.48,.406,.458,.12,lt),a(0,0,.54,.34,.4,.22,un),a(-.1,.16,.74,.108,.116,.056,16777215),a(.125,-.07,.745,.05,.055,.035,16774343);break;case"nose":if(l==="dino"||l==="mechadragon"){for(const o of[-1,1])a(o*.21,.16,.49,.09,.12,.06,un,o*.3);va(a);break}for(const o of[-1,1])a(o*.23,-.03,.465,.37,.28,.15,lt),a(o*.13,-.1,.61,.16,.052,.032,un,o*.27);a(0,-.235,.57,.134,.15,.057,16737415),a(0,.11,.635,.247,.165,.16,un),a(-.07,.19,.767,.069,.04,.03,16772060);break;case"cheek":a(0,.08,.5,.36,.19,.09,16746390),a(-.12,.14,.58,.09,.04,.02,16766645);break;case"cherry":l==="luckycat"?(a(0,0,.52,.46,.46,.31,16760084),a(0,.16,.76,.4,.065,.057,16770685),a(0,-.07,.81,.28,.045,.036,10048291),a(0,-.16,.8,.075,.1,.055,10048291)):(a(0,.66,0,.45,.4,.43,16717637),a(-.14,.86,.34,.1,.072,.053,16775395),a(.09,1.22,0,.045,.33,.045,7616288,-.4),a(-.13,1.3,0,.32,.13,.13,5360949,-.36));break;case"flame":a(0,.57,0,.044,.18,.044,un),a(0,1,0,.306,.51,.3,16741648,-.19),a(-.03,.98,.19,.17,.32,.16,16772697,.16);break;case"sprinkle":if(l==="pineapple"||l==="train"||l==="rocket")a(0,0,.48,.446,.446,.1,l==="pineapple"?lt:Sn),a(0,0,.52,.336,.336,.14,l==="train"?16774808:2196684),a(-.11,.12,.648,.12,.065,.033,16777215,.72),a(.14,-.08,.646,.058,.052,.029,lt);else if(l==="teapot")Fl(a,1);else if(l==="mushroom")a(0,.04,.47,.345,.346,.105,lt);else{const o=Math.sign(t.gx);a(-o*.13,.09,.487,.096,.265,.085,lt,o*.7),a(o*.18,-.12,.487,.087,.215,.08,16749740,-o*.58)}break;case"bill":{const o=l==="owl"?.34:.51;a(0,-.1,.5,o*.86,.185,.18,13982220),a(0,.075,.52,o,.21,.24,Sn),a(-.12,.17,.72,.087,.037,.035,lt);break}default:t.part==="ear"&&t.gy===e.bounds3d.maxY&&t.gz>=0&&l!=="owl"&&a(0,-.03,.48,.285,.35,.074,16751257,-Math.sign(t.gx)*.3)}hv(l,t,a)}updateModel(e){const t=e.golemVoxels,i=this.remaining!==e.remainingVoxels,s=this.view;s.x=-Math.sin(e.turntableAngle),s.z=Math.cos(e.turntableAngle),s.faces=(Math.abs(s.z)<Xh?0:s.z>0?1:2)|(Math.abs(s.x)<Xh?0:s.x>0?4:8);let r=0;const a=this.camera.position,l=a.z*s.x+this.grid.cx,o=a.z*s.z+this.grid.cz;for(let c=t.length-1;c>=0;c--){const h=t[c];if(!h.alive)continue;if(i){let b=ru;for(let x=0;x<5;x++)t[this.grid.neighbors[c*6+x]]?.alive&&(b&=~(1<<x));this.masks[c]=b&&this.grid.hasOpening(h,b,t)?b:0}const d=this.grid.neighbors,p=l>=h.gx?2:3,m=a.y>=h.gy?4:5,g=o>=h.gz?0:1,M=d[c*6+p],u=d[c*6+m],f=d[c*6+g];if(t[M]?.alive&&t[u]?.alive&&t[f]?.alive){const b=d[M*6+m];if(t[b]?.alive&&t[d[M*6+g]]?.alive&&t[d[u*6+g]]?.alive&&t[d[b*6+g]]?.alive)continue}this.blocks.setMatrixAt(r,this.matrix.makeTranslation(h.gx-this.grid.cx,h.gy-this.floor,h.gz-this.grid.cz));const v=this.masks[c],S=v&&this.grid.isFrontFacing(h,v,s,t)?1.08:v?1:.86;this.blocks.setColorAt(r++,this.tint.copy(Cl[h.color]).multiplyScalar(S))}if(Po(this.blocks,r),i){let c=0;for(let h=0;h<this.ornamentCount;h++){const d=this.ornaments[h];t[d.host].alive&&(this.caps.setMatrixAt(c,d.matrix),this.caps.setColorAt(c++,d.color))}Po(this.caps,c),this.remaining=e.remainingVoxels}}launch(e,t,i,s,r,a){const l=this.pool[this.next];this.next=(this.next+1)%aa,l.age=0,l.life=a?1.3:.55+Math.random()*.2,l.size=.42+Math.random()*.26,l.tint.copy(Cl[s]),l.position.set(e,t,i);const o=2.5+Math.random()*3.4;l.velocity.set(Math.sin(r)*o,(a?10:1.4)+Math.random()*3,Math.cos(r)*o),l.spin.set(Math.random()*22-11,Math.random()*22-11,Math.random()*22-11)}fragments(e){let t=0;for(let i=0;i<aa;i++){const s=this.pool[i];if(s.age>=s.life||(s.age+=e,s.age>=s.life))continue;const r=s.position,a=s.velocity;r.addScaledVector(a,e),r.y-=11*e*e,a.y-=22*e;const l=Math.min(1,(1-s.age/s.life)*2.4),o=s.size*l*l*(3-2*l),c=this.floor+o*.46;r.y<c&&a.y<0&&r.x*r.x+r.z*r.z<this.radius*this.radius&&(r.y=c,a.y*=-.54),this.angles.set(s.spin.x*s.age,s.spin.y*s.age,s.spin.z*s.age),this.rotation.setFromEuler(this.angles),this.debris.setMatrixAt(t,this.matrix.compose(r,this.rotation,this.scale.setScalar(o))),this.debris.setColorAt(t++,s.tint)}(t||this.debris.count)&&Po(this.debris,t)}update(e,t,i,s,r,a){if(this.disposed||s.w<=0||s.h<=r)return;t=Math.min(t,.05),(this.frameWidth!==s.w||this.frameHeight!==s.h||this.frameFooter!==r)&&(this.frameDirty=!0),this.pitch!==this.pitchTarget&&(this.pitch+=(this.pitchTarget-this.pitch)*(1-Math.exp(-t*19)),Math.abs(this.pitchTarget-this.pitch)<1e-4&&(this.pitch=this.pitchTarget),this.frameDirty=!0);const l=this.frameDirty||this.remaining!==e.remainingVoxels||this.sculpture.rotation.y!==e.turntableAngle;this.slowTime=Math.max(0,this.slowTime+(t>.036?t:-t)),this.slowTime>.5&&(this.lowPower=!0),this.stillTime=l||this.debris.count?0:this.stillTime+t,this.resize(s,this.stillTime<.16),l&&(this.frameDirty&&this.frame(e,s,r),this.updateModel(e)),this.table.wood.rotation.y=this.sculpture.rotation.y=e.turntableAngle,this.table.light.material.opacity=.74+.26*Math.sin(4.5*a),this.impulse*=Math.exp(-t*20);for(const c of i)c.type==="voxel_shatter"&&(this.impulse=Math.min(1,this.impulse+.72));const o=this.impulse*.012;this.sculpture.scale.set(1+o,1-o*1.5,1+o),this.sculpture.rotation.z=Math.sin(a*43)*o,this.sculpture.updateMatrixWorld();for(const c of i)if(c.type==="voxel_shatter"){const{x:h,y:d,z:p}=this.world(c.gx,c.gy,c.gz),m=Math.atan2(h,p);this.launch(h,d,p,c.color,m-Math.random()*1.35,!1),this.launch(h,d,p,c.color,m+Math.random()*1.35,!1)}else if(c.type==="level_won")for(let h=0;h<84;h++){const d=h*mr/84;this.launch(Math.sin(d)*this.radius*.46,this.floor+.8,Math.cos(d)*this.radius*.46,fi[h%fi.length],d,!0)}this.fragments(t)}draw(e,t,i){if(this.disposed||i.w<=0||i.h<=0)return;if(this.renderer&&!this.lost){this.renderer.render(this.scene,this.camera),e.drawImage(this.canvas,i.x,i.y,i.w,i.h);return}const s=this.fallbackOrder,r=this.fallbackDepth,a=t.golemVoxels;let l=0;for(let c=0;c<a.length;c++){const h=a[c];if(!h.alive)continue;r[c]=-this.world(h.gx,h.gy,h.gz).applyMatrix4(this.camera.matrixWorldInverse).z;let d=l++;for(;d&&r[s[d-1]]<r[c];)s[d]=s[d-1],d--;s[d]=c}const o=i.h*this.camera.projectionMatrix.elements[5]*.48;for(let c=0;c<l;c++){const h=a[s[c]],d=Ke[h.color],p=this.world(h.gx,h.gy,h.gz).project(this.camera),m=i.x+(1+p.x)*i.w/2,g=i.y+(1-p.y)*i.h/2,M=o/r[s[c]];e.fillStyle=d.main,e.strokeStyle=d.deep,e.lineWidth=1.5,e.beginPath(),e.roundRect(m-M/2,g-M/2,M,M,M*.15),e.fill(),e.stroke()}}}const $i=400,ir=24,Ts=32,Ci=Math.PI*2,dv=.19,fv=.84,Zh=Array.from({length:or+1},(n,e)=>"+"+e),pv={...Ke.blue,main:"#BEEFFF",light:"#F5FFFF",dark:"#66BCE5",deep:"#377EA7"};class sc{constructor(){O(this,"age",0);O(this,"life",0);O(this,"x",0);O(this,"y",0);O(this,"color",Ke.red)}start(e,t,i,s){this.x=e,this.y=t,this.color=i,this.life=s,this.age=0}}class mv extends sc{constructor(){super(...arguments);O(this,"kind","juice");O(this,"originX",0);O(this,"originY",0);O(this,"vx",0);O(this,"vy",0);O(this,"bendX",0);O(this,"bendY",0);O(this,"drag",0);O(this,"gravity",0);O(this,"angle",0);O(this,"spin",0);O(this,"size",0)}}class gv extends sc{constructor(){super(...arguments);O(this,"toX",0);O(this,"toY",0)}}class _v extends sc{constructor(){super(...arguments);O(this,"text","");O(this,"tilt",0);O(this,"besideDock",!1);O(this,"ammo",0);O(this,"slotX",0);O(this,"slotY",0)}}class vv{constructor(){O(this,"particles",Array.from({length:$i},()=>new mv));O(this,"beams",Array.from({length:ir},()=>new gv));O(this,"popups",Array.from({length:Ts},()=>new _v));O(this,"nextParticle",0);O(this,"nextBeam",0);O(this,"nextPopup",0)}spawn(e,t,i,s,r){const a=this.particles[this.nextParticle];return this.nextParticle=(this.nextParticle+1)%$i,a.start(t,i,s,r),a.kind=e,a.originX=t,a.originY=i,a.angle=Math.random()*Ci,a}emitSandStream(e,t,i,s,r,a=36){const l=i-e,o=s-t,c=Math.hypot(l,o)||1,h=Math.min($i,Math.floor(a));for(let d=0;d<h;d++){const p=d%3===1,m=this.spawn(p?"foam":"juice",e+Math.random()*12-6,t+Math.random()*12-6,Ke[r],.17+Math.random()*.04);m.age=-.11*d/h,m.vx=i-m.x,m.vy=s-m.y;const g=(Math.min(40,c*.25)+Math.random()*14-7)/c;m.bendX=-o*g,m.bendY=l*g,m.size=p?1.25+Math.random()*1.6:2+Math.random()*3.5}}emitBlockSpawn(e,t,i){const s=Ke[i];this.spawn("puff",e,t,s,.28).size=39;for(let r=0;r<12;r++){const a=(r+Math.random()*.55)*Ci/12,l=86+75*Math.random(),o=this.spawn(r%3?"spark":"star",e+Math.cos(a)*16,t+Math.sin(a)*11,r%2?s:Ke.amber,.22+.16*Math.random());o.vx=Math.cos(a)*l,o.vy=Math.sin(a)*l*.74-22,o.drag=3.8,o.gravity=96,o.spin=9,o.size=3+2*Math.random()}}emitCannonMerge(e,t,i,s,r){const a=Ke[i];let l;for(let o=0;o<Ts;o++){const c=this.popups[o];if(!(!c.ammo||c.age>=c.life||c.color!==a)&&(c.slotX-e)**2+(c.slotY-t)**2<=30**2){l=c;break}}l?(l.ammo+=s,l.text=Zh[l.ammo],l.age=0):(l=this.emitPopup(r.x,r.y,Zh[s],i),l.besideDock=r.besideDock,r.besideDock&&(l.life=.75),l.ammo=s,l.slotX=e,l.slotY=t);for(let o=0;o<18;o++){const c=(o+Math.random())/18*2.8-1.4,h=180+156*Math.random(),d=this.spawn(o%3?"spark":"splash",e+Math.sin(c)*8,t-16,o%4===1?Ke.amber:a,.29+.19*Math.random());d.vx=Math.sin(c)*h*.75,d.vy=-Math.cos(c)*h,d.drag=2.4,d.gravity=490,d.spin=12*Math.sin(c),d.size=3.5+2.8*Math.random()}}emitVoxelShatter(e,t,i,s=14){this.burst(e,t,Ke[i],s,"cube")}emitIceBurst(e,t){this.burst(e,t,pv,24,"ice")}emitKeyBurst(e,t){this.burst(e,t,Ke.amber,22,"star")}burst(e,t,i,s,r){const a=Math.min($i,Math.floor(s)),l=Math.random()*Ci;for(let o=0;o<a;o++){const c=o%3===1,h=r==="cube"&&o%3===2,d=l+(o+Math.random()*.65)*Ci/a,p=(c?185:94)+Math.random()*146,m=this.spawn(c?"spark":h?"splash":r,e,t,i,(c?.135:h?.2:.31)+Math.random()*.2);m.vx=Math.cos(d)*p,m.vy=Math.sin(d)*p-(c?0:70),m.gravity=c||r==="star"?92:670,m.drag=c?4.6:2.8,m.size=c?3+Math.random()*4:h?2+Math.random()*2.5:4+Math.random()*4.2,m.spin=Math.random()*20-10}}emitVictoryBurst(e,t,i,s){for(let r=0;r<144;r++){const a=r%2?1:-1,l=a*(Math.random()*1.1-.19),o=.38+Math.random()*.76,c=this.spawn(r%5===0?"star":"confetti",e+a*i*.31,t+s*.15,Ke[fi[r%fi.length]],1.05+Math.random()*.85);c.age=-(r%3)*.085,c.vx=Math.sin(l)*o*i*.87,c.vy=-(Math.cos(l)*o+.23)*s,c.gravity=1.58*s,c.drag=1.45,c.size=2.8+Math.random()*4,c.spin=Math.random()*23-11.5}}emitBeam(e,t,i,s,r){const a=this.beams[this.nextBeam];this.nextBeam=(this.nextBeam+1)%ir,a.start(e,t,Ke[r],dv),a.toX=i,a.toY=s}emitPopup(e,t,i,s){const r=this.popups[this.nextPopup];return this.nextPopup=(this.nextPopup+1)%Ts,r.start(e,t,Ke[s],fv),r.besideDock=!1,r.ammo=0,r.text=i,r.tilt=Math.random()*.25-.125,r}update(e){const t=Math.min(e,.05);if(t>0){for(let i=0;i<$i;i++){const s=this.particles[i];if(!(s.age>=s.life)&&(s.age+=t,!(s.age<0||s.age>=s.life))){if(s.kind==="juice"||s.kind==="foam"){const r=s.age/s.life,a=r*(.6+.4*r),l=4*a*(1-a);s.x=s.originX+s.vx*a+s.bendX*l,s.y=s.originY+s.vy*a+s.bendY*l}else if(s.kind!=="puff"){const r=(1-Math.exp(-s.drag*s.age))/s.drag;s.x=s.originX+s.vx*r,s.y=s.originY+s.vy*r+s.gravity*(s.age-r)/s.drag}}}for(let i=0;i<ir;i++){const s=this.beams[i];s.age<s.life&&(s.age+=t)}for(let i=0;i<Ts;i++){const s=this.popups[i];s.age<s.life&&(s.age+=t,s.age>=s.life&&(s.text=""))}}}render(e){e.save(),e.lineCap=e.lineJoin="round";const t=e.globalAlpha;e.globalCompositeOperation="source-over";for(let i=0;i<ir;i++){const s=this.beams[i];s.age<s.life&&Mv(e,s,t)}for(let i=0;i<$i;i++){const s=this.particles[i];s.age>=0&&s.age<s.life&&xv(e,s,t)}for(let i=0;i<Ts;i++){const s=this.popups[i];s.age<s.life&&yv(e,s,t)}e.restore()}clear(){for(let e=0;e<$i;e++)this.particles[e].age=this.particles[e].life;for(let e=0;e<ir;e++)this.beams[e].age=this.beams[e].life;for(let e=0;e<Ts;e++){const t=this.popups[e];t.age=t.life,t.text=""}this.nextParticle=this.nextBeam=this.nextPopup=0}}function Is(n,e,t){n.beginPath(),n.moveTo(0,-e),n.quadraticCurveTo(e*.09,-e*.09,e*.85,0),n.quadraticCurveTo(e*.09,e*.09,0,e),n.quadraticCurveTo(-e*.09,e*.09,-e*.85,0),n.quadraticCurveTo(-e*.09,-e*.09,0,-e),n.closePath(),n.fillStyle=t,n.fill()}function oi(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,Ci),n.fillStyle=s,n.fill()}function ud(n,e,t,i,s){oi(n,e,t,i,s.dark),oi(n,e,t-.045*i,i*.9,s.main),oi(n,e-i*.17,t-i*.23,i*.63,s.light),oi(n,e-i*.36,t-i*.44,i*.235,"#FFFFFF"),!(i<4)&&(n.beginPath(),n.arc(e,t,i*.72,.42,1.36),n.lineWidth=i*.14,n.strokeStyle=s.rune==="cocoa"?"#FFCC80":"#FFFFFFB8",n.stroke())}function dd(n,e,t,i,s,r){n.save(),n.translate(e,t),n.rotate(i),n.scale(s,s),n.beginPath(),n.moveTo(-2.2,0),n.bezierCurveTo(-1,-.4,.43,-1.7,1.07,-.53),n.bezierCurveTo(1.75,.85,-.01,1.32,-2.2,0),n.fillStyle=r.main,n.fill(),n.strokeStyle=r.dark,n.lineWidth=.18,n.stroke(),r.rune==="cocoa"&&oi(n,.32,-.19,.54,r.light),oi(n,.37,-.39,.26,"#FFF7EE"),n.restore()}function Mv(n,e,t){const i=e.age/e.life,s=t*Math.min(1,(1-i)*1.65),r=1-i*.61,a=e.toX-e.x,l=e.toY-e.y,o=Math.hypot(a,l),c=Math.min(.078,12/(o||1)),h=-l*c,d=a*c,p=e.color;if(o>0){n.beginPath(),n.moveTo(e.x,e.y),n.quadraticCurveTo(e.x+a*.5+2*h,e.y+l*.5+2*d,e.toX,e.toY),n.globalAlpha=s*.42,n.strokeStyle=p.glow,n.lineWidth=r*18,n.stroke(),n.globalAlpha=s*.76,n.strokeStyle=p.main,n.lineWidth=r*9,n.stroke(),n.strokeStyle=p.light,n.lineWidth=r*4.8,n.stroke();const M=Math.max(2,Math.min(12,Math.ceil(o/29)));n.globalAlpha=s;for(let u=0;u<M;u++){const f=((u+.25)/M+i*1.14)%1,v=4*f*(1-f),y=e.x+a*f+h*v,S=e.y+l*f+d*v,b=(3.6+v*5+Math.sin(f*15-8*i))*r;ud(n,y,S,b,p),oi(n,y-(a*9+l*2)/o,S-(l*9-a*2)/o,r*1.3,"#FFFDEF")}}n.save(),n.globalAlpha=s,n.translate(e.toX,e.toY);const m=9+26*i;for(let M=0;M<5;M++){const u=M*Ci/5+.38;dd(n,Math.cos(u)*m,Math.sin(u)*m,u,r*(3.4+M%2),p)}n.rotate(.17+i*.62);const g=14+Math.sin(i*Math.PI)*13;Is(n,g*1.15,p.main),Is(n,g,"#FFDE72"),Is(n,g*.78,"#FFFFFF"),n.restore()}function Sv(n,e){n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.lineTo(-1,.54),n.closePath(),n.fillStyle=e.main,n.fill(),n.lineWidth=.22,n.strokeStyle=e.deep,n.stroke(),n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(0,0),n.fillStyle=e.light,n.fill(),n.beginPath(),n.moveTo(0,0),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.fillStyle=e.dark,n.fill(),Is(n,.45,"#FFF9E8")}function xv(n,e,t){const i=e.age/e.life,s=e.color,r=e.size;if(n.globalAlpha=t*Math.min(1,(1-i)*3.2),e.kind==="puff"){const l=r*(1-.66*(1-i)**2);n.globalAlpha=t*(1-i),n.beginPath(),n.ellipse(e.x,e.y,l,l*.74,0,0,Ci),n.lineWidth=8-i*6,n.strokeStyle=s.glow,n.stroke(),n.lineWidth=3-i*2,n.strokeStyle="#FFE392",n.stroke();for(let o=0;o<8;o++){const c=e.angle+o*Ci/8;oi(n,e.x+l*Math.cos(c),e.y+l*.74*Math.sin(c),5*(1-i),"#FFF9DF")}return}if(e.kind==="juice"||e.kind==="foam"){const l=r*(.91+Math.sin(e.angle+i*12)*.09);e.kind==="juice"?ud(n,e.x,e.y,l,s):(oi(n,e.x,e.y,l,"#FFFFFFCA"),n.lineWidth=.75,n.strokeStyle=s.main,n.stroke());return}if(e.kind==="splash"){const l=Math.atan2(e.y-e.originY,e.x-e.originX);dd(n,e.x,e.y,l,r*(1-.5*i),s);return}const a=e.angle+e.age*e.spin;if(n.save(),n.translate(e.x,e.y),e.kind==="spark"||e.kind==="star"){const l=e.kind==="spark",o=r*(l?Math.sin(i*Math.PI)*1.5:1.3+.35*Math.sin(i*14));n.rotate(a*.25),Is(n,o,s.rune==="cocoa"?"#FFB332":l?s.light:s.main),Is(n,o*.72,"#FFFFFF")}else{n.rotate(a);const l=.42+Math.abs(Math.sin(a*1.4))*.58;n.scale(l*r,r),e.kind==="confetti"?(n.fillStyle=Math.cos(a)>0?s.main:s.light,n.fillRect(-.62,-1,1.24,2),n.fillStyle=s.light,n.fillRect(-.62,-1,.25,2)):Sv(n,s)}n.restore()}function yv(n,e,t){const i=e.age/e.life,s=1-.64*Math.exp(-11*i)*Math.cos(26*i);n.save(),n.globalAlpha=t*Math.min(1,(1-i)*2.5);const r=i*(2-i);e.besideDock?n.translate(e.x+12*r,e.y-12*r):(n.translate(e.x,e.y-57*r),n.rotate(e.tilt)),n.scale(s,s);const a=n.createLinearGradient(0,-11,0,11);a.addColorStop(0,"#FFFBE8");const l=e.color.rune==="cocoa";a.addColorStop(.54,l?"#FFD590":e.color.light),a.addColorStop(1,l?e.color.light:e.color.main);const o=e.besideDock?20:23,c=e.besideDock?(e.text.length-2)*o*.4:0;Kt(n,e.text,c,0,o,a,l?e.color.deep:Pi.ink),n.restore()}const fd=3,oa=.22,bv=.35,sr=.65,Do=.55,Gs=Math.PI*2,{ink:st,inkSoft:nn,card:Ll,border:gr}=Pi,[pd,rc,ac,rs]=Pi.wood,Ni="#FFF5DA",ut="#FFFFFF",Ca=["BAKERY","HARBOR","CARNIVAL","EXPRESS","KINGDOM"],Fa=10,Lt=(n,e)=>({x:n,y:e}),Ev=(n,e,t,i=22)=>n+(e-n)*(1-Math.exp(-t*i));function nt(n,e,t,...i){const s=n.createLinearGradient(0,e,0,e+t);return i.forEach((r,a)=>s.addColorStop(a/(i.length-1),r)),s}function Gt(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Cr(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Gt(n,t,i)}function ve(n,e,t,i,s,r,a,l,o=1){li(n,e,t,i,s,r),Cr(n,a,l,o)}function Vt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Gs),Cr(n,s,r,a)}function Fs(n,e,t,i,s){const r=n.createRadialGradient(e,t,0,e,t,i);r.addColorStop(0,s),r.addColorStop(1,s.slice(0,7)+"00"),n.fillStyle=r,n.fillRect(e-i,t-i,2*i,2*i)}function yn(n,e,t,i,s,r,a,l=1){n.beginPath(),n.ellipse(e,t,i,s,0,0,Gs),Cr(n,r,a,l)}const Qh=new Map;function it(n,e,t,i,s=1){let r=Qh.get(e);r||(r=new Path2D(e),Qh.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function Vs(n,e,t,i,s=ut){n.save(),n.translate(e,t),n.scale(i,i),it(n,"M0 -1Q.09 -.06 .84 0Q.09 .06 0 1Q-.09 .06 -.84 0Q-.09 -.06 0 -1Z",s),n.restore()}function Ui(n,e,t,i,s=!0){n.save(),n.translate(e,t),n.scale(i/24,i/24);const r="M-4 -20Q0 -28 4 -20L9 -11L20 -9Q27 -8 22 -2L14 6L16 17Q17 25 10 21L0 16L-10 21Q-17 25 -16 17L-14 6L-22 -2Q-27 -8 -20 -9L-9 -11Z";if(!s){it(n,r,"#F6E3C2","#C39163",2.4),n.restore();return}n.translate(0,2),it(n,r,"#DF802A","#A25129",2.4),n.translate(0,-3),it(n,r,nt(n,-23,45,"#FFFFA1","#FFCD37","#FF9621"),"#AF5926",2),n.scale(.79,.79),it(n,r,"#FFEC794D","#FFF89C",1.65),it(n,"M-18 -5L-8 -7L-3 -15Q-3 -3 -18 -5",ut),n.restore()}function We(n,e,t,i,s,r,a=1/0,l){n.save(),n.translate(t,i),n.scale(Math.min(1,a/(e.length*s*.8)),1),Kt(n,e,0,0,s,r,l),n.restore()}function Av(n,e){const t=n/e<1.05,i=t&&n/e>.515&&e>=560,s=i?Math.min(72,n*.17):0,r=t?Math.min(52,Math.max(46,e*.057)):Math.min(64,e*.098),a={x:0,y:0,w:n,h:r},l=t?Math.min(58,Math.max(50,e*.062)):Math.min(n*.21,e*.132,98),o=Math.min(n*.205,l*(t?.88:.79)),c=i?8:l,h=e-r-c,d=Math.min(n,(e-r)*2.14),p=(n-d)/2,m=Math.min(66,Math.max(56,e*.071)),g=t?Math.min(30,Math.max(26,e*.035)):Math.min(40,h*.066),M=h-m-g,u=t?Math.max(1,Math.min(n*.9,M*(i?.54:.516),M-e*.371)):Math.min(d*.32,h*.81)*1.12,f=u/(t?1.1:1.12),v=Lt(t?n/2:p+d*.196,t?e-c-u/2:r+h/2),y={x:v.x-u/2,y:v.y-u/2,w:u,h:u},S=t?Math.min(n*.216,u*.283):Math.min(d*.084,h*.218),b=t?Lt(v.x,y.y-m*.535):Lt(p+d*.46,v.y),x=Array.from({length:4},(Ze,K)=>{const de=(K-1.5)*S;return Lt(b.x+(t?de:0),b.y+(t?0:de))}),_=t?{x:b.x-S*2.09,y:y.y-m,w:S*4.18,h:m}:{x:y.x+u,y:b.y-S*2.03,w:b.x+S*.51-y.x-u,h:S*4.12},E=Math.min(u*.95,g*10),R={x:v.x-E/2,w:E,h:g,y:t?_.y-g:v.y+(h+u)/4-g/2+5},w=t?R.y-r:e-r-6,F=t?n-s*2:d*.484,D={x:t?s:p+d*.51,y:r,w:F,h:w},P=i?{x:n-s,y:r,w:s,h:w*.54}:{x:0,y:e-l,w:t?n:d*.4+p,h:l},U=t?Math.min(w*.091,i?s/2.65:n*.072,29):Math.min(F/(fi.length*2.52),w*.09,48),k=t?0:U*1.65,Y=Lt(D.x+F/2,r+(w-k)/2),B=Math.min(F/245,(w-k)/240),J=Math.min(n/366,e/370,1.23),X=Lt(n/2,e/2),j=Math.min(n-Math.min(n*.04,r*.8),t?640:1320),ge=t?Math.max(22,r*.47):r/2,Se=r*(t?.78:.72);return{w:n,h:e,portrait:t,sideTools:i,hud:r,hudRect:a,hudWidth:j,hudY:ge,hudHeight:Se,shelf:l,toolD:o,step:S,size:f,board:v,rail:b,slots:x,hero:Y,stageW:F,stageH:w,stageRect:D,stageFooter:k,chip:U,toyScale:B,modal:X,modalScale:J,nextRect:R,dockRect:_,boardRect:y,toolsRect:P}}function Tv(n,e){return n.portrait?{x:n.hero.x+(e.x-n.hero.x)*(n.sideTools?.5:.64),y:n.nextRect.y-Math.min(64,n.stageH*.23),besideDock:!1}:{x:n.dockRect.x+n.dockRect.w+22,y:e.y,besideDock:!0}}function md(n,e){switch(e){case"tool:undo":return n.canUndo&&n.tools.undo>0;case"tool:hint":return n.status==="playing"&&n.tools.hint>0&&n.blocks.some(t=>!t.iceCount&&Er(n,t.color)>=0&&(n.cannons.includes(null)||hr(n,t)));case"tool:melt":return!!Bl(n);default:return!0}}function oc(n){const e=n.portrait?4:2,t=n.portrait?360:780,i=n.portrait?666:594,s=Math.min((n.w-18)/t,(n.h-20)/i,n.portrait?1.3:1.12);return{width:t,height:i,k:s,rows:e}}function gd(n,e){if(n.portrait&&!e.cannons.slice(1).some(Boolean)){const i=Math.min(n.w-10,n.rail.x+220),s=e.cannons[0]?n.slots[0].x+n.step*.44:n.w-i;return{x:(s+i)/2,y:n.rail.y,w:i-s,h:39}}const t=n.portrait?Math.min(440,n.w-74):Math.min(490,n.boardRect.w);return n.portrait?{x:Math.min(n.w/2,n.w-64-t/2),y:n.hud+28,w:t,h:42}:{x:n.board.x,y:(n.hud+n.boardRect.y)/2,w:t,h:Math.min(40,n.boardRect.y-n.hud-9)}}function lc(n){const e=n.portrait?360:740,t=n.portrait?568:428,i=Math.min((n.w-16)/e,(n.h-18)/t,1.28),s=n.portrait?2:5,r=10,a=n.modal.x-e*i/2,l=n.modal.y-t*i/2,o=(e-40-(s-1)*r)/s,c=(t-166-60+r)/(Fa/s)-r,h=(e-40-20)/Ca.length;return{width:e,height:t,k:i,cols:s,gap:r,x:a,y:l,tileW:o,tileH:c,tabW:h}}function Io(n,e,t,i=!1,s=!1,r=!1,a=!1){const{w:l,h:o,hudWidth:c,hudY:h,hudHeight:d,portrait:p,modal:m,modalScale:g,shelf:M,board:u,toolD:f}=n,v=[];function y(b,x,_,E,R,w=R,F=!1){v.push({id:b,label:x,x:_,y:E,w:R,h:w,radius:Math.min(R,w)/2,round:F})}function S(b,x,_,E,R){y(b,x,_,E,R,R,!0)}if(r){const{width:b,height:x,k:_}=oc(n),E=m.y+(x/2-47)*_,R=(b/2-30)*_,w=(R+12*_)/2;S("ui:rules_x","Close rules",m.x+(b/2-37)*_,m.y-(x/2-38)*_,Math.max(44,44*_)),y("ui:replay_tutorial","Replay Tutorial",m.x-w,E,R,48*_),y("ui:close_rules","Got It!",m.x+w,E,R,48*_)}else if(i)y("ui:skip","Show results",l/2,o/2,l,o);else if(t){const{width:b,k:x,cols:_,gap:E,x:R,y:w,tileW:F,tileH:D,tabW:P}=lc(n);for(const[U,k]of Ca.entries())y("chapter:"+(U+1),"CH"+(U+1)+" "+k,R+(20+P/2+U*(P+5))*x,w+117*x,P*x,62*x);for(let U=0;U<Fa;U++){const k=(t-1)*Fa+U+1;y("level:"+k,String(k),R+(20+F/2+U%_*(F+E))*x,w+(166+D/2+Math.floor(U/_)*(D+E))*x,F*x,D*x)}S("ui:close","Close",R+(b-39)*x,w+40*x,Math.max(44,44*x))}else if(e.status==="playing"){const b=d*.18,x=p?e.levelTag==="normal"?Math.min(70,c*.18):Math.max(44,c*.126):Math.min(c*.265,d*5.16),_=p?44:Math.min(c*.087,Math.max(44,d*.8));y("ui:levels","Levels",(l-c+x)/2+b,h,x,_);const E=(l+c-_)/2-b,R=_+(p?1:Math.min(c*.009,_*.24));S("ui:rules","How to play",E-R*3,h,_),S("ui:mute","Sound",E-R*2,h,_),S("ui:haptics","Haptics",E-R,h,_),S("ui:retry","Restart",E,h,_);const w=p?44:Math.min(58,n.stageH*.18),F=w/2+3,D=n.toolsRect.w/2;S("ui:autorotate",e.autoRotate?"Pause rotation":"Resume rotation",n.sideTools?l-D:n.stageRect.x+n.stageW-(p?F:w*.8),n.stageRect.y+(n.sideTools?n.toolsRect.h/4:p?F:w*.83),w);for(const[P,U]of["Undo","Melt","Hint"].entries()){const k=n.sideTools?P<2?D:l-D:u.x+(P-1)*f*1.47,Y=n.sideTools?n.hud+(P?.75:.25)*n.toolsRect.h:o-M*(p?.51:.54);S("tool:"+U.toLowerCase(),U,k,Y,f)}if(a){const P=gd(n,e);y("ui:tutorial_skip","Skip",P.x+P.w/2-34,P.y,60,44)}!e.blocks.length&&e.remainingVoxels&&S("ui:fast","Fast forward",u.x,u.y,Math.min(f,n.size*.18))}else{const b=m.y+113*g;if(e.status==="won"){const x=s||e.level===e.maxLevels;y(x?"ui:levels":"ui:next",x?"Level Select":"Next Level",m.x,m.y+59*g,245*g,49*g),y(x?"ui:next":"ui:retry",x?e.level===e.maxLevels?"Play Again":"Next Level":"Replay",m.x,m.y+115*g,195*g,42*g)}else y("ui:retry","Retry",m.x+(e.canUndo?72:0)*g,b,(e.canUndo?130:218)*g,52*g),e.canUndo&&y("tool:undo","Undo",m.x-72*g,b,130*g,52*g)}return v}function cc(n,e,t,i,s,r){for(let a=0;a<r;a++){const l=i*(.1+.85*(a*.618%1)),o=t+s*((a+.5)/r),c=Math.min(4,s*.03)*Math.sin(a*4);n.beginPath(),n.moveTo(e,o),n.bezierCurveTo(e+l*.6,o+c,e+l,o-c,e+i,o),Gt(n,a%3?"#A9592517":"#FFF5CA55",1+a%2*.8),!(a%4)&&(n.beginPath(),n.moveTo(e+l-i*.09,o+2),n.quadraticCurveTo(e+l,o+4+c,e+l+i*.06,o+1),Gt(n,"#AC632727",.8))}}function wv(n,e){const{w:t,h:i,hero:s,stageH:r,stageW:a,portrait:l}=e;n.fillStyle=nt(n,0,i,...Pi.background),n.fillRect(0,0,t,i),Fs(n,s.x,s.y,Math.min(a,r)*1.2,"#FFCD8366"),Fs(n,t*.28,0,Math.max(t,i)*.68,"#FFDB9B7A"),Fs(n,t*.39,i*.2,Math.max(t,i)*.48,"#FFFDF3CE"),n.save(),n.transform(1,0,-.55,1,0,0),n.fillStyle=nt(n,0,i,"#FFFFFF38","#FFFFFF00");for(const o of[.14,.58,1.02])n.fillRect(t*o,0,t*.29,i),n.fillRect(t*(o+.315),0,t*.041,i);if(n.restore(),!l){const o=i*.653;ve(n,0,o,t,i-o,0,nt(n,o,i-o,"#FFE9C7","#FFDBAB","#F8C790")),ve(n,0,o,t,3,0,"#FFF7DCA8"),cc(n,0,o,t,i-o,32),Fs(n,t*.6,i*.9,t*.55,"#FFFBE982")}}function Rv(n,e,t){const{w:i,h:s,hero:r,toyScale:a}=e;n.save();for(let l=0;l<36;l++){const o=i*(l*.618%1)+Math.sin(l+t*.5)*8,c=(l*.38263+t*.034)%1,h=(1-c)*(e.portrait?e.rail.y-e.step/2:s*.71);!e.portrait&&o<e.rail.x+e.step*.65||(n.globalAlpha=Math.sin(c*Math.PI)*.67,Vt(n,o,h,3+l%11,"rgba(255, 255, 255, 0.55)"))}n.translate(r.x,r.y),n.scale(a,a);for(const[l,[o,c,h]]of[[-87,-80,11],[89,-89,7],[103,-56,13],[-106,-32,6],[-99,10,12],[92,46,7],[118,20,5],[62,-111,5]].entries()){const d=Math.sin(t*2.9+l*1.65);n.globalAlpha=.76+d*.24,Fs(n,o,c,h*2.1,"#FFBA3585"),Vs(n,o,c,h*(1+d*.23))}n.restore()}function Kh(n,e,t,i,s,r,a){ve(n,e,t+a+5,i,s,r,"#A958292E"),ve(n,e,t+a,i,s,r,nt(n,t,s,"#E8BE8C","#D69F67","#BC763F"),rs,2),ve(n,e,t,i,s,r,nt(n,t,s,"#FFE8B7",pd,rc),"#AD6334",2),ve(n,e+3,t+3,i-6,s-6,r-3,"#FFF4CF26","#FFF9DAAB",2),n.save(),n.clip(),cc(n,e,t,i,s,Math.ceil(s/9)),n.restore()}function $h(n){const{rail:e,step:t,portrait:i}=n,s=t*(i?4.18:1.02),r=i?n.dockRect.h-19:t*4.12,a=i?n.dockRect.y+3:e.y-r/2+t*.03;return{x:e.x-s/2,y:a,w:s,h:r}}const Jh={"tool:undo":["#38BDF8","#0284C7","#09638F"],"tool:melt":["#FBBF24","#F97316","#BB4A16"],"tool:hint":["#C084FC","#A855F7","#7430A8"]};function hc(n,e){it(n,"M14 3A14 14 0 1 1 10 -10",null,e,4.5),it(n,"M13 -17L15 -6L4 -8Z",e,e,1.6)}function Cv(n,e,t){const i="#99562E";switch(e){case"ui:rules":it(n,"M-9 -8C-9 -19 10 -19 10 -8C10 -1 0 -3 0 4",null,i,5.8),Vt(n,0,13,3.3,i);break;case"ui:mute":it(n,"M-16 -5H-10L-3 -12V12L-10 5H-16Z",i,i,1.8),it(n,"M3 -6Q10 0 3 6M9 -11Q21 0 9 11",null,i,3.4);break;case"ui:haptics":ve(n,-6.7,-12.5,13.4,25,3,i,i,2),ve(n,-4.6,-10,9.2,15.5,1,Ni),Vt(n,0,9,1.6,Ni),it(n,"M11 -6Q15 0 11 6M15 -9Q21 0 15 9M-11 -6Q-15 0 -11 6M-15 -9Q-21 0 -15 9",null,i,2.5);break;case"ui:autorotate":ve(n,-10,-12,7,24,2.5,i),ve(n,3,-12,7,24,2.5,i);break;case"ui:resume":hc(n,i),it(n,"M-4 -6L6 0L-4 6Z",i,i,1.5);break;case"ui:retry":it(n,"M4 -10A11.2 11.2 0 1 0 11 1",null,i,4.5),it(n,"M0 -17L10 -11L0 -4Z",i,i,2);break;case"ui:rules_x":case"ui:close":it(n,"M-9 -9L9 9M-9 9L9 -9",null,i,4.7);break;case"ui:fast":it(n,"M-15 -11L0 0L-15 11ZM2 -11L17 0L2 11Z",i,i,2);break;case"tool:undo":it(n,"M-16 -4L-5 -15Q-3 -17 -3 -14V-9H3C21 -9 22 13 6 15H-2Q-6 15 -5 9Q-5 7 -2 7H4C10 7 10 -1 3 -1H-3V4Q-3 7 -6 5L-16 -4Z",nt(n,-12,28,ut,"#C3F2FF"),"#19588C",1.9);break;case"tool:melt":n.save();for(let s=0;s<8;s++)n.rotate(Gs/8),ve(n,-1.5,-19,3,5.5,1.5,"#FFF9A5","#C05119",.9);n.restore(),Vt(n,0,0,11,"#FFF28C","#D45A1B",1.8),it(n,"M0 -9C-1 -5 -8 0 -6 5C-4 11 6 10 7 3Q8 1 5 -4L3 -1Q3 -6 0 -9Z",nt(n,-7,14,"#FFA719","#FF6735"),"#D95417",1.3),it(n,"M1 0Q-5 6 0 7Q5 7 1 0Z","#FFF7AB");break;case"tool:hint":Fs(n,0,-3,25,"#FFE896C9"),it(n,"M-5 8Q-5 6 -8 3A10.6 10.6 0 1 1 8 3Q5 6 5 8Z",nt(n,-14,21,"#FFFEC8","#FFE44A","#FFA824"),"#86375F",1.8),it(n,"M-6 -6Q-5 -10 -1 -10M-15 -3H-18M15 -3H18M-11 -13L-13 -16M11 -13L13 -16M0 -17V-20",null,"#FFFCC1",2.15),it(n,"M-3 -2L0 1L3 -2M0 1V7",null,"#DA7418",1.9),ve(n,-5.5,8,11,6,2,ut,"#723873",1.8),ve(n,-3,14,6,2.5,1,"#723873");break}if(t){const s="M-15 -15L15 15";it(n,s,null,Ni,7.5),it(n,s,null,"#E5444A",4.8)}}function uc(n,e,t,i=!1,s){n.save(),n.translate(e.x,e.y+(t?2:0));const r=Jh[e.id]&&i?["#E5D8C6","#BEA695","#987361"]:Jh[e.id],a=e.radius/30*(t?.93:1)*(r?1:.89);if(n.scale(a,a),Vt(n,0,5,31,"#A55D3038"),Vt(n,0,3,30,rc,"#AC6938",1.9),Vt(n,0,0,30,nt(n,-30,60,ut,Ni,"#FFDFA7"),"#B67343",1.9),r){const[l,o,c]=r;Vt(n,0,1,26,c,c,1.6),Vt(n,0,-1,26,nt(n,-27,53,ut,l,o),c,1.6),Vt(n,0,-2,23.6,"#FFFFFF00","#FFFFFF69",1.2),it(n,"M-19 -13Q-16 -19 -10 -20M-6 -21H-5",null,ut,2.5),it(n,"M10 19Q16 17 19 11",null,"#FFFFFF70",1.75)}else Vt(n,0,-.5,26,"#FFFEF252","#FFFFF7",1.8),yn(n,-7,-18,8,3,ut);Cv(n,e.id,i&&!r),s!==void 0&&(Vt(n,21,21,11.7,s&&!i?nt(n,9,23,"#FF9283","#FF555B","#DF3B42"):ac,"#9E4329",1.6),Kt(n,String(s),21,21,12.5,ut,"#9C372B")),n.restore()}function _d(n,e,t){const{hudHeight:i,hudY:s,portrait:r}=n,a=t.find(g=>g.id==="ui:levels"),l=t.find(g=>g.id==="ui:rules");let o=a.x+a.w/2+i*(r?.12:.32);const c=l.x-l.radius-i*(r?.08:.32);let h=null,d=!1;if(e.levelTag!=="normal"){const g=e.levelTag==="relief"?3.375:3;d=c-o<60+g*16;const M=d?i*.62:Math.min(i*.62,(c-o-60)/g);h={x:o,y:s-M/2,w:M*(d?1:g),h:M},o+=h.w+(r?3:14)}const p=r?0:Math.min((c-o)*.4,i*4.6),m={x:o,y:s-i/2,w:c-p-o,h:i};return{level:a,tagRect:h,compact:d,progressRect:m,end:c,stats:p}}function Fv(n,e,t){const i=t.y+t.h/2,s=t.w<78,r=Math.min(t.h*.49,t.w*.38),a=t.x+(s?4:r*.79),l=t.x+t.w-4-a;if(r<=0)return;ve(n,a-4,i-r/2-4,l+8,r+8,r,"#FFE7BE",gr,1.5),ve(n,a,i-r/2,l,r,r,nt(n,i-r/2,r,"#BD8057","#EDC18B"),"#B87545",1.8),n.save(),n.clip();let o=a;const c=dr();for(const h of e.golemVoxels)h.alive&&c[h.color]++;for(const h of fi){const d=c[h];if(!d)continue;const p=l*d/e.totalVoxels,m=Ke[h];n.fillStyle=nt(n,i-r/2,r,m.light,m.main,m.dark),n.fillRect(o,i-r/2,p,r),o+=p}for(let h=1;h<9;h++){const d=a+l*h/9;if(d>=o)break;n.fillStyle="#8E42384F",n.fillRect(d-1.4,i-r/2,1.4,r),n.fillStyle="#FFFCE87D",n.fillRect(d,i-r/2,1.6,r)}ve(n,a,i-r*.45,l,r*.22,r,"#FFFFFF65"),n.restore(),We(n,e.remainingVoxels+"/"+e.totalVoxels,a+l*(s?.5:.54),i,r*(s?.58:.64),ut,l*(s?.94:.74),st),s||Ui(n,a-r*.05,i,r*.73)}function Lv(n,e,t,i,s,r,a){const{w:l,hudWidth:o,hudHeight:c,hudY:h,portrait:d}=e,{level:p,tagRect:m,compact:g,progressRect:M,end:u,stats:f}=_d(e,t,i),v=(l-o)/2,y=h-c/2;if(ve(n,v,y+8,o,c,c*.39,"#A457312B"),ve(n,v,y+4,o,c,c*.39,"#EFC28D",gr,2),ve(n,v,y,o,c,c*.39,nt(n,y,c,Ll,"#FFF4D8"),gr,2),ve(n,v+3,y+3,o-6,c-6,c*.33,"#FFFFFF00",ut,1.7),!d){const R=p.x,w=y+c*.06;ve(n,R-c*1.47,w-c*.17,c*2.94,c*.34,c*.14,Ll,gr,1.5),We(n,"JUICY CRITTER JAM",R,w,c*.183,nn);for(const F of[-1,1])Vs(n,R+F*c*1.32,w,c*.09,"#E6872F")}const S=c*.64,b=p.x-p.w/2,x=h-S/2+(s===p.id?2:0);ve(n,b,x+2,p.w,S,S,"#E99431","#C0793F",1.5),ve(n,b,x,p.w,S,S,nt(n,x,S,"#FFEC99","#FFCD5D"),"#D8943F",1.5),ve(n,b+4,x+3,p.w-8,S*.33,S,"#FFF8CD80");const _=(d&&m?"LV ":"LVL ")+t.level+(d?"":" · "+t.levelName.toUpperCase());We(n,_,p.x-S*.189,x+S/2,S*(d?.39:.43),st,p.w-S*.86),n.beginPath();const E=b+p.w-S*.38;if(n.moveTo(E-S*.1,h-1),n.lineTo(E,h+S*.07),n.lineTo(E+S*.1,h-1),Gt(n,st,S*.077),m&&t.levelTag!=="normal"&&ko(n,m.x,m.y,m.h,t.levelTag,g),Fv(n,t,M),!d)for(const[R,w,F]of[[0,"SCORE",String(t.score)],[1,"COMBO","x"+t.combo]]){const D=u-f*(R?.23:.69);ve(n,D-f*.207,h-S*.55,f*.414,S*1.1,S*.4,R?"#FFE7C6":"#FFEDBB","#E7BD83",1.3),We(n,w,D,h-S*.23,S*.24,nn,f*.35),We(n,F,D,h+S*.19,S*.39,st,f*.35)}for(const R of i){if(!R.round)continue;const w=R.id.startsWith("tool:")?t.tools[R.id.slice(5)]:void 0,F=R.id==="ui:mute"&&r||R.id==="ui:haptics"&&!a,D=!md(t,R.id);D&&(n.globalAlpha=.64);const P=R.id==="ui:autorotate"&&!t.autoRotate?{...R,id:"ui:resume"}:R;uc(n,d&&w!==void 0?{...P,radius:R.radius*.94}:P,R.id===s,F||D,w),n.globalAlpha=1,!D&&R.id==="tool:melt"&&t.gates.some(U=>U.locked)&&Ua(n,R.x-R.radius*.79,R.y-R.radius*.52,R.radius*.38)}}function Pv(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i);const s="M-68 -9Q0 28 68 -9";it(n,s,null,"#AF5129",10),it(n,s,null,"#FFD447",7),it(n,s,null,"#FFFBE3",3);for(const r of[-1,1])n.save(),n.scale(r,1),it(n,"M54 -15L77 -13L65 6Z","#FFF678","#B7592A",2.6),n.restore();n.restore()}function jh(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),n.rotate(-.35);const s="M-5 24V5C-5 -2 5 -2 5 5V16C5 10 14 10 14 16C16 10 23 13 23 19C26 14 32 17 32 23V32Q32 38 26 45H3Q-1 42 -13 28C-19 21 -12 17 -5 24Z";n.translate(1,3),it(n,s,"#96482477"),n.translate(-1,-3),it(n,s,nt(n,20,24,ut,"#FFE1A3"),st,2.8),ve(n,1,42,27,9,4,"#FFB136",st,2.4),it(n,"M5 16V20M14 16V20M23 19V22",null,st,2.2),n.restore()}const eu=[["1. 1 CELL = 1 SHOT","EACH FRUIT CELL = 1 AMMO","TAP TO SLIDE OR DRAG OUT","SAME COLOR MERGES AMMO!"],["2. FRONT BLAST","HITS FRONT CUBES ONLY (±52°)","CLEAR OUTER SHELL TO REVEAL INNER","TRAY JAMMED? UNDO OR RETRY"],["3. CONTINUOUS WAVES","NEW BLOCKS DROP IN AS YOU CLEAR","WATCH NEXT BAR FOR UPCOMING","MAKE ROOM FOR BIG BLOCKS"],["4. SPIN 360° & SPECIALS","DRAG 3D TOY TO AIM BACK","CLEAR TO THAW · KEY UNLOCKS","RAIL BLOCKS FOLLOW ARROWS"]];function Dv(n,e,t,i){const{width:s,height:r,k:a,rows:l}=oc(e),o=l===4,c=4/l,h=(s-40-10*(c-1))/c,d=(r-154-10*(l-1))/l;n.save(),n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.translate(e.modal.x,e.modal.y),n.scale(a,a);const p=-s/2,m=-r/2;ve(n,p,m,s,r,28,"#FFF6DA"),Oa(n,p,m,s,r,13),Ui(n,p+39,m+38,17),We(n,"HOW TO PLAY",0,m+39,o?24:29,st);for(const[g,[M,...u]]of eu.entries()){const f=["#C8274B","#BD530A","#246FC1","#16775B"][g],v=p+20+h/2+g%c*(h+10),y=m+68+d/2+Math.floor(g/c)*(d+10);n.save(),n.translate(v,y),ve(n,-h/2,-d/2+3,h,d,16,"#EEC893"),ve(n,-h/2,-d/2,h,d,16,nt(n,-d/2,d,ut,"#FFFCF3"),"#E6B57C",1.6),n.save(),n.translate(o?-97:0,o?0:-19),n.scale(o?.76:1,o?.76:1),yn(n,0,0,78,53,f+"18"),Bf(n,g),n.restore();const S=o?58:0,b=o?185:h-22;We(n,M,S,o?-34:-82,o?16.5:19,f,b,ut),u.forEach((x,_)=>{const E=o?-6+_*21:45+_*20;We(n,x,S,E,o?12.3:14,_?nn:st,b)}),n.restore()}n.restore();for(const g of t){if(g.round){uc(n,g,i===g.id);continue}const M=g.id==="ui:close_rules",u=M?"#117646":rs,f=g.y-g.h/2+(i===g.id?3:0),v=g.x-g.w/2,y=M?nt(n,f,g.h,"#8CF0AE","#21C878","#129357"):nt(n,f,g.h,"#FFEEBB","#FFCF73","#F6A742");ve(n,v,f+4,g.w,g.h,g.h/2,u),ve(n,v,f,g.w,g.h,g.h/2,y,u,2),ve(n,v+9,f+3,g.w-18,g.h*.38,g.h/4,"#FFFFFF40"),We(n,g.label.toUpperCase(),g.x,f+g.h/2,(M?19:16)*a,M?ut:st,g.w*.86,M?u:void 0)}return"HOW TO PLAY. "+eu.flat().join(". ")}function vd(n,e,t,i){const s=e.length*i*.8;We(n,e,-i*.79,t,i,nn),Ui(n,s/2,t,i*.64)}function Iv(n,e,t,i,s,r,a){const{x:l,y:o,width:c,height:h,k:d}=lc(e),p=Ca.map(()=>0);for(const[g,M]of Object.entries(r))p[Math.floor((Number(g)-1)/Fa)]+=M.stars;const m=p.reduce((g,M)=>g+M,0)+"/"+t.maxLevels*3;n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.save(),n.translate(l,o),n.scale(d,d),ve(n,0,0,c,h,26,nt(n,0,h,"#FFFDF5","#FFEDCB")),Oa(n,0,0,c,h,12),n.translate(c/2,0),We(n,"SELECT LEVEL",0,36,23,st),vd(n,m,64,16),Ui(n,41-c/2,41,17);for(const[g,M]of["hard","relief","boss"].entries()){const u=e.portrait?24:29,f=(g-1)*u*3.95;ko(n,f-u*(M==="relief"?1.6875:1.5),h-31-u/2,u,M)}n.restore();for(const g of i){if(g.round){uc(n,g,a===g.id);continue}const M=g.id.startsWith("chapter:"),u=Number(g.id.split(":")[1]),f=u===(M?s:t.level),[v,y,S,b]=f?M?["#78F2CE","#24BE99","#0B977F","#076652"]:["#FFF697","#FFD454","#FFAF2C","#B46C19"]:M?["#FFF5D9","#FFE6B3","#FFD394","#C78648"]:["#FFFFFF","#FFFAE8","#FFE9BE","#CF9058"];n.save(),n.translate(g.x,g.y+(a===g.id?3*d:0)),n.scale(d,d);const x=g.w/d,_=g.h/d,E=M?12:15;if(ve(n,-x/2,3-_/2,x,_,E,b),ve(n,-x/2,-_/2,x,_,E,nt(n,-_/2,_,v,y,S),b,1.8),ve(n,4-x/2,3-_/2,x-8,_*.37,E,"#FFFFFF40"),M)We(n,"CH"+u,0,-16,14,f?ut:st,x-9,f?b:void 0),We(n,Ca[u-1],0,1,e.portrait?10:12,f?ut:nn,x-6,f?b:void 0),We(n,p[u-1]+"/30",-7,18,10,f?ut:st,x-23,f?b:void 0),Ui(n,e.portrait?19:23,18,6.3);else{const{levelTag:R}=qn(u),w=r[u],F=e.portrait?5:0,D=(e.portrait?0:19)-(w?.bestMoves?8:0);We(n,g.label,e.portrait?-50:0,e.portrait?0:-20,e.portrait?21:23,st);for(let P=0;P<3;P++)Ui(n,F+(P-1)*22,D,9.5,P<(w?.stars??0));w?.bestMoves&&We(n,w.bestMoves+" MOVES",F,D+21,9,nn,62),R!=="normal"&&ko(n,x/2-36,e.portrait?-13:7-_/2,26,R,!0)}n.restore()}return"SELECT LEVEL · "+m+" ★ · "+i.filter(g=>g.id.startsWith("chapter:")).map((g,M)=>g.label+" "+p[M]+"/30 ★").join(" · ")+" · HARD · BONUS · BOSS"}function Nv(n,e){We(n,"TRAY FULL!",0,-126,26,st),We(n,"NO MATCHING FRUIT!",0,-98,14,nn);const t=(r,a,l)=>{ve(n,-140,a-21,280,42,16,r==="TRAY"?"#FFE2CB":"#DDF6C7"),We(n,r,-92,a,15,st);const o=Math.min(44,180/l.length);l.forEach((c,h)=>{const d=-26+h*o;Vt(n,d,a,17,Ni,Ke[c].dark,2),Yn(n,c,d,a,29)})};t("TRAY",-59,e.cannons.flatMap(r=>r?[r.color]:[])),t("NEED",-10,fi.filter(r=>e.exposedColorCounts[r]));const i=e.failTip??"CHECK EXPOSED 3D COLORS FIRST!",s=306;ve(n,-s/2,24,s,44,22,"#FFF2C7","#E9AF59",1.8),We(n,i,0,46,13.5,st,s-24)}function Uv(n,e,t,i,s,r,a){const{w:l,h:o,modal:c,modalScale:h}=e,d=t.status==="won",p=d&&(a||t.level===t.maxLevels),m=Object.values(s),g=m.reduce((f,v)=>f+v.stars,0),M=p?(m.length===t.maxLevels?"ALL ":"LEVEL ")+t.maxLevels+" CLEAR!":d?"SWEET VICTORY!":"TRAY FULL!",u=m.length+"/"+t.maxLevels+" LEVELS · "+g+"/"+t.maxLevels*3;if(n.fillStyle="rgba(74, 44, 42, 0.36)",n.fillRect(0,0,l,o),n.save(),n.translate(c.x,c.y),n.scale(h,h),ve(n,-170,-166,340,332,26,Ll),Oa(n,-172,-168,344,336,12),d){We(n,M,0,-125,25,st,280);for(const f of[-1,1,0])Ui(n,f*57,f?-74:-78,f?22:28,f+1<t.starsEarned);Vs(n,-92,-83,9,"#FFAC25"),Vs(n,91,-63,8,"#FFAC25"),ve(n,-137,-40,274,64,15,"#FFECCE"),We(n,"SCORE "+t.score,-65,p?-28:-24,15,st,130),We(n,"+"+t.efficiencyBonus+" BONUS",68,p?-28:-24,13,nn,120),We(n,"MOVES "+t.moves,p?-65:-97,p?-9:5,11,nn,65),We(n,"BEST "+(s[t.level]?.bestScore??t.score),p?68:-2,p?-9:5,12,nn,91),p?vd(n,u,11,14):We(n,"MIN "+(s[t.level]?.bestMoves??t.moves)+" MOVES",91,5,11,nn,77)}else Nv(n,t);n.restore();for(const f of i){const v=f===i[0],y=f.y-f.h/2+(r===f.id?3:0),[S,b,x,_]=v?d?["#A7F7A7","#28CF78","#16A563","#19613D"]:["#FFA891","#FF645F","#EF4544","#A72B34"]:d?["#F9CE89","#D88A46","#B96932","#7D421D"]:["#98E6FF","#38BDF8","#0284C7","#155883"],E=f.x-f.w/2,R=f.h/2;ve(n,E,y+3*h,f.w,f.h,R,_),ve(n,E,y,f.w,f.h,R,nt(n,y,f.h,S,b,x),_,1.8*h),ve(n,E+5*h,y+3*h,f.w-10*h,f.h*.39,R,"#FFFFFF3A"),We(n,f.label.toUpperCase(),f.x,y+f.h/2,h*(v?20:16.5),ut,f.w*.88,_)}return d?p?M+" · "+u+" ★":M:M+" "+t.failTip}function Ls(n,e,t){const{size:i,board:s}=n,r=t.side==="top"||t.side==="bottom"?e.cols:e.rows,a=i*((t.start+t.span/2)/r-.5),l=(n.boardRect.w+i)/4;switch(t.side){case"top":return Lt(s.x+a,s.y-l);case"bottom":return Lt(s.x+a,s.y+l);case"left":return Lt(s.x-l,s.y+a);case"right":return Lt(s.x+l,s.y+a)}}function No(n,e,t,i,s){const r=Ls(e,t,i),a=Ke[i.color],l=e.size/100,o=t.gates.some(d=>d.side===i.side&&d.id!==i.id),c=i.span*100/(i.side==="top"||i.side==="bottom"?t.cols:t.rows)-(o?2:0);n.save(),n.translate(r.x,r.y),n.scale(l,l);const h={top:0,right:.25,bottom:.5,left:.75}[i.side]*Gs;if(n.rotate(h),s){const d=.9+s*.85,p=o?.6:d;ve(n,-c/2-p,-2.6-d,c+p*2,5.2+d*2,2.4,"#FFBB37BC","#F46938",.52),Vt(n,0,0,4.2+d,"#FFF478","#F46938",.55)}ve(n,-c/2,-2.5,c,5.2,1,nt(n,-2.5,5.2,a.light,a.main,a.dark),s?"#FFFADD":a.deep,s?.74:.37),ve(n,-c/2+1,-1.87,c-2,.91,.45,"#FFFFFF61");for(const d of[-1,1]){ve(n,d*(c/2-.86)-1.2,-3.04,2.4,6.18,.8,nt(n,-3.04,6.18,"#FFF9CB",pd,ac),rs,.35);for(const p of[.225,.352]){const m=d*c*p;n.beginPath(),n.moveTo(m-1.35,.85),n.lineTo(m,-.55-s*.3),n.lineTo(m+1.35,.85),Gt(n,"#FFFEF3E0",.73)}}n.rotate(-h),e.portrait&&i.side==="bottom"&&n.scale(.79,.79),Vt(n,0,0,4.15,a.light,a.deep,.4),Vt(n,0,0,3.63,"#FFF5DE",ut,.42),i.locked?Hl(n,0,0,4.03):Yn(n,i.color,0,0,5.6),n.restore()}function tu(n,e,t,i,s=!1){const{board:r,rail:a,slots:l,size:o,step:c,portrait:h}=e,d=Math.min(c*.183,o*.054),p=h?r.y-a.y:a.x-r.x,m=e.boardRect.w/2,g=t.gates.filter(f=>f.side===(h?"top":"right")).length>1,M=!h&&g?-m-d*.36:-m+1,u=h?M-13:-p+c*.51;n.save(),n.translate(r.x,r.y),h||n.rotate(Math.PI/2);for(const f of t.cannons){if(s||!f||f.state!=="charging")continue;const v=t.gates.find(B=>B.id===f.sourceGateId),y=Ls(e,t,v),S=h?y.x-r.x:y.y-r.y,b=h?y.y-r.y:r.x-y.x;if(b<-.5*o)continue;const x=b>o*.5,_=Math.sign(S)||-1,E=h?_<0?"left":"right":_<0?"top":"bottom",R=t.gates.filter(B=>B.side===E&&(x||(h?B.start<v.start:B.start>v.start))).length,w=Math.min(d*.42,h?(e.w/2-m)/5:3.8,5.6),F=_*(m+w*(1.65+R*1.28)),D=-m-w*(.8+R*1.25),P=_*c*(1.75+R*.12),U=h?-m-14-R*4:-p+c*.45,k=h&&!e.sideTools?m-w*.12:m+w*.8,Y=[Lt(S,b)];x?Y.push(Lt(S,k),Lt(F,k)):Y.push(Lt(F,b)),Y.push(Lt(F,D),Lt(P,D),Lt(P,U)),zc(n,Y,w,f.color,Math.min(1,f.chargeProgress*2),!1,i,!1)}s&&!h&&g&&ve(n,-o/4,M-2,o/2,d*.48,4,rc,rs,1.4);for(const[f,v]of t.cannons.entries()){if(!s&&!v)continue;const y=(f-1.5)*c,S=h?y:(f-1.5)*o*(g?.136:.166),b=(u-M)*.31,x=[[S,M],[S,M+b],[y,u-b],[y,u]];n.globalAlpha=!s&&v?.state==="waiting"?.5:1,zc(n,x,d,v?.color??fi[f],s?0:v.chargeProgress,!1,i,!1)}if(n.restore(),!s)for(const[f,v]of t.cannons.entries()){if(v?.chargeProgress!==1)continue;const y=v.state==="waiting",S=y&&t.exposedColorCounts[v.color]>0,b=l[f],x=(M+u)/2,_=h?b.x-c*.06:r.x-x,E=h?e.boardRect.y-8:b.y,R=Math.min(c*.0116,h?.57:Math.abs(u-M)/55,1.19);n.save(),n.translate(_,E),n.rotate(h?0:.08),n.scale(R,R),ve(n,-27,-11,54,24,8,"#C17026","#984A21",1.6),ve(n,-27,-12,54,22,8,nt(n,-12,23,"#FFF69E","#FFC038"),"#C17026",1.5),S?(We(n,"TURN",6,-1,12,st,34),n.translate(-18,-1),n.scale(.37,.37),hc(n,st)):Kt(n,y?"WAIT":"100%",0,-1,13.4,y?st:ut,y?void 0:st),n.restore()}}function Ov(n,e,t){const{board:i,size:s}=e,r=i.x-s/2,a=i.y-s/2,l=(e.boardRect.w-s)/2,o=s/t.cols;ve(n,r-l,a-l,s+2*l,s+2*l,l*1.84,Pi.bevel),Oa(n,r-l,a-l,s+2*l,s+2*l,l);for(let c=0;c<t.rows;c++)for(let h=0;h<t.cols;h++){const d=r+h*o,p=a+c*o,m=(c+h)%2?Pi.tile:Pi.tileAlt;ve(n,d+1,p+1,o-2,o-2,o*.14,"#FFFAE4"),ve(n,d+1,p+1,o-2,o*.975-2,o*.14,nt(n,p,o,"#F8DFB7",m,m))}}function rr(n,e,t,i){const s=(a,l)=>e.cells.some(o=>o.dr===a&&o.dc===l),r=e.cells[0];for(const a of e.cells){const{dr:l,dc:o}=a,c=t.x+o*i,h=t.y+l*i;Ei(n,c,h,i,e.color,{connectLeft:s(l,o-1),connectRight:s(l,o+1),connectTop:s(l-1,o),connectBottom:s(l+1,o),showRune:a!==r||!(e.axisLock||e.hasKey)}),a===r&&(e.axisLock||e.hasKey)&&Yn(n,e.color,c+i*(e.hasKey?.44:.5),h+i*(e.hasKey?.58:.49),i*.52),e.iceCount&&fu(n,c,h,i,e.iceCount)}if(e.hasKey&&Ua(n,t.x+(r.dc+.78)*i,t.y+(r.dr+.22)*i,i*.22),e.axisLock){const a=e.hasKey?e.cells.at(-1):r;pu(n,t.x+(a.dc+.5)*i,t.y+(a.dr+.5)*i,i,e.axisLock==="vertical")}}function ar(n,e,t,i,s,r){n.save(),n.translate(t.x,t.y),n.beginPath();for(const{dr:a,dc:l}of e.cells){const o=[[l,a],[l+1,a],[l+1,a+1],[l,a+1]];for(let c=0;c<4;c++){const[h,d]=o[c],[p,m]=o[(c+1)%4];e.cells.some(g=>g.dr===a+h-p&&g.dc===l+m-d)||(n.moveTo(h*i,d*i),n.lineTo(p*i,m*i))}}n.lineCap="round",Gt(n,"#FB70299C",i*(.074+r*.035)),Gt(n,s,i*(.033+r*.024)),n.restore()}function nu(n,e,t,i,s){const r=Math.hypot(e.x-t.x,e.y-t.y);if(r<1)return;n.save(),n.translate(e.x,e.y),n.rotate(Math.atan2(t.y-e.y,t.x-e.x));const a=Math.min(r,i),l=r-(.22+.06*Math.sin(s*5))*a;n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(l*.48,-a*.31,l,0),n.lineCap=n.lineJoin="round",n.setLineDash([a*.105,a*.146]),n.lineDashOffset=-s*a*.68,Gt(n,"#FFF9BEAD",a*.18),Gt(n,"#E95E37",a*.125),Gt(n,"#FFEB69",a*.071),n.setLineDash([]),n.translate(l,0),n.rotate(Math.atan2(a*.62,l*1.04)),n.beginPath(),n.moveTo(-a*.19,-a*.177),n.lineTo(a*.098,0),n.lineTo(-a*.19,a*.177),n.closePath(),Cr(n,"#FFDE44","#E95E37",a*.04),n.restore()}function Uo(n){return n.portrait?n.dockRect.h/98:n.step/80}function Bv(n,{x:e,y:t,w:i,h:s},r){const a=t+s/2,l=s*.11,o=i*.2,c=i*.17;if(ve(n,e,t+2,i,s-3,s/2,ac,rs),ve(n,e,t+1,i,s-4,s/2,nt(n,t,s,ut,Ni),gr),ve(n,e+l,t+l,o-l,s-l*2-1,s/2,nt(n,t,s,"#FFEE93","#FFB231"),"#DF8D30"),We(n,"NEXT",e+(o+l)/2,a,s*.44,st,o-l*3),!r.length){We(n,"ALL ON BOARD",e+(i+o)/2,a,s*.42,nn,i-o-l*4);return}const h=Math.min(r.length,3),d=(i-o-c)/3;for(let m=0;m<h;m++){const g=r[m],M=e+o+(m+(3-h)/2)*d;m&&ve(n,M,t+s*.24,1.4,s*.46,1,"#E7BF8C"),ca(n,M+l,t+1,d-l*2,s-3,g.color,g.cells,{hasKey:g.hasKey,iceCount:g.iceCount,axisLock:g.axisLock,showCount:!0})}const p=r.length>h?"+"+(r.length-h):String(h);ve(n,e+i-c,t+l,c-l,s-l*2-1,s/2,nn,rs),We(n,p,e+i-(c+l)/2,a,s*.45,ut,c-l*3,st)}function kv(n,e,t){n.save(),n.translate(e.x,e.y+t*.063),n.scale(t/100,t/100),yn(n,0,4,40,24,"#FFF1BC","#DA9254",1.7),yn(n,0,1,40,24,nt(n,-23,48,"#FBCB90","#FFDE9B"),"#A96236",1.8),yn(n,0,0,33.5,18.7,nt(n,-19,39,"#A65931","#EEB06E"),"#A45C30",1.45),n.clip(),yn(n,0,7,32,17.5,nt(n,-12,33,"#D89153","#F1BD80"),"#BA6F3A",1.35),yn(n,0,7.5,8,4,"#B8663454");for(let i=-1;i<=1;i++)yn(n,i*8,i?1:-1,2.9,2.4,"#B8663454");n.restore()}function Md(n,e){const t=fi.filter(h=>e.exposedColorCounts[h]),{chip:i,portrait:s,hero:r,stageRect:a}=n,l=n.sideTools?a.x/2:i*1.39,o=i*2.34,c=i*1.34;return t.map((h,d)=>{const p=s?d%2?n.w-l:l:r.x+(d-(t.length-1)/2)*2.49*i,m=a.y+a.h-(s?i*(.85+1.44*Math.floor(d/2)):n.stageFooter/2);return{color:h,x:p-o/2,y:m-c/2,w:o,h:c}})}function zv(n,e,t,i){for(const{color:s,x:r,y:a,w:l,h:o}of Md(e,t)){const c=Ke[s];if(n.save(),n.translate(r+l/2,a+o/2),n.scale(e.chip/40,e.chip/40),t.frontFacingColorCounts[s]&&(ve(n,-45,-25,90,50,25,"#FFE941","#E68D0A",2.5),ve(n,-43,-23,86,46,23,"#FFF8B7","#FFF976",2)),i){const h=2.3+2.7*i;ve(n,-40-h,-20-h,80+h*2,40+h*2,24+h,"#FFDE53","#EF6234",3)}ve(n,-40,-16,80,39,20,"#C374464F"),ve(n,-40,-20,80,40,20,nt(n,-20,40,c.light,c.main,c.dark),ut,3),Vt(n,-19,0,16,Ni,ut,1.2),Yn(n,s,-19,0,27.5),Kt(n,String(t.exposedColorCounts[s]),15,0,18,ut,st,33),n.restore()}}function Hn(n,e,t){const i=n.cells.reduce((l,o)=>l+o.dc,0)/n.cells.length,s=n.cells.reduce((l,o)=>l+o.dr,0)/n.cells.length,r=n.cells.reduce((l,o)=>Math.hypot(o.dc-i,o.dr-s)<Math.hypot(l.dc-i,l.dr-s)?o:l),a=Math.abs(r.dc-i)<=.5&&Math.abs(r.dr-s)<=.5;return Lt(e.x+((a?i:r.dc)+.5)*t,e.y+((a?s:r.dr)+.5)*t)}function Ma(n){const{elapsed:e,slideSec:t,waypoints:i,drain:s}=n,r=t?Math.min(1,e/t):1,a=s?Math.max(0,Math.min(1,(e-t)/s.suctionSec)):0,l=(r-Math.sin(Gs*r)*.28/Gs)*(i.length-1),o=Math.min(Math.floor(l),i.length-1),c=i[o],h=i[o+1]??c,d=.42*a*a,p=r<1||!s?"slide":"suction";return{r:c.r+(h.r-c.r)*(l-o)+d*(s?.exitVector.dr??0),c:c.c+(h.c-c.c)*(l-o)+d*(s?.exitVector.dc??0),horizontal:c.c!==h.c||c===h&&!!s?.exitVector.dc,progress:r,suction:a,phase:p,i:o}}function Hv(n,e){const{i:t}=Ma(n);for(let i=t;i<n.waypoints.length;i++){const{r:s,c:r}=n.waypoints[i];if(n.block.cells.some(a=>e.cells.some(l=>s+a.dr===e.r+l.dr&&r+a.dc===e.c+l.dc)))return!0}return!1}class Gv{constructor(e,t,i){O(this,"ctx");O(this,"playLabel");O(this,"staticCache",document.createElement("canvas"));O(this,"cachedLevel",0);O(this,"boardLayer",document.createElement("canvas"));O(this,"boardKey","");O(this,"winRevealTimer",sr);O(this,"hintStart",0);O(this,"waitStart",-1/0);O(this,"waitColor");O(this,"frost");O(this,"justCompletedAll",!1);O(this,"stage",new uv);O(this,"vfx",new vv);O(this,"slides",new Map);O(this,"spawns",new Map);O(this,"lastSlide");O(this,"totalAnimatedDrains",0);O(this,"scoreBadge");O(this,"barrels",Array.from({length:4},()=>({angle:0,kick:0,mergePulse:0})));O(this,"l");O(this,"time",0);O(this,"dpr",1);O(this,"buttons",[]);O(this,"drag");O(this,"pressed","");O(this,"selectedChapter",0);O(this,"rulesOpen",!1);O(this,"records",{});this.canvas=e,this.state=t,this.tutorial=i;const s=e.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!s)throw new Error("2D Canvas context unavailable");this.ctx=s,this.playLabel=e.ariaLabel,this.resize()}get selecting(){return this.selectedChapter!==0}resize(){const e=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2),this.l=Av(Math.max(1,e.width),Math.max(1,e.height)),this.canvas.width=this.staticCache.width=Math.ceil(this.l.w*this.dpr),this.canvas.height=this.staticCache.height=Math.ceil(this.l.h*this.dpr),this.boardLayer.width=this.boardLayer.height=Math.ceil(this.l.size*1.22*this.dpr),this.cachedLevel=0,this.boardKey="",this.cacheScene(),this.vfx.clear(),this.stage.reset(this.state,this.l.portrait&&!this.l.sideTools)}cacheScene(){const e=this.staticCache.getContext("2d",{alpha:!1,willReadFrequently:!0});for(const d of[this.ctx,e])d.setTransform(this.dpr,0,0,this.dpr,0,0),d.lineCap=d.lineJoin="round";wv(e,this.l);const{board:t,h:i,shelf:s,toolD:r,portrait:a}=this.l,l=r*4.44;this.l.sideTools||Kh(e,t.x-l/2,i-s*.59,l,s*1.1,s*.29,4);const{slots:o,step:c}=this.l,h=$h(this.l);Kh(e,h.x,h.y,h.w,h.h,c*.27,a?4:c*.095),Ov(e,this.l,this.state),tu(e,this.l,this.state,0,!0);for(const d of o)kv(e,d,a?Math.min(c,h.h*1.63):c);this.cachedLevel=this.state.level}reset(e){this.state=e,this.slides.clear(),this.spawns.clear(),this.lastSlide=void 0,this.cachedLevel!==e.level&&this.cacheScene(),this.scoreBadge=this.frost=void 0,this.waitStart=-1/0,this.skipReveal(),this.boardKey="",this.justCompletedAll=!1,this.vfx.clear(),this.drag=void 0,this.pressed="",this.selectedChapter=0,this.rulesOpen=!1,this.stage.reset(e,this.l.portrait&&!this.l.sideTools),this.barrels.forEach((t,i)=>{t.kick=t.mergePulse=0,t.angle=this.aim(i,this.l.hero)})}enabled(e){return md(this.state,e)}skipReveal(){this.winRevealTimer=sr}pulseHint(){this.hintStart=this.time}waitForSlot(e){this.waitColor=e,this.waitStart=this.time}knock(e){this.frost={id:e.id,time:this.time};const t=Hn(e,this.blockPosition(e),this.cell),i=Math.max(95,Math.min(this.l.w-95,t.x));this.vfx.emitPopup(i,Math.max(this.l.hud+76,t.y-this.cell*.3),"FROZEN "+e.iceCount,"blue")}get stageRect(){return this.l.stageRect}isWebGLActive(){return this.stage.isWebGLActive()}adjustPitch(e){this.stage.adjustPitch(e)}get cell(){return this.l.size/this.state.cols}corner(e){const{board:t,size:i}=this.l;return Lt(t.x-i/2+e.c*this.cell,t.y-i/2+e.r*this.cell)}blockPosition(e){const t=this.slides.get(e.id),i=this.corner(this.drag?.id===e.id?this.drag:t?Ma(t):e);if(this.frost?.id===e.id){const s=this.time-this.frost.time;i.x+=Math.sin(s*96)*Math.exp(-s*12)*this.cell*.12}return i}blockTarget(e){const t=Hn(e,this.blockPosition(e),this.cell);return{id:"tap_block:"+e.id,label:e.color+" · "+e.ammo,...t,radius:this.cell*.42}}isBlockInteractable(e){const t=this.spawns.get(e);return!t||(t.elapsed??0)>0}blockAt(e,t){if(!(this.rulesOpen||this.selecting||this.state.status!=="playing"))return this.state.blocks.find(i=>{if(!this.isBlockInteractable(i.id))return!1;const s=this.blockPosition(i);return i.cells.some(({dr:r,dc:a})=>Math.abs((e-s.x)/this.cell-a-.5)<=.5&&Math.abs((t-s.y)/this.cell-r-.5)<=.5)})}getLayoutMetrics(){const{w:e,h:t,portrait:i,hudRect:s,stageRect:r,nextRect:a,dockRect:l,boardRect:o,toolsRect:c}=this.l,h={hudRect:s,stageRect:r,nextRect:a,dockRect:l,boardRect:o,toolsRect:c};function d(v){const y=[];return v.forEach(([S,b],x)=>{for(const[_,E]of v.slice(x+1))Math.min(b.x+b.w,E.x+E.w)-Math.max(b.x,E.x)>1e-6&&Math.min(b.y+b.h,E.y+E.h)-Math.max(b.y,E.y)>1e-6&&y.push([S,_])}),y}const p=this.buttons.map(({id:v,x:y,y:S,w:b,h:x})=>[v,{x:y-b/2,y:S-x/2,w:b,h:x}]),m=Md(this.l,this.state),g=!this.rulesOpen&&!this.selecting&&this.state.status==="playing",{tagRect:M,progressRect:u}=_d(this.l,this.state,g?this.buttons:Io(this.l,{...this.state,status:"playing"},0));if(g){M&&p.push(["levelTag",M]),p.push(["progress",u],["next",a]);for(const v of m)p.push(["chip:"+v.color,v])}const f=d(p);return{viewportW:e,viewportH:t,portrait:i,...structuredClone(h),tagRect:M,progressRect:u,chipRects:m,boardWidthRatio:o.w/e,stageHeightRatio:r.h/t,boardHeightRatio:o.h/t,overlapCount:d(Object.entries(h)).length+f.length,buttonOverlaps:f}}get sliding(){return this.slides.size>0}getSlideAnimTelemetry(){const e=this.lastSlide;return{last:e?{blockId:e.block.id,color:e.block.color,waypoints:e.waypoints.map(t=>({...t})),waypointCount:e.waypoints.length,durationMs:Math.round(e.slideSec*1e3),suctionMs:Math.round((e.drain?.suctionSec??0)*1e3),frameSampleCount:e.samples.length,samplePositions:e.samples.map(t=>({...t})),completed:e.completed}:null,active:Array.from(this.slides,([t,i])=>{const{phase:s,progress:r,suction:a,r:l,c:o}=Ma(i);return{blockId:t,phase:s,progress:s==="slide"?r:a,r:l,c:o}}),spawns:Array.from(this.spawns,([t,{elapsed:i}])=>({blockId:t,waiting:i===null,progress:(i??0)/oa,durationMs:oa*1e3})),mergePulse:this.barrels.map(t=>t.mergePulse),totalAnimatedDrains:this.totalAnimatedDrains}}getControls(){return this.buttons.map(({id:e,label:t,x:i,y:s,radius:r})=>({id:e,label:t,x:i,y:s,radius:r}))}controlAt(e,t){return this.buttons.find(i=>i.round?Math.hypot(e-i.x,t-i.y)<=i.radius:Math.abs(e-i.x)<=i.w/2&&Math.abs(t-i.y)<=i.h/2)}outsideRules(e,t){const{width:i,height:s,k:r}=oc(this.l);return Math.abs(e-this.l.modal.x)>i*r/2||Math.abs(t-this.l.modal.y)>s*r/2}outsideModal(e,t){const i=lc(this.l);return e<i.x||t<i.y||e>i.x+i.width*i.k||t>i.y+i.height*i.k}aim(e,t){const i=this.l.slots[e];return Math.atan2(t.y-i.y,t.x-i.x)}effect(e,t){const{slots:i,hero:s,stageW:r,stageH:a}=this.l,l=this.state;switch(e.type){case"block_spawned":this.spawns.set(e.blockId,{event:e,elapsed:null});break;case"block_moved":case"sand_drain":{const o=t.blocks.find(d=>d.id===e.blockId),c=e.type==="sand_drain"?e:void 0;if(this.slides.delete(o.id),this.spawns.delete(o.id),c&&(this.waitStart=-1/0,this.barrels[c.slotIndex].mergePulse=c.merged?1:0,c.merged)){const d=i[c.slotIndex];this.vfx.emitCannonMerge(d.x,d.y,c.color,c.ammo,Tv(this.l,d))}if(!c&&!e.slideSec)break;const h={block:o,drain:c,waypoints:e.path,slideSec:e.slideSec,elapsed:0,samples:[],completed:!1};this.slides.set(o.id,h),c&&this.totalAnimatedDrains++,this.lastSlide=h;break}case"cannon_fire":{const o=this.stage.projectVoxelToScreen(e.gx,e.gy,e.gz,this.stageRect),c=i[e.slotIndex],h=this.barrels[e.slotIndex];h.kick=1,h.angle=this.aim(e.slotIndex,o);const d=(40-6*h.kick)*Uo(this.l);this.vfx.emitBeam(c.x+d*Math.cos(h.angle),c.y+d*Math.sin(h.angle),o.x,o.y,e.color);break}case"voxel_shatter":{const o=this.scoreBadge,c=o&&this.time-o.time<=.18?o.points:0;this.scoreBadge={points:c+e.damagePopup,time:this.time};break}case"ice_melt":{const o=l.blocks.find(h=>h.id===e.blockId),c=Hn(o,this.blockPosition(o),this.cell);this.vfx.emitIceBurst(c.x,c.y);break}case"gate_unlock":{const o=Ls(this.l,l,l.gates.find(c=>c.id===e.gateId));this.vfx.emitKeyBurst(o.x,o.y);break}case"level_won":this.winRevealTimer=0,this.vfx.emitVictoryBurst(s.x,s.y,r,a);break}}drawTurnHint(){const{ctx:e,l:t,time:i}=this,s=Math.min(t.stageW/300,t.stageH/350,1.3);e.save(),e.translate(t.hero.x,t.hud+t.stageH-t.stageFooter-s*(31+3*Math.sin(i*5))),e.scale(s,s),ve(e,-94,-15,188,32,16,"#AE581D"),ve(e,-94,-17,188,31,16,nt(e,-17,31,"#FFF9BA","#FFD23D"),"#C57026",1.7),We(e,"ROTATE TO AIM",0,-1,13.5,st,132);for(const r of[-1,1])e.save(),e.translate(r*77,-1),e.scale(r*.53,.53),hc(e,st),e.restore();e.restore()}drawTiles(){const{l:e,state:t,cell:i}=this,s=Math.round((e.board.x-e.size*.61)*this.dpr)/this.dpr,r=Math.round((e.board.y-e.size*.61)*this.dpr)/this.dpr,a=t.blocks.filter(c=>c.id!==this.drag?.id&&c.id!==this.frost?.id&&!this.slides.has(c.id)&&!this.spawns.has(c.id)),l=t.gates.map(c=>+c.locked).join("")+"/"+a.map(c=>c.id+":"+c.r+","+c.c+","+c.iceCount).join("/");if(l!==this.boardKey){const c=this.boardLayer.getContext("2d",{willReadFrequently:!0});c.resetTransform(),c.clearRect(0,0,this.boardLayer.width,this.boardLayer.height),c.scale(this.dpr,this.dpr),c.translate(-s,-r);for(const h of a)rr(c,h,this.corner(h),i);c.lineCap=c.lineJoin="round";for(const h of t.gates)No(c,e,t,h,0);this.boardKey=l}const o=this.boardLayer.width/this.dpr;this.ctx.drawImage(this.boardLayer,s,r,o,o);for(const c of t.blocks){if(a.includes(c)||this.slides.has(c.id)||c.id===this.drag?.id)continue;const h=this.spawns.get(c.id);h?h.elapsed!==null&&h.elapsed>0&&this.drawSpawn(c,h.elapsed/oa):rr(this.ctx,c,this.blockPosition(c),i)}}drawSpawn(e,t){const{ctx:i,cell:s}=this,r=this.corner(e),a=Hn(e,r,s),l=1+2.70158*(t-1)**3+1.70158*(t-1)**2,o=.58+.42*l;i.save(),i.globalAlpha=Math.min(1,.3+t*3),i.beginPath();for(const{dr:c,dc:h}of e.cells)i.rect(r.x+h*s,r.y+c*s,s,s);i.clip(),i.translate(a.x,a.y-(1-l)*s*.26),i.scale(o,o),i.translate(-a.x,-a.y),rr(i,e,r,s),i.restore(),i.save(),i.globalAlpha=1-t*t,i.shadowColor="#FFA917",i.shadowBlur=s*.22,ar(i,e,r,s,"#FFFA99",1-t),i.restore()}drawSlide(e){const{ctx:t,cell:i}=this,{block:s,elapsed:r,samples:a}=e,{r:l,c:o,progress:c,suction:h,horizontal:d,phase:p,i:m}=Ma(e),g=r*1e3;a.at(-1)?.tMs!==g&&a.push({tMs:g,r:l,c:o,phase:p});const M=this.corner({r:l,c:o}),u=Hn(s,M,i),f=Ke[s.color];if(t.save(),e.waypoints.length>1){t.globalAlpha=1-h,t.beginPath();for(let b=0;b<=m;b++){const x=Hn(s,this.corner(e.waypoints[b]),i);t.lineTo(x.x,x.y)}t.lineTo(u.x,u.y),t.shadowColor=f.main,t.shadowBlur=i*.22,Gt(t,f.main+"59",i*.23),t.shadowBlur=0,t.setLineDash([i*.09,i*.18]),Gt(t,f.main,i*.11),Gt(t,"#FFFCDF",i*.05),t.setLineDash([])}const v=.07*Math.sin(c*Math.PI),y=(1+v)*(1-h*.94),S=(1-v*.55)*(1-h*.62);if(h&&e.drain){const{dr:b,dc:x}=e.drain.exitVector;b&&(u.y=M.y+i*(.5+b*Math.max(...s.cells.map(_=>_.dr*b)))),x&&(u.x=M.x+i*(.5+x*Math.max(...s.cells.map(_=>_.dc*x))))}t.globalAlpha=1-h*h,t.translate(u.x,u.y),t.scale(d?y:S,d?S:y),t.translate(-u.x,-u.y),rr(t,s,M,i),t.restore()}drawBoard(){const{ctx:e,state:t,l:i,drag:s,cell:r,time:a}=this,l=a-this.hintStart,o=Math.cos(l*5.2)*.5+.5,c=this.pressed==="tool:melt"?Bl(t):null,h=s||c?void 0:t.hintMove;this.drawTiles();for(const _ of t.gates){const E=h?.gateId===_.id||!s?.outside&&s?.gateId===_.id,R=s?.readyGateId===_.id||c&&"gateId"in c&&c.gateId===_.id;(R||E)&&No(e,i,t,_,R?1.6+o:.45+.5*o)}if(c&&"blockId"in c){const _=t.blocks.find(E=>E.id===c.blockId);ar(e,_,this.blockPosition(_),r,"#FFED6A",1.5+o)}const d=t.blocks.find(_=>_.id===s?.id);if(s&&d){const _=Ke[d.color],E=new Set;for(const R of s.reachable)for(const w of d.cells){const F=R.r+w.dr,D=R.c+w.dc,P=F*t.cols+D;if(E.has(P))continue;E.add(P);const{x:U,y:k}=this.corner({r:F,c:D});ve(e,U+3,k+3,r-6,r-6,r*.12,_.main+"27",_.light+"59")}}for(const _ of this.slides.values())_.block.id!==d?.id&&this.drawSlide(_);if(d){const _=this.blockPosition(d);rr(e,d,_,r),ar(e,d,_,r,Ni,.6)}const p=t.blocks.find(_=>_.id===h?.blockId);if(!h||!p)return;const m=this.blockPosition(p),g=t.hintMove?"#FF9F24":"#FFD83A";ar(e,p,m,r,g,o);const M=t.gates.find(_=>_.id===h.gateId),u=Hn(p,m,r);let f;if(M)f=Ls(i,t,M);else if(t.hintMove){const{targetR:_,targetC:E}=t.hintMove,R=this.corner({r:_,c:E});f=Hn(p,R,r),e.save();for(const{dr:w,dc:F}of p.cells){if(p.cells.some(U=>p.r+U.dr===_+w&&p.c+U.dc===E+F))continue;const D=R.x+F*r,P=R.y+w*r;li(e,D+3,P+3,r-6,r-6,r*.13),Cr(e,"#FFDF517A","#E24928",r*(.098+o*.04)),e.setLineDash([r*.17,r*.12]),e.lineDashOffset=-l*r*.58,Gt(e,"#FFFF82",r*.063),e.setLineDash([])}e.restore()}else return;const v=f.x-u.x,y=f.y-u.y,S=r/(Math.hypot(v,y)||r),b=p.axisLock&&p.cells.length===1?.28:0,x=M?.21:.04;u.x+=(v*x-y*b)*S,u.y+=(y*x+v*b)*S,nu(e,u,f,r,l)}drawTutorial(){const{tutorial:e,ctx:t,l:i,cell:s,state:r}=this,{age:a,step:l,mechanicToast:o,celebrate:c}=e;if(!l&&!o&&!c)return;const h=(1+Math.sin(a*5))/2,d=gd(i,r);if(o||c){const E=o??"YOU GOT IT!",R=c?178:Math.min(i.w-20,446),w=d.x,F=d.y;if(t.save(),t.globalAlpha=Math.min(1,((c?1.4:fd)-a)*4),ve(t,w-R/2,F-17,R,34,17,"#FFF5CE",rs,2),We(t,E,w,F,c?16:13,st,R-20),c)for(const D of[-1,1])Ui(t,w+D*82,F,13),Vs(t,w+D*101,F-8,6+h*6,"#FFA219");return t.restore(),E}const p=this.buttons.find(E=>E.id==="ui:tutorial_skip");if(!p)return;const[m,g]=[["",""],["1 CELL = 1 SHOT · SAME COLOR STACKS!","TAP OR DRAG TO MATCHING GATE"],["NEW BLOCKS FLOW IN!","BLAST FRONT CUBES (±52°)"],["SPIN 360° TO AIM","DRAG HIDDEN COLORS FORWARD!"]][l],{stageRect:M,hero:u}=i;if(t.save(),!this.drag&&!r.hintMove&&l===1){const E=qn(r.level).tutorialHint,R=r.blocks.find(X=>X.id===E.blockId),w=r.gates.find(X=>X.id===E.gateId),F=this.blockPosition(R),D=Hn(R,F,s),P=Ls(i,r,w);t.beginPath(),t.roundRect(i.board.x-i.size/2,i.board.y-i.size/2,i.size,i.size,s*.2);for(const{dr:X,dc:j}of R.cells)t.rect(F.x+j*s,F.y+X*s,s,s);t.fillStyle="rgba(74,44,42,0.22)",t.fill("evenodd"),t.shadowColor="#FFB313",t.shadowBlur=9+8*h,ar(t,R,F,s,"#FFFF8E",h),No(t,i,r,w,.55+h),t.shadowBlur=0;const U=a%2.35,k=Math.max(0,Math.min(1,(U-.8)/1.1)),Y=k*k*(3-2*k),B=Math.min(1,U/.74),J=Lt(Math.max(P.x-s,Math.min(P.x+s,D.x)),P.y);nu(t,Lt(D.x,D.y-s*.22),J,s,a),B<1&&(t.globalAlpha=1-B,Vt(t,D.x,D.y,s*(.14+B*.52),"#FFF6A650",ut,4)),t.globalAlpha=Math.min(1,(2.35-U)*3),jh(t,D.x+(J.x-D.x)*Y-s*.15*Math.sin(Math.PI*Y),D.y+(J.y-D.y+s*.26)*Y,Math.min(1.05,s/65)*(1-.16*Math.sin(B*Math.PI)))}else if(l===2){const E=i.slots[e.slot],R=Uo(i)*(40+h*3);t.shadowColor="#FFAE14",t.shadowBlur=12;const w=i.portrait?R*.77:R;r.cannons[e.slot]&&(yn(t,E.x,E.y-2,R,w,"#FFF27917","#FFE04F",5),yn(t,E.x,E.y-2,R,w,"#FFFFFF00","#FFFDE0",2));const F=Math.min(M.w*.31,M.h*.31),D=M.y+(M.h-i.stageFooter)*.907;t.beginPath(),t.moveTo(u.x-F,D-F*.31),t.quadraticCurveTo(u.x,D+F*.3,u.x+F,D-F*.31),Gt(t,"#FFBC09",5+h*5),Gt(t,"#FFFECA",3);for(const P of[-1,1])Vs(t,u.x+P*F,D-F*.31,9+h*5);t.shadowBlur=0,ve(t,u.x-30,D-13,60,25,13,"#FFEA74","#BF6825",2),We(t,"±52°",u.x,D,14,st)}else if(l===3){const E=Math.min(M.h/240,M.w/280,2.1),R=M.y+(M.h-i.stageFooter)*.79,w=Math.sin(a*3.2);t.shadowColor="#FFA500",t.shadowBlur=10+8*h,Pv(t,u.x,R,E),t.shadowBlur=0,jh(t,u.x+w*55*E,R+E*(9-12*w*w),E*.73)}t.restore();const{x:f,y:v,w:y,h:S}=d,b=f-y/2;t.save(),ve(t,b,v-S/2+3,y,S,S/2,"#9B542B"),ve(t,b,v-S/2,y,S,S/2,nt(t,v-S/2,S,"#FFFDF3","#FFE1A8"),"#C7803C",2),cc(t,b+12,v-S/2+2,y-24,S-4,5);const x=Math.min(40,S-4);ve(t,b+5,v-x/2,42,x,x/2,"#FFE075","#E59A33",1.5),We(t,l+"/3",b+26,v,13.5,st),We(t,m,f-7,v-8,13,st,y-118),We(t,g,f-7,v+8,12,nn,y-118),t.restore();const _=v+(this.pressed===p.id?2:0);return ve(t,p.x-28,_-15,56,30,15,"#A25B32","#7B411F",1.5),We(t,"SKIP",p.x,_,12.5,ut),l+"/3 · "+m+" "+g+" · SKIP"}drawSlotWait(){const{ctx:e,l:t}=this,{step:i,rail:s,portrait:r}=t,a=(this.time-this.waitStart)/Do,{x:l,y:o,w:c,h}=$h(t),d=i*(.025+.025*Math.sin(Math.PI*a));e.save(),e.globalAlpha=Math.min(1,(1-a)*3),li(e,l-d,o-d,c+d*2,h+d*2,i*.27),Gt(e,"#FF962FA8",i*.065),Gt(e,"#FFF4A9",i*.028);const p=r?t.nextRect.y-22-6*a:s.y+i*(.03-.09*a),m=Math.min(17,i*.18),g="WAIT SLOT!";return ve(e,s.x-m*4.6,p-m,m*9.2,m*2,m,"#FFF6C9","#D86D25",2),We(e,g,s.x,p,m,st),e.restore(),g}drawScore(){if(!this.scoreBadge)return;const{ctx:e,l:t,scoreBadge:i}=this,s=this.time-i.time;if(s>=.64)return;const r=t.portrait?Math.min(t.w*.185,76):104,a=Math.min(t.stageRect.x+t.stageW-r/2-5,t.hero.x+91*t.toyScale+r*.35),l=t.hero.y+t.toyScale*((t.portrait?8:36)-58*s),o=r*(.4+Math.exp(-s*26)*.05);e.save(),e.globalAlpha=Math.min(1,(.64-s)*4),ve(e,a-r/2,l-o/2,r,o,o/2,"#FFF6C9","#D86D25",2),We(e,"+"+i.points,a,l,o*.58,st,r*.83),e.restore()}update(e,t,i){const{l:s}=this,r=this.state;this.state=e,this.time+=t,this.waitColor&&!Ol(e,this.waitColor)&&(this.waitStart=-1/0),this.winRevealTimer=Math.min(sr,this.winRevealTimer+t),this.stage.update(e,t,i,s.stageRect,s.stageFooter,this.time),this.vfx.update(t),this.frost&&this.time-this.frost.time>.24&&(this.frost=void 0);let a=0;for(const[c,h]of this.slides){const{drain:d,slideSec:p}=h,m=h.elapsed;h.elapsed+=t,d&&m<p&&h.elapsed>=p&&(this.pour(d),a++),h.elapsed>=p+(d?.suctionSec??0)&&(h.completed=!0,this.slides.delete(c))}e.cannons.forEach((c,h)=>{const d=c?.lastTargetVoxelId?this.stage.projectById(c.lastTargetVoxelId,s.stageRect):s.hero,p=this.barrels[h];p.angle=Ev(p.angle,this.aim(h,d),t,24),p.kick*=Math.exp(-t*19),p.mergePulse=Math.max(0,p.mergePulse-t/bv)});for(const c of i)this.effect(c,r),c.type==="sand_drain"&&!c.slideSec&&(this.pour(c),a++);const l=[];for(const[c,h]of this.spawns){if(h.elapsed===null){if([...this.slides.values()].some(d=>Hv(d,h.event)))continue;h.elapsed=0;continue}if(!(t<=0)){if(h.elapsed===0){const d=e.blocks.find(m=>m.id===c),p=Hn(d,this.corner(d),this.cell);this.vfx.emitBlockSpawn(p.x,p.y,h.event.color),l.push(h.event)}h.elapsed+=t,h.elapsed>=oa&&this.spawns.delete(c)}}const o=e.status==="won"&&this.winRevealTimer<sr;return this.buttons=Io(s,e,this.selectedChapter,o,this.justCompletedAll,this.rulesOpen,!!this.tutorial.step),{pours:a,spawns:l}}pour(e){const t=Ls(this.l,this.state,this.state.gates.find(i=>i.id===e.gateId));for(const i of e.cells){const{x:s,y:r}=this.corner(i);this.vfx.emitSandStream(s+this.cell/2,r+this.cell/2,t.x,t.y,e.color,30)}}render(e,t){const{ctx:i,l:s,state:r}=this,a=this.selecting||r.status==="lost"||r.status==="won"&&this.winRevealTimer>=sr,l=this.drawScene();this.stage.draw(i,r,s.stageRect),i.save(),i.beginPath(),i.rect(0,s.hud,s.w,s.h-s.hud),i.clip(),this.vfx.render(i),i.restore(),Bv(i,s.nextRect,r.spawnQueue),zv(i,s,r,l),r.needsRotate&&!this.tutorial.step&&this.time-this.waitStart>=Do&&this.drawTurnHint(),this.drawScore();const o=this.rulesOpen||this.selecting||r.status!=="playing"?Io(s,{...r,status:"playing"},0):this.buttons;Lv(i,s,r,o,this.pressed,e,t);const c=this.rulesOpen?Dv(i,s,this.buttons,this.pressed):this.selecting?Iv(i,s,r,this.buttons,this.selectedChapter,this.records,this.pressed):a?Uv(i,s,r,this.buttons,this.records,this.pressed,this.justCompletedAll):this.time-this.waitStart<Do?this.drawSlotWait():this.drawTutorial()??this.playLabel;this.canvas.ariaLabel!==c&&(this.canvas.ariaLabel=c)}drawScene(){const{ctx:e,l:t,state:i}=this;e.drawImage(this.staticCache,0,0,t.w,t.h);const s=i.cannons.filter(l=>l?.state==="waiting"&&!i.exposedColorCounts[l.color]).length>=3?.55+.45*Math.sin(this.time*7):0;Rv(e,t,this.time);const r=i.cannons.slice();for(const l of this.slides.values()){if(!l.drain||l.drain.merged)continue;const o=l.drain.slotIndex,c=r[o];if(c?.state!=="charging"||this.barrels[o].mergePulse)continue;const h=(l.elapsed-l.slideSec)/((c.chargeDuration??.32)-l.slideSec);r[o]=h<0?null:{...c,chargeProgress:Math.min(1,h)}}tu(e,t,{...i,cannons:r},this.time),this.drawBoard();const a=i.cannons.filter(Boolean).length>=3;return t.slots.forEach((l,o)=>{const c=r[o];if(!c){if(s){const g=t.step/100,M=l.y+g*7;yn(e,l.x,M,(41+s*3)*g,(25+s*3)*g,"#FF87512B","#F14B38",g*(3+2*s)),yn(e,l.x,M,39*g,23*g,"#FF744D","#FFF3AC",2*g),We(e,"1 SLOT!",l.x,M,13*g,ut,g*65,"#9E3925")}return}const{angle:h,kick:d,mergePulse:p}=this.barrels[o],m=c.state==="charging"?1-.72*Math.max(0,1-c.chargeProgress*2)**3:1;mu(e,l.x,l.y,Uo(t)*m,h,c.color,{chargeProgress:c.chargeProgress,recoil:d,ammo:c.ammo,state:c.state,crowded:a,pulseTime:this.time,mergePulse:p})}),s}}const Sd={currentLevel:1,highestUnlockedLevel:1,bestScore:0,totalStars:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,seenFlags:"",levelRecordsJson:"{}"};function La(n,e=!1){const t={};let i;try{i=JSON.parse(n)}catch{return t}if(!i||typeof i!="object"||!e&&Array.isArray(i))return t;for(const{level:s}of Ns){const r=Array.isArray(i)?i.includes(s)?{stars:1,bestScore:0}:null:i[s];if(!r||typeof r!="object")continue;const{stars:a,bestScore:l,bestMoves:o}=r;typeof a!="number"||!Number.isInteger(a)||a<1||a>3||typeof l!="number"||!Number.isSafeInteger(l)||l<0||(t[s]=typeof o=="number"&&Number.isSafeInteger(o)&&o>0?{stars:a,bestScore:l,bestMoves:o}:{stars:a,bestScore:l})}return t}function xd(n){const e=Object.values(n);return{levelRecordsJson:JSON.stringify(n),totalStars:e.reduce((t,i)=>t+i.stars,0),bestScore:Math.max(0,...e.map(t=>t.bestScore))}}const Bt=new Vd({gameId:"001-alchemy-cannon-jam",schemaVersion:1,defaults:Sd,normalize(n){return n.currentLevel=qn(n.currentLevel).level,n.highestUnlockedLevel=Math.max(n.currentLevel,qn(n.highestUnlockedLevel).level),n.bestScore=Math.max(0,Math.trunc(n.bestScore)),n.totalStars=Math.max(0,Math.min(Ns.length*3,Math.trunc(n.totalStars))),n.levelRecordsJson=JSON.stringify(La(n.levelRecordsJson)),n},legacyMigrate(n){const e=La(n("juicy-critter-jam:completed")??"{}",!0),t=n("juicy-critter-jam:tutorial_v5_done")==="1"||n("juicy-critter-jam:tutorial_v4_done")==="1",i=Math.max(0,...Object.keys(e).map(Number));if(!i&&!t)return null;const s=qn(i+1).level;return{...xd(e),currentLevel:s,highestUnlockedLevel:s,tutorialCompleted:t}}}),Vv=performance.now(),xn=document.getElementById("game-canvas"),vt=new jd,Un=new Kd;let zi=Sd.hapticsEnabled;const Hi=()=>navigator.userActivation?.hasBeenActive??!0;function dc(n){zi=n,Hi()&&Un.setEnabled(n)}let Pt,Ge,we;const as=new Set;let br=!1,ui=!1,Fr=!1;const At={step:0,age:0,slot:0,mechanicToast:null,celebrate:!1};function yd(n){br=!1,as.clear();for(const e of n.split(","))e&&as.add(e)}function iu(n){we.records=La(n.levelRecordsJson),ui=n.tutorialCompleted,Fr=!1,yd(n.seenFlags),vt.setUserMuted(!n.soundEnabled),dc(n.hapticsEnabled)}function Wv(){const{step:n,mechanicToast:e}=At;return{active:!!n,step:n,stepId:["done","load","front_fire","rotate_3d"][n],completed:ui,skipped:Fr,mechanicToast:e}}function Oi(n){At.step=n,At.age=0,At.celebrate=!1,At.mechanicToast=null}function bd(){if(Oi(Ge.level===1&&!ui?1:0),Ge.level===1)return;const{blocks:n,gates:e}=Ge,t=(a,l)=>{as.has(a)||(as.add(a),br=!0,At.mechanicToast=l)},i=n.find(a=>a.hasKey),s=n.some(a=>a.iceCount>0),r=new Set(e.map(a=>a.color));n.some(a=>a.axisLock!==null)||r.size===6&&r.has("purple")?t("rail","SLIDE ALONG ARROWS! ALL 6 COLORS ACTIVE!"):s&&!(i&&Ge.exposedColorCounts[i.color]&&Pt.findDrainPath(i.id))?t("ice","CLEAR BLOCKS TO THAW ICE COUNTDOWN!"):i||e.some(a=>a.locked)?t("key","SLIDE KEY BLOCK OUT TO UNLOCK GATE!"):r.has("purple")?t("purple","GRAPE FOX! MATCH PURPLE TO ITS GATE!"):r.has("cocoa")&&t("cocoa","COCOA BEAR! CHECK EXPOSED 3D COLORS FIRST!")}function fc(n){At.step&&(Oi(0),Fr=n,ui=!0,At.celebrate=!n,Ge.status!=="won"&&Bt.patch({tutorialCompleted:!0}))}function Xv(n,e){if(At.age+=e,(At.age+1e-9>=fd||Ge.moves||Ge.meltsUsed)&&(At.mechanicToast=null),At.age>=1.4&&(At.celebrate=!1),!!At.step){if(Ge.status==="won")return fc(!1);for(const t of n)t.type==="sand_drain"&&(At.step===1?(At.slot=t.slotIndex,Oi(2)):At.step===2&&Oi(3));At.step===2&&At.age>=1.8&&Oi(3)}}const Ed=[];let Oo=0,Pl=null;const si={dragAttempts:0,dragSuccesses:0,dragMissteps:0,undoCount:0,totalActions:0};function qv(){const n=[...Ed].sort((s,r)=>s-r),e=n.length,t=n.reduce((s,r)=>s+r,0),i=s=>{if(!e)return 0;const r=(e-1)*s,a=Math.floor(r);return n[a]+(n[Math.ceil(r)]-n[a])*(r-a)};return{...si,firstRewardSec:Pl,sampleCount:e,p50FrameMs:i(.5),p95FrameMs:i(.95),fpsEstimate:t?1e3*e/t:0,webglActive:we.isWebGLActive(),audioUnlocked:vt.isUnlocked(),hapticsEnabled:zi,muted:vt.isMuted()}}function Yv(n,e,{pours:t,spawns:i}){if(!n.length&&!e&&!t&&!i.length)return;const s=[];for(const d of i)s.push("spawn"),vt.playBlockSpawn(d.ammo);let r=Ge.combo,a=0,l=!1,o=!1,c=!1,h=!1;for(const d of n)switch(Pl===null&&(d.type==="sand_drain"||d.type==="voxel_shatter")&&(Pl=(performance.now()-Vv)/1e3),d.type){case"block_moved":case"sand_drain":d.type==="sand_drain"&&(o=!0,d.merged&&(s.push("merge"),vt.playCannonMerge(d.ammo))),d.slideSec>0&&(s.push("slide"),vt.playSlide());break;case"cannon_charged":c=!0;break;case"cannon_fire":r=d.combo,s.push(r>=4?"combo":"hit"),vt.playCannonShot(r);break;case"voxel_shatter":vt.playVoxelShatter(r);break;case"ice_melt":a++;break;case"gate_unlock":l=!0;break;case"slot_jam_warn":h=!0;break;case"level_won":{s.push("win"),vt.playWin(Ge.levelTag==="boss");const p=we.records[d.level];we.records[d.level]={stars:Math.max(p?.stars??0,Ge.starsEarned),bestScore:Math.max(p?.bestScore??0,d.score),bestMoves:Math.min(p?.bestMoves??Ge.moves,Ge.moves)},we.justCompletedAll=!p&&Object.keys(we.records).length===Ge.maxLevels,queueMicrotask(()=>{const m=Bt.get(),g=xd(we.records);Bt.patch({...g,bestScore:Math.max(m.bestScore,g.bestScore),highestUnlockedLevel:Math.max(m.highestUnlockedLevel,d.level+1),tutorialCompleted:ui,seenFlags:[...as].join(",")})});break}case"level_lost":s.push("fail"),vt.playLose();break}for(let d=0;d<t;d++)s.push("charge"),vt.playSandPour(.18);a&&(s.push("ice_melt"),vt.playIceMelt(a)),l&&(s.push("unlock"),vt.playKeyUnlock(o?.08:0)),Ge.status==="playing"&&(h?(s.push("warn"),vt.playSlotWarn()):c&&vt.playCannonReady()),e&&s.push("tap"),Hi()&&Un.triggerBatch(s)}let gt,Pa=!1,En=0;function di(){const n=gt?.pointer;gt?.turn&&Ge.status==="playing"&&Pt.rotateTurntableBy(0),gt=void 0,we.drag=void 0,we.pressed="",n!==void 0&&xn.hasPointerCapture(n)&&xn.releasePointerCapture(n)}function Da(n=0,e=!1,t=!1,i=!1){const s=Pt.drainEvents(),r=s.filter(l=>l.type!=="block_moved"||!s.some(o=>o.type==="sand_drain"&&o.blockId===l.blockId));if(i)for(const l of r)l.type!=="block_moved"&&l.type!=="sand_drain"||(l.path=l.path.slice(-1),l.slideSec=0);Ge=Pt.getState(),e&&(we.reset(Ge),t?At.step&&Ge.remainingVoxels===Ge.totalVoxels&&Ge.cannons.every(l=>!l)&&Oi(1):bd()),(e||Ge.status!=="playing"||we.selecting)&&(En=0),Ge.status!=="playing"&&(we.drag||gt?.turn)&&di(),Xv(r,n);const a=we.update(Ge,n,r);Yv(r,t,a)}function Fi(n=!1){Da(0,n),we.render(vt.isMuted(),zi)}function Li(n){di(),Pa=!1,ts=void 0,Un.resetCombo();const e=qn(n).level;Pt.reset(e),Fi(!0),Bt.patch({currentLevel:e,highestUnlockedLevel:Math.max(Bt.get().highestUnlockedLevel,e),seenFlags:[...as].join(",")}),br=!1}function su(n){const e=Bt.get();if(!Bt.patch(n))return;const t=Bt.get();vt.setUserMuted(!t.soundEnabled),dc(t.hapticsEnabled),t.seenFlags!==e.seenFlags&&yd(t.seenFlags),t.levelRecordsJson!==e.levelRecordsJson&&(we.records=La(t.levelRecordsJson)),t.tutorialCompleted!==ui&&(ui=t.tutorialCompleted,Fr=!1,Ge.level===1&&Oi(ui||Ge.moves?0:1)),t.currentLevel!==Ge.level?Li(t.currentLevel):Fi()}function _r(n){we.rulesOpen!==n&&(di(),we.rulesOpen=n,ts=void 0,Fi())}function es(n){if(si.totalActions++,Hi()&&n!=="ui:haptics"&&n!=="ui:autorotate"&&(n.startsWith("ui:")||n.startsWith("level:")||n.startsWith("chapter:"))&&Un.trigger("tap"),n==="ui:rules")return _r(!0);if(n==="ui:close_rules"||n==="ui:rules_x")return _r(!1);if(n==="ui:replay_tutorial")return ui=Fr=!1,Bt.patch({tutorialCompleted:!1}),Li(1);if(n.startsWith("level:"))return Li(Number(n.slice(6)));if(n==="ui:next")return Li(Ge.level===Ge.maxLevels?1:Ge.level+1);if(n==="ui:retry")return Li(Ge.level);if(n==="ui:tutorial_skip")fc(!0);else if(n==="ui:skip")we.skipReveal();else{if(n==="ui:levels"||n==="ui:close"||n.startsWith("chapter:"))return we.selectedChapter=n==="ui:close"?0:n==="ui:levels"?Ge.chapter:Number(n.slice(8)),ts=void 0,Fi();if(n==="ui:mute")Bt.patch({soundEnabled:!vt.toggleMute()});else if(n==="ui:haptics")dc(!zi),Bt.patch({hapticsEnabled:zi});else if(n==="ui:fast")Pa=!0;else{const e=Pt.applyAction(n);if((n.startsWith("slide:")||n.startsWith("drain:"))&&(si.dragAttempts++,e.accepted?si.dragSuccesses++:si.dragMissteps++),!e.accepted){if(n.startsWith("tap_block:")){const t=Ge.blocks.find(i=>i.id===n.slice(10));t&&Pt.findDrainPath(t.id)&&Ad(t)}return}return br&&(Bt.patch({seenFlags:[...as].join(",")}),br=!1),n.startsWith("tool:")&&vt.playToolUse(),n==="ui:autorotate"&&(En=0),n==="tool:hint"&&we.pulseHint(),n==="tool:undo"&&(si.undoCount++,Pa=!1),Da(0,n==="tool:undo",!0,n.startsWith("slide:")||n.startsWith("drain:"))}}Da()}function Ad(n){Ol(Ge,n.color)&&(we.waitForSlot(n.color),Hi()&&Un.trigger("warn"))}function Zv(n,e,t){return n<0||e<0||n>t.width||e>t.height}function pc(n){const e=xn.getBoundingClientRect(),t=n.clientX-e.left,i=n.clientY-e.top;return{x:t,y:i,outside:Zv(t,i,e)}}function Td(n,e){const t=we.stageRect;return Ge.status==="playing"&&!we.selecting&&!we.rulesOpen&&n>=t.x&&e>=t.y&&n<t.x+t.w&&e<t.y+t.h}function wd(n,e,t,i){if(!n.turn)return;const s=(e-n.x)*.011;s&&(Pt.rotateTurntableBy(s),n.turn.radians+=s,At.step===2&&Oi(3),At.step===3&&Math.abs(n.turn.radians)>=.175&&fc(!1)),t!==n.y&&we.adjustPitch((t-n.y)*.8/we.stageRect.h);const r=Math.max(1,i-n.turn.timeMs);if(e===n.x&&t===n.y){const a=Math.max(0,r-Math.min(210,n.turn.interval));n.turn.speed*=r>280?0:Math.exp(-a/40)}else n.turn.speed+=(s*1e3/r-n.turn.speed)*(1-Math.exp(-r/40)),n.turn.interval=r;n.turn.timeMs=i,n.x=e,n.y=t}function Qv(n){if(gt?.turn)Ge.autoRotateResumeIn<=n&&Pt.rotateTurntableBy(0);else if(En){const t=En*Math.exp(-5.5*n);Pt.setTurntableAngle(Pt.getTurntableAngle()+(En-t)/5.5),En=Math.abs(t)<.01?0:t}}function Kv(n){if(gt||!n.isPrimary||n.button!==0)return;Hi()&&Un.setEnabled(zi),vt.unlock();const{x:e,y:t}=pc(n),i=we.controlAt(e,t);if(!i&&we.rulesOpen){we.outsideRules(e,t)&&es("ui:close_rules");return}if(!i&&we.selecting){we.outsideModal(e,t)&&es("ui:close");return}const s=i?void 0:we.blockAt(e,t),r=!i&&!s&&Td(e,t);if(!(i&&!we.enabled(i.id))&&!(!i&&!r&&(!s||s.draining))){if(s?.iceCount){we.knock(s),vt.playIceBlocked(),Hi()&&Un.trigger("warn");return}if(xn.setPointerCapture(n.pointerId),gt={x:e,y:t,pointer:n.pointerId,block:s,button:i?.id,moved:!1,anchor:{r:s?.r??0,c:s?.c??0}},i&&(we.pressed=i.id),r&&(En=0,Pt.rotateTurntableBy(0),gt.turn={timeMs:n.timeStamp,speed:0,interval:0,radians:0}),s){const a=Pt.getReachablePositions(s.id);we.drag={id:s.id,r:s.r,c:s.c,reachable:a,gateId:Pt.findDrainPath(s.id)?.gateId}}}}function Rd(n,{x:e,y:t,outside:i}){const s=we.drag;if(!n.block||!s)return;const{block:r,anchor:a}=n;if(s.outside=i,i){n.moved=!0,s.readyGateId=void 0,s.r=a.r=r.r,s.c=a.c=r.c;return}const l=e-n.x,o=t-n.y,c=Math.hypot(l,o);if(!n.moved&&c<10)return;n.moved=!0;const h=r.c+l/we.cell,d=r.r+o/we.cell,p=(f,v)=>s.reachable.some(y=>y.r===f&&y.c===v);for(s.readyGateId=void 0,c<10&&(a.r=r.r,a.c=r.c),s.r=a.r,s.c=a.c;;){const f=d-a.r,v=h-a.c,y=f!==0&&p(a.r+Math.sign(f),a.c),S=v!==0&&p(a.r,a.c+Math.sign(v));if(!y&&!S)break;const b=S&&(!y||Math.abs(v)>=Math.abs(f)),x=b?v:f,_=b?"c":"r";if(Math.abs(x)<=.5){s[_]=a[_]+x;break}a[_]+=Math.sign(x),s[_]=a[_]}const m=Pt.findMatchingGateAt(r,a.r,a.c);if(s.blocked=!1,!m)return;const g=a.r!==r.r||a.c!==r.c,M={left:-l,right:l,top:-o,bottom:o}[m.side],u=m.side==="top"||m.side==="bottom"?h-a.c:d-a.r;(g||M>=10&&Math.abs(u)<=.6)&&(Er(Ge,r.color)>=0?s.readyGateId=m.id:s.blocked=!0)}function Dl(){si.totalActions++,si.dragAttempts++,si.dragMissteps++}function $v(n){const e=pc(n),{x:t,y:i}=e;if(gt?.pointer===n.pointerId)gt.button?we.pressed=we.controlAt(t,i)?.id===gt.button?gt.button:"":gt.turn?wd(gt,t,i,n.timeStamp):Rd(gt,e);else if(!gt&&n.pointerType==="mouse"){const s=we.blockAt(t,i),r=we.controlAt(t,i);xn.style.cursor=r?we.enabled(r.id)?"pointer":"default":s?.iceCount?"pointer":s||Td(t,i)?"grab":"default"}}function Jv(n){if(gt?.pointer!==n.pointerId)return;Hi()&&Un.setEnabled(zi);const e=pc(n);if(gt.turn){wd(gt,e.x,e.y,n.timeStamp);const h=gt.turn.speed;En=Math.abs(h)<.05?0:Math.max(-8,Math.min(8,h)),di();return}if(e.outside){gt.block&&Dl(),di();return}Rd(gt,e);const{button:t,block:i,anchor:s,moved:r}=gt,a=we.drag?.readyGateId,l=we.drag?.blocked,{x:o,y:c}=e;di(),t?we.controlAt(o,c)?.id===t&&we.enabled(t)&&es(t):i&&(l&&Ad(i),r?a&&i.r===s.r&&i.c===s.c?es("drain:"+i.id+":"+a+":drag"):i.r!==s.r||i.c!==s.c?es("slide:"+i.id+":"+s.r+":"+s.c):Dl():es("tap_block:"+i.id))}function Il(){di(),En=0,vt.setAutoMuted(!0),Hi()&&Un.setAutoSuspended(!0)}function la(){document.hidden||!document.hasFocus()?Il():(vt.setAutoMuted(!1),Un.setAutoSuspended(!1))}let ts;function Cd(n){const e=ts===void 0?0:n-ts;e>0&&!document.hidden&&(Ed[Oo]=e,Oo=(Oo+1)%120);const t=Math.min(Math.max(e/1e3,0),.05);if(ts=n,!document.hidden&&!we.rulesOpen){if(!we.selecting&&Ge.status==="playing"){Qv(t);const i=Pa&&!we.sliding&&!Ge.blocks.length&&!gt?.turn&&!Ge.autoRotateResumeIn;Pt.tick(i?t*2:t)}Da(we.selecting?0:t),we.render(vt.isMuted(),zi)}requestAnimationFrame(Cd)}async function jv(){await Bt.init();const n=Bt.get();Pt=new Tf(n.currentLevel,Ns.length),Ge=Pt.getState(),we=new Gv(xn,Ge,At),iu(n),bd(),xn.addEventListener("pointerdown",Kv),xn.addEventListener("pointermove",$v),xn.addEventListener("pointerup",Jv);for(const e of["pointercancel","lostpointercapture"])xn.addEventListener(e,t=>{gt?.pointer===t.pointerId&&(gt.moved&&Dl(),di())});xn.addEventListener("contextmenu",e=>e.preventDefault()),window.addEventListener("keydown",e=>{e.key==="Escape"&&(we.rulesOpen?_r(!1):we.selecting&&es("ui:close"))}),window.addEventListener("pagehide",Il),window.addEventListener("blur",Il),window.addEventListener("focus",la),window.addEventListener("pageshow",la),document.addEventListener("visibilitychange",()=>{ts=void 0,la()}),window.addEventListener("resize",()=>{di(),En=0,we.resize(),Fi()}),la(),Fi(),Rf(Pt,we,xn,Li,{save:{get:()=>Bt.get(),meta:()=>Bt.meta(),flush:()=>Bt.flush(),jumpToLevel:Li,patch:su,reset:()=>{Bt.reset(),iu(Bt.get()),Li(1)}},getHapticsLog:()=>Un.getLog(),getAudioLog:()=>vt.getAudioLog(),getTelemetry:qv,getTutorialState:Wv,openRulesModal:()=>_r(!0),closeRulesModal:()=>_r(!1),setHapticsEnabled:e=>su({hapticsEnabled:e}),setTurntableAngle:(e,t)=>{En=0,Pt.setTurntableAngle(e,t),Fi()},setAutoRotate:e=>{En=0,Pt.setAutoRotate(e),Fi()}}),requestAnimationFrame(Cd)}jv();
