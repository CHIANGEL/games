var Wh=Object.defineProperty;var Xh=(i,e,t)=>e in i?Wh(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var D=(i,e,t)=>Xh(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Yh(){let i;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(i=t.data,typeof i?.getItem=="function"&&typeof i.setItem=="function")},getItem:e=>i.getItem(e),setItem:(e,t)=>i.setItem(e,t)}}function qh(){return{name:"local",getItem:i=>window.localStorage.getItem(i),setItem:(i,e)=>window.localStorage.setItem(i,e)}}function Kh(){const i=new Map;return{name:"memory",getItem:e=>i.get(e)??null,setItem:(e,t)=>{i.set(e,t)}}}const dl=9e5,$h=new TextEncoder;function Zh(i){if(typeof i!="string"||i.length<3||i.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${i}:save`}function fl(i){return i.length<dl&&$h.encode(i).byteLength<dl}function Li(i){return i!==null&&typeof i=="object"&&!Array.isArray(i)}function pl(i){return typeof i=="boolean"||typeof i=="string"||Number.isFinite(i)}async function Jh(i,e,t){if(!i.init)return!0;let n;try{return await Promise.race([i.init(e),new Promise(s=>{n=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(n)}}class Qh{constructor(e){D(this,"options");D(this,"key");D(this,"platforms",[Yh()]);D(this,"local",qh());D(this,"memory",Kh());D(this,"targets",[]);D(this,"initialization");D(this,"hydrated",!1);D(this,"timer");D(this,"data");D(this,"serialized");D(this,"persisted");D(this,"onExit",()=>this.flush());D(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=Zh(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!Li(e.defaults)||!Object.values(e.defaults).every(pl))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},n=JSON.stringify(t);if(!fl(n))throw new RangeError("Save must be smaller than 900 KB");return n}merge(e,t){const n={...e};if(Li(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&pl(r)&&(n[s]=r)}return n}normalize(e,t){const n=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(n)):n}restore(e,t){if(!fl(e))throw new RangeError("Oversized save");let n;try{n=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!Li(n)||!Li(n.data)){if(t&&(!Li(n)||n.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=n.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=n.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!Li(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await Jh(e,this.key,this.options.initTimeoutMs??3500))continue;const n=e.getItem(this.key);if(n!==null){const{data:s,migrated:r}=this.restore(n,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?n:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),n=this.encode(t);return n===this.serialized?!1:(this.serialized=n,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const jh={tap:[10],charge:[12,24,14],hit:[15],combo:[18,22,26],evolve:[20,28,34],win:[25,45,55],fail:[40,30,40]},eu={tap:150,charge:115,hit:110,combo:180,evolve:60,fail:60,win:60},Bs={tap:1,charge:2,hit:1,combo:3,evolve:4,fail:5,win:5},kr=40;function tu(i){return i.reduce((e,t)=>e+t,0)}function nu(i){switch(i.type){case"gate_tick":return"charge";case"gate_flipped":return"combo";case"gate_passed":return i.isPositive?"combo":"hit";case"barrel_hit":case"barrel_destroyed":case"voxel_destroyed":return"hit";case"weapon_evolved":return"evolve";case"boss_phase_started":return"combo";case"boss_defeated":case"endless_wave_cleared":return"win";case"wall_impact":case"player_lost":return"fail"}}class iu{constructor(){D(this,"enabled",!0);D(this,"autoSuppressed",!1);D(this,"log",[]);D(this,"nextAllowed",{});D(this,"busyUntilMs",-1/0);D(this,"vibrating",!1);D(this,"pending",[]);D(this,"timer")}setEnabled(e){this.enabled=e,e||this.cancel()}setAutoSuppressed(e){this.autoSuppressed=e,e&&this.cancel()}isEnabled(){return this.enabled}getLog(){return this.log.slice()}clearLog(){this.cancelPending(),this.log.length=0}cancelPending(){clearTimeout(this.timer),this.timer=void 0,this.pending.length=0}cancel(){if(this.cancelPending(),!(!this.vibrating||this.busyUntilMs<=performance.now())){this.vibrating=!1;try{typeof navigator<"u"&&navigator.vibrate?.(0)}catch{}}}trigger(e,t=jh[e]){if(!this.enabled||this.autoSuppressed)return;const n=performance.now();if(!(n<(this.nextAllowed[e]??0))){if(this.pending.length||n<this.busyUntilMs+kr){if(Bs[e]<Bs.evolve||this.pending.some(s=>s.kind===e))return;this.pending.push({kind:e,pattern:t.slice()}),this.pending.length===1&&this.flushPending();return}this.emit(e,t,n)}}flushPending(){if(this.timer=void 0,!this.pending.length)return;const e=performance.now();if(e<this.busyUntilMs+kr){const s=Math.ceil(this.busyUntilMs+kr+4-e);this.timer=setTimeout(()=>this.flushPending(),s);return}const{kind:t,pattern:n}=this.pending.shift();this.emit(t,n,e),this.flushPending()}emit(e,t,n){if(typeof document<"u"&&(document.hidden||!document.hasFocus()))return;this.nextAllowed[e]=n+eu[e];let s=!1;try{s=typeof navigator<"u"&&typeof navigator.vibrate=="function",s&&navigator.vibrate(t)}catch{s=!1}this.vibrating=s,this.busyUntilMs=performance.now()+tu(t),this.log.push({timeMs:Math.round(n),kind:e,pattern:t.slice(),supported:s}),this.log.length>120&&this.log.shift()}handleEvents(e){if(!this.enabled||this.autoSuppressed)return;let t;for(const n of e){const s=nu(n);s&&(!t||Bs[s]>Bs[t])&&(t=s)}t&&this.trigger(t)}}const Er=4,ii=-3.35,ys=3.35,bn=1.08,zs=15.5,Hr=2.6,su=140,Ca=32,ml=.14,Mi={1:{tier:1,id:"soda_blaster",label:"SODA BLASTER",shortLabel:"LV.1",fireRate:6.4,boltsPerVolley:1,damagePerBolt:1.05,spreadAngle:0,boltSpeed:42,pierce:1,hitWidth:.34},2:{tier:2,id:"triple_spread",label:"TRIPLE SPREAD",shortLabel:"LV.2",fireRate:6.6,boltsPerVolley:3,damagePerBolt:.72,spreadAngle:.068,boltSpeed:44,pierce:1,hitWidth:.34},3:{tier:3,id:"rotary_minigun",label:"MINIGUN",shortLabel:"LV.3",fireRate:13.5,boltsPerVolley:2,damagePerBolt:.58,spreadAngle:.025,boltSpeed:48,pierce:1,hitWidth:.36},4:{tier:4,id:"rainbow_laser",label:"LASER CANNON",shortLabel:"LV.4",fireRate:10.5,boltsPerVolley:1,damagePerBolt:2.35,spreadAngle:0,boltSpeed:64,pierce:3,hitWidth:.56}},La={weapon_tier_2:"TRIPLE SHOT",weapon_tier_3:"MINIGUN",weapon_tier_4:"LASER",weapon_upgrade:"UPGRADE GUN",drones_3:"+3 DRONES",power_10:"+10 POWER"};function Vr(i,e){const t=Math.max(0,Math.floor((i-1)/4));return Math.min(8,t+e)}function ru(i){return 1+(Math.max(1,i)-1)*.085}const Si=40,Oc={1:"Citrus Skyway",2:"Sunset Foundry",3:"Tangerine Reactor",4:"Berry Overdrive"},Pa=16,au=400,Bc=.68,gl=[1,1.018,.989,1.025,.981,1.009,.975],ou={1:{hz:340,gain:.105,gapMs:58},2:{hz:290,gain:.105,gapMs:52},3:{hz:220,gain:.102,gapMs:34},4:{hz:520,gain:.085,gapMs:48}},ks=[293.66,329.63,369.99,392,440,493.88,523.25,587.33],lu=2**(-3/12);function Hs(i,e,t){const n=i<=t?i:3+(i-3)%(t-2);return n!==e?n:n===t?3:n+1}function cu(i){const e=i.createDynamicsCompressor();e.threshold.value=-14,e.knee.value=8,e.ratio.value=12,e.attack.value=.002,e.release.value=.12;const t=i.createWaveShaper(),n=new Float32Array(2049);for(let l=0;l<n.length;l++)n[l]=Math.tanh(2*l/(n.length-1)-1);t.curve=n,t.oversample="none";const s=i.createGain();s.gain.value=Bc,e.connect(t),t.connect(s),s.connect(i.destination);const r=i.createBuffer(1,Math.ceil(i.sampleRate*.2),i.sampleRate),a=r.getChannelData(0);for(let l=0;l<a.length;l++)a[l]=Math.random()*2-1;const o=Array.from({length:Pa},()=>new hu(i,e,r));return{ctx:i,masterGain:s,voices:o}}class hu{constructor(e,t,n){D(this,"output");D(this,"sources",new Set);D(this,"start",0);D(this,"releaseUntil",0);D(this,"gain",0);D(this,"hz",0);D(this,"endsAt",0);D(this,"priority",0);this.ctx=e,this.noise=n,this.output=e.createGain(),this.output.connect(t)}begin(e,t,n,s,r){if(this.endsAt>e){if(e>=this.releaseUntil){this.releaseUntil=e+.004;const a=this.output.gain;a.setValueAtTime(1,e),a.linearRampToValueAtTime(0,this.releaseUntil),a.setValueAtTime(1,this.releaseUntil+1/this.ctx.sampleRate)}for(const a of this.sources)a.stop(this.releaseUntil)}this.start=Math.max(e+r,this.releaseUntil),this.endsAt=this.start,this.hz=t,this.gain=n,this.priority=s}silence(e){for(const t of this.sources)t.stop(e);this.sources.clear(),this.output.gain.cancelScheduledValues(e),this.output.gain.setValueAtTime(1,e),this.endsAt=this.releaseUntil=0}layer(e,t,n={}){const{ctx:s,noise:r,sources:a}=this,{hz:o=this.hz,to:l,delay:c=0,attack:h=.003,level:d=1}=n,u=this.start+c,g=u+t,_=s.createGain();let M,m;if(e==="noise"){const y=s.createBufferSource(),R=s.createBiquadFilter();R.type="bandpass",y.buffer=r,y.connect(R),R.connect(_),M=y,m=R.frequency}else{const y=s.createOscillator();y.type=e,y.connect(_),M=y,m=y.frequency}m.setValueAtTime(o,u),l&&m.exponentialRampToValueAtTime(l,u+t*.65);const f=this.gain*d;_.gain.setValueAtTime(0,u),_.gain.linearRampToValueAtTime(f,u+h),_.gain.exponentialRampToValueAtTime(f*.01,g-.002),_.gain.linearRampToValueAtTime(0,g),_.connect(this.output),this.endsAt=Math.max(this.endsAt,g),a.add(M),M.onended=()=>a.delete(M),M.start(u),M.stop(g)}chime(e,t,n){this.layer("sine",n,{hz:e,delay:t}),this.layer("sine",n*.6,{hz:e*2.01,delay:t,level:.23})}horn(e,t,n){this.layer("triangle",n,{hz:e,delay:t,attack:.011}),this.layer("sine",n*.8,{hz:e*1.98,to:e*2,delay:t,level:.34})}}class uu{constructor(){D(this,"mixer");D(this,"gestureReceived",!1);D(this,"userMuted",!1);D(this,"autoMuted",!1);D(this,"muteEpoch",0);D(this,"log",[]);D(this,"logCursor",0);D(this,"peakConcurrentVoices",0);D(this,"shotIndex",0);D(this,"lastShotMs",-1/0);D(this,"lastDroneMs",-1/0);D(this,"gateTickStreak",0);D(this,"lastGateTickAtMs",-1/0);D(this,"barrelStreak",0);D(this,"lastBarrelMs",-1/0);D(this,"voxelBreakStreak",0);D(this,"lastVoxelBreakAtMs",-1/0);D(this,"lastGateStep",0);D(this,"lastWallStep",0);D(this,"lastBossStep",0);D(this,"lastBreakHz",0)}resetStreaks(){this.peakConcurrentVoices=0,this.gateTickStreak=this.voxelBreakStreak=this.barrelStreak=0,this.lastGateTickAtMs=this.lastVoxelBreakAtMs=this.lastBarrelMs=-1/0,this.lastShotMs=this.lastDroneMs=-1/0}getPoolStats(){const e=this.mixer?.ctx.currentTime??0;return{activeVoices:this.mixer?.voices.filter(n=>n.endsAt>e).length??0,peakConcurrentVoices:this.peakConcurrentVoices,maxVoices:Pa}}unlock(){if(this.gestureReceived=!0,!(this.isMuted()||typeof window>"u"))try{if(!this.mixer||this.mixer.ctx.state==="closed"){const t=window.AudioContext??window.webkitAudioContext;if(!t)return;this.mixer=cu(new t)}const{ctx:e}=this.mixer;if(e.state!=="running"){const t=++this.muteEpoch;setTimeout(()=>{this.muteEpoch!==t||this.isMuted()||!this.mixer||this.mixer.ctx!==e||e.state!=="running"&&e.resume().then(()=>{this.isMuted()&&e.state==="running"&&e.suspend().catch(()=>{})}).catch(()=>{})},0)}}catch{}}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.autoMuted||this.syncMute())}isUserMuted(){return this.userMuted}isMuted(){return this.userMuted||this.autoMuted}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.userMuted||this.syncMute())}syncMute(){if(!this.mixer||this.mixer.ctx.state==="closed"){this.gestureReceived&&!this.isMuted()&&this.unlock();return}const{ctx:e,masterGain:t,voices:n}=this.mixer,s=e.currentTime,r=this.isMuted(),a=t.gain;a.cancelScheduledValues(s),a.setValueAtTime(a.value,s),a.linearRampToValueAtTime(r?0:Bc,s+.005);const o=++this.muteEpoch;if(r){for(const l of n)l.silence(s);e.suspend().then(()=>{this.isMuted()&&(a.cancelScheduledValues(e.currentTime),a.value=0)}).catch(()=>{})}else setTimeout(()=>{this.muteEpoch!==o||this.isMuted()||!this.mixer||this.mixer.ctx!==e||e.resume().then(()=>{this.isMuted()&&e.state==="running"&&e.suspend().catch(()=>{})}).catch(()=>{})},0)}getAudioLog(){return this.log.slice(this.logCursor).concat(this.log.slice(0,this.logCursor))}cue(e,t,n,s=1,r,a=0){if(this.isMuted()||!this.mixer||this.mixer.ctx.state==="closed")return;const{ctx:o,voices:l}=this.mixer,c=o.currentTime;let h=0,d=0;for(let _=0;_<l.length;_++)l[_].endsAt<=c?h=_:(d++,l[h].endsAt>c&&l[_].priority<l[h].priority&&(h=_));const u=l[h];l.splice(h,1),l.push(u),u.begin(c,t,n,s,a);const g=Math.min(d+1,Pa);return this.peakConcurrentVoices=Math.max(this.peakConcurrentVoices,g),this.log[this.logCursor]={timeMs:Math.round(performance.now()),sound:e,freqHz:t,combo:r,gain:n,muted:!1,voices:g},this.logCursor=(this.logCursor+1)%au,u}playWeaponShot(e,t=!1){const n=performance.now(),s=ou[e];if(t?n-this.lastDroneMs<78:n-this.lastShotMs<s.gapMs)return;const r=gl[this.shotIndex],a=s.gain*(t?.5:1),o=this.cue(Mi[e].id,s.hz*r,a,0,void 0,t?.012:0);if(!o)return;t?this.lastDroneMs=n:this.lastShotMs=n,this.shotIndex=(this.shotIndex+1)%gl.length;const l=.8+2.5*(r-1);switch(e){case 1:o.layer("sine",.055,{to:560*r}),o.layer("triangle",.035,{hz:o.hz*2,to:1120*r,level:.22*l});break;case 2:o.layer("triangle",.065,{to:480*r}),o.layer("triangle",.05,{delay:.009,hz:o.hz*1.03,to:495*r,level:.52}),o.layer("triangle",.045,{delay:.018,hz:o.hz*.97,to:465*r,level:.42}),o.layer("noise",.058,{hz:2100,to:3700,level:.44*l});break;case 3:o.layer("triangle",.04,{to:380*r,attack:.0015}),o.layer("sine",.012,{hz:1540*r,to:820,attack:.001,level:.21*l});break;case 4:o.layer("sine",.11,{to:590*r,attack:.009}),o.layer("triangle",.105,{hz:780*r,to:889*r,attack:.012,level:.5*l});break}}playGateTick(e,t,n=0){const s=performance.now(),r=s-this.lastGateTickAtMs;if(r<26)return;const a=r>950?1:this.gateTickStreak+1,o=Math.max(e,a),l=Hs(o,this.lastGateStep,t?13:11),c=(t?380:250)*2**((l-1)/12),h=this.cue("gate_tick",c,.13,1,o,n);h&&(this.gateTickStreak=o,this.lastGateStep=l,this.lastGateTickAtMs=s,t?(h.chime(c,0,.135),h.layer("sine",.072,{hz:c*3,delay:.008,level:.1})):(h.layer("triangle",.075,{to:c*1.38,attack:.0015}),h.layer("sine",.04,{hz:c*3,to:c*4.14,level:.18})))}playGateFlip(){const e=[523.25,659.25,783.99,1046.5],t=this.cue("gate_flip",e[0],.16,2);t&&(e.forEach((n,s)=>t.chime(n,s*.044,.19)),t.layer("sine",.28,{hz:2093,to:2110,delay:.14,level:.24}))}playGatePass(e){if(!e){const n=this.cue("gate_pass_negative",210,.19);n?.layer("sine",.23,{to:115,attack:.012}),n?.layer("triangle",.15,{hz:420,to:230,level:.26});return}const t=this.cue("gate_pass_positive",392,.13);t&&(t.layer("noise",.18,{hz:380,to:3800,attack:.05,level:.8}),[392,493.88,587.33].forEach((n,s)=>{t.layer("sine",.25,{hz:n,to:n*1.12,delay:s*.012,attack:.015})}))}playBarrelHit(e=0){const t=performance.now(),n=t-this.lastBarrelMs;if(n<36)return;const s=n>650?1:Hs(this.barrelStreak+1,this.barrelStreak,12),r=190*2**((s-1)/12),a=this.cue("barrel_hit",r,.16,1,s,e);a&&(this.barrelStreak=s,this.lastBarrelMs=t,a.layer("triangle",.105,{to:r*.56,attack:.002}),a.layer("sine",.115,{hz:r*4.41,to:r*4.2,attack:.001,level:.34}),a.layer("sine",.042,{hz:r*7.2,attack:.001,level:.15}))}playWeaponEvolve(e){const t=329.63*2**((e-1)/6),n=this.cue("weapon_evolve",t,.17,2);n&&([1,1.25,1.5,2].forEach((s,r)=>n.horn(t*s,r*.066,r===3?.31:.14)),n.chime(t*3,.216,.24))}playVoxelBreak(e,t,n=0){const s=performance.now(),r=s-this.lastVoxelBreakAtMs;if(r<32)return;const a=r>750?0:this.voxelBreakStreak,o=t?this.lastBossStep:this.lastWallStep,l=t?lu:1;let c=Hs(a+1,o,ks.length);Math.round(ks[c-1]*l)===this.lastBreakHz&&(c=Hs(c+1,o,ks.length));const h=ks[c-1]*l,d=this.cue(t?"boss_voxel_break":"voxel_break",h,t?.14:.12,1,c,n);d&&(this.voxelBreakStreak=c,this.lastBreakHz=Math.round(h),t?this.lastBossStep=c:this.lastWallStep=c,this.lastVoxelBreakAtMs=s,t&&d.layer("sine",.085,{hz:155,to:68,level:.58}),d.layer("noise",.03,{hz:t?2750:2050,to:1100,attack:.001,level:.95}),d.layer("sine",.13,{delay:.004,attack:.002}),d.layer("sine",.055,{hz:h*2,delay:.008,level:.27}))}playWallImpact(){const e=this.cue("wall_impact",130,.22);e?.layer("sine",.21,{to:70}),e?.layer("noise",.085,{hz:1600,to:360,level:.95})}playBossPhase(){const e=this.cue("boss_phase",392,.17,2);e&&[392,493.88,587.33].forEach((t,n)=>e.horn(t,n*.105,.24))}playWin(){const e=this.cue("win",523.25,.17,2);e&&([523.25,783.99,659.25,880,1046.5].forEach((t,n)=>{e.horn(t,n*.09,n===4?.45:.19)}),[1318.51,1567.98,2093].forEach((t,n)=>e.chime(t,.43+n*.055,.27)))}playFail(){const e=this.cue("fail",392,.135,2);e&&[392,329.63,261.63].forEach((t,n)=>{e.layer("sine",.28,{hz:t,to:t*.98,delay:n*.105,attack:.015})})}playUiTap(){this.cue("ui_tap",640,.1)?.layer("sine",.03)}playPop(e=1){this.playGateTick(e,!0)}handleEvents(e,t){if(!e.length)return;const n=e[0];if(n.type==="shot_fired"&&!n.fromDrone&&n.z===0&&this.resetStreaks(),this.isMuted()||!this.mixer)return;let s=0,r=!1,a=!1,o=!1,l=!1,c=!1;for(const h of e)switch(h.type){case"shot_fired":if(h.fromDrone&&l)break;this.playWeaponShot(h.tier,h.fromDrone),h.fromDrone&&(l=!0);break;case"gate_tick":r||this.playGateTick(1,h.isPositive,s++*.008),r=!0;break;case"gate_flipped":this.playGateFlip();break;case"gate_passed":this.playGatePass(h.isPositive);break;case"barrel_hit":case"barrel_destroyed":a||this.playBarrelHit(s++*.008),a=!0;break;case"weapon_evolved":this.playWeaponEvolve(h.tier);break;case"voxel_hit":break;case"voxel_destroyed":o||this.playVoxelBreak(t,h.isBoss,s++*.008),o=!0;break;case"wall_impact":this.playWallImpact();break;case"boss_phase_started":this.playBossPhase();break;case"boss_defeated":case"endless_wave_cleared":c||this.playWin(),c=!0;break;case"player_lost":this.playFail();break}}}function Pt(i,e,t,n=0,s=2.2){const r=(a,o)=>({side:a,op:o==="×2"?"mul":o==="÷2"?"div":"add",value:typeof o=="number"?o:2,shotsPerIncrement:o==="×2"?12:s});return{z:i,kind:"pair",splitX:n,panels:[r("left",e),r("right",t)]}}function st(i,e,t,n,s=3){return{...Pt(i,e,t,n,s),dynamicSplit:!0,splitPushPerDmg:.18/s}}function Xt(i,e,t){return{...i,moveAmp:e,moveSpeed:t}}function Fe(i,e,t,n,s,r){return Xt(st(i,e,t,n,s),1.3,r)}function re(i,e,t,n){return{z:i,x:e,hp:t,reward:n}}const du={z:31,kind:"single",panels:[{side:"single",op:"add",value:-2,shotsPerIncrement:1.5,minX:-3.3,maxX:-.4}]};function fu(i){return{...re(50,i>=0?-1.8:1.8,7,"weapon_tier_2"),rollSpeed:2.5}}function Dt(i,e,t,n,s,r,a=0){return{z:i,pattern:e,cols:t,rows:n,depth:s,voxelHp:r,centerX:a}}function Ge(i,e,t,n){return{name:i,z:e,voxelHp:t,advanceSpeed:n}}function jt(i,e,t,n,s){const r=n==="left",a=Pt(i,r?e:t,r?t:e,r?-.65:.65,s);return a.panels[r?1:0].shotsPerIncrement=s*6,a}function De(i,e,t,n=3){return Dt(i,"armored",15,n===4?5:6,n,t,e==="left"?.16:-.16)}function We(i,e,t,n,s,r,a,o,l,c=!1){const h=c?(i-1)%4+1:Math.ceil(i/10),d=c?"normal":i%10===0?"boss":i%5===4?"hard":i%5===0?"relief":"normal",u=i<=4?"mini_bot":i<=10?"soda_bot":i<=20?"mega_bot":i<=30?"titan_bot":"emperor_bot";return{level:i,name:e,subtitle:t,chapter:h,chapterName:Oc[h],tag:d,startPower:s,startWeapon:1,runSpeed:n,trackLength:l.z,gates:r,barrels:a,walls:o,boss:{...l,preset:u}}}const ss=[We(1,"First Fizz","Flip red, blast gold, sweep the bot!",10.5,10,[{z:20,kind:"pair",splitX:.4,panels:[{side:"left",op:"add",value:-3,shotsPerIncrement:1.5,maxValue:10},{side:"right",op:"add",value:2,shotsPerIncrement:8,maxValue:5}]}],[re(38,1.6,9,"weapon_tier_2")],[Dt(55,"rainbow",11,4,2,.5)],Ge("Pop Jr.",78,2.2,1.55)),We(2,"Cherry Fork","Take blue, then swing left for gold.",7.9,8,[Pt(22,-6,4,.45,3),Pt(62,5,-7,.65,14)],[re(42,-2.2,10,"weapon_tier_2")],[Dt(82,"striped",13,4,2,.6)],Ge("Cherry Chomper",106,2.15,1.8)),We(3,"Gold Rush","Grab Triple Shot, then flip the left gate!",8.1,6,[{z:46,kind:"single",panels:[{side:"single",op:"add",value:-6,shotsPerIncrement:5.25,minX:-3.45,maxX:-.55}]}],[re(22,2.1,17,"weapon_tier_2")],[De(70,"right",.75,2)],Ge("Pith Pilot",96,1.3,1.75)),We(4,"Lemon Lock","Finish gold early to charge red.",8.4,7,[jt(35,-7,2,"right",2.1),Pt(74,-11,4,1.2,6)],[re(21,-2.35,29,"weapon_tier_2"),re(56,2.5,23,"drones_3")],[De(95,"left",1.55)],Ge("Zest Spinner",118,3.7,2.65)),We(5,"Rainbow Rush","Shoot blue to widen your lane!",8.4,9,[st(24,6,-5,-1.1,2),Pt(63,-6,6,.45,4)],[re(45,-1.8,9,"weapon_tier_2"),re(82,1.9,15,"drones_3")],[Dt(103,"rainbow",16,6,3,.55)],Ge("Soda Sentinel",129,.95,1.6)),We(6,"Sunset Squeeze","Push right, then grab the Minigun.",8.9,7,[st(22,-8,3,1.25,2.3),st(56,5,-10,-1,5)],[re(42,2.3,45,"weapon_tier_3")],[Dt(79,"checker",15,6,3,1.05)],Ge("Mandarin Max",105,2.55,2.35)),We(7,"Double Seal","Drill through two layers of defenses.",9,8,[st(40,-9,4,.65),st(81,-12,6,1.1,6)],[re(20,-2.2,11,"weapon_tier_2"),re(75,2.45,25,"weapon_upgrade")],[De(60,"left",.75,2),Dt(102,"striped",16,6,3,1.3)],Ge("Seal Breaker",126,2.8,2.5)),We(8,"Tangerine Tangle","Switch lanes for the golden cans.",9.4,7,[st(22,3,-8,-1.35,2.1),st(50,-11,4,.9,4)],[re(42,-2.35,55,"weapon_tier_3"),re(71,2.4,30,"power_10")],[De(93,"left",1.75)],Ge("Orange Crush",117,4.55,2.72)),We(9,"Can Relay","Stack both upgrades before the armor.",9.5,7,[st(39,4,-9,-.9,3),st(93,-10,5,1.3,6)],[re(20,2.35,21,"weapon_upgrade"),re(57,-2.4,20,"weapon_upgrade"),re(86,2.5,32,"drones_3")],[De(75,"right",1.05),De(114,"left",2.15)],Ge("Tin Twister",139,4,2.8)),We(10,"Citrus Citadel","Keep a firing lane through the furnace.",9.8,8,[st(20,-8,4,1.35,2),jt(58,-10,3,"right",4),Pt(99,-14,5,.45,8)],[re(40,-2.2,48,"weapon_tier_3"),re(92,2.35,38,"power_10")],[De(77,"right",1.65),De(119,"left",2.3,4)],Ge("Citrus Crusher",144,5.95,2.9)),We(11,"Double Dose","Charge the multiplier to triple power.",9.5,7,[Pt(21,3,-7,-.4),Pt(62,"÷2","×2",.75,6)],[re(41,-2.3,18,"weapon_tier_3")],[De(85,"left",2.1)],Ge("Mega Mix",111,4.5,2.1)),We(12,"Swing Shift","Follow the moving divider.",9.7,8,[Xt(Pt(23,-8,4),1.4,1.9),Fe(67,"×2","÷2",-.55,5,2.1)],[re(44,2.45,16,"weapon_tier_2"),re(86,-2.55,30,"drones_3")],[Dt(106,"striped",16,6,3,1.4)],Ge("Swing King",131,2.7,1.9)),We(13,"Early Bird","Take the big plus before multiplying.",9.8,5,[st(23,"×2",8,1,2),Fe(66,"÷2","×2",.4,6,2.25)],[re(46,-2.45,18,"weapon_tier_3")],[De(88,"left",2.4,4)],Ge("Brass Beak",114,4.1,2.35)),We(14,"Half and Half","Shoot division signs to turn them blue.",10.2,7,[Pt(22,"÷2",-10,.55,2.5),Fe(62,5,-12,-.7,5,2.45),Xt(Pt(102,"×2","÷2",-.9,7),1.2,2.7)],[re(42,2.3,49,"weapon_tier_3"),re(95,-2.45,46,"power_10")],[Dt(81,"striped",13,6,3,1.1,.9),De(123,"right",3.4,4)],Ge("Split Sprite",148,7.55,2.85)),We(15,"Furnace Party","Recruit drones, then triple the squad.",9.6,9,[Fe(43,-8,6,.7,3,2),Pt(85,"÷2","×2",1.1,6)],[re(22,-1.9,9,"drones_3"),re(64,2.15,18,"weapon_tier_3")],[Dt(106,"rainbow",16,6,3,1.2)],Ge("Molten Marvin",133,3.2,1.9)),We(16,"Hammer Time","Break the first shield before doubling.",10.1,8,[st(22,5,-9,-1.2,2),Xt(Pt(63,"÷2",4,0,5),1.35,2.3),Fe(108,"×2","÷2",-.45,8,2.6)],[re(44,-2.35,17,"weapon_tier_3"),re(99,2.45,39,"drones_3")],[Dt(84,"checker",16,6,3,1.25),De(131,"right",3.8)],Ge("Forge Hammer",157,6.5,2.35)),We(17,"Twin Rivets","Take the Minigun across the divider.",10.3,8,[jt(43,-7,3,"right",2.7),Fe(87,"×2","÷2",-.75,8,2.55)],[re(22,-2.3,25,"weapon_tier_3"),re(22,2.3,19,"drones_3")],[De(66,"left",1.15),De(109,"right",2.45)],Ge("Rivet Rex",135,4.15,2.2)),We(18,"Skyline Shuffle","Bank power before the last squeeze.",10.6,9,[Fe(44,4,-9,-.5,4,2.4),st(88,"÷2","×2",1.25,6.5),Xt(Pt(132,-14,5,.2,9),1.4,2.65)],[re(22,2.3,14,"weapon_tier_2"),re(66,-2.35,31,"power_10"),re(124,2.45,54,"weapon_upgrade")],[Dt(109,"striped",15,5,4,2.1),De(155,"left",3.7,4)],Ge("Highrise Hero",181,7.1,2.4)),We(19,"Overpressure","Flip red before the pressure spikes.",10.8,8,[Pt(22,4,"÷2",-.9,2),Xt(jt(65,-11,3,"right",6),1.1,2.65),Fe(114,"×2","÷2",-.75,7,2.8)],[re(43,-2.4,52,"weapon_tier_3"),re(106,2.55,68,"power_10"),re(136,-2.45,76,"drones_3")],[De(86,"left",2.8),De(159,"right",5.1,4)],Ge("Pressure Prince",186,11.5,2.65)),We(20,"Iron Works","Break both gates before the furnace.",10.9,8,[Fe(23,-9,4,.7,2.5,2.4),st(69,"÷2",-12,-1.2,7),Fe(139,"÷2","×2",.5,10,2.8)],[re(46,-2.45,59,"weapon_tier_3"),re(91,2.4,48,"drones_3"),re(130,-2.55,74,"power_10")],[De(112,"right",2.65,4),De(162,"left",4.7,4)],Ge("Foundry Enforcer",188,10.3,2.6)),We(21,"Prism Punch","Claim the laser to pierce thick armor.",10.3,8,[st(22,-8,5,1,2.4),Fe(87,"÷2","×2",.4,7,2.6)],[re(44,-2.4,17,"weapon_tier_4")],[De(66,"right",2.25,4),Dt(111,"rainbow",15,5,4,2.8)],Ge("Prism Puncher",138,5.25,2.05)),We(22,"Circuit Fork","Choose the beam over bonus power.",10.5,8,[Fe(45,5,-12,-.8,3.5,2.8),st(91,"÷2","×2",1.1,7)],[re(23,-2.3,25,"power_10"),re(23,2.3,25,"weapon_tier_4"),re(69,-2.4,35,"drones_3")],[De(114,"left",3.6,4)],Ge("Copper Coil",139,5.45,2.15)),We(23,"Flux Ladder","Stack two bonuses before the swing.",10.7,7,[jt(45,-8,2,"left",3.6),Fe(70,-13,5,1,7,2.65),Xt(Pt(116,"×2","÷2",-.5,8),1.5,2.9)],[re(23,2.5,13,"weapon_tier_2"),re(94,-2.45,113,"weapon_tier_4")],[De(139,"right",4.1,4)],Ge("Flux Capacitor",163,7.4,2.15)),We(24,"Beam Splitter","Leave the drones and lock onto gold.",11,7,[Fe(23,4,-11,-1,2.7,2.95),jt(69,-9,3,"left",6),Fe(113,"÷2","×2",.75,10,3.1)],[re(46,-2.5,41,"drones_3"),re(46,2.5,42,"weapon_tier_4"),re(104,-2.5,72,"power_10")],[De(90,"right",3.25,4),De(134,"left",5.25,4)],Ge("Beam Bandit",158,8.3,2.42)),We(25,"Spectrum Sprint","Paint the whole bridge with laser fire!",10,10,[st(43,-6,7,.6,3),Fe(83,"×2","÷2",-.45,6,2.35)],[re(22,1.9,10,"weapon_tier_4"),re(65,-2,23,"power_10")],[Dt(103,"rainbow",15,5,4,1),Dt(122,"checker",16,6,3,1.5)],Ge("Sparkler",149,3.6,1.85)),We(26,"Polarity Shift","Flip division, then double on the right.",10.7,8,[Fe(23,"÷2",-11,-.6,3,2.8),Fe(70,-11,4,1.1,6,2.9),st(115,"÷2","×2",1.2,8)],[re(46,2.4,48,"weapon_tier_3"),re(106,-2.5,62,"weapon_upgrade")],[De(92,"left",2.3),De(139,"right",4.3,4)],Ge("Magnetron",165,6.25,2.15)),We(27,"Flash Furnace","Pierce the right side to reach gold.",10.9,7,[Xt(jt(46,-9,3,"right",4),1.1,2.7),Fe(112,"×2","÷2",-1,9,3)],[re(22,-2.45,20,"weapon_tier_4"),re(89,2.4,41,"power_10"),re(89,-2.4,82,"drones_3")],[De(68,"right",2.1,4),De(135,"left",4.4,4)],Ge("Sunspot",161,7.5,2.4)),We(28,"Cascade","Build power before the double cascade.",11,5,[st(24,8,"×2",-1,2.2),Fe(71,"÷2","×2",.8,8,2.9),Fe(119,"×2","÷2",-.8,12,3.2)],[re(47,2.45,47,"weapon_tier_3"),re(110,-2.5,75,"weapon_tier_4")],[Dt(94,"checker",15,5,4,3.1),De(141,"right",6,4)],Ge("Chain Charger",166,9.3,2.25)),We(29,"Critical Mass","Buy the beam before the final split.",11.3,8,[Fe(46,-14,4,1,5,3),Xt(jt(92,-13,3,"left",6),1.6,3.15),Fe(142,"÷2","×2",1,12,3.35)],[re(24,-2.5,18,"weapon_tier_3"),re(68,2.45,49,"power_10"),re(132,-2.5,125,"weapon_upgrade"),re(132,2.5,71,"drones_3")],[De(115,"right",3.3,4),De(165,"left",6.5,4)],Ge("Meltdown",190,7.2,2.25)),We(30,"Reactor Core","Weave through both shields with the beam.",11.4,9,[Fe(24,-10,4,.8,2.7,2.95),st(71,"×2","÷2",-1.3,6.5),Fe(141,"÷2","×2",.5,11,3.3)],[re(47,-2.45,23,"weapon_tier_3"),re(94,2.4,58,"drones_3"),re(132,-2.55,218,"weapon_tier_4"),re(164,2.55,112,"power_10")],[De(115,"right",3.8,4),De(187,"left",7,4)],Ge("Reactor Goliath",212,15.9,2.42)),We(31,"Violet Vault","Turn division blue, then target the cannons.",11,8,[Fe(24,"÷2",-12,-.7,3,3),Fe(71,5,-13,-1.2,6,3.25),st(119,"÷2","×2",1.35,10)],[re(47,2.45,53,"weapon_tier_4"),re(109,-2.45,64,"power_10")],[De(94,"right",2.9,4),De(143,"left",5,4)],Ge("Crown Guard",168,8.55,2.4)),We(32,"Cross Current","Cross from the left breach to the right.",11.2,7,[Xt(jt(46,-8,3,"right",2.45),1.2,3.2),Fe(93,"×2","÷2",-1.1,9,3.4)],[re(24,-2.5,24,"weapon_tier_4"),re(24,2.5,32,"power_10"),re(70,-2.25,46,"drones_3")],[De(116,"left",3.25,4),De(137,"right",3.6,4)],Ge("Current King",161,5.8,2.13)),We(33,"Royal Mint","Stack two flips before cashing in.",11.4,8,[Fe(24,-11,"÷2",.7,3.2,3.1),Xt(jt(71,-12,2,"left",6),1.45,3.4),Fe(141,"÷2","×2",1,12,3.5)],[re(47,-2.5,42,"weapon_tier_3"),re(94,2.45,60,"weapon_upgrade"),re(133,-2.5,85,"drones_3")],[De(117,"right",3,4),De(164,"left",5.7,4)],Ge("Coin Collector",189,7.6,2.23)),We(34,"Violet Vise","Rescue both dividers from red.",11.6,8,[Fe(47,"÷2",-14,-1,6,3.45),Fe(94,-15,"÷2",1.2,10,3.6),Xt(Pt(141,"×2","÷2",-.7,12),1.6,3.7)],[re(24,2.5,18,"weapon_tier_3"),re(70,-2.45,50,"power_10"),re(131,2.55,91,"weapon_upgrade")],[De(117,"left",3.6,4),De(163,"right",6.6,4)],Ge("Half Crown",187,7.55,2.22)),We(35,"Berry Bonanza","Turn the rainbow into a fireworks show!",10.6,10,[st(23,7,-8,-1,2),Fe(93,"÷2","×2",.5,8,3)],[re(46,-2.05,15,"weapon_tier_4"),re(69,2.15,27,"drones_3")],[Dt(116,"rainbow",15,5,4,1.4),De(139,"right",2.4)],Ge("Berry Burst",167,3.4,1.8)),We(36,"Cobalt Climb","Build the squad, then break the left seal.",11.4,6,[st(24,"×2",8,1.3,2.2),Fe(72,"÷2",-15,-1.1,7,3.4),Fe(120,"÷2","×2",1.1,11,3.6)],[re(48,-2.5,50,"weapon_tier_4"),re(95,2.5,61,"power_10")],[De(143,"left",5.4,4),De(164,"right",6,4)],Ge("Cobalt Knight",189,8.55,2.28)),We(37,"Counterspin","Take gold between opposing swings.",11.5,8,[Fe(24,5,-12,-1,2.8,3.2),Fe(70,-14,"÷2",1,7,3.5),Fe(119,"×2","÷2",-1.15,10,3.75),st(164,-16,5,1.2,15)],[re(47,2.55,23,"weapon_tier_3"),re(110,-2.55,88,"weapon_upgrade"),re(142,2.45,99,"power_10")],[De(94,"right",2.8,4),De(187,"left",6.4,4)],Ge("Reverse Regent",211,7.45,2.28)),We(38,"Gilded Trap","Ignore the decoy, charge both multipliers.",11.7,8,[jt(48,-9,3,"left",2.8),Fe(96,"÷2","×2",1.2,9,3.6),Fe(144,"×2","÷2",-1.25,14,3.8)],[re(24,-2.5,33,"drones_3"),re(24,2.5,23,"weapon_tier_4"),re(88,-2.5,29,"power_10")],[De(71,"right",1.75,4),De(120,"left",4.3,4),De(168,"right",7.1,4)],Ge("Golden Gambit",192,13.2,2.35)),We(39,"Eclipse Engine","Claim the laser before the last swing.",11.9,8,[Fe(25,"÷2",-13,-1.1,3,3.5),Xt(jt(73,-14,2,"right",6.7),1.6,3.8),Fe(121,-16,"÷2",1.1,11,3.75),Fe(169,"×2","÷2",-1.2,14,3.9)],[re(49,2.5,23,"weapon_tier_3"),re(97,-2.55,65,"power_10"),re(160,2.55,133,"weapon_upgrade"),re(160,-2.55,82,"drones_3")],[De(145,"left",4.25,4),De(192,"right",7.2,4)],Ge("Eclipse Emperor",215,11.5,2.12)),We(40,"Throne of the Sun","Breach both wings and sweep the crown!",12,9,[Fe(25,-12,"÷2",1,3.4,3.4),Xt(jt(74,-13,3,"left",7),1.5,3.6),Fe(123,"÷2","×2",1.25,10,3.8),Fe(195,-18,"÷2",-1.25,15,4)],[re(50,-2.55,24,"weapon_tier_3"),re(99,2.55,73,"power_10"),re(148,-2.55,670,"weapon_tier_4"),re(186,2.55,139,"drones_3")],[De(171,"right",5.5,4),De(219,"left",8,4)],Ge("Solar Sovereign",244,13.3,1.74))];function _l(i,e){const t=Math.max(1,Math.floor(i)||1);let n=(e^Math.imul(t,2654435761))>>>0;const s=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),r=s()<.5?-1:1,a=r*(2+s()*.5),o=Math.min(4,2+Math.floor(t/4)),l=Math.log2(t),c=r<0?st(22,4,-8,-1):st(22,-8,4,1),h=t<=4?4:"×2",d=r<0?st(87,"÷2",h,.8,6):st(87,h,"÷2",-.8,6),u=["rainbow","striped","checker","armored"],g=Ge("Blitz Bot "+t,155+Math.floor(s()*6),2.7+l*.65,1.9+l*.08);return We(t,"Endless Blitz "+t,"Ride the next wave!",Math.min(13,9+.45*l),8,[c,Xt(d,.6+s(),1.8+s())],[re(44,-a,15+l,t<=8?"weapon_tier_2":"weapon_tier_3"),re(65,a,24+l,"drones_3"),re(108,-a,38+2*l,t<=8?"power_10":"weapon_upgrade")],[Dt(130,u[Math.floor(s()*u.length)],16,6+Math.floor(s()*3),o,1.1+.25*l)],g,!0)}const ti={B:0,Y:1,R:2,S:3,V:4,O:5,K:6,C:7},pu={mini_bot:{size:.48,rows:[[".....R.....",1],[".....K.....",1],["...YYYYY...",2],["..YKCKCKY..",2],["..YRYYYRY..",2],["..YKYYYKY..",1],[".Y.YKKKY.Y.",2],[".B..BBB..B.",1],["YKRROYORRKY",2],["..RSYCYSR..",3],["...KSSSK...",1],["...B...B...",1],["..BYY.YYB..",2]]},soda_bot:{size:.48,rows:[[".K.........K.",1],["KKK..OOO..KKK",1],["RRR.YYYYY.RRR",2],["RRY.KCKCK.YRR",2],["RYR.YKKKY.RYR",2],["YRR..YYY..RRY",1],["KKKBBKKKBBKKK",1],[".K.BBYYYBB.K.",1],["BB.BRYCYRB.BB",3],["YY.BBYYYBB.YY",2],["....BKKKB....",1],["....BK.KB....",1],["...RRY.YRR...",2],["...KKK.KKK...",1]]},mega_bot:{size:.46,rows:[["...Y.......Y...",1],["...OO..V..OO...",1],["....OVVVVVO....",2],[".....VKKKV.....",1],["..V.KCCKCCK.V..",2],[".VVV.BKKKB.VVV.",1],["VVVVV.BBB.VVVVV",2],["SVVSVVYYYVVSVVS",2],["BBBKBBYCYBBKBBB",3],[".KK.BBBYBBB.KK.",1],["VVB..KVVVK..BVV",1],["YVB.SVKKKVS.BVY",2],["KKK.VK...KV.KKK",1],["...VVS...SVV...",2],["..VVV.....VVV..",2],["..KKK.....KKK..",2]]},titan_bot:{size:.47,rows:[[".......Y.......",2],["....Y.YYY.Y....",1],["....YYYOYYY....",1],["....OYRYRYO....",1],[".Y...BBBBB...Y.",2],["YKY.KCCKCCK.YKY",3],["KCK..OKKKO..KCK",3],["YKY...YYY...YKY",2],["KOKBBKKKKKBBKOK",1],["BBBBOYYKYYOBBBB",2],[".K.BYCYKYCYB.K.",3],["YOYBOYYKYYOBYOY",2],["RKR.BBKKKBB.RKR",2],["KKK.BYYYYYB.KKK",1],["....BK...KB....",1],["...BOY...YOB...",2],["..BSSB...BSSB..",2],["..KKKK...KKKK..",2]]},emperor_bot:{size:.42,rows:[["........Y........",1],["....Y..YYY..Y....",1],["....OY.YOY.YO....",1],["....YYYYRYYYY....",2],[".....OVYYYVO.....",1],[".....BKKKKKB.....",2],[".YY..KSSKSSK..YY.",1],["YVVY..VKKKV..YVVY",2],["VKKV...YYY...VKKV",2],["KRRKBVVVYVVVBKRRK",3],["VKKVBVYYVYYVBVKKV",1],[".BB.BCVVCVVCB.BB.",3],[".KK.BVYYVYYVB.KK.",1],["YYV..BBVVVBB..VYY",2],["BVB..KYOOOYK..BVB",1],["KKK.BBK...KBB.KKK",1],["....BYB...BYB....",2],["...BVVB...BVVB...",2],["..BYOYB...BYOYB..",3],["..KKKKK...KKKKK..",2]]}};function zc(i,e){const{id:t,kind:n,name:s,centerX:r,z:a,voxelSize:o,cols:l,rows:c,layers:h}=i,d=[];let u=0;for(let g=0;g<h;g++){const _=(g-(h-1)/2)*o;for(let M=0;M<c;M++){const m=(M+.5)*o;for(let f=0;f<l;f++){const y=e(f,M,g);if(!y)continue;const{hp:R,colorId:w}=y,T=(f-(l-1)/2)*o;d.push({idx:d.length,gx:f,gy:M,gz:g,localX:T,localY:m,localZ:_,worldX:r+T,worldY:m,worldZ:a+_,hp:R,maxHp:R,colorId:w,alive:!0,hitFlash:0}),u+=R}}}return{id:t,kind:n,name:s,centerX:r,z:a,voxelSize:o,voxels:d,width:l*o,height:c*o,depth:h*o,aliveCount:d.length,totalCount:d.length,remainingHp:u,maxHp:u,passed:!1,hitFlashTimer:0}}function kc(i,e){const{cols:t,rows:n,depth:s,z:r,centerX:a=0,voxelHp:o,pattern:l="rainbow"}=e;return zc({id:i,kind:"wall",name:"Shield Wall",centerX:a,z:r,voxelSize:.48,cols:t,rows:n,layers:s},(c,h,d)=>{let u,g=o;switch(l){case"striped":u=ti["BYRS"[(h+d)%4]];break;case"checker":u=ti["YVRS"[(c+h)%2+2*(d%2)]];break;case"armored":{const _=a<0?t-1-c:c,M=Math.floor(t/3),m=_>=M&&_<t-M;_<M?u=ti["SCYY"[(_+h+d)%4]]:(g*=m?1.9:1.6,u=_===M||_===t-1||h===0||h===n-1?ti.K:m?ti.V:ti.B);break}case"rainbow":u=ti["RYSVOB"[(Math.floor((c+h%2)/2)+2*h+d)%6]];break}return{colorId:u,hp:g}})}function Hc(i,e){const{rows:t,size:n}=pu[e.preset];return zc({id:i,kind:"boss",name:e.name,centerX:0,z:e.z,voxelSize:n,cols:t[0][0].length,rows:t.length,layers:3},(s,r,a)=>{const[o,l]=t[t.length-1-r];if(!(o[s]==="."||a===0&&l<3||a===2&&l<2))return{colorId:ti[o[s]],hp:e.voxelHp}})}const xi=(i,e,t)=>Math.max(e,Math.min(t,i)),vl=i=>xi(i,ii,ys),xl=20504;function Ml(i,e){const t="gate-"+e,n=i.splitX??0,s=i.panels.map(r=>({id:t+"-"+r.side,side:r.side,op:r.op,value:r.value,minValue:r.value,maxValue:r.maxValue??(r.op==="mul"?3:i.kind==="single"?8:r.value<0?16:12),shotsPerIncrement:r.op==="mul"?12:r.shotsPerIncrement??2,shotProgress:0,isPositive:r.op!=="div"&&r.value>=0,hitFlashTimer:0,flipAnimTimer:0,minX:r.minX??(r.side==="right"?n:-Er),maxX:r.maxX??(r.side==="left"?n:Er)}));return{id:t,z:i.z,kind:i.kind,panels:s,splitX:n,dynamicSplit:!!i.dynamicSplit,splitPushPerDmg:i.splitPushPerDmg??.055,moveAmp:i.moveAmp??0,moveSpeed:i.moveSpeed??0,movePhase:0,consumed:!1,consumedPanelId:null}}function Sl(i,e){return{id:"barrel-"+e,x:i.x,z:i.z,radius:.6,hp:i.hp,maxHp:i.hp,reward:i.reward,label:La[i.reward],rollSpeed:i.rollSpeed??4,rollAngle:0,destroyed:!1,passed:!1,hitFlashTimer:0}}function yl(i,e){i.splitX=xi(e,-2.35,2.35),i.panels[0].maxX=i.panels[1].minX=i.splitX}function bl(i,e,t){if(!(e<i.panels[0].minX-t||e>i.panels[i.panels.length-1].maxX+t))return i.panels[i.kind==="pair"&&e>i.splitX?1:0]}function Gr(i){const e=[];for(const t of i.gateRows)e.push({z:t.z,row:t});for(const t of i.barrels)e.push({z:t.z,barrel:t});for(const t of[...i.walls,i.boss]){const n=new Map;for(const s of t.voxels){let r=n.get(s.gz);r||(r=[],n.set(s.gz,r),e.push({z:s.worldZ,structure:t,cells:r})),r.push(s)}}return e.sort((t,n)=>t.z-n.z)}class Wr{constructor(e=1,t=!0){D(this,"state");D(this,"def");D(this,"planes",[]);D(this,"flashing",[]);D(this,"bonusDrones",0);D(this,"shotId",0);D(this,"inputX",0);D(this,"gateRetry");D(this,"barrelRetry");D(this,"bossVisitedLeft",!1);D(this,"bossVisitedRight",!1);D(this,"bossOuterLeftHit",!1);D(this,"bossOuterRightHit",!1);D(this,"bossSteeredCount",0);this.loadLevel(e,!t)}getState(){return this.state}startCampaign(e=1){this.loadLevel(e)}startEndless(){this.setup(_l(1,xl),!0,1)}loadLevel(e,t=!0){const n=xi(Math.trunc(e)||1,1,Si);this.setup(ss[n-1],t,0)}resetLevel(e=!0){const t=this.state;this.setup(this.def,e,t.endlessWave)}setup(e,t,n){const s=this.state,r=s?.onboardingSkipped??!1,a=Mi[e.startWeapon];this.def=e,this.inputX=this.bonusDrones=this.shotId=0,this.flashing.length=0,this.gateRetry=void 0,this.barrelRetry=void 0,this.bossVisitedLeft=this.bossVisitedRight=!1,this.bossOuterLeftHit=this.bossOuterRightHit=!1,this.bossSteeredCount=0,this.state={level:e.level,levelName:e.name,maxLevels:Si,chapter:e.chapter,chapterName:e.chapterName,levelTag:e.tag,mode:n?"endless":"campaign",endlessWave:n,status:t?"playing":"title",phase:"corridor",lossReason:"none",missedBarrelHpLeft:null,missedBarrelSide:null,lastPowerLossSource:null,score:0,bestScore:s?.bestScore??0,moves:0,combo:0,maxCombo:0,stars:0,elapsedSec:0,playerX:0,targetX:0,playerZ:0,trackLength:e.trackLength,progress:0,power:e.startPower,drones:Vr(e.startPower,0),weaponTier:a.tier,weaponId:a.id,weaponLabel:a.label,fireCooldown:0,muzzleFlashTimer:0,gateRows:e.gates.map(Ml),barrels:e.barrels.map(Sl),walls:e.walls.map((o,l)=>kc("wall-"+l,o)),boss:Hc("boss",e.boss),projectiles:[],voxelsShattered:0,gatesFlipped:0,barrelsDestroyed:0,bossRemainingPct:100,onboardingSkipped:r,onboardingStep:n||e.level!==1||r?3:0,onboardingCue:"default",onboardingAchieved:{gateFlipped:!1,barrelBroken:!1,bossSwept:!1},rulesModalOpen:!1},this.planes=Gr(this.state)}setPaused(e){const t=this.state;(t.status==="paused"||t.status==="playing")&&(t.status=e?"paused":"playing")}setRulesModalOpen(e){this.state.rulesModalOpen=e}skipOnboarding(){this.state.onboardingSkipped=!0,this.state.onboardingStep=3,this.state.onboardingCue="default"}replayOnboarding(){this.state.onboardingSkipped=!1,this.startCampaign()}setTargetX(e){const t=this.state;if(!Number.isFinite(e)||t.rulesModalOpen||t.status!=="playing")return;this.inputX=vl(e);let n=this.inputX;const s=t.gateRows.find(r=>!r.consumed);s?.kind==="pair"&&s.z-t.playerZ<10&&Math.abs(n-s.splitX)<ml&&(n=s.splitX+(t.targetX<=s.splitX?-1:1)*ml),n!==t.targetX&&(t.moves++,t.phase==="boss_fight"&&Math.abs(n-t.targetX)>=.25&&this.bossSteeredCount++),t.targetX=n}nudgeTargetX(e){this.setTargetX(this.inputX+e)}setPlayerXImmediate(e){!Number.isFinite(e)||this.state.rulesModalOpen||(this.state.playerX=this.state.targetX=this.inputX=vl(e))}tick(e){const t=this.state,n=[];if(e=xi(e,0,.05),!e||t.status!=="playing"||t.rulesModalOpen)return n;t.elapsedSec+=e,t.playerX+=xi(t.targetX-t.playerX,-18*e,18*e),this.updateTimers(e),t.fireCooldown-=e,t.fireCooldown<=0&&this.fire(n),this.moveBolts(e,n);const s=t.boss;return t.bossRemainingPct=100*s.remainingHp/s.maxHp,t.phase==="corridor"?(t.playerZ=Math.min(t.playerZ+e*this.def.runSpeed,s.z-zs),this.passObstacles(n),t.status==="playing"&&s.aliveCount&&t.playerZ>=s.z-zs&&(t.phase="boss_fight",n.push({type:"boss_phase_started",bossName:s.name,totalVoxels:s.totalCount}))):t.playerZ+=e*this.def.boss.advanceSpeed,t.progress=Math.min(1,t.playerZ/(t.trackLength-zs)),t.status==="playing"&&!s.aliveCount?this.victory(n):t.phase==="boss_fight"&&s.z-t.playerZ<=Hr&&this.lose("boss_survived",n),t.bestScore=Math.max(t.bestScore,t.score),t.onboardingStep<3&&this.updateOnboarding(),n}updateOnboarding(){const e=this.state,t=e.onboardingAchieved;switch(t.gateFlipped=e.gatesFlipped>0,t.barrelBroken=e.barrelsDestroyed>0,e.onboardingStep){case 0:{const n=this.gateRetry??e.gateRows[0],s=n.panels[0];n.consumed?!this.gateRetry&&(!t.gateFlipped||n.consumedPanelId!==s.id)?(this.gateRetry=Ml(du,"rescue"),e.gateRows.push(this.gateRetry),this.planes=Gr(e),e.onboardingCue="missed_gate_retry"):(e.onboardingStep=t.barrelBroken?2:1,e.onboardingCue=t.barrelBroken?"boss_sweep":"default"):s.isPositive&&(e.onboardingCue="collect_flipped_gate");break}case 1:t.barrelBroken||this.barrelRetry?.passed?(e.onboardingStep=2,e.onboardingCue=t.barrelBroken?"boss_sweep":"missed_barrel_retry"):e.barrels[0].passed&&!this.barrelRetry&&(this.barrelRetry=Sl(fu(e.playerX),"rescue"),e.barrels.push(this.barrelRetry),this.planes=Gr(e),e.onboardingCue="missed_barrel_retry");break;case 2:e.status==="won"?(t.bossSwept=!0,e.onboardingStep=3):e.phase==="boss_fight"&&this.updateBossSweep();break}}updateBossSweep(){const e=this.state;e.moves>0&&(e.playerX<=-1.15&&(this.bossVisitedLeft=!0),e.playerX>=1.15&&(this.bossVisitedRight=!0)),e.onboardingAchieved.bossSwept=this.bossSteeredCount>=2&&this.bossVisitedLeft&&this.bossVisitedRight&&this.bossOuterLeftHit&&this.bossOuterRightHit;let t=1/0,n=-1/0;for(const s of e.boss.voxels)s.alive&&(t=Math.min(t,s.worldX),n=Math.max(n,s.worldX));n<e.playerX-.85?e.onboardingCue="boss_sweep_left":t>e.playerX+.85?e.onboardingCue="boss_sweep_right":e.onboardingCue="boss_sweep"}updateTimers(e){const t=this.state;t.muzzleFlashTimer=Math.max(0,t.muzzleFlashTimer-e);for(const r of t.gateRows)if(!r.consumed){if(r.moveAmp){const a=Math.sin(r.movePhase);r.movePhase+=e*r.moveSpeed;const o=r.moveAmp*(Math.sin(r.movePhase)-a);r.kind==="pair"?yl(r,r.splitX+o):(r.panels[0].minX+=o,r.panels[0].maxX+=o)}for(const a of r.panels)a.hitFlashTimer=Math.max(0,a.hitFlashTimer-e),a.flipAnimTimer=Math.max(0,a.flipAnimTimer-e)}for(const r of t.barrels)r.passed||r.destroyed||(r.rollAngle+=r.rollSpeed*e,r.hitFlashTimer=Math.max(0,r.hitFlashTimer-e));for(const r of t.walls)r.hitFlashTimer=Math.max(0,r.hitFlashTimer-e);const n=t.boss;n.hitFlashTimer=Math.max(0,n.hitFlashTimer-e);let s=0;for(const r of this.flashing)r.hitFlash=Math.max(0,r.hitFlash-e),r.hitFlash>0&&(this.flashing[s++]=r);this.flashing.length=s}fire(e){const t=this.state,n=Mi[t.weaponTier],s=ru(t.power);t.fireCooldown+=1/n.fireRate,t.muzzleFlashTimer=.065;for(let r=0;r<n.boltsPerVolley+t.drones&&t.projectiles.length<su;r++){const a=r-n.boltsPerVolley,o=a>=0,l=o?(a%2?1:-1)*(1+(a>>1))*.54:0,c=xi(t.playerX+l,-Er,Er),h=o?0:n.spreadAngle*(r-(n.boltsPerVolley-1)/2);t.projectiles.push({id:++this.shotId,x:c,y:bn+(o?.35+.1*(a>>1):0),z:t.playerZ,vx:n.boltSpeed*Math.sin(h),vz:n.boltSpeed*Math.cos(h),damage:(o?.45:n.damagePerBolt)*s,tier:n.tier,fromDrone:o,pierceLeft:o?1:n.pierce,life:1.25}),(o||r===0)&&e.push({type:"shot_fired",tier:n.tier,x:c,z:t.playerZ,fromDrone:o})}}moveBolts(e,t){const n=this.state;let s=0;for(const r of n.projectiles){const a=r.z+r.vz*e,o=Math.min(a,n.playerZ+Ca),l=Mi[r.tier].hitWidth;for(const c of this.planes){if(c.z<r.z)continue;if(c.z>=o)break;const h=r.x+r.vx*(c.z-r.z)/r.vz;if("row"in c){if(c.row.consumed)continue;const d=bl(c.row,h,l);if(!d)continue;this.hitGate(c.row,d,r.damage,h,t),r.pierceLeft=0}else if("barrel"in c){const d=c.barrel,u=r.fromDrone&&n.mode==="campaign"&&n.level===1?0:l;if(d.destroyed||d.passed||Math.abs(d.x-h)>d.radius+u)continue;this.hitBarrel(d,r.damage,t),r.pierceLeft=0}else{const{structure:d,cells:u}=c;if(d.passed||!d.aliveCount)continue;const g=l+d.voxelSize/2;for(;r.pierceLeft>0;){let _,M=1/0;for(const m of u){if(!m.alive)continue;const f=Math.abs(m.worldX-h);if(f>g)continue;const y=f+Math.abs(m.worldY-r.y);y<M&&(_=m,M=y)}if(!_||(this.damageCell(d,_,r.damage,t),r.pierceLeft--,_.alive))break}}if(!r.pierceLeft)break}r.life-=e,r.pierceLeft&&r.life>0&&a<=o&&(r.x+=r.vx*e,r.z=a,n.projectiles[s++]=r)}n.projectiles.length=s}addCombo(){const e=this.state;e.combo++,e.maxCombo=Math.max(e.maxCombo,e.combo)}hitGate(e,t,n,s,r){for(e.dynamicSplit&&yl(e,e.splitX+(t.side==="left"?1:-1)*n*e.splitPushPerDmg),t.hitFlashTimer=.08,t.shotProgress+=n;t.value<t.maxValue;){const a=t.shotsPerIncrement*(t.op==="div"?4:1);if(t.shotProgress<a)break;t.shotProgress-=a;const o=t.value;t.op==="div"?(t.op="add",t.value=4):t.value++,!t.isPositive&&t.value>=0&&(t.isPositive=!0,t.flipAnimTimer=.55,this.state.gatesFlipped++,this.addCombo(),this.state.score+=100,r.push({type:"gate_flipped",gateId:t.id,x:s,z:e.z,newValue:t.value})),this.addCombo(),r.push({type:"gate_tick",gateId:t.id,x:s,z:e.z,newValue:t.value,isPositive:t.isPositive,delta:t.value-o})}t.value===t.maxValue&&(t.shotProgress=0)}hitBarrel(e,t,n){const s=this.state;if(e.hitFlashTimer=.08,e.hp=Math.max(0,e.hp-t),n.push({type:"barrel_hit",barrelId:e.id,x:e.x,z:e.z,hpRatio:e.hp/e.maxHp}),e.hp>0)return;e.destroyed=!0,s.barrelsDestroyed++,this.addCombo(),s.score+=150;const r=s.weaponTier;switch(e.reward){case"drones_3":this.bonusDrones+=3,s.power+=6;break;case"power_10":s.power+=10;break;case"weapon_upgrade":r===4?s.power+=5:s.weaponTier=r+1;break;default:{const a=e.reward==="weapon_tier_2"?2:e.reward==="weapon_tier_3"?3:4;s.weaponTier=xi(r+1,a,4)}}if(s.drones=Vr(s.power,this.bonusDrones),n.push({type:"barrel_destroyed",barrelId:e.id,x:e.x,z:e.z,reward:e.reward,label:e.label,newTier:s.weaponTier}),r!==s.weaponTier){const a=Mi[s.weaponTier];s.weaponId=a.id,s.weaponLabel=a.label,n.push({type:"weapon_evolved",tier:a.tier,weaponId:a.id,label:a.label})}}damageCell(e,t,n,s){const r=this.state;e.remainingHp=Math.max(0,e.remainingHp-Math.min(t.hp,n)),t.hp=Math.max(0,t.hp-n),e.hitFlashTimer=.06,t.hp===0?(t.alive=!1,e.aliveCount--,e.aliveCount||(e.remainingHp=0),r.voxelsShattered++,e.kind==="boss"&&r.onboardingStep===2&&(t.localX<=-1.2&&r.playerX<=-.8&&(this.bossOuterLeftHit=!0),t.localX>=1.2&&r.playerX>=.8&&(this.bossOuterRightHit=!0)),r.score+=e.kind==="boss"?15:5,this.addCombo()):(t.hitFlash||this.flashing.push(t),t.hitFlash=.08),s.push({type:t.alive?"voxel_hit":"voxel_destroyed",structureId:e.id,x:t.worldX,y:t.worldY,z:t.worldZ,colorId:t.colorId,isBoss:e.kind==="boss"})}changePower(e,t,n){const s=this.state;e<s.power&&(s.combo=0,s.lastPowerLossSource=t),s.power=Math.max(0,e),s.drones=Vr(s.power,this.bonusDrones),s.power||this.lose("power_depleted",n)}passObstacles(e){const t=this.state;for(const n of t.gateRows){if(n.consumed||n.z>t.playerZ)continue;n.consumed=!0;const s=bl(n,t.playerX,.35);if(!s)continue;n.consumedPanelId=s.id;const r=s.op==="add"?t.power+s.value:s.op==="mul"?Math.min(180,t.power*s.value):Math.floor(t.power/s.value);if(e.push({type:"gate_passed",gateId:s.id,x:t.playerX,z:n.z,isPositive:s.isPositive,op:s.op,value:s.value,powerAfter:Math.max(0,r)}),this.changePower(r,"gate",e),!t.power)return}for(const n of t.barrels){if(n.passed||n.z-t.playerZ>=.75)continue;const s=Math.abs(n.z-t.playerZ)<.75&&Math.abs(n.x-t.playerX)<n.radius+.45;if(t.playerZ<n.z&&(n.destroyed||!s)||(n.passed=!0,n.destroyed))continue;const r=Math.ceil(n.hp);if((t.missedBarrelHpLeft===null||r<t.missedBarrelHpLeft)&&(t.missedBarrelHpLeft=r,t.missedBarrelSide=n.x>=0?"right":"left"),s&&(n.destroyed=!0,n.hp=0,this.changePower(t.power-3,"barrel",e),!t.power))return}for(const n of t.walls){if(n.passed||t.playerZ<n.z-.45)continue;n.passed=!0;let s=0;for(const a of n.voxels)!a.alive||Math.abs(a.worldX-t.playerX)>.65||(this.damageCell(n,a,a.hp,e),s++);if(!s)continue;const r=Math.min(t.power,Math.max(2,Math.ceil(s*.6)));if(e.push({type:"wall_impact",structureId:n.id,x:t.playerX,z:n.z,powerLost:r}),this.changePower(t.power-r,"wall",e),!t.power)return}}lose(e,t){const n=this.state;n.status="lost",n.lossReason=e,t.push({type:"player_lost",reason:e,bossRemainingPct:n.bossRemainingPct})}victory(e){const t=this.state,n=t.boss,s=(n.z-t.playerZ-Hr)/(zs-Hr);if(t.stars=s>=.35||t.power>=18?3:s>=.15?2:1,t.score+=500*t.stars,t.progress=1,t.status="won",e.push({type:"boss_defeated",x:n.centerX,z:n.z,stars:t.stars}),t.mode==="endless"){e.push({type:"endless_wave_cleared",wave:t.endlessWave});const r=t.endlessWave+1;this.setup(_l(r,xl),!0,r),this.state.score=t.score,this.state.maxCombo=t.maxCombo,this.state.bestScore=Math.max(t.bestScore,t.score),this.state.elapsedSec=t.elapsedSec,this.state.playerX=this.state.targetX=this.inputX=t.playerX}}}function El(i){const e=[];for(const t of i.querySelectorAll("button[data-ui-id]")){const{left:n,top:s,width:r,height:a}=t.getBoundingClientRect();if(t.disabled||!r||!a)continue;const o=n+r/2,l=s+a/2;if(!t.contains(document.elementFromPoint(o,l)))continue;const c=t.dataset.uiId,h={id:c,label:t.getAttribute("aria-label")||t.textContent?.trim()||c,x:o,y:l,radius:Math.min(r,a)/2};t.classList.contains("primary")?e.unshift(h):e.push(h)}return e}function mu(i){window.__GAME_DEBUG__=i}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Co="188",gu=0,wl=1,_u=2,bs=1,vu=2,Ms=3,bi=0,Qt=1,Hn=2,Ji=0,Es=1,Da=2,Tl=3,Al=4,xu=5,Yi=100,Mu=101,Su=102,yu=103,bu=104,Eu=200,wu=201,Tu=202,Au=203,Vc=204,Gc=205,Ru=206,Cu=207,Lu=208,Pu=209,Du=210,Iu=211,Nu=212,Uu=213,Fu=214,Ia=0,Na=1,Ua=2,As=3,Fa=4,Oa=5,Ba=6,za=7,Lo=0,Ou=1,Bu=2,Yn=0,Wc=1,Xc=2,Yc=3,qc=4,Kc=5,$c=6,Zc=7,Jc=300,oi=301,Ei=302,gr=303,_r=304,Rs=1e3,Wn=1001,ka=1002,xt=1003,Xr=1004,Rl=1005,Kt=1006,zu=1007,es=1008,rn=1009,Qc=1010,jc=1011,Cs=1012,Po=1013,Nn=1014,dn=1015,Un=1016,Do=1017,Io=1018,ts=1020,eh=35902,th=35899,nh=1021,ih=1022,Pn=1023,Kn=1026,Vn=1027,No=1028,Uo=1029,wi=1030,Fo=1031,Oo=1033,vr=33776,xr=33777,Mr=33778,Sr=33779,Ha=35840,Va=35841,Ga=35842,Wa=35843,Xa=36196,Ya=37492,qa=37496,Ka=37488,$a=37489,wr=37490,Za=37491,Ja=37808,Qa=37809,ja=37810,eo=37811,to=37812,no=37813,io=37814,so=37815,ro=37816,ao=37817,oo=37818,lo=37819,co=37820,ho=37821,uo=36492,fo=36494,po=36495,mo=36283,go=36284,Tr=36285,_o=36286,ku=3200,vo=0,Hu=1,si="",nn="srgb",Ar="srgb-linear",Rr="linear",rt="srgb",Yr=7680,Vu=519,Gu=512,Wu=513,Xu=514,sh=515,Yu=516,qu=517,rh=518,ah=519,Ku=35044,Cl=35048,Ll="300 es",wn=2e3,Ls=2001;function $u(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Cr(i){return document.createElementNS(document.documentElement.namespaceURI,i)}function Zu(){const i=Cr("canvas");return i.style.display="block",i}const Pl={};function Dl(...i){const e="THREE."+i.shift();console.log(e,...i)}function oh(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ze(...i){i=oh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function it(...i){i=oh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Xn(...i){const e=i.join(" ");e in Pl||(Pl[e]=!0,ze(...i))}function Ju(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Qu={[Ia]:Ia,[Ua]:Ba,[Fa]:Fa,[As]:Oa,[Na]:Na,[Ba]:Ua,[za]:za,[Oa]:As};class Ai{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Ot=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qr=Math.PI/180,xo=180/Math.PI;function Ds(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ot[i&255]+Ot[i>>8&255]+Ot[i>>16&255]+Ot[i>>24&255]+"-"+Ot[e&255]+Ot[e>>8&255]+"-"+Ot[e>>16&15|64]+Ot[e>>24&255]+"-"+Ot[t&63|128]+Ot[t>>8&255]+"-"+Ot[t>>16&255]+Ot[t>>24&255]+Ot[n&255]+Ot[n>>8&255]+Ot[n>>16&255]+Ot[n>>24&255]).toLowerCase()}function Qe(i,e,t){return Math.max(e,Math.min(t,i))}function ju(i,e){return(i%e+e)%e}function Kr(i,e,t){return(1-t)*i+t*e}function Mo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Bo(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ed(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Bo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function td(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Bo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const Jo=class Jo{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Jo.prototype.isVector2=!0;let Ze=Jo;class rs{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],g=r[a+1],_=r[a+2],M=r[a+3];if(d!==M||l!==u||c!==g||h!==_){let m=l*u+c*g+h*_+d*M;m<0&&(u=-u,g=-g,_=-_,M=-M,m=-m);let f=1-o;if(m<.9995){const y=Math.acos(m),R=Math.sin(y);f=Math.sin(f*y)/R,o=Math.sin(o*y)/R,l=l*f+u*o,c=c*f+g*o,h=h*f+_*o,d=d*f+M*o}else{l=l*f+u*o,c=c*f+g*o,h=h*f+_*o,d=d*f+M*o;const y=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=y,c*=y,h*=y,d*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],g=r[a+2],_=r[a+3];return e[t]=o*_+h*d+l*g-c*u,e[t+1]=l*_+h*u+c*d-o*g,e[t+2]=c*_+h*g+o*u-l*d,e[t+3]=h*_-o*d-l*u-c*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),g=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d-u*g*_;break;case"YXZ":this._x=u*h*d+c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d+u*g*_;break;case"ZXY":this._x=u*h*d-c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d-u*g*_;break;case"ZYX":this._x=u*h*d-c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d+u*g*_;break;case"YZX":this._x=u*h*d+c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d-u*g*_;break;case"XZY":this._x=u*h*d-c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d+u*g*_;break;default:ze("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){const g=.5/Math.sqrt(u+1);this._w=.25/g,this._x=(h-l)*g,this._y=(r-c)*g,this._z=(a-s)*g}else if(n>o&&n>d){const g=2*Math.sqrt(1+n-o-d);this._w=(h-l)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+c)/g}else if(o>d){const g=2*Math.sqrt(1+o-n-d);this._w=(r-c)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(l+h)/g}else{const g=2*Math.sqrt(1+d-n-o);this._w=(a-s)/g,this._x=(r+c)/g,this._y=(l+h)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Qo=class Qo{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Il.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Il.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $r.copy(this).projectOnVector(e),this.sub($r)}reflect(e){return this.sub($r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Qo.prototype.isVector3=!0;let H=Qo;const $r=new H,Il=new rs,jo=class jo{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],g=n[5],_=n[8],M=s[0],m=s[3],f=s[6],y=s[1],R=s[4],w=s[7],T=s[2],E=s[5],p=s[8];return r[0]=a*M+o*y+l*T,r[3]=a*m+o*R+l*E,r[6]=a*f+o*w+l*p,r[1]=c*M+h*y+d*T,r[4]=c*m+h*R+d*E,r[7]=c*f+h*w+d*p,r[2]=u*M+g*y+_*T,r[5]=u*m+g*R+_*E,r[8]=u*f+g*w+_*p,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,g=c*r-a*l,_=t*d+n*u+s*g;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/_;return e[0]=d*M,e[1]=(s*c-h*n)*M,e[2]=(o*n-s*a)*M,e[3]=u*M,e[4]=(h*t-s*l)*M,e[5]=(s*r-o*t)*M,e[6]=g*M,e[7]=(n*l-c*t)*M,e[8]=(a*t-n*r)*M,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Xn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zr.makeScale(e,t)),this}rotate(e){return Xn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zr.makeRotation(-e)),this}translate(e,t){return Xn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};jo.prototype.isMatrix3=!0;let Be=jo;const Zr=new Be,Nl=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ul=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function nd(){const i={enabled:!0,workingColorSpace:Ar,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===rt&&(s.r=qn(s.r),s.g=qn(s.g),s.b=qn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===rt&&(s.r=Qi(s.r),s.g=Qi(s.g),s.b=Qi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===si?Rr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ar]:{primaries:e,whitePoint:n,transfer:Rr,toXYZ:Nl,fromXYZ:Ul,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:e,whitePoint:n,transfer:rt,toXYZ:Nl,fromXYZ:Ul,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}const je=nd();function qn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Qi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Pi;class id{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Pi===void 0&&(Pi=Cr("canvas")),Pi.width=e.width,Pi.height=e.height;const s=Pi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Pi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Cr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=qn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(qn(t[n]/255)*255):t[n]=qn(t[n]);return{data:t,width:e.width,height:e.height}}else return ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let sd=0;class zo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:sd++}),this.uuid=Ds(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Jr(s[a].image)):r.push(Jr(s[a]))}else r=Jr(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Jr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?id.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ze("Texture: Unable to serialize Texture."),{})}let rd=0;const Qr=new H;class kt extends Ai{constructor(e=kt.DEFAULT_IMAGE,t=kt.DEFAULT_MAPPING,n=Wn,s=Wn,r=Kt,a=es,o=Pn,l=rn,c=kt.DEFAULT_ANISOTROPY,h=si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rd++}),this.uuid=Ds(),this.name="",this.source=new zo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Qr).x}get height(){return this.source.getSize(Qr).y}get depth(){return this.source.getSize(Qr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ze(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Rs:e.x=e.x-Math.floor(e.x);break;case Wn:e.x=e.x<0?0:1;break;case ka:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Rs:e.y=e.y-Math.floor(e.y);break;case Wn:e.y=e.y<0?0:1;break;case ka:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=Jc;kt.DEFAULT_ANISOTROPY=1;const el=class el{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Qe(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],g=l[5],_=l[9],M=l[2],m=l[6],f=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-M)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+M)<.1&&Math.abs(_+m)<.1&&Math.abs(c+g+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const R=(c+1)/2,w=(g+1)/2,T=(f+1)/2,E=(h+u)/4,p=(d+M)/4,S=(_+m)/4;return R>w&&R>T?R<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(R),s=E/n,r=p/n):w>T?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=E/s,r=S/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=p/r,s=S/r),this.set(n,s,r,t),this}let y=Math.sqrt((m-_)*(m-_)+(d-M)*(d-M)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(m-_)/y,this.y=(d-M)/y,this.z=(u-h)/y,this.w=Math.acos((c+g+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};el.prototype.isVector4=!0;let pt=el;class ad extends Ai{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new kt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new zo(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class In extends ad{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class lh extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=Wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class od extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=Wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ur=class Ur{constructor(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m)}set(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m){const f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=d,f[14]=u,f[3]=g,f[7]=_,f[11]=M,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ur().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/Di.setFromMatrixColumn(e,0).length(),r=1/Di.setFromMatrixColumn(e,1).length(),a=1/Di.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const u=a*h,g=a*d,_=o*h,M=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=g+_*c,t[5]=u-M*c,t[9]=-o*l,t[2]=M-u*c,t[6]=_+g*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*h,g=l*d,_=c*h,M=c*d;t[0]=u+M*o,t[4]=_*o-g,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=g*o-_,t[6]=M+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*h,g=l*d,_=c*h,M=c*d;t[0]=u-M*o,t[4]=-a*d,t[8]=_+g*o,t[1]=g+_*o,t[5]=a*h,t[9]=M-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*h,g=a*d,_=o*h,M=o*d;t[0]=l*h,t[4]=_*c-g,t[8]=u*c+M,t[1]=l*d,t[5]=M*c+u,t[9]=g*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,g=a*c,_=o*l,M=o*c;t[0]=l*h,t[4]=M-u*d,t[8]=_*d+g,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=g*d+_,t[10]=u-M*d}else if(e.order==="XZY"){const u=a*l,g=a*c,_=o*l,M=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+M,t[5]=a*h,t[9]=g*d-_,t[2]=_*d-g,t[6]=o*h,t[10]=M*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ld,e,cd)}lookAt(e,t,n){const s=this.elements;return en.subVectors(e,t),en.lengthSq()===0&&(en.z=1),en.normalize(),Jn.crossVectors(n,en),Jn.lengthSq()===0&&(Math.abs(n.z)===1?en.x+=1e-4:en.z+=1e-4,en.normalize(),Jn.crossVectors(n,en)),Jn.normalize(),Vs.crossVectors(en,Jn),s[0]=Jn.x,s[4]=Vs.x,s[8]=en.x,s[1]=Jn.y,s[5]=Vs.y,s[9]=en.y,s[2]=Jn.z,s[6]=Vs.z,s[10]=en.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],g=n[13],_=n[2],M=n[6],m=n[10],f=n[14],y=n[3],R=n[7],w=n[11],T=n[15],E=s[0],p=s[4],S=s[8],U=s[12],C=s[1],N=s[5],O=s[9],P=s[13],V=s[2],W=s[6],j=s[10],B=s[14],ee=s[3],Y=s[7],te=s[11],fe=s[15];return r[0]=a*E+o*C+l*V+c*ee,r[4]=a*p+o*N+l*W+c*Y,r[8]=a*S+o*O+l*j+c*te,r[12]=a*U+o*P+l*B+c*fe,r[1]=h*E+d*C+u*V+g*ee,r[5]=h*p+d*N+u*W+g*Y,r[9]=h*S+d*O+u*j+g*te,r[13]=h*U+d*P+u*B+g*fe,r[2]=_*E+M*C+m*V+f*ee,r[6]=_*p+M*N+m*W+f*Y,r[10]=_*S+M*O+m*j+f*te,r[14]=_*U+M*P+m*B+f*fe,r[3]=y*E+R*C+w*V+T*ee,r[7]=y*p+R*N+w*W+T*Y,r[11]=y*S+R*O+w*j+T*te,r[15]=y*U+R*P+w*B+T*fe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],g=e[14],_=e[3],M=e[7],m=e[11],f=e[15],y=l*g-c*u,R=o*g-c*d,w=o*u-l*d,T=a*g-c*h,E=a*u-l*h,p=a*d-o*h;return t*(M*y-m*R+f*w)-n*(_*y-m*T+f*E)+s*(_*R-M*T+f*p)-r*(_*w-M*E+m*p)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],g=e[11],_=e[12],M=e[13],m=e[14],f=e[15],y=t*o-n*a,R=t*l-s*a,w=t*c-r*a,T=n*l-s*o,E=n*c-r*o,p=s*c-r*l,S=h*M-d*_,U=h*m-u*_,C=h*f-g*_,N=d*m-u*M,O=d*f-g*M,P=u*f-g*m,V=y*P-R*O+w*N+T*C-E*U+p*S;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const W=1/V;return e[0]=(o*P-l*O+c*N)*W,e[1]=(s*O-n*P-r*N)*W,e[2]=(M*p-m*E+f*T)*W,e[3]=(u*E-d*p-g*T)*W,e[4]=(l*C-a*P-c*U)*W,e[5]=(t*P-s*C+r*U)*W,e[6]=(m*w-_*p-f*R)*W,e[7]=(h*p-u*w+g*R)*W,e[8]=(a*O-o*C+c*S)*W,e[9]=(n*C-t*O-r*S)*W,e[10]=(_*E-M*w+f*y)*W,e[11]=(d*w-h*E-g*y)*W,e[12]=(o*U-a*N-l*S)*W,e[13]=(t*N-n*U+s*S)*W,e[14]=(M*R-_*T-m*y)*W,e[15]=(h*T-d*R+u*y)*W,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,u=r*c,g=r*h,_=r*d,M=a*h,m=a*d,f=o*d,y=l*c,R=l*h,w=l*d,T=n.x,E=n.y,p=n.z;return s[0]=(1-(M+f))*T,s[1]=(g+w)*T,s[2]=(_-R)*T,s[3]=0,s[4]=(g-w)*E,s[5]=(1-(u+f))*E,s[6]=(m+y)*E,s[7]=0,s[8]=(_+R)*p,s[9]=(m-y)*p,s[10]=(1-(u+M))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Di.set(s[0],s[1],s[2]).length();const o=Di.set(s[4],s[5],s[6]).length(),l=Di.set(s[8],s[9],s[10]).length();r<0&&(a=-a),vn.copy(this);const c=1/a,h=1/o,d=1/l;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=h,vn.elements[5]*=h,vn.elements[6]*=h,vn.elements[8]*=d,vn.elements[9]*=d,vn.elements[10]*=d,t.setFromRotationMatrix(vn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=wn,l=!1){const c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),g=(n+s)/(n-s);let _,M;if(l)_=r/(a-r),M=a*r/(a-r);else if(o===wn)_=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(o===Ls)_=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=wn,l=!1){const c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),g=-(n+s)/(n-s);let _,M;if(l)_=1/(a-r),M=a/(a-r);else if(o===wn)_=-2/(a-r),M=-(a+r)/(a-r);else if(o===Ls)_=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=_,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ur.prototype.isMatrix4=!0;let ht=Ur;const Di=new H,vn=new ht,ld=new H(0,0,0),cd=new H(1,1,1),Jn=new H,Vs=new H,en=new H,Fl=new ht,Ol=new rs;class li{constructor(e=0,t=0,n=0,s=li.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,g),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,g),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Qe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,g),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,g));break;case"XZY":this._z=Math.asin(-Qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,g),this._y=0);break;default:ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Fl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Fl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ol.setFromEuler(this),this.setFromQuaternion(Ol,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}li.DEFAULT_ORDER="XYZ";class ch{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let hd=0;const Bl=new H,Ii=new rs,Fn=new ht,Gs=new H,cs=new H,ud=new H,dd=new rs,zl=new H(1,0,0),kl=new H(0,1,0),Hl=new H(0,0,1),Vl={type:"added"},fd={type:"removed"},Ni={type:"childadded",child:null},jr={type:"childremoved",child:null};let ea=!0,ta=!0;class $t extends Ai{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hd++}),this.uuid=Ds(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=$t.DEFAULT_UP.clone();const e=new H,t=new li,n=new rs,s=new H(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ht},normalMatrix:{value:new Be}}),this.matrix=new ht,this.matrixWorld=new ht,this.matrixAutoUpdate=ea,this.matrixWorldAutoUpdate=ta,this.matrixWorldNeedsUpdate=!1,this.layers=new ch,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.premultiply(Ii),this}rotateX(e){return this.rotateOnAxis(zl,e)}rotateY(e){return this.rotateOnAxis(kl,e)}rotateZ(e){return this.rotateOnAxis(Hl,e)}translateOnAxis(e,t){return Bl.copy(e).applyQuaternion(this.quaternion),this.position.add(Bl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(zl,e)}translateY(e){return this.translateOnAxis(kl,e)}translateZ(e){return this.translateOnAxis(Hl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Gs.copy(e):Gs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(cs,Gs,this.up):Fn.lookAt(Gs,cs,this.up),this.quaternion.setFromRotationMatrix(Fn),s&&(Fn.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Fn),this.quaternion.premultiply(Ii.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(it("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Vl),Ni.child=e,this.dispatchEvent(Ni),Ni.child=null):it("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(fd),jr.child=e,this.dispatchEvent(jr),jr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Vl),Ni.child=e,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,e,ud),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,dd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),g=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),g.length>0&&(n.animations=g),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ea}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ea=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ta}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ta=e}}$t.DEFAULT_UP=new H(0,1,0);class Dn extends $t{constructor(){super(),this.isGroup=!0,this.type="Group"}}const pd={type:"move"};class na{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const M of e.hand.values()){const m=t.getJointPose(M,n),f=this._getHandJoint(c,M);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),g=.02,_=.005;c.inputState.pinching&&u>g+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=g-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(pd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Dn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const hh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xn={h:0,s:0,l:0},fi={h:0,s:0,l:0};function ia(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class $e{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=je.workingColorSpace){return this.r=e,this.g=t,this.b=n,je.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=je.workingColorSpace){if(e=ju(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ia(a,r,e+1/3),this.g=ia(a,r,e),this.b=ia(a,r,e-1/3)}return je.colorSpaceToWorking(this,s),this}setStyle(e,t=nn){function n(r){r!==void 0&&parseFloat(r)<1&&ze("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ze("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){const n=hh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ze("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qn(e.r),this.g=qn(e.g),this.b=qn(e.b),this}copyLinearToSRGB(e){return this.r=Qi(e.r),this.g=Qi(e.g),this.b=Qi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return je.workingToColorSpace(Bt.copy(this),e),Math.round(Qe(Bt.r*255,0,255))*65536+Math.round(Qe(Bt.g*255,0,255))*256+Math.round(Qe(Bt.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.workingToColorSpace(Bt.copy(this),t);const n=Bt.r,s=Bt.g,r=Bt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=je.workingColorSpace){return je.workingToColorSpace(Bt.copy(this),t),e.r=Bt.r,e.g=Bt.g,e.b=Bt.b,e}getStyle(e=nn){je.workingToColorSpace(Bt.copy(this),e);const t=Bt.r,n=Bt.g,s=Bt.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(xn),this.setHSL(xn.h+e,xn.s+t,xn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xn),e.getHSL(fi),xn.s===0&&(xn.h=fi.h),fi.s===0&&(fi.h=xn.h);const n=Kr(xn.h,fi.h,t),s=Kr(xn.s,fi.s,t),r=Kr(xn.l,fi.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Bt=new $e;$e.NAMES=hh;class ko{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new $e(e),this.near=t,this.far=n}clone(){return new ko(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class md extends $t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new li,this.environmentIntensity=1,this.environmentRotation=new li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Mn=new H,On=new H,sa=new H,Bn=new H,Ui=new H,Fi=new H,Gl=new H,ra=new H,aa=new H,oa=new H,la=new pt,ca=new pt,ha=new pt;class ri{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Mn.subVectors(e,t),s.cross(Mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Mn.subVectors(s,t),On.subVectors(n,t),sa.subVectors(e,t);const a=Mn.dot(Mn),o=Mn.dot(On),l=Mn.dot(sa),c=On.dot(On),h=On.dot(sa),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,g=(c*l-o*h)*u,_=(a*h-o*l)*u;return r.set(1-g-_,_,g)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Bn)===null?!1:Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Bn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Bn.x),l.addScaledVector(a,Bn.y),l.addScaledVector(o,Bn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return la.setScalar(0),ca.setScalar(0),ha.setScalar(0),la.fromBufferAttribute(e,t),ca.fromBufferAttribute(e,n),ha.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(la,r.x),a.addScaledVector(ca,r.y),a.addScaledVector(ha,r.z),a}static isFrontFacing(e,t,n,s){return Mn.subVectors(n,t),On.subVectors(e,t),Mn.cross(On).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mn.subVectors(this.c,this.b),On.subVectors(this.a,this.b),Mn.cross(On).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return ri.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return ri.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return ri.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return ri.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return ri.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Ui.subVectors(s,n),Fi.subVectors(r,n),ra.subVectors(e,n);const l=Ui.dot(ra),c=Fi.dot(ra);if(l<=0&&c<=0)return t.copy(n);aa.subVectors(e,s);const h=Ui.dot(aa),d=Fi.dot(aa);if(h>=0&&d<=h)return t.copy(s);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Ui,a);oa.subVectors(e,r);const g=Ui.dot(oa),_=Fi.dot(oa);if(_>=0&&g<=_)return t.copy(r);const M=g*c-l*_;if(M<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Fi,o);const m=h*_-g*d;if(m<=0&&d-h>=0&&g-_>=0)return Gl.subVectors(r,s),o=(d-h)/(d-h+(g-_)),t.copy(s).addScaledVector(Gl,o);const f=1/(m+M+u);return a=M*f,o=u*f,t.copy(n).addScaledVector(Ui,a).addScaledVector(Fi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ri{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Sn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Sn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Sn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Sn):Sn.fromBufferAttribute(r,a),Sn.applyMatrix4(e.matrixWorld),this.expandByPoint(Sn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ws.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ws.copy(n.boundingBox)),Ws.applyMatrix4(e.matrixWorld),this.union(Ws)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Sn),Sn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(hs),Xs.subVectors(this.max,hs),Oi.subVectors(e.a,hs),Bi.subVectors(e.b,hs),zi.subVectors(e.c,hs),!ua(gd,Oi,Bi,zi,Xs)))return!1;Qn.subVectors(Bi,Oi),jn.subVectors(zi,Bi),pi.subVectors(Oi,zi);let t=[0,-Qn.z,Qn.y,0,-jn.z,jn.y,0,-pi.z,pi.y,Qn.z,0,-Qn.x,jn.z,0,-jn.x,pi.z,0,-pi.x,-Qn.y,Qn.x,0,-jn.y,jn.x,0,-pi.y,pi.x,0];return ua(t,Oi,Bi,zi,Xs)?(Ys.crossVectors(Qn,jn),t=[Ys.x,Ys.y,Ys.z],ua(t,Oi,Bi,zi,Xs)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Sn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Sn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const zn=[new H,new H,new H,new H,new H,new H,new H,new H],Sn=new H,Ws=new Ri,Oi=new H,Bi=new H,zi=new H,Qn=new H,jn=new H,pi=new H,hs=new H,Xs=new H,Ys=new H,mi=new H,gd=[1,0,0,0,1,0,0,0,1];function ua(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){mi.fromArray(i,r);const o=s.x*Math.abs(mi.x)+s.y*Math.abs(mi.y)+s.z*Math.abs(mi.z),l=e.dot(mi),c=t.dot(mi),h=n.dot(mi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const yt=new H,qs=new Ze;let _d=0;class ai extends Ai{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_d++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ku,this.updateRanges=[],this.gpuType=dn,this.version=0,this._normalizationScale=e!==void 0?Bo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)qs.fromBufferAttribute(this,t),qs.applyMatrix3(e),this.setXY(t,qs.x,qs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix3(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix4(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyNormalMatrix(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.transformDirection(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ed(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):td(e,this.array)}}class uh extends ai{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class dh extends ai{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class mn extends ai{constructor(e,t,n){super(new Float32Array(e),t,n)}}const vd=new Ri,us=new H,da=new H;class Is{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):vd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;us.subVectors(e,this.center);const t=us.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(us,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(da.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(us.copy(e.center).add(da)),this.expandByPoint(us.copy(e.center).sub(da))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let xd=0;const on=new ht,fa=new $t,ki=new H,tn=new Ri,ds=new Ri,An=new H,Ks=new H,$s=new H;class ci extends Ai{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xd++}),this.uuid=Ds(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new($u(e)?dh:uh)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Be().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return on.makeRotationFromQuaternion(e),this.applyMatrix4(on),this}rotateX(e){return on.makeRotationX(e),this.applyMatrix4(on),this}rotateY(e){return on.makeRotationY(e),this.applyMatrix4(on),this}rotateZ(e){return on.makeRotationZ(e),this.applyMatrix4(on),this}translate(e,t,n){return on.makeTranslation(e,t,n),this.applyMatrix4(on),this}scale(e,t,n){return on.makeScale(e,t,n),this.applyMatrix4(on),this}lookAt(e){return fa.lookAt(e),fa.updateMatrix(),this.applyMatrix4(fa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ki).negate(),this.translate(ki.x,ki.y,ki.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new mn(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ri);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];tn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ks.addVectors(this.boundingBox.min,tn.min),$s.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(Ks),this.boundingBox.expandByPoint($s)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&it('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Is);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(e){const n=this.boundingSphere.center;if(tn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];ds.setFromBufferAttribute(o),this.morphTargetsRelative?(Ks.addVectors(tn.min,ds.min),$s.addVectors(tn.max,ds.max),tn.expandByPoint(Ks),tn.expandByPoint($s)):(tn.expandByPoint(ds.min),tn.expandByPoint(ds.max))}tn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)An.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(An));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)An.fromBufferAttribute(o,c),l&&(ki.fromBufferAttribute(e,c),An.add(ki)),s=Math.max(s,n.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&it('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){it("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ai(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let U=0;U<n.count;U++)o[U]=new H,l[U]=new H;const h=new H,d=new H,u=new H,g=new Ze,_=new Ze,M=new Ze,m=new H,f=new H;function y(U,C,N){c[U]=c[C]=c[N]=1,h.fromBufferAttribute(n,U),d.fromBufferAttribute(n,C),u.fromBufferAttribute(n,N),g.fromBufferAttribute(r,U),_.fromBufferAttribute(r,C),M.fromBufferAttribute(r,N),d.sub(h),u.sub(h),_.sub(g),M.sub(g);const O=1/(_.x*M.y-M.x*_.y);isFinite(O)&&(m.copy(d).multiplyScalar(M.y).addScaledVector(u,-_.y).multiplyScalar(O),f.copy(u).multiplyScalar(_.x).addScaledVector(d,-M.x).multiplyScalar(O),o[U].add(m),o[C].add(m),o[N].add(m),l[U].add(f),l[C].add(f),l[N].add(f))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let U=0,C=R.length;U<C;++U){const N=R[U],O=N.start,P=N.count;for(let V=O,W=Math.min(e.count,O+P);V<W;V+=3)y(e.getX(V+0),e.getX(V+1),e.getX(V+2))}const w=new H,T=new H,E=new H,p=new H;function S(U){E.fromBufferAttribute(s,U),p.copy(E);const C=o[U];w.copy(C),w.sub(E.multiplyScalar(E.dot(C))).normalize(),w.lengthSq()===0&&(Math.abs(p.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(p,w).normalize()),T.crossVectors(p,C);const O=T.dot(l[U])<0?-1:1;a.setXYZW(U,w.x,w.y,w.z,O)}for(let U=0,C=n.count;U<C;++U)c[U]&&S(U);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ai(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,g=n.count;u<g;u++)n.setXYZ(u,0,0,0);const s=new H,r=new H,a=new H,o=new H,l=new H,c=new H,h=new H,d=new H;if(e)for(let u=0,g=e.count;u<g;u+=3){const _=e.getX(u+0),M=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,M),a.fromBufferAttribute(t,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,g=t.count;u<g;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)An.fromBufferAttribute(e,t),An.normalize(),e.setXYZ(t,An.x,An.y,An.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h);let g=0,_=0;for(let M=0,m=l.length;M<m;M++){o.isInterleavedBufferAttribute?g=l[M]*o.data.stride+o.offset:g=l[M]*h;for(let f=0;f<h;f++)u[_++]=c[g++]}return new ai(u,h,d)}if(this.index===null)return ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ci,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const u=c[h],g=e(u,n);l.push(g)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const g=c[d];h.push(g.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],d=r[c];for(let u=0,g=d.length;u<g;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pa=new H,Md=new H,Sd=new Be;class ni{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=pa.subVectors(n,t).cross(Md.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(pa),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Sd.getNormalMatrix(e),s=this.coplanarPoint(pa).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let yd=0;class Ns extends Ai{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yd++}),this.uuid=Ds(),this.name="",this.type="Material",this.blending=Es,this.side=bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vc,this.blendDst=Gc,this.blendEquation=Yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=As,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Vu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yr,this.stencilZFail=Yr,this.stencilZPass=Yr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){ze(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new $e().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ni().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ze().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ze().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const kn=new H,ma=new H,Zs=new H,Js=new H;class bd{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,kn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=kn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(kn.copy(this.origin).addScaledVector(this.direction,t),kn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ma.copy(e).add(t).multiplyScalar(.5),Zs.copy(t).sub(e).normalize(),Js.copy(this.origin).sub(ma);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Zs),o=Js.dot(this.direction),l=-Js.dot(Zs),c=Js.lengthSq(),h=Math.abs(1-a*a);let d,u,g,_;if(h>0)if(d=a*l-o,u=a*o-l,_=r*h,d>=0)if(u>=-_)if(u<=_){const M=1/h;d*=M,u*=M,g=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;else u<=-_?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c):u<=_?(d=0,u=Math.min(Math.max(-r,-l),r),g=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(ma).addScaledVector(Zs,u),g}intersectSphere(e,t){if(e.radius<0)return null;kn.subVectors(e.center,this.origin);const n=kn.dot(this.direction),s=kn.dot(kn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,kn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,g=e.z-a.z,_=t.x-a.x,M=t.y-a.y,m=t.z-a.z,f=n.x-a.x,y=n.y-a.y,R=n.z-a.z,w=Math.abs(l),T=Math.abs(c),E=Math.abs(h);let p,S,U,C,N,O,P,V,W,j,B,ee;if(w>=T&&w>=E?(U=l,O=d,W=_,ee=f,l>=0?(p=c,S=h,C=u,N=g,P=M,V=m,j=y,B=R):(p=h,S=c,C=g,N=u,P=m,V=M,j=R,B=y)):T>=E?(U=c,O=u,W=M,ee=y,c>=0?(p=h,S=l,C=g,N=d,P=m,V=_,j=R,B=f):(p=l,S=h,C=d,N=g,P=_,V=m,j=f,B=R)):(U=h,O=g,W=m,ee=R,h>=0?(p=l,S=c,C=d,N=u,P=_,V=M,j=f,B=y):(p=c,S=l,C=u,N=d,P=M,V=_,j=y,B=f)),U===0)return null;const Y=p/U,te=S/U,fe=1/U,Se=C-Y*O,ke=N-te*O,$=P-Y*W,ge=V-te*W,ye=j-Y*ee,Le=B-te*ee,me=ye*ge-Le*$,Oe=Se*Le-ke*ye,mt=$*ke-ge*Se;if(s){if(me<0||Oe<0||mt<0)return null}else if((me<0||Oe<0||mt<0)&&(me>0||Oe>0||mt>0))return null;const Ie=me+Oe+mt;if(Ie===0)return null;const tt=fe*(me*O+Oe*W+mt*ee);return(Ie>0?tt<0:tt>0)?null:this.at(tt/Ie,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class yi extends Ns{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=Lo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Wl=new ht,gi=new bd,Qs=new Is,Xl=new H,js=new H,er=new H,tr=new H,Yl=new H,ql=new H,Kl=new H,nr=new Ze,ir=new Ze,sr=new Ze,ga=new pt,rr=new pt,$l=new H,ar=new H;class zt extends $t{constructor(e=new ci,t=new yi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){rr.setScalar(0);for(let c=0,h=a.length;c<h;c++){const d=l[c];d!==0&&(ga.fromBufferAttribute(a[c],t),o?rr.addScaledVector(ga,d):rr.addScaledVector(ga.sub(n),d))}n.add(rr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Qs.copy(n.boundingSphere),Qs.applyMatrix4(r),gi.copy(e.ray).recast(e.near),!(Qs.containsPoint(gi.origin)===!1&&(gi.intersectSphere(Qs,Xl)===null||gi.origin.distanceToSquared(Xl)>(e.far-e.near)**2))&&(Wl.copy(r).invert(),gi.copy(e.ray).applyMatrix4(Wl),!(n.boundingBox!==null&&gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,gi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,g=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,M=u.length;_<M;_++){const m=u[_],f=a[m.materialIndex],y=Math.max(m.start,g.start),R=Math.min(o.count,Math.min(m.start+m.count,g.start+g.count));for(let w=y,T=R;w<T;w+=3){const E=o.getX(w),p=o.getX(w+1),S=o.getX(w+2);s=or(this,f,e,n,c,h,d,E,p,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,g.start),M=Math.min(o.count,g.start+g.count);for(let m=_,f=M;m<f;m+=3){const y=o.getX(m),R=o.getX(m+1),w=o.getX(m+2);s=or(this,a,e,n,c,h,d,y,R,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,M=u.length;_<M;_++){const m=u[_],f=a[m.materialIndex],y=Math.max(m.start,g.start),R=Math.min(l.count,Math.min(m.start+m.count,g.start+g.count));for(let w=y,T=R;w<T;w+=3){const E=w,p=w+1,S=w+2;s=or(this,f,e,n,c,h,d,E,p,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,g.start),M=Math.min(l.count,g.start+g.count);for(let m=_,f=M;m<f;m+=3){const y=m,R=m+1,w=m+2;s=or(this,a,e,n,c,h,d,y,R,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function Ed(i,e,t,n,s,r,a,o){let l;if(e.side===Qt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===bi,o),l===null)return null;ar.copy(o),ar.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ar);return c<t.near||c>t.far?null:{distance:c,point:ar.clone(),object:i}}function or(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,js),i.getVertexAttribute("position",l,er),i.getVertexAttribute("position",c,tr);const h=Ed(i,e,t,n,js,er,tr,$l);if(h){const d=new H;ri.getBarycoord($l,js,er,tr,d),s&&(i.getVertexAttribute("uv",o,nr),i.getVertexAttribute("uv",l,ir),i.getVertexAttribute("uv",c,sr),h.uv=new Ze().addScaledVector(nr,d.x).addScaledVector(ir,d.y).addScaledVector(sr,d.z)),r&&(i.getVertexAttribute("uv1",o,nr),i.getVertexAttribute("uv1",l,ir),i.getVertexAttribute("uv1",c,sr),h.uv1=new Ze().addScaledVector(nr,d.x).addScaledVector(ir,d.y).addScaledVector(sr,d.z)),a&&(i.getVertexAttribute("normal",o,Yl),i.getVertexAttribute("normal",l,ql),i.getVertexAttribute("normal",c,Kl),h.normal=new H().addScaledVector(Yl,d.x).addScaledVector(ql,d.y).addScaledVector(Kl,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new H,materialIndex:0};ri.getNormal(js,er,tr,u.normal),h.face=u,h.barycoord=d}return h}class fh extends kt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=xt,h=xt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zl extends ai{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Hi=new ht,Jl=new ht,lr=[],Ql=new Ri,wd=new ht,fs=new zt,ps=new Is;class So extends zt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Zl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,wd)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ri),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Hi),Ql.copy(e.boundingBox).applyMatrix4(Hi),this.boundingBox.union(Ql)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Is),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Hi),ps.copy(e.boundingSphere).applyMatrix4(Hi),this.boundingSphere.union(ps)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(fs.geometry=this.geometry,fs.material=this.material,fs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ps.copy(this.boundingSphere),ps.applyMatrix4(n),e.ray.intersectsSphere(ps)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Hi),Jl.multiplyMatrices(n,Hi),fs.matrixWorld=Jl,fs.raycast(e,lr);for(let a=0,o=lr.length;a<o;a++){const l=lr[a];l.instanceId=r,l.object=this,t.push(l)}lr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Zl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new fh(new Float32Array(s*this.count),s,this.count,No,dn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const _i=new Is,Td=new Ze(.5,.5),cr=new H;class Ps{constructor(e=new ni,t=new ni,n=new ni,s=new ni,r=new ni,a=new ni){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=wn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],g=r[7],_=r[8],M=r[9],m=r[10],f=r[11],y=r[12],R=r[13],w=r[14],T=r[15];if(s[0].setComponents(c-a,g-h,f-_,T-y).normalize(),s[1].setComponents(c+a,g+h,f+_,T+y).normalize(),s[2].setComponents(c+o,g+d,f+M,T+R).normalize(),s[3].setComponents(c-o,g-d,f-M,T-R).normalize(),n)s[4].setComponents(l,u,m,w).normalize(),s[5].setComponents(c-l,g-u,f-m,T-w).normalize();else if(s[4].setComponents(c-l,g-u,f-m,T-w).normalize(),t===wn)s[5].setComponents(c+l,g+u,f+m,T+w).normalize();else if(t===Ls)s[5].setComponents(l,u,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),_i.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),_i.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(_i)}intersectsSprite(e){_i.center.set(0,0,0);const t=Td.distanceTo(e.center);return _i.radius=.7071067811865476+t,_i.applyMatrix4(e.matrixWorld),this.intersectsSphere(_i)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(cr.x=s.normal.x>0?e.max.x:e.min.x,cr.y=s.normal.y>0?e.max.y:e.min.y,cr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(cr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const jl=new ht;class Ho{constructor(){this.coordinateSystem=wn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];jl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ps),n[s].setFromProjectionMatrix(jl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ps),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Ho().copy(this)}}class ph extends kt{constructor(e=[],t=oi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Ad extends kt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ns extends kt{constructor(e,t,n=Nn,s,r,a,o=xt,l=xt,c,h=Kn,d=1){if(h!==Kn&&h!==Vn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new zo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class mh extends ns{constructor(e,t=Nn,n=oi,s,r,a=xt,o=xt,l,c=Kn){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class gh extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ci extends ci{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let u=0,g=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new mn(c,3)),this.setAttribute("normal",new mn(h,3)),this.setAttribute("uv",new mn(d,2));function _(M,m,f,y,R,w,T,E,p,S,U){const C=w/p,N=T/S,O=w/2,P=T/2,V=E/2,W=p+1,j=S+1;let B=0,ee=0;const Y=new H;for(let te=0;te<j;te++){const fe=te*N-P;for(let Se=0;Se<W;Se++){const ke=Se*C-O;Y[M]=ke*y,Y[m]=fe*R,Y[f]=V,c.push(Y.x,Y.y,Y.z),Y[M]=0,Y[m]=0,Y[f]=E>0?1:-1,h.push(Y.x,Y.y,Y.z),d.push(Se/p),d.push(1-te/S),B+=1}}for(let te=0;te<S;te++)for(let fe=0;fe<p;fe++){const Se=u+fe+W*te,ke=u+fe+W*(te+1),$=u+(fe+1)+W*(te+1),ge=u+(fe+1)+W*te;l.push(Se,ke,ge),l.push(ke,$,ge),ee+=6}o.addGroup(g,ee,U),g+=ee,u+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ci(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Vo extends ci{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],u=[],g=[];let _=0;const M=[],m=n/2;let f=0;y(),a===!1&&(e>0&&R(!0),t>0&&R(!1)),this.setIndex(h),this.setAttribute("position",new mn(d,3)),this.setAttribute("normal",new mn(u,3)),this.setAttribute("uv",new mn(g,2));function y(){const w=new H,T=new H;let E=0;const p=(t-e)/n;for(let S=0;S<=r;S++){const U=[],C=S/r,N=C*(t-e)+e;for(let O=0;O<=s;O++){const P=O/s,V=P*l+o,W=Math.sin(V),j=Math.cos(V);T.x=N*W,T.y=-C*n+m,T.z=N*j,d.push(T.x,T.y,T.z),w.set(W,p,j).normalize(),u.push(w.x,w.y,w.z),g.push(P,1-C),U.push(_++)}M.push(U)}for(let S=0;S<s;S++)for(let U=0;U<r;U++){const C=M[U][S],N=M[U+1][S],O=M[U+1][S+1],P=M[U][S+1];(e>0||U!==0)&&(h.push(C,N,P),E+=3),(t>0||U!==r-1)&&(h.push(N,O,P),E+=3)}c.addGroup(f,E,0),f+=E}function R(w){const T=_,E=new Ze,p=new H;let S=0;const U=w===!0?e:t,C=w===!0?1:-1;for(let O=1;O<=s;O++)d.push(0,m*C,0),u.push(0,C,0),g.push(.5,.5),_++;const N=_;for(let O=0;O<=s;O++){const V=O/s*l+o,W=Math.cos(V),j=Math.sin(V);p.x=U*j,p.y=m*C,p.z=U*W,d.push(p.x,p.y,p.z),u.push(0,C,0),E.x=W*.5+.5,E.y=j*.5*C+.5,g.push(E.x,E.y),_++}for(let O=0;O<s;O++){const P=T+O,V=N+O;w===!0?h.push(V,V+1,P):h.push(V+1,V,P),S+=3}c.addGroup(f,S,w===!0?1:2),f+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vo(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Us extends ci{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,g=[],_=[],M=[],m=[];for(let f=0;f<h;f++){const y=f*u-a;for(let R=0;R<c;R++){const w=R*d-r;_.push(w,-y,0),M.push(0,0,1),m.push(R/o),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let y=0;y<o;y++){const R=y+c*f,w=y+c*(f+1),T=y+1+c*(f+1),E=y+1+c*f;g.push(R,w,E),g.push(w,T,E)}this.setIndex(g),this.setAttribute("position",new mn(_,3)),this.setAttribute("normal",new mn(M,3)),this.setAttribute("uv",new mn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Us(e.width,e.height,e.widthSegments,e.heightSegments)}}function is(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(ec(s))s.isRenderTargetTexture?(ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ec(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Yt(i){const e={};for(let t=0;t<i.length;t++){const n=is(i[t]);for(const s in n)e[s]=n[s]}return e}function ec(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Rd(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _h(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}const Cd={clone:is,merge:Yt};var Ld=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Pd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ti extends Ns{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ld,this.fragmentShader=Pd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=is(e.uniforms),this.uniformsGroups=Rd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new $e().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"v3":this.uniforms[n].value=new H().fromArray(s.value);break;case"v4":this.uniforms[n].value=new pt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Be().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Dd extends Ti{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class yr extends Ns{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new Ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=Lo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Id extends Ns{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ku,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Nd extends Ns{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class vh extends $t{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Ud extends vh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const _a=new ht,tc=new H,nc=new H;class Fd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ze(512,512),this.mapType=rn,this.map=null,this.mapPass=null,this.matrix=new ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ps,this._frameExtents=new Ze(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;tc.setFromMatrixPosition(e.matrixWorld),t.position.copy(tc),nc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(nc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){_a.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(_a,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ls||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(_a)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const hr=new H,ur=new rs,Rn=new H;class xh extends $t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ht,this.projectionMatrix=new ht,this.projectionMatrixInverse=new ht,this.coordinateSystem=wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(hr,ur,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hr,ur,Rn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(hr,ur,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hr,ur,Rn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const ei=new H,ic=new Ze,sc=new Ze;class En extends xh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=xo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(qr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return xo*2*Math.atan(Math.tan(qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ei.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ei.x,ei.y).multiplyScalar(-e/ei.z),ei.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ei.x,ei.y).multiplyScalar(-e/ei.z)}getViewSize(e,t){return this.getViewBounds(e,ic,sc),t.subVectors(sc,ic)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(qr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Mh extends xh{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Od extends Fd{constructor(){super(new Mh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Bd extends vh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.target=new $t,this.shadow=new Od}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Vi=-90,Gi=1;class Go extends $t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new En(Vi,Gi,e,t);s.layers=this.layers,this.add(s);const r=new En(Vi,Gi,e,t);r.layers=this.layers,this.add(r);const a=new En(Vi,Gi,e,t);a.layers=this.layers,this.add(a);const o=new En(Vi,Gi,e,t);o.layers=this.layers,this.add(o);const l=new En(Vi,Gi,e,t);l.layers=this.layers,this.add(l);const c=new En(Vi,Gi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ls)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=M,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,g),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class zd extends En{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function rc(i,e,t,n){const s=kd(n);switch(t){case nh:return i*e;case No:return i*e/s.components*s.byteLength;case Uo:return i*e/s.components*s.byteLength;case wi:return i*e*2/s.components*s.byteLength;case Fo:return i*e*2/s.components*s.byteLength;case ih:return i*e*3/s.components*s.byteLength;case Pn:return i*e*4/s.components*s.byteLength;case Oo:return i*e*4/s.components*s.byteLength;case vr:case xr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Mr:case Sr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Va:case Wa:return Math.max(i,16)*Math.max(e,8)/4;case Ha:case Ga:return Math.max(i,8)*Math.max(e,8)/2;case Xa:case Ya:case Ka:case $a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case qa:case wr:case Za:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ja:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case eo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case to:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case no:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case io:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case so:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ro:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case oo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case lo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case co:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ho:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case uo:case fo:case po:return Math.ceil(i/4)*Math.ceil(e/4)*16;case mo:case go:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Tr:case _o:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function kd(i){switch(i){case rn:case Qc:return{byteLength:1,components:1};case Cs:case jc:case Un:return{byteLength:2,components:1};case Do:case Io:return{byteLength:2,components:4};case Nn:case Po:case dn:return{byteLength:4,components:1};case eh:case th:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Co}}));typeof window<"u"&&(window.__THREE__?ze("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Co);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Sh(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Hd(i){const e=new WeakMap;function t(l,c){const h=l.array,d=l.usage,u=h.byteLength,g=i.createBuffer();i.bindBuffer(c,g),i.bufferData(c,h,d),l.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=i.HALF_FLOAT;else if(h instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){const d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let g=0;for(let _=1;_<u.length;_++){const M=u[g],m=u[_];m.start<=M.start+M.count+1?M.count=Math.max(M.count,m.start+m.count-M.start):(++g,u[g]=m)}u.length=g+1;for(let _=0,M=u.length;_<M;_++){const m=u[_];i.bufferSubData(h,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Vd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gd=`#ifdef USE_ALPHAHASH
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
#endif`,Wd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Xd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Kd=`#ifdef USE_AOMAP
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
#endif`,$d=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zd=`#ifdef USE_BATCHING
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
#endif`,Jd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ef=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,tf=`#ifdef USE_IRIDESCENCE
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
#endif`,nf=`#ifdef USE_BUMPMAP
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
#endif`,sf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,rf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,af=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,of=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,lf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,cf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,hf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,uf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,df=`#define PI 3.141592653589793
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
} // validated`,ff=`vec3 transformedNormal = objectNormal;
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
#endif`,pf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_f=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vf="gl_FragColor = linearToOutputTexel( gl_FragColor );",xf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Mf=`#ifdef USE_ENVMAP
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
#endif`,Sf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,yf=`#ifdef USE_ENVMAP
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
#endif`,bf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ef=`#ifdef USE_ENVMAP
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
#endif`,wf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Af=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Rf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cf=`#ifdef USE_GRADIENTMAP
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
}`,Lf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Df=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,If=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Nf=`#ifdef USE_ANISOTROPY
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
#endif`,Uf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ff=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Of=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zf=`PhysicalMaterial material;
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
#endif`,kf=`uniform sampler2D dfgLUT;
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
}`,Hf=`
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
#endif`,Vf=`#if defined( RE_IndirectDiffuse )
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
#endif`,Gf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Wf=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Xf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Yf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$f=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Qf=`#if defined( USE_POINTS_UV )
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
#endif`,jf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ep=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,tp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,np=`#if defined( USE_MORPHCOLORS )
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
#endif`,ip=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sp=`#ifdef USE_MORPHTARGETS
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
#endif`,rp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ap=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,op=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,lp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,up=`#ifdef USE_NORMALMAP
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
#endif`,dp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_p=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,vp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,xp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Mp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,bp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ep=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,wp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Tp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ap=`float getShadowMask() {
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
}`,Rp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Cp=`#ifdef USE_SKINNING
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
#endif`,Lp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pp=`#ifdef USE_SKINNING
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
#endif`,Dp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ip=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Np=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Up=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Fp=`#ifdef USE_TRANSMISSION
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
#endif`,Op=`#ifdef USE_TRANSMISSION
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
#endif`,Bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Vp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gp=`uniform sampler2D t2D;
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
}`,Wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xp=`uniform float backgroundBlurriness;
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
}`,Yp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kp=`#include <common>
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
}`,$p=`#if DEPTH_PACKING == 3200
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
}`,Zp=`#define DISTANCE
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
}`,Jp=`#define DISTANCE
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
}`,Qp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,jp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,em=`uniform float scale;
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
}`,tm=`uniform vec3 diffuse;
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
}`,nm=`#include <common>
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
}`,im=`uniform vec3 diffuse;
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
}`,sm=`#define LAMBERT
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
}`,rm=`#define LAMBERT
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
}`,am=`#define MATCAP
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
}`,om=`#define MATCAP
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
}`,lm=`#define NORMAL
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
}`,cm=`#define NORMAL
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
}`,hm=`#define PHONG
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
}`,um=`#define PHONG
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
}`,dm=`#define STANDARD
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
}`,fm=`#define STANDARD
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
}`,pm=`#define TOON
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
}`,mm=`#define TOON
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
}`,gm=`uniform float size;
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
}`,_m=`uniform vec3 diffuse;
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
}`,vm=`#include <common>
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
}`,xm=`uniform vec3 color;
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
}`,Mm=`uniform float rotation;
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
}`,Sm=`uniform vec3 diffuse;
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
}`,Ye={alphahash_fragment:Vd,alphahash_pars_fragment:Gd,alphamap_fragment:Wd,alphamap_pars_fragment:Xd,alphatest_fragment:Yd,alphatest_pars_fragment:qd,aomap_fragment:Kd,aomap_pars_fragment:$d,batching_pars_vertex:Zd,batching_vertex:Jd,begin_vertex:Qd,beginnormal_vertex:jd,bsdfs:ef,iridescence_fragment:tf,bumpmap_pars_fragment:nf,clipping_planes_fragment:sf,clipping_planes_pars_fragment:rf,clipping_planes_pars_vertex:af,clipping_planes_vertex:of,color_fragment:lf,color_pars_fragment:cf,color_pars_vertex:hf,color_vertex:uf,common:df,defaultnormal_vertex:ff,displacementmap_pars_vertex:pf,displacementmap_vertex:mf,emissivemap_fragment:gf,emissivemap_pars_fragment:_f,colorspace_fragment:vf,colorspace_pars_fragment:xf,envmap_fragment:Mf,envmap_common_pars_fragment:Sf,envmap_pars_fragment:yf,envmap_pars_vertex:bf,envmap_physical_pars_fragment:Nf,envmap_vertex:Ef,fog_vertex:wf,fog_pars_vertex:Tf,fog_fragment:Af,fog_pars_fragment:Rf,gradientmap_pars_fragment:Cf,lightmap_pars_fragment:Lf,lights_lambert_fragment:Pf,lights_lambert_pars_fragment:Df,lights_pars_begin:If,lights_toon_fragment:Uf,lights_toon_pars_fragment:Ff,lights_phong_fragment:Of,lights_phong_pars_fragment:Bf,lights_physical_fragment:zf,lights_physical_pars_fragment:kf,lights_fragment_begin:Hf,lights_fragment_maps:Vf,lights_fragment_end:Gf,lightprobes_pars_fragment:Wf,logdepthbuf_fragment:Xf,logdepthbuf_pars_fragment:Yf,logdepthbuf_pars_vertex:qf,logdepthbuf_vertex:Kf,map_fragment:$f,map_pars_fragment:Zf,map_particle_fragment:Jf,map_particle_pars_fragment:Qf,metalnessmap_fragment:jf,metalnessmap_pars_fragment:ep,morphinstance_vertex:tp,morphcolor_vertex:np,morphnormal_vertex:ip,morphtarget_pars_vertex:sp,morphtarget_vertex:rp,normal_fragment_begin:ap,normal_fragment_maps:op,normal_pars_fragment:lp,normal_pars_vertex:cp,normal_vertex:hp,normalmap_pars_fragment:up,clearcoat_normal_fragment_begin:dp,clearcoat_normal_fragment_maps:fp,clearcoat_pars_fragment:pp,iridescence_pars_fragment:mp,opaque_fragment:gp,packing:_p,premultiplied_alpha_fragment:vp,project_vertex:xp,dithering_fragment:Mp,dithering_pars_fragment:Sp,roughnessmap_fragment:yp,roughnessmap_pars_fragment:bp,shadowmap_pars_fragment:Ep,shadowmap_pars_vertex:wp,shadowmap_vertex:Tp,shadowmask_pars_fragment:Ap,skinbase_vertex:Rp,skinning_pars_vertex:Cp,skinning_vertex:Lp,skinnormal_vertex:Pp,specularmap_fragment:Dp,specularmap_pars_fragment:Ip,tonemapping_fragment:Np,tonemapping_pars_fragment:Up,transmission_fragment:Fp,transmission_pars_fragment:Op,uv_pars_fragment:Bp,uv_pars_vertex:zp,uv_vertex:kp,worldpos_vertex:Hp,background_vert:Vp,background_frag:Gp,backgroundCube_vert:Wp,backgroundCube_frag:Xp,cube_vert:Yp,cube_frag:qp,depth_vert:Kp,depth_frag:$p,distance_vert:Zp,distance_frag:Jp,equirect_vert:Qp,equirect_frag:jp,linedashed_vert:em,linedashed_frag:tm,meshbasic_vert:nm,meshbasic_frag:im,meshlambert_vert:sm,meshlambert_frag:rm,meshmatcap_vert:am,meshmatcap_frag:om,meshnormal_vert:lm,meshnormal_frag:cm,meshphong_vert:hm,meshphong_frag:um,meshphysical_vert:dm,meshphysical_frag:fm,meshtoon_vert:pm,meshtoon_frag:mm,points_vert:gm,points_frag:_m,shadow_vert:vm,shadow_frag:xm,sprite_vert:Mm,sprite_frag:Sm};class Wo extends In{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ph(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ci(5,5,5),r=new Ti({name:"CubemapFromEquirect",uniforms:is(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qt,blending:Ji});r.uniforms.tEquirect.value=t;const a=new zt(s,r),o=t.minFilter;return t.minFilter===es&&(t.minFilter=Kt),new Go(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class yh{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Go(1,10,null),this._boxMesh=new zt(new Ci(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===oi||e.mapping===Ei?(this._cubemapMaterial===null&&(this._cubemapMaterial=oc(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ac(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=oc(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ac(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Lr(i,e,t){return new Wo(i,{minFilter:es,generateMipmaps:e,type:Un,colorSpace:Ar,depthBuffer:t})}function as(i,e,t){return new Ti({name:i,uniforms:e,vertexShader:Ye.cube_vert,fragmentShader:t,side:Qt,blending:Ji,depthTest:!1,depthWrite:!1})}function ac(i){return as(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function oc(i){return as(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const ym=256,lc=256,bm=512;class Em{constructor(e){this._cubeMapGenerator=new yh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Mo(6/r),16),ym),o=Math.min(2*a,lc),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Lr(a,!1,!1),n.texture.minFilter=Kt);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=wm());const u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===oi||e.mapping===Ei?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Mo(s),lc),bm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Lr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function wm(){return as("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const xe={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Ln={basic:{uniforms:Yt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:Yt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new $e(0)},envMapIntensity:{value:1}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:Yt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:Yt([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:Yt([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:Yt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:Yt([xe.points,xe.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:Yt([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:Yt([xe.common,xe.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:Yt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:Yt([xe.sprite,xe.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distance:{uniforms:Yt([xe.common,xe.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distance_vert,fragmentShader:Ye.distance_frag},shadow:{uniforms:Yt([xe.lights,xe.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};Ln.physical={uniforms:Yt([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const dr={r:0,b:0,g:0},Tm=new ht,bh=new Be;bh.set(-1,0,0,0,1,0,0,0,1);function Am(i,e,t,n,s,r){const a=new $e(0);let o=s===!0?0:1,l,c,h=null,d=0,u=null,g=new WeakMap,_=null;function M(T){let E=T.isScene===!0?T.background:null;if(E&&E.isTexture){const p=E.mapping;(p===oi||p===Ei||p===gr||p===_r)&&T.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=m(T):E=e.get(E)}return E}function m(T){const E=T.background;let p=g.get(T);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},g.set(T,p));const S=T.backgroundBlurriness;if(p.texture!==E||p.version!==E.pmremVersion||p.blurriness!==S){const U=E.image;if(!(U&&(E.isCubeTexture===!0?U.length===6&&U.includes(void 0)===!1:U.height>0)))return null;_===null&&(_=new Em(i)),p.renderTarget=_.fromTexture(E,S,p.renderTarget),p.texture!==E&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),E.addEventListener("dispose",p.onTextureDispose),p.texture=E),p.version=E.pmremVersion,p.blurriness=S}return p.renderTarget.texture}function f(T){let E=!1;const p=M(T);p===null?R(a,o):p&&p.isColor&&(R(p,1),E=!0);const S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(T,E){const p=M(E);p&&p.isCubeTexture?(c===void 0&&(c=new zt(new Ci(1,1,1),new Ti({name:"BackgroundCubeMaterial",uniforms:is(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,U,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=p,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Tm.makeRotationFromEuler(E.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(bh),c.material.toneMapped=je.getTransfer(p.colorSpace)!==rt,(h!==p||d!==p.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=p,d=p.version,u=i.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):p&&p.isTexture&&(l===void 0&&(l=new zt(new Us(2,2),new Ti({name:"BackgroundMaterial",uniforms:is(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=p,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=je.getTransfer(p.colorSpace)!==rt,p.matrixAutoUpdate===!0&&p.updateMatrix(),l.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||d!==p.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=p,d=p.version,u=i.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function R(T,E){T.getRGB(dr,_h(i)),t.buffers.color.setClear(dr.r,dr.g,dr.b,E,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),g=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(T,E=1){a.set(T),o=E,R(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,R(a,o)},render:f,addToRenderList:y,dispose:w}}function Rm(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function o(N,O,P,V,W){let j=!1;const B=d(N,V,P,O);r!==B&&(r=B,c(r.object)),j=g(N,V,P,W),j&&_(N,V,P,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,w(N,O,P,V),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(N){return i.bindVertexArray(N)}function h(N){return i.deleteVertexArray(N)}function d(N,O,P,V){const W=V.wireframe===!0;let j=n[O.id];j===void 0&&(j={},n[O.id]=j);const B=N.isInstancedMesh===!0?N.id:0;let ee=j[B];ee===void 0&&(ee={},j[B]=ee);let Y=ee[P.id];Y===void 0&&(Y={},ee[P.id]=Y);let te=Y[W];return te===void 0&&(te=u(l()),Y[W]=te),te}function u(N){const O=[],P=[],V=[];for(let W=0;W<t;W++)O[W]=0,P[W]=0,V[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:P,attributeDivisors:V,object:N,attributes:{},index:null}}function g(N,O,P,V){const W=r.attributes,j=O.attributes;let B=0;const ee=P.getAttributes();for(const Y in ee)if(ee[Y].location>=0){const fe=W[Y];let Se=j[Y];if(Se===void 0&&(Y==="instanceMatrix"&&N.instanceMatrix&&(Se=N.instanceMatrix),Y==="instanceColor"&&N.instanceColor&&(Se=N.instanceColor)),fe===void 0||fe.attribute!==Se||Se&&fe.data!==Se.data)return!0;B++}return r.attributesNum!==B||r.index!==V}function _(N,O,P,V){const W={},j=O.attributes;let B=0;const ee=P.getAttributes();for(const Y in ee)if(ee[Y].location>=0){let fe=j[Y];fe===void 0&&(Y==="instanceMatrix"&&N.instanceMatrix&&(fe=N.instanceMatrix),Y==="instanceColor"&&N.instanceColor&&(fe=N.instanceColor));const Se={};Se.attribute=fe,fe&&fe.data&&(Se.data=fe.data),W[Y]=Se,B++}r.attributes=W,r.attributesNum=B,r.index=V}function M(){const N=r.newAttributes;for(let O=0,P=N.length;O<P;O++)N[O]=0}function m(N){f(N,0)}function f(N,O){const P=r.newAttributes,V=r.enabledAttributes,W=r.attributeDivisors;P[N]=1,V[N]===0&&(i.enableVertexAttribArray(N),V[N]=1),W[N]!==O&&(i.vertexAttribDivisor(N,O),W[N]=O)}function y(){const N=r.newAttributes,O=r.enabledAttributes;for(let P=0,V=O.length;P<V;P++)O[P]!==N[P]&&(i.disableVertexAttribArray(P),O[P]=0)}function R(N,O,P,V,W,j,B){B===!0?i.vertexAttribIPointer(N,O,P,W,j):i.vertexAttribPointer(N,O,P,V,W,j)}function w(N,O,P,V){M();const W=V.attributes,j=P.getAttributes(),B=O.defaultAttributeValues;for(const ee in j){const Y=j[ee];if(Y.location>=0){let te=W[ee];if(te===void 0&&(ee==="instanceMatrix"&&N.instanceMatrix&&(te=N.instanceMatrix),ee==="instanceColor"&&N.instanceColor&&(te=N.instanceColor)),te!==void 0){const fe=te.normalized,Se=te.itemSize,ke=e.get(te);if(ke===void 0)continue;const $=ke.buffer,ge=ke.type,ye=ke.bytesPerElement,Le=ge===i.INT||ge===i.UNSIGNED_INT||te.gpuType===Po;if(te.isInterleavedBufferAttribute){const me=te.data,Oe=me.isInterleavedBuffer===!0?me.stride:me.itemSize,mt=te.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let Ie=0;Ie<Y.locationSize;Ie++)f(Y.location+Ie,me.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Ie=0;Ie<Y.locationSize;Ie++)m(Y.location+Ie);i.bindBuffer(i.ARRAY_BUFFER,$);for(let Ie=0;Ie<Y.locationSize;Ie++)R(Y.location+Ie,Se/Y.locationSize,ge,fe,Oe*ye,(mt+Se/Y.locationSize*Ie)*ye,Le)}else{if(te.isInstancedBufferAttribute){for(let me=0;me<Y.locationSize;me++)f(Y.location+me,te.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let me=0;me<Y.locationSize;me++)m(Y.location+me);i.bindBuffer(i.ARRAY_BUFFER,$);for(let me=0;me<Y.locationSize;me++)R(Y.location+me,Se/Y.locationSize,ge,fe,Se*ye,Se/Y.locationSize*me*ye,Le)}}else if(B!==void 0){const fe=B[ee];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(Y.location,fe);break;case 3:i.vertexAttrib3fv(Y.location,fe);break;case 4:i.vertexAttrib4fv(Y.location,fe);break;default:i.vertexAttrib1fv(Y.location,fe)}}}}y()}function T(){U();for(const N in n){const O=n[N];for(const P in O){const V=O[P];for(const W in V){const j=V[W];for(const B in j)h(j[B].object),delete j[B];delete V[W]}}delete n[N]}}function E(N){if(n[N.id]===void 0)return;const O=n[N.id];for(const P in O){const V=O[P];for(const W in V){const j=V[W];for(const B in j)h(j[B].object),delete j[B];delete V[W]}}delete n[N.id]}function p(N){for(const O in n){const P=n[O];for(const V in P){const W=P[V];if(W[N.id]===void 0)continue;const j=W[N.id];for(const B in j)h(j[B].object),delete j[B];delete W[N.id]}}}function S(N){for(const O in n){const P=n[O],V=N.isInstancedMesh===!0?N.id:0,W=P[V];if(W!==void 0){for(const j in W){const B=W[j];for(const ee in B)h(B[ee].object),delete B[ee];delete W[j]}delete P[V],Object.keys(P).length===0&&delete n[O]}}}function U(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:U,resetDefaultState:C,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfObject:S,releaseStatesOfProgram:p,initAttributes:M,enableAttribute:m,disableUnusedAttributes:y}}function Cm(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let g=0;g<h;g++)u+=c[g];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Lm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==Pn&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){const S=p===Un&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==rn&&p!==dn&&!S&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(ze("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),R=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:g,maxVertexTextures:_,maxTextureSize:M,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:y,maxVaryings:R,maxFragmentUniforms:w,maxSamples:T,samples:E}}function Pm(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new ni,o=new Be,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const g=d.length!==0||u||n!==0||s;return s=u,n=d.length,g},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,g){const _=d.clippingPlanes,M=d.clipIntersection,m=d.clipShadows,f=i.get(d);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{const y=r?0:n,R=y*4;let w=f.clippingState||null;l.value=w,w=h(_,u,R,g);for(let T=0;T!==R;++T)w[T]=t[T];f.clippingState=w,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,g,_){const M=d!==null?d.length:0;let m=null;if(M!==0){if(m=l.value,_!==!0||m===null){const f=g+M*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<f)&&(m=new Float32Array(f));for(let R=0,w=g;R!==M;++R,w+=4)a.copy(d[R]).applyMatrix4(y,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,m}}const cc=256,Dm=3,Im=20,Eh=256,wh=16,Nm=3,Um=new H,Fm=new $e;class Pr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new yh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Um}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,u=l.autoClearColor,g=l.autoClearDepth,_=l.autoClearStencil,M=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(e.background=l.getClearColor(Fm));const m=new Go(n,s,h);return m.position.copy(o),m.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=g,l.autoClearStencil=_,e.background=M,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(cc,Mo(e))}_fromTexture(e,t){e.mapping===oi||e.mapping===Ei?this._setSize(e.image.length===0?cc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Lr(e,!1,!1),n=Math.log2(e)-Dm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Lr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Om(),this._integrationMaterial=Bm());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/wh);for(let a=0;a<=n;a++){const o=Pr.lodToRoughness(a,n);if(a>n-Nm)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Eh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=zm());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function Om(){return as("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Eh}u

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
	`)}function Bm(){return as("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:wh}},`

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
	`)}function zm(){return as("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Im}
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
	`)}function km(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,g=!1){return u==null?null:g?a(u):r(u)}function r(u){if(u&&u.isTexture){const g=u.mapping;if(g===gr||g===_r)if(e.has(u)){const _=e.get(u).texture;return o(_,u.mapping)}else{const _=u.image;if(_&&_.height>0){const M=new Wo(_.height);return M.fromEquirectangularTexture(i,u),e.set(u,M),u.addEventListener("dispose",c),o(M.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const g=u.mapping,_=g===gr||g===_r,M=g===oi||g===Ei;if(_||M){let m=t.get(u);const f=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==f)return n===null&&(n=new Pr(i)),m=_?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{const y=u.image;return _&&y&&y.height>0||M&&y&&l(y)?(n===null&&(n=new Pr(i)),m=_?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,g){return g===gr?u.mapping=oi:g===_r&&(u.mapping=Ei),u}function l(u){let g=0;const _=6;for(let M=0;M<_;M++)u[M]!==void 0&&g++;return g===_}function c(u){const g=u.target;g.removeEventListener("dispose",c);const _=e.get(g);_!==void 0&&(e.delete(g),_.dispose())}function h(u){const g=u.target;g.removeEventListener("dispose",h);const _=t.get(g);_!==void 0&&(t.delete(g),_.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function Hm(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Xn("WebGLRenderer: "+n+" extension not supported."),s}}}function Vm(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(const m in _.attributes)e.remove(_.attributes[m]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);const M=r.get(_);M&&(e.remove(M),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,M){return s[M.id]!==void 0||(M.addEventListener("dispose",o),s[M.id]=new WeakRef(M),a.register(M,M.id,M),t.memory.geometries++),M}function h(_){const M=_.attributes;for(const m in M)e.update(M[m],i.ARRAY_BUFFER)}function d(_){const M=_.index,m=_.attributes.position;let f=0;if(m===void 0)return;const y=M!==null?M.count:m.count-1,R=m.count>=65535?dh:uh,w=new R(Math.ceil(y/3)*6,1),T=w.array;if(M!==null){const p=M.array;f=M.version;for(let S=0,U=0;S<y;S+=3){const C=p[S+0],N=p[S+1],O=p[S+2];T[U++]=C,T[U++]=N,T[U++]=N,T[U++]=O,T[U++]=O,T[U++]=C}}else{f=m.version;for(let p=0,S=0;p<y;p+=3){const U=p+0,C=p+1,N=p+2;T[S++]=U,T[S++]=C,T[S++]=C,T[S++]=N,T[S++]=N,T[S++]=U}}w.version=f;const E=r.get(_);E&&e.remove(E),r.set(_,w)}function u(_){const M=r.get(_);if(M){const m=_.index;m!==null&&M.version<m.version&&d(_)}else d(_);return r.get(_)}function g(){for(const _ in s){const M=s[_].deref();M!==void 0&&l(M)}}return{get:c,update:h,getWireframeAttribute:u,dispose:g}}function Gm(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),t.update(u,n,1)}function c(d,u,g){g!==0&&(i.drawElementsInstanced(n,u,r,d*a,g),t.update(u,n,g))}function h(d,u,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,g);let M=0;for(let m=0;m<g;m++)M+=u[m];t.update(M,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Wm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:it("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Xm(i,e,t){const n=new WeakMap,s=new pt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let C=function(){S.dispose(),n.delete(o),o.removeEventListener("dispose",C)};var g=C;u!==void 0&&u.texture.dispose();const _=o.morphAttributes.position!==void 0,M=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],R=o.morphAttributes.color||[];let w=0;_===!0&&(w=1),M===!0&&(w=2),m===!0&&(w=3);let T=o.attributes.position.count*w,E=1;T>e.maxTextureSize&&(E=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);const p=new Float32Array(T*E*4*d),S=new lh(p,T,E,d);S.type=dn,S.needsUpdate=!0;const U=w*4;for(let N=0;N<d;N++){const O=f[N],P=y[N],V=R[N],W=T*E*4*N;for(let j=0;j<O.count;j++){const B=j*U;_===!0&&(s.fromBufferAttribute(O,j),p[W+B+0]=s.x,p[W+B+1]=s.y,p[W+B+2]=s.z,p[W+B+3]=0),M===!0&&(s.fromBufferAttribute(P,j),p[W+B+4]=s.x,p[W+B+5]=s.y,p[W+B+6]=s.z,p[W+B+7]=0),m===!0&&(s.fromBufferAttribute(V,j),p[W+B+8]=s.x,p[W+B+9]=s.y,p[W+B+10]=s.z,p[W+B+11]=V.itemSize===4?s.w:1)}}u={count:d,texture:S,size:new Ze(T,E)},n.set(o,u),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let _=0;for(let m=0;m<c.length;m++)_+=c[m];const M=o.morphTargetsRelative?1:1-_;l.getUniforms().setValue(i,"morphTargetBaseInfluence",M),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Ym(i,e,t,n,s){let r=new WeakMap;function a(c){const h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const g=c.skeleton;r.get(g)!==h&&(g.update(),r.set(g,h))}return u}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const qm={[Wc]:"LINEAR_TONE_MAPPING",[Xc]:"REINHARD_TONE_MAPPING",[Yc]:"CINEON_TONE_MAPPING",[qc]:"ACES_FILMIC_TONE_MAPPING",[$c]:"AGX_TONE_MAPPING",[Zc]:"NEUTRAL_TONE_MAPPING",[Kc]:"CUSTOM_TONE_MAPPING"};function Km(i,e,t,n,s,r){const a=new In(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new ci;h.setAttribute("position",new mn([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new mn([0,2,0,0,2,0],2));const d=new Dd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new zt(h,d),g=new Mh(-1,1,1,-1,0,1);let _=null,M=null,m=!1,f,y=null,R=[],w=!1,T=performance.now();this.setSize=function(E,p){a.setSize(E,p),o!==null&&o.setSize(E,p),l!==null&&l.setSize(E,p);for(let S=0;S<R.length;S++){const U=R[S];U.setSize&&U.setSize(E,p)}},this.setEffects=function(E){R=E,w=R.length>0&&R[0].isRenderPass===!0;const p=a.width,S=a.height;R.length>0&&o===null&&(o=new In(p,S,{type:Un,depthBuffer:!1,stencilBuffer:!1}),l=new In(p,S,{type:Un,depthBuffer:!1,stencilBuffer:!1}));const U=s===!0&&R.some(C=>C.needsDepthTexture===!0);U!==(a.depthTexture!==null)&&(U===!0&&c===null&&(c=new ns(p,S),r===!0&&(c.format=Vn,c.type=ts)),a.dispose(),a.depthTexture=U?c:null,a.resolveDepthBuffer=U,a.storeMultisampledDepthBuffer=U);for(let C=0;C<R.length;C++){const N=R[C];N.setSize&&N.setSize(p,S),U&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(E,p){if(m||E.toneMapping===Yn&&R.length===0)return!1;if(y=p,p!==null){const S=p.width,U=p.height;(a.width!==S||a.height!==U)&&this.setSize(S,U)}return w===!1&&E.setRenderTarget(a),f=E.toneMapping,E.toneMapping=Yn,!0},this.hasRenderPass=function(){return w},this.end=function(E){E.toneMapping=f,m=!0;const p=performance.now(),S=(p-T)/1e3;T=p;let U=a,C=o;for(let N=0;N<R.length;N++){const O=R[N];O.enabled!==!1&&(O.render(E,C,U,S),O.needsSwap!==!1&&(U=C,C=C===o?l:o))}if(_!==E.outputColorSpace||M!==E.toneMapping){_=E.outputColorSpace,M=E.toneMapping,d.defines={},je.getTransfer(_)===rt&&(d.defines.SRGB_TRANSFER="");const N=qm[M];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=U.texture,E.setRenderTarget(y),E.render(u,g),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const Th=new kt,Ah=new ns(1,1),Rh=new mh(1),Ch=new lh,Lh=new od,Ph=new ph,hc=[],uc=[],dc=new Float32Array(16),fc=new Float32Array(9),pc=new Float32Array(4);function os(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=hc[s];if(r===void 0&&(r=new Float32Array(s),hc[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Rt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ct(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Fr(i,e){let t=uc[e];t===void 0&&(t=new Int32Array(e),uc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function $m(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Zm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2fv(this.addr,e),Ct(t,e)}}function Jm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;i.uniform3fv(this.addr,e),Ct(t,e)}}function Qm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4fv(this.addr,e),Ct(t,e)}}function jm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;pc.set(n),i.uniformMatrix2fv(this.addr,!1,pc),Ct(t,n)}}function e0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;fc.set(n),i.uniformMatrix3fv(this.addr,!1,fc),Ct(t,n)}}function t0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;dc.set(n),i.uniformMatrix4fv(this.addr,!1,dc),Ct(t,n)}}function n0(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function i0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2iv(this.addr,e),Ct(t,e)}}function s0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;i.uniform3iv(this.addr,e),Ct(t,e)}}function r0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4iv(this.addr,e),Ct(t,e)}}function a0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function o0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2uiv(this.addr,e),Ct(t,e)}}function l0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;i.uniform3uiv(this.addr,e),Ct(t,e)}}function c0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4uiv(this.addr,e),Ct(t,e)}}function Or(i){return i.version===0&&(i.compareFunction=ah,i.needsUpdate=!0),i}function h0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Or(Ah):r=Th,t.setTexture2D(e||r,s)}function u0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Lh,s)}function d0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Or(Rh):r=Ph,t.setTextureCube(e||r,s)}function f0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Ch,s)}function p0(i){switch(i){case 5126:return $m;case 35664:return Zm;case 35665:return Jm;case 35666:return Qm;case 35674:return jm;case 35675:return e0;case 35676:return t0;case 5124:case 35670:return n0;case 35667:case 35671:return i0;case 35668:case 35672:return s0;case 35669:case 35673:return r0;case 5125:return a0;case 36294:return o0;case 36295:return l0;case 36296:return c0;case 35678:case 36198:case 36298:case 36306:case 35682:return h0;case 35679:case 36299:case 36307:return u0;case 35680:case 36300:case 36308:case 36293:return d0;case 36289:case 36303:case 36311:case 36292:return f0}}function m0(i,e){i.uniform1fv(this.addr,e)}function g0(i,e){const t=os(e,this.size,2);i.uniform2fv(this.addr,t)}function _0(i,e){const t=os(e,this.size,3);i.uniform3fv(this.addr,t)}function v0(i,e){const t=os(e,this.size,4);i.uniform4fv(this.addr,t)}function x0(i,e){const t=os(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function M0(i,e){const t=os(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function S0(i,e){const t=os(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function y0(i,e){i.uniform1iv(this.addr,e)}function b0(i,e){i.uniform2iv(this.addr,e)}function E0(i,e){i.uniform3iv(this.addr,e)}function w0(i,e){i.uniform4iv(this.addr,e)}function T0(i,e){i.uniform1uiv(this.addr,e)}function A0(i,e){i.uniform2uiv(this.addr,e)}function R0(i,e){i.uniform3uiv(this.addr,e)}function C0(i,e){i.uniform4uiv(this.addr,e)}function L0(i,e,t){const n=this.cache,s=e.length,r=Fr(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Or(Ah):a=Th;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function P0(i,e,t){const n=this.cache,s=e.length,r=Fr(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Lh,r[a])}function D0(i,e,t){const n=this.cache,s=e.length,r=Fr(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Or(Rh):a=Ph;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function I0(i,e,t){const n=this.cache,s=e.length,r=Fr(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Ch,r[a])}function N0(i){switch(i){case 5126:return m0;case 35664:return g0;case 35665:return _0;case 35666:return v0;case 35674:return x0;case 35675:return M0;case 35676:return S0;case 5124:case 35670:return y0;case 35667:case 35671:return b0;case 35668:case 35672:return E0;case 35669:case 35673:return w0;case 5125:return T0;case 36294:return A0;case 36295:return R0;case 36296:return C0;case 35678:case 36198:case 36298:case 36306:case 35682:return L0;case 35679:case 36299:case 36307:return P0;case 35680:case 36300:case 36308:case 36293:return D0;case 36289:case 36303:case 36311:case 36292:return I0}}class U0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=p0(t.type)}}class F0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=N0(t.type)}}class O0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const va=/(\w+)(\])?(\[|\.)?/g;function mc(i,e){i.seq.push(e),i.map[e.id]=e}function B0(i,e,t){const n=i.name,s=n.length;for(va.lastIndex=0;;){const r=va.exec(n),a=va.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){mc(t,c===void 0?new U0(o,i,e):new F0(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new O0(o),mc(t,d)),t=d}}}class br{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);B0(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function gc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const z0=37297;let k0=0;function H0(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const _c=new Be;function V0(i){je._getMatrix(_c,je.workingColorSpace,i);const e=`mat3( ${_c.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(i)){case Rr:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function vc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+H0(i.getShaderSource(e),o)}else return r}function G0(i,e){const t=V0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const W0={[Wc]:"Linear",[Xc]:"Reinhard",[Yc]:"Cineon",[qc]:"ACESFilmic",[$c]:"AgX",[Zc]:"Neutral",[Kc]:"Custom"};function X0(i,e){const t=W0[e];return t===void 0?(ze("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const fr=new H;function Y0(){je.getLuminanceCoefficients(fr);const i=fr.x.toFixed(4),e=fr.y.toFixed(4),t=fr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function q0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ss).join(`
`)}function K0(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function $0(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Ss(i){return i!==""}function xc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Mc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Z0=/^[ \t]*#include +<([\w\d./]+)>/gm;function yo(i){return i.replace(Z0,J0)}function J0(i,e){const t=Ye[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return yo(t)}const Q0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Sc(i){return i.replace(Q0,j0)}function j0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yc(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const eg={[bs]:"SHADOWMAP_TYPE_PCF",[Ms]:"SHADOWMAP_TYPE_VSM"};function tg(i){return eg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const ng={[Ei]:"ENVMAP_MODE_REFRACTION"};function ig(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":ng[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const sg={[Lo]:"ENVMAP_BLENDING_MULTIPLY",[Ou]:"ENVMAP_BLENDING_MIX",[Bu]:"ENVMAP_BLENDING_ADD"};function rg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":sg[i.combine]||"ENVMAP_BLENDING_NONE"}function ag(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=tg(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ig(t),d=rg(t),u=q0(t),g=K0(r),_=s.createProgram();let M,m,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ss).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ss).join(`
`),m.length>0&&(m+=`
`)):(M=[yc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ss).join(`
`),m=[yc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Yn?"#define TONE_MAPPING":"",t.toneMapping!==Yn?Ye.tonemapping_pars_fragment:"",t.toneMapping!==Yn?X0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,G0("linearToOutputTexel",t.outputColorSpace),Y0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ss).join(`
`)),a=yo(a),a=xc(a,t),a=Mc(a,t),o=yo(o),o=xc(o,t),o=Mc(o,t),a=Sc(a),o=Sc(o),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,M=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",t.glslVersion===Ll?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ll?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=f+M+a,R=f+m+o,w=gc(s,s.VERTEX_SHADER,y),T=gc(s,s.FRAGMENT_SHADER,R);s.attachShader(_,w),s.attachShader(_,T),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(C){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(_)||"",O=s.getShaderInfoLog(w)||"",P=s.getShaderInfoLog(T)||"",V=N.trim(),W=O.trim(),j=P.trim();let B=!0,ee=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,w,T);else{const Y=vc(s,w,"vertex"),te=vc(s,T,"fragment");it("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+V+`
`+Y+`
`+te)}else V!==""?ze("WebGLProgram: Program Info Log:",V):(W===""||j==="")&&(ee=!1);ee&&(C.diagnostics={runnable:B,programLog:V,vertexShader:{log:W,prefix:M},fragmentShader:{log:j,prefix:m}})}s.deleteShader(w),s.deleteShader(T),p=new br(s,_),S=$0(s,_)}let p;this.getUniforms=function(){return p===void 0&&E(this),p};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let U=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(_,z0)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=k0++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=T,this}let og=0;class lg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new cg(e),t.set(e,n)),n}}class cg{constructor(e){this.id=og++,this.code=e,this.usedTimes=0}}function hg(i){return i===wi||i===wr||i===Tr}function ug(i,e,t,n,s,r){const a=new ch,o=new lg,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(p){return l.add(p),p===0?"uv":`uv${p}`}function _(p,S,U,C,N,O){const P=C.fog,V=N.geometry,W=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?C.environment:null,j=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,B=e.get(p.envMap||W,j),ee=u[p.type];let Y=n.precision;p.precision!==null&&(Y=n.getMaxPrecision(p.precision),Y!==p.precision&&ze("WebGLProgram.getParameters:",p.precision,"not supported, using",Y,"instead."));const te=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,fe=te!==void 0?te.length:0;let Se=0;V.morphAttributes.position!==void 0&&(Se=1),V.morphAttributes.normal!==void 0&&(Se=2),V.morphAttributes.color!==void 0&&(Se=3);let ke,$,ge,ye;if(ee){const ve=Ln[ee];ke=ve.vertexShader,$=ve.fragmentShader}else{ke=p.vertexShader,$=p.fragmentShader;const ve=o.getVertexShaderStage(p),Xe=o.getFragmentShaderStage(p);o.update(p,ve,Xe),ge=ve.id,ye=Xe.id}const Le=i.getRenderTarget(),me=i.state.buffers.depth.getReversed(),Oe=N.isInstancedMesh===!0,mt=N.isBatchedMesh===!0,Ie=!!p.map,tt=!!p.matcap,at=!!B,qe=at&&B.isPMREMTexture===!0,ut=!!p.aoMap,gt=!!p.lightMap,Ht=!!p.bumpMap&&p.wireframe===!1,lt=!!p.normalMap,It=!!p.displacementMap,Mt=!!p.emissiveMap,Nt=!!p.metalnessMap,Vt=!!p.roughnessMap,Zt=p.anisotropy>0,I=p.clearcoat>0,Gt=p.diffuseRoughness>0,G=p.dispersion>0,ae=p.retroreflectivity>0,J=p.iridescence>0,He=p.sheen>0,Ae=p.transmission>0,Ce=Zt&&!!p.anisotropyMap,b=I&&!!p.clearcoatMap,v=I&&!!p.clearcoatNormalMap,F=I&&!!p.clearcoatRoughnessMap,ne=Gt&&!!p.diffuseRoughnessMap,Q=J&&!!p.iridescenceMap,le=J&&!!p.iridescenceThicknessMap,he=He&&!!p.sheenColorMap,K=He&&!!p.sheenRoughnessMap,Z=!!p.specularMap,ce=!!p.specularColorMap,be=!!p.specularIntensityMap,A=Ae&&!!p.transmissionMap,q=Ae&&!!p.thicknessMap,ie=!!p.gradientMap,oe=!!p.alphaMap,pe=p.alphaTest>0,_e=!!p.alphaHash,Ne=!!p.extensions;let se=Yn;p.toneMapped&&(Le===null||Le.isXRRenderTarget===!0)&&(se=i.toneMapping);const Ve=qe?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Re={shaderID:ee,shaderType:p.type,shaderName:p.name,vertexShader:ke,fragmentShader:$,defines:p.defines,customVertexShaderID:ge,customFragmentShaderID:ye,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:Y,batching:mt,batchingColor:mt&&N._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&N.instanceColor!==null,instancingMorph:Oe&&N.morphTexture!==null,outputColorSpace:Le===null?i.outputColorSpace:Le.isXRRenderTarget===!0?Le.texture.colorSpace:je.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Ie,matcap:tt,envMap:at,envMapMode:at&&B.mapping,envMapPMREM:qe,envMapMaxLod:qe?Ve.length-1:null,envMapSize:qe?Ve[0].width:null,aoMap:ut,lightMap:gt,bumpMap:Ht,normalMap:lt,displacementMap:It,emissiveMap:Mt,normalMapObjectSpace:lt&&p.normalMapType===Hu,normalMapTangentSpace:lt&&p.normalMapType===vo,packedNormalMap:lt&&p.normalMapType===vo&&hg(p.normalMap.format),metalnessMap:Nt,roughnessMap:Vt,anisotropy:Zt,anisotropyMap:Ce,clearcoat:I,clearcoatMap:b,clearcoatNormalMap:v,clearcoatRoughnessMap:F,diffuseRoughness:Gt,diffuseRoughnessMap:ne,dispersion:G,retroreflection:ae,iridescence:J,iridescenceMap:Q,iridescenceThicknessMap:le,sheen:He,sheenColorMap:he,sheenRoughnessMap:K,specularMap:Z,specularColorMap:ce,specularIntensityMap:be,transmission:Ae,transmissionMap:A,thicknessMap:q,gradientMap:ie,opaque:p.transparent===!1&&p.blending===Es&&p.alphaToCoverage===!1,alphaMap:oe,alphaTest:pe,alphaHash:_e,combine:p.combine,mapUv:Ie&&g(p.map.channel),aoMapUv:ut&&g(p.aoMap.channel),lightMapUv:gt&&g(p.lightMap.channel),bumpMapUv:Ht&&g(p.bumpMap.channel),normalMapUv:lt&&g(p.normalMap.channel),displacementMapUv:It&&g(p.displacementMap.channel),emissiveMapUv:Mt&&g(p.emissiveMap.channel),metalnessMapUv:Nt&&g(p.metalnessMap.channel),roughnessMapUv:Vt&&g(p.roughnessMap.channel),anisotropyMapUv:Ce&&g(p.anisotropyMap.channel),clearcoatMapUv:b&&g(p.clearcoatMap.channel),clearcoatNormalMapUv:v&&g(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:F&&g(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&g(p.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&g(p.iridescenceMap.channel),iridescenceThicknessMapUv:le&&g(p.iridescenceThicknessMap.channel),sheenColorMapUv:he&&g(p.sheenColorMap.channel),sheenRoughnessMapUv:K&&g(p.sheenRoughnessMap.channel),specularMapUv:Z&&g(p.specularMap.channel),specularColorMapUv:ce&&g(p.specularColorMap.channel),specularIntensityMapUv:be&&g(p.specularIntensityMap.channel),transmissionMapUv:A&&g(p.transmissionMap.channel),thicknessMapUv:q&&g(p.thicknessMap.channel),alphaMapUv:oe&&g(p.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(lt||Zt),vertexNormals:!!V.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!V.attributes.uv&&(Ie||oe),fog:!!P,useFog:p.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||V.attributes.normal===void 0&&lt===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:me,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:V.attributes.position!==void 0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Se,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(ve=>ve.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:se,decodeVideoTexture:Ie&&p.map.isVideoTexture===!0&&je.getTransfer(p.map.colorSpace)===rt,decodeVideoTextureEmissive:Mt&&p.emissiveMap.isVideoTexture===!0&&je.getTransfer(p.emissiveMap.colorSpace)===rt,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===Hn,flipSided:p.side===Qt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Ne&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ne&&p.extensions.multiDraw===!0||mt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Re.vertexUv1s=l.has(1),Re.vertexUv2s=l.has(2),Re.vertexUv3s=l.has(3),l.clear(),Re}function M(p){const S=[];if(p.shaderID?S.push(p.shaderID):(S.push(p.customVertexShaderID),S.push(p.customFragmentShaderID)),p.defines!==void 0)for(const U in p.defines)S.push(U),S.push(p.defines[U]);return p.isRawShaderMaterial===!1&&(m(S,p),f(S,p)),S.push(p.customProgramCacheKey),S.join()}function m(p,S){p.push(S.precision),p.push(S.outputColorSpace),p.push(S.envMapMode),p.push(S.envMapPMREM),p.push(S.envMapMaxLod),p.push(S.envMapSize),p.push(S.mapUv),p.push(S.alphaMapUv),p.push(S.lightMapUv),p.push(S.aoMapUv),p.push(S.bumpMapUv),p.push(S.normalMapUv),p.push(S.displacementMapUv),p.push(S.emissiveMapUv),p.push(S.metalnessMapUv),p.push(S.roughnessMapUv),p.push(S.anisotropyMapUv),p.push(S.clearcoatMapUv),p.push(S.clearcoatNormalMapUv),p.push(S.clearcoatRoughnessMapUv),p.push(S.diffuseRoughnessMapUv),p.push(S.iridescenceMapUv),p.push(S.iridescenceThicknessMapUv),p.push(S.sheenColorMapUv),p.push(S.sheenRoughnessMapUv),p.push(S.specularMapUv),p.push(S.specularColorMapUv),p.push(S.specularIntensityMapUv),p.push(S.transmissionMapUv),p.push(S.thicknessMapUv),p.push(S.combine),p.push(S.fogExp2),p.push(S.sizeAttenuation),p.push(S.morphTargetsCount),p.push(S.numSunLights),p.push(S.numDirLights),p.push(S.numPointLights),p.push(S.numSpotLights),p.push(S.numSpotLightMaps),p.push(S.numHemiLights),p.push(S.numRectAreaLights),p.push(S.numSunLightShadows),p.push(S.numDirLightShadows),p.push(S.numPointLightShadows),p.push(S.numSpotLightShadows),p.push(S.numSpotLightShadowsWithMaps),p.push(S.numLightProbeGrids),p.push(S.shadowMapType),p.push(S.toneMapping),p.push(S.numClippingPlanes),p.push(S.numClipIntersection),p.push(S.depthPacking)}function f(p,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function y(p){const S=u[p.type];let U;if(S){const C=Ln[S];U=Cd.clone(C.uniforms)}else U=p.uniforms;return U}function R(p,S){let U=h.get(S);return U!==void 0?++U.usedTimes:(U=new ag(i,S,p,s),c.push(U),h.set(S,U)),U}function w(p){if(--p.usedTimes===0){const S=c.indexOf(p);c[S]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function T(p){o.remove(p)}function E(){o.dispose()}return{getParameters:_,getProgramCacheKey:M,getUniforms:y,acquireProgram:R,releaseProgram:w,releaseShaderCache:T,programs:c,dispose:E}}function dg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function fg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function bc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Ec(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let g=0;return u.isInstancedMesh&&(g+=2),u.isSkinnedMesh&&(g+=1),g}function o(u,g,_,M,m,f){let y=i[e];return y===void 0?(y={id:u.id,object:u,geometry:g,material:_,materialVariant:a(u),groupOrder:M,renderOrder:u.renderOrder,z:m,group:f},i[e]=y):(y.id=u.id,y.object=u,y.geometry=g,y.material=_,y.materialVariant=a(u),y.groupOrder=M,y.renderOrder=u.renderOrder,y.z=m,y.group=f),e++,y}function l(u,g,_,M,m,f,y){y.reversedDepth===!0&&(m=-m);const R=o(u,g,_,M,m,f);_.transmission>0?n.push(R):_.transparent===!0?s.push(R):t.push(R)}function c(u,g,_,M,m,f){const y=o(u,g,_,M,m,f);_.transmission>0?n.unshift(y):_.transparent===!0?s.unshift(y):t.unshift(y)}function h(u,g){t.length>1&&t.sort(u||fg),n.length>1&&n.sort(g||bc),s.length>1&&s.sort(g||bc)}function d(){for(let u=e,g=i.length;u<g;u++){const _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function pg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new Ec,i.set(n,[a])):s>=r.length?(a=new Ec,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function mg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new H,color:new $e};break;case"SpotLight":t={position:new H,direction:new H,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new H,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new H,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new H,halfWidth:new H,halfHeight:new H};break}return i[e.id]=t,t}}}function gg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let _g=0;function vg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function xg(i){const e=new mg,t=gg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new H,r=new ht,a=new ht;function o(c){let h=0,d=0,u=0,g=0,_=0,M=0,m=0,f=0,y=0,R=0,w=0,T=0,E=0,p=0,S=0,U=0;c.sort(vg);for(let N=0,O=c.length;N<O;N++){const P=c[N],V=P.color,W=P.intensity,j=P.distance;let B=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===wi?B=P.shadow.map.texture:B=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=V.r*W,d+=V.g*W,u+=V.b*W;else if(P.isSunLight){const ee=e.get(P);if(ee.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,te=t.get(P);te.shadowIntensity=Y.intensity,te.shadowBias=Y.bias,te.shadowNormalBias=Y.normalBias,te.shadowRadius=Y.radius,te.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[_]=te,n.sunShadowMap[_]=B;const fe=Y.getViewportCount();for(let Se=0;Se<fe;Se++)n.sunShadowMatrix[M+Se]=Y.getMatrix(Se),n.sunShadowCascade[M+Se]=Y._cascadeData[Se];M+=fe,_++}n.sun[g]=ee,g++}else if(P.isDirectionalLight){const ee=e.get(P);if(ee.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,te=t.get(P);te.shadowIntensity=Y.intensity,te.shadowBias=Y.bias,te.shadowNormalBias=Y.normalBias,te.shadowRadius=Y.radius,te.shadowMapSize=Y.mapSize,n.directionalShadow[m]=te,n.directionalShadowMap[m]=B,n.directionalShadowMatrix[m]=P.shadow.matrix,T++}n.directional[m]=ee,m++}else if(P.isSpotLight){const ee=e.get(P);ee.position.setFromMatrixPosition(P.matrixWorld),ee.color.copy(V).multiplyScalar(W),ee.distance=j,ee.coneCos=Math.cos(P.angle),ee.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),ee.decay=P.decay,n.spot[y]=ee;const Y=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,Y.updateMatrices(P),P.castShadow&&U++),n.spotLightMatrix[y]=Y.matrix,P.castShadow){const te=t.get(P);te.shadowIntensity=Y.intensity,te.shadowBias=Y.bias,te.shadowNormalBias=Y.normalBias,te.shadowRadius=Y.radius,te.shadowMapSize=Y.mapSize,n.spotShadow[y]=te,n.spotShadowMap[y]=B,p++}y++}else if(P.isRectAreaLight){const ee=e.get(P);ee.color.copy(V).multiplyScalar(W),ee.halfWidth.set(P.width*.5,0,0),ee.halfHeight.set(0,P.height*.5,0),n.rectArea[R]=ee,R++}else if(P.isPointLight){const ee=e.get(P);if(ee.color.copy(P.color).multiplyScalar(P.intensity),ee.distance=P.distance,ee.decay=P.decay,P.castShadow){const Y=P.shadow,te=t.get(P);te.shadowIntensity=Y.intensity,te.shadowBias=Y.bias,te.shadowNormalBias=Y.normalBias,te.shadowRadius=Y.radius,te.shadowMapSize=Y.mapSize,te.shadowCameraNear=Y.camera.near,te.shadowCameraFar=Y.camera.far,n.pointShadow[f]=te,n.pointShadowMap[f]=B,n.pointShadowMatrix[f]=P.shadow.matrix,E++}n.point[f]=ee,f++}else if(P.isHemisphereLight){const ee=e.get(P);ee.skyColor.copy(P.color).multiplyScalar(W),ee.groundColor.copy(P.groundColor).multiplyScalar(W),n.hemi[w]=ee,w++}}R>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xe.LTC_FLOAT_1,n.rectAreaLTC2=xe.LTC_FLOAT_2):(n.rectAreaLTC1=xe.LTC_HALF_1,n.rectAreaLTC2=xe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const C=n.hash;(C.sunLength!==g||C.directionalLength!==m||C.pointLength!==f||C.spotLength!==y||C.rectAreaLength!==R||C.hemiLength!==w||C.numSunShadows!==_||C.numDirectionalShadows!==T||C.numPointShadows!==E||C.numSpotShadows!==p||C.numSpotMaps!==S)&&(n.sun.length=g,n.directional.length=m,n.spot.length=y,n.rectArea.length=R,n.point.length=f,n.hemi.length=w,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+S-U,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=U,C.sunLength=g,C.directionalLength=m,C.pointLength=f,C.spotLength=y,C.rectAreaLength=R,C.hemiLength=w,C.numSunShadows=_,C.numDirectionalShadows=T,C.numPointShadows=E,C.numSpotShadows=p,C.numSpotMaps=S,n.version=_g++)}function l(c,h){let d=0,u=0,g=0,_=0,M=0,m=0;const f=h.matrixWorldInverse;for(let y=0,R=c.length;y<R;y++){const w=c[y];if(w.isSunLight){const T=n.sun[d];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(f),d++}else if(w.isDirectionalLight){const T=n.directional[u];T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),u++}else if(w.isSpotLight){const T=n.spot[_];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(f),T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),_++}else if(w.isRectAreaLight){const T=n.rectArea[M];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(f),a.identity(),r.copy(w.matrixWorld),r.premultiply(f),a.extractRotation(r),T.halfWidth.set(w.width*.5,0,0),T.halfHeight.set(0,w.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),M++}else if(w.isPointLight){const T=n.point[g];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(f),g++}else if(w.isHemisphereLight){const T=n.hemi[m];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(f),m++}}}return{setup:o,setupView:l,state:n}}function wc(i){const e=new xg(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Mg(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new wc(i),e.set(s,[o])):r>=a.length?(o=new wc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Sg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yg=`uniform sampler2D shadow_pass;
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
}`,bg=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],Eg=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],Tc=new ht,ms=new H,xa=new H;function wg(i,e,t){let n=new Ps;const s=new Ze,r=new Ze,a=new pt,o=new Id,l=new Nd,c={},h=t.maxTextureSize,d={[bi]:Qt,[Qt]:bi,[Hn]:Hn},u=new Ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:Sg,fragmentShader:yg}),g=u.clone();g.defines.HORIZONTAL_PASS=1;const _=new ci;_.setAttribute("position",new ai(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new zt(_,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=bs;let f=this.type;this.render=function(E,p,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===vu&&(ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=bs);const U=i.getRenderTarget(),C=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Ji),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const P=f!==this.type;P&&p.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(W=>W.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,W=E.length;V<W;V++){const j=E[V],B=j.shadow;if(B===void 0){ze("WebGLShadowMap:",j,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const ee=B.getFrameExtents();s.multiply(ee),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ee.x),s.x=r.x*ee.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ee.y),s.y=r.y*ee.y,B.mapSize.y=r.y));const Y=i.state.buffers.depth.getReversed();if(B.camera._reversedDepth=Y,B.map===null||P===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Ms){if(j.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new In(s.x,s.y,{format:wi,type:Un,minFilter:Kt,magFilter:Kt,generateMipmaps:!1}),B.map.texture.name=j.name+".shadowMap",B.map.depthTexture=new ns(s.x,s.y,dn),B.map.depthTexture.name=j.name+".shadowMapDepth",B.map.depthTexture.format=Kn,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=xt,B.map.depthTexture.magFilter=xt}else j.isPointLight?(B.map=new Wo(s.x),B.map.depthTexture=new mh(s.x,Nn)):(B.map=new In(s.x,s.y),B.map.depthTexture=new ns(s.x,s.y,Nn)),B.map.depthTexture.name=j.name+".shadowMap",B.map.depthTexture.format=Kn,this.type===bs?(B.map.depthTexture.compareFunction=Y?rh:sh,B.map.depthTexture.minFilter=Kt,B.map.depthTexture.magFilter=Kt):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=xt,B.map.depthTexture.magFilter=xt);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);const te=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();j.isPointLight!==!0&&B.updateMatrices(j,S);const fe=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:S.layers;for(let Se=0;Se<te;Se++){const ke=B.getCamera(Se);if(j.isPointLight){const $=B.camera,ge=B.matrix,ye=j.distance||$.far;ye!==$.far&&($.far=ye,$.updateProjectionMatrix()),ms.setFromMatrixPosition(j.matrixWorld),$.position.copy(ms),xa.copy($.position),xa.add(bg[Se]),$.up.copy(Eg[Se]),$.lookAt(xa),$.updateMatrixWorld(),ge.makeTranslation(-ms.x,-ms.y,-ms.z),Tc.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Tc,$.coordinateSystem,$.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)i.setRenderTarget(B.map,Se),i.clear();else{Se===0&&(i.setRenderTarget(B.map),i.clear());const $=B.getViewport(Se);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),O.viewport(a)}n=B.getFrustum(Se),w(p,S,ke,j,fe,this.type)}B.isPointLightShadow!==!0&&this.type===Ms&&y(B,S),B.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(U,C,N)};function y(E,p){const S=e.update(M);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,g.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,g.needsUpdate=!0),E.mapPass===null?E.mapPass=new In(s.x,s.y,{format:wi,type:Un}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(p,null,S,u,M,null),g.uniforms.shadow_pass.value=E.mapPass.texture,g.uniforms.resolution.value.set(E.map.width,E.map.height),g.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(p,null,S,g,M,null)}function R(E,p,S,U){let C=null;const N=S.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(N!==void 0)C=N;else if(C=S.isPointLight===!0?l:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){const O=C.uuid,P=p.uuid;let V=c[O];V===void 0&&(V={},c[O]=V);let W=V[P];W===void 0&&(W=C.clone(),V[P]=W,p.addEventListener("dispose",T)),C=W}if(C.visible=p.visible,C.wireframe=p.wireframe,U===Ms?C.side=p.shadowSide!==null?p.shadowSide:p.side:C.side=p.shadowSide!==null?p.shadowSide:d[p.side],C.alphaMap=p.alphaMap,C.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,C.map=p.map,C.clipShadows=p.clipShadows,C.clippingPlanes=p.clippingPlanes,C.clipIntersection=p.clipIntersection,C.displacementMap=p.displacementMap,C.displacementScale=p.displacementScale,C.displacementBias=p.displacementBias,C.wireframeLinewidth=p.wireframeLinewidth,C.linewidth=p.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const O=i.properties.get(C);O.light=S}return C}function w(E,p,S,U,C,N){if(E.visible===!1)return;if(E.layers.test(C)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&N===Ms)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,E.matrixWorld);const V=e.update(E),W=E.material;if(Array.isArray(W)){const j=V.groups;for(let B=0,ee=j.length;B<ee;B++){const Y=j[B],te=W[Y.materialIndex];if(te&&te.visible){const fe=R(E,te,U,N);E.onBeforeShadow(i,E,p,S,V,fe,Y),i.renderBufferDirect(S,null,V,fe,E,Y),E.onAfterShadow(i,E,p,S,V,fe,Y)}}}else if(W.visible){const j=R(E,W,U,N);E.onBeforeShadow(i,E,p,S,V,j,null),i.renderBufferDirect(S,null,V,j,E,null),E.onAfterShadow(i,E,p,S,V,j,null)}}const P=E.children;for(let V=0,W=P.length;V<W;V++)w(P[V],p,S,U,C,N)}function T(E){E.target.removeEventListener("dispose",T);for(const S in c){const U=c[S],C=E.target.uuid;C in U&&(U[C].dispose(),delete U[C])}}}function Tg(i,e){function t(){let A=!1;const q=new pt;let ie=null;const oe=new pt(0,0,0,0);return{setMask:function(pe){ie!==pe&&!A&&(i.colorMask(pe,pe,pe,pe),ie=pe)},setLocked:function(pe){A=pe},setClear:function(pe,_e,Ne,se,Ve){Ve===!0&&(pe*=se,_e*=se,Ne*=se),q.set(pe,_e,Ne,se),oe.equals(q)===!1&&(i.clearColor(pe,_e,Ne,se),oe.copy(q))},reset:function(){A=!1,ie=null,oe.set(-1,0,0,0)}}}function n(){let A=!1,q=!1,ie=null,oe=null,pe=null;return{setReversed:function(_e){if(q!==_e){const Ne=e.get("EXT_clip_control");_e?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT),q=_e;const se=pe;pe=null,this.setClear(se)}},getReversed:function(){return q},setTest:function(_e){_e?me(i.DEPTH_TEST):Oe(i.DEPTH_TEST)},setMask:function(_e){ie!==_e&&!A&&(i.depthMask(_e),ie=_e)},setFunc:function(_e){if(q&&(_e=Qu[_e]),oe!==_e){switch(_e){case Ia:i.depthFunc(i.NEVER);break;case Na:i.depthFunc(i.ALWAYS);break;case Ua:i.depthFunc(i.LESS);break;case As:i.depthFunc(i.LEQUAL);break;case Fa:i.depthFunc(i.EQUAL);break;case Oa:i.depthFunc(i.GEQUAL);break;case Ba:i.depthFunc(i.GREATER);break;case za:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=_e}},setLocked:function(_e){A=_e},setClear:function(_e){pe!==_e&&(pe=_e,q&&(_e=1-_e),i.clearDepth(_e))},reset:function(){A=!1,ie=null,oe=null,pe=null,q=!1}}}function s(){let A=!1,q=null,ie=null,oe=null,pe=null,_e=null,Ne=null,se=null,Ve=null;return{setTest:function(Re){A||(Re?me(i.STENCIL_TEST):Oe(i.STENCIL_TEST))},setMask:function(Re){q!==Re&&!A&&(i.stencilMask(Re),q=Re)},setFunc:function(Re,ve,Xe){(ie!==Re||oe!==ve||pe!==Xe)&&(i.stencilFunc(Re,ve,Xe),ie=Re,oe=ve,pe=Xe)},setOp:function(Re,ve,Xe){(_e!==Re||Ne!==ve||se!==Xe)&&(i.stencilOp(Re,ve,Xe),_e=Re,Ne=ve,se=Xe)},setLocked:function(Re){A=Re},setClear:function(Re){Ve!==Re&&(i.clearStencil(Re),Ve=Re)},reset:function(){A=!1,q=null,ie=null,oe=null,pe=null,_e=null,Ne=null,se=null,Ve=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let h={},d={},u={},g=new WeakMap,_=[],M=null,m=!1,f=null,y=null,R=null,w=null,T=null,E=null,p=null,S=new $e(0,0,0),U=0,C=!1,N=null,O=null,P=null,V=null,W=null;const j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,ee=0;const Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(Y)[1]),B=ee>=1):Y.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),B=ee>=2);let te=null,fe={};const Se=i.getParameter(i.SCISSOR_BOX),ke=i.getParameter(i.VIEWPORT),$=new pt().fromArray(Se),ge=new pt().fromArray(ke);function ye(A,q,ie,oe){const pe=new Uint8Array(4),_e=i.createTexture();i.bindTexture(A,_e),i.texParameteri(A,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(A,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ne=0;Ne<ie;Ne++)A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY?i.texImage3D(q,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(q+Ne,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return _e}const Le={};Le[i.TEXTURE_2D]=ye(i.TEXTURE_2D,i.TEXTURE_2D,1),Le[i.TEXTURE_CUBE_MAP]=ye(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Le[i.TEXTURE_2D_ARRAY]=ye(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Le[i.TEXTURE_3D]=ye(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),me(i.DEPTH_TEST),a.setFunc(As),lt(!1),It(wl),me(i.CULL_FACE),gt(Ji);function me(A){h[A]!==!0&&(i.enable(A),h[A]=!0)}function Oe(A){h[A]!==!1&&(i.disable(A),h[A]=!1)}function mt(A,q){return A===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===q&&u[i.READ_FRAMEBUFFER]===q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,q),u[i.DRAW_FRAMEBUFFER]=q,u[i.READ_FRAMEBUFFER]=q,!0):u[A]===q?!1:(i.bindFramebuffer(A,q),u[A]=q,!0)}function Ie(A){return A===i.FRAMEBUFFER&&(A=i.DRAW_FRAMEBUFFER),u[A]||null}function tt(A,q){let ie=_,oe=!1;if(A){ie=g.get(q),ie===void 0&&(ie=[],g.set(q,ie));const pe=A.textures;if(ie.length!==pe.length||ie[0]!==i.COLOR_ATTACHMENT0){for(let _e=0,Ne=pe.length;_e<Ne;_e++)ie[_e]=i.COLOR_ATTACHMENT0+_e;ie.length=pe.length,oe=!0}}else ie[0]!==i.BACK&&(ie[0]=i.BACK,oe=!0);oe&&i.drawBuffers(ie)}function at(A){return M!==A?(i.useProgram(A),M=A,!0):!1}const qe={[Yi]:i.FUNC_ADD,[Mu]:i.FUNC_SUBTRACT,[Su]:i.FUNC_REVERSE_SUBTRACT};qe[yu]=i.MIN,qe[bu]=i.MAX;const ut={[Eu]:i.ZERO,[wu]:i.ONE,[Tu]:i.SRC_COLOR,[Vc]:i.SRC_ALPHA,[Du]:i.SRC_ALPHA_SATURATE,[Lu]:i.DST_COLOR,[Ru]:i.DST_ALPHA,[Au]:i.ONE_MINUS_SRC_COLOR,[Gc]:i.ONE_MINUS_SRC_ALPHA,[Pu]:i.ONE_MINUS_DST_COLOR,[Cu]:i.ONE_MINUS_DST_ALPHA,[Iu]:i.CONSTANT_COLOR,[Nu]:i.ONE_MINUS_CONSTANT_COLOR,[Uu]:i.CONSTANT_ALPHA,[Fu]:i.ONE_MINUS_CONSTANT_ALPHA};function gt(A,q,ie,oe,pe,_e,Ne,se,Ve,Re){if(A===Ji){m===!0&&(Oe(i.BLEND),m=!1);return}if(m===!1&&(me(i.BLEND),m=!0),A!==xu){if(A!==f||Re!==C){if((y!==Yi||T!==Yi)&&(i.blendEquation(i.FUNC_ADD),y=Yi,T=Yi),Re)switch(A){case Es:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Da:i.blendFunc(i.ONE,i.ONE);break;case Tl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Al:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:it("WebGLState: Invalid blending: ",A);break}else switch(A){case Es:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Da:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Tl:it("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Al:it("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:it("WebGLState: Invalid blending: ",A);break}R=null,w=null,E=null,p=null,S.set(0,0,0),U=0,f=A,C=Re}return}pe=pe||q,_e=_e||ie,Ne=Ne||oe,(q!==y||pe!==T)&&(i.blendEquationSeparate(qe[q],qe[pe]),y=q,T=pe),(ie!==R||oe!==w||_e!==E||Ne!==p)&&(i.blendFuncSeparate(ut[ie],ut[oe],ut[_e],ut[Ne]),R=ie,w=oe,E=_e,p=Ne),(se.equals(S)===!1||Ve!==U)&&(i.blendColor(se.r,se.g,se.b,Ve),S.copy(se),U=Ve),f=A,C=!1}function Ht(A,q){A.side===Hn?Oe(i.CULL_FACE):me(i.CULL_FACE);let ie=A.side===Qt;q&&(ie=!ie),lt(ie),A.blending===Es&&A.transparent===!1?gt(Ji):gt(A.blending,A.blendEquation,A.blendSrc,A.blendDst,A.blendEquationAlpha,A.blendSrcAlpha,A.blendDstAlpha,A.blendColor,A.blendAlpha,A.premultipliedAlpha),a.setFunc(A.depthFunc),a.setTest(A.depthTest),a.setMask(A.depthWrite),r.setMask(A.colorWrite);const oe=A.stencilWrite;o.setTest(oe),oe&&(o.setMask(A.stencilWriteMask),o.setFunc(A.stencilFunc,A.stencilRef,A.stencilFuncMask),o.setOp(A.stencilFail,A.stencilZFail,A.stencilZPass)),Nt(A.polygonOffset,A.polygonOffsetFactor,A.polygonOffsetUnits),A.alphaToCoverage===!0?me(i.SAMPLE_ALPHA_TO_COVERAGE):Oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function lt(A){N!==A&&(A?i.frontFace(i.CW):i.frontFace(i.CCW),N=A)}function It(A){A!==gu?(me(i.CULL_FACE),A!==O&&(A===wl?i.cullFace(i.BACK):A===_u?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Oe(i.CULL_FACE),O=A}function Mt(A){A!==P&&(B&&i.lineWidth(A),P=A)}function Nt(A,q,ie){A?(me(i.POLYGON_OFFSET_FILL),(V!==q||W!==ie)&&(V=q,W=ie,a.getReversed()&&(q=-q,ie=-ie),i.polygonOffset(q,ie))):Oe(i.POLYGON_OFFSET_FILL)}function Vt(A){A?me(i.SCISSOR_TEST):Oe(i.SCISSOR_TEST)}function Zt(A){A===void 0&&(A=i.TEXTURE0+j-1),te!==A&&(i.activeTexture(A),te=A)}function I(A,q,ie){ie===void 0&&(te===null?ie=i.TEXTURE0+j-1:ie=te);let oe=fe[ie];oe===void 0&&(oe={type:void 0,texture:void 0},fe[ie]=oe),(oe.type!==A||oe.texture!==q)&&(te!==ie&&(i.activeTexture(ie),te=ie),i.bindTexture(A,q||Le[A]),oe.type=A,oe.texture=q)}function Gt(){const A=fe[te];A!==void 0&&A.type!==void 0&&(i.bindTexture(A.type,null),A.type=void 0,A.texture=void 0)}function G(){try{i.compressedTexImage2D(...arguments)}catch(A){it("WebGLState:",A)}}function ae(){try{i.compressedTexImage3D(...arguments)}catch(A){it("WebGLState:",A)}}function J(){try{i.texSubImage2D(...arguments)}catch(A){it("WebGLState:",A)}}function He(){try{i.texSubImage3D(...arguments)}catch(A){it("WebGLState:",A)}}function Ae(){try{i.compressedTexSubImage2D(...arguments)}catch(A){it("WebGLState:",A)}}function Ce(){try{i.compressedTexSubImage3D(...arguments)}catch(A){it("WebGLState:",A)}}function b(){try{i.texStorage2D(...arguments)}catch(A){it("WebGLState:",A)}}function v(){try{i.texStorage3D(...arguments)}catch(A){it("WebGLState:",A)}}function F(){try{i.texImage2D(...arguments)}catch(A){it("WebGLState:",A)}}function ne(){try{i.texImage3D(...arguments)}catch(A){it("WebGLState:",A)}}function Q(A){return d[A]!==void 0?d[A]:i.getParameter(A)}function le(A,q){d[A]!==q&&(i.pixelStorei(A,q),d[A]=q)}function he(A){$.equals(A)===!1&&(i.scissor(A.x,A.y,A.z,A.w),$.copy(A))}function K(A){ge.equals(A)===!1&&(i.viewport(A.x,A.y,A.z,A.w),ge.copy(A))}function Z(A,q){let ie=c.get(q);ie===void 0&&(ie=new WeakMap,c.set(q,ie));let oe=ie.get(A);oe===void 0&&(oe=i.getUniformBlockIndex(q,A.name),i.uniformBlockBinding(q,oe,oe),ie.set(A,oe))}function ce(A,q,ie){const pe=c.get(q).get(A);l[pe]!==ie&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,ie),l[pe]=ie)}function be(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},te=null,fe={},u={},l={},g=new WeakMap,_=[],M=null,m=!1,f=null,y=null,R=null,w=null,T=null,E=null,p=null,S=new $e(0,0,0),U=0,C=!1,N=null,O=null,P=null,V=null,W=null,$.set(0,0,i.canvas.width,i.canvas.height),ge.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:me,disable:Oe,bindFramebuffer:mt,getBoundFramebuffer:Ie,drawBuffers:tt,useProgram:at,setBlending:gt,setMaterial:Ht,setFlipSided:lt,setCullFace:It,setLineWidth:Mt,setPolygonOffset:Nt,setScissorTest:Vt,activeTexture:Zt,bindTexture:I,unbindTexture:Gt,compressedTexImage2D:G,compressedTexImage3D:ae,texImage2D:F,texImage3D:ne,pixelStorei:le,getParameter:Q,updateUBOMapping:Z,uniformBlockBinding:ce,texStorage2D:b,texStorage3D:v,texSubImage2D:J,texSubImage3D:He,compressedTexSubImage2D:Ae,compressedTexSubImage3D:Ce,scissor:he,viewport:K,reset:be}}function Ag(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ze,h=new WeakMap,d=new Set;let u;const g=new WeakMap,_=new Set,M=new FinalizationRegistry(b=>_.delete(b));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(b,v){return m?new OffscreenCanvas(b,v):Cr("canvas")}function y(b,v,F){let ne=1;const Q=Ce(b);if((Q.width>F||Q.height>F)&&(ne=F/Math.max(Q.width,Q.height)),ne<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){const le=Math.floor(ne*Q.width),he=Math.floor(ne*Q.height);u===void 0&&(u=f(le,he));const K=v?f(le,he):u;return K.width=le,K.height=he,K.getContext("2d").drawImage(b,0,0,le,he),ze("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+le+"x"+he+")."),K}else return"data"in b&&ze("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),b;return b}function R(b){return b.type===dn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:b.generateMipmaps}function w(b){i.generateMipmap(b)}function T(b){return b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?i.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(b,v,F,ne,Q,le=!1){if(b!==null){if(i[b]!==void 0)return i[b];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let he;ne&&(he=e.get("EXT_texture_norm16"),he||ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=v;if(v===i.RED&&(F===i.FLOAT&&(K=i.R32F),F===i.HALF_FLOAT&&(K=i.R16F),F===i.UNSIGNED_BYTE&&(K=i.R8),F===i.UNSIGNED_SHORT&&he&&(K=he.R16_EXT),F===i.SHORT&&he&&(K=he.R16_SNORM_EXT)),v===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.R8UI),F===i.UNSIGNED_SHORT&&(K=i.R16UI),F===i.UNSIGNED_INT&&(K=i.R32UI),F===i.BYTE&&(K=i.R8I),F===i.SHORT&&(K=i.R16I),F===i.INT&&(K=i.R32I)),v===i.RG&&(F===i.FLOAT&&(K=i.RG32F),F===i.HALF_FLOAT&&(K=i.RG16F),F===i.UNSIGNED_BYTE&&(K=i.RG8),F===i.UNSIGNED_SHORT&&he&&(K=he.RG16_EXT),F===i.SHORT&&he&&(K=he.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RG8UI),F===i.UNSIGNED_SHORT&&(K=i.RG16UI),F===i.UNSIGNED_INT&&(K=i.RG32UI),F===i.BYTE&&(K=i.RG8I),F===i.SHORT&&(K=i.RG16I),F===i.INT&&(K=i.RG32I)),v===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RGB8UI),F===i.UNSIGNED_SHORT&&(K=i.RGB16UI),F===i.UNSIGNED_INT&&(K=i.RGB32UI),F===i.BYTE&&(K=i.RGB8I),F===i.SHORT&&(K=i.RGB16I),F===i.INT&&(K=i.RGB32I)),v===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),F===i.UNSIGNED_INT&&(K=i.RGBA32UI),F===i.BYTE&&(K=i.RGBA8I),F===i.SHORT&&(K=i.RGBA16I),F===i.INT&&(K=i.RGBA32I)),v===i.RGB&&(F===i.UNSIGNED_SHORT&&he&&(K=he.RGB16_EXT),F===i.SHORT&&he&&(K=he.RGB16_SNORM_EXT),F===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),v===i.RGBA){const Z=le?Rr:je.getTransfer(Q);F===i.FLOAT&&(K=i.RGBA32F),F===i.HALF_FLOAT&&(K=i.RGBA16F),F===i.UNSIGNED_BYTE&&(K=Z===rt?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT&&he&&(K=he.RGBA16_EXT),F===i.SHORT&&he&&(K=he.RGBA16_SNORM_EXT),F===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function p(b,v){let F;return b?v===null||v===Nn||v===ts?F=i.DEPTH24_STENCIL8:v===dn?F=i.DEPTH32F_STENCIL8:v===Cs&&(F=i.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Nn||v===ts?F=i.DEPTH_COMPONENT24:v===dn?F=i.DEPTH_COMPONENT32F:v===Cs&&(F=i.DEPTH_COMPONENT16),F}function S(b,v){return R(b)===!0||b.isFramebufferTexture&&b.minFilter!==xt&&b.minFilter!==Kt?Math.log2(Math.max(v.width,v.height))+1:b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?v.mipmaps.length:1}function U(b){const v=new WeakRef(b);n.get(b).__ref=v,_.add(v),M.register(b,v,v)}function C(b){const v=n.get(b).__ref;v!==void 0&&(_.delete(v),M.unregister(v))}function N(b){P(b.target)}function O(b){V(b.target)}function P(b){b.removeEventListener("dispose",N),C(b),j(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&d.delete(b)}function V(b){b.removeEventListener("dispose",O),C(b),ee(b)}function W(){for(const b of _){const v=b.deref();v!==void 0&&(v.isRenderTarget===!0?V(v):P(v))}_.clear(),d.clear()}function j(b){const v=n.get(b);if(v.__webglInit===void 0)return;const F=b.source,ne=g.get(F);if(ne){const Q=ne[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&B(b),Object.keys(ne).length===0&&g.delete(F)}n.remove(b)}function B(b){const v=n.get(b);i.deleteTexture(v.__webglTexture);const F=b.source,ne=g.get(F);delete ne[v.__cacheKey],a.memory.textures--}function ee(b){const v=n.get(b);v.__depthDisposeCallback&&v.__depthDisposeCallback();const F=b.depthTexture;if(F&&F.renderTarget===b&&P(F),b.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let le=0;le<v.__webglFramebuffer[Q].length;le++)i.deleteFramebuffer(v.__webglFramebuffer[Q][le]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const ne=b.textures;for(let Q=0,le=ne.length;Q<le;Q++){const he=n.get(ne[Q]);he.__webglTexture&&(i.deleteTexture(he.__webglTexture),a.memory.textures--),n.remove(ne[Q])}n.remove(b)}let Y=0;function te(){Y=0}function fe(){return Y}function Se(b){Y=b}function ke(){const b=Y;return b>=s.maxTextures&&ze("WebGLTextures: Trying to use "+(b+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,b}function $(b){const v=[];return v.push(b.wrapS),v.push(b.wrapT),v.push(b.wrapR||0),v.push(b.magFilter),v.push(b.minFilter),v.push(b.anisotropy),v.push(b.internalFormat),v.push(b.format),v.push(b.type),v.push(b.generateMipmaps),v.push(b.mipmapsAutoUpdate),v.push(b.premultiplyAlpha),v.push(b.flipY),v.push(b.unpackAlignment),v.push(b.colorSpace),v.join()}function ge(b,v){const F=n.get(b);if(b.isVideoTexture&&He(b),b.isRenderTargetTexture===!1&&b.isExternalTexture!==!0&&b.version>0&&F.__version!==b.version){const ne=b.image;if(ne===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{gt(F,b,v);return}}else b.isExternalTexture&&(F.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+v)}function ye(b,v){const F=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&F.__version!==b.version){gt(F,b,v);return}else b.isExternalTexture&&(F.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+v)}function Le(b,v){const F=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&F.__version!==b.version){gt(F,b,v);return}t.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+v)}function me(b,v){const F=n.get(b);if(b.version>0&&F.__version!==b.version){Ht(F,b,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+v)}const Oe={[Rs]:i.REPEAT,[Wn]:i.CLAMP_TO_EDGE,[ka]:i.MIRRORED_REPEAT},mt={[xt]:i.NEAREST,[Xr]:i.NEAREST_MIPMAP_NEAREST,[Rl]:i.NEAREST_MIPMAP_LINEAR,[Kt]:i.LINEAR,[zu]:i.LINEAR_MIPMAP_NEAREST,[es]:i.LINEAR_MIPMAP_LINEAR},Ie={[Gu]:i.NEVER,[ah]:i.ALWAYS,[Wu]:i.LESS,[sh]:i.LEQUAL,[Xu]:i.EQUAL,[rh]:i.GEQUAL,[Yu]:i.GREATER,[qu]:i.NOTEQUAL};function tt(b,v){let F=v.magFilter,ne=v.minFilter;if(v.type===dn&&v.format!==Kn&&v.format!==Vn&&e.has("OES_texture_float_linear")===!1&&((F!==xt||ne!==xt&&ne!==Xr)&&Xn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),F=xt,ne=ne!==xt&&ne!==Kt&&v.mipmaps.length>0?Xr:xt),i.texParameteri(b,i.TEXTURE_WRAP_S,Oe[v.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,Oe[v.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,Oe[v.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,mt[F]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,mt[ne]),v.compareFunction&&(i.texParameteri(b,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(b,i.TEXTURE_COMPARE_FUNC,Ie[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===xt||v.minFilter!==Rl&&v.minFilter!==es||v.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const Q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(b,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function at(b,v){let F=!1;b.__webglInit===void 0&&(b.__webglInit=!0,v.addEventListener("dispose",N),U(v));const ne=v.source;let Q=g.get(ne);Q===void 0&&(Q={},g.set(ne,Q));const le=$(v);if(le!==b.__cacheKey){Q[le]===void 0&&(Q[le]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),Q[le].usedTimes++;const he=Q[b.__cacheKey];he!==void 0&&(Q[b.__cacheKey].usedTimes--,he.usedTimes===0&&B(v)),b.__cacheKey=le,b.__webglTexture=Q[le].texture}return F}function qe(b,v,F){return Math.floor(Math.floor(b/F)/v)}function ut(b,v,F,ne){const le=b.updateRanges;if(le.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,F,ne,v.data);else{le.sort((be,A)=>be.start-A.start);let he=0;for(let be=1;be<le.length;be++){const A=le[he],q=le[be],ie=A.start+A.count,oe=qe(q.start,v.width,4),pe=qe(A.start,v.width,4);q.start<=ie+1&&oe===pe&&qe(q.start+q.count-1,v.width,4)===oe?A.count=Math.max(A.count,q.start+q.count-A.start):(++he,le[he]=q)}le.length=he+1;const K=t.getParameter(i.UNPACK_ROW_LENGTH),Z=t.getParameter(i.UNPACK_SKIP_PIXELS),ce=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let be=0,A=le.length;be<A;be++){const q=le[be],ie=Math.floor(q.start/4),oe=Math.ceil(q.count/4),pe=ie%v.width,_e=Math.floor(ie/v.width),Ne=oe,se=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,_e),t.texSubImage2D(i.TEXTURE_2D,0,pe,_e,Ne,se,F,ne,v.data)}b.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,K),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(i.UNPACK_SKIP_ROWS,ce)}}function gt(b,v,F){let ne=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ne=i.TEXTURE_3D);const Q=at(b,v),le=v.source;t.bindTexture(ne,b.__webglTexture,i.TEXTURE0+F);const he=n.get(le);if(le.version!==he.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+F),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const se=je.getPrimaries(je.workingColorSpace),Ve=v.colorSpace===si?null:je.getPrimaries(v.colorSpace),Re=v.colorSpace===si||se===Ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let Z=y(v.image,!1,s.maxTextureSize);Z=Ae(v,Z);const ce=r.convert(v.format,v.colorSpace),be=r.convert(v.type);let A=E(v.internalFormat,ce,be,v.normalized,v.colorSpace,v.isVideoTexture);tt(ne,v);let q;const ie=v.mipmaps,oe=v.isVideoTexture!==!0,pe=he.__version===void 0||Q===!0,_e=le.dataReady,Ne=S(v,Z);if(v.isDepthTexture)A=p(v.format===Vn,v.type),pe&&(oe?t.texStorage2D(i.TEXTURE_2D,1,A,Z.width,Z.height):t.texImage2D(i.TEXTURE_2D,0,A,Z.width,Z.height,0,ce,be,null));else if(v.isDataTexture)if(ie.length>0){oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Ne,A,ie[0].width,ie[0].height);for(let se=0,Ve=ie.length;se<Ve;se++)q=ie[se],oe?_e&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,q.width,q.height,ce,be,q.data):t.texImage2D(i.TEXTURE_2D,se,A,q.width,q.height,0,ce,be,q.data);v.generateMipmaps=!1}else oe?(pe&&t.texStorage2D(i.TEXTURE_2D,Ne,A,Z.width,Z.height),_e&&ut(v,Z,ce,be)):t.texImage2D(i.TEXTURE_2D,0,A,Z.width,Z.height,0,ce,be,Z.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){oe&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ne,A,ie[0].width,ie[0].height,Z.depth);for(let se=0,Ve=ie.length;se<Ve;se++)if(q=ie[se],v.format!==Pn)if(ce!==null)if(oe){if(_e)if(v.layerUpdates.size>0){const Re=rc(q.width,q.height,v.format,v.type);for(const ve of v.layerUpdates){const Xe=q.data.subarray(ve*Re/q.data.BYTES_PER_ELEMENT,(ve+1)*Re/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,ve,q.width,q.height,1,ce,Xe)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,q.width,q.height,Z.depth,ce,q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,se,A,q.width,q.height,Z.depth,0,q.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?_e&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,q.width,q.height,Z.depth,ce,be,q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,se,A,q.width,q.height,Z.depth,0,ce,be,q.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Ne,A,ie[0].width,ie[0].height);for(let se=0,Ve=ie.length;se<Ve;se++)q=ie[se],v.format!==Pn?ce!==null?oe?_e&&t.compressedTexSubImage2D(i.TEXTURE_2D,se,0,0,q.width,q.height,ce,q.data):t.compressedTexImage2D(i.TEXTURE_2D,se,A,q.width,q.height,0,q.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?_e&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,q.width,q.height,ce,be,q.data):t.texImage2D(i.TEXTURE_2D,se,A,q.width,q.height,0,ce,be,q.data)}else if(v.isDataArrayTexture)if(oe){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ne,A,Z.width,Z.height,Z.depth),_e)if(v.layerUpdates.size>0){const se=rc(Z.width,Z.height,v.format,v.type);for(const Ve of v.layerUpdates){const Re=Z.data.subarray(Ve*se/Z.data.BYTES_PER_ELEMENT,(Ve+1)*se/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ve,Z.width,Z.height,1,ce,be,Re)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ce,be,Z.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,A,Z.width,Z.height,Z.depth,0,ce,be,Z.data);else if(v.isData3DTexture)oe?(pe&&t.texStorage3D(i.TEXTURE_3D,Ne,A,Z.width,Z.height,Z.depth),_e&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ce,be,Z.data)):t.texImage3D(i.TEXTURE_3D,0,A,Z.width,Z.height,Z.depth,0,ce,be,Z.data);else if(v.isFramebufferTexture){if(pe)if(oe)t.texStorage2D(i.TEXTURE_2D,Ne,A,Z.width,Z.height);else{let se=Z.width,Ve=Z.height;for(let Re=0;Re<Ne;Re++)t.texImage2D(i.TEXTURE_2D,Re,A,se,Ve,0,ce,be,null),se>>=1,Ve>>=1}}else if(v.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const se=i.canvas;if(se.getAttribute("content")!=="drawable"&&se.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==se){se.appendChild(Z),d.add(v),se.onpaint=Xe=>{const St=Xe.changedElements;for(const gn of d)St.includes(gn.image)&&(gn.needsUpdate=!0)},se.requestPaint();return}let Ve;try{Ve=se.getElementImageDefaultSize(Z)}catch(Xe){if(Xe.name!=="InvalidStateError")throw Xe;se.requestPaint();return}const Re=Math.ceil(Ve.width),ve=Math.ceil(Ve.height);if(Re===0||ve===0)return;(pe||b.__width!==Re||b.__height!==ve)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Re,ve,0,i.RGBA,i.UNSIGNED_BYTE,null),b.__width=Re,b.__height=ve),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Z,{width:Re,height:ve}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ie.length>0){if(oe&&pe){const se=Ce(ie[0]);t.texStorage2D(i.TEXTURE_2D,Ne,A,se.width,se.height)}for(let se=0,Ve=ie.length;se<Ve;se++)q=ie[se],oe?_e&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,ce,be,q):t.texImage2D(i.TEXTURE_2D,se,A,ce,be,q);v.generateMipmaps=!1}else if(oe){if(pe){const se=Ce(Z);t.texStorage2D(i.TEXTURE_2D,Ne,A,se.width,se.height)}_e&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,be,Z)}else t.texImage2D(i.TEXTURE_2D,0,A,ce,be,Z);R(v)&&v.mipmapsAutoUpdate===!0&&w(ne),he.__version=le.version,v.onUpdate&&v.onUpdate(v)}b.__version=v.version}function Ht(b,v,F){if(v.image.length!==6)return;const ne=at(b,v),Q=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture,i.TEXTURE0+F);const le=n.get(Q);if(Q.version!==le.__version||ne===!0){t.activeTexture(i.TEXTURE0+F);const he=je.getPrimaries(je.workingColorSpace),K=v.colorSpace===si?null:je.getPrimaries(v.colorSpace),Z=v.colorSpace===si||he===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const ce=v.isCompressedTexture||v.image[0].isCompressedTexture,be=v.image[0]&&v.image[0].isDataTexture,A=[];for(let ve=0;ve<6;ve++)!ce&&!be?A[ve]=y(v.image[ve],!0,s.maxCubemapSize):A[ve]=be?v.image[ve].image:v.image[ve],A[ve]=Ae(v,A[ve]);const q=A[0],ie=r.convert(v.format,v.colorSpace),oe=r.convert(v.type);let pe=E(v.internalFormat,ie,oe,v.normalized,v.colorSpace);const _e=v.isVideoTexture!==!0,Ne=le.__version===void 0||ne===!0,se=Q.dataReady;let Ve=S(v,q);tt(i.TEXTURE_CUBE_MAP,v);let Re;if(v.isDepthTexture){if(pe=p(v.format===Vn,v.type),Ne)if(_e)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,q.width,q.height);else for(let ve=0;ve<6;ve++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,pe,q.width,q.height,0,ie,oe,null)}else if(ce){_e&&Ne&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,pe,q.width,q.height);for(let ve=0;ve<6;ve++){Re=A[ve].mipmaps;for(let Xe=0;Xe<Re.length;Xe++){const St=Re[Xe];v.format!==Pn?ie!==null?_e?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe,0,0,St.width,St.height,ie,St.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe,pe,St.width,St.height,0,St.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):_e?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe,0,0,St.width,St.height,ie,oe,St.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe,pe,St.width,St.height,0,ie,oe,St.data)}}}else{if(Re=v.mipmaps,_e&&Ne){Re.length>0&&Ve++;const ve=Ce(A[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,pe,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(be){_e?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,A[ve].width,A[ve].height,ie,oe,A[ve].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,pe,A[ve].width,A[ve].height,0,ie,oe,A[ve].data);for(let Xe=0;Xe<Re.length;Xe++){const gn=Re[Xe].image[ve].image;_e?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe+1,0,0,gn.width,gn.height,ie,oe,gn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe+1,pe,gn.width,gn.height,0,ie,oe,gn.data)}}else{_e?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,ie,oe,A[ve]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,pe,ie,oe,A[ve]);for(let Xe=0;Xe<Re.length;Xe++){const St=Re[Xe];_e?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe+1,0,0,ie,oe,St.image[ve]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Xe+1,pe,ie,oe,St.image[ve])}}}R(v)&&v.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),le.__version=Q.version,v.onUpdate&&v.onUpdate(v)}b.__version=v.version}function lt(b,v,F,ne,Q,le){const he=r.convert(F.format,F.colorSpace),K=r.convert(F.type),Z=E(F.internalFormat,he,K,F.normalized,F.colorSpace),ce=n.get(v),be=n.get(F);if(be.__renderTarget=v,!ce.__hasExternalTextures){const A=Math.max(1,v.width>>le),q=Math.max(1,v.height>>le);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,le,Z,A,q,v.depth,0,he,K,null):t.texImage2D(Q,le,Z,A,q,0,he,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,b),J(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,Q,be.__webglTexture,0,ae(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,Q,be.__webglTexture,le),t.bindFramebuffer(i.FRAMEBUFFER,null)}function It(b,v,F){if(i.bindRenderbuffer(i.RENDERBUFFER,b),v.depthBuffer){const ne=v.depthTexture,Q=ne&&ne.isDepthTexture?ne.type:null,le=p(v.stencilBuffer,Q),he=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;J(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ae(v),le,v.width,v.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,ae(v),le,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,le,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,he,i.RENDERBUFFER,b)}else{const ne=v.textures;for(let Q=0;Q<ne.length;Q++){const le=ne[Q],he=r.convert(le.format,le.colorSpace),K=r.convert(le.type),Z=E(le.internalFormat,he,K,le.normalized,le.colorSpace);J(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ae(v),Z,v.width,v.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,ae(v),Z,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Z,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Mt(b,v,F){const ne=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,b),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Q=n.get(v.depthTexture);Q.__renderTarget=v;const le=ne?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||le.width!==v.width||le.height!==v.height)&&(le.width=v.width,le.height=v.height,v.depthTexture.needsUpdate=!0),ne?me(v.depthTexture,0):ge(v.depthTexture,0);const he=Q.__webglTexture,K=ae(v),Z=ne?i.TEXTURE_CUBE_MAP_POSITIVE_X+F:i.TEXTURE_2D,ce=v.depthTexture.format===Vn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===Kn)J(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,Z,he,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,ce,Z,he,0);else if(v.depthTexture.format===Vn)J(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,Z,he,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,ce,Z,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Nt(b){const v=n.get(b),F=b.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==b.depthTexture){const ne=b.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ne){const Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ne.removeEventListener("dispose",Q)};ne.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=ne}if(b.depthTexture&&!v.__autoAllocateDepthBuffer)if(F)for(let ne=0;ne<6;ne++)Mt(v.__webglFramebuffer[ne],b,ne);else b.texture.mipmaps.length>0?Mt(v.__webglFramebuffer[0],b,0):Mt(v.__webglFramebuffer,b,0);else if(F){v.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[ne]),v.__webglDepthbuffer[ne]===void 0)v.__webglDepthbuffer[ne]=i.createRenderbuffer(),It(v.__webglDepthbuffer[ne],b,!1);else{const Q=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=v.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,le)}}else if(b.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),It(v.__webglDepthbuffer,b,!1);else{const Q=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,le)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Vt(b,v,F){const ne=n.get(b);v!==void 0&&lt(ne.__webglFramebuffer,b,b.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Nt(b)}function Zt(b){const v=b.texture,F=n.get(b),ne=n.get(v);b.addEventListener("dispose",O),U(b);const Q=b.textures,le=b.isWebGLCubeRenderTarget===!0,he=Q.length>1;if(he||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=v.version,a.memory.textures++),le){F.__webglFramebuffer=[];for(let K=0;K<6;K++)if(v.mipmaps.length>0){F.__webglFramebuffer[K]=[];for(let Z=0;Z<v.mipmaps.length;Z++)F.__webglFramebuffer[K][Z]=i.createFramebuffer()}else F.__webglFramebuffer[K]=i.createFramebuffer()}else{if(v.mipmaps.length>0){F.__webglFramebuffer=[];for(let K=0;K<v.mipmaps.length;K++)F.__webglFramebuffer[K]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(he)for(let K=0,Z=Q.length;K<Z;K++){const ce=n.get(Q[K]);ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture(),a.memory.textures++)}if(b.samples>0&&J(b)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let K=0;K<Q.length;K++){const Z=Q[K];F.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[K]);const ce=r.convert(Z.format,Z.colorSpace),be=r.convert(Z.type),A=E(Z.internalFormat,ce,be,Z.normalized,Z.colorSpace,b.isXRRenderTarget===!0),q=ae(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,A,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,F.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),It(F.__webglDepthRenderbuffer,b,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(le){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),tt(i.TEXTURE_CUBE_MAP,v);for(let K=0;K<6;K++)if(v.mipmaps.length>0)for(let Z=0;Z<v.mipmaps.length;Z++)lt(F.__webglFramebuffer[K][Z],b,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,Z);else lt(F.__webglFramebuffer[K],b,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);R(v)?w(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(he){for(let K=0,Z=Q.length;K<Z;K++){const ce=Q[K],be=n.get(ce);let A=i.TEXTURE_2D;(b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(A=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(A,be.__webglTexture),tt(A,ce),lt(F.__webglFramebuffer,b,ce,i.COLOR_ATTACHMENT0+K,A,0),R(ce)&&w(A)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(K=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,ne.__webglTexture),tt(K,v),v.mipmaps.length>0)for(let Z=0;Z<v.mipmaps.length;Z++)lt(F.__webglFramebuffer[Z],b,v,i.COLOR_ATTACHMENT0,K,Z);else lt(F.__webglFramebuffer,b,v,i.COLOR_ATTACHMENT0,K,0);R(v)?w(K):v.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}b.depthBuffer&&Nt(b)}function I(b){const v=b.textures;for(let F=0,ne=v.length;F<ne;F++){const Q=v[F];if(R(Q)&&Q.mipmapsAutoUpdate===!0){const le=T(b),he=n.get(Q).__webglTexture;t.bindTexture(le,he),w(le),t.unbindTexture()}}}const Gt=[];function G(b){if(b.samples>0){if(J(b)===!1){const v=b.textures,F=b.width,ne=b.height;let Q=i.COLOR_BUFFER_BIT;const le=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=n.get(b),K=v.length>1;if(K)for(let ce=0;ce<v.length;ce++)t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),b.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let ce=0;ce<v.length;ce++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,he.__webglColorRenderbuffer[ce]);const be=n.get(v[ce]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,be,0)}i.blitFramebuffer(0,0,F,ne,0,0,F,ne,Q,i.NEAREST),l===!0&&(Gt.length=0,Gt.push(i.COLOR_ATTACHMENT0+ce),b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&Gt.push(le),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Gt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let ce=0;ce<v.length;ce++){t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,he.__webglColorRenderbuffer[ce]);const be=n.get(v[ce]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,be,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&l){const v=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function ae(b){return Math.min(s.maxSamples,b.samples)}function J(b){const v=n.get(b);return b.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function He(b){const v=a.render.frame;h.get(b)!==v&&(h.set(b,v),b.update())}function Ae(b,v){const F=b.colorSpace,ne=b.format,Q=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||F!==Ar&&F!==si&&(je.getTransfer(F)===rt?(ne!==Pn||Q!==rn)&&ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):it("WebGLTextures: Unsupported texture color space:",F)),v}function Ce(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(c.width=b.naturalWidth||b.width,c.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(c.width=b.displayWidth,c.height=b.displayHeight):(c.width=b.width,c.height=b.height),c}this.allocateTextureUnit=ke,this.resetTextureUnits=te,this.getTextureUnits=fe,this.setTextureUnits=Se,this.setTexture2D=ge,this.setTexture2DArray=ye,this.setTexture3D=Le,this.setTextureCube=me,this.rebindTextures=Vt,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=G,this.setupDepthRenderbuffer=Nt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=J,this.dispose=W}function Rg(i,e){function t(n,s=si){let r;const a=je.getTransfer(s);if(n===rn)return i.UNSIGNED_BYTE;if(n===Do)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Io)return i.UNSIGNED_SHORT_5_5_5_1;if(n===eh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===th)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Qc)return i.BYTE;if(n===jc)return i.SHORT;if(n===Cs)return i.UNSIGNED_SHORT;if(n===Po)return i.INT;if(n===Nn)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===Un)return i.HALF_FLOAT;if(n===nh)return i.ALPHA;if(n===ih)return i.RGB;if(n===Pn)return i.RGBA;if(n===Kn)return i.DEPTH_COMPONENT;if(n===Vn)return i.DEPTH_STENCIL;if(n===No)return i.RED;if(n===Uo)return i.RED_INTEGER;if(n===wi)return i.RG;if(n===Fo)return i.RG_INTEGER;if(n===Oo)return i.RGBA_INTEGER;if(n===vr||n===xr||n===Mr||n===Sr)if(a===rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===vr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===vr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ha||n===Va||n===Ga||n===Wa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ha)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Va)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ga)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Wa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Xa||n===Ya||n===qa||n===Ka||n===$a||n===wr||n===Za)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Xa||n===Ya)return a===rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===qa)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ka)return r.COMPRESSED_R11_EAC;if(n===$a)return r.COMPRESSED_SIGNED_R11_EAC;if(n===wr)return r.COMPRESSED_RG11_EAC;if(n===Za)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ja||n===Qa||n===ja||n===eo||n===to||n===no||n===io||n===so||n===ro||n===ao||n===oo||n===lo||n===co||n===ho)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ja)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Qa)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ja)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===eo)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===to)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===no)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===io)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===so)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ro)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ao)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===oo)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===lo)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===co)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ho)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===uo||n===fo||n===po)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===uo)return a===rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===po)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===mo||n===go||n===Tr||n===_o)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===mo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===go)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Tr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===_o)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ts?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Cg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Lg=`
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

}`;class Pg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new gh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Ti({vertexShader:Cg,fragmentShader:Lg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new zt(new Us(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Dg extends Ai{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,g=null,_=null;const M=typeof XRWebGLBinding<"u",m=new Pg,f={},y=t.getContextAttributes();let R=null,w=null;const T=[],E=[],p=new Ze;let S=null,U=null;const C=new En;C.viewport=new pt;const N=new En;N.viewport=new pt;const O=[C,N],P=new zd;let V=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let ge=T[$];return ge===void 0&&(ge=new na,T[$]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function($){let ge=T[$];return ge===void 0&&(ge=new na,T[$]=ge),ge.getGripSpace()},this.getHand=function($){let ge=T[$];return ge===void 0&&(ge=new na,T[$]=ge),ge.getHandSpace()};function j($){const ge=E.indexOf($.inputSource);if(ge===-1)return;const ye=T[ge];ye!==void 0&&(ye.update($.inputSource,$.frame,c||a),ye.dispatchEvent({type:$.type,data:$.inputSource}))}function B(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",ee);for(let $=0;$<T.length;$++){const ge=E[$];ge!==null&&(E[$]=null,T[$].disconnect(ge))}V=null,W=null,m.reset();for(const $ in f)delete f[$];if(e.setRenderTarget(R),g=null,u=null,d=null,s=null,w=null,ke.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(p.width,p.height,!1),U!==null){const $=U.camera;$.fov=U.fov,$.zoom=U.zoom,$.updateProjectionMatrix(),U=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:g},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(R=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",B),s.addEventListener("inputsourceschange",ee),y.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(p),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,Le=null,me=null;y.depth&&(me=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=y.stencil?Vn:Kn,Le=y.stencil?ts:Nn);const Oe={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Oe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),w=new In(u.textureWidth,u.textureHeight,{format:Pn,type:rn,depthTexture:new ns(u.textureWidth,u.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const ye={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),w=new In(g.framebufferWidth,g.framebufferHeight,{format:Pn,type:rn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ke.setContext(s),ke.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ee($){for(let ge=0;ge<$.removed.length;ge++){const ye=$.removed[ge],Le=E.indexOf(ye);Le>=0&&(E[Le]=null,T[Le].disconnect(ye))}for(let ge=0;ge<$.added.length;ge++){const ye=$.added[ge];let Le=E.indexOf(ye);if(Le===-1){for(let Oe=0;Oe<T.length;Oe++)if(Oe>=E.length){E.push(ye),Le=Oe;break}else if(E[Oe]===null){E[Oe]=ye,Le=Oe;break}if(Le===-1)break}const me=T[Le];me&&me.connect(ye)}}function Y($,ge){ge===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(ge.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let ge=$.near,ye=$.far;m.texture!==null&&(m.depthNear>0&&(ge=m.depthNear),m.depthFar>0&&(ye=m.depthFar)),P.near=N.near=C.near=ge,P.far=N.far=C.far=ye,(V!==P.near||W!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),V=P.near,W=P.far),P.layers.mask=$.layers.mask|6,C.layers.mask=P.layers.mask&-5,N.layers.mask=P.layers.mask&-3;const Le=$.parent,me=P.cameras;Y(P,Le);for(let Oe=0;Oe<me.length;Oe++)Y(me[Oe],Le);P.projectionMatrix.copy(C.projectionMatrix),P.projectionMatrixInverse.copy(C.projectionMatrixInverse),U===null&&$.isPerspectiveCamera&&(U={camera:$,fov:$.fov,zoom:$.zoom}),te($,P,Le)};function te($,ge,ye){ye===null?$.matrix.copy(ge.matrixWorld):($.matrix.copy(ye.matrixWorld),$.matrix.invert(),$.matrix.multiply(ge.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(ge.projectionMatrix),$.projectionMatrixInverse.copy(ge.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=xo*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(u===null&&g===null))return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=$)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(P)},this.getCameraTexture=function($){return f[$]};let fe=null;function Se($,ge){if(h=ge.getViewerPose(c||a),_=ge,h!==null){const ye=h.views;g!==null&&(e.setRenderTargetFramebuffer(w,g.framebuffer),e.setRenderTarget(w));let Le=!1;ye.length!==P.cameras.length&&(P.cameras.length=0,Le=!0);for(let Ie=0;Ie<ye.length;Ie++){const tt=ye[Ie];let at=null;if(g!==null)at=g.getViewport(tt);else{const ut=d.getViewSubImage(u,tt);at=ut.viewport,Ie===0&&(e.setRenderTargetTextures(w,ut.colorTexture,ut.depthStencilTexture),e.setRenderTarget(w))}let qe=O[Ie];qe===void 0&&(qe=new En,qe.layers.enable(Ie),qe.viewport=new pt,O[Ie]=qe),qe.matrix.fromArray(tt.transform.matrix),qe.matrix.decompose(qe.position,qe.quaternion,qe.scale),qe.projectionMatrix.fromArray(tt.projectionMatrix),qe.projectionMatrixInverse.copy(qe.projectionMatrix).invert(),qe.viewport.set(at.x,at.y,at.width,at.height),Ie===0&&(P.matrix.copy(qe.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Le===!0&&P.cameras.push(qe)}const me=s.enabledFeatures;if(me&&me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){d=n.getBinding();const Ie=d.getDepthInformation(ye[0]);Ie&&Ie.isValid&&Ie.texture&&m.init(Ie,s.renderState)}if(me&&me.includes("camera-access")&&M){e.state.unbindTexture(),d=n.getBinding();for(let Ie=0;Ie<ye.length;Ie++){const tt=ye[Ie].camera;if(tt){let at=f[tt];at||(at=new gh,f[tt]=at);const qe=d.getCameraImage(tt);at.sourceTexture=qe}}}}for(let ye=0;ye<T.length;ye++){const Le=E[ye],me=T[ye];Le!==null&&me!==void 0&&me.update(Le,ge,c||a)}fe&&fe($,ge),ge.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ge}),_=null}const ke=new Sh;ke.setAnimationLoop(Se),this.setAnimationLoop=function($){fe=$},this.dispose=function(){}}}const Ig=new ht,Dh=new Be;Dh.set(-1,0,0,0,1,0,0,0,1);function Ng(i,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,_h(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,y,R,w){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(m,f):f.isMeshLambertMaterial?(r(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(m,f),d(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&g(m,f,w)):f.isMeshMatcapMaterial?(r(m,f),_(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),M(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?l(m,f,y,R):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Qt&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Qt&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);const y=e.get(f),R=y.envMap,w=y.envMapRotation;R&&(m.envMap.value=R,m.envMapRotation.value.setFromMatrix4(Ig.makeRotationFromEuler(w)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Dh),m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,y,R){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*y,m.scale.value=R*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function d(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function g(m,f,y){m.ior.value=f.ior,f.diffuseRoughness>0&&(m.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Qt&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.retroreflectivity>0&&(m.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,f){f.matcap&&(m.matcap.value=f.matcap)}function M(m,f){const y=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ug(i,e,t,n){let s={},r={};function a(y,R){const w=R.program;n.uniformBlockBinding(y,w,s[y.id])}function o(y,R){let w=s[y.id];w===void 0&&(_(y),w=l(y),s[y.id]=w,y.addEventListener("dispose",m));const T=R.program;n.updateUBOMapping(y,T);const E=e.render.frame;r[y.id]!==E&&(c(y),r[y.id]=E)}function l(y){const R=i.createBuffer(),w=y.__size,T=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,R),i.bufferData(i.UNIFORM_BUFFER,w,T),i.bindBuffer(i.UNIFORM_BUFFER,null),R}function c(y){const R=s[y.id],w=y.uniforms,T=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,R);for(let E=0,p=w.length;E<p;E++){const S=w[E];if(Array.isArray(S))for(let U=0,C=S.length;U<C;U++)h(S[U],E,U,T);else h(S,E,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,R,w,T){if(u(y,R,w,T)===!0){const E=y.__offset,p=y.value;if(Array.isArray(p)){let S=0;for(let U=0;U<p.length;U++){const C=p[U],N=M(C,!0);d(C,y.__data,S),S+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else d(p,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,y.__data)}}function d(y,R,w){typeof y=="number"||typeof y=="boolean"?R[w]=y:y.isMatrix3?(R[w]=y.elements[0],R[w+1]=y.elements[1],R[w+2]=y.elements[2],R[w+3]=0,R[w+4]=y.elements[3],R[w+5]=y.elements[4],R[w+6]=y.elements[5],R[w+7]=0,R[w+8]=y.elements[6],R[w+9]=y.elements[7],R[w+10]=y.elements[8],R[w+11]=0):ArrayBuffer.isView(y)?R.set(y.subarray(0,R.length-w),w):y.toArray(R,w)}function u(y,R,w,T){const E=y.value,p=R+"_"+w;if(Array.isArray(E)){T[p]===void 0&&(T[p]=[]);const S=T[p];let U=!1;for(let C=0;C<E.length;C++)g(E[C],S,C)===!0&&(U=!0);return U}return g(E,T,p)}function g(y,R,w){if(R[w]===void 0)return typeof y=="number"||typeof y=="boolean"?R[w]=y:ArrayBuffer.isView(y)?R[w]=y.slice():R[w]=y.clone(),!0;{const T=R[w];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return R[w]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function _(y){const R=y.uniforms;let w=0;const T=16;for(let p=0,S=R.length;p<S;p++){const U=Array.isArray(R[p])?R[p]:[R[p]];for(let C=0,N=U.length;C<N;C++){const O=U[C],P=Array.isArray(O.value)?O.value:[O.value],V=Array.isArray(R[p])||Array.isArray(O.value);let W=w;for(let B=0,ee=P.length;B<ee;B++){const Y=P[B],te=M(Y,V),fe=w%T,Se=fe%te.boundary,ke=fe+Se;w+=Se,ke!==0&&T-ke<te.storage&&(w+=T-ke),B===0&&(W=w),w+=te.storage}const j=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new j((w-W)/Float32Array.BYTES_PER_ELEMENT),O.__offset=W}}const E=w%T;return E>0&&(w+=T-E),y.__size=w,y.__cache={},this}function M(y,R){const w={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(w.boundary=4,w.storage=4):y.isVector2?(w.boundary=8,w.storage=8):y.isVector3||y.isColor?(w.boundary=16,w.storage=12):y.isVector4?(w.boundary=16,w.storage=16):y.isMatrix3?(w.boundary=16,w.storage=48):y.isMatrix4?(w.boundary=16,w.storage=64):y.isTexture?ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(w.boundary=16,w.storage=y.byteLength):ze("WebGLRenderer: Unsupported uniform value type.",y),R===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function m(y){const R=y.target;R.removeEventListener("dispose",m),i.deleteBuffer(s[R.id]),delete s[R.id],delete r[R.id]}function f(){for(const y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:f}}const Fg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Cn=null;function Og(){return Cn===null&&(Cn=new fh(Fg,16,16,wi,Un),Cn.name="DFG_LUT",Cn.minFilter=Kt,Cn.magFilter=Kt,Cn.wrapS=Wn,Cn.wrapT=Wn,Cn.generateMipmaps=!1,Cn.needsUpdate=!0),Cn}class Bg{constructor(e={}){const{canvas:t=Zu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:g=rn}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;const M=g,m=new Set([Oo,Fo,Uo]),f=new Set([rn,Nn,Cs,ts,Do,Io]),y=new Uint32Array(4),R=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]};let T=null,E=null;const p=[],S=[];let U=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Yn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const C=this;let N=!1,O=null,P=null,V=null,W=null;this._outputColorSpace=nn;let j=0,B=0,ee=null,Y=-1,te=null;const fe=new pt,Se=new pt;let ke=null;const $=new $e(0);let ge=0,ye=t.width,Le=t.height,me=1,Oe=null,mt=null;const Ie=new pt(0,0,ye,Le),tt=new pt(0,0,ye,Le);let at=!1;const qe=new Ps,ut=new Ho;let gt=!1,Ht=!1;const lt=new ht,It=new H,Mt=new pt,Nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Vt=!1;function Zt(){return ee===null?me:1}let I=n;function Gt(x,L){return t.getContext(x,L)}let G,ae,J,He,Ae,Ce,b,v,F,ne,Q,le,he,K,Z,ce,be,A,q,ie,oe,pe,_e;try{const x={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Co}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",Re,!1),t.addEventListener("webglcontextcreationerror",ve,!1),I===null){const L="webgl2";if(I=Gt(L,x),I===null)throw Gt(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ne()}catch(x){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Re,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),it("WebGLRenderer: "+x.message),x}function Ne(){G=new Hm(I),G.init(),oe=new Rg(I,G),ae=new Lm(I,G,e,oe),J=new Tg(I,G),ae.reversedDepthBuffer&&u&&J.buffers.depth.setReversed(!0),P=I.createFramebuffer(),V=I.createFramebuffer(),W=I.createFramebuffer(),He=new Wm(I),Ae=new dg,Ce=new Ag(I,G,J,Ae,ae,oe,He),b=new km(C),v=new Hd(I),pe=new Rm(I,v),F=new Vm(I,v,He,pe),ne=new Ym(I,F,v,pe,He),A=new Xm(I,ae,Ce),Z=new Pm(Ae),Q=new ug(C,b,G,ae,pe,Z),le=new Ng(C,Ae),he=new pg,K=new Mg(G),be=new Am(C,b,J,ne,_,l),ce=new wg(C,ne,ae),_e=new Ug(I,He,ae,J),q=new Cm(I,G,He),ie=new Gm(I,G,He),He.programs=Q.programs,C.capabilities=ae,C.extensions=G,C.properties=Ae,C.renderLists=he,C.shadowMap=ce,C.state=J,C.info=He}M!==rn&&(U=new Km(M,t.width,t.height,o,s,r));const se=new Dg(C,I);this.xr=se,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const x=G.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=G.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(x){x===void 0||x===me||(me=x,this.setSize(ye,Le,!1))},this.getSize=function(x){return x.set(ye,Le)},this.setSize=function(x,L,X=!0){if(se.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}ye=x,Le=L,t.width=Math.floor(x*me),t.height=Math.floor(L*me),X===!0&&(t.style.width=x+"px",t.style.height=L+"px"),U!==null&&U.setSize(t.width,t.height),this.setViewport(0,0,x,L)},this.getDrawingBufferSize=function(x){return x.set(ye*me,Le*me).floor()},this.setDrawingBufferSize=function(x,L,X){ye=x,Le=L,me=X,t.width=Math.floor(x*X),t.height=Math.floor(L*X),U!==null&&U.setSize(t.width,t.height),this.setViewport(0,0,x,L)},this.setEffects=function(x){if(M===rn){it("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(x){for(let L=0;L<x.length;L++)if(x[L].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(x||[])},this.getCurrentViewport=function(x){return x.copy(fe)},this.getViewport=function(x){return x.copy(Ie)},this.setViewport=function(x,L,X,z){x.isVector4?Ie.set(x.x,x.y,x.z,x.w):Ie.set(x,L,X,z),J.viewport(fe.copy(Ie).multiplyScalar(Zt()).round())},this.getScissor=function(x){return x.copy(tt)},this.setScissor=function(x,L,X,z){x.isVector4?tt.set(x.x,x.y,x.z,x.w):tt.set(x,L,X,z),J.scissor(Se.copy(tt).multiplyScalar(Zt()).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(x){J.setScissorTest(at=x)},this.setOpaqueSort=function(x){Oe=x},this.setTransparentSort=function(x){mt=x},this.getClearColor=function(x){return x.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(x=!0,L=!0,X=!0){let z=0;if(x){let k=!1;if(ee!==null){const ue=ee.texture.format;k=m.has(ue)}if(k){const ue=ee.texture.type,Ee=f.has(ue),de=be.getClearColor(),Me=be.getClearAlpha(),Pe=de.r,Ue=de.g,Je=de.b;Ee?(y[0]=Pe,y[1]=Ue,y[2]=Je,y[3]=Me,I.clearBufferuiv(I.COLOR,0,y)):(R[0]=Pe,R[1]=Ue,R[2]=Je,R[3]=Me,I.clearBufferiv(I.COLOR,0,R))}else z|=I.COLOR_BUFFER_BIT}L&&(z|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(z|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&I.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(x){x.setRenderer(this),O=x},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Re,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),U!==null&&U.dispose(),be.dispose(),he.dispose(),K.dispose(),Ce.dispose(),Ae.dispose(),b.dispose(),ne.dispose(),F.dispose(),pe.dispose(),_e.dispose(),Q.dispose(),se.dispose(),se.removeEventListener("sessionstart",nl),se.removeEventListener("sessionend",il),hi.stop()};function Ve(x){x.preventDefault(),Dl("WebGLRenderer: Context Lost."),N=!0}function Re(){Dl("WebGLRenderer: Context Restored."),N=!1;const x=He.autoReset,L=ce.enabled,X=ce.autoUpdate,z=ce.needsUpdate,k=ce.type;Ne(),He.autoReset=x,ce.enabled=L,ce.autoUpdate=X,ce.needsUpdate=z,ce.type=k}function ve(x){it("WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Xe(x){const L=x.target;L.removeEventListener("dispose",Xe),St(L)}function St(x){gn(x),Ae.remove(x)}function gn(x){const L=Ae.get(x).programs;L!==void 0&&(L.forEach(function(X){Q.releaseProgram(X)}),(x.isShaderMaterial||x.isNodeMaterial)&&Q.releaseShaderCache(x))}this.renderBufferDirect=function(x,L,X,z,k,ue){L===null&&(L=Nt);const Ee=k.isMesh&&k.matrixWorld.determinantAffine()<0,de=Hh(x,L,X,z,k);J.setMaterial(z,Ee);let Me=X.index,Pe=1;if(z.wireframe===!0){if(Me=F.getWireframeAttribute(X),Me===void 0)return;Pe=2}const Ue=X.drawRange,Je=X.attributes.position;let Te=Ue.start*Pe,Ke=(Ue.start+Ue.count)*Pe;ue!==null&&(Te=Math.max(Te,ue.start*Pe),Ke=Math.min(Ke,(ue.start+ue.count)*Pe)),Me!==null?(Te=Math.max(Te,0),Ke=Math.min(Ke,Me.count)):Je!=null&&(Te=Math.max(Te,0),Ke=Math.min(Ke,Je.count));const vt=Ke-Te;if(vt<0||vt===1/0)return;pe.setup(k,z,de,X,Me);let ct,ot=q;if(Me!==null&&(ct=v.get(Me),ot=ie,ot.setIndex(ct)),k.isMesh)z.wireframe===!0?(J.setLineWidth(z.wireframeLinewidth*Zt()),ot.setMode(I.LINES)):ot.setMode(I.TRIANGLES);else if(k.isLine){let Ut=z.linewidth;Ut===void 0&&(Ut=1),J.setLineWidth(Ut*Zt()),k.isLineSegments?ot.setMode(I.LINES):k.isLineLoop?ot.setMode(I.LINE_LOOP):ot.setMode(I.LINE_STRIP)}else k.isPoints?ot.setMode(I.POINTS):k.isSprite&&ot.setMode(I.TRIANGLES);if(k.isBatchedMesh)if(G.get("WEBGL_multi_draw"))ot.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ut=k._multiDrawStarts,we=k._multiDrawCounts,Wt=k._multiDrawCount,nt=Me?v.get(Me).bytesPerElement:1,ui=Ae.get(z).currentProgram.getUniforms();for(let Ft=0;Ft<Wt;Ft++)ui.setValue(I,"_gl_DrawID",Ft),ot.render(Ut[Ft]/nt,we[Ft])}else if(k.isInstancedMesh)ot.renderInstances(Te,vt,k.count);else if(X.isInstancedBufferGeometry){const Ut=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,we=Math.min(X.instanceCount,Ut);ot.renderInstances(Te,vt,we)}else ot.render(Te,vt)};function tl(x,L,X,z){O!==null&&x.isNodeMaterial&&O.setObject(z,x),gt===!0&&Z.setState(x,X,!1),x.transparent===!0&&x.side===Hn&&x.forceSinglePass===!1?(x.side=Qt,x.needsUpdate=!0,ls(x,L,z),x.side=bi,x.needsUpdate=!0,ls(x,L,z),x.side=Hn):ls(x,L,z)}this.compile=function(x,L,X=null){X===null&&(X=x),O!==null&&O.renderStart(x,L,X),E=K.get(X),E.init(L),S.push(E),X.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),x!==X&&x.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),E.setupLights(),O!==null&&O.updateLights(E.state.lightsArray),Ht=this.localClippingEnabled,gt=Z.init(this.clippingPlanes,Ht),gt===!0&&Z.setGlobalState(this.clippingPlanes,L),O!==null&&ce.render(E.state.shadowsArray,X,L);const z=new Set;return x.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const ue=k.material;if(ue)if(Array.isArray(ue))for(let Ee=0;Ee<ue.length;Ee++){const de=ue[Ee];tl(de,X,L,k),z.add(de)}else tl(ue,X,L,k),z.add(ue)}),E=S.pop(),O!==null&&O.renderEnd(),z},this.compileAsync=function(x,L,X=null){const z=this.compile(x,L,X);return new Promise(k=>{function ue(){if(z.forEach(function(Ee){const Me=Ae.get(Ee).currentProgram;(Me===void 0||Me.isReady())&&z.delete(Ee)}),z.size===0){k(x);return}setTimeout(ue,10)}G.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let Br=null;function zh(x){Br&&Br(x)}function nl(){hi.stop()}function il(){hi.start()}const hi=new Sh;hi.setAnimationLoop(zh),typeof self<"u"&&hi.setContext(self),this.setAnimationLoop=function(x){Br=x,se.setAnimationLoop(x),x===null?hi.stop():hi.start()},se.addEventListener("sessionstart",nl),se.addEventListener("sessionend",il),this.render=function(x,L){if(L!==void 0&&L.isCamera!==!0){it("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;O!==null&&O.renderStart(x,L);const X=se.enabled===!0&&se.isPresenting===!0,z=U!==null&&(ee===null||X)&&U.begin(C,ee);if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(L),L=se.getCamera()),x.isScene===!0&&x.onBeforeRender(C,x,L,ee),E=K.get(x,S.length),E.init(L),E.state.textureUnits=Ce.getTextureUnits(),S.push(E),lt.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),L.isArrayCamera?ut.setFromArrayCamera(L):qe.setFromProjectionMatrix(lt,wn,L.reversedDepth),Ht=this.localClippingEnabled,gt=Z.init(this.clippingPlanes,Ht),T=he.get(x,p.length),T.init(),p.push(T),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){const Ee=C.xr.getDepthSensingMesh();Ee!==null&&zr(Ee,L,-1/0,C.sortObjects)}zr(x,L,0,C.sortObjects),T.finish(),O!==null&&O.updateLights(E.state.lightsArray),C.sortObjects===!0&&T.sort(Oe,mt),Vt=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,Vt&&be.addToRenderList(T,x),this.info.autoReset===!0&&this.info.reset(),gt===!0&&Z.beginShadows();const k=E.state.shadowsArray;if(ce.render(k,x,L),gt===!0&&Z.endShadows(),(z&&U.hasRenderPass())===!1){const Ee=T.opaque,de=T.transmissive;if(E.setupLights(),L.isArrayCamera){const Me=L.cameras;if(de.length>0)for(let Pe=0,Ue=Me.length;Pe<Ue;Pe++){const Je=Me[Pe];rl(Ee,de,x,Je)}Vt&&be.render(x);for(let Pe=0,Ue=Me.length;Pe<Ue;Pe++){const Je=Me[Pe];sl(T,x,Je,Je.viewport)}}else de.length>0&&rl(Ee,de,x,L),Vt&&be.render(x),sl(T,x,L)}ee!==null&&B===0&&(Ce.updateMultisampleRenderTarget(ee),Ce.updateRenderTargetMipmap(ee)),z&&U.end(C),x.isScene===!0&&x.onAfterRender(C,x,L),pe.resetDefaultState(),Y=-1,te=null,S.pop(),S.length>0?(E=S[S.length-1],Ce.setTextureUnits(E.state.textureUnits),gt===!0&&Z.setGlobalState(C.clippingPlanes,E.state.camera)):E=null,p.pop(),p.length>0?T=p[p.length-1]:T=null,O!==null&&O.renderEnd()};function zr(x,L,X,z){if(x.visible===!1)return;if(x.layers.test(L.layers)){if(x.isGroup)X=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(L);else if(x.isLight)E.pushLight(x),x.castShadow&&E.pushShadow(x);else if(x.isSprite){const Ee=L.isArrayCamera?ut:qe;if(!x.frustumCulled||x.intersectsFrustum(Ee)){z&&Mt.setFromMatrixPosition(x.matrixWorld).applyMatrix4(lt);const de=ne.update(x),Me=x.material;Me.visible&&T.push(x,de,Me,X,Mt.z,null,L)}}else if(x.isMesh||x.isLine||x.isPoints){const Ee=L.isArrayCamera?ut:qe;if(!x.frustumCulled||x.intersectsFrustum(Ee)){const de=ne.update(x),Me=x.material;if(z&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Mt.copy(x.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),Mt.copy(de.boundingSphere.center)),Mt.applyMatrix4(x.matrixWorld).applyMatrix4(lt)),Array.isArray(Me)){const Pe=de.groups;for(let Ue=0,Je=Pe.length;Ue<Je;Ue++){const Te=Pe[Ue],Ke=Me[Te.materialIndex];Ke&&Ke.visible&&T.push(x,de,Ke,X,Mt.z,Te,L)}}else Me.visible&&T.push(x,de,Me,X,Mt.z,null,L)}}}const ue=x.children;for(let Ee=0,de=ue.length;Ee<de;Ee++)zr(ue[Ee],L,X,z)}function sl(x,L,X,z){const{opaque:k,transmissive:ue,transparent:Ee}=x;E.setupLightsView(X),gt===!0&&Z.setGlobalState(C.clippingPlanes,X),z&&J.viewport(fe.copy(z)),k.length>0&&Fs(k,L,X),ue.length>0&&Fs(ue,L,X),Ee.length>0&&Fs(Ee,L,X),J.buffers.depth.setTest(!0),J.buffers.depth.setMask(!0),J.buffers.color.setMask(!0),J.setPolygonOffset(!1)}function rl(x,L,X,z){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[z.id]===void 0){const Te=G.has("EXT_color_buffer_half_float")||G.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[z.id]=new In(1,1,{generateMipmaps:!0,type:Te?Un:rn,minFilter:es,samples:Math.max(4,ae.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:je.workingColorSpace})}const ue=E.state.transmissionRenderTarget[z.id],Ee=z.viewport||fe;ue.setSize(Ee.z*C.transmissionResolutionScale,Ee.w*C.transmissionResolutionScale);const de=C.getRenderTarget(),Me=C.getActiveCubeFace(),Pe=C.getActiveMipmapLevel();C.setRenderTarget(ue),C.getClearColor($),ge=C.getClearAlpha(),ge<1&&C.setClearColor(16777215,.5),C.clear(),Vt&&be.render(X);const Ue=C.toneMapping;C.toneMapping=Yn;const Je=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),E.setupLightsView(z),gt===!0&&Z.setGlobalState(C.clippingPlanes,z),Fs(x,X,z),Ce.updateMultisampleRenderTarget(ue),Ce.updateRenderTargetMipmap(ue),G.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let Ke=0,vt=L.length;Ke<vt;Ke++){const ct=L[Ke],{object:ot,geometry:Ut,material:we,group:Wt}=ct;if(we.side===Hn&&ot.layers.test(z.layers)){const nt=we.side;we.side=Qt,we.needsUpdate=!0,al(ot,X,z,Ut,we,Wt),we.side=nt,we.needsUpdate=!0,Te=!0}}Te===!0&&(Ce.updateMultisampleRenderTarget(ue),Ce.updateRenderTargetMipmap(ue))}C.setRenderTarget(de,Me,Pe),C.setClearColor($,ge),Je!==void 0&&(z.viewport=Je),C.toneMapping=Ue}function Fs(x,L,X){const z=L.isScene===!0?L.overrideMaterial:null;for(let k=0,ue=x.length;k<ue;k++){const Ee=x[k],{object:de,geometry:Me,group:Pe}=Ee;let Ue=Ee.material;Ue.allowOverride===!0&&z!==null&&(Ue=z),de.layers.test(X.layers)&&al(de,L,X,Me,Ue,Pe)}}function al(x,L,X,z,k,ue){O!==null&&k.isNodeMaterial&&O.setObject(x,k),x.onBeforeRender(C,L,X,z,k,ue),x.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),k.onBeforeRender(C,L,X,z,x,ue),k.transparent===!0&&k.side===Hn&&k.forceSinglePass===!1?(k.side=Qt,k.needsUpdate=!0,C.renderBufferDirect(X,L,z,k,x,ue),k.side=bi,k.needsUpdate=!0,C.renderBufferDirect(X,L,z,k,x,ue),k.side=Hn):C.renderBufferDirect(X,L,z,k,x,ue),x.onAfterRender(C,L,X,z,k,ue)}function ol(x){let L=0;for(const X of x)X.texture!==null&&L++;return L}function ls(x,L,X){L.isScene!==!0&&(L=Nt);const z=Ae.get(x),k=E.state.lights,ue=E.state.shadowsArray,Ee=k.state.version,de=Q.getParameters(x,k.state,ue,L,X,E.state.lightProbeGridArray),Me=Q.getProgramCacheKey(de);let Pe=z.programs;z.environment=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?L.environment:null,z.fog=L.fog;const Ue=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap;z.envMap=b.get(x.envMap||z.environment,Ue),z.envMapRotation=z.environment!==null&&x.envMap===null?L.environmentRotation:x.envMapRotation,Pe===void 0&&(x.addEventListener("dispose",Xe),Pe=new Map,z.programs=Pe,z.programVariants=new Map);let Je=Pe.get(Me);if(Je!==void 0){if(z.currentProgram===Je&&z.lightsStateVersion===Ee)return cl(x,de),Je}else de.uniforms=Q.getUniforms(x),O!==null&&x.isNodeMaterial&&O.build(x,X,de),x.onBeforeCompile(de,C),Je=Q.acquireProgram(de,Me),Pe.set(Me,Je),z.uniforms=de.uniforms;const Te=z.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Te.clippingPlanes=Z.uniform),cl(x,de),z.needsLights=Gh(x),z.lightsStateVersion=Ee,z.needsLights&&(Te.ambientLightColor.value=k.state.ambient,Te.sunLights.value=k.state.sun,Te.sunLightShadows.value=k.state.sunShadow,Te.directionalLights.value=k.state.directional,Te.directionalLightShadows.value=k.state.directionalShadow,Te.spotLights.value=k.state.spot,Te.spotLightShadows.value=k.state.spotShadow,Te.rectAreaLights.value=k.state.rectArea,Te.ltc_1.value=k.state.rectAreaLTC1,Te.ltc_2.value=k.state.rectAreaLTC2,Te.pointLights.value=k.state.point,Te.pointLightShadows.value=k.state.pointShadow,Te.hemisphereLights.value=k.state.hemi,Te.sunShadowMatrix.value=k.state.sunShadowMatrix,Te.sunShadowCascade.value=k.state.sunShadowCascade,Te.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Te.spotLightMatrix.value=k.state.spotLightMatrix,Te.spotLightMap.value=k.state.spotLightMap,Te.pointShadowMatrix.value=k.state.pointShadowMatrix),z.numLightProbeGrids=ol(E.state.lightProbeGridArray),z.currentProgram=Je,z.uniformsList=null,Je}function kh(x,L,X,z,k){const ue=Ae.get(x),Ee=ue.currentProgram.id+","+z+","+k;let de=ue.programVariants.get(Ee);return de===void 0?(de=ls(x,L,X),ue.programVariants.set(Ee,de)):(ue.currentProgram=de,ue.uniformsList=null,ue.outputColorSpace=z,ue.toneMapping=k),de}function ll(x){if(x.uniformsList===null){const L=x.currentProgram.getUniforms();x.uniformsList=br.seqWithValue(L.seq,x.uniforms)}return x.uniformsList}function cl(x,L){const X=Ae.get(x);X.outputColorSpace=L.outputColorSpace,X.batching=L.batching,X.batchingColor=L.batchingColor,X.instancing=L.instancing,X.instancingColor=L.instancingColor,X.instancingMorph=L.instancingMorph,X.skinning=L.skinning,X.morphTargets=L.morphTargets,X.morphNormals=L.morphNormals,X.morphColors=L.morphColors,X.morphTargetsCount=L.morphTargetsCount,X.numClippingPlanes=L.numClippingPlanes,X.numIntersection=L.numClipIntersection,X.vertexAlphas=L.vertexAlphas,X.vertexTangents=L.vertexTangents,X.toneMapping=L.toneMapping}function Hh(x,L,X,z,k){L.isScene!==!0&&(L=Nt),Ce.resetTextureUnits();const ue=L.fog,Ee=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?L.environment:null,de=ee===null?C.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:je.workingColorSpace,Me=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,Pe=b.get(z.envMap||Ee,Me),Ue=z.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Je=!!X.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Te=!!X.morphAttributes.position,Ke=!!X.morphAttributes.normal,vt=!!X.morphAttributes.color;let ct=Yn;z.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(ct=C.toneMapping);const ot=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Ut=ot!==void 0?ot.length:0,we=Ae.get(z),Wt=E.state.lights;if(gt===!0&&(Ht===!0||x!==te)){const dt=x===te&&z.id===Y;Z.setState(z,x,dt)}let nt=!1,ui=!1;z.version===we.__version?we.needsLights&&we.lightsStateVersion!==Wt.state.version||k.isBatchedMesh&&we.batching===!1||!k.isBatchedMesh&&we.batching===!0||k.isBatchedMesh&&we.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&we.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&we.instancing===!1||!k.isInstancedMesh&&we.instancing===!0||k.isSkinnedMesh&&we.skinning===!1||!k.isSkinnedMesh&&we.skinning===!0||k.isInstancedMesh&&we.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&we.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&we.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&we.instancingMorph===!1&&k.morphTexture!==null||we.envMap!==Pe||z.fog===!0&&we.fog!==ue||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==Z.numPlanes||we.numIntersection!==Z.numIntersection)||we.vertexAlphas!==Ue||we.vertexTangents!==Je||we.morphTargets!==Te||we.morphNormals!==Ke||we.morphColors!==vt||we.morphTargetsCount!==Ut||we.numLightProbeGrids!==ol(E.state.lightProbeGridArray)?nt=!0:(we.outputColorSpace!==de||we.toneMapping!==ct)&&(ui=!0):(nt=!0,we.__version=z.version);let Ft=we.currentProgram;(nt===!0||ui===!0)&&(Ft=ui===!0?kh(z,L,k,de,ct):ls(z,L,k),O&&z.isNodeMaterial&&O.onUpdateProgram(z,Ft,we));let Os=!1,Zn=!1,di=!1;const et=Ft.getUniforms(),Lt=we.uniforms;if(J.useProgram(Ft.program)&&(Os=!0,Zn=!0,di=!0),z.id!==Y&&(Y=z.id,Zn=!0),Os||te!==x){J.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),et.setValue(I,"projectionMatrix",x.projectionMatrix),et.setValue(I,"viewMatrix",x.matrixWorldInverse);const wt=et.map.cameraPosition;wt!==void 0&&wt.setValue(I,It.setFromMatrixPosition(x.matrixWorld)),ae.logarithmicDepthBuffer&&et.setValue(I,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&et.setValue(I,"isOrthographic",x.isOrthographicCamera===!0),te!==x&&(te=x,Zn=!0,di=!0)}if(we.needsLights&&(Wt.state.sunShadowMap.length>0&&et.setValue(I,"sunShadowMap",Wt.state.sunShadowMap,Ce),Wt.state.directionalShadowMap.length>0&&et.setValue(I,"directionalShadowMap",Wt.state.directionalShadowMap,Ce),Wt.state.spotShadowMap.length>0&&et.setValue(I,"spotShadowMap",Wt.state.spotShadowMap,Ce),Wt.state.pointShadowMap.length>0&&et.setValue(I,"pointShadowMap",Wt.state.pointShadowMap,Ce)),k.isSkinnedMesh){et.setOptional(I,k,"bindMatrix"),et.setOptional(I,k,"bindMatrixInverse");const dt=k.skeleton;dt&&(dt.boneTexture===null&&dt.computeBoneTexture(),et.setValue(I,"boneTexture",dt.boneTexture,Ce))}k.isBatchedMesh&&(et.setOptional(I,k,"batchingTexture"),et.setValue(I,"batchingTexture",k._matricesTexture,Ce),et.setOptional(I,k,"batchingIdTexture"),et.setValue(I,"batchingIdTexture",k._indirectTexture,Ce),et.setOptional(I,k,"batchingColorTexture"),k._colorsTexture!==null&&et.setValue(I,"batchingColorTexture",k._colorsTexture,Ce));const _n=X.morphAttributes;if((_n.position!==void 0||_n.normal!==void 0||_n.color!==void 0)&&A.update(k,X,Ft),(Zn||we.receiveShadow!==k.receiveShadow)&&(we.receiveShadow=k.receiveShadow,et.setValue(I,"receiveShadow",k.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&L.environment!==null&&(Lt.envMapIntensity.value=L.environmentIntensity),Lt.dfgLUT!==void 0&&(Lt.dfgLUT.value=Og()),Zn){if(et.setValue(I,"toneMappingExposure",C.toneMappingExposure),we.needsLights&&Vh(Lt,di),ue&&z.fog===!0&&le.refreshFogUniforms(Lt,ue),le.refreshMaterialUniforms(Lt,z,me,Le,E.state.transmissionRenderTarget[x.id]),we.needsLights&&we.numLightProbeGrids>0){const dt=w;let wt=0;for(const Tn of E.state.lightProbeGridArray)Tn.texture!==null&&(dt.textures[wt]=Tn.texture,dt.min[wt]=Tn.boundingBox.min,dt.max[wt]=Tn.boundingBox.max,dt.resolution[wt]=Tn.resolution,dt.intensity[wt]=Tn.intensity,wt++);for(const Tn in dt)dt[Tn].length=wt;Lt.probesSH.value=dt.textures,Lt.probesMin.value=dt.min,Lt.probesMax.value=dt.max,Lt.probesResolution.value=dt.resolution,Lt.probesIntensity.value=dt.intensity}br.upload(I,ll(we),Lt,Ce)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(br.upload(I,ll(we),Lt,Ce),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&et.setValue(I,"center",k.center),et.setValue(I,"modelViewMatrix",k.modelViewMatrix),et.setValue(I,"normalMatrix",k.normalMatrix),et.setValue(I,"modelMatrix",k.matrixWorld),z.uniformsGroups!==void 0){const dt=z.uniformsGroups;for(let wt=0,Tn=dt.length;wt<Tn;wt++){const ul=dt[wt];_e.update(ul,Ft),_e.bind(ul,Ft)}}return Ft}function Vh(x,L){x.ambientLightColor.needsUpdate=L,x.sunLights.needsUpdate=L,x.sunLightShadows.needsUpdate=L,x.directionalLights.needsUpdate=L,x.directionalLightShadows.needsUpdate=L,x.pointLights.needsUpdate=L,x.pointLightShadows.needsUpdate=L,x.spotLights.needsUpdate=L,x.spotLightShadows.needsUpdate=L,x.rectAreaLights.needsUpdate=L,x.hemisphereLights.needsUpdate=L}function Gh(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return ee},this.setRenderTargetTextures=function(x,L,X){const z=Ae.get(x);z.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Ae.get(x.texture).__webglTexture=L,Ae.get(x.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:X,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,L){const X=Ae.get(x);X.__webglFramebuffer=L,X.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(x,L=0,X=0){ee=x,j=L,B=X;let z=null,k=!1,ue=!1;if(x){const de=Ae.get(x);if(de.__useDefaultFramebuffer!==void 0){J.bindFramebuffer(I.FRAMEBUFFER,de.__webglFramebuffer),fe.copy(x.viewport),Se.copy(x.scissor),ke=x.scissorTest,J.viewport(fe),J.scissor(Se),J.setScissorTest(ke),Y=-1;return}else if(de.__webglFramebuffer===void 0)Ce.setupRenderTarget(x);else if(de.__hasExternalTextures)Ce.rebindTextures(x,Ae.get(x.texture).__webglTexture,Ae.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const Ue=x.depthTexture;if(de.__boundDepthTexture!==Ue){if(Ue!==null&&Ae.has(Ue)&&(x.width!==Ue.image.width||x.height!==Ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ce.setupDepthRenderbuffer(x)}}const Me=x.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(ue=!0);const Pe=Ae.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Pe[L])?z=Pe[L][X]:z=Pe[L],k=!0):x.samples>0&&Ce.useMultisampledRTT(x)===!1?z=Ae.get(x).__webglMultisampledFramebuffer:Array.isArray(Pe)?z=Pe[X]:z=Pe,fe.copy(x.viewport),Se.copy(x.scissor),ke=x.scissorTest}else fe.copy(Ie).multiplyScalar(me).round(),Se.copy(tt).multiplyScalar(me).round(),ke=at;if(X!==0&&(z=P),J.bindFramebuffer(I.FRAMEBUFFER,z)&&J.drawBuffers(x,z),J.viewport(fe),J.scissor(Se),J.setScissorTest(ke),k){const de=Ae.get(x.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+L,de.__webglTexture,X)}else if(ue){const de=L;for(let Me=0;Me<x.textures.length;Me++){const Pe=Ae.get(x.textures[Me]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Me,Pe.__webglTexture,X,de)}}else if(x!==null&&X!==0){const de=Ae.get(x.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,de.__webglTexture,X)}Y=-1};function hl(x){const L=Ae.get(x);return(L.__readFormat!==x.format||L.__readType!==x.type)&&(L.__readFormat=x.format,L.__readType=x.type,L.__formatReadable=ae.textureFormatReadable(x.format),L.__typeReadable=ae.textureTypeReadable(x.type)),L}this.readRenderTargetPixels=function(x,L,X,z,k,ue,Ee,de=0){if(!(x&&x.isWebGLRenderTarget)){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=Ae.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&Ee!==void 0&&(Me=Me[Ee]),Array.isArray(Me)&&(Me=Me[0]),Me){const Pe=J.getBoundFramebuffer(I.READ_FRAMEBUFFER);J.bindFramebuffer(I.READ_FRAMEBUFFER,Me);try{const Ue=x.textures[de],Je=Ue.format,Te=Ue.type;x.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+de);const Ke=hl(Ue);if(Ke.__formatReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ke.__typeReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=x.width-z&&X>=0&&X<=x.height-k&&I.readPixels(L,X,z,k,oe.convert(Je),oe.convert(Te),ue)}finally{J.bindFramebuffer(I.READ_FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(x,L,X,z,k,ue,Ee,de=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=Ae.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&Ee!==void 0&&(Me=Me[Ee]),Array.isArray(Me)&&(Me=Me[0]),Me)if(L>=0&&L<=x.width-z&&X>=0&&X<=x.height-k){const Pe=J.getBoundFramebuffer(I.READ_FRAMEBUFFER);J.bindFramebuffer(I.READ_FRAMEBUFFER,Me);const Ue=x.textures[de],Je=Ue.format,Te=Ue.type;x.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+de);const Ke=hl(Ue);if(Ke.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ke.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const vt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,vt),I.bufferData(I.PIXEL_PACK_BUFFER,ue.byteLength,I.STREAM_READ),I.readPixels(L,X,z,k,oe.convert(Je),oe.convert(Te),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),J.bindFramebuffer(I.READ_FRAMEBUFFER,Pe);const ct=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Ju(I,ct,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,vt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ue),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(vt),I.deleteSync(ct),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,L=null,X=0){const z=Math.pow(2,-X),k=Math.floor(x.image.width*z),ue=Math.floor(x.image.height*z),Ee=L!==null?L.x:0,de=L!==null?L.y:0;Ce.setTexture2D(x,0),J.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,X,0,0,Ee,de,k,ue),J.unbindTexture()},this.copyTextureToTexture=function(x,L,X=null,z=null,k=0,ue=0){let Ee,de,Me,Pe,Ue,Je,Te,Ke,vt;const ct=x.isCompressedTexture?x.mipmaps[ue]:x.image;if(X!==null)Ee=X.max.x-X.min.x,de=X.max.y-X.min.y,Me=X.isBox3?X.max.z-X.min.z:1,Pe=X.min.x,Ue=X.min.y,Je=X.isBox3?X.min.z:0;else{const et=Math.pow(2,-k);Ee=Math.floor(x.width*et),de=Math.floor(x.height*et),x.isDataArrayTexture?Me=ct.depth:x.isData3DTexture?Me=Math.floor(ct.depth*et):Me=1,Pe=0,Ue=0,Je=0}z!==null?(Te=z.x,Ke=z.y,vt=z.z):(Te=0,Ke=0,vt=0);const ot=oe.convert(L.format),Ut=oe.convert(L.type);let we;L.isData3DTexture?(Ce.setTexture3D(L,0),we=I.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(Ce.setTexture2DArray(L,0),we=I.TEXTURE_2D_ARRAY):(Ce.setTexture2D(L,0),we=I.TEXTURE_2D),J.activeTexture(I.TEXTURE0),J.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,L.flipY),J.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),J.pixelStorei(I.UNPACK_ALIGNMENT,L.unpackAlignment);const Wt=J.getParameter(I.UNPACK_ROW_LENGTH),nt=J.getParameter(I.UNPACK_IMAGE_HEIGHT),ui=J.getParameter(I.UNPACK_SKIP_PIXELS),Ft=J.getParameter(I.UNPACK_SKIP_ROWS),Os=J.getParameter(I.UNPACK_SKIP_IMAGES);J.pixelStorei(I.UNPACK_ROW_LENGTH,ct.width),J.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ct.height),J.pixelStorei(I.UNPACK_SKIP_PIXELS,Pe),J.pixelStorei(I.UNPACK_SKIP_ROWS,Ue),J.pixelStorei(I.UNPACK_SKIP_IMAGES,Je);const Zn=x.isDataArrayTexture||x.isData3DTexture,di=L.isDataArrayTexture||L.isData3DTexture;if(x.isDepthTexture){const et=Ae.get(x),Lt=Ae.get(L),_n=Ae.get(et.__renderTarget),dt=Ae.get(Lt.__renderTarget);J.bindFramebuffer(I.READ_FRAMEBUFFER,_n.__webglFramebuffer),J.bindFramebuffer(I.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let wt=0;wt<Me;wt++)Zn&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ae.get(x).__webglTexture,k,Je+wt),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ae.get(L).__webglTexture,ue,vt+wt)),I.blitFramebuffer(Pe,Ue,Pe+Ee,Ue+de,Te,Ke,Te+Ee,Ke+de,I.DEPTH_BUFFER_BIT,I.NEAREST);J.bindFramebuffer(I.READ_FRAMEBUFFER,null),J.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(k!==0||x.isRenderTargetTexture||Ae.has(x)){const et=Ae.get(x),Lt=Ae.get(L);J.bindFramebuffer(I.READ_FRAMEBUFFER,V),J.bindFramebuffer(I.DRAW_FRAMEBUFFER,W);for(let _n=0;_n<Me;_n++)Zn?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,et.__webglTexture,k,Je+_n):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,et.__webglTexture,k),di?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Lt.__webglTexture,ue,vt+_n):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Lt.__webglTexture,ue),k!==0?I.blitFramebuffer(Pe,Ue,Pe+Ee,Ue+de,Te,Ke,Te+Ee,Ke+de,I.COLOR_BUFFER_BIT,I.NEAREST):di?I.copyTexSubImage3D(we,ue,Te,Ke,vt+_n,Pe,Ue,Ee,de):I.copyTexSubImage2D(we,ue,Te,Ke,Pe,Ue,Ee,de);J.bindFramebuffer(I.READ_FRAMEBUFFER,null),J.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else di?x.isDataTexture||x.isData3DTexture?I.texSubImage3D(we,ue,Te,Ke,vt,Ee,de,Me,ot,Ut,ct.data):L.isCompressedArrayTexture?I.compressedTexSubImage3D(we,ue,Te,Ke,vt,ct.width,ct.height,Me,ot,ct.data):I.texSubImage3D(we,ue,Te,Ke,vt,Ee,de,Me,ot,Ut,ct):x.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ue,Te,Ke,Ee,de,ot,Ut,ct.data):x.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ue,Te,Ke,ct.width,ct.height,ot,ct.data):I.texSubImage2D(I.TEXTURE_2D,ue,Te,Ke,Ee,de,ot,Ut,ct);J.pixelStorei(I.UNPACK_ROW_LENGTH,Wt),J.pixelStorei(I.UNPACK_IMAGE_HEIGHT,nt),J.pixelStorei(I.UNPACK_SKIP_PIXELS,ui),J.pixelStorei(I.UNPACK_SKIP_ROWS,Ft),J.pixelStorei(I.UNPACK_SKIP_IMAGES,Os),ue===0&&L.generateMipmaps===!0&&L.mipmapsAutoUpdate===!0&&I.generateMipmap(we),J.unbindTexture()},this.initRenderTarget=function(x){Ae.get(x).__webglFramebuffer===void 0&&Ce.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Ce.setTextureCube(x,0):x.isData3DTexture?Ce.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Ce.setTexture2DArray(x,0):Ce.setTexture2D(x,0),J.unbindTexture()},this.resetState=function(){j=0,B=0,ee=null,J.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}}const gs=new H;function ln(i,e,t,n,s,r){const a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;gs.copy(e),gs[n]=0,gs.normalize();const c=.5*a/(a+o),h=1-gs.angleTo(i)/l;return Math.sign(gs[t])===1?h*c:o/(a+o)+c+c*(1-h)}class Xo extends Ci{constructor(e=1,t=1,n=1,s=2,r=.1){const a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const l=new H,c=new H,h=new H(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,g=this.attributes.uv.array,_=d.length/6,M=new H,m=.5/a;for(let f=0,y=0;f<d.length;f+=3,y+=2)switch(l.fromArray(d,f),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),d[f+0]=h.x*Math.sign(l.x)+c.x*r,d[f+1]=h.y*Math.sign(l.y)+c.y*r,d[f+2]=h.z*Math.sign(l.z)+c.z*r,u[f+0]=c.x,u[f+1]=c.y,u[f+2]=c.z,Math.floor(f/_)){case 0:M.set(1,0,0),g[y+0]=ln(M,c,"z","y",r,n),g[y+1]=1-ln(M,c,"y","z",r,t);break;case 1:M.set(-1,0,0),g[y+0]=1-ln(M,c,"z","y",r,n),g[y+1]=1-ln(M,c,"y","z",r,t);break;case 2:M.set(0,1,0),g[y+0]=1-ln(M,c,"x","z",r,e),g[y+1]=ln(M,c,"z","x",r,n);break;case 3:M.set(0,-1,0),g[y+0]=1-ln(M,c,"x","z",r,e),g[y+1]=1-ln(M,c,"z","x",r,n);break;case 4:M.set(0,0,1),g[y+0]=1-ln(M,c,"x","y",r,e),g[y+1]=1-ln(M,c,"y","x",r,t);break;case 5:M.set(0,0,-1),g[y+0]=ln(M,c,"x","y",r,e),g[y+1]=1-ln(M,c,"y","x",r,t);break}}static fromJSON(e){return new Xo(e.width,e.height,e.depth,e.segments,e.radius)}}const qi=[2188502,16765488,16010585,2201343,10182117,16747051,3885670,3725823],[pn,ft,hn,qt,ji,Ki,fn,Jt]=qi,bt=16777215,ws=2781160,un=1651808,Dr=9745625,At=16758784,Gn=12582911,$i=[16731014,16755763,16775300,5963715,Jt,9792511],Ih={red:{body:hn,edge:16754845,ink:"#a92543",tint:"#ff4254"},blue:{body:qt,edge:Jt,ink:"#124788",tint:"#0abaff"},bonus:{body:ji,edge:At,ink:"#602599",tint:"#b16aff"}},bo=[{top:"#48B4FF",horizon:"#C2ECFF"},{top:"#3DA9FC",horizon:"#FFF0C4"},{top:"#4B8BF5",horizon:"#FFD6B0"},{top:"#3B66E8",horizon:"#E5C7FF"}];function $n(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t&&t(n.getContext("2d"));const s=new Ad(n);return s.colorSpace=nn,s}function zg(i){return $n(1024,512,e=>{const t=e.createLinearGradient(0,0,0,512);t.addColorStop(0,i.top),t.addColorStop(.52,i.horizon),t.addColorStop(1,"#F1FAFF"),e.fillStyle=t,e.fillRect(0,0,1024,512);const n=e.createRadialGradient(993,20,0,993,20,252);n.addColorStop(0,"#fffce6"),n.addColorStop(.22,"#fff6dbac"),n.addColorStop(1,"#fff8e100"),e.fillStyle=n,e.fillRect(0,0,1024,512);for(let s=0;s<2;++s){const r=e.createLinearGradient(0,96,0,340);r.addColorStop(0,"#feffffc2"),r.addColorStop(1,"#ffffff00"),e.fillStyle=r,e.beginPath();for(let a=0;a<36;a++){const o=a*31,l=218+s*57+21*Math.sin(a*.76+4*s),c=36+19*(1+Math.sin(a*3.7+s));e.moveTo(o+c,l),e.arc(o,l,c,0,Math.PI*2)}e.rect(0,221+s*57,1024,180),e.fill()}})}function kg(){const i=$n(1024,1024,e=>{e.fillStyle="#153c82",e.fillRect(0,0,1024,1024);for(let n=0;n<1024;n+=128)for(let s=0;s<1024;s+=128){const r=e.createLinearGradient(n,s,n+32,s+128);r.addColorStop(0,"#2E74DB"),r.addColorStop(1,"#2566C8"),e.fillStyle="#194eac",e.fillRect(n+1,s+1,126,126),e.fillStyle="#66adfc",e.fillRect(n+2,s+2,124,124),e.fillStyle=r,e.fillRect(n+2,s+4,122,122),e.fillStyle="#c2e8ff55",e.fillRect(n+119,s+3,5,3)}const t=e.createLinearGradient(0,0,1024,0);t.addColorStop(0,"#0b296988"),t.addColorStop(.029,"#0b296900"),t.addColorStop(.896,"#0b296900"),t.addColorStop(.94,"#0b29694d"),t.addColorStop(1,"#0b296994"),e.fillStyle=t,e.fillRect(0,0,1024,1024)});return i.wrapT=Rs,i.repeat.y=12,i.anisotropy=4,i}function Hg(i=!1){return $n(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);if(t.addColorStop(0,"#fff"),t.addColorStop(.18,"#ffffffbb"),t.addColorStop(.44,"#ffffff40"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128),!!i){e.translate(64,64),e.fillStyle="#fff";for(let n=0;n<12;++n)e.beginPath(),e.moveTo(-4,0),e.lineTo(0,n%3===0?64:37),e.lineTo(4,0),e.fill(),e.rotate(Math.PI/6)}})}function Vg(){return $n(128,128,i=>{const e=i.createLinearGradient(0,0,28,128);e.addColorStop(0,"#fff"),e.addColorStop(1,"#e1e1e1"),i.fillStyle="#aaa",i.fillRect(0,0,128,128),i.fillStyle="#fff",i.fillRect(0,0,126,124),i.fillStyle=e,i.fillRect(3,6,123,118)})}function Gg(){return $n(128,128,i=>{i.filter="blur(3px)",i.fillStyle="#082560a6",i.fill(new Path2D("M9 36H20V19H54V30H87V14H99V34H108V59H89V73H115V93H87V106H57V91H33V75H21V64H9Z"))})}function Wg(){return $n(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,"#071c4fcc"),e.addColorStop(.6,"#0c286091"),e.addColorStop(1,"#0c286000"),i.fillStyle=e,i.fillRect(0,0,128,128)})}function Ma(i){return $n(512,256,e=>{const t=Ih[i].tint,n=e.createLinearGradient(0,0,0,256);n.addColorStop(0,t+"d0"),n.addColorStop(.55,t+"65"),n.addColorStop(1,t+"b0"),e.fillStyle=n,e.fillRect(0,0,512,256),e.fillStyle="#ffffff18";for(const s of[75,142,475])e.beginPath(),e.moveTo(s,0),e.lineTo(s+(s===142?18:50),0),e.lineTo(s-(s===142?102:70),256),e.lineTo(s-120,256),e.fill();e.shadowBlur=18,e.shadowColor="#ffffff",e.lineWidth=7,e.strokeStyle="#fff",e.strokeRect(3,3,506,250),e.fillStyle="#ffffffbf";for(let s=0;s<4;s++)e.fillRect(15+s*13,232,8,8),e.fillRect(489-s*13,16,8,8)})}function Xg(){const i=$n(256,256,e=>{e.fillStyle="#ffbd13",e.fillRect(0,0,256,256),e.translate(128,128),e.rotate(Math.PI/2),e.lineJoin="round",e.lineWidth=13,e.strokeStyle="#bd6814",e.fillStyle="#fffcd4",e.beginPath();for(let t=0;t<10;++t){const n=Math.PI*t/5,s=t%2?42:86;e.lineTo(Math.sin(n)*s,-Math.cos(n)*s)}e.closePath(),e.stroke(),e.fill()});return i.wrapS=Rs,i.repeat.x=4,i}const Ac={0:"M24 0Q0 0 0 34V38Q0 72 24 72T48 38V34Q48 0 24 0Z",1:"M4 16L30 0V72",2:"M1 15Q7 0 24 0Q48 0 48 19Q48 30 34 42L0 72H48",3:"M1 8Q9 0 23 0Q46 0 46 18Q46 34 23 34H18Q48 34 48 52Q48 72 22 72Q10 72 0 64",4:"M37 72V0H32L0 48H48",5:"M46 0H5L3 31Q48 20 48 50Q48 72 23 72Q10 72 0 65",6:"M42 4Q37 0 25 0Q0 0 0 42Q0 72 24 72Q48 72 48 51Q48 31 25 31Q11 31 1 41",7:"M0 0H48L16 72",8:"M24 34Q2 34 2 17Q2 0 24 0T46 17Q46 34 24 34Q0 34 0 53Q0 72 24 72T48 53Q48 34 24 34Z",9:"M6 68Q11 72 23 72Q48 72 48 30Q48 0 24 0Q0 0 0 21Q0 41 23 41Q37 41 47 31","+":"M0 36H48M24 12V60","−":"M2 36H46","×":"M4 16L44 56M4 56L44 16","÷":"M0 36H48M24 6V7M24 65V66","!":"M8 0V39M8 70V72",A:"M0 72L23 0H27L50 72M10 49H40",B:"M0 34H24Q46 34 46 17T24 0H0V72H24Q48 72 48 53T24 34",C:"M46 8Q39 0 24 0Q0 0 0 36T24 72Q39 72 46 64",D:"M0 0V72H16Q48 72 48 36T16 0Z",E:"M44 0H0V72H44M0 35H35",F:"M44 0H0V72M0 34H34",G:"M45 8Q36 0 25 0Q0 0 0 36T25 72Q38 72 48 65V38H30",H:"M0 0V72M48 0V72M0 36H48",I:"M8 0V72",L:"M0 0V72H44",M:"M0 72V0L25 45L50 0V72",N:"M0 72V0L48 72V0",O:"M24 0Q0 0 0 36T24 72T48 36T24 0Z",P:"M0 72V0H25Q46 0 46 21T25 42H0",R:"M0 72V0H25Q46 0 46 20T25 40H0M24 40L48 72",S:"M44 6Q35 0 23 0Q1 0 1 17Q1 29 24 35Q47 41 47 54Q47 72 23 72Q10 72 0 65",T:"M0 0H48M24 0V72",U:"M0 0V47Q0 72 24 72T48 47V0",W:"M0 0L10 72L28 26L44 72L56 0"},Eo=new Map,Yg=Array.from({length:100},(i,e)=>String(e)),Ts=384,Sa={gate:{width:256,height:128,designHeight:240},barrel:{width:192,height:192,designHeight:256},popup:{width:192,height:64,designHeight:96}};function ya(i,e,t,n,s,r){let a=0;for(let l=0;l<e.length;++l){const c=e[l];a+=c===" "?25:c==="I"||c==="!"?43:77}a-=29;const o=n/110;i.save(),i.translate(Ts/2,t-38*o),i.scale(Math.min(o,(Ts-8)/(a+35)),o),i.translate(-a/2,0),i.lineCap="round",i.lineJoin="round";for(let l=0;l<3;++l){i.save(),l===0&&i.translate(0,4),i.lineWidth=l===0?33:l===1?31:18,i.strokeStyle=l===0?"#10264e77":l===1?s:r;for(let c=0;c<e.length;++c){const h=e[c];if(h===" "){i.translate(25,0);continue}i.stroke(Eo.get(h)),i.translate(h==="I"||h==="!"?43:77,0)}i.restore()}i.restore()}class Yo{constructor(e){D(this,"map");D(this,"ctx");D(this,"previous","");D(this,"ink","");D(this,"hp",-1);D(this,"maxHp",-1);D(this,"fill","");if(this.kind=e,!Eo.size)for(const r in Ac)Eo.set(r,new Path2D(Ac[r]));const{width:t,height:n,designHeight:s}=Sa[e];this.map=$n(t,n),e==="gate"&&(this.map.generateMipmaps=!1,this.map.minFilter=Kt),this.ctx=this.map.image.getContext("2d"),this.ctx.scale(t/Ts,n/s)}text(e,t,n="#fff"){if(this.previous===e&&this.ink===t&&this.fill===n)return;this.fill=n,this.previous=e,this.ink=t;const s=Sa[this.kind].designHeight,r=this.kind==="gate";this.ctx.clearRect(0,0,Ts,s),ya(this.ctx,e,s*(r?.4:.5),s*(r?.76:.95),t,n),this.map.needsUpdate=!0}badge(e,t,n){const s=Math.ceil(t);if(this.previous===e&&s===this.hp&&n===this.maxHp)return;this.previous=e,this.hp=s,this.maxHp=n;const r=this.ctx;r.clearRect(0,0,Ts,Sa.barrel.designHeight),r.beginPath(),r.arc(192,83,77,0,2*Math.PI),r.fillStyle="#582f0cf0",r.fill(),r.lineWidth=5,r.strokeStyle="#fffad2",r.stroke(),r.beginPath(),r.arc(192,83,65,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.min(1,s/n)),r.lineWidth=14,r.strokeStyle="#ffcb17",r.lineCap="round",r.stroke(),ya(r,Yg[s]??String(s),87,t>9?66:78,"#562b0d","#fff"),ya(r,e,211,64,"#5a2c0e","#ffed91"),this.map.needsUpdate=!0}}function _s(i,e=!1){const t=new Yo("popup");return t.text(i,e?"#8b4111":"#11519c",e?"#fff590":"#fff"),t.map}const vs=520;class Nh extends So{constructor(t,n,s,r=!1){super(t,n,s);D(this,"matrices",{start:0,count:0});D(this,"colors",{start:0,count:0});this.setColorAt(0,new $e),this.count=0,r&&(this.frustumCulled=!1,this.instanceMatrix.setUsage(Cl),this.instanceColor.setUsage(Cl))}upload(){if(!this.count)return;const t=this.instanceColor;this.matrices.count=this.count*this.instanceMatrix.itemSize,this.colors.count=this.count*t.itemSize,this.instanceMatrix.updateRanges[0]=this.matrices,t.updateRanges[0]=this.colors,this.instanceMatrix.needsUpdate=!0,t.needsUpdate=!0}}class qg{constructor(e,t){D(this,"mesh");D(this,"peakCount",0);D(this,"transform",new $t);D(this,"next",0);D(this,"slots",Array.from({length:vs},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,spin:0,angle:0,size:0,life:0,color:new $e,spark:!1})));this.mesh=new Nh(e,t,vs,!0)}get activeCount(){return this.mesh.count}get capacity(){return vs}burst(e,t,n,s,r,a,o=!1,l=0){for(let c=0;c<r;++c){const h=this.slots[this.next];this.next=(this.next+1)%vs;const d=Math.random()*Math.PI*2,u=(o?4:1.5)+Math.random()*4,g=Math.cos(d),_=Math.sin(d),M=l?l*Math.sqrt(Math.random()):0;h.x=e+g*M,h.y=t+_*M,h.z=n-M,h.vx=g*u,h.vy=o?_*u+1:2+Math.random()*6,h.vz=o?-Math.random()*2:_*u-1,h.angle=d,o||(h.spin=(Math.random()<.5?-1:1)*(4+Math.random()*8)),h.size=a*(.55+Math.random()*.65),h.life=o?.14+Math.random()*.18:.65+Math.random()*.68,h.color.setHex(s),o&&h.color.multiplyScalar(1.8),h.spark=o}}update(e,t){const{mesh:n,transform:s}=this;n.count=0;for(let r=0;r<vs;++r){const a=this.slots[r];if(a.life<=0)continue;if(a.life-=e,a.life<=0||a.z<t-6){a.life=0;continue}const o=a.size*Math.min(1,a.life*(a.spark?7:4));a.x+=a.vx*e,a.z+=a.vz*e,a.vy-=(a.spark?7:22)*e,a.y+=a.vy*e,a.spark?(s.rotation.set(0,0,a.angle),s.scale.set(o*4.5,o,o)):(a.y<o*.5&&a.vy<0&&(a.y=o*.5,a.vy*=-.47,a.vx*=.78,a.vz*=.78,a.spin*=.76),a.angle+=a.spin*e,s.rotation.set(a.angle,a.angle*.63,a.angle*1.23),s.scale.setScalar(o)),s.position.set(a.x,a.y,t-a.z),s.updateMatrix(),n.setMatrixAt(n.count,s.matrix),n.setColorAt(n.count++,a.color)}this.peakCount=Math.max(this.peakCount,n.count),n.upload()}clear(){for(const e of this.slots)e.life=0;this.peakCount=this.mesh.count=this.next=0}}const _t=Math.PI/2,wo=2.08,pr=Mi[4].hitWidth,Wi=2,Kg=400,$g=300,Zg=Math.max(2048,...ss.map(({walls:i})=>i.reduce((e,t)=>e+Math.max($g,t.cols*t.rows*t.depth),0))),Jg=Math.max(4,...ss.map(i=>i.gates.length)),Qg=Math.max(4,...ss.map(i=>i.barrels.length)),cn=(i,e,t)=>Math.min(t,Math.max(e,i));function To(i,e){const t=cn(1-i/e,0,1);return t*t*(3-2*t)}function qo(i){return i>0?i*Math.cos((1-i)*Math.PI):0}function jg(){const i=bo.map(zg);function e(t,n,s,r){const a=i[t].image,o=a.getContext("2d"),l=o.createLinearGradient(0,0,0,a.height);l.addColorStop(0,n),l.addColorStop(.36,s),l.addColorStop(.55,s+"00"),o.globalCompositeOperation=r,o.fillStyle=l,o.fillRect(0,0,a.width,a.height)}return e(1,"#53aaff","#ffb31b","overlay"),e(2,"#ff6a36","#ffad30","color"),e(3,"#ef24ff","#ffb42a","overlay"),i}function e_(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/SwiftShader|llvmpipe|Software/i.test(n)}class Et extends Nh{constructor(){super(...arguments);D(this,"part",new $t);D(this,"tint",new $e)}put(t,n,s,r,a,o,l,c=0,h=0,d=0){if(this.count>=this.instanceMatrix.count)return;const u=this.part;c||h||d?(u.position.set(n,s,r),u.rotation.set(c,h,d),u.scale.set(a,o,l),u.updateMatrix()):u.matrix.makeScale(a,o,l).setPosition(n,s,r),this.setMatrixAt(this.count,u.matrix),this.setColorAt(this.count++,this.tint.setHex(t))}}function t_(i,e){const t=new Et(i,e,108);for(const n of[-1,1]){const s=n*4.25;t.put(15903006,s,.12,-40,.48,.24,96),t.put(16774102,s,.33,-40,.47,.21,96),t.put(pn,s,-.32,-40,.52,.64,96),t.put(Ki,s+n*.37,-.5,-40,.24,.24,96),t.put(16765230,s,.54,-40,.5,.22,96),t.put(16771959,s-n*.21,.653,-40,.045,.01,96);for(let r=0;r<96;r+=4){const a=7.5-r;t.put(r%8===0?pn:hn,s+n*.31,-.07,a,.18,1.2,.44),t.put(At,s+n*.37,-.5,a,.31,.32,.13)}}return t}function n_(i,e,t){const n=new Et(i,e,100),s=[ft,hn,ji,qt][t];n.put(8426158,.2,-2.86,-.1,.82,.86,.78),n.put(11054265,.1,-2.17,0,2.14,.76,1.52),n.put(16767901,0,-1.44,-.1,3.34,.94,2.69);for(let a=0;a<6;++a)n.put(a%2?Dr:15711364,a*.75-1.87,-1-a%3*.18,1.21,.74,.62,.74);n.put(qt,0,-.64,0,5.6,.63,3.86),n.put(ft,0,-.15,0,5.81,.39,4.05),n.put(s,-.55,.98,0,2.72,2,2.48),n.put(pn,-.55,2.02,0,3.02,.25,2.75),n.put(qt,1.44,.68,.12,1.38,1.44,2),n.put(ft,1.44,1.44,.12,1.61,.16,2.25),n.put(hn,-.69,.72,1.35,1.18,1.36,.28),n.put(un,-.69,.63,1.52,.86,1.14,.1);for(let a=0;a<4;++a)n.put(Dr,-.69,.19+.24*a,1.59,.78,.21,.06);for(let a=0;a<3;++a){const o=a===2?1.4:a===1?.35:-1.56;n.put(un,o,1-a*.08,1.25,.52,.74,.1),n.put(Gn,o,1-a*.08,1.32,.37,.52,.08)}let r;if(t===0){const a=new Et(i,e,10);a.position.set(-.94,2.08,0),a.rotation.z=-.3,a.put(qt,0,1.16,0,1.55,2.34,1.46),a.put(Jt,0,2.42,0,1.16,.32,1.1),a.put(qt,0,2.88,0,.76,.72,.75),a.put(hn,0,3.29,0,.98,.28,.97),a.put(bt,-.55,1.28,.74,.18,1.95,.04),a.put(hn,0,1.17,0,1.61,1.11,1.54),a.put(ft,0,1.17,.8,.68,.68,.08,0,0,Math.PI/4),a.put(bt,.19,3.77,0,.31,.31,.31),a.put(Gn,-.19,4.23,0,.5,.5,.5),n.add(a)}else if(t===1)for(const a of[-1.39,.27]){const o=a<0?2.66:1.97;n.put(16773073,a,2.15+o/2,-.45,.75,o,.75);for(const l of[.24,.66])n.put(hn,a,2.15+o*l,-.45,.78,o*.2,.78);n.put(Ki,a,2.15+o,-.45,.98,.24,.98),n.put(fn,a,2.3+o,-.45,.65,.08,.65),n.put(bt,a+.16,2.74+o,-.45,.38,.39,.39),n.put(bt,a+.44,3.39+o,-.45,.59,.55,.61)}else if(t===2){n.put(qt,-.36,3,0,.56,2,.57),r=new Et(i,e,10),r.position.set(-.36,3.73,.68);for(let a=0;a<4;++a){const o=a*Math.PI/4;r.put(At,0,0,0,.51,3.34,.48,0,0,o),r.put(ft,0,0,.12,1.05,2.48,.45,0,0,o)}r.put(hn,0,0,.43,1.04,1.04,.26),r.put(bt,0,0,.59,.51,.51,.16),n.add(r)}else{const a=[Ki,ji,hn,ft,qt,hn];for(let o=0;o<a.length;o++){const l=o<3?-1.38:o<5?.07:1.54,c=o<3?2.6+o:o<5?2.6+o-3:1.99;if(n.put(a[o],l,c,0,1.34,.86,1.54),n.put(ft,l,c+.35,0,1.41,.16,1.61),n.put(un,l,c+.03,.79,.5,.16,.06),o===2||o>=4)for(const h of[-.41,0,.41])n.put(Jt,l+h,c+.61,.31,.35,.59,.42),n.put(bt,l+h,c+.91,.31,.34,.09,.42)}}n.put(Ki,2.24,.51,.13,.27,.96,.27),n.put(Ki,2.09,1.07,.13,.57,.25,.27);for(const a of[-2.32,2.36])n.put(12350802,a,.3,1.09,.18,.6,.16),n.put(6146953,a,.73,1.09,.61,.62,.6);return n.rotation.y=t%2?-.38:.38,{island:n,wheel:r}}function i_(i,e,t){const n=new Et(i,e,12);for(let s=-2;s<=2;++s){const r=1+(2-Math.abs(s))*(.46+.33*Math.sin(s+t));n.put(bt,s*.92,r*.5,Math.sin(t+s)*.25,.95,r,1.8),Math.abs(s)<2&&n.put(16383231,s*.89,.42,1,.91,.84,1)}return n.rotation.y=Math.sin(t*43)*.53,n}function s_(i,e,t,n){const s=new Dn,r=new Et(e,n,24),a=new Et(t,n,24);s.add(r,a),r.put(fn,0,-.12,0,.2,.32,.19),r.put(At,0,-.24,0,.23,.06,.21);let o;if(i===1){o=1,r.put(ws,0,0,-.24,.34,.31,.75),r.put(qt,0,.08,-.59,.39,.32,.46);for(let l=0;l<3;l++)r.put(ft,.18,.01,-.12-l*.08,.04,.14,.04);a.put(ft,0,.2,-.11,.32,.55,.32,_t),a.put(16775604,0,.26,-.11,.31,.46,.24,_t),a.put(At,0,.2,.17,.25,.08,.25,_t),a.put(pn,0,.21,-.4,.34,.1,.34,_t),a.put(At,0,.08,-.91,.26,.2,.26,_t)}else if(i===2){o=1.08,r.put(hn,0,.05,-.25,.65,.42,.77),r.put(13186379,0,.03,.15,.53,.3,.09),r.put(fn,0,.26,-.31,.19,.1,.42),a.put(ft,.37,.04,-.23,.37,.46,.37);for(let l=-1;l<=1;++l)r.put(Dr,l*.24,.09,-.79,.21,.2,.42),r.put(hn,l*.24,.09,-.99,.235,.25,.17),r.put(ft,l*.12,.08,.2,.06,.17,.05)}else if(i===3){o=1.53,r.put(ji,0,.04,-.21,.5,.47,.73),r.put(pn,0,.04,.17,.39,.36,.1),r.put(Jt,0,.04,.23,.22,.13,.05),r.put(fn,.3,-.04,-.11,.21,.42,.32);for(let l=0;l<4;l++)r.put(At,.36,l*.095-.16,-.03,.15,.06,.3);a.position.y=.07;for(let l=0;l<6;++l){const c=l*Math.PI/3,h=Math.cos(c)*.15,d=Math.sin(c)*.15;a.put(l%2?Dr:fn,h,d,-1.01,.13,1.02,.13,_t),a.put(un,h,d,-1.52,.087,.03,.087,_t)}a.put(At,0,0,-.58,.55,.15,.55,_t),a.put(ji,0,0,-1,.51,.12,.51,_t),a.put(fn,0,0,-1.34,.53,.14,.53,_t),a.put(ft,0,.23,-1.34,.08,.15,.08,_t)}else{o=1.54,r.put(pn,0,.06,-.24,.43,.49,.92),r.put(At,0,.06,.21,.47,.51,.12),r.put(Jt,0,.06,.28,.32,.32,.06);for(let l=0;l<$i.length;l++)r.put($i[l],0,.17,.045-l*.098,.46,.3,.083);r.put(un,0,.33,-.23,.16,.09,.43),a.put(At,0,.08,-.71,.49,.14,.49,_t),a.put(Jt,0,.08,-1.03,.34,.58,.34,_t),a.put(ji,0,.08,-.96,.42,.11,.42,_t),a.put(At,0,.08,-1.24,.42,.08,.42,_t),r.put(Gn,0,.08,-1.39,.24,.24,.24,.68,.67,0)}return{root:s,tubes:a,reach:o}}class r_ extends Dn{constructor(t,n,s){super();D(this,"head");D(this,"legs",[]);D(this,"arms",[]);D(this,"weapons");D(this,"bank",0);D(this,"previousX",0);D(this,"morph",0);D(this,"kick",0);D(this,"rotor",0);D(this,"muzzle",new H);const r=new Et(t,s,18);r.put(un,0,.74,0,.47,.48,.34),r.put(ws,0,.93,0,.62,.46,.42),r.put(ft,0,.66,0,.56,.095,.41),r.put(fn,0,1.17,0,.37,.15,.35),r.put(pn,0,.91,.31,.5,.49,.26);for(const a of[-1,1])r.put(ft,a*.2,.93,.36,.15,.47,.23),r.put(At,a*.2,1.2,.35,.11,.08,.13),r.put(fn,a*.2,.8,.37,.16,.07,.24);r.put(un,0,.96,.46,.24,.24,.05),r.put(16774284,0,.96,.49,.16,.16,.03),this.head=new Et(t,s,18),this.head.position.y=1.51,this.head.put(pn,0,0,0,.72,.65,.65),this.head.put(ws,0,.06,.015,.77,.51,.69),this.head.put(qt,0,.29,.015,.62,.105,.6),this.head.put(ft,0,.36,.01,.21,.1,.64),this.head.put(ft,0,.22,.35,.21,.28,.09),this.head.put(un,0,.01,-.34,.68,.31,.11),this.head.put(un,0,-.249,.321,.54,.049,.041),this.add(r,this.head);for(const a of[-1,1]){this.head.put(pn,a*.247,.12,.36,.135,.087,.02),this.head.put(qt,a*.247,.142,.37,.11,.028,.02),this.head.put(ft,a*.405,0,.02,.105,.3,.28),this.head.put(At,a*.46,0,.02,.04,.16,.16),this.head.put(Gn,a*.14,.01,-.4,.105,.16,.05);const o=new Et(t,s,6);o.position.set(a*.164,.58,0),o.put(un,0,-.11,0,.205,.31,.21),o.put(ws,0,-.29,0,.24,.22,.26),o.put(ft,0,-.405,-.03,.26,.13,.29),o.put(pn,0,-.49,-.074,.28,.13,.4),o.put(fn,0,-.55,-.074,.29,.06,.41),this.legs.push(o);const l=new Et(t,s,6);l.position.set(a*.432,1.036,.008),l.put(ft,0,0,0,.25,.245,.29),l.put(un,0,-.145,0,.176,.22,.2),l.put(qt,0,-.254,-.056,.212,.195,.235),l.put(fn,0,-.265,-.192,.22,.2,.14),this.arms.push(l),this.add(o,l)}this.weapons=[1,2,3,4].map(a=>s_(a,t,n,s));for(const{root:a}of this.weapons)this.arms[1].add(a)}animate(t,n,s){const r=t.playerZ*2.55,a=t.status==="title"?0:Math.sin(r),o=n>0?(t.playerX-this.previousX)/n:0;this.previousX=t.playerX,this.bank+=(cn(o/14,-1,1)-this.bank)*(1-Math.exp(-11*n)),this.position.set(t.playerX,.048*a*a+.012*(1+Math.sin(s*5)),0),this.rotation.set(-.052,-.115*this.bank+t.playerX*.05,-.13*this.bank),this.head.rotation.y=-.12*this.bank+.047*a,this.legs[0].rotation.x=.56*a,this.legs[1].rotation.x=-.56*a,this.arms[0].rotation.x=.4-.48*a,this.arms[1].rotation.x=1.03+.05*a;const l=this.weapons[t.weaponTier-1];for(let u=0;u<this.weapons.length;u++)this.weapons[u].root.visible=this.weapons[u]===l;this.morph=Math.max(0,this.morph-n);const c=qo(this.kick);this.kick=Math.max(0,this.kick-n*12);const h=1+.38*Math.sin(Math.PI*this.morph/.31),d=h*(1+.12*c);l.root.position.set(.241,-.038+.1*c,-.256+.06*c),l.root.rotation.set(-this.arms[1].rotation.x+.066+.1*c,-.115,0),l.root.scale.set(d,d,h*(1-.14*c)),t.weaponTier===3&&(t.status==="playing"&&(this.rotor=(this.rotor+n*19)%(Math.PI*2)),l.tubes.rotation.z=this.rotor),this.muzzle.set(0,.08,-l.reach),l.root.localToWorld(this.muzzle)}evolve(){this.morph=.31}fire(){this.kick=1}reset(){this.kick=this.morph=this.rotor=this.bank=this.previousX=0}}function a_(i,e){const t=new Et(i,e,16);t.put(un,0,-.075,0,.37,.23,.35),t.put(ws,0,.04,0,.41,.29,.39),t.put(qt,0,.18,0,.35,.065,.33),t.put(ft,0,.228,0,.12,.05,.23),t.put(fn,0,.04,.201,.25,.17,.045),t.put(16775584,0,.04,.23,.175,.105,.03),t.put(ft,0,-.19,0,.2,.09,.21),t.put(fn,0,.035,-.24,.17,.17,.16);for(const n of[-1,1])t.put(At,n*.212,.037,0,.078,.17,.19),t.put(pn,n*.282,-.065,0,.114,.23,.19,0,0,n*.55),t.put(ft,n*.346,-.173,0,.094,.066,.13,0,0,n*.55);return t}function Ko(i,e){return new zt(i,new yi({map:e,transparent:!0,depthWrite:!1,fog:!1}))}const o_={add:Array.from({length:33},(i,e)=>e<16?"−"+(16-e):"+"+(e-16)),mul:["×0","×1","×2","×3"],div:["÷0","÷1","÷2"]};function Uh(i){const e=o_[i.op][i.op==="add"?i.value+16:i.value];return e!==void 0?e:(i.op==="mul"?"×":i.op==="div"?"÷":i.value<0?"−":"+")+Math.abs(i.value)}class l_ extends Dn{constructor(t,n,s,r){super();D(this,"frame");D(this,"pane");D(this,"sign",new Yo("gate"));D(this,"digits");this.glass=r,this.frame=new Et(t,n,14,!0),this.pane=new zt(s,new yi({map:r.blue,transparent:!0,depthWrite:!1})),this.digits=Ko(s,this.sign.map),this.digits.material.depthTest=!1,this.digits.renderOrder=3,this.add(this.frame,this.pane,this.digits)}show(t,n,s,r){this.visible=!0;const a=t.op==="mul"?"bonus":t.isPositive?"blue":"red",o=Ih[a],l=t.hitFlashTimer/.08,c=1-t.flipAnimTimer/.55,h=Math.sin(c*2*Math.PI)*(1-c),d=wo+.28*h,u=s-n,g=-r,_=To(g,7.5),M=To(g,5);this.position.set((n+s)/2,0,r),this.rotation.y=h*.78*(1-M),this.scale.setScalar(1+h*.14),this.scale.y*=1+.07*qo(l),this.frame.count=0;for(let y=-1;y<=1;y+=2){const R=y*(u/2-.128);this.frame.put(o.body,R,d/2,0,.256,d,.31),this.frame.put(l>.5?bt:o.edge,R-y*.077,d/2,.16,.052,d,.05),this.frame.put(o.body,R,.125,0,.34,.25,.42),this.frame.put(o.body,R,d,0,.34,.32,.41),this.frame.put(o.edge,R-y*.08,d+.13,0,.205,.085,.27),this.frame.put(bt,R-y*.105,d-.23,.19,.032,.155,.02)}this.frame.upload(),this.pane.material.map=this.glass[a],this.sign.text(Uh(t),o.ink),this.pane.material.color.setRGB(1+3*l,1+12*l,1+9*l),this.pane.position.set(0,d/2,0),this.pane.scale.set(u-.35,d-.1,1),this.digits.material.opacity=cn((r+42)/10,0,1);const m=Math.min(1.32,.98+g*.019)*(1+.13*l+.12*M),f=Math.min(m,u*.62)*1.25;this.digits.position.set(0,d*.6-f*.1+.75*_,.055-2.6*M),this.digits.scale.set(Math.min(m*2,u-.34),f,1),this.digits.material.depthTest=g>16}}class c_ extends Dn{constructor(t,n,s,r){super();D(this,"bounce",new Dn);D(this,"roll",new Dn);D(this,"shell");D(this,"sign",new Yo("barrel"));D(this,"badge");this.shell=new zt(t,new yr({map:r})),this.shell.rotation.z=_t,this.shell.scale.set(1.13,1.52,1.13);const a=new Et(t,n,16);for(const o of[-1,1])a.put(pn,o*.487,0,0,1.22,.18,1.22,0,0,_t),a.put(qt,o*.487,0,0,1.23,.116,1.23,0,0,_t),a.put(Ki,o*.76,0,0,1.13,.09,1.13,0,0,_t),a.put(ft,o*.82,0,0,.89,.056,.89,0,0,_t),a.put(At,o*.86,0,0,.56,.056,.56,0,0,_t);this.roll.add(this.shell,a),this.badge=Ko(s,this.sign.map),this.bounce.add(this.roll),this.add(this.bounce,this.badge)}show(t,n,s,r){this.visible=!0,this.position.set(t.x,t.radius,n),this.roll.rotation.set(t.rollAngle,-.17,0,"YXZ");const a=t.hitFlashTimer/.08,o=qo(a);this.bounce.scale.set(1+.16*o,1-.14*o,1+.16*o),this.bounce.position.y=-.14*t.radius*o,this.roll.scale.setScalar(t.radius/.6),this.shell.material.emissive.setScalar(1.6*a*a),this.sign.badge(t.label,t.hp,t.maxHp),this.badge.scale.set(1.5*s,s,1),this.badge.position.set(0,t.radius+.1+s/2,.1),this.badge.quaternion.copy(r.quaternion)}}class h_{constructor(e,t){D(this,"label");D(this,"life",0);D(this,"x",0);D(this,"y",0);D(this,"z",0);D(this,"duration",0);D(this,"small",!1);D(this,"reward",!1);D(this,"view",new H);this.label=Ko(e,t),this.label.renderOrder=4}start(e,t,n,s,r,a){this.x=t,this.y=n,this.z=s,this.small=r,this.reward=a,this.duration=this.life=r?.35:.75,this.label.material.map=e}update(e,t,n){this.life-=e;const s=this.z-t.playerZ;if(this.label.visible=this.life>0&&s>(this.reward?-1:0),!this.label.visible)return;const r=1-this.life/this.duration,a=(this.small?.39:this.reward?.43:.57)*(1+.1*Math.sin(Math.PI*r))*(1+.038*Math.max(0,s)),o=this.small?.57:this.reward?.55:1.05;this.label.position.set(this.x,this.y+r*o,-s-(this.reward?0:2.6*To(s,5))),this.label.scale.set(a*4,a,1),this.label.quaternion.copy(n.quaternion),this.label.material.opacity=Math.min(1,this.life*6),this.view.copy(this.label.position).applyMatrix4(n.matrixWorldInverse),this.view.x/=-this.view.z,this.view.y/=-this.view.z,this.view.z=a/-this.view.z}yieldTo(e){if(!e.label.visible||e.small&&e.life<this.life)return;const t=this.view,n=e.view;Math.abs(t.y-n.y)<(t.z+n.z)*.55&&Math.abs(t.x-n.x)<t.z*.8+n.z*(e.small?.8:2)&&(this.life=0,this.label.visible=!1)}}function Rc(i,e,t){const n=new Et(i,new yi({map:Hg(e),transparent:!0,depthWrite:!1,blending:Da,fog:!1}),t,!0);return n.renderOrder=2,n}class u_{constructor(e){D(this,"renderer");D(this,"software",e_());D(this,"skies",jg());D(this,"fog",new ko(bo[0].horizon,24,85));D(this,"sun",new Bd(16773844,2.42));D(this,"scene",new md);D(this,"camera",new En(46,1,.1,128));D(this,"projected",new H);D(this,"overlayStyles",document.createElement("style"));D(this,"focus",null);D(this,"hitHold",0);D(this,"width",1);D(this,"height",1);D(this,"left",0);D(this,"top",0);D(this,"portrait",0);D(this,"lastFrame",0);D(this,"frameCount",0);D(this,"rollingMs",0);D(this,"ratioLimit",1.75);D(this,"time",0);D(this,"hitFlashes",0);D(this,"shake",0);D(this,"impulse",0);D(this,"shakeX",0);D(this,"shakeY",0);D(this,"cameraX",0);D(this,"box",new Ci(1,1,1));D(this,"toy",this.software?this.box:new Xo(1,1,1,1,.075));D(this,"cylinder",new Vo(.5,.5,1,12));D(this,"plane",new Us(1,1));D(this,"lit",new yr);D(this,"enamel",new yr({map:Vg(),fog:!1}));D(this,"unlit",new yi);D(this,"deck",kg());D(this,"rails",t_(this.box,this.lit));D(this,"factories",[]);D(this,"clouds",[]);D(this,"captain",new r_(this.toy,this.cylinder,this.enamel));D(this,"drones",[]);D(this,"gates",[]);D(this,"barrels",[]);D(this,"glass",{red:Ma("red"),blue:Ma("blue"),bonus:Ma("bonus")});D(this,"drum",Xg());D(this,"voxels",new Et(this.box,this.enamel,Zg+Kg,!0));D(this,"shots",new Et(this.box,this.unlit,240,!0));D(this,"rays",new Et(this.box,this.unlit,10,!0));D(this,"glows",Rc(this.plane,!1,280));D(this,"stars",Rc(this.plane,!0,72));D(this,"shadows",new Et(this.plane,new yi({map:Wg(),transparent:!0,depthWrite:!1}),48,!0));D(this,"silhouettes",new Et(this.plane,new yi({map:Gg(),transparent:!0,depthWrite:!1}),9,!0));D(this,"debris",new qg(this.box,this.enamel));D(this,"popups",{tick:_s("+1"),flip:_s("FLIPPED!"),upgrade:_s("WEAPON UP!",!0),drones_3:_s(La.drones_3,!0),power_10:_s(La.power_10,!0)});D(this,"callouts",[]);D(this,"nextCallout",Wi);D(this,"nextTick",0);D(this,"impacts",Array.from({length:40},()=>({x:0,y:0,z:0,life:0,size:0,tint:0})));D(this,"nextImpact",0);D(this,"droneFlash",0);D(this,"laserLife",0);D(this,"laserX",0);D(this,"laserZ",0);D(this,"laserY",bn);this.canvas=e,this.overlayStyles.textContent=`
      #guide .focus[data-outer] {
        transform: var(--arm-position) !important;
        width: var(--arm-width) !important;
        height: var(--arm-height) !important;
      }`,this.software&&(this.canvas.parentElement?.classList.add("software"),this.overlayStyles.textContent+=`
        /* Swapping tutorial icons already changes the cue. Scaling the new
           SVG on top of the gate flip forces a second raster pass. */
        #guide .cue svg { animation: none; }
        #hud .rail-groove i { will-change: transform; }
        #hud .meter span { display: block; }
        #hud .meter.showdown span { transform: translateZ(0); }
        @media (orientation: portrait) {
          #hud .meter span { transform: translateZ(0); }
        }`),document.head.appendChild(this.overlayStyles),this.renderer=new Bg({canvas:e,antialias:!this.software,powerPreference:"high-performance"}),this.scene.background=this.skies[0],this.scene.fog=this.fog;const t=this.sun;t.position.set(6,9,4);const n=new Ud(16776444,12048127,2.04),s=new zt(this.plane,new yr({map:this.deck}));s.scale.set(8.04,96,1),s.rotation.x=-_t,s.position.z=-40,this.software?this.deck.anisotropy=1:(this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=bs,t.position.set(1.1,18,-4),t.target.position.z=-11,this.scene.add(t.target),t.castShadow=s.receiveShadow=!0,t.shadow.mapSize.set(512,512),Object.assign(t.shadow.camera,{left:-7,right:7,top:16,bottom:-26,near:.5,far:42}),t.shadow.camera.updateProjectionMatrix(),t.shadow.normalBias=.025,t.shadow.intensity=.68),this.silhouettes.visible=this.software,this.shadows.renderOrder=this.silhouettes.renderOrder=-1,this.scene.add(t,n,s,this.rails,this.captain,this.voxels,this.debris.mesh,this.shots,this.rays,this.glows,this.stars,this.shadows,this.silhouettes);for(let r=0;r<4;++r){const a=n_(this.box,this.enamel,r);this.factories.push(a),this.scene.add(a.island)}for(let r=0;r<16;++r)this.clouds.push(i_(this.box,this.lit,r));for(let r=0;r<8;++r)this.drones.push(a_(this.box,this.enamel));for(let r=0;r<2*Jg;++r)this.gates.push(new l_(this.toy,this.lit,this.plane,this.glass));for(let r=0;r<Qg;++r)this.barrels.push(new c_(this.cylinder,this.lit,this.plane,this.drum));for(let r=0;r<Wi+4;++r){const a=new h_(this.plane,this.popups.tick);this.callouts.push(a),this.scene.add(a.label)}if(this.scene.add(...this.clouds,...this.drones,...this.gates,...this.barrels),!this.software)for(const r of[this.captain,...this.drones,...this.gates,...this.barrels,this.voxels])r.traverse(a=>{a instanceof zt&&!a.material.transparent&&(a.castShadow=!0)});this.resize(),this.warmup()}warmup(){this.renderer.setViewport(0,0,8,8);const e=[],t=[];this.scene.traverse(n=>{n instanceof zt&&(n.frustumCulled&&(t.push(n),n.frustumCulled=!1),n instanceof So&&!n.count&&(e.push(n),n.count=1))}),this.renderer.compile(this.scene,this.camera);for(const n of[...this.skies,...Object.values(this.glass),...Object.values(this.popups)])this.renderer.initTexture(n);this.renderer.render(this.scene,this.camera),this.renderer.setViewport(0,0,this.width,this.height);for(const n of e)n.count=0;for(const n of t)n.frustumCulled=!0;if(this.software){const n=this.renderer.getContext(),s=this.canvas.parentElement;requestAnimationFrame(()=>{const r=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);n.flush();const a=performance.now()+4e3,o=()=>{if(r&&performance.now()<a&&!n.isContextLost()&&n.getSyncParameter(r,n.SYNC_STATUS)===n.UNSIGNALED){setTimeout(o,12);return}r&&n.deleteSync(r),s?.dispatchEvent(new Event("play-ready")),requestAnimationFrame(()=>{setTimeout(()=>s?.dispatchEvent(new Event("stage-ready")),50)})};setTimeout(o,12)})}}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight),this.left=e.left,this.top=e.top;const t=this.width/this.height,n=this.software?t<.78?.85:.6:Math.min(window.devicePixelRatio||1,this.ratioLimit);(this.canvas.width!==Math.floor(this.width*n)||this.canvas.height!==Math.floor(this.height*n)||this.renderer.getPixelRatio()!==n)&&this.renderer.setDrawingBufferSize(this.width,this.height,n),this.portrait=cn((1.77-t)/(1.77-.78),0,1),this.camera.aspect=t,this.camera.fov=46+20*this.portrait,this.camera.zoom=Math.min(1,t/.55);const s=Math.min(1,t/1.75);for(const r of this.skies)r.repeat.x=s,r.offset.x=(1-s)*.965;this.camera.updateProjectionMatrix(),this.poseCamera(this.cameraX)}checkFrameTime(e){const t=e?performance.now():0,n=this.lastFrame?t-this.lastFrame:0;if(this.lastFrame=t,n<=0||n>250){this.frameCount=0;return}if(this.rollingMs+=(n-this.rollingMs)/Math.min(++this.frameCount,30),this.frameCount<30||this.rollingMs<=42)return;const s=this.renderer.getPixelRatio();s>.85&&(this.ratioLimit=Math.max(.85,s-.2),this.renderer.setPixelRatio(this.ratioLimit),this.frameCount=0)}poseCamera(e){this.cameraX=e;const t=this.portrait;this.camera.position.set(e*(.25-.03*t)+this.shakeX,6.8+2.1*t+this.shakeY,9.2+4.4*t),this.camera.lookAt(e*(.15-.03*t),1.35+.05*t,-10.5+.5*t);const n=-.0134*e*this.camera.getFilmWidth()*cn((.65-this.camera.aspect)*8,0,1);n!==this.camera.filmOffset&&(this.camera.filmOffset=n,this.camera.updateProjectionMatrix()),this.camera.updateMatrixWorld()}scenery(e){this.deck.offset.y=e%8/8,this.rails.position.z=e%8;for(let t=0;t<this.factories.length;++t){const n=t%2?1:-1,{island:s,wheel:r}=this.factories[t];r&&(r.rotation.z=this.time*.94);const a=(e*.42+(t<2?41:5)-this.portrait*5)%72;s.position.set(n*(12.3-this.portrait*4.9),.19*Math.sin(this.time*1.1+t)+(t%2?.22:-.1),a-59),s.scale.setScalar((1-this.portrait*.35)*Math.min(1,(72-a)/6))}for(let t=0;t<this.clouds.length;++t){const n=this.clouds[t],s=t>>1,r=t%2?1:-1,a=(54-s*9+e*.2+this.time*.34+t%2*1.45+72)%72-62,o=s%3===2?8.3:-3.65+Math.sin(t*16)*1.8;n.position.set(r*(10.6+5.5*(s%3)+.94*Math.sin(.31*this.time+t)-4.35*this.portrait),o+.18*Math.cos(.7*this.time+t),a),n.scale.setScalar((1.04+s%2*.45)*Math.min(1,(10-a)/6))}}shade(e,t,n,s){this.shadows.put(bt,e,.012,t,n,s,1,-_t)}squad(e,t){this.captain.animate(e,t,this.time),this.software&&this.silhouettes.put(bt,e.playerX-.47,.014,-.12,2.43,1.53,1,-_t),this.shade(e.playerX,0,.94,.67);const n=this.captain.muzzle;if(e.muzzleFlashTimer>0){const s=.4+9*e.muzzleFlashTimer;this.stars.put(e.weaponTier<3?16764265:Jt,n.x,n.y,n.z,s,s,1)}this.droneFlash=Math.max(0,this.droneFlash-t);for(let s=0;s<this.drones.length;++s){const r=this.drones[s];if(r.visible=s<e.drones,!r.visible)continue;const a=s%2?1:-1,o=s>>1,l=Math.sin(this.time*4.5+s*1.9),c=e.playerX+a*((a<0?1.1:1.41)+.63*o),h=cn(c,-3.92,3.92),d=1.08+o*.15+.097*l+.2*Math.abs(c-h),u=-.08-.67*o-.25*Math.abs(c-h);if(r.position.set(h,d,u),r.rotation.set(.08*l,-.14*a,.12*l),this.software&&this.shade(h,u,.81,.59),this.glows.put(Jt,h,d-.25,u,.46,.57,1),this.droneFlash>0){const g=.25+this.droneFlash*6;this.stars.put(16767884,h,d+.05,u-.38,g,g,1)}}}barrelBadgeScale(e){return cn((this.camera.position.z+e)*(this.portrait*.023+.066),1.34,3.35)}obstacles(e){for(const t of this.gates)t.visible=!1;for(const t of this.barrels)t.visible=!1;for(let t=0;t<e.gateRows.length;++t){const n=e.gateRows[t],s=e.playerZ-n.z;if(!(n.consumed||s<-51||s>0))for(let r=0;r<n.panels.length;++r){const a=n.panels[r],o=a.side==="right"?n.splitX:a.minX,l=a.side==="left"?n.splitX:a.maxX;if(this.gates[2*t+r].show(a,o,l,s),this.shade((o+l)/2,s,l-o+.4,.8),a.hitFlashTimer>0){const c=.6+6*a.hitFlashTimer;this.glows.put(Gn,(o+l)/2,1,s+.11,(l-o)*c,wo*c,1)}}}for(let t=0;t<e.barrels.length;++t){const n=e.barrels[t],s=e.playerZ-n.z;if(n.passed||n.destroyed||s<-46||s>0)continue;const r=this.barrelBadgeScale(-s);this.barrels[t].show(n,s,r,this.camera),this.shade(n.x-.17,s,2.3,1.55),this.glows.put(At,n.x,n.radius+.33,s,2.66,2.42,1)}}sweepColumn(e,t){const n=e.boss;if(this.hitHold=n?.hitFlashTimer?.12:Math.max(0,this.hitHold-t),e.level!==1||e.onboardingStep!==2||e.onboardingSkipped||e.phase!=="boss_fight"||e.status!=="playing"||!n?.aliveCount||this.hitHold){this.focus?.removeAttribute("data-outer");return}this.focus??(this.focus=this.canvas.parentElement?.querySelector("#guide .focus")??null);let s=-1,r=0;for(const a of n.voxels)a.alive&&Math.abs(a.localX)>s&&(s=Math.abs(a.localX),r=a.gx);return r}structure(e,t,n){const s=e.playerZ-t.z,r=t.kind==="boss";if(t.passed||!t.aliveCount||s<(r?-115:-77)||s>2)return;const a=r&&e.level===1?Math.max(0,-s-Ca):0,o=1+a*(.019+.026*this.portrait),l=t.voxelSize*.96*o,c=r?.18+.14*Math.sin(this.time*3.9):0,h=r?t.hitFlashTimer*2.4:0,d=Math.sin(this.time*4.7)*(.14+a*.014);let u=1/0,g=1/0,_=-1/0,M=-1/0;this.shade(t.centerX-.18,s,t.width*1.28,t.depth+1.8);for(let m=0;m<t.voxels.length;++m){const f=t.voxels[m];if(!f.alive)continue;const R=r&&Math.abs(f.localX)>t.width*.26&&f.localY>t.height*.32?d*Math.sign(f.localX)*(f.localY/t.height):0,w=t.centerX+f.localX*o,T=(f.worldY+R)*o+c,E=s-f.localZ*o-h;if(this.voxels.put(f.hitFlash>0?bt:qi[f.colorId],w,T,E,l,l,l),n!==void 0&&Math.abs(f.gx-n)<=1){const p=this.projected.set(w,T,E).applyMatrix4(this.camera.matrixWorldInverse),S=9+l*.34*this.height*this.camera.projectionMatrix.elements[5]/-p.z;p.applyMatrix4(this.camera.projectionMatrix);const U=this.left+(1+p.x)*this.width*.5,C=this.top+(1-p.y)*this.height*.5;u=Math.min(u,U-S),_=Math.max(_,U+S),g=Math.min(g,C-S),M=Math.max(M,C+S)}if(r&&f.colorId===7){const p=l*(2.65+.26*Math.sin(this.time*7));this.glows.put(Jt,w,T,E+l*.58,p,p,1),this.stars.put(Gn,w,T,E+l*.6,l,l,1)}e.weaponTier===4&&Math.abs(w-e.playerX)<pr+t.voxelSize*.5&&(f.worldZ<this.laserZ||f.worldZ===this.laserZ&&Math.abs(T-bn)<Math.abs(this.laserY-bn))&&(this.laserX=w,this.laserZ=f.worldZ,this.laserY=T)}this.focus&&u<_&&(this.focus.toggleAttribute("data-outer",!0),this.focus.style.setProperty("--arm-position",`translate(${Math.round(u)}px,${Math.round(g)}px)`),this.focus.style.setProperty("--arm-width",`${Math.ceil(_-u)}px`),this.focus.style.setProperty("--arm-height",`${Math.ceil(M-g)}px`))}laser(e){const t=this.captain.muzzle;for(let d=0;d<e.gateRows.length;++d){const u=e.gateRows[d];if(!(u.consumed||u.z<e.playerZ||u.z>=this.laserZ))for(let g=0;g<u.panels.length;++g){const _=u.panels[g];e.playerX>=_.minX-pr&&e.playerX<=_.maxX+pr&&(this.laserX=cn(e.playerX,_.minX,_.maxX),this.laserZ=u.z,this.laserY=bn)}}for(let d=0;d<e.barrels.length;++d){const u=e.barrels[d];!u.passed&&!u.destroyed&&u.z>=e.playerZ&&u.z<this.laserZ&&Math.abs(u.x-e.playerX)<u.radius+pr&&(this.laserX=u.x,this.laserZ=u.z,this.laserY=u.radius)}const n=e.playerZ-this.laserZ;if(n>=t.z)return;const s=this.laserX-t.x,r=this.laserY-t.y,a=n-t.z,o=Math.hypot(s,r,a),l=Math.atan2(r,-a),c=-Math.asin(s/o),h=.93+.09*Math.sin(this.time*48);for(let d=0;d<$i.length;++d){const u=(d-2.5)*.065*h;this.rays.put($i[d],t.x+s/2+u,t.y+r/2,t.z+a/2,.075*h,.085,o,l,c)}this.rays.put(bt,t.x+s/2,t.y+r/2+.022,t.z+a/2,.126,.1,o,l,c),this.stars.put(Gn,this.laserX,this.laserY,n+.28,1.75,1.75,1),this.glows.put(Jt,t.x,t.y,t.z,1.65,1.65,1)}bullets(e){const t=this.captain.muzzle;for(let n=0;n<e.projectiles.length;++n){const s=e.projectiles[n],r=e.playerZ-s.z,a=s.fromDrone?Jt:s.tier===1?ft:s.tier===2?16750658:s.tier===3?6943999:$i[s.id%$i.length],o=s.fromDrone?.072:s.tier===4?.19:.117,l=s.fromDrone?.68:s.tier===4?1.68:1.08,c=s.fromDrone?0:cn((6+r)/5,0,1),h=s.x+c*(t.x-e.playerX),d=s.y+c*(t.y-s.y),u=s.fromDrone?r:Math.min(r,t.z);this.shots.put(a,h,d,u,o,o,l,0,-Math.atan2(s.vx,s.vz));const g=u+l*.5,_=h-s.vx/s.vz*l*.5;this.glows.put(a,_,d,g,o*6.6,l*1.12,1),this.glows.put(bt,_,d,g+.04,o*3.6,o*3.6,1)}e.weaponTier===4&&this.laserLife>0&&this.laser(e)}popup(e,t,n,s,r=!1,a=!1){r?(this.callouts[this.nextTick].start(e,t,n,s,!0,a),this.nextTick=(this.nextTick+1)%Wi):(this.callouts[this.nextCallout].start(e,t,n,s,!1,a),++this.nextCallout===this.callouts.length&&(this.nextCallout=Wi))}impact(e,t,n,s,r=Gn){const a=this.impacts[this.nextImpact];this.nextImpact=(this.nextImpact+1)%this.impacts.length,a.x=e,a.y=t,a.z=n,a.size=s,a.tint=r,a.life=.14,this.hitFlashes++}handleEvents(e,t){let n=0;for(let s=0;s<e.length;++s){const r=e[s];switch(r.type){case"shot_fired":r.fromDrone?this.droneFlash=.095:(this.captain.fire(),r.tier===4&&(this.laserLife=.17));break;case"gate_tick":{const a=this.nextTick%2?.75:-.75;this.popup(this.popups.tick,cn(r.x,-2.8,2.8)+a,3.65,r.z,!0),this.impact(r.x,bn,r.z,1.68),this.debris.burst(r.x,bn,r.z,bt,4,.064,!0),this.debris.burst(r.x,bn,r.z,Jt,3,.082,!0);break}case"gate_flipped":this.impulse=Math.max(this.impulse,.16),this.popup(this.popups.flip,cn(r.x,-2.4,2.4),4.4,r.z),this.impact(r.x,1.18,r.z,3.4),this.debris.burst(r.x,1.18,r.z,Jt,20,.11,!0),this.debris.burst(r.x,1.18,r.z,At,14,.088,!0),this.debris.burst(r.x,1.18,r.z,bt,14,.07,!0);break;case"barrel_hit":this.impact(r.x,.73,r.z-.44,1.95,16773039),this.debris.burst(r.x,.8,r.z-.52,At,7,.085,!0),this.debris.burst(r.x,.8,r.z-.52,bt,3,.052,!0);break;case"barrel_destroyed":this.impulse=Math.max(this.impulse,.2),this.impact(r.x,.86,r.z,3.8,16768632),this.debris.burst(r.x,.62,r.z,At,22,.27),this.debris.burst(r.x,.9,r.z,qt,9,.22),this.debris.burst(r.x,.75,r.z,bt,14,.105,!0),(r.reward==="drones_3"||r.reward==="power_10")&&this.popup(this.popups[r.reward],r.x,3.85,r.z,!1,!0);break;case"weapon_evolved":{this.captain.evolve();const a=e[s-1];a?.type==="barrel_destroyed"&&this.popup(this.popups.upgrade,a.x,3.85,a.z,!1,!0);break}case"voxel_hit":case"voxel_destroyed":{const a=r.y+(r.isBoss?.18+.14*Math.sin(this.time*3.9):0);this.impulse=Math.max(this.impulse,.045+.015*Math.min(3,n++)),this.impact(r.x,a,r.z,r.type==="voxel_destroyed"?1.85:1.3,bt),r.type==="voxel_destroyed"&&(this.debris.burst(r.x,a,r.z,qi[r.colorId],this.software?2:3,.29),this.debris.burst(r.x,a,r.z-.16,r.isBoss?ft:Gn,this.software?2:3,.055,!0));break}case"wall_impact":this.impulse=Math.max(this.impulse,.24),this.impact(r.x,1.1,r.z,2.8,16764593);break;case"boss_defeated":{this.impulse=.38;const a=t.mode==="endless"?t.playerZ+9:r.z,o=t.boss?.width??6;for(let l=0;l<qi.length;++l){const c=r.x+o*(l/(qi.length-1)-.5),h=1.9+Math.random()*3,d=qi[l];this.impact(c,h,a,3.2,d),this.debris.burst(c,h,a,d,this.software?30:42,.37,!1,1.65),this.debris.burst(c,h,a,d,this.software?10:14,.13,!0,1.9)}break}}}}render(e,t){const{width:n,height:s,camera:r}=this;e.status==="title"&&r.aspect>=1.15?(!r.view?.enabled||r.view.fullWidth!==n||r.view.fullHeight!==s)&&r.setViewOffset(n,s,-Math.round(n*.185),0,n,s):r.view?.enabled&&r.clearViewOffset(),t=e.status==="paused"||e.rulesModalOpen?0:cn(t,0,.05),this.software||this.checkFrameTime(e.status==="playing"&&t>0);const a=e.chapter-1;this.scene.background!==this.skies[a]&&(this.scene.background=this.skies[a],this.fog.color.set(bo[a].horizon)),this.time+=t,this.shake=Math.max(this.impulse,this.shake*Math.exp(-11*t)),this.impulse=0,this.shakeX=Math.sin(this.time*119)*this.shake,this.shakeY=Math.cos(this.time*97)*this.shake*.71,this.poseCamera(e.playerX),this.scenery(e.playerZ),this.glows.count=this.stars.count=this.shadows.count=this.silhouettes.count=0,this.shots.count=this.rays.count=this.voxels.count=0,this.laserLife=Math.max(0,this.laserLife-t),this.laserX=e.playerX,this.laserZ=e.playerZ+Ca,this.laserY=bn,this.squad(e,t),this.obstacles(e);for(let l=0;l<e.walls.length;++l)this.structure(e,e.walls[l]);const o=this.sweepColumn(e,t);e.boss&&this.structure(e,e.boss,o),this.bullets(e);for(let l=0;l<this.impacts.length;++l){const c=this.impacts[l];if(c.life<=0)continue;const h=c.size*c.life/.14,d=e.playerZ-c.z+.34;this.stars.put(bt,c.x,c.y,d,h,h,1),this.glows.put(c.tint,c.x,c.y,d,h*1.3,h,1),c.life-=t}this.glows.upload(),this.stars.upload(),this.shadows.upload(),this.silhouettes.upload(),this.shots.upload(),this.rays.upload(),this.voxels.upload(),this.debris.update(t,e.playerZ);for(let l=0;l<this.callouts.length;++l)this.callouts[l].update(t,e,this.camera);for(let l=0;l<Wi;++l){const c=this.callouts[l];for(let h=0;c.label.visible&&h<this.callouts.length;++h)l!==h&&c.yieldTo(this.callouts[h])}this.renderer.render(this.scene,this.camera)}worldToScreen(e,t,n,s){const r=this.projected.set(e,t,s-n).project(this.camera);return{x:this.left+(1+r.x)*this.width*.5,y:this.top+(1-r.y)*this.height*.5,visible:Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&Math.abs(r.z)<=1}}getInteractiveTargets(e){e.playerX!==this.cameraX&&this.poseCamera(e.playerX);const t=[],n=(r,a,o,l,c,h)=>{if(c<e.playerZ||c-e.playerZ>46)return;const d=this.worldToScreen(o,l,c,e.playerZ);if(!d.visible)return;const u=Math.abs(this.worldToScreen(o+h,l,c,e.playerZ).x-d.x);t.push({id:r,label:a,x:d.x,y:d.y,radius:Math.max(12,u)})};for(const r of e.gateRows)if(!r.consumed)for(const a of r.panels)n(a.id,Uh(a),(a.minX+a.maxX)/2,wo/2,r.z,.9);for(const r of e.barrels)!r.passed&&!r.destroyed&&n(r.id,r.label,r.x,r.radius,r.z,r.radius);const s=r=>{if(r.passed||!r.aliveCount)return;let a=1/0,o=0,l=0;for(const c of r.voxels){if(!c.alive)continue;const h=Math.abs(c.localX)+Math.abs(c.worldY-r.height*.45);h<a&&(a=h,o=c.worldX,l=c.worldY)}n(r.id,r.name,o,l,r.z,.95)};for(const r of e.walls)s(r);return e.boss&&s(e.boss),t.sort((r,a)=>a.y-r.y)}getJuiceStats(){return{activeDebris:this.debris.activeCount,peakDebris:this.debris.peakCount,debrisCapacity:this.debris.capacity,activeShots:this.shots.count,shotCapacity:this.shots.instanceMatrix.count,hitFlashes:this.hitFlashes,shakeMagnitude:this.shake}}clearEffects(){this.hitHold=0,this.focus?.removeAttribute("data-outer"),this.debris.clear(),this.captain.reset(),this.time=0,this.hitFlashes=this.shots.count=0,this.impulse=this.shake=this.shakeX=this.shakeY=this.laserLife=this.droneFlash=0,this.camera.view?.enabled&&this.camera.clearViewOffset(),this.poseCamera(0),this.nextCallout=Wi,this.nextTick=this.nextImpact=0;for(const e of this.impacts)e.life=0;for(const e of this.callouts)e.life=0,e.label.visible=!1}dispose(){this.canvas.parentElement?.classList.remove("software"),this.focus?.removeAttribute("data-outer"),this.overlayStyles.remove();const e=new Set,t=new Set,n=new Set([this.deck,this.drum,...Object.values(this.glass),...Object.values(this.popups),...this.skies]);this.scene.traverse(s=>{s instanceof zt&&(s instanceof So&&s.dispose(),e.add(s.geometry),t.add(s.material),s.material.map&&n.add(s.material.map))});for(const s of n)s.dispose();for(const s of e)s.dispose();for(const s of t)s.dispose();this.scene.clear(),this.sun.shadow.dispose(),this.renderer.dispose()}}const Fh={normal:"",hard:"HARD",boss:"BOSS",relief:"BLITZ"},d_={help:'<path d="M8 8a4.25 4.25 0 1 1 6.6 3.6Q12 13 12 15M12 19v.1" fill="none" stroke="currentColor" stroke-width="3.3"/>',sound:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14" stroke="currentColor" stroke-width="2.1" fill="none"/>',haptics:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="6.7" y="3" width="10.6" height="18" rx="2"/><path d="M11 18h2M3 7l-1 3 1 3-1 3m19-9 1 3-1 3 1 3"/></g>',pause:'<rect x="5" y="4" width="5.5" height="16" rx="1.7"/><rect x="14" y="4" width="5.5" height="16" rx="1.7"/>',restart:'<path d="M20 9a8 8 0 1 0-1 8" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M12 10l10-9v9z"/>',bolt:'<path fill="#ffdc32" stroke="#55330d" stroke-width="1.5" d="M13 1 3 14h7l-2 9L21 9h-8l3-8z"/><path d="m13 3-6 9h3z" fill="#fffbb0"/>',bot:'<g stroke="#142e5b" stroke-width="1.4"><path fill="#ffc52c" d="M11 3h2v5h-2zM1 9h22v8H1z"/><rect x="3.5" y="6" width="17" height="15" rx="3" fill="#ff5855"/><path d="M5 10h14v7H5z" fill="#162e52"/><circle cx="12" cy="3" r="2" fill="#ff8530"/></g><path fill="#73faff" d="M7 12h3v3H7zm7 0h3v3h-3z"/><path fill="#ffdc52" d="M8 18h8v2H8z"/>',play:'<path d="M5 3Q5 1 7 2l15 9q1 1 0 2L7 22q-2 1-2-1z"/>',endless:'<path d="M12 12C7 3 2 7 2 12s5 9 10 0 10-5 10 0-5 9-10 0Z" fill="none" stroke="currentColor" stroke-width="3.2"/>',levels:'<path d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z" stroke="currentColor" stroke-width=".1"/>',close:'<path d="m6 6 12 12M6 18 18 6" fill="none" stroke="currentColor" stroke-width="3.8"/>',next:'<path d="m8 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="4"/>',star:'<path d="m12 1 3.6 6.8 7.3 1.3-5.3 5.4 1.2 7.6-6.8-3.5-6.8 3.5 1.2-7.6L1 9.1l7.3-1.3Z" fill="#ffd323" stroke="#ba610b" stroke-width="1.5"/><path d="m12 4-2.5 5.6L5 10l6 2z" fill="#fff9bd"/>'};function sn(i){return`<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">${d_[i]}</svg>`}const f_={1:'<path fill="#208aff" d="M5 11h30v12H5z"/><path fill="#ffc52b" d="M1 13h6v8H1zm14-7h15v6H15z"/><path fill="#75eaff" d="M18 5h10v7H18z"/><path d="M10 15h7m10 2h5" stroke="white"/>',2:'<path fill="#ff535a" d="M7 8h26v14H7z"/><path fill="#ffc52b" d="M16 8h5v14h-5z"/><path fill="#c32b45" d="M2 6h10v6H2zM0 13h10v6H0zm4 7h10v6H4z"/><path d="M27 5h7v4h-7" fill="#accfee"/>',3:'<path fill="#556b97" d="M3 8h24v14H3z"/><path stroke="#b5d3fa" d="M4 11h21M4 15h21M4 19h21"/><path fill="#ffcd31" d="M9 7h5v16H9zm14 0h12v16H23z"/><ellipse cx="4" cy="15" rx="3" ry="7" fill="#354367"/>',4:'<path fill="#8c57ec" d="M10 9h23v13H10z"/><path fill="#54f0ff" d="m0 15 9-5h6v10H9zm22-3h8v7h-8z"/><path fill="#ffdc59" d="M14 7h5v16h-5zm17 0h5v16h-5z"/>'};function Cc(i){return`<svg aria-hidden="true" viewBox="-1 -1 41 34"><g transform="rotate(-22 20 16)" stroke="#102f61" stroke-width="1.7" stroke-linejoin="round">
    <path fill="#2353a0" d="M20 18h9l3 13h-7z"/>${f_[i]}</g></svg>`}function xs(i,e,t){return`<button class="toy tool ${t}" data-ui-id="${i}" aria-label="${e}" title="${e}">${sn(i)}</button>`}const Lc=1.4;class p_{constructor(e){D(this,"power");D(this,"powerPill");D(this,"level");D(this,"levelTag");D(this,"badges");D(this,"meter");D(this,"caption");D(this,"fill");D(this,"thumb");D(this,"toast");D(this,"rewards");D(this,"wave");D(this,"sound");D(this,"haptics");D(this,"playTools");D(this,"playInfo");D(this,"tier");D(this,"lastPower",null);D(this,"toastTime",0);D(this,"powerPulse",0);const t=Object.values(Mi);e.innerHTML=`
      <div class="stats">
        <div class="pill level"><span></span><b class="level-tag"></b></div>
        <div class="pill power" aria-label="Power">${sn("bolt")}<span></span></div>
        <div class="pill weapon">
          ${t.map(({tier:s,label:r,shortLabel:a})=>`<span data-tier="${s}">${Cc(s)}<span>${r}<b>${a}</b></span></span>`).join("")}
        </div>
      </div>
      <div class="meter">
        <span></span>
        <div class="track"><i></i>${sn("bot")}</div>
      </div>
      <div class="tools">
        ${xs("help","How to play","blue")}
        ${xs("sound","Sound","cyan")}
        ${xs("haptics","Haptics","purple")}
        ${xs("pause","Pause","gold")}
        ${xs("restart","Restart","coral")}
      </div>
      <div class="rail" data-ui-id="rail">
        ${sn("next")}<strong>SLIDE TO MOVE</strong>${sn("next")}
        <div class="rail-groove"><i></i></div>
      </div>
      <div class="toast" aria-live="polite">
        ${t.map(({tier:s,label:r})=>`<span data-reward="${s}">${Cc(s)}${s===3?"ROTARY MINIGUN":r}!</span>`).join("")}
        <span data-reward="boss">${sn("bot")}BOSS SHOWDOWN!</span>
        <span data-reward="wave">${sn("star")}<span></span></span>
      </div>`,this.level=e.querySelector(".level span"),this.levelTag=e.querySelector(".level-tag"),this.powerPill=e.querySelector(".power"),this.power=e.querySelector(".power span"),this.badges=e.querySelectorAll(".weapon [data-tier]"),this.meter=e.querySelector(".meter"),this.caption=e.querySelector(".meter span"),this.fill=e.querySelector(".track i"),this.thumb=e.querySelector(".rail-groove i"),this.sound=e.querySelector("[data-ui-id=sound]"),this.haptics=e.querySelector("[data-ui-id=haptics]"),this.playTools=e.querySelectorAll(".tools :is([data-ui-id=help], [data-ui-id=pause], [data-ui-id=restart])"),this.playInfo=e.querySelectorAll(".stats, .meter, .rail"),this.setPlaying(!1),this.toast=e.querySelector(".toast"),this.rewards=this.toast.querySelectorAll("[data-reward]"),this.wave=this.toast.querySelector("[data-reward=wave] span");const n=e.parentElement;n?.classList.contains("software")&&(this.level.textContent="LVL 1",this.power.textContent=String(ss[0].startPower),this.badges[0].classList.add("active"),this.caption.textContent="0%",this.fill.style.transform="scaleX(.01)",queueMicrotask(()=>this.prepareTitle(n)))}prepareTitle(e){const t=e.querySelector(".launch [data-ui-id=play]");if(!t)return;const n=document.createElement("div");n.className=t.className,n.setAttribute("role","status"),n.textContent="LOADING...",t.replaceWith(n),e.addEventListener("play-ready",()=>{n.replaceWith(t)},{once:!0})}settings(e,t){this.sound.ariaPressed=String(e),this.haptics.ariaPressed=String(t),this.sound.title=e?"Mute sound":"Enable sound",this.haptics.title=t?"Disable haptics":"Enable haptics"}setPlaying(e){this.playInfo.forEach(t=>{t.ariaHidden=String(!e)}),this.playTools.forEach(t=>{t.disabled=!e,t.tabIndex=e?0:-1,t.setAttribute("aria-hidden",String(!e))})}reset(){this.toastTime=0,this.powerPulse=0,this.lastPower=null,this.powerPill.style.transform="",this.toast.style.opacity="0"}update(e,t,n){const s=e.mode==="campaign"?`LVL ${e.level}`:`WAVE ${e.endlessWave}`;this.level.textContent!==s&&(this.level.parentElement.toggleAttribute("data-endless",e.mode==="endless"),this.level.textContent=s),this.levelTag.dataset.tag!==e.levelTag&&(this.levelTag.dataset.tag=e.levelTag,this.levelTag.textContent=Fh[e.levelTag],this.level.classList.toggle("special",e.levelTag!=="normal"));const r=String(e.power);if(this.lastPower!==null&&this.lastPower!==e.power&&(this.powerPulse=.28),this.lastPower=e.power,this.power.textContent!==r&&(this.power.textContent=r),this.powerPulse>0){this.powerPulse=Math.max(0,this.powerPulse-n);const h=1-this.powerPulse/.28,d=1+Math.sin(h*Math.PI)*.16;this.powerPill.style.transform=this.powerPulse>0?`scale(${d.toFixed(3)})`:""}if(this.tier!==e.weaponTier){this.tier=e.weaponTier;const h=String(this.tier);this.badges.forEach(d=>d.classList.toggle("active",d.dataset.tier===h))}const a=e.phase==="boss_fight"&&e.boss;this.meter.classList.toggle("showdown",!!a);const o=a?a.aliveCount/a.totalCount:e.progress,l=a?`SODA-BOT · ${a.aliveCount}`:`${Math.floor(e.progress*100)}%`;this.caption.textContent!==l&&(this.caption.textContent=l),this.fill.style.transform=`scaleX(${o})`;const c=(e.playerX-ii)/(ys-ii);this.thumb.style.transform=`translate3d(${c*100}%, 0, 0)`;for(const h of t)h.type==="weapon_evolved"&&this.celebrate(h.tier),h.type==="boss_phase_started"&&this.celebrate("boss"),h.type==="endless_wave_cleared"&&(this.wave.textContent=`WAVE ${h.wave} CLEAR!`,this.celebrate("wave"));if(this.toastTime>0){this.toastTime=Math.max(0,this.toastTime-n);const h=Math.min(1,(Lc-this.toastTime)/.16),d=Math.min(1,this.toastTime/.28);this.toast.style.opacity=String(h*d),this.toast.style.transform=`translate3d(-50%, ${6*(d-h)}px, 0)`}}celebrate(e){const t=String(e);this.rewards.forEach(n=>n.classList.toggle("active",n.dataset.reward===t)),this.toastTime=Lc}}const m_=`<svg viewBox="0 0 36 30" aria-hidden="true">
  <path fill="#ff6067" stroke="#b82a41" stroke-width="2" d="M2 5h14v20H2z"/>
  <path fill="#30bdff" stroke="#1359b3" stroke-width="2" d="M19 5h15v20H19z"/>
  <path stroke="white" stroke-width="3" d="M5 15h8m9 0h9m-4.5-4.5v9"/>
</svg>`,Oh=`<svg viewBox="0 0 36 30" aria-hidden="true" stroke-linejoin="round">
  <path d="M2 12 6 7 25 2 31 5 35 17 31 23 11 28 6 25z" fill="#ffcd32" stroke="#985008" stroke-width="2"/>
  <path d="M3 12 6 8 25 3 28 6z" fill="#fff692"/>
  <path d="M26 3 31 6 34 17 31 22 26 18 23 8z" fill="#ff9924" stroke="#985008" stroke-width="1.5"/>
  <path d="M8 7 6 12 10 24 13 27M21 4 19 9 23 21 26 24" fill="none" stroke="#474869" stroke-width="2.8"/>
  <path d="M16 8l-5 10 4-1v6l5-11-4 1z" fill="white"/>
</svg>`,Bh=i=>`<svg viewBox="0 0 36 30" aria-hidden="true">
  <path fill="#2196ff" stroke="#113e87" stroke-width="1.8" stroke-linejoin="round"
    d="${i}"/>
</svg>`,ba=Bh("M2 11h18V4l14 11-14 11v-7H2z"),Ea=[{symbol:m_,text:"Slide LEFT — auto-fire flips the <b>RED</b> gate <strong>BLUE!</strong>",retry:"Missed! Slide over — flip the NEXT <b>RED</b> gate <strong>BLUE!</strong>"},{symbol:Oh,text:"Slide RIGHT — blast <em>GOLD</em> barrel!",retry:"Missed! Slide &amp; smash the rescue <em>GOLD</em> barrel!"},{symbol:Bh("M1 15 11 5v7h14V5l10 10-10 10v-7H11v7z"),text:`Sweep <strong>LEFT &amp; RIGHT</strong> — blast Soda-Bot<span class="apostrophe">'</span>s outer arms!`,retry:"No upgrade — sweep left &amp; right on Boss arms!"}],Pc={2:"Steer through <strong>blue</strong> gates to gain power!",3:"Blast the <em>gold</em> barrel first, then flip <b>red!</b>",4:"<b>HARD!</b> Blast <em>gold</em> early to power through armor!",5:"Shoot <strong>blue</strong> to push the divider wider!",10:"Chapter Boss ahead! Charge <strong>blue</strong> for extra firepower!",11:"Stack <strong>+</strong> before <strong>×2</strong>. Dodge <b>÷2!</b>",12:"Track the moving divider. Stay on <strong>blue!</strong>",21:"Blast <em>gold</em> for the armor-piercing Laser Cannon!"};class g_{constructor(e,t){D(this,"focus");D(this,"cue");D(this,"skip");D(this,"previous","");D(this,"subject");D(this,"introducedAt",0);D(this,"startX",0);this.root=e,this.renderer=t,e.innerHTML=`
      <div class="focus" aria-hidden="true">
        <div class="spotlight"><i></i><i></i><i></i><i></i></div>
        <div class="focus-ring"></div>
      </div>
      <div class="gesture" aria-hidden="true">
        <svg class="trail" viewBox="0 0 160 24" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M150 12H11" stroke="#103a79" stroke-width="10"/>
          <path d="M150 12H11" stroke="currentColor" stroke-width="7"/>
          <path class="dashes" d="M150 12H11" stroke="#fff" stroke-width="4" stroke-dasharray="6 10"/>
          <path class="arrow" d="M14 4 4 12l10 8"/>
          <path class="arrow return" d="m146 4 10 8-10 8"/>
        </svg>
        <svg class="hand" viewBox="0 0 48 48">
          <circle cx="15" cy="10" r="9" fill="#ffdc44" stroke="#103a79" stroke-width="2"/>
          <path fill="white" stroke="#103a79" stroke-width="2.6" stroke-linejoin="round"
            d="M12 26V10a3.5 3.5 0 0 1 7 0v10q3-5 7 0 4-3 7 2 7-1 7 6v3q0 6-6 12H17L5 30q-4-7 2-7z"/>
          <path fill="#77ceff" d="M15 38h21l-3 4H18z"/>
        </svg>
      </div>
      <div class="hint">
        <span class="cue" aria-live="polite"></span>
        <button data-ui-id="skip" disabled>SKIP</button>
      </div>`,this.focus=e.querySelector(".focus"),this.cue=e.querySelector(".cue"),this.skip=e.querySelector("button");const n=e.parentElement;if(n?.classList.contains("software")){const s=document.createElement("span");s.className="cue cue-warmup",s.setAttribute("aria-hidden","true"),s.innerHTML=Oh+Ea[2].symbol+ba,e.appendChild(s),n.addEventListener("play-ready",()=>s.remove(),{once:!0})}}getTelemetry(e){const t=e.status==="playing"&&!e.rulesModalOpen&&!e.onboardingSkipped&&this.root.classList.contains("active"),n=t&&!this.focus.hidden;return{active:t,step:e.onboardingStep,cue:e.onboardingCue,spotlightActive:n,pulseVisible:n,handVisible:t,trailVisible:t}}update(e){const t=e.onboardingStep,n=e.level===1&&t<3,s=e.gateRows.find(f=>!f.consumed),r=e.level===3||e.level===4,a=e.level===21?e.barrels.find(f=>f.reward==="weapon_tier_4"):r?e.barrels[0]:void 0,o=r&&e.barrelsDestroyed>0&&s===e.gateRows[0]?s?.panels.find(f=>!f.isPositive):void 0;let l=n?t:0,c="";e.level===10&&e.phase==="boss_fight"?(l=2,c="Sweep <strong>both arms</strong> to finish the Chapter Boss!"):o?c="Switch lanes! Flip <b>red</b> for more power!":e.level===21&&s===e.gateRows[0]?c="Take <strong>blue</strong>, then blast <em>gold</em> for the Laser Cannon!":a?(l=1,!a.destroyed&&!a.passed&&(c=Pc[e.level])):(s===e.gateRows[0]||e.level===11&&s?.panels.some(f=>f.op==="mul"))&&(c=Pc[e.level]);const h=e.mode==="campaign"&&!e.onboardingSkipped&&(n||!!c);if(!h&&!this.previous)return;const d=n?s?.panels[0]:o??s?.panels.find(f=>f.isPositive)??s?.panels[0],u=a??e.barrels.find(f=>!f.destroyed&&!f.passed),g=l===1?u?.x??0:d?(d.minX+d.maxX)/2:0,_=l===1?"gold":l===0&&!d?.isPositive?"red":"blue",M=l!==2?g<0?"left":"right":e.onboardingCue==="boss_sweep_left"?"left":e.onboardingCue==="boss_sweep_right"?"right":"sweep",m=h?`${e.level}-${l}-${e.onboardingCue}-${_}-${M}`:"";if(m!==this.previous){const f=n&&e.onboardingCue===(t===0?"missed_gate_retry":"missed_barrel_retry");if(this.root.dataset.cue=h?e.onboardingCue:"default",this.previous=m,this.root.classList.toggle("active",!!m),this.root.classList.toggle("tutorial",n),this.root.classList.toggle("retry",f),this.skip.disabled=!m,this.root.inert=!m,h){this.root.dataset.tone=_,this.root.dataset.direction=M,this.root.classList.toggle("tip",!n);let y=Ea[l].symbol,R=n?Ea[t][f?"retry":"text"]:c;if(e.onboardingCue==="collect_flipped_gate")y=ba,R='Hold <strong>LEFT</strong> — collect <strong>BLUE +<span class="bolt">⚡</span>!</strong>';else if(e.onboardingCue==="boss_sweep_left"||e.onboardingCue==="boss_sweep_right"){const w=e.onboardingCue==="boss_sweep_left";y=ba,R=`Slide <strong>${w?"LEFT":"RIGHT"} ${`<span class="sweep-arrow">${w?"←":"→"}</span>`}</strong> to smash the last Boss cubes!`}this.cue.innerHTML=`<small>${n?t+1+"/3":"TIP"}</small>${y}<span>${R}</span>`}}if(h)if(l===0&&s&&d)this.updateDim(e,d,g),this.highlight(e,g,s.z,d.maxX-d.minX,2.3);else if(l===1&&u){this.updateDim(e,u,u.x);const f=this.renderer.barrelBadgeScale(u.z-e.playerZ);this.highlight(e,u.x,u.z,Math.max(1.9,1.5*f),u.radius*2+.1+f)}else if(l===2&&e.boss){const f=e.walls.find(y=>!y.passed&&y.aliveCount&&y.z>e.playerZ+2)??e.boss;this.updateDim(e,e.boss,void 0,f.hitFlashTimer>0||e.boss.remainingHp<e.boss.maxHp),this.highlight(e,f.centerX,f.z,f.width,f.height)}else this.focus.hidden=!0}updateDim(e,t,n,s=t.hitFlashTimer>0){if(t!==this.subject&&(this.subject=t,this.introducedAt=e.elapsedSec,this.startX=e.playerX,this.root.classList.remove("engaged")),this.root.classList.contains("engaged"))return;const r=n===void 0?Math.abs(e.playerX-this.startX):Math.abs(this.startX-n)-Math.abs(e.playerX-n);(s||r>.1||e.elapsedSec-this.introducedAt>=.75)&&this.root.classList.add("engaged")}highlight(e,t,n,s,r){const a=this.renderer.worldToScreen(t-s/2,r,n,e.playerZ),o=this.renderer.worldToScreen(t+s/2,0,n,e.playerZ);this.focus.hidden=!a.visible&&!o.visible,!(this.focus.hidden||this.focus.hasAttribute("data-outer"))&&(this.focus.style.transform=`translate(${Math.round(a.x)-10}px,${Math.round(a.y)-10}px)`,this.focus.style.width=`${Math.round(o.x-a.x)+20}px`,this.focus.style.height=`${Math.round(o.y-a.y)+20}px`)}}const $o={coral:["#ffb098","#ff505b","#b3244a"],blue:["#83ecff","#2196ff","#2053b9"],gold:["#fff782","#ffbe17","#e27b0a"],violet:["#e2baff","#a15bf3","#6332b4"],aqua:["#abfffb","#25d8ec","#048abe"]},wa=`
  <rect width="240" height="108" rx="12" fill="#def4ff" stroke="none"/>
  <path fill="#fff" stroke="none" d="M0 34h10V23h21v8h13v10H0zm240-16h-11V9h-18v12h-14v9h43z"/>
  <path fill="#c6e6fb" stroke="none" d="M0 68l240-9v37q0 12-12 12H12Q0 108 0 96"/>`;function yn(i,e){const[t,n,s]=$o[e];return`<g transform="translate(${i} 0)" fill="${n}">
    <path d="M-5-24H5v48H-5z"/>
    <path fill="${s}" stroke="none" d="M1-23h3v46H1z"/>
    <path stroke="${t}" d="M-2-20v39"/>
    ${[-25,24].map(r=>`<g transform="translate(0 ${r})">
      <path d="M-8-3l5-3H8v9L3 6H-8z"/>
      <path fill="${t}" stroke="none" d="M-7-3l4-2H7L3-2H-7z"/>
      <path fill="${s}" stroke="none" d="M3-2l4-2v7L3 5z"/>
    </g>`).join("")}
  </g>`}function Xi(i,e){const[t,n,s]=$o[e];return`<g stroke="none">
    <rect y="-23" width="${i}" height="46" fill="${n}" stroke="${s}"/>
    <path fill="${t}" d="M0-22h${i}v5H0zM0 18h${i}v4H0z"/>
    <path fill="#fff" opacity=".24" d="M0-20h${i}v7L0 2zM0 17l21-36h9L8 17z"/>
    <path stroke="#fff" d="M0-20h${i}M0 20h${i}"/>
  </g>`}const Dc=`<g fill="#ffc119">
  <path d="M-20-7H-3v-10L20 0-3 17V7h-17z" stroke-width="3"/>
  <path fill="#fff699" stroke="none" d="M-18-5h17v-8L15-1 0-7v6h-18z"/>
  <path fill="#fa810e" stroke="none" d="M-18 2H0v6l15-8L-1 13V5h-17z"/>
</g>`,Ta='<path fill="#fffbd2" stroke="#ffad00" d="M0-14l3 9 9-4-5 8 9 4-11 1-2 10-5-9-11 5 6-10-7-6 11 2z"/>',__=["M-4-3L1-6V6M-4 6H5","M-4-3C-3-8 5-7 4-2Q4 0-4 6H5","M-4-5Q4-8 4-3Q4 0-1 0Q4 0 4 3Q4 8-4 5","M1-6L-5 2H5M3-6V6"];function mr(i,e){return`<g fill="none">
    <title>${i}</title>
    <path d="${e}" stroke-width="10"/>
    <path d="${e}" stroke="white" stroke-width="5.5"/>
  </g>`}function vi(i,e,t,n,s=0){const[r,a,o]=$o[n];return`<g transform="translate(${i} ${e}) rotate(${s}) scale(${t/16})" stroke-width="1.6">
    <path fill="${a}" d="M-8-5l5-4L8-7V5L3 9-8 7z"/>
    <path fill="${r}" stroke="none" d="M-7-5l4-3 10 2-4 3z"/>
    <path fill="${o}" stroke="none" d="M3-3l4-3V5L3 8z"/>
    <path fill="none" stroke="#fff" stroke-width="1.2" d="M-6 0v-4l7 1"/>
  </g>`}const Ic='<rect x="2" y="81" width="236" height="25" rx="12.5" fill="#e83148" stroke="#a91c39"/>',Nc='<path fill="#ffef64" d="M9 0h6l-5 8h6L3 21l3-9H0z"/>';function v_(){return`<article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Shoot -8 to flip it to +12. Red drains power. Zero power means defeat." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${wa}
      <path stroke="#94bfe4" stroke-width="6" d="M12 66l75 5m66 0 75-5"/>
      <g transform="translate(14 37) skewY(4)">
        ${Xi(73,"coral")}
        ${yn(0,"coral")}${yn(73,"coral")}
        ${mr("-8","M18 0H29M46 0C36 0 36-12 46-12S56 0 46 0C35 0 35 12 46 12S57 0 46 0Z")}
      </g>
      <g transform="translate(120 40)">${Dc}</g>
      <g transform="translate(153 42) skewY(-4)">
        ${Xi(73,"blue")}
        ${yn(0,"blue")}${yn(73,"blue")}
        ${mr("+12","M12 0H25M18.5-6.5V6.5M32-6L38-10V10M33 10H43M49-5C51-14 64-11 62-4Q62-1 49 10H63")}
      </g>
      <path stroke="#168dff" stroke-width="6" d="M18 75l13-15"/>
      <path stroke="#fff" stroke-width="3" d="M18 75l13-15"/>
      <g transform="translate(32 57) scale(.87)">${Ta}</g>
      <path fill="white" stroke="#20c7ff" d="M211 4l3 10 9 3-9 3-3 10-3-10-9-3 9-3zM167 52l2 6 7 2-7 2-2 7-2-7-6-2 6-2z"/>
      ${Ic}
      <g fill="white" stroke="none" font-size="17" font-weight="950">
        <title>RED = -⚡ · ⚡0 = LOSE!</title>
        <text x="13" y="100" textLength="40" lengthAdjust="spacingAndGlyphs">RED</text>
        <path stroke="white" stroke-width="2.8" d="M59 92h11m-11 5h11m7-2.5h6M151 92h11m-11 5h11"/>
        <g transform="translate(85 83)">${Nc}</g>
        <circle cx="109" cy="94" r="2.5"/>
        <g transform="translate(117 83)">${Nc}</g>
        <text x="134" y="100">0</text>
        <text x="168" y="100" textLength="59" lengthAdjust="spacingAndGlyphs">LOSE!</text>
      </g>
    </svg>
    <h3>Flip Red — Don<span class="apostrophe">'</span>t Hit <span class="bolt">⚡</span>0!</h3>
    <p>Drag to aim. Auto-fire flips red to blue! Red drains <span class="bolt">⚡</span>. At 0 you lose!</p>
  </article>
  <article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Push the divider toward red. Choose ×2 over ÷2." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${wa}
      <path stroke="#94bfe4" stroke-width="6" d="M11 91h121m29 9h66"/>
      <g transform="translate(13 52) scale(1 1.24)">
        ${Xi(88,"blue")}
        <g transform="translate(88 0)">${Xi(31,"coral")}</g>
        ${yn(0,"blue")}${yn(119,"coral")}
        <path stroke="#fff" stroke-width="3" stroke-dasharray="4 6" d="M50-25v50"/>
        <path stroke-width="11" d="M16 0h20M26-10v20M98 0h11"/>
        <path stroke="#fff" stroke-width="6" d="M16 0h20M26-10v20M98 0h11"/>
        ${yn(88,"gold")}
        <g transform="translate(71 0)">${Dc}</g>
      </g>
      <path stroke="#168dff" stroke-width="6" d="M28 101l8-19"/>
      <path stroke="#fff" stroke-width="3" d="M28 101l8-19"/>
      <g transform="translate(38 78) scale(.85)">${Ta}</g>
      <g transform="translate(159 30) skewY(-4) scale(1 .74)">
        ${Xi(67,"violet")}
        ${yn(0,"violet")}${yn(67,"gold")}
        ${mr("×2","M14-7L28 7M14 7L28-7M38-6C40-15 56-13 53-4Q52 0 38 11H54")}
      </g>
      <g transform="translate(159 83) skewY(-4) scale(1 .74)">
        ${Xi(67,"coral")}
        ${yn(0,"coral")}${yn(67,"coral")}
        ${mr("÷2","M14 0H28M21-10v.1M21 10v.1M38-6C40-15 56-13 53-4Q52 0 38 11H54")}
      </g>
    </svg>
    <h3>Dynamic Split &amp; ×2</h3>
    <p>Shoot blue to push the divider. Stack + before ×2. Dodge ÷2!</p>
  </article>
  <article>
    <svg viewBox="0 -14 240 108" role="img" aria-label="Gold barrels upgrade your weapon through four tiers." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <rect y="-14" width="240" height="108" rx="12" fill="#fff4d9" stroke="none"/>
      <path fill="#ffdb66" stroke="none" d="M9 42L1 21l17 5L16 5l15 14L43 1l2 20 21-9-10 21 13 8-14 6 7 22-19-9-9 17-7-16-23 8 9-17L0 49z"/>
      <ellipse cx="33" cy="64" rx="26" ry="5" fill="#eeb253" stroke="none"/>
      <g transform="translate(32 39) rotate(-12)">
        <path fill="#ffbb13" d="M-19-19h36l9 10v19l-9 10h-36l-8-10V-9z"/>
        <path fill="#ffec76" stroke="none" d="M-24-9l6-8h31l-5 8z"/>
        <path fill="#eb7c08" stroke="none" d="M-25 8L8 9l6 9h-32z"/>
        <path fill="#457ccb" d="M-21-11l7-9h6l-7 10v20l7 10h-6l-7-9zM6-11l7-9h6l-7 10v20l7 10h-6l-7-9z"/>
        <path fill="#ffe451" d="M12-10l7-9 8 9v20l-8 9-7-9z"/>
        <path stroke="#c36a05" stroke-width="4" d="M19-8V8"/>
        <path fill="#fff9c9" stroke="#97440a" stroke-width="1.6" d="M-5-11l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/>
      </g>
      <g transform="translate(49 18) scale(.7)">${Ta}</g>
      <g transform="translate(88 27) rotate(-13)">
        <path fill="#2452a1" d="M-13 3H-2l-2 15h-12z"/>
        <rect x="-17" y="-13" width="24" height="13" rx="6" fill="#87edff"/>
        <path stroke="#ffae00" stroke-width="5" d="M-12-8h10"/>
        <path fill="#259fff" d="M-18-6H9l5 4v9h-32z"/>
        <path stroke="#aefaff" d="M-14-3H7"/>
        <rect x="11" y="-6" width="8" height="15" rx="2" fill="#ffbe17"/>
        <path stroke-width="4" d="M18-1v5"/>
      </g>
      <g transform="translate(130 27) rotate(-13)">
        <path fill="#b92e46" d="M-15 0h10v16h-12z"/>
        <path fill="#fe5354" d="M-18-9l6-5H4V8h-22z"/>
        <path stroke="#ffb19d" d="M-15-8H-3"/>
        <path fill="#ffca20" d="M-16-3h8v8h-8z"/>
        ${[-1,0,1].map(i=>`<g transform="translate(0 ${i*10})">
          <path fill="#7692b5" d="M-3-3H9v6H-3z"/>
          <rect x="8" y="-5" width="10" height="10" rx="2" fill="#ff655c"/>
          <path stroke-width="4" d="M14-1v2"/>
        </g>`).join("")}
      </g>
      <g transform="translate(174 27) rotate(-13)">
        <path fill="#9a5eef" d="M-19-10h14V9h-14zM-16-10v-6h9v6"/>
        <path fill="#ffbf22" d="M-18 3h8v12h-8z"/>
        <path stroke="#324b76" stroke-width="5" d="M-6-8h20M-6 0h20M-6 8h20"/>
        <path stroke="#bae5ff" d="M-6-9h20M-6-1h20M-6 7h20"/>
        <rect x="-7" y="-13" width="7" height="26" rx="3" fill="#c780ff"/>
        <ellipse cx="13" rx="7" ry="13" fill="#9051e8"/>
        <path stroke-width="5" d="M14-7h.1M11 0h.1M14 7h.1"/>
      </g>
      <g transform="translate(215 27) rotate(-13)">
        <path fill="#2354c3" d="M-19-10H0V9h-9v8h-9z"/>
        <path fill="#ffbf1c" d="M-15-10l4-6H0v6zM-5-11H2v22h-7z"/>
        <path fill="#3ceaff" d="M-15-5h6V5h-6zM2-6h11l9 6-9 6H2z"/>
        <path fill="#ae5ce8" d="M2-8h5V8H2z"/>
        <path stroke="#fff" d="M10-2h4l3 2"/>
      </g>
      <path stroke-width="7" d="M88 63h129"/>
      <path stroke="#ffc526" stroke-width="3" d="M88 63h129"/>
      ${[88,130,174,217].map((i,e)=>`<g transform="translate(${i} 63)">
        <circle r="12" fill="#fff"/>
        <path d="${__[e]}" fill="none" stroke-width="3.5"/>
      </g>`).join("")}
    </svg>
    <h3>Blast Barrels &amp; Evolve</h3>
    <p>Blast gold barrels for guns or drones. Laser Cannon pierces armor!</p>
  </article>
  <article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Sweep both arms. If Soda-Bot reaches you, you lose." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${wa}
      <path fill="#ffcf26" stroke="#ff8b16" d="M3 30l30-7L21 4l29 13 9-15 8 14 33-12-9 16 31 11-32 4 12 17-31-9-20 10 1-11-34 8 16-15z"/>
      ${vi(12,13,14,"blue",-23)}
      ${vi(14,45,12,"violet",24)}
      ${vi(29,27,17,"coral",21)}
      ${vi(39,9,10,"gold",11)}
      ${vi(107,11,12,"aqua",-13)}
      ${vi(108,45,15,"blue",24)}
      <ellipse cx="64" cy="52" rx="25" ry="3" stroke="none" fill="#96bee1"/>
      <g transform="translate(64 30) rotate(7) scale(.75)">
        <path fill="#2063bb" d="M-15 12h11v18h-17v-7h6zM4 12h11v11h6v7H4z"/>
        <path stroke="#ffcb26" stroke-width="4" d="M-13 21h5m16 0h5"/>
        <path fill="#ef424b" d="M-17-6h34v18l-5 5h-24l-5-5z"/>
        <path fill="#ffce28" d="M-10 4h20v8h-20z"/>
        <path stroke-width="3" d="M-5 7v2m5-2v2m5-2v2"/>
        <path stroke-width="3" d="M-9-21l-3-11m21 11 3-11"/>
        <g fill="#ff5152"><circle cx="-12" cy="-32" r="3.5"/><circle cx="12" cy="-32" r="3.5"/></g>
        <path fill="#ff5b51" d="M-21-20l6-5h31l6 5V-2l-6 4h-37z"/>
        <path fill="#ffac79" stroke="none" d="M-18-20l4-4h29l4 4z"/>
        <path fill="#c32d46" d="M16-16l6-4v18l-6 4z"/>
        <rect x="-18" y="-17" width="31" height="16" rx="3" fill="#113457" stroke="#ffca27" stroke-width="3"/>
        <path stroke="#7cffff" stroke-width="5" d="M-10-11v4m14-4v4"/>
        <path fill="#ff524f" d="M17 4l7-9 8 4-2 13-8 1z"/>
        <path fill="#2666be" d="M28-4l-2-9 5-6h6v7h4v-7l6 3v11l-6 5H31z"/>
        <path fill="#ffcb28" d="M25-6l11 4-2 7-11-4z"/>
      </g>
      ${vi(39,42,15,"gold",-19)}
      <g fill="#1596ff">
        <title>← SWEEP →</title>
        <path d="M4 67l14-10v6h12v8H18v6zM128 67l-14-10v6h-12v8h12v6z"/>
        <text x="34" y="73" textLength="64" lengthAdjust="spacingAndGlyphs" font-size="17" font-weight="950" fill="#103a79" stroke="none">SWEEP</text>
      </g>
      <g fill="#ff4857" stroke="#ab1e3d">
        <path d="M121 21h5v18h-5zm10 0h7v18h-7zm12 0h17V11l24 19-24 19V39h-17z"/>
        <path stroke="#ffc3aa" stroke-width="3" d="M146 25h18v-6l12 10"/>
      </g>
      <g transform="translate(211 30)">
        <path fill="#207eef" d="M-15 1h30v20H-15zM-20 3v-16l8-8h24l8 8V3z"/>
        <path stroke="#78e2ff" stroke-width="3" d="M-16-10l7-7H9"/>
        <path fill="#ffcf29" d="M-4-21h8V-9h-8zM-16 15h32v6h-32z"/>
        <rect x="-21" y="-8" width="42" height="17" rx="6" fill="#143564"/>
        <path stroke="#9dfbff" stroke-width="5" d="M-9-2v4M6-2v4"/>
        <text y="43" text-anchor="middle" font-size="17" font-weight="950" fill="#103a79" stroke="none">YOU</text>
      </g>
      ${Ic}
      <g fill="white" stroke="none" font-size="17" font-weight="950">
        <title>REACHES YOU = LOSE!</title>
        <text x="13" y="100" textLength="132" lengthAdjust="spacingAndGlyphs">REACHES YOU</text>
        <path stroke="white" stroke-width="2.8" d="M151 92h11m-11 5h11"/>
        <text x="168" y="100" textLength="59" lengthAdjust="spacingAndGlyphs">LOSE!</text>
      </g>
    </svg>
    <h3>Sweep Before Boss Arrives!</h3>
    <p>Sweep left &amp; right! Shatter every Boss cube before it reaches you!</p>
  </article>`}function x_(i,e){i.inert=!0,i.innerHTML=`<section class="rulebook">
    <header>
      <h2 id="rules-heading">HOW TO PLAY</h2>
      <button class="toy tool coral" aria-label="Close rules" data-ui-id="close-rules">${sn("close")}</button>
    </header>
    <div class="cards" tabindex="0">${v_()}</div>
    <footer>
      <button class="toy blue" data-ui-id="replay-tutorial">REPLAY TUTORIAL</button>
      <button class="toy gold primary" data-ui-id="rules-play"></button>
    </footer>
  </section>`;const t=i.querySelector(".primary"),n=i.querySelector("[data-ui-id=close-rules]"),s=i.querySelector(".cards");let r=null,a=0;document.addEventListener("pointerdown",()=>{a=0},!0),document.addEventListener("click",o=>{a&&performance.now()<a&&(a=0,o.stopImmediatePropagation(),o.preventDefault())},!0);for(const o of i.querySelectorAll("button"))o.addEventListener("pointerdown",l=>{l.button!==0||o!==n&&l.pointerType!=="touch"||(r={button:o,id:l.pointerId})}),o.addEventListener("pointerup",l=>{if(r?.id!==l.pointerId||r.button!==o)return;r=null;const c=o.getBoundingClientRect(),h=o===n?12:0;l.clientX<c.left-h||l.clientX>c.right+h||l.clientY<c.top-h||l.clientY>c.bottom+h||(l.preventDefault(),l.stopPropagation(),o===n?e():o.click(),a=performance.now()+450)}),o.addEventListener("pointercancel",()=>{r=null});return i.addEventListener("cancel",o=>{o.preventDefault(),e()}),i.addEventListener("click",o=>{o.target===i&&e()}),o=>{r=null,t.textContent=o,i.inert=!1,i.showModal(),t.focus({preventScroll:!0}),s.scrollTop=0}}const M_={V:"M0 0H2V5H4V0H6V6H5V7H4V8H2V7H1V6H0Z",O:"M1 0H5V1H6V7H5V8H1V7H0V1H1ZM2 2V6H4V2Z",X:"M0 0H2V2H4V0H6V3H5V5H6V8H4V6H2V8H0V5H1V3H0Z",E:"M0 0H6V2H2V3H5V5H2V6H6V8H0Z",L:"M0 0H2V6H6V8H0Z",G:"M1 0H6V2H2V6H4V5H3V3H6V8H1V7H0V1H1Z",A:"M1 0H5V1H6V8H4V6H2V8H0V1H1ZM2 2V4H4V2Z",T:"M0 0H6V2H4V8H2V2H0Z",B:"M0 0H5V1H6V3.5H5V4.5H6V7H5V8H0ZM2 1.7V3.2H4V1.7ZM2 4.8V6.3H4V4.8Z",I:"M.5 0H5.5V2H4V6H5.5V8H.5V6H2V2H.5Z",Z:"M0 0H6V3H5V4H4V5H3V6H6V8H0V5H1V4H2V3H3V2H0Z"};function Aa(i,e,t,n,s){const r=[...i].map((a,o)=>`<path transform="translate(${o*7} 0)" d="${M_[a]}"/>`).join("");return`<g transform="${e}" stroke-linejoin="round" fill-rule="evenodd">
    <defs>
      <linearGradient id="color-${i}" x2="0" y2="1">
        <stop stop-color="white"/><stop offset=".1" stop-color="${t}"/>
        <stop offset=".49" stop-color="${n}"/><stop offset=".5" stop-color="${s}"/>
        <stop offset="1" stop-color="${n}"/>
      </linearGradient>
      <g id="word-${i}">${r}</g>
    </defs>
    <g stroke="#112d58" stroke-width="1.15" fill="#112d58">
      <use href="#word-${i}" y="1"/><use href="#word-${i}"/>
    </g>
    <use href="#word-${i}" y=".83" fill="${s}"/>
    <use href="#word-${i}" y=".33" stroke="#153465" stroke-width=".4" fill="#153465"/>
    <use href="#word-${i}" fill="url(#color-${i})" stroke="white" stroke-opacity=".65" stroke-width=".16"/>
  </g>`}const S_=`<h1 aria-label="Voxel Gate Blitz">
  <svg viewBox="-2 -2 69 30" aria-hidden="true">
    ${Aa("VOXEL","translate(3 0) scale(1.72 1.63)","#b2ffff","#44d9ff","#1483ea")}
    ${Aa("GATE","translate(0 15.5) scale(1 1.12)","#fff992","#ffd338","#ff8b11")}
    ${Aa("BLITZ","translate(30 15.5) scale(1 1.12)","#ffbb8c","#ff6968","#ea2546")}
    <path fill="white" d="M6 -2l.5 2.4L9 1 6.5 1.5 6 4l-.5-2.5L3 1 5.5.4zm45 15 .5 2.2 2 .4-2 .5L51 18l-.4-1.9-2-.5 2-.5z"/>
  </svg>
</h1>`;function an(i,e,t,n){return`<button class="toy ${t}" data-ui-id="${i}">${n?sn(n):""}${e}</button>`}const Ir=an("levels","LEVELS","milk","levels"),Ao=an("how-to-play","HOW TO PLAY","milk","help"),Ro=an("home","MAIN MENU","milk"),y_=an("endless","ENDLESS BLITZ","blue","endless"),Zo=Object.values(Oc),Zi=Si/Zo.length,b_=`<section class="panel selector" aria-label="Level select">
  <header><h2>LEVELS</h2><span class="star-count" aria-label="Campaign stars"></span></header>
  <div class="chapters" role="group" aria-label="Chapters">
    ${Zo.map((i,e)=>{const t=`${e*Zi+1}–${(e+1)*Zi}`,n=`Ch.${e+1} · ${i} (${t})`;return`<button data-ui-id="chapter-${e+1}" aria-label="${n}" title="${n}">
        Ch.${e+1}<span>${t.replace("–","—")}</span></button>`}).join("")}
  </div>
  <div class="chapter-banner" aria-live="polite">
    ${sn("bot")}<h3></h3><span class="star-count" aria-label="Chapter stars"></span>
  </div>
  <div class="numbers"></div>
  ${an("back","BACK","milk","next")}
</section>`;function Uc(i){const e=[...i].reduce((t,n)=>t+Number(n),0);return`${sn("star")}${e} / ${i.length*3}`}function Ra(i,e,t=Math.ceil(e.currentLevel/Zi)){i.querySelector(".selector")||(i.innerHTML=b_);const n=(t-1)*Zi,{currentLevel:s,highestUnlockedLevel:r,starsCompact:a}=e;i.querySelectorAll(".chapters button").forEach((l,c)=>{l.setAttribute("aria-pressed",String(c===t-1))});const o=i.querySelector(".chapter-banner");o.dataset.chapter=String(t),o.querySelector("h3").textContent=Zo[t-1],o.querySelector(".star-count").innerHTML=Uc(a.slice(n,n+Zi)),i.querySelector("header .star-count").innerHTML=Uc(a),i.querySelector(".numbers").innerHTML=ss.slice(n,n+Zi).map(({level:l,tag:c})=>{const h=Number(a[l-1]),d=l===s,u=h>0||l<=r,g=d?"gold":u?"blue":"milk",_=Fh[c];return`<button class="toy ${g}" data-ui-id="level-${l}" aria-current="${d?"step":"false"}"
          aria-label="Level ${l} ${_}, ${h} of 3 stars">
        ${_?`<b class="level-tag" data-tag="${c}">${_}</b>`:""}
        ${l}
        <span class="mini-stars" aria-hidden="true">${'<i class="earned">★</i>'.repeat(h)}${"<i></i>".repeat(3-h)}</span>
      </button>`}).join("")}function E_(i){const e=i.missedBarrelHpLeft;if(e!==null&&e<=5&&i.weaponTier===1)return`Gold barrel was only ${e} hit${e===1?"":"s"} short — aim ${i.missedBarrelSide??"there"} sooner!`;if(i.lossReason==="power_depleted")return i.lastPowerLossSource==="gate"?'Power hit <span class="bolt">⚡</span>0 on a RED gate! Flip red gates blue or take blue first!':i.lastPowerLossSource==="wall"?'Armored wall drained your power to <span class="bolt">⚡</span>0! Upgrade weapon &amp; target weak lanes!':'Squad power hit <span class="bolt">⚡</span>0! Flip red gates blue &amp; clear armored walls!';if(i.level>=11&&i.power<18&&i.gateRows.some(n=>n.panels.some(s=>s.op!=="add")))return"Stack + gates before ×2 &amp; dodge ÷2 to melt the Boss!";if(i.barrelsDestroyed===0&&i.weaponTier===1)return"Blast the gold barrel first to evolve your blaster!";if(i.gatesFlipped===0)return"Flip red gates blue to boost squad power &amp; drones!";const t=Math.ceil(i.bossRemainingPct);return t>25?`Soda-Bot had ${t}% left! Prioritize barrels, flip gates &amp; sweep arms!`:`So close — ${t}% left! Sweep left &amp; right across Soda-Bot<span class="apostrophe">'</span>s outer arms!`}const w_=`<svg aria-hidden="true" viewBox="0 0 24 28"><title>🔥</title>
  <path fill="#ff6430" stroke="#ffd333" stroke-linejoin="round" stroke-width="1.6"
    d="M11 1Q18 5 17 13L20 9Q27 26 12 27Q-4 25 5 9L8 14Q12 9 11 1Z"/>
  <path fill="#ffeb61" d="M13 12Q13 15 8 20Q5 26 12 27Q22 26 13 12Z"/>
</svg>`;function T_(i,e){const t=i.stars===3?i.maxCombo>=200?"S+ BLITZ":"S-RANK":i.stars===2?"A-RANK":"B-RANK",n=i.score-e,s=i.level<i.maxLevels?an("next","NEXT LEVEL","gold primary","next"):an("endless","ENDLESS BLITZ","gold primary","endless");return`<header>
      <small>${sn("bot")}VOXEL GATE BLITZ · LEVEL ${i.level}</small>
      <h2>VICTORY!<span class="stars" aria-label="${i.stars} stars">${sn("star").repeat(i.stars)}</span></h2>
      <div class="badges">
        <b>${t}</b>
        ${n>0?`<b class="record">NEW BEST! +${n}</b>`:""}
      </div>
    </header>
    <dl>
      <div class="combo"><dt>MAX COMBO</dt><dd>${w_}${i.maxCombo}</dd></div>
      <div><dt>Score</dt><dd>${i.score}</dd></div>
      <div><dt>Voxels Shattered</dt><dd>${i.voxelsShattered}</dd></div>
      <div><dt>Gates Flipped</dt><dd>${i.gatesFlipped}</dd></div>
    </dl>
    ${s}
    ${i.stars<3?`<p>Collect flipped BLUE gates &amp; clear faster for <span class="mini-stars">${'<i class="earned">★</i>'.repeat(3)}</span>!</p>`:""}
    <div class="challenge">
      <strong>BEAT MY ${i.maxCombo} COMBO!</strong>
      ${an("share-challenge","COPY CHALLENGE","blue")}
    </div>
    <footer>${an("replay","REPLAY","blue","restart")}${Ir}${Ro}</footer>`}function A_(i){const t=`<small>${i.mode==="endless"?`WAVE ${i.endlessWave}`:`LEVEL ${i.level}`}</small>`;return i.status==="paused"?`${t}<h2>PAUSED</h2>
    ${an("resume","RESUME","gold primary","play")}
    ${an("reset","RESTART","blue","restart")}
    <div class="pair">${Ir}${Ao}</div>${Ro}`:`${t}<h2>GO AGAIN!</h2>
    <p>${E_(i)}</p>
    <strong class="score">SCORE · ${i.score}</strong>
    ${an("retry","RETRY","gold primary","restart")}
    <div class="pair">${Ir}${Ao}</div>${Ro}`}function R_(i,e,t){e.status==="title"?i.innerHTML=`<section class="title">
      <div class="brand">${S_}<p>Flip gates. Blast Soda-Bot!</p></div>
      <div class="launch">
        ${an("play","PLAY","gold primary","play")}
        ${y_}
        <div class="pair">${Ir}${Ao}</div>
      </div>
    </section>`:e.status==="playing"?i.replaceChildren():e.status==="won"?i.innerHTML=`<section class="panel victory">${T_(e,t)}</section>`:i.innerHTML=`<section class="panel">${A_(e)}</section>`}function Nr(i){return Math.max(1,Math.min(Si,Math.trunc(i)||1))}const Tt=new Qh({gameId:"013-voxel-gate-blitz",schemaVersion:1,defaults:{currentLevel:1,highestUnlockedLevel:1,bestScore:0,endlessBest:0,starsCompact:"0".repeat(Si),soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1},legacyMigrate(i){const e=i("voxel-gate-blitz.sound"),t=i("voxel-gate-blitz.haptics");return e===null&&t===null?null:{soundEnabled:e!=="false",hapticsEnabled:t!=="false"}},normalize(i){return i.currentLevel=Nr(i.currentLevel),i.highestUnlockedLevel=Math.max(i.currentLevel,Nr(i.highestUnlockedLevel)),i.bestScore=Math.max(0,Math.trunc(i.bestScore)),i.endlessBest=Math.max(0,Math.trunc(i.endlessBest)),i.starsCompact=i.starsCompact.slice(0,Si).replace(/[^0-3]/g,"0").padEnd(Si,"0"),i}});function C_(i){const e=Tt.get();if(i.mode==="endless"){i.score>e.endlessBest&&Tt.patch({endlessBest:i.score});return}if(i.status!=="won")return;const t=i.level-1,n=e.starsCompact,s=Math.max(Number(n[t]),i.stars),r=Math.max(e.currentLevel,Nr(i.level+1));Tt.patch({currentLevel:r,highestUnlockedLevel:Math.max(e.highestUnlockedLevel,r),starsCompact:n.slice(0,t)+s+n.slice(t+1),bestScore:Math.max(e.bestScore,i.score),tutorialCompleted:e.tutorialCompleted||i.level===1})}async function Fc(){await Tt.init();const i=Tt.get();if(document.createElement("canvas").getContext("2d")?.measureText("PLAY").width===0){const G=getComputedStyle(document.documentElement).getPropertyValue("--fallback"),ae=new FontFace("Blitz Fallback",G,{weight:"700 1000"});document.fonts.add(await ae.load())}const e=document.querySelector("#app"),t=document.querySelector("#game-canvas"),n=document.querySelector("#screen"),s=document.querySelector("#rules");let r=new Wr(i.currentLevel,!0);const a=new u_(t),o=t.getContext("webgl2"),l=o?.getExtension("WEBGL_debug_renderer_info"),c=o?/SwiftShader|llvmpipe|Software/i.test(o.getParameter(l?.UNMASKED_RENDERER_WEBGL??o.RENDERER)):void 0,h=new uu,d=new iu,u=new p_(document.getElementById("hud")),g=document.getElementById("guide"),_=new g_(g,a),M=x_(s,te);function m(){const G=new Wr(5).getState(),ae=G.gateRows[0],J=G.barrels[0];return{...G,playerX:-.92,weaponTier:3,drones:4,gateRows:[{...ae,z:6,splitX:.7,panels:[{...ae.panels[0],maxX:.7,value:14},{...ae.panels[1],minX:.7,value:-2}]}],barrels:[{...J,x:2.4,z:11}],walls:[-2.65,2.65].map(He=>kc("preview"+He,{centerX:He,cols:5,rows:5,depth:1,z:16,voxelHp:1})),boss:Hc("preview",{name:"Soda-Bot",preset:"mega_bot",z:18,voxelHp:1})}}const f=m();function y(G){h.setUserMuted(!G.soundEnabled),d.setEnabled(G.hapticsEnabled),u.settings(G.soundEnabled,G.hapticsEnabled)}y(i);let R=!1,w=i.bestScore,T=0,E=!1,p=null,S=performance.now();const U=new Set,C=ys-ii;let N=null,O=0,P=V();function V(){return{dragStarts:0,dragMoves:0,dragCancels:0,edgeClamps:0,directionReversals:0}}function W(G,ae){if((G<ii||G>ys)&&P.edgeClamps++,Math.abs(ae)<.04)return;const J=Math.sign(ae);O*J<0&&P.directionReversals++,O=J}function j(){N&&(P.dragCancels++,N=null)}function B(){U.clear(),j()}function ee(){const G=r.getState();e.dataset.status=G.status,u.setPlaying(G.status==="playing"),g.inert=G.status!=="playing"||!g.classList.contains("active"),R?Ra(n,Tt.get()):T||R_(n,G,w),G.status!=="playing"&&B()}function Y(){const G=r.getState();G.rulesModalOpen||(B(),r.setRulesModalOpen(!0),e.classList.add("frozen"),M(G.status==="title"?"PLAY":G.status==="won"||G.status==="lost"?"BACK":"RESUME"))}function te(){r.setRulesModalOpen(!1),s.close(),s.inert=!0,e.classList.remove("frozen"),S=performance.now()}function fe(G){s.open&&te(),B(),R=!1,T=0,G(),a.clearEffects(),u.reset(),p=null,P=V(),O=0,ee();const ae=r.getState();ae.status==="playing"?(u.update(ae,[],0),_.update(ae)):c&&I(0,[]),S=performance.now()}function Se(G,ae=!0){const J=Nr(G);Tt.patch({currentLevel:J,highestUnlockedLevel:Math.max(Tt.get().highestUnlockedLevel,J)}),fe(()=>r.loadLevel(J,ae))}function ke(){fe(()=>r.resetLevel())}function $(G=Tt.get().currentLevel){Se(G)}function ge(){fe(()=>r.startEndless())}function ye(){fe(()=>r.replayOnboarding())}function Le(G){r.setPaused(G),ee(),S=performance.now()}function me(G){R=G,ee()}function Oe(){te(),r.getState().status==="title"?$():r.getState().status==="paused"&&(R=!1,Le(!1))}function mt(G){if(!Tt.patch(G))return;const ae=Tt.get();y(ae),G.currentLevel!==void 0&&(ae.currentLevel!==r.getState().level||r.getState().mode==="endless")?fe(()=>r.loadLevel(ae.currentLevel,r.getState().status==="playing")):R&&(G.starsCompact!==void 0||G.highestUnlockedLevel!==void 0)&&Ra(n,ae)}const Ie={get:()=>Tt.get(),meta:()=>Tt.meta(),jumpToLevel:G=>Se(G,r.getState().status==="playing"),patch:mt,reset(){Tt.reset(),y(Tt.get()),fe(()=>{r=new Wr(1,!0)})},flush:()=>Tt.flush()};async function tt(){const G=r.getState(),ae=n.querySelector("[data-ui-id=share-challenge]");if(!ae||G.status!=="won")return;const J=`⚡ Voxel Gate Blitz · LVL ${G.level} ${"★".repeat(G.stars)} · ${G.score} PTS · ${G.maxCombo} COMBO — Beat my run!`;try{if(!navigator.clipboard?.writeText)return;await navigator.clipboard.writeText(J),ae.textContent="COPIED!"}catch{}}const at={"share-challenge":tt,play:()=>$(),endless:ge,next:()=>Se(r.getState().level+1),replay:ke,reset:ke,restart:ke,retry:ke,home:()=>fe(()=>r.loadLevel(Tt.get().currentLevel,!1)),levels:()=>me(!0),back:()=>me(!1),pause:()=>Le(!0),resume:()=>Le(!1),help:Y,"how-to-play":Y,"close-rules":te,"rules-play":Oe,"replay-tutorial":ye,skip:()=>{r.skipOnboarding(),_.update(r.getState())},sound:()=>mt({soundEnabled:h.isUserMuted()}),haptics:()=>mt({hapticsEnabled:!d.isEnabled()})};function qe(){h.playUiTap(),d.trigger("tap")}document.addEventListener("click",G=>{if(!(G.target instanceof Element))return;const ae=G.target.closest("button[data-ui-id]");if(!ae||ae.disabled)return;const J=ae.dataset.uiId;if(G.detail&&ae.blur(),J.startsWith("level-"))Se(Number(J.slice(6)));else if(J.startsWith("chapter-"))Ra(n,Tt.get(),Number(J.slice(8)));else if(Object.hasOwn(at,J))at[J]();else return;qe()});function ut(){const G=r.getState();return G.status==="playing"&&!G.rulesModalOpen}document.addEventListener("pointerdown",G=>{h.unlock();const ae=G.target;if(G.button!==0||!(ae instanceof Element)||ae.closest("button"))return;const J=!!ae.closest(".rail");if(!ut()||s.open){(ae===s||ae===n||ae===t||J)&&P.dragCancels++;return}if(!e.contains(ae))return;if(N){P.dragCancels++;return}P.dragStarts++;const He=r.getState().playerX,Ae=C/(innerWidth*(innerWidth<innerHeight?.48:.52));N={id:G.pointerId,startClientX:G.clientX,startPlayerX:He,unitsPerPixel:Ae,lastX:He,rail:J,moved:!1},G.isTrusted&&t.setPointerCapture(G.pointerId)}),document.addEventListener("pointermove",G=>{if(N?.id!==G.pointerId||!ut())return;const ae=G.clientX-N.startClientX;if(!N.moved&&Math.abs(ae)<2)return;N.moved=!0,P.dragMoves++;const J=N.startPlayerX+ae*N.unitsPerPixel;W(J,J-N.lastX),N.lastX=J,r.setTargetX(J)});function gt(G,ae,J){if(J){const b=document.querySelector(".rail-groove").getBoundingClientRect();r.setTargetX(ii+C*(G-b.left)/b.width);return}const He=r.getState().playerZ;function Ae(b){const v=a.worldToScreen(b,bn,He,He),F=a.worldToScreen(b,bn,He+46,He),ne=Math.max(0,Math.min(1,(v.y-ae)/(v.y-F.y)));return v.x+ne*(F.x-v.x)}const Ce=Ae(ii);r.setTargetX(ii+C*(G-Ce)/(Ae(ys)-Ce))}document.addEventListener("pointerup",G=>{G.pointerId===N?.id&&(!N.moved&&G.pointerType==="mouse"&&ut()&&gt(G.clientX,G.clientY,N.rail),N=null)});function Ht(G){N?.id===G.pointerId&&j()}document.addEventListener("pointercancel",Ht),document.addEventListener("lostpointercapture",Ht),t.addEventListener("contextmenu",G=>G.preventDefault());const lt=["ArrowLeft","KeyA","ArrowRight","KeyD"];window.addEventListener("keyup",G=>U.delete(G.code)),window.addEventListener("keydown",G=>{if(G.altKey||G.ctrlKey||G.metaKey)return;if(h.unlock(),lt.includes(G.code)){ut()&&(G.repeat||U.add(G.code),G.preventDefault());return}if(G.repeat){(G.key==="Enter"||G.key===" ")&&G.preventDefault();return}const ae=G.key.toLowerCase(),J=ae==="?"||ae==="h"||G.code==="Slash"&&G.shiftKey;if(ae==="escape"||ae==="p"||J)if(s.open)te();else if(J)Y();else if(R)me(!1);else if(ut()||r.getState().status==="paused")Le(ut());else return;else if(ae==="r"&&!s.open)ke();else if(ae==="enter"||ae===" "){if(G.target instanceof HTMLButtonElement)return;const He=(s.open?s:n).querySelector(".primary, .numbers .gold");if(!He)return;G.preventDefault(),He.click();return}else return;qe(),G.preventDefault()});function It(G){E=G,h.setAutoMuted(G),d.setAutoSuppressed(G),G&&B(),S=performance.now()}function Mt(){It(document.hidden||!document.hasFocus())}document.addEventListener("visibilitychange",Mt),window.addEventListener("blur",()=>It(!0)),window.addEventListener("pagehide",()=>It(!0)),window.addEventListener("focus",()=>It(document.hidden)),window.addEventListener("pageshow",Mt),Mt();const Nt=[];let Vt=0;mu({version:"1.0",save:Ie,getState:()=>r.getState(),getInteractiveTargets:()=>s.open?El(s):ut()?a.getInteractiveTargets(r.getState()):El(n),loadLevel:Se,resetLevel:ke,startCampaign:$,startEndless:ge,setPlayerX:G=>r.setPlayerXImmediate(G),setTargetX:G=>r.setTargetX(G),openRulesModal:Y,closeRulesModal:te,skipTutorial:at.skip,replayTutorial:ye,getAudioLog:()=>h.getAudioLog(),getHapticsLog:()=>d.getLog(),getTelemetry:()=>{const G=[...Nt].sort((Ce,b)=>Ce-b),ae=G[Math.floor(G.length*.5)]??0,J=G[Math.floor(G.length*.95)]??0,He=t.clientHeight,Ae=He?Math.round(t.height/He*100)/100:void 0;return{p50FrameMs:ae,p95FrameMs:J,fpsEstimate:ae?1e3/ae:0,frameCount:Vt,firstRewardSec:p,autoMuted:E,...P,telemetryResetBoundary:"level_start_or_reset",pixelRatio:Ae,isSoftwareWebGL:c,userMuted:h.isUserMuted(),hapticsEnabled:d.isEnabled(),combatActionButtons:0,autoFireEnabled:!0,onboarding:_.getTelemetry(r.getState()),juice:a.getJuiceStats(),audioPool:h.getPoolStats?.()??{activeVoices:0,peakConcurrentVoices:0,maxVoices:16}}}});function Zt(G){return G.type==="gate_tick"||G.type==="barrel_destroyed"||G.type==="voxel_destroyed"||G.type==="gate_passed"&&G.isPositive}function I(G,ae){const J=r.getState();a.render(J.status==="title"?f:J,G),J.status==="playing"&&(u.update(J,ae,G),_.update(J))}function Gt(G){requestAnimationFrame(Gt);const ae=r.getState();if(document.hidden||ae.rulesModalOpen||ae.status==="paused"||c&&ae.status!=="playing"&&!T){S=G;return}G<=S&&(G=performance.now());const J=G-S;S=G,Nt[Vt++%240]=J;const He=Math.min(J/1e3,.05);if(T){I(He,[]),performance.now()>=T&&(T=0,ee());return}const Ae=Number(U.has("ArrowRight")||U.has("KeyD"))-Number(U.has("ArrowLeft")||U.has("KeyA"));if(Ae){const v=Ae*He*10;W(ae.targetX+v,v),r.nudgeTargetX(v)}const Ce=r.tick(He),b=r.getState();b!==ae&&a.clearEffects(),Ce.length&&(ae.status==="won"&&ae.mode==="campaign"&&(w=Tt.get().bestScore,T=performance.now()+420),(ae.status==="won"||ae.status==="lost")&&C_(ae),p===null&&Ce.some(Zt)&&(p=ae.elapsedSec),a.handleEvents(Ce,b),h.handleEvents(Ce,ae.combo),d.handleEvents(Ce)),b.status!==e.dataset.status&&ee(),I(He,Ce)}window.addEventListener("resize",()=>{B(),a.resize(),I(0,[])}),u.update(r.getState(),[],0),_.update(r.getState()),ee(),I(0,[]),S=performance.now(),requestAnimationFrame(Gt)}document.hidden?Fc():requestAnimationFrame(()=>setTimeout(Fc,0));
