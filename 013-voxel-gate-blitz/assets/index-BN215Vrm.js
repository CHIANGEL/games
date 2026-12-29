var zh=Object.defineProperty;var kh=(i,e,t)=>e in i?zh(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var U=(i,e,t)=>kh(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Hh(){let i;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(i=t.data,typeof i?.getItem=="function"&&typeof i.setItem=="function")},getItem:e=>i.getItem(e),setItem:(e,t)=>i.setItem(e,t)}}function Vh(){return{name:"local",getItem:i=>window.localStorage.getItem(i),setItem:(i,e)=>window.localStorage.setItem(i,e)}}function Gh(){const i=new Map;return{name:"memory",getItem:e=>i.get(e)??null,setItem:(e,t)=>{i.set(e,t)}}}const rl=9e5,Wh=new TextEncoder;function Xh(i){if(typeof i!="string"||i.length<3||i.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${i}:save`}function al(i){return i.length<rl&&Wh.encode(i).byteLength<rl}function Li(i){return i!==null&&typeof i=="object"&&!Array.isArray(i)}function ol(i){return typeof i=="boolean"||typeof i=="string"||Number.isFinite(i)}async function Yh(i,e,t){if(!i.init)return!0;let n;try{return await Promise.race([i.init(e),new Promise(s=>{n=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(n)}}class qh{constructor(e){U(this,"options");U(this,"key");U(this,"platforms",[Hh()]);U(this,"local",Vh());U(this,"memory",Gh());U(this,"targets",[]);U(this,"initialization");U(this,"hydrated",!1);U(this,"timer");U(this,"data");U(this,"serialized");U(this,"persisted");U(this,"onExit",()=>this.flush());U(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=Xh(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!Li(e.defaults)||!Object.values(e.defaults).every(ol))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},n=JSON.stringify(t);if(!al(n))throw new RangeError("Save must be smaller than 900 KB");return n}merge(e,t){const n={...e};if(Li(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&ol(r)&&(n[s]=r)}return n}normalize(e,t){const n=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(n)):n}restore(e,t){if(!al(e))throw new RangeError("Oversized save");let n;try{n=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!Li(n)||!Li(n.data)){if(t&&(!Li(n)||n.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=n.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=n.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!Li(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await Yh(e,this.key,this.options.initTimeoutMs??3500))continue;const n=e.getItem(this.key);if(n!==null){const{data:s,migrated:r}=this.restore(n,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?n:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),n=this.encode(t);return n===this.serialized?!1:(this.serialized=n,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const Kh={tap:[10],charge:[12,24,14],hit:[15],combo:[18,22,26],evolve:[20,28,34],win:[25,45,55],fail:[40,30,40]},$h={tap:150,charge:140,hit:150,combo:180,evolve:60,fail:60,win:60},Fs={tap:1,charge:2,hit:2,combo:3,evolve:4,fail:5,win:5},Br=40;function Zh(i){return i.reduce((e,t)=>e+t,0)}function Jh(i){switch(i.type){case"gate_tick":return"charge";case"gate_flipped":return"combo";case"gate_passed":return i.isPositive?"combo":"hit";case"barrel_destroyed":case"voxel_destroyed":return"hit";case"weapon_evolved":return"evolve";case"boss_phase_started":return"combo";case"boss_defeated":case"endless_wave_cleared":return"win";case"wall_impact":case"player_lost":return"fail"}}class Qh{constructor(){U(this,"enabled",!0);U(this,"autoSuppressed",!1);U(this,"log",[]);U(this,"nextAllowed",{});U(this,"busyUntilMs",-1/0);U(this,"vibrating",!1);U(this,"pending",[]);U(this,"timer")}setEnabled(e){this.enabled=e,e||this.cancel()}setAutoSuppressed(e){this.autoSuppressed=e,e&&this.cancel()}isEnabled(){return this.enabled}getLog(){return this.log.slice()}clearLog(){this.cancelPending(),this.log.length=0}cancelPending(){clearTimeout(this.timer),this.timer=void 0,this.pending.length=0}cancel(){if(this.cancelPending(),!(!this.vibrating||this.busyUntilMs<=performance.now())){this.vibrating=!1;try{typeof navigator<"u"&&navigator.vibrate?.(0)}catch{}}}trigger(e,t=Kh[e]){if(!this.enabled||this.autoSuppressed)return;const n=performance.now();if(!(n<(this.nextAllowed[e]??0))){if(this.pending.length||n<this.busyUntilMs+Br){if(Fs[e]<Fs.evolve||this.pending.some(s=>s.kind===e))return;this.pending.push({kind:e,pattern:t.slice()}),this.pending.length===1&&this.flushPending();return}this.emit(e,t,n)}}flushPending(){if(this.timer=void 0,!this.pending.length)return;const e=performance.now();if(e<this.busyUntilMs+Br){const s=Math.ceil(this.busyUntilMs+Br+4-e);this.timer=setTimeout(()=>this.flushPending(),s);return}const{kind:t,pattern:n}=this.pending.shift();this.emit(t,n,e),this.flushPending()}emit(e,t,n){if(typeof document<"u"&&(document.hidden||!document.hasFocus()))return;this.nextAllowed[e]=n+$h[e];let s=!1;try{s=typeof navigator<"u"&&typeof navigator.vibrate=="function",s&&navigator.vibrate(t)}catch{s=!1}this.vibrating=s,this.busyUntilMs=performance.now()+Zh(t),this.log.push({timeMs:Math.round(n),kind:e,pattern:t.slice(),supported:s}),this.log.length>120&&this.log.shift()}handleEvents(e){if(!this.enabled||this.autoSuppressed)return;let t;for(const n of e){const s=Jh(n);s&&(!t||Fs[s]>Fs[t])&&(t=s)}t&&this.trigger(t)}}const br=4,ni=-3.35,Ms=3.35,Cn=1.08,Os=15.5,zr=2.6,jh=140,Dc=32,ll=.14,xi={1:{tier:1,id:"soda_blaster",label:"SODA BLASTER",shortLabel:"LV.1",fireRate:6.4,boltsPerVolley:1,damagePerBolt:1.05,spreadAngle:0,boltSpeed:42,pierce:1,hitWidth:.34},2:{tier:2,id:"triple_spread",label:"TRIPLE SPREAD",shortLabel:"LV.2",fireRate:6.6,boltsPerVolley:3,damagePerBolt:.72,spreadAngle:.068,boltSpeed:44,pierce:1,hitWidth:.34},3:{tier:3,id:"rotary_minigun",label:"MINIGUN",shortLabel:"LV.3",fireRate:13.5,boltsPerVolley:2,damagePerBolt:.58,spreadAngle:.025,boltSpeed:48,pierce:1,hitWidth:.36},4:{tier:4,id:"rainbow_laser",label:"LASER CANNON",shortLabel:"LV.4",fireRate:10.5,boltsPerVolley:1,damagePerBolt:2.35,spreadAngle:0,boltSpeed:64,pierce:3,hitWidth:.56}},Ta={weapon_tier_2:"TRIPLE SHOT",weapon_tier_3:"MINIGUN",weapon_tier_4:"LASER",weapon_upgrade:"UPGRADE GUN",drones_3:"+3 DRONES",power_10:"+10 POWER"};function kr(i,e){const t=Math.max(0,Math.floor((i-1)/4));return Math.min(8,t+e)}function eu(i){return 1+(Math.max(1,i)-1)*.085}const Mi=40,Ic={1:"Citrus Skyway",2:"Sunset Foundry",3:"Tangerine Reactor",4:"Berry Overdrive"},tu=200,Nc=.64,cl=[1,1.04,.98,1.07,1.02],nu={1:{hz:340,gain:.105,gapMs:82},2:{hz:290,gain:.105,gapMs:80},3:{hz:220,gain:.102,gapMs:55},4:{hz:520,gain:.085,gapMs:70}},hl=[392,440,493.88,523.25,587.33,659.25,783.99,880,987.77,1046.5],iu=2**(-3/12);function ul(i,e,t){const n=i<=t?i:3+(i-3)%(t-2);return n!==e?n:n===t?3:n+1}function su(i){const e=i.createDynamicsCompressor();e.threshold.value=-15,e.knee.value=9,e.ratio.value=12,e.attack.value=.002,e.release.value=.12;const t=i.createGain();t.gain.value=Nc,e.connect(t),t.connect(i.destination);const n=i.createBuffer(1,Math.ceil(i.sampleRate*.2),i.sampleRate),s=n.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1;return{ctx:i,compressor:e,masterGain:t,noise:n,sources:new Set}}class ru{constructor(e,t,n){U(this,"start");this.mixer=e,this.hz=t,this.gain=n,this.start=e.ctx.currentTime}layer(e,t,n={}){const{ctx:s,compressor:r,noise:a,sources:o}=this.mixer,{hz:l=this.hz,to:c,delay:h=0,attack:d=.003,level:u=1}=n,g=this.start+h,_=g+t,M=s.createGain();let m,p;if(e==="noise"){const C=s.createBufferSource(),w=s.createBiquadFilter();w.type="bandpass",C.buffer=a,C.connect(w),w.connect(M),m=C,p=w.frequency}else{const C=s.createOscillator();C.type=e,C.connect(M),m=C,p=C.frequency}p.setValueAtTime(l,g),c&&p.exponentialRampToValueAtTime(c,g+t*.65);const y=this.gain*u;M.gain.setValueAtTime(0,g),M.gain.linearRampToValueAtTime(y,g+d),M.gain.exponentialRampToValueAtTime(y*.01,_-.002),M.gain.linearRampToValueAtTime(0,_),M.connect(r),o.add(m),m.onended=()=>o.delete(m),m.start(g),m.stop(_)}chime(e,t,n){this.layer("sine",n,{hz:e,delay:t}),this.layer("sine",n*.6,{hz:e*2.01,delay:t,level:.23})}horn(e,t,n){this.layer("triangle",n,{hz:e,delay:t,attack:.011}),this.layer("sine",n*.8,{hz:e*1.98,to:e*2,delay:t,level:.34})}}class au{constructor(){U(this,"mixer");U(this,"gestureReceived",!1);U(this,"userMuted",!1);U(this,"autoMuted",!1);U(this,"muteEpoch",0);U(this,"log",[]);U(this,"logCursor",0);U(this,"shotIndex",0);U(this,"lastShotMs",-1/0);U(this,"gateTickStreak",0);U(this,"lastGateTickAtMs",0);U(this,"voxelBreakStreak",0);U(this,"lastVoxelBreakAtMs",0);U(this,"lastGateStep",0);U(this,"lastWallStep",0);U(this,"lastBossStep",0)}resetStreaks(){this.gateTickStreak=this.lastGateTickAtMs=0,this.voxelBreakStreak=this.lastVoxelBreakAtMs=0}unlock(){if(this.gestureReceived=!0,!(this.isMuted()||typeof window>"u"))try{if(!this.mixer||this.mixer.ctx.state==="closed"){const t=window.AudioContext??window.webkitAudioContext;if(!t)return;this.mixer=su(new t)}const{ctx:e}=this.mixer;if(e.state!=="running"){const t=++this.muteEpoch;setTimeout(()=>{this.muteEpoch!==t||this.isMuted()||!this.mixer||this.mixer.ctx!==e||e.state!=="running"&&e.resume().then(()=>{this.isMuted()&&e.state==="running"&&e.suspend().catch(()=>{})}).catch(()=>{})},0)}}catch{}}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.autoMuted||this.syncMute())}isUserMuted(){return this.userMuted}isMuted(){return this.userMuted||this.autoMuted}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.userMuted||this.syncMute())}syncMute(){if(!this.mixer||this.mixer.ctx.state==="closed"){this.gestureReceived&&!this.isMuted()&&this.unlock();return}const{ctx:e,masterGain:t,sources:n}=this.mixer,s=e.currentTime,r=this.isMuted(),a=t.gain;a.cancelScheduledValues(s),a.setValueAtTime(a.value,s),a.linearRampToValueAtTime(r?0:Nc,s+.005);const o=++this.muteEpoch;if(r){for(const l of n)l.stop(s);n.clear(),e.suspend().then(()=>{this.isMuted()&&(a.cancelScheduledValues(e.currentTime),a.value=0)}).catch(()=>{})}else setTimeout(()=>{this.muteEpoch!==o||this.isMuted()||!this.mixer||this.mixer.ctx!==e||e.resume().then(()=>{this.isMuted()&&e.state==="running"&&e.suspend().catch(()=>{})}).catch(()=>{})},0)}getAudioLog(){return this.log.slice(this.logCursor).concat(this.log.slice(0,this.logCursor))}cue(e,t,n,s){if(!(this.isMuted()||!this.mixer||this.mixer.ctx.state==="closed"))return this.log[this.logCursor]={timeMs:Math.round(performance.now()),sound:e,freqHz:t,combo:s,gain:n,muted:!1},this.logCursor=(this.logCursor+1)%tu,new ru(this.mixer,t,n)}playWeaponShot(e,t=!1){const n=performance.now(),s=nu[e];if(n-this.lastShotMs<(t?125:s.gapMs))return;const r=cl[this.shotIndex],a=s.gain*(t?.5:1),o=this.cue(xi[e].id,s.hz*r,a);if(!o)return;this.lastShotMs=n,this.shotIndex=(this.shotIndex+1)%cl.length;const l=.8+2.5*(r-1);switch(e){case 1:o.layer("sine",.055,{to:560*r}),o.layer("triangle",.035,{hz:o.hz*2,to:1120*r,level:.22*l});break;case 2:o.layer("triangle",.065,{to:480*r}),o.layer("triangle",.05,{delay:.009,hz:o.hz*1.03,to:495*r,level:.52}),o.layer("triangle",.045,{delay:.018,hz:o.hz*.97,to:465*r,level:.42}),o.layer("noise",.058,{hz:2100,to:3700,level:.44*l});break;case 3:o.layer("triangle",.04,{to:380*r,attack:.0015}),o.layer("sine",.012,{hz:1540*r,to:820,attack:.001,level:.21*l});break;case 4:o.layer("sine",.11,{to:590*r,attack:.009}),o.layer("triangle",.105,{hz:780*r,to:889*r,attack:.012,level:.5*l});break}}playGateTick(e,t){const n=performance.now(),s=n-this.lastGateTickAtMs>950?1:this.gateTickStreak+1,r=Math.max(e,s),a=ul(r,this.lastGateStep,t?13:11),o=t?380*1.058**(a-1):250*1.055**(a-1),l=this.cue("gate_tick",o,.13,r);l&&(this.gateTickStreak=r,this.lastGateStep=a,this.lastGateTickAtMs=n,t?l.chime(o,0,.115):(l.layer("triangle",.075,{to:o*1.38}),l.layer("sine",.04,{hz:o*3,to:o*4.14,level:.18})))}playGateFlip(){const e=[523.25,659.25,783.99,1046.5],t=this.cue("gate_flip",e[0],.16);t&&(e.forEach((n,s)=>t.chime(n,s*.044,.19)),t.layer("sine",.28,{hz:2093,to:2110,delay:.14,level:.24}))}playGatePass(e){if(!e){const n=this.cue("gate_pass_negative",210,.19);n?.layer("sine",.23,{to:115,attack:.012}),n?.layer("triangle",.15,{hz:420,to:230,level:.26});return}const t=this.cue("gate_pass_positive",392,.13);t&&(t.layer("noise",.18,{hz:380,to:3800,attack:.05,level:.8}),[392,493.88,587.33].forEach((n,s)=>{t.layer("sine",.25,{hz:n,to:n*1.12,delay:s*.012,attack:.015})}))}playBarrelHit(){const e=this.cue("barrel_hit",190,.16);e?.layer("triangle",.105,{to:145}),e?.layer("sine",.08,{hz:840,to:770,level:.24})}playWeaponEvolve(e){const t=329.63*2**((e-1)/6),n=this.cue("weapon_evolve",t,.17);n&&[1,1.25,1.5,2].forEach((s,r)=>n.horn(t*s,r*.066,r===3?.31:.14))}playVoxelBreak(e,t){const n=performance.now(),s=n-this.lastVoxelBreakAtMs;if(this.voxelBreakStreak&&s<72)return;const r=s>750?0:this.voxelBreakStreak,a=ul(r+1,t?this.lastBossStep:this.lastWallStep,hl.length),o=hl[a-1]*(t?iu:1),l=this.cue(t?"boss_voxel_break":"voxel_break",o,t?.14:.12,a);l&&(this.voxelBreakStreak=a,t?this.lastBossStep=a:this.lastWallStep=a,this.lastVoxelBreakAtMs=n,t&&l.layer("sine",.075,{hz:155,to:82,level:.52}),l.layer("noise",.025,{hz:t?2750:2050,to:1100,attack:.001,level:.95}),l.layer("sine",.105,{delay:.004}),l.layer("sine",.045,{hz:o*.5,delay:.004,level:.16}))}playWallImpact(){const e=this.cue("wall_impact",130,.22);e?.layer("sine",.21,{to:70}),e?.layer("noise",.085,{hz:1600,to:360,level:.95})}playBossPhase(){const e=this.cue("boss_phase",392,.17);e&&[392,493.88,587.33].forEach((t,n)=>e.horn(t,n*.105,.24))}playWin(){const e=this.cue("win",523.25,.17);e&&([523.25,783.99,659.25,880,1046.5].forEach((t,n)=>{e.horn(t,n*.09,n===4?.45:.19)}),[1318.51,1567.98,2093].forEach((t,n)=>e.chime(t,.43+n*.055,.27)))}playFail(){const e=this.cue("fail",392,.135);e&&[392,329.63,261.63].forEach((t,n)=>{e.layer("sine",.28,{hz:t,to:t*.98,delay:n*.105,attack:.015})})}playUiTap(){this.cue("ui_tap",640,.1)?.layer("sine",.03)}playPop(e=1){this.playGateTick(e,!0)}handleEvents(e,t){if(!e.length)return;const n=e[0];if(n.type==="shot_fired"&&!n.fromDrone&&n.z===0&&this.resetStreaks(),this.isMuted()||!this.mixer)return;const s=e.some(l=>l.type==="shot_fired"&&!l.fromDrone);let r=!1,a=!1,o=!1;for(const l of e)switch(l.type){case"shot_fired":(!l.fromDrone||!s)&&this.playWeaponShot(l.tier,l.fromDrone);break;case"gate_tick":r||this.playGateTick(1,l.isPositive),r=!0;break;case"gate_flipped":this.playGateFlip();break;case"gate_passed":this.playGatePass(l.isPositive);break;case"barrel_hit":case"barrel_destroyed":a||this.playBarrelHit(),a=!0;break;case"weapon_evolved":this.playWeaponEvolve(l.tier);break;case"voxel_hit":break;case"voxel_destroyed":this.playVoxelBreak(t,l.isBoss);break;case"wall_impact":this.playWallImpact();break;case"boss_phase_started":this.playBossPhase();break;case"boss_defeated":case"endless_wave_cleared":o||this.playWin(),o=!0;break;case"player_lost":this.playFail();break}}}function Pt(i,e,t,n=0,s=2.2){const r=(a,o)=>({side:a,op:o==="×2"?"mul":o==="÷2"?"div":"add",value:typeof o=="number"?o:2,shotsPerIncrement:o==="×2"?12:s});return{z:i,kind:"pair",splitX:n,panels:[r("left",e),r("right",t)]}}function at(i,e,t,n,s=3){return{...Pt(i,e,t,n,s),dynamicSplit:!0,splitPushPerDmg:.18/s}}function Wt(i,e,t){return{...i,moveAmp:e,moveSpeed:t}}function Fe(i,e,t,n,s,r){return Wt(at(i,e,t,n,s),1.3,r)}function se(i,e,t,n){return{z:i,x:e,hp:t,reward:n}}const ou={z:35,kind:"single",panels:[{side:"single",op:"add",value:-2,shotsPerIncrement:1.5,minX:-3.3,maxX:-.4}]};function lu(i){return{...se(56,i>=0?-1.8:1.8,7,"weapon_tier_2"),rollSpeed:2.5}}function It(i,e,t,n,s,r,a=0){return{z:i,pattern:e,cols:t,rows:n,depth:s,voxelHp:r,centerX:a}}function Ve(i,e,t,n){return{name:i,z:e,voxelHp:t,advanceSpeed:n}}function jt(i,e,t,n,s){const r=n==="left",a=Pt(i,r?e:t,r?t:e,r?-.65:.65,s);return a.panels[r?1:0].shotsPerIncrement=s*6,a}function Le(i,e,t,n=3){return It(i,"armored",15,n===4?5:6,n,t,e==="left"?.16:-.16)}function Ge(i,e,t,n,s,r,a,o,l,c=!1){const h=c?(i-1)%4+1:Math.ceil(i/10),d=c?"normal":i%10===0?"boss":i%5===4?"hard":i%5===0?"relief":"normal",u=i<=4?"mini_bot":i<=10?"soda_bot":i<=20?"mega_bot":i<=30?"titan_bot":"emperor_bot";return{level:i,name:e,subtitle:t,chapter:h,chapterName:Ic[h],tag:d,startPower:s,startWeapon:1,runSpeed:n,trackLength:l.z,gates:r,barrels:a,walls:o,boss:{...l,preset:u}}}const is=[Ge(1,"First Fizz","Flip red, blast gold, sweep the bot!",7.6,7,[{z:22,kind:"single",panels:[{side:"single",op:"add",value:-4,shotsPerIncrement:1.8,minX:-3.2,maxX:.6}]}],[se(44,1.6,10,"weapon_tier_2")],[It(64,"rainbow",11,4,2,.5)],Ve("Pop Jr.",86,1.05,1.55)),Ge(2,"Cherry Fork","Take blue, then swing left for gold.",7.9,8,[Pt(22,-6,4,.45,3),Pt(62,5,-7,.65,14)],[se(42,-2.2,10,"weapon_tier_2")],[It(82,"striped",13,4,2,.6)],Ve("Cherry Chomper",106,2.15,1.8)),Ge(3,"Gold Rush","Grab Triple Shot, then flip the left gate!",8.1,6,[{z:46,kind:"single",panels:[{side:"single",op:"add",value:-6,shotsPerIncrement:5.25,minX:-3.45,maxX:-.55}]}],[se(22,2.1,17,"weapon_tier_2")],[Le(70,"right",.75,2)],Ve("Pith Pilot",96,1.3,1.75)),Ge(4,"Lemon Lock","Finish gold early to charge red.",8.4,7,[jt(35,-7,2,"right",2.1),Pt(74,-11,4,1.2,6)],[se(21,-2.35,29,"weapon_tier_2"),se(56,2.5,23,"drones_3")],[Le(95,"left",1.55)],Ve("Zest Spinner",118,3.7,2.65)),Ge(5,"Rainbow Rush","Shoot blue to widen your lane!",8.4,9,[at(24,6,-5,-1.1,2),Pt(63,-6,6,.45,4)],[se(45,-1.8,9,"weapon_tier_2"),se(82,1.9,15,"drones_3")],[It(103,"rainbow",16,6,3,.55)],Ve("Soda Sentinel",129,.95,1.6)),Ge(6,"Sunset Squeeze","Push right, then grab the Minigun.",8.9,7,[at(22,-8,3,1.25,2.3),at(56,5,-10,-1,5)],[se(42,2.3,45,"weapon_tier_3")],[It(79,"checker",15,6,3,1.05)],Ve("Mandarin Max",105,2.55,2.35)),Ge(7,"Double Seal","Drill through two layers of defenses.",9,8,[at(40,-9,4,.65),at(81,-12,6,1.1,6)],[se(20,-2.2,11,"weapon_tier_2"),se(75,2.45,25,"weapon_upgrade")],[Le(60,"left",.75,2),It(102,"striped",16,6,3,1.3)],Ve("Seal Breaker",126,2.8,2.5)),Ge(8,"Tangerine Tangle","Switch lanes for the golden cans.",9.4,7,[at(22,3,-8,-1.35,2.1),at(50,-11,4,.9,4)],[se(42,-2.35,55,"weapon_tier_3"),se(71,2.4,30,"power_10")],[Le(93,"left",1.75)],Ve("Orange Crush",117,4.55,2.72)),Ge(9,"Can Relay","Stack both upgrades before the armor.",9.5,7,[at(39,4,-9,-.9,3),at(93,-10,5,1.3,6)],[se(20,2.35,21,"weapon_upgrade"),se(57,-2.4,20,"weapon_upgrade"),se(86,2.5,32,"drones_3")],[Le(75,"right",1.05),Le(114,"left",2.15)],Ve("Tin Twister",139,4,2.8)),Ge(10,"Citrus Citadel","Keep a firing lane through the furnace.",9.8,8,[at(20,-8,4,1.35,2),jt(58,-10,3,"right",4),Pt(99,-14,5,.45,8)],[se(40,-2.2,48,"weapon_tier_3"),se(92,2.35,38,"power_10")],[Le(77,"right",1.65),Le(119,"left",2.3,4)],Ve("Citrus Crusher",144,5.95,2.9)),Ge(11,"Double Dose","Charge the multiplier to triple power.",9.5,7,[Pt(21,3,-7,-.4),Pt(62,"÷2","×2",.75,6)],[se(41,-2.3,18,"weapon_tier_3")],[Le(85,"left",2.1)],Ve("Mega Mix",111,4.5,2.1)),Ge(12,"Swing Shift","Follow the moving divider.",9.7,8,[Wt(Pt(23,-8,4),1.4,1.9),Fe(67,"×2","÷2",-.55,5,2.1)],[se(44,2.45,16,"weapon_tier_2"),se(86,-2.55,30,"drones_3")],[It(106,"striped",16,6,3,1.4)],Ve("Swing King",131,2.7,1.9)),Ge(13,"Early Bird","Take the big plus before multiplying.",9.8,5,[at(23,"×2",8,1,2),Fe(66,"÷2","×2",.4,6,2.25)],[se(46,-2.45,18,"weapon_tier_3")],[Le(88,"left",2.4,4)],Ve("Brass Beak",114,4.1,2.35)),Ge(14,"Half and Half","Shoot division signs to turn them blue.",10.2,7,[Pt(22,"÷2",-10,.55,2.5),Fe(62,5,-12,-.7,5,2.45),Wt(Pt(102,"×2","÷2",-.9,7),1.2,2.7)],[se(42,2.3,49,"weapon_tier_3"),se(95,-2.45,46,"power_10")],[It(81,"striped",13,6,3,1.1,.9),Le(123,"right",3.4,4)],Ve("Split Sprite",148,7.55,2.85)),Ge(15,"Furnace Party","Recruit drones, then triple the squad.",9.6,9,[Fe(43,-8,6,.7,3,2),Pt(85,"÷2","×2",1.1,6)],[se(22,-1.9,9,"drones_3"),se(64,2.15,18,"weapon_tier_3")],[It(106,"rainbow",16,6,3,1.2)],Ve("Molten Marvin",133,3.2,1.9)),Ge(16,"Hammer Time","Break the first shield before doubling.",10.1,8,[at(22,5,-9,-1.2,2),Wt(Pt(63,"÷2",4,0,5),1.35,2.3),Fe(108,"×2","÷2",-.45,8,2.6)],[se(44,-2.35,17,"weapon_tier_3"),se(99,2.45,39,"drones_3")],[It(84,"checker",16,6,3,1.25),Le(131,"right",3.8)],Ve("Forge Hammer",157,6.5,2.35)),Ge(17,"Twin Rivets","Take the Minigun across the divider.",10.3,8,[jt(43,-7,3,"right",2.7),Fe(87,"×2","÷2",-.75,8,2.55)],[se(22,-2.3,25,"weapon_tier_3"),se(22,2.3,19,"drones_3")],[Le(66,"left",1.15),Le(109,"right",2.45)],Ve("Rivet Rex",135,4.15,2.2)),Ge(18,"Skyline Shuffle","Bank power before the last squeeze.",10.6,9,[Fe(44,4,-9,-.5,4,2.4),at(88,"÷2","×2",1.25,6.5),Wt(Pt(132,-14,5,.2,9),1.4,2.65)],[se(22,2.3,14,"weapon_tier_2"),se(66,-2.35,31,"power_10"),se(124,2.45,54,"weapon_upgrade")],[It(109,"striped",15,5,4,2.1),Le(155,"left",3.7,4)],Ve("Highrise Hero",181,7.1,2.4)),Ge(19,"Overpressure","Flip red before the pressure spikes.",10.8,8,[Pt(22,4,"÷2",-.9,2),Wt(jt(65,-11,3,"right",6),1.1,2.65),Fe(114,"×2","÷2",-.75,7,2.8)],[se(43,-2.4,52,"weapon_tier_3"),se(106,2.55,68,"power_10"),se(136,-2.45,76,"drones_3")],[Le(86,"left",2.8),Le(159,"right",5.1,4)],Ve("Pressure Prince",186,11.5,2.65)),Ge(20,"Iron Works","Break both gates before the furnace.",10.9,8,[Fe(23,-9,4,.7,2.5,2.4),at(69,"÷2",-12,-1.2,7),Fe(139,"÷2","×2",.5,10,2.8)],[se(46,-2.45,59,"weapon_tier_3"),se(91,2.4,48,"drones_3"),se(130,-2.55,74,"power_10")],[Le(112,"right",2.65,4),Le(162,"left",4.7,4)],Ve("Foundry Enforcer",188,10.3,2.6)),Ge(21,"Prism Punch","Claim the laser to pierce thick armor.",10.3,8,[at(22,-8,5,1,2.4),Fe(87,"÷2","×2",.4,7,2.6)],[se(44,-2.4,17,"weapon_tier_4")],[Le(66,"right",2.25,4),It(111,"rainbow",15,5,4,2.8)],Ve("Prism Puncher",138,5.25,2.05)),Ge(22,"Circuit Fork","Choose the beam over bonus power.",10.5,8,[Fe(45,5,-12,-.8,3.5,2.8),at(91,"÷2","×2",1.1,7)],[se(23,-2.3,25,"power_10"),se(23,2.3,25,"weapon_tier_4"),se(69,-2.4,35,"drones_3")],[Le(114,"left",3.6,4)],Ve("Copper Coil",139,5.45,2.15)),Ge(23,"Flux Ladder","Stack two bonuses before the swing.",10.7,7,[jt(45,-8,2,"left",3.6),Fe(70,-13,5,1,7,2.65),Wt(Pt(116,"×2","÷2",-.5,8),1.5,2.9)],[se(23,2.5,13,"weapon_tier_2"),se(94,-2.45,113,"weapon_tier_4")],[Le(139,"right",4.1,4)],Ve("Flux Capacitor",163,7.4,2.15)),Ge(24,"Beam Splitter","Leave the drones and lock onto gold.",11,7,[Fe(23,4,-11,-1,2.7,2.95),jt(69,-9,3,"left",6),Fe(113,"÷2","×2",.75,10,3.1)],[se(46,-2.5,41,"drones_3"),se(46,2.5,42,"weapon_tier_4"),se(104,-2.5,72,"power_10")],[Le(90,"right",3.25,4),Le(134,"left",5.25,4)],Ve("Beam Bandit",158,8.3,2.42)),Ge(25,"Spectrum Sprint","Paint the whole bridge with laser fire!",10,10,[at(43,-6,7,.6,3),Fe(83,"×2","÷2",-.45,6,2.35)],[se(22,1.9,10,"weapon_tier_4"),se(65,-2,23,"power_10")],[It(103,"rainbow",15,5,4,1),It(122,"checker",16,6,3,1.5)],Ve("Sparkler",149,3.6,1.85)),Ge(26,"Polarity Shift","Flip division, then double on the right.",10.7,8,[Fe(23,"÷2",-11,-.6,3,2.8),Fe(70,-11,4,1.1,6,2.9),at(115,"÷2","×2",1.2,8)],[se(46,2.4,48,"weapon_tier_3"),se(106,-2.5,62,"weapon_upgrade")],[Le(92,"left",2.3),Le(139,"right",4.3,4)],Ve("Magnetron",165,6.25,2.15)),Ge(27,"Flash Furnace","Pierce the right side to reach gold.",10.9,7,[Wt(jt(46,-9,3,"right",4),1.1,2.7),Fe(112,"×2","÷2",-1,9,3)],[se(22,-2.45,20,"weapon_tier_4"),se(89,2.4,41,"power_10"),se(89,-2.4,82,"drones_3")],[Le(68,"right",2.1,4),Le(135,"left",4.4,4)],Ve("Sunspot",161,7.5,2.4)),Ge(28,"Cascade","Build power before the double cascade.",11,5,[at(24,8,"×2",-1,2.2),Fe(71,"÷2","×2",.8,8,2.9),Fe(119,"×2","÷2",-.8,12,3.2)],[se(47,2.45,47,"weapon_tier_3"),se(110,-2.5,75,"weapon_tier_4")],[It(94,"checker",15,5,4,3.1),Le(141,"right",6,4)],Ve("Chain Charger",166,9.3,2.25)),Ge(29,"Critical Mass","Buy the beam before the final split.",11.3,8,[Fe(46,-14,4,1,5,3),Wt(jt(92,-13,3,"left",6),1.6,3.15),Fe(142,"÷2","×2",1,12,3.35)],[se(24,-2.5,18,"weapon_tier_3"),se(68,2.45,49,"power_10"),se(132,-2.5,125,"weapon_upgrade"),se(132,2.5,71,"drones_3")],[Le(115,"right",3.3,4),Le(165,"left",6.5,4)],Ve("Meltdown",190,7.2,2.25)),Ge(30,"Reactor Core","Weave through both shields with the beam.",11.4,9,[Fe(24,-10,4,.8,2.7,2.95),at(71,"×2","÷2",-1.3,6.5),Fe(141,"÷2","×2",.5,11,3.3)],[se(47,-2.45,23,"weapon_tier_3"),se(94,2.4,58,"drones_3"),se(132,-2.55,218,"weapon_tier_4"),se(164,2.55,112,"power_10")],[Le(115,"right",3.8,4),Le(187,"left",7,4)],Ve("Reactor Goliath",212,15.9,2.42)),Ge(31,"Violet Vault","Turn division blue, then target the cannons.",11,8,[Fe(24,"÷2",-12,-.7,3,3),Fe(71,5,-13,-1.2,6,3.25),at(119,"÷2","×2",1.35,10)],[se(47,2.45,53,"weapon_tier_4"),se(109,-2.45,64,"power_10")],[Le(94,"right",2.9,4),Le(143,"left",5,4)],Ve("Crown Guard",168,8.55,2.4)),Ge(32,"Cross Current","Cross from the left breach to the right.",11.2,7,[Wt(jt(46,-8,3,"right",2.45),1.2,3.2),Fe(93,"×2","÷2",-1.1,9,3.4)],[se(24,-2.5,24,"weapon_tier_4"),se(24,2.5,32,"power_10"),se(70,-2.25,46,"drones_3")],[Le(116,"left",3.25,4),Le(137,"right",3.6,4)],Ve("Current King",161,5.8,2.13)),Ge(33,"Royal Mint","Stack two flips before cashing in.",11.4,8,[Fe(24,-11,"÷2",.7,3.2,3.1),Wt(jt(71,-12,2,"left",6),1.45,3.4),Fe(141,"÷2","×2",1,12,3.5)],[se(47,-2.5,42,"weapon_tier_3"),se(94,2.45,60,"weapon_upgrade"),se(133,-2.5,85,"drones_3")],[Le(117,"right",3,4),Le(164,"left",5.7,4)],Ve("Coin Collector",189,7.6,2.23)),Ge(34,"Violet Vise","Rescue both dividers from red.",11.6,8,[Fe(47,"÷2",-14,-1,6,3.45),Fe(94,-15,"÷2",1.2,10,3.6),Wt(Pt(141,"×2","÷2",-.7,12),1.6,3.7)],[se(24,2.5,18,"weapon_tier_3"),se(70,-2.45,50,"power_10"),se(131,2.55,91,"weapon_upgrade")],[Le(117,"left",3.6,4),Le(163,"right",6.6,4)],Ve("Half Crown",187,7.55,2.22)),Ge(35,"Berry Bonanza","Turn the rainbow into a fireworks show!",10.6,10,[at(23,7,-8,-1,2),Fe(93,"÷2","×2",.5,8,3)],[se(46,-2.05,15,"weapon_tier_4"),se(69,2.15,27,"drones_3")],[It(116,"rainbow",15,5,4,1.4),Le(139,"right",2.4)],Ve("Berry Burst",167,3.4,1.8)),Ge(36,"Cobalt Climb","Build the squad, then break the left seal.",11.4,6,[at(24,"×2",8,1.3,2.2),Fe(72,"÷2",-15,-1.1,7,3.4),Fe(120,"÷2","×2",1.1,11,3.6)],[se(48,-2.5,50,"weapon_tier_4"),se(95,2.5,61,"power_10")],[Le(143,"left",5.4,4),Le(164,"right",6,4)],Ve("Cobalt Knight",189,8.55,2.28)),Ge(37,"Counterspin","Take gold between opposing swings.",11.5,8,[Fe(24,5,-12,-1,2.8,3.2),Fe(70,-14,"÷2",1,7,3.5),Fe(119,"×2","÷2",-1.15,10,3.75),at(164,-16,5,1.2,15)],[se(47,2.55,23,"weapon_tier_3"),se(110,-2.55,88,"weapon_upgrade"),se(142,2.45,99,"power_10")],[Le(94,"right",2.8,4),Le(187,"left",6.4,4)],Ve("Reverse Regent",211,7.45,2.28)),Ge(38,"Gilded Trap","Ignore the decoy, charge both multipliers.",11.7,8,[jt(48,-9,3,"left",2.8),Fe(96,"÷2","×2",1.2,9,3.6),Fe(144,"×2","÷2",-1.25,14,3.8)],[se(24,-2.5,33,"drones_3"),se(24,2.5,23,"weapon_tier_4"),se(88,-2.5,29,"power_10")],[Le(71,"right",1.75,4),Le(120,"left",4.3,4),Le(168,"right",7.1,4)],Ve("Golden Gambit",192,13.2,2.35)),Ge(39,"Eclipse Engine","Claim the laser before the last swing.",11.9,8,[Fe(25,"÷2",-13,-1.1,3,3.5),Wt(jt(73,-14,2,"right",6.7),1.6,3.8),Fe(121,-16,"÷2",1.1,11,3.75),Fe(169,"×2","÷2",-1.2,14,3.9)],[se(49,2.5,23,"weapon_tier_3"),se(97,-2.55,65,"power_10"),se(160,2.55,133,"weapon_upgrade"),se(160,-2.55,82,"drones_3")],[Le(145,"left",4.25,4),Le(192,"right",7.2,4)],Ve("Eclipse Emperor",215,11.5,2.12)),Ge(40,"Throne of the Sun","Breach both wings and sweep the crown!",12,9,[Fe(25,-12,"÷2",1,3.4,3.4),Wt(jt(74,-13,3,"left",7),1.5,3.6),Fe(123,"÷2","×2",1.25,10,3.8),Fe(195,-18,"÷2",-1.25,15,4)],[se(50,-2.55,24,"weapon_tier_3"),se(99,2.55,73,"power_10"),se(148,-2.55,670,"weapon_tier_4"),se(186,2.55,139,"drones_3")],[Le(171,"right",5.5,4),Le(219,"left",8,4)],Ve("Solar Sovereign",244,13.3,1.74))];function dl(i,e){const t=Math.max(1,Math.floor(i)||1);let n=(e^Math.imul(t,2654435761))>>>0;const s=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),r=s()<.5?-1:1,a=r*(2+s()*.5),o=Math.min(4,2+Math.floor(t/4)),l=Math.log2(t),c=r<0?at(22,4,-8,-1):at(22,-8,4,1),h=t<=4?4:"×2",d=r<0?at(87,"÷2",h,.8,6):at(87,h,"÷2",-.8,6),u=["rainbow","striped","checker","armored"],g=Ve("Blitz Bot "+t,155+Math.floor(s()*6),2.7+l*.65,1.9+l*.08);return Ge(t,"Endless Blitz "+t,"Ride the next wave!",Math.min(13,9+.45*l),8,[c,Wt(d,.6+s(),1.8+s())],[se(44,-a,15+l,t<=8?"weapon_tier_2":"weapon_tier_3"),se(65,a,24+l,"drones_3"),se(108,-a,38+2*l,t<=8?"power_10":"weapon_upgrade")],[It(130,u[Math.floor(s()*u.length)],16,6+Math.floor(s()*3),o,1.1+.25*l)],g,!0)}const ei={B:0,Y:1,R:2,S:3,V:4,O:5,K:6,C:7},cu={mini_bot:{size:.48,rows:[[".....R.....",1],[".....K.....",1],["...YYYYY...",2],["..YKCKCKY..",2],["..YRYYYRY..",2],["..YKYYYKY..",1],[".Y.YKKKY.Y.",2],[".B..BBB..B.",1],["YKRROYORRKY",2],["..RSYCYSR..",3],["...KSSSK...",1],["...B...B...",1],["..BYY.YYB..",2]]},soda_bot:{size:.48,rows:[[".K.........K.",1],["KKK..OOO..KKK",1],["RRR.YYYYY.RRR",2],["RRY.KCKCK.YRR",2],["RYR.YKKKY.RYR",2],["YRR..YYY..RRY",1],["KKKBBKKKBBKKK",1],[".K.BBYYYBB.K.",1],["BB.BRYCYRB.BB",3],["YY.BBYYYBB.YY",2],["....BKKKB....",1],["....BK.KB....",1],["...RRY.YRR...",2],["...KKK.KKK...",1]]},mega_bot:{size:.46,rows:[["...Y.......Y...",1],["...OO..V..OO...",1],["....OVVVVVO....",2],[".....VKKKV.....",1],["..V.KCCKCCK.V..",2],[".VVV.BKKKB.VVV.",1],["VVVVV.BBB.VVVVV",2],["SVVSVVYYYVVSVVS",2],["BBBKBBYCYBBKBBB",3],[".KK.BBBYBBB.KK.",1],["VVB..KVVVK..BVV",1],["YVB.SVKKKVS.BVY",2],["KKK.VK...KV.KKK",1],["...VVS...SVV...",2],["..VVV.....VVV..",2],["..KKK.....KKK..",2]]},titan_bot:{size:.47,rows:[[".......Y.......",2],["....Y.YYY.Y....",1],["....YYYOYYY....",1],["....OYRYRYO....",1],[".Y...BBBBB...Y.",2],["YKY.KCCKCCK.YKY",3],["KCK..OKKKO..KCK",3],["YKY...YYY...YKY",2],["KOKBBKKKKKBBKOK",1],["BBBBOYYKYYOBBBB",2],[".K.BYCYKYCYB.K.",3],["YOYBOYYKYYOBYOY",2],["RKR.BBKKKBB.RKR",2],["KKK.BYYYYYB.KKK",1],["....BK...KB....",1],["...BOY...YOB...",2],["..BSSB...BSSB..",2],["..KKKK...KKKK..",2]]},emperor_bot:{size:.42,rows:[["........Y........",1],["....Y..YYY..Y....",1],["....OY.YOY.YO....",1],["....YYYYRYYYY....",2],[".....OVYYYVO.....",1],[".....BKKKKKB.....",2],[".YY..KSSKSSK..YY.",1],["YVVY..VKKKV..YVVY",2],["VKKV...YYY...VKKV",2],["KRRKBVVVYVVVBKRRK",3],["VKKVBVYYVYYVBVKKV",1],[".BB.BCVVCVVCB.BB.",3],[".KK.BVYYVYYVB.KK.",1],["YYV..BBVVVBB..VYY",2],["BVB..KYOOOYK..BVB",1],["KKK.BBK...KBB.KKK",1],["....BYB...BYB....",2],["...BVVB...BVVB...",2],["..BYOYB...BYOYB..",3],["..KKKKK...KKKKK..",2]]}};function Uc(i,e){const{id:t,kind:n,name:s,centerX:r,z:a,voxelSize:o,cols:l,rows:c,layers:h}=i,d=[];let u=0;for(let g=0;g<h;g++){const _=(g-(h-1)/2)*o;for(let M=0;M<c;M++){const m=(M+.5)*o;for(let p=0;p<l;p++){const y=e(p,M,g);if(!y)continue;const{hp:C,colorId:w}=y,A=(p-(l-1)/2)*o;d.push({idx:d.length,gx:p,gy:M,gz:g,localX:A,localY:m,localZ:_,worldX:r+A,worldY:m,worldZ:a+_,hp:C,maxHp:C,colorId:w,alive:!0,hitFlash:0}),u+=C}}}return{id:t,kind:n,name:s,centerX:r,z:a,voxelSize:o,voxels:d,width:l*o,height:c*o,depth:h*o,aliveCount:d.length,totalCount:d.length,remainingHp:u,maxHp:u,passed:!1,hitFlashTimer:0}}function Fc(i,e){const{cols:t,rows:n,depth:s,z:r,centerX:a=0,voxelHp:o,pattern:l="rainbow"}=e;return Uc({id:i,kind:"wall",name:"Shield Wall",centerX:a,z:r,voxelSize:.48,cols:t,rows:n,layers:s},(c,h,d)=>{let u,g=o;switch(l){case"striped":u=ei["BYRS"[(h+d)%4]];break;case"checker":u=ei["YVRS"[(c+h)%2+2*(d%2)]];break;case"armored":{const _=a<0?t-1-c:c,M=Math.floor(t/3),m=_>=M&&_<t-M;_<M?u=ei["SCYY"[(_+h+d)%4]]:(g*=m?1.9:1.6,u=_===M||_===t-1||h===0||h===n-1?ei.K:m?ei.V:ei.B);break}case"rainbow":u=ei["RYSVOB"[(Math.floor((c+h%2)/2)+2*h+d)%6]];break}return{colorId:u,hp:g}})}function Oc(i,e){const{rows:t,size:n}=cu[e.preset];return Uc({id:i,kind:"boss",name:e.name,centerX:0,z:e.z,voxelSize:n,cols:t[0][0].length,rows:t.length,layers:3},(s,r,a)=>{const[o,l]=t[t.length-1-r];if(!(o[s]==="."||a===0&&l<3||a===2&&l<2))return{colorId:ei[o[s]],hp:e.voxelHp}})}const vi=(i,e,t)=>Math.max(e,Math.min(t,i)),fl=i=>vi(i,ni,Ms),pl=20504;function ml(i,e){const t="gate-"+e,n=i.splitX??0,s=i.panels.map(r=>({id:t+"-"+r.side,side:r.side,op:r.op,value:r.value,minValue:r.value,maxValue:r.op==="mul"?3:i.kind==="single"?8:r.value<0?16:12,shotsPerIncrement:r.op==="mul"?12:r.shotsPerIncrement??2,shotProgress:0,isPositive:r.op!=="div"&&r.value>=0,hitFlashTimer:0,flipAnimTimer:0,minX:r.minX??(r.side==="right"?n:-br),maxX:r.maxX??(r.side==="left"?n:br)}));return{id:t,z:i.z,kind:i.kind,panels:s,splitX:n,dynamicSplit:!!i.dynamicSplit,splitPushPerDmg:i.splitPushPerDmg??.055,moveAmp:i.moveAmp??0,moveSpeed:i.moveSpeed??0,movePhase:0,consumed:!1,consumedPanelId:null}}function gl(i,e){return{id:"barrel-"+e,x:i.x,z:i.z,radius:.6,hp:i.hp,maxHp:i.hp,reward:i.reward,label:Ta[i.reward],rollSpeed:i.rollSpeed??4,rollAngle:0,destroyed:!1,passed:!1,hitFlashTimer:0}}function _l(i,e){i.splitX=vi(e,-2.35,2.35),i.panels[0].maxX=i.panels[1].minX=i.splitX}function vl(i,e,t){if(!(e<i.panels[0].minX-t||e>i.panels[i.panels.length-1].maxX+t))return i.panels[i.kind==="pair"&&e>i.splitX?1:0]}function Hr(i){const e=[];for(const t of i.gateRows)e.push({z:t.z,row:t});for(const t of i.barrels)e.push({z:t.z,barrel:t});for(const t of[...i.walls,i.boss]){const n=new Map;for(const s of t.voxels){let r=n.get(s.gz);r||(r=[],n.set(s.gz,r),e.push({z:s.worldZ,structure:t,cells:r})),r.push(s)}}return e.sort((t,n)=>t.z-n.z)}class Vr{constructor(e=1,t=!0){U(this,"state");U(this,"def");U(this,"planes",[]);U(this,"flashing",[]);U(this,"bonusDrones",0);U(this,"shotId",0);U(this,"inputX",0);U(this,"gateRetry");U(this,"barrelRetry");U(this,"bossVisitedLeft",!1);U(this,"bossVisitedRight",!1);U(this,"bossOuterLeftHit",!1);U(this,"bossOuterRightHit",!1);U(this,"bossSteeredCount",0);this.loadLevel(e,!t)}getState(){return this.state}startCampaign(e=1){this.loadLevel(e)}startEndless(){this.setup(dl(1,pl),!0,1)}loadLevel(e,t=!0){const n=vi(Math.trunc(e)||1,1,Mi);this.setup(is[n-1],t,0)}resetLevel(e=!0){const t=this.state;this.setup(this.def,e,t.endlessWave)}setup(e,t,n){const s=this.state,r=s?.onboardingSkipped??!1,a=xi[e.startWeapon];this.def=e,this.inputX=this.bonusDrones=this.shotId=0,this.flashing.length=0,this.gateRetry=void 0,this.barrelRetry=void 0,this.bossVisitedLeft=this.bossVisitedRight=!1,this.bossOuterLeftHit=this.bossOuterRightHit=!1,this.bossSteeredCount=0,this.state={level:e.level,levelName:e.name,maxLevels:Mi,chapter:e.chapter,chapterName:e.chapterName,levelTag:e.tag,mode:n?"endless":"campaign",endlessWave:n,status:t?"playing":"title",phase:"corridor",lossReason:"none",score:0,bestScore:s?.bestScore??0,moves:0,combo:0,stars:0,elapsedSec:0,playerX:0,targetX:0,playerZ:0,trackLength:e.trackLength,progress:0,power:e.startPower,drones:kr(e.startPower,0),weaponTier:a.tier,weaponId:a.id,weaponLabel:a.label,fireCooldown:0,muzzleFlashTimer:0,gateRows:e.gates.map(ml),barrels:e.barrels.map(gl),walls:e.walls.map((o,l)=>Fc("wall-"+l,o)),boss:Oc("boss",e.boss),projectiles:[],voxelsShattered:0,gatesFlipped:0,barrelsDestroyed:0,bossRemainingPct:100,onboardingSkipped:r,onboardingStep:n||e.level!==1||r?3:0,onboardingCue:"default",onboardingAchieved:{gateFlipped:!1,barrelBroken:!1,bossSwept:!1},rulesModalOpen:!1},this.planes=Hr(this.state)}setPaused(e){const t=this.state;(t.status==="paused"||t.status==="playing")&&(t.status=e?"paused":"playing")}setRulesModalOpen(e){this.state.rulesModalOpen=e}skipOnboarding(){this.state.onboardingSkipped=!0,this.state.onboardingStep=3,this.state.onboardingCue="default"}replayOnboarding(){this.state.onboardingSkipped=!1,this.startCampaign()}setTargetX(e){const t=this.state;if(!Number.isFinite(e)||t.rulesModalOpen||t.status!=="playing")return;this.inputX=fl(e);let n=this.inputX;const s=t.gateRows.find(r=>!r.consumed);s?.kind==="pair"&&s.z-t.playerZ<10&&Math.abs(n-s.splitX)<ll&&(n=s.splitX+(t.targetX<=s.splitX?-1:1)*ll),n!==t.targetX&&(t.moves++,t.phase==="boss_fight"&&Math.abs(n-t.targetX)>=.25&&this.bossSteeredCount++),t.targetX=n}nudgeTargetX(e){this.setTargetX(this.inputX+e)}setPlayerXImmediate(e){!Number.isFinite(e)||this.state.rulesModalOpen||(this.state.playerX=this.state.targetX=this.inputX=fl(e))}tick(e){const t=this.state,n=[];if(e=vi(e,0,.05),!e||t.status!=="playing"||t.rulesModalOpen)return n;t.elapsedSec+=e,t.playerX+=vi(t.targetX-t.playerX,-18*e,18*e),this.updateTimers(e),t.fireCooldown-=e,t.fireCooldown<=0&&this.fire(n),this.moveBolts(e,n);const s=t.boss;return t.bossRemainingPct=100*s.remainingHp/s.maxHp,t.phase==="corridor"?(t.playerZ=Math.min(t.playerZ+e*this.def.runSpeed,s.z-Os),this.passObstacles(n),t.status==="playing"&&s.aliveCount&&t.playerZ>=s.z-Os&&(t.phase="boss_fight",n.push({type:"boss_phase_started",bossName:s.name,totalVoxels:s.totalCount}))):t.playerZ+=e*this.def.boss.advanceSpeed,t.progress=Math.min(1,t.playerZ/(t.trackLength-Os)),t.status==="playing"&&!s.aliveCount?this.victory(n):t.phase==="boss_fight"&&s.z-t.playerZ<=zr&&this.lose("boss_survived",n),t.bestScore=Math.max(t.bestScore,t.score),t.onboardingStep<3&&this.updateOnboarding(),n}updateOnboarding(){const e=this.state,t=e.onboardingAchieved;switch(t.gateFlipped=e.gatesFlipped>0,t.barrelBroken=e.barrelsDestroyed>0,e.onboardingStep){case 0:t.gateFlipped||this.gateRetry?.consumed?(e.onboardingStep=1,e.onboardingCue="default"):e.gateRows[0].consumed&&!this.gateRetry&&(this.gateRetry=ml(ou,"rescue"),e.gateRows.push(this.gateRetry),this.planes=Hr(e),e.onboardingCue="missed_gate_retry");break;case 1:t.barrelBroken||this.barrelRetry&&e.playerZ>=this.barrelRetry.z?(e.onboardingStep=2,e.onboardingCue=t.barrelBroken?"boss_sweep":"missed_barrel_retry"):e.barrels[0].passed&&!this.barrelRetry&&(this.barrelRetry=gl(lu(e.playerX),"rescue"),e.barrels.push(this.barrelRetry),this.planes=Hr(e),e.onboardingCue="missed_barrel_retry");break;case 2:e.status==="won"?(t.bossSwept=!0,e.onboardingStep=3):e.phase==="boss_fight"&&this.updateBossSweep();break}}updateBossSweep(){const e=this.state;e.moves>0&&(e.playerX<=-1.15&&(this.bossVisitedLeft=!0),e.playerX>=1.15&&(this.bossVisitedRight=!0)),e.onboardingAchieved.bossSwept=this.bossSteeredCount>=2&&this.bossVisitedLeft&&this.bossVisitedRight&&this.bossOuterLeftHit&&this.bossOuterRightHit;let t=1/0,n=-1/0;for(const s of e.boss.voxels)s.alive&&(t=Math.min(t,s.worldX),n=Math.max(n,s.worldX));n<e.playerX-.85?e.onboardingCue="boss_sweep_left":t>e.playerX+.85?e.onboardingCue="boss_sweep_right":e.onboardingCue="boss_sweep"}updateTimers(e){const t=this.state;t.muzzleFlashTimer=Math.max(0,t.muzzleFlashTimer-e);for(const r of t.gateRows)if(!r.consumed){if(r.moveAmp){const a=Math.sin(r.movePhase);r.movePhase+=e*r.moveSpeed;const o=r.moveAmp*(Math.sin(r.movePhase)-a);r.kind==="pair"?_l(r,r.splitX+o):(r.panels[0].minX+=o,r.panels[0].maxX+=o)}for(const a of r.panels)a.hitFlashTimer=Math.max(0,a.hitFlashTimer-e),a.flipAnimTimer=Math.max(0,a.flipAnimTimer-e)}for(const r of t.barrels)r.passed||r.destroyed||(r.rollAngle+=r.rollSpeed*e,r.hitFlashTimer=Math.max(0,r.hitFlashTimer-e));for(const r of t.walls)r.hitFlashTimer=Math.max(0,r.hitFlashTimer-e);const n=t.boss;n.hitFlashTimer=Math.max(0,n.hitFlashTimer-e);let s=0;for(const r of this.flashing)r.hitFlash=Math.max(0,r.hitFlash-e),r.hitFlash>0&&(this.flashing[s++]=r);this.flashing.length=s}fire(e){const t=this.state,n=xi[t.weaponTier],s=eu(t.power);t.fireCooldown+=1/n.fireRate,t.muzzleFlashTimer=.065;for(let r=0;r<n.boltsPerVolley+t.drones&&t.projectiles.length<jh;r++){const a=r-n.boltsPerVolley,o=a>=0,l=o?(a%2?1:-1)*(1+(a>>1))*.54:0,c=vi(t.playerX+l,-br,br),h=o?0:n.spreadAngle*(r-(n.boltsPerVolley-1)/2);t.projectiles.push({id:++this.shotId,x:c,y:Cn+(o?.35+.1*(a>>1):0),z:t.playerZ,vx:n.boltSpeed*Math.sin(h),vz:n.boltSpeed*Math.cos(h),damage:(o?.45:n.damagePerBolt)*s,tier:n.tier,fromDrone:o,pierceLeft:o?1:n.pierce,life:1.25}),(o||r===0)&&e.push({type:"shot_fired",tier:n.tier,x:c,z:t.playerZ,fromDrone:o})}}moveBolts(e,t){const n=this.state;let s=0;for(const r of n.projectiles){const a=r.z+r.vz*e,o=Math.min(a,n.playerZ+Dc),l=xi[r.tier].hitWidth;for(const c of this.planes){if(c.z<r.z)continue;if(c.z>=o)break;const h=r.x+r.vx*(c.z-r.z)/r.vz;if("row"in c){if(c.row.consumed)continue;const d=vl(c.row,h,l);if(!d)continue;this.hitGate(c.row,d,r.damage,h,t),r.pierceLeft=0}else if("barrel"in c){const d=c.barrel;if(d.destroyed||d.passed||Math.abs(d.x-h)>d.radius+l)continue;this.hitBarrel(d,r.damage,t),r.pierceLeft=0}else{const{structure:d,cells:u}=c;if(d.passed||!d.aliveCount)continue;const g=l+d.voxelSize/2;for(;r.pierceLeft>0;){let _,M=1/0;for(const m of u){if(!m.alive)continue;const p=Math.abs(m.worldX-h);if(p>g)continue;const y=p+Math.abs(m.worldY-r.y);y<M&&(_=m,M=y)}if(!_||(this.damageCell(d,_,r.damage,t),r.pierceLeft--,_.alive))break}}if(!r.pierceLeft)break}r.life-=e,r.pierceLeft&&r.life>0&&a<=o&&(r.x+=r.vx*e,r.z=a,n.projectiles[s++]=r)}n.projectiles.length=s}hitGate(e,t,n,s,r){for(e.dynamicSplit&&_l(e,e.splitX+(t.side==="left"?1:-1)*n*e.splitPushPerDmg),t.hitFlashTimer=.08,t.shotProgress+=n;t.value<t.maxValue;){const a=t.shotsPerIncrement*(t.op==="div"?4:1);if(t.shotProgress<a)break;t.shotProgress-=a;const o=t.value;t.op==="div"?(t.op="add",t.value=4):t.value++,!t.isPositive&&t.value>=0&&(t.isPositive=!0,t.flipAnimTimer=.55,this.state.gatesFlipped++,this.state.combo++,this.state.score+=100,r.push({type:"gate_flipped",gateId:t.id,x:s,z:e.z,newValue:t.value})),this.state.combo++,r.push({type:"gate_tick",gateId:t.id,x:s,z:e.z,newValue:t.value,isPositive:t.isPositive,delta:t.value-o})}t.value===t.maxValue&&(t.shotProgress=0)}hitBarrel(e,t,n){const s=this.state;if(e.hitFlashTimer=.08,e.hp=Math.max(0,e.hp-t),n.push({type:"barrel_hit",barrelId:e.id,x:e.x,z:e.z,hpRatio:e.hp/e.maxHp}),e.hp>0)return;e.destroyed=!0,s.barrelsDestroyed++,s.combo++,s.score+=150;const r=s.weaponTier;switch(e.reward){case"drones_3":this.bonusDrones+=3,s.power+=6;break;case"power_10":s.power+=10;break;case"weapon_upgrade":r===4?s.power+=5:s.weaponTier=r+1;break;default:{const a=e.reward==="weapon_tier_2"?2:e.reward==="weapon_tier_3"?3:4;s.weaponTier=vi(r+1,a,4)}}if(s.drones=kr(s.power,this.bonusDrones),n.push({type:"barrel_destroyed",barrelId:e.id,x:e.x,z:e.z,reward:e.reward,label:e.label,newTier:s.weaponTier}),r!==s.weaponTier){const a=xi[s.weaponTier];s.weaponId=a.id,s.weaponLabel=a.label,n.push({type:"weapon_evolved",tier:a.tier,weaponId:a.id,label:a.label})}}damageCell(e,t,n,s){const r=this.state;e.remainingHp=Math.max(0,e.remainingHp-Math.min(t.hp,n)),t.hp=Math.max(0,t.hp-n),e.hitFlashTimer=.06,t.hp===0?(t.alive=!1,e.aliveCount--,e.aliveCount||(e.remainingHp=0),r.voxelsShattered++,e.kind==="boss"&&r.onboardingStep===2&&(t.localX<=-1.2&&r.playerX<=-.8&&(this.bossOuterLeftHit=!0),t.localX>=1.2&&r.playerX>=.8&&(this.bossOuterRightHit=!0)),r.score+=e.kind==="boss"?15:5,r.combo++):(t.hitFlash||this.flashing.push(t),t.hitFlash=.08),s.push({type:t.alive?"voxel_hit":"voxel_destroyed",structureId:e.id,x:t.worldX,y:t.worldY,z:t.worldZ,colorId:t.colorId,isBoss:e.kind==="boss"})}changePower(e,t){const n=this.state;e<n.power&&(n.combo=0),n.power=Math.max(0,e),n.drones=kr(n.power,this.bonusDrones),n.power||this.lose("power_depleted",t)}passObstacles(e){const t=this.state;for(const n of t.gateRows){if(n.consumed||n.z>t.playerZ)continue;n.consumed=!0;const s=vl(n,t.playerX,.35);if(!s)continue;n.consumedPanelId=s.id;const r=s.op==="add"?t.power+s.value:s.op==="mul"?Math.min(180,t.power*s.value):Math.floor(t.power/s.value);if(e.push({type:"gate_passed",gateId:s.id,x:t.playerX,z:n.z,isPositive:s.isPositive,op:s.op,value:s.value,powerAfter:Math.max(0,r)}),this.changePower(r,e),!t.power)return}for(const n of t.barrels)if(!(n.passed||n.z-t.playerZ>=.75))if(!n.destroyed&&Math.abs(n.z-t.playerZ)<.75&&Math.abs(n.x-t.playerX)<n.radius+.45){if(n.passed=n.destroyed=!0,n.hp=0,this.changePower(t.power-3,e),!t.power)return}else t.playerZ>=n.z&&(n.passed=!0);for(const n of t.walls){if(n.passed||t.playerZ<n.z-.45)continue;n.passed=!0;let s=0;for(const a of n.voxels)!a.alive||Math.abs(a.worldX-t.playerX)>.65||(this.damageCell(n,a,a.hp,e),s++);if(!s)continue;const r=Math.min(t.power,Math.max(2,Math.ceil(s*.6)));if(e.push({type:"wall_impact",structureId:n.id,x:t.playerX,z:n.z,powerLost:r}),this.changePower(t.power-r,e),!t.power)return}}lose(e,t){const n=this.state;n.status="lost",n.lossReason=e,t.push({type:"player_lost",reason:e,bossRemainingPct:n.bossRemainingPct})}victory(e){const t=this.state,n=t.boss,s=(n.z-t.playerZ-zr)/(Os-zr);if(t.stars=s>=.35||t.power>=18?3:s>=.15?2:1,t.score+=500*t.stars,t.progress=1,t.status="won",e.push({type:"boss_defeated",x:n.centerX,z:n.z,stars:t.stars}),t.mode==="endless"){e.push({type:"endless_wave_cleared",wave:t.endlessWave});const r=t.endlessWave+1;this.setup(dl(r,pl),!0,r),this.state.score=t.score,this.state.bestScore=Math.max(t.bestScore,t.score),this.state.elapsedSec=t.elapsedSec,this.state.playerX=this.state.targetX=this.inputX=t.playerX}}}function xl(i){const e=[];for(const t of i.querySelectorAll("button[data-ui-id]")){const{left:n,top:s,width:r,height:a}=t.getBoundingClientRect();if(t.disabled||!r||!a)continue;const o=n+r/2,l=s+a/2;if(!t.contains(document.elementFromPoint(o,l)))continue;const c=t.dataset.uiId,h={id:c,label:t.getAttribute("aria-label")||t.textContent?.trim()||c,x:o,y:l,radius:Math.min(r,a)/2};t.classList.contains("primary")?e.unshift(h):e.push(h)}return e}function hu(i){window.__GAME_DEBUG__=i}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const bo="188",uu=0,Ml=1,du=2,Ss=1,fu=2,vs=3,bi=0,Qt=1,kn=2,Zi=0,ys=1,Aa=2,Sl=3,yl=4,pu=5,Yi=100,mu=101,gu=102,_u=103,vu=104,xu=200,Mu=201,Su=202,yu=203,Bc=204,zc=205,bu=206,Eu=207,wu=208,Tu=209,Au=210,Ru=211,Cu=212,Lu=213,Pu=214,Ra=0,Ca=1,La=2,ws=3,Pa=4,Da=5,Ia=6,Na=7,Eo=0,Du=1,Iu=2,Xn=0,kc=1,Hc=2,Vc=3,Gc=4,Wc=5,Xc=6,Yc=7,qc=300,ai=301,Ei=302,fr=303,pr=304,Ts=1e3,Vn=1001,Ua=1002,Mt=1003,Gr=1004,bl=1005,qt=1006,Nu=1007,ji=1008,rn=1009,Kc=1010,$c=1011,As=1012,wo=1013,In=1014,dn=1015,Nn=1016,To=1017,Ao=1018,es=1020,Zc=35902,Jc=35899,Qc=1021,jc=1022,Pn=1023,qn=1026,Hn=1027,Ro=1028,Co=1029,wi=1030,Lo=1031,Po=1033,mr=33776,gr=33777,_r=33778,vr=33779,Fa=35840,Oa=35841,Ba=35842,za=35843,ka=36196,Ha=37492,Va=37496,Ga=37488,Wa=37489,Er=37490,Xa=37491,Ya=37808,qa=37809,Ka=37810,$a=37811,Za=37812,Ja=37813,Qa=37814,ja=37815,eo=37816,to=37817,no=37818,io=37819,so=37820,ro=37821,ao=36492,oo=36494,lo=36495,co=36283,ho=36284,wr=36285,uo=36286,Uu=3200,fo=0,Fu=1,ii="",sn="srgb",Tr="srgb-linear",Ar="linear",ot="srgb",Wr=7680,Ou=519,Bu=512,zu=513,ku=514,eh=515,Hu=516,Vu=517,th=518,nh=519,Gu=35044,El=35048,wl="300 es",En=2e3,Rs=2001;function Wu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Rr(i){return document.createElementNS(document.documentElement.namespaceURI,i)}function Xu(){const i=Rr("canvas");return i.style.display="block",i}const Tl={};function Al(...i){const e="THREE."+i.shift();console.log(e,...i)}function ih(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ze(...i){i=ih(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function rt(...i){i=ih(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Gn(...i){const e=i.join(" ");e in Tl||(Tl[e]=!0,ze(...i))}function Yu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const qu={[Ra]:Ra,[La]:Ia,[Pa]:Pa,[ws]:Da,[Ca]:Ca,[Ia]:La,[Na]:Na,[Da]:ws};class Ai{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Xr=Math.PI/180,po=180/Math.PI;function Ls(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]).toLowerCase()}function je(i,e,t){return Math.max(e,Math.min(t,i))}function Ku(i,e){return(i%e+e)%e}function Yr(i,e,t){return(1-t)*i+t*e}function mo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Do(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function $u(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Do(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Zu(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Do(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const Wo=class Wo{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Wo.prototype.isVector2=!0;let Ze=Wo;class ss{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],g=r[a+1],_=r[a+2],M=r[a+3];if(d!==M||l!==u||c!==g||h!==_){let m=l*u+c*g+h*_+d*M;m<0&&(u=-u,g=-g,_=-_,M=-M,m=-m);let p=1-o;if(m<.9995){const y=Math.acos(m),C=Math.sin(y);p=Math.sin(p*y)/C,o=Math.sin(o*y)/C,l=l*p+u*o,c=c*p+g*o,h=h*p+_*o,d=d*p+M*o}else{l=l*p+u*o,c=c*p+g*o,h=h*p+_*o,d=d*p+M*o;const y=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=y,c*=y,h*=y,d*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],g=r[a+2],_=r[a+3];return e[t]=o*_+h*d+l*g-c*u,e[t+1]=l*_+h*u+c*d-o*g,e[t+2]=c*_+h*g+o*u-l*d,e[t+3]=h*_-o*d-l*u-c*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),g=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d-u*g*_;break;case"YXZ":this._x=u*h*d+c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d+u*g*_;break;case"ZXY":this._x=u*h*d-c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d-u*g*_;break;case"ZYX":this._x=u*h*d-c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d+u*g*_;break;case"YZX":this._x=u*h*d+c*g*_,this._y=c*g*d+u*h*_,this._z=c*h*_-u*g*d,this._w=c*h*d-u*g*_;break;case"XZY":this._x=u*h*d-c*g*_,this._y=c*g*d-u*h*_,this._z=c*h*_+u*g*d,this._w=c*h*d+u*g*_;break;default:ze("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){const g=.5/Math.sqrt(u+1);this._w=.25/g,this._x=(h-l)*g,this._y=(r-c)*g,this._z=(a-s)*g}else if(n>o&&n>d){const g=2*Math.sqrt(1+n-o-d);this._w=(h-l)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+c)/g}else if(o>d){const g=2*Math.sqrt(1+o-n-d);this._w=(r-c)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(l+h)/g}else{const g=2*Math.sqrt(1+d-n-o);this._w=(a-s)/g,this._x=(r+c)/g,this._y=(l+h)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Xo=class Xo{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Rl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Rl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qr.copy(this).projectOnVector(e),this.sub(qr)}reflect(e){return this.sub(qr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Xo.prototype.isVector3=!0;let H=Xo;const qr=new H,Rl=new ss,Yo=class Yo{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],g=n[5],_=n[8],M=s[0],m=s[3],p=s[6],y=s[1],C=s[4],w=s[7],A=s[2],E=s[5],f=s[8];return r[0]=a*M+o*y+l*A,r[3]=a*m+o*C+l*E,r[6]=a*p+o*w+l*f,r[1]=c*M+h*y+d*A,r[4]=c*m+h*C+d*E,r[7]=c*p+h*w+d*f,r[2]=u*M+g*y+_*A,r[5]=u*m+g*C+_*E,r[8]=u*p+g*w+_*f,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,g=c*r-a*l,_=t*d+n*u+s*g;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/_;return e[0]=d*M,e[1]=(s*c-h*n)*M,e[2]=(o*n-s*a)*M,e[3]=u*M,e[4]=(h*t-s*l)*M,e[5]=(s*r-o*t)*M,e[6]=g*M,e[7]=(n*l-c*t)*M,e[8]=(a*t-n*r)*M,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Gn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Kr.makeScale(e,t)),this}rotate(e){return Gn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Kr.makeRotation(-e)),this}translate(e,t){return Gn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Kr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Yo.prototype.isMatrix3=!0;let Be=Yo;const Kr=new Be,Cl=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ll=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ju(){const i={enabled:!0,workingColorSpace:Tr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ot&&(s.r=Yn(s.r),s.g=Yn(s.g),s.b=Yn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ot&&(s.r=Ji(s.r),s.g=Ji(s.g),s.b=Ji(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ii?Ar:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Tr]:{primaries:e,whitePoint:n,transfer:Ar,toXYZ:Cl,fromXYZ:Ll,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:sn},outputColorSpaceConfig:{drawingBufferColorSpace:sn}},[sn]:{primaries:e,whitePoint:n,transfer:ot,toXYZ:Cl,fromXYZ:Ll,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:sn}}}),i}const et=Ju();function Yn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ji(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Pi;class Qu{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Pi===void 0&&(Pi=Rr("canvas")),Pi.width=e.width,Pi.height=e.height;const s=Pi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Pi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Rr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Yn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Yn(t[n]/255)*255):t[n]=Yn(t[n]);return{data:t,width:e.width,height:e.height}}else return ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ju=0;class Io{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ju++}),this.uuid=Ls(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($r(s[a].image)):r.push($r(s[a]))}else r=$r(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function $r(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Qu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ze("Texture: Unable to serialize Texture."),{})}let ed=0;const Zr=new H;class Ht extends Ai{constructor(e=Ht.DEFAULT_IMAGE,t=Ht.DEFAULT_MAPPING,n=Vn,s=Vn,r=qt,a=ji,o=Pn,l=rn,c=Ht.DEFAULT_ANISOTROPY,h=ii){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=Ls(),this.name="",this.source=new Io(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Zr).x}get height(){return this.source.getSize(Zr).y}get depth(){return this.source.getSize(Zr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ze(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==qc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ts:e.x=e.x-Math.floor(e.x);break;case Vn:e.x=e.x<0?0:1;break;case Ua:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ts:e.y=e.y-Math.floor(e.y);break;case Vn:e.y=e.y<0?0:1;break;case Ua:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Ht.DEFAULT_IMAGE=null;Ht.DEFAULT_MAPPING=qc;Ht.DEFAULT_ANISOTROPY=1;const qo=class qo{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=je(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],g=l[5],_=l[9],M=l[2],m=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-M)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+M)<.1&&Math.abs(_+m)<.1&&Math.abs(c+g+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const C=(c+1)/2,w=(g+1)/2,A=(p+1)/2,E=(h+u)/4,f=(d+M)/4,S=(_+m)/4;return C>w&&C>A?C<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(C),s=E/n,r=f/n):w>A?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=E/s,r=S/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=f/r,s=S/r),this.set(n,s,r,t),this}let y=Math.sqrt((m-_)*(m-_)+(d-M)*(d-M)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(m-_)/y,this.y=(d-M)/y,this.z=(u-h)/y,this.w=Math.acos((c+g+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};qo.prototype.isVector4=!0;let gt=qo;class td extends Ai{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Ht({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:qt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Io(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Dn extends td{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class sh extends Ht{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Mt,this.minFilter=Mt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class nd extends Ht{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Mt,this.minFilter=Mt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ir=class Ir{constructor(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m)}set(e,t,n,s,r,a,o,l,c,h,d,u,g,_,M,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=u,p[3]=g,p[7]=_,p[11]=M,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ir().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/Di.setFromMatrixColumn(e,0).length(),r=1/Di.setFromMatrixColumn(e,1).length(),a=1/Di.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const u=a*h,g=a*d,_=o*h,M=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=g+_*c,t[5]=u-M*c,t[9]=-o*l,t[2]=M-u*c,t[6]=_+g*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*h,g=l*d,_=c*h,M=c*d;t[0]=u+M*o,t[4]=_*o-g,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=g*o-_,t[6]=M+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*h,g=l*d,_=c*h,M=c*d;t[0]=u-M*o,t[4]=-a*d,t[8]=_+g*o,t[1]=g+_*o,t[5]=a*h,t[9]=M-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*h,g=a*d,_=o*h,M=o*d;t[0]=l*h,t[4]=_*c-g,t[8]=u*c+M,t[1]=l*d,t[5]=M*c+u,t[9]=g*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,g=a*c,_=o*l,M=o*c;t[0]=l*h,t[4]=M-u*d,t[8]=_*d+g,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=g*d+_,t[10]=u-M*d}else if(e.order==="XZY"){const u=a*l,g=a*c,_=o*l,M=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+M,t[5]=a*h,t[9]=g*d-_,t[2]=_*d-g,t[6]=o*h,t[10]=M*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(id,e,sd)}lookAt(e,t,n){const s=this.elements;return en.subVectors(e,t),en.lengthSq()===0&&(en.z=1),en.normalize(),Zn.crossVectors(n,en),Zn.lengthSq()===0&&(Math.abs(n.z)===1?en.x+=1e-4:en.z+=1e-4,en.normalize(),Zn.crossVectors(n,en)),Zn.normalize(),Bs.crossVectors(en,Zn),s[0]=Zn.x,s[4]=Bs.x,s[8]=en.x,s[1]=Zn.y,s[5]=Bs.y,s[9]=en.y,s[2]=Zn.z,s[6]=Bs.z,s[10]=en.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],g=n[13],_=n[2],M=n[6],m=n[10],p=n[14],y=n[3],C=n[7],w=n[11],A=n[15],E=s[0],f=s[4],S=s[8],D=s[12],L=s[1],N=s[5],B=s[9],I=s[13],V=s[2],G=s[6],J=s[10],z=s[14],j=s[3],X=s[7],ee=s[11],de=s[15];return r[0]=a*E+o*L+l*V+c*j,r[4]=a*f+o*N+l*G+c*X,r[8]=a*S+o*B+l*J+c*ee,r[12]=a*D+o*I+l*z+c*de,r[1]=h*E+d*L+u*V+g*j,r[5]=h*f+d*N+u*G+g*X,r[9]=h*S+d*B+u*J+g*ee,r[13]=h*D+d*I+u*z+g*de,r[2]=_*E+M*L+m*V+p*j,r[6]=_*f+M*N+m*G+p*X,r[10]=_*S+M*B+m*J+p*ee,r[14]=_*D+M*I+m*z+p*de,r[3]=y*E+C*L+w*V+A*j,r[7]=y*f+C*N+w*G+A*X,r[11]=y*S+C*B+w*J+A*ee,r[15]=y*D+C*I+w*z+A*de,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],g=e[14],_=e[3],M=e[7],m=e[11],p=e[15],y=l*g-c*u,C=o*g-c*d,w=o*u-l*d,A=a*g-c*h,E=a*u-l*h,f=a*d-o*h;return t*(M*y-m*C+p*w)-n*(_*y-m*A+p*E)+s*(_*C-M*A+p*f)-r*(_*w-M*E+m*f)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],g=e[11],_=e[12],M=e[13],m=e[14],p=e[15],y=t*o-n*a,C=t*l-s*a,w=t*c-r*a,A=n*l-s*o,E=n*c-r*o,f=s*c-r*l,S=h*M-d*_,D=h*m-u*_,L=h*p-g*_,N=d*m-u*M,B=d*p-g*M,I=u*p-g*m,V=y*I-C*B+w*N+A*L-E*D+f*S;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const G=1/V;return e[0]=(o*I-l*B+c*N)*G,e[1]=(s*B-n*I-r*N)*G,e[2]=(M*f-m*E+p*A)*G,e[3]=(u*E-d*f-g*A)*G,e[4]=(l*L-a*I-c*D)*G,e[5]=(t*I-s*L+r*D)*G,e[6]=(m*w-_*f-p*C)*G,e[7]=(h*f-u*w+g*C)*G,e[8]=(a*B-o*L+c*S)*G,e[9]=(n*L-t*B-r*S)*G,e[10]=(_*E-M*w+p*y)*G,e[11]=(d*w-h*E-g*y)*G,e[12]=(o*D-a*N-l*S)*G,e[13]=(t*N-n*D+s*S)*G,e[14]=(M*C-_*A-m*y)*G,e[15]=(h*A-d*C+u*y)*G,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,u=r*c,g=r*h,_=r*d,M=a*h,m=a*d,p=o*d,y=l*c,C=l*h,w=l*d,A=n.x,E=n.y,f=n.z;return s[0]=(1-(M+p))*A,s[1]=(g+w)*A,s[2]=(_-C)*A,s[3]=0,s[4]=(g-w)*E,s[5]=(1-(u+p))*E,s[6]=(m+y)*E,s[7]=0,s[8]=(_+C)*f,s[9]=(m-y)*f,s[10]=(1-(u+M))*f,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Di.set(s[0],s[1],s[2]).length();const o=Di.set(s[4],s[5],s[6]).length(),l=Di.set(s[8],s[9],s[10]).length();r<0&&(a=-a),vn.copy(this);const c=1/a,h=1/o,d=1/l;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=h,vn.elements[5]*=h,vn.elements[6]*=h,vn.elements[8]*=d,vn.elements[9]*=d,vn.elements[10]*=d,t.setFromRotationMatrix(vn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=En,l=!1){const c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),g=(n+s)/(n-s);let _,M;if(l)_=r/(a-r),M=a*r/(a-r);else if(o===En)_=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(o===Rs)_=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=En,l=!1){const c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),g=-(n+s)/(n-s);let _,M;if(l)_=1/(a-r),M=a/(a-r);else if(o===En)_=-2/(a-r),M=-(a+r)/(a-r);else if(o===Rs)_=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=_,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ir.prototype.isMatrix4=!0;let ft=Ir;const Di=new H,vn=new ft,id=new H(0,0,0),sd=new H(1,1,1),Zn=new H,Bs=new H,en=new H,Pl=new ft,Dl=new ss;class oi{constructor(e=0,t=0,n=0,s=oi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,g),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,g),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,g),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,g));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,g),this._y=0);break;default:ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Pl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Dl.setFromEuler(this),this.setFromQuaternion(Dl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}oi.DEFAULT_ORDER="XYZ";class rh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let rd=0;const Il=new H,Ii=new ss,Un=new ft,zs=new H,ls=new H,ad=new H,od=new ss,Nl=new H(1,0,0),Ul=new H(0,1,0),Fl=new H(0,0,1),Ol={type:"added"},ld={type:"removed"},Ni={type:"childadded",child:null},Jr={type:"childremoved",child:null};let Qr=!0,jr=!0;class Kt extends Ai{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rd++}),this.uuid=Ls(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Kt.DEFAULT_UP.clone();const e=new H,t=new oi,n=new ss,s=new H(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Be}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=Qr,this.matrixWorldAutoUpdate=jr,this.matrixWorldNeedsUpdate=!1,this.layers=new rh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.premultiply(Ii),this}rotateX(e){return this.rotateOnAxis(Nl,e)}rotateY(e){return this.rotateOnAxis(Ul,e)}rotateZ(e){return this.rotateOnAxis(Fl,e)}translateOnAxis(e,t){return Il.copy(e).applyQuaternion(this.quaternion),this.position.add(Il.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Nl,e)}translateY(e){return this.translateOnAxis(Ul,e)}translateZ(e){return this.translateOnAxis(Fl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zs.copy(e):zs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(ls,zs,this.up):Un.lookAt(zs,ls,this.up),this.quaternion.setFromRotationMatrix(Un),s&&(Un.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Un),this.quaternion.premultiply(Ii.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(rt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ol),Ni.child=e,this.dispatchEvent(Ni),Ni.child=null):rt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ld),Jr.child=e,this.dispatchEvent(Jr),Jr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Un.multiply(e.parent.matrixWorld)),e.applyMatrix4(Un),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ol),Ni.child=e,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,e,ad),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,od,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),g=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),g.length>0&&(n.animations=g),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Gn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Qr}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Gn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Qr=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Gn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),jr}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Gn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),jr=e}}Kt.DEFAULT_UP=new H(0,1,0);class Wn extends Kt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const cd={type:"move"};class ea{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Wn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Wn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Wn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const M of e.hand.values()){const m=t.getJointPose(M,n),p=this._getHandJoint(c,M);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),g=.02,_=.005;c.inputState.pinching&&u>g+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=g-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(cd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Wn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const ah={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xn={h:0,s:0,l:0},di={h:0,s:0,l:0};function ta(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class $e{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=sn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=et.workingColorSpace){return this.r=e,this.g=t,this.b=n,et.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=et.workingColorSpace){if(e=Ku(e,1),t=je(t,0,1),n=je(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ta(a,r,e+1/3),this.g=ta(a,r,e),this.b=ta(a,r,e-1/3)}return et.colorSpaceToWorking(this,s),this}setStyle(e,t=sn){function n(r){r!==void 0&&parseFloat(r)<1&&ze("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ze("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=sn){const n=ah[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ze("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yn(e.r),this.g=Yn(e.g),this.b=Yn(e.b),this}copyLinearToSRGB(e){return this.r=Ji(e.r),this.g=Ji(e.g),this.b=Ji(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=sn){return et.workingToColorSpace(zt.copy(this),e),Math.round(je(zt.r*255,0,255))*65536+Math.round(je(zt.g*255,0,255))*256+Math.round(je(zt.b*255,0,255))}getHexString(e=sn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(zt.copy(this),t);const n=zt.r,s=zt.g,r=zt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=sn){et.workingToColorSpace(zt.copy(this),e);const t=zt.r,n=zt.g,s=zt.b;return e!==sn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(xn),this.setHSL(xn.h+e,xn.s+t,xn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xn),e.getHSL(di),xn.s===0&&(xn.h=di.h),di.s===0&&(di.h=xn.h);const n=Yr(xn.h,di.h,t),s=Yr(xn.s,di.s,t),r=Yr(xn.l,di.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const zt=new $e;$e.NAMES=ah;class No{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new $e(e),this.near=t,this.far=n}clone(){return new No(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class hd extends Kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new oi,this.environmentIntensity=1,this.environmentRotation=new oi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Mn=new H,Fn=new H,na=new H,On=new H,Ui=new H,Fi=new H,Bl=new H,ia=new H,sa=new H,ra=new H,aa=new gt,oa=new gt,la=new gt;class si{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Mn.subVectors(e,t),s.cross(Mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Mn.subVectors(s,t),Fn.subVectors(n,t),na.subVectors(e,t);const a=Mn.dot(Mn),o=Mn.dot(Fn),l=Mn.dot(na),c=Fn.dot(Fn),h=Fn.dot(na),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,g=(c*l-o*h)*u,_=(a*h-o*l)*u;return r.set(1-g-_,_,g)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,On)===null?!1:On.x>=0&&On.y>=0&&On.x+On.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,On)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,On.x),l.addScaledVector(a,On.y),l.addScaledVector(o,On.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return aa.setScalar(0),oa.setScalar(0),la.setScalar(0),aa.fromBufferAttribute(e,t),oa.fromBufferAttribute(e,n),la.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(aa,r.x),a.addScaledVector(oa,r.y),a.addScaledVector(la,r.z),a}static isFrontFacing(e,t,n,s){return Mn.subVectors(n,t),Fn.subVectors(e,t),Mn.cross(Fn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mn.subVectors(this.c,this.b),Fn.subVectors(this.a,this.b),Mn.cross(Fn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return si.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return si.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return si.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return si.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return si.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Ui.subVectors(s,n),Fi.subVectors(r,n),ia.subVectors(e,n);const l=Ui.dot(ia),c=Fi.dot(ia);if(l<=0&&c<=0)return t.copy(n);sa.subVectors(e,s);const h=Ui.dot(sa),d=Fi.dot(sa);if(h>=0&&d<=h)return t.copy(s);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Ui,a);ra.subVectors(e,r);const g=Ui.dot(ra),_=Fi.dot(ra);if(_>=0&&g<=_)return t.copy(r);const M=g*c-l*_;if(M<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Fi,o);const m=h*_-g*d;if(m<=0&&d-h>=0&&g-_>=0)return Bl.subVectors(r,s),o=(d-h)/(d-h+(g-_)),t.copy(s).addScaledVector(Bl,o);const p=1/(m+M+u);return a=M*p,o=u*p,t.copy(n).addScaledVector(Ui,a).addScaledVector(Fi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ri{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Sn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Sn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Sn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Sn):Sn.fromBufferAttribute(r,a),Sn.applyMatrix4(e.matrixWorld),this.expandByPoint(Sn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ks.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ks.copy(n.boundingBox)),ks.applyMatrix4(e.matrixWorld),this.union(ks)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Sn),Sn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(cs),Hs.subVectors(this.max,cs),Oi.subVectors(e.a,cs),Bi.subVectors(e.b,cs),zi.subVectors(e.c,cs),!ca(ud,Oi,Bi,zi,Hs)))return!1;Jn.subVectors(Bi,Oi),Qn.subVectors(zi,Bi),fi.subVectors(Oi,zi);let t=[0,-Jn.z,Jn.y,0,-Qn.z,Qn.y,0,-fi.z,fi.y,Jn.z,0,-Jn.x,Qn.z,0,-Qn.x,fi.z,0,-fi.x,-Jn.y,Jn.x,0,-Qn.y,Qn.x,0,-fi.y,fi.x,0];return ca(t,Oi,Bi,zi,Hs)?(Vs.crossVectors(Jn,Qn),t=[Vs.x,Vs.y,Vs.z],ca(t,Oi,Bi,zi,Hs)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Sn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Sn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Bn=[new H,new H,new H,new H,new H,new H,new H,new H],Sn=new H,ks=new Ri,Oi=new H,Bi=new H,zi=new H,Jn=new H,Qn=new H,fi=new H,cs=new H,Hs=new H,Vs=new H,pi=new H,ud=[1,0,0,0,1,0,0,0,1];function ca(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){pi.fromArray(i,r);const o=s.x*Math.abs(pi.x)+s.y*Math.abs(pi.y)+s.z*Math.abs(pi.z),l=e.dot(pi),c=t.dot(pi),h=n.dot(pi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const yt=new H,Gs=new Ze;let dd=0;class ri extends Ai{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:dd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Gu,this.updateRanges=[],this.gpuType=dn,this.version=0,this._normalizationScale=e!==void 0?Do(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Gs.fromBufferAttribute(this,t),Gs.applyMatrix3(e),this.setXY(t,Gs.x,Gs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix3(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyMatrix4(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.applyNormalMatrix(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yt.fromBufferAttribute(this,t),yt.transformDirection(e),this.setXYZ(t,yt.x,yt.y,yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):$u(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Zu(e,this.array)}}class oh extends ri{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class lh extends ri{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class mn extends ri{constructor(e,t,n){super(new Float32Array(e),t,n)}}const fd=new Ri,hs=new H,ha=new H;class Ps{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):fd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hs.subVectors(e,this.center);const t=hs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(hs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ha.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hs.copy(e.center).add(ha)),this.expandByPoint(hs.copy(e.center).sub(ha))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let pd=0;const an=new ft,ua=new Kt,ki=new H,tn=new Ri,us=new Ri,Tn=new H,Ws=new H,Xs=new H;class li extends Ai{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pd++}),this.uuid=Ls(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Wu(e)?lh:oh)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Be().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return an.makeRotationFromQuaternion(e),this.applyMatrix4(an),this}rotateX(e){return an.makeRotationX(e),this.applyMatrix4(an),this}rotateY(e){return an.makeRotationY(e),this.applyMatrix4(an),this}rotateZ(e){return an.makeRotationZ(e),this.applyMatrix4(an),this}translate(e,t,n){return an.makeTranslation(e,t,n),this.applyMatrix4(an),this}scale(e,t,n){return an.makeScale(e,t,n),this.applyMatrix4(an),this}lookAt(e){return ua.lookAt(e),ua.updateMatrix(),this.applyMatrix4(ua.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ki).negate(),this.translate(ki.x,ki.y,ki.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new mn(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ri);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];tn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ws.addVectors(this.boundingBox.min,tn.min),Xs.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(Ws),this.boundingBox.expandByPoint(Xs)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&rt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ps);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(e){const n=this.boundingSphere.center;if(tn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];us.setFromBufferAttribute(o),this.morphTargetsRelative?(Ws.addVectors(tn.min,us.min),Xs.addVectors(tn.max,us.max),tn.expandByPoint(Ws),tn.expandByPoint(Xs)):(tn.expandByPoint(us.min),tn.expandByPoint(us.max))}tn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Tn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Tn));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Tn.fromBufferAttribute(o,c),l&&(ki.fromBufferAttribute(e,c),Tn.add(ki)),s=Math.max(s,n.distanceToSquared(Tn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&rt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){rt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ri(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let D=0;D<n.count;D++)o[D]=new H,l[D]=new H;const h=new H,d=new H,u=new H,g=new Ze,_=new Ze,M=new Ze,m=new H,p=new H;function y(D,L,N){c[D]=c[L]=c[N]=1,h.fromBufferAttribute(n,D),d.fromBufferAttribute(n,L),u.fromBufferAttribute(n,N),g.fromBufferAttribute(r,D),_.fromBufferAttribute(r,L),M.fromBufferAttribute(r,N),d.sub(h),u.sub(h),_.sub(g),M.sub(g);const B=1/(_.x*M.y-M.x*_.y);isFinite(B)&&(m.copy(d).multiplyScalar(M.y).addScaledVector(u,-_.y).multiplyScalar(B),p.copy(u).multiplyScalar(_.x).addScaledVector(d,-M.x).multiplyScalar(B),o[D].add(m),o[L].add(m),o[N].add(m),l[D].add(p),l[L].add(p),l[N].add(p))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let D=0,L=C.length;D<L;++D){const N=C[D],B=N.start,I=N.count;for(let V=B,G=Math.min(e.count,B+I);V<G;V+=3)y(e.getX(V+0),e.getX(V+1),e.getX(V+2))}const w=new H,A=new H,E=new H,f=new H;function S(D){E.fromBufferAttribute(s,D),f.copy(E);const L=o[D];w.copy(L),w.sub(E.multiplyScalar(E.dot(L))).normalize(),w.lengthSq()===0&&(Math.abs(f.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(f,w).normalize()),A.crossVectors(f,L);const B=A.dot(l[D])<0?-1:1;a.setXYZW(D,w.x,w.y,w.z,B)}for(let D=0,L=n.count;D<L;++D)c[D]&&S(D);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ri(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,g=n.count;u<g;u++)n.setXYZ(u,0,0,0);const s=new H,r=new H,a=new H,o=new H,l=new H,c=new H,h=new H,d=new H;if(e)for(let u=0,g=e.count;u<g;u+=3){const _=e.getX(u+0),M=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,M),a.fromBufferAttribute(t,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,g=t.count;u<g;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Tn.fromBufferAttribute(e,t),Tn.normalize(),e.setXYZ(t,Tn.x,Tn.y,Tn.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h);let g=0,_=0;for(let M=0,m=l.length;M<m;M++){o.isInterleavedBufferAttribute?g=l[M]*o.data.stride+o.offset:g=l[M]*h;for(let p=0;p<h;p++)u[_++]=c[g++]}return new ri(u,h,d)}if(this.index===null)return ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new li,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const u=c[h],g=e(u,n);l.push(g)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const g=c[d];h.push(g.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],d=r[c];for(let u=0,g=d.length;u<g;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const da=new H,md=new H,gd=new Be;class ti{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=da.subVectors(n,t).cross(md.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(da),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||gd.getNormalMatrix(e),s=this.coplanarPoint(da).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let _d=0;class Ds extends Ai{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=Ls(),this.name="",this.type="Material",this.blending=ys,this.side=bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bc,this.blendDst=zc,this.blendEquation=Yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ou,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wr,this.stencilZFail=Wr,this.stencilZPass=Wr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){ze(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new $e().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ti().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ze().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ze().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const zn=new H,fa=new H,Ys=new H,qs=new H;class vd{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=zn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zn.copy(this.origin).addScaledVector(this.direction,t),zn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){fa.copy(e).add(t).multiplyScalar(.5),Ys.copy(t).sub(e).normalize(),qs.copy(this.origin).sub(fa);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ys),o=qs.dot(this.direction),l=-qs.dot(Ys),c=qs.lengthSq(),h=Math.abs(1-a*a);let d,u,g,_;if(h>0)if(d=a*l-o,u=a*o-l,_=r*h,d>=0)if(u>=-_)if(u<=_){const M=1/h;d*=M,u*=M,g=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;else u<=-_?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c):u<=_?(d=0,u=Math.min(Math.max(-r,-l),r),g=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),g=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),g=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(fa).addScaledVector(Ys,u),g}intersectSphere(e,t){if(e.radius<0)return null;zn.subVectors(e.center,this.origin);const n=zn.dot(this.direction),s=zn.dot(zn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,zn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,g=e.z-a.z,_=t.x-a.x,M=t.y-a.y,m=t.z-a.z,p=n.x-a.x,y=n.y-a.y,C=n.z-a.z,w=Math.abs(l),A=Math.abs(c),E=Math.abs(h);let f,S,D,L,N,B,I,V,G,J,z,j;if(w>=A&&w>=E?(D=l,B=d,G=_,j=p,l>=0?(f=c,S=h,L=u,N=g,I=M,V=m,J=y,z=C):(f=h,S=c,L=g,N=u,I=m,V=M,J=C,z=y)):A>=E?(D=c,B=u,G=M,j=y,c>=0?(f=h,S=l,L=g,N=d,I=m,V=_,J=C,z=p):(f=l,S=h,L=d,N=g,I=_,V=m,J=p,z=C)):(D=h,B=g,G=m,j=C,h>=0?(f=l,S=c,L=d,N=u,I=_,V=M,J=p,z=y):(f=c,S=l,L=u,N=d,I=M,V=_,J=y,z=p)),D===0)return null;const X=f/D,ee=S/D,de=1/D,Me=L-X*B,We=N-ee*B,Z=I-X*G,fe=V-ee*G,Se=J-X*j,Ce=z-ee*j,me=Se*fe-Ce*Z,Oe=Me*Ce-We*Se,_t=Z*We-fe*Me;if(s){if(me<0||Oe<0||_t<0)return null}else if((me<0||Oe<0||_t<0)&&(me>0||Oe>0||_t>0))return null;const Pe=me+Oe+_t;if(Pe===0)return null;const Je=de*(me*B+Oe*G+_t*j);return(Pe>0?Je<0:Je>0)?null:this.at(Je/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Si extends Ds{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oi,this.combine=Eo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const zl=new ft,mi=new vd,Ks=new Ps,kl=new H,$s=new H,Zs=new H,Js=new H,Hl=new H,Vl=new H,Gl=new H,Qs=new Ze,js=new Ze,er=new Ze,pa=new gt,tr=new gt,Wl=new H,nr=new H;class kt extends Kt{constructor(e=new li,t=new Si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){tr.setScalar(0);for(let c=0,h=a.length;c<h;c++){const d=l[c];d!==0&&(pa.fromBufferAttribute(a[c],t),o?tr.addScaledVector(pa,d):tr.addScaledVector(pa.sub(n),d))}n.add(tr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ks.copy(n.boundingSphere),Ks.applyMatrix4(r),mi.copy(e.ray).recast(e.near),!(Ks.containsPoint(mi.origin)===!1&&(mi.intersectSphere(Ks,kl)===null||mi.origin.distanceToSquared(kl)>(e.far-e.near)**2))&&(zl.copy(r).invert(),mi.copy(e.ray).applyMatrix4(zl),!(n.boundingBox!==null&&mi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,mi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,g=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,M=u.length;_<M;_++){const m=u[_],p=a[m.materialIndex],y=Math.max(m.start,g.start),C=Math.min(o.count,Math.min(m.start+m.count,g.start+g.count));for(let w=y,A=C;w<A;w+=3){const E=o.getX(w),f=o.getX(w+1),S=o.getX(w+2);s=ir(this,p,e,n,c,h,d,E,f,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,g.start),M=Math.min(o.count,g.start+g.count);for(let m=_,p=M;m<p;m+=3){const y=o.getX(m),C=o.getX(m+1),w=o.getX(m+2);s=ir(this,a,e,n,c,h,d,y,C,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,M=u.length;_<M;_++){const m=u[_],p=a[m.materialIndex],y=Math.max(m.start,g.start),C=Math.min(l.count,Math.min(m.start+m.count,g.start+g.count));for(let w=y,A=C;w<A;w+=3){const E=w,f=w+1,S=w+2;s=ir(this,p,e,n,c,h,d,E,f,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,g.start),M=Math.min(l.count,g.start+g.count);for(let m=_,p=M;m<p;m+=3){const y=m,C=m+1,w=m+2;s=ir(this,a,e,n,c,h,d,y,C,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function xd(i,e,t,n,s,r,a,o){let l;if(e.side===Qt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===bi,o),l===null)return null;nr.copy(o),nr.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(nr);return c<t.near||c>t.far?null:{distance:c,point:nr.clone(),object:i}}function ir(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,$s),i.getVertexAttribute("position",l,Zs),i.getVertexAttribute("position",c,Js);const h=xd(i,e,t,n,$s,Zs,Js,Wl);if(h){const d=new H;si.getBarycoord(Wl,$s,Zs,Js,d),s&&(i.getVertexAttribute("uv",o,Qs),i.getVertexAttribute("uv",l,js),i.getVertexAttribute("uv",c,er),h.uv=new Ze().addScaledVector(Qs,d.x).addScaledVector(js,d.y).addScaledVector(er,d.z)),r&&(i.getVertexAttribute("uv1",o,Qs),i.getVertexAttribute("uv1",l,js),i.getVertexAttribute("uv1",c,er),h.uv1=new Ze().addScaledVector(Qs,d.x).addScaledVector(js,d.y).addScaledVector(er,d.z)),a&&(i.getVertexAttribute("normal",o,Hl),i.getVertexAttribute("normal",l,Vl),i.getVertexAttribute("normal",c,Gl),h.normal=new H().addScaledVector(Hl,d.x).addScaledVector(Vl,d.y).addScaledVector(Gl,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new H,materialIndex:0};si.getNormal($s,Zs,Js,u.normal),h.face=u,h.barycoord=d}return h}class ch extends Ht{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Mt,h=Mt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Xl extends ri{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Hi=new ft,Yl=new ft,sr=[],ql=new Ri,Md=new ft,ds=new kt,fs=new Ps;class go extends kt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Xl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Md)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ri),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Hi),ql.copy(e.boundingBox).applyMatrix4(Hi),this.boundingBox.union(ql)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ps),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Hi),fs.copy(e.boundingSphere).applyMatrix4(Hi),this.boundingSphere.union(fs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(ds.geometry=this.geometry,ds.material=this.material,ds.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fs.copy(this.boundingSphere),fs.applyMatrix4(n),e.ray.intersectsSphere(fs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Hi),Yl.multiplyMatrices(n,Hi),ds.matrixWorld=Yl,ds.raycast(e,sr);for(let a=0,o=sr.length;a<o;a++){const l=sr[a];l.instanceId=r,l.object=this,t.push(l)}sr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Xl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ch(new Float32Array(s*this.count),s,this.count,Ro,dn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const gi=new Ps,Sd=new Ze(.5,.5),rr=new H;class Cs{constructor(e=new ti,t=new ti,n=new ti,s=new ti,r=new ti,a=new ti){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=En,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],g=r[7],_=r[8],M=r[9],m=r[10],p=r[11],y=r[12],C=r[13],w=r[14],A=r[15];if(s[0].setComponents(c-a,g-h,p-_,A-y).normalize(),s[1].setComponents(c+a,g+h,p+_,A+y).normalize(),s[2].setComponents(c+o,g+d,p+M,A+C).normalize(),s[3].setComponents(c-o,g-d,p-M,A-C).normalize(),n)s[4].setComponents(l,u,m,w).normalize(),s[5].setComponents(c-l,g-u,p-m,A-w).normalize();else if(s[4].setComponents(c-l,g-u,p-m,A-w).normalize(),t===En)s[5].setComponents(c+l,g+u,p+m,A+w).normalize();else if(t===Rs)s[5].setComponents(l,u,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(e){gi.center.set(0,0,0);const t=Sd.distanceTo(e.center);return gi.radius=.7071067811865476+t,gi.applyMatrix4(e.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(rr.x=s.normal.x>0?e.max.x:e.min.x,rr.y=s.normal.y>0?e.max.y:e.min.y,rr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(rr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Kl=new ft;class Uo{constructor(){this.coordinateSystem=En,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Kl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Cs),n[s].setFromProjectionMatrix(Kl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Cs),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Uo().copy(this)}}class hh extends Ht{constructor(e=[],t=ai,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class yd extends Ht{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ts extends Ht{constructor(e,t,n=In,s,r,a,o=Mt,l=Mt,c,h=qn,d=1){if(h!==qn&&h!==Hn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Io(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class uh extends ts{constructor(e,t=In,n=ai,s,r,a=Mt,o=Mt,l,c=qn){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class dh extends Ht{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ci extends li{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let u=0,g=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new mn(c,3)),this.setAttribute("normal",new mn(h,3)),this.setAttribute("uv",new mn(d,2));function _(M,m,p,y,C,w,A,E,f,S,D){const L=w/f,N=A/S,B=w/2,I=A/2,V=E/2,G=f+1,J=S+1;let z=0,j=0;const X=new H;for(let ee=0;ee<J;ee++){const de=ee*N-I;for(let Me=0;Me<G;Me++){const We=Me*L-B;X[M]=We*y,X[m]=de*C,X[p]=V,c.push(X.x,X.y,X.z),X[M]=0,X[m]=0,X[p]=E>0?1:-1,h.push(X.x,X.y,X.z),d.push(Me/f),d.push(1-ee/S),z+=1}}for(let ee=0;ee<S;ee++)for(let de=0;de<f;de++){const Me=u+de+G*ee,We=u+de+G*(ee+1),Z=u+(de+1)+G*(ee+1),fe=u+(de+1)+G*ee;l.push(Me,We,fe),l.push(We,Z,fe),j+=6}o.addGroup(g,j,D),g+=j,u+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ci(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Fo extends li{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],u=[],g=[];let _=0;const M=[],m=n/2;let p=0;y(),a===!1&&(e>0&&C(!0),t>0&&C(!1)),this.setIndex(h),this.setAttribute("position",new mn(d,3)),this.setAttribute("normal",new mn(u,3)),this.setAttribute("uv",new mn(g,2));function y(){const w=new H,A=new H;let E=0;const f=(t-e)/n;for(let S=0;S<=r;S++){const D=[],L=S/r,N=L*(t-e)+e;for(let B=0;B<=s;B++){const I=B/s,V=I*l+o,G=Math.sin(V),J=Math.cos(V);A.x=N*G,A.y=-L*n+m,A.z=N*J,d.push(A.x,A.y,A.z),w.set(G,f,J).normalize(),u.push(w.x,w.y,w.z),g.push(I,1-L),D.push(_++)}M.push(D)}for(let S=0;S<s;S++)for(let D=0;D<r;D++){const L=M[D][S],N=M[D+1][S],B=M[D+1][S+1],I=M[D][S+1];(e>0||D!==0)&&(h.push(L,N,I),E+=3),(t>0||D!==r-1)&&(h.push(N,B,I),E+=3)}c.addGroup(p,E,0),p+=E}function C(w){const A=_,E=new Ze,f=new H;let S=0;const D=w===!0?e:t,L=w===!0?1:-1;for(let B=1;B<=s;B++)d.push(0,m*L,0),u.push(0,L,0),g.push(.5,.5),_++;const N=_;for(let B=0;B<=s;B++){const V=B/s*l+o,G=Math.cos(V),J=Math.sin(V);f.x=D*J,f.y=m*L,f.z=D*G,d.push(f.x,f.y,f.z),u.push(0,L,0),E.x=G*.5+.5,E.y=J*.5*L+.5,g.push(E.x,E.y),_++}for(let B=0;B<s;B++){const I=A+B,V=N+B;w===!0?h.push(V,V+1,I):h.push(V+1,V,I),S+=3}c.addGroup(p,S,w===!0?1:2),p+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fo(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Is extends li{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,g=[],_=[],M=[],m=[];for(let p=0;p<h;p++){const y=p*u-a;for(let C=0;C<c;C++){const w=C*d-r;_.push(w,-y,0),M.push(0,0,1),m.push(C/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){const C=y+c*p,w=y+c*(p+1),A=y+1+c*(p+1),E=y+1+c*p;g.push(C,w,E),g.push(w,A,E)}this.setIndex(g),this.setAttribute("position",new mn(_,3)),this.setAttribute("normal",new mn(M,3)),this.setAttribute("uv",new mn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Is(e.width,e.height,e.widthSegments,e.heightSegments)}}function ns(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if($l(s))s.isRenderTargetTexture?(ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if($l(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Xt(i){const e={};for(let t=0;t<i.length;t++){const n=ns(i[t]);for(const s in n)e[s]=n[s]}return e}function $l(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function bd(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function fh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}const Ed={clone:ns,merge:Xt};var wd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Td=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ti extends Ds{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wd,this.fragmentShader=Td,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ns(e.uniforms),this.uniformsGroups=bd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new $e().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"v3":this.uniforms[n].value=new H().fromArray(s.value);break;case"v4":this.uniforms[n].value=new gt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Be().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ft().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Ad extends Ti{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class xr extends Ds{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=fo,this.normalScale=new Ze(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oi,this.combine=Eo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Rd extends Ds{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Cd extends Ds{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class ph extends Kt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Ld extends ph{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const ma=new ft,Zl=new H,Jl=new H;class Pd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ze(512,512),this.mapType=rn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cs,this._frameExtents=new Ze(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Zl.setFromMatrixPosition(e.matrixWorld),t.position.copy(Zl),Jl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Jl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){ma.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ma,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Rs||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ma)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ar=new H,or=new ss,An=new H;class mh extends Kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=En,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ar,or,An),An.x===1&&An.y===1&&An.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ar,or,An.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ar,or,An),An.x===1&&An.y===1&&An.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ar,or,An.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const jn=new H,Ql=new Ze,jl=new Ze;class bn extends mh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=po*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Xr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return po*2*Math.atan(Math.tan(Xr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(jn.x,jn.y).multiplyScalar(-e/jn.z),jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(jn.x,jn.y).multiplyScalar(-e/jn.z)}getViewSize(e,t){return this.getViewBounds(e,Ql,jl),t.subVectors(jl,Ql)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Xr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class gh extends mh{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Dd extends Pd{constructor(){super(new gh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Id extends ph{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Kt.DEFAULT_UP),this.updateMatrix(),this.target=new Kt,this.shadow=new Dd}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Vi=-90,Gi=1;class Oo extends Kt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new bn(Vi,Gi,e,t);s.layers=this.layers,this.add(s);const r=new bn(Vi,Gi,e,t);r.layers=this.layers,this.add(r);const a=new bn(Vi,Gi,e,t);a.layers=this.layers,this.add(a);const o=new bn(Vi,Gi,e,t);o.layers=this.layers,this.add(o);const l=new bn(Vi,Gi,e,t);l.layers=this.layers,this.add(l);const c=new bn(Vi,Gi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===En)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Rs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=M,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,g),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Nd extends bn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function ec(i,e,t,n){const s=Ud(n);switch(t){case Qc:return i*e;case Ro:return i*e/s.components*s.byteLength;case Co:return i*e/s.components*s.byteLength;case wi:return i*e*2/s.components*s.byteLength;case Lo:return i*e*2/s.components*s.byteLength;case jc:return i*e*3/s.components*s.byteLength;case Pn:return i*e*4/s.components*s.byteLength;case Po:return i*e*4/s.components*s.byteLength;case mr:case gr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _r:case vr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oa:case za:return Math.max(i,16)*Math.max(e,8)/4;case Fa:case Ba:return Math.max(i,8)*Math.max(e,8)/2;case ka:case Ha:case Ga:case Wa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Va:case Er:case Xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ka:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case $a:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Za:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ja:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Qa:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ja:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case eo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case to:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case no:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case io:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case so:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ro:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ao:case oo:case lo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case co:case ho:return Math.ceil(i/4)*Math.ceil(e/4)*8;case wr:case uo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ud(i){switch(i){case rn:case Kc:return{byteLength:1,components:1};case As:case $c:case Nn:return{byteLength:2,components:1};case To:case Ao:return{byteLength:2,components:4};case In:case wo:case dn:return{byteLength:4,components:1};case Zc:case Jc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:bo}}));typeof window<"u"&&(window.__THREE__?ze("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=bo);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function _h(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Fd(i){const e=new WeakMap;function t(l,c){const h=l.array,d=l.usage,u=h.byteLength,g=i.createBuffer();i.bindBuffer(c,g),i.bufferData(c,h,d),l.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=i.HALF_FLOAT;else if(h instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){const d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let g=0;for(let _=1;_<u.length;_++){const M=u[g],m=u[_];m.start<=M.start+M.count+1?M.count=Math.max(M.count,m.start+m.count-M.start):(++g,u[g]=m)}u.length=g+1;for(let _=0,M=u.length;_<M;_++){const m=u[_];i.bufferSubData(h,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Od=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bd=`#ifdef USE_ALPHAHASH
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
#endif`,zd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,kd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gd=`#ifdef USE_AOMAP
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
#endif`,Wd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xd=`#ifdef USE_BATCHING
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
#endif`,Yd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$d=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Zd=`#ifdef USE_IRIDESCENCE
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
#endif`,Jd=`#ifdef USE_BUMPMAP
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
#endif`,Qd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ef=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,sf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,rf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,af=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,of=`#define PI 3.141592653589793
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
} // validated`,lf=`vec3 transformedNormal = objectNormal;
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
#endif`,cf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,hf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,uf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,df=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ff="gl_FragColor = linearToOutputTexel( gl_FragColor );",pf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,mf=`#ifdef USE_ENVMAP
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
#endif`,gf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,_f=`#ifdef USE_ENVMAP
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
#endif`,vf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xf=`#ifdef USE_ENVMAP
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
#endif`,Mf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,bf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ef=`#ifdef USE_GRADIENTMAP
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
}`,wf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Af=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Rf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Cf=`#ifdef USE_ANISOTROPY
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
#endif`,Lf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Df=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,If=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Nf=`PhysicalMaterial material;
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
#endif`,Uf=`uniform sampler2D dfgLUT;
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
}`,Ff=`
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
#endif`,Of=`#if defined( RE_IndirectDiffuse )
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
#endif`,Bf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zf=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,kf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Wf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Yf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,qf=`#if defined( USE_POINTS_UV )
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
#endif`,Kf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$f=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jf=`#if defined( USE_MORPHCOLORS )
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
#endif`,Qf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jf=`#ifdef USE_MORPHTARGETS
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
#endif`,ep=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,tp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,np=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ip=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ap=`#ifdef USE_NORMALMAP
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
#endif`,op=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,up=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,dp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,fp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,pp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_p=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,vp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,yp=`float getShadowMask() {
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
}`,bp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ep=`#ifdef USE_SKINNING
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
#endif`,wp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Tp=`#ifdef USE_SKINNING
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
#endif`,Ap=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Lp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pp=`#ifdef USE_TRANSMISSION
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
#endif`,Dp=`#ifdef USE_TRANSMISSION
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
#endif`,Ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Np=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Fp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Op=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Bp=`uniform sampler2D t2D;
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
}`,zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kp=`uniform float backgroundBlurriness;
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
}`,Hp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gp=`#include <common>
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
}`,Wp=`#if DEPTH_PACKING == 3200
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
}`,Xp=`#define DISTANCE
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
}`,Yp=`#define DISTANCE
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
}`,qp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$p=`uniform float scale;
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
}`,Zp=`uniform vec3 diffuse;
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
}`,Jp=`#include <common>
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
}`,Qp=`uniform vec3 diffuse;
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
}`,jp=`#define LAMBERT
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
}`,em=`#define LAMBERT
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
}`,tm=`#define MATCAP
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
}`,nm=`#define MATCAP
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
}`,im=`#define NORMAL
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
}`,sm=`#define NORMAL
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
}`,rm=`#define PHONG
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
}`,am=`#define PHONG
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
}`,om=`#define STANDARD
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
}`,lm=`#define STANDARD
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
}`,cm=`#define TOON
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
}`,hm=`#define TOON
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
}`,um=`uniform float size;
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
}`,dm=`uniform vec3 diffuse;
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
}`,fm=`#include <common>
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
}`,pm=`uniform vec3 color;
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
}`,mm=`uniform float rotation;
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
}`,gm=`uniform vec3 diffuse;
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
}`,Ye={alphahash_fragment:Od,alphahash_pars_fragment:Bd,alphamap_fragment:zd,alphamap_pars_fragment:kd,alphatest_fragment:Hd,alphatest_pars_fragment:Vd,aomap_fragment:Gd,aomap_pars_fragment:Wd,batching_pars_vertex:Xd,batching_vertex:Yd,begin_vertex:qd,beginnormal_vertex:Kd,bsdfs:$d,iridescence_fragment:Zd,bumpmap_pars_fragment:Jd,clipping_planes_fragment:Qd,clipping_planes_pars_fragment:jd,clipping_planes_pars_vertex:ef,clipping_planes_vertex:tf,color_fragment:nf,color_pars_fragment:sf,color_pars_vertex:rf,color_vertex:af,common:of,defaultnormal_vertex:lf,displacementmap_pars_vertex:cf,displacementmap_vertex:hf,emissivemap_fragment:uf,emissivemap_pars_fragment:df,colorspace_fragment:ff,colorspace_pars_fragment:pf,envmap_fragment:mf,envmap_common_pars_fragment:gf,envmap_pars_fragment:_f,envmap_pars_vertex:vf,envmap_physical_pars_fragment:Cf,envmap_vertex:xf,fog_vertex:Mf,fog_pars_vertex:Sf,fog_fragment:yf,fog_pars_fragment:bf,gradientmap_pars_fragment:Ef,lightmap_pars_fragment:wf,lights_lambert_fragment:Tf,lights_lambert_pars_fragment:Af,lights_pars_begin:Rf,lights_toon_fragment:Lf,lights_toon_pars_fragment:Pf,lights_phong_fragment:Df,lights_phong_pars_fragment:If,lights_physical_fragment:Nf,lights_physical_pars_fragment:Uf,lights_fragment_begin:Ff,lights_fragment_maps:Of,lights_fragment_end:Bf,lightprobes_pars_fragment:zf,logdepthbuf_fragment:kf,logdepthbuf_pars_fragment:Hf,logdepthbuf_pars_vertex:Vf,logdepthbuf_vertex:Gf,map_fragment:Wf,map_pars_fragment:Xf,map_particle_fragment:Yf,map_particle_pars_fragment:qf,metalnessmap_fragment:Kf,metalnessmap_pars_fragment:$f,morphinstance_vertex:Zf,morphcolor_vertex:Jf,morphnormal_vertex:Qf,morphtarget_pars_vertex:jf,morphtarget_vertex:ep,normal_fragment_begin:tp,normal_fragment_maps:np,normal_pars_fragment:ip,normal_pars_vertex:sp,normal_vertex:rp,normalmap_pars_fragment:ap,clearcoat_normal_fragment_begin:op,clearcoat_normal_fragment_maps:lp,clearcoat_pars_fragment:cp,iridescence_pars_fragment:hp,opaque_fragment:up,packing:dp,premultiplied_alpha_fragment:fp,project_vertex:pp,dithering_fragment:mp,dithering_pars_fragment:gp,roughnessmap_fragment:_p,roughnessmap_pars_fragment:vp,shadowmap_pars_fragment:xp,shadowmap_pars_vertex:Mp,shadowmap_vertex:Sp,shadowmask_pars_fragment:yp,skinbase_vertex:bp,skinning_pars_vertex:Ep,skinning_vertex:wp,skinnormal_vertex:Tp,specularmap_fragment:Ap,specularmap_pars_fragment:Rp,tonemapping_fragment:Cp,tonemapping_pars_fragment:Lp,transmission_fragment:Pp,transmission_pars_fragment:Dp,uv_pars_fragment:Ip,uv_pars_vertex:Np,uv_vertex:Up,worldpos_vertex:Fp,background_vert:Op,background_frag:Bp,backgroundCube_vert:zp,backgroundCube_frag:kp,cube_vert:Hp,cube_frag:Vp,depth_vert:Gp,depth_frag:Wp,distance_vert:Xp,distance_frag:Yp,equirect_vert:qp,equirect_frag:Kp,linedashed_vert:$p,linedashed_frag:Zp,meshbasic_vert:Jp,meshbasic_frag:Qp,meshlambert_vert:jp,meshlambert_frag:em,meshmatcap_vert:tm,meshmatcap_frag:nm,meshnormal_vert:im,meshnormal_frag:sm,meshphong_vert:rm,meshphong_frag:am,meshphysical_vert:om,meshphysical_frag:lm,meshtoon_vert:cm,meshtoon_frag:hm,points_vert:um,points_frag:dm,shadow_vert:fm,shadow_frag:pm,sprite_vert:mm,sprite_frag:gm};class Bo extends Dn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new hh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ci(5,5,5),r=new Ti({name:"CubemapFromEquirect",uniforms:ns(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qt,blending:Zi});r.uniforms.tEquirect.value=t;const a=new kt(s,r),o=t.minFilter;return t.minFilter===ji&&(t.minFilter=qt),new Oo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class vh{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Oo(1,10,null),this._boxMesh=new kt(new Ci(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===ai||e.mapping===Ei?(this._cubemapMaterial===null&&(this._cubemapMaterial=nc(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=tc(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=nc(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tc(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Cr(i,e,t){return new Bo(i,{minFilter:ji,generateMipmaps:e,type:Nn,colorSpace:Tr,depthBuffer:t})}function rs(i,e,t){return new Ti({name:i,uniforms:e,vertexShader:Ye.cube_vert,fragmentShader:t,side:Qt,blending:Zi,depthTest:!1,depthWrite:!1})}function tc(i){return rs(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function nc(i){return rs(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const _m=256,ic=256,vm=512;class xm{constructor(e){this._cubeMapGenerator=new vh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(mo(6/r),16),_m),o=Math.min(2*a,ic),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Cr(a,!1,!1),n.texture.minFilter=qt);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Mm());const u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===ai||e.mapping===Ei?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(mo(s),ic),vm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Cr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function Mm(){return rs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const ve={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Ln={basic:{uniforms:Xt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:Xt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new $e(0)},envMapIntensity:{value:1}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:Xt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:Xt([ve.common,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.roughnessmap,ve.metalnessmap,ve.fog,ve.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:Xt([ve.common,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.gradientmap,ve.fog,ve.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:Xt([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:Xt([ve.points,ve.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:Xt([ve.common,ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:Xt([ve.common,ve.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:Xt([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:Xt([ve.sprite,ve.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distance:{uniforms:Xt([ve.common,ve.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distance_vert,fragmentShader:Ye.distance_frag},shadow:{uniforms:Xt([ve.lights,ve.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};Ln.physical={uniforms:Xt([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const lr={r:0,b:0,g:0},Sm=new ft,xh=new Be;xh.set(-1,0,0,0,1,0,0,0,1);function ym(i,e,t,n,s,r){const a=new $e(0);let o=s===!0?0:1,l,c,h=null,d=0,u=null,g=new WeakMap,_=null;function M(A){let E=A.isScene===!0?A.background:null;if(E&&E.isTexture){const f=E.mapping;(f===ai||f===Ei||f===fr||f===pr)&&A.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=m(A):E=e.get(E)}return E}function m(A){const E=A.background;let f=g.get(A);f===void 0&&(f={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){f.texture.removeEventListener("dispose",f.onTextureDispose),f.texture=null,f.renderTarget.dispose(),f.renderTarget=null}},g.set(A,f));const S=A.backgroundBlurriness;if(f.texture!==E||f.version!==E.pmremVersion||f.blurriness!==S){const D=E.image;if(!(D&&(E.isCubeTexture===!0?D.length===6&&D.includes(void 0)===!1:D.height>0)))return null;_===null&&(_=new xm(i)),f.renderTarget=_.fromTexture(E,S,f.renderTarget),f.texture!==E&&(f.texture!==null&&f.texture.removeEventListener("dispose",f.onTextureDispose),E.addEventListener("dispose",f.onTextureDispose),f.texture=E),f.version=E.pmremVersion,f.blurriness=S}return f.renderTarget.texture}function p(A){let E=!1;const f=M(A);f===null?C(a,o):f&&f.isColor&&(C(f,1),E=!0);const S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(A,E){const f=M(E);f&&f.isCubeTexture?(c===void 0&&(c=new kt(new Ci(1,1,1),new Ti({name:"BackgroundCubeMaterial",uniforms:ns(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,D,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=f,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Sm.makeRotationFromEuler(E.backgroundRotation)).transpose(),f.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(xh),c.material.toneMapped=et.getTransfer(f.colorSpace)!==ot,(h!==f||d!==f.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=f,d=f.version,u=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):f&&f.isTexture&&(l===void 0&&(l=new kt(new Is(2,2),new Ti({name:"BackgroundMaterial",uniforms:ns(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=f,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=et.getTransfer(f.colorSpace)!==ot,f.matrixAutoUpdate===!0&&f.updateMatrix(),l.material.uniforms.uvTransform.value.copy(f.matrix),(h!==f||d!==f.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=f,d=f.version,u=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function C(A,E){A.getRGB(lr,fh(i)),t.buffers.color.setClear(lr.r,lr.g,lr.b,E,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),g=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(A,E=1){a.set(A),o=E,C(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,C(a,o)},render:p,addToRenderList:y,dispose:w}}function bm(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function o(N,B,I,V,G){let J=!1;const z=d(N,V,I,B);r!==z&&(r=z,c(r.object)),J=g(N,V,I,G),J&&_(N,V,I,G),G!==null&&e.update(G,i.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,w(N,B,I,V),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return i.createVertexArray()}function c(N){return i.bindVertexArray(N)}function h(N){return i.deleteVertexArray(N)}function d(N,B,I,V){const G=V.wireframe===!0;let J=n[B.id];J===void 0&&(J={},n[B.id]=J);const z=N.isInstancedMesh===!0?N.id:0;let j=J[z];j===void 0&&(j={},J[z]=j);let X=j[I.id];X===void 0&&(X={},j[I.id]=X);let ee=X[G];return ee===void 0&&(ee=u(l()),X[G]=ee),ee}function u(N){const B=[],I=[],V=[];for(let G=0;G<t;G++)B[G]=0,I[G]=0,V[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:I,attributeDivisors:V,object:N,attributes:{},index:null}}function g(N,B,I,V){const G=r.attributes,J=B.attributes;let z=0;const j=I.getAttributes();for(const X in j)if(j[X].location>=0){const de=G[X];let Me=J[X];if(Me===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(Me=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(Me=N.instanceColor)),de===void 0||de.attribute!==Me||Me&&de.data!==Me.data)return!0;z++}return r.attributesNum!==z||r.index!==V}function _(N,B,I,V){const G={},J=B.attributes;let z=0;const j=I.getAttributes();for(const X in j)if(j[X].location>=0){let de=J[X];de===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(de=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(de=N.instanceColor));const Me={};Me.attribute=de,de&&de.data&&(Me.data=de.data),G[X]=Me,z++}r.attributes=G,r.attributesNum=z,r.index=V}function M(){const N=r.newAttributes;for(let B=0,I=N.length;B<I;B++)N[B]=0}function m(N){p(N,0)}function p(N,B){const I=r.newAttributes,V=r.enabledAttributes,G=r.attributeDivisors;I[N]=1,V[N]===0&&(i.enableVertexAttribArray(N),V[N]=1),G[N]!==B&&(i.vertexAttribDivisor(N,B),G[N]=B)}function y(){const N=r.newAttributes,B=r.enabledAttributes;for(let I=0,V=B.length;I<V;I++)B[I]!==N[I]&&(i.disableVertexAttribArray(I),B[I]=0)}function C(N,B,I,V,G,J,z){z===!0?i.vertexAttribIPointer(N,B,I,G,J):i.vertexAttribPointer(N,B,I,V,G,J)}function w(N,B,I,V){M();const G=V.attributes,J=I.getAttributes(),z=B.defaultAttributeValues;for(const j in J){const X=J[j];if(X.location>=0){let ee=G[j];if(ee===void 0&&(j==="instanceMatrix"&&N.instanceMatrix&&(ee=N.instanceMatrix),j==="instanceColor"&&N.instanceColor&&(ee=N.instanceColor)),ee!==void 0){const de=ee.normalized,Me=ee.itemSize,We=e.get(ee);if(We===void 0)continue;const Z=We.buffer,fe=We.type,Se=We.bytesPerElement,Ce=fe===i.INT||fe===i.UNSIGNED_INT||ee.gpuType===wo;if(ee.isInterleavedBufferAttribute){const me=ee.data,Oe=me.isInterleavedBuffer===!0?me.stride:me.itemSize,_t=ee.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let Pe=0;Pe<X.locationSize;Pe++)p(X.location+Pe,me.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Pe=0;Pe<X.locationSize;Pe++)m(X.location+Pe);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Pe=0;Pe<X.locationSize;Pe++)C(X.location+Pe,Me/X.locationSize,fe,de,Oe*Se,(_t+Me/X.locationSize*Pe)*Se,Ce)}else{if(ee.isInstancedBufferAttribute){for(let me=0;me<X.locationSize;me++)p(X.location+me,ee.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let me=0;me<X.locationSize;me++)m(X.location+me);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let me=0;me<X.locationSize;me++)C(X.location+me,Me/X.locationSize,fe,de,Me*Se,Me/X.locationSize*me*Se,Ce)}}else if(z!==void 0){const de=z[j];if(de!==void 0)switch(de.length){case 2:i.vertexAttrib2fv(X.location,de);break;case 3:i.vertexAttrib3fv(X.location,de);break;case 4:i.vertexAttrib4fv(X.location,de);break;default:i.vertexAttrib1fv(X.location,de)}}}}y()}function A(){D();for(const N in n){const B=n[N];for(const I in B){const V=B[I];for(const G in V){const J=V[G];for(const z in J)h(J[z].object),delete J[z];delete V[G]}}delete n[N]}}function E(N){if(n[N.id]===void 0)return;const B=n[N.id];for(const I in B){const V=B[I];for(const G in V){const J=V[G];for(const z in J)h(J[z].object),delete J[z];delete V[G]}}delete n[N.id]}function f(N){for(const B in n){const I=n[B];for(const V in I){const G=I[V];if(G[N.id]===void 0)continue;const J=G[N.id];for(const z in J)h(J[z].object),delete J[z];delete G[N.id]}}}function S(N){for(const B in n){const I=n[B],V=N.isInstancedMesh===!0?N.id:0,G=I[V];if(G!==void 0){for(const J in G){const z=G[J];for(const j in z)h(z[j].object),delete z[j];delete G[J]}delete I[V],Object.keys(I).length===0&&delete n[B]}}}function D(){L(),a=!0,r!==s&&(r=s,c(r.object))}function L(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:L,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfObject:S,releaseStatesOfProgram:f,initAttributes:M,enableAttribute:m,disableUnusedAttributes:y}}function Em(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let g=0;g<h;g++)u+=c[g];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function wm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const f=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(f){return!(f!==Pn&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(f){const S=f===Nn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(f!==rn&&f!==dn&&!S&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(f){if(f==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";f="mediump"}return f==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(ze("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),C=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:g,maxVertexTextures:_,maxTextureSize:M,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:C,maxFragmentUniforms:w,maxSamples:A,samples:E}}function Tm(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new ti,o=new Be,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const g=d.length!==0||u||n!==0||s;return s=u,n=d.length,g},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,g){const _=d.clippingPlanes,M=d.clipIntersection,m=d.clipShadows,p=i.get(d);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{const y=r?0:n,C=y*4;let w=p.clippingState||null;l.value=w,w=h(_,u,C,g);for(let A=0;A!==C;++A)w[A]=t[A];p.clippingState=w,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,g,_){const M=d!==null?d.length:0;let m=null;if(M!==0){if(m=l.value,_!==!0||m===null){const p=g+M*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let C=0,w=g;C!==M;++C,w+=4)a.copy(d[C]).applyMatrix4(y,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,m}}const sc=256,Am=3,Rm=20,Mh=256,Sh=16,Cm=3,Lm=new H,Pm=new $e;class Lr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new vh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Lm}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,u=l.autoClearColor,g=l.autoClearDepth,_=l.autoClearStencil,M=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(e.background=l.getClearColor(Pm));const m=new Oo(n,s,h);return m.position.copy(o),m.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=g,l.autoClearStencil=_,e.background=M,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(sc,mo(e))}_fromTexture(e,t){e.mapping===ai||e.mapping===Ei?this._setSize(e.image.length===0?sc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Cr(e,!1,!1),n=Math.log2(e)-Am;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Cr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Dm(),this._integrationMaterial=Im());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Sh);for(let a=0;a<=n;a++){const o=Lr.lodToRoughness(a,n);if(a>n-Cm)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Mh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Nm());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function Dm(){return rs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Mh}u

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
	`)}function Im(){return rs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Sh}},`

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
	`)}function Nm(){return rs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Rm}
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
	`)}function Um(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,g=!1){return u==null?null:g?a(u):r(u)}function r(u){if(u&&u.isTexture){const g=u.mapping;if(g===fr||g===pr)if(e.has(u)){const _=e.get(u).texture;return o(_,u.mapping)}else{const _=u.image;if(_&&_.height>0){const M=new Bo(_.height);return M.fromEquirectangularTexture(i,u),e.set(u,M),u.addEventListener("dispose",c),o(M.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const g=u.mapping,_=g===fr||g===pr,M=g===ai||g===Ei;if(_||M){let m=t.get(u);const p=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==p)return n===null&&(n=new Lr(i)),m=_?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{const y=u.image;return _&&y&&y.height>0||M&&y&&l(y)?(n===null&&(n=new Lr(i)),m=_?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,g){return g===fr?u.mapping=ai:g===pr&&(u.mapping=Ei),u}function l(u){let g=0;const _=6;for(let M=0;M<_;M++)u[M]!==void 0&&g++;return g===_}function c(u){const g=u.target;g.removeEventListener("dispose",c);const _=e.get(g);_!==void 0&&(e.delete(g),_.dispose())}function h(u){const g=u.target;g.removeEventListener("dispose",h);const _=t.get(g);_!==void 0&&(t.delete(g),_.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function Fm(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Gn("WebGLRenderer: "+n+" extension not supported."),s}}}function Om(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(const m in _.attributes)e.remove(_.attributes[m]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);const M=r.get(_);M&&(e.remove(M),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,M){return s[M.id]!==void 0||(M.addEventListener("dispose",o),s[M.id]=new WeakRef(M),a.register(M,M.id,M),t.memory.geometries++),M}function h(_){const M=_.attributes;for(const m in M)e.update(M[m],i.ARRAY_BUFFER)}function d(_){const M=_.index,m=_.attributes.position;let p=0;if(m===void 0)return;const y=M!==null?M.count:m.count-1,C=m.count>=65535?lh:oh,w=new C(Math.ceil(y/3)*6,1),A=w.array;if(M!==null){const f=M.array;p=M.version;for(let S=0,D=0;S<y;S+=3){const L=f[S+0],N=f[S+1],B=f[S+2];A[D++]=L,A[D++]=N,A[D++]=N,A[D++]=B,A[D++]=B,A[D++]=L}}else{p=m.version;for(let f=0,S=0;f<y;f+=3){const D=f+0,L=f+1,N=f+2;A[S++]=D,A[S++]=L,A[S++]=L,A[S++]=N,A[S++]=N,A[S++]=D}}w.version=p;const E=r.get(_);E&&e.remove(E),r.set(_,w)}function u(_){const M=r.get(_);if(M){const m=_.index;m!==null&&M.version<m.version&&d(_)}else d(_);return r.get(_)}function g(){for(const _ in s){const M=s[_].deref();M!==void 0&&l(M)}}return{get:c,update:h,getWireframeAttribute:u,dispose:g}}function Bm(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),t.update(u,n,1)}function c(d,u,g){g!==0&&(i.drawElementsInstanced(n,u,r,d*a,g),t.update(u,n,g))}function h(d,u,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,g);let M=0;for(let m=0;m<g;m++)M+=u[m];t.update(M,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function zm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:rt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function km(i,e,t){const n=new WeakMap,s=new gt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let L=function(){S.dispose(),n.delete(o),o.removeEventListener("dispose",L)};var g=L;u!==void 0&&u.texture.dispose();const _=o.morphAttributes.position!==void 0,M=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],C=o.morphAttributes.color||[];let w=0;_===!0&&(w=1),M===!0&&(w=2),m===!0&&(w=3);let A=o.attributes.position.count*w,E=1;A>e.maxTextureSize&&(E=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);const f=new Float32Array(A*E*4*d),S=new sh(f,A,E,d);S.type=dn,S.needsUpdate=!0;const D=w*4;for(let N=0;N<d;N++){const B=p[N],I=y[N],V=C[N],G=A*E*4*N;for(let J=0;J<B.count;J++){const z=J*D;_===!0&&(s.fromBufferAttribute(B,J),f[G+z+0]=s.x,f[G+z+1]=s.y,f[G+z+2]=s.z,f[G+z+3]=0),M===!0&&(s.fromBufferAttribute(I,J),f[G+z+4]=s.x,f[G+z+5]=s.y,f[G+z+6]=s.z,f[G+z+7]=0),m===!0&&(s.fromBufferAttribute(V,J),f[G+z+8]=s.x,f[G+z+9]=s.y,f[G+z+10]=s.z,f[G+z+11]=V.itemSize===4?s.w:1)}}u={count:d,texture:S,size:new Ze(A,E)},n.set(o,u),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let _=0;for(let m=0;m<c.length;m++)_+=c[m];const M=o.morphTargetsRelative?1:1-_;l.getUniforms().setValue(i,"morphTargetBaseInfluence",M),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Hm(i,e,t,n,s){let r=new WeakMap;function a(c){const h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const g=c.skeleton;r.get(g)!==h&&(g.update(),r.set(g,h))}return u}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const Vm={[kc]:"LINEAR_TONE_MAPPING",[Hc]:"REINHARD_TONE_MAPPING",[Vc]:"CINEON_TONE_MAPPING",[Gc]:"ACES_FILMIC_TONE_MAPPING",[Xc]:"AGX_TONE_MAPPING",[Yc]:"NEUTRAL_TONE_MAPPING",[Wc]:"CUSTOM_TONE_MAPPING"};function Gm(i,e,t,n,s,r){const a=new Dn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new li;h.setAttribute("position",new mn([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new mn([0,2,0,0,2,0],2));const d=new Ad({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new kt(h,d),g=new gh(-1,1,1,-1,0,1);let _=null,M=null,m=!1,p,y=null,C=[],w=!1,A=performance.now();this.setSize=function(E,f){a.setSize(E,f),o!==null&&o.setSize(E,f),l!==null&&l.setSize(E,f);for(let S=0;S<C.length;S++){const D=C[S];D.setSize&&D.setSize(E,f)}},this.setEffects=function(E){C=E,w=C.length>0&&C[0].isRenderPass===!0;const f=a.width,S=a.height;C.length>0&&o===null&&(o=new Dn(f,S,{type:Nn,depthBuffer:!1,stencilBuffer:!1}),l=new Dn(f,S,{type:Nn,depthBuffer:!1,stencilBuffer:!1}));const D=s===!0&&C.some(L=>L.needsDepthTexture===!0);D!==(a.depthTexture!==null)&&(D===!0&&c===null&&(c=new ts(f,S),r===!0&&(c.format=Hn,c.type=es)),a.dispose(),a.depthTexture=D?c:null,a.resolveDepthBuffer=D,a.storeMultisampledDepthBuffer=D);for(let L=0;L<C.length;L++){const N=C[L];N.setSize&&N.setSize(f,S),D&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(E,f){if(m||E.toneMapping===Xn&&C.length===0)return!1;if(y=f,f!==null){const S=f.width,D=f.height;(a.width!==S||a.height!==D)&&this.setSize(S,D)}return w===!1&&E.setRenderTarget(a),p=E.toneMapping,E.toneMapping=Xn,!0},this.hasRenderPass=function(){return w},this.end=function(E){E.toneMapping=p,m=!0;const f=performance.now(),S=(f-A)/1e3;A=f;let D=a,L=o;for(let N=0;N<C.length;N++){const B=C[N];B.enabled!==!1&&(B.render(E,L,D,S),B.needsSwap!==!1&&(D=L,L=L===o?l:o))}if(_!==E.outputColorSpace||M!==E.toneMapping){_=E.outputColorSpace,M=E.toneMapping,d.defines={},et.getTransfer(_)===ot&&(d.defines.SRGB_TRANSFER="");const N=Vm[M];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=D.texture,E.setRenderTarget(y),E.render(u,g),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}const yh=new Ht,bh=new ts(1,1),Eh=new uh(1),wh=new sh,Th=new nd,Ah=new hh,rc=[],ac=[],oc=new Float32Array(16),lc=new Float32Array(9),cc=new Float32Array(4);function as(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=rc[s];if(r===void 0&&(r=new Float32Array(s),rc[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function At(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Rt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Nr(i,e){let t=ac[e];t===void 0&&(t=new Int32Array(e),ac[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Wm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Xm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2fv(this.addr,e),Rt(t,e)}}function Ym(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(At(t,e))return;i.uniform3fv(this.addr,e),Rt(t,e)}}function qm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4fv(this.addr,e),Rt(t,e)}}function Km(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;cc.set(n),i.uniformMatrix2fv(this.addr,!1,cc),Rt(t,n)}}function $m(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;lc.set(n),i.uniformMatrix3fv(this.addr,!1,lc),Rt(t,n)}}function Zm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Rt(t,e)}else{if(At(t,n))return;oc.set(n),i.uniformMatrix4fv(this.addr,!1,oc),Rt(t,n)}}function Jm(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Qm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2iv(this.addr,e),Rt(t,e)}}function jm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3iv(this.addr,e),Rt(t,e)}}function e0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4iv(this.addr,e),Rt(t,e)}}function t0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function n0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2uiv(this.addr,e),Rt(t,e)}}function i0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3uiv(this.addr,e),Rt(t,e)}}function s0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4uiv(this.addr,e),Rt(t,e)}}function Ur(i){return i.version===0&&(i.compareFunction=nh,i.needsUpdate=!0),i}function r0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Ur(bh):r=yh,t.setTexture2D(e||r,s)}function a0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Th,s)}function o0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Ur(Eh):r=Ah,t.setTextureCube(e||r,s)}function l0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||wh,s)}function c0(i){switch(i){case 5126:return Wm;case 35664:return Xm;case 35665:return Ym;case 35666:return qm;case 35674:return Km;case 35675:return $m;case 35676:return Zm;case 5124:case 35670:return Jm;case 35667:case 35671:return Qm;case 35668:case 35672:return jm;case 35669:case 35673:return e0;case 5125:return t0;case 36294:return n0;case 36295:return i0;case 36296:return s0;case 35678:case 36198:case 36298:case 36306:case 35682:return r0;case 35679:case 36299:case 36307:return a0;case 35680:case 36300:case 36308:case 36293:return o0;case 36289:case 36303:case 36311:case 36292:return l0}}function h0(i,e){i.uniform1fv(this.addr,e)}function u0(i,e){const t=as(e,this.size,2);i.uniform2fv(this.addr,t)}function d0(i,e){const t=as(e,this.size,3);i.uniform3fv(this.addr,t)}function f0(i,e){const t=as(e,this.size,4);i.uniform4fv(this.addr,t)}function p0(i,e){const t=as(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function m0(i,e){const t=as(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function g0(i,e){const t=as(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function _0(i,e){i.uniform1iv(this.addr,e)}function v0(i,e){i.uniform2iv(this.addr,e)}function x0(i,e){i.uniform3iv(this.addr,e)}function M0(i,e){i.uniform4iv(this.addr,e)}function S0(i,e){i.uniform1uiv(this.addr,e)}function y0(i,e){i.uniform2uiv(this.addr,e)}function b0(i,e){i.uniform3uiv(this.addr,e)}function E0(i,e){i.uniform4uiv(this.addr,e)}function w0(i,e,t){const n=this.cache,s=e.length,r=Nr(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Ur(bh):a=yh;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function T0(i,e,t){const n=this.cache,s=e.length,r=Nr(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Th,r[a])}function A0(i,e,t){const n=this.cache,s=e.length,r=Nr(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Ur(Eh):a=Ah;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function R0(i,e,t){const n=this.cache,s=e.length,r=Nr(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Rt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||wh,r[a])}function C0(i){switch(i){case 5126:return h0;case 35664:return u0;case 35665:return d0;case 35666:return f0;case 35674:return p0;case 35675:return m0;case 35676:return g0;case 5124:case 35670:return _0;case 35667:case 35671:return v0;case 35668:case 35672:return x0;case 35669:case 35673:return M0;case 5125:return S0;case 36294:return y0;case 36295:return b0;case 36296:return E0;case 35678:case 36198:case 36298:case 36306:case 35682:return w0;case 35679:case 36299:case 36307:return T0;case 35680:case 36300:case 36308:case 36293:return A0;case 36289:case 36303:case 36311:case 36292:return R0}}class L0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=c0(t.type)}}class P0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=C0(t.type)}}class D0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const ga=/(\w+)(\])?(\[|\.)?/g;function hc(i,e){i.seq.push(e),i.map[e.id]=e}function I0(i,e,t){const n=i.name,s=n.length;for(ga.lastIndex=0;;){const r=ga.exec(n),a=ga.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){hc(t,c===void 0?new L0(o,i,e):new P0(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new D0(o),hc(t,d)),t=d}}}class Mr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);I0(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function uc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const N0=37297;let U0=0;function F0(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const dc=new Be;function O0(i){et._getMatrix(dc,et.workingColorSpace,i);const e=`mat3( ${dc.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(i)){case Ar:return[e,"LinearTransferOETF"];case ot:return[e,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function fc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+F0(i.getShaderSource(e),o)}else return r}function B0(i,e){const t=O0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const z0={[kc]:"Linear",[Hc]:"Reinhard",[Vc]:"Cineon",[Gc]:"ACESFilmic",[Xc]:"AgX",[Yc]:"Neutral",[Wc]:"Custom"};function k0(i,e){const t=z0[e];return t===void 0?(ze("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const cr=new H;function H0(){et.getLuminanceCoefficients(cr);const i=cr.x.toFixed(4),e=cr.y.toFixed(4),t=cr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function V0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xs).join(`
`)}function G0(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function W0(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function xs(i){return i!==""}function pc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function mc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const X0=/^[ \t]*#include +<([\w\d./]+)>/gm;function _o(i){return i.replace(X0,Y0)}function Y0(i,e){const t=Ye[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return _o(t)}const q0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gc(i){return i.replace(q0,K0)}function K0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _c(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const $0={[Ss]:"SHADOWMAP_TYPE_PCF",[vs]:"SHADOWMAP_TYPE_VSM"};function Z0(i){return $0[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const J0={[Ei]:"ENVMAP_MODE_REFRACTION"};function Q0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":J0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const j0={[Eo]:"ENVMAP_BLENDING_MULTIPLY",[Du]:"ENVMAP_BLENDING_MIX",[Iu]:"ENVMAP_BLENDING_ADD"};function eg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":j0[i.combine]||"ENVMAP_BLENDING_NONE"}function tg(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Z0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Q0(t),d=eg(t),u=V0(t),g=G0(r),_=s.createProgram();let M,m,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(xs).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(xs).join(`
`),m.length>0&&(m+=`
`)):(M=[_c(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xs).join(`
`),m=[_c(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Xn?"#define TONE_MAPPING":"",t.toneMapping!==Xn?Ye.tonemapping_pars_fragment:"",t.toneMapping!==Xn?k0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,B0("linearToOutputTexel",t.outputColorSpace),H0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(xs).join(`
`)),a=_o(a),a=pc(a,t),a=mc(a,t),o=_o(o),o=pc(o,t),o=mc(o,t),a=gc(a),o=gc(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,M=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",t.glslVersion===wl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=p+M+a,C=p+m+o,w=uc(s,s.VERTEX_SHADER,y),A=uc(s,s.FRAGMENT_SHADER,C);s.attachShader(_,w),s.attachShader(_,A),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(L){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(w)||"",I=s.getShaderInfoLog(A)||"",V=N.trim(),G=B.trim(),J=I.trim();let z=!0,j=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,w,A);else{const X=fc(s,w,"vertex"),ee=fc(s,A,"fragment");rt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+V+`
`+X+`
`+ee)}else V!==""?ze("WebGLProgram: Program Info Log:",V):(G===""||J==="")&&(j=!1);j&&(L.diagnostics={runnable:z,programLog:V,vertexShader:{log:G,prefix:M},fragmentShader:{log:J,prefix:m}})}s.deleteShader(w),s.deleteShader(A),f=new Mr(s,_),S=W0(s,_)}let f;this.getUniforms=function(){return f===void 0&&E(this),f};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(_,N0)),D},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=U0++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=A,this}let ng=0;class ig{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new sg(e),t.set(e,n)),n}}class sg{constructor(e){this.id=ng++,this.code=e,this.usedTimes=0}}function rg(i){return i===wi||i===Er||i===wr}function ag(i,e,t,n,s,r){const a=new rh,o=new ig,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(f){return l.add(f),f===0?"uv":`uv${f}`}function _(f,S,D,L,N,B){const I=L.fog,V=N.geometry,G=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?L.environment:null,J=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap,z=e.get(f.envMap||G,J),j=u[f.type];let X=n.precision;f.precision!==null&&(X=n.getMaxPrecision(f.precision),X!==f.precision&&ze("WebGLProgram.getParameters:",f.precision,"not supported, using",X,"instead."));const ee=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,de=ee!==void 0?ee.length:0;let Me=0;V.morphAttributes.position!==void 0&&(Me=1),V.morphAttributes.normal!==void 0&&(Me=2),V.morphAttributes.color!==void 0&&(Me=3);let We,Z,fe,Se;if(j){const _e=Ln[j];We=_e.vertexShader,Z=_e.fragmentShader}else{We=f.vertexShader,Z=f.fragmentShader;const _e=o.getVertexShaderStage(f),Xe=o.getFragmentShaderStage(f);o.update(f,_e,Xe),fe=_e.id,Se=Xe.id}const Ce=i.getRenderTarget(),me=i.state.buffers.depth.getReversed(),Oe=N.isInstancedMesh===!0,_t=N.isBatchedMesh===!0,Pe=!!f.map,Je=!!f.matcap,ut=!!z,qe=ut&&z.isPMREMTexture===!0,Et=!!f.aoMap,lt=!!f.lightMap,Ut=!!f.bumpMap&&f.wireframe===!1,ct=!!f.normalMap,$t=!!f.displacementMap,wt=!!f.emissiveMap,Ct=!!f.metalnessMap,Vt=!!f.roughnessMap,Y=f.anisotropy>0,T=f.clearcoat>0,De=f.diffuseRoughness>0,ke=f.dispersion>0,nt=f.retroreflectivity>0,re=f.iridescence>0,it=f.sheen>0,Ae=f.transmission>0,Ne=Y&&!!f.anisotropyMap,b=T&&!!f.clearcoatMap,v=T&&!!f.clearcoatNormalMap,F=T&&!!f.clearcoatRoughnessMap,te=De&&!!f.diffuseRoughnessMap,Q=re&&!!f.iridescenceMap,oe=re&&!!f.iridescenceThicknessMap,ce=it&&!!f.sheenColorMap,K=it&&!!f.sheenRoughnessMap,$=!!f.specularMap,le=!!f.specularColorMap,ye=!!f.specularIntensityMap,R=Ae&&!!f.transmissionMap,q=Ae&&!!f.thicknessMap,ne=!!f.gradientMap,ae=!!f.alphaMap,pe=f.alphaTest>0,ge=!!f.alphaHash,Ie=!!f.extensions;let ie=Xn;f.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(ie=i.toneMapping);const He=qe?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Te={shaderID:j,shaderType:f.type,shaderName:f.name,vertexShader:We,fragmentShader:Z,defines:f.defines,customVertexShaderID:fe,customFragmentShaderID:Se,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:X,batching:_t,batchingColor:_t&&N._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&N.instanceColor!==null,instancingMorph:Oe&&N.morphTexture!==null,outputColorSpace:Ce===null?i.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!f.alphaToCoverage,map:Pe,matcap:Je,envMap:ut,envMapMode:ut&&z.mapping,envMapPMREM:qe,envMapMaxLod:qe?He.length-1:null,envMapSize:qe?He[0].width:null,aoMap:Et,lightMap:lt,bumpMap:Ut,normalMap:ct,displacementMap:$t,emissiveMap:wt,normalMapObjectSpace:ct&&f.normalMapType===Fu,normalMapTangentSpace:ct&&f.normalMapType===fo,packedNormalMap:ct&&f.normalMapType===fo&&rg(f.normalMap.format),metalnessMap:Ct,roughnessMap:Vt,anisotropy:Y,anisotropyMap:Ne,clearcoat:T,clearcoatMap:b,clearcoatNormalMap:v,clearcoatRoughnessMap:F,diffuseRoughness:De,diffuseRoughnessMap:te,dispersion:ke,retroreflection:nt,iridescence:re,iridescenceMap:Q,iridescenceThicknessMap:oe,sheen:it,sheenColorMap:ce,sheenRoughnessMap:K,specularMap:$,specularColorMap:le,specularIntensityMap:ye,transmission:Ae,transmissionMap:R,thicknessMap:q,gradientMap:ne,opaque:f.transparent===!1&&f.blending===ys&&f.alphaToCoverage===!1,alphaMap:ae,alphaTest:pe,alphaHash:ge,combine:f.combine,mapUv:Pe&&g(f.map.channel),aoMapUv:Et&&g(f.aoMap.channel),lightMapUv:lt&&g(f.lightMap.channel),bumpMapUv:Ut&&g(f.bumpMap.channel),normalMapUv:ct&&g(f.normalMap.channel),displacementMapUv:$t&&g(f.displacementMap.channel),emissiveMapUv:wt&&g(f.emissiveMap.channel),metalnessMapUv:Ct&&g(f.metalnessMap.channel),roughnessMapUv:Vt&&g(f.roughnessMap.channel),anisotropyMapUv:Ne&&g(f.anisotropyMap.channel),clearcoatMapUv:b&&g(f.clearcoatMap.channel),clearcoatNormalMapUv:v&&g(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:F&&g(f.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&g(f.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&g(f.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&g(f.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&g(f.sheenColorMap.channel),sheenRoughnessMapUv:K&&g(f.sheenRoughnessMap.channel),specularMapUv:$&&g(f.specularMap.channel),specularColorMapUv:le&&g(f.specularColorMap.channel),specularIntensityMapUv:ye&&g(f.specularIntensityMap.channel),transmissionMapUv:R&&g(f.transmissionMap.channel),thicknessMapUv:q&&g(f.thicknessMap.channel),alphaMapUv:ae&&g(f.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(ct||Y),vertexNormals:!!V.attributes.normal,vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!V.attributes.uv&&(Pe||ae),fog:!!I,useFog:f.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:f.wireframe===!1&&(f.flatShading===!0||V.attributes.normal===void 0&&ct===!1&&(f.isMeshLambertMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isMeshPhysicalMaterial)),sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:me,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:V.attributes.position!==void 0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:de,morphTextureStride:Me,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(_e=>_e.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:ie,decodeVideoTexture:Pe&&f.map.isVideoTexture===!0&&et.getTransfer(f.map.colorSpace)===ot,decodeVideoTextureEmissive:wt&&f.emissiveMap.isVideoTexture===!0&&et.getTransfer(f.emissiveMap.colorSpace)===ot,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===kn,flipSided:f.side===Qt,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:Ie&&f.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&f.extensions.multiDraw===!0||_t)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return Te.vertexUv1s=l.has(1),Te.vertexUv2s=l.has(2),Te.vertexUv3s=l.has(3),l.clear(),Te}function M(f){const S=[];if(f.shaderID?S.push(f.shaderID):(S.push(f.customVertexShaderID),S.push(f.customFragmentShaderID)),f.defines!==void 0)for(const D in f.defines)S.push(D),S.push(f.defines[D]);return f.isRawShaderMaterial===!1&&(m(S,f),p(S,f)),S.push(f.customProgramCacheKey),S.join()}function m(f,S){f.push(S.precision),f.push(S.outputColorSpace),f.push(S.envMapMode),f.push(S.envMapPMREM),f.push(S.envMapMaxLod),f.push(S.envMapSize),f.push(S.mapUv),f.push(S.alphaMapUv),f.push(S.lightMapUv),f.push(S.aoMapUv),f.push(S.bumpMapUv),f.push(S.normalMapUv),f.push(S.displacementMapUv),f.push(S.emissiveMapUv),f.push(S.metalnessMapUv),f.push(S.roughnessMapUv),f.push(S.anisotropyMapUv),f.push(S.clearcoatMapUv),f.push(S.clearcoatNormalMapUv),f.push(S.clearcoatRoughnessMapUv),f.push(S.diffuseRoughnessMapUv),f.push(S.iridescenceMapUv),f.push(S.iridescenceThicknessMapUv),f.push(S.sheenColorMapUv),f.push(S.sheenRoughnessMapUv),f.push(S.specularMapUv),f.push(S.specularColorMapUv),f.push(S.specularIntensityMapUv),f.push(S.transmissionMapUv),f.push(S.thicknessMapUv),f.push(S.combine),f.push(S.fogExp2),f.push(S.sizeAttenuation),f.push(S.morphTargetsCount),f.push(S.numSunLights),f.push(S.numDirLights),f.push(S.numPointLights),f.push(S.numSpotLights),f.push(S.numSpotLightMaps),f.push(S.numHemiLights),f.push(S.numRectAreaLights),f.push(S.numSunLightShadows),f.push(S.numDirLightShadows),f.push(S.numPointLightShadows),f.push(S.numSpotLightShadows),f.push(S.numSpotLightShadowsWithMaps),f.push(S.numLightProbeGrids),f.push(S.shadowMapType),f.push(S.toneMapping),f.push(S.numClippingPlanes),f.push(S.numClipIntersection),f.push(S.depthPacking)}function p(f,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),f.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),f.push(a.mask)}function y(f){const S=u[f.type];let D;if(S){const L=Ln[S];D=Ed.clone(L.uniforms)}else D=f.uniforms;return D}function C(f,S){let D=h.get(S);return D!==void 0?++D.usedTimes:(D=new tg(i,S,f,s),c.push(D),h.set(S,D)),D}function w(f){if(--f.usedTimes===0){const S=c.indexOf(f);c[S]=c[c.length-1],c.pop(),h.delete(f.cacheKey),f.destroy()}}function A(f){o.remove(f)}function E(){o.dispose()}return{getParameters:_,getProgramCacheKey:M,getUniforms:y,acquireProgram:C,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:E}}function og(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function lg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function vc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let g=0;return u.isInstancedMesh&&(g+=2),u.isSkinnedMesh&&(g+=1),g}function o(u,g,_,M,m,p){let y=i[e];return y===void 0?(y={id:u.id,object:u,geometry:g,material:_,materialVariant:a(u),groupOrder:M,renderOrder:u.renderOrder,z:m,group:p},i[e]=y):(y.id=u.id,y.object=u,y.geometry=g,y.material=_,y.materialVariant=a(u),y.groupOrder=M,y.renderOrder=u.renderOrder,y.z=m,y.group=p),e++,y}function l(u,g,_,M,m,p,y){y.reversedDepth===!0&&(m=-m);const C=o(u,g,_,M,m,p);_.transmission>0?n.push(C):_.transparent===!0?s.push(C):t.push(C)}function c(u,g,_,M,m,p){const y=o(u,g,_,M,m,p);_.transmission>0?n.unshift(y):_.transparent===!0?s.unshift(y):t.unshift(y)}function h(u,g){t.length>1&&t.sort(u||lg),n.length>1&&n.sort(g||vc),s.length>1&&s.sort(g||vc)}function d(){for(let u=e,g=i.length;u<g;u++){const _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function cg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new xc,i.set(n,[a])):s>=r.length?(a=new xc,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function hg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new H,color:new $e};break;case"SpotLight":t={position:new H,direction:new H,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new H,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new H,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new H,halfWidth:new H,halfHeight:new H};break}return i[e.id]=t,t}}}function ug(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let dg=0;function fg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function pg(i){const e=new hg,t=ug(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new H,r=new ft,a=new ft;function o(c){let h=0,d=0,u=0,g=0,_=0,M=0,m=0,p=0,y=0,C=0,w=0,A=0,E=0,f=0,S=0,D=0;c.sort(fg);for(let N=0,B=c.length;N<B;N++){const I=c[N],V=I.color,G=I.intensity,J=I.distance;let z=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===wi?z=I.shadow.map.texture:z=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=V.r*G,d+=V.g*G,u+=V.b*G;else if(I.isSunLight){const j=e.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const X=I.shadow,ee=t.get(I);ee.shadowIntensity=X.intensity,ee.shadowBias=X.bias,ee.shadowNormalBias=X.normalBias,ee.shadowRadius=X.radius,ee.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[_]=ee,n.sunShadowMap[_]=z;const de=X.getViewportCount();for(let Me=0;Me<de;Me++)n.sunShadowMatrix[M+Me]=X.getMatrix(Me),n.sunShadowCascade[M+Me]=X._cascadeData[Me];M+=de,_++}n.sun[g]=j,g++}else if(I.isDirectionalLight){const j=e.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const X=I.shadow,ee=t.get(I);ee.shadowIntensity=X.intensity,ee.shadowBias=X.bias,ee.shadowNormalBias=X.normalBias,ee.shadowRadius=X.radius,ee.shadowMapSize=X.mapSize,n.directionalShadow[m]=ee,n.directionalShadowMap[m]=z,n.directionalShadowMatrix[m]=I.shadow.matrix,A++}n.directional[m]=j,m++}else if(I.isSpotLight){const j=e.get(I);j.position.setFromMatrixPosition(I.matrixWorld),j.color.copy(V).multiplyScalar(G),j.distance=J,j.coneCos=Math.cos(I.angle),j.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),j.decay=I.decay,n.spot[y]=j;const X=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,X.updateMatrices(I),I.castShadow&&D++),n.spotLightMatrix[y]=X.matrix,I.castShadow){const ee=t.get(I);ee.shadowIntensity=X.intensity,ee.shadowBias=X.bias,ee.shadowNormalBias=X.normalBias,ee.shadowRadius=X.radius,ee.shadowMapSize=X.mapSize,n.spotShadow[y]=ee,n.spotShadowMap[y]=z,f++}y++}else if(I.isRectAreaLight){const j=e.get(I);j.color.copy(V).multiplyScalar(G),j.halfWidth.set(I.width*.5,0,0),j.halfHeight.set(0,I.height*.5,0),n.rectArea[C]=j,C++}else if(I.isPointLight){const j=e.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),j.distance=I.distance,j.decay=I.decay,I.castShadow){const X=I.shadow,ee=t.get(I);ee.shadowIntensity=X.intensity,ee.shadowBias=X.bias,ee.shadowNormalBias=X.normalBias,ee.shadowRadius=X.radius,ee.shadowMapSize=X.mapSize,ee.shadowCameraNear=X.camera.near,ee.shadowCameraFar=X.camera.far,n.pointShadow[p]=ee,n.pointShadowMap[p]=z,n.pointShadowMatrix[p]=I.shadow.matrix,E++}n.point[p]=j,p++}else if(I.isHemisphereLight){const j=e.get(I);j.skyColor.copy(I.color).multiplyScalar(G),j.groundColor.copy(I.groundColor).multiplyScalar(G),n.hemi[w]=j,w++}}C>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ve.LTC_FLOAT_1,n.rectAreaLTC2=ve.LTC_FLOAT_2):(n.rectAreaLTC1=ve.LTC_HALF_1,n.rectAreaLTC2=ve.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const L=n.hash;(L.sunLength!==g||L.directionalLength!==m||L.pointLength!==p||L.spotLength!==y||L.rectAreaLength!==C||L.hemiLength!==w||L.numSunShadows!==_||L.numDirectionalShadows!==A||L.numPointShadows!==E||L.numSpotShadows!==f||L.numSpotMaps!==S)&&(n.sun.length=g,n.directional.length=m,n.spot.length=y,n.rectArea.length=C,n.point.length=p,n.hemi.length=w,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=f,n.spotShadowMap.length=f,n.spotLightMatrix.length=f+S-D,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=D,L.sunLength=g,L.directionalLength=m,L.pointLength=p,L.spotLength=y,L.rectAreaLength=C,L.hemiLength=w,L.numSunShadows=_,L.numDirectionalShadows=A,L.numPointShadows=E,L.numSpotShadows=f,L.numSpotMaps=S,n.version=dg++)}function l(c,h){let d=0,u=0,g=0,_=0,M=0,m=0;const p=h.matrixWorldInverse;for(let y=0,C=c.length;y<C;y++){const w=c[y];if(w.isSunLight){const A=n.sun[d];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(p),d++}else if(w.isDirectionalLight){const A=n.directional[u];A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(p),u++}else if(w.isSpotLight){const A=n.spot[_];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(p),A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(p),_++}else if(w.isRectAreaLight){const A=n.rectArea[M];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(p),a.identity(),r.copy(w.matrixWorld),r.premultiply(p),a.extractRotation(r),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),M++}else if(w.isPointLight){const A=n.point[g];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(p),g++}else if(w.isHemisphereLight){const A=n.hemi[m];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(p),m++}}}return{setup:o,setupView:l,state:n}}function Mc(i){const e=new pg(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function mg(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Mc(i),e.set(s,[o])):r>=a.length?(o=new Mc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const gg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_g=`uniform sampler2D shadow_pass;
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
}`,vg=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],xg=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],Sc=new ft,ps=new H,_a=new H;function Mg(i,e,t){let n=new Cs;const s=new Ze,r=new Ze,a=new gt,o=new Rd,l=new Cd,c={},h=t.maxTextureSize,d={[bi]:Qt,[Qt]:bi,[kn]:kn},u=new Ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:gg,fragmentShader:_g}),g=u.clone();g.defines.HORIZONTAL_PASS=1;const _=new li;_.setAttribute("position",new ri(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new kt(_,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ss;let p=this.type;this.render=function(E,f,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===fu&&(ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ss);const D=i.getRenderTarget(),L=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Zi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const I=p!==this.type;I&&f.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(G=>G.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,G=E.length;V<G;V++){const J=E[V],z=J.shadow;if(z===void 0){ze("WebGLShadowMap:",J,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);const j=z.getFrameExtents();s.multiply(j),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,z.mapSize.y=r.y));const X=i.state.buffers.depth.getReversed();if(z.camera._reversedDepth=X,z.map===null||I===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===vs){if(J.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Dn(s.x,s.y,{format:wi,type:Nn,minFilter:qt,magFilter:qt,generateMipmaps:!1}),z.map.texture.name=J.name+".shadowMap",z.map.depthTexture=new ts(s.x,s.y,dn),z.map.depthTexture.name=J.name+".shadowMapDepth",z.map.depthTexture.format=qn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Mt,z.map.depthTexture.magFilter=Mt}else J.isPointLight?(z.map=new Bo(s.x),z.map.depthTexture=new uh(s.x,In)):(z.map=new Dn(s.x,s.y),z.map.depthTexture=new ts(s.x,s.y,In)),z.map.depthTexture.name=J.name+".shadowMap",z.map.depthTexture.format=qn,this.type===Ss?(z.map.depthTexture.compareFunction=X?th:eh,z.map.depthTexture.minFilter=qt,z.map.depthTexture.magFilter=qt):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Mt,z.map.depthTexture.magFilter=Mt);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==s.x||z.map.height!==s.y)&&z.map.setSize(s.x,s.y);const ee=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();J.isPointLight!==!0&&z.updateMatrices(J,S);const de=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:S.layers;for(let Me=0;Me<ee;Me++){const We=z.getCamera(Me);if(J.isPointLight){const Z=z.camera,fe=z.matrix,Se=J.distance||Z.far;Se!==Z.far&&(Z.far=Se,Z.updateProjectionMatrix()),ps.setFromMatrixPosition(J.matrixWorld),Z.position.copy(ps),_a.copy(Z.position),_a.add(vg[Me]),Z.up.copy(xg[Me]),Z.lookAt(_a),Z.updateMatrixWorld(),fe.makeTranslation(-ps.x,-ps.y,-ps.z),Sc.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Sc,Z.coordinateSystem,Z.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)i.setRenderTarget(z.map,Me),i.clear();else{Me===0&&(i.setRenderTarget(z.map),i.clear());const Z=z.getViewport(Me);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),B.viewport(a)}n=z.getFrustum(Me),w(f,S,We,J,de,this.type)}z.isPointLightShadow!==!0&&this.type===vs&&y(z,S),z.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(D,L,N)};function y(E,f){const S=e.update(M);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,g.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,g.needsUpdate=!0),E.mapPass===null?E.mapPass=new Dn(s.x,s.y,{format:wi,type:Nn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(f,null,S,u,M,null),g.uniforms.shadow_pass.value=E.mapPass.texture,g.uniforms.resolution.value.set(E.map.width,E.map.height),g.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(f,null,S,g,M,null)}function C(E,f,S,D){let L=null;const N=S.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(N!==void 0)L=N;else if(L=S.isPointLight===!0?l:o,i.localClippingEnabled&&f.clipShadows===!0&&Array.isArray(f.clippingPlanes)&&f.clippingPlanes.length!==0||f.displacementMap&&f.displacementScale!==0||f.alphaMap&&f.alphaTest>0||f.map&&f.alphaTest>0||f.alphaToCoverage===!0){const B=L.uuid,I=f.uuid;let V=c[B];V===void 0&&(V={},c[B]=V);let G=V[I];G===void 0&&(G=L.clone(),V[I]=G,f.addEventListener("dispose",A)),L=G}if(L.visible=f.visible,L.wireframe=f.wireframe,D===vs?L.side=f.shadowSide!==null?f.shadowSide:f.side:L.side=f.shadowSide!==null?f.shadowSide:d[f.side],L.alphaMap=f.alphaMap,L.alphaTest=f.alphaToCoverage===!0?.5:f.alphaTest,L.map=f.map,L.clipShadows=f.clipShadows,L.clippingPlanes=f.clippingPlanes,L.clipIntersection=f.clipIntersection,L.displacementMap=f.displacementMap,L.displacementScale=f.displacementScale,L.displacementBias=f.displacementBias,L.wireframeLinewidth=f.wireframeLinewidth,L.linewidth=f.linewidth,S.isPointLight===!0&&L.isMeshDistanceMaterial===!0){const B=i.properties.get(L);B.light=S}return L}function w(E,f,S,D,L,N){if(E.visible===!1)return;if(E.layers.test(L)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&N===vs)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,E.matrixWorld);const V=e.update(E),G=E.material;if(Array.isArray(G)){const J=V.groups;for(let z=0,j=J.length;z<j;z++){const X=J[z],ee=G[X.materialIndex];if(ee&&ee.visible){const de=C(E,ee,D,N);E.onBeforeShadow(i,E,f,S,V,de,X),i.renderBufferDirect(S,null,V,de,E,X),E.onAfterShadow(i,E,f,S,V,de,X)}}}else if(G.visible){const J=C(E,G,D,N);E.onBeforeShadow(i,E,f,S,V,J,null),i.renderBufferDirect(S,null,V,J,E,null),E.onAfterShadow(i,E,f,S,V,J,null)}}const I=E.children;for(let V=0,G=I.length;V<G;V++)w(I[V],f,S,D,L,N)}function A(E){E.target.removeEventListener("dispose",A);for(const S in c){const D=c[S],L=E.target.uuid;L in D&&(D[L].dispose(),delete D[L])}}}function Sg(i,e){function t(){let R=!1;const q=new gt;let ne=null;const ae=new gt(0,0,0,0);return{setMask:function(pe){ne!==pe&&!R&&(i.colorMask(pe,pe,pe,pe),ne=pe)},setLocked:function(pe){R=pe},setClear:function(pe,ge,Ie,ie,He){He===!0&&(pe*=ie,ge*=ie,Ie*=ie),q.set(pe,ge,Ie,ie),ae.equals(q)===!1&&(i.clearColor(pe,ge,Ie,ie),ae.copy(q))},reset:function(){R=!1,ne=null,ae.set(-1,0,0,0)}}}function n(){let R=!1,q=!1,ne=null,ae=null,pe=null;return{setReversed:function(ge){if(q!==ge){const Ie=e.get("EXT_clip_control");ge?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),q=ge;const ie=pe;pe=null,this.setClear(ie)}},getReversed:function(){return q},setTest:function(ge){ge?me(i.DEPTH_TEST):Oe(i.DEPTH_TEST)},setMask:function(ge){ne!==ge&&!R&&(i.depthMask(ge),ne=ge)},setFunc:function(ge){if(q&&(ge=qu[ge]),ae!==ge){switch(ge){case Ra:i.depthFunc(i.NEVER);break;case Ca:i.depthFunc(i.ALWAYS);break;case La:i.depthFunc(i.LESS);break;case ws:i.depthFunc(i.LEQUAL);break;case Pa:i.depthFunc(i.EQUAL);break;case Da:i.depthFunc(i.GEQUAL);break;case Ia:i.depthFunc(i.GREATER);break;case Na:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ae=ge}},setLocked:function(ge){R=ge},setClear:function(ge){pe!==ge&&(pe=ge,q&&(ge=1-ge),i.clearDepth(ge))},reset:function(){R=!1,ne=null,ae=null,pe=null,q=!1}}}function s(){let R=!1,q=null,ne=null,ae=null,pe=null,ge=null,Ie=null,ie=null,He=null;return{setTest:function(Te){R||(Te?me(i.STENCIL_TEST):Oe(i.STENCIL_TEST))},setMask:function(Te){q!==Te&&!R&&(i.stencilMask(Te),q=Te)},setFunc:function(Te,_e,Xe){(ne!==Te||ae!==_e||pe!==Xe)&&(i.stencilFunc(Te,_e,Xe),ne=Te,ae=_e,pe=Xe)},setOp:function(Te,_e,Xe){(ge!==Te||Ie!==_e||ie!==Xe)&&(i.stencilOp(Te,_e,Xe),ge=Te,Ie=_e,ie=Xe)},setLocked:function(Te){R=Te},setClear:function(Te){He!==Te&&(i.clearStencil(Te),He=Te)},reset:function(){R=!1,q=null,ne=null,ae=null,pe=null,ge=null,Ie=null,ie=null,He=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let h={},d={},u={},g=new WeakMap,_=[],M=null,m=!1,p=null,y=null,C=null,w=null,A=null,E=null,f=null,S=new $e(0,0,0),D=0,L=!1,N=null,B=null,I=null,V=null,G=null;const J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,j=0;const X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(X)[1]),z=j>=1):X.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),z=j>=2);let ee=null,de={};const Me=i.getParameter(i.SCISSOR_BOX),We=i.getParameter(i.VIEWPORT),Z=new gt().fromArray(Me),fe=new gt().fromArray(We);function Se(R,q,ne,ae){const pe=new Uint8Array(4),ge=i.createTexture();i.bindTexture(R,ge),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ie=0;Ie<ne;Ie++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(q,0,i.RGBA,1,1,ae,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(q+Ie,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return ge}const Ce={};Ce[i.TEXTURE_2D]=Se(i.TEXTURE_2D,i.TEXTURE_2D,1),Ce[i.TEXTURE_CUBE_MAP]=Se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[i.TEXTURE_2D_ARRAY]=Se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ce[i.TEXTURE_3D]=Se(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),me(i.DEPTH_TEST),a.setFunc(ws),ct(!1),$t(Ml),me(i.CULL_FACE),lt(Zi);function me(R){h[R]!==!0&&(i.enable(R),h[R]=!0)}function Oe(R){h[R]!==!1&&(i.disable(R),h[R]=!1)}function _t(R,q){return R===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===q&&u[i.READ_FRAMEBUFFER]===q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,q),u[i.DRAW_FRAMEBUFFER]=q,u[i.READ_FRAMEBUFFER]=q,!0):u[R]===q?!1:(i.bindFramebuffer(R,q),u[R]=q,!0)}function Pe(R){return R===i.FRAMEBUFFER&&(R=i.DRAW_FRAMEBUFFER),u[R]||null}function Je(R,q){let ne=_,ae=!1;if(R){ne=g.get(q),ne===void 0&&(ne=[],g.set(q,ne));const pe=R.textures;if(ne.length!==pe.length||ne[0]!==i.COLOR_ATTACHMENT0){for(let ge=0,Ie=pe.length;ge<Ie;ge++)ne[ge]=i.COLOR_ATTACHMENT0+ge;ne.length=pe.length,ae=!0}}else ne[0]!==i.BACK&&(ne[0]=i.BACK,ae=!0);ae&&i.drawBuffers(ne)}function ut(R){return M!==R?(i.useProgram(R),M=R,!0):!1}const qe={[Yi]:i.FUNC_ADD,[mu]:i.FUNC_SUBTRACT,[gu]:i.FUNC_REVERSE_SUBTRACT};qe[_u]=i.MIN,qe[vu]=i.MAX;const Et={[xu]:i.ZERO,[Mu]:i.ONE,[Su]:i.SRC_COLOR,[Bc]:i.SRC_ALPHA,[Au]:i.SRC_ALPHA_SATURATE,[wu]:i.DST_COLOR,[bu]:i.DST_ALPHA,[yu]:i.ONE_MINUS_SRC_COLOR,[zc]:i.ONE_MINUS_SRC_ALPHA,[Tu]:i.ONE_MINUS_DST_COLOR,[Eu]:i.ONE_MINUS_DST_ALPHA,[Ru]:i.CONSTANT_COLOR,[Cu]:i.ONE_MINUS_CONSTANT_COLOR,[Lu]:i.CONSTANT_ALPHA,[Pu]:i.ONE_MINUS_CONSTANT_ALPHA};function lt(R,q,ne,ae,pe,ge,Ie,ie,He,Te){if(R===Zi){m===!0&&(Oe(i.BLEND),m=!1);return}if(m===!1&&(me(i.BLEND),m=!0),R!==pu){if(R!==p||Te!==L){if((y!==Yi||A!==Yi)&&(i.blendEquation(i.FUNC_ADD),y=Yi,A=Yi),Te)switch(R){case ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Aa:i.blendFunc(i.ONE,i.ONE);break;case Sl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case yl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:rt("WebGLState: Invalid blending: ",R);break}else switch(R){case ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Aa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Sl:rt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yl:rt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:rt("WebGLState: Invalid blending: ",R);break}C=null,w=null,E=null,f=null,S.set(0,0,0),D=0,p=R,L=Te}return}pe=pe||q,ge=ge||ne,Ie=Ie||ae,(q!==y||pe!==A)&&(i.blendEquationSeparate(qe[q],qe[pe]),y=q,A=pe),(ne!==C||ae!==w||ge!==E||Ie!==f)&&(i.blendFuncSeparate(Et[ne],Et[ae],Et[ge],Et[Ie]),C=ne,w=ae,E=ge,f=Ie),(ie.equals(S)===!1||He!==D)&&(i.blendColor(ie.r,ie.g,ie.b,He),S.copy(ie),D=He),p=R,L=!1}function Ut(R,q){R.side===kn?Oe(i.CULL_FACE):me(i.CULL_FACE);let ne=R.side===Qt;q&&(ne=!ne),ct(ne),R.blending===ys&&R.transparent===!1?lt(Zi):lt(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),a.setFunc(R.depthFunc),a.setTest(R.depthTest),a.setMask(R.depthWrite),r.setMask(R.colorWrite);const ae=R.stencilWrite;o.setTest(ae),ae&&(o.setMask(R.stencilWriteMask),o.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),o.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Ct(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?me(i.SAMPLE_ALPHA_TO_COVERAGE):Oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function ct(R){N!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),N=R)}function $t(R){R!==uu?(me(i.CULL_FACE),R!==B&&(R===Ml?i.cullFace(i.BACK):R===du?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Oe(i.CULL_FACE),B=R}function wt(R){R!==I&&(z&&i.lineWidth(R),I=R)}function Ct(R,q,ne){R?(me(i.POLYGON_OFFSET_FILL),(V!==q||G!==ne)&&(V=q,G=ne,a.getReversed()&&(q=-q,ne=-ne),i.polygonOffset(q,ne))):Oe(i.POLYGON_OFFSET_FILL)}function Vt(R){R?me(i.SCISSOR_TEST):Oe(i.SCISSOR_TEST)}function Y(R){R===void 0&&(R=i.TEXTURE0+J-1),ee!==R&&(i.activeTexture(R),ee=R)}function T(R,q,ne){ne===void 0&&(ee===null?ne=i.TEXTURE0+J-1:ne=ee);let ae=de[ne];ae===void 0&&(ae={type:void 0,texture:void 0},de[ne]=ae),(ae.type!==R||ae.texture!==q)&&(ee!==ne&&(i.activeTexture(ne),ee=ne),i.bindTexture(R,q||Ce[R]),ae.type=R,ae.texture=q)}function De(){const R=de[ee];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function ke(){try{i.compressedTexImage2D(...arguments)}catch(R){rt("WebGLState:",R)}}function nt(){try{i.compressedTexImage3D(...arguments)}catch(R){rt("WebGLState:",R)}}function re(){try{i.texSubImage2D(...arguments)}catch(R){rt("WebGLState:",R)}}function it(){try{i.texSubImage3D(...arguments)}catch(R){rt("WebGLState:",R)}}function Ae(){try{i.compressedTexSubImage2D(...arguments)}catch(R){rt("WebGLState:",R)}}function Ne(){try{i.compressedTexSubImage3D(...arguments)}catch(R){rt("WebGLState:",R)}}function b(){try{i.texStorage2D(...arguments)}catch(R){rt("WebGLState:",R)}}function v(){try{i.texStorage3D(...arguments)}catch(R){rt("WebGLState:",R)}}function F(){try{i.texImage2D(...arguments)}catch(R){rt("WebGLState:",R)}}function te(){try{i.texImage3D(...arguments)}catch(R){rt("WebGLState:",R)}}function Q(R){return d[R]!==void 0?d[R]:i.getParameter(R)}function oe(R,q){d[R]!==q&&(i.pixelStorei(R,q),d[R]=q)}function ce(R){Z.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),Z.copy(R))}function K(R){fe.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),fe.copy(R))}function $(R,q){let ne=c.get(q);ne===void 0&&(ne=new WeakMap,c.set(q,ne));let ae=ne.get(R);ae===void 0&&(ae=i.getUniformBlockIndex(q,R.name),i.uniformBlockBinding(q,ae,ae),ne.set(R,ae))}function le(R,q,ne){const pe=c.get(q).get(R);l[pe]!==ne&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,ne),l[pe]=ne)}function ye(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},ee=null,de={},u={},l={},g=new WeakMap,_=[],M=null,m=!1,p=null,y=null,C=null,w=null,A=null,E=null,f=null,S=new $e(0,0,0),D=0,L=!1,N=null,B=null,I=null,V=null,G=null,Z.set(0,0,i.canvas.width,i.canvas.height),fe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:me,disable:Oe,bindFramebuffer:_t,getBoundFramebuffer:Pe,drawBuffers:Je,useProgram:ut,setBlending:lt,setMaterial:Ut,setFlipSided:ct,setCullFace:$t,setLineWidth:wt,setPolygonOffset:Ct,setScissorTest:Vt,activeTexture:Y,bindTexture:T,unbindTexture:De,compressedTexImage2D:ke,compressedTexImage3D:nt,texImage2D:F,texImage3D:te,pixelStorei:oe,getParameter:Q,updateUBOMapping:$,uniformBlockBinding:le,texStorage2D:b,texStorage3D:v,texSubImage2D:re,texSubImage3D:it,compressedTexSubImage2D:Ae,compressedTexSubImage3D:Ne,scissor:ce,viewport:K,reset:ye}}function yg(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ze,h=new WeakMap,d=new Set;let u;const g=new WeakMap,_=new Set,M=new FinalizationRegistry(b=>_.delete(b));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(b,v){return m?new OffscreenCanvas(b,v):Rr("canvas")}function y(b,v,F){let te=1;const Q=Ne(b);if((Q.width>F||Q.height>F)&&(te=F/Math.max(Q.width,Q.height)),te<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){const oe=Math.floor(te*Q.width),ce=Math.floor(te*Q.height);u===void 0&&(u=p(oe,ce));const K=v?p(oe,ce):u;return K.width=oe,K.height=ce,K.getContext("2d").drawImage(b,0,0,oe,ce),ze("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+oe+"x"+ce+")."),K}else return"data"in b&&ze("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),b;return b}function C(b){return b.type===dn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:b.generateMipmaps}function w(b){i.generateMipmap(b)}function A(b){return b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?i.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(b,v,F,te,Q,oe=!1){if(b!==null){if(i[b]!==void 0)return i[b];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let ce;te&&(ce=e.get("EXT_texture_norm16"),ce||ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=v;if(v===i.RED&&(F===i.FLOAT&&(K=i.R32F),F===i.HALF_FLOAT&&(K=i.R16F),F===i.UNSIGNED_BYTE&&(K=i.R8),F===i.UNSIGNED_SHORT&&ce&&(K=ce.R16_EXT),F===i.SHORT&&ce&&(K=ce.R16_SNORM_EXT)),v===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.R8UI),F===i.UNSIGNED_SHORT&&(K=i.R16UI),F===i.UNSIGNED_INT&&(K=i.R32UI),F===i.BYTE&&(K=i.R8I),F===i.SHORT&&(K=i.R16I),F===i.INT&&(K=i.R32I)),v===i.RG&&(F===i.FLOAT&&(K=i.RG32F),F===i.HALF_FLOAT&&(K=i.RG16F),F===i.UNSIGNED_BYTE&&(K=i.RG8),F===i.UNSIGNED_SHORT&&ce&&(K=ce.RG16_EXT),F===i.SHORT&&ce&&(K=ce.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RG8UI),F===i.UNSIGNED_SHORT&&(K=i.RG16UI),F===i.UNSIGNED_INT&&(K=i.RG32UI),F===i.BYTE&&(K=i.RG8I),F===i.SHORT&&(K=i.RG16I),F===i.INT&&(K=i.RG32I)),v===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RGB8UI),F===i.UNSIGNED_SHORT&&(K=i.RGB16UI),F===i.UNSIGNED_INT&&(K=i.RGB32UI),F===i.BYTE&&(K=i.RGB8I),F===i.SHORT&&(K=i.RGB16I),F===i.INT&&(K=i.RGB32I)),v===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),F===i.UNSIGNED_INT&&(K=i.RGBA32UI),F===i.BYTE&&(K=i.RGBA8I),F===i.SHORT&&(K=i.RGBA16I),F===i.INT&&(K=i.RGBA32I)),v===i.RGB&&(F===i.UNSIGNED_SHORT&&ce&&(K=ce.RGB16_EXT),F===i.SHORT&&ce&&(K=ce.RGB16_SNORM_EXT),F===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),v===i.RGBA){const $=oe?Ar:et.getTransfer(Q);F===i.FLOAT&&(K=i.RGBA32F),F===i.HALF_FLOAT&&(K=i.RGBA16F),F===i.UNSIGNED_BYTE&&(K=$===ot?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT&&ce&&(K=ce.RGBA16_EXT),F===i.SHORT&&ce&&(K=ce.RGBA16_SNORM_EXT),F===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function f(b,v){let F;return b?v===null||v===In||v===es?F=i.DEPTH24_STENCIL8:v===dn?F=i.DEPTH32F_STENCIL8:v===As&&(F=i.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===In||v===es?F=i.DEPTH_COMPONENT24:v===dn?F=i.DEPTH_COMPONENT32F:v===As&&(F=i.DEPTH_COMPONENT16),F}function S(b,v){return C(b)===!0||b.isFramebufferTexture&&b.minFilter!==Mt&&b.minFilter!==qt?Math.log2(Math.max(v.width,v.height))+1:b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?v.mipmaps.length:1}function D(b){const v=new WeakRef(b);n.get(b).__ref=v,_.add(v),M.register(b,v,v)}function L(b){const v=n.get(b).__ref;v!==void 0&&(_.delete(v),M.unregister(v))}function N(b){I(b.target)}function B(b){V(b.target)}function I(b){b.removeEventListener("dispose",N),L(b),J(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&d.delete(b)}function V(b){b.removeEventListener("dispose",B),L(b),j(b)}function G(){for(const b of _){const v=b.deref();v!==void 0&&(v.isRenderTarget===!0?V(v):I(v))}_.clear(),d.clear()}function J(b){const v=n.get(b);if(v.__webglInit===void 0)return;const F=b.source,te=g.get(F);if(te){const Q=te[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&z(b),Object.keys(te).length===0&&g.delete(F)}n.remove(b)}function z(b){const v=n.get(b);i.deleteTexture(v.__webglTexture);const F=b.source,te=g.get(F);delete te[v.__cacheKey],a.memory.textures--}function j(b){const v=n.get(b);v.__depthDisposeCallback&&v.__depthDisposeCallback();const F=b.depthTexture;if(F&&F.renderTarget===b&&I(F),b.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let oe=0;oe<v.__webglFramebuffer[Q].length;oe++)i.deleteFramebuffer(v.__webglFramebuffer[Q][oe]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const te=b.textures;for(let Q=0,oe=te.length;Q<oe;Q++){const ce=n.get(te[Q]);ce.__webglTexture&&(i.deleteTexture(ce.__webglTexture),a.memory.textures--),n.remove(te[Q])}n.remove(b)}let X=0;function ee(){X=0}function de(){return X}function Me(b){X=b}function We(){const b=X;return b>=s.maxTextures&&ze("WebGLTextures: Trying to use "+(b+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,b}function Z(b){const v=[];return v.push(b.wrapS),v.push(b.wrapT),v.push(b.wrapR||0),v.push(b.magFilter),v.push(b.minFilter),v.push(b.anisotropy),v.push(b.internalFormat),v.push(b.format),v.push(b.type),v.push(b.generateMipmaps),v.push(b.mipmapsAutoUpdate),v.push(b.premultiplyAlpha),v.push(b.flipY),v.push(b.unpackAlignment),v.push(b.colorSpace),v.join()}function fe(b,v){const F=n.get(b);if(b.isVideoTexture&&it(b),b.isRenderTargetTexture===!1&&b.isExternalTexture!==!0&&b.version>0&&F.__version!==b.version){const te=b.image;if(te===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(F,b,v);return}}else b.isExternalTexture&&(F.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+v)}function Se(b,v){const F=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&F.__version!==b.version){lt(F,b,v);return}else b.isExternalTexture&&(F.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+v)}function Ce(b,v){const F=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&F.__version!==b.version){lt(F,b,v);return}t.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+v)}function me(b,v){const F=n.get(b);if(b.version>0&&F.__version!==b.version){Ut(F,b,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+v)}const Oe={[Ts]:i.REPEAT,[Vn]:i.CLAMP_TO_EDGE,[Ua]:i.MIRRORED_REPEAT},_t={[Mt]:i.NEAREST,[Gr]:i.NEAREST_MIPMAP_NEAREST,[bl]:i.NEAREST_MIPMAP_LINEAR,[qt]:i.LINEAR,[Nu]:i.LINEAR_MIPMAP_NEAREST,[ji]:i.LINEAR_MIPMAP_LINEAR},Pe={[Bu]:i.NEVER,[nh]:i.ALWAYS,[zu]:i.LESS,[eh]:i.LEQUAL,[ku]:i.EQUAL,[th]:i.GEQUAL,[Hu]:i.GREATER,[Vu]:i.NOTEQUAL};function Je(b,v){let F=v.magFilter,te=v.minFilter;if(v.type===dn&&v.format!==qn&&v.format!==Hn&&e.has("OES_texture_float_linear")===!1&&((F!==Mt||te!==Mt&&te!==Gr)&&Gn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),F=Mt,te=te!==Mt&&te!==qt&&v.mipmaps.length>0?Gr:Mt),i.texParameteri(b,i.TEXTURE_WRAP_S,Oe[v.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,Oe[v.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,Oe[v.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,_t[F]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,_t[te]),v.compareFunction&&(i.texParameteri(b,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(b,i.TEXTURE_COMPARE_FUNC,Pe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Mt||v.minFilter!==bl&&v.minFilter!==ji||v.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const Q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(b,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function ut(b,v){let F=!1;b.__webglInit===void 0&&(b.__webglInit=!0,v.addEventListener("dispose",N),D(v));const te=v.source;let Q=g.get(te);Q===void 0&&(Q={},g.set(te,Q));const oe=Z(v);if(oe!==b.__cacheKey){Q[oe]===void 0&&(Q[oe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),Q[oe].usedTimes++;const ce=Q[b.__cacheKey];ce!==void 0&&(Q[b.__cacheKey].usedTimes--,ce.usedTimes===0&&z(v)),b.__cacheKey=oe,b.__webglTexture=Q[oe].texture}return F}function qe(b,v,F){return Math.floor(Math.floor(b/F)/v)}function Et(b,v,F,te){const oe=b.updateRanges;if(oe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,F,te,v.data);else{oe.sort((ye,R)=>ye.start-R.start);let ce=0;for(let ye=1;ye<oe.length;ye++){const R=oe[ce],q=oe[ye],ne=R.start+R.count,ae=qe(q.start,v.width,4),pe=qe(R.start,v.width,4);q.start<=ne+1&&ae===pe&&qe(q.start+q.count-1,v.width,4)===ae?R.count=Math.max(R.count,q.start+q.count-R.start):(++ce,oe[ce]=q)}oe.length=ce+1;const K=t.getParameter(i.UNPACK_ROW_LENGTH),$=t.getParameter(i.UNPACK_SKIP_PIXELS),le=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let ye=0,R=oe.length;ye<R;ye++){const q=oe[ye],ne=Math.floor(q.start/4),ae=Math.ceil(q.count/4),pe=ne%v.width,ge=Math.floor(ne/v.width),Ie=ae,ie=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,ge),t.texSubImage2D(i.TEXTURE_2D,0,pe,ge,Ie,ie,F,te,v.data)}b.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,K),t.pixelStorei(i.UNPACK_SKIP_PIXELS,$),t.pixelStorei(i.UNPACK_SKIP_ROWS,le)}}function lt(b,v,F){let te=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(te=i.TEXTURE_3D);const Q=ut(b,v),oe=v.source;t.bindTexture(te,b.__webglTexture,i.TEXTURE0+F);const ce=n.get(oe);if(oe.version!==ce.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+F),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const ie=et.getPrimaries(et.workingColorSpace),He=v.colorSpace===ii?null:et.getPrimaries(v.colorSpace),Te=v.colorSpace===ii||ie===He?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let $=y(v.image,!1,s.maxTextureSize);$=Ae(v,$);const le=r.convert(v.format,v.colorSpace),ye=r.convert(v.type);let R=E(v.internalFormat,le,ye,v.normalized,v.colorSpace,v.isVideoTexture);Je(te,v);let q;const ne=v.mipmaps,ae=v.isVideoTexture!==!0,pe=ce.__version===void 0||Q===!0,ge=oe.dataReady,Ie=S(v,$);if(v.isDepthTexture)R=f(v.format===Hn,v.type),pe&&(ae?t.texStorage2D(i.TEXTURE_2D,1,R,$.width,$.height):t.texImage2D(i.TEXTURE_2D,0,R,$.width,$.height,0,le,ye,null));else if(v.isDataTexture)if(ne.length>0){ae&&pe&&t.texStorage2D(i.TEXTURE_2D,Ie,R,ne[0].width,ne[0].height);for(let ie=0,He=ne.length;ie<He;ie++)q=ne[ie],ae?ge&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,q.width,q.height,le,ye,q.data):t.texImage2D(i.TEXTURE_2D,ie,R,q.width,q.height,0,le,ye,q.data);v.generateMipmaps=!1}else ae?(pe&&t.texStorage2D(i.TEXTURE_2D,Ie,R,$.width,$.height),ge&&Et(v,$,le,ye)):t.texImage2D(i.TEXTURE_2D,0,R,$.width,$.height,0,le,ye,$.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){ae&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,R,ne[0].width,ne[0].height,$.depth);for(let ie=0,He=ne.length;ie<He;ie++)if(q=ne[ie],v.format!==Pn)if(le!==null)if(ae){if(ge)if(v.layerUpdates.size>0){const Te=ec(q.width,q.height,v.format,v.type);for(const _e of v.layerUpdates){const Xe=q.data.subarray(_e*Te/q.data.BYTES_PER_ELEMENT,(_e+1)*Te/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,_e,q.width,q.height,1,le,Xe)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,q.width,q.height,$.depth,le,q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ie,R,q.width,q.height,$.depth,0,q.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ae?ge&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,q.width,q.height,$.depth,le,ye,q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ie,R,q.width,q.height,$.depth,0,le,ye,q.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{ae&&pe&&t.texStorage2D(i.TEXTURE_2D,Ie,R,ne[0].width,ne[0].height);for(let ie=0,He=ne.length;ie<He;ie++)q=ne[ie],v.format!==Pn?le!==null?ae?ge&&t.compressedTexSubImage2D(i.TEXTURE_2D,ie,0,0,q.width,q.height,le,q.data):t.compressedTexImage2D(i.TEXTURE_2D,ie,R,q.width,q.height,0,q.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?ge&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,q.width,q.height,le,ye,q.data):t.texImage2D(i.TEXTURE_2D,ie,R,q.width,q.height,0,le,ye,q.data)}else if(v.isDataArrayTexture)if(ae){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,R,$.width,$.height,$.depth),ge)if(v.layerUpdates.size>0){const ie=ec($.width,$.height,v.format,v.type);for(const He of v.layerUpdates){const Te=$.data.subarray(He*ie/$.data.BYTES_PER_ELEMENT,(He+1)*ie/$.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,He,$.width,$.height,1,le,ye,Te)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,le,ye,$.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,R,$.width,$.height,$.depth,0,le,ye,$.data);else if(v.isData3DTexture)ae?(pe&&t.texStorage3D(i.TEXTURE_3D,Ie,R,$.width,$.height,$.depth),ge&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,le,ye,$.data)):t.texImage3D(i.TEXTURE_3D,0,R,$.width,$.height,$.depth,0,le,ye,$.data);else if(v.isFramebufferTexture){if(pe)if(ae)t.texStorage2D(i.TEXTURE_2D,Ie,R,$.width,$.height);else{let ie=$.width,He=$.height;for(let Te=0;Te<Ie;Te++)t.texImage2D(i.TEXTURE_2D,Te,R,ie,He,0,le,ye,null),ie>>=1,He>>=1}}else if(v.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const ie=i.canvas;if(ie.getAttribute("content")!=="drawable"&&ie.setAttribute("content","drawable"),$.hasAttribute("drawable")||$.setAttribute("drawable",""),$.parentNode!==ie){ie.appendChild($),d.add(v),ie.onpaint=Xe=>{const St=Xe.changedElements;for(const gn of d)St.includes(gn.image)&&(gn.needsUpdate=!0)},ie.requestPaint();return}let He;try{He=ie.getElementImageDefaultSize($)}catch(Xe){if(Xe.name!=="InvalidStateError")throw Xe;ie.requestPaint();return}const Te=Math.ceil(He.width),_e=Math.ceil(He.height);if(Te===0||_e===0)return;(pe||b.__width!==Te||b.__height!==_e)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Te,_e,0,i.RGBA,i.UNSIGNED_BYTE,null),b.__width=Te,b.__height=_e),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,$,{width:Te,height:_e}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ne.length>0){if(ae&&pe){const ie=Ne(ne[0]);t.texStorage2D(i.TEXTURE_2D,Ie,R,ie.width,ie.height)}for(let ie=0,He=ne.length;ie<He;ie++)q=ne[ie],ae?ge&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,le,ye,q):t.texImage2D(i.TEXTURE_2D,ie,R,le,ye,q);v.generateMipmaps=!1}else if(ae){if(pe){const ie=Ne($);t.texStorage2D(i.TEXTURE_2D,Ie,R,ie.width,ie.height)}ge&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,le,ye,$)}else t.texImage2D(i.TEXTURE_2D,0,R,le,ye,$);C(v)&&v.mipmapsAutoUpdate===!0&&w(te),ce.__version=oe.version,v.onUpdate&&v.onUpdate(v)}b.__version=v.version}function Ut(b,v,F){if(v.image.length!==6)return;const te=ut(b,v),Q=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture,i.TEXTURE0+F);const oe=n.get(Q);if(Q.version!==oe.__version||te===!0){t.activeTexture(i.TEXTURE0+F);const ce=et.getPrimaries(et.workingColorSpace),K=v.colorSpace===ii?null:et.getPrimaries(v.colorSpace),$=v.colorSpace===ii||ce===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);const le=v.isCompressedTexture||v.image[0].isCompressedTexture,ye=v.image[0]&&v.image[0].isDataTexture,R=[];for(let _e=0;_e<6;_e++)!le&&!ye?R[_e]=y(v.image[_e],!0,s.maxCubemapSize):R[_e]=ye?v.image[_e].image:v.image[_e],R[_e]=Ae(v,R[_e]);const q=R[0],ne=r.convert(v.format,v.colorSpace),ae=r.convert(v.type);let pe=E(v.internalFormat,ne,ae,v.normalized,v.colorSpace);const ge=v.isVideoTexture!==!0,Ie=oe.__version===void 0||te===!0,ie=Q.dataReady;let He=S(v,q);Je(i.TEXTURE_CUBE_MAP,v);let Te;if(v.isDepthTexture){if(pe=f(v.format===Hn,v.type),Ie)if(ge)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,q.width,q.height);else for(let _e=0;_e<6;_e++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,q.width,q.height,0,ne,ae,null)}else if(le){ge&&Ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,He,pe,q.width,q.height);for(let _e=0;_e<6;_e++){Te=R[_e].mipmaps;for(let Xe=0;Xe<Te.length;Xe++){const St=Te[Xe];v.format!==Pn?ne!==null?ge?ie&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe,0,0,St.width,St.height,ne,St.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe,pe,St.width,St.height,0,St.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ge?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe,0,0,St.width,St.height,ne,ae,St.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe,pe,St.width,St.height,0,ne,ae,St.data)}}}else{if(Te=v.mipmaps,ge&&Ie){Te.length>0&&He++;const _e=Ne(R[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,He,pe,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(ye){ge?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,R[_e].width,R[_e].height,ne,ae,R[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,R[_e].width,R[_e].height,0,ne,ae,R[_e].data);for(let Xe=0;Xe<Te.length;Xe++){const gn=Te[Xe].image[_e].image;ge?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe+1,0,0,gn.width,gn.height,ne,ae,gn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe+1,pe,gn.width,gn.height,0,ne,ae,gn.data)}}else{ge?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,ne,ae,R[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,ne,ae,R[_e]);for(let Xe=0;Xe<Te.length;Xe++){const St=Te[Xe];ge?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe+1,0,0,ne,ae,St.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Xe+1,pe,ne,ae,St.image[_e])}}}C(v)&&v.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),oe.__version=Q.version,v.onUpdate&&v.onUpdate(v)}b.__version=v.version}function ct(b,v,F,te,Q,oe){const ce=r.convert(F.format,F.colorSpace),K=r.convert(F.type),$=E(F.internalFormat,ce,K,F.normalized,F.colorSpace),le=n.get(v),ye=n.get(F);if(ye.__renderTarget=v,!le.__hasExternalTextures){const R=Math.max(1,v.width>>oe),q=Math.max(1,v.height>>oe);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,oe,$,R,q,v.depth,0,ce,K,null):t.texImage2D(Q,oe,$,R,q,0,ce,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,b),re(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,Q,ye.__webglTexture,0,nt(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,Q,ye.__webglTexture,oe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function $t(b,v,F){if(i.bindRenderbuffer(i.RENDERBUFFER,b),v.depthBuffer){const te=v.depthTexture,Q=te&&te.isDepthTexture?te.type:null,oe=f(v.stencilBuffer,Q),ce=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;re(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(v),oe,v.width,v.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(v),oe,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,oe,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ce,i.RENDERBUFFER,b)}else{const te=v.textures;for(let Q=0;Q<te.length;Q++){const oe=te[Q],ce=r.convert(oe.format,oe.colorSpace),K=r.convert(oe.type),$=E(oe.internalFormat,ce,K,oe.normalized,oe.colorSpace);re(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(v),$,v.width,v.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(v),$,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,$,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function wt(b,v,F){const te=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,b),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Q=n.get(v.depthTexture);Q.__renderTarget=v;const oe=te?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||oe.width!==v.width||oe.height!==v.height)&&(oe.width=v.width,oe.height=v.height,v.depthTexture.needsUpdate=!0),te?me(v.depthTexture,0):fe(v.depthTexture,0);const ce=Q.__webglTexture,K=nt(v),$=te?i.TEXTURE_CUBE_MAP_POSITIVE_X+F:i.TEXTURE_2D,le=v.depthTexture.format===Hn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===qn)re(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,$,ce,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,le,$,ce,0);else if(v.depthTexture.format===Hn)re(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,$,ce,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,le,$,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ct(b){const v=n.get(b),F=b.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==b.depthTexture){const te=b.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),te){const Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,te.removeEventListener("dispose",Q)};te.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=te}if(b.depthTexture&&!v.__autoAllocateDepthBuffer)if(F)for(let te=0;te<6;te++)wt(v.__webglFramebuffer[te],b,te);else b.texture.mipmaps.length>0?wt(v.__webglFramebuffer[0],b,0):wt(v.__webglFramebuffer,b,0);else if(F){v.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[te]),v.__webglDepthbuffer[te]===void 0)v.__webglDepthbuffer[te]=i.createRenderbuffer(),$t(v.__webglDepthbuffer[te],b,!1);else{const Q=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,oe),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,oe)}}else if(b.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),$t(v.__webglDepthbuffer,b,!1);else{const Q=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,oe),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,oe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Vt(b,v,F){const te=n.get(b);v!==void 0&&ct(te.__webglFramebuffer,b,b.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Ct(b)}function Y(b){const v=b.texture,F=n.get(b),te=n.get(v);b.addEventListener("dispose",B),D(b);const Q=b.textures,oe=b.isWebGLCubeRenderTarget===!0,ce=Q.length>1;if(ce||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=v.version,a.memory.textures++),oe){F.__webglFramebuffer=[];for(let K=0;K<6;K++)if(v.mipmaps.length>0){F.__webglFramebuffer[K]=[];for(let $=0;$<v.mipmaps.length;$++)F.__webglFramebuffer[K][$]=i.createFramebuffer()}else F.__webglFramebuffer[K]=i.createFramebuffer()}else{if(v.mipmaps.length>0){F.__webglFramebuffer=[];for(let K=0;K<v.mipmaps.length;K++)F.__webglFramebuffer[K]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(ce)for(let K=0,$=Q.length;K<$;K++){const le=n.get(Q[K]);le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture(),a.memory.textures++)}if(b.samples>0&&re(b)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let K=0;K<Q.length;K++){const $=Q[K];F.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[K]);const le=r.convert($.format,$.colorSpace),ye=r.convert($.type),R=E($.internalFormat,le,ye,$.normalized,$.colorSpace,b.isXRRenderTarget===!0),q=nt(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,R,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,F.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),$t(F.__webglDepthRenderbuffer,b,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(oe){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Je(i.TEXTURE_CUBE_MAP,v);for(let K=0;K<6;K++)if(v.mipmaps.length>0)for(let $=0;$<v.mipmaps.length;$++)ct(F.__webglFramebuffer[K][$],b,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,$);else ct(F.__webglFramebuffer[K],b,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);C(v)?w(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(ce){for(let K=0,$=Q.length;K<$;K++){const le=Q[K],ye=n.get(le);let R=i.TEXTURE_2D;(b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(R=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(R,ye.__webglTexture),Je(R,le),ct(F.__webglFramebuffer,b,le,i.COLOR_ATTACHMENT0+K,R,0),C(le)&&w(R)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(K=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,te.__webglTexture),Je(K,v),v.mipmaps.length>0)for(let $=0;$<v.mipmaps.length;$++)ct(F.__webglFramebuffer[$],b,v,i.COLOR_ATTACHMENT0,K,$);else ct(F.__webglFramebuffer,b,v,i.COLOR_ATTACHMENT0,K,0);C(v)?w(K):v.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}b.depthBuffer&&Ct(b)}function T(b){const v=b.textures;for(let F=0,te=v.length;F<te;F++){const Q=v[F];if(C(Q)&&Q.mipmapsAutoUpdate===!0){const oe=A(b),ce=n.get(Q).__webglTexture;t.bindTexture(oe,ce),w(oe),t.unbindTexture()}}}const De=[];function ke(b){if(b.samples>0){if(re(b)===!1){const v=b.textures,F=b.width,te=b.height;let Q=i.COLOR_BUFFER_BIT;const oe=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=n.get(b),K=v.length>1;if(K)for(let le=0;le<v.length;le++)t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer),b.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let le=0;le<v.length;le++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ce.__webglColorRenderbuffer[le]);const ye=n.get(v[le]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ye,0)}i.blitFramebuffer(0,0,F,te,0,0,F,te,Q,i.NEAREST),l===!0&&(De.length=0,De.push(i.COLOR_ATTACHMENT0+le),b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&De.push(oe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,De))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let le=0;le<v.length;le++){t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,ce.__webglColorRenderbuffer[le]);const ye=n.get(v[le]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,ye,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&l){const v=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function nt(b){return Math.min(s.maxSamples,b.samples)}function re(b){const v=n.get(b);return b.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function it(b){const v=a.render.frame;h.get(b)!==v&&(h.set(b,v),b.update())}function Ae(b,v){const F=b.colorSpace,te=b.format,Q=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||F!==Tr&&F!==ii&&(et.getTransfer(F)===ot?(te!==Pn||Q!==rn)&&ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):rt("WebGLTextures: Unsupported texture color space:",F)),v}function Ne(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(c.width=b.naturalWidth||b.width,c.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(c.width=b.displayWidth,c.height=b.displayHeight):(c.width=b.width,c.height=b.height),c}this.allocateTextureUnit=We,this.resetTextureUnits=ee,this.getTextureUnits=de,this.setTextureUnits=Me,this.setTexture2D=fe,this.setTexture2DArray=Se,this.setTexture3D=Ce,this.setTextureCube=me,this.rebindTextures=Vt,this.setupRenderTarget=Y,this.updateRenderTargetMipmap=T,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=Ct,this.setupFrameBufferTexture=ct,this.useMultisampledRTT=re,this.dispose=G}function bg(i,e){function t(n,s=ii){let r;const a=et.getTransfer(s);if(n===rn)return i.UNSIGNED_BYTE;if(n===To)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ao)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Zc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Jc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Kc)return i.BYTE;if(n===$c)return i.SHORT;if(n===As)return i.UNSIGNED_SHORT;if(n===wo)return i.INT;if(n===In)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===Nn)return i.HALF_FLOAT;if(n===Qc)return i.ALPHA;if(n===jc)return i.RGB;if(n===Pn)return i.RGBA;if(n===qn)return i.DEPTH_COMPONENT;if(n===Hn)return i.DEPTH_STENCIL;if(n===Ro)return i.RED;if(n===Co)return i.RED_INTEGER;if(n===wi)return i.RG;if(n===Lo)return i.RG_INTEGER;if(n===Po)return i.RGBA_INTEGER;if(n===mr||n===gr||n===_r||n===vr)if(a===ot)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===mr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===mr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Fa||n===Oa||n===Ba||n===za)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Fa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Oa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ba)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===za)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ka||n===Ha||n===Va||n===Ga||n===Wa||n===Er||n===Xa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ka||n===Ha)return a===ot?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Va)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ga)return r.COMPRESSED_R11_EAC;if(n===Wa)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Er)return r.COMPRESSED_RG11_EAC;if(n===Xa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ya||n===qa||n===Ka||n===$a||n===Za||n===Ja||n===Qa||n===ja||n===eo||n===to||n===no||n===io||n===so||n===ro)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ya)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===qa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ka)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===$a)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Za)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ja)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Qa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ja)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===eo)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===to)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===no)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===io)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===so)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ro)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ao||n===oo||n===lo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ao)return a===ot?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===oo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===lo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===co||n===ho||n===wr||n===uo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===co)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ho)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===uo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===es?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Eg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wg=`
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

}`;class Tg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new dh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Ti({vertexShader:Eg,fragmentShader:wg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new kt(new Is(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ag extends Ai{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,g=null,_=null;const M=typeof XRWebGLBinding<"u",m=new Tg,p={},y=t.getContextAttributes();let C=null,w=null;const A=[],E=[],f=new Ze;let S=null,D=null;const L=new bn;L.viewport=new gt;const N=new bn;N.viewport=new gt;const B=[L,N],I=new Nd;let V=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let fe=A[Z];return fe===void 0&&(fe=new ea,A[Z]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(Z){let fe=A[Z];return fe===void 0&&(fe=new ea,A[Z]=fe),fe.getGripSpace()},this.getHand=function(Z){let fe=A[Z];return fe===void 0&&(fe=new ea,A[Z]=fe),fe.getHandSpace()};function J(Z){const fe=E.indexOf(Z.inputSource);if(fe===-1)return;const Se=A[fe];Se!==void 0&&(Se.update(Z.inputSource,Z.frame,c||a),Se.dispatchEvent({type:Z.type,data:Z.inputSource}))}function z(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",j);for(let Z=0;Z<A.length;Z++){const fe=E[Z];fe!==null&&(E[Z]=null,A[Z].disconnect(fe))}V=null,G=null,m.reset();for(const Z in p)delete p[Z];if(e.setRenderTarget(C),g=null,u=null,d=null,s=null,w=null,We.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(f.width,f.height,!1),D!==null){const Z=D.camera;Z.fov=D.fov,Z.zoom=D.zoom,Z.updateProjectionMatrix(),D=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:g},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(C=e.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",z),s.addEventListener("inputsourceschange",j),y.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(f),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,Ce=null,me=null;y.depth&&(me=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=y.stencil?Hn:qn,Ce=y.stencil?es:In);const Oe={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Oe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),w=new Dn(u.textureWidth,u.textureHeight,{format:Pn,type:rn,depthTexture:new ts(u.textureWidth,u.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const Se={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,Se),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),w=new Dn(g.framebufferWidth,g.framebufferHeight,{format:Pn,type:rn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),We.setContext(s),We.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function j(Z){for(let fe=0;fe<Z.removed.length;fe++){const Se=Z.removed[fe],Ce=E.indexOf(Se);Ce>=0&&(E[Ce]=null,A[Ce].disconnect(Se))}for(let fe=0;fe<Z.added.length;fe++){const Se=Z.added[fe];let Ce=E.indexOf(Se);if(Ce===-1){for(let Oe=0;Oe<A.length;Oe++)if(Oe>=E.length){E.push(Se),Ce=Oe;break}else if(E[Oe]===null){E[Oe]=Se,Ce=Oe;break}if(Ce===-1)break}const me=A[Ce];me&&me.connect(Se)}}function X(Z,fe){fe===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(fe.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let fe=Z.near,Se=Z.far;m.texture!==null&&(m.depthNear>0&&(fe=m.depthNear),m.depthFar>0&&(Se=m.depthFar)),I.near=N.near=L.near=fe,I.far=N.far=L.far=Se,(V!==I.near||G!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),V=I.near,G=I.far),I.layers.mask=Z.layers.mask|6,L.layers.mask=I.layers.mask&-5,N.layers.mask=I.layers.mask&-3;const Ce=Z.parent,me=I.cameras;X(I,Ce);for(let Oe=0;Oe<me.length;Oe++)X(me[Oe],Ce);I.projectionMatrix.copy(L.projectionMatrix),I.projectionMatrixInverse.copy(L.projectionMatrixInverse),D===null&&Z.isPerspectiveCamera&&(D={camera:Z,fov:Z.fov,zoom:Z.zoom}),ee(Z,I,Ce)};function ee(Z,fe,Se){Se===null?Z.matrix.copy(fe.matrixWorld):(Z.matrix.copy(Se.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(fe.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(fe.projectionMatrix),Z.projectionMatrixInverse.copy(fe.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=po*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(u===null&&g===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(I)},this.getCameraTexture=function(Z){return p[Z]};let de=null;function Me(Z,fe){if(h=fe.getViewerPose(c||a),_=fe,h!==null){const Se=h.views;g!==null&&(e.setRenderTargetFramebuffer(w,g.framebuffer),e.setRenderTarget(w));let Ce=!1;Se.length!==I.cameras.length&&(I.cameras.length=0,Ce=!0);for(let Pe=0;Pe<Se.length;Pe++){const Je=Se[Pe];let ut=null;if(g!==null)ut=g.getViewport(Je);else{const Et=d.getViewSubImage(u,Je);ut=Et.viewport,Pe===0&&(e.setRenderTargetTextures(w,Et.colorTexture,Et.depthStencilTexture),e.setRenderTarget(w))}let qe=B[Pe];qe===void 0&&(qe=new bn,qe.layers.enable(Pe),qe.viewport=new gt,B[Pe]=qe),qe.matrix.fromArray(Je.transform.matrix),qe.matrix.decompose(qe.position,qe.quaternion,qe.scale),qe.projectionMatrix.fromArray(Je.projectionMatrix),qe.projectionMatrixInverse.copy(qe.projectionMatrix).invert(),qe.viewport.set(ut.x,ut.y,ut.width,ut.height),Pe===0&&(I.matrix.copy(qe.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Ce===!0&&I.cameras.push(qe)}const me=s.enabledFeatures;if(me&&me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){d=n.getBinding();const Pe=d.getDepthInformation(Se[0]);Pe&&Pe.isValid&&Pe.texture&&m.init(Pe,s.renderState)}if(me&&me.includes("camera-access")&&M){e.state.unbindTexture(),d=n.getBinding();for(let Pe=0;Pe<Se.length;Pe++){const Je=Se[Pe].camera;if(Je){let ut=p[Je];ut||(ut=new dh,p[Je]=ut);const qe=d.getCameraImage(Je);ut.sourceTexture=qe}}}}for(let Se=0;Se<A.length;Se++){const Ce=E[Se],me=A[Se];Ce!==null&&me!==void 0&&me.update(Ce,fe,c||a)}de&&de(Z,fe),fe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:fe}),_=null}const We=new _h;We.setAnimationLoop(Me),this.setAnimationLoop=function(Z){de=Z},this.dispose=function(){}}}const Rg=new ft,Rh=new Be;Rh.set(-1,0,0,0,1,0,0,0,1);function Cg(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,fh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,C,w){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&g(m,p,w)):p.isMeshMatcapMaterial?(r(m,p),_(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),M(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,y,C):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Qt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Qt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=e.get(p),C=y.envMap,w=y.envMapRotation;C&&(m.envMap.value=C,m.envMapRotation.value.setFromMatrix4(Rg.makeRotationFromEuler(w)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Rh),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,C){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=C*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function g(m,p,y){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function M(m,p){const y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Lg(i,e,t,n){let s={},r={};function a(y,C){const w=C.program;n.uniformBlockBinding(y,w,s[y.id])}function o(y,C){let w=s[y.id];w===void 0&&(_(y),w=l(y),s[y.id]=w,y.addEventListener("dispose",m));const A=C.program;n.updateUBOMapping(y,A);const E=e.render.frame;r[y.id]!==E&&(c(y),r[y.id]=E)}function l(y){const C=i.createBuffer(),w=y.__size,A=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,C),i.bufferData(i.UNIFORM_BUFFER,w,A),i.bindBuffer(i.UNIFORM_BUFFER,null),C}function c(y){const C=s[y.id],w=y.uniforms,A=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,C);for(let E=0,f=w.length;E<f;E++){const S=w[E];if(Array.isArray(S))for(let D=0,L=S.length;D<L;D++)h(S[D],E,D,A);else h(S,E,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,C,w,A){if(u(y,C,w,A)===!0){const E=y.__offset,f=y.value;if(Array.isArray(f)){let S=0;for(let D=0;D<f.length;D++){const L=f[D],N=M(L,!0);d(L,y.__data,S),S+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else d(f,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,y.__data)}}function d(y,C,w){typeof y=="number"||typeof y=="boolean"?C[w]=y:y.isMatrix3?(C[w]=y.elements[0],C[w+1]=y.elements[1],C[w+2]=y.elements[2],C[w+3]=0,C[w+4]=y.elements[3],C[w+5]=y.elements[4],C[w+6]=y.elements[5],C[w+7]=0,C[w+8]=y.elements[6],C[w+9]=y.elements[7],C[w+10]=y.elements[8],C[w+11]=0):ArrayBuffer.isView(y)?C.set(y.subarray(0,C.length-w),w):y.toArray(C,w)}function u(y,C,w,A){const E=y.value,f=C+"_"+w;if(Array.isArray(E)){A[f]===void 0&&(A[f]=[]);const S=A[f];let D=!1;for(let L=0;L<E.length;L++)g(E[L],S,L)===!0&&(D=!0);return D}return g(E,A,f)}function g(y,C,w){if(C[w]===void 0)return typeof y=="number"||typeof y=="boolean"?C[w]=y:ArrayBuffer.isView(y)?C[w]=y.slice():C[w]=y.clone(),!0;{const A=C[w];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return C[w]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function _(y){const C=y.uniforms;let w=0;const A=16;for(let f=0,S=C.length;f<S;f++){const D=Array.isArray(C[f])?C[f]:[C[f]];for(let L=0,N=D.length;L<N;L++){const B=D[L],I=Array.isArray(B.value)?B.value:[B.value],V=Array.isArray(C[f])||Array.isArray(B.value);let G=w;for(let z=0,j=I.length;z<j;z++){const X=I[z],ee=M(X,V),de=w%A,Me=de%ee.boundary,We=de+Me;w+=Me,We!==0&&A-We<ee.storage&&(w+=A-We),z===0&&(G=w),w+=ee.storage}const J=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new J((w-G)/Float32Array.BYTES_PER_ELEMENT),B.__offset=G}}const E=w%A;return E>0&&(w+=A-E),y.__size=w,y.__cache={},this}function M(y,C){const w={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(w.boundary=4,w.storage=4):y.isVector2?(w.boundary=8,w.storage=8):y.isVector3||y.isColor?(w.boundary=16,w.storage=12):y.isVector4?(w.boundary=16,w.storage=16):y.isMatrix3?(w.boundary=16,w.storage=48):y.isMatrix4?(w.boundary=16,w.storage=64):y.isTexture?ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(w.boundary=16,w.storage=y.byteLength):ze("WebGLRenderer: Unsupported uniform value type.",y),C===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function m(y){const C=y.target;C.removeEventListener("dispose",m),i.deleteBuffer(s[C.id]),delete s[C.id],delete r[C.id]}function p(){for(const y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:p}}const Pg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Rn=null;function Dg(){return Rn===null&&(Rn=new ch(Pg,16,16,wi,Nn),Rn.name="DFG_LUT",Rn.minFilter=qt,Rn.magFilter=qt,Rn.wrapS=Vn,Rn.wrapT=Vn,Rn.generateMipmaps=!1,Rn.needsUpdate=!0),Rn}class Ig{constructor(e={}){const{canvas:t=Xu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:g=rn}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;const M=g,m=new Set([Po,Lo,Co]),p=new Set([rn,In,As,es,To,Ao]),y=new Uint32Array(4),C=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]};let A=null,E=null;const f=[],S=[];let D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const L=this;let N=!1,B=null,I=null,V=null,G=null;this._outputColorSpace=sn;let J=0,z=0,j=null,X=-1,ee=null;const de=new gt,Me=new gt;let We=null;const Z=new $e(0);let fe=0,Se=t.width,Ce=t.height,me=1,Oe=null,_t=null;const Pe=new gt(0,0,Se,Ce),Je=new gt(0,0,Se,Ce);let ut=!1;const qe=new Cs,Et=new Uo;let lt=!1,Ut=!1;const ct=new ft,$t=new H,wt=new gt,Ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Vt=!1;function Y(){return j===null?me:1}let T=n;function De(x,P){return t.getContext(x,P)}let ke,nt,re,it,Ae,Ne,b,v,F,te,Q,oe,ce,K,$,le,ye,R,q,ne,ae,pe,ge;try{const x={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${bo}`),t.addEventListener("webglcontextlost",He,!1),t.addEventListener("webglcontextrestored",Te,!1),t.addEventListener("webglcontextcreationerror",_e,!1),T===null){const P="webgl2";if(T=De(P,x),T===null)throw De(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(x){throw t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),rt("WebGLRenderer: "+x.message),x}function Ie(){ke=new Fm(T),ke.init(),ae=new bg(T,ke),nt=new wm(T,ke,e,ae),re=new Sg(T,ke),nt.reversedDepthBuffer&&u&&re.buffers.depth.setReversed(!0),I=T.createFramebuffer(),V=T.createFramebuffer(),G=T.createFramebuffer(),it=new zm(T),Ae=new og,Ne=new yg(T,ke,re,Ae,nt,ae,it),b=new Um(L),v=new Fd(T),pe=new bm(T,v),F=new Om(T,v,it,pe),te=new Hm(T,F,v,pe,it),R=new km(T,nt,Ne),$=new Tm(Ae),Q=new ag(L,b,ke,nt,pe,$),oe=new Cg(L,Ae),ce=new cg,K=new mg(ke),ye=new ym(L,b,re,te,_,l),le=new Mg(L,te,nt),ge=new Lg(T,it,nt,re),q=new Em(T,ke,it),ne=new Bm(T,ke,it),it.programs=Q.programs,L.capabilities=nt,L.extensions=ke,L.properties=Ae,L.renderLists=ce,L.shadowMap=le,L.state=re,L.info=it}M!==rn&&(D=new Gm(M,t.width,t.height,o,s,r));const ie=new Ag(L,T);this.xr=ie,this.getContext=function(){return T},this.getContextAttributes=function(){return T.getContextAttributes()},this.forceContextLoss=function(){const x=ke.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=ke.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(x){x===void 0||x===me||(me=x,this.setSize(Se,Ce,!1))},this.getSize=function(x){return x.set(Se,Ce)},this.setSize=function(x,P,W=!0){if(ie.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}Se=x,Ce=P,t.width=Math.floor(x*me),t.height=Math.floor(P*me),W===!0&&(t.style.width=x+"px",t.style.height=P+"px"),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,x,P)},this.getDrawingBufferSize=function(x){return x.set(Se*me,Ce*me).floor()},this.setDrawingBufferSize=function(x,P,W){Se=x,Ce=P,me=W,t.width=Math.floor(x*W),t.height=Math.floor(P*W),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,x,P)},this.setEffects=function(x){if(M===rn){rt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(x){for(let P=0;P<x.length;P++)if(x[P].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(x||[])},this.getCurrentViewport=function(x){return x.copy(de)},this.getViewport=function(x){return x.copy(Pe)},this.setViewport=function(x,P,W,O){x.isVector4?Pe.set(x.x,x.y,x.z,x.w):Pe.set(x,P,W,O),re.viewport(de.copy(Pe).multiplyScalar(Y()).round())},this.getScissor=function(x){return x.copy(Je)},this.setScissor=function(x,P,W,O){x.isVector4?Je.set(x.x,x.y,x.z,x.w):Je.set(x,P,W,O),re.scissor(Me.copy(Je).multiplyScalar(Y()).round())},this.getScissorTest=function(){return ut},this.setScissorTest=function(x){re.setScissorTest(ut=x)},this.setOpaqueSort=function(x){Oe=x},this.setTransparentSort=function(x){_t=x},this.getClearColor=function(x){return x.copy(ye.getClearColor())},this.setClearColor=function(){ye.setClearColor(...arguments)},this.getClearAlpha=function(){return ye.getClearAlpha()},this.setClearAlpha=function(){ye.setClearAlpha(...arguments)},this.clear=function(x=!0,P=!0,W=!0){let O=0;if(x){let k=!1;if(j!==null){const he=j.texture.format;k=m.has(he)}if(k){const he=j.texture.type,be=p.has(he),ue=ye.getClearColor(),xe=ye.getClearAlpha(),Re=ue.r,Ue=ue.g,Qe=ue.b;be?(y[0]=Re,y[1]=Ue,y[2]=Qe,y[3]=xe,T.clearBufferuiv(T.COLOR,0,y)):(C[0]=Re,C[1]=Ue,C[2]=Qe,C[3]=xe,T.clearBufferiv(T.COLOR,0,C))}else O|=T.COLOR_BUFFER_BIT}P&&(O|=T.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(O|=T.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O!==0&&T.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(x){x.setRenderer(this),B=x},this.dispose=function(){t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),D!==null&&D.dispose(),ye.dispose(),ce.dispose(),K.dispose(),Ne.dispose(),Ae.dispose(),b.dispose(),te.dispose(),F.dispose(),pe.dispose(),ge.dispose(),Q.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",$o),ie.removeEventListener("sessionend",Zo),ci.stop()};function He(x){x.preventDefault(),Al("WebGLRenderer: Context Lost."),N=!0}function Te(){Al("WebGLRenderer: Context Restored."),N=!1;const x=it.autoReset,P=le.enabled,W=le.autoUpdate,O=le.needsUpdate,k=le.type;Ie(),it.autoReset=x,le.enabled=P,le.autoUpdate=W,le.needsUpdate=O,le.type=k}function _e(x){rt("WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Xe(x){const P=x.target;P.removeEventListener("dispose",Xe),St(P)}function St(x){gn(x),Ae.remove(x)}function gn(x){const P=Ae.get(x).programs;P!==void 0&&(P.forEach(function(W){Q.releaseProgram(W)}),(x.isShaderMaterial||x.isNodeMaterial)&&Q.releaseShaderCache(x))}this.renderBufferDirect=function(x,P,W,O,k,he){P===null&&(P=Ct);const be=k.isMesh&&k.matrixWorld.determinantAffine()<0,ue=Fh(x,P,W,O,k);re.setMaterial(O,be);let xe=W.index,Re=1;if(O.wireframe===!0){if(xe=F.getWireframeAttribute(W),xe===void 0)return;Re=2}const Ue=W.drawRange,Qe=W.attributes.position;let we=Ue.start*Re,Ke=(Ue.start+Ue.count)*Re;he!==null&&(we=Math.max(we,he.start*Re),Ke=Math.min(Ke,(he.start+he.count)*Re)),xe!==null?(we=Math.max(we,0),Ke=Math.min(Ke,xe.count)):Qe!=null&&(we=Math.max(we,0),Ke=Math.min(Ke,Qe.count));const xt=Ke-we;if(xt<0||xt===1/0)return;pe.setup(k,O,ue,W,xe);let dt,ht=q;if(xe!==null&&(dt=v.get(xe),ht=ne,ht.setIndex(dt)),k.isMesh)O.wireframe===!0?(re.setLineWidth(O.wireframeLinewidth*Y()),ht.setMode(T.LINES)):ht.setMode(T.TRIANGLES);else if(k.isLine){let Ft=O.linewidth;Ft===void 0&&(Ft=1),re.setLineWidth(Ft*Y()),k.isLineSegments?ht.setMode(T.LINES):k.isLineLoop?ht.setMode(T.LINE_LOOP):ht.setMode(T.LINE_STRIP)}else k.isPoints?ht.setMode(T.POINTS):k.isSprite&&ht.setMode(T.TRIANGLES);if(k.isBatchedMesh)if(ke.get("WEBGL_multi_draw"))ht.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ft=k._multiDrawStarts,Ee=k._multiDrawCounts,Gt=k._multiDrawCount,st=xe?v.get(xe).bytesPerElement:1,hi=Ae.get(O).currentProgram.getUniforms();for(let Ot=0;Ot<Gt;Ot++)hi.setValue(T,"_gl_DrawID",Ot),ht.render(Ft[Ot]/st,Ee[Ot])}else if(k.isInstancedMesh)ht.renderInstances(we,xt,k.count);else if(W.isInstancedBufferGeometry){const Ft=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ee=Math.min(W.instanceCount,Ft);ht.renderInstances(we,xt,Ee)}else ht.render(we,xt)};function Ko(x,P,W,O){B!==null&&x.isNodeMaterial&&B.setObject(O,x),lt===!0&&$.setState(x,W,!1),x.transparent===!0&&x.side===kn&&x.forceSinglePass===!1?(x.side=Qt,x.needsUpdate=!0,os(x,P,O),x.side=bi,x.needsUpdate=!0,os(x,P,O),x.side=kn):os(x,P,O)}this.compile=function(x,P,W=null){W===null&&(W=x),B!==null&&B.renderStart(x,P,W),E=K.get(W),E.init(P),S.push(E),W.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),x!==W&&x.traverseVisible(function(k){k.isLight&&k.layers.test(P.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),E.setupLights(),B!==null&&B.updateLights(E.state.lightsArray),Ut=this.localClippingEnabled,lt=$.init(this.clippingPlanes,Ut),lt===!0&&$.setGlobalState(this.clippingPlanes,P),B!==null&&le.render(E.state.shadowsArray,W,P);const O=new Set;return x.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const he=k.material;if(he)if(Array.isArray(he))for(let be=0;be<he.length;be++){const ue=he[be];Ko(ue,W,P,k),O.add(ue)}else Ko(he,W,P,k),O.add(he)}),E=S.pop(),B!==null&&B.renderEnd(),O},this.compileAsync=function(x,P,W=null){const O=this.compile(x,P,W);return new Promise(k=>{function he(){if(O.forEach(function(be){const xe=Ae.get(be).currentProgram;(xe===void 0||xe.isReady())&&O.delete(be)}),O.size===0){k(x);return}setTimeout(he,10)}ke.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let Fr=null;function Nh(x){Fr&&Fr(x)}function $o(){ci.stop()}function Zo(){ci.start()}const ci=new _h;ci.setAnimationLoop(Nh),typeof self<"u"&&ci.setContext(self),this.setAnimationLoop=function(x){Fr=x,ie.setAnimationLoop(x),x===null?ci.stop():ci.start()},ie.addEventListener("sessionstart",$o),ie.addEventListener("sessionend",Zo),this.render=function(x,P){if(P!==void 0&&P.isCamera!==!0){rt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;B!==null&&B.renderStart(x,P);const W=ie.enabled===!0&&ie.isPresenting===!0,O=D!==null&&(j===null||W)&&D.begin(L,j);if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(P),P=ie.getCamera()),x.isScene===!0&&x.onBeforeRender(L,x,P,j),E=K.get(x,S.length),E.init(P),E.state.textureUnits=Ne.getTextureUnits(),S.push(E),ct.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?Et.setFromArrayCamera(P):qe.setFromProjectionMatrix(ct,En,P.reversedDepth),Ut=this.localClippingEnabled,lt=$.init(this.clippingPlanes,Ut),A=ce.get(x,f.length),A.init(),f.push(A),this.info.render.frame++,ie.enabled===!0&&ie.isPresenting===!0){const be=L.xr.getDepthSensingMesh();be!==null&&Or(be,P,-1/0,L.sortObjects)}Or(x,P,0,L.sortObjects),A.finish(),B!==null&&B.updateLights(E.state.lightsArray),L.sortObjects===!0&&A.sort(Oe,_t),Vt=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Vt&&ye.addToRenderList(A,x),this.info.autoReset===!0&&this.info.reset(),lt===!0&&$.beginShadows();const k=E.state.shadowsArray;if(le.render(k,x,P),lt===!0&&$.endShadows(),(O&&D.hasRenderPass())===!1){const be=A.opaque,ue=A.transmissive;if(E.setupLights(),P.isArrayCamera){const xe=P.cameras;if(ue.length>0)for(let Re=0,Ue=xe.length;Re<Ue;Re++){const Qe=xe[Re];Qo(be,ue,x,Qe)}Vt&&ye.render(x);for(let Re=0,Ue=xe.length;Re<Ue;Re++){const Qe=xe[Re];Jo(A,x,Qe,Qe.viewport)}}else ue.length>0&&Qo(be,ue,x,P),Vt&&ye.render(x),Jo(A,x,P)}j!==null&&z===0&&(Ne.updateMultisampleRenderTarget(j),Ne.updateRenderTargetMipmap(j)),O&&D.end(L),x.isScene===!0&&x.onAfterRender(L,x,P),pe.resetDefaultState(),X=-1,ee=null,S.pop(),S.length>0?(E=S[S.length-1],Ne.setTextureUnits(E.state.textureUnits),lt===!0&&$.setGlobalState(L.clippingPlanes,E.state.camera)):E=null,f.pop(),f.length>0?A=f[f.length-1]:A=null,B!==null&&B.renderEnd()};function Or(x,P,W,O){if(x.visible===!1)return;if(x.layers.test(P.layers)){if(x.isGroup)W=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(P);else if(x.isLight)E.pushLight(x),x.castShadow&&E.pushShadow(x);else if(x.isSprite){const be=P.isArrayCamera?Et:qe;if(!x.frustumCulled||x.intersectsFrustum(be)){O&&wt.setFromMatrixPosition(x.matrixWorld).applyMatrix4(ct);const ue=te.update(x),xe=x.material;xe.visible&&A.push(x,ue,xe,W,wt.z,null,P)}}else if(x.isMesh||x.isLine||x.isPoints){const be=P.isArrayCamera?Et:qe;if(!x.frustumCulled||x.intersectsFrustum(be)){const ue=te.update(x),xe=x.material;if(O&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),wt.copy(x.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),wt.copy(ue.boundingSphere.center)),wt.applyMatrix4(x.matrixWorld).applyMatrix4(ct)),Array.isArray(xe)){const Re=ue.groups;for(let Ue=0,Qe=Re.length;Ue<Qe;Ue++){const we=Re[Ue],Ke=xe[we.materialIndex];Ke&&Ke.visible&&A.push(x,ue,Ke,W,wt.z,we,P)}}else xe.visible&&A.push(x,ue,xe,W,wt.z,null,P)}}}const he=x.children;for(let be=0,ue=he.length;be<ue;be++)Or(he[be],P,W,O)}function Jo(x,P,W,O){const{opaque:k,transmissive:he,transparent:be}=x;E.setupLightsView(W),lt===!0&&$.setGlobalState(L.clippingPlanes,W),O&&re.viewport(de.copy(O)),k.length>0&&Ns(k,P,W),he.length>0&&Ns(he,P,W),be.length>0&&Ns(be,P,W),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function Qo(x,P,W,O){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[O.id]===void 0){const we=ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[O.id]=new Dn(1,1,{generateMipmaps:!0,type:we?Nn:rn,minFilter:ji,samples:Math.max(4,nt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:et.workingColorSpace})}const he=E.state.transmissionRenderTarget[O.id],be=O.viewport||de;he.setSize(be.z*L.transmissionResolutionScale,be.w*L.transmissionResolutionScale);const ue=L.getRenderTarget(),xe=L.getActiveCubeFace(),Re=L.getActiveMipmapLevel();L.setRenderTarget(he),L.getClearColor(Z),fe=L.getClearAlpha(),fe<1&&L.setClearColor(16777215,.5),L.clear(),Vt&&ye.render(W);const Ue=L.toneMapping;L.toneMapping=Xn;const Qe=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),E.setupLightsView(O),lt===!0&&$.setGlobalState(L.clippingPlanes,O),Ns(x,W,O),Ne.updateMultisampleRenderTarget(he),Ne.updateRenderTargetMipmap(he),ke.has("WEBGL_multisampled_render_to_texture")===!1){let we=!1;for(let Ke=0,xt=P.length;Ke<xt;Ke++){const dt=P[Ke],{object:ht,geometry:Ft,material:Ee,group:Gt}=dt;if(Ee.side===kn&&ht.layers.test(O.layers)){const st=Ee.side;Ee.side=Qt,Ee.needsUpdate=!0,jo(ht,W,O,Ft,Ee,Gt),Ee.side=st,Ee.needsUpdate=!0,we=!0}}we===!0&&(Ne.updateMultisampleRenderTarget(he),Ne.updateRenderTargetMipmap(he))}L.setRenderTarget(ue,xe,Re),L.setClearColor(Z,fe),Qe!==void 0&&(O.viewport=Qe),L.toneMapping=Ue}function Ns(x,P,W){const O=P.isScene===!0?P.overrideMaterial:null;for(let k=0,he=x.length;k<he;k++){const be=x[k],{object:ue,geometry:xe,group:Re}=be;let Ue=be.material;Ue.allowOverride===!0&&O!==null&&(Ue=O),ue.layers.test(W.layers)&&jo(ue,P,W,xe,Ue,Re)}}function jo(x,P,W,O,k,he){B!==null&&k.isNodeMaterial&&B.setObject(x,k),x.onBeforeRender(L,P,W,O,k,he),x.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),k.onBeforeRender(L,P,W,O,x,he),k.transparent===!0&&k.side===kn&&k.forceSinglePass===!1?(k.side=Qt,k.needsUpdate=!0,L.renderBufferDirect(W,P,O,k,x,he),k.side=bi,k.needsUpdate=!0,L.renderBufferDirect(W,P,O,k,x,he),k.side=kn):L.renderBufferDirect(W,P,O,k,x,he),x.onAfterRender(L,P,W,O,k,he)}function el(x){let P=0;for(const W of x)W.texture!==null&&P++;return P}function os(x,P,W){P.isScene!==!0&&(P=Ct);const O=Ae.get(x),k=E.state.lights,he=E.state.shadowsArray,be=k.state.version,ue=Q.getParameters(x,k.state,he,P,W,E.state.lightProbeGridArray),xe=Q.getProgramCacheKey(ue);let Re=O.programs;O.environment=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?P.environment:null,O.fog=P.fog;const Ue=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap;O.envMap=b.get(x.envMap||O.environment,Ue),O.envMapRotation=O.environment!==null&&x.envMap===null?P.environmentRotation:x.envMapRotation,Re===void 0&&(x.addEventListener("dispose",Xe),Re=new Map,O.programs=Re,O.programVariants=new Map);let Qe=Re.get(xe);if(Qe!==void 0){if(O.currentProgram===Qe&&O.lightsStateVersion===be)return nl(x,ue),Qe}else ue.uniforms=Q.getUniforms(x),B!==null&&x.isNodeMaterial&&B.build(x,W,ue),x.onBeforeCompile(ue,L),Qe=Q.acquireProgram(ue,xe),Re.set(xe,Qe),O.uniforms=ue.uniforms;const we=O.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(we.clippingPlanes=$.uniform),nl(x,ue),O.needsLights=Bh(x),O.lightsStateVersion=be,O.needsLights&&(we.ambientLightColor.value=k.state.ambient,we.sunLights.value=k.state.sun,we.sunLightShadows.value=k.state.sunShadow,we.directionalLights.value=k.state.directional,we.directionalLightShadows.value=k.state.directionalShadow,we.spotLights.value=k.state.spot,we.spotLightShadows.value=k.state.spotShadow,we.rectAreaLights.value=k.state.rectArea,we.ltc_1.value=k.state.rectAreaLTC1,we.ltc_2.value=k.state.rectAreaLTC2,we.pointLights.value=k.state.point,we.pointLightShadows.value=k.state.pointShadow,we.hemisphereLights.value=k.state.hemi,we.sunShadowMatrix.value=k.state.sunShadowMatrix,we.sunShadowCascade.value=k.state.sunShadowCascade,we.directionalShadowMatrix.value=k.state.directionalShadowMatrix,we.spotLightMatrix.value=k.state.spotLightMatrix,we.spotLightMap.value=k.state.spotLightMap,we.pointShadowMatrix.value=k.state.pointShadowMatrix),O.numLightProbeGrids=el(E.state.lightProbeGridArray),O.currentProgram=Qe,O.uniformsList=null,Qe}function Uh(x,P,W,O,k){const he=Ae.get(x),be=he.currentProgram.id+","+O+","+k;let ue=he.programVariants.get(be);return ue===void 0?(ue=os(x,P,W),he.programVariants.set(be,ue)):(he.currentProgram=ue,he.uniformsList=null,he.outputColorSpace=O,he.toneMapping=k),ue}function tl(x){if(x.uniformsList===null){const P=x.currentProgram.getUniforms();x.uniformsList=Mr.seqWithValue(P.seq,x.uniforms)}return x.uniformsList}function nl(x,P){const W=Ae.get(x);W.outputColorSpace=P.outputColorSpace,W.batching=P.batching,W.batchingColor=P.batchingColor,W.instancing=P.instancing,W.instancingColor=P.instancingColor,W.instancingMorph=P.instancingMorph,W.skinning=P.skinning,W.morphTargets=P.morphTargets,W.morphNormals=P.morphNormals,W.morphColors=P.morphColors,W.morphTargetsCount=P.morphTargetsCount,W.numClippingPlanes=P.numClippingPlanes,W.numIntersection=P.numClipIntersection,W.vertexAlphas=P.vertexAlphas,W.vertexTangents=P.vertexTangents,W.toneMapping=P.toneMapping}function Fh(x,P,W,O,k){P.isScene!==!0&&(P=Ct),Ne.resetTextureUnits();const he=P.fog,be=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?P.environment:null,ue=j===null?L.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:et.workingColorSpace,xe=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,Re=b.get(O.envMap||be,xe),Ue=O.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Qe=!!W.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),we=!!W.morphAttributes.position,Ke=!!W.morphAttributes.normal,xt=!!W.morphAttributes.color;let dt=Xn;O.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(dt=L.toneMapping);const ht=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Ft=ht!==void 0?ht.length:0,Ee=Ae.get(O),Gt=E.state.lights;if(lt===!0&&(Ut===!0||x!==ee)){const pt=x===ee&&O.id===X;$.setState(O,x,pt)}let st=!1,hi=!1;O.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Gt.state.version||k.isBatchedMesh&&Ee.batching===!1||!k.isBatchedMesh&&Ee.batching===!0||k.isBatchedMesh&&Ee.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Ee.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Ee.instancing===!1||!k.isInstancedMesh&&Ee.instancing===!0||k.isSkinnedMesh&&Ee.skinning===!1||!k.isSkinnedMesh&&Ee.skinning===!0||k.isInstancedMesh&&Ee.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ee.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ee.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ee.instancingMorph===!1&&k.morphTexture!==null||Ee.envMap!==Re||O.fog===!0&&Ee.fog!==he||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==$.numPlanes||Ee.numIntersection!==$.numIntersection)||Ee.vertexAlphas!==Ue||Ee.vertexTangents!==Qe||Ee.morphTargets!==we||Ee.morphNormals!==Ke||Ee.morphColors!==xt||Ee.morphTargetsCount!==Ft||Ee.numLightProbeGrids!==el(E.state.lightProbeGridArray)?st=!0:(Ee.outputColorSpace!==ue||Ee.toneMapping!==dt)&&(hi=!0):(st=!0,Ee.__version=O.version);let Ot=Ee.currentProgram;(st===!0||hi===!0)&&(Ot=hi===!0?Uh(O,P,k,ue,dt):os(O,P,k),B&&O.isNodeMaterial&&B.onUpdateProgram(O,Ot,Ee));let Us=!1,$n=!1,ui=!1;const tt=Ot.getUniforms(),Lt=Ee.uniforms;if(re.useProgram(Ot.program)&&(Us=!0,$n=!0,ui=!0),O.id!==X&&(X=O.id,$n=!0),Us||ee!==x){re.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),tt.setValue(T,"projectionMatrix",x.projectionMatrix),tt.setValue(T,"viewMatrix",x.matrixWorldInverse);const Tt=tt.map.cameraPosition;Tt!==void 0&&Tt.setValue(T,$t.setFromMatrixPosition(x.matrixWorld)),nt.logarithmicDepthBuffer&&tt.setValue(T,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&tt.setValue(T,"isOrthographic",x.isOrthographicCamera===!0),ee!==x&&(ee=x,$n=!0,ui=!0)}if(Ee.needsLights&&(Gt.state.sunShadowMap.length>0&&tt.setValue(T,"sunShadowMap",Gt.state.sunShadowMap,Ne),Gt.state.directionalShadowMap.length>0&&tt.setValue(T,"directionalShadowMap",Gt.state.directionalShadowMap,Ne),Gt.state.spotShadowMap.length>0&&tt.setValue(T,"spotShadowMap",Gt.state.spotShadowMap,Ne),Gt.state.pointShadowMap.length>0&&tt.setValue(T,"pointShadowMap",Gt.state.pointShadowMap,Ne)),k.isSkinnedMesh){tt.setOptional(T,k,"bindMatrix"),tt.setOptional(T,k,"bindMatrixInverse");const pt=k.skeleton;pt&&(pt.boneTexture===null&&pt.computeBoneTexture(),tt.setValue(T,"boneTexture",pt.boneTexture,Ne))}k.isBatchedMesh&&(tt.setOptional(T,k,"batchingTexture"),tt.setValue(T,"batchingTexture",k._matricesTexture,Ne),tt.setOptional(T,k,"batchingIdTexture"),tt.setValue(T,"batchingIdTexture",k._indirectTexture,Ne),tt.setOptional(T,k,"batchingColorTexture"),k._colorsTexture!==null&&tt.setValue(T,"batchingColorTexture",k._colorsTexture,Ne));const _n=W.morphAttributes;if((_n.position!==void 0||_n.normal!==void 0||_n.color!==void 0)&&R.update(k,W,Ot),($n||Ee.receiveShadow!==k.receiveShadow)&&(Ee.receiveShadow=k.receiveShadow,tt.setValue(T,"receiveShadow",k.receiveShadow)),(O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial)&&O.envMap===null&&P.environment!==null&&(Lt.envMapIntensity.value=P.environmentIntensity),Lt.dfgLUT!==void 0&&(Lt.dfgLUT.value=Dg()),$n){if(tt.setValue(T,"toneMappingExposure",L.toneMappingExposure),Ee.needsLights&&Oh(Lt,ui),he&&O.fog===!0&&oe.refreshFogUniforms(Lt,he),oe.refreshMaterialUniforms(Lt,O,me,Ce,E.state.transmissionRenderTarget[x.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const pt=w;let Tt=0;for(const wn of E.state.lightProbeGridArray)wn.texture!==null&&(pt.textures[Tt]=wn.texture,pt.min[Tt]=wn.boundingBox.min,pt.max[Tt]=wn.boundingBox.max,pt.resolution[Tt]=wn.resolution,pt.intensity[Tt]=wn.intensity,Tt++);for(const wn in pt)pt[wn].length=Tt;Lt.probesSH.value=pt.textures,Lt.probesMin.value=pt.min,Lt.probesMax.value=pt.max,Lt.probesResolution.value=pt.resolution,Lt.probesIntensity.value=pt.intensity}Mr.upload(T,tl(Ee),Lt,Ne)}if(O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(Mr.upload(T,tl(Ee),Lt,Ne),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&tt.setValue(T,"center",k.center),tt.setValue(T,"modelViewMatrix",k.modelViewMatrix),tt.setValue(T,"normalMatrix",k.normalMatrix),tt.setValue(T,"modelMatrix",k.matrixWorld),O.uniformsGroups!==void 0){const pt=O.uniformsGroups;for(let Tt=0,wn=pt.length;Tt<wn;Tt++){const sl=pt[Tt];ge.update(sl,Ot),ge.bind(sl,Ot)}}return Ot}function Oh(x,P){x.ambientLightColor.needsUpdate=P,x.sunLights.needsUpdate=P,x.sunLightShadows.needsUpdate=P,x.directionalLights.needsUpdate=P,x.directionalLightShadows.needsUpdate=P,x.pointLights.needsUpdate=P,x.pointLightShadows.needsUpdate=P,x.spotLights.needsUpdate=P,x.spotLightShadows.needsUpdate=P,x.rectAreaLights.needsUpdate=P,x.hemisphereLights.needsUpdate=P}function Bh(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(x,P,W){const O=Ae.get(x);O.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),Ae.get(x.texture).__webglTexture=P,Ae.get(x.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:W,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,P){const W=Ae.get(x);W.__webglFramebuffer=P,W.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(x,P=0,W=0){j=x,J=P,z=W;let O=null,k=!1,he=!1;if(x){const ue=Ae.get(x);if(ue.__useDefaultFramebuffer!==void 0){re.bindFramebuffer(T.FRAMEBUFFER,ue.__webglFramebuffer),de.copy(x.viewport),Me.copy(x.scissor),We=x.scissorTest,re.viewport(de),re.scissor(Me),re.setScissorTest(We),X=-1;return}else if(ue.__webglFramebuffer===void 0)Ne.setupRenderTarget(x);else if(ue.__hasExternalTextures)Ne.rebindTextures(x,Ae.get(x.texture).__webglTexture,Ae.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const Ue=x.depthTexture;if(ue.__boundDepthTexture!==Ue){if(Ue!==null&&Ae.has(Ue)&&(x.width!==Ue.image.width||x.height!==Ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ne.setupDepthRenderbuffer(x)}}const xe=x.texture;(xe.isData3DTexture||xe.isDataArrayTexture||xe.isCompressedArrayTexture)&&(he=!0);const Re=Ae.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Re[P])?O=Re[P][W]:O=Re[P],k=!0):x.samples>0&&Ne.useMultisampledRTT(x)===!1?O=Ae.get(x).__webglMultisampledFramebuffer:Array.isArray(Re)?O=Re[W]:O=Re,de.copy(x.viewport),Me.copy(x.scissor),We=x.scissorTest}else de.copy(Pe).multiplyScalar(me).round(),Me.copy(Je).multiplyScalar(me).round(),We=ut;if(W!==0&&(O=I),re.bindFramebuffer(T.FRAMEBUFFER,O)&&re.drawBuffers(x,O),re.viewport(de),re.scissor(Me),re.setScissorTest(We),k){const ue=Ae.get(x.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_CUBE_MAP_POSITIVE_X+P,ue.__webglTexture,W)}else if(he){const ue=P;for(let xe=0;xe<x.textures.length;xe++){const Re=Ae.get(x.textures[xe]);T.framebufferTextureLayer(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0+xe,Re.__webglTexture,W,ue)}}else if(x!==null&&W!==0){const ue=Ae.get(x.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,ue.__webglTexture,W)}X=-1};function il(x){const P=Ae.get(x);return(P.__readFormat!==x.format||P.__readType!==x.type)&&(P.__readFormat=x.format,P.__readType=x.type,P.__formatReadable=nt.textureFormatReadable(x.format),P.__typeReadable=nt.textureTypeReadable(x.type)),P}this.readRenderTargetPixels=function(x,P,W,O,k,he,be,ue=0){if(!(x&&x.isWebGLRenderTarget)){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xe=Ae.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&be!==void 0&&(xe=xe[be]),Array.isArray(xe)&&(xe=xe[0]),xe){const Re=re.getBoundFramebuffer(T.READ_FRAMEBUFFER);re.bindFramebuffer(T.READ_FRAMEBUFFER,xe);try{const Ue=x.textures[ue],Qe=Ue.format,we=Ue.type;x.textures.length>1&&T.readBuffer(T.COLOR_ATTACHMENT0+ue);const Ke=il(Ue);if(Ke.__formatReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ke.__typeReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=x.width-O&&W>=0&&W<=x.height-k&&T.readPixels(P,W,O,k,ae.convert(Qe),ae.convert(we),he)}finally{re.bindFramebuffer(T.READ_FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(x,P,W,O,k,he,be,ue=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xe=Ae.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&be!==void 0&&(xe=xe[be]),Array.isArray(xe)&&(xe=xe[0]),xe)if(P>=0&&P<=x.width-O&&W>=0&&W<=x.height-k){const Re=re.getBoundFramebuffer(T.READ_FRAMEBUFFER);re.bindFramebuffer(T.READ_FRAMEBUFFER,xe);const Ue=x.textures[ue],Qe=Ue.format,we=Ue.type;x.textures.length>1&&T.readBuffer(T.COLOR_ATTACHMENT0+ue);const Ke=il(Ue);if(Ke.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ke.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const xt=T.createBuffer();T.bindBuffer(T.PIXEL_PACK_BUFFER,xt),T.bufferData(T.PIXEL_PACK_BUFFER,he.byteLength,T.STREAM_READ),T.readPixels(P,W,O,k,ae.convert(Qe),ae.convert(we),0),T.bindBuffer(T.PIXEL_PACK_BUFFER,null),re.bindFramebuffer(T.READ_FRAMEBUFFER,Re);const dt=T.fenceSync(T.SYNC_GPU_COMMANDS_COMPLETE,0);return T.flush(),await Yu(T,dt,4),T.bindBuffer(T.PIXEL_PACK_BUFFER,xt),T.getBufferSubData(T.PIXEL_PACK_BUFFER,0,he),T.bindBuffer(T.PIXEL_PACK_BUFFER,null),T.deleteBuffer(xt),T.deleteSync(dt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,P=null,W=0){const O=Math.pow(2,-W),k=Math.floor(x.image.width*O),he=Math.floor(x.image.height*O),be=P!==null?P.x:0,ue=P!==null?P.y:0;Ne.setTexture2D(x,0),re.activeTexture(T.TEXTURE0),T.copyTexSubImage2D(T.TEXTURE_2D,W,0,0,be,ue,k,he),re.unbindTexture()},this.copyTextureToTexture=function(x,P,W=null,O=null,k=0,he=0){let be,ue,xe,Re,Ue,Qe,we,Ke,xt;const dt=x.isCompressedTexture?x.mipmaps[he]:x.image;if(W!==null)be=W.max.x-W.min.x,ue=W.max.y-W.min.y,xe=W.isBox3?W.max.z-W.min.z:1,Re=W.min.x,Ue=W.min.y,Qe=W.isBox3?W.min.z:0;else{const tt=Math.pow(2,-k);be=Math.floor(x.width*tt),ue=Math.floor(x.height*tt),x.isDataArrayTexture?xe=dt.depth:x.isData3DTexture?xe=Math.floor(dt.depth*tt):xe=1,Re=0,Ue=0,Qe=0}O!==null?(we=O.x,Ke=O.y,xt=O.z):(we=0,Ke=0,xt=0);const ht=ae.convert(P.format),Ft=ae.convert(P.type);let Ee;P.isData3DTexture?(Ne.setTexture3D(P,0),Ee=T.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(Ne.setTexture2DArray(P,0),Ee=T.TEXTURE_2D_ARRAY):(Ne.setTexture2D(P,0),Ee=T.TEXTURE_2D),re.activeTexture(T.TEXTURE0),re.pixelStorei(T.UNPACK_FLIP_Y_WEBGL,P.flipY),re.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),re.pixelStorei(T.UNPACK_ALIGNMENT,P.unpackAlignment);const Gt=re.getParameter(T.UNPACK_ROW_LENGTH),st=re.getParameter(T.UNPACK_IMAGE_HEIGHT),hi=re.getParameter(T.UNPACK_SKIP_PIXELS),Ot=re.getParameter(T.UNPACK_SKIP_ROWS),Us=re.getParameter(T.UNPACK_SKIP_IMAGES);re.pixelStorei(T.UNPACK_ROW_LENGTH,dt.width),re.pixelStorei(T.UNPACK_IMAGE_HEIGHT,dt.height),re.pixelStorei(T.UNPACK_SKIP_PIXELS,Re),re.pixelStorei(T.UNPACK_SKIP_ROWS,Ue),re.pixelStorei(T.UNPACK_SKIP_IMAGES,Qe);const $n=x.isDataArrayTexture||x.isData3DTexture,ui=P.isDataArrayTexture||P.isData3DTexture;if(x.isDepthTexture){const tt=Ae.get(x),Lt=Ae.get(P),_n=Ae.get(tt.__renderTarget),pt=Ae.get(Lt.__renderTarget);re.bindFramebuffer(T.READ_FRAMEBUFFER,_n.__webglFramebuffer),re.bindFramebuffer(T.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let Tt=0;Tt<xe;Tt++)$n&&(T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Ae.get(x).__webglTexture,k,Qe+Tt),T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Ae.get(P).__webglTexture,he,xt+Tt)),T.blitFramebuffer(Re,Ue,Re+be,Ue+ue,we,Ke,we+be,Ke+ue,T.DEPTH_BUFFER_BIT,T.NEAREST);re.bindFramebuffer(T.READ_FRAMEBUFFER,null),re.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else if(k!==0||x.isRenderTargetTexture||Ae.has(x)){const tt=Ae.get(x),Lt=Ae.get(P);re.bindFramebuffer(T.READ_FRAMEBUFFER,V),re.bindFramebuffer(T.DRAW_FRAMEBUFFER,G);for(let _n=0;_n<xe;_n++)$n?T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,tt.__webglTexture,k,Qe+_n):T.framebufferTexture2D(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,tt.__webglTexture,k),ui?T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Lt.__webglTexture,he,xt+_n):T.framebufferTexture2D(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,Lt.__webglTexture,he),k!==0?T.blitFramebuffer(Re,Ue,Re+be,Ue+ue,we,Ke,we+be,Ke+ue,T.COLOR_BUFFER_BIT,T.NEAREST):ui?T.copyTexSubImage3D(Ee,he,we,Ke,xt+_n,Re,Ue,be,ue):T.copyTexSubImage2D(Ee,he,we,Ke,Re,Ue,be,ue);re.bindFramebuffer(T.READ_FRAMEBUFFER,null),re.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else ui?x.isDataTexture||x.isData3DTexture?T.texSubImage3D(Ee,he,we,Ke,xt,be,ue,xe,ht,Ft,dt.data):P.isCompressedArrayTexture?T.compressedTexSubImage3D(Ee,he,we,Ke,xt,dt.width,dt.height,xe,ht,dt.data):T.texSubImage3D(Ee,he,we,Ke,xt,be,ue,xe,ht,Ft,dt):x.isDataTexture?T.texSubImage2D(T.TEXTURE_2D,he,we,Ke,be,ue,ht,Ft,dt.data):x.isCompressedTexture?T.compressedTexSubImage2D(T.TEXTURE_2D,he,we,Ke,dt.width,dt.height,ht,dt.data):T.texSubImage2D(T.TEXTURE_2D,he,we,Ke,be,ue,ht,Ft,dt);re.pixelStorei(T.UNPACK_ROW_LENGTH,Gt),re.pixelStorei(T.UNPACK_IMAGE_HEIGHT,st),re.pixelStorei(T.UNPACK_SKIP_PIXELS,hi),re.pixelStorei(T.UNPACK_SKIP_ROWS,Ot),re.pixelStorei(T.UNPACK_SKIP_IMAGES,Us),he===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&T.generateMipmap(Ee),re.unbindTexture()},this.initRenderTarget=function(x){Ae.get(x).__webglFramebuffer===void 0&&Ne.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Ne.setTextureCube(x,0):x.isData3DTexture?Ne.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Ne.setTexture2DArray(x,0):Ne.setTexture2D(x,0),re.unbindTexture()},this.resetState=function(){J=0,z=0,j=null,re.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}}const ms=new H;function on(i,e,t,n,s,r){const a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;ms.copy(e),ms[n]=0,ms.normalize();const c=.5*a/(a+o),h=1-ms.angleTo(i)/l;return Math.sign(ms[t])===1?h*c:o/(a+o)+c+c*(1-h)}class zo extends Ci{constructor(e=1,t=1,n=1,s=2,r=.1){const a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const l=new H,c=new H,h=new H(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,g=this.attributes.uv.array,_=d.length/6,M=new H,m=.5/a;for(let p=0,y=0;p<d.length;p+=3,y+=2)switch(l.fromArray(d,p),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),d[p+0]=h.x*Math.sign(l.x)+c.x*r,d[p+1]=h.y*Math.sign(l.y)+c.y*r,d[p+2]=h.z*Math.sign(l.z)+c.z*r,u[p+0]=c.x,u[p+1]=c.y,u[p+2]=c.z,Math.floor(p/_)){case 0:M.set(1,0,0),g[y+0]=on(M,c,"z","y",r,n),g[y+1]=1-on(M,c,"y","z",r,t);break;case 1:M.set(-1,0,0),g[y+0]=1-on(M,c,"z","y",r,n),g[y+1]=1-on(M,c,"y","z",r,t);break;case 2:M.set(0,1,0),g[y+0]=1-on(M,c,"x","z",r,e),g[y+1]=on(M,c,"z","x",r,n);break;case 3:M.set(0,-1,0),g[y+0]=1-on(M,c,"x","z",r,e),g[y+1]=1-on(M,c,"z","x",r,n);break;case 4:M.set(0,0,1),g[y+0]=1-on(M,c,"x","y",r,e),g[y+1]=1-on(M,c,"y","x",r,t);break;case 5:M.set(0,0,-1),g[y+0]=on(M,c,"x","y",r,e),g[y+1]=1-on(M,c,"y","x",r,t);break}}static fromJSON(e){return new zo(e.width,e.height,e.depth,e.segments,e.radius)}}const Sr=[2188502,16765488,16010585,2201343,10182117,16747051,3885670,3725823],[pn,mt,nn,Yt,Qi,qi,fn,Zt]=Sr,Jt=16777215,bs=2781160,cn=1651808,Pr=9745625,Nt=16758784,yi=12582911,Ki=[16731014,16755763,16775300,5963715,Zt,9792511],Ch={red:{body:nn,edge:16754845,ink:"#a92543",tint:"#ff4254"},blue:{body:Yt,edge:Zt,ink:"#124788",tint:"#0abaff"},bonus:{body:Qi,edge:Nt,ink:"#602599",tint:"#b16aff"}},vo=[{top:"#48B4FF",horizon:"#C2ECFF"},{top:"#3DA9FC",horizon:"#FFF0C4"},{top:"#4B8BF5",horizon:"#FFD6B0"},{top:"#3B66E8",horizon:"#E5C7FF"}];function Kn(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t&&t(n.getContext("2d"));const s=new yd(n);return s.colorSpace=sn,s}function Ng(i){return Kn(1024,512,e=>{const t=e.createLinearGradient(0,0,0,512);t.addColorStop(0,i.top),t.addColorStop(.52,i.horizon),t.addColorStop(1,"#F1FAFF"),e.fillStyle=t,e.fillRect(0,0,1024,512);const n=e.createRadialGradient(993,20,0,993,20,252);n.addColorStop(0,"#fffce6"),n.addColorStop(.22,"#fff6dbac"),n.addColorStop(1,"#fff8e100"),e.fillStyle=n,e.fillRect(0,0,1024,512);for(let s=0;s<2;++s){const r=e.createLinearGradient(0,96,0,340);r.addColorStop(0,"#feffffc2"),r.addColorStop(1,"#ffffff00"),e.fillStyle=r,e.beginPath();for(let a=0;a<36;a++){const o=a*31,l=218+s*57+21*Math.sin(a*.76+4*s),c=36+19*(1+Math.sin(a*3.7+s));e.moveTo(o+c,l),e.arc(o,l,c,0,Math.PI*2)}e.rect(0,221+s*57,1024,180),e.fill()}})}function Ug(){const i=Kn(1024,1024,e=>{e.fillStyle="#153c82",e.fillRect(0,0,1024,1024);for(let n=0;n<1024;n+=128)for(let s=0;s<1024;s+=128){const r=e.createLinearGradient(n,s,n+32,s+128);r.addColorStop(0,"#2E74DB"),r.addColorStop(1,"#2566C8"),e.fillStyle="#194eac",e.fillRect(n+1,s+1,126,126),e.fillStyle="#66adfc",e.fillRect(n+2,s+2,124,124),e.fillStyle=r,e.fillRect(n+2,s+4,122,122),e.fillStyle="#c2e8ff55",e.fillRect(n+119,s+3,5,3)}const t=e.createLinearGradient(0,0,1024,0);t.addColorStop(0,"#0b296988"),t.addColorStop(.029,"#0b296900"),t.addColorStop(.896,"#0b296900"),t.addColorStop(.94,"#0b29694d"),t.addColorStop(1,"#0b296994"),e.fillStyle=t,e.fillRect(0,0,1024,1024)});return i.wrapT=Ts,i.repeat.y=12,i.anisotropy=4,i}function Fg(i=!1){return Kn(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);if(t.addColorStop(0,"#fff"),t.addColorStop(.18,"#ffffffbb"),t.addColorStop(.44,"#ffffff40"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128),!!i){e.translate(64,64),e.fillStyle="#fff";for(let n=0;n<12;++n)e.beginPath(),e.moveTo(-4,0),e.lineTo(0,n%3===0?64:37),e.lineTo(4,0),e.fill(),e.rotate(Math.PI/6)}})}function Og(){return Kn(128,128,i=>{const e=i.createLinearGradient(0,0,28,128);e.addColorStop(0,"#fff"),e.addColorStop(1,"#e1e1e1"),i.fillStyle="#aaa",i.fillRect(0,0,128,128),i.fillStyle="#fff",i.fillRect(0,0,126,124),i.fillStyle=e,i.fillRect(3,6,123,118)})}function Bg(){return Kn(128,128,i=>{i.filter="blur(3px)",i.fillStyle="#082560a6",i.fill(new Path2D("M9 36H20V19H54V30H87V14H99V34H108V59H89V73H115V93H87V106H57V91H33V75H21V64H9Z"))})}function zg(){return Kn(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,"#071c4fcc"),e.addColorStop(.6,"#0c286091"),e.addColorStop(1,"#0c286000"),i.fillStyle=e,i.fillRect(0,0,128,128)})}function va(i){return Kn(512,256,e=>{const t=Ch[i].tint,n=e.createLinearGradient(0,0,0,256);n.addColorStop(0,t+"d0"),n.addColorStop(.55,t+"65"),n.addColorStop(1,t+"b0"),e.fillStyle=n,e.fillRect(0,0,512,256),e.fillStyle="#ffffff18";for(const s of[75,142,475])e.beginPath(),e.moveTo(s,0),e.lineTo(s+(s===142?18:50),0),e.lineTo(s-(s===142?102:70),256),e.lineTo(s-120,256),e.fill();e.shadowBlur=18,e.shadowColor="#ffffff",e.lineWidth=7,e.strokeStyle="#fff",e.strokeRect(3,3,506,250),e.fillStyle="#ffffffbf";for(let s=0;s<4;s++)e.fillRect(15+s*13,232,8,8),e.fillRect(489-s*13,16,8,8)})}function kg(){const i=Kn(256,256,e=>{e.fillStyle="#ffbd13",e.fillRect(0,0,256,256),e.translate(128,128),e.rotate(Math.PI/2),e.lineJoin="round",e.lineWidth=13,e.strokeStyle="#bd6814",e.fillStyle="#fffcd4",e.beginPath();for(let t=0;t<10;++t){const n=Math.PI*t/5,s=t%2?42:86;e.lineTo(Math.sin(n)*s,-Math.cos(n)*s)}e.closePath(),e.stroke(),e.fill()});return i.wrapS=Ts,i.repeat.x=4,i}const yc={0:"M24 0Q0 0 0 34V38Q0 72 24 72T48 38V34Q48 0 24 0Z",1:"M4 16L30 0V72",2:"M1 15Q7 0 24 0Q48 0 48 19Q48 30 34 42L0 72H48",3:"M1 8Q9 0 23 0Q46 0 46 18Q46 34 23 34H18Q48 34 48 52Q48 72 22 72Q10 72 0 64",4:"M37 72V0H32L0 48H48",5:"M46 0H5L3 31Q48 20 48 50Q48 72 23 72Q10 72 0 65",6:"M42 4Q37 0 25 0Q0 0 0 42Q0 72 24 72Q48 72 48 51Q48 31 25 31Q11 31 1 41",7:"M0 0H48L16 72",8:"M24 34Q2 34 2 17Q2 0 24 0T46 17Q46 34 24 34Q0 34 0 53Q0 72 24 72T48 53Q48 34 24 34Z",9:"M6 68Q11 72 23 72Q48 72 48 30Q48 0 24 0Q0 0 0 21Q0 41 23 41Q37 41 47 31","+":"M0 36H48M24 12V60","−":"M2 36H46","×":"M4 16L44 56M4 56L44 16","÷":"M0 36H48M24 6V7M24 65V66","!":"M8 0V39M8 70V72",A:"M0 72L23 0H27L50 72M10 49H40",B:"M0 34H24Q46 34 46 17T24 0H0V72H24Q48 72 48 53T24 34",C:"M46 8Q39 0 24 0Q0 0 0 36T24 72Q39 72 46 64",D:"M0 0V72H16Q48 72 48 36T16 0Z",E:"M44 0H0V72H44M0 35H35",F:"M44 0H0V72M0 34H34",G:"M45 8Q36 0 25 0Q0 0 0 36T25 72Q38 72 48 65V38H30",H:"M0 0V72M48 0V72M0 36H48",I:"M8 0V72",L:"M0 0V72H44",M:"M0 72V0L25 45L50 0V72",N:"M0 72V0L48 72V0",O:"M24 0Q0 0 0 36T24 72T48 36T24 0Z",P:"M0 72V0H25Q46 0 46 21T25 42H0",R:"M0 72V0H25Q46 0 46 20T25 40H0M24 40L48 72",S:"M44 6Q35 0 23 0Q1 0 1 17Q1 29 24 35Q47 41 47 54Q47 72 23 72Q10 72 0 65",T:"M0 0H48M24 0V72",U:"M0 0V47Q0 72 24 72T48 47V0",W:"M0 0L10 72L28 26L44 72L56 0"},xo=new Map,Hg=Array.from({length:100},(i,e)=>String(e)),Es=384,xa={gate:{width:256,height:128,designHeight:240},barrel:{width:192,height:192,designHeight:256},popup:{width:192,height:64,designHeight:96}};function Ma(i,e,t,n,s,r){let a=0;for(let l=0;l<e.length;++l){const c=e[l];a+=c===" "?25:c==="I"||c==="!"?43:77}a-=29;const o=n/110;i.save(),i.translate(Es/2,t-38*o),i.scale(Math.min(o,(Es-8)/(a+35)),o),i.translate(-a/2,0),i.lineCap="round",i.lineJoin="round";for(let l=0;l<3;++l){i.save(),l===0&&i.translate(0,4),i.lineWidth=l===0?33:l===1?31:18,i.strokeStyle=l===0?"#10264e77":l===1?s:r;for(let c=0;c<e.length;++c){const h=e[c];if(h===" "){i.translate(25,0);continue}i.stroke(xo.get(h)),i.translate(h==="I"||h==="!"?43:77,0)}i.restore()}i.restore()}class ko{constructor(e){U(this,"map");U(this,"ctx");U(this,"previous","");U(this,"ink","");U(this,"hp",-1);U(this,"maxHp",-1);U(this,"fill","");if(this.kind=e,!xo.size)for(const r in yc)xo.set(r,new Path2D(yc[r]));const{width:t,height:n,designHeight:s}=xa[e];this.map=Kn(t,n),e==="gate"&&(this.map.generateMipmaps=!1,this.map.minFilter=qt),this.ctx=this.map.image.getContext("2d"),this.ctx.scale(t/Es,n/s)}text(e,t,n="#fff"){if(this.previous===e&&this.ink===t&&this.fill===n)return;this.fill=n,this.previous=e,this.ink=t;const s=xa[this.kind].designHeight,r=this.kind==="gate";this.ctx.clearRect(0,0,Es,s),Ma(this.ctx,e,s*(r?.4:.5),s*(r?.76:.95),t,n),this.map.needsUpdate=!0}badge(e,t,n){const s=Math.ceil(t);if(this.previous===e&&s===this.hp&&n===this.maxHp)return;this.previous=e,this.hp=s,this.maxHp=n;const r=this.ctx;r.clearRect(0,0,Es,xa.barrel.designHeight),r.beginPath(),r.arc(192,83,77,0,2*Math.PI),r.fillStyle="#582f0cf0",r.fill(),r.lineWidth=5,r.strokeStyle="#fffad2",r.stroke(),r.beginPath(),r.arc(192,83,65,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.min(1,s/n)),r.lineWidth=14,r.strokeStyle="#ffcb17",r.lineCap="round",r.stroke(),Ma(r,Hg[s]??String(s),87,t>9?66:78,"#562b0d","#fff"),Ma(r,e,211,64,"#5a2c0e","#ffed91"),this.map.needsUpdate=!0}}function gs(i,e=!1){const t=new ko("popup");return t.text(i,e?"#8b4111":"#11519c",e?"#fff590":"#fff"),t.map}const hr=300;class Lh extends go{constructor(t,n,s,r=!1){super(t,n,s);U(this,"matrices",{start:0,count:0});U(this,"colors",{start:0,count:0});this.setColorAt(0,new $e),this.count=0,r&&(this.frustumCulled=!1,this.instanceMatrix.setUsage(El),this.instanceColor.setUsage(El))}upload(){if(!this.count)return;const t=this.instanceColor;this.matrices.count=this.count*this.instanceMatrix.itemSize,this.colors.count=this.count*t.itemSize,this.instanceMatrix.updateRanges[0]=this.matrices,t.updateRanges[0]=this.colors,this.instanceMatrix.needsUpdate=!0,t.needsUpdate=!0}}class Vg{constructor(e,t){U(this,"mesh");U(this,"transform",new Kt);U(this,"color",new $e);U(this,"next",0);U(this,"slots",Array.from({length:hr},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,spin:0,angle:0,size:0,life:0,tint:0,spark:!1})));this.mesh=new Lh(e,t,hr,!0)}burst(e,t,n,s,r,a,o=!1){for(let l=0;l<r;++l){const c=this.slots[this.next];this.next=(this.next+1)%hr;const h=Math.random()*Math.PI*2,d=(o?4:1.5)+Math.random()*4;c.x=e,c.y=t,c.z=n,c.vx=Math.cos(h)*d,c.vy=o?Math.sin(h)*d+1:2+Math.random()*6,c.vz=o?-Math.random()*2:Math.sin(h)*d-1,c.angle=h,c.spin=Math.random()*19-9.5,c.size=a*(.55+Math.random()*.65),c.life=o?.14+Math.random()*.18:.65+Math.random()*.68,c.tint=s,c.spark=o}}update(e,t){const{mesh:n,transform:s}=this;n.count=0;for(let r=0;r<hr;++r){const a=this.slots[r];if(a.life<=0)continue;if(a.life-=e,a.life<=0||a.z<t-6){a.life=0;continue}const o=a.size*Math.min(1,a.life*(a.spark?7:4));a.x+=a.vx*e,a.z+=a.vz*e,a.vy-=(a.spark?7:22)*e,a.y+=a.vy*e,a.spark?(s.rotation.set(0,0,a.angle),s.scale.set(o*4.5,o,o)):(a.y<o*.5&&a.vy<0&&(a.y=o*.5,a.vy*=-.47,a.vx*=.78,a.vz*=.78,a.spin*=.76),a.angle+=a.spin*e,s.rotation.set(a.angle,a.angle*.63,a.angle*1.23),s.scale.setScalar(o)),s.position.set(a.x,a.y,t-a.z),s.updateMatrix(),n.setMatrixAt(n.count,s.matrix),n.setColorAt(n.count++,this.color.setHex(a.tint))}n.upload()}clear(){for(const e of this.slots)e.life=0;this.mesh.count=this.next=0}}const vt=Math.PI/2,Mo=2.08,ur=xi[4].hitWidth,Wi=2,Gg=400,Wg=300,Xg=Math.max(2048,...is.map(({walls:i})=>i.reduce((e,t)=>e+Math.max(Wg,t.cols*t.rows*t.depth),0))),Yg=Math.max(4,...is.map(i=>i.gates.length)),qg=Math.max(4,...is.map(i=>i.barrels.length)),ln=(i,e,t)=>Math.min(t,Math.max(e,i));function So(i,e){const t=ln(1-i/e,0,1);return t*t*(3-2*t)}function Kg(){const i=vo.map(Ng);function e(t,n,s,r){const a=i[t].image,o=a.getContext("2d"),l=o.createLinearGradient(0,0,0,a.height);l.addColorStop(0,n),l.addColorStop(.36,s),l.addColorStop(.55,s+"00"),o.globalCompositeOperation=r,o.fillStyle=l,o.fillRect(0,0,a.width,a.height)}return e(1,"#53aaff","#ffb31b","overlay"),e(2,"#ff6a36","#ffad30","color"),e(3,"#ef24ff","#ffb42a","overlay"),i}function $g(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/SwiftShader|llvmpipe|Software/i.test(n)}class bt extends Lh{constructor(){super(...arguments);U(this,"part",new Kt);U(this,"tint",new $e)}put(t,n,s,r,a,o,l,c=0,h=0,d=0){if(this.count>=this.instanceMatrix.count)return;const u=this.part;c||h||d?(u.position.set(n,s,r),u.rotation.set(c,h,d),u.scale.set(a,o,l),u.updateMatrix()):u.matrix.makeScale(a,o,l).setPosition(n,s,r),this.setMatrixAt(this.count,u.matrix),this.setColorAt(this.count++,this.tint.setHex(t))}}function Zg(i,e){const t=new bt(i,e,108);for(const n of[-1,1]){const s=n*4.25;t.put(15903006,s,.12,-40,.48,.24,96),t.put(16774102,s,.33,-40,.47,.21,96),t.put(pn,s,-.32,-40,.52,.64,96),t.put(qi,s+n*.37,-.5,-40,.24,.24,96),t.put(16765230,s,.54,-40,.5,.22,96),t.put(16771959,s-n*.21,.653,-40,.045,.01,96);for(let r=0;r<96;r+=4){const a=7.5-r;t.put(r%8===0?pn:nn,s+n*.31,-.07,a,.18,1.2,.44),t.put(Nt,s+n*.37,-.5,a,.31,.32,.13)}}return t}function Jg(i,e,t){const n=new bt(i,e,100),s=[mt,nn,Qi,Yt][t];n.put(8426158,.2,-2.86,-.1,.82,.86,.78),n.put(11054265,.1,-2.17,0,2.14,.76,1.52),n.put(16767901,0,-1.44,-.1,3.34,.94,2.69);for(let a=0;a<6;++a)n.put(a%2?Pr:15711364,a*.75-1.87,-1-a%3*.18,1.21,.74,.62,.74);n.put(Yt,0,-.64,0,5.6,.63,3.86),n.put(mt,0,-.15,0,5.81,.39,4.05),n.put(s,-.55,.98,0,2.72,2,2.48),n.put(pn,-.55,2.02,0,3.02,.25,2.75),n.put(Yt,1.44,.68,.12,1.38,1.44,2),n.put(mt,1.44,1.44,.12,1.61,.16,2.25),n.put(nn,-.69,.72,1.35,1.18,1.36,.28),n.put(cn,-.69,.63,1.52,.86,1.14,.1);for(let a=0;a<4;++a)n.put(Pr,-.69,.19+.24*a,1.59,.78,.21,.06);for(let a=0;a<3;++a){const o=a===2?1.4:a===1?.35:-1.56;n.put(cn,o,1-a*.08,1.25,.52,.74,.1),n.put(yi,o,1-a*.08,1.32,.37,.52,.08)}let r;if(t===0){const a=new bt(i,e,10);a.position.set(-.94,2.08,0),a.rotation.z=-.3,a.put(Yt,0,1.16,0,1.55,2.34,1.46),a.put(Zt,0,2.42,0,1.16,.32,1.1),a.put(Yt,0,2.88,0,.76,.72,.75),a.put(nn,0,3.29,0,.98,.28,.97),a.put(Jt,-.55,1.28,.74,.18,1.95,.04),a.put(nn,0,1.17,0,1.61,1.11,1.54),a.put(mt,0,1.17,.8,.68,.68,.08,0,0,Math.PI/4),a.put(Jt,.19,3.77,0,.31,.31,.31),a.put(yi,-.19,4.23,0,.5,.5,.5),n.add(a)}else if(t===1)for(const a of[-1.39,.27]){const o=a<0?2.66:1.97;n.put(16773073,a,2.15+o/2,-.45,.75,o,.75);for(const l of[.24,.66])n.put(nn,a,2.15+o*l,-.45,.78,o*.2,.78);n.put(qi,a,2.15+o,-.45,.98,.24,.98),n.put(fn,a,2.3+o,-.45,.65,.08,.65),n.put(Jt,a+.16,2.74+o,-.45,.38,.39,.39),n.put(Jt,a+.44,3.39+o,-.45,.59,.55,.61)}else if(t===2){n.put(Yt,-.36,3,0,.56,2,.57),r=new bt(i,e,10),r.position.set(-.36,3.73,.68);for(let a=0;a<4;++a){const o=a*Math.PI/4;r.put(Nt,0,0,0,.51,3.34,.48,0,0,o),r.put(mt,0,0,.12,1.05,2.48,.45,0,0,o)}r.put(nn,0,0,.43,1.04,1.04,.26),r.put(Jt,0,0,.59,.51,.51,.16),n.add(r)}else{const a=[qi,Qi,nn,mt,Yt,nn];for(let o=0;o<a.length;o++){const l=o<3?-1.38:o<5?.07:1.54,c=o<3?2.6+o:o<5?2.6+o-3:1.99;if(n.put(a[o],l,c,0,1.34,.86,1.54),n.put(mt,l,c+.35,0,1.41,.16,1.61),n.put(cn,l,c+.03,.79,.5,.16,.06),o===2||o>=4)for(const h of[-.41,0,.41])n.put(Zt,l+h,c+.61,.31,.35,.59,.42),n.put(Jt,l+h,c+.91,.31,.34,.09,.42)}}n.put(qi,2.24,.51,.13,.27,.96,.27),n.put(qi,2.09,1.07,.13,.57,.25,.27);for(const a of[-2.32,2.36])n.put(12350802,a,.3,1.09,.18,.6,.16),n.put(6146953,a,.73,1.09,.61,.62,.6);return n.rotation.y=t%2?-.38:.38,{island:n,wheel:r}}function Qg(i,e,t){const n=new bt(i,e,12);for(let s=-2;s<=2;++s){const r=1+(2-Math.abs(s))*(.46+.33*Math.sin(s+t));n.put(Jt,s*.92,r*.5,Math.sin(t+s)*.25,.95,r,1.8),Math.abs(s)<2&&n.put(16383231,s*.89,.42,1,.91,.84,1)}return n.rotation.y=Math.sin(t*43)*.53,n}function jg(i,e,t,n){const s=new Wn,r=new bt(e,n,24),a=new bt(t,n,24);s.add(r,a),r.put(fn,0,-.12,0,.2,.32,.19),r.put(Nt,0,-.24,0,.23,.06,.21);let o;if(i===1){o=1,r.put(bs,0,0,-.24,.34,.31,.75),r.put(Yt,0,.08,-.59,.39,.32,.46);for(let l=0;l<3;l++)r.put(mt,.18,.01,-.12-l*.08,.04,.14,.04);a.put(mt,0,.2,-.11,.32,.55,.32,vt),a.put(16775604,0,.26,-.11,.31,.46,.24,vt),a.put(Nt,0,.2,.17,.25,.08,.25,vt),a.put(pn,0,.21,-.4,.34,.1,.34,vt),a.put(Nt,0,.08,-.91,.26,.2,.26,vt)}else if(i===2){o=1.08,r.put(nn,0,.05,-.25,.65,.42,.77),r.put(13186379,0,.03,.15,.53,.3,.09),r.put(fn,0,.26,-.31,.19,.1,.42),a.put(mt,.37,.04,-.23,.37,.46,.37);for(let l=-1;l<=1;++l)r.put(Pr,l*.24,.09,-.79,.21,.2,.42),r.put(nn,l*.24,.09,-.99,.235,.25,.17),r.put(mt,l*.12,.08,.2,.06,.17,.05)}else if(i===3){o=1.53,r.put(Qi,0,.04,-.21,.5,.47,.73),r.put(pn,0,.04,.17,.39,.36,.1),r.put(Zt,0,.04,.23,.22,.13,.05),r.put(fn,.3,-.04,-.11,.21,.42,.32);for(let l=0;l<4;l++)r.put(Nt,.36,l*.095-.16,-.03,.15,.06,.3);a.position.y=.07;for(let l=0;l<6;++l){const c=l*Math.PI/3,h=Math.cos(c)*.15,d=Math.sin(c)*.15;a.put(l%2?Pr:fn,h,d,-1.01,.13,1.02,.13,vt),a.put(cn,h,d,-1.52,.087,.03,.087,vt)}a.put(Nt,0,0,-.58,.55,.15,.55,vt),a.put(Qi,0,0,-1,.51,.12,.51,vt),a.put(fn,0,0,-1.34,.53,.14,.53,vt),a.put(mt,0,.23,-1.34,.08,.15,.08,vt)}else{o=1.54,r.put(pn,0,.06,-.24,.43,.49,.92),r.put(Nt,0,.06,.21,.47,.51,.12),r.put(Zt,0,.06,.28,.32,.32,.06);for(let l=0;l<Ki.length;l++)r.put(Ki[l],0,.17,.045-l*.098,.46,.3,.083);r.put(cn,0,.33,-.23,.16,.09,.43),a.put(Nt,0,.08,-.71,.49,.14,.49,vt),a.put(Zt,0,.08,-1.03,.34,.58,.34,vt),a.put(Qi,0,.08,-.96,.42,.11,.42,vt),a.put(Nt,0,.08,-1.24,.42,.08,.42,vt),r.put(yi,0,.08,-1.39,.24,.24,.24,.68,.67,0)}return{root:s,tubes:a,reach:o}}class e_ extends Wn{constructor(t,n,s){super();U(this,"head");U(this,"legs",[]);U(this,"arms",[]);U(this,"weapons");U(this,"bank",0);U(this,"previousX",0);U(this,"morph",0);U(this,"rotor",0);U(this,"muzzle",new H);const r=new bt(t,s,18);r.put(cn,0,.74,0,.47,.48,.34),r.put(bs,0,.93,0,.62,.46,.42),r.put(mt,0,.66,0,.56,.095,.41),r.put(fn,0,1.17,0,.37,.15,.35),r.put(pn,0,.91,.31,.5,.49,.26);for(const a of[-1,1])r.put(mt,a*.2,.93,.36,.15,.47,.23),r.put(Nt,a*.2,1.2,.35,.11,.08,.13),r.put(fn,a*.2,.8,.37,.16,.07,.24);r.put(cn,0,.96,.46,.24,.24,.05),r.put(16774284,0,.96,.49,.16,.16,.03),this.head=new bt(t,s,18),this.head.position.y=1.51,this.head.put(pn,0,0,0,.72,.65,.65),this.head.put(bs,0,.06,.015,.77,.51,.69),this.head.put(Yt,0,.29,.015,.62,.105,.6),this.head.put(mt,0,.36,.01,.21,.1,.64),this.head.put(mt,0,.22,.35,.21,.28,.09),this.head.put(cn,0,.01,-.34,.68,.31,.11),this.head.put(cn,0,-.249,.321,.54,.049,.041),this.add(r,this.head);for(const a of[-1,1]){this.head.put(pn,a*.247,.12,.36,.135,.087,.02),this.head.put(Yt,a*.247,.142,.37,.11,.028,.02),this.head.put(mt,a*.405,0,.02,.105,.3,.28),this.head.put(Nt,a*.46,0,.02,.04,.16,.16),this.head.put(yi,a*.14,.01,-.4,.105,.16,.05);const o=new bt(t,s,6);o.position.set(a*.164,.58,0),o.put(cn,0,-.11,0,.205,.31,.21),o.put(bs,0,-.29,0,.24,.22,.26),o.put(mt,0,-.405,-.03,.26,.13,.29),o.put(pn,0,-.49,-.074,.28,.13,.4),o.put(fn,0,-.55,-.074,.29,.06,.41),this.legs.push(o);const l=new bt(t,s,6);l.position.set(a*.432,1.036,.008),l.put(mt,0,0,0,.25,.245,.29),l.put(cn,0,-.145,0,.176,.22,.2),l.put(Yt,0,-.254,-.056,.212,.195,.235),l.put(fn,0,-.265,-.192,.22,.2,.14),this.arms.push(l),this.add(o,l)}this.weapons=[1,2,3,4].map(a=>jg(a,t,n,s));for(const{root:a}of this.weapons)this.arms[1].add(a)}animate(t,n,s){const r=t.playerZ*2.55,a=t.status==="title"?0:Math.sin(r),o=n>0?(t.playerX-this.previousX)/n:0;this.previousX=t.playerX,this.bank+=(ln(o/14,-1,1)-this.bank)*(1-Math.exp(-11*n)),this.position.set(t.playerX,.048*a*a+.012*(1+Math.sin(s*5)),0),this.rotation.set(-.052,-.115*this.bank+t.playerX*.05,-.13*this.bank),this.head.rotation.y=-.12*this.bank+.047*a,this.legs[0].rotation.x=.56*a,this.legs[1].rotation.x=-.56*a,this.arms[0].rotation.x=.4-.48*a,this.arms[1].rotation.x=1.03+.05*a;const l=this.weapons[t.weaponTier-1];for(let h=0;h<this.weapons.length;h++)this.weapons[h].root.visible=this.weapons[h]===l;this.morph=Math.max(0,this.morph-n);const c=t.muzzleFlashTimer/.065;l.root.position.set(.241,-.038+.08*c,-.256),l.root.rotation.set(-this.arms[1].rotation.x+.066+.045*c,-.115,0),l.root.scale.setScalar(1+.38*Math.sin(Math.PI*this.morph/.31)),t.weaponTier===3&&(t.status==="playing"&&(this.rotor=(this.rotor+n*19)%(Math.PI*2)),l.tubes.rotation.z=this.rotor),this.muzzle.set(0,.08,-l.reach),l.root.localToWorld(this.muzzle)}evolve(){this.morph=.31}reset(){this.morph=this.rotor=this.bank=this.previousX=0}}function t_(i,e){const t=new bt(i,e,16);t.put(cn,0,-.075,0,.37,.23,.35),t.put(bs,0,.04,0,.41,.29,.39),t.put(Yt,0,.18,0,.35,.065,.33),t.put(mt,0,.228,0,.12,.05,.23),t.put(fn,0,.04,.201,.25,.17,.045),t.put(16775584,0,.04,.23,.175,.105,.03),t.put(mt,0,-.19,0,.2,.09,.21),t.put(fn,0,.035,-.24,.17,.17,.16);for(const n of[-1,1])t.put(Nt,n*.212,.037,0,.078,.17,.19),t.put(pn,n*.282,-.065,0,.114,.23,.19,0,0,n*.55),t.put(mt,n*.346,-.173,0,.094,.066,.13,0,0,n*.55);return t}function Ho(i,e){return new kt(i,new Si({map:e,transparent:!0,depthWrite:!1,fog:!1}))}const n_={add:Array.from({length:33},(i,e)=>e<16?"−"+(16-e):"+"+(e-16)),mul:["×0","×1","×2","×3"],div:["÷0","÷1","÷2"]};function Ph(i){const e=n_[i.op][i.op==="add"?i.value+16:i.value];return e!==void 0?e:(i.op==="mul"?"×":i.op==="div"?"÷":i.value<0?"−":"+")+Math.abs(i.value)}class i_ extends Wn{constructor(t,n,s,r){super();U(this,"frame");U(this,"pane");U(this,"sign",new ko("gate"));U(this,"digits");this.glass=r,this.frame=new bt(t,n,14,!0),this.pane=new kt(s,new Si({map:r.blue,transparent:!0,depthWrite:!1})),this.digits=Ho(s,this.sign.map),this.digits.material.depthTest=!1,this.digits.renderOrder=3,this.add(this.frame,this.pane,this.digits)}show(t,n,s,r){this.visible=!0;const a=t.op==="mul"?"bonus":t.isPositive?"blue":"red",o=Ch[a],l=t.hitFlashTimer/.08,c=1-t.flipAnimTimer/.55,h=Math.sin(c*2*Math.PI)*(1-c),d=Mo+.28*h,u=s-n,g=-r,_=So(g,7.5),M=So(g,5);this.position.set((n+s)/2,0,r),this.rotation.y=h*.78*(1-M),this.scale.setScalar(1+h*.14),this.frame.count=0;for(let y=-1;y<=1;y+=2){const C=y*(u/2-.128);this.frame.put(o.body,C,d/2,0,.256,d,.31),this.frame.put(o.edge,C-y*.077,d/2,.16,.052,d,.05),this.frame.put(o.body,C,.125,0,.34,.25,.42),this.frame.put(o.body,C,d,0,.34,.32,.41),this.frame.put(o.edge,C-y*.08,d+.13,0,.205,.085,.27),this.frame.put(Jt,C-y*.105,d-.23,.19,.032,.155,.02)}this.frame.upload(),this.pane.material.map=this.glass[a],this.sign.text(Ph(t),o.ink),this.pane.material.color.setRGB(1+l,1+l,1+l),this.pane.position.set(0,d/2,0),this.pane.scale.set(u-.35,d-.1,1),this.digits.material.opacity=ln((r+42)/10,0,1);const m=Math.min(1.32,.98+g*.019)*(1+.13*l+.12*M),p=Math.min(m,u*.62)*1.25;this.digits.position.set(0,d*.6-p*.1+.75*_,.055-2.6*M),this.digits.scale.set(Math.min(m*2,u-.34),p,1),this.digits.material.depthTest=g>16}}class s_ extends Wn{constructor(t,n,s,r){super();U(this,"roll",new Wn);U(this,"shell");U(this,"sign",new ko("barrel"));U(this,"badge");this.shell=new kt(t,new xr({map:r})),this.shell.rotation.z=vt,this.shell.scale.set(1.13,1.52,1.13);const a=new bt(t,n,16);for(const o of[-1,1])a.put(pn,o*.487,0,0,1.22,.18,1.22,0,0,vt),a.put(Yt,o*.487,0,0,1.23,.116,1.23,0,0,vt),a.put(qi,o*.76,0,0,1.13,.09,1.13,0,0,vt),a.put(mt,o*.82,0,0,.89,.056,.89,0,0,vt),a.put(Nt,o*.86,0,0,.56,.056,.56,0,0,vt);this.roll.add(this.shell,a),this.badge=Ho(s,this.sign.map),this.add(this.roll,this.badge)}show(t,n,s,r){this.visible=!0,this.position.set(t.x,t.radius,n),this.roll.rotation.set(t.rollAngle,-.17,0,"YXZ"),this.roll.scale.setScalar(t.radius/.6*(1+t.hitFlashTimer)),this.shell.material.emissive.setScalar(5*t.hitFlashTimer),this.sign.badge(t.label,t.hp,t.maxHp),this.badge.scale.set(1.5*s,s,1),this.badge.position.set(0,t.radius+.1+s/2,.1),this.badge.quaternion.copy(r.quaternion)}}class r_{constructor(e,t){U(this,"label");U(this,"life",0);U(this,"x",0);U(this,"y",0);U(this,"z",0);U(this,"duration",0);U(this,"small",!1);U(this,"reward",!1);U(this,"view",new H);this.label=Ho(e,t),this.label.renderOrder=4}start(e,t,n,s,r,a){this.x=t,this.y=n,this.z=s,this.small=r,this.reward=a,this.duration=this.life=r?.35:.75,this.label.material.map=e}update(e,t,n){this.life-=e;const s=this.z-t.playerZ;if(this.label.visible=this.life>0&&s>(this.reward?-1:0),!this.label.visible)return;const r=1-this.life/this.duration,a=(this.small?.39:this.reward?.43:.57)*(1+.1*Math.sin(Math.PI*r))*(1+.038*Math.max(0,s)),o=this.small?.57:this.reward?.55:1.05;this.label.position.set(this.x,this.y+r*o,-s-(this.reward?0:2.6*So(s,5))),this.label.scale.set(a*4,a,1),this.label.quaternion.copy(n.quaternion),this.label.material.opacity=Math.min(1,this.life*6),this.view.copy(this.label.position).applyMatrix4(n.matrixWorldInverse),this.view.x/=-this.view.z,this.view.y/=-this.view.z,this.view.z=a/-this.view.z}yieldTo(e){if(!e.label.visible||e.small&&e.life<this.life)return;const t=this.view,n=e.view;Math.abs(t.y-n.y)<(t.z+n.z)*.55&&Math.abs(t.x-n.x)<t.z*.8+n.z*(e.small?.8:2)&&(this.life=0,this.label.visible=!1)}}function bc(i,e,t){const n=new bt(i,new Si({map:Fg(e),transparent:!0,depthWrite:!1,blending:Aa,fog:!1}),t,!0);return n.renderOrder=2,n}class a_{constructor(e){U(this,"renderer");U(this,"software",$g());U(this,"skies",Kg());U(this,"fog",new No(vo[0].horizon,24,85));U(this,"sun",new Id(16773844,2.42));U(this,"scene",new hd);U(this,"camera",new bn(46,1,.1,128));U(this,"projected",new H);U(this,"overlayStyles",document.createElement("style"));U(this,"focus",null);U(this,"hitHold",0);U(this,"width",1);U(this,"height",1);U(this,"left",0);U(this,"top",0);U(this,"portrait",0);U(this,"lastFrame",0);U(this,"frameCount",0);U(this,"rollingMs",0);U(this,"ratioLimit",1.75);U(this,"time",0);U(this,"shake",0);U(this,"shakeX",0);U(this,"shakeY",0);U(this,"cameraX",0);U(this,"box",new Ci(1,1,1));U(this,"toy",this.software?this.box:new zo(1,1,1,1,.075));U(this,"cylinder",new Fo(.5,.5,1,12));U(this,"plane",new Is(1,1));U(this,"lit",new xr);U(this,"enamel",new xr({map:Og()}));U(this,"unlit",new Si);U(this,"deck",Ug());U(this,"rails",Zg(this.box,this.lit));U(this,"factories",[]);U(this,"clouds",[]);U(this,"captain",new e_(this.toy,this.cylinder,this.enamel));U(this,"drones",[]);U(this,"gates",[]);U(this,"barrels",[]);U(this,"glass",{red:va("red"),blue:va("blue"),bonus:va("bonus")});U(this,"drum",kg());U(this,"voxels",new bt(this.box,this.enamel,Xg+Gg,!0));U(this,"shots",new bt(this.box,this.unlit,150,!0));U(this,"rays",new bt(this.box,this.unlit,10,!0));U(this,"glows",bc(this.plane,!1,192));U(this,"stars",bc(this.plane,!0,48));U(this,"shadows",new bt(this.plane,new Si({map:zg(),transparent:!0,depthWrite:!1}),48,!0));U(this,"silhouettes",new bt(this.plane,new Si({map:Bg(),transparent:!0,depthWrite:!1}),9,!0));U(this,"debris",new Vg(this.box,this.enamel));U(this,"popups",{tick:gs("+1"),flip:gs("FLIPPED!"),upgrade:gs("WEAPON UP!",!0),drones_3:gs(Ta.drones_3,!0),power_10:gs(Ta.power_10,!0)});U(this,"callouts",[]);U(this,"nextCallout",Wi);U(this,"nextTick",0);U(this,"impacts",Array.from({length:24},()=>({x:0,y:0,z:0,life:0})));U(this,"nextImpact",0);U(this,"droneFlash",0);U(this,"laserLife",0);U(this,"laserX",0);U(this,"laserZ",0);U(this,"laserY",Cn);this.canvas=e,this.overlayStyles.textContent=`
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
        }`),document.head.appendChild(this.overlayStyles),this.renderer=new Ig({canvas:e,antialias:!this.software,powerPreference:"high-performance"}),this.scene.background=this.skies[0],this.scene.fog=this.fog;const t=this.sun;t.position.set(6,9,4);const n=new Ld(16776444,12048127,2.04),s=new kt(this.plane,new xr({map:this.deck}));s.scale.set(8.04,96,1),s.rotation.x=-vt,s.position.z=-40,this.software?this.deck.anisotropy=1:(this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Ss,t.position.set(1.1,18,-4),t.target.position.z=-11,this.scene.add(t.target),t.castShadow=s.receiveShadow=!0,t.shadow.mapSize.set(512,512),Object.assign(t.shadow.camera,{left:-7,right:7,top:16,bottom:-26,near:.5,far:42}),t.shadow.camera.updateProjectionMatrix(),t.shadow.normalBias=.025,t.shadow.intensity=.68),this.silhouettes.visible=this.software,this.shadows.renderOrder=this.silhouettes.renderOrder=-1,this.scene.add(t,n,s,this.rails,this.captain,this.voxels,this.debris.mesh,this.shots,this.rays,this.glows,this.stars,this.shadows,this.silhouettes);for(let r=0;r<4;++r){const a=Jg(this.box,this.enamel,r);this.factories.push(a),this.scene.add(a.island)}for(let r=0;r<16;++r)this.clouds.push(Qg(this.box,this.lit,r));for(let r=0;r<8;++r)this.drones.push(t_(this.box,this.enamel));for(let r=0;r<2*Yg;++r)this.gates.push(new i_(this.toy,this.lit,this.plane,this.glass));for(let r=0;r<qg;++r)this.barrels.push(new s_(this.cylinder,this.lit,this.plane,this.drum));for(let r=0;r<Wi+4;++r){const a=new r_(this.plane,this.popups.tick);this.callouts.push(a),this.scene.add(a.label)}if(this.scene.add(...this.clouds,...this.drones,...this.gates,...this.barrels),!this.software)for(const r of[this.captain,...this.drones,...this.gates,...this.barrels,this.voxels])r.traverse(a=>{a instanceof kt&&!a.material.transparent&&(a.castShadow=!0)});this.resize(),this.warmup()}warmup(){this.renderer.setViewport(0,0,8,8);const e=[],t=[];this.scene.traverse(n=>{n instanceof kt&&(n.frustumCulled&&(t.push(n),n.frustumCulled=!1),n instanceof go&&!n.count&&(e.push(n),n.count=1))}),this.renderer.compile(this.scene,this.camera);for(const n of[...this.skies,...Object.values(this.glass),...Object.values(this.popups)])this.renderer.initTexture(n);this.renderer.render(this.scene,this.camera),this.renderer.setViewport(0,0,this.width,this.height);for(const n of e)n.count=0;for(const n of t)n.frustumCulled=!0;if(this.software){const n=this.renderer.getContext(),s=this.canvas.parentElement;requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);n.flush();const a=performance.now()+4e3,o=()=>{if(r&&performance.now()<a&&!n.isContextLost()&&n.getSyncParameter(r,n.SYNC_STATUS)===n.UNSIGNALED){requestAnimationFrame(o);return}r&&n.deleteSync(r),s?.dispatchEvent(new Event("play-ready")),requestAnimationFrame(()=>requestAnimationFrame(()=>{setTimeout(()=>s?.dispatchEvent(new Event("stage-ready")),220)}))};requestAnimationFrame(o)}))}}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight),this.left=e.left,this.top=e.top;const t=this.width/this.height,n=this.software?t<.78?.85:.6:Math.min(window.devicePixelRatio||1,this.ratioLimit);(this.canvas.width!==Math.floor(this.width*n)||this.canvas.height!==Math.floor(this.height*n)||this.renderer.getPixelRatio()!==n)&&this.renderer.setDrawingBufferSize(this.width,this.height,n),this.portrait=ln((1.77-t)/(1.77-.78),0,1),this.camera.aspect=t,this.camera.fov=46+20*this.portrait,this.camera.zoom=Math.min(1,t/.55);const s=Math.min(1,t/1.75);for(const r of this.skies)r.repeat.x=s,r.offset.x=(1-s)*.965;this.camera.updateProjectionMatrix(),this.poseCamera(this.cameraX)}checkFrameTime(e){const t=e?performance.now():0,n=this.lastFrame?t-this.lastFrame:0;if(this.lastFrame=t,n<=0||n>250){this.frameCount=0;return}if(this.rollingMs+=(n-this.rollingMs)/Math.min(++this.frameCount,30),this.frameCount<30||this.rollingMs<=42)return;const s=this.renderer.getPixelRatio();s>.85&&(this.ratioLimit=Math.max(.85,s-.2),this.renderer.setPixelRatio(this.ratioLimit),this.frameCount=0)}poseCamera(e){this.cameraX=e;const t=this.portrait;this.camera.position.set(e*(.25-.03*t)+this.shakeX,6.8+2.1*t+this.shakeY,9.2+4.4*t),this.camera.lookAt(e*(.15-.03*t),1.35+.05*t,-10.5+.5*t);const n=-.0134*e*this.camera.getFilmWidth()*ln((.65-this.camera.aspect)*8,0,1);n!==this.camera.filmOffset&&(this.camera.filmOffset=n,this.camera.updateProjectionMatrix()),this.camera.updateMatrixWorld()}scenery(e){this.deck.offset.y=e%8/8,this.rails.position.z=e%8;for(let t=0;t<this.factories.length;++t){const n=t%2?1:-1,{island:s,wheel:r}=this.factories[t];r&&(r.rotation.z=this.time*.94);const a=(e*.42+(t<2?41:5)-this.portrait*5)%72;s.position.set(n*(12.3-this.portrait*4.9),.19*Math.sin(this.time*1.1+t)+(t%2?.22:-.1),a-59),s.scale.setScalar((1-this.portrait*.35)*Math.min(1,(72-a)/6))}for(let t=0;t<this.clouds.length;++t){const n=this.clouds[t],s=t>>1,r=t%2?1:-1,a=(54-s*9+e*.2+this.time*.34+t%2*1.45+72)%72-62,o=s%3===2?8.3:-3.65+Math.sin(t*16)*1.8;n.position.set(r*(10.6+5.5*(s%3)+.94*Math.sin(.31*this.time+t)-4.35*this.portrait),o+.18*Math.cos(.7*this.time+t),a),n.scale.setScalar((1.04+s%2*.45)*Math.min(1,(10-a)/6))}}shade(e,t,n,s){this.shadows.put(Jt,e,.012,t,n,s,1,-vt)}squad(e,t){this.captain.animate(e,t,this.time),this.software&&this.silhouettes.put(Jt,e.playerX-.47,.014,-.12,2.43,1.53,1,-vt),this.shade(e.playerX,0,.94,.67);const n=this.captain.muzzle;if(e.muzzleFlashTimer>0){const s=.4+9*e.muzzleFlashTimer;this.stars.put(e.weaponTier<3?16764265:Zt,n.x,n.y,n.z,s,s,1)}this.droneFlash=Math.max(0,this.droneFlash-t);for(let s=0;s<this.drones.length;++s){const r=this.drones[s];if(r.visible=s<e.drones,!r.visible)continue;const a=s%2?1:-1,o=s>>1,l=Math.sin(this.time*4.5+s*1.9),c=e.playerX+a*((a<0?1.1:1.41)+.63*o),h=ln(c,-3.92,3.92),d=1.08+o*.15+.097*l+.2*Math.abs(c-h),u=-.08-.67*o-.25*Math.abs(c-h);if(r.position.set(h,d,u),r.rotation.set(.08*l,-.14*a,.12*l),this.software&&this.shade(h,u,.81,.59),this.glows.put(Zt,h,d-.25,u,.46,.57,1),this.droneFlash>0){const g=.25+this.droneFlash*6;this.stars.put(16767884,h,d+.05,u-.38,g,g,1)}}}obstacles(e){for(const t of this.gates)t.visible=!1;for(const t of this.barrels)t.visible=!1;for(let t=0;t<e.gateRows.length;++t){const n=e.gateRows[t],s=e.playerZ-n.z;if(!(n.consumed||s<-51||s>0))for(let r=0;r<n.panels.length;++r){const a=n.panels[r],o=a.side==="right"?n.splitX:a.minX,l=a.side==="left"?n.splitX:a.maxX;this.gates[2*t+r].show(a,o,l,s),this.shade((o+l)/2,s,l-o+.4,.8),a.hitFlashTimer>0&&this.glows.put(a.isPositive?Zt:nn,(o+l)/2,1,s+.11,l-o,Mo,1)}}for(let t=0;t<e.barrels.length;++t){const n=e.barrels[t],s=e.playerZ-n.z;if(n.passed||n.destroyed||s<-46||s>0)continue;const r=ln((this.camera.position.z-s)*(this.portrait*.023+.066),1.34,3.35);this.barrels[t].show(n,s,r,this.camera),this.shade(n.x-.17,s,2.3,1.55),this.glows.put(Nt,n.x,n.radius+.33,s,2.66,2.42,1)}}sweepColumn(e,t){const n=e.boss;if(this.hitHold=n?.hitFlashTimer?.12:Math.max(0,this.hitHold-t),e.level!==1||e.onboardingStep!==2||e.onboardingSkipped||e.phase!=="boss_fight"||e.status!=="playing"||!n?.aliveCount||this.hitHold){this.focus?.removeAttribute("data-outer");return}this.focus??(this.focus=this.canvas.parentElement?.querySelector("#guide .focus")??null);let s=-1,r=0;for(const a of n.voxels)a.alive&&Math.abs(a.localX)>s&&(s=Math.abs(a.localX),r=a.gx);return r}structure(e,t,n){const s=e.playerZ-t.z;if(t.passed||!t.aliveCount||s<-77||s>2)return;const r=t.kind==="boss",a=t.voxelSize*.96,o=r?.18+.14*Math.sin(this.time*3.9):0,l=r?t.hitFlashTimer*2.4:0,c=Math.sin(this.time*4.7)*.14;let h=1/0,d=1/0,u=-1/0,g=-1/0;this.shade(t.centerX-.18,s,t.width*1.28,t.depth+1.8);for(let _=0;_<t.voxels.length;++_){const M=t.voxels[_];if(!M.alive)continue;const p=r&&Math.abs(M.localX)>t.width*.26&&M.localY>t.height*.32?c*Math.sign(M.localX)*(M.localY/t.height):0,y=M.worldX,C=M.worldY+o+p,w=e.playerZ-M.worldZ-l;if(this.voxels.put(M.hitFlash>0?Jt:Sr[M.colorId],y,C,w,a,a,a),n!==void 0&&Math.abs(M.gx-n)<=1){const A=this.projected.set(y,C,w).applyMatrix4(this.camera.matrixWorldInverse),E=9+a*.34*this.height*this.camera.projectionMatrix.elements[5]/-A.z;A.applyMatrix4(this.camera.projectionMatrix);const f=this.left+(1+A.x)*this.width*.5,S=this.top+(1-A.y)*this.height*.5;h=Math.min(h,f-E),u=Math.max(u,f+E),d=Math.min(d,S-E),g=Math.max(g,S+E)}if(r&&M.colorId===7){const A=a*(2.65+.26*Math.sin(this.time*7));this.glows.put(Zt,y,C,w+a*.58,A,A,1),this.stars.put(yi,y,C,w+a*.6,a,a,1)}e.weaponTier===4&&Math.abs(y-e.playerX)<ur+t.voxelSize*.5&&(M.worldZ<this.laserZ||M.worldZ===this.laserZ&&Math.abs(C-Cn)<Math.abs(this.laserY-Cn))&&(this.laserX=y,this.laserZ=M.worldZ,this.laserY=C)}this.focus&&h<u&&(this.focus.toggleAttribute("data-outer",!0),this.focus.style.setProperty("--arm-position",`translate(${Math.round(h)}px,${Math.round(d)}px)`),this.focus.style.setProperty("--arm-width",`${Math.ceil(u-h)}px`),this.focus.style.setProperty("--arm-height",`${Math.ceil(g-d)}px`))}laser(e){const t=this.captain.muzzle;for(let d=0;d<e.gateRows.length;++d){const u=e.gateRows[d];if(!(u.consumed||u.z<e.playerZ||u.z>=this.laserZ))for(let g=0;g<u.panels.length;++g){const _=u.panels[g];e.playerX>=_.minX-ur&&e.playerX<=_.maxX+ur&&(this.laserX=ln(e.playerX,_.minX,_.maxX),this.laserZ=u.z,this.laserY=Cn)}}for(let d=0;d<e.barrels.length;++d){const u=e.barrels[d];!u.passed&&!u.destroyed&&u.z>=e.playerZ&&u.z<this.laserZ&&Math.abs(u.x-e.playerX)<u.radius+ur&&(this.laserX=u.x,this.laserZ=u.z,this.laserY=u.radius)}const n=e.playerZ-this.laserZ;if(n>=t.z)return;const s=this.laserX-t.x,r=this.laserY-t.y,a=n-t.z,o=Math.hypot(s,r,a),l=Math.atan2(r,-a),c=-Math.asin(s/o),h=.93+.09*Math.sin(this.time*48);for(let d=0;d<Ki.length;++d){const u=(d-2.5)*.065*h;this.rays.put(Ki[d],t.x+s/2+u,t.y+r/2,t.z+a/2,.075*h,.085,o,l,c)}this.rays.put(Jt,t.x+s/2,t.y+r/2+.022,t.z+a/2,.126,.1,o,l,c),this.stars.put(yi,this.laserX,this.laserY,n+.28,1.75,1.75,1),this.glows.put(Zt,t.x,t.y,t.z,1.65,1.65,1)}bullets(e){const t=this.captain.muzzle;for(let n=0;n<e.projectiles.length;++n){const s=e.projectiles[n],r=e.playerZ-s.z,a=s.fromDrone?Zt:s.tier===1?mt:s.tier===2?16750658:s.tier===3?6943999:Ki[s.id%Ki.length],o=s.fromDrone?.072:s.tier===4?.19:.117,l=s.tier===4?1.25:s.fromDrone?.44:.74,c=s.fromDrone?0:ln((6+r)/5,0,1),h=s.x+c*(t.x-e.playerX),d=s.y+c*(t.y-s.y),u=s.fromDrone?r:Math.min(r,t.z);this.shots.put(a,h,d,u,o,o,l,0,-Math.atan2(s.vx,s.vz)),this.glows.put(a,h,d,u+l*.5,o*5.8,l*1.16,1)}e.weaponTier===4&&this.laserLife>0&&this.laser(e)}popup(e,t,n,s,r=!1,a=!1){r?(this.callouts[this.nextTick].start(e,t,n,s,!0,a),this.nextTick=(this.nextTick+1)%Wi):(this.callouts[this.nextCallout].start(e,t,n,s,!1,a),++this.nextCallout===this.callouts.length&&(this.nextCallout=Wi))}impact(e,t,n){const s=this.impacts[this.nextImpact];this.nextImpact=(this.nextImpact+1)%this.impacts.length,s.x=e,s.y=t,s.z=n,s.life=.13}handleEvents(e,t){for(let n=0;n<e.length;++n){const s=e[n];switch(s.type){case"shot_fired":s.fromDrone?this.droneFlash=.095:s.tier===4&&(this.laserLife=.17);break;case"gate_tick":{const r=this.nextTick%2?.75:-.75;this.popup(this.popups.tick,ln(s.x,-2.8,2.8)+r,3.65,s.z,!0),this.impact(s.x,Cn,s.z),this.debris.burst(s.x,Cn,s.z,Jt,4,.047,!0);break}case"gate_flipped":this.shake=Math.max(this.shake,.14),this.popup(this.popups.flip,ln(s.x,-2.4,2.4),4.4,s.z),this.debris.burst(s.x,1.18,s.z,Zt,22,.09,!0),this.debris.burst(s.x,1.18,s.z,yi,14,.062,!0);break;case"barrel_hit":this.impact(s.x,.73,s.z-.44),this.debris.burst(s.x,.8,s.z-.52,mt,4,.07,!0);break;case"barrel_destroyed":this.shake=Math.max(this.shake,.16),this.debris.burst(s.x,.62,s.z,Nt,22,.24),this.debris.burst(s.x,.9,s.z,Yt,9,.2),this.debris.burst(s.x,.75,s.z,Jt,14,.095,!0),(s.reward==="drones_3"||s.reward==="power_10")&&this.popup(this.popups[s.reward],s.x,3.85,s.z,!1,!0);break;case"weapon_evolved":{this.captain.evolve();const r=e[n-1];r?.type==="barrel_destroyed"&&this.popup(this.popups.upgrade,r.x,3.85,r.z,!1,!0);break}case"voxel_hit":case"voxel_destroyed":this.impact(s.x,s.y,s.z),s.type==="voxel_destroyed"&&this.debris.burst(s.x,s.y,s.z,Sr[s.colorId],1+(Math.random()<.6?1:0),.28);break;case"wall_impact":this.shake=Math.max(this.shake,.21);break;case"boss_defeated":this.shake=.33;for(const r of Sr)this.debris.burst(s.x,2+Math.random()*2,s.z,r,19,.36),this.debris.burst(s.x,3,s.z,r,6,.125,!0);break}}}render(e,t){const{width:n,height:s,camera:r}=this;e.status==="title"&&r.aspect>=1.15?(!r.view?.enabled||r.view.fullWidth!==n||r.view.fullHeight!==s)&&r.setViewOffset(n,s,-Math.round(n*.185),0,n,s):r.view?.enabled&&r.clearViewOffset(),t=e.status==="paused"||e.rulesModalOpen?0:ln(t,0,.05),this.software||this.checkFrameTime(e.status==="playing"&&t>0);const a=e.chapter-1;this.scene.background!==this.skies[a]&&(this.scene.background=this.skies[a],this.fog.color.set(vo[a].horizon)),this.time+=t,this.shake*=Math.exp(-11*t),this.shakeX=Math.sin(this.time*119)*this.shake,this.shakeY=Math.cos(this.time*97)*this.shake*.71,this.poseCamera(e.playerX),this.scenery(e.playerZ),this.glows.count=this.stars.count=this.shadows.count=this.silhouettes.count=0,this.shots.count=this.rays.count=this.voxels.count=0,this.laserLife=Math.max(0,this.laserLife-t),this.laserX=e.playerX,this.laserZ=e.playerZ+Dc,this.laserY=Cn,this.squad(e,t),this.obstacles(e);for(let l=0;l<e.walls.length;++l)this.structure(e,e.walls[l]);const o=this.sweepColumn(e,t);e.boss&&this.structure(e,e.boss,o),this.bullets(e);for(let l=0;l<this.impacts.length;++l){const c=this.impacts[l];if(c.life<=0)continue;c.life-=t;const h=Math.max(.18,11*c.life);this.stars.put(16772558,c.x,c.y,e.playerZ-c.z+.34,h,h,1)}this.glows.upload(),this.stars.upload(),this.shadows.upload(),this.silhouettes.upload(),this.shots.upload(),this.rays.upload(),this.voxels.upload(),this.debris.update(t,e.playerZ);for(let l=0;l<this.callouts.length;++l)this.callouts[l].update(t,e,this.camera);for(let l=0;l<Wi;++l){const c=this.callouts[l];for(let h=0;c.label.visible&&h<this.callouts.length;++h)l!==h&&c.yieldTo(this.callouts[h])}this.renderer.render(this.scene,this.camera)}worldToScreen(e,t,n,s){const r=this.projected.set(e,t,s-n).project(this.camera);return{x:this.left+(1+r.x)*this.width*.5,y:this.top+(1-r.y)*this.height*.5,visible:Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&Math.abs(r.z)<=1}}getInteractiveTargets(e){e.playerX!==this.cameraX&&this.poseCamera(e.playerX);const t=[],n=(r,a,o,l,c,h)=>{if(c<e.playerZ||c-e.playerZ>46)return;const d=this.worldToScreen(o,l,c,e.playerZ);if(!d.visible)return;const u=Math.abs(this.worldToScreen(o+h,l,c,e.playerZ).x-d.x);t.push({id:r,label:a,x:d.x,y:d.y,radius:Math.max(12,u)})};for(const r of e.gateRows)if(!r.consumed)for(const a of r.panels)n(a.id,Ph(a),(a.minX+a.maxX)/2,Mo/2,r.z,.9);for(const r of e.barrels)!r.passed&&!r.destroyed&&n(r.id,r.label,r.x,r.radius,r.z,r.radius);const s=r=>{if(r.passed||!r.aliveCount)return;let a=1/0,o=0,l=0;for(const c of r.voxels){if(!c.alive)continue;const h=Math.abs(c.localX)+Math.abs(c.worldY-r.height*.45);h<a&&(a=h,o=c.worldX,l=c.worldY)}n(r.id,r.name,o,l,r.z,.95)};for(const r of e.walls)s(r);return e.boss&&s(e.boss),t.sort((r,a)=>a.y-r.y)}clearEffects(){this.hitHold=0,this.focus?.removeAttribute("data-outer"),this.debris.clear(),this.captain.reset(),this.time=0,this.shake=this.shakeX=this.shakeY=this.laserLife=this.droneFlash=0,this.nextCallout=Wi,this.nextTick=this.nextImpact=0;for(const e of this.impacts)e.life=0;for(const e of this.callouts)e.life=0,e.label.visible=!1}dispose(){this.canvas.parentElement?.classList.remove("software"),this.focus?.removeAttribute("data-outer"),this.overlayStyles.remove();const e=new Set,t=new Set,n=new Set([this.deck,this.drum,...Object.values(this.glass),...Object.values(this.popups),...this.skies]);this.scene.traverse(s=>{s instanceof kt&&(s instanceof go&&s.dispose(),e.add(s.geometry),t.add(s.material),s.material.map&&n.add(s.material.map))});for(const s of n)s.dispose();for(const s of e)s.dispose();for(const s of t)s.dispose();this.scene.clear(),this.sun.shadow.dispose(),this.renderer.dispose()}}const Dh={normal:"",hard:"HARD",boss:"BOSS",relief:"BLITZ"},o_={help:'<path d="M8 8a4.25 4.25 0 1 1 6.6 3.6Q12 13 12 15M12 19v.1" fill="none" stroke="currentColor" stroke-width="3.3"/>',sound:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14" stroke="currentColor" stroke-width="2.1" fill="none"/>',haptics:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="6.7" y="3" width="10.6" height="18" rx="2"/><path d="M11 18h2M3 7l-1 3 1 3-1 3m19-9 1 3-1 3 1 3"/></g>',pause:'<rect x="5" y="4" width="5.5" height="16" rx="1.7"/><rect x="14" y="4" width="5.5" height="16" rx="1.7"/>',restart:'<path d="M20 9a8 8 0 1 0-1 8" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M12 10l10-9v9z"/>',bolt:'<path fill="#ffdc32" stroke="#55330d" stroke-width="1.5" d="M13 1 3 14h7l-2 9L21 9h-8l3-8z"/><path d="m13 3-6 9h3z" fill="#fffbb0"/>',bot:'<g stroke="#142e5b" stroke-width="1.4"><path fill="#ffc52c" d="M11 3h2v5h-2zM1 9h22v8H1z"/><rect x="3.5" y="6" width="17" height="15" rx="3" fill="#ff5855"/><path d="M5 10h14v7H5z" fill="#162e52"/><circle cx="12" cy="3" r="2" fill="#ff8530"/></g><path fill="#73faff" d="M7 12h3v3H7zm7 0h3v3h-3z"/><path fill="#ffdc52" d="M8 18h8v2H8z"/>',play:'<path d="M5 3Q5 1 7 2l15 9q1 1 0 2L7 22q-2 1-2-1z"/>',endless:'<path d="M12 12C7 3 2 7 2 12s5 9 10 0 10-5 10 0-5 9-10 0Z" fill="none" stroke="currentColor" stroke-width="3.2"/>',levels:'<path d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z" stroke="currentColor" stroke-width=".1"/>',close:'<path d="m6 6 12 12M6 18 18 6" fill="none" stroke="currentColor" stroke-width="3.8"/>',next:'<path d="m8 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="4"/>',star:'<path d="m12 1 3.6 6.8 7.3 1.3-5.3 5.4 1.2 7.6-6.8-3.5-6.8 3.5 1.2-7.6L1 9.1l7.3-1.3Z" fill="#ffd323" stroke="#ba610b" stroke-width="1.5"/><path d="m12 4-2.5 5.6L5 10l6 2z" fill="#fff9bd"/>'};function hn(i){return`<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">${o_[i]}</svg>`}const l_={1:'<path fill="#208aff" d="M5 11h30v12H5z"/><path fill="#ffc52b" d="M1 13h6v8H1zm14-7h15v6H15z"/><path fill="#75eaff" d="M18 5h10v7H18z"/><path d="M10 15h7m10 2h5" stroke="white"/>',2:'<path fill="#ff535a" d="M7 8h26v14H7z"/><path fill="#ffc52b" d="M16 8h5v14h-5z"/><path fill="#c32b45" d="M2 6h10v6H2zM0 13h10v6H0zm4 7h10v6H4z"/><path d="M27 5h7v4h-7" fill="#accfee"/>',3:'<path fill="#556b97" d="M3 8h24v14H3z"/><path stroke="#b5d3fa" d="M4 11h21M4 15h21M4 19h21"/><path fill="#ffcd31" d="M9 7h5v16H9zm14 0h12v16H23z"/><ellipse cx="4" cy="15" rx="3" ry="7" fill="#354367"/>',4:'<path fill="#8c57ec" d="M10 9h23v13H10z"/><path fill="#54f0ff" d="m0 15 9-5h6v10H9zm22-3h8v7h-8z"/><path fill="#ffdc59" d="M14 7h5v16h-5zm17 0h5v16h-5z"/>'};function Ec(i){return`<svg aria-hidden="true" viewBox="-1 -1 41 34"><g transform="rotate(-22 20 16)" stroke="#102f61" stroke-width="1.7" stroke-linejoin="round">
    <path fill="#2353a0" d="M20 18h9l3 13h-7z"/>${l_[i]}</g></svg>`}function _s(i,e,t){return`<button class="toy tool ${t}" data-ui-id="${i}" aria-label="${e}" title="${e}">${hn(i)}</button>`}const wc=1.4;class c_{constructor(e){U(this,"power");U(this,"powerPill");U(this,"level");U(this,"levelTag");U(this,"badges");U(this,"meter");U(this,"caption");U(this,"fill");U(this,"thumb");U(this,"toast");U(this,"rewards");U(this,"wave");U(this,"sound");U(this,"haptics");U(this,"playTools");U(this,"playInfo");U(this,"tier");U(this,"lastPower",null);U(this,"toastTime",0);U(this,"powerPulse",0);const t=Object.values(xi);e.innerHTML=`
      <div class="stats">
        <div class="pill level"><span></span><b class="level-tag"></b></div>
        <div class="pill power" aria-label="Power">${hn("bolt")}<span></span></div>
        <div class="pill weapon">
          ${t.map(({tier:s,label:r,shortLabel:a})=>`<span data-tier="${s}">${Ec(s)}<span>${r}<b>${a}</b></span></span>`).join("")}
        </div>
      </div>
      <div class="meter">
        <span></span>
        <div class="track"><i></i>${hn("bot")}</div>
      </div>
      <div class="tools">
        ${_s("help","How to play","blue")}
        ${_s("sound","Sound","cyan")}
        ${_s("haptics","Haptics","purple")}
        ${_s("pause","Pause","gold")}
        ${_s("restart","Restart","coral")}
      </div>
      <div class="rail" data-ui-id="rail">
        ${hn("next")}<strong>SLIDE TO MOVE</strong>${hn("next")}
        <div class="rail-groove"><i></i></div>
      </div>
      <div class="toast" aria-live="polite">
        ${t.map(({tier:s,label:r})=>`<span data-reward="${s}">${Ec(s)}${s===3?"ROTARY MINIGUN":r}!</span>`).join("")}
        <span data-reward="boss">${hn("bot")}BOSS SHOWDOWN!</span>
        <span data-reward="wave">${hn("star")}<span></span></span>
      </div>`,this.level=e.querySelector(".level span"),this.levelTag=e.querySelector(".level-tag"),this.powerPill=e.querySelector(".power"),this.power=e.querySelector(".power span"),this.badges=e.querySelectorAll(".weapon [data-tier]"),this.meter=e.querySelector(".meter"),this.caption=e.querySelector(".meter span"),this.fill=e.querySelector(".track i"),this.thumb=e.querySelector(".rail-groove i"),this.sound=e.querySelector("[data-ui-id=sound]"),this.haptics=e.querySelector("[data-ui-id=haptics]"),this.playTools=e.querySelectorAll(".tools :is([data-ui-id=help], [data-ui-id=pause], [data-ui-id=restart])"),this.playInfo=e.querySelectorAll(".stats, .meter, .rail"),this.setPlaying(!1),this.toast=e.querySelector(".toast"),this.rewards=this.toast.querySelectorAll("[data-reward]"),this.wave=this.toast.querySelector("[data-reward=wave] span");const n=e.parentElement;n?.classList.contains("software")&&(this.level.textContent="LVL 1",this.power.textContent=String(is[0].startPower),this.badges[0].classList.add("active"),this.caption.textContent="0%",this.fill.style.transform="scaleX(.01)",queueMicrotask(()=>this.prepareTitle(n)))}prepareTitle(e){const t=e.querySelector(".launch [data-ui-id=play]");if(!t)return;const n=document.createElement("div");n.className=t.className,n.setAttribute("role","status"),n.textContent="LOADING...",t.replaceWith(n),e.addEventListener("play-ready",()=>{n.replaceWith(t)},{once:!0})}settings(e,t){this.sound.ariaPressed=String(e),this.haptics.ariaPressed=String(t),this.sound.title=e?"Mute sound":"Enable sound",this.haptics.title=t?"Disable haptics":"Enable haptics"}setPlaying(e){this.playInfo.forEach(t=>{t.ariaHidden=String(!e)}),this.playTools.forEach(t=>{t.disabled=!e,t.tabIndex=e?0:-1,t.setAttribute("aria-hidden",String(!e))})}reset(){this.toastTime=0,this.powerPulse=0,this.lastPower=null,this.powerPill.style.transform="",this.toast.style.opacity="0"}update(e,t,n){const s=e.mode==="campaign"?`LVL ${e.level}`:`WAVE ${e.endlessWave}`;this.level.textContent!==s&&(this.level.parentElement.toggleAttribute("data-endless",e.mode==="endless"),this.level.textContent=s),this.levelTag.dataset.tag!==e.levelTag&&(this.levelTag.dataset.tag=e.levelTag,this.levelTag.textContent=Dh[e.levelTag],this.level.classList.toggle("special",e.levelTag!=="normal"));const r=String(e.power);if(this.lastPower!==null&&this.lastPower!==e.power&&(this.powerPulse=.28),this.lastPower=e.power,this.power.textContent!==r&&(this.power.textContent=r),this.powerPulse>0){this.powerPulse=Math.max(0,this.powerPulse-n);const h=1-this.powerPulse/.28,d=1+Math.sin(h*Math.PI)*.16;this.powerPill.style.transform=this.powerPulse>0?`scale(${d.toFixed(3)})`:""}if(this.tier!==e.weaponTier){this.tier=e.weaponTier;const h=String(this.tier);this.badges.forEach(d=>d.classList.toggle("active",d.dataset.tier===h))}const a=e.phase==="boss_fight"&&e.boss;this.meter.classList.toggle("showdown",!!a);const o=a?a.aliveCount/a.totalCount:e.progress,l=a?`SODA-BOT · ${a.aliveCount}`:`${Math.floor(e.progress*100)}%`;this.caption.textContent!==l&&(this.caption.textContent=l),this.fill.style.transform=`scaleX(${o})`;const c=(e.playerX-ni)/(Ms-ni);this.thumb.style.transform=`translate3d(${c*100}%, 0, 0)`;for(const h of t)h.type==="weapon_evolved"&&this.celebrate(h.tier),h.type==="boss_phase_started"&&this.celebrate("boss"),h.type==="endless_wave_cleared"&&(this.wave.textContent=`WAVE ${h.wave} CLEAR!`,this.celebrate("wave"));if(this.toastTime>0){this.toastTime=Math.max(0,this.toastTime-n);const h=Math.min(1,(wc-this.toastTime)/.16),d=Math.min(1,this.toastTime/.28);this.toast.style.opacity=String(h*d),this.toast.style.transform=`translate3d(-50%, ${6*(d-h)}px, 0)`}}celebrate(e){const t=String(e);this.rewards.forEach(n=>n.classList.toggle("active",n.dataset.reward===t)),this.toastTime=wc}}const h_=`<svg viewBox="0 0 36 30" aria-hidden="true">
  <path fill="#ff6067" stroke="#b82a41" stroke-width="2" d="M2 5h14v20H2z"/>
  <path fill="#30bdff" stroke="#1359b3" stroke-width="2" d="M19 5h15v20H19z"/>
  <path stroke="white" stroke-width="3" d="M5 15h8m9 0h9m-4.5-4.5v9"/>
</svg>`,u_=`<svg viewBox="0 0 36 30" aria-hidden="true">
  <g transform="rotate(-16 18 15)" fill="#ffcd32" stroke="#985008" stroke-width="1.8">
    <rect x="2" y="4" width="31" height="22" rx="6"/><ellipse cx="28" cy="15" rx="5.5" ry="11" fill="#ff9924"/>
    <path stroke="#474869" stroke-width="3" fill="none" d="M9 4q-6 11 0 22M24 4q-6 11 0 22"/>
    <path d="M16 7l-6 9h4l-1 6 6-9h-4z" fill="white" stroke="none"/>
  </g>
</svg>`,Ih=i=>`<svg viewBox="0 0 36 30" aria-hidden="true">
  <path fill="#2196ff" stroke="#113e87" stroke-width="1.8" stroke-linejoin="round"
    d="${i}"/>
</svg>`,d_=Ih("M2 11h18V4l14 11-14 11v-7H2z"),Tc=[{symbol:h_,text:"Slide left/right — shoot the <b>RED</b> gate to flip <strong>BLUE!</strong>",retry:"Missed! Slide over — flip the NEXT <b>RED</b> gate <strong>BLUE!</strong>"},{symbol:u_,text:"Blast the <em>GOLD</em> barrel to evolve your weapon!",retry:"Missed! Slide &amp; smash the rescue <em>GOLD</em> barrel!"},{symbol:Ih("M1 15 11 5v7h14V5l10 10-10 10v-7H11v7z"),text:`Sweep <strong>LEFT &amp; RIGHT</strong> — blast Soda-Bot<span class="apostrophe">'</span>s outer arms!`,retry:"No upgrade — sweep left &amp; right on Boss arms!"}],Ac={2:"Steer through <strong>blue</strong> gates to gain power!",3:"Blast the <em>gold</em> barrel first, then flip <b>red!</b>",4:"<b>HARD!</b> Blast <em>gold</em> early to power through armor!",5:"Shoot <strong>blue</strong> to push the divider wider!",10:"Chapter Boss ahead! Charge <strong>blue</strong> for extra firepower!",11:"Stack <strong>+</strong> before <strong>×2</strong>. Dodge <b>÷2!</b>",12:"Track the moving divider. Stay on <strong>blue!</strong>",21:"Blast <em>gold</em> for the armor-piercing Laser Cannon!"};class f_{constructor(e,t){U(this,"focus");U(this,"cue");U(this,"skip");U(this,"previous","");this.root=e,this.renderer=t,e.innerHTML=`
      <style>
        #guide[data-cue^="boss_sweep"] { transition: none; }
        #hud:has(+ #guide[data-cue="boss_sweep"]) .rail svg,
        #hud:has(+ #guide[data-cue="boss_sweep_left"]) .rail svg:first-of-type,
        #hud:has(+ #guide[data-cue="boss_sweep_right"]) .rail svg:last-of-type {
          color: #fff18c;
          animation: sweep-pulse .65s ease-in-out infinite alternate;
        }
        @keyframes sweep-pulse { to { scale: 1.2; color: #ffca31; } }
        /* Draw the arrows even in WebViews missing the arrow glyphs. */
        .cue .sweep-arrow {
          display: inline-block;
          width: 1.1em;
          height: .85em;
          vertical-align: -.07em;
          overflow: hidden;
          text-indent: -2em;
          background: currentColor;
          clip-path: polygon(0 37%, 55% 37%, 55% 0, 100% 50%, 55% 100%, 55% 63%, 0 63%);
        }
        [data-cue="boss_sweep_left"] .cue :is(svg, .sweep-arrow) { scale: -1 1; }
      </style>
      <div class="hint">
        <span class="cue" aria-live="polite"></span>
        <button data-ui-id="skip" disabled>SKIP</button>
      </div>
      <div class="focus" aria-hidden="true"></div>
      <svg class="hand" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="15" cy="10" r="9" fill="#ffdc44" stroke="white" stroke-width="2"/>
        <path fill="white" stroke="#103a79" stroke-width="2.6" stroke-linejoin="round"
          d="M12 26V10a3.5 3.5 0 0 1 7 0v10q3-5 7 0 4-3 7 2 7-1 7 6v3q0 6-6 12H17L5 30q-4-7 2-7z"/>
        <path fill="#77ceff" d="M15 38h21l-3 4H18z"/>
      </svg>`,this.focus=e.querySelector(".focus"),this.cue=e.querySelector(".cue"),this.skip=e.querySelector("button")}update(e){const t=e.onboardingStep,n=e.level===1&&t<3,s=e.gateRows.find(M=>!M.consumed),r=e.level===3||e.level===4,a=e.level===21?e.barrels.find(M=>M.reward==="weapon_tier_4"):r?e.barrels[0]:void 0,o=r&&e.barrelsDestroyed>0&&s===e.gateRows[0]?s?.panels.find(M=>!M.isPositive):void 0;let l=n?t:0,c="";e.level===10&&e.phase==="boss_fight"?(l=2,c="Sweep <strong>both arms</strong> to finish the Chapter Boss!"):o?c="Switch lanes! Flip <b>red</b> for more power!":e.level===21&&s===e.gateRows[0]?c="Take <strong>blue</strong>, then blast <em>gold</em> for the Laser Cannon!":a?(l=1,!a.destroyed&&!a.passed&&(c=Ac[e.level])):(s===e.gateRows[0]||e.level===11&&s?.panels.some(M=>M.op==="mul"))&&(c=Ac[e.level]);const h=e.mode==="campaign"&&!e.onboardingSkipped&&(n||!!c),d=h?`${e.level}-${l}-${e.onboardingCue}`:"";if(d!==this.previous){const M=n&&e.onboardingCue===(t===0?"missed_gate_retry":"missed_barrel_retry");if(this.root.dataset.cue=h?e.onboardingCue:"default",this.previous=d,this.root.classList.toggle("active",!!d),this.root.classList.toggle("slide",h&&(!n||t===0)),this.root.classList.toggle("retry",M),this.skip.disabled=!d,this.root.inert=!d,h){let m=Tc[l].symbol,p=n?Tc[t][M?"retry":"text"]:c;if(e.onboardingCue==="boss_sweep_left"||e.onboardingCue==="boss_sweep_right"){const y=e.onboardingCue==="boss_sweep_left";m=d_,p=`Slide <strong>${y?"LEFT":"RIGHT"} ${`<span class="sweep-arrow">${y?"←":"→"}</span>`}</strong> to smash the last Boss cubes!`}this.cue.innerHTML=`<small>${n?t+1+"/3":"TIP"}</small>${m}<span>${p}</span>`}}if(!h)return;const u=o??s?.panels.find(M=>M.isPositive)??s?.panels[0],g=a??e.barrels.find(M=>!M.destroyed&&!M.passed),_=e.walls.find(M=>!M.passed&&M.aliveCount)??e.boss;l===0&&s&&u?this.highlight(e,(u.minX+u.maxX)/2,1,s.z,u.maxX-u.minX,2.3):l===1&&g?this.highlight(e,g.x,.8,g.z,1.9,1.7):l===2&&_?this.highlight(e,_.centerX,_.height/2,_.z,_.width,_.height):this.focus.hidden=!0}highlight(e,t,n,s,r,a){if(this.focus.hidden=s<e.playerZ+2,this.focus.hidden)return;const o=this.renderer.worldToScreen(t-r/2,n+a/2,s,e.playerZ),l=this.renderer.worldToScreen(t+r/2,n-a/2,s,e.playerZ);this.focus.style.transform=`translate(${o.x-8}px,${o.y-8}px)`,this.focus.style.width=`${l.x-o.x+16}px`,this.focus.style.height=`${l.y-o.y+16}px`}}const Vo={coral:["#ffb098","#ff505b","#b3244a"],blue:["#83ecff","#2196ff","#2053b9"],gold:["#fff782","#ffbe17","#e27b0a"],violet:["#e2baff","#a15bf3","#6332b4"],aqua:["#abfffb","#25d8ec","#048abe"]},Sa=`
  <rect width="240" height="108" rx="12" fill="#def4ff" stroke="none"/>
  <path fill="#fff" stroke="none" d="M0 34h10V23h21v8h13v10H0zm240-16h-11V9h-18v12h-14v9h43z"/>
  <path fill="#c6e6fb" stroke="none" d="M0 68l240-9v37q0 12-12 12H12Q0 108 0 96"/>`;function yn(i,e){const[t,n,s]=Vo[e];return`<g transform="translate(${i} 0)" fill="${n}">
    <path d="M-5-24H5v48H-5z"/>
    <path fill="${s}" stroke="none" d="M1-23h3v46H1z"/>
    <path stroke="${t}" d="M-2-20v39"/>
    ${[-25,24].map(r=>`<g transform="translate(0 ${r})">
      <path d="M-8-3l5-3H8v9L3 6H-8z"/>
      <path fill="${t}" stroke="none" d="M-7-3l4-2H7L3-2H-7z"/>
      <path fill="${s}" stroke="none" d="M3-2l4-2v7L3 5z"/>
    </g>`).join("")}
  </g>`}function Xi(i,e){const[t,n,s]=Vo[e];return`<g stroke="none">
    <rect y="-23" width="${i}" height="46" fill="${n}" stroke="${s}"/>
    <path fill="${t}" d="M0-22h${i}v5H0zM0 18h${i}v4H0z"/>
    <path fill="#fff" opacity=".24" d="M0-20h${i}v7L0 2zM0 17l21-36h9L8 17z"/>
    <path stroke="#fff" d="M0-20h${i}M0 20h${i}"/>
  </g>`}const Rc=`<g fill="#ffc119">
  <path d="M-20-7H-3v-10L20 0-3 17V7h-17z" stroke-width="3"/>
  <path fill="#fff699" stroke="none" d="M-18-5h17v-8L15-1 0-7v6h-18z"/>
  <path fill="#fa810e" stroke="none" d="M-18 2H0v6l15-8L-1 13V5h-17z"/>
</g>`,ya='<path fill="#fffbd2" stroke="#ffad00" d="M0-14l3 9 9-4-5 8 9 4-11 1-2 10-5-9-11 5 6-10-7-6 11 2z"/>',p_=["M-4-3L1-6V6M-4 6H5","M-4-3C-3-8 5-7 4-2Q4 0-4 6H5","M-4-5Q4-8 4-3Q4 0-1 0Q4 0 4 3Q4 8-4 5","M1-6L-5 2H5M3-6V6"];function dr(i,e){return`<g fill="none">
    <title>${i}</title>
    <path d="${e}" stroke-width="10"/>
    <path d="${e}" stroke="white" stroke-width="5.5"/>
  </g>`}function _i(i,e,t,n,s=0){const[r,a,o]=Vo[n];return`<g transform="translate(${i} ${e}) rotate(${s}) scale(${t/16})" stroke-width="1.6">
    <path fill="${a}" d="M-8-5l5-4L8-7V5L3 9-8 7z"/>
    <path fill="${r}" stroke="none" d="M-7-5l4-3 10 2-4 3z"/>
    <path fill="${o}" stroke="none" d="M3-3l4-3V5L3 8z"/>
    <path fill="none" stroke="#fff" stroke-width="1.2" d="M-6 0v-4l7 1"/>
  </g>`}const Cc='<rect x="2" y="81" width="236" height="25" rx="12.5" fill="#e83148" stroke="#a91c39"/>',Lc='<path fill="#ffef64" d="M9 0h6l-5 8h6L3 21l3-9H0z"/>';function m_(){return`<article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Shoot -8 to flip it to +12. Red drains power. Zero power means defeat." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${Sa}
      <path stroke="#94bfe4" stroke-width="6" d="M12 66l75 5m66 0 75-5"/>
      <g transform="translate(14 37) skewY(4)">
        ${Xi(73,"coral")}
        ${yn(0,"coral")}${yn(73,"coral")}
        ${dr("-8","M18 0H29M46 0C36 0 36-12 46-12S56 0 46 0C35 0 35 12 46 12S57 0 46 0Z")}
      </g>
      <g transform="translate(120 40)">${Rc}</g>
      <g transform="translate(153 42) skewY(-4)">
        ${Xi(73,"blue")}
        ${yn(0,"blue")}${yn(73,"blue")}
        ${dr("+12","M12 0H25M18.5-6.5V6.5M32-6L38-10V10M33 10H43M49-5C51-14 64-11 62-4Q62-1 49 10H63")}
      </g>
      <path stroke="#168dff" stroke-width="6" d="M18 75l13-15"/>
      <path stroke="#fff" stroke-width="3" d="M18 75l13-15"/>
      <g transform="translate(32 57) scale(.87)">${ya}</g>
      <path fill="white" stroke="#20c7ff" d="M211 4l3 10 9 3-9 3-3 10-3-10-9-3 9-3zM167 52l2 6 7 2-7 2-2 7-2-7-6-2 6-2z"/>
      ${Cc}
      <g fill="white" stroke="none" font-size="17" font-weight="950">
        <title>RED = -⚡ · ⚡0 = LOSE!</title>
        <text x="13" y="100" textLength="40" lengthAdjust="spacingAndGlyphs">RED</text>
        <path stroke="white" stroke-width="2.8" d="M59 92h11m-11 5h11m7-2.5h6M151 92h11m-11 5h11"/>
        <g transform="translate(85 83)">${Lc}</g>
        <circle cx="109" cy="94" r="2.5"/>
        <g transform="translate(117 83)">${Lc}</g>
        <text x="134" y="100">0</text>
        <text x="168" y="100" textLength="59" lengthAdjust="spacingAndGlyphs">LOSE!</text>
      </g>
    </svg>
    <h3>Flip Red — Don<span class="apostrophe">'</span>t Hit <span class="bolt">⚡</span>0!</h3>
    <p>Drag to aim. Auto-fire flips red to blue! Red drains <span class="bolt">⚡</span>. At 0 you lose!</p>
  </article>
  <article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Push the divider toward red. Choose ×2 over ÷2." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${Sa}
      <path stroke="#94bfe4" stroke-width="6" d="M11 91h121m29 9h66"/>
      <g transform="translate(13 52) scale(1 1.24)">
        ${Xi(88,"blue")}
        <g transform="translate(88 0)">${Xi(31,"coral")}</g>
        ${yn(0,"blue")}${yn(119,"coral")}
        <path stroke="#fff" stroke-width="3" stroke-dasharray="4 6" d="M50-25v50"/>
        <path stroke-width="11" d="M16 0h20M26-10v20M98 0h11"/>
        <path stroke="#fff" stroke-width="6" d="M16 0h20M26-10v20M98 0h11"/>
        ${yn(88,"gold")}
        <g transform="translate(71 0)">${Rc}</g>
      </g>
      <path stroke="#168dff" stroke-width="6" d="M28 101l8-19"/>
      <path stroke="#fff" stroke-width="3" d="M28 101l8-19"/>
      <g transform="translate(38 78) scale(.85)">${ya}</g>
      <g transform="translate(159 30) skewY(-4) scale(1 .74)">
        ${Xi(67,"violet")}
        ${yn(0,"violet")}${yn(67,"gold")}
        ${dr("×2","M14-7L28 7M14 7L28-7M38-6C40-15 56-13 53-4Q52 0 38 11H54")}
      </g>
      <g transform="translate(159 83) skewY(-4) scale(1 .74)">
        ${Xi(67,"coral")}
        ${yn(0,"coral")}${yn(67,"coral")}
        ${dr("÷2","M14 0H28M21-10v.1M21 10v.1M38-6C40-15 56-13 53-4Q52 0 38 11H54")}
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
      <g transform="translate(49 18) scale(.7)">${ya}</g>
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
        <path d="${p_[e]}" fill="none" stroke-width="3.5"/>
      </g>`).join("")}
    </svg>
    <h3>Blast Barrels &amp; Evolve</h3>
    <p>Blast gold barrels for guns or drones. Laser Cannon pierces armor!</p>
  </article>
  <article>
    <svg viewBox="0 0 240 108" role="img" aria-label="Sweep both arms. If Soda-Bot reaches you, you lose." stroke="#153457" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      ${Sa}
      <path fill="#ffcf26" stroke="#ff8b16" d="M3 30l30-7L21 4l29 13 9-15 8 14 33-12-9 16 31 11-32 4 12 17-31-9-20 10 1-11-34 8 16-15z"/>
      ${_i(12,13,14,"blue",-23)}
      ${_i(14,45,12,"violet",24)}
      ${_i(29,27,17,"coral",21)}
      ${_i(39,9,10,"gold",11)}
      ${_i(107,11,12,"aqua",-13)}
      ${_i(108,45,15,"blue",24)}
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
      ${_i(39,42,15,"gold",-19)}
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
      ${Cc}
      <g fill="white" stroke="none" font-size="17" font-weight="950">
        <title>REACHES YOU = LOSE!</title>
        <text x="13" y="100" textLength="132" lengthAdjust="spacingAndGlyphs">REACHES YOU</text>
        <path stroke="white" stroke-width="2.8" d="M151 92h11m-11 5h11"/>
        <text x="168" y="100" textLength="59" lengthAdjust="spacingAndGlyphs">LOSE!</text>
      </g>
    </svg>
    <h3>Sweep Before Boss Arrives!</h3>
    <p>Sweep left &amp; right! Shatter every Boss cube before it reaches you!</p>
  </article>`}function g_(i,e){i.inert=!0,i.innerHTML=`<section class="rulebook">
    <header>
      <h2 id="rules-heading">HOW TO PLAY</h2>
      <button class="toy tool coral" aria-label="Close rules" data-ui-id="close-rules">${hn("close")}</button>
    </header>
    <div class="cards" tabindex="0">${m_()}</div>
    <footer>
      <button class="toy blue" data-ui-id="replay-tutorial">REPLAY TUTORIAL</button>
      <button class="toy gold primary" data-ui-id="rules-play"></button>
    </footer>
  </section>`;const t=i.querySelector(".primary"),n=i.querySelector("[data-ui-id=close-rules]"),s=i.querySelector(".cards");let r=null,a=0;document.addEventListener("pointerdown",()=>{a=0},!0),document.addEventListener("click",o=>{a&&performance.now()<a&&(a=0,o.stopImmediatePropagation(),o.preventDefault())},!0);for(const o of i.querySelectorAll("button"))o.addEventListener("pointerdown",l=>{l.button!==0||o!==n&&l.pointerType!=="touch"||(r={button:o,id:l.pointerId})}),o.addEventListener("pointerup",l=>{if(r?.id!==l.pointerId||r.button!==o)return;r=null;const c=o.getBoundingClientRect(),h=o===n?12:0;l.clientX<c.left-h||l.clientX>c.right+h||l.clientY<c.top-h||l.clientY>c.bottom+h||(l.preventDefault(),l.stopPropagation(),o===n?e():o.click(),a=performance.now()+450)}),o.addEventListener("pointercancel",()=>{r=null});return i.addEventListener("cancel",o=>{o.preventDefault(),e()}),i.addEventListener("click",o=>{o.target===i&&e()}),o=>{r=null,t.textContent=o,i.inert=!1,i.showModal(),t.focus({preventScroll:!0}),s.scrollTop=0}}const __={V:"M0 0H2V5H4V0H6V6H5V7H4V8H2V7H1V6H0Z",O:"M1 0H5V1H6V7H5V8H1V7H0V1H1ZM2 2V6H4V2Z",X:"M0 0H2V2H4V0H6V3H5V5H6V8H4V6H2V8H0V5H1V3H0Z",E:"M0 0H6V2H2V3H5V5H2V6H6V8H0Z",L:"M0 0H2V6H6V8H0Z",G:"M1 0H6V2H2V6H4V5H3V3H6V8H1V7H0V1H1Z",A:"M1 0H5V1H6V8H4V6H2V8H0V1H1ZM2 2V4H4V2Z",T:"M0 0H6V2H4V8H2V2H0Z",B:"M0 0H5V1H6V3.5H5V4.5H6V7H5V8H0ZM2 1.7V3.2H4V1.7ZM2 4.8V6.3H4V4.8Z",I:"M.5 0H5.5V2H4V6H5.5V8H.5V6H2V2H.5Z",Z:"M0 0H6V3H5V4H4V5H3V6H6V8H0V5H1V4H2V3H3V2H0Z"};function ba(i,e,t,n,s){const r=[...i].map((a,o)=>`<path transform="translate(${o*7} 0)" d="${__[a]}"/>`).join("");return`<g transform="${e}" stroke-linejoin="round" fill-rule="evenodd">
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
  </g>`}const v_=`<h1 aria-label="Voxel Gate Blitz">
  <svg viewBox="-2 -2 69 30" aria-hidden="true">
    ${ba("VOXEL","translate(3 0) scale(1.72 1.63)","#b2ffff","#44d9ff","#1483ea")}
    ${ba("GATE","translate(0 15.5) scale(1 1.12)","#fff992","#ffd338","#ff8b11")}
    ${ba("BLITZ","translate(30 15.5) scale(1 1.12)","#ffbb8c","#ff6968","#ea2546")}
    <path fill="white" d="M6 -2l.5 2.4L9 1 6.5 1.5 6 4l-.5-2.5L3 1 5.5.4zm45 15 .5 2.2 2 .4-2 .5L51 18l-.4-1.9-2-.5 2-.5z"/>
  </svg>
</h1>`;function un(i,e,t,n){return`<button class="toy ${t}" data-ui-id="${i}">${n?hn(n):""}${e}</button>`}const yr=un("levels","LEVELS","milk","levels"),yo=un("how-to-play","HOW TO PLAY","milk","help"),Ea=un("home","MAIN MENU","milk"),x_=un("endless","ENDLESS BLITZ","blue","endless"),Go=Object.values(Ic),$i=Mi/Go.length,M_=`<section class="panel selector" aria-label="Level select">
  <header><h2>LEVELS</h2><span class="star-count" aria-label="Campaign stars"></span></header>
  <div class="chapters" role="group" aria-label="Chapters">
    ${Go.map((i,e)=>{const t=`${e*$i+1}–${(e+1)*$i}`,n=`Ch.${e+1} · ${i} (${t})`;return`<button data-ui-id="chapter-${e+1}" aria-label="${n}" title="${n}">
        Ch.${e+1}<span>${t.replace("–","—")}</span></button>`}).join("")}
  </div>
  <div class="chapter-banner" aria-live="polite">
    ${hn("bot")}<h3></h3><span class="star-count" aria-label="Chapter stars"></span>
  </div>
  <div class="numbers"></div>
  ${un("back","BACK","milk","next")}
</section>`;function Pc(i){const e=[...i].reduce((t,n)=>t+Number(n),0);return`${hn("star")}${e} / ${i.length*3}`}function wa(i,e,t=Math.ceil(e.currentLevel/$i)){i.querySelector(".selector")||(i.innerHTML=M_);const n=(t-1)*$i,{currentLevel:s,highestUnlockedLevel:r,starsCompact:a}=e;i.querySelectorAll(".chapters button").forEach((l,c)=>{l.setAttribute("aria-pressed",String(c===t-1))});const o=i.querySelector(".chapter-banner");o.dataset.chapter=String(t),o.querySelector("h3").textContent=Go[t-1],o.querySelector(".star-count").innerHTML=Pc(a.slice(n,n+$i)),i.querySelector("header .star-count").innerHTML=Pc(a),i.querySelector(".numbers").innerHTML=is.slice(n,n+$i).map(({level:l,tag:c})=>{const h=Number(a[l-1]),d=l===s,u=h>0||l<=r,g=d?"gold":u?"blue":"milk",_=Dh[c];return`<button class="toy ${g}" data-ui-id="level-${l}" aria-current="${d?"step":"false"}"
          aria-label="Level ${l} ${_}, ${h} of 3 stars">
        ${_?`<b class="level-tag" data-tag="${c}">${_}</b>`:""}
        ${l}
        <span class="mini-stars" aria-hidden="true">${'<i class="earned">★</i>'.repeat(h)}${"<i></i>".repeat(3-h)}</span>
      </button>`}).join("")}function S_(i){if(i.lossReason==="power_depleted")return'Squad power hit <span class="bolt">⚡</span>0! Flip red gates blue &amp; clear armored walls!';if(i.level>=11&&i.power<18&&i.gateRows.some(t=>t.panels.some(n=>n.op!=="add")))return"Stack + gates before ×2 &amp; dodge ÷2 to melt the Boss!";if(i.barrelsDestroyed===0&&i.weaponTier===1)return"Blast the gold barrel first to evolve your blaster!";if(i.gatesFlipped===0)return"Flip red gates blue to boost squad power &amp; drones!";const e=Math.ceil(i.bossRemainingPct);return e>25?`Soda-Bot had ${e}% left! Prioritize barrels, flip gates &amp; sweep arms!`:`So close — ${e}% left! Sweep left &amp; right across Soda-Bot<span class="apostrophe">'</span>s outer arms!`}function y_(i){const t=`<small>${i.mode==="endless"?`WAVE ${i.endlessWave}`:`LEVEL ${i.level}`}</small>`;if(i.status==="paused")return`${t}<h2>PAUSED</h2>
    ${un("resume","RESUME","gold primary","play")}
    ${un("reset","RESTART","blue","restart")}
    <div class="pair">${yr}${yo}</div>${Ea}`;if(i.status==="won"){const n=hn("star").repeat(i.stars),s=i.level<i.maxLevels?un("next","NEXT LEVEL","gold primary","next"):un("endless","ENDLESS BLITZ","gold primary","endless");return`${t}<h2>VICTORY!</h2>
      <div class="stars" aria-label="${i.stars} stars">${n}</div>
      <dl>
        <div><dt>Voxels Shattered</dt><dd>${i.voxelsShattered}</dd></div>
        <div><dt>Gates Flipped</dt><dd>${i.gatesFlipped}</dd></div>
        <div><dt>Score</dt><dd>${i.score}</dd></div>
      </dl>
      ${s}<div class="pair">${un("replay","REPLAY","blue","restart")}${yr}</div>${Ea}`}return`${t}<h2>GO AGAIN!</h2>
    <p>${S_(i)}</p>
    <strong class="score">SCORE · ${i.score}</strong>
    ${un("retry","RETRY","gold primary","restart")}
    <div class="pair">${yr}${yo}</div>${Ea}`}function b_(i,e){e.status==="title"?i.innerHTML=`<section class="title">
      <div class="brand">${v_}<p>Flip gates. Blast Soda-Bot!</p></div>
      <div class="launch">
        ${un("play","PLAY","gold primary","play")}
        ${x_}
        <div class="pair">${yr}${yo}</div>
      </div>
    </section>`:e.status==="playing"?i.replaceChildren():i.innerHTML=`<section class="panel">${y_(e)}</section>`}function Dr(i){return Math.max(1,Math.min(Mi,Math.trunc(i)||1))}const Dt=new qh({gameId:"013-voxel-gate-blitz",schemaVersion:1,defaults:{currentLevel:1,highestUnlockedLevel:1,bestScore:0,endlessBest:0,starsCompact:"0".repeat(Mi),soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1},legacyMigrate(i){const e=i("voxel-gate-blitz.sound"),t=i("voxel-gate-blitz.haptics");return e===null&&t===null?null:{soundEnabled:e!=="false",hapticsEnabled:t!=="false"}},normalize(i){return i.currentLevel=Dr(i.currentLevel),i.highestUnlockedLevel=Math.max(i.currentLevel,Dr(i.highestUnlockedLevel)),i.bestScore=Math.max(0,Math.trunc(i.bestScore)),i.endlessBest=Math.max(0,Math.trunc(i.endlessBest)),i.starsCompact=i.starsCompact.slice(0,Mi).replace(/[^0-3]/g,"0").padEnd(Mi,"0"),i}});function E_(i){const e=Dt.get();if(i.mode==="endless"){i.score>e.endlessBest&&Dt.patch({endlessBest:i.score});return}if(i.status!=="won")return;const t=i.level-1,n=e.starsCompact,s=Math.max(Number(n[t]),i.stars),r=Math.max(e.currentLevel,Dr(i.level+1));Dt.patch({currentLevel:r,highestUnlockedLevel:Math.max(e.highestUnlockedLevel,r),starsCompact:n.slice(0,t)+s+n.slice(t+1),bestScore:Math.max(e.bestScore,i.score),tutorialCompleted:e.tutorialCompleted||i.level===1})}async function w_(){await Dt.init();const i=Dt.get();if(document.createElement("canvas").getContext("2d")?.measureText("PLAY").width===0){const Y=getComputedStyle(document.documentElement).getPropertyValue("--fallback"),T=new FontFace("Blitz Fallback",Y,{weight:"700 1000"});document.fonts.add(await T.load())}const e=document.querySelector("#app"),t=document.querySelector("#game-canvas"),n=document.querySelector("#screen"),s=document.querySelector("#rules");let r=new Vr(i.currentLevel,!0);const a=new a_(t),o=t.getContext("webgl2"),l=o?.getExtension("WEBGL_debug_renderer_info"),c=o?/SwiftShader|llvmpipe|Software/i.test(o.getParameter(l?.UNMASKED_RENDERER_WEBGL??o.RENDERER)):void 0,h=new au,d=new Qh,u=new c_(document.getElementById("hud")),g=document.getElementById("guide"),_=new f_(g,a),M=g_(s,j);function m(){const Y=new Vr(5).getState(),T=Y.gateRows[0],De=Y.barrels[0];return{...Y,playerX:-.92,weaponTier:3,drones:4,gateRows:[{...T,z:6,splitX:.7,panels:[{...T.panels[0],maxX:.7,value:14},{...T.panels[1],minX:.7,value:-2}]}],barrels:[{...De,x:2.4,z:11}],walls:[-2.65,2.65].map(ke=>Fc("preview"+ke,{centerX:ke,cols:5,rows:5,depth:1,z:16,voxelHp:1})),boss:Oc("preview",{name:"Soda-Bot",preset:"mega_bot",z:18,voxelHp:1})}}const p=m();function y(Y){h.setUserMuted(!Y.soundEnabled),d.setEnabled(Y.hapticsEnabled),u.settings(Y.soundEnabled,Y.hapticsEnabled)}y(i);let C=!1,w=!1,A=null,E=performance.now();const f=new Set,S=Ms-ni;let D=null,L=0,N=B();function B(){return{dragStarts:0,dragMoves:0,dragCancels:0,edgeClamps:0,directionReversals:0}}function I(Y,T){if((Y<ni||Y>Ms)&&N.edgeClamps++,Math.abs(T)<.04)return;const De=Math.sign(T);L*De<0&&N.directionReversals++,L=De}function V(){D&&(N.dragCancels++,D=null)}function G(){f.clear(),V()}function J(){const Y=r.getState();e.dataset.status=Y.status,u.setPlaying(Y.status==="playing"),g.inert=Y.status!=="playing"||!g.classList.contains("active"),C?wa(n,Dt.get()):b_(n,Y),Y.status!=="playing"&&G()}function z(){const Y=r.getState();Y.rulesModalOpen||(G(),r.setRulesModalOpen(!0),e.classList.add("frozen"),M(Y.status==="title"?"PLAY":Y.status==="won"||Y.status==="lost"?"BACK":"RESUME"))}function j(){r.setRulesModalOpen(!1),s.close(),s.inert=!0,e.classList.remove("frozen"),E=performance.now()}function X(Y){s.open&&j(),G(),C=!1,Y(),a.clearEffects(),u.reset(),A=null,N=B(),L=0,J();const T=r.getState();T.status==="playing"?(u.update(T,[],0),_.update(T)):c&&Ct(0,[]),E=performance.now()}function ee(Y,T=!0){const De=Dr(Y);Dt.patch({currentLevel:De,highestUnlockedLevel:Math.max(Dt.get().highestUnlockedLevel,De)}),X(()=>r.loadLevel(De,T))}function de(){X(()=>r.resetLevel())}function Me(Y=Dt.get().currentLevel){ee(Y)}function We(){X(()=>r.startEndless())}function Z(){X(()=>r.replayOnboarding())}function fe(Y){r.setPaused(Y),J(),E=performance.now()}function Se(Y){C=Y,J()}function Ce(){j(),r.getState().status==="title"?Me():r.getState().status==="paused"&&(C=!1,fe(!1))}function me(Y){if(!Dt.patch(Y))return;const T=Dt.get();y(T),Y.currentLevel!==void 0&&(T.currentLevel!==r.getState().level||r.getState().mode==="endless")?X(()=>r.loadLevel(T.currentLevel,r.getState().status==="playing")):C&&(Y.starsCompact!==void 0||Y.highestUnlockedLevel!==void 0)&&wa(n,T)}const Oe={get:()=>Dt.get(),meta:()=>Dt.meta(),jumpToLevel:Y=>ee(Y,r.getState().status==="playing"),patch:me,reset(){Dt.reset(),y(Dt.get()),X(()=>{r=new Vr(1,!0)})},flush:()=>Dt.flush()},_t={play:()=>Me(),endless:We,next:()=>ee(r.getState().level+1),replay:de,reset:de,restart:de,retry:de,home:()=>X(()=>r.loadLevel(Dt.get().currentLevel,!1)),levels:()=>Se(!0),back:()=>Se(!1),pause:()=>fe(!0),resume:()=>fe(!1),help:z,"how-to-play":z,"close-rules":j,"rules-play":Ce,"replay-tutorial":Z,skip:()=>r.skipOnboarding(),sound:()=>me({soundEnabled:h.isUserMuted()}),haptics:()=>me({hapticsEnabled:!d.isEnabled()})};function Pe(){h.playUiTap(),d.trigger("tap")}document.addEventListener("click",Y=>{if(!(Y.target instanceof Element))return;const T=Y.target.closest("button[data-ui-id]");if(!T||T.disabled)return;const De=T.dataset.uiId;if(Y.detail&&T.blur(),De.startsWith("level-"))ee(Number(De.slice(6)));else if(De.startsWith("chapter-"))wa(n,Dt.get(),Number(De.slice(8)));else if(Object.hasOwn(_t,De))_t[De]();else return;Pe()});function Je(){const Y=r.getState();return Y.status==="playing"&&!Y.rulesModalOpen}document.addEventListener("pointerdown",Y=>{if(h.unlock(),Y.button!==0||!(Y.target instanceof Element))return;const T=Y.target.closest(".rail");if(!T&&Y.target!==t&&Y.target!==n&&Y.target!==s)return;if(!Je()||D){N.dragCancels++;return}N.dragStarts++;const De=r.getState().playerX;D={id:Y.pointerId,startClientX:Y.clientX,startPlayerX:De,lastX:De,rail:!!T,moved:!1},Y.isTrusted&&Y.target.setPointerCapture(Y.pointerId)}),document.addEventListener("pointermove",Y=>{if(D?.id!==Y.pointerId||!Je())return;const T=Y.clientX-D.startClientX;if(!D.moved&&Math.abs(T)<2)return;D.moved=!0,N.dragMoves++;const De=D.startPlayerX+T*S/(innerWidth*.55);I(De,De-D.lastX),D.lastX=De,r.setTargetX(De)});function ut(Y,T,De){if(De){const it=document.querySelector(".rail-groove").getBoundingClientRect();r.setTargetX(ni+S*(Y-it.left)/it.width);return}const ke=r.getState().playerZ;function nt(it){const Ae=a.worldToScreen(it,Cn,ke,ke),Ne=a.worldToScreen(it,Cn,ke+46,ke),b=Math.max(0,Math.min(1,(Ae.y-T)/(Ae.y-Ne.y)));return Ae.x+b*(Ne.x-Ae.x)}const re=nt(ni);r.setTargetX(ni+S*(Y-re)/(nt(Ms)-re))}document.addEventListener("pointerup",Y=>{Y.pointerId===D?.id&&(!D.moved&&Y.pointerType==="mouse"&&Je()&&ut(Y.clientX,Y.clientY,D.rail),D=null)});function qe(Y){D?.id===Y.pointerId&&V()}document.addEventListener("pointercancel",qe),document.addEventListener("lostpointercapture",qe),t.addEventListener("contextmenu",Y=>Y.preventDefault());const Et=["ArrowLeft","KeyA","ArrowRight","KeyD"];window.addEventListener("keyup",Y=>f.delete(Y.code)),window.addEventListener("keydown",Y=>{if(Y.altKey||Y.ctrlKey||Y.metaKey)return;if(h.unlock(),Et.includes(Y.code)){Je()&&(Y.repeat||f.add(Y.code),Y.preventDefault());return}if(Y.repeat){(Y.key==="Enter"||Y.key===" ")&&Y.preventDefault();return}const T=Y.key.toLowerCase(),De=T==="?"||T==="h"||Y.code==="Slash"&&Y.shiftKey;if(T==="escape"||T==="p"||De)if(s.open)j();else if(De)z();else if(C)Se(!1);else if(Je()||r.getState().status==="paused")fe(Je());else return;else if(T==="r"&&!s.open)de();else if(T==="enter"||T===" "){if(Y.target instanceof HTMLButtonElement)return;const ke=(s.open?s:n).querySelector(".primary, .numbers .gold");if(!ke)return;Y.preventDefault(),ke.click();return}else return;Pe(),Y.preventDefault()});function lt(Y){w=Y,h.setAutoMuted(Y),d.setAutoSuppressed(Y),Y&&G(),E=performance.now()}function Ut(){lt(document.hidden||!document.hasFocus())}document.addEventListener("visibilitychange",Ut),window.addEventListener("blur",()=>lt(!0)),window.addEventListener("pagehide",()=>lt(!0)),window.addEventListener("focus",()=>lt(document.hidden)),window.addEventListener("pageshow",Ut),Ut();const ct=[];let $t=0;hu({version:"1.0",save:Oe,getState:()=>r.getState(),getInteractiveTargets:()=>s.open?xl(s):Je()?a.getInteractiveTargets(r.getState()):xl(n),loadLevel:ee,resetLevel:de,startCampaign:Me,startEndless:We,setPlayerX:Y=>r.setPlayerXImmediate(Y),setTargetX:Y=>r.setTargetX(Y),openRulesModal:z,closeRulesModal:j,skipTutorial:_t.skip,replayTutorial:Z,getAudioLog:()=>h.getAudioLog(),getHapticsLog:()=>d.getLog(),getTelemetry:()=>{const Y=[...ct].sort((re,it)=>re-it),T=Y[Math.floor(Y.length*.5)]??0,De=Y[Math.floor(Y.length*.95)]??0,ke=t.clientHeight,nt=ke?Math.round(t.height/ke*100)/100:void 0;return{p50FrameMs:T,p95FrameMs:De,fpsEstimate:T?1e3/T:0,frameCount:$t,firstRewardSec:A,autoMuted:w,...N,telemetryResetBoundary:"level_start_or_reset",pixelRatio:nt,isSoftwareWebGL:c,userMuted:h.isUserMuted(),hapticsEnabled:d.isEnabled()}}});function wt(Y){return Y.type==="gate_tick"||Y.type==="barrel_destroyed"||Y.type==="voxel_destroyed"||Y.type==="gate_passed"&&Y.isPositive}function Ct(Y,T){const De=r.getState();a.render(De.status==="title"?p:De,Y),De.status==="playing"&&(u.update(De,T,Y),_.update(De))}function Vt(Y){requestAnimationFrame(Vt);const T=r.getState();if(document.hidden||T.rulesModalOpen||T.status==="paused"||c&&T.status!=="playing"){E=Y;return}Y<=E&&(Y=performance.now());const De=Y-E;E=Y,ct[$t++%240]=De;const ke=Math.min(De/1e3,.05),nt=Number(f.has("ArrowRight")||f.has("KeyD"))-Number(f.has("ArrowLeft")||f.has("KeyA"));if(nt){const Ae=nt*ke*10;I(T.targetX+Ae,Ae),r.nudgeTargetX(Ae)}const re=r.tick(ke),it=r.getState();it!==T&&a.clearEffects(),re.length&&((T.status==="won"||T.status==="lost")&&E_(T),A===null&&re.some(wt)&&(A=T.elapsedSec),a.handleEvents(re,it),h.handleEvents(re,T.combo),d.handleEvents(re)),it.status!==e.dataset.status&&J(),Ct(ke,re)}window.addEventListener("resize",()=>{G(),a.resize(),Ct(0,[])}),u.update(r.getState(),[],0),_.update(r.getState()),J(),Ct(0,[]),E=performance.now(),requestAnimationFrame(Vt)}w_();
