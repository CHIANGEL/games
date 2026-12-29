var au=Object.defineProperty;var ou=(i,e,t)=>e in i?au(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var G=(i,e,t)=>ou(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function lu(){let i;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(i=t.data,typeof i?.getItem=="function"&&typeof i.setItem=="function")},getItem:e=>i.getItem(e),setItem:(e,t)=>i.setItem(e,t)}}function cu(){return{name:"local",getItem:i=>window.localStorage.getItem(i),setItem:(i,e)=>window.localStorage.setItem(i,e)}}function hu(){const i=new Map;return{name:"memory",getItem:e=>i.get(e)??null,setItem:(e,t)=>{i.set(e,t)}}}const al=9e5,uu=new TextEncoder;function du(i){if(typeof i!="string"||i.length<3||i.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${i}:save`}function ol(i){return i.length<al&&uu.encode(i).byteLength<al}function Di(i){return i!==null&&typeof i=="object"&&!Array.isArray(i)}function ll(i){return typeof i=="boolean"||typeof i=="string"||Number.isFinite(i)}async function fu(i,e,t){if(!i.init)return!0;let n;try{return await Promise.race([i.init(e),new Promise(s=>{n=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(n)}}class pu{constructor(e){G(this,"options");G(this,"key");G(this,"platforms",[lu()]);G(this,"local",cu());G(this,"memory",hu());G(this,"targets",[]);G(this,"initialization");G(this,"hydrated",!1);G(this,"timer");G(this,"data");G(this,"serialized");G(this,"persisted");G(this,"onExit",()=>this.flush());G(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=du(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!Di(e.defaults)||!Object.values(e.defaults).every(ll))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},n=JSON.stringify(t);if(!ol(n))throw new RangeError("Save must be smaller than 900 KB");return n}merge(e,t){const n={...e};if(Di(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&ll(r)&&(n[s]=r)}return n}normalize(e,t){const n=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(n)):n}restore(e,t){if(!ol(e))throw new RangeError("Oversized save");let n;try{n=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!Di(n)||!Di(n.data)){if(t&&(!Di(n)||n.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=n.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=n.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!Di(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await fu(e,this.key,this.options.initTimeoutMs??3500))continue;const n=e.getItem(this.key);if(n!==null){const{data:s,migrated:r}=this.restore(n,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?n:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),n=this.encode(t);return n===this.serialized?!1:(this.serialized=n,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const cl={tap:[10],lane:[8],fire:[12],charge:[12,22,14],hit:[16],combo:[16,18,22],ricochet:[14,18,22,18,28],explosion:[32,24,20],evolve:[18,24,32],win:[25,45,55],fail:[40,30,40]},mu=[14,16,26,16,30],Fr=[24,22,34],gu=70,as={level_won:12,level_failed:11,kill_boss:10,player_hit:9,boss_phase_shift:8,weapon_evolve:8,crystal_ricochet:7,barrel_explode:6,ammo_pickup:5,kill_zombie:4,kill_brute:4,hit_zombie:3,hit_brute:3,hit_boss:3,barricade_clank:3,fire:2,dry_fire:2,lane_switch:1,shifter_hop:0,tutorial_advance:0},Or=()=>typeof performance>"u"?Date.now():performance.now();class _u{constructor(){G(this,"enabled",!0);G(this,"autoMuted",!1);G(this,"lastPulse",-1/0);G(this,"deferred");G(this,"vibratingUntil",0);G(this,"pending");G(this,"hasBarrel",!1);G(this,"log",[]);G(this,"flush",()=>{const e=this.pending;if(!e)return;const t=this.hasBarrel;switch(this.pending=void 0,this.hasBarrel=!1,e.type){case"lane_switch":return this.trigger("lane");case"fire":return this.trigger("fire",e.tier===2||e.tier===4?[16]:[12]);case"dry_fire":return this.trigger("tap");case"hit_zombie":case"hit_brute":case"hit_boss":case"player_hit":case"barricade_clank":return this.trigger("hit");case"kill_zombie":case"kill_brute":return this.trigger((e.combo??1)>1?"combo":"hit");case"barrel_explode":case"kill_boss":return this.trigger("explosion");case"boss_phase_shift":return this.trigger("explosion",Fr);case"crystal_ricochet":return this.trigger("ricochet",t?mu:cl.ricochet);case"ammo_pickup":return this.trigger("charge");case"weapon_evolve":return this.trigger("evolve");case"level_won":return this.trigger("win");case"level_failed":return this.trigger("fail");case"shifter_hop":case"tutorial_advance":return}})}setEnabled(e){this.enabled=e,e||this.stop()}isEnabled(){return this.enabled}setAutoMuted(e){this.autoMuted=e,e&&this.stop()}stop(){this.deferred&&clearTimeout(this.deferred.timer),this.deferred=void 0,this.pending=void 0,this.hasBarrel=!1;const e=Or();if(e>=this.vibratingUntil)return;const t=this.lastPulse,n=()=>{const r=Or();if(!(this.lastPulse!==t||r>=this.vibratingUntil)){this.vibratingUntil=0,this.lastPulse=r;try{navigator.vibrate(0)}catch{}}},s=Math.ceil(t+7-e);s>0?setTimeout(n,s):n()}getLog(){return this.log.map(e=>({...e,pattern:e.pattern.slice()}))}clearLog(){this.log.length=0}trigger(e,t=cl[e]){if(!this.enabled||this.autoMuted)return;const n=Or(),s=e==="win"||e==="fail";if(this.deferred){if(!s&&(this.deferred.terminal||t!==Fr))return;clearTimeout(this.deferred.timer),this.deferred=void 0}const r=this.lastPulse+gu-n;if(r>0){if(s||t===Fr){const l=setTimeout(()=>{this.deferred=void 0,this.trigger(e,t)},Math.ceil(r));this.deferred={timer:l,terminal:s}}return}this.lastPulse=n;const a=n+t.reduce((l,c)=>l+c,0);let o=!1;try{o=typeof navigator<"u"&&typeof navigator.vibrate=="function",o&&navigator.userActivation?.hasBeenActive!==!1&&navigator.vibrate(t)&&(this.vibratingUntil=a)}catch{o=!1}this.log.push({timeMs:Math.round(n),kind:e,pattern:t.slice(),supported:o}),this.log.length>120&&this.log.shift()}playEvent(e){!this.enabled||this.autoMuted||!as[e.type]||(this.pending||queueMicrotask(this.flush),this.consider(e))}playEvents(e){if(!(!this.enabled||this.autoMuted||!e.length)){for(const t of e)this.consider(t);this.flush()}}consider(e){e.type==="barrel_explode"&&(this.hasBarrel=!0);const t=this.pending;(!t||as[e.type]>as[t.type]||as[e.type]===as[t.type]&&(e.combo??0)>(t.combo??0))&&(this.pending=e)}}const vu=.65,xu={lane_switch:75,shifter_hop:90,dry_fire:110,barricade_clank:80},hl=25,ul=.032;function Hr(){return typeof performance>"u"?Date.now():performance.now()}const Mu=[0,2,4,7,9],Su={1:{name:"fire_pistol",hz:210,gain:.38},2:{name:"fire_shotgun",hz:155,gain:.44},3:{name:"fire_saw",hz:290,gain:.26},4:{name:"fire_laser",hz:1400,gain:.24}};class bu{constructor(e,t,n,s){G(this,"start");this.ctx=e,this.output=t,this.noiseBuffer=n,this.gain=s,this.start=e.currentTime}envelope(e,t,n,s){const r=this.ctx.createGain();return r.gain.setValueAtTime(0,e),r.gain.linearRampToValueAtTime(this.gain*n,e+s),r.gain.exponentialRampToValueAtTime(this.gain*n*.19,e+t*.5),r.gain.exponentialRampToValueAtTime(1e-4,e+t),r.connect(this.output),r}tone(e,t,n,s,r=1,a=0,o=.003){const l=this.start+a,c=this.ctx.createOscillator();return c.type=e,c.frequency.setValueAtTime(t,l),n!==t&&c.frequency.exponentialRampToValueAtTime(n,l+s*.45),c.connect(this.envelope(l,s,r,o)),c.start(l),c.stop(l+s),c.frequency}noise(e,t,n,s,r=1,a=0,o=.002){const l=this.start+a,c=this.ctx.createBufferSource();c.buffer=this.noiseBuffer;const h=this.ctx.createBiquadFilter();h.type=e,h.frequency.setValueAtTime(t,l),h.frequency.exponentialRampToValueAtTime(n,l+s*.45),c.connect(h).connect(this.envelope(l,s,r,o)),c.start(l,Math.random()*(this.noiseBuffer.duration-s),s)}shell(e){this.noise("highpass",3200,1700,.04,.46,e),this.tone("sine",1930,1680,.08,.35,e),this.tone("triangle",1120,1060,.09,.48,e+.026)}brass(e,t,n){this.tone("triangle",e*.97,e,n,1,t,.012),this.tone("sine",e*2.01,e*2,n*.72,.33,t,.016)}}class yu{constructor(){G(this,"ctx");G(this,"compressor");G(this,"master");G(this,"noise");G(this,"userMuted",!1);G(this,"autoMuted",!1);G(this,"batchTime");G(this,"lastPlayed",new Map);G(this,"burst");G(this,"log",[])}unlock(){if(!(this.autoMuted||typeof window>"u"))if(!this.ctx||this.ctx.state==="closed"){const e=window.AudioContext||window.webkitAudioContext;if(!e)return;try{this.ctx=new e,this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);const t=this.noise.getChannelData(0);for(let n=0;n<t.length;n++)t[n]=Math.random()*2-1;this.syncOutput()}catch{this.ctx?.close().catch(()=>{}),this.ctx=void 0}}else!this.isMuted()&&this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{})}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncOutput())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncOutput())}isMuted(){return this.userMuted||this.autoMuted}syncOutput(){this.burst=void 0,this.lastPlayed.clear();const e=this.ctx;if(!e||e.state==="closed")return;if(this.isMuted()){this.master&&(this.master.gain.value=0),this.compressor?.disconnect(),this.master?.disconnect(),this.master=this.compressor=void 0,e.suspend().catch(()=>{});return}const t=this.compressor=e.createDynamicsCompressor();t.threshold.value=-14,t.knee.value=10,t.ratio.value=10,t.attack.value=.003,t.release.value=.13;const n=e.createWaveShaper();n.curve=Float32Array.from({length:1025},(s,r)=>Math.tanh(1.3*(r/512-1))),this.master=e.createGain(),this.master.gain.value=vu,t.connect(n).connect(this.master).connect(e.destination),e.resume().catch(()=>{})}getAudioLog(){return this.log.map(e=>({...e}))}clearAudioLog(){this.log.length=0}sound(e,t,n,s){const r=this.batchTime??Hr(),a=this.lastPlayed.get(e);if(!(a!==void 0&&r-a<(xu[e]??hl)))return this.lastPlayed.set(e,r),this.startSound(r,e,t,n,s).voice}startSound(e,t,n,s,r){const{ctx:a,compressor:o,noise:l}=this,c=this.isMuted()||!a||!o||!l||a.state==="closed",h={timeMs:Math.round(e),sound:t,freqHz:n,gain:c?0:s,combo:r,muted:c};return this.log.push(h),this.log.length>200&&this.log.shift(),{entry:h,voice:c?void 0:new bu(a,o,l,s)}}playLaneSwitch(){const e=this.sound("lane_switch",240,.15);e&&(e.tone("triangle",240,420,.115),e.noise("bandpass",620,2300,.16,.92,0,.023),e.tone("sawtooth",83,123,.19,.27,0,.024))}playFire(e){const{name:t,hz:n,gain:s}=Su[e],r=this.sound(t,n,s);if(r)switch(e){case 1:r.noise("bandpass",3400,780,.074,.96),r.tone("triangle",n,67,.125),r.tone("sine",1230,480,.034,.34);break;case 2:r.tone("sine",n,43,.29),r.tone("triangle",124,56,.22,.85,.028),r.noise("lowpass",4500,280,.24),r.noise("bandpass",1840,310,.17,.86,.028),r.shell(.142);break;case 3:r.tone("sawtooth",n,1180,.24,.74,0,.016),r.noise("bandpass",880,4600,.23,.64,0,.028),r.tone("sine",1620,1810,.185,.39,.052);break;case 4:r.tone("sine",n,260,.245,1,0,.008),r.tone("triangle",n*2,520,.19,.41,0,.006),r.tone("sine",158,53,.21,.82);break}}playDryFire(){const e=this.sound("dry_fire",180,.17);e?.tone("triangle",180,120,.047),e?.noise("bandpass",2400,1900,.028,.88)}playKill(e,t){this.playBurst(t?"kill_brute":"kill_zombie",e)}playBurst(e,t){const n=this.batchTime??Hr(),s=Math.min(15,Math.max(0,Math.floor(t)-1)),r=196*2**(Math.floor(s/5)+Mu[s%5]/12),a=this.burst;if(a&&n-a.timeMs<=hl){t>(a.entry.combo??0)&&(a.entry.combo=t,a.entry.freqHz=r,a.pitch?.setValueAtTime(r,a.chimeAt));return}const o=e==="barrel_explode"?.58:.22,{entry:l,voice:c}=this.startSound(n,e,r,o,t),h={timeMs:n,entry:l,chimeAt:(c?.start??0)+ul};if(this.burst=h,!c)return;if(e==="barrel_explode")c.tone("sine",110,32,.495),c.tone("triangle",235,66,.153,.57),c.noise("lowpass",3100,155,.47),c.noise("bandpass",1140,240,.24,.6,.073);else{const d=e==="kill_brute";c.tone("triangle",d?165:320,d?64:112,.088),d&&c.noise("bandpass",1250,420,.115,.86)}const u=(.84-s*.021)*.22/o;h.pitch=c.tone("sine",r,r,.21,u,ul,.006)}playPop(e=1){this.playKill(e,!1)}playCrystalRicochet(e){const t=this.sound("crystal_ricochet",1046.5,.23,e);t&&(t.tone("triangle",2050,310,.11,.76),t.noise("highpass",1800,4400,.075,.52),[1046.5,1318.51,1567.98,2093].forEach((n,s)=>{t.tone("sine",n,n,.27,1-s*.13,.035+s*.054,.006)}),t.shell(.224))}playBarrelExplosion(e=1){this.playBurst("barrel_explode",e)}playAmmoPickup(){const e=this.sound("ammo_pickup",587,.21);e?.shell(0),e?.tone("triangle",587,587,.135,1,.016),e?.tone("sine",880,880,.2,.86,.082),e?.tone("sine",1760,1760,.126,.3,.092)}playWeaponEvolve(e){const t=[0,261.63,293.66,329.63,392][e],n=this.sound("weapon_evolve",t,.24);n&&(n.noise("bandpass",450,3100,.245,.82,0,.094),[1,1.25,1.5,2].forEach((s,r)=>n.brass(t*s,r*.066,r===3?.34:.19)),n.tone("sine",t,t,.32,.67,.198))}playBarricadeClank(){const e=this.sound("barricade_clank",920,.22);e?.tone("triangle",920,620,.21),e?.tone("sine",1620,1270,.14,.49),e?.noise("bandpass",2500,730,.082)}playBossHit(){const e=this.sound("hit_boss",145,.39);e?.tone("triangle",145,42,.195),e?.noise("lowpass",2200,260,.14),e?.tone("sine",713,610,.16,.31)}playBossKill(){const e=this.sound("kill_boss",392,.39);e&&(e.tone("sine",120,34,.51),e.noise("lowpass",4e3,160,.41),e.noise("highpass",2700,4500,.31,.48,.048),[392,493.88,587.33,784].forEach((t,n)=>{e.tone("triangle",t,t,.54,.47,.072+n*.021,.008)}))}playPlayerHit(){const e=this.sound("player_hit",310,.42);e?.noise("lowpass",3100,240,.18),e?.tone("triangle",136,47,.19),e?.tone("sawtooth",310,134,.23,.46,.056)}playWin(){const e=this.sound("level_won",392,.24);e&&([392,523.25,659.25,783.99,1046.5].forEach((t,n)=>{e.brass(t,n*.082,n===4?.43:.22)}),e.brass(523.25,.328,.4),e.tone("sine",261.63,261.63,.44,.88,.328))}playFail(){const e=this.sound("level_failed",347,.24);e?.tone("triangle",347,245,.135,1,0,.012),e?.tone("triangle",246,114,.175,1,.107,.013),e?.tone("sine",123,57,.175,.68,.107,.013)}playUiClick(){const e=this.sound("ui_click",640,.14);e?.tone("triangle",640,395,.062),e?.tone("sine",1310,1130,.044,.36)}playEvents(e){if(e.length){this.batchTime=Hr();try{for(const t of e)this.playEvent(t)}finally{this.batchTime=void 0}}}playEvent(e){switch(e.type){case"lane_switch":return this.playLaneSwitch();case"shifter_hop":this.sound(e.type,380,.15)?.tone("triangle",380,640,.105);return;case"fire":return this.playFire(e.tier??1);case"dry_fire":return this.playDryFire();case"hit_zombie":case"hit_brute":{const t=e.type==="hit_brute"?177:261;this.sound(e.type,t,.17)?.tone("triangle",t,88,.079);return}case"kill_zombie":case"kill_brute":return this.playKill(e.combo??1,e.type==="kill_brute");case"barrel_explode":return this.playBarrelExplosion(e.combo);case"crystal_ricochet":return this.playCrystalRicochet(e.combo??1);case"ammo_pickup":return this.playAmmoPickup();case"weapon_evolve":return this.playWeaponEvolve(e.tier??2);case"barricade_clank":return this.playBarricadeClank();case"hit_boss":return this.playBossHit();case"boss_phase_shift":{const t=this.sound(e.type,165,.36);if(!t)return;t.noise("highpass",4100,1300,.09,.65),t.tone("sine",1840,1420,.25,.48);for(const n of[165,247,330])t.brass(n,.018,.46);return}case"kill_boss":return this.playBossKill();case"player_hit":return this.playPlayerHit();case"level_won":return this.playWin();case"level_failed":return this.playFail();case"tutorial_advance":return}}}const Hn=3.1,Qi={1:"PISTOL",2:"SHOTGUN",3:"SAW",4:"LASER"},Eu={1:"LV.1 PISTOL",2:"LV.2 SHOTGUN",3:"LV.3 SAW",4:"LV.4 LASER"},bi=[{id:1,name:"REDROCK HIGHWAY",subtitle:"Canyon Foundations",startLevel:1,endLevel:10},{id:2,name:"COPPER MESA",subtitle:"Stalker Raiders",startLevel:11,endLevel:20},{id:3,name:"SUNSET BADLANDS",subtitle:"Heavy Armor Gauntlet",startLevel:21,endLevel:30},{id:4,name:"OBSIDIAN GORGE",subtitle:"Final Reload Mastery",startLevel:31,endLevel:40}],Kn=40,Hc=220,Tu={S:"shifter",s:"shifter",H:"brute",X:"barricade",z:"zombie",B:"brute",o:"barrel","*":"crystal",a:"ammo_crate",w:"weapon_crate",2:"evo_gate",3:"evo_gate",4:"evo_gate"};function lr(i,e,t){if(t.length!==3)throw new Error(`Bad row at ${e}: ${t}`);for(let n=0;n<3;n++){const s=t[n];if(s===".")continue;const r=Tu[s];if(!r)throw new Error(`Unknown tile: ${s}`);const a={kind:r,z:e,lane:n};if(r==="brute"&&(a.hp=s==="H"?3:2),r==="shifter"){const o=n+(s==="S"?1:-1);if(t[o]!==".")throw new Error(`Blocked hop at ${e}: ${t}`);a.shiftTargetLane=o,a.shiftTriggerDist=20}r==="ammo_crate"&&(a.value=4),r==="evo_gate"&&(a.value=Number(s)),i.push(a)}}function Ge(i,e,t,n,s,r,a,o){const l=bi[Math.floor((i-1)/10)],c=i<=2?"intro":i<=10?"standard":i<=30?"tactical":"master",h=i<=2?"intro":i%10===0?"boss":i%5===4?"hard":i%5===0?"relief":"standard",u=[];for(const d of o.split(/\s+/))lr(u,Number(d.slice(0,-3)),d.slice(-3));return u.push({kind:"boss",z:t-(c==="intro"?12:18),lane:1,hp:r}),{level:i,chapter:l.id,chapterName:l.name,name:e,length:t,tier:c,flowTag:h,baseSpeed:n,bossHp:r,bossPhases:h==="boss"?i>=30?3:2:1,threeStarTier:a,entities:u,startWeaponTier:1,startAmmo:s,maxAmmo:i<=10?8:10}}const cr=[Ge(1,"Canyon Warmup",250,11.2,6,5,2,"42.X. 98..* 104z.. 108.o. 110.z. 156..a 1582.. 214.*."),Ge(2,"Powder Keg",264,11.6,6,6,2,"32.za 64o.z 72.oz 80zz. 111..2 140a.X 168*.. 179.zz 192zX. 228..* 230.o."),Ge(3,"Split Decision",280,12,3,9,2,"32zz. 58.X2 84.Xz 112.*. 123zoz 152X.* 178.zz 196zX. 214.B. 232*.."),Ge(4,"Tin Helmets",296,12.2,3,17,2,"34.B. 51..2 78BX. 104..* 116Boz 144.XX 166B.z 177a.. 197B.z 216XX. 249.*."),Ge(5,"Combo Surge",310,12.4,6,8,2,"32XX. 47..2 73.*. 85BoB 94oz. 110X.a 137..* 146B.z 158zo. 187X.X 209w.z 230.oB 264..* 276.o."),Ge(6,"Sawtooth Ridge",322,12.6,4,12,3,"30.Xw 56z.B 84oB. 94.oz 121XX. 141.a3 167B.z 174.B. 202*X. 216BBz 243.XX 276*.. 288.o."),Ge(7,"Fuel Depot",334,12.8,5,9,3,"312z. 55B.a 81.oB 90oz. 98B.o 122X.X 145.*. 155BzB 181aXz 202B.3 218.XX 233zXB 257Bz. 288.*. 300o.."),Ge(8,"Copper Narrows",346,13,3,10,3,"30Xw. 53.Bz 76.XX 98a.B 117..* 128BBz 156XX. 1783.z 196B.B 219.Xo 228.Bz 250*.. 262.BB 277z.a 300..*"),Ge(9,"Rattler Run",360,13.2,3,12,3,"28.X2 48z.B 66a.X 90.*. 102BzB 126X.X 148.wz 170Bo. 180.oB 197XX. 2163.z 236zXB 261*.. 272BBz 290.X. 314*.. 326..o"),Ge(10,"Iron Juggernaut",370,13.5,3,10,3,"30wX. 48B.z 69XX. 91a.* 103zBB 124.XX 144B.o 154.oz 176z3. 196X.B 218..* 228BBo 250X.X 270.zB 287Bo. 304X.. 324.*."),Ge(11,"Sidewinder",348,13.6,4,11,3,"38S.. 652.B 85.zX 107..* 118BzB 142..s 164.aX 187B.3 208.Xz 231S.X 252.XX 274z.B 302.*. 314o.."),Ge(12,"Blind Corner",358,13.8,4,11,3,"302X. 51B.B 62..a 80..* 91BoB 112X.s 134XX. 152w.B 172X.z 190.S. 208.oB 228XX. 244B.3 261a.. 280.sX 312*.."),Ge(13,"Switchblade",368,14,3,14,3,"28X.w 46z.B 56..a 75XX. 94.*. 104BBo 115..* 128BBz 150X.X 168B3. 188S.X 205..s 224BoB 243z.X 265.XX 282.S. 299B.z 322.*."),Ge(14,"Ambush Alley",384,14.4,3,16,3,"27X2. 44BB. 55.a. 72..* 82BzB 103X.X 121.wB 138X.s 156*.. 168BoB 178.B* 190BBB 211XX. 228XS. 247.Bz 2623.X 281XS. 302XX. 318z.B 338..*"),Ge(15,"Gold Rush",358,13.6,6,9,3,"30.X2 54..* 66BoB 75oz. 96..s 116aX. 138.3. 160.*. 171BoB 180z.o 203X.X 227.wz 248*.. 258.oB 268Bo. 286S.. 312.*. 324..o"),Ge(16,"Twin Fangs",390,14.4,4,14,3,"29wX. 49S.. 68..s 85X.X 106.*. 118BBB 136.oB 145Bo. 167X.X 182.3z 202B.X 212a.. 231..* 242BBo 252.*z 264zBB 284.XX 302.sX 323z.B 344.*."),Ge(17,"Dust Devil",398,14.6,4,15,3,"26.X2 45z.B 64X.X 82*.. 94BoB 104.B* 116BBz 134XX. 151B.w 161a.. 180.sX 197Bo. 206.oB 225X.X 242.*. 253BBB 273z.X 290B.3 310X.s 330.zB 352..*"),Ge(18,"Scorpion Pass",410,14.8,3,16,3,"29Xw. 48.Bz 66.XX 84B.a 103..* 114BzB 132X.X 149oB. 158.oB 176XX. 1923.B 202..a 219*.. 230BoB 240.B* 251BBB 268.XX 286S.X 305.Xz 323X.s 341a.B 364.*."),Ge(19,"Viper Pit",424,15,3,14,3,"282X. 46..s 64XX. 81..* 92BBB 111X.X 128oB. 137.oB 155.XX 170w.B 184XS. 202.*. 213BBo 222..* 233BBz 251XX. 268B.z 278a.. 295.X3 313.sX 330X.X 347S.X 360.z. 378.*."),Ge(20,"Copper Colossus",438,15.2,3,21,3,"27X.w 45B.z 62X.X 78.*. 88BBz 105.XX 121B.o 130aoB 148XX. 164z.3 180.sX 197*.. 208BoB 217.B* 228BBB 245X.X 262.Bo 271Bz. 286a.. 302.XX 318S.X 335zB. 353X.s 371.Xa 392..*"),Ge(21,"Crown Guard",390,14.6,4,13,4,"32.H. 54..2 76H.X 85a.. 102.*. 114HoH 134..s 152XX. 1713.z 190X.H 210.sX 230..* 241HBH 262X.X 280H.4 302S.. 322.Ha 344*.. 356..o"),Ge(22,"Prism Break",400,14.9,4,14,4,"29S.X 48w.B 65.XX 84B.a 104..* 115HzB 133X.X 151oH. 160.oH 178XX. 1953.z 214X.s 233*.. 244HBo 254.B* 265HBH 283.XX 301S.X 3174.X 335z.a 354.*."),Ge(23,"Shadow Crossing",412,15.1,4,17,4,"28.X2 46z.H 64X.s 80aX. 99.*. 110HHB 128XX. 145B.w 163.sX 180Ho. 189.oH 208X.X 225.*. 236BHH 256S.X 275..4 290.HX 303.a. 321XX. 340H.z 366..*"),Ge(24,"Iron Eclipse",430,15.5,3,19,4,"27X.w 43H.z 59X.X 75.*. 86HBH 103.XX 120S.X 138a.B 155XX. 171z.3 187.HX 201*.. 212HoH 222.B* 233HHH 251X.X 268.S. 284H.a 301.XX 3184.H 336X.s 354XX. 369H.B 384..*"),Ge(25,"Solar Flare",386,14.5,4,11,4,"302X. 51H.a 70.*. 81HoH 90oz. 108..s 126X.X 145.3. 166*.. 178BoH 188.z* 199HHo 218.XX 2354.a 253S.. 273XX. 292.oH 301Ho. 319.w. 340.*. 352o.."),Ge(26,"Dead Reckoning",434,15.4,4,17,4,"30.H2 47S.X 65.XX 83a.B 101..* 112HHB 130X.X 147oH. 156.oH 173XX. 1893.z 205.sX 222a.H 239*.. 250HoH 260.B* 271HHH 289.XX 306S.X 323H.4 340X.s 357.Ha 370X.X 388.*. 400..o"),Ge(27,"Mirage Mine",446,15.6,3,18,4,"28wX. 45S.X 62X.X 80..* 91HBH 108.HX 119.a. 134.XX 1513.B 168X.s 186Ho. 195.oH 212XX. 243.*. 254HHB 273X.X 290.sX 305a.B 3224.H 341.Xz 356.sX 374.XX 387H.B 400*.."),Ge(28,"Crossfire",458,15.8,4,18,4,"29.X2 44B.H 60X.s 76XX. 92..* 103HHH 121X.X 138.S. 154a.H 171.XX 187w.B 203XS. 220.*. 231BHo 240..* 251HHH 267XX. 283H.z 295a.. 310.X4 326HH. 342X.X 358*.. 369HHH 386.XX 399S.X 412..*"),Ge(29,"Last Light",472,16,3,20,4,"26X.w 41H.z 56X.X 71.*. 82HHB 98.XX 114H.o 123aoH 140XX. 155z.3 170.sX 187*.. 198HoH 207.B* 218HHH 234X.X 250.S. 265Hz. 276z.. 292.XX 3084.H 324X.s 339..* 350HHH 367XX. 382H.o 391.oH 407X.X 426.*."),Ge(30,"Sunfall Titan",486,16.2,3,21,4,"272X. 43..s 59XX. 75..* 86HHH 103X.X 118oH. 127.oH 143.XX 159w.H 174XS. 190.*. 201HBo 210..* 221HHB 238XX. 254H.z 260..a 281.X4 297.sX 313X.X 328*.. 339HHH 356.XX 372Ho. 381.oH 398XX. 413X.s 440..*"),Ge(31,"Black Glass",446,15.9,4,16,4,"28.S. 44X.w 60H.z 77.XX 93*.. 104HHH 121X.X 133.sX 152a.B 168X.s 185XX. 2013.H 217.BX 234..* 245HHo 254.*H 265BHH 282.XX 298S.X 3144.B 331XX. 347H.o 356.oH 372X.X 386.aH 400*.. 412..o"),Ge(32,"Cinder Slalom",458,16.1,4,16,4,"27.X2 43z.H 59X.s 75aX. 91.*. 102HHH 119XX. 135B.w 151.sX 167Ho. 176.oH 193X.X 210.*. 221BHH 237S.X 253.XX 2694.H 285X.s 300.Ha 315XX. 332..* 343HHH 359X.X 375.S. 390H.z 412..*"),Ge(33,"Night Shift",470,16.3,3,17,4,"27wX. 42S.X 58X.X 74..* 85HBH 100.HX 111.a. 126.XX 1423.B 158X.s 175Ho. 184.oH 200XX. 216B.z 232.*. 243HHB 260X.X 275.sX 291a.B 3074.H 323.Xz 338S.X 354.XX 370H.o 379.oH 396XX. 410B.a 424..* 436o.."),Ge(34,"Obsidian Teeth",486,16.7,3,17,4,"26.H2 41.sX 56.XX 71a.B 86.*. 97HHB 113X.X 128oH. 137.oH 153XX. 1683.z 183.sX 198a.H 213*.. 224HoH 234.B* 245HHH 261.XX 276S.X 291H.4 306X.s 321.Ha 336X.X 351.*. 362HHH 378XX. 393H.z 408.XX 423S.X 440*.."),Ge(35,"Chain Reaction",428,15.6,4,13,4,"282X. 44..s 60XX. 76..* 87HoH 96oz. 113X.X 129.wH 146S.X 162a.. 179.*. 190HBo 199..* 210HHB 227XX. 243H.a 259.X4 275.sX 291X.X 307*.. 318HoH 327.oz 343.XX 360w.H 382.*. 394o.."),Ge(36,"Fault Line",488,16.5,4,19,4,"26.Xw 41H.B 57.XX 73S.X 89*.. 100HHH 116X.X 132.S. 148H.a 164XX. 180z.3 196.sX 212.*. 223HBo 232..* 243HHB 260XX. 276H.z 287a.. 302.X4 318.sX 334X.X 350*.. 361HHH 377.XX 393Ho. 402.oH 418XX. 432X.s 442..* 454.o."),Ge(37,"Ghost Train",498,16.7,3,18,4,"26X.w 41H.z 56X.X 71.*. 82HHB 98.XX 114S.X 129a.H 144XX. 159z.3 174.HX 189*.. 200HoH 209.B* 220HHH 236X.X 251.S. 266Hz. 277a.. 292.XX 3084.H 323X.s 338..* 349HHH 365XX. 380H.o 389.oH 405X.X 420.sX 435.aH 452.*."),Ge(38,"Ash Avalanche",508,16.9,4,21,4,"26wX. 41S.X 56X.X 71..* 82HHH 98XX. 113B.a 128X.s 143Ho. 152.oH 168.XX 1833.z 198XS. 213.*. 224HHo 233..* 244HHH 260X.X 275.sX 290a.H 3054.X 320.S. 335XX. 350..* 361HHH 377.XX 392S.X 407H.a 422X.X 437H.B 449.X. 462..* 474o.."),Ge(39,"Widowmaker",520,17.2,3,20,4,"26.X2 40z.H 54X.s 68XX. 82..* 93HHH 109X.X 123.S. 137a.H 151.XX 165w.B 179XS. 193.*. 204HHo 213..* 224HHH 240XX. 254H.z 265a.. 279.X4 293HH. 307X.X 321*.. 332HHH 348.XX 362S.X 376H.o 385.oH 401XX. 415X.s 429a.H 443.XX 457S.X 474*.."),Ge(40,"End of the Line",540,17.4,3,22,4,"26w.X 40S.X 54X.X 68.*. 79HHH 95.XX 109H.o 118aoH 134XX. 148z.3 162.sX 176*.. 187HoH 196.B* 207HHH 223X.X 237.S. 251Hz. 262a.. 276.XX 2904.H 304X.s 318..* 329HHH 345XX. 359H.o 368.oH 384X.X 398*.. 409HHo 418.*H 429HHH 445.XX 459S.X 473..a 494..*")];function _s(i){return cr[Math.max(1,Math.min(Kn,Math.trunc(i)||1))-1]}function wu(i){return()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function Au(i,e){const t=Math.max(1,Math.trunc(i)),n=wu(57005+t),s=[],r=Hc,a=Math.min(16,4+t),o=Math.min(18,11.6+t*.6);function l(c,h){const u=Math.floor(n()*3);lr(s,e+c,h.slice(u)+h.slice(0,u))}return l(24,t<3?"aX.":"aXX"),l(44,`.${Math.min(4,t+1)}z`),t>=2&&lr(s,e+52,n()<.5?"S..":"..s"),l(61,"*.."),l(72,t<3?"zoz":"BoB"),l(84,t<4?"X..":"XX."),l(103,n()<.5?"w.B":"B.a"),l(121,"..*"),l(132,t<4?"z.B":"HBH"),l(148,"aX."),t>=4&&lr(s,e+161,n()<.5?"S..":"..s"),l(174,".*."),l(186,"o.."),s.push({z:e+r-18,lane:1,kind:"boss",hp:a}),{entities:s,waveLength:r,bossHp:a,speed:o}}const Ru={1:{speed:95,damage:1,range:38,cooldown:.22},2:{speed:92,damage:2,range:34,cooldown:.22},3:{speed:86,damage:2,range:40,cooldown:.25},4:{speed:180,damage:3,range:52,cooldown:.28}},Cu=32,Ps=2.2,Lu=8,Pu={barricade:"Hit a striped barricade! Swipe early — save bullets for brutes & crystals.",shifter:"Ambushed by a Stalker! Watch its side arrow telegraph before switching.",brute:"Blocked by an Armored Brute! Evolve to T2+ or blast a crystal/barrel.",zombie:"Crashed into zombies! Dodge to save ammo or snipe a gold crystal.",barrel:"Rammed a live fuel barrel! Shoot it early to wipe nearby enemies."};function Du(i,e){return e!=="boss_dry"&&e!=="boss_ram"?Pu[e]:i.bossMaxPhases>=2&&i.bossWeakLane!==null?i.ammo===0?`Out of ammo on Boss Phase ${i.bossPhase}! Chain gold crystals (+2 AMMO) & fire from the glowing weak lane.`:"Boss armor held! Switch to the glowing weak lane (+1 DMG) and fire early!":i.ammo===0?"Out of ammo at the Boss! Dodge early hazards & snipe gold crystals (+2 AMMO).":i.weaponTier<_s(i.level).threeStarTier?`Boss armor held with ${i.ammo} ammo left! Grab Blue Evo Gates & fire early when SHOOT THE BOSS! lights up.`:`Rammed the Boss with ${i.ammo} ammo left! Start firing as soon as SHOOT THE BOSS! lights up.`}function So(i){return i.mode==="campaign"&&i.difficultyTier==="intro"}function Iu(i){return So(i)?Cu:38}function Bc(i){const e=i.entities.at(-1),t=e.z-i.z;return!e.alive||t>48?null:t<=Iu(i)?"shoot":"ahead"}function zc(i){if(!So(i)||i.bossDefeated)return;const e=i.entities.at(-1);return i.projectiles.find(t=>t.maxZ===e.z&&t.damage>=e.hp)}const dl=[{stepId:"dodge",from:14,to:44,slowMoFactor:.3,highlightLane:null,highlightFire:!1,prompt:"SWIPE or A/D — Dodge & save ammo!",subHint:"Move left or right."},{stepId:"ricochet",from:66,to:102,slowMoFactor:.28,highlightLane:2,highlightFire:!0,prompt:"LINE UP RIGHT & FIRE — Shoot Crystal for +2 AMMO!",subHint:"Line up on the right."},{stepId:"evolve",from:128,to:162,slowMoFactor:.34,highlightLane:0,highlightFire:!1,prompt:"SWITCH LANE — Grab Shotgun Gate to evolve!",subHint:"Drive through the blue gate."}];function os(i,e=!1){return{active:!1,completed:i,skipped:e,stepIndex:0,stepId:null,prompt:"",subHint:"",highlightLane:null,highlightFire:!1,slowMoFactor:1}}function kc(i,e){return i.map((t,n)=>{const s=t.hp??(t.kind==="brute"?2:1),r=t.kind==="shifter";return{kind:t.kind,z:t.z,lane:t.lane,id:`${e}-${n}`,hp:s,maxHp:s,value:t.value??0,alive:!0,hitFlash:0,animPhase:(n*2.4+t.z)%(2*Math.PI),wideTarget:t.kind==="boss",shiftTriggerDist:t.shiftTriggerDist,shiftTargetLane:t.shiftTargetLane,shifted:r?!1:void 0,shiftTelegraph:r?0:void 0,visualLaneX:r?t.lane-1:void 0}})}function Br(i,e,t){const n=_s(i);return{mode:"campaign",phase:"title",level:n.level,totalLevels:Kn,maxLevels:Kn,chapter:n.chapter,chapterName:n.chapterName,flowTag:n.flowTag,levelName:n.name,difficultyTier:n.tier,z:0,length:n.length,progress:0,speed:n.baseSpeed,baseSpeed:n.baseSpeed,lane:1,targetLane:1,laneVisualX:0,laneTilt:0,hp:2,maxHp:2,invulnTimer:0,fireCooldown:0,muzzleFlashTimer:0,recoilTimer:0,ammo:n.startAmmo,maxAmmo:n.maxAmmo,weaponTier:n.startWeaponTier,weaponName:Qi[n.startWeaponTier],score:0,bestScore:e,combo:0,maxCombo:0,comboTimer:0,kills:0,shotsFired:0,crystalsTriggered:0,barrelsDetonated:0,dodgesCount:0,hitsTaken:0,starsEarned:0,bossDefeated:!1,bossHp:n.bossHp,bossMaxHp:n.bossHp,endlessWave:0,bossPhase:1,bossMaxPhases:n.bossPhases,bossWeakLane:n.bossPhases>1?1:null,failReason:null,failTip:"",elapsedTime:0,firstRewardTime:null,hitStopTimer:0,entities:kc(n.entities,`L${n.level}`),projectiles:[],tutorial:t,lastEventId:0}}function hr(i){return i.kind==="zombie"||i.kind==="brute"||i.kind==="shifter"}function zr(i){return hr(i)||i.kind==="barricade"||i.kind==="barrel"}function mi(i,e){return i<=e+1e-9?0:i-e}class Cr{constructor(e=1,t=0){G(this,"state");G(this,"events",[]);this.state=Br(e,t,os(!1))}getState(){const e=this.state;return{...e,tutorial:{...e.tutorial},entities:e.entities.map(t=>({...t})),projectiles:e.projectiles.map(t=>({...t,hitEntityIds:[...t.hitEntityIds]}))}}fork(){const e=new Cr;return e.state=this.getState(),e}drainEvents(){const e=this.events;return this.events=[],e}emit(e,t=this.state,n={}){const s=this.state;this.events.push({id:++s.lastEventId,type:e,time:s.elapsedTime,lane:t.lane,z:t.z,tier:s.weaponTier,combo:s.combo,...n})}startCampaign(e=1,t){this.loadLevel(e,{replayTutorial:t})}loadLevel(e,t={}){const{bestScore:n,tutorial:s}=this.state,r=t.replayTutorial===!0&&_s(e).level===1;this.state=Br(e,n,os(!r&&s.completed,t.replayTutorial===!1)),t.autoPlay!==!1&&(this.state.phase="playing"),this.events=[]}startEndless(){this.state=Br(1,this.state.bestScore,os(this.state.tutorial.completed));const e=this.state;e.mode="endless",e.phase="playing",e.maxAmmo=10,e.length=0,this.events=[],this.nextWave()}nextWave(){const e=this.state,t=Au(++e.endlessWave,e.length);e.levelName=`Endless Wave ${e.endlessWave}`,e.difficultyTier=_s(e.endlessWave).tier;const n=bi[Math.floor((e.endlessWave-1)/2)%bi.length];e.chapter=n.id,e.chapterName=n.name,e.flowTag="standard",e.progress=(e.z-e.length)/t.waveLength,e.length+=t.waveLength,e.baseSpeed=e.speed=t.speed,e.bossHp=e.bossMaxHp=t.bossHp,e.bossDefeated=!1,e.bossPhase=e.bossMaxPhases=1,e.bossWeakLane=null,e.entities=kc(t.entities,`W${e.endlessWave}`),e.projectiles=[]}resetLevel(){const e=this.state;e.mode==="endless"?this.startEndless():this.startCampaign(e.level,e.tutorial.skipped?!1:void 0)}setPaused(e){e&&this.state.phase==="playing"?this.state.phase="paused":!e&&this.state.phase==="paused"&&(this.state.phase="playing")}skipTutorial(){const e=this.state;e.mode!=="campaign"||e.level!==1||e.tutorial.completed||(e.tutorial=os(!0,!0),e.speed=e.baseSpeed)}replayTutorial(){this.startCampaign(1,!0)}updateTutorial(){const e=this.state,t=e.tutorial;if(e.mode!=="campaign"||e.level!==1||t.completed||t.skipped)return;const n=dl[t.stepIndex];if(e.z>=n.to||(t.stepIndex===0?e.lane!==1:t.stepIndex===1?e.crystalsTriggered>0:e.weaponTier>1)){const r=t.stepIndex===dl.length-1;e.tutorial={...os(r),stepIndex:r?t.stepIndex:t.stepIndex+1},e.speed=e.baseSpeed,this.emit("tutorial_advance",e,{amount:t.stepIndex+1})}else!t.active&&e.z>=n.from&&(t.active=!0,t.stepId=n.stepId,t.prompt=n.prompt,t.subHint=n.subHint,t.highlightLane=n.highlightLane,t.highlightFire=n.highlightFire,t.slowMoFactor=n.slowMoFactor,e.speed=e.baseSpeed*t.slowMoFactor)}setLane(e){const t=this.state;if(t.phase!=="playing"||e===t.lane||![0,1,2].includes(e))return{moved:!1,lane:t.lane};const n=t.entities.some(s=>s.alive&&s.lane===t.lane&&zr(s)&&s.z-t.z>=2&&s.z-t.z<=26);return n&&t.dodgesCount++,t.laneTilt=(e-t.lane)*.18,t.lane=t.targetLane=e,this.emit("lane_switch",t,n?{label:"NICE DODGE!"}:{}),this.updateTutorial(),{moved:!0,lane:e}}shiftLane(e){return this.setLane(this.state.lane+e)}fire(){const e=this.state,t={fired:!1,ammoLeft:e.ammo,tier:e.weaponTier};if(e.phase!=="playing")return{...t,reason:"not_playing"};if(e.fireCooldown>0)return{...t,reason:"cooldown"};if(!e.ammo)return this.emit("dry_fire"),{...t,reason:"no_ammo"};const n=e.weaponTier,s=Ru[n],r=e.entities.at(-1),a=r.z-e.z,o=Bc(e)==="shoot",l=s.damage+(o&&e.lane===e.bossWeakLane?1:0),c=r.alive?r.z-Ps:1/0,h=o?r.z:Math.min(e.z+s.range,c),u=a-Ps,d=o&&So(e)&&r.hp<=l?Math.max(0,a-Lu)/e.baseSpeed:0,f=d?Math.min(s.speed,u/d):s.speed;return e.ammo--,e.shotsFired++,e.fireCooldown=o?Math.max(s.cooldown,u/f):s.cooldown,e.muzzleFlashTimer=.12,e.recoilTimer=.14,e.projectiles.push({id:`P${e.shotsFired}`,tier:n,lane:e.lane,x:e.lane-1,z:e.z,speed:f,damage:l,pierceRemaining:n===4?99:n===2?1:0,ricochetRemaining:n===3?1:0,hitEntityIds:[],alive:!0,maxZ:h}),this.emit("fire"),{...t,fired:!0,reason:"ok",ammoLeft:e.ammo}}reward(e){const t=this.state;t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),t.comboTimer=3.5,t.maxCombo=Math.max(t.maxCombo,++t.combo),t.score+=e*Math.min(t.combo,8)}collect(e){const t=this.state;if(e.alive=!1,t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),e.kind==="ammo_crate"){const o=e.value||4;t.ammo=Math.min(t.ammo+o,t.maxAmmo),this.emit("ammo_pickup",e,{amount:o,label:`+${o} AMMO`});return}const n=e.kind==="evo_gate",s=!n&&t.weaponTier===4,r=n&&e.value?e.value:t.weaponTier+1;t.weaponTier=Math.min(4,Math.max(t.weaponTier,r)),t.weaponName=Qi[t.weaponTier];const a=n?1:s?3:2;t.ammo=Math.min(t.ammo+a,t.maxAmmo),s&&(t.score+=300),this.emit("weapon_evolve",e,{amount:a,label:`EVOLVED: ${t.weaponName}!`})}damage(e,t,n){const s=this.state;if(e.hp=Math.max(0,e.hp-t),e.alive=e.hp>0,e.hitFlash=.12,e.kind==="boss"){if(s.bossHp=e.hp,e.alive)for(this.emit("hit_boss",e,{amount:t,arcPoints:n});s.bossPhase<s.bossMaxPhases&&e.hp<=Math.ceil(s.bossMaxHp*(s.bossMaxPhases-s.bossPhase)/s.bossMaxPhases);)s.bossPhase=s.bossPhase===1?2:3,s.bossWeakLane=s.bossPhase===2?0:2,s.hitStopTimer=.05,this.emit("boss_phase_shift",e,{lane:s.bossWeakLane,label:`PHASE ${s.bossPhase}!`});else s.bossDefeated=!0,s.score+=500,s.kills++,s.firstRewardTime??(s.firstRewardTime=s.elapsedTime),s.hitStopTimer=.07,this.emit("kill_boss",e,{amount:t,label:"BOSS SHATTERED!",arcPoints:n});return}const r=e.kind==="brute";e.alive?this.emit(r?"hit_brute":"hit_zombie",e,{amount:t,arcPoints:n}):(s.kills++,this.reward(r?150:e.kind==="shifter"?130:100),this.emit(r?"kill_brute":"kill_zombie",e,{amount:t,arcPoints:n}))}explode(e,t){const n=this.state;e.alive=!1,e.hp=0;const s=e.kind==="crystal";if(this.reward(s?150:75),n.hitStopTimer=Math.max(n.hitStopTimer,s?.045:.035),s){n.crystalsTriggered++,n.ammo=Math.min(n.maxAmmo,n.ammo+2);const r=t??[{lane:e.lane,z:e.z}];r.push({lane:0,z:e.z+3},{lane:2,z:e.z+6},{lane:1,z:e.z+13},{lane:0,z:e.z+20},{lane:2,z:e.z+23}),this.emit("crystal_ricochet",e,{amount:2,arcPoints:r,label:"RICOCHET +2 AMMO!"})}else n.barrelsDetonated++,this.emit("barrel_explode",e,{label:"BOOM!",arcPoints:t});for(const r of n.entities){if(!r.alive)continue;const a=r.z-e.z;if(r.kind==="boss"){(s?a>=-6&&a<=34:Math.abs(a)<=18)&&this.damage(r,3);continue}(s?a>=-6&&a<=26:Math.abs(a)<=11&&Math.abs(r.lane-e.lane)<=1)&&(hr(r)?this.damage(r,r.hp):(r.kind==="barrel"||!s&&r.kind==="crystal")&&this.explode(r))}}impact(e,t,n){switch(e.kind){case"barrel":case"crystal":this.explode(e,n);break;case"ammo_crate":case"weapon_crate":this.collect(e);break;case"barricade":t>=3&&(e.alive=!1,e.hp=0),this.emit("barricade_clank",e,{amount:e.alive?0:1});break;default:this.damage(e,t,n)}}splash(e,t){const n=e.ricochetRemaining>0;let s,r=1/0;for(const a of this.state.entities){if(!a.alive||Math.abs(a.lane-t.lane)!==1||!(hr(a)||a.kind==="crystal"||a.kind==="barrel"))continue;const o=Math.abs(a.z-t.z);o<=(n?14:6)&&o<r&&(r=o,s=a)}s&&(n&&e.ricochetRemaining--,e.hitEntityIds.push(s.id),this.impact(s,n?2:1,[{lane:t.lane,z:t.z},{lane:s.lane,z:s.z}]))}advanceCombat(e,t){const n=this.state;let s=0;for(const r of n.entities){if(!r.alive||r.kind!=="shifter")continue;const a=r.z-n.z;let o=t;if(!r.shifted){const c=r.shiftTriggerDist??20;if(a>c+16||(r.shiftTelegraph=Math.min(1,1-(a-c)/16),a>c+1e-9||a<=4))continue;const h=Math.min(t,Math.max(0,(r.z-c-e)/n.speed));if(h>s&&(this.advanceShots(h-s),s=h,!r.alive))continue;r.lane=r.shiftTargetLane,r.shifted=!0,r.shiftTelegraph=0,o-=h,this.emit("shifter_hop",r)}const l=r.visualLaneX;r.visualLaneX=l+(r.lane-1-l)*(1-Math.exp(-18*o))}t>s&&this.advanceShots(t-s)}advanceShots(e){const t=this.state;if(!t.projectiles.length)return;const n=t.entities.at(-1);for(const s of t.projectiles){const r=s.z+s.speed*e;if(s.maxZ===n.z){s.z=r,r>=n.z-Ps-1e-9&&(n.alive&&this.damage(n,s.damage),s.alive=!1);continue}for(const a of t.entities){if(a.z>r+1e-9||a.z>s.maxZ)break;if(a.shifted&&a.z<=s.z+1e-9||!a.alive||a.z<s.z||!a.wideTarget&&s.lane!==a.lane||a.kind==="evo_gate"||s.hitEntityIds.includes(a.id))continue;const o=!s.hitEntityIds.length;if(s.hitEntityIds.push(a.id),this.impact(a,s.damage),a.kind==="barricade"&&s.tier!==4){s.alive=!1;break}if((o&&s.tier===2||s.ricochetRemaining&&(hr(a)||a.kind==="barrel"||a.kind==="crystal"))&&this.splash(s,a),!s.pierceRemaining){s.alive=!1;break}s.pierceRemaining--,s.tier===2&&(s.damage=1)}s.z=Math.min(r,s.maxZ),s.z>=s.maxZ&&(s.alive=!1)}t.projectiles=t.projectiles.filter(s=>s.alive)}playerHit(e,t=!1){const n=this.state,s=t?n.hp:1;n.hp-=s,n.hitsTaken++,n.invulnTimer=.85,n.combo=n.comboTimer=0,this.emit("player_hit",n,{amount:s}),n.hp||(n.phase="failed",n.failReason=e,n.failTip=Du(n,e),n.bestScore=Math.max(n.score,n.bestScore),this.emit("level_failed"))}contacts(e){const t=this.state;for(const n of t.entities){const s=n.z-t.z;if(s>2.4)break;if(!n.alive)continue;if(n.kind==="boss"&&s<=Ps){const a=n.hp<=2&&t.hp>=2;this.playerHit(t.ammo===0?"boss_dry":"boss_ram",!a),a&&this.damage(n,n.hp);return}if(n.lane!==t.lane)continue;const r=e-n.z;if(n.kind==="ammo_crate"||n.kind==="weapon_crate")r<=2.4&&this.collect(n);else if(n.kind==="evo_gate")r<=2.2&&s<=2.2&&this.collect(n);else if(zr(n)&&r<=2&&s<=2&&(n.alive=!1,t.invulnTimer<=0&&this.playerHit(n.kind),!t.hp))return}}finish(){const e=this.state;if(e.mode==="endless"){e.score+=500*e.endlessWave,e.bestScore=Math.max(e.bestScore,e.score),e.hp=Math.min(e.maxHp,e.hp+1),this.nextWave();return}e.phase="won",e.z=e.length,e.progress=1;const t=e.weaponTier>=_s(e.level).threeStarTier;e.starsEarned=e.hitsTaken?1:t&&e.crystalsTriggered?3:2,e.score+=e.ammo*50+(e.hitsTaken?0:300),e.bestScore=Math.max(e.score,e.bestScore),this.emit("level_won",e,{amount:e.starsEarned})}tick(e){const t=this.state;if(e=Math.min(Math.max(e,0),.05),!e||t.phase!=="playing")return;t.elapsedTime+=e,t.invulnTimer=mi(t.invulnTimer,e),t.fireCooldown=mi(t.fireCooldown,e),t.muzzleFlashTimer=mi(t.muzzleFlashTimer,e),t.recoilTimer=mi(t.recoilTimer,e),t.comboTimer=mi(t.comboTimer,e),t.comboTimer||(t.combo=0);for(const r of t.entities)r.hitFlash>0&&(r.hitFlash=mi(r.hitFlash,e));const n=Math.max(0,e-t.hitStopTimer);if(t.hitStopTimer=mi(t.hitStopTimer,e),!n)return;t.laneVisualX+=(t.targetLane-1-t.laneVisualX)*(1-Math.exp(-16*n)),t.laneTilt*=Math.exp(-9*n);const s=t.z;if(t.mode==="campaign"&&t.bossDefeated&&!t.entities.some(r=>r.alive&&r.z>t.z&&zr(r))){const r=t.baseSpeed*2.15,a=t.baseSpeed*12,o=Math.min(n,(r-t.speed)/a);t.z+=t.speed*o+.5*a*o*o+r*(n-o),t.speed=Math.min(r,t.speed+a*n)}else if(zc(t))t.speed=t.baseSpeed,t.z+=t.speed*n;else{const r=Math.min(1,Math.max(0,(t.z-t.length+46)/12));t.speed=t.baseSpeed*(1-.42*r*r*(3-2*r))*t.tutorial.slowMoFactor,t.z+=t.speed*n}t.progress=t.mode==="endless"?1-(t.length-t.z)/Hc:t.z/t.length,this.advanceCombat(s,n),this.contacts(s),this.updateTutorial(),t.phase==="playing"&&t.z>=t.length&&this.finish()}}function Uu(i){window.__GAME_DEBUG__=i}class Nu{constructor(){G(this,"samples",new Float64Array(240));G(this,"count",0)}record(e){e>0&&(this.samples[this.count++%this.samples.length]=e)}read(){const e=this.samples.slice(0,this.count).sort(),t=e.length,n=e.reduce((s,r)=>s+r,0);return{frameCount:this.count,p50FrameMs:e[Math.ceil(t*.5)-1]??0,p95FrameMs:e[Math.ceil(t*.95)-1]??0,avgFps:n?t*1e3/n:0}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const bo="188",Fu=0,fl=1,Ou=2,ur=1,Hu=2,ms=3,Ti=0,Kt=1,$n=2,$i=0,yi=1,xs=2,pl=3,ml=4,Bu=5,Zi=100,zu=101,ku=102,Vu=103,Gu=104,Xu=200,Wu=201,Zu=202,$u=203,Vc=204,Gc=205,qu=206,Yu=207,Qu=208,Ku=209,Ju=210,ju=211,ed=212,td=213,nd=214,xa=0,Ma=1,Sa=2,Ms=3,ba=4,ya=5,Ea=6,Ta=7,yo=0,id=1,sd=2,Jn=0,Xc=1,Wc=2,Zc=3,$c=4,qc=5,Yc=6,Qc=7,Kc=300,ui=301,wi=302,dr=303,fr=304,Ss=1e3,Yn=1001,wa=1002,yt=1003,kr=1004,gl=1005,Gt=1006,rd=1007,Ki=1008,an=1009,Jc=1010,jc=1011,bs=1012,Eo=1013,Bn=1014,on=1015,zn=1016,To=1017,wo=1018,Ji=1020,eh=35902,th=35899,nh=1021,ih=1022,Un=1023,ei=1026,qn=1027,Ao=1028,Ro=1029,Ai=1030,Co=1031,Lo=1033,pr=33776,mr=33777,gr=33778,_r=33779,Aa=35840,Ra=35841,Ca=35842,La=35843,Pa=36196,Da=37492,Ia=37496,Ua=37488,Na=37489,Sr=37490,Fa=37491,Oa=37808,Ha=37809,Ba=37810,za=37811,ka=37812,Va=37813,Ga=37814,Xa=37815,Wa=37816,Za=37817,$a=37818,qa=37819,Ya=37820,Qa=37821,Ka=36492,Ja=36494,ja=36495,eo=36283,to=36284,br=36285,no=36286,ad=3200,io=0,od=1,ci="",dn="srgb",Yt="srgb-linear",yr="linear",ct="srgb",Vr=7680,ld=519,cd=512,hd=513,ud=514,sh=515,dd=516,fd=517,rh=518,ah=519,oh=35044,qi=35048,_l="300 es",yn=2e3,ys=2001;function pd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Er(i){return document.createElement(i)}function md(){const i=Er("canvas");return i.style.display="block",i}const vl={};function Tr(...i){const e="THREE."+i.shift();console.log(e,...i)}function lh(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Oe(...i){i=lh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function st(...i){i=lh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Qn(...i){const e=i.join(" ");e in vl||(vl[e]=!0,Oe(...i))}function gd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const _d={[xa]:xa,[Sa]:Ea,[ba]:ba,[Ms]:ya,[Ma]:Ma,[Ea]:Sa,[Ta]:Ta,[ya]:Ms};class Ci{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Gr=Math.PI/180,so=180/Math.PI;function Li(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]).toLowerCase()}function Qe(i,e,t){return Math.max(e,Math.min(t,i))}function vd(i,e){return(i%e+e)%e}function Xr(i,e,t){return(1-t)*i+t*e}function ro(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Lr(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ch(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Lr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function hh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Lr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const Wo=class Wo{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Wo.prototype.isVector2=!0;let Be=Wo;class Pi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],S=r[a+3];if(u!==S||l!==d||c!==f||h!==g){let _=l*d+c*f+h*g+u*S;_<0&&(d=-d,f=-f,g=-g,S=-S,_=-_);let m=1-o;if(_<.9995){const M=Math.acos(_),A=Math.sin(M);m=Math.sin(m*M)/A,o=Math.sin(o*M)/A,l=l*m+d*o,c=c*m+f*o,h=h*m+g*o,u=u*m+S*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+g*o,u=u*m+S*o;const M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*f-c*d,e[t+1]=l*g+h*d+c*u-o*f,e[t+2]=c*g+h*f+o*d-l*u,e[t+3]=h*g-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Zo=class Zo{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(xl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(xl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Wr.copy(this).projectOnVector(e),this.sub(Wr)}reflect(e){return this.sub(Wr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Zo.prototype.isVector3=!0;let O=Zo;const Wr=new O,xl=new Pi,$o=class $o{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],S=s[0],_=s[3],m=s[6],M=s[1],A=s[4],y=s[7],R=s[2],E=s[5],p=s[8];return r[0]=a*S+o*M+l*R,r[3]=a*_+o*A+l*E,r[6]=a*m+o*y+l*p,r[1]=c*S+h*M+u*R,r[4]=c*_+h*A+u*E,r[7]=c*m+h*y+u*p,r[2]=d*S+f*M+g*R,r[5]=d*_+f*A+g*E,r[8]=d*m+f*y+g*p,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=t*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const S=1/g;return e[0]=u*S,e[1]=(s*c-h*n)*S,e[2]=(o*n-s*a)*S,e[3]=d*S,e[4]=(h*t-s*l)*S,e[5]=(s*r-o*t)*S,e[6]=f*S,e[7]=(n*l-c*t)*S,e[8]=(a*t-n*r)*S,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Qn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zr.makeScale(e,t)),this}rotate(e){return Qn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zr.makeRotation(-e)),this}translate(e,t){return Qn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};$o.prototype.isMatrix3=!0;let Fe=$o;const Zr=new Fe,Ml=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sl=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xd(){const i={enabled:!0,workingColorSpace:Yt,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=jn(s.r),s.g=jn(s.g),s.b=jn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=Yi(s.r),s.g=Yi(s.g),s.b=Yi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ci?yr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Yt]:{primaries:e,whitePoint:n,transfer:yr,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:dn},outputColorSpaceConfig:{drawingBufferColorSpace:dn}},[dn]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:dn}}}),i}const Ke=xd();function jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Yi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ii;class Md{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ii===void 0&&(Ii=Er("canvas")),Ii.width=e.width,Ii.height=e.height;const s=Ii.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ii}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Er("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=jn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(jn(t[n]/255)*255):t[n]=jn(t[n]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Sd=0;class Po{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=Li(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($r(s[a].image)):r.push($r(s[a]))}else r=$r(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function $r(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Md.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}let bd=0;const qr=new O;class Xt extends Ci{constructor(e=Xt.DEFAULT_IMAGE,t=Xt.DEFAULT_MAPPING,n=Yn,s=Yn,r=Gt,a=Ki,o=Un,l=an,c=Xt.DEFAULT_ANISOTROPY,h=ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bd++}),this.uuid=Li(),this.name="",this.source=new Po(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(qr).x}get height(){return this.source.getSize(qr).y}get depth(){return this.source.getSize(qr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Kc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ss:e.x=e.x-Math.floor(e.x);break;case Yn:e.x=e.x<0?0:1;break;case wa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ss:e.y=e.y-Math.floor(e.y);break;case Yn:e.y=e.y<0?0:1;break;case wa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Xt.DEFAULT_IMAGE=null;Xt.DEFAULT_MAPPING=Kc;Xt.DEFAULT_ANISOTROPY=1;const qo=class qo{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Qe(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],S=l[2],_=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-S)<.01&&Math.abs(g-_)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+S)<.1&&Math.abs(g+_)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(c+1)/2,y=(f+1)/2,R=(m+1)/2,E=(h+d)/4,p=(u+S)/4,b=(g+_)/4;return A>y&&A>R?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=E/n,r=p/n):y>R?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=E/s,r=b/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=p/r,s=b/r),this.set(n,s,r,t),this}let M=Math.sqrt((_-g)*(_-g)+(u-S)*(u-S)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(_-g)/M,this.y=(u-S)/M,this.z=(d-h)/M,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};qo.prototype.isVector4=!0;let vt=qo;class yd extends Ci{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Gt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new vt(0,0,e,t),this.scissorTest=!1,this.viewport=new vt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Xt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Gt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Po(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Nn extends yd{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class uh extends Xt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yt,this.minFilter=yt,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Ed extends Xt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=yt,this.minFilter=yt,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Rr=class Rr{constructor(e,t,n,s,r,a,o,l,c,h,u,d,f,g,S,_){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,d,f,g,S,_)}set(e,t,n,s,r,a,o,l,c,h,u,d,f,g,S,_){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=S,m[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Rr().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/Ui.setFromMatrixColumn(e,0).length(),r=1/Ui.setFromMatrixColumn(e,1).length(),a=1/Ui.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const d=a*h,f=a*u,g=o*h,S=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=d-S*c,t[9]=-o*l,t[2]=S-d*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*h,f=l*u,g=c*h,S=c*u;t[0]=d+S*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=S+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*h,f=l*u,g=c*h,S=c*u;t[0]=d-S*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=S-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*h,f=a*u,g=o*h,S=o*u;t[0]=l*h,t[4]=g*c-f,t[8]=d*c+S,t[1]=l*u,t[5]=S*c+d,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,g=o*l,S=o*c;t[0]=l*h,t[4]=S-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+g,t[10]=d-S*u}else if(e.order==="XZY"){const d=a*l,f=a*c,g=o*l,S=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+S,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=S*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Td,e,wd)}lookAt(e,t,n){const s=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),si.crossVectors(n,sn),si.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),si.crossVectors(n,sn)),si.normalize(),Ds.crossVectors(sn,si),s[0]=si.x,s[4]=Ds.x,s[8]=sn.x,s[1]=si.y,s[5]=Ds.y,s[9]=sn.y,s[2]=si.z,s[6]=Ds.z,s[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],S=n[6],_=n[10],m=n[14],M=n[3],A=n[7],y=n[11],R=n[15],E=s[0],p=s[4],b=s[8],D=s[12],C=s[1],U=s[5],N=s[9],P=s[13],z=s[2],V=s[6],Y=s[10],F=s[14],K=s[3],W=s[7],j=s[11],ue=s[15];return r[0]=a*E+o*C+l*z+c*K,r[4]=a*p+o*U+l*V+c*W,r[8]=a*b+o*N+l*Y+c*j,r[12]=a*D+o*P+l*F+c*ue,r[1]=h*E+u*C+d*z+f*K,r[5]=h*p+u*U+d*V+f*W,r[9]=h*b+u*N+d*Y+f*j,r[13]=h*D+u*P+d*F+f*ue,r[2]=g*E+S*C+_*z+m*K,r[6]=g*p+S*U+_*V+m*W,r[10]=g*b+S*N+_*Y+m*j,r[14]=g*D+S*P+_*F+m*ue,r[3]=M*E+A*C+y*z+R*K,r[7]=M*p+A*U+y*V+R*W,r[11]=M*b+A*N+y*Y+R*j,r[15]=M*D+A*P+y*F+R*ue,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],S=e[7],_=e[11],m=e[15],M=l*f-c*d,A=o*f-c*u,y=o*d-l*u,R=a*f-c*h,E=a*d-l*h,p=a*u-o*h;return t*(S*M-_*A+m*y)-n*(g*M-_*R+m*E)+s*(g*A-S*R+m*p)-r*(g*y-S*E+_*p)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],S=e[13],_=e[14],m=e[15],M=t*o-n*a,A=t*l-s*a,y=t*c-r*a,R=n*l-s*o,E=n*c-r*o,p=s*c-r*l,b=h*S-u*g,D=h*_-d*g,C=h*m-f*g,U=u*_-d*S,N=u*m-f*S,P=d*m-f*_,z=M*P-A*N+y*U+R*C-E*D+p*b;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const V=1/z;return e[0]=(o*P-l*N+c*U)*V,e[1]=(s*N-n*P-r*U)*V,e[2]=(S*p-_*E+m*R)*V,e[3]=(d*E-u*p-f*R)*V,e[4]=(l*C-a*P-c*D)*V,e[5]=(t*P-s*C+r*D)*V,e[6]=(_*y-g*p-m*A)*V,e[7]=(h*p-d*y+f*A)*V,e[8]=(a*N-o*C+c*b)*V,e[9]=(n*C-t*N-r*b)*V,e[10]=(g*E-S*y+m*M)*V,e[11]=(u*y-h*E-f*M)*V,e[12]=(o*D-a*U-l*b)*V,e[13]=(t*U-n*D+s*b)*V,e[14]=(S*A-g*R-_*M)*V,e[15]=(h*R-u*A+d*M)*V,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,S=a*h,_=a*u,m=o*u,M=l*c,A=l*h,y=l*u,R=n.x,E=n.y,p=n.z;return s[0]=(1-(S+m))*R,s[1]=(f+y)*R,s[2]=(g-A)*R,s[3]=0,s[4]=(f-y)*E,s[5]=(1-(d+m))*E,s[6]=(_+M)*E,s[7]=0,s[8]=(g+A)*p,s[9]=(_-M)*p,s[10]=(1-(d+S))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Ui.set(s[0],s[1],s[2]).length();const o=Ui.set(s[4],s[5],s[6]).length(),l=Ui.set(s[8],s[9],s[10]).length();r<0&&(a=-a),_n.copy(this);const c=1/a,h=1/o,u=1/l;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=u,_n.elements[9]*=u,_n.elements[10]*=u,t.setFromRotationMatrix(_n),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=yn,l=!1){const c=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s);let g,S;if(l)g=r/(a-r),S=a*r/(a-r);else if(o===yn)g=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===ys)g=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=yn,l=!1){const c=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s);let g,S;if(l)g=1/(a-r),S=a/(a-r);else if(o===yn)g=-2/(a-r),S=-(a+r)/(a-r);else if(o===ys)g=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Rr.prototype.isMatrix4=!0;let ht=Rr;const Ui=new O,_n=new ht,Td=new O(0,0,0),wd=new O(1,1,1),si=new O,Ds=new O,sn=new O,bl=new ht,yl=new Pi;class ti{constructor(e=0,t=0,n=0,s=ti.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Qe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return bl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(bl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yl.setFromEuler(this),this.setFromQuaternion(yl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ti.DEFAULT_ORDER="XYZ";class dh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Ad=0;const El=new O,Ni=new Pi,kn=new ht,Is=new O,ls=new O,Rd=new O,Cd=new Pi,Tl=new O(1,0,0),wl=new O(0,1,0),Al=new O(0,0,1),Rl={type:"added"},Ld={type:"removed"},Fi={type:"childadded",child:null},Yr={type:"childremoved",child:null};let Qr=!0,Kr=!0;class hn extends Ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ad++}),this.uuid=Li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=hn.DEFAULT_UP.clone();const e=new O,t=new ti,n=new Pi,s=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ht},normalMatrix:{value:new Fe}}),this.matrix=new ht,this.matrixWorld=new ht,this.matrixAutoUpdate=Qr,this.matrixWorldAutoUpdate=Kr,this.matrixWorldNeedsUpdate=!1,this.layers=new dh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ni.setFromAxisAngle(e,t),this.quaternion.multiply(Ni),this}rotateOnWorldAxis(e,t){return Ni.setFromAxisAngle(e,t),this.quaternion.premultiply(Ni),this}rotateX(e){return this.rotateOnAxis(Tl,e)}rotateY(e){return this.rotateOnAxis(wl,e)}rotateZ(e){return this.rotateOnAxis(Al,e)}translateOnAxis(e,t){return El.copy(e).applyQuaternion(this.quaternion),this.position.add(El.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tl,e)}translateY(e){return this.translateOnAxis(wl,e)}translateZ(e){return this.translateOnAxis(Al,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(kn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Is.copy(e):Is.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kn.lookAt(ls,Is,this.up):kn.lookAt(Is,ls,this.up),this.quaternion.setFromRotationMatrix(kn),s&&(kn.extractRotation(s.matrixWorld),Ni.setFromRotationMatrix(kn),this.quaternion.premultiply(Ni.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(st("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rl),Fi.child=e,this.dispatchEvent(Fi),Fi.child=null):st("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ld),Yr.child=e,this.dispatchEvent(Yr),Yr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),kn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),kn.multiply(e.parent.matrixWorld)),e.applyMatrix4(kn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rl),Fi.child=e,this.dispatchEvent(Fi),Fi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,e,Rd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,Cd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Qr}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Qr=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Kr}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Kr=e}}hn.DEFAULT_UP=new O(0,1,0);class Us extends hn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Pd={type:"move"};class Jr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Us,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Us,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Us,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const S of e.hand.values()){const _=t.getJointPose(S,n),m=this._getHandJoint(c,S);_!==null&&(m.matrix.fromArray(_.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=_.radius),m.visible=_!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Pd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Us;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const fh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},vn={h:0,s:0,l:0},gi={h:0,s:0,l:0};function jr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ze{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=dn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ke.workingColorSpace){if(e=vd(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=jr(a,r,e+1/3),this.g=jr(a,r,e),this.b=jr(a,r,e-1/3)}return Ke.colorSpaceToWorking(this,s),this}setStyle(e,t=dn){function n(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=dn){const n=fh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=jn(e.r),this.g=jn(e.g),this.b=jn(e.b),this}copyLinearToSRGB(e){return this.r=Yi(e.r),this.g=Yi(e.g),this.b=Yi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=dn){return Ke.workingToColorSpace(Vt.copy(this),e),Math.round(Qe(Vt.r*255,0,255))*65536+Math.round(Qe(Vt.g*255,0,255))*256+Math.round(Qe(Vt.b*255,0,255))}getHexString(e=dn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(Vt.copy(this),t);const n=Vt.r,s=Vt.g,r=Vt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(Vt.copy(this),t),e.r=Vt.r,e.g=Vt.g,e.b=Vt.b,e}getStyle(e=dn){Ke.workingToColorSpace(Vt.copy(this),e);const t=Vt.r,n=Vt.g,s=Vt.b;return e!==dn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(vn),this.setHSL(vn.h+e,vn.s+t,vn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vn),e.getHSL(gi),vn.s===0&&(vn.h=gi.h),gi.s===0&&(gi.h=vn.h);const n=Xr(vn.h,gi.h,t),s=Xr(vn.s,gi.s,t),r=Xr(vn.l,gi.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Vt=new Ze;Ze.NAMES=fh;class Do{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ze(e),this.near=t,this.far=n}clone(){return new Do(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Dd extends hn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ti,this.environmentIntensity=1,this.environmentRotation=new ti,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const xn=new O,Vn=new O,ea=new O,Gn=new O,Oi=new O,Hi=new O,Cl=new O,ta=new O,na=new O,ia=new O,sa=new vt,ra=new vt,aa=new vt;class hi{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),xn.subVectors(e,t),s.cross(xn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){xn.subVectors(s,t),Vn.subVectors(n,t),ea.subVectors(e,t);const a=xn.dot(xn),o=xn.dot(Vn),l=xn.dot(ea),c=Vn.dot(Vn),h=Vn.dot(ea),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gn.x),l.addScaledVector(a,Gn.y),l.addScaledVector(o,Gn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return sa.setScalar(0),ra.setScalar(0),aa.setScalar(0),sa.fromBufferAttribute(e,t),ra.fromBufferAttribute(e,n),aa.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(sa,r.x),a.addScaledVector(ra,r.y),a.addScaledVector(aa,r.z),a}static isFrontFacing(e,t,n,s){return xn.subVectors(n,t),Vn.subVectors(e,t),xn.cross(Vn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),xn.cross(Vn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return hi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return hi.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return hi.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return hi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return hi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Oi.subVectors(s,n),Hi.subVectors(r,n),ta.subVectors(e,n);const l=Oi.dot(ta),c=Hi.dot(ta);if(l<=0&&c<=0)return t.copy(n);na.subVectors(e,s);const h=Oi.dot(na),u=Hi.dot(na);if(h>=0&&u<=h)return t.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Oi,a);ia.subVectors(e,r);const f=Oi.dot(ia),g=Hi.dot(ia);if(g>=0&&f<=g)return t.copy(r);const S=f*c-l*g;if(S<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Hi,o);const _=h*g-f*u;if(_<=0&&u-h>=0&&f-g>=0)return Cl.subVectors(r,s),o=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(Cl,o);const m=1/(_+S+d);return a=S*m,o=d*m,t.copy(n).addScaledVector(Oi,a).addScaledVector(Hi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class ni{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Mn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Mn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Mn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Mn):Mn.fromBufferAttribute(r,a),Mn.applyMatrix4(e.matrixWorld),this.expandByPoint(Mn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ns.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ns.copy(n.boundingBox)),Ns.applyMatrix4(e.matrixWorld),this.union(Ns)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Mn),Mn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(cs),Fs.subVectors(this.max,cs),Bi.subVectors(e.a,cs),zi.subVectors(e.b,cs),ki.subVectors(e.c,cs),!oa(Id,Bi,zi,ki,Fs)))return!1;ri.subVectors(zi,Bi),ai.subVectors(ki,zi),_i.subVectors(Bi,ki);let t=[0,-ri.z,ri.y,0,-ai.z,ai.y,0,-_i.z,_i.y,ri.z,0,-ri.x,ai.z,0,-ai.x,_i.z,0,-_i.x,-ri.y,ri.x,0,-ai.y,ai.x,0,-_i.y,_i.x,0];return oa(t,Bi,zi,ki,Fs)?(Os.crossVectors(ri,ai),t=[Os.x,Os.y,Os.z],oa(t,Bi,zi,ki,Fs)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Mn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Mn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Xn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Xn=[new O,new O,new O,new O,new O,new O,new O,new O],Mn=new O,Ns=new ni,Bi=new O,zi=new O,ki=new O,ri=new O,ai=new O,_i=new O,cs=new O,Fs=new O,Os=new O,vi=new O,Id=[1,0,0,0,1,0,0,0,1];function oa(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){vi.fromArray(i,r);const o=s.x*Math.abs(vi.x)+s.y*Math.abs(vi.y)+s.z*Math.abs(vi.z),l=e.dot(vi),c=t.dot(vi),h=n.dot(vi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Lt=new O,Hs=new Be;let Ud=0;class Fn extends Ci{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ud++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=oh,this.updateRanges=[],this.gpuType=on,this.version=0,this._normalizationScale=e!==void 0?Lr(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Hs.fromBufferAttribute(this,t),Hs.applyMatrix3(e),this.setXY(t,Hs.x,Hs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyMatrix3(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyMatrix4(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyNormalMatrix(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.transformDirection(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ch(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):hh(e,this.array)}}class Io extends Fn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class ph extends Fn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class xt extends Fn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const Nd=new ni,hs=new O,la=new O;class As{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Nd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hs.subVectors(e,this.center);const t=hs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(hs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(la.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hs.copy(e.center).add(la)),this.expandByPoint(hs.copy(e.center).sub(la))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Fd=0;const un=new ht,ca=new hn,Vi=new O,rn=new ni,us=new ni,An=new O,Bs=new O,zs=new O;class nn extends Ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Li(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(pd(e)?ph:Io)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Fe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return un.makeRotationFromQuaternion(e),this.applyMatrix4(un),this}rotateX(e){return un.makeRotationX(e),this.applyMatrix4(un),this}rotateY(e){return un.makeRotationY(e),this.applyMatrix4(un),this}rotateZ(e){return un.makeRotationZ(e),this.applyMatrix4(un),this}translate(e,t,n){return un.makeTranslation(e,t,n),this.applyMatrix4(un),this}scale(e,t,n){return un.makeScale(e,t,n),this.applyMatrix4(un),this}lookAt(e){return ca.lookAt(e),ca.updateMatrix(),this.applyMatrix4(ca.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Vi).negate(),this.translate(Vi.x,Vi.y,Vi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new xt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ni);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Bs.addVectors(this.boundingBox.min,rn.min),zs.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Bs),this.boundingBox.expandByPoint(zs)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&st('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new As);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){const n=this.boundingSphere.center;if(rn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];us.setFromBufferAttribute(o),this.morphTargetsRelative?(Bs.addVectors(rn.min,us.min),zs.addVectors(rn.max,us.max),rn.expandByPoint(Bs),rn.expandByPoint(zs)):(rn.expandByPoint(us.min),rn.expandByPoint(us.max))}rn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)An.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(An));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)An.fromBufferAttribute(o,c),l&&(Vi.fromBufferAttribute(e,c),An.add(Vi)),s=Math.max(s,n.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&st('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){st("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Fn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let D=0;D<n.count;D++)o[D]=new O,l[D]=new O;const h=new O,u=new O,d=new O,f=new Be,g=new Be,S=new Be,_=new O,m=new O;function M(D,C,U){c[D]=c[C]=c[U]=1,h.fromBufferAttribute(n,D),u.fromBufferAttribute(n,C),d.fromBufferAttribute(n,U),f.fromBufferAttribute(r,D),g.fromBufferAttribute(r,C),S.fromBufferAttribute(r,U),u.sub(h),d.sub(h),g.sub(f),S.sub(f);const N=1/(g.x*S.y-S.x*g.y);isFinite(N)&&(_.copy(u).multiplyScalar(S.y).addScaledVector(d,-g.y).multiplyScalar(N),m.copy(d).multiplyScalar(g.x).addScaledVector(u,-S.x).multiplyScalar(N),o[D].add(_),o[C].add(_),o[U].add(_),l[D].add(m),l[C].add(m),l[U].add(m))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let D=0,C=A.length;D<C;++D){const U=A[D],N=U.start,P=U.count;for(let z=N,V=Math.min(e.count,N+P);z<V;z+=3)M(e.getX(z+0),e.getX(z+1),e.getX(z+2))}const y=new O,R=new O,E=new O,p=new O;function b(D){E.fromBufferAttribute(s,D),p.copy(E);const C=o[D];y.copy(C),y.sub(E.multiplyScalar(E.dot(C))).normalize(),y.lengthSq()===0&&(Math.abs(p.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(p,y).normalize()),R.crossVectors(p,C);const N=R.dot(l[D])<0?-1:1;a.setXYZW(D,y.x,y.y,y.z,N)}for(let D=0,C=n.count;D<C;++D)c[D]&&b(D);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Fn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new O,r=new O,a=new O,o=new O,l=new O,c=new O,h=new O,u=new O;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),S=e.getX(d+1),_=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,S),a.fromBufferAttribute(t,_),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,S),c.fromBufferAttribute(n,_),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(S,l.x,l.y,l.z),n.setXYZ(_,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)An.fromBufferAttribute(e,t),An.normalize(),e.setXYZ(t,An.x,An.y,An.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let S=0,_=l.length;S<_;S++){o.isInterleavedBufferAttribute?f=l[S]*o.data.stride+o.offset:f=l[S]*h;for(let m=0;m<h;m++)d[g++]=c[f++]}return new Fn(d,h,u)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new nn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Od{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=oh,this.updateRanges=[],this.version=0,this.uuid=Li()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Ll(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Ll(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function Ll(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Li()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}const $t=new O;class vs{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Lr(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Tr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Fn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new vs(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Tr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ch(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):hh(e,this.data.array)}}const ha=new O,Hd=new O,Bd=new Fe;class li{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=ha.subVectors(n,t).cross(Hd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(ha),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Bd.getNormalMatrix(e),s=this.coplanarPoint(ha).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let zd=0;class Rs extends Ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zd++}),this.uuid=Li(),this.name="",this.type="Material",this.blending=yi,this.side=Ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vc,this.blendDst=Gc,this.blendEquation=Zi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ld,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Vr,this.stencilZFail=Vr,this.stencilZPass=Vr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new li().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Be().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Be().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Wn=new O,ua=new O,ks=new O,Vs=new O;class kd{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Wn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Wn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Wn.copy(this.origin).addScaledVector(this.direction,t),Wn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ua.copy(e).add(t).multiplyScalar(.5),ks.copy(t).sub(e).normalize(),Vs.copy(this.origin).sub(ua);const r=e.distanceTo(t)*.5,a=-this.direction.dot(ks),o=Vs.dot(this.direction),l=-Vs.dot(ks),c=Vs.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const S=1/h;u*=S,d*=S,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ua).addScaledVector(ks,d),f}intersectSphere(e,t){if(e.radius<0)return null;Wn.subVectors(e.center,this.origin);const n=Wn.dot(this.direction),s=Wn.dot(Wn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Wn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,g=t.x-a.x,S=t.y-a.y,_=t.z-a.z,m=n.x-a.x,M=n.y-a.y,A=n.z-a.z,y=Math.abs(l),R=Math.abs(c),E=Math.abs(h);let p,b,D,C,U,N,P,z,V,Y,F,K;if(y>=R&&y>=E?(D=l,N=u,V=g,K=m,l>=0?(p=c,b=h,C=d,U=f,P=S,z=_,Y=M,F=A):(p=h,b=c,C=f,U=d,P=_,z=S,Y=A,F=M)):R>=E?(D=c,N=d,V=S,K=M,c>=0?(p=h,b=l,C=f,U=u,P=_,z=g,Y=A,F=m):(p=l,b=h,C=u,U=f,P=g,z=_,Y=m,F=A)):(D=h,N=f,V=_,K=A,h>=0?(p=l,b=c,C=u,U=d,P=g,z=S,Y=m,F=M):(p=c,b=l,C=d,U=u,P=S,z=g,Y=M,F=m)),D===0)return null;const W=p/D,j=b/D,ue=1/D,xe=C-W*N,He=U-j*N,$=P-W*V,oe=z-j*V,Me=Y-W*K,Ae=F-j*K,fe=Me*oe-Ae*$,Ne=xe*Ae-He*Me,dt=$*He-oe*xe;if(s){if(fe<0||Ne<0||dt<0)return null}else if((fe<0||Ne<0||dt<0)&&(fe>0||Ne>0||dt>0))return null;const Ce=fe+Ne+dt;if(Ce===0)return null;const tt=ue*(fe*N+Ne*V+dt*K);return(Ce>0?tt<0:tt>0)?null:this.at(tt/Ce,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ao extends Rs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.combine=yo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Pl=new ht,xi=new kd,Gs=new As,Dl=new O,Xs=new O,Ws=new O,Zs=new O,Il=new O,Ul=new O,Nl=new O,$s=new Be,qs=new Be,Ys=new Be,da=new vt,Qs=new vt,Fl=new O,Ks=new O;class cn extends hn{constructor(e=new nn,t=new ao){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){Qs.setScalar(0);for(let c=0,h=a.length;c<h;c++){const u=l[c];u!==0&&(da.fromBufferAttribute(a[c],t),o?Qs.addScaledVector(da,u):Qs.addScaledVector(da.sub(n),u))}n.add(Qs)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Gs.copy(n.boundingSphere),Gs.applyMatrix4(r),xi.copy(e.ray).recast(e.near),!(Gs.containsPoint(xi.origin)===!1&&(xi.intersectSphere(Gs,Dl)===null||xi.origin.distanceToSquared(Dl)>(e.far-e.near)**2))&&(Pl.copy(r).invert(),xi.copy(e.ray).applyMatrix4(Pl),!(n.boundingBox!==null&&xi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,xi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,S=d.length;g<S;g++){const _=d[g],m=a[_.materialIndex],M=Math.max(_.start,f.start),A=Math.min(o.count,Math.min(_.start+_.count,f.start+f.count));for(let y=M,R=A;y<R;y+=3){const E=o.getX(y),p=o.getX(y+1),b=o.getX(y+2);s=Js(this,m,e,n,c,h,u,E,p,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),S=Math.min(o.count,f.start+f.count);for(let _=g,m=S;_<m;_+=3){const M=o.getX(_),A=o.getX(_+1),y=o.getX(_+2);s=Js(this,a,e,n,c,h,u,M,A,y),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,S=d.length;g<S;g++){const _=d[g],m=a[_.materialIndex],M=Math.max(_.start,f.start),A=Math.min(l.count,Math.min(_.start+_.count,f.start+f.count));for(let y=M,R=A;y<R;y+=3){const E=y,p=y+1,b=y+2;s=Js(this,m,e,n,c,h,u,E,p,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),S=Math.min(l.count,f.start+f.count);for(let _=g,m=S;_<m;_+=3){const M=_,A=_+1,y=_+2;s=Js(this,a,e,n,c,h,u,M,A,y),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}}}function Vd(i,e,t,n,s,r,a,o){let l;if(e.side===Kt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Ti,o),l===null)return null;Ks.copy(o),Ks.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Ks);return c<t.near||c>t.far?null:{distance:c,point:Ks.clone(),object:i}}function Js(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,Xs),i.getVertexAttribute("position",l,Ws),i.getVertexAttribute("position",c,Zs);const h=Vd(i,e,t,n,Xs,Ws,Zs,Fl);if(h){const u=new O;hi.getBarycoord(Fl,Xs,Ws,Zs,u),s&&(i.getVertexAttribute("uv",o,$s),i.getVertexAttribute("uv",l,qs),i.getVertexAttribute("uv",c,Ys),h.uv=new Be().addScaledVector($s,u.x).addScaledVector(qs,u.y).addScaledVector(Ys,u.z)),r&&(i.getVertexAttribute("uv1",o,$s),i.getVertexAttribute("uv1",l,qs),i.getVertexAttribute("uv1",c,Ys),h.uv1=new Be().addScaledVector($s,u.x).addScaledVector(qs,u.y).addScaledVector(Ys,u.z)),a&&(i.getVertexAttribute("normal",o,Il),i.getVertexAttribute("normal",l,Ul),i.getVertexAttribute("normal",c,Nl),h.normal=new O().addScaledVector(Il,u.x).addScaledVector(Ul,u.y).addScaledVector(Nl,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new O,materialIndex:0};hi.getNormal(Xs,Ws,Zs,d.normal),h.face=d,h.barycoord=u}return h}class mh extends Xt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=yt,h=yt,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class oo extends Fn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Gi=new ht,Ol=new ht,js=[],Hl=new ni,Gd=new ht,ds=new cn,fs=new As;class lo extends cn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new oo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Gd)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ni),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gi),Hl.copy(e.boundingBox).applyMatrix4(Gi),this.boundingBox.union(Hl)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new As),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gi),fs.copy(e.boundingSphere).applyMatrix4(Gi),this.boundingSphere.union(fs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(ds.geometry=this.geometry,ds.material=this.material,ds.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fs.copy(this.boundingSphere),fs.applyMatrix4(n),e.ray.intersectsSphere(fs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Gi),Ol.multiplyMatrices(n,Gi),ds.matrixWorld=Ol,ds.raycast(e,js);for(let a=0,o=js.length;a<o;a++){const l=js[a];l.instanceId=r,l.object=this,t.push(l)}js.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new oo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new mh(new Float32Array(s*this.count),s,this.count,Ao,on));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Mi=new As,Xd=new Be(.5,.5),er=new O;class Es{constructor(e=new li,t=new li,n=new li,s=new li,r=new li,a=new li){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],g=r[8],S=r[9],_=r[10],m=r[11],M=r[12],A=r[13],y=r[14],R=r[15];if(s[0].setComponents(c-a,f-h,m-g,R-M).normalize(),s[1].setComponents(c+a,f+h,m+g,R+M).normalize(),s[2].setComponents(c+o,f+u,m+S,R+A).normalize(),s[3].setComponents(c-o,f-u,m-S,R-A).normalize(),n)s[4].setComponents(l,d,_,y).normalize(),s[5].setComponents(c-l,f-d,m-_,R-y).normalize();else if(s[4].setComponents(c-l,f-d,m-_,R-y).normalize(),t===yn)s[5].setComponents(c+l,f+d,m+_,R+y).normalize();else if(t===ys)s[5].setComponents(l,d,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(e){Mi.center.set(0,0,0);const t=Xd.distanceTo(e.center);return Mi.radius=.7071067811865476+t,Mi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(er.x=s.normal.x>0?e.max.x:e.min.x,er.y=s.normal.y>0?e.max.y:e.min.y,er.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(er)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Bl=new ht;class Uo{constructor(){this.coordinateSystem=yn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Bl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Es),n[s].setFromProjectionMatrix(Bl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Es),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Uo().copy(this)}}class gh extends Xt{constructor(e=[],t=ui,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Wd extends Xt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ji extends Xt{constructor(e,t,n=Bn,s,r,a,o=yt,l=yt,c,h=ei,u=1){if(h!==ei&&h!==qn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Po(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class _h extends ji{constructor(e,t=Bn,n=ui,s,r,a=yt,o=yt,l,c=ei){const h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class vh extends Xt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ri extends nn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new xt(c,3)),this.setAttribute("normal",new xt(h,3)),this.setAttribute("uv",new xt(u,2));function g(S,_,m,M,A,y,R,E,p,b,D){const C=y/p,U=R/b,N=y/2,P=R/2,z=E/2,V=p+1,Y=b+1;let F=0,K=0;const W=new O;for(let j=0;j<Y;j++){const ue=j*U-P;for(let xe=0;xe<V;xe++){const He=xe*C-N;W[S]=He*M,W[_]=ue*A,W[m]=z,c.push(W.x,W.y,W.z),W[S]=0,W[_]=0,W[m]=E>0?1:-1,h.push(W.x,W.y,W.z),u.push(xe/p),u.push(1-j/b),F+=1}}for(let j=0;j<b;j++)for(let ue=0;ue<p;ue++){const xe=d+ue+V*j,He=d+ue+V*(j+1),$=d+(ue+1)+V*(j+1),oe=d+(ue+1)+V*j;l.push(xe,He,oe),l.push(He,$,oe),K+=6}o.addGroup(f,K,D),f+=K,d+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ri(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Ln extends nn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const S=[],_=n/2;let m=0;M(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new xt(u,3)),this.setAttribute("normal",new xt(d,3)),this.setAttribute("uv",new xt(f,2));function M(){const y=new O,R=new O;let E=0;const p=(t-e)/n;for(let b=0;b<=r;b++){const D=[],C=b/r,U=C*(t-e)+e;for(let N=0;N<=s;N++){const P=N/s,z=P*l+o,V=Math.sin(z),Y=Math.cos(z);R.x=U*V,R.y=-C*n+_,R.z=U*Y,u.push(R.x,R.y,R.z),y.set(V,p,Y).normalize(),d.push(y.x,y.y,y.z),f.push(P,1-C),D.push(g++)}S.push(D)}for(let b=0;b<s;b++)for(let D=0;D<r;D++){const C=S[D][b],U=S[D+1][b],N=S[D+1][b+1],P=S[D][b+1];(e>0||D!==0)&&(h.push(C,U,P),E+=3),(t>0||D!==r-1)&&(h.push(U,N,P),E+=3)}c.addGroup(m,E,0),m+=E}function A(y){const R=g,E=new Be,p=new O;let b=0;const D=y===!0?e:t,C=y===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,_*C,0),d.push(0,C,0),f.push(.5,.5),g++;const U=g;for(let N=0;N<=s;N++){const z=N/s*l+o,V=Math.cos(z),Y=Math.sin(z);p.x=D*Y,p.y=_*C,p.z=D*V,u.push(p.x,p.y,p.z),d.push(0,C,0),E.x=V*.5+.5,E.y=Y*.5*C+.5,f.push(E.x,E.y),g++}for(let N=0;N<s;N++){const P=R+N,z=U+N;y===!0?h.push(z,z+1,P):h.push(z+1,z,P),b+=3}c.addGroup(m,b,y===!0?1:2),m+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ln(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class No extends nn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new xt(r,3)),this.setAttribute("normal",new xt(r.slice(),3)),this.setAttribute("uv",new xt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const A=new O,y=new O,R=new O;for(let E=0;E<t.length;E+=3)f(t[E+0],A),f(t[E+1],y),f(t[E+2],R),l(A,y,R,M)}function l(M,A,y,R){const E=R+1,p=[];for(let b=0;b<=E;b++){p[b]=[];const D=M.clone().lerp(y,b/E),C=A.clone().lerp(y,b/E),U=E-b;for(let N=0;N<=U;N++)N===0&&b===E?p[b][N]=D:p[b][N]=D.clone().lerp(C,N/U)}for(let b=0;b<E;b++)for(let D=0;D<2*(E-b)-1;D++){const C=Math.floor(D/2);D%2===0?(d(p[b][C+1]),d(p[b+1][C]),d(p[b][C])):(d(p[b][C+1]),d(p[b+1][C+1]),d(p[b+1][C]))}}function c(M){const A=new O;for(let y=0;y<r.length;y+=3)A.x=r[y+0],A.y=r[y+1],A.z=r[y+2],A.normalize().multiplyScalar(M),r[y+0]=A.x,r[y+1]=A.y,r[y+2]=A.z}function h(){const M=new O;for(let A=0;A<r.length;A+=3){M.x=r[A+0],M.y=r[A+1],M.z=r[A+2];const y=_(M)/2/Math.PI+.5,R=m(M)/Math.PI+.5;a.push(y,1-R)}g(),u()}function u(){for(let M=0;M<a.length;M+=6){const A=a[M+0],y=a[M+2],R=a[M+4],E=Math.max(A,y,R),p=Math.min(A,y,R);E>.9&&p<.1&&(A<.2&&(a[M+0]+=1),y<.2&&(a[M+2]+=1),R<.2&&(a[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,A){const y=M*3;A.x=e[y+0],A.y=e[y+1],A.z=e[y+2]}function g(){const M=new O,A=new O,y=new O,R=new O,E=new Be,p=new Be,b=new Be;for(let D=0,C=0;D<r.length;D+=9,C+=6){M.set(r[D+0],r[D+1],r[D+2]),A.set(r[D+3],r[D+4],r[D+5]),y.set(r[D+6],r[D+7],r[D+8]),E.set(a[C+0],a[C+1]),p.set(a[C+2],a[C+3]),b.set(a[C+4],a[C+5]),R.copy(M).add(A).add(y).divideScalar(3);const U=_(R);S(E,C+0,M,U),S(p,C+2,A,U),S(b,C+4,y,U)}}function S(M,A,y,R){R<0&&M.x===1&&(a[A]=M.x-1),y.x===0&&y.z===0&&(a[A]=R/2/Math.PI+.5)}function _(M){return Math.atan2(M.z,-M.x)}function m(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new No(e.vertices,e.indices,e.radius,e.detail)}}class Fo extends No{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Fo(e.radius,e.detail)}}class es extends nn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,f=[],g=[],S=[],_=[];for(let m=0;m<h;m++){const M=m*d-a;for(let A=0;A<c;A++){const y=A*u-r;g.push(y,-M,0),S.push(0,0,1),_.push(A/o),_.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){const A=M+c*m,y=M+c*(m+1),R=M+1+c*(m+1),E=M+1+c*m;f.push(A,y,E),f.push(y,R,E)}this.setIndex(f),this.setAttribute("position",new xt(g,3)),this.setAttribute("normal",new xt(S,3)),this.setAttribute("uv",new xt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new es(e.width,e.height,e.widthSegments,e.heightSegments)}}class Oo extends nn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let u=e;const d=(t-e)/s,f=new O,g=new Be;for(let S=0;S<=s;S++){for(let _=0;_<=n;_++){const m=r+_/n*a;f.x=u*Math.cos(m),f.y=u*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,h.push(g.x,g.y)}u+=d}for(let S=0;S<s;S++){const _=S*(n+1);for(let m=0;m<n;m++){const M=m+_,A=M,y=M+n+1,R=M+n+2,E=M+1;o.push(A,y,E),o.push(y,R,E)}}this.setIndex(o),this.setAttribute("position",new xt(l,3)),this.setAttribute("normal",new xt(c,3)),this.setAttribute("uv",new xt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Oo(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ho extends nn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new O,d=new O,f=[],g=[],S=[],_=[];for(let m=0;m<=n;m++){const M=[],A=m/n,y=a+A*o,R=e*Math.cos(y),E=Math.sqrt(e*e-R*R);let p=0;m===0&&a===0?p=.5/t:m===n&&l===Math.PI&&(p=-.5/t);for(let b=0;b<=t;b++){const D=b/t,C=s+D*r;u.x=-E*Math.cos(C),u.y=R,u.z=E*Math.sin(C),g.push(u.x,u.y,u.z),d.copy(u).normalize(),S.push(d.x,d.y,d.z),_.push(D+p,1-A),M.push(c++)}h.push(M)}for(let m=0;m<n;m++)for(let M=0;M<t;M++){const A=h[m][M+1],y=h[m][M],R=h[m+1][M],E=h[m+1][M+1];(m!==0||a>0)&&f.push(A,y,E),(m!==n-1||l<Math.PI)&&f.push(y,R,E)}this.setIndex(f),this.setAttribute("position",new xt(g,3)),this.setAttribute("normal",new xt(S,3)),this.setAttribute("uv",new xt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ho(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function ts(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(zl(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(zl(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function qt(i){const e={};for(let t=0;t<i.length;t++){const n=ts(i[t]);for(const s in n)e[s]=n[s]}return e}function zl(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Zd(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}const $d={clone:ts,merge:qt};var qd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Yd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Tn extends Rs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qd,this.fragmentShader=Yd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ts(e.uniforms),this.uniformsGroups=Zd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[n].value=new Be().fromArray(s.value);break;case"v3":this.uniforms[n].value=new O().fromArray(s.value);break;case"v4":this.uniforms[n].value=new vt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Fe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Qd extends Tn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Mh extends Rs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=io,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.combine=yo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Kd extends Rs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ad,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Jd extends Rs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Sh extends hn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class jd extends Sh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const fa=new ht,kl=new O,Vl=new O;class ef{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.mapType=an,this.map=null,this.mapPass=null,this.matrix=new ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Es,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new vt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;kl.setFromMatrixPosition(e.matrixWorld),t.position.copy(kl),Vl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Vl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){fa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(fa,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===ys||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(fa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const tr=new O,nr=new Pi,Rn=new O;class bh extends hn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ht,this.projectionMatrix=new ht,this.projectionMatrixInverse=new ht,this.coordinateSystem=yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(tr,nr,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(tr,nr,Rn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(tr,nr,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(tr,nr,Rn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const oi=new O,Gl=new Be,Xl=new Be;class Sn extends bh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=so*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Gr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return so*2*Math.atan(Math.tan(Gr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(oi.x,oi.y).multiplyScalar(-e/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(oi.x,oi.y).multiplyScalar(-e/oi.z)}getViewSize(e,t){return this.getViewBounds(e,Gl,Xl),t.subVectors(Xl,Gl)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Gr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class yh extends bh{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class tf extends ef{constructor(){super(new yh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class nf extends Sh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.target=new hn,this.shadow=new tf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Xi=-90,Wi=1;class Bo extends hn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Sn(Xi,Wi,e,t);s.layers=this.layers,this.add(s);const r=new Sn(Xi,Wi,e,t);r.layers=this.layers,this.add(r);const a=new Sn(Xi,Wi,e,t);a.layers=this.layers,this.add(a);const o=new Sn(Xi,Wi,e,t);o.layers=this.layers,this.add(o);const l=new Sn(Xi,Wi,e,t);l.layers=this.layers,this.add(l);const c=new Sn(Xi,Wi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ys)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let _=!1;e.isWebGLRenderer===!0?_=e.state.buffers.depth.getReversed():_=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=S,e.setRenderTarget(n,5,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class sf extends Sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Wl(i,e,t,n){const s=rf(n);switch(t){case nh:return i*e;case Ao:return i*e/s.components*s.byteLength;case Ro:return i*e/s.components*s.byteLength;case Ai:return i*e*2/s.components*s.byteLength;case Co:return i*e*2/s.components*s.byteLength;case ih:return i*e*3/s.components*s.byteLength;case Un:return i*e*4/s.components*s.byteLength;case Lo:return i*e*4/s.components*s.byteLength;case pr:case mr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case gr:case _r:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ra:case La:return Math.max(i,16)*Math.max(e,8)/4;case Aa:case Ca:return Math.max(i,8)*Math.max(e,8)/2;case Pa:case Da:case Ua:case Na:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ia:case Sr:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ha:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ba:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case za:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ka:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Va:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ga:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Xa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Wa:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Za:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case $a:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case qa:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ya:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Qa:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ka:case Ja:case ja:return Math.ceil(i/4)*Math.ceil(e/4)*16;case eo:case to:return Math.ceil(i/4)*Math.ceil(e/4)*8;case br:case no:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function rf(i){switch(i){case an:case Jc:return{byteLength:1,components:1};case bs:case jc:case zn:return{byteLength:2,components:1};case To:case wo:return{byteLength:2,components:4};case Bn:case Eo:case on:return{byteLength:4,components:1};case eh:case th:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:bo}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=bo);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Eh(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function af(i){const e=new WeakMap;function t(l,c){const h=l.array,u=l.usage,d=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=i.HALF_FLOAT;else if(h instanceof Uint16Array)g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){const u=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let g=1;g<d.length;g++){const S=d[f],_=d[g];_.start<=S.start+S.count+1?S.count=Math.max(S.count,_.start+_.count-S.start):(++f,d[f]=_)}d.length=f+1;for(let g=0,S=d.length;g<S;g++){const _=d[g];i.bufferSubData(h,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var of=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,lf=`#ifdef USE_ALPHAHASH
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
#endif`,cf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,uf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,df=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ff=`#ifdef USE_AOMAP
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
#endif`,pf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mf=`#ifdef USE_BATCHING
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
#endif`,gf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_f=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,xf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mf=`#ifdef USE_IRIDESCENCE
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
#endif`,Sf=`#ifdef USE_BUMPMAP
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
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ef=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,wf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Af=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Rf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Cf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Lf=`#define PI 3.141592653589793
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
} // validated`,Pf=`vec3 transformedNormal = objectNormal;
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
#endif`,Df=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,If=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Uf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Nf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ff="gl_FragColor = linearToOutputTexel( gl_FragColor );",Of=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hf=`#ifdef USE_ENVMAP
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
#endif`,Bf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,zf=`#ifdef USE_ENVMAP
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
#endif`,kf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vf=`#ifdef USE_ENVMAP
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
#endif`,Gf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$f=`#ifdef USE_GRADIENTMAP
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
}`,qf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Kf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Jf=`#ifdef USE_ANISOTROPY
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
#endif`,jf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,tp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,np=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ip=`PhysicalMaterial material;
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
#endif`,sp=`uniform sampler2D dfgLUT;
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
}`,rp=`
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
#endif`,ap=`#if defined( RE_IndirectDiffuse )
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
#endif`,op=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,cp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,hp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,up=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,fp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,pp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,mp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,gp=`#if defined( USE_POINTS_UV )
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
#endif`,_p=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Sp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bp=`#ifdef USE_MORPHTARGETS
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
#endif`,yp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ep=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Tp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,wp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ap=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Cp=`#ifdef USE_NORMALMAP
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
#endif`,Lp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Pp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ip=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Up=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Np=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Fp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Op=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,kp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Wp=`float getShadowMask() {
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
}`,Zp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$p=`#ifdef USE_SKINNING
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
#endif`,qp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yp=`#ifdef USE_SKINNING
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
#endif`,Qp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Kp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,e0=`#ifdef USE_TRANSMISSION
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
#endif`,t0=`#ifdef USE_TRANSMISSION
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
#endif`,n0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,i0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,s0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,r0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const a0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,o0=`uniform sampler2D t2D;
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
}`,l0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,c0=`uniform float backgroundBlurriness;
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
}`,h0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,u0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,d0=`#include <common>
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
}`,f0=`#if DEPTH_PACKING == 3200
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
}`,p0=`#define DISTANCE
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
}`,m0=`#define DISTANCE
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
}`,g0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v0=`uniform float scale;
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
}`,x0=`uniform vec3 diffuse;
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
}`,M0=`#include <common>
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
}`,S0=`uniform vec3 diffuse;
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
}`,b0=`#define LAMBERT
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
}`,y0=`#define LAMBERT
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
}`,E0=`#define MATCAP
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
}`,T0=`#define MATCAP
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
}`,w0=`#define NORMAL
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
}`,A0=`#define NORMAL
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
}`,R0=`#define PHONG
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
}`,C0=`#define PHONG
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
}`,L0=`#define STANDARD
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
}`,P0=`#define STANDARD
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
}`,D0=`#define TOON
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
}`,I0=`#define TOON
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
}`,U0=`uniform float size;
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
}`,N0=`uniform vec3 diffuse;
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
}`,F0=`#include <common>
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
}`,O0=`uniform vec3 color;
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
}`,H0=`uniform float rotation;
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
}`,B0=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:of,alphahash_pars_fragment:lf,alphamap_fragment:cf,alphamap_pars_fragment:hf,alphatest_fragment:uf,alphatest_pars_fragment:df,aomap_fragment:ff,aomap_pars_fragment:pf,batching_pars_vertex:mf,batching_vertex:gf,begin_vertex:_f,beginnormal_vertex:vf,bsdfs:xf,iridescence_fragment:Mf,bumpmap_pars_fragment:Sf,clipping_planes_fragment:bf,clipping_planes_pars_fragment:yf,clipping_planes_pars_vertex:Ef,clipping_planes_vertex:Tf,color_fragment:wf,color_pars_fragment:Af,color_pars_vertex:Rf,color_vertex:Cf,common:Lf,defaultnormal_vertex:Pf,displacementmap_pars_vertex:Df,displacementmap_vertex:If,emissivemap_fragment:Uf,emissivemap_pars_fragment:Nf,colorspace_fragment:Ff,colorspace_pars_fragment:Of,envmap_fragment:Hf,envmap_common_pars_fragment:Bf,envmap_pars_fragment:zf,envmap_pars_vertex:kf,envmap_physical_pars_fragment:Jf,envmap_vertex:Vf,fog_vertex:Gf,fog_pars_vertex:Xf,fog_fragment:Wf,fog_pars_fragment:Zf,gradientmap_pars_fragment:$f,lightmap_pars_fragment:qf,lights_lambert_fragment:Yf,lights_lambert_pars_fragment:Qf,lights_pars_begin:Kf,lights_toon_fragment:jf,lights_toon_pars_fragment:ep,lights_phong_fragment:tp,lights_phong_pars_fragment:np,lights_physical_fragment:ip,lights_physical_pars_fragment:sp,lights_fragment_begin:rp,lights_fragment_maps:ap,lights_fragment_end:op,lightprobes_pars_fragment:lp,logdepthbuf_fragment:cp,logdepthbuf_pars_fragment:hp,logdepthbuf_pars_vertex:up,logdepthbuf_vertex:dp,map_fragment:fp,map_pars_fragment:pp,map_particle_fragment:mp,map_particle_pars_fragment:gp,metalnessmap_fragment:_p,metalnessmap_pars_fragment:vp,morphinstance_vertex:xp,morphcolor_vertex:Mp,morphnormal_vertex:Sp,morphtarget_pars_vertex:bp,morphtarget_vertex:yp,normal_fragment_begin:Ep,normal_fragment_maps:Tp,normal_pars_fragment:wp,normal_pars_vertex:Ap,normal_vertex:Rp,normalmap_pars_fragment:Cp,clearcoat_normal_fragment_begin:Lp,clearcoat_normal_fragment_maps:Pp,clearcoat_pars_fragment:Dp,iridescence_pars_fragment:Ip,opaque_fragment:Up,packing:Np,premultiplied_alpha_fragment:Fp,project_vertex:Op,dithering_fragment:Hp,dithering_pars_fragment:Bp,roughnessmap_fragment:zp,roughnessmap_pars_fragment:kp,shadowmap_pars_fragment:Vp,shadowmap_pars_vertex:Gp,shadowmap_vertex:Xp,shadowmask_pars_fragment:Wp,skinbase_vertex:Zp,skinning_pars_vertex:$p,skinning_vertex:qp,skinnormal_vertex:Yp,specularmap_fragment:Qp,specularmap_pars_fragment:Kp,tonemapping_fragment:Jp,tonemapping_pars_fragment:jp,transmission_fragment:e0,transmission_pars_fragment:t0,uv_pars_fragment:n0,uv_pars_vertex:i0,uv_vertex:s0,worldpos_vertex:r0,background_vert:a0,background_frag:o0,backgroundCube_vert:l0,backgroundCube_frag:c0,cube_vert:h0,cube_frag:u0,depth_vert:d0,depth_frag:f0,distance_vert:p0,distance_frag:m0,equirect_vert:g0,equirect_frag:_0,linedashed_vert:v0,linedashed_frag:x0,meshbasic_vert:M0,meshbasic_frag:S0,meshlambert_vert:b0,meshlambert_frag:y0,meshmatcap_vert:E0,meshmatcap_frag:T0,meshnormal_vert:w0,meshnormal_frag:A0,meshphong_vert:R0,meshphong_frag:C0,meshphysical_vert:L0,meshphysical_frag:P0,meshtoon_vert:D0,meshtoon_frag:I0,points_vert:U0,points_frag:N0,shadow_vert:F0,shadow_frag:O0,sprite_vert:H0,sprite_frag:B0};class zo extends Nn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new gh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ri(5,5,5),r=new Tn({name:"CubemapFromEquirect",uniforms:ts(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Kt,blending:$i});r.uniforms.tEquirect.value=t;const a=new cn(s,r),o=t.minFilter;return t.minFilter===Ki&&(t.minFilter=Gt),new Bo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Th{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Bo(1,10,null),this._boxMesh=new cn(new Ri(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===ui||e.mapping===wi?(this._cubemapMaterial===null&&(this._cubemapMaterial=$l(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Zl(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$l(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zl(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function wr(i,e,t){return new zo(i,{minFilter:Ki,generateMipmaps:e,type:zn,colorSpace:Yt,depthBuffer:t})}function is(i,e,t){return new Tn({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Kt,blending:$i,depthTest:!1,depthWrite:!1})}function Zl(i){return is(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function $l(i){return is(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const z0=256,ql=256,k0=512;class V0{constructor(e){this._cubeMapGenerator=new Th(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(ro(6/r),16),z0),o=Math.min(2*a,ql),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=wr(a,!1,!1),n.texture.minFilter=Gt);const u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=G0());const d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===ui||e.mapping===wi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ro(s),ql),k0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=wr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function G0(){return is("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const _e={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},Pn={basic:{uniforms:qt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:qt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:qt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:qt([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:qt([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:qt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:qt([_e.points,_e.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:qt([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:qt([_e.common,_e.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:qt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:qt([_e.sprite,_e.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:qt([_e.common,_e.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:qt([_e.lights,_e.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Pn.physical={uniforms:qt([Pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const ir={r:0,b:0,g:0},X0=new ht,wh=new Fe;wh.set(-1,0,0,0,1,0,0,0,1);function W0(i,e,t,n,s,r){const a=new Ze(0);let o=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,g=null;function S(R){let E=R.isScene===!0?R.background:null;if(E&&E.isTexture){const p=E.mapping;(p===ui||p===wi||p===dr||p===fr)&&R.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=_(R):E=e.get(E)}return E}function _(R){const E=R.background;let p=f.get(R);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},f.set(R,p));const b=R.backgroundBlurriness;if(p.texture!==E||p.version!==E.pmremVersion||p.blurriness!==b){const D=E.image;if(!(D&&(E.isCubeTexture===!0?D.length===6&&D.includes(void 0)===!1:D.height>0)))return null;g===null&&(g=new V0(i)),p.renderTarget=g.fromTexture(E,b,p.renderTarget),p.texture!==E&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),E.addEventListener("dispose",p.onTextureDispose),p.texture=E),p.version=E.pmremVersion,p.blurriness=b}return p.renderTarget.texture}function m(R){let E=!1;const p=S(R);p===null?A(a,o):p&&p.isColor&&(A(p,1),E=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(R,E){const p=S(E);p&&p.isCubeTexture?(c===void 0&&(c=new cn(new Ri(1,1,1),new Tn({name:"BackgroundCubeMaterial",uniforms:ts(Pn.backgroundCube.uniforms),vertexShader:Pn.backgroundCube.vertexShader,fragmentShader:Pn.backgroundCube.fragmentShader,side:Kt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,D,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=p,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(X0.makeRotationFromEuler(E.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(wh),c.material.toneMapped=Ke.getTransfer(p.colorSpace)!==ct,(h!==p||u!==p.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=p,u=p.version,d=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):p&&p.isTexture&&(l===void 0&&(l=new cn(new es(2,2),new Tn({name:"BackgroundMaterial",uniforms:ts(Pn.background.uniforms),vertexShader:Pn.background.vertexShader,fragmentShader:Pn.background.fragmentShader,side:Ti,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=p,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Ke.getTransfer(p.colorSpace)!==ct,p.matrixAutoUpdate===!0&&p.updateMatrix(),l.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||u!==p.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=p,u=p.version,d=i.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null))}function A(R,E){R.getRGB(ir,xh(i)),t.buffers.color.setClear(ir.r,ir.g,ir.b,E,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(R,E=1){a.set(R),o=E,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(R){o=R,A(a,o)},render:m,addToRenderList:M,dispose:y}}function Z0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(U,N,P,z,V){let Y=!1;const F=u(U,z,P,N);r!==F&&(r=F,c(r.object)),Y=f(U,z,P,V),Y&&g(U,z,P,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,y(U,N,P,z),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(U){return i.bindVertexArray(U)}function h(U){return i.deleteVertexArray(U)}function u(U,N,P,z){const V=z.wireframe===!0;let Y=n[N.id];Y===void 0&&(Y={},n[N.id]=Y);const F=U.isInstancedMesh===!0?U.id:0;let K=Y[F];K===void 0&&(K={},Y[F]=K);let W=K[P.id];W===void 0&&(W={},K[P.id]=W);let j=W[V];return j===void 0&&(j=d(l()),W[V]=j),j}function d(U){const N=[],P=[],z=[];for(let V=0;V<t;V++)N[V]=0,P[V]=0,z[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:P,attributeDivisors:z,object:U,attributes:{},index:null}}function f(U,N,P,z){const V=r.attributes,Y=N.attributes;let F=0;const K=P.getAttributes();for(const W in K)if(K[W].location>=0){const ue=V[W];let xe=Y[W];if(xe===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(xe=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(xe=U.instanceColor)),ue===void 0||ue.attribute!==xe||xe&&ue.data!==xe.data)return!0;F++}return r.attributesNum!==F||r.index!==z}function g(U,N,P,z){const V={},Y=N.attributes;let F=0;const K=P.getAttributes();for(const W in K)if(K[W].location>=0){let ue=Y[W];ue===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(ue=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(ue=U.instanceColor));const xe={};xe.attribute=ue,ue&&ue.data&&(xe.data=ue.data),V[W]=xe,F++}r.attributes=V,r.attributesNum=F,r.index=z}function S(){const U=r.newAttributes;for(let N=0,P=U.length;N<P;N++)U[N]=0}function _(U){m(U,0)}function m(U,N){const P=r.newAttributes,z=r.enabledAttributes,V=r.attributeDivisors;P[U]=1,z[U]===0&&(i.enableVertexAttribArray(U),z[U]=1),V[U]!==N&&(i.vertexAttribDivisor(U,N),V[U]=N)}function M(){const U=r.newAttributes,N=r.enabledAttributes;for(let P=0,z=N.length;P<z;P++)N[P]!==U[P]&&(i.disableVertexAttribArray(P),N[P]=0)}function A(U,N,P,z,V,Y,F){F===!0?i.vertexAttribIPointer(U,N,P,V,Y):i.vertexAttribPointer(U,N,P,z,V,Y)}function y(U,N,P,z){S();const V=z.attributes,Y=P.getAttributes(),F=N.defaultAttributeValues;for(const K in Y){const W=Y[K];if(W.location>=0){let j=V[K];if(j===void 0&&(K==="instanceMatrix"&&U.instanceMatrix&&(j=U.instanceMatrix),K==="instanceColor"&&U.instanceColor&&(j=U.instanceColor)),j!==void 0){const ue=j.normalized,xe=j.itemSize,He=e.get(j);if(He===void 0)continue;const $=He.buffer,oe=He.type,Me=He.bytesPerElement,Ae=oe===i.INT||oe===i.UNSIGNED_INT||j.gpuType===Eo;if(j.isInterleavedBufferAttribute){const fe=j.data,Ne=fe.isInterleavedBuffer===!0?fe.stride:fe.itemSize,dt=j.offset;if(fe.isInstancedInterleavedBuffer||fe.isInstancedBufferAttribute){for(let Ce=0;Ce<W.locationSize;Ce++)m(W.location+Ce,fe.meshPerAttribute);U.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Ce=0;Ce<W.locationSize;Ce++)_(W.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,$);for(let Ce=0;Ce<W.locationSize;Ce++)A(W.location+Ce,xe/W.locationSize,oe,ue,Ne*Me,(dt+xe/W.locationSize*Ce)*Me,Ae)}else{if(j.isInstancedBufferAttribute){for(let fe=0;fe<W.locationSize;fe++)m(W.location+fe,j.meshPerAttribute);U.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let fe=0;fe<W.locationSize;fe++)_(W.location+fe);i.bindBuffer(i.ARRAY_BUFFER,$);for(let fe=0;fe<W.locationSize;fe++)A(W.location+fe,xe/W.locationSize,oe,ue,xe*Me,xe/W.locationSize*fe*Me,Ae)}}else if(F!==void 0){const ue=F[K];if(ue!==void 0)switch(ue.length){case 2:i.vertexAttrib2fv(W.location,ue);break;case 3:i.vertexAttrib3fv(W.location,ue);break;case 4:i.vertexAttrib4fv(W.location,ue);break;default:i.vertexAttrib1fv(W.location,ue)}}}}M()}function R(){D();for(const U in n){const N=n[U];for(const P in N){const z=N[P];for(const V in z){const Y=z[V];for(const F in Y)h(Y[F].object),delete Y[F];delete z[V]}}delete n[U]}}function E(U){if(n[U.id]===void 0)return;const N=n[U.id];for(const P in N){const z=N[P];for(const V in z){const Y=z[V];for(const F in Y)h(Y[F].object),delete Y[F];delete z[V]}}delete n[U.id]}function p(U){for(const N in n){const P=n[N];for(const z in P){const V=P[z];if(V[U.id]===void 0)continue;const Y=V[U.id];for(const F in Y)h(Y[F].object),delete Y[F];delete V[U.id]}}}function b(U){for(const N in n){const P=n[N],z=U.isInstancedMesh===!0?U.id:0,V=P[z];if(V!==void 0){for(const Y in V){const F=V[Y];for(const K in F)h(F[K].object),delete F[K];delete V[Y]}delete P[z],Object.keys(P).length===0&&delete n[N]}}}function D(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:C,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfObject:b,releaseStatesOfProgram:p,initAttributes:S,enableAttribute:_,disableUnusedAttributes:M}}function $0(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function q0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==Un&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){const b=p===zn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==an&&p!==on&&!b&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(Oe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:S,maxCubemapSize:_,maxAttributes:m,maxVertexUniforms:M,maxVaryings:A,maxFragmentUniforms:y,maxSamples:R,samples:E}}function Y0(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new li,o=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,S=u.clipIntersection,_=u.clipShadows,m=i.get(u);if(!s||g===null||g.length===0||r&&!_)r?h(null):c();else{const M=r?0:n,A=M*4;let y=m.clippingState||null;l.value=y,y=h(g,d,A,f);for(let R=0;R!==A;++R)y[R]=t[R];m.clippingState=y,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){const S=u!==null?u.length:0;let _=null;if(S!==0){if(_=l.value,g!==!0||_===null){const m=f+S*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(_===null||_.length<m)&&(_=new Float32Array(m));for(let A=0,y=f;A!==S;++A,y+=4)a.copy(u[A]).applyMatrix4(M,o),a.normal.toArray(_,y),_[y+3]=a.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,_}}const Yl=256,Q0=3,K0=20,Ah=256,Rh=16,J0=3,j0=new O,em=new Ze;class Ar{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Th(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=j0}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,S=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,S===null&&(e.background=l.getClearColor(em));const _=new Bo(n,s,h);return _.position.copy(o),_.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=g,e.background=S,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Yl,ro(e))}_fromTexture(e,t){e.mapping===ui||e.mapping===wi?this._setSize(e.image.length===0?Yl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=wr(e,!1,!1),n=Math.log2(e)-Q0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=wr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=tm(),this._integrationMaterial=nm());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Rh);for(let a=0;a<=n;a++){const o=Ar.lodToRoughness(a,n);if(a>n-J0)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Ah*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=im());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function tm(){return is("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ah}u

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
	`)}function nm(){return is("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Rh}},`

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
	`)}function im(){return is("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${K0}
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
	`)}function sm(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===dr||f===fr)if(e.has(d)){const g=e.get(d).texture;return o(g,d.mapping)}else{const g=d.image;if(g&&g.height>0){const S=new zo(g.height);return S.fromEquirectangularTexture(i,d),e.set(d,S),d.addEventListener("dispose",c),o(S.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,g=f===dr||f===fr,S=f===ui||f===wi;if(g||S){let _=t.get(d);const m=_!==void 0?_.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Ar(i)),_=g?n.fromEquirectangular(d,_):n.fromCubemap(d,_),_.texture.pmremVersion=d.pmremVersion,t.set(d,_),_.texture;if(_!==void 0)return _.texture;{const M=d.image;return g&&M&&M.height>0||S&&M&&l(M)?(n===null&&(n=new Ar(i)),_=g?n.fromEquirectangular(d):n.fromCubemap(d),_.texture.pmremVersion=d.pmremVersion,t.set(d,_),d.addEventListener("dispose",h),_.texture):null}}}return d}function o(d,f){return f===dr?d.mapping=ui:f===fr&&(d.mapping=wi),d}function l(d){let f=0;const g=6;for(let S=0;S<g;S++)d[S]!==void 0&&f++;return f===g}function c(d){const f=d.target;f.removeEventListener("dispose",c);const g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function rm(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Qn("WebGLRenderer: "+n+" extension not supported."),s}}}function am(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const _ in g.attributes)e.remove(g.attributes[_]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const S=r.get(g);S&&(e.remove(S),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,S){return s[S.id]!==void 0||(S.addEventListener("dispose",o),s[S.id]=new WeakRef(S),a.register(S,S.id,S),t.memory.geometries++),S}function h(g){const S=g.attributes;for(const _ in S)e.update(S[_],i.ARRAY_BUFFER)}function u(g){const S=g.index,_=g.attributes.position;let m=0;if(_===void 0)return;const M=S!==null?S.count:_.count-1,A=_.count>=65535?ph:Io,y=new A(Math.ceil(M/3)*6,1),R=y.array;if(S!==null){const p=S.array;m=S.version;for(let b=0,D=0;b<M;b+=3){const C=p[b+0],U=p[b+1],N=p[b+2];R[D++]=C,R[D++]=U,R[D++]=U,R[D++]=N,R[D++]=N,R[D++]=C}}else{m=_.version;for(let p=0,b=0;p<M;p+=3){const D=p+0,C=p+1,U=p+2;R[b++]=D,R[b++]=C,R[b++]=C,R[b++]=U,R[b++]=U,R[b++]=D}}y.version=m;const E=r.get(g);E&&e.remove(E),r.set(g,y)}function d(g){const S=r.get(g);if(S){const _=g.index;_!==null&&S.version<_.version&&u(g)}else u(g);return r.get(g)}function f(){for(const g in s){const S=s[g].deref();S!==void 0&&l(S)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function om(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),t.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*a,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let S=0;for(let _=0;_<f;_++)S+=d[_];t.update(S,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function lm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:st("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function cm(i,e,t){const n=new WeakMap,s=new vt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let C=function(){b.dispose(),n.delete(o),o.removeEventListener("dispose",C)};var f=C;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,S=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let y=0;g===!0&&(y=1),S===!0&&(y=2),_===!0&&(y=3);let R=o.attributes.position.count*y,E=1;R>e.maxTextureSize&&(E=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const p=new Float32Array(R*E*4*u),b=new uh(p,R,E,u);b.type=on,b.needsUpdate=!0;const D=y*4;for(let U=0;U<u;U++){const N=m[U],P=M[U],z=A[U],V=R*E*4*U;for(let Y=0;Y<N.count;Y++){const F=Y*D;g===!0&&(s.fromBufferAttribute(N,Y),p[V+F+0]=s.x,p[V+F+1]=s.y,p[V+F+2]=s.z,p[V+F+3]=0),S===!0&&(s.fromBufferAttribute(P,Y),p[V+F+4]=s.x,p[V+F+5]=s.y,p[V+F+6]=s.z,p[V+F+7]=0),_===!0&&(s.fromBufferAttribute(z,Y),p[V+F+8]=s.x,p[V+F+9]=s.y,p[V+F+10]=s.z,p[V+F+11]=z.itemSize===4?s.w:1)}}d={count:u,texture:b,size:new Be(R,E)},n.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let _=0;_<c.length;_++)g+=c[_];const S=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",S),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function hm(i,e,t,n,s){let r=new WeakMap;function a(c){const h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const um={[Xc]:"LINEAR_TONE_MAPPING",[Wc]:"REINHARD_TONE_MAPPING",[Zc]:"CINEON_TONE_MAPPING",[$c]:"ACES_FILMIC_TONE_MAPPING",[Yc]:"AGX_TONE_MAPPING",[Qc]:"NEUTRAL_TONE_MAPPING",[qc]:"CUSTOM_TONE_MAPPING"};function dm(i,e,t,n,s,r){const a=new Nn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new nn;h.setAttribute("position",new xt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new xt([0,2,0,0,2,0],2));const u=new Qd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new cn(h,u),f=new yh(-1,1,1,-1,0,1);let g=null,S=null,_=!1,m,M=null,A=[],y=!1,R=performance.now();this.setSize=function(E,p){a.setSize(E,p),o!==null&&o.setSize(E,p),l!==null&&l.setSize(E,p);for(let b=0;b<A.length;b++){const D=A[b];D.setSize&&D.setSize(E,p)}},this.setEffects=function(E){A=E,y=A.length>0&&A[0].isRenderPass===!0;const p=a.width,b=a.height;A.length>0&&o===null&&(o=new Nn(p,b,{type:zn,depthBuffer:!1,stencilBuffer:!1}),l=new Nn(p,b,{type:zn,depthBuffer:!1,stencilBuffer:!1}));const D=s===!0&&A.some(C=>C.needsDepthTexture===!0);D!==(a.depthTexture!==null)&&(D===!0&&c===null&&(c=new ji(p,b),r===!0&&(c.format=qn,c.type=Ji)),a.dispose(),a.depthTexture=D?c:null,a.resolveDepthBuffer=D,a.storeMultisampledDepthBuffer=D);for(let C=0;C<A.length;C++){const U=A[C];U.setSize&&U.setSize(p,b),D&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(E,p){if(_||E.toneMapping===Jn&&A.length===0)return!1;if(M=p,p!==null){const b=p.width,D=p.height;(a.width!==b||a.height!==D)&&this.setSize(b,D)}return y===!1&&E.setRenderTarget(a),m=E.toneMapping,E.toneMapping=Jn,!0},this.hasRenderPass=function(){return y},this.end=function(E){E.toneMapping=m,_=!0;const p=performance.now(),b=(p-R)/1e3;R=p;let D=a,C=o;for(let U=0;U<A.length;U++){const N=A[U];N.enabled!==!1&&(N.render(E,C,D,b),N.needsSwap!==!1&&(D=C,C=C===o?l:o))}if(g!==E.outputColorSpace||S!==E.toneMapping){g=E.outputColorSpace,S=E.toneMapping,u.defines={},Ke.getTransfer(g)===ct&&(u.defines.SRGB_TRANSFER="");const U=um[S];U&&(u.defines[U]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=D.texture,E.setRenderTarget(M),E.render(d,f),M=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}const Ch=new Xt,Lh=new ji(1,1),Ph=new _h(1),Dh=new uh,Ih=new Ed,Uh=new gh,Ql=[],Kl=[],Jl=new Float32Array(16),jl=new Float32Array(9),ec=new Float32Array(4);function ss(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Ql[s];if(r===void 0&&(r=new Float32Array(s),Ql[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ut(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Nt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Pr(i,e){let t=Kl[e];t===void 0&&(t=new Int32Array(e),Kl[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function fm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function pm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2fv(this.addr,e),Nt(t,e)}}function mm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ut(t,e))return;i.uniform3fv(this.addr,e),Nt(t,e)}}function gm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4fv(this.addr,e),Nt(t,e)}}function _m(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,n))return;ec.set(n),i.uniformMatrix2fv(this.addr,!1,ec),Nt(t,n)}}function vm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,n))return;jl.set(n),i.uniformMatrix3fv(this.addr,!1,jl),Nt(t,n)}}function xm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Nt(t,e)}else{if(Ut(t,n))return;Jl.set(n),i.uniformMatrix4fv(this.addr,!1,Jl),Nt(t,n)}}function Mm(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Sm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2iv(this.addr,e),Nt(t,e)}}function bm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;i.uniform3iv(this.addr,e),Nt(t,e)}}function ym(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4iv(this.addr,e),Nt(t,e)}}function Em(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Tm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2uiv(this.addr,e),Nt(t,e)}}function wm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;i.uniform3uiv(this.addr,e),Nt(t,e)}}function Am(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4uiv(this.addr,e),Nt(t,e)}}function Dr(i){return i.version===0&&(i.compareFunction=ah,i.needsUpdate=!0),i}function Rm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Dr(Lh):r=Ch,t.setTexture2D(e||r,s)}function Cm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ih,s)}function Lm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Dr(Ph):r=Uh,t.setTextureCube(e||r,s)}function Pm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Dh,s)}function Dm(i){switch(i){case 5126:return fm;case 35664:return pm;case 35665:return mm;case 35666:return gm;case 35674:return _m;case 35675:return vm;case 35676:return xm;case 5124:case 35670:return Mm;case 35667:case 35671:return Sm;case 35668:case 35672:return bm;case 35669:case 35673:return ym;case 5125:return Em;case 36294:return Tm;case 36295:return wm;case 36296:return Am;case 35678:case 36198:case 36298:case 36306:case 35682:return Rm;case 35679:case 36299:case 36307:return Cm;case 35680:case 36300:case 36308:case 36293:return Lm;case 36289:case 36303:case 36311:case 36292:return Pm}}function Im(i,e){i.uniform1fv(this.addr,e)}function Um(i,e){const t=ss(e,this.size,2);i.uniform2fv(this.addr,t)}function Nm(i,e){const t=ss(e,this.size,3);i.uniform3fv(this.addr,t)}function Fm(i,e){const t=ss(e,this.size,4);i.uniform4fv(this.addr,t)}function Om(i,e){const t=ss(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Hm(i,e){const t=ss(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Bm(i,e){const t=ss(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function zm(i,e){i.uniform1iv(this.addr,e)}function km(i,e){i.uniform2iv(this.addr,e)}function Vm(i,e){i.uniform3iv(this.addr,e)}function Gm(i,e){i.uniform4iv(this.addr,e)}function Xm(i,e){i.uniform1uiv(this.addr,e)}function Wm(i,e){i.uniform2uiv(this.addr,e)}function Zm(i,e){i.uniform3uiv(this.addr,e)}function $m(i,e){i.uniform4uiv(this.addr,e)}function qm(i,e,t){const n=this.cache,s=e.length,r=Pr(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Nt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Dr(Lh):a=Ch;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Ym(i,e,t){const n=this.cache,s=e.length,r=Pr(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Nt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Ih,r[a])}function Qm(i,e,t){const n=this.cache,s=e.length,r=Pr(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Nt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Dr(Ph):a=Uh;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Km(i,e,t){const n=this.cache,s=e.length,r=Pr(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Nt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Dh,r[a])}function Jm(i){switch(i){case 5126:return Im;case 35664:return Um;case 35665:return Nm;case 35666:return Fm;case 35674:return Om;case 35675:return Hm;case 35676:return Bm;case 5124:case 35670:return zm;case 35667:case 35671:return km;case 35668:case 35672:return Vm;case 35669:case 35673:return Gm;case 5125:return Xm;case 36294:return Wm;case 36295:return Zm;case 36296:return $m;case 35678:case 36198:case 36298:case 36306:case 35682:return qm;case 35679:case 36299:case 36307:return Ym;case 35680:case 36300:case 36308:case 36293:return Qm;case 36289:case 36303:case 36311:case 36292:return Km}}class jm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Dm(t.type)}}class e1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Jm(t.type)}}class t1{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const pa=/(\w+)(\])?(\[|\.)?/g;function tc(i,e){i.seq.push(e),i.map[e.id]=e}function n1(i,e,t){const n=i.name,s=n.length;for(pa.lastIndex=0;;){const r=pa.exec(n),a=pa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){tc(t,c===void 0?new jm(o,i,e):new e1(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new t1(o),tc(t,u)),t=u}}}class vr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);n1(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function nc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const i1=37297;let s1=0;function r1(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const ic=new Fe;function a1(i){Ke._getMatrix(ic,Ke.workingColorSpace,i);const e=`mat3( ${ic.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case yr:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function sc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+r1(i.getShaderSource(e),o)}else return r}function o1(i,e){const t=a1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const l1={[Xc]:"Linear",[Wc]:"Reinhard",[Zc]:"Cineon",[$c]:"ACESFilmic",[Yc]:"AgX",[Qc]:"Neutral",[qc]:"Custom"};function c1(i,e){const t=l1[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const sr=new O;function h1(){Ke.getLuminanceCoefficients(sr);const i=sr.x.toFixed(4),e=sr.y.toFixed(4),t=sr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function u1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(gs).join(`
`)}function d1(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function f1(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function gs(i){return i!==""}function rc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function ac(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const p1=/^[ \t]*#include +<([\w\d./]+)>/gm;function co(i){return i.replace(p1,m1)}function m1(i,e){const t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return co(t)}const g1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function oc(i){return i.replace(g1,_1)}function _1(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function lc(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const v1={[ur]:"SHADOWMAP_TYPE_PCF",[ms]:"SHADOWMAP_TYPE_VSM"};function x1(i){return v1[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const M1={[wi]:"ENVMAP_MODE_REFRACTION"};function S1(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":M1[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const b1={[yo]:"ENVMAP_BLENDING_MULTIPLY",[id]:"ENVMAP_BLENDING_MIX",[sd]:"ENVMAP_BLENDING_ADD"};function y1(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":b1[i.combine]||"ENVMAP_BLENDING_NONE"}function E1(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=x1(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=S1(t),u=y1(t),d=u1(t),f=d1(r),g=s.createProgram();let S,_,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(gs).join(`
`),S.length>0&&(S+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(gs).join(`
`),_.length>0&&(_+=`
`)):(S=[lc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gs).join(`
`),_=[lc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Jn?"#define TONE_MAPPING":"",t.toneMapping!==Jn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Jn?c1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,o1("linearToOutputTexel",t.outputColorSpace),h1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(gs).join(`
`)),a=co(a),a=rc(a,t),a=ac(a,t),o=co(o),o=rc(o,t),o=ac(o,t),a=oc(a),o=oc(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,S=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,_=["#define varying in",t.glslVersion===_l?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_l?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);const M=m+S+a,A=m+_+o,y=nc(s,s.VERTEX_SHADER,M),R=nc(s,s.FRAGMENT_SHADER,A);s.attachShader(g,y),s.attachShader(g,R),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function E(C){if(i.debug.checkShaderErrors){const U=s.getProgramInfoLog(g)||"",N=s.getShaderInfoLog(y)||"",P=s.getShaderInfoLog(R)||"",z=U.trim(),V=N.trim(),Y=P.trim();let F=!0,K=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(F=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,y,R);else{const W=sc(s,y,"vertex"),j=sc(s,R,"fragment");st("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+z+`
`+W+`
`+j)}else z!==""?Oe("WebGLProgram: Program Info Log:",z):(V===""||Y==="")&&(K=!1);K&&(C.diagnostics={runnable:F,programLog:z,vertexShader:{log:V,prefix:S},fragmentShader:{log:Y,prefix:_}})}s.deleteShader(y),s.deleteShader(R),p=new vr(s,g),b=f1(s,g)}let p;this.getUniforms=function(){return p===void 0&&E(this),p};let b;this.getAttributes=function(){return b===void 0&&E(this),b};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(g,i1)),D},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=s1++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=R,this}let T1=0;class w1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new A1(e),t.set(e,n)),n}}class A1{constructor(e){this.id=T1++,this.code=e,this.usedTimes=0}}function R1(i){return i===Ai||i===Sr||i===br}function C1(i,e,t,n,s,r){const a=new dh,o=new w1,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(p){return l.add(p),p===0?"uv":`uv${p}`}function g(p,b,D,C,U,N){const P=C.fog,z=U.geometry,V=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?C.environment:null,Y=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,F=e.get(p.envMap||V,Y),K=d[p.type];let W=n.precision;p.precision!==null&&(W=n.getMaxPrecision(p.precision),W!==p.precision&&Oe("WebGLProgram.getParameters:",p.precision,"not supported, using",W,"instead."));const j=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ue=j!==void 0?j.length:0;let xe=0;z.morphAttributes.position!==void 0&&(xe=1),z.morphAttributes.normal!==void 0&&(xe=2),z.morphAttributes.color!==void 0&&(xe=3);let He,$,oe,Me;if(K){const ge=Pn[K];He=ge.vertexShader,$=ge.fragmentShader}else{He=p.vertexShader,$=p.fragmentShader;const ge=o.getVertexShaderStage(p),Ve=o.getFragmentShaderStage(p);o.update(p,ge,Ve),oe=ge.id,Me=Ve.id}const Ae=i.getRenderTarget(),fe=i.state.buffers.depth.getReversed(),Ne=U.isInstancedMesh===!0,dt=U.isBatchedMesh===!0,Ce=!!p.map,tt=!!p.matcap,at=!!F,ke=at&&F.isPMREMTexture===!0,At=!!p.aoMap,gt=!!p.lightMap,jt=!!p.bumpMap&&p.wireframe===!1,ot=!!p.normalMap,en=!!p.displacementMap,Rt=!!p.emissiveMap,Ot=!!p.metalnessMap,Dt=!!p.roughnessMap,Wt=p.anisotropy>0,T=p.clearcoat>0,pe=p.diffuseRoughness>0,Se=p.dispersion>0,Le=p.retroreflectivity>0,ie=p.iridescence>0,lt=p.sheen>0,Pe=p.transmission>0,Ie=Wt&&!!p.anisotropyMap,w=T&&!!p.clearcoatMap,v=T&&!!p.clearcoatNormalMap,H=T&&!!p.clearcoatRoughnessMap,ee=pe&&!!p.diffuseRoughnessMap,J=ie&&!!p.iridescenceMap,re=ie&&!!p.iridescenceThicknessMap,le=lt&&!!p.sheenColorMap,q=lt&&!!p.sheenRoughnessMap,Q=!!p.specularMap,ae=!!p.specularColorMap,be=!!p.specularIntensityMap,L=Pe&&!!p.transmissionMap,Z=Pe&&!!p.thicknessMap,te=!!p.gradientMap,se=!!p.alphaMap,de=p.alphaTest>0,me=!!p.alphaHash,De=!!p.extensions;let ne=Jn;p.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(ne=i.toneMapping);const ze=ke?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,we={shaderID:K,shaderType:p.type,shaderName:p.name,vertexShader:He,fragmentShader:$,defines:p.defines,customVertexShaderID:oe,customFragmentShaderID:Me,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:W,batching:dt,batchingColor:dt&&U._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&U.instanceColor!==null,instancingMorph:Ne&&U.morphTexture!==null,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:Ke.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Ce,matcap:tt,envMap:at,envMapMode:at&&F.mapping,envMapPMREM:ke,envMapMaxLod:ke?ze.length-1:null,envMapSize:ke?ze[0].width:null,aoMap:At,lightMap:gt,bumpMap:jt,normalMap:ot,displacementMap:en,emissiveMap:Rt,normalMapObjectSpace:ot&&p.normalMapType===od,normalMapTangentSpace:ot&&p.normalMapType===io,packedNormalMap:ot&&p.normalMapType===io&&R1(p.normalMap.format),metalnessMap:Ot,roughnessMap:Dt,anisotropy:Wt,anisotropyMap:Ie,clearcoat:T,clearcoatMap:w,clearcoatNormalMap:v,clearcoatRoughnessMap:H,diffuseRoughness:pe,diffuseRoughnessMap:ee,dispersion:Se,retroreflection:Le,iridescence:ie,iridescenceMap:J,iridescenceThicknessMap:re,sheen:lt,sheenColorMap:le,sheenRoughnessMap:q,specularMap:Q,specularColorMap:ae,specularIntensityMap:be,transmission:Pe,transmissionMap:L,thicknessMap:Z,gradientMap:te,opaque:p.transparent===!1&&p.blending===yi&&p.alphaToCoverage===!1,alphaMap:se,alphaTest:de,alphaHash:me,combine:p.combine,mapUv:Ce&&f(p.map.channel),aoMapUv:At&&f(p.aoMap.channel),lightMapUv:gt&&f(p.lightMap.channel),bumpMapUv:jt&&f(p.bumpMap.channel),normalMapUv:ot&&f(p.normalMap.channel),displacementMapUv:en&&f(p.displacementMap.channel),emissiveMapUv:Rt&&f(p.emissiveMap.channel),metalnessMapUv:Ot&&f(p.metalnessMap.channel),roughnessMapUv:Dt&&f(p.roughnessMap.channel),anisotropyMapUv:Ie&&f(p.anisotropyMap.channel),clearcoatMapUv:w&&f(p.clearcoatMap.channel),clearcoatNormalMapUv:v&&f(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&f(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&f(p.diffuseRoughnessMap.channel),iridescenceMapUv:J&&f(p.iridescenceMap.channel),iridescenceThicknessMapUv:re&&f(p.iridescenceThicknessMap.channel),sheenColorMapUv:le&&f(p.sheenColorMap.channel),sheenRoughnessMapUv:q&&f(p.sheenRoughnessMap.channel),specularMapUv:Q&&f(p.specularMap.channel),specularColorMapUv:ae&&f(p.specularColorMap.channel),specularIntensityMapUv:be&&f(p.specularIntensityMap.channel),transmissionMapUv:L&&f(p.transmissionMap.channel),thicknessMapUv:Z&&f(p.thicknessMap.channel),alphaMapUv:se&&f(p.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(ot||Wt),vertexNormals:!!z.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!z.attributes.uv&&(Ce||se),fog:!!P,useFog:p.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||z.attributes.normal===void 0&&ot===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:fe,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:xe,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(ge=>ge.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:Ce&&p.map.isVideoTexture===!0&&Ke.getTransfer(p.map.colorSpace)===ct,decodeVideoTextureEmissive:Rt&&p.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(p.emissiveMap.colorSpace)===ct,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===$n,flipSided:p.side===Kt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:De&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(De&&p.extensions.multiDraw===!0||dt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return we.vertexUv1s=l.has(1),we.vertexUv2s=l.has(2),we.vertexUv3s=l.has(3),l.clear(),we}function S(p){const b=[];if(p.shaderID?b.push(p.shaderID):(b.push(p.customVertexShaderID),b.push(p.customFragmentShaderID)),p.defines!==void 0)for(const D in p.defines)b.push(D),b.push(p.defines[D]);return p.isRawShaderMaterial===!1&&(_(b,p),m(b,p)),b.push(p.customProgramCacheKey),b.join()}function _(p,b){p.push(b.precision),p.push(b.outputColorSpace),p.push(b.envMapMode),p.push(b.envMapPMREM),p.push(b.envMapMaxLod),p.push(b.envMapSize),p.push(b.mapUv),p.push(b.alphaMapUv),p.push(b.lightMapUv),p.push(b.aoMapUv),p.push(b.bumpMapUv),p.push(b.normalMapUv),p.push(b.displacementMapUv),p.push(b.emissiveMapUv),p.push(b.metalnessMapUv),p.push(b.roughnessMapUv),p.push(b.anisotropyMapUv),p.push(b.clearcoatMapUv),p.push(b.clearcoatNormalMapUv),p.push(b.clearcoatRoughnessMapUv),p.push(b.diffuseRoughnessMapUv),p.push(b.iridescenceMapUv),p.push(b.iridescenceThicknessMapUv),p.push(b.sheenColorMapUv),p.push(b.sheenRoughnessMapUv),p.push(b.specularMapUv),p.push(b.specularColorMapUv),p.push(b.specularIntensityMapUv),p.push(b.transmissionMapUv),p.push(b.thicknessMapUv),p.push(b.combine),p.push(b.fogExp2),p.push(b.sizeAttenuation),p.push(b.morphTargetsCount),p.push(b.numSunLights),p.push(b.numDirLights),p.push(b.numPointLights),p.push(b.numSpotLights),p.push(b.numSpotLightMaps),p.push(b.numHemiLights),p.push(b.numRectAreaLights),p.push(b.numSunLightShadows),p.push(b.numDirLightShadows),p.push(b.numPointLightShadows),p.push(b.numSpotLightShadows),p.push(b.numSpotLightShadowsWithMaps),p.push(b.numLightProbeGrids),p.push(b.shadowMapType),p.push(b.toneMapping),p.push(b.numClippingPlanes),p.push(b.numClipIntersection),p.push(b.depthPacking)}function m(p,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function M(p){const b=d[p.type];let D;if(b){const C=Pn[b];D=$d.clone(C.uniforms)}else D=p.uniforms;return D}function A(p,b){let D=h.get(b);return D!==void 0?++D.usedTimes:(D=new E1(i,b,p,s),c.push(D),h.set(b,D)),D}function y(p){if(--p.usedTimes===0){const b=c.indexOf(p);c[b]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function R(p){o.remove(p)}function E(){o.dispose()}return{getParameters:g,getProgramCacheKey:S,getUniforms:M,acquireProgram:A,releaseProgram:y,releaseShaderCache:R,programs:c,dispose:E}}function L1(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function P1(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function cc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function hc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,S,_,m){let M=i[e];return M===void 0?(M={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:S,renderOrder:d.renderOrder,z:_,group:m},i[e]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=g,M.materialVariant=a(d),M.groupOrder=S,M.renderOrder=d.renderOrder,M.z=_,M.group=m),e++,M}function l(d,f,g,S,_,m,M){M.reversedDepth===!0&&(_=-_);const A=o(d,f,g,S,_,m);g.transmission>0?n.push(A):g.transparent===!0?s.push(A):t.push(A)}function c(d,f,g,S,_,m){const M=o(d,f,g,S,_,m);g.transmission>0?n.unshift(M):g.transparent===!0?s.unshift(M):t.unshift(M)}function h(d,f){t.length>1&&t.sort(d||P1),n.length>1&&n.sort(f||cc),s.length>1&&s.sort(f||cc)}function u(){for(let d=e,f=i.length;d<f;d++){const g=i[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function D1(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new hc,i.set(n,[a])):s>=r.length?(a=new hc,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function I1(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Ze};break;case"SpotLight":t={position:new O,direction:new O,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function U1(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let N1=0;function F1(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function O1(i){const e=new I1,t=U1(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new O,r=new ht,a=new ht;function o(c){let h=0,u=0,d=0,f=0,g=0,S=0,_=0,m=0,M=0,A=0,y=0,R=0,E=0,p=0,b=0,D=0;c.sort(F1);for(let U=0,N=c.length;U<N;U++){const P=c[U],z=P.color,V=P.intensity,Y=P.distance;let F=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Ai?F=P.shadow.map.texture:F=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=z.r*V,u+=z.g*V,d+=z.b*V;else if(P.isSunLight){const K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[g]=j,n.sunShadowMap[g]=F;const ue=W.getViewportCount();for(let xe=0;xe<ue;xe++)n.sunShadowMatrix[S+xe]=W.getMatrix(xe),n.sunShadowCascade[S+xe]=W._cascadeData[xe];S+=ue,g++}n.sun[f]=K,f++}else if(P.isDirectionalLight){const K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,n.directionalShadow[_]=j,n.directionalShadowMap[_]=F,n.directionalShadowMatrix[_]=P.shadow.matrix,R++}n.directional[_]=K,_++}else if(P.isSpotLight){const K=e.get(P);K.position.setFromMatrixPosition(P.matrixWorld),K.color.copy(z).multiplyScalar(V),K.distance=Y,K.coneCos=Math.cos(P.angle),K.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),K.decay=P.decay,n.spot[M]=K;const W=P.shadow;if(P.map&&(n.spotLightMap[b]=P.map,b++,W.updateMatrices(P),P.castShadow&&D++),n.spotLightMatrix[M]=W.matrix,P.castShadow){const j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,n.spotShadow[M]=j,n.spotShadowMap[M]=F,p++}M++}else if(P.isRectAreaLight){const K=e.get(P);K.color.copy(z).multiplyScalar(V),K.halfWidth.set(P.width*.5,0,0),K.halfHeight.set(0,P.height*.5,0),n.rectArea[A]=K,A++}else if(P.isPointLight){const K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),K.distance=P.distance,K.decay=P.decay,P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,j.shadowCameraNear=W.camera.near,j.shadowCameraFar=W.camera.far,n.pointShadow[m]=j,n.pointShadowMap[m]=F,n.pointShadowMatrix[m]=P.shadow.matrix,E++}n.point[m]=K,m++}else if(P.isHemisphereLight){const K=e.get(P);K.skyColor.copy(P.color).multiplyScalar(V),K.groundColor.copy(P.groundColor).multiplyScalar(V),n.hemi[y]=K,y++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.sunLength!==f||C.directionalLength!==_||C.pointLength!==m||C.spotLength!==M||C.rectAreaLength!==A||C.hemiLength!==y||C.numSunShadows!==g||C.numDirectionalShadows!==R||C.numPointShadows!==E||C.numSpotShadows!==p||C.numSpotMaps!==b)&&(n.sun.length=f,n.directional.length=_,n.spot.length=M,n.rectArea.length=A,n.point.length=m,n.hemi.length=y,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+b-D,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=D,C.sunLength=f,C.directionalLength=_,C.pointLength=m,C.spotLength=M,C.rectAreaLength=A,C.hemiLength=y,C.numSunShadows=g,C.numDirectionalShadows=R,C.numPointShadows=E,C.numSpotShadows=p,C.numSpotMaps=b,n.version=N1++)}function l(c,h){let u=0,d=0,f=0,g=0,S=0,_=0;const m=h.matrixWorldInverse;for(let M=0,A=c.length;M<A;M++){const y=c[M];if(y.isSunLight){const R=n.sun[u];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(m),u++}else if(y.isDirectionalLight){const R=n.directional[d];R.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),d++}else if(y.isSpotLight){const R=n.spot[g];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(m),R.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),g++}else if(y.isRectAreaLight){const R=n.rectArea[S];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),R.halfWidth.set(y.width*.5,0,0),R.halfHeight.set(0,y.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),S++}else if(y.isPointLight){const R=n.point[f];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(m),f++}else if(y.isHemisphereLight){const R=n.hemi[_];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:n}}function uc(i){const e=new O1(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){n.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function H1(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new uc(i),e.set(s,[o])):r>=a.length?(o=new uc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const B1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,z1=`uniform sampler2D shadow_pass;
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
}`,k1=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],V1=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],dc=new ht,ps=new O,ma=new O;function G1(i,e,t){let n=new Es;const s=new Be,r=new Be,a=new vt,o=new Kd,l=new Jd,c={},h=t.maxTextureSize,u={[Ti]:Kt,[Kt]:Ti,[$n]:$n},d=new Tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:B1,fragmentShader:z1}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new nn;g.setAttribute("position",new Fn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new cn(g,d),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ur;let m=this.type;this.render=function(E,p,b){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||E.length===0)return;this.type===Hu&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ur);const D=i.getRenderTarget(),C=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),N=i.state;N.setBlending($i),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const P=m!==this.type;P&&p.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(V=>V.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,V=E.length;z<V;z++){const Y=E[z],F=Y.shadow;if(F===void 0){Oe("WebGLShadowMap:",Y,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);const K=F.getFrameExtents();s.multiply(K),r.copy(F.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,F.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,F.mapSize.y=r.y));const W=i.state.buffers.depth.getReversed();if(F.camera._reversedDepth=W,F.map===null||P===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===ms){if(Y.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Nn(s.x,s.y,{format:Ai,type:zn,minFilter:Gt,magFilter:Gt,generateMipmaps:!1}),F.map.texture.name=Y.name+".shadowMap",F.map.depthTexture=new ji(s.x,s.y,on),F.map.depthTexture.name=Y.name+".shadowMapDepth",F.map.depthTexture.format=ei,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=yt,F.map.depthTexture.magFilter=yt}else Y.isPointLight?(F.map=new zo(s.x),F.map.depthTexture=new _h(s.x,Bn)):(F.map=new Nn(s.x,s.y),F.map.depthTexture=new ji(s.x,s.y,Bn)),F.map.depthTexture.name=Y.name+".shadowMap",F.map.depthTexture.format=ei,this.type===ur?(F.map.depthTexture.compareFunction=W?rh:sh,F.map.depthTexture.minFilter=Gt,F.map.depthTexture.magFilter=Gt):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=yt,F.map.depthTexture.magFilter=yt);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);const j=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();Y.isPointLight!==!0&&F.updateMatrices(Y,b);const ue=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:b.layers;for(let xe=0;xe<j;xe++){const He=F.getCamera(xe);if(Y.isPointLight){const $=F.camera,oe=F.matrix,Me=Y.distance||$.far;Me!==$.far&&($.far=Me,$.updateProjectionMatrix()),ps.setFromMatrixPosition(Y.matrixWorld),$.position.copy(ps),ma.copy($.position),ma.add(k1[xe]),$.up.copy(V1[xe]),$.lookAt(ma),$.updateMatrixWorld(),oe.makeTranslation(-ps.x,-ps.y,-ps.z),dc.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),F._frustum.setFromProjectionMatrix(dc,$.coordinateSystem,$.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)i.setRenderTarget(F.map,xe),i.clear();else{xe===0&&(i.setRenderTarget(F.map),i.clear());const $=F.getViewport(xe);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),N.viewport(a)}n=F.getFrustum(xe),y(p,b,He,Y,ue,this.type)}F.isPointLightShadow!==!0&&this.type===ms&&M(F,b),F.needsUpdate=!1}m=this.type,_.needsUpdate=!1,i.setRenderTarget(D,C,U)};function M(E,p){const b=e.update(S);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new Nn(s.x,s.y,{format:Ai,type:zn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),d.uniforms.shadow_pass.value=E.map.depthTexture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(p,null,b,d,S,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(p,null,b,f,S,null)}function A(E,p,b,D){let C=null;const U=b.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(U!==void 0)C=U;else if(C=b.isPointLight===!0?l:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){const N=C.uuid,P=p.uuid;let z=c[N];z===void 0&&(z={},c[N]=z);let V=z[P];V===void 0&&(V=C.clone(),z[P]=V,p.addEventListener("dispose",R)),C=V}if(C.visible=p.visible,C.wireframe=p.wireframe,D===ms?C.side=p.shadowSide!==null?p.shadowSide:p.side:C.side=p.shadowSide!==null?p.shadowSide:u[p.side],C.alphaMap=p.alphaMap,C.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,C.map=p.map,C.clipShadows=p.clipShadows,C.clippingPlanes=p.clippingPlanes,C.clipIntersection=p.clipIntersection,C.displacementMap=p.displacementMap,C.displacementScale=p.displacementScale,C.displacementBias=p.displacementBias,C.wireframeLinewidth=p.wireframeLinewidth,C.linewidth=p.linewidth,b.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const N=i.properties.get(C);N.light=b}return C}function y(E,p,b,D,C,U){if(E.visible===!1)return;if(E.layers.test(C)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&U===ms)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,E.matrixWorld);const z=e.update(E),V=E.material;if(Array.isArray(V)){const Y=z.groups;for(let F=0,K=Y.length;F<K;F++){const W=Y[F],j=V[W.materialIndex];if(j&&j.visible){const ue=A(E,j,D,U);E.onBeforeShadow(i,E,p,b,z,ue,W),i.renderBufferDirect(b,null,z,ue,E,W),E.onAfterShadow(i,E,p,b,z,ue,W)}}}else if(V.visible){const Y=A(E,V,D,U);E.onBeforeShadow(i,E,p,b,z,Y,null),i.renderBufferDirect(b,null,z,Y,E,null),E.onAfterShadow(i,E,p,b,z,Y,null)}}const P=E.children;for(let z=0,V=P.length;z<V;z++)y(P[z],p,b,D,C,U)}function R(E){E.target.removeEventListener("dispose",R);for(const b in c){const D=c[b],C=E.target.uuid;C in D&&(D[C].dispose(),delete D[C])}}}function X1(i,e){function t(){let L=!1;const Z=new vt;let te=null;const se=new vt(0,0,0,0);return{setMask:function(de){te!==de&&!L&&(i.colorMask(de,de,de,de),te=de)},setLocked:function(de){L=de},setClear:function(de,me,De,ne,ze){ze===!0&&(de*=ne,me*=ne,De*=ne),Z.set(de,me,De,ne),se.equals(Z)===!1&&(i.clearColor(de,me,De,ne),se.copy(Z))},reset:function(){L=!1,te=null,se.set(-1,0,0,0)}}}function n(){let L=!1,Z=!1,te=null,se=null,de=null;return{setReversed:function(me){if(Z!==me){const De=e.get("EXT_clip_control");me?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),Z=me;const ne=de;de=null,this.setClear(ne)}},getReversed:function(){return Z},setTest:function(me){me?fe(i.DEPTH_TEST):Ne(i.DEPTH_TEST)},setMask:function(me){te!==me&&!L&&(i.depthMask(me),te=me)},setFunc:function(me){if(Z&&(me=_d[me]),se!==me){switch(me){case xa:i.depthFunc(i.NEVER);break;case Ma:i.depthFunc(i.ALWAYS);break;case Sa:i.depthFunc(i.LESS);break;case Ms:i.depthFunc(i.LEQUAL);break;case ba:i.depthFunc(i.EQUAL);break;case ya:i.depthFunc(i.GEQUAL);break;case Ea:i.depthFunc(i.GREATER);break;case Ta:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}se=me}},setLocked:function(me){L=me},setClear:function(me){de!==me&&(de=me,Z&&(me=1-me),i.clearDepth(me))},reset:function(){L=!1,te=null,se=null,de=null,Z=!1}}}function s(){let L=!1,Z=null,te=null,se=null,de=null,me=null,De=null,ne=null,ze=null;return{setTest:function(we){L||(we?fe(i.STENCIL_TEST):Ne(i.STENCIL_TEST))},setMask:function(we){Z!==we&&!L&&(i.stencilMask(we),Z=we)},setFunc:function(we,ge,Ve){(te!==we||se!==ge||de!==Ve)&&(i.stencilFunc(we,ge,Ve),te=we,se=ge,de=Ve)},setOp:function(we,ge,Ve){(me!==we||De!==ge||ne!==Ve)&&(i.stencilOp(we,ge,Ve),me=we,De=ge,ne=Ve)},setLocked:function(we){L=we},setClear:function(we){ze!==we&&(i.clearStencil(we),ze=we)},reset:function(){L=!1,Z=null,te=null,se=null,de=null,me=null,De=null,ne=null,ze=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,g=[],S=null,_=!1,m=null,M=null,A=null,y=null,R=null,E=null,p=null,b=new Ze(0,0,0),D=0,C=!1,U=null,N=null,P=null,z=null,V=null;const Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,K=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),F=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),F=K>=2);let j=null,ue={};const xe=i.getParameter(i.SCISSOR_BOX),He=i.getParameter(i.VIEWPORT),$=new vt().fromArray(xe),oe=new vt().fromArray(He);function Me(L,Z,te,se){const de=new Uint8Array(4),me=i.createTexture();i.bindTexture(L,me),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let De=0;De<te;De++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(Z,0,i.RGBA,1,1,se,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D(Z+De,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return me}const Ae={};Ae[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),fe(i.DEPTH_TEST),a.setFunc(Ms),ot(!1),en(fl),fe(i.CULL_FACE),gt($i);function fe(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function Ne(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function dt(L,Z){return L===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===Z&&d[i.READ_FRAMEBUFFER]===Z?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Z),d[i.DRAW_FRAMEBUFFER]=Z,d[i.READ_FRAMEBUFFER]=Z,!0):d[L]===Z?!1:(i.bindFramebuffer(L,Z),d[L]=Z,!0)}function Ce(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),d[L]||null}function tt(L,Z){let te=g,se=!1;if(L){te=f.get(Z),te===void 0&&(te=[],f.set(Z,te));const de=L.textures;if(te.length!==de.length||te[0]!==i.COLOR_ATTACHMENT0){for(let me=0,De=de.length;me<De;me++)te[me]=i.COLOR_ATTACHMENT0+me;te.length=de.length,se=!0}}else te[0]!==i.BACK&&(te[0]=i.BACK,se=!0);se&&i.drawBuffers(te)}function at(L){return S!==L?(i.useProgram(L),S=L,!0):!1}const ke={[Zi]:i.FUNC_ADD,[zu]:i.FUNC_SUBTRACT,[ku]:i.FUNC_REVERSE_SUBTRACT};ke[Vu]=i.MIN,ke[Gu]=i.MAX;const At={[Xu]:i.ZERO,[Wu]:i.ONE,[Zu]:i.SRC_COLOR,[Vc]:i.SRC_ALPHA,[Ju]:i.SRC_ALPHA_SATURATE,[Qu]:i.DST_COLOR,[qu]:i.DST_ALPHA,[$u]:i.ONE_MINUS_SRC_COLOR,[Gc]:i.ONE_MINUS_SRC_ALPHA,[Ku]:i.ONE_MINUS_DST_COLOR,[Yu]:i.ONE_MINUS_DST_ALPHA,[ju]:i.CONSTANT_COLOR,[ed]:i.ONE_MINUS_CONSTANT_COLOR,[td]:i.CONSTANT_ALPHA,[nd]:i.ONE_MINUS_CONSTANT_ALPHA};function gt(L,Z,te,se,de,me,De,ne,ze,we){if(L===$i){_===!0&&(Ne(i.BLEND),_=!1);return}if(_===!1&&(fe(i.BLEND),_=!0),L!==Bu){if(L!==m||we!==C){if((M!==Zi||R!==Zi)&&(i.blendEquation(i.FUNC_ADD),M=Zi,R=Zi),we)switch(L){case yi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xs:i.blendFunc(i.ONE,i.ONE);break;case pl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ml:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:st("WebGLState: Invalid blending: ",L);break}else switch(L){case yi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case pl:st("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ml:st("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:st("WebGLState: Invalid blending: ",L);break}A=null,y=null,E=null,p=null,b.set(0,0,0),D=0,m=L,C=we}return}de=de||Z,me=me||te,De=De||se,(Z!==M||de!==R)&&(i.blendEquationSeparate(ke[Z],ke[de]),M=Z,R=de),(te!==A||se!==y||me!==E||De!==p)&&(i.blendFuncSeparate(At[te],At[se],At[me],At[De]),A=te,y=se,E=me,p=De),(ne.equals(b)===!1||ze!==D)&&(i.blendColor(ne.r,ne.g,ne.b,ze),b.copy(ne),D=ze),m=L,C=!1}function jt(L,Z){L.side===$n?Ne(i.CULL_FACE):fe(i.CULL_FACE);let te=L.side===Kt;Z&&(te=!te),ot(te),L.blending===yi&&L.transparent===!1?gt($i):gt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);const se=L.stencilWrite;o.setTest(se),se&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Ot(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):Ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function ot(L){U!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),U=L)}function en(L){L!==Fu?(fe(i.CULL_FACE),L!==N&&(L===fl?i.cullFace(i.BACK):L===Ou?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ne(i.CULL_FACE),N=L}function Rt(L){L!==P&&(F&&i.lineWidth(L),P=L)}function Ot(L,Z,te){L?(fe(i.POLYGON_OFFSET_FILL),(z!==Z||V!==te)&&(z=Z,V=te,a.getReversed()&&(Z=-Z,te=-te),i.polygonOffset(Z,te))):Ne(i.POLYGON_OFFSET_FILL)}function Dt(L){L?fe(i.SCISSOR_TEST):Ne(i.SCISSOR_TEST)}function Wt(L){L===void 0&&(L=i.TEXTURE0+Y-1),j!==L&&(i.activeTexture(L),j=L)}function T(L,Z,te){te===void 0&&(j===null?te=i.TEXTURE0+Y-1:te=j);let se=ue[te];se===void 0&&(se={type:void 0,texture:void 0},ue[te]=se),(se.type!==L||se.texture!==Z)&&(j!==te&&(i.activeTexture(te),j=te),i.bindTexture(L,Z||Ae[L]),se.type=L,se.texture=Z)}function pe(){const L=ue[j];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Se(){try{i.compressedTexImage2D(...arguments)}catch(L){st("WebGLState:",L)}}function Le(){try{i.compressedTexImage3D(...arguments)}catch(L){st("WebGLState:",L)}}function ie(){try{i.texSubImage2D(...arguments)}catch(L){st("WebGLState:",L)}}function lt(){try{i.texSubImage3D(...arguments)}catch(L){st("WebGLState:",L)}}function Pe(){try{i.compressedTexSubImage2D(...arguments)}catch(L){st("WebGLState:",L)}}function Ie(){try{i.compressedTexSubImage3D(...arguments)}catch(L){st("WebGLState:",L)}}function w(){try{i.texStorage2D(...arguments)}catch(L){st("WebGLState:",L)}}function v(){try{i.texStorage3D(...arguments)}catch(L){st("WebGLState:",L)}}function H(){try{i.texImage2D(...arguments)}catch(L){st("WebGLState:",L)}}function ee(){try{i.texImage3D(...arguments)}catch(L){st("WebGLState:",L)}}function J(L){return u[L]!==void 0?u[L]:i.getParameter(L)}function re(L,Z){u[L]!==Z&&(i.pixelStorei(L,Z),u[L]=Z)}function le(L){$.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),$.copy(L))}function q(L){oe.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),oe.copy(L))}function Q(L,Z){let te=c.get(Z);te===void 0&&(te=new WeakMap,c.set(Z,te));let se=te.get(L);se===void 0&&(se=i.getUniformBlockIndex(Z,L.name),i.uniformBlockBinding(Z,se,se),te.set(L,se))}function ae(L,Z,te){const de=c.get(Z).get(L);l[de]!==te&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,te),l[de]=te)}function be(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,ue={},d={},l={},f=new WeakMap,g=[],S=null,_=!1,m=null,M=null,A=null,y=null,R=null,E=null,p=null,b=new Ze(0,0,0),D=0,C=!1,U=null,N=null,P=null,z=null,V=null,$.set(0,0,i.canvas.width,i.canvas.height),oe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:fe,disable:Ne,bindFramebuffer:dt,getBoundFramebuffer:Ce,drawBuffers:tt,useProgram:at,setBlending:gt,setMaterial:jt,setFlipSided:ot,setCullFace:en,setLineWidth:Rt,setPolygonOffset:Ot,setScissorTest:Dt,activeTexture:Wt,bindTexture:T,unbindTexture:pe,compressedTexImage2D:Se,compressedTexImage3D:Le,texImage2D:H,texImage3D:ee,pixelStorei:re,getParameter:J,updateUBOMapping:Q,uniformBlockBinding:ae,texStorage2D:w,texStorage3D:v,texSubImage2D:ie,texSubImage3D:lt,compressedTexSubImage2D:Pe,compressedTexSubImage3D:Ie,scissor:le,viewport:q,reset:be}}function W1(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Be,h=new WeakMap,u=new Set;let d;const f=new WeakMap,g=new Set,S=new FinalizationRegistry(w=>g.delete(w));let _=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,v){return _?new OffscreenCanvas(w,v):Er("canvas")}function M(w,v,H){let ee=1;const J=Ie(w);if((J.width>H||J.height>H)&&(ee=H/Math.max(J.width,J.height)),ee<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const re=Math.floor(ee*J.width),le=Math.floor(ee*J.height);d===void 0&&(d=m(re,le));const q=v?m(re,le):d;return q.width=re,q.height=le,q.getContext("2d").drawImage(w,0,0,re,le),Oe("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+re+"x"+le+")."),q}else return"data"in w&&Oe("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),w;return w}function A(w){return w.type===on&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:w.generateMipmaps}function y(w){i.generateMipmap(w)}function R(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(w,v,H,ee,J,re=!1){if(w!==null){if(i[w]!==void 0)return i[w];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let le;ee&&(le=e.get("EXT_texture_norm16"),le||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let q=v;if(v===i.RED&&(H===i.FLOAT&&(q=i.R32F),H===i.HALF_FLOAT&&(q=i.R16F),H===i.UNSIGNED_BYTE&&(q=i.R8),H===i.UNSIGNED_SHORT&&le&&(q=le.R16_EXT),H===i.SHORT&&le&&(q=le.R16_SNORM_EXT)),v===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(q=i.R8UI),H===i.UNSIGNED_SHORT&&(q=i.R16UI),H===i.UNSIGNED_INT&&(q=i.R32UI),H===i.BYTE&&(q=i.R8I),H===i.SHORT&&(q=i.R16I),H===i.INT&&(q=i.R32I)),v===i.RG&&(H===i.FLOAT&&(q=i.RG32F),H===i.HALF_FLOAT&&(q=i.RG16F),H===i.UNSIGNED_BYTE&&(q=i.RG8),H===i.UNSIGNED_SHORT&&le&&(q=le.RG16_EXT),H===i.SHORT&&le&&(q=le.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(q=i.RG8UI),H===i.UNSIGNED_SHORT&&(q=i.RG16UI),H===i.UNSIGNED_INT&&(q=i.RG32UI),H===i.BYTE&&(q=i.RG8I),H===i.SHORT&&(q=i.RG16I),H===i.INT&&(q=i.RG32I)),v===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(q=i.RGB8UI),H===i.UNSIGNED_SHORT&&(q=i.RGB16UI),H===i.UNSIGNED_INT&&(q=i.RGB32UI),H===i.BYTE&&(q=i.RGB8I),H===i.SHORT&&(q=i.RGB16I),H===i.INT&&(q=i.RGB32I)),v===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),H===i.UNSIGNED_INT&&(q=i.RGBA32UI),H===i.BYTE&&(q=i.RGBA8I),H===i.SHORT&&(q=i.RGBA16I),H===i.INT&&(q=i.RGBA32I)),v===i.RGB&&(H===i.UNSIGNED_SHORT&&le&&(q=le.RGB16_EXT),H===i.SHORT&&le&&(q=le.RGB16_SNORM_EXT),H===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),H===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),v===i.RGBA){const Q=re?yr:Ke.getTransfer(J);H===i.FLOAT&&(q=i.RGBA32F),H===i.HALF_FLOAT&&(q=i.RGBA16F),H===i.UNSIGNED_BYTE&&(q=Q===ct?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT&&le&&(q=le.RGBA16_EXT),H===i.SHORT&&le&&(q=le.RGBA16_SNORM_EXT),H===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function p(w,v){let H;return w?v===null||v===Bn||v===Ji?H=i.DEPTH24_STENCIL8:v===on?H=i.DEPTH32F_STENCIL8:v===bs&&(H=i.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Bn||v===Ji?H=i.DEPTH_COMPONENT24:v===on?H=i.DEPTH_COMPONENT32F:v===bs&&(H=i.DEPTH_COMPONENT16),H}function b(w,v){return A(w)===!0||w.isFramebufferTexture&&w.minFilter!==yt&&w.minFilter!==Gt?Math.log2(Math.max(v.width,v.height))+1:w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?v.mipmaps.length:1}function D(w){const v=new WeakRef(w);n.get(w).__ref=v,g.add(v),S.register(w,v,v)}function C(w){const v=n.get(w).__ref;v!==void 0&&(g.delete(v),S.unregister(v))}function U(w){P(w.target)}function N(w){z(w.target)}function P(w){w.removeEventListener("dispose",U),C(w),Y(w),w.isVideoTexture&&h.delete(w),w.isHTMLTexture&&u.delete(w)}function z(w){w.removeEventListener("dispose",N),C(w),K(w)}function V(){for(const w of g){const v=w.deref();v!==void 0&&(v.isRenderTarget===!0?z(v):P(v))}g.clear(),u.clear()}function Y(w){const v=n.get(w);if(v.__webglInit===void 0)return;const H=w.source,ee=f.get(H);if(ee){const J=ee[v.__cacheKey];J.usedTimes--,J.usedTimes===0&&F(w),Object.keys(ee).length===0&&f.delete(H)}n.remove(w)}function F(w){const v=n.get(w);i.deleteTexture(v.__webglTexture);const H=w.source,ee=f.get(H);delete ee[v.__cacheKey],a.memory.textures--}function K(w){const v=n.get(w);v.__depthDisposeCallback&&v.__depthDisposeCallback();const H=w.depthTexture;if(H&&H.renderTarget===w&&P(H),w.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(v.__webglFramebuffer[J]))for(let re=0;re<v.__webglFramebuffer[J].length;re++)i.deleteFramebuffer(v.__webglFramebuffer[J][re]);else i.deleteFramebuffer(v.__webglFramebuffer[J]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[J])}else{if(Array.isArray(v.__webglFramebuffer))for(let J=0;J<v.__webglFramebuffer.length;J++)i.deleteFramebuffer(v.__webglFramebuffer[J]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let J=0;J<v.__webglColorRenderbuffer.length;J++)v.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[J]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const ee=w.textures;for(let J=0,re=ee.length;J<re;J++){const le=n.get(ee[J]);le.__webglTexture&&(i.deleteTexture(le.__webglTexture),a.memory.textures--),n.remove(ee[J])}n.remove(w)}let W=0;function j(){W=0}function ue(){return W}function xe(w){W=w}function He(){const w=W;return w>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(w+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,w}function $(w){const v=[];return v.push(w.wrapS),v.push(w.wrapT),v.push(w.wrapR||0),v.push(w.magFilter),v.push(w.minFilter),v.push(w.anisotropy),v.push(w.internalFormat),v.push(w.format),v.push(w.type),v.push(w.generateMipmaps),v.push(w.mipmapsAutoUpdate),v.push(w.premultiplyAlpha),v.push(w.flipY),v.push(w.unpackAlignment),v.push(w.colorSpace),v.join()}function oe(w,v){const H=n.get(w);if(w.isVideoTexture&&lt(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&H.__version!==w.version){const ee=w.image;if(ee===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{gt(H,w,v);return}}else w.isExternalTexture&&(H.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+v)}function Me(w,v){const H=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&H.__version!==w.version){gt(H,w,v);return}else w.isExternalTexture&&(H.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+v)}function Ae(w,v){const H=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&H.__version!==w.version){gt(H,w,v);return}t.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+v)}function fe(w,v){const H=n.get(w);if(w.version>0&&H.__version!==w.version){jt(H,w,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+v)}const Ne={[Ss]:i.REPEAT,[Yn]:i.CLAMP_TO_EDGE,[wa]:i.MIRRORED_REPEAT},dt={[yt]:i.NEAREST,[kr]:i.NEAREST_MIPMAP_NEAREST,[gl]:i.NEAREST_MIPMAP_LINEAR,[Gt]:i.LINEAR,[rd]:i.LINEAR_MIPMAP_NEAREST,[Ki]:i.LINEAR_MIPMAP_LINEAR},Ce={[cd]:i.NEVER,[ah]:i.ALWAYS,[hd]:i.LESS,[sh]:i.LEQUAL,[ud]:i.EQUAL,[rh]:i.GEQUAL,[dd]:i.GREATER,[fd]:i.NOTEQUAL};function tt(w,v){let H=v.magFilter,ee=v.minFilter;if(v.type===on&&v.format!==ei&&v.format!==qn&&e.has("OES_texture_float_linear")===!1&&((H!==yt||ee!==yt&&ee!==kr)&&Qn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=yt,ee=ee!==yt&&ee!==Gt&&v.mipmaps.length>0?kr:yt),i.texParameteri(w,i.TEXTURE_WRAP_S,Ne[v.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,Ne[v.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,Ne[v.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,dt[H]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,dt[ee]),v.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,Ce[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===yt||v.minFilter!==gl&&v.minFilter!==Ki||v.type===on&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const J=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function at(w,v){let H=!1;w.__webglInit===void 0&&(w.__webglInit=!0,v.addEventListener("dispose",U),D(v));const ee=v.source;let J=f.get(ee);J===void 0&&(J={},f.set(ee,J));const re=$(v);if(re!==w.__cacheKey){J[re]===void 0&&(J[re]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,H=!0),J[re].usedTimes++;const le=J[w.__cacheKey];le!==void 0&&(J[w.__cacheKey].usedTimes--,le.usedTimes===0&&F(v)),w.__cacheKey=re,w.__webglTexture=J[re].texture}return H}function ke(w,v,H){return Math.floor(Math.floor(w/H)/v)}function At(w,v,H,ee){const re=w.updateRanges;if(re.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,H,ee,v.data);else{re.sort((be,L)=>be.start-L.start);let le=0;for(let be=1;be<re.length;be++){const L=re[le],Z=re[be],te=L.start+L.count,se=ke(Z.start,v.width,4),de=ke(L.start,v.width,4);Z.start<=te+1&&se===de&&ke(Z.start+Z.count-1,v.width,4)===se?L.count=Math.max(L.count,Z.start+Z.count-L.start):(++le,re[le]=Z)}re.length=le+1;const q=t.getParameter(i.UNPACK_ROW_LENGTH),Q=t.getParameter(i.UNPACK_SKIP_PIXELS),ae=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let be=0,L=re.length;be<L;be++){const Z=re[be],te=Math.floor(Z.start/4),se=Math.ceil(Z.count/4),de=te%v.width,me=Math.floor(te/v.width),De=se,ne=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,me),t.texSubImage2D(i.TEXTURE_2D,0,de,me,De,ne,H,ee,v.data)}w.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(i.UNPACK_SKIP_ROWS,ae)}}function gt(w,v,H){let ee=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ee=i.TEXTURE_3D);const J=at(w,v),re=v.source;t.bindTexture(ee,w.__webglTexture,i.TEXTURE0+H);const le=n.get(re);if(re.version!==le.__version||J===!0){if(t.activeTexture(i.TEXTURE0+H),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const ne=Ke.getPrimaries(Ke.workingColorSpace),ze=v.colorSpace===ci?null:Ke.getPrimaries(v.colorSpace),we=v.colorSpace===ci||ne===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let Q=M(v.image,!1,s.maxTextureSize);Q=Pe(v,Q);const ae=r.convert(v.format,v.colorSpace),be=r.convert(v.type);let L=E(v.internalFormat,ae,be,v.normalized,v.colorSpace,v.isVideoTexture);tt(ee,v);let Z;const te=v.mipmaps,se=v.isVideoTexture!==!0,de=le.__version===void 0||J===!0,me=re.dataReady,De=b(v,Q);if(v.isDepthTexture)L=p(v.format===qn,v.type),de&&(se?t.texStorage2D(i.TEXTURE_2D,1,L,Q.width,Q.height):t.texImage2D(i.TEXTURE_2D,0,L,Q.width,Q.height,0,ae,be,null));else if(v.isDataTexture)if(te.length>0){se&&de&&t.texStorage2D(i.TEXTURE_2D,De,L,te[0].width,te[0].height);for(let ne=0,ze=te.length;ne<ze;ne++)Z=te[ne],se?me&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Z.width,Z.height,ae,be,Z.data):t.texImage2D(i.TEXTURE_2D,ne,L,Z.width,Z.height,0,ae,be,Z.data);v.generateMipmaps=!1}else se?(de&&t.texStorage2D(i.TEXTURE_2D,De,L,Q.width,Q.height),me&&At(v,Q,ae,be)):t.texImage2D(i.TEXTURE_2D,0,L,Q.width,Q.height,0,ae,be,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){se&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,L,te[0].width,te[0].height,Q.depth);for(let ne=0,ze=te.length;ne<ze;ne++)if(Z=te[ne],v.format!==Un)if(ae!==null)if(se){if(me)if(v.layerUpdates.size>0){const we=Wl(Z.width,Z.height,v.format,v.type);for(const ge of v.layerUpdates){const Ve=Z.data.subarray(ge*we/Z.data.BYTES_PER_ELEMENT,(ge+1)*we/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,ge,Z.width,Z.height,1,ae,Ve)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Z.width,Z.height,Q.depth,ae,Z.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,L,Z.width,Z.height,Q.depth,0,Z.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Z.width,Z.height,Q.depth,ae,be,Z.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,L,Z.width,Z.height,Q.depth,0,ae,be,Z.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{se&&de&&t.texStorage2D(i.TEXTURE_2D,De,L,te[0].width,te[0].height);for(let ne=0,ze=te.length;ne<ze;ne++)Z=te[ne],v.format!==Un?ae!==null?se?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,Z.width,Z.height,ae,Z.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,L,Z.width,Z.height,0,Z.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?me&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Z.width,Z.height,ae,be,Z.data):t.texImage2D(i.TEXTURE_2D,ne,L,Z.width,Z.height,0,ae,be,Z.data)}else if(v.isDataArrayTexture)if(se){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,L,Q.width,Q.height,Q.depth),me)if(v.layerUpdates.size>0){const ne=Wl(Q.width,Q.height,v.format,v.type);for(const ze of v.layerUpdates){const we=Q.data.subarray(ze*ne/Q.data.BYTES_PER_ELEMENT,(ze+1)*ne/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,Q.width,Q.height,1,ae,be,we)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ae,be,Q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,L,Q.width,Q.height,Q.depth,0,ae,be,Q.data);else if(v.isData3DTexture)se?(de&&t.texStorage3D(i.TEXTURE_3D,De,L,Q.width,Q.height,Q.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ae,be,Q.data)):t.texImage3D(i.TEXTURE_3D,0,L,Q.width,Q.height,Q.depth,0,ae,be,Q.data);else if(v.isFramebufferTexture){if(de)if(se)t.texStorage2D(i.TEXTURE_2D,De,L,Q.width,Q.height);else{let ne=Q.width,ze=Q.height;for(let we=0;we<De;we++)t.texImage2D(i.TEXTURE_2D,we,L,ne,ze,0,ae,be,null),ne>>=1,ze>>=1}}else if(v.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const ne=i.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==ne){ne.appendChild(Q),u.add(v),ne.onpaint=Ve=>{const Ct=Ve.changedElements;for(const mn of u)Ct.includes(mn.image)&&(mn.needsUpdate=!0)},ne.requestPaint();return}let ze;try{ze=ne.getElementImageDefaultSize(Q)}catch(Ve){if(Ve.name!=="InvalidStateError")throw Ve;ne.requestPaint();return}const we=Math.ceil(ze.width),ge=Math.ceil(ze.height);if(we===0||ge===0)return;(de||w.__width!==we||w.__height!==ge)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,we,ge,0,i.RGBA,i.UNSIGNED_BYTE,null),w.__width=we,w.__height=ge),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Q,{width:we,height:ge}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(te.length>0){if(se&&de){const ne=Ie(te[0]);t.texStorage2D(i.TEXTURE_2D,De,L,ne.width,ne.height)}for(let ne=0,ze=te.length;ne<ze;ne++)Z=te[ne],se?me&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,ae,be,Z):t.texImage2D(i.TEXTURE_2D,ne,L,ae,be,Z);v.generateMipmaps=!1}else if(se){if(de){const ne=Ie(Q);t.texStorage2D(i.TEXTURE_2D,De,L,ne.width,ne.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ae,be,Q)}else t.texImage2D(i.TEXTURE_2D,0,L,ae,be,Q);A(v)&&v.mipmapsAutoUpdate===!0&&y(ee),le.__version=re.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function jt(w,v,H){if(v.image.length!==6)return;const ee=at(w,v),J=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+H);const re=n.get(J);if(J.version!==re.__version||ee===!0){t.activeTexture(i.TEXTURE0+H);const le=Ke.getPrimaries(Ke.workingColorSpace),q=v.colorSpace===ci?null:Ke.getPrimaries(v.colorSpace),Q=v.colorSpace===ci||le===q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const ae=v.isCompressedTexture||v.image[0].isCompressedTexture,be=v.image[0]&&v.image[0].isDataTexture,L=[];for(let ge=0;ge<6;ge++)!ae&&!be?L[ge]=M(v.image[ge],!0,s.maxCubemapSize):L[ge]=be?v.image[ge].image:v.image[ge],L[ge]=Pe(v,L[ge]);const Z=L[0],te=r.convert(v.format,v.colorSpace),se=r.convert(v.type);let de=E(v.internalFormat,te,se,v.normalized,v.colorSpace);const me=v.isVideoTexture!==!0,De=re.__version===void 0||ee===!0,ne=J.dataReady;let ze=b(v,Z);tt(i.TEXTURE_CUBE_MAP,v);let we;if(v.isDepthTexture){if(de=p(v.format===qn,v.type),De)if(me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,de,Z.width,Z.height);else for(let ge=0;ge<6;ge++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,Z.width,Z.height,0,te,se,null)}else if(ae){me&&De&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,Z.width,Z.height);for(let ge=0;ge<6;ge++){we=L[ge].mipmaps;for(let Ve=0;Ve<we.length;Ve++){const Ct=we[Ve];v.format!==Un?te!==null?me?ne&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Ct.width,Ct.height,te,Ct.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Ct.width,Ct.height,0,Ct.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Ct.width,Ct.height,te,se,Ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Ct.width,Ct.height,0,te,se,Ct.data)}}}else{if(we=v.mipmaps,me&&De){we.length>0&&ze++;const ge=Ie(L[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(be){me?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,L[ge].width,L[ge].height,te,se,L[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,L[ge].width,L[ge].height,0,te,se,L[ge].data);for(let Ve=0;Ve<we.length;Ve++){const mn=we[Ve].image[ge].image;me?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,mn.width,mn.height,te,se,mn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,mn.width,mn.height,0,te,se,mn.data)}}else{me?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,te,se,L[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,te,se,L[ge]);for(let Ve=0;Ve<we.length;Ve++){const Ct=we[Ve];me?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,te,se,Ct.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,te,se,Ct.image[ge])}}}A(v)&&v.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),re.__version=J.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function ot(w,v,H,ee,J,re){const le=r.convert(H.format,H.colorSpace),q=r.convert(H.type),Q=E(H.internalFormat,le,q,H.normalized,H.colorSpace),ae=n.get(v),be=n.get(H);if(be.__renderTarget=v,!ae.__hasExternalTextures){const L=Math.max(1,v.width>>re),Z=Math.max(1,v.height>>re);J===i.TEXTURE_3D||J===i.TEXTURE_2D_ARRAY?t.texImage3D(J,re,Q,L,Z,v.depth,0,le,q,null):t.texImage2D(J,re,Q,L,Z,0,le,q,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),ie(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,J,be.__webglTexture,0,Le(v)):(J===i.TEXTURE_2D||J>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,J,be.__webglTexture,re),t.bindFramebuffer(i.FRAMEBUFFER,null)}function en(w,v,H){if(i.bindRenderbuffer(i.RENDERBUFFER,w),v.depthBuffer){const ee=v.depthTexture,J=ee&&ee.isDepthTexture?ee.type:null,re=p(v.stencilBuffer,J),le=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ie(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Le(v),re,v.width,v.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,Le(v),re,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,re,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,w)}else{const ee=v.textures;for(let J=0;J<ee.length;J++){const re=ee[J],le=r.convert(re.format,re.colorSpace),q=r.convert(re.type),Q=E(re.internalFormat,le,q,re.normalized,re.colorSpace);ie(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Le(v),Q,v.width,v.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,Le(v),Q,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Q,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Rt(w,v,H){const ee=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const J=n.get(v.depthTexture);J.__renderTarget=v;const re=ee?v.depthTexture.image[0]:v.depthTexture.image;(!J.__webglTexture||re.width!==v.width||re.height!==v.height)&&(re.width=v.width,re.height=v.height,v.depthTexture.needsUpdate=!0),ee?fe(v.depthTexture,0):oe(v.depthTexture,0);const le=J.__webglTexture,q=Le(v),Q=ee?i.TEXTURE_CUBE_MAP_POSITIVE_X+H:i.TEXTURE_2D,ae=v.depthTexture.format===qn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===ei)ie(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Q,le,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Q,le,0);else if(v.depthTexture.format===qn)ie(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Q,le,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Q,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ot(w){const v=n.get(w),H=w.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==w.depthTexture){const ee=w.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ee){const J=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ee.removeEventListener("dispose",J)};ee.addEventListener("dispose",J),v.__depthDisposeCallback=J}v.__boundDepthTexture=ee}if(w.depthTexture&&!v.__autoAllocateDepthBuffer)if(H)for(let ee=0;ee<6;ee++)Rt(v.__webglFramebuffer[ee],w,ee);else w.texture.mipmaps.length>0?Rt(v.__webglFramebuffer[0],w,0):Rt(v.__webglFramebuffer,w,0);else if(H){v.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[ee]),v.__webglDepthbuffer[ee]===void 0)v.__webglDepthbuffer[ee]=i.createRenderbuffer(),en(v.__webglDepthbuffer[ee],w,!1);else{const J=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=v.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,re)}}else if(w.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),en(v.__webglDepthbuffer,w,!1);else{const J=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Dt(w,v,H){const ee=n.get(w);v!==void 0&&ot(ee.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Ot(w)}function Wt(w){const v=w.texture,H=n.get(w),ee=n.get(v);w.addEventListener("dispose",N),D(w);const J=w.textures,re=w.isWebGLCubeRenderTarget===!0,le=J.length>1;if(le||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=v.version,a.memory.textures++),re){H.__webglFramebuffer=[];for(let q=0;q<6;q++)if(v.mipmaps.length>0){H.__webglFramebuffer[q]=[];for(let Q=0;Q<v.mipmaps.length;Q++)H.__webglFramebuffer[q][Q]=i.createFramebuffer()}else H.__webglFramebuffer[q]=i.createFramebuffer()}else{if(v.mipmaps.length>0){H.__webglFramebuffer=[];for(let q=0;q<v.mipmaps.length;q++)H.__webglFramebuffer[q]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(le)for(let q=0,Q=J.length;q<Q;q++){const ae=n.get(J[q]);ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&ie(w)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let q=0;q<J.length;q++){const Q=J[q];H.__webglColorRenderbuffer[q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[q]);const ae=r.convert(Q.format,Q.colorSpace),be=r.convert(Q.type),L=E(Q.internalFormat,ae,be,Q.normalized,Q.colorSpace,w.isXRRenderTarget===!0),Z=Le(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,Z,L,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+q,i.RENDERBUFFER,H.__webglColorRenderbuffer[q])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),en(H.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(re){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),tt(i.TEXTURE_CUBE_MAP,v);for(let q=0;q<6;q++)if(v.mipmaps.length>0)for(let Q=0;Q<v.mipmaps.length;Q++)ot(H.__webglFramebuffer[q][Q],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,Q);else ot(H.__webglFramebuffer[q],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0);A(v)?y(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(le){for(let q=0,Q=J.length;q<Q;q++){const ae=J[q],be=n.get(ae);let L=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(L=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(L,be.__webglTexture),tt(L,ae),ot(H.__webglFramebuffer,w,ae,i.COLOR_ATTACHMENT0+q,L,0),A(ae)&&y(L)}t.unbindTexture()}else{let q=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(q=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(q,ee.__webglTexture),tt(q,v),v.mipmaps.length>0)for(let Q=0;Q<v.mipmaps.length;Q++)ot(H.__webglFramebuffer[Q],w,v,i.COLOR_ATTACHMENT0,q,Q);else ot(H.__webglFramebuffer,w,v,i.COLOR_ATTACHMENT0,q,0);A(v)?y(q):v.mipmaps.length>0&&i.texParameteri(q,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}w.depthBuffer&&Ot(w)}function T(w){const v=w.textures;for(let H=0,ee=v.length;H<ee;H++){const J=v[H];if(A(J)&&J.mipmapsAutoUpdate===!0){const re=R(w),le=n.get(J).__webglTexture;t.bindTexture(re,le),y(re),t.unbindTexture()}}}const pe=[];function Se(w){if(w.samples>0){if(ie(w)===!1){const v=w.textures,H=w.width,ee=w.height;let J=i.COLOR_BUFFER_BIT;const re=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=n.get(w),q=v.length>1;if(q)for(let ae=0;ae<v.length;ae++)t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),w.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let ae=0;ae<v.length;ae++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(J|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(J|=i.STENCIL_BUFFER_BIT)),q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const be=n.get(v[ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,be,0)}i.blitFramebuffer(0,0,H,ee,0,0,H,ee,J,i.NEAREST),l===!0&&(pe.length=0,pe.push(i.COLOR_ATTACHMENT0+ae),w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&pe.push(re),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,pe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),q)for(let ae=0;ae<v.length;ae++){t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,le.__webglColorRenderbuffer[ae]);const be=n.get(v[ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,be,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&l){const v=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Le(w){return Math.min(s.maxSamples,w.samples)}function ie(w){const v=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function lt(w){const v=a.render.frame;h.get(w)!==v&&(h.set(w,v),w.update())}function Pe(w,v){const H=w.colorSpace,ee=w.format,J=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||H!==Yt&&H!==ci&&(Ke.getTransfer(H)===ct?(ee!==Un||J!==an)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):st("WebGLTextures: Unsupported texture color space:",H)),v}function Ie(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=He,this.resetTextureUnits=j,this.getTextureUnits=ue,this.setTextureUnits=xe,this.setTexture2D=oe,this.setTexture2DArray=Me,this.setTexture3D=Ae,this.setTextureCube=fe,this.rebindTextures=Dt,this.setupRenderTarget=Wt,this.updateRenderTargetMipmap=T,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Ot,this.setupFrameBufferTexture=ot,this.useMultisampledRTT=ie,this.dispose=V}function Z1(i,e){function t(n,s=ci){let r;const a=Ke.getTransfer(s);if(n===an)return i.UNSIGNED_BYTE;if(n===To)return i.UNSIGNED_SHORT_4_4_4_4;if(n===wo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===eh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===th)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Jc)return i.BYTE;if(n===jc)return i.SHORT;if(n===bs)return i.UNSIGNED_SHORT;if(n===Eo)return i.INT;if(n===Bn)return i.UNSIGNED_INT;if(n===on)return i.FLOAT;if(n===zn)return i.HALF_FLOAT;if(n===nh)return i.ALPHA;if(n===ih)return i.RGB;if(n===Un)return i.RGBA;if(n===ei)return i.DEPTH_COMPONENT;if(n===qn)return i.DEPTH_STENCIL;if(n===Ao)return i.RED;if(n===Ro)return i.RED_INTEGER;if(n===Ai)return i.RG;if(n===Co)return i.RG_INTEGER;if(n===Lo)return i.RGBA_INTEGER;if(n===pr||n===mr||n===gr||n===_r)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===pr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===pr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Aa||n===Ra||n===Ca||n===La)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Aa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ra)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ca)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===La)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Pa||n===Da||n===Ia||n===Ua||n===Na||n===Sr||n===Fa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Pa||n===Da)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ia)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ua)return r.COMPRESSED_R11_EAC;if(n===Na)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Sr)return r.COMPRESSED_RG11_EAC;if(n===Fa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Oa||n===Ha||n===Ba||n===za||n===ka||n===Va||n===Ga||n===Xa||n===Wa||n===Za||n===$a||n===qa||n===Ya||n===Qa)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ha)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ba)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===za)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ka)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Va)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ga)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Xa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Za)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===$a)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===qa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ya)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Qa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ka||n===Ja||n===ja)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ka)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ja)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ja)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===eo||n===to||n===br||n===no)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===eo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===to)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===br)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===no)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ji?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const $1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,q1=`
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

}`;class Y1{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new vh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Tn({vertexShader:$1,fragmentShader:q1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new cn(new es(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Q1 extends Ci{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const S=typeof XRWebGLBinding<"u",_=new Y1,m={},M=t.getContextAttributes();let A=null,y=null;const R=[],E=[],p=new Be;let b=null,D=null;const C=new Sn;C.viewport=new vt;const U=new Sn;U.viewport=new vt;const N=[C,U],P=new sf;let z=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let oe=R[$];return oe===void 0&&(oe=new Jr,R[$]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function($){let oe=R[$];return oe===void 0&&(oe=new Jr,R[$]=oe),oe.getGripSpace()},this.getHand=function($){let oe=R[$];return oe===void 0&&(oe=new Jr,R[$]=oe),oe.getHandSpace()};function Y($){const oe=E.indexOf($.inputSource);if(oe===-1)return;const Me=R[oe];Me!==void 0&&(Me.update($.inputSource,$.frame,c||a),Me.dispatchEvent({type:$.type,data:$.inputSource}))}function F(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",K);for(let $=0;$<R.length;$++){const oe=E[$];oe!==null&&(E[$]=null,R[$].disconnect(oe))}z=null,V=null,_.reset();for(const $ in m)delete m[$];if(e.setRenderTarget(A),f=null,d=null,u=null,s=null,y=null,He.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(p.width,p.height,!1),D!==null){const $=D.camera;$.fov=D.fov,$.zoom=D.zoom,$.updateProjectionMatrix(),D=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&S&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",F),s.addEventListener("inputsourceschange",K),M.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(p),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Ae=null,fe=null;M.depth&&(fe=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=M.stencil?qn:ei,Ae=M.stencil?Ji:Bn);const Ne={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ne),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Nn(d.textureWidth,d.textureHeight,{format:Un,type:an,depthTexture:new ji(d.textureWidth,d.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const Me={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Me),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Nn(f.framebufferWidth,f.framebufferHeight,{format:Un,type:an,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),He.setContext(s),He.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function K($){for(let oe=0;oe<$.removed.length;oe++){const Me=$.removed[oe],Ae=E.indexOf(Me);Ae>=0&&(E[Ae]=null,R[Ae].disconnect(Me))}for(let oe=0;oe<$.added.length;oe++){const Me=$.added[oe];let Ae=E.indexOf(Me);if(Ae===-1){for(let Ne=0;Ne<R.length;Ne++)if(Ne>=E.length){E.push(Me),Ae=Ne;break}else if(E[Ne]===null){E[Ne]=Me,Ae=Ne;break}if(Ae===-1)break}const fe=R[Ae];fe&&fe.connect(Me)}}function W($,oe){oe===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(oe.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let oe=$.near,Me=$.far;_.texture!==null&&(_.depthNear>0&&(oe=_.depthNear),_.depthFar>0&&(Me=_.depthFar)),P.near=U.near=C.near=oe,P.far=U.far=C.far=Me,(z!==P.near||V!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),z=P.near,V=P.far),P.layers.mask=$.layers.mask|6,C.layers.mask=P.layers.mask&-5,U.layers.mask=P.layers.mask&-3;const Ae=$.parent,fe=P.cameras;W(P,Ae);for(let Ne=0;Ne<fe.length;Ne++)W(fe[Ne],Ae);P.projectionMatrix.copy(C.projectionMatrix),P.projectionMatrixInverse.copy(C.projectionMatrixInverse),D===null&&$.isPerspectiveCamera&&(D={camera:$,fov:$.fov,zoom:$.zoom}),j($,P,Ae)};function j($,oe,Me){Me===null?$.matrix.copy(oe.matrixWorld):($.matrix.copy(Me.matrixWorld),$.matrix.invert(),$.matrix.multiply(oe.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(oe.projectionMatrix),$.projectionMatrixInverse.copy(oe.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=so*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function($){l=$,d!==null&&(d.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(P)},this.getCameraTexture=function($){return m[$]};let ue=null;function xe($,oe){if(h=oe.getViewerPose(c||a),g=oe,h!==null){const Me=h.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let Ae=!1;Me.length!==P.cameras.length&&(P.cameras.length=0,Ae=!0);for(let Ce=0;Ce<Me.length;Ce++){const tt=Me[Ce];let at=null;if(f!==null)at=f.getViewport(tt);else{const At=u.getViewSubImage(d,tt);at=At.viewport,Ce===0&&(e.setRenderTargetTextures(y,At.colorTexture,At.depthStencilTexture),e.setRenderTarget(y))}let ke=N[Ce];ke===void 0&&(ke=new Sn,ke.layers.enable(Ce),ke.viewport=new vt,N[Ce]=ke),ke.matrix.fromArray(tt.transform.matrix),ke.matrix.decompose(ke.position,ke.quaternion,ke.scale),ke.projectionMatrix.fromArray(tt.projectionMatrix),ke.projectionMatrixInverse.copy(ke.projectionMatrix).invert(),ke.viewport.set(at.x,at.y,at.width,at.height),Ce===0&&(P.matrix.copy(ke.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Ae===!0&&P.cameras.push(ke)}const fe=s.enabledFeatures;if(fe&&fe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){u=n.getBinding();const Ce=u.getDepthInformation(Me[0]);Ce&&Ce.isValid&&Ce.texture&&_.init(Ce,s.renderState)}if(fe&&fe.includes("camera-access")&&S){e.state.unbindTexture(),u=n.getBinding();for(let Ce=0;Ce<Me.length;Ce++){const tt=Me[Ce].camera;if(tt){let at=m[tt];at||(at=new vh,m[tt]=at);const ke=u.getCameraImage(tt);at.sourceTexture=ke}}}}for(let Me=0;Me<R.length;Me++){const Ae=E[Me],fe=R[Me];Ae!==null&&fe!==void 0&&fe.update(Ae,oe,c||a)}ue&&ue($,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),g=null}const He=new Eh;He.setAnimationLoop(xe),this.setAnimationLoop=function($){ue=$},this.dispose=function(){}}}const K1=new ht,Nh=new Fe;Nh.set(-1,0,0,0,1,0,0,0,1);function J1(i,e){function t(_,m){_.matrixAutoUpdate===!0&&_.updateMatrix(),m.value.copy(_.matrix)}function n(_,m){m.color.getRGB(_.fogColor.value,xh(i)),m.isFog?(_.fogNear.value=m.near,_.fogFar.value=m.far):m.isFogExp2&&(_.fogDensity.value=m.density)}function s(_,m,M,A,y){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(_,m):m.isMeshLambertMaterial?(r(_,m),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(_,m),u(_,m)):m.isMeshPhongMaterial?(r(_,m),h(_,m),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(_,m),d(_,m),m.isMeshPhysicalMaterial&&f(_,m,y)):m.isMeshMatcapMaterial?(r(_,m),g(_,m)):m.isMeshDepthMaterial?r(_,m):m.isMeshDistanceMaterial?(r(_,m),S(_,m)):m.isMeshNormalMaterial?r(_,m):m.isLineBasicMaterial?(a(_,m),m.isLineDashedMaterial&&o(_,m)):m.isPointsMaterial?l(_,m,M,A):m.isSpriteMaterial?c(_,m):m.isShadowMaterial?(_.color.value.copy(m.color),_.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(_,m){_.opacity.value=m.opacity,m.color&&_.diffuse.value.copy(m.color),m.emissive&&_.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(_.map.value=m.map,t(m.map,_.mapTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.bumpMap&&(_.bumpMap.value=m.bumpMap,t(m.bumpMap,_.bumpMapTransform),_.bumpScale.value=m.bumpScale,m.side===Kt&&(_.bumpScale.value*=-1)),m.normalMap&&(_.normalMap.value=m.normalMap,t(m.normalMap,_.normalMapTransform),_.normalScale.value.copy(m.normalScale),m.side===Kt&&_.normalScale.value.negate()),m.displacementMap&&(_.displacementMap.value=m.displacementMap,t(m.displacementMap,_.displacementMapTransform),_.displacementScale.value=m.displacementScale,_.displacementBias.value=m.displacementBias),m.emissiveMap&&(_.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,_.emissiveMapTransform)),m.specularMap&&(_.specularMap.value=m.specularMap,t(m.specularMap,_.specularMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest);const M=e.get(m),A=M.envMap,y=M.envMapRotation;A&&(_.envMap.value=A,_.envMapRotation.value.setFromMatrix4(K1.makeRotationFromEuler(y)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&_.envMapRotation.value.premultiply(Nh),_.reflectivity.value=m.reflectivity,_.ior.value=m.ior,_.refractionRatio.value=m.refractionRatio),m.lightMap&&(_.lightMap.value=m.lightMap,_.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,_.lightMapTransform)),m.aoMap&&(_.aoMap.value=m.aoMap,_.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,_.aoMapTransform))}function a(_,m){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,m.map&&(_.map.value=m.map,t(m.map,_.mapTransform))}function o(_,m){_.dashSize.value=m.dashSize,_.totalSize.value=m.dashSize+m.gapSize,_.scale.value=m.scale}function l(_,m,M,A){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,_.size.value=m.size*M,_.scale.value=A*.5,m.map&&(_.map.value=m.map,t(m.map,_.uvTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest)}function c(_,m){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,_.rotation.value=m.rotation,m.map&&(_.map.value=m.map,t(m.map,_.mapTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest)}function h(_,m){_.specular.value.copy(m.specular),_.shininess.value=Math.max(m.shininess,1e-4)}function u(_,m){m.gradientMap&&(_.gradientMap.value=m.gradientMap)}function d(_,m){_.metalness.value=m.metalness,m.metalnessMap&&(_.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,_.metalnessMapTransform)),_.roughness.value=m.roughness,m.roughnessMap&&(_.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,_.roughnessMapTransform)),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)}function f(_,m,M){_.ior.value=m.ior,m.diffuseRoughness>0&&(_.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(_.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,_.diffuseRoughnessMapTransform))),m.sheen>0&&(_.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),_.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(_.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,_.sheenColorMapTransform)),m.sheenRoughnessMap&&(_.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,_.sheenRoughnessMapTransform))),m.clearcoat>0&&(_.clearcoat.value=m.clearcoat,_.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(_.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,_.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(_.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Kt&&_.clearcoatNormalScale.value.negate())),m.dispersion>0&&(_.dispersion.value=m.dispersion),m.retroreflectivity>0&&(_.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(_.iridescence.value=m.iridescence,_.iridescenceIOR.value=m.iridescenceIOR,_.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,_.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(_.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,_.iridescenceMapTransform)),m.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),m.transmission>0&&(_.transmission.value=m.transmission,_.transmissionSamplerMap.value=M.texture,_.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(_.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,_.transmissionMapTransform)),_.thickness.value=m.thickness,m.thicknessMap&&(_.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=m.attenuationDistance,_.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(_.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(_.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=m.specularIntensity,_.specularColor.value.copy(m.specularColor),m.specularColorMap&&(_.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,_.specularColorMapTransform)),m.specularIntensityMap&&(_.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,_.specularIntensityMapTransform))}function g(_,m){m.matcap&&(_.matcap.value=m.matcap)}function S(_,m){const M=e.get(m).light;_.referencePosition.value.setFromMatrixPosition(M.matrixWorld),_.nearDistance.value=M.shadow.camera.near,_.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function j1(i,e,t,n){let s={},r={};function a(M,A){const y=A.program;n.uniformBlockBinding(M,y,s[M.id])}function o(M,A){let y=s[M.id];y===void 0&&(g(M),y=l(M),s[M.id]=y,M.addEventListener("dispose",_));const R=A.program;n.updateUBOMapping(M,R);const E=e.render.frame;r[M.id]!==E&&(c(M),r[M.id]=E)}function l(M){const A=i.createBuffer(),y=M.__size,R=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,y,R),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function c(M){const A=s[M.id],y=M.uniforms,R=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let E=0,p=y.length;E<p;E++){const b=y[E];if(Array.isArray(b))for(let D=0,C=b.length;D<C;D++)h(b[D],E,D,R);else h(b,E,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,A,y,R){if(d(M,A,y,R)===!0){const E=M.__offset,p=M.value;if(Array.isArray(p)){let b=0;for(let D=0;D<p.length;D++){const C=p[D],U=S(C,!0);u(C,M.__data,b),b+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else u(p,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,M.__data)}}function u(M,A,y){typeof M=="number"||typeof M=="boolean"?A[y]=M:M.isMatrix3?(A[y]=M.elements[0],A[y+1]=M.elements[1],A[y+2]=M.elements[2],A[y+3]=0,A[y+4]=M.elements[3],A[y+5]=M.elements[4],A[y+6]=M.elements[5],A[y+7]=0,A[y+8]=M.elements[6],A[y+9]=M.elements[7],A[y+10]=M.elements[8],A[y+11]=0):ArrayBuffer.isView(M)?A.set(M.subarray(0,A.length-y),y):M.toArray(A,y)}function d(M,A,y,R){const E=M.value,p=A+"_"+y;if(Array.isArray(E)){R[p]===void 0&&(R[p]=[]);const b=R[p];let D=!1;for(let C=0;C<E.length;C++)f(E[C],b,C)===!0&&(D=!0);return D}return f(E,R,p)}function f(M,A,y){if(A[y]===void 0)return typeof M=="number"||typeof M=="boolean"?A[y]=M:ArrayBuffer.isView(M)?A[y]=M.slice():A[y]=M.clone(),!0;{const R=A[y];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return A[y]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(R.equals(M)===!1)return R.copy(M),!0}}return!1}function g(M){const A=M.uniforms;let y=0;const R=16;for(let p=0,b=A.length;p<b;p++){const D=Array.isArray(A[p])?A[p]:[A[p]];for(let C=0,U=D.length;C<U;C++){const N=D[C],P=Array.isArray(N.value)?N.value:[N.value],z=Array.isArray(A[p])||Array.isArray(N.value);let V=y;for(let F=0,K=P.length;F<K;F++){const W=P[F],j=S(W,z),ue=y%R,xe=ue%j.boundary,He=ue+xe;y+=xe,He!==0&&R-He<j.storage&&(y+=R-He),F===0&&(V=y),y+=j.storage}const Y=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Y((y-V)/Float32Array.BYTES_PER_ELEMENT),N.__offset=V}}const E=y%R;return E>0&&(y+=R-E),M.__size=y,M.__cache={},this}function S(M,A){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=16,y.storage=48):M.isMatrix4?(y.boundary=16,y.storage=64):M.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(y.boundary=16,y.storage=M.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",M),A===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function _(M){const A=M.target;A.removeEventListener("dispose",_),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function m(){for(const M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:m}}const eg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Cn=null;function tg(){return Cn===null&&(Cn=new mh(eg,16,16,Ai,zn),Cn.name="DFG_LUT",Cn.minFilter=Gt,Cn.magFilter=Gt,Cn.wrapS=Yn,Cn.wrapT=Yn,Cn.generateMipmaps=!1,Cn.needsUpdate=!0),Cn}class ng{constructor(e={}){const{canvas:t=md(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=an}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;const S=f,_=new Set([Lo,Co,Ro]),m=new Set([an,Bn,bs,Ji,To,wo]),M=new Uint32Array(4),A=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,E=null;const p=[],b=[];let D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Jn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const C=this;let U=!1,N=null,P=null,z=null,V=null;this._outputColorSpace=dn;let Y=0,F=0,K=null,W=-1,j=null;const ue=new vt,xe=new vt;let He=null;const $=new Ze(0);let oe=0,Me=t.width,Ae=t.height,fe=1,Ne=null,dt=null;const Ce=new vt(0,0,Me,Ae),tt=new vt(0,0,Me,Ae);let at=!1;const ke=new Es,At=new Uo;let gt=!1,jt=!1;const ot=new ht,en=new O,Rt=new vt,Ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Dt=!1;function Wt(){return K===null?fe:1}let T=n;function pe(x,I){return t.getContext(x,I)}let Se,Le,ie,lt,Pe,Ie,w,v,H,ee,J,re,le,q,Q,ae,be,L,Z,te,se,de,me;try{const x={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${bo}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",ge,!1),T===null){const I="webgl2";if(T=pe(I,x),T===null)throw pe(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}De()}catch(x){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),st("WebGLRenderer: "+x.message),x}function De(){Se=new rm(T),Se.init(),se=new Z1(T,Se),Le=new q0(T,Se,e,se),ie=new X1(T,Se),Le.reversedDepthBuffer&&d&&ie.buffers.depth.setReversed(!0),P=T.createFramebuffer(),z=T.createFramebuffer(),V=T.createFramebuffer(),lt=new lm(T),Pe=new L1,Ie=new W1(T,Se,ie,Pe,Le,se,lt),w=new sm(C),v=new af(T),de=new Z0(T,v),H=new am(T,v,lt,de),ee=new hm(T,H,v,de,lt),L=new cm(T,Le,Ie),Q=new Y0(Pe),J=new C1(C,w,Se,Le,de,Q),re=new J1(C,Pe),le=new D1,q=new H1(Se),be=new W0(C,w,ie,ee,g,l),ae=new G1(C,ee,Le),me=new j1(T,lt,Le,ie),Z=new $0(T,Se,lt),te=new om(T,Se,lt),lt.programs=J.programs,C.capabilities=Le,C.extensions=Se,C.properties=Pe,C.renderLists=le,C.shadowMap=ae,C.state=ie,C.info=lt}S!==an&&(D=new dm(S,t.width,t.height,o,s,r));const ne=new Q1(C,T);this.xr=ne,this.getContext=function(){return T},this.getContextAttributes=function(){return T.getContextAttributes()},this.forceContextLoss=function(){const x=Se.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=Se.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(x){x===void 0||x===fe||(fe=x,this.setSize(Me,Ae,!1))},this.getSize=function(x){return x.set(Me,Ae)},this.setSize=function(x,I,X=!0){if(ne.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=x,Ae=I,t.width=Math.floor(x*fe),t.height=Math.floor(I*fe),X===!0&&(t.style.width=x+"px",t.style.height=I+"px"),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,x,I)},this.getDrawingBufferSize=function(x){return x.set(Me*fe,Ae*fe).floor()},this.setDrawingBufferSize=function(x,I,X){Me=x,Ae=I,fe=X,t.width=Math.floor(x*X),t.height=Math.floor(I*X),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,x,I)},this.setEffects=function(x){if(S===an){st("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(x){for(let I=0;I<x.length;I++)if(x[I].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(x||[])},this.getCurrentViewport=function(x){return x.copy(ue)},this.getViewport=function(x){return x.copy(Ce)},this.setViewport=function(x,I,X,B){x.isVector4?Ce.set(x.x,x.y,x.z,x.w):Ce.set(x,I,X,B),ie.viewport(ue.copy(Ce).multiplyScalar(Wt()).round())},this.getScissor=function(x){return x.copy(tt)},this.setScissor=function(x,I,X,B){x.isVector4?tt.set(x.x,x.y,x.z,x.w):tt.set(x,I,X,B),ie.scissor(xe.copy(tt).multiplyScalar(Wt()).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(x){ie.setScissorTest(at=x)},this.setOpaqueSort=function(x){Ne=x},this.setTransparentSort=function(x){dt=x},this.getClearColor=function(x){return x.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(x=!0,I=!0,X=!0){let B=0;if(x){let k=!1;if(K!==null){const ce=K.texture.format;k=_.has(ce)}if(k){const ce=K.texture.type,ye=m.has(ce),he=be.getClearColor(),ve=be.getClearAlpha(),Re=he.r,Ue=he.g,qe=he.b;ye?(M[0]=Re,M[1]=Ue,M[2]=qe,M[3]=ve,T.clearBufferuiv(T.COLOR,0,M)):(A[0]=Re,A[1]=Ue,A[2]=qe,A[3]=ve,T.clearBufferiv(T.COLOR,0,A))}else B|=T.COLOR_BUFFER_BIT}I&&(B|=T.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(B|=T.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&T.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(x){x.setRenderer(this),N=x},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),D!==null&&D.dispose(),be.dispose(),le.dispose(),q.dispose(),Ie.dispose(),Pe.dispose(),w.dispose(),ee.dispose(),H.dispose(),de.dispose(),me.dispose(),J.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Qo),ne.removeEventListener("sessionend",Ko),di.stop()};function ze(x){x.preventDefault(),Tr("WebGLRenderer: Context Lost."),U=!0}function we(){Tr("WebGLRenderer: Context Restored."),U=!1;const x=lt.autoReset,I=ae.enabled,X=ae.autoUpdate,B=ae.needsUpdate,k=ae.type;De(),lt.autoReset=x,ae.enabled=I,ae.autoUpdate=X,ae.needsUpdate=B,ae.type=k}function ge(x){st("WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Ve(x){const I=x.target;I.removeEventListener("dispose",Ve),Ct(I)}function Ct(x){mn(x),Pe.remove(x)}function mn(x){const I=Pe.get(x).programs;I!==void 0&&(I.forEach(function(X){J.releaseProgram(X)}),(x.isShaderMaterial||x.isNodeMaterial)&&J.releaseShaderCache(x))}this.renderBufferDirect=function(x,I,X,B,k,ce){I===null&&(I=Ot);const ye=k.isMesh&&k.matrixWorld.determinantAffine()<0,he=iu(x,I,X,B,k);ie.setMaterial(B,ye);let ve=X.index,Re=1;if(B.wireframe===!0){if(ve=H.getWireframeAttribute(X),ve===void 0)return;Re=2}const Ue=X.drawRange,qe=X.attributes.position;let Te=Ue.start*Re,$e=(Ue.start+Ue.count)*Re;ce!==null&&(Te=Math.max(Te,ce.start*Re),$e=Math.min($e,(ce.start+ce.count)*Re)),ve!==null?(Te=Math.max(Te,0),$e=Math.min($e,ve.count)):qe!=null&&(Te=Math.max(Te,0),$e=Math.min($e,qe.count));const bt=$e-Te;if(bt<0||bt===1/0)return;de.setup(k,B,he,X,ve);let ft,ut=Z;if(ve!==null&&(ft=v.get(ve),ut=te,ut.setIndex(ft)),k.isMesh)B.wireframe===!0?(ie.setLineWidth(B.wireframeLinewidth*Wt()),ut.setMode(T.LINES)):ut.setMode(T.TRIANGLES);else if(k.isLine){let Bt=B.linewidth;Bt===void 0&&(Bt=1),ie.setLineWidth(Bt*Wt()),k.isLineSegments?ut.setMode(T.LINES):k.isLineLoop?ut.setMode(T.LINE_LOOP):ut.setMode(T.LINE_STRIP)}else k.isPoints?ut.setMode(T.POINTS):k.isSprite&&ut.setMode(T.TRIANGLES);if(k.isBatchedMesh)if(Se.get("WEBGL_multi_draw"))ut.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Bt=k._multiDrawStarts,Ee=k._multiDrawCounts,Zt=k._multiDrawCount,it=ve?v.get(ve).bytesPerElement:1,fi=Pe.get(B).currentProgram.getUniforms();for(let zt=0;zt<Zt;zt++)fi.setValue(T,"_gl_DrawID",zt),ut.render(Bt[zt]/it,Ee[zt])}else if(k.isInstancedMesh)ut.renderInstances(Te,bt,k.count);else if(X.isInstancedBufferGeometry){const Bt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ee=Math.min(X.instanceCount,Bt);ut.renderInstances(Te,bt,Ee)}else ut.render(Te,bt)};function Yo(x,I,X,B){N!==null&&x.isNodeMaterial&&N.setObject(B,x),gt===!0&&Q.setState(x,X,!1),x.transparent===!0&&x.side===$n&&x.forceSinglePass===!1?(x.side=Kt,x.needsUpdate=!0,rs(x,I,B),x.side=Ti,x.needsUpdate=!0,rs(x,I,B),x.side=$n):rs(x,I,B)}this.compile=function(x,I,X=null){X===null&&(X=x),N!==null&&N.renderStart(x,I,X),E=q.get(X),E.init(I),b.push(E),X.traverseVisible(function(k){k.isLight&&k.layers.test(I.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),x!==X&&x.traverseVisible(function(k){k.isLight&&k.layers.test(I.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),E.setupLights(),N!==null&&N.updateLights(E.state.lightsArray),jt=this.localClippingEnabled,gt=Q.init(this.clippingPlanes,jt),gt===!0&&Q.setGlobalState(this.clippingPlanes,I),N!==null&&ae.render(E.state.shadowsArray,X,I);const B=new Set;return x.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const ce=k.material;if(ce)if(Array.isArray(ce))for(let ye=0;ye<ce.length;ye++){const he=ce[ye];Yo(he,X,I,k),B.add(he)}else Yo(ce,X,I,k),B.add(ce)}),E=b.pop(),N!==null&&N.renderEnd(),B},this.compileAsync=function(x,I,X=null){const B=this.compile(x,I,X);return new Promise(k=>{function ce(){if(B.forEach(function(ye){const ve=Pe.get(ye).currentProgram;(ve===void 0||ve.isReady())&&B.delete(ye)}),B.size===0){k(x);return}setTimeout(ce,10)}Se.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let Ur=null;function tu(x){Ur&&Ur(x)}function Qo(){di.stop()}function Ko(){di.start()}const di=new Eh;di.setAnimationLoop(tu),typeof self<"u"&&di.setContext(self),this.setAnimationLoop=function(x){Ur=x,ne.setAnimationLoop(x),x===null?di.stop():di.start()},ne.addEventListener("sessionstart",Qo),ne.addEventListener("sessionend",Ko),this.render=function(x,I){if(I!==void 0&&I.isCamera!==!0){st("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;N!==null&&N.renderStart(x,I);const X=ne.enabled===!0&&ne.isPresenting===!0,B=D!==null&&(K===null||X)&&D.begin(C,K);if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(I),I=ne.getCamera()),x.isScene===!0&&x.onBeforeRender(C,x,I,K),E=q.get(x,b.length),E.init(I),E.state.textureUnits=Ie.getTextureUnits(),b.push(E),ot.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?At.setFromArrayCamera(I):ke.setFromProjectionMatrix(ot,yn,I.reversedDepth),jt=this.localClippingEnabled,gt=Q.init(this.clippingPlanes,jt),R=le.get(x,p.length),R.init(),p.push(R),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const ye=C.xr.getDepthSensingMesh();ye!==null&&Nr(ye,I,-1/0,C.sortObjects)}Nr(x,I,0,C.sortObjects),R.finish(),N!==null&&N.updateLights(E.state.lightsArray),C.sortObjects===!0&&R.sort(Ne,dt),Dt=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,Dt&&be.addToRenderList(R,x),this.info.autoReset===!0&&this.info.reset(),gt===!0&&Q.beginShadows();const k=E.state.shadowsArray;if(ae.render(k,x,I),gt===!0&&Q.endShadows(),(B&&D.hasRenderPass())===!1){const ye=R.opaque,he=R.transmissive;if(E.setupLights(),I.isArrayCamera){const ve=I.cameras;if(he.length>0)for(let Re=0,Ue=ve.length;Re<Ue;Re++){const qe=ve[Re];jo(ye,he,x,qe)}Dt&&be.render(x);for(let Re=0,Ue=ve.length;Re<Ue;Re++){const qe=ve[Re];Jo(R,x,qe,qe.viewport)}}else he.length>0&&jo(ye,he,x,I),Dt&&be.render(x),Jo(R,x,I)}K!==null&&F===0&&(Ie.updateMultisampleRenderTarget(K),Ie.updateRenderTargetMipmap(K)),B&&D.end(C),x.isScene===!0&&x.onAfterRender(C,x,I),de.resetDefaultState(),W=-1,j=null,b.pop(),b.length>0?(E=b[b.length-1],Ie.setTextureUnits(E.state.textureUnits),gt===!0&&Q.setGlobalState(C.clippingPlanes,E.state.camera)):E=null,p.pop(),p.length>0?R=p[p.length-1]:R=null,N!==null&&N.renderEnd()};function Nr(x,I,X,B){if(x.visible===!1)return;if(x.layers.test(I.layers)){if(x.isGroup)X=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(I);else if(x.isLight)E.pushLight(x),x.castShadow&&E.pushShadow(x);else if(x.isSprite){const ye=I.isArrayCamera?At:ke;if(!x.frustumCulled||x.intersectsFrustum(ye)){B&&Rt.setFromMatrixPosition(x.matrixWorld).applyMatrix4(ot);const he=ee.update(x),ve=x.material;ve.visible&&R.push(x,he,ve,X,Rt.z,null,I)}}else if(x.isMesh||x.isLine||x.isPoints){const ye=I.isArrayCamera?At:ke;if(!x.frustumCulled||x.intersectsFrustum(ye)){const he=ee.update(x),ve=x.material;if(B&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Rt.copy(x.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Rt.copy(he.boundingSphere.center)),Rt.applyMatrix4(x.matrixWorld).applyMatrix4(ot)),Array.isArray(ve)){const Re=he.groups;for(let Ue=0,qe=Re.length;Ue<qe;Ue++){const Te=Re[Ue],$e=ve[Te.materialIndex];$e&&$e.visible&&R.push(x,he,$e,X,Rt.z,Te,I)}}else ve.visible&&R.push(x,he,ve,X,Rt.z,null,I)}}}const ce=x.children;for(let ye=0,he=ce.length;ye<he;ye++)Nr(ce[ye],I,X,B)}function Jo(x,I,X,B){const{opaque:k,transmissive:ce,transparent:ye}=x;E.setupLightsView(X),gt===!0&&Q.setGlobalState(C.clippingPlanes,X),B&&ie.viewport(ue.copy(B)),k.length>0&&Cs(k,I,X),ce.length>0&&Cs(ce,I,X),ye.length>0&&Cs(ye,I,X),ie.buffers.depth.setTest(!0),ie.buffers.depth.setMask(!0),ie.buffers.color.setMask(!0),ie.setPolygonOffset(!1)}function jo(x,I,X,B){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[B.id]===void 0){const Te=Se.has("EXT_color_buffer_half_float")||Se.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[B.id]=new Nn(1,1,{generateMipmaps:!0,type:Te?zn:an,minFilter:Ki,samples:Math.max(4,Le.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ke.workingColorSpace})}const ce=E.state.transmissionRenderTarget[B.id],ye=B.viewport||ue;ce.setSize(ye.z*C.transmissionResolutionScale,ye.w*C.transmissionResolutionScale);const he=C.getRenderTarget(),ve=C.getActiveCubeFace(),Re=C.getActiveMipmapLevel();C.setRenderTarget(ce),C.getClearColor($),oe=C.getClearAlpha(),oe<1&&C.setClearColor(16777215,.5),C.clear(),Dt&&be.render(X);const Ue=C.toneMapping;C.toneMapping=Jn;const qe=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),E.setupLightsView(B),gt===!0&&Q.setGlobalState(C.clippingPlanes,B),Cs(x,X,B),Ie.updateMultisampleRenderTarget(ce),Ie.updateRenderTargetMipmap(ce),Se.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let $e=0,bt=I.length;$e<bt;$e++){const ft=I[$e],{object:ut,geometry:Bt,material:Ee,group:Zt}=ft;if(Ee.side===$n&&ut.layers.test(B.layers)){const it=Ee.side;Ee.side=Kt,Ee.needsUpdate=!0,el(ut,X,B,Bt,Ee,Zt),Ee.side=it,Ee.needsUpdate=!0,Te=!0}}Te===!0&&(Ie.updateMultisampleRenderTarget(ce),Ie.updateRenderTargetMipmap(ce))}C.setRenderTarget(he,ve,Re),C.setClearColor($,oe),qe!==void 0&&(B.viewport=qe),C.toneMapping=Ue}function Cs(x,I,X){const B=I.isScene===!0?I.overrideMaterial:null;for(let k=0,ce=x.length;k<ce;k++){const ye=x[k],{object:he,geometry:ve,group:Re}=ye;let Ue=ye.material;Ue.allowOverride===!0&&B!==null&&(Ue=B),he.layers.test(X.layers)&&el(he,I,X,ve,Ue,Re)}}function el(x,I,X,B,k,ce){N!==null&&k.isNodeMaterial&&N.setObject(x,k),x.onBeforeRender(C,I,X,B,k,ce),x.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),k.onBeforeRender(C,I,X,B,x,ce),k.transparent===!0&&k.side===$n&&k.forceSinglePass===!1?(k.side=Kt,k.needsUpdate=!0,C.renderBufferDirect(X,I,B,k,x,ce),k.side=Ti,k.needsUpdate=!0,C.renderBufferDirect(X,I,B,k,x,ce),k.side=$n):C.renderBufferDirect(X,I,B,k,x,ce),x.onAfterRender(C,I,X,B,k,ce)}function tl(x){let I=0;for(const X of x)X.texture!==null&&I++;return I}function rs(x,I,X){I.isScene!==!0&&(I=Ot);const B=Pe.get(x),k=E.state.lights,ce=E.state.shadowsArray,ye=k.state.version,he=J.getParameters(x,k.state,ce,I,X,E.state.lightProbeGridArray),ve=J.getProgramCacheKey(he);let Re=B.programs;B.environment=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?I.environment:null,B.fog=I.fog;const Ue=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap;B.envMap=w.get(x.envMap||B.environment,Ue),B.envMapRotation=B.environment!==null&&x.envMap===null?I.environmentRotation:x.envMapRotation,Re===void 0&&(x.addEventListener("dispose",Ve),Re=new Map,B.programs=Re,B.programVariants=new Map);let qe=Re.get(ve);if(qe!==void 0){if(B.currentProgram===qe&&B.lightsStateVersion===ye)return il(x,he),qe}else he.uniforms=J.getUniforms(x),N!==null&&x.isNodeMaterial&&N.build(x,X,he),x.onBeforeCompile(he,C),qe=J.acquireProgram(he,ve),Re.set(ve,qe),B.uniforms=he.uniforms;const Te=B.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Te.clippingPlanes=Q.uniform),il(x,he),B.needsLights=ru(x),B.lightsStateVersion=ye,B.needsLights&&(Te.ambientLightColor.value=k.state.ambient,Te.sunLights.value=k.state.sun,Te.sunLightShadows.value=k.state.sunShadow,Te.directionalLights.value=k.state.directional,Te.directionalLightShadows.value=k.state.directionalShadow,Te.spotLights.value=k.state.spot,Te.spotLightShadows.value=k.state.spotShadow,Te.rectAreaLights.value=k.state.rectArea,Te.ltc_1.value=k.state.rectAreaLTC1,Te.ltc_2.value=k.state.rectAreaLTC2,Te.pointLights.value=k.state.point,Te.pointLightShadows.value=k.state.pointShadow,Te.hemisphereLights.value=k.state.hemi,Te.sunShadowMatrix.value=k.state.sunShadowMatrix,Te.sunShadowCascade.value=k.state.sunShadowCascade,Te.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Te.spotLightMatrix.value=k.state.spotLightMatrix,Te.spotLightMap.value=k.state.spotLightMap,Te.pointShadowMatrix.value=k.state.pointShadowMatrix),B.numLightProbeGrids=tl(E.state.lightProbeGridArray),B.currentProgram=qe,B.uniformsList=null,qe}function nu(x,I,X,B,k){const ce=Pe.get(x),ye=ce.currentProgram.id+","+B+","+k;let he=ce.programVariants.get(ye);return he===void 0?(he=rs(x,I,X),ce.programVariants.set(ye,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=B,ce.toneMapping=k),he}function nl(x){if(x.uniformsList===null){const I=x.currentProgram.getUniforms();x.uniformsList=vr.seqWithValue(I.seq,x.uniforms)}return x.uniformsList}function il(x,I){const X=Pe.get(x);X.outputColorSpace=I.outputColorSpace,X.batching=I.batching,X.batchingColor=I.batchingColor,X.instancing=I.instancing,X.instancingColor=I.instancingColor,X.instancingMorph=I.instancingMorph,X.skinning=I.skinning,X.morphTargets=I.morphTargets,X.morphNormals=I.morphNormals,X.morphColors=I.morphColors,X.morphTargetsCount=I.morphTargetsCount,X.numClippingPlanes=I.numClippingPlanes,X.numIntersection=I.numClipIntersection,X.vertexAlphas=I.vertexAlphas,X.vertexTangents=I.vertexTangents,X.toneMapping=I.toneMapping}function iu(x,I,X,B,k){I.isScene!==!0&&(I=Ot),Ie.resetTextureUnits();const ce=I.fog,ye=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?I.environment:null,he=K===null?C.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ke.workingColorSpace,ve=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Re=w.get(B.envMap||ye,ve),Ue=B.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qe=!!X.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Te=!!X.morphAttributes.position,$e=!!X.morphAttributes.normal,bt=!!X.morphAttributes.color;let ft=Jn;B.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(ft=C.toneMapping);const ut=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Bt=ut!==void 0?ut.length:0,Ee=Pe.get(B),Zt=E.state.lights;if(gt===!0&&(jt===!0||x!==j)){const _t=x===j&&B.id===W;Q.setState(B,x,_t)}let it=!1,fi=!1;B.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Zt.state.version||k.isBatchedMesh&&Ee.batching===!1||!k.isBatchedMesh&&Ee.batching===!0||k.isBatchedMesh&&Ee.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&Ee.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&Ee.instancing===!1||!k.isInstancedMesh&&Ee.instancing===!0||k.isSkinnedMesh&&Ee.skinning===!1||!k.isSkinnedMesh&&Ee.skinning===!0||k.isInstancedMesh&&Ee.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ee.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ee.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ee.instancingMorph===!1&&k.morphTexture!==null||Ee.envMap!==Re||B.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Q.numPlanes||Ee.numIntersection!==Q.numIntersection)||Ee.vertexAlphas!==Ue||Ee.vertexTangents!==qe||Ee.morphTargets!==Te||Ee.morphNormals!==$e||Ee.morphColors!==bt||Ee.morphTargetsCount!==Bt||Ee.numLightProbeGrids!==tl(E.state.lightProbeGridArray)?it=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==ft)&&(fi=!0):(it=!0,Ee.__version=B.version);let zt=Ee.currentProgram;(it===!0||fi===!0)&&(zt=fi===!0?nu(B,I,k,he,ft):rs(B,I,k),N&&B.isNodeMaterial&&N.onUpdateProgram(B,zt,Ee));let Ls=!1,ii=!1,pi=!1;const et=zt.getUniforms(),Ft=Ee.uniforms;if(ie.useProgram(zt.program)&&(Ls=!0,ii=!0,pi=!0),B.id!==W&&(W=B.id,ii=!0),Ls||j!==x){ie.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),et.setValue(T,"projectionMatrix",x.projectionMatrix),et.setValue(T,"viewMatrix",x.matrixWorldInverse);const It=et.map.cameraPosition;It!==void 0&&It.setValue(T,en.setFromMatrixPosition(x.matrixWorld)),Le.logarithmicDepthBuffer&&et.setValue(T,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&et.setValue(T,"isOrthographic",x.isOrthographicCamera===!0),j!==x&&(j=x,ii=!0,pi=!0)}if(Ee.needsLights&&(Zt.state.sunShadowMap.length>0&&et.setValue(T,"sunShadowMap",Zt.state.sunShadowMap,Ie),Zt.state.directionalShadowMap.length>0&&et.setValue(T,"directionalShadowMap",Zt.state.directionalShadowMap,Ie),Zt.state.spotShadowMap.length>0&&et.setValue(T,"spotShadowMap",Zt.state.spotShadowMap,Ie),Zt.state.pointShadowMap.length>0&&et.setValue(T,"pointShadowMap",Zt.state.pointShadowMap,Ie)),k.isSkinnedMesh){et.setOptional(T,k,"bindMatrix"),et.setOptional(T,k,"bindMatrixInverse");const _t=k.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),et.setValue(T,"boneTexture",_t.boneTexture,Ie))}k.isBatchedMesh&&(et.setOptional(T,k,"batchingTexture"),et.setValue(T,"batchingTexture",k._matricesTexture,Ie),et.setOptional(T,k,"batchingIdTexture"),et.setValue(T,"batchingIdTexture",k._indirectTexture,Ie),et.setOptional(T,k,"batchingColorTexture"),k._colorsTexture!==null&&et.setValue(T,"batchingColorTexture",k._colorsTexture,Ie));const gn=X.morphAttributes;if((gn.position!==void 0||gn.normal!==void 0||gn.color!==void 0)&&L.update(k,X,zt),(ii||Ee.receiveShadow!==k.receiveShadow)&&(Ee.receiveShadow=k.receiveShadow,et.setValue(T,"receiveShadow",k.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&I.environment!==null&&(Ft.envMapIntensity.value=I.environmentIntensity),Ft.dfgLUT!==void 0&&(Ft.dfgLUT.value=tg()),ii){if(et.setValue(T,"toneMappingExposure",C.toneMappingExposure),Ee.needsLights&&su(Ft,pi),ce&&B.fog===!0&&re.refreshFogUniforms(Ft,ce),re.refreshMaterialUniforms(Ft,B,fe,Ae,E.state.transmissionRenderTarget[x.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const _t=y;let It=0;for(const wn of E.state.lightProbeGridArray)wn.texture!==null&&(_t.textures[It]=wn.texture,_t.min[It]=wn.boundingBox.min,_t.max[It]=wn.boundingBox.max,_t.resolution[It]=wn.resolution,_t.intensity[It]=wn.intensity,It++);for(const wn in _t)_t[wn].length=It;Ft.probesSH.value=_t.textures,Ft.probesMin.value=_t.min,Ft.probesMax.value=_t.max,Ft.probesResolution.value=_t.resolution,Ft.probesIntensity.value=_t.intensity}vr.upload(T,nl(Ee),Ft,Ie)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(vr.upload(T,nl(Ee),Ft,Ie),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&et.setValue(T,"center",k.center),et.setValue(T,"modelViewMatrix",k.modelViewMatrix),et.setValue(T,"normalMatrix",k.normalMatrix),et.setValue(T,"modelMatrix",k.matrixWorld),B.uniformsGroups!==void 0){const _t=B.uniformsGroups;for(let It=0,wn=_t.length;It<wn;It++){const rl=_t[It];me.update(rl,zt),me.bind(rl,zt)}}return zt}function su(x,I){x.ambientLightColor.needsUpdate=I,x.sunLights.needsUpdate=I,x.sunLightShadows.needsUpdate=I,x.directionalLights.needsUpdate=I,x.directionalLightShadows.needsUpdate=I,x.pointLights.needsUpdate=I,x.pointLightShadows.needsUpdate=I,x.spotLights.needsUpdate=I,x.spotLightShadows.needsUpdate=I,x.rectAreaLights.needsUpdate=I,x.hemisphereLights.needsUpdate=I}function ru(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(x,I,X){const B=Pe.get(x);B.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Pe.get(x.texture).__webglTexture=I,Pe.get(x.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:X,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,I){const X=Pe.get(x);X.__webglFramebuffer=I,X.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(x,I=0,X=0){K=x,Y=I,F=X;let B=null,k=!1,ce=!1;if(x){const he=Pe.get(x);if(he.__useDefaultFramebuffer!==void 0){ie.bindFramebuffer(T.FRAMEBUFFER,he.__webglFramebuffer),ue.copy(x.viewport),xe.copy(x.scissor),He=x.scissorTest,ie.viewport(ue),ie.scissor(xe),ie.setScissorTest(He),W=-1;return}else if(he.__webglFramebuffer===void 0)Ie.setupRenderTarget(x);else if(he.__hasExternalTextures)Ie.rebindTextures(x,Pe.get(x.texture).__webglTexture,Pe.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const Ue=x.depthTexture;if(he.__boundDepthTexture!==Ue){if(Ue!==null&&Pe.has(Ue)&&(x.width!==Ue.image.width||x.height!==Ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ie.setupDepthRenderbuffer(x)}}const ve=x.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ce=!0);const Re=Pe.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Re[I])?B=Re[I][X]:B=Re[I],k=!0):x.samples>0&&Ie.useMultisampledRTT(x)===!1?B=Pe.get(x).__webglMultisampledFramebuffer:Array.isArray(Re)?B=Re[X]:B=Re,ue.copy(x.viewport),xe.copy(x.scissor),He=x.scissorTest}else ue.copy(Ce).multiplyScalar(fe).round(),xe.copy(tt).multiplyScalar(fe).round(),He=at;if(X!==0&&(B=P),ie.bindFramebuffer(T.FRAMEBUFFER,B)&&ie.drawBuffers(x,B),ie.viewport(ue),ie.scissor(xe),ie.setScissorTest(He),k){const he=Pe.get(x.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_CUBE_MAP_POSITIVE_X+I,he.__webglTexture,X)}else if(ce){const he=I;for(let ve=0;ve<x.textures.length;ve++){const Re=Pe.get(x.textures[ve]);T.framebufferTextureLayer(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0+ve,Re.__webglTexture,X,he)}}else if(x!==null&&X!==0){const he=Pe.get(x.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,he.__webglTexture,X)}W=-1};function sl(x){const I=Pe.get(x);return(I.__readFormat!==x.format||I.__readType!==x.type)&&(I.__readFormat=x.format,I.__readType=x.type,I.__formatReadable=Le.textureFormatReadable(x.format),I.__typeReadable=Le.textureTypeReadable(x.type)),I}this.readRenderTargetPixels=function(x,I,X,B,k,ce,ye,he=0){if(!(x&&x.isWebGLRenderTarget)){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Pe.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve){const Re=ie.getBoundFramebuffer(T.READ_FRAMEBUFFER);ie.bindFramebuffer(T.READ_FRAMEBUFFER,ve);try{const Ue=x.textures[he],qe=Ue.format,Te=Ue.type;x.textures.length>1&&T.readBuffer(T.COLOR_ATTACHMENT0+he);const $e=sl(Ue);if($e.__formatReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if($e.__typeReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=x.width-B&&X>=0&&X<=x.height-k&&T.readPixels(I,X,B,k,se.convert(qe),se.convert(Te),ce)}finally{ie.bindFramebuffer(T.READ_FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(x,I,X,B,k,ce,ye,he=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Pe.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve)if(I>=0&&I<=x.width-B&&X>=0&&X<=x.height-k){const Re=ie.getBoundFramebuffer(T.READ_FRAMEBUFFER);ie.bindFramebuffer(T.READ_FRAMEBUFFER,ve);const Ue=x.textures[he],qe=Ue.format,Te=Ue.type;x.textures.length>1&&T.readBuffer(T.COLOR_ATTACHMENT0+he);const $e=sl(Ue);if($e.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if($e.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const bt=T.createBuffer();T.bindBuffer(T.PIXEL_PACK_BUFFER,bt),T.bufferData(T.PIXEL_PACK_BUFFER,ce.byteLength,T.STREAM_READ),T.readPixels(I,X,B,k,se.convert(qe),se.convert(Te),0),T.bindBuffer(T.PIXEL_PACK_BUFFER,null),ie.bindFramebuffer(T.READ_FRAMEBUFFER,Re);const ft=T.fenceSync(T.SYNC_GPU_COMMANDS_COMPLETE,0);return T.flush(),await gd(T,ft,4),T.bindBuffer(T.PIXEL_PACK_BUFFER,bt),T.getBufferSubData(T.PIXEL_PACK_BUFFER,0,ce),T.bindBuffer(T.PIXEL_PACK_BUFFER,null),T.deleteBuffer(bt),T.deleteSync(ft),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,I=null,X=0){const B=Math.pow(2,-X),k=Math.floor(x.image.width*B),ce=Math.floor(x.image.height*B),ye=I!==null?I.x:0,he=I!==null?I.y:0;Ie.setTexture2D(x,0),ie.activeTexture(T.TEXTURE0),T.copyTexSubImage2D(T.TEXTURE_2D,X,0,0,ye,he,k,ce),ie.unbindTexture()},this.copyTextureToTexture=function(x,I,X=null,B=null,k=0,ce=0){let ye,he,ve,Re,Ue,qe,Te,$e,bt;const ft=x.isCompressedTexture?x.mipmaps[ce]:x.image;if(X!==null)ye=X.max.x-X.min.x,he=X.max.y-X.min.y,ve=X.isBox3?X.max.z-X.min.z:1,Re=X.min.x,Ue=X.min.y,qe=X.isBox3?X.min.z:0;else{const et=Math.pow(2,-k);ye=Math.floor(x.width*et),he=Math.floor(x.height*et),x.isDataArrayTexture?ve=ft.depth:x.isData3DTexture?ve=Math.floor(ft.depth*et):ve=1,Re=0,Ue=0,qe=0}B!==null?(Te=B.x,$e=B.y,bt=B.z):(Te=0,$e=0,bt=0);const ut=se.convert(I.format),Bt=se.convert(I.type);let Ee;I.isData3DTexture?(Ie.setTexture3D(I,0),Ee=T.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Ie.setTexture2DArray(I,0),Ee=T.TEXTURE_2D_ARRAY):(Ie.setTexture2D(I,0),Ee=T.TEXTURE_2D),ie.activeTexture(T.TEXTURE0),ie.pixelStorei(T.UNPACK_FLIP_Y_WEBGL,I.flipY),ie.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),ie.pixelStorei(T.UNPACK_ALIGNMENT,I.unpackAlignment);const Zt=ie.getParameter(T.UNPACK_ROW_LENGTH),it=ie.getParameter(T.UNPACK_IMAGE_HEIGHT),fi=ie.getParameter(T.UNPACK_SKIP_PIXELS),zt=ie.getParameter(T.UNPACK_SKIP_ROWS),Ls=ie.getParameter(T.UNPACK_SKIP_IMAGES);ie.pixelStorei(T.UNPACK_ROW_LENGTH,ft.width),ie.pixelStorei(T.UNPACK_IMAGE_HEIGHT,ft.height),ie.pixelStorei(T.UNPACK_SKIP_PIXELS,Re),ie.pixelStorei(T.UNPACK_SKIP_ROWS,Ue),ie.pixelStorei(T.UNPACK_SKIP_IMAGES,qe);const ii=x.isDataArrayTexture||x.isData3DTexture,pi=I.isDataArrayTexture||I.isData3DTexture;if(x.isDepthTexture){const et=Pe.get(x),Ft=Pe.get(I),gn=Pe.get(et.__renderTarget),_t=Pe.get(Ft.__renderTarget);ie.bindFramebuffer(T.READ_FRAMEBUFFER,gn.__webglFramebuffer),ie.bindFramebuffer(T.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let It=0;It<ve;It++)ii&&(T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Pe.get(x).__webglTexture,k,qe+It),T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Pe.get(I).__webglTexture,ce,bt+It)),T.blitFramebuffer(Re,Ue,Re+ye,Ue+he,Te,$e,Te+ye,$e+he,T.DEPTH_BUFFER_BIT,T.NEAREST);ie.bindFramebuffer(T.READ_FRAMEBUFFER,null),ie.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else if(k!==0||x.isRenderTargetTexture||Pe.has(x)){const et=Pe.get(x),Ft=Pe.get(I);ie.bindFramebuffer(T.READ_FRAMEBUFFER,z),ie.bindFramebuffer(T.DRAW_FRAMEBUFFER,V);for(let gn=0;gn<ve;gn++)ii?T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,et.__webglTexture,k,qe+gn):T.framebufferTexture2D(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,et.__webglTexture,k),pi?T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Ft.__webglTexture,ce,bt+gn):T.framebufferTexture2D(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,Ft.__webglTexture,ce),k!==0?T.blitFramebuffer(Re,Ue,Re+ye,Ue+he,Te,$e,Te+ye,$e+he,T.COLOR_BUFFER_BIT,T.NEAREST):pi?T.copyTexSubImage3D(Ee,ce,Te,$e,bt+gn,Re,Ue,ye,he):T.copyTexSubImage2D(Ee,ce,Te,$e,Re,Ue,ye,he);ie.bindFramebuffer(T.READ_FRAMEBUFFER,null),ie.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else pi?x.isDataTexture||x.isData3DTexture?T.texSubImage3D(Ee,ce,Te,$e,bt,ye,he,ve,ut,Bt,ft.data):I.isCompressedArrayTexture?T.compressedTexSubImage3D(Ee,ce,Te,$e,bt,ft.width,ft.height,ve,ut,ft.data):T.texSubImage3D(Ee,ce,Te,$e,bt,ye,he,ve,ut,Bt,ft):x.isDataTexture?T.texSubImage2D(T.TEXTURE_2D,ce,Te,$e,ye,he,ut,Bt,ft.data):x.isCompressedTexture?T.compressedTexSubImage2D(T.TEXTURE_2D,ce,Te,$e,ft.width,ft.height,ut,ft.data):T.texSubImage2D(T.TEXTURE_2D,ce,Te,$e,ye,he,ut,Bt,ft);ie.pixelStorei(T.UNPACK_ROW_LENGTH,Zt),ie.pixelStorei(T.UNPACK_IMAGE_HEIGHT,it),ie.pixelStorei(T.UNPACK_SKIP_PIXELS,fi),ie.pixelStorei(T.UNPACK_SKIP_ROWS,zt),ie.pixelStorei(T.UNPACK_SKIP_IMAGES,Ls),ce===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&T.generateMipmap(Ee),ie.unbindTexture()},this.initRenderTarget=function(x){Pe.get(x).__webglFramebuffer===void 0&&Ie.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Ie.setTextureCube(x,0):x.isData3DTexture?Ie.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Ie.setTexture2DArray(x,0):Ie.setTexture2D(x,0),ie.unbindTexture()},this.resetState=function(){Y=0,F=0,K=null,ie.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}}function fc(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new nn;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){const u=i[h];let d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in u.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(u.attributes[g]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in u.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(u.morphAttributes[g]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=u.index.count;else if(u.attributes.position!==void 0)g=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(t){let h=0;const u=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(const h in r){const u=pc(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let S=0;S<a[h].length;++S)f.push(a[h][S][d]);const g=pc(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function pc(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const u=h.isInterleavedBufferAttribute?on:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const a=new e(r),o=new Fn(a,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const u=l/t;for(let d=0,f=h.count;d<f;d++)for(let g=0;g<t;g++){const S=h.getComponent(d,g);o.setComponent(d+u,g,S)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}const ig=new Float64Array(1);new Int32Array(ig.buffer);const Tt=Math.PI,Ye=Tt/2,pn=2*Tt,je=[-1,1],ho=36,uo=92,Fh=89,sg=74,rg=72,ko=85,ga={1:{sky:["#4AA4E6","#9AD5F7","#FFE4A3","#fffdf0","#d6ecfb"],fog:16111264,sand:14988404,cliff:[12343089,14248760,15238475,13196339,16101741],mesa:[12078628,13525302,14248760,15038276,16360543],far:[14248760,14383167],rocks:[11884081,14317893,13465415,15906935],cactus:[5408054,6003258,8960062,11784017],fence:[8471591,15314792,11956286],grass:[12951610,9932852]},2:{sky:["#3B9ED8","#7adeef","#FFE8B5","#fffdec","#b9e8ed"],fog:16771253,sand:15517576,cliff:[10705956,13204011,14654274,12086314,16763504],mesa:[10114332,11627047,13204011,14654274,15971933],far:[13204011,13863478],rocks:[9983269,14192951,11428913,16765824],cactus:[4681819,6723193,10009467,12834970],fence:[8537372,16764805,10708020],grass:[12232791,9672020]},3:{sky:["#5C6BC0","#F48FB1","#FFB74D","#ffdbc6","#e0848d"],fog:16764032,sand:14064226,cliff:[9318432,11944492,14048058,10699048,16752463],mesa:[8332826,9974818,11944492,14048058,16220232],far:[11944492,13127991],rocks:[8793893,13521715,11356982,16426848],cactus:[3756356,5731648,9545024,14466138],fence:[6565673,16756564,10048308],grass:[14850370,11691317]},4:{sky:["#374A7A","#E8824E","#FFD580","#ffc580","#bd6863"],fog:16766336,sand:12094819,cliff:[3617859,4867670,6380398,4734536,15243848],mesa:[3025720,4341328,4867670,6380398,15243848],far:[4867670,6380398],rocks:[3420221,6444906,5456980,15243848],cactus:[2373691,3825752,7836499,14988379],fence:[4599862,16297292,7751221],grass:[13931330,9786674]}},xr=i=>"#"+i.toString(16).padStart(6,"0"),mc=[.24,.54,.81,.94,1],Vo=[0,-1,1],fo=[0],ag=[-.203,.203],og=[-.243,.243],lg=[0,1.03,1.35,1.14,1.49],gc=[-1.13,1.08],_c=[.461,-.725],cg=[.086,.494,1.415,1.874],Oh=[.611,1.372],En=2367275,Dn=2042167,pt=4608872,Pt=10333889,ns=14937848,Je=16436245,ln=14124838,mt=16776162,bn=5438207,Ts=9633655,Hh=14427686,On=i=>(i-1)*Hn,Bh=i=>(i.visualLaneX??i.lane-1)*Hn,Et=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),fn=(i,e)=>(i%e+e)%e,In=(i,e,t)=>i+(e-i)*t;function nt(i){const e=Math.sin(i*17.347+13.8)*49312.837;return e-Math.floor(e)}function Ei(i,e,t,n){const s=n?n.image:document.createElement("canvas");if(s.width=i,s.height=e,t(s.getContext("2d",{willReadFrequently:!0})),n)return n.needsUpdate=!0,n;const r=new Wd(s);return r.colorSpace=Yt,r.anisotropy=i===256?4:1,r}function vc(i,e){const t=i.createLinearGradient(0,0,0,260);t.addColorStop(0,e[0]),t.addColorStop(.56,e[1]),t.addColorStop(1,e[2]),i.fillStyle=t,i.fillRect(0,0,2048,768);for(let n=0;n<14;n++){i.save(),i.translate(80+n%7*300+(n>6?97:0),65+(n>6?85:0)+nt(n)*35);const s=(.6+.55*nt(n+4))*(n>6?.55:1);i.scale(s,s);for(let r=0;r<2;r++){i.fillStyle=r?e[3]:e[4],i.beginPath();for(const[a,o]of[[-65,20],[-32,37],[4,52],[46,29],[77,15]])i.moveTo(a+o,0),i.arc(a,0,o*(.93+.17*nt(n+a)),Tt,pn);i.ellipse(0,-1,110,7,0,0,pn),i.fill(),i.translate(5,-8),i.scale(.94,1)}i.restore()}}function xc(i){const e=Ei(1024,1024,t=>{if(t.fillStyle=i?"#51535B":"#E4B474",t.fillRect(0,0,1024,1024),i){const n=t.createLinearGradient(0,0,1024,0);for(let s=0;s<=12;s++)n.addColorStop(s/12,"rgba(232,172,108,"+(s%2?.16:.25)+")");t.fillStyle=n,t.fillRect(0,0,1024,1024)}for(let n=0;n<24e3;n++){const s=n>700;t.fillStyle=n%2?"rgba(44,18,24,.085)":"rgba(255,233,174,.11)",t.fillRect(nt(n)*1024,nt(n+55)*1024,s?2:nt(n+3)*(i?5:26),s?2:nt(n+7)*(i?90:7))}if(i){t.fillStyle="#fff8e2";for(const n of je){t.fillRect(504+n*476,0,16,1024);const s=512+n*Hn/2*1024/10.4;t.fillRect(s-10,0,20,462)}}});return e.wrapS=e.wrapT=Ss,e.anisotropy=2,e}function hg(){return Ei(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);for(const[t,n]of[[0,1],[.27,.58],[.6,.17],[1,0]])e.addColorStop(t,"rgba(255,255,255,"+n+")");i.fillStyle=e,i.fillRect(0,0,128,128)})}const Mc={A:"M0 59 L15 1 H23 L38 59 M7 40 H31",B:"M0 0 V59 H22 Q39 59 38 43 Q38 30 22 29 H0 H22 Q36 29 36 15 Q36 0 22 0 Z",C:"M37 12 Q36 0 19 0 Q0 0 0 18 V41 Q0 59 19 59 Q36 59 37 47",D:"M0 0 V59 H18 Q38 59 38 38 V21 Q38 0 18 0 Z",E:"M36 0 H0 V59 H36 M0 29 H29",F:"M36 0 H0 V59 M0 29 H29",G:"M36 10 Q33 0 18 0 Q0 0 0 17 V42 Q0 59 19 59 Q37 59 37 43 V32 H23",H:"M0 0 V59 M0 29 H37 M37 0 V59",I:"M6 0 H31 M19 0 V59 M6 59 H31",K:"M0 0 V59 M36 0 L0 35 M13 22 L37 59",L:"M0 0 V59 H36",M:"M0 59 V0 L19 35 L38 0 V59",N:"M0 59 V0 L38 59 V0",O:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z",P:"M0 59 V0 H21 Q38 0 38 18 Q38 36 21 36 H0",R:"M0 59 V0 H21 Q38 0 38 17 Q38 33 21 33 H0 M18 33 L38 59",S:"M36 9 Q34 0 18 0 Q0 0 0 14 Q0 25 18 29 Q38 33 38 45 Q38 59 18 59 Q4 59 0 50",T:"M0 0 H38 M19 0 V59",U:"M0 0 V42 Q0 59 19 59 Q38 59 38 42 V0",V:"M0 0 L19 59 L38 0",Y:"M0 0 L19 31 L38 0 M19 31 V59",Z:"M0 0 H38 L0 59 H38",W:"M0 0 L5 59 L19 31 L33 59 L38 0",X:"M0 0 L38 59 M38 0 L0 59",0:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z M5 50 L32 9",1:"M4 12 L21 0 V59 M6 59 H36",2:"M0 12 Q3 0 19 0 Q38 0 38 15 Q38 25 18 39 L0 53 V59 H38",3:"M0 5 Q6 0 19 0 Q37 0 37 14 Q37 29 19 29 H12 H19 Q38 29 38 44 Q38 59 19 59 Q6 59 0 54",4:"M31 59 V0 H24 L0 37 V42 H38",5:"M37 0 H3 L0 27 H19 Q38 27 38 43 Q38 59 19 59 Q6 59 0 53",6:"M36 5 Q30 0 19 0 Q0 0 0 24 V43 Q0 59 19 59 Q38 59 38 43 Q38 27 19 27 H0",7:"M0 0 H38 L11 59",8:"M19 29 Q1 29 1 14 Q1 0 19 0 Q37 0 37 14 Q37 29 19 29 Q0 29 0 44 Q0 59 19 59 Q38 59 38 44 Q38 29 19 29",9:"M1 54 Q7 59 19 59 Q38 59 38 35 V16 Q38 0 19 0 Q0 0 0 16 Q0 32 19 32 H38","/":"M3 61 L35 -2","+":"M0 29 H38 M19 8 V50","·":"M19 29 V30","!":"M19 0 V35 M19 56 V59",x:"M3 20 L35 58 M3 58 L35 20"};function Sc(i,e,t,n){const s=Math.max(240,i.length*54),r=126,a=e==="callout"?.5:e==="gate"?.42:1;return Ei(s*a,r*a,o=>{o.scale(a,a);const l=e==="gate";if(l)o.fillStyle="#38bdf8",o.fillRect(0,0,s,r),o.fillStyle="#0f172a",o.fillRect(9,9,s-18,r-18);else if(e==="finish"){o.fillStyle="#5a2a21",o.fillRect(0,0,s,r),o.fillStyle="#ffcf64",o.fillRect(5,5,s-10,r-10);const u=o.createLinearGradient(0,0,0,r);u.addColorStop(0,"#fb7643"),u.addColorStop(1,"#aa2b2a"),o.fillStyle=u,o.fillRect(11,11,s-22,r-22)}const c=new Path2D;let h=0;for(const u of i)Mc[u]&&c.addPath(new Path2D(Mc[u]),new DOMMatrix().translate(h,0)),h+=u===" "?31:l?65:60;o.translate(l?26:33,28),o.scale(l?(s-52)/(h-27):(s-66)/(h-22),l?1.18:1.13),l||o.transform(1,0,-.043,1,1,0),o.lineJoin=o.lineCap="round",o.strokeStyle=l?"#020617":"#291e26",o.lineWidth=e==="callout"?29:24,o.translate(0,4),o.stroke(c),o.translate(0,-4),o.stroke(c),o.strokeStyle=xr(t),o.lineWidth=l?16:14,o.stroke(c)},n)}function ug(i){return Ei(256,256,e=>{switch(i){case"fire":e.lineJoin="round",e.lineWidth=15,e.strokeStyle="#401e21",e.fillStyle="#ffdf36",e.beginPath(),e.moveTo(128,18),e.lineTo(241,227),e.lineTo(15,227),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#53201b",e.fill(new Path2D("M125 202 Q70 189 98 133 L111 158 Q132 134 121 84 Q163 113 145 149 L163 131 Q186 187 125 202"));break;case"ammo":e.fillStyle="#f0ffd4";for(let t=0;t<3;t++)e.save(),e.translate(t*76,t===1?0:15),e.fill(new Path2D("M30 82 Q30 38 52 13 Q74 38 74 82 Z M30 91 H74 V195 H30 Z M28 203 H76 V221 H28 Z")),e.restore();break;case"stripes":e.fillStyle="#18181B",e.fillRect(0,0,256,256),e.fillStyle="#FACC15",e.transform(1,0,-.14,1,0,0);for(let t=0;t<320;t+=64)e.fillRect(t,0,34,256);break;case"chevron":e.fillStyle="white",e.fill(new Path2D("M6 136 L128 12 L250 136 V235 L128 111 L6 235 Z"));break;case"shift":{const t=new Path2D("M18 28 H83 L166 128 L83 228 H18 L96 128 Z M110 28 H166 L244 128 L166 228 H110 L190 128 Z");e.lineJoin="round",e.lineWidth=21,e.strokeStyle="#451e0e",e.stroke(t),e.fillStyle="#ffae00",e.fill(t),e.lineWidth=8,e.strokeStyle="#fff878",e.stroke(t);break}case"beacon":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#ff830000"],[.08,"#ff9d00ae"],[.11,"#fff39e"],[.15,"#ffcc00"],[.17,"#ffad004d"],[.5,"#ffc4002d"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,256,256);break}case"reticle":e.translate(128,128),e.beginPath(),e.arc(0,0,82,0,pn);for(let t=0;t<4;t++)e.moveTo(38,0),e.lineTo(123,0),e.rotate(Ye);e.lineWidth=33,e.strokeStyle="#803116",e.stroke(),e.lineWidth=21,e.strokeStyle="#ffdb18",e.stroke(),e.lineWidth=7,e.strokeStyle="#fffbc7",e.stroke(),e.fillStyle="#fff8af",e.fillRect(-14,-14,28,28);break;case"wave":{const t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(.65,"#ec103500"),t.addColorStop(.84,"#ff173c"),t.addColorStop(.89,"#ffac00"),t.addColorStop(.93,"#fff4a1"),t.addColorStop(.95,"#ffc012"),t.addColorStop(1,"#ff763500"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"upgrade":e.strokeStyle="#20312a",e.lineWidth=16,e.lineJoin="round",e.fillStyle="#adff76";for(const t of["M10 141 H146 V189 H75 L55 239 H20 L36 189 H10 Z","M115 91 L181 23 L247 91 H210 V205 H156 V91 Z"]){const n=new Path2D(t);e.stroke(n),e.fill(n)}break;case"flag":for(let t=0;t<4;t++)for(let n=0;n<4;n++)e.fillStyle=(t+n)%2?"#fff9df":"#221e29",e.fillRect(t*64,n*64,64,64);break;case"curtain":{const t=e.createLinearGradient(0,0,256,0);t.addColorStop(0,"white"),t.addColorStop(.5,"#ffffff32"),t.addColorStop(1,"white"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"star":e.translate(128,128),e.fillStyle="white",e.beginPath();for(let t=0;t<16;t++){const n=t%2?24:t%4?72:126;e.lineTo(Math.sin(t*Tt/8)*n,Math.cos(t*Tt/8)*n)}e.fill()}})}function bc(i,e){const t=new Tn({uniforms:{haze:{value:e}},vertexShader:`
      uniform vec3 haze;
      varying vec3 tint;
      void main() {
        mat3 basis = mat3(instanceMatrix);
        vec3 n = normalize(basis * (normal / max(vec3(.000001), vec3(
          dot(basis[0],basis[0]), dot(basis[1],basis[1]), dot(basis[2],basis[2])))));
        vec4 p = instanceMatrix * vec4(position, 1.);
        #ifdef OUTLINE
          p.xyz += normalize(basis * position + n * .34) * min(.021, length(basis[0])*.05);
          tint = vec3(.135,.103,.148);
        #else
          float sun = dot(n, normalize(vec3(-.64,.9,.46)));
          float band = smoothstep(-.12,.14,sun);
          vec3 light = mix(vec3(.69,.66,.73),vec3(.98,.96,.92),band)
                      + .15 * max(0.,sun) + .055 * n.y;
          float spec = smoothstep(.91,.995, dot(n, normalize(vec3(-.42,.75,.68))));
          tint = instanceColor * light + vec3(.115,.1,.071)*spec;
        #endif
        vec4 mv = modelViewMatrix * p;
        tint = mix(tint, haze, smoothstep(${ho}.,124.,-mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"});return i&&(t.side=Kt,t.defines={OUTLINE:1}),t}class yc{constructor(e,t,n,s,r){G(this,"matrixRange",{start:0,count:0});G(this,"colorRange",{start:0,count:0});G(this,"surface");G(this,"rim");G(this,"alpha");this.geometry=t;const a=this.surface=new lo(t,n,r);if(a.instanceMatrix.setUsage(qi),a.setColorAt(0,new Ze),a.instanceColor.setUsage(qi),a.frustumCulled=!1,a.count=0,e.add(a),n.transparent&&(this.alpha=new oo(new Float32Array(r),1).setUsage(qi),t.setAttribute("opacity",this.alpha),a.renderOrder=n.depthTest?n.blending===xs?4:1:5),s){const o=this.rim=new lo(t,s,1);o.instanceMatrix=a.instanceMatrix,o.frustumCulled=!1,o.count=0,e.add(o)}}useLambert(e,t){this.alpha||(this.surface.material=e,this.rim&&(this.rim.visible=t))}append(e,t,n=1){const s=this.surface;s.count>=s.instanceMatrix.count||(this.alpha?.setX(s.count,n),s.setMatrixAt(s.count,e),s.setColorAt(s.count++,t))}flush(e){const t=this.surface;this.rim&&(this.rim.count=t.count),t.visible=t.count>0,t.count&&(e&&!this.alpha&&(t.visible=!e.append(t),!t.visible&&!this.rim?.visible)||(this.alpha&&(this.alpha.needsUpdate=!0),this.matrixRange.count=t.count*16,this.colorRange.count=t.count*3,t.instanceMatrix.updateRanges[0]=this.matrixRange,t.instanceColor.updateRanges[0]=this.colorRange,t.instanceMatrix.needsUpdate=t.instanceColor.needsUpdate=!0))}reset(){this.surface.count=0}dispose(){this.alpha&&this.surface.material.dispose(),this.surface.geometry.dispose(),this.surface.dispose(),this.rim?.dispose()}}class dg{constructor(e){G(this,"geometry",new nn);G(this,"material",new Mh({vertexColors:!0}));G(this,"vertices",new Od(new Float32Array(49152*9),9).setUsage(qi));G(this,"indices",new Io(98304,1).setUsage(qi));G(this,"vertexRange",{start:0,count:0});G(this,"indexRange",{start:0,count:0});this.geometry.setAttribute("position",new vs(this.vertices,3,0)),this.geometry.setAttribute("normal",new vs(this.vertices,3,3)),this.geometry.setAttribute("color",new vs(this.vertices,3,6)),this.geometry.setIndex(this.indices);const t=new cn(this.geometry,this.material);t.frustumCulled=!1,e.add(t)}append(e){const t=e.geometry,n=t.attributes.position.array,s=t.attributes.normal.array,r=t.attributes.color?.array,a=t.index?.array,o=a?a.length:n.length/3,l=e.instanceMatrix.array,c=e.instanceColor.array,h=this.vertices.array,u=this.indices.array;let d=this.vertexRange.count,f=this.indexRange.count;if(d+e.count*n.length*3>h.length||f+e.count*o>u.length)return!1;for(let g=0;g<e.count;g++){const S=d/9;if(a)for(let P=0;P<o;P++)u[f++]=S+a[P];else for(let P=0;P<o;P++)u[f++]=S+P;const _=16*g,m=l[_],M=l[_+1],A=l[_+2],y=l[_+4],R=l[_+5],E=l[_+6],p=l[_+8],b=l[_+9],D=l[_+10],C=1/(m*m+M*M+A*A),U=1/(y*y+R*R+E*E),N=1/(p*p+b*b+D*D);for(let P=0;P<n.length;P+=3){const z=n[P],V=n[P+1],Y=n[P+2];h[d++]=m*z+y*V+p*Y+l[_+12],h[d++]=M*z+R*V+b*Y+l[_+13],h[d++]=A*z+E*V+D*Y+l[_+14];const F=s[P]*C,K=s[P+1]*U,W=s[P+2]*N;h[d++]=m*F+y*K+p*W,h[d++]=M*F+R*K+b*W,h[d++]=A*F+E*K+D*W,h[d++]=r?r[P]:c[3*g],h[d++]=r?r[P+1]:c[3*g+1],h[d++]=r?r[P+2]:c[3*g+2]}}return this.vertexRange.count=d,this.indexRange.count=f,!0}flush(){this.geometry.setDrawRange(0,this.indexRange.count),this.vertices.updateRanges[0]=this.vertexRange,this.indices.updateRanges[0]=this.indexRange,this.vertices.needsUpdate=this.indices.needsUpdate=!0}reset(){this.vertexRange.count=this.indexRange.count=0}dispose(){this.geometry.dispose(),this.material.dispose()}}const fg=new O(0,1,0);function pg(){const i=[],e=[],t=[];for(let a=0;a<8;a++)for(let o=0;o<3;o++)for(let l=0;l<3;l++){const c=a&1<<l?1:-1;i.push(c*(l===o?.5:.399)),e.push(c*(l===o?1:.176))}const n=a=>new O().fromArray(i,3*a);function s(a,o,l){const c=n(a);n(o).sub(c).cross(n(l).sub(c)).dot(c)>0?t.push(a,o,l):t.push(a,l,o)}for(let a=0;a<8;a++){s(3*a,3*a+1,3*a+2);for(let o=0;o<3;o++){const l=(o+1)%3,c=(o+2)%3;if(!(a&1<<o)){const h=3*a,u=3*(a|1<<o);s(h+l,h+c,u+l),s(h+c,u+c,u+l)}if(a===0||a===1<<o){const h=3*a+o,u=3*(1<<l),d=3*(1<<c);s(h,h+u,h+d),s(h+u,h+u+d,h+d)}}}const r=new nn;return r.setAttribute("position",new xt(i,3)),r.setAttribute("normal",new xt(e,3)),r.setIndex(t),r}function _a(i){const e=i.toNonIndexed();return e.computeVertexNormals(),e}class Ec{constructor(e){G(this,"solids");G(this,"models",new Map);G(this,"modelParts");G(this,"lowDetail",!1);G(this,"particlesLeft",0);G(this,"scene",new Dd);G(this,"camera",new Sn(52,1,.2,180));G(this,"bars",new Sg);G(this,"viewportHeight",1);G(this,"theme",ga[1]);G(this,"sky",Ei(2048,768,e=>vc(e,this.theme.sky)));G(this,"road",xc(!0));G(this,"sand",xc(!1));G(this,"sandTint",new Ze);G(this,"fog",new Do(new Ze().setHex(this.theme.fog,Yt),ho,124));G(this,"paint",bc(!1,this.fog.color));G(this,"lambert",new Mh);G(this,"terrain",new Tn({vertexColors:!0,uniforms:{haze:{value:this.fog.color}},vertexShader:`
      uniform vec3 haze;
      varying vec3 tint;
      void main() {
        vec3 ambient = mix(vec3(.807,.658,.730),vec3(1.,.956,1.),.5+.5*normal.y);
        float sun = max(0., dot(normal,normalize(vec3(-.64,.9,.46))));
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vec3 light = .79*ambient + .57*sun*vec3(1.,.913,.791);
        tint = mix(color*light,haze,smoothstep(${ho}.,124.,-p.z));
        gl_Position = projectionMatrix * p;
      }`,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"}));G(this,"strips",[]);G(this,"baking");G(this,"outline",bc(!0,this.fog.color));G(this,"quad",new es);G(this,"backdrop",new Tn({uniforms:{sky:{value:this.sky},drift:{value:this.sky.offset},span:{value:this.sky.repeat}},vertexShader:`
      uniform vec2 drift, span;
      varying vec2 tex;
      void main() {
        tex = uv * span + drift;
        gl_Position = vec4(2. * position.xy, 1., 1.);
      }`,fragmentShader:`
      uniform sampler2D sky;
      varying vec2 tex;
      void main() { gl_FragColor = texture2D(sky, tex); }`,depthWrite:!1}));G(this,"maps",new Map);G(this,"signs",new Map);G(this,"planes",[]);G(this,"used",0);G(this,"batches",[]);G(this,"box",this.batch(new Ri,1e3));G(this,"round",this.batch(pg(),480));G(this,"ball");G(this,"tube");G(this,"point",this.batch(new Ln(.01,.5,1,7),240));G(this,"stone",this.batch(new Fo(.61),740,!1));G(this,"mesa",this.batch(_a(new Ln(.435,.51,1,7,1)),460,!1));G(this,"post",this.batch(new Ri,960,!1));G(this,"cactus",this.batch(new Ln(.45,.5,1,7),460,!1));G(this,"tuft",this.batch(new Ln(0,.5,1,4),440,!1));G(this,"gem",this.batch(_a(new Ln(.38,.5,1,6)),180));G(this,"shard",this.batch(_a(new Ln(0,.5,1,6)),240));G(this,"ring",this.batch(new Oo(.442,.5,32),80,!1));G(this,"flare",this.batch(new Ln(.5,.5,1,8),640,!1));G(this,"stack",Array.from({length:12},()=>new ht));G(this,"depth",0);G(this,"matrix",new ht);G(this,"rotation",new ti);G(this,"q",new Pi);G(this,"size",new O);G(this,"center",new O);G(this,"direction",new O);G(this,"color",new Ze);G(this,"glowMap",hg());G(this,"shadeMap",Ei(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.72,"#ffffffdd"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128)}));G(this,"shades",this.particles(this.shadeMap,!1));G(this,"lights",this.particles(this.glowMap,!0));G(this,"sparks",this.particles(this.symbol("star"),!0));G(this,"boltMap",Ei(64,64,e=>{const t=e.createLinearGradient(0,0,0,64);for(const[n,s]of[[0,"#e7730000"],[.22,"#8c3600bd"],[.275,"#763000"],[.32,"#ffb000"],[.39,"#ffe934"],[.424,"#ffffea"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,64,64)}));G(this,"bolts",this.particles(this.boltMap,!1,!0));G(this,"boltStart",new O);G(this,"boltEnd",new O);if(this.software=e,this.sky.wrapS=Ss,this.sky.generateMipmaps=!1,this.sky.minFilter=Gt,this.scene.fog=this.fog,this.ball=this.batch(new Ho(.5,e?7:8,e?4:6),600),this.tube=this.batch(new Ln(.5,.5,1,e?10:12),650),this.lowDetail=e,e){this.solids=new dg(this.scene),this.road.anisotropy=this.sand.anisotropy=1;const n=new nf(16774630,.57*Tt);n.position.set(-.64,.9,.46),this.scene.add(n,new jd(16775935,15258846,.79*Tt));for(const s of this.batches)s.useLambert(this.lambert,s===this.round);this.bakeStrip(po,10,14,-10,46),this.bakeStrip(po,10,14,46,sg),this.bakeStrip(Mr,4,28,-10,18),this.bakeStrip(Mr,4,28,18,34),this.bakeStrip(Mr,4,28,34,60);for(const s of[qh,$h,xo,Xh,Xo,Gh,Ir,Wh,Zh,mo,Go,Vh]){this.modelParts=[],s(this);const r=this.batch(fc(this.modelParts),32,!1);r.useLambert(this.solids.material,!1),this.models.set(s,r)}this.modelParts=void 0;for(const s of["stripes","flag"]){const r=this.symbol(s),a=new lo(this.quad,new ao({map:r}),32);a.frustumCulled=!1,a.instanceMatrix.setUsage(qi),this.scene.add(a),this.signs.set(r,a)}}const t=new cn(this.quad,this.backdrop);t.frustumCulled=!1,t.renderOrder=5,this.scene.add(t),this.road.repeat.set(1,20),this.sand.repeat.set(4,8);for(let n=0;n<48;n++)this.addPlane()}batch(e,t,n=!0){const s=new yc(this.scene,e,this.paint,n?this.outline:null,t);return this.batches.push(s),s}particles(e,t,n=!1){const s=new Tn({uniforms:{stamp:{value:e}},vertexShader:`
        attribute float opacity;
        varying vec2 coord;
        varying vec4 tint;
        void main() {
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.);
          coord = uv;
          tint = vec4(instanceColor, opacity * (1. - smoothstep(39.,96.,-mv.z)));
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform sampler2D stamp;
        varying vec2 coord;
        varying vec4 tint;
        void main() { gl_FragColor = texture2D(stamp, coord) * tint; }`,transparent:!0,depthWrite:!1,blending:t?xs:yi});n&&(s.depthTest=!1);const r=new yc(this.scene,new es,s,null,n?128:480);return this.batches.push(r),r}bakeStrip(e,t,n,s,r){const a=[],o=[];this.baking={parts:a,runs:o};const l=[0],c=(s+r)/2;for(let u=0;u<n+Math.ceil((r-s)/t);u++){this.push(0,0,c-u*t);const d=a.length;for(const g of je)e(this,g,u%n,c);this.pop();let f=l[u];for(let g=d;g<a.length;g++)f+=a[g].getAttribute("position").count;l.push(f)}this.baking=void 0;const h=new cn(fc(a),this.terrain);h.frustumCulled=!1,h.renderOrder=1,this.scene.add(h),this.strips.push({mesh:h,step:t,count:n,offsets:l,near:s,far:r,runs:o})}setChapter(e){const t=ga[e];if(t===this.theme)return;this.theme=t,vc(this.sky.image.getContext("2d"),t.sky),this.sky.needsUpdate=!0,this.fog.color.setHex(t.fog,Yt);const n=this.color.setHex(ga[1].sand,Yt),s=this.sandTint.setHex(t.sand,Yt);s.setRGB(s.r/n.r,s.g/n.g,s.b/n.b);for(const{mesh:r,runs:a}of this.strips){const o=r.geometry.getAttribute("color");let l=0;for(const{group:c,index:h,count:u}of a){const d=this.color.setHex(t[c][h],Yt);for(const f=l+u;l<f;l++)o.setXYZ(l,d.r,d.g,d.b)}o.needsUpdate=!0}}scenery(e){if(!this.software)return mg(this,e);for(const{mesh:t,step:n,count:s,offsets:r,near:a,far:o}of this.strips){const l=fn(e+a,n*s)-a,c=r[Math.ceil((l+a)/n)],h=r[Math.ceil((l+o)/n)];t.position.z=l,t.geometry.setDrawRange(c,h-c)}}transform(e,t,n,s,r,a,o=0,l=0,c=0){return this.q.setFromEuler(this.rotation.set(o,l,c)),this.matrix.compose(this.center.set(e,t,n),this.q,this.size.set(s,r,a)).premultiply(this.stack[this.depth])}push(e,t,n,s=0,r=0,a=0,o=1){const l=this.transform(e,t,n,o,o,o,s,r,a);this.stack[++this.depth].copy(l)}pop(){this.depth--}model(e){const t=this.stack[this.depth],n=this.software&&(e===xo||this.camera.position.z-t.elements[14]>23)?this.models.get(e):void 0;n?n.append(t,this.color.setRGB(1,1,1)):e(this)}submit(e,t,n){const s=this.color.setHex(t,Yt);if(!this.modelParts)return e.append(n,s);const r=e.geometry.clone().deleteAttribute("uv").applyMatrix4(n),a=r.attributes.position.count;r.index||r.setIndex(Array.from({length:a},(l,c)=>c));const o=new xt(a*3,3);for(let l=0;l<a;l++)o.setXYZ(l,s.r,s.g,s.b);r.setAttribute("color",o),this.modelParts.push(r)}land(e,t,n,s,r,a,o,l,c,h=0,u=0,d=0){const f=this.theme[t][n];if(!this.baking)return this.part(e,f,s,r,a,o,l,c,h,u,d);const g=this.transform(s,r,a,o,l,c,h,u,d),S=e.geometry,_=S.index?S.toNonIndexed():S.clone();_.applyMatrix4(g);const m=_.getAttribute("position").count,M=new xt(new Float32Array(3*m),3),A=this.color.setHex(f,Yt);for(let y=0;y<m;y++)M.setXYZ(y,A.r,A.g,A.b);_.setAttribute("color",M),this.baking.parts.push(_),this.baking.runs.push({group:t,index:n,count:m})}part(e,t,n,s,r,a,o,l,c=0,h=0,u=0){if(!a||!o||!l)return;const d=this.transform(n,s,r,a,o,l,c,h,u),f=this.modelParts?1/0:this.camera.position.z-d.elements[14],g=Math.max(a,o,l)<f*(this.software?.025:.016);(f>(this.lowDetail?21:36)||g)&&(e===this.round?e=g||f>58?this.post:this.box:e===this.ball?e=this.stone:e===this.tube?e=this.cactus:e===this.point?e=this.tuft:e===this.box&&g&&(e=this.post)),this.submit(e,t,d)}rod(e,t,n,s,r,a,o,l,c=this.tube){this.direction.set(a-n,o-s,l-r);const h=this.direction.length();h<1e-4||(this.q.setFromUnitVectors(fg,this.direction.normalize()),this.center.set((n+a)/2,(s+o)/2,(r+l)/2),this.matrix.compose(this.center,this.q,this.size.set(t*2,h,t*2)).premultiply(this.stack[this.depth]),this.submit(c,e,this.matrix))}addPlane(){const e=new cn(this.quad,new ao({map:this.shadeMap,transparent:!0,depthWrite:!1}));return e.visible=e.matrixAutoUpdate=!1,this.planes.push(e),this.scene.add(e),e}plane(e,t,n,s,r,a,o=0,l=1,c=16777215,h=!1,u=!1,d=0){const f=e===this.shadeMap?this.shades:e===this.glowMap?this.lights:h&&e===this.symbol("star")?this.sparks:null;if(f){const M=this.transform(t,n,s,r,a,1,o,0,d);f.append(M,this.color.setHex(c,Yt),l);return}const g=this.signs.get(e);if(g&&g.count<g.instanceMatrix.count){g.setMatrixAt(g.count++,this.transform(t,n,s,r,a,1,o,0,d));return}const S=this.planes[this.used++]??this.addPlane();S.visible=!0,S.matrix.copy(this.transform(t,n,s,r,a,1,o,0,d)),u&&S.matrix.premultiply(this.camera.matrixWorld),S.matrixWorldNeedsUpdate=!0,S.material.map=e;const _=!e.userData.gate;S.material.fog!==_&&(S.material.fog=_,S.material.needsUpdate=!0);const m=e===this.sand||e===this.road;S.material.transparent=!m,S.material.depthWrite=m,S.material.opacity=h?l*Et((89+S.matrix.elements[14])/41):l,S.material.color.setHex(c,Yt),e===this.sand&&S.material.color.copy(this.sandTint),S.material.blending=h?xs:yi,S.material.depthTest=!u,S.renderOrder=m?e===this.road?3:4:u?6:h?4:2}symbol(e){let t=this.maps.get(e);return t||this.maps.set(e,t=ug(e)),t}warmTextures(e){for(const t of["fire","ammo","stripes","chevron","upgrade","flag","curtain","star","shift","beacon","reticle","wave"])this.symbol(t);this.label("FINISH / BOSS",mt,"finish"),this.label("RICOCHET +2",16768065),this.label("+4 AMMO",Ts);for(const t of[2,3,4])this.label("T"+t+" "+Qi[t],mt,"gate");for(const t of["NICE DODGE!","GOLD CHEST!","RICOCHET +2 AMMO!","BOSS SHATTERED!"])this.label(t,Je);for(const t of[2,3,4])this.label("TIER "+t+" "+Qi[t]+"!",Je);for(const t of[2,3])this.label("PHASE "+t+"!",16767817);this.label("+8 AMMO",Ts),this.label("BOOM! x1",16751158),this.label("BOOM! x10",16751158);for(const t of this.maps.values())e.initTexture(t)}label(e,t,n="callout"){const s=e.startsWith("BOOM! x"),r=s?"combo"+e.length:n+t+e;let a=this.maps.get(r);return a&&s&&a.name!==e&&(Sc(e,n,t,a),a.name=e),a||(a=Sc(e,n,t),a.name=e,n==="gate"&&(a.userData.gate=!0),n!=="finish"&&(a.minFilter=Gt,a.generateMipmaps=!1),this.maps.set(r,a)),a}bolt(e,t,n,s,r,a,o){const l=this.boltStart.set(e,t,n).applyMatrix4(this.camera.matrixWorldInverse),c=this.boltEnd.set(s,r,a).applyMatrix4(this.camera.matrixWorldInverse);if(l.z>=-.2||c.z>=-.2)return;const h=Et(6.8/(-l.z-c.z),.15,.26);l.multiplyScalar(-10/l.z),c.multiplyScalar(-10/c.z);const u=c.x-l.x,d=c.y-l.y,f=this.transform((l.x+c.x)/2,(l.y+c.y)/2,-10,Math.hypot(u,d)+h*.12,h,1,0,0,Math.atan2(d,u)).premultiply(this.camera.matrixWorld);this.bolts.append(f,this.color.setRGB(1,1,1),o)}glow(e,t,n,s,r,a){this.plane(this.glowMap,e,t,n,s,s,0,a,r,!0)}shadow(e,t,n,s,r=.63){this.plane(this.shadeMap,e,.018,t,n,s,-Ye,r,2365482)}mist(e,t,n,s,r,a){this.takeParticle()&&this.plane(this.shadeMap,e,t,n,s,s,0,a,r)}takeParticle(){return this.particlesLeft===0?!1:(this.particlesLeft--,!0)}begin(e,t){this.bars.begin(),this.particlesLeft=this.software?32:110,this.used=0;for(const s of this.batches)s.reset();for(const s of this.signs.values())s.count=0;const n=this.camera.aspect;this.sky.repeat.x=Math.min(.74,n*.373),this.sky.offset.x=.33-this.sky.repeat.x*.5+e*.003,this.road.offset.y=fn(t/8,1),this.sand.offset.y=fn(t/20,1),this.plane(this.sand,0,-.047,-70,104,160,-Ye),this.plane(this.road,0,0,-70,10.4,160,-Ye)}end(){this.solids?.reset();for(const e of this.batches)e.flush(this.solids);this.solids?.flush();for(const e of this.signs.values())e.visible=e.count>0,e.visible&&(e.instanceMatrix.needsUpdate=!0);for(let e=this.used;e<this.planes.length;e++)this.planes[e].visible=!1}dispose(){this.solids?.dispose();for(const e of this.batches)e.dispose();for(const e of this.signs.values())e.material.dispose(),e.dispose();for(const e of this.planes)e.material.dispose();for(const e of[this.road,this.sky,this.sand,this.glowMap,this.shadeMap,this.boltMap,...this.maps.values()])e.dispose();this.quad.dispose(),this.backdrop.dispose(),this.outline.dispose(),this.paint.dispose(),this.lambert.dispose(),this.terrain.dispose();for(const e of this.strips)e.mesh.geometry.dispose();this.scene.clear()}}function po(i,e,t,n,s=1/0){const r=i.lowDetail,a=143+t*19+e*97,o=n+e*3,l=17+nt(a)*6,c=5+10.5*nt(a+1);for(let h=0;h<3;h++){const u=e*(l+(h===1?-4:h===2?5:0)),d=h===0?15:h===1?8:13;if((o+i.camera.position.z+d)*s<Math.abs(u)-d*.68-3)continue;const f=c*(h===0?1:h===1?.32+.49*nt(a+3):1.52),g=nt(a+h+5)*.92;if(o>62||r&&(h===2||o>46)){i.land(i.mesa,"far",h===2?1:0,u,f*.5-.3,-o+h*2,d*.77,f+.6,d*(h===0?1.29:.91),.03,g,e*.068);continue}let S=-.4;const _=nt(a+h)<.52?"cliff":"mesa";for(let m=0;m<mc.length;m++){if(r&&m%2===1)continue;const M=f*(mc[m]+(m<3?.1*(nt(a+m)-.5):0)),A=d*(1-m*.114);i.land(i.mesa,_,m,u+e*m*.14,(S+M)/2,-o+h*2,A,M-S+.12,A*(h===0?1.6:.94),.02,g,e*(.012+nt(a)*.064)),S=M}}}function Mr(i,e,t,n){const s=i.lowDetail,r=t*43+e*145;if(t%7<4&&n<(s?34:56)){const o=e*8.95;if(i.land(i.post,"fence",0,o,.61,-n,.24,1.35,.25,0,0,.04),i.land(i.post,"fence",1,o,1.27,-n,.27,.09,.28),t%7!==3)for(let l=0;l<2;l++)i.land(i.post,"fence",2,o-e*.15,.38+.54*l,-n-2,.14,.21,4.14)}const a=e*(6.25+2.1*nt(r));if(t%3===(e<0?1:2)){const o=1.7+nt(r+4)*2.3;i.push(a,-.07,-n,0,nt(r)*.55,e*.056,o);const l=n>(s?18:36)?i.post:i.cactus;for(const c of Vo){const h=c?.19+nt(r+c)*.26:.98,u=c===1?.32:c?.52:0,d=c?.099:.145,f=c*.184;c&&i.land(l,"cactus",0,f/2,u,0,.093,.208,.093,0,0,Ye),i.land(l,"cactus",1,f,u+h/2,0,d,h,d),l===i.cactus&&i.land(i.stone,"cactus",2,f,u+h,0,d*.87,d,d*.87),n<34&&i.land(i.post,"cactus",3,f-.012,u+h/2,d*.45,.015,h*.94,.01)}i.pop(),!i.software&&n<48&&i.shadow(a,-n,1.4,.86,.33)}if(!(n>(s?32:59))){for(let o=0;o<(n>49||s&&n>14?1:4);o++){const l=.28+nt(r+o+14)*(o===0?2.9:o===1?1.1:.24),c=e*(o===0?10.8:5.75+nt(r+o+7)*2.9);i.land(i.stone,"rocks",o,c,l*.18-.08,-n-o*.97,l*1.45,l,l*1.2,.2,nt(r+o),.15)}if(n<(s?18:38))for(let o=-3;o<=3;o+=s?2:1){const l=(.3+nt(r+o)*.49)*(1-Math.abs(o)*.11);i.land(i.tuft,"grass",Math.abs(o%2),a+.28+o*.072,l*.41-.07,-n-2.35,.12,l,.12,nt(r+o)-.5,0,-o*.33)}}}function mg(i,e){const t=Math.tan(i.camera.fov*Tt/360)*i.camera.aspect,n=i.camera.position.z;for(const s of je){for(let r=0;r<14;r++){const a=fn(r*10+24-e+s*3,140)-24;a<-14||a>uo||a+n<=0||po(i,s,r,a-s*3,t)}for(let r=0;r<28;r++){const a=fn(r*4-e+10,112)-10;a<-14||a>(i.lowDetail?60:uo)||a+n<=0||(n+a+5)*t<3.25||Mr(i,s,r,a)}}}function Tc(i,e){if(!(e<-6||e>(i.software?ko:uo))){i.push(0,0,-e);for(const t of je){const n=t*5.73;i.part(i.box,pt,n,.63,0,1.47,1.26,1.38);for(const s of je){i.part(i.box,Pt,n+.47*s,3.64,0,.24,7.25,.59);for(let r=1;r<6;r++)i.part(i.box,pt,n,r+.53,0,.13,1.44,.19,0,0,s*.78)}i.part(i.box,ln,n,7.19,0,1.55,.31,1.27),i.plane(i.symbol("flag"),t*4.14,6.16,.36,1.74,1.74)}i.part(i.box,En,0,6.16,0,10.48,1.83,.56),i.plane(i.label("FINISH / BOSS",mt,"finish"),0,6.16,.37,6.71,1.74);for(let t=-3;t<=3;t++)i.plane(i.symbol("flag"),t*1.47,.021,0,1.47,1.47,-Ye);i.pop()}}function wc(i,e,t){const n=On(e);i.plane(i.symbol("curtain"),n,.014,-16,1.87,26,-Ye,.145,16764010,!0);for(let s=0;s<3;s++)i.plane(i.symbol("chevron"),n,.024,-9.15-s*2.06,1.167,1.373,-Ye,.89-s*.239,16772765);for(const s of je)for(let r=0;r<6;r++){const a=fn(t,4),o=5.7+4*r-a;i.rod(16768896,.032,n+s*.921,.034,-o,n+s*.921,.034,-o-1.6,i.flare)}}function gg(i,e,t,n){const s=On(e),r=.5+.5*Math.sin(n*9);i.plane(i.symbol("beacon"),s,.046,-t/2,3.02,t,-Ye,.78+.22*r);const a=Math.min(16,t*.72),o=2.18+.26*r;i.plane(i.symbol("reticle"),s,.069,-a,o,Math.min(a,o*2.45),-Ye)}function zh(i,e){i.push(0,0,0,0,0,e),i.part(i.tube,ns,0,0,0,.88,.084,.88,Ye);for(let t=0;t<12;t++){const n=t*pn/12;i.part(i.box,Pt,Math.sin(n)*.44,Math.cos(n)*.44,0,.17,.2,.067,0,0,.51-n)}i.part(i.tube,pt,0,0,0,.48,.104,.48,Ye),i.part(i.tube,Je,0,0,0,.25,.15,.25,Ye),i.pop()}function _g(i,e,t,n,s,r){i.push(0,2.047,-.176),i.part(i.tube,pt,0,0,0,.86,.12,.86),i.part(i.tube,ln,0,.11,0,.64,.12,.64),i.part(i.box,Pt,0,.26,0,.34,.24,.32),i.push(0,.48,.21*n,.045+n*.18,-.26+.128*Math.sin(t*1.8),0,1.12+.32*r);const a=lg[e];if(e<=2){const o=e===2;i.part(i.round,9454114,0,-.088,.416,.25,.47,.29,-.55),i.part(i.round,ln,0,.01,.11,o?.85:.53,.43,.69),i.part(i.round,pt,0,.02,.22,o?.68:.37,.33,.55);for(const l of o?ag:fo)i.part(i.tube,Pt,l,.06,-.43,.263,a+.23,.263,Ye),i.part(i.tube,pt,l,.06,-a+.133,.327,.291,.327,Ye),i.part(i.tube,ns,l,.06,-a+.025,.34,.065,.34,Ye),i.part(i.tube,Je,l,.06,-.28,.325,.13,.325,Ye),i.part(i.tube,Pt,l,.05,.506,.172,.09,.172,Ye);if(i.part(i.box,Je,0,.253,-.026,.098,.105,.42),o){i.part(i.tube,ln,.48,-.045,.05,.49,.61,.49,Ye);for(let l=0;l<6;l++)i.part(i.tube,Je,.48+.16*Math.cos(l*pn/6),-.045+.16*Math.sin(l*pn/6),.07,.117,.64,.117,Ye)}}else if(e===3){i.part(i.round,pt,0,-.1,-.19,.84,.39,1.87);for(const o of je)i.part(i.box,ln,o*.35,.12,-.19,.17,.18,1.87);i.plane(i.symbol("stripes"),0,-.073,.768,.77,.255),i.push(0,.26,-.23,0,-.52,0,1.15),zh(i,-t*13),i.pop()}else{i.part(i.tube,pt,0,.05,-.39,.641,2.06,.641,Ye),i.part(i.tube,ln,0,.05,.42,.8,.32,.8,Ye),i.part(i.tube,bn,0,.05,.65,.459,.17,.459,Ye);for(let l=0;l<7;l++)i.part(i.tube,l%2?Je:bn,0,.05,.15-l*.212,.805-l*.034,.109,.805-l*.034,Ye);const o=.68+.12*Math.sin(t*9);i.part(i.ball,bn,0,.05,-a,o,o,o),i.glow(0,.05,.76,1.29,bn,o)}if(s>0){const o=(e===2?2.38:1.79)*Math.sqrt(s),l=e===4?bn:16755493;i.glow(0,.15,-a,o*1.89,l,.93);for(const c of e===2?og:fo)i.plane(i.symbol("star"),c,.15,-a-.18,o*1.33,o,-.42,1,l,!0,!1,t*8),i.part(i.ball,mt,c,.06,-a-.29,.42,.42,o*.61)}i.pop(),i.pop()}function vg(i,e,t){const n=e.maxAmmo,s=1.91/n;i.push(0,.91,1.584,-.1),i.part(i.round,Pt,0,0,0,2.071,.695,.205),i.part(i.round,pt,0,.01,.061,1.971,.61,.191);for(let r=0;r<n;r++){const a=(r+.5-n/2)*s;i.part(i.round,1052189,a,.01,.138,s*.88,.518,.128);const o=r===t.spent&&r>=e.ammo?t.shot:0;if(r>=e.ammo&&!o)continue;const l=r>=t.firstNew?t.reload:0,c=o||1+.23*Math.sin(l*Tt),h=s*.74;i.push(a,.33*(o?1-o:l*.36),.222,0,0,0,c),i.part(i.tube,Je,0,-.023,0,h,.342,h),i.part(i.tube,ln,0,-.203,0,h*1.09,.066,h*1.09),i.part(i.tube,16771457,0,-.177,0,h*1.09,.023,h*1.09),i.part(i.ball,16638023,0,.135,0,h*.944,.252,h*.943),i.part(i.post,mt,-.024,.002,h*.502,.025,.25,.012),i.pop(),(o||l)&&i.plane(i.symbol("star"),a,.253,.42,.65,.65,0,o||l,Je,!0)}e.ammo&&i.glow((e.ammo-n)*s/2,.09,.368,.88,Je,.135),i.pop()}function xg(i,e,t,n){const o=Hn*e.laneVisualX,l=Et(e.laneTilt,-.18,.18),c=e.invulnTimer>0&&Math.sin(32*n)>0,h=i.software?10:14;i.shadow(o+.24,.048,4.35,4.94),i.push(o,0,0,0,l*.35);for(const u of je){for(const d of gc){const f=1.343*u;i.shadow(f,d,.89,1.57),i.push(f,.579,d,t.spin),i.part(i.tube,Dn,0,0,0,1.137,.63,1.137,0,0,Ye);for(let g=0;g<h;g++){const S=g*pn/h;i.part(i.box,3289146,0,Math.cos(S)*.551,Math.sin(S)*.551,.668,.147,.187,S,.155*u)}i.part(i.tube,Pt,u*.331,0,0,.66,.071,.66,0,0,Ye),i.part(i.tube,pt,u*.37,0,0,.489,.068,.489,0,0,Ye),i.part(i.tube,ln,u*.421,0,0,.216,.092,.216,0,0,Ye),i.pop()}i.part(i.tube,pt,0,.5,u*1.117,.209,2.29,.209,0,0,Ye)}i.push(0,.099+.024*Math.sin(n*10),0,-.027*t.shot,0,l),i.part(i.round,Dn,0,.59,.024,1.96,.613,3.45),i.part(i.round,c?mt:2450411,0,.924,0,2.238,.68,3.224),i.part(i.round,3900150,0,1.247,-1.225,2.16,.257,1.2),i.part(i.round,1981066,0,1.204,.209,1.916,.32,1.78),i.part(i.round,pt,0,.466,1.649,2.53,.245,.293),i.part(i.round,Pt,0,.517,1.739,2.31,.115,.189),i.part(i.round,Pt,0,.515,-1.789,2.31,.182,.19);for(const u of je){for(const f of gc)i.part(i.round,1981066,1.187*u,1.142,f,.718,.211,1.169),i.part(i.round,c?Je:3900150,1.182*u,1.226,f,.738,.22,1.157),i.part(i.round,8111103,1.259*u,1.331,f,.356,.049,.832);i.part(i.round,2450411,1.174*u,.924,1.486,.347,.696,.37),i.part(i.round,Dn,1.169*u,.948,1.665,.271,.56,.107),i.part(i.round,16721468,1.169*u,.951,1.728,.184,.44,.08),i.part(i.round,16757282,1.169*u,1.048,1.771,.154,.17,.052),i.glow(1.169*u,.941,1.84,.636,16730899,.66),i.part(i.tube,ns,.783*u,.39,1.629,.236,.652,.236,Ye),i.part(i.tube,En,.783*u,.389,1.965,.164,.03,.164,Ye),i.part(i.box,Pt,.409*u,.482,1.841,.116,.247,.11),i.part(i.round,Dn,.447*u,1.327,.418,.66,.55,.38,-.137),i.part(i.round,7360582,.447*u,1.462,.474,.412,.193,.266);const d=u*.854;i.rod(Pt,.078,u*.92,1.232,1.348,d,1.95,.461),i.rod(Pt,.077,d,1.95,.461,d,1.95,-.725),i.rod(pt,.071,d,1.95,-.725,u*.939,1.249,-1.116),i.rod(pt,.063,d,1.95,.461,d,1.223,.412);for(const f of _c)i.part(i.ball,ns,d,1.95,f,.165,.165,.165)}for(const u of _c)i.rod(Pt,.077,-.854,1.95,u,.854,1.95,u);i.push(.493,1.681,.244,0,-1.202),i.part(i.ball,12810825,0,0,0,.524,.538,.513),i.part(i.tube,En,0,.04,0,.547,.106,.556);for(const u of je)i.part(i.ball,16746260,u*.18,.053,-.184,.242,.219,.253);i.part(i.ball,Dn,0,.176,.03,.566,.258,.58),i.part(i.round,2450411,0,.139,.263,.476,.084,.361),i.pop(),i.part(i.round,1981066,0,1.976,-.128,.944,.08,.798),i.part(i.round,Dn,0,1.256,1.053,1.594,.109,.417),i.part(i.round,pt,0,1.362,1.048,.96,.246,.367);for(const u of je)i.part(i.box,Pt,u*.309,1.386,1.052,.083,.232,.388),i.part(i.round,6661119,u*1.164,1.302,1.483,.273,.043,.172);if(vg(i,e,t),_g(i,e.weaponTier,n,Math.max(t.shot,Et(e.recoilTimer/.14)),Math.max(t.shot,Et(e.muzzleFlashTimer/.12)),t.evolve),e.hp<e.maxHp)for(const u of je){i.glow(u*1.1,1.302,-1.598,1,16750848,.55+.37*Math.sin(14*n));for(let d=0;d<3;d++){const f=fn(n*1.45+d/3+u*.32,1);i.mist(u*(1.14+.2*f),1.33+f,-1.29+f,.22+.45*f,3814209,.51*(1-f))}}c&&i.glow(0,1.16,2.01,4,mt,.43),i.pop(),i.pop()}function kh(i){return(i.shiftTelegraph??0)>0&&i.shiftTargetLane!==void 0?Math.sign(i.shiftTargetLane-i.lane):0}function mo(i,e=9883458){i.part(i.round,5649475,0,.83,.09,.83,.73,.54,.42),i.part(i.round,e,0,1.56,.43,1.18,.94,.99,-.08),i.part(i.round,15010869,0,1.22,.62,1.23,.38,.96,-.12,0,-.08),i.part(i.point,16521536,0,1.01,1,.85,.57,.33,Tt),i.part(i.round,En,0,1.66,.76,1.37,.51,.65);for(const t of je)i.part(i.round,16745472,t*.326,1.67,1.068,.577,.39,.145,0,0,t*.14)}function Mg(i,e,t,n){const s=e.hitFlash>0?mt:9883458,r=Math.sin(12*t),a=e.lane-1-(e.visualLaneX??e.lane-1),o=4*a*(1-Math.abs(a)),l=kh(e),c=.49*o+.13*l*(e.shiftTelegraph??0),h=n>(i.lowDetail?37:52);h||i.shadow(0,0,2.18,1.26,.59-.32*Math.abs(o)),i.push(0,.46*Math.abs(o)+.063*Math.abs(r),0,0,.32*o,-c);for(const u of je){const d=u*r;i.part(i.round,Dn,u*.33,.44,.09,.34,.56,.42,-.58+.44*d,0,-.38*u),i.part(i.round,En,u*.44,.16,.03+.27*d,.39,.24,.63),i.part(i.round,s,u*.57,.89+.145*d,.18-.24*d,.28,.31,.82,.33,u*.4),h||i.part(i.round,Dn,u*.73,.79+.145*d,.56-.24*d,.33,.32,.35)}if(e.hitFlash>0?mo(i,mt):i.model(mo),!h)for(const u of je)i.part(i.box,16772461,u*.326-.083,1.698,1.147,.105,.278,.022,0,0,-.44),i.part(i.point,16717889,-.83,1.26+.115*u,0,.214,.84,.21,0,0,Ye+.25*u+.11*r);if(i.pop(),l){const u=.5+.5*Math.sin(12*t),d=l*(1.47+.19*u),f=1.43+.26*u;i.glow(d,1.85,1.18,2.87,16751104,.55+.38*u),i.plane(i.symbol("shift"),d,1.85,1.22,f,f,0,1,16777215,!1,!1,l>0?0:Tt)}}const va=4.52,go=2.39,_o=go+.11,vo=.47;class Sg{constructor(){G(this,"pending",[]);G(this,"bounds",[]);G(this,"offsets",new Map);G(this,"anchor",new O);G(this,"up",new O);G(this,"used",0)}begin(){this.used=this.pending.length=0}reset(){this.offsets.size&&this.offsets.clear()}plaque(e,t,n,s,r,a){var l,c;const o=(l=this.bounds)[c=this.used]??(l[c]=new ni);o.min.set(t-r/2-.061,n-a/2-.061,s-.292),o.max.set(t+r/2+.061,n+a/2+.061,s+.316),o.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix),o.min.x<=1&&o.max.x>=-1&&o.min.y<=1&&o.max.y>=-1&&this.used++}clearOffset(e,t,n,s,r){const a=20/e.viewportHeight,o=a/e.camera.aspect;let l=s*r,c=l;for(let h=0;h<this.used;h++){const u=this.bounds[h];if(t.max.x<u.min.x-o||t.min.x>u.max.x+o)continue;const d=u.min.y-a-t.max.y,f=u.max.y+a-t.min.y,g=Math.min(d,d*n),S=Math.max(f,f*n),_=l>g&&l<S,m=c>g&&c<S;_&&(l=S),m&&(c=g),(_||m)&&(h=-1)}return l-s<=s-c+(t.max.y-t.min.y)?l:c}draw(e,t,n){var a,o;if(!this.pending.length)return this.reset();const s=e.camera,r=Math.exp(-16*n);this.up.setFromMatrixColumn(s.matrixWorld,1);for(const l of this.pending){const c=Bh(l),h=t-l.z,u=this.offsets.get(l.id)??0;this.anchor.set(c,va,h);let d=1;if(this.used||u){const f=(a=this.bounds)[o=this.used]??(a[o]=new ni);f.min.set(c-_o/2,va-vo/2,h-.045),f.max.set(c+_o/2,va+vo/2,h+.117),f.applyMatrix4(s.matrixWorldInverse);const g=-f.min.z,S=-f.max.z/g;f.applyMatrix4(s.projectionMatrix);const _=this.clearOffset(e,f,S,u,r);Math.abs(_)>1e-4?(this.offsets.set(l.id,_),this.anchor.addScaledVector(this.up,_*g/s.projectionMatrix.elements[5]),_<0&&(d=1-2/g,this.anchor.lerp(s.position,1-d)),f.min.y+=Math.min(_,_/S),f.max.y+=Math.max(_,_/S),this.used++):this.offsets.delete(l.id)}e.push(this.anchor.x,this.anchor.y,this.anchor.z,0,0,0,d),bg(e,l),e.pop()}}}function bg(i,e){const t=go/e.maxHp;i.part(i.post,En,0,0,0,_o,vo,.09);for(let n=0;n<e.maxHp;n++){const s=n>=e.hp?5842737:e.maxHp>=3?16757524:16724273;i.part(i.post,s,(n+.5)*t-go/2,0,.08,t-.105,.29,.074)}}const Ac=[0,16756736,16734218,16714030];function Go(i,e=!1){i.part(i.round,4400950,0,.762,0,.816,.187,.586),i.part(i.box,ln,0,.782,.303,.223,.172,.06);for(const t of je)i.part(i.round,e?pt:8865075,.273*t,1.133,0,.305,.71,.596,0,0,-.08*t),i.part(i.point,e?pt:8865075,.323*t,.782,.236,.189,.212,.124,Tt)}function Vh(i){Go(i,!0)}function yg(i,e,t,n){const s=e.kind==="boss",r=e.kind!=="zombie",a=e.kind==="brute"&&e.maxHp>=3,o=s&&n>0,l=e.hitFlash>0?mt:r?6065966:7780412,c=r?8498231:10016071,h=s?2.4:r?1.45:1,u=Math.sin(t*(s?5:8)),d=Math.abs(u)*(s?.17:.092);i.shadow(.24*h,-.07,2.22*h,1.3*h),i.push(0,0,0,0,0,0,h);for(const f of je)i.push(f*.213,.704+d,0,u*.54*f),i.part(i.round,3031398,0,-.23,0,.319,.531,.354),i.part(i.ball,l,0,-.514,0,.27,.33,.28),i.part(i.round,r?Dn:5714731,0,-.628,.109,.374,.226,.542),i.pop();if(i.push(0,d,0,.086,.09*u,.067*u),i.part(i.round,l,0,1.044,0,.706,.83,.478),i.model(r?Vh:Go),o){const f=Ac[n],g=.5+.5*Math.sin(t*(5+n*2));i.part(i.round,Dn,0,1.117,.23,.89,.69,.35),i.part(i.round,ln,0,1.116,.428,.53,.53,.19,0,0,Tt/4),i.part(i.round,En,0,1.116,.506,.444,.444,.129,0,0,Tt/4),i.part(i.gem,f,0,1.116,.616,.473,.186,.473,Ye),i.glow(0,1.116,.733,1.12+n*.14,f,.51+.43*g)}for(const f of je){i.push(f*.481,1.284,0,-.166+.331*u*f,f*.445,0);const g=r?.425:.264;if(i.part(i.round,l,0,0,.344,g,g,.842),i.part(i.round,c,0,0,.79,g*1.21,g*1.26,g*1.21),r){i.part(i.ball,a?pt:Pt,0,.035,.08,.618,.613,.615),(a||o)&&i.part(i.tube,Je,0,.051,.08,.684,.146,.676),i.part(i.point,a?Je:ns,f*.241,.38,.129,.235,.525,.223,0,0,-f*.551),i.part(i.point,Pt,f*.34,.145,.074,.15,.417,.17,0,0,-f*1.189),i.part(i.box,pt,0,-.013,.677,.532,.557,.182);for(let S=-1;S<=1;S++)i.part(i.ball,s?Je:Pt,.125*S,.135,1.024,.097,.099,.057);i.part(i.tube,pt,0,0,.527,.52,.23,.52,Ye)}i.pop()}i.push(0,1.841,.102,-.17,.062*u,-.117*u),i.part(i.round,l,0,0,0,1.117,.946,.918),i.part(i.round,c,0,-.298,.271,.841,.45,.504),i.part(i.round,4594985,0,-.271,.53,.659,.266,.085,0,0,-.1);for(const f of je)i.part(i.ball,l,f*.555,-.117,0,.218,.271,.225),i.part(i.box,mt,.174*f,f>0?-.241:-.319,.587,.114,.128,.06),i.part(i.ball,En,.264*f,.041,.438,.482,.506,.194),i.part(i.ball,s?16732962:16775355,.264*f,.04,.486,.426,.448,.198),i.part(i.ball,s?Je:En,.239*f,.051,.582,.146,.185,.089),r&&i.part(i.box,En,.241*f,.229,.595,.547,.098,.085,0,0,.367*f),s&&i.glow(f*.262,.045,.727,.898,16729097,.92);if(r){if(i.part(i.ball,Pt,0,.354,0,1.242,.892,1.131),i.part(i.tube,a||o?Je:pt,0,.338,0,1.348,.174,1.261),a||o){for(const f of Vo)i.part(i.point,Je,f*.414,.632,.343,.31,f?.51:.727,.33,0,0,-f*.27);i.part(i.box,o?Ac[n]:pt,0,.485,.593,.214,.214,.1,0,0,Tt/4)}for(let f=-2;f<=2;f++)i.part(i.ball,s?Je:ns,Math.sin(f*.48)*.643,.348,Math.cos(f*.48)*.648,.111,.111,.111);if(s)for(const f of je)o?i.part(i.point,mt,f*.84,.817,0,.496,1.41,.46,0,0,-f*.756):i.part(i.point,mt,f*.647,.682,0,.33,.974,.382,0,0,-f*.602),i.part(i.tube,ln,f*.53,.501,0,.376,.152,.381,0,0,-f*.602)}else i.part(i.tube,8732708,0,.437,0,1.527,.106,1.334,-.065,0,-.082),i.part(i.round,10310962,0,.573,0,.93,.33,.83,0,0,-.082),i.part(i.box,Je,0,.518,.415,.145,.145,.057,0,0,.74);i.pop(),i.pop(),i.pop()}function xo(i){for(let e=0;e<6;e++){const t=e*pn/6,n=(e+1)*pn/6,s=Math.sin(t),r=Math.cos(t);i.rod(16775075,.017,s*.608,.512,r*.608,s*.467,2.274,r*.467,i.flare),i.rod(mt,.018,s*.467,2.274,r*.467,0,2.972,0,i.flare),i.rod(mt,.014,s*.467,2.274,r*.467,Math.sin(n)*.467,2.274,Math.cos(n)*.467,i.flare)}}function Eg(i,e,t){i.shadow(.1,0,2.14,1.65),i.part(i.gem,ln,0,.154,0,1.942,.308,1.886),i.part(i.gem,Je,0,.318,0,1.781,.14,1.754);for(const n of Vo){const s=e*.633+.2;i.push(.483*n,n?.236:.411+.075*Math.sin(e*3),n?.223:0,0,s,0,n?.38:1),i.part(i.shard,16753683,0,.251,0,1.21,.53,1.21,Tt),i.part(i.gem,16498468,0,1.391,0,1.21,1.772,1.21),i.part(i.shard,16707722,0,2.616,0,.922,.716,.922),(!n||t<22)&&i.model(xo),i.pop()}if(i.glow(0,1.79,.693,4.419,16759831,.324+.103*Math.sin(4*e)),i.glow(0,.48,.806,2.42,16763978,.647),t<46)for(let n=0;n<5;n++){const s=n*pn/5+1.7*e,r=.174+.192*nt(n);i.plane(i.symbol("star"),.957*Math.cos(s),1.796+1.38*Math.sin(s*2),Math.sin(s),r,r,0,.947,16774542,!0)}t<28&&t>=0&&i.plane(i.label("RICOCHET +2",16768065),0,3.89,0,3.534,.72,0,Et((28-t)/5))}function Xo(i,e=!1){const t=e?16759590:2278750;i.part(i.round,e?10113320:1205043,0,0,0,1.649,1.449,1.457);for(const n of je){i.part(i.box,t,0,n*.692,0,1.756,.164,1.558),i.part(i.box,t,n*.736,0,0,.161,1.538,1.542),i.part(i.box,t,0,.766,0,1.831,.093,.177,0,n*.668);for(const s of je)i.part(i.round,e?Je:4906624,n*.732,s*.637,.733,.32,.293,.267),i.part(i.ball,pt,n*.73,s*.637,.864,.105,.105,.065)}e&&(i.part(i.box,ln,0,.159,0,1.704,.136,1.548),i.part(i.round,Je,0,0,.811,.485,.539,.236),i.part(i.ball,En,0,0,.93,.167,.219,.099))}function Gh(i){Xo(i,!0)}function Tg(i,e,t,n,s){if(i.shadow(.15,0,2.54,2.036),i.push(0,.949+.081*Math.sin(3*t),0),i.model(e?Gh:Xo),e?i.plane(i.symbol("upgrade"),0,1.647,.084,1.545,1.454):(i.plane(i.symbol("ammo"),0,-.016,.771,1.052,.983),n<25&&i.plane(i.label("+"+(s||4)+" AMMO",Ts),0,1.491,0,2.764,.821)),i.glow(0,.546,.788,3.218,e?Je:4456295,.351),n<53)for(let r=0;r<6;r++){const a=fn(r/6+t*.481,1);i.mist(.856*Math.sin(t*2.93+r),.57+a*2.12,-.516,.44+.79*a,7667555,.622*(1-a))}i.pop()}function Xh(i){for(const e of je)i.part(i.round,165063,e*1.368,1.457,0,.361,2.932,.569),i.part(i.round,pt,e*1.372,.275,0,.552,.55,.768),i.part(i.round,3718648,e*1.112,2.918,0,.388,.946,.524,0,0,e*.812),i.part(i.box,bn,e*1.348,1.591,.31,.115,1.924,.087)}function wg(i,e,t,n,s){i.shadow(0,0,3.446,1.154),i.model(Xh);for(const c of je)i.glow(c*1.298,1.556,.45,1.57,3332095,.541);const r=2*(n+i.camera.position.z)*Math.tan(i.camera.fov*Tt/360)/i.viewportHeight,a=Math.max(4.8,(e===2?139:112)*r),o=Math.max(1.36,29*r),l=2.72+o/2;n>=0&&i.bars.plaque(i.camera,s,l,-n,a,o),i.part(i.round,988970,0,l,0,a+.08,o+.08,.542),i.plane(i.label("T"+e+" "+Qi[e],mt,"gate"),0,l,.316,a,o);for(let c=0;c<3;c++){const h=fn(t*.736+c/3,1);i.plane(i.symbol("chevron"),0,h*2.6+.116,.268,1.118,.58,0,Math.sin(Tt*h),11663871,!0)}i.plane(i.symbol("curtain"),0,1.452,0,2.481,2.904,0,.61+.12*Math.cos(5*t),3718648,!0)}function Ir(i,e=!1,t=!1){const n=e?6065966:7780412;i.part(i.post,3031398,0,.38,0,.671,.76,.5),i.part(i.post,e?pt:8865075,0,1.12,0,.84,.8,.58),i.part(i.post,n,0,1.866,.15,1.11,.972,.85),i.part(i.post,e?Pt:8732708,0,2.341,.16,1.309,.33,1.034),t&&i.part(i.post,Je,0,2.374,.68,1.37,.183,.117);for(const s of je)i.part(i.post,n,s*.654,1.31,.35,.376,.381,.922),i.part(i.stone,mt,s*.236,1.957,.59,.356,.365,.111)}function Wh(i){Ir(i,!0)}function Zh(i){Ir(i,!0,!0)}function $h(i){i.part(i.tube,Hh,0,.961,0,1.326,1.924,1.326);for(const e of cg)i.part(i.tube,9642784,0,e,0,1.407,.121,1.407),i.part(i.tube,16732980,0,e+.041,0,1.415,.053,1.415);i.part(i.tube,Je,0,.965,0,1.337,.789,1.337),i.part(i.tube,pt,.34,1.95,0,.242,.082,.242)}function qh(i){for(const e of je){for(const t of je)i.part(i.box,9719847,e*.94,.826,t*.217,.227,1.785,.218,-t*.327);i.part(i.tube,Hh,e*.938,1.852,0,.32,.281,.32)}for(const e of Oh){i.part(i.box,6041636,0,e,.303,2.686,.565,.218);for(const t of je)i.part(i.ball,Pt,t*1.199,e,.458,.133,.136,.079)}}function Rc(i,e,t,n,s=0){const r=e.z-t,a=i.software?e.kind==="evo_gate"||e.kind==="boss"?ko:rg:Fh;if(!e.alive||r<-1.5||r>a)return;const o=n+e.animPhase,l=Bh(e);if(i.push(l,0,-r),e.kind==="brute"&&(e.maxHp>=3||e.hp<e.maxHp)&&i.bars.pending.push(e),r>(i.lowDetail?32:52)&&(e.kind==="zombie"||e.kind==="brute")){const c=e.kind==="brute";i.push(0,.06*Math.sin(o*8),0,0,0,0,c?1.45:1),i.model(c?e.maxHp>=3?Zh:Wh:Ir),i.pop(),i.pop();return}switch(e.kind){case"boss":case"zombie":case"brute":yg(i,e,o,s);break;case"shifter":Mg(i,e,o,r);break;case"crystal":Eg(i,o,r);break;case"ammo_crate":case"weapon_crate":Tg(i,e.kind==="weapon_crate",o,r,e.value);break;case"evo_gate":wg(i,Et(e.value||2,2,4),o,r,l);break;case"barrel":i.shadow(.099,0,1.955,1.782),i.model($h),i.plane(i.symbol("fire"),0,.981,.691,.839,.836),i.glow(.319,1.822,.55,.754,16756566,.416+.314*Math.sin(4*o));break;case"barricade":i.shadow(.098,0,3.11,1.063),i.model(qh);for(const c of je)i.glow(c*.938,1.917,.171,.686,16725270,.693+.282*Math.sin(o*5));for(const c of Oh)i.plane(i.symbol("stripes"),0,c,.435,2.595,.485);break}e.hitFlash>0&&i.glow(0,1.54,1.141,4.04,mt,Et(e.hitFlash*9)),i.pop()}const Cc=[["ammo_crate",0,3],["crystal",2,6],["zombie",0,12],["zombie",1,14],["barrel",2,16],["evo_gate",0,23]].map(([i,e,t])=>({kind:i,lane:e,z:t,value:i==="evo_gate"?2:4,hp:1,maxHp:1,id:String(t),alive:!0,hitFlash:0,animPhase:t}));function Ag(i,e,t){const n=.117*t;i.rod(bn,n*1.956,e,2.565,-1.49,e,1.224,-52,i.flare),i.rod(mt,n,e,2.716,-1.49,e,1.379,-52,i.flare);for(let s=0;s<6;s++){const r=s*7+3,a=(.927+.39*Math.sin(t*9+s))*t;i.part(i.ring,s%2?bn:Je,e,2.56-r*.026,-r,a,a,1),i.glow(e,2.57-r*.026,-r,3*t,bn,.719)}}function Rg(i,e,t){for(const n of e.projectiles){if(!n.alive||n.tier===4)continue;const s=n.z-e.z,r=On(n.lane),a=In(2.51,1.28,Et(s/19));if(n.tier===3)i.push(r,a,-s,-.762,.14,0,1.29),zh(i,t*27),i.glow(0,0,.13,2.07,Je,.62),i.pop();else for(const o of n.tier===2?je:fo){const l=r+o*(.212+s*.014);i.rod(o?16744979:Je,o?.153:.081,l,a,-s,l,a+.119,-s+2.38,i.flare),i.part(i.ball,mt,l,a,-s,.239,.242,.769),i.glow(l,a,-s+.493,o?1.96:1.428,16756515,.91)}}}const Lc=[3,6,14,19];function Cg(i,e,t,n){const s=e.type==="crystal_ricochet",r=e.arcPoints,a=Et((.364-n)*5),o=s?16758037:bn;let l=On(r?.[0]?.lane??e.lane),c=s?.731:1.548,h=t-(r?.[0]?.z??e.z);for(let u=1;u<(r?.length||Lc.length+1)&&!(n<(u-1)*.018);u++){const d=l,f=c,g=h,S=On(r?.[u]?.lane??(u%2?0:2)),_=r?.[u]?.z??e.z+Lc[u-1],m=s?.731+Et((_-e.z)/23)*3.368:1.548;for(let M=1;M<=5;M++){const A=In(d,S,M/5),y=In(f,m,M/5)+(M===5?0:(nt(u*10+M+Math.floor(32*n))-.5)*.63),R=In(g,t-_,M/5);s?i.bolt(l,c,h,A,y,R,a):(i.rod(o,.149*a,l,c,h,A,y,R,i.flare),i.rod(mt,.066*a,l,c+.092,h+.106,A,y+.092,R+.106,i.flare)),i.glow(A,y,R+.149,1.82,o,.32*a),l=A,c=y,h=R}i.plane(i.symbol("star"),l,c,h+.147,2.36,2.36,0,.8*a,mt,!0)}}const rr=[4.9,6.2,7.4];class Lg{constructor(){G(this,"slots",[null,null,null]);G(this,"labels",new Map);G(this,"point",new O)}reset(){this.slots.fill(null);for(const e of this.labels.values())e.remove();this.labels.clear()}show(e,t){const{ev:n}=e;(n.type==="boss_phase_shift"||n.type==="kill_boss")&&this.slots.fill(null);let s=t?0:1;for(let r=0;r<this.slots.length;r++){const a=this.slots[r];if(a){if(a.age>=1){this.slots[r]=null;continue}a.ev.type===n.type?(n.time-a.ev.time<=.22+1e-9&&(n.type==="ammo_pickup"?(e.value+=a.value,e.caption="+"+e.value+" AMMO"):n.type==="barrel_explode"&&(e.value=Math.max(a.value,e.value),e.caption="BOOM! x"+e.value)),this.slots[r]=null):!t&&(Math.abs(rr[r]-rr[1])<1.2||Math.abs(On(a.ev.lane)-On(n.lane))<3.5)&&(s=2)}}if(s&&this.slots[s]){const r=3-s;if(!this.slots[r])s=r;else{if(n.type==="lane_switch")return;this.slots[s]?.ev.type==="crystal_ricochet"&&(s=r)}}this.slots[s]=e}draw(e,t,n,s,r){let a=0;for(let N=0;N<this.slots.length;N++){const P=this.slots[N];P&&P.age<1?a++:this.slots[N]=null}for(const[N,P]of this.labels)this.slots.includes(N)||(P.remove(),this.labels.delete(N));if(!a)return;const o=e.camera,l=o.aspect<.85,c=t.entities.at(-1),h=c?.kind==="boss"&&c.alive?c.z-t.z:1/0,u=h<=50,d=u||t.tutorial.active||document.getElementById("crate-hint")?.hidden===!1,f=n<=840||s<=580,g=u&&this.slots.some(N=>N?.ev.type==="boss_phase_shift"),S=g?n/2+(f?176:216):0,_=g?n<=640?156:f?160:196:0,m=d&&!l&&n>=(g?560:740),M=!d&&n>=(f?780:1024);let A=(1-this.point.set(0,o.position.y,-10).project(o).y)*s/2-7,y=12;const R=n-12,E=f?108:135;let p=M?12:E;if(m){if(p=f?66:88,y=n/2+(f?184:230),S&&(y=Math.max(y,S+8)),u){const N=this.point.set(3.7,8.6,.25-h).project(o);y=Math.max(y,(1+N.x)*n/2+10)}}else if(d&&(p=n<=640?166:n<=840?174:208),_&&(p=Math.max(p,_+5)),h<=Fh)for(const N of je){const P=this.point.set(N*3.7,8.6,.25-h).project(o);A=Math.min(A,(1-P.y)*s/2-8)}g&&(A-p<30*a||R-y<82)&&(y=(1+this.point.set(3.7,8.6,.25-h).project(o).x)*n/2+5,p=(_||p)+5,A=p+Math.min(42,s*.068)*a);const b=!d&&A-p>=s*.166,D=Math.min(s*(l?.063:.078),(A-p)/(b?3:a));if(D<12||R<=y){for(const N of this.labels.values())N.hidden=!0;return}const C=20*Math.tan(o.fov*Tt/360)/s;let U=0;for(let N=0;N<this.slots.length;N++){const P=this.slots[N];if(!P)continue;const z=u?Math.max(6.8,rr[N]):rr[N],V=this.point.set(On(P.ev.lane),z,-Math.max(3,P.ev.z-t.z)).project(o),Y=A-((b?N:U++)+.5)*D,F=D*(.78+.085*Math.sin(Et(P.age*6)*Tt)),K=(D-F)/2,W=Et((1-V.y)*s/2,Y,Y+K)-K*P.age,j=M&&W-F/2<E,ue=j?f?412:505:y,xe=j?n-(f?220:278):R,He=Math.min(xe-ue,F*P.caption.length/2.17*(l?.78:1)),$=Et((1+V.x*(N?.35:1))*n/2,ue+He/2,xe-He/2),oe=e.label(P.caption,P.color),Me=Et((1-P.age)*4);e.plane(oe,($-n/2)*C,(s/2-W)*C,-10,He*C,F*C,0,Me,16777215,!1,!0)}}}function Yh(i,e,t,n,s){const r=t/.631;if(!(r>=1)){i.software&&(s=Math.ceil(s*.4));for(let a=0;a<s;a++){const o=e.id*41+a,l=a*2.4,c=(.7+nt(o+1)*3.096)*Math.sqrt(r),h=1.292+t*(2.989+nt(o)*8.154-t*16);if(h<0)continue;if(!i.takeParticle())break;const u=(.085+nt(o+8)*.223)*(1-r);i.part(i.post,a%3?n:mt,Math.cos(l)*c,h,Math.sin(l)*c,u,u*1.94,u,t*15,l,t*19+a)}}}function Pg(i,e,t){if(t>.82)return;const n=t/.82,s=Math.sin(Math.sqrt(n)*Tt);for(let r=0;r<9&&i.takeParticle();r++){const a=pn*r/9,o=(r%2?2.6:1.973)*Math.sqrt(n),l=(1.47+.97*nt(r))*s,c=1.025+n*(1.871+3.473*nt(r+7));i.part(i.stone,n<.36?16741143:r%2?4272698:6443095,Math.cos(a)*o,c,Math.sin(a)*o,l,l*1.14,l,a,n*4)}if(n<.55){const r=1-n/.55;i.part(i.ball,16757782,0,1.669,.543,4.085*s,4.23*s,3.018*s),i.part(i.ball,mt,0,1.632,1.535,3.091*s,3.012*s,2.234*s),i.glow(0,1.685,2.748,7.5,16746276,.55*r),i.plane(i.symbol("star"),0,1.721,2.679,6*s,6*s,0,.67*r,Je,!0)}Yh(i,e,t,7091505,24)}function Dg(i,e,t){const{ev:n,age:s}=e,r=On(n.lane),a=t.z-n.z;if(n.type==="boss_phase_shift"){const l=s/.61;if(l<1){const c=t.entities.at(-1);if(c?.kind!=="boss")return;const h=(c.visualLaneX??c.lane-1)*Hn,u=2.6+14*Math.sqrt(l);i.plane(i.symbol("wave"),h,.16+.75*l,a,u,u,-Ye,Et((1-l)*2.7)),i.glow(h,2.8,a+1.8,7,16737562,.65*(1-l))}return}if(s<.364&&(n.arcPoints?.length||n.type==="crystal_ricochet")&&Cg(i,n,t.z,s),n.type==="fire"){n.tier===4&&s<.221&&Ag(i,r,Math.sqrt(1-s/.221)),n.tier===2&&s<.624&&i.part(i.tube,Je,r+.63+s*3.16,2.62+s*(4.9-14*s),a*.472,.129,.347,.129,s*17,0,s*24);return}const o=n.type==="weapon_evolve";if(i.push(o?t.laneVisualX*Hn:r,0,o?0:a),n.type==="barrel_explode"||n.type==="kill_boss"?Pg(i,n,s):n.type!=="lane_switch"&&Yh(i,n,s,e.color,n.type==="crystal_ricochet"?28:13),s<.38&&(o||n.type==="crystal_ricochet"||n.type==="kill_boss")){const l=.5+8.54*Math.sqrt(s/.38);i.part(i.ring,Je,0,o?2.209:.328,0,l,l,1,-Ye),i.glow(0,2.26,0,4.6,Je,.38*(1-s/.38))}i.pop()}function Ig(i,e,t,n){if(e.phase!=="playing"&&e.phase!=="title")return;const s=i.software?3:5;for(const r of je)for(let a=0;a<s;a++){const o=fn(t*1.752+a/s+r*.41,1),l=(.265+.893*o)*(1+.62*n),c=e.laneVisualX*Hn+r*(1.254+o*(.313+nt(a)*.463));i.mist(c,.105+.321*o,1.401+2.718*o,l,15447933,(.31+n*.41)*(1-o)),a<2&&i.mist(e.laneVisualX*Hn+r*.788,.387+o*.253,1.936+o*1.1,.19+.231*o,16772046,.283*(1-o))}}function Pc(){return{spin:0,shot:0,spent:-1,reload:0,firstNew:0,evolve:0}}function Ug(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|software|mesa/i.test(n)}class Ng{constructor(e){G(this,"isSoftwareGL",Ug());G(this,"stage",new Ec(this.isSoftwareGL));G(this,"lost",!1);G(this,"onLoss",()=>{this.lost=!0,this.callouts.reset(),this.stage.dispose()});G(this,"onRestore",()=>{this.stage=new Ec(this.isSoftwareGL),this.lost=!1,this.resize(),this.warmup()});G(this,"webgl");G(this,"layers");G(this,"fallback");G(this,"effects",[]);G(this,"callouts",new Lg);G(this,"projected",new O);G(this,"car",Pc());G(this,"width",1);G(this,"height",1);G(this,"time",0);G(this,"distance",0);G(this,"lastLevel",-1);G(this,"lastAmmo",-1);G(this,"follow",0);G(this,"trauma",0);G(this,"slide",0);G(this,"slowTime",0);G(this,"pixelBudget",22e4);G(this,"sampledFrames",0);this.canvas=e;const t={alpha:!1,antialias:!this.isSoftwareGL,powerPreference:"high-performance"},n=e.getContext("webgl2",t);n?(this.webgl=new ng({canvas:e,context:n,...t}),this.webgl.outputColorSpace=Yt,this.isSoftwareGL&&(this.layers=document.createElement("style"),this.layers.textContent=`
          #hud :is(#dash, #progress, #lanes div, #score, .deck,
                   #tray, #weapon, #armor, #spotlight, #btn-fire, nav) {
            will-change: transform;
          }
          #hud #driving :is(#ammo, .track .icon, .coin .icon, #btn-select .icon,
                            #lanes div:not(.guide) .icon) { filter: none; }
          #hud #rounds svg.loaded {
            filter: none;
            box-shadow: inset 0 3px 3px #0009, 0 1px 1px #ffca5d, 0 0 5px #ffb91f80;
          }
          #hud #weapon.evolved .icon { grid-area: 1 / 1; animation-name: weapon-pop; }
          #hud #weapon.evolved .icon + .icon {
            opacity: 0; animation-name: weapon-flash;
            filter: drop-shadow(0 0 10px #ffb700) brightness(1.45);
          }
          @keyframes weapon-pop { 45% { transform: scale(1.28); } }
          @keyframes weapon-flash { 45% { transform: scale(1.28); opacity: 1; } }`,document.head.append(this.layers)),e.addEventListener("webglcontextlost",this.onLoss),e.addEventListener("webglcontextrestored",this.onRestore)):this.fallback=e.getContext("2d")??void 0,this.resize(),this.warmup()}warmup(){const e=this.webgl;if(!e)return;const t=this.stage,n=e.getSize(new Be);try{t.warmTextures(e),t.begin(0,0),t.scenery(0),wc(t,1,0),Tc(t,53);for(const s of Cc)Rc(t,s,0,0);t.bolt(0,1,-3,1,1,-6,1),t.plane(t.label("NICE DODGE!",Je),0,1,-10,1,.3,0,.01,16777215,!1,!0),t.end(),e.compile(t.scene,t.camera),e.setViewport(0,0,8,8),e.render(t.scene,t.camera),e.clear()}catch{}finally{e.setViewport(0,0,n.x,n.y)}}sizeBuffer(){const e=this.isSoftwareGL?Math.min(.8,Math.sqrt(this.pixelBudget/(this.width*this.height))):1,t=Math.round(this.width*e),n=Math.round(this.height*e);this.isSoftwareGL&&this.canvas.width===t&&this.canvas.height===n||this.webgl?.setSize(t,n,!1)}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight);const t=Math.min(window.devicePixelRatio||1,2);this.webgl?(this.webgl.setPixelRatio(this.isSoftwareGL?1:t),this.sizeBuffer()):(this.canvas.width=Math.round(this.width*t),this.canvas.height=Math.round(this.height*t),this.fallback?.setTransform(t,0,0,t,0,0)),this.stage.camera.aspect=this.width/this.height,this.stage.viewportHeight=this.height,this.stage.bars.reset(),this.positionCamera()}positionCamera(e=1/0){const t=this.stage.camera,n=Et((1.35-t.aspect)/.89),s=Et((84-e)/30),r=1.6*(1-n)*s*s*(3-2*s),a=1.65*r,o=In(5.49,8.42,n)+r,l=In(10.74,15.87,n)+a,c=this.follow*In(.54,.089,n);t.fov=In(52,67.5,n)+this.car.shot*.893+this.trauma*1.64;const h=(1-n)*Et((570-this.height)/195)*s;t.fov+=h*17;const u=Math.max(0,4.94/(t.aspect*Math.tan(t.fov*Tt/360))-l),d=this.trauma*this.trauma;t.position.set(c+d*.164*Math.sin(74*this.time),o+d*.104*Math.cos(89*this.time),l+u+this.car.shot*.146),t.lookAt(c*.68,r+h*3.4,-In(17,19.5,n)+a),t.updateProjectionMatrix(),t.updateMatrixWorld()}checkReset(e){if(!(e.level===this.lastLevel&&e.z>=this.distance)){if(this.isSoftwareGL&&this.slowTime>=1.5){const t=this.slowTime/this.sampledFrames,n=t>.027?-5e4:t<.02?25e3:0;this.pixelBudget=Et(this.pixelBudget+n,145e3,39e4),this.sizeBuffer(),this.slowTime=this.sampledFrames=0}this.stage.bars.reset(),this.effects.length=0,this.callouts.reset(),this.car=Pc(),this.lastAmmo=-1,this.lastLevel=e.level,this.follow=e.laneVisualX*Hn,this.slide=this.trauma=0,this.distance=e.z}}handleEvents(e,t){this.checkReset(t);for(const n of e){let s="",r=Je,a=0,o=!1;switch(n.type){case"fire":this.car.spent=this.lastAmmo<0?t.ammo:this.lastAmmo-1,this.car.shot=1,this.trauma=Math.max(this.trauma,n.tier===2?.407:.193);break;case"lane_switch":if(this.slide=1,!n.label)continue;s="NICE DODGE!";break;case"weapon_evolve":{const c=n.tier??t.weaponTier;this.car.evolve=1,o=t.entities.some(h=>h.kind==="weapon_crate"&&h.lane===n.lane&&h.z===n.z),s=o?"GOLD CHEST!":"TIER "+c+" "+Qi[c]+"!";break}case"ammo_pickup":o=!0,r=Ts,a=n.amount??4,s="+"+a+" AMMO";break;case"crystal_ricochet":this.trauma=Math.max(this.trauma,.549),s="RICOCHET +2 AMMO!";break;case"barrel_explode":this.trauma=Math.max(this.trauma,.871),a=Math.min(99,Math.max(1,n.combo??1)),s="BOOM! x"+a,r=16751158;break;case"boss_phase_shift":this.trauma=Math.max(this.trauma,.67),s=n.label??"PHASE "+t.bossPhase+"!",r=16767817;break;case"kill_boss":this.trauma=1,s="BOSS SHATTERED!";break;case"kill_brute":case"kill_zombie":r=Ts;break;case"player_hit":this.trauma=.915,r=16742439;break;case"barricade_clank":case"hit_zombie":case"hit_brute":case"hit_boss":r=n.arcPoints?bn:mt;break;default:continue}const l={ev:n,age:0,caption:s,color:r,value:a};s&&this.callouts.show(l,o),this.effects.length>=48&&(this.effects.shift().age=1),this.effects.push(l)}}render(e,t){if(this.lost)return;this.checkReset(e),t=e.phase==="paused"?0:Et(t,0,.05),this.isSoftwareGL&&t>0&&e.phase==="playing"?(this.slowTime+=t,this.sampledFrames++):!this.isSoftwareGL&&t>0&&(this.slowTime=Et(this.slowTime+(t>.036?t:t<.026?-t/4:0),0,.55),this.slowTime>=.55?this.stage.lowDetail=!0:this.slowTime||(this.stage.lowDetail=!1)),this.time+=t,this.distance=e.z,this.follow=In(this.follow,e.laneVisualX*Hn,1-Math.exp(-9*t));const n=this.car;if(this.lastAmmo>=0&&e.ammo>this.lastAmmo&&(n.reload=1,n.firstNew=this.lastAmmo),this.lastAmmo=e.ammo,e.phase==="playing"&&e.hitStopTimer<=0&&(n.spin=fn(n.spin-t*e.speed/.607,pn)),this.positionCamera(e.phase==="title"?1/0:e.length-e.z),this.stage.setChapter(e.chapter),this.webgl){const r=this.stage;r.begin(this.time,this.distance),r.scenery(this.distance),Tc(r,e.phase==="title"?53:e.length-e.z);const a=e.bossMaxPhases>=2?e.bossPhase:0,o=e.entities.at(-1),l=o?.kind==="boss"&&o.alive?o.z-e.z:1/0;e.phase!=="title"&&e.bossWeakLane!==null&&l>0&&l<=55?gg(r,e.bossWeakLane,l,this.time):wc(r,e.lane,this.distance);for(const c of e.phase==="title"?Cc:e.entities){if(r.software&&c.z>e.z+ko)break;Rc(r,c,e.z,this.time,a)}r.bars.draw(r,e.z,t),xg(r,e,n,this.time),Ig(r,e,this.time,this.slide),Rg(r,e,this.time);for(const c of this.effects)Dg(r,c,e);this.callouts.draw(r,e,this.width,this.height,this.canvas),r.end(),this.webgl.render(r.scene,r.camera)}else this.fallback&&this.drawFallback(this.fallback,e);this.trauma=Math.max(0,this.trauma-2.7*t),this.slide=Math.max(0,this.slide-2.3*t),n.shot=Math.max(0,n.shot-7.4*t),n.reload=Math.max(0,n.reload-3.1*t),n.evolve=Math.max(0,n.evolve-2.6*t);let s=0;for(const r of this.effects)(r.age+=t)<1&&(this.effects[s++]=r);this.effects.length=s}projectTrackToScreen(e,t,n=0){const s=this.projected.set(On(e),n,this.distance-t).project(this.stage.camera);return{x:(.5+s.x*.5)*this.width,y:(.5-s.y*.5)*this.height,visible:Math.abs(s.x)<=1&&Math.abs(s.y)<=1&&Math.abs(s.z)<=1}}getLaneScreenCenters(e){return[0,1,2].map(t=>{const{x:n,y:s}=this.projectTrackToScreen(t,e+2.9);return{lane:t,x:n,y:s}})}drawFallback(e,t){const n=Math.max(this.width,this.height*2.667);e.drawImage(this.stage.sky.image,(this.width-n)/2,0,n,this.height);const s=(u,d)=>this.projectTrackToScreen(u,t.z+d),r=s(1,118).y,a=this.stage.theme;e.fillStyle=xr(a.sand),e.fillRect(0,r,this.width,this.height);const o=1-this.stage.camera.position.z;for(const u of je)for(let d=0;d<11;d++){const f=this.height*(.051+nt(31*d+u)*.149),g=this.width*(.5+u*(.097+d*.057));e.fillStyle=xr(a.cliff[d%2?1:2]),e.fillRect(g-f*.49,r-f,f,f*1.17),e.fillStyle=xr(a.cliff[4]),e.fillRect(g-f*.49,r-f,f,f*.141)}e.fillStyle="#51535b",e.beginPath();for(const u of[-.68,2.68])for(const d of u<0?[o,118]:[118,o]){const f=s(u,d);e.lineTo(f.x,f.y)}e.fill(),e.strokeStyle="white",e.lineWidth=2;for(const u of[.5,1.5])for(let d=-1;d<14;d++){const f=d*8-fn(t.z,8),g=s(u,Math.max(f,o)),S=s(u,Math.max(f+4,o));e.beginPath(),e.moveTo(g.x,g.y),e.lineTo(S.x,S.y),e.stroke()}const l={zombie:"#76b83c",shifter:"#ff8900",brute:"#5c8f2e",boss:"#e63231",barrel:"#dc2626",ammo_crate:"#22c55e",crystal:"#fbbf24",weapon_crate:"#af692c",barricade:"#facc15",evo_gate:"#38bdf8"};for(const u of[...t.entities].reverse()){if(!u.alive||u.z<t.z||u.z-t.z>90)continue;const d=1+(u.visualLaneX??u.lane-1),f=s(d,u.z-t.z),g=(s(d+1,u.z-t.z).x-f.x)*(u.kind==="boss"?1.64:.73);if(u.kind==="boss"&&t.bossWeakLane!==null&&u.z-t.z<=55){const M=s(t.bossWeakLane,0),A=s(t.bossWeakLane,u.z-t.z);e.strokeStyle="#ffcb18",e.lineWidth=6,e.beginPath(),e.moveTo(M.x,M.y),e.lineTo(A.x,A.y),e.stroke(),e.lineWidth=2}const S=kh(u);if(S&&(e.save(),e.translate(f.x+S*g,f.y-g*.7),e.scale(S,1),e.drawImage(this.stage.symbol("shift").image,-g*.4,-g*.4,g*.8,g*.8),e.restore()),u.kind==="brute"&&(u.maxHp>=3||u.hp<u.maxHp))for(let M=0;M<u.maxHp;M++)e.fillStyle=M<u.hp?"#ffbf15":"#592731",e.fillRect(f.x-g/2+M*g/u.maxHp,f.y-g*1.2,g/u.maxHp-1,g*.14);e.fillStyle=l[u.kind],e.fillRect(f.x-g/2,f.y-g,g,g),e.strokeStyle="#201828",e.strokeRect(f.x-g/2,f.y-g,g,g);const _=u.kind==="crystal"?"+2":u.kind.split("_")[0].toUpperCase(),m=this.stage.label(_,mt);e.drawImage(m.image,f.x-g*.485,f.y-g*.688,g*.97,g*.376),u.kind==="barricade"&&e.drawImage(this.stage.symbol("stripes").image,f.x-g*.5,f.y-g*.283,g,g*.227)}const c=s(1+t.laneVisualX,0),h=s(2,0).x-s(1,0).x;e.fillStyle="#1f2937";for(const u of je)e.fillRect(c.x+h*(u*.419-.102),c.y-h*.391,h*.204,h*.561);e.fillRect(c.x-h*.301,c.y-h*.668,h*.602,h*.258),e.fillStyle="#2563eb",e.fillRect(c.x-h*.462,c.y-h*.51,h*.924,h*.61),e.fillStyle="#1f2937",e.fillRect(c.x-h*.437,c.y-h*.292,h*.874,h*.314),e.fillStyle="#facc15",e.fillRect(c.x-h*.123,c.y-h*.819,h*.246,h*.312);for(const u of t.projectiles){const d=s(u.lane,u.z-t.z);e.fillRect(d.x-3,d.y-21,6,21)}for(let u=0;u<t.ammo;u++)e.fillRect(c.x+h*(.84*u/t.maxAmmo-.41),c.y-h*.251,h*.68/t.maxAmmo,.21*h)}dispose(){this.effects.length=0,this.callouts.reset(),this.layers?.remove(),this.canvas.removeEventListener("webglcontextlost",this.onLoss),this.canvas.removeEventListener("webglcontextrestored",this.onRestore),this.lost||this.stage.dispose(),this.webgl?.dispose()}}const Qh={A:[12,"M0 16 3 0H9L12 16H8L7.5 13H4.5L4 16ZM5 10H7L6 3Z"],B:[11,"M0 0H7Q11 0 10.7 5Q10.7 7 9 7.7Q11 8 11 11Q11 16 7 16H0ZM4 3V6.5H5.3Q7 6.5 7 4.7T5 3ZM4 9.3V13H5Q7 13 7 11.2T5 9.3Z"],C:[11,"M11 6H7V4.5Q7 3 5.5 3T4 4.5V11.5Q4 13 5.5 13T7 11.5V10H11V12Q11 16 6 16H5Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],D:[11,"M0 0H6Q11 0 11 5V11Q11 16 6 16H0ZM4 3.2V12.8H5Q7 12.8 7 11V5Q7 3.2 5 3.2Z"],E:[10,"M0 0H10V3.4H4V6.2H9V9.6H4V12.6H10V16H0Z"],F:[10,"M0 0H10V3.5H4V6.5H9V10H4V16H0Z"],G:[11,"M11 5.5H7V4.5Q7 3 5.5 3T4 4.5V11Q4 13 5.5 13T7 11V10H5.5V7H11V16H8.5L8 14.7Q7 16 4.5 16Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],H:[11,"M0 0H4V6H7V0H11V16H7V9.5H4V16H0Z"],I:[4,"M0 0H4V16H0Z"],J:[10,"M6 0H10V11Q10 16 5 16T0 11V9H3.5V11Q3.5 13 4.8 13T6 11Z"],K:[12,"M0 0H4V6L7.5 0H12L7.6 7 12 16H7.5L5 10 4 11.5V16H0Z"],L:[9,"M0 0H4V12.5H9V16H0Z"],M:[14,"M0 0H5L7 8 9 0H14V16H10.5V6L8.4 16H5.6L3.5 6V16H0Z"],N:[11,"M0 0H4L7.5 8.6V0H11V16H7L3.5 7.6V16H0Z"],O:[11,"M0 5Q0 0 5 0H6Q11 0 11 5V11Q11 16 6 16H5Q0 16 0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],P:[11,"M0 0H6Q11 0 11 5T6 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],Q:[12,"M0 5Q0 0 5.5 0T11 5V11Q11 12 10.5 13L12 14.5 10 17 8 15.6Q7 16 5.5 16Q0 16 0 11ZM4 5V11Q4 13 6 13L5 11.8 6.6 10 7.2 10.6V5Q7.2 3 5.6 3T4 5Z"],R:[11,"M0 0H6Q11 0 11 5Q11 8 8.6 9.2L11.4 16H7L5 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],S:[11,"M11 5H7.2Q7.2 3 5.5 3Q4 3 4 4.2Q4 5.3 7 6.5Q11 8 11 11.3Q11 16 5.5 16T0 10.7H3.9Q4 13 5.6 13Q7 13 7 11.7Q7 10.5 4.3 9.4Q0 7.7 0 4.5Q0 0 5.5 0T11 5Z"],T:[11,"M0 0H11V3.5H7.5V16H3.5V3.5H0Z"],U:[11,"M0 0H4V11Q4 13 5.5 13T7 11V0H11V11Q11 16 5.5 16T0 11Z"],V:[12,"M0 0H4L6 11.5 8 0H12L9 16H3Z"],W:[16,"M0 0H4L5 10 6.5 0H9.5L11 10 12 0H16L13.6 16H9.3L8 8 6.7 16H2.4Z"],X:[12,"M0 0H4.3L6 4.7 7.7 0H12L8.4 8 12 16H7.6L6 11.5 4.4 16H0L3.6 8Z"],Y:[12,"M0 0H4L6 6 8 0H12L8 10V16H4V10Z"],Z:[10,"M0 0H10V3L4.4 12.5H10V16H0V13L5.7 3.5H0Z"],0:[11,"M0 5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],1:[8,"M0 2 4 0H7V16H3V5L0 6Z"],2:[11,"M0 5Q0 0 5.5 0T11 4.5Q11 7 8 9.4L4.6 12.6H11V16H0V13Q0 11 4 8Q7 5.5 7 4.5Q7 3 5.5 3T4 5.5H0Z"],3:[11,"M0 5Q0 0 5.5 0T11 4.4Q11 7 8.5 7.8Q11 8.6 11 11.3Q11 16 5.5 16T0 10.9H4Q4 13 5.5 13T7 11Q7 9.3 5 9.3H3.5V6.4H5Q7 6.4 7 4.6Q7 3 5.5 3T4 5Z"],4:[12,"M0 10 5 0H10V9H12V12H10V16H6V12H0ZM3.6 9H6.4V3.5Z"],5:[11,"M.5 0H10.5V3.5H4V6Q5 5 7 5Q11 5 11 10.5T5.5 16T0 11H4Q4 13 5.5 13T7 10.5Q7 8 5.6 8Q4 8 4 9.4H0Z"],6:[11,"M11 4.5H7Q7 3 5.5 3T4 5V7Q5 5.7 7 5.7Q11 5.7 11 10.5Q11 16 5.5 16T0 11V5Q0 0 5.5 0T11 4.5ZM4 11Q4 13 5.5 13T7 11T5.5 9T4 11Z"],7:[10,"M0 0H10V3L5 16H.5L6 3.4H0Z"],8:[11,"M0 4Q0 0 5.5 0T11 4Q11 7 9 7.8Q11 8.8 11 11.6Q11 16 5.5 16T0 11.6Q0 9 2 7.8Q0 6.8 0 4ZM4 4.6Q4 6.4 5.5 6.4T7 4.6T5.5 2.8T4 4.6ZM4 11.2Q4 13.2 5.5 13.2T7 11.2T5.5 9.2T4 11.2Z"],9:[11,"M0 11.5H4Q4 13 5.5 13T7 11V9Q6 10.3 4 10.3Q0 10.3 0 5.5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11.5ZM4 5Q4 7 5.5 7T7 5T5.5 3T4 5Z"],"&":[13,"M12.7 7 11 12 13 14 10 16.5 8.5 15Q7 16 4.5 16Q0 16 0 12Q0 9 3 7Q1 5 1 3.6Q1 0 5.6 0T10 3.5Q10 5.5 7 7.5L8.6 9.4 9.5 7ZM5.1 10Q2 13 5.2 13L6.6 12.5ZM5.2 5.3Q8 2.6 5.6 2.6Q3.9 2.6 5.2 5.3Z"],"!":[4,"M0 0H4L3.6 11H.4ZM0 12.4H4V16H0Z"],"?":[10,"M0 5Q0 0 5 0T10 4Q10 6.5 7.5 8.3Q6.5 9 6.5 11H3Q3 8 4.6 6.8Q6.5 5 6.5 4.3Q6.5 3 5 3T3.6 5Z M3 12.5H7V16H3Z"],"/":[8,"M0 17 5 -1H8L3 17Z"],"+":[11,"M0 6.5H4V2.5H7V6.5H11V9.5H7V13.5H4V9.5H0Z"],"=":[11,"M0 4H11V7H0ZM0 9H11V12H0Z"],"-":[8,"M0 6H8V9.5H0Z"],"—":[13,"M0 7H13V9.5H0Z"],".":[4,"M0 12H4V16H0Z"],",":[4,"M0 11H4V15L1 17H0L1 15H0Z"],"(":[6,"M6 0Q1 8 6 16H2Q-2 8 2 0Z"],")":[6,"M0 0Q5 8 0 16H4Q8 8 4 0Z"],"·":[4,"M0 6H4V10H0Z"],"•":[5,"M0 5.5H5V10.5H0Z"],"←":[14,"M0 8 7 1V6H14V10H7V15Z"],"→":[14,"M14 8 7 1V6H0V10H7V15Z"]},Jt=(i,e=0,t=0,n=1)=>`<use href="#${i}" transform="translate(${e} ${t}) scale(${n})"/>`,St=(i,e=48)=>`<svg class="icon" viewBox="0 0 ${e} ${e}" aria-hidden="true">${Jt(i)}</svg>`;function Kh(i){let e=0,t="";for(const n of i.toUpperCase()){const s=Qh[n];s&&(t+=`<use x="${e}" href="#char${n.charCodeAt(0)}"/>`),e+=s?s[0]+1.5:4.8}return{paths:t,width:e-1.5}}function rt(i){const{width:e,paths:t}=Kh(i),n=`<svg aria-hidden="true" viewBox="-1 -1 ${e+2} 18" style="width:${(e+2)/16}em">${t}</svg>`;return`<span class="copy"><span class="sr">${i.replaceAll("&","&amp;")}</span>${n}</span>`}function Jh(i){return`<span class="badge">${i.split(" ").map(rt).join(" ")}</span>`}const Mo={intro:"",standard:"",hard:"HARD",relief:"BONUS",boss:"BOSS"};function Dc(i){const e=Mo[i];return e?`<span class="flow-tag ${i}">${i==="boss"?St("crown"):""}${rt(e)}</span>`:""}function tn(i,e,t,n,s,r,a="none",o=0){const{width:l,paths:c}=Kh(i);return`<g transform="translate(${e-n/2} ${t}) scale(${n/l} ${s/16})"
    fill="${r}" stroke="${a}" stroke-linejoin="round" stroke-width="${o}">${c}</g>`}const Fg=Object.entries(Qh).map(([i,[,e]])=>`<path id="char${i.charCodeAt(0)}" fill-rule="evenodd" d="${e}"/>`).join(""),wt="#2f1d12",Og=`<svg width="0" height="0" class="library" aria-hidden="true"><defs>
  ${Fg}
  <linearGradient id="sun" x2="0" y2="1">
    <stop stop-color="#ffffcf"/><stop offset=".4" stop-color="#ffe264"/>
    <stop offset=".52" stop-color="#ffc126"/><stop offset="1" stop-color="#f6790d"/>
  </linearGradient>
  <linearGradient id="steel" x2="0" y2="1">
    <stop stop-color="#fff"/><stop offset=".4" stop-color="#acc5d6"/>
    <stop offset=".6" stop-color="#647490"/><stop offset="1" stop-color="#384565"/>
  </linearGradient>
  <linearGradient id="brass">
    <stop stop-color="#d76d1b"/><stop offset=".25" stop-color="#ffce53"/><stop offset=".4" stop-color="#fffca5"/>
    <stop offset=".6" stop-color="#ffcf37"/><stop offset=".94" stop-color="#d97015"/><stop offset="1" stop-color="#ffc142"/>
  </linearGradient>
  <linearGradient id="blue" x2="0" y2="1">
    <stop stop-color="#baf6ff"/><stop offset=".4" stop-color="#3aaeff"/><stop offset="1" stop-color="#1248b1"/>
  </linearGradient>
  <radialGradient id="emerald">
    <stop stop-color="#bdff9c"/><stop offset=".65" stop-color="#50ef95" stop-opacity=".8"/>
    <stop offset="1" stop-color="#24d181" stop-opacity="0"/>
  </radialGradient>
  <g stroke="${wt}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path id="crown" fill="currentColor" d="M2 11 14 20 24 4 34 20 46 11 41 34H7ZM7 37H41V43H7Z"/>
    <g id="gold-star" stroke="${wt}" stroke-width="2.8" stroke-linejoin="round">
      <path fill="url(#sun)" d="M24 3 31 16 46 18 35 29 37 44 24 37 11 44 13 29 2 18 17 16Z"/>
      <path fill="none" stroke="#fffbc6" d="M10 21 19 19 24 10 29 19"/>
    </g>
    <g id="shell" stroke="#622f0c" stroke-width="1.2">
      <rect x="2" y="2" width="16" height="32" rx="4" fill="url(#brass)"/>
      <ellipse cx="10" cy="4" rx="7.7" ry="3.2" fill="#ffdc66"/>
      <ellipse cx="9" cy="3.5" rx="5.5" ry="1.6" stroke="none" fill="#fffac3"/>
      <path d="M2 27Q10 30 18 27V30Q10 33 2 30Z" fill="#cc7311"/>
      <rect x="1" y="31" width="18" height="4" rx="1.7" fill="url(#brass)"/>
      <path d="M6 10V24" stroke="#fffdc0" stroke-width="2"/>
    </g>
    <g id="shield" stroke="${wt}" stroke-width="2.7" stroke-linejoin="round">
      <path d="M24 2Q34 9 44 9Q44 35 24 46Q4 36 4 9Q15 9 24 2Z" fill="url(#sun)"/>
      <path d="M24 9 38 14Q37 30 24 39Q11 30 10 14Z" fill="url(#blue)" stroke-width="1.7"/>
      <path d="M25 12 17 26H23L21 35 31 21H25Z" fill="#fff6bd" stroke="none"/>
    </g>
    <g id="broken" stroke="${wt}" stroke-width="2.7" stroke-linejoin="round">
      <path fill="#a78b71" d="M23 3 19 19 25 21 17 41Q5 31 4 9ZM32 6 44 9Q43 34 24 45L33 17 27 15Z"/>
    </g>
    <g id="pistol" stroke="${wt}" stroke-width="2.3" stroke-linejoin="round" transform="rotate(-21 24 24)">
      <path fill="#be662c" d="M12 20Q9 28 0 34L7 40Q17 36 19 26H28V19Z"/>
      <path fill="url(#steel)" d="M9 11H15L16 15H40V12H46V23H30L28 27H11L8 24 4 23V17L10 16Z"/>
      <rect x="14" y="12" width="14" height="15" rx="4" fill="url(#brass)"/>
      <path stroke-width="2" d="M18 16V22M24 16V22M32 19H42"/>
    </g>
    <g id="shotgun" stroke="${wt}" stroke-width="2.1" stroke-linejoin="round" transform="rotate(-26 24 24)">
      <path fill="#be662c" d="M10 19 0 26 2 36 16 29 28 30 26 21Z"/>
      <rect x="14" y="12" width="34" height="9" rx="3" fill="url(#steel)"/>
      <rect x="16" y="21" width="32" height="9" rx="3" fill="url(#steel)"/>
      <path fill="url(#sun)" d="M12 13H25V30H12ZM36 12H41V30H36Z"/>
      <circle cx="17" cy="21" r="2" fill="#fdf0cd"/>
    </g>
    <g id="saw" stroke="${wt}" stroke-width="2.2" stroke-linejoin="round">
      <path fill="url(#steel)" d="M14 27 8 20 14 18 12 10 20 11 23 3 28 8 36 4 37 11 46 12 42 20 47 25 39 28 40 35 32 34 26 41 23 33 14 35Z"/>
      <circle cx="27" cy="21" r="9" fill="url(#brass)"/>
      <path fill="url(#steel)" d="M1 33 25 17Q34 16 31 25L8 44H2Z"/>
      <path fill="none" stroke="#ffcc36" stroke-width="3" d="M8 34 12 37M14 30 18 33M20 26 24 29"/>
    </g>
    <g id="laser" stroke="${wt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
      <path fill="url(#brass)" d="M8 26H19L25 40H7Z"/>
      <rect x="3" y="14" width="43" height="15" rx="6" fill="#64faff"/>
      <rect x="2" y="9" width="16" height="25" rx="6" fill="url(#steel)"/>
      <path fill="url(#brass)" d="M20 11H25V32H20ZM29 11H34V32H29ZM38 12H42V31H38Z"/>
      <circle cx="10" cy="21" r="5" fill="#64faff"/>
    </g>
    <g id="buggy" stroke="#212334" stroke-width="2" stroke-linejoin="round">
      <path fill="#262b3b" d="M4 20H15V37H4ZM33 20H44V37H33Z"/>
      <path fill="#f9fdff" d="M1 19 9 17 17 10H32L38 20 46 21 45 30H3Z"/>
      <path fill="url(#blue)" d="M12 18 18 12H23V19ZM26 12H31L35 19H26Z"/>
      <path fill="#4271bd" d="M12 24 39 25 36 30H11Z"/>
      <circle cx="11" cy="31" r="6.7" fill="#fff"/><circle cx="37" cy="31" r="6.7" fill="#fff"/>
      <path stroke-width="5.8" stroke-linecap="round" d="M11 31h.1M37 31h.1"/>
    </g>
    <g id="flag" stroke="#222330" stroke-width="2.4" stroke-linejoin="round" transform="rotate(15 24 24)">
      <path fill="#fff" d="M8 3H13V44H8ZM13 6Q20 2 29 5T45 5V28Q37 31 29 28T13 29Z"/>
      <path stroke="none" fill="#222330" d="M13 6L21 4V12L13 14ZM29 5L37 6V14L29 13ZM21 12L29 13V20L21 19ZM37 14L45 13V21L37 22ZM13 21L21 19V27L13 29ZM29 20L37 22V29L29 28Z"/>
    </g>
    <g id="zombie" stroke="${wt}" stroke-width="2.2" stroke-linejoin="round">
      <path fill="#98c93c" d="M5 23Q4 7 24 7T43 23L40 36 35 37 34 44H14L13 38 7 36Z"/>
      <circle cx="15.5" cy="25" r="7" fill="#fffab7"/><circle cx="32.5" cy="24" r="7" fill="#fffab7"/>
      <path d="M17 24h.2M30 25h.2" stroke-width="5" stroke-linecap="round"/>
      <path fill="#742e24" d="M17 35H30L28 41 16 39Z"/>
      <path d="M20 35V38M26 38V40" stroke="#fffbe4"/>
      <path fill="#bf6637" d="M3 10 11 12 14 3 32 2 36 10 45 8Q43 19 23 17T3 10Z"/>
      <path fill="#ffd348" d="M21 12 24 8 27 12 24 15Z"/>
    </g>
    <g id="gate" stroke="#1d324f" stroke-width="3" stroke-linejoin="round">
      <path fill="url(#blue)" d="M2 45V11L10 3H38L46 11V45H38V15L34 11H14L10 15V45Z"/>
      <path stroke="#a5fbff" stroke-width="3" fill="none" d="M6 38V15M42 38V15M15 7H33M16 25L24 18 32 25M16 35L24 28 32 35"/>
    </g>
    <g id="weapon-chest" stroke="#45220f" stroke-width="1.8" stroke-linejoin="round">
      <g stroke="none">
        <ellipse cx="24" cy="20" rx="25" ry="20" fill="url(#emerald)"/>
        <path fill="#7affab" d="M5 30Q-1 25 3 18T6 7Q11 12 8 18T12 26ZM35 19Q43 16 40 5Q47 9 45 16T45 26Z"/>
        <path fill="#caffb7" d="M13 15Q10 10 16 5L16 1Q21 6 18 10L20 16ZM31 14Q28 10 33 3Q32 9 36 10L35 17Z"/>
      </g>
      <path fill="#9f4c22" d="M5 18H43V43H5Z"/>
      <path fill="#da8435" d="M3 19 9 11H39L45 19V26H3Z"/>
      <path fill="none" d="M4 19H44M5 33H43M16 11 13 19M32 11 35 19"/>
      <path fill="url(#sun)" d="M3 20 9 11H15L10 20V26H3ZM45 20 39 11H33L38 20V26H45ZM4 36H11V44H4ZM37 36H44V44H37Z"/>
      <path fill="url(#sun)" d="M17 21H31V33L28 37H20L17 33Z"/>
      <circle cx="24" cy="27" r="2.6" stroke="none" fill="#412015"/>
      <path stroke="#412015" stroke-width="3" d="M24 27V33"/>
    </g>
    <g id="crate" stroke="#193122" stroke-width="2.5" stroke-linejoin="round">
      <path fill="#64e843" d="M2 11 11 3H37L46 11V44H2Z"/>
      <rect x="7" y="14" width="34" height="25" fill="#217e37"/>
      <path d="M2 11H46M13 3 35 11M35 3 13 11"/>
      <path stroke="#fffad0" stroke-width="4" d="M16 23V33M24 19V33M32 23V33"/>
    </g>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round">
    <path id="help" stroke="currentColor" stroke-linecap="round" stroke-width="7.2" fill="none" d="M12.5 15C13 2 36 2 35 15 35 23 24 22 24 30M24 41v.1"/>
    <g id="sound" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round" fill="none">
      <path fill="currentColor" d="M4 17H11L23 7V41L11 31H4Z"/><path d="M31 16Q38 24 31 32M37 9Q50 24 37 39"/>
    </g>
    <g id="phone" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" fill="none" stroke-linecap="round" transform="rotate(12 24 24)">
      <rect x="13" y="5" width="22" height="38" rx="4"/><path d="M16 34H32M24 38.5h.3M7 13 3 18 7 23 3 28 7 33M41 13 45 18 41 23 45 28 41 33"/>
    </g>
    <path id="pause" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="4" d="M10 8H17V40H10ZM31 8H38V40H31Z"/>
    <path id="play" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="5" d="M10 6 41 24 10 42Z"/>
    <path id="cross" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M10 10 38 38M38 10 10 38"/>
    <path id="left" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" d="M31 8 14 24 31 40"/>
    <path id="infinite" stroke="currentColor" fill="none" stroke-width="5.8" stroke-linejoin="round" d="M24 24C-3 -12 -3 60 24 24S51 60 24 24"/>
    <path id="grid" fill="currentColor" d="M5 5H21V21H5ZM27 5H43V21H27ZM5 27H21V43H5ZM27 27H43V43H27Z"/>
    <path id="lock" fill="currentColor" fill-rule="evenodd" d="M10 20V15A14 14 0 0 1 38 15V20H43V45H5V20ZM16 20H32V15A8 8 0 0 0 16 15ZM21 28V37H27V28Z"/>
    <path id="reset" fill="currentColor" d="M44 6V23H26L32 16A12 12 0 1 0 36 27H44A20 20 0 1 1 38 10Z"/>
    <g id="aim" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round">
      <circle cx="24" cy="24" r="16"/><path d="M2 24H13M35 24H46M24 2V13M24 35V46M24 24h.1"/>
    </g>
  </g>
</defs></svg>`,jh=["pistol","shotgun","saw","laser"],Ic=`<g stroke="${wt}" stroke-width="5" stroke-linejoin="round">
  <path fill="url(#steel)" d="M103 53 5 42 20 67 34 67 44 88 54 88 66 110 120 110Z"/>
  <path d="M20 66 93 72M42 87 93 90" fill="none"/>
  <path d="M17 50 74 56" stroke="#fff" stroke-width="3"/>
  <path fill="url(#sun)" d="M66 95 104 99 97 144 67 145 54 121Z"/>
  <circle cx="72" cy="120" r="6" fill="url(#steel)" stroke-width="3"/>
  <g transform="rotate(-24 110 136)">${Jt("shell",84,108,1.35)}${Jt("shell",112,100,1.65)}</g>
</g>`,Hg=`<svg class="emblem" viewBox="0 0 540 218" aria-hidden="true">
  ${Ic}<g transform="translate(540) scale(-1 1)">${Ic}</g>
  <path fill="url(#sun)" stroke="${wt}" stroke-width="6" stroke-linejoin="round"
    d="M60 45 96 23 222 23 270 6 318 23 444 23 480 45 460 123 423 158 270 181 117 158 80 123Z"/>
  <path fill="#853922" stroke="${wt}" stroke-width="5" d="M73 51 99 33H441L467 51 450 111H90Z"/>
  <path fill="#403047" d="M82 55 103 39H437L458 55 449 86H91Z"/>
  ${Jt("gold-star",248,1,.92)}
  ${tn("DEAD-TRACK",270,51,341,42,wt,wt,3)}
  ${tn("DEAD-TRACK",270,47,341,42,"#fff9d8")}
  ${tn("RELOAD",270,107,287,62,"#a73c18",wt,3.6)}
  ${tn("RELOAD",270,100,287,62,"url(#sun)",wt,1.9)}
  ${tn("RELOAD",270,100,287,62,"url(#sun)")}
  <path fill="#542b1c" stroke="${wt}" stroke-width="4" stroke-linejoin="round" d="M11 179H529L520 196 529 213H11L20 196Z"/>
  <path stroke="#eba241" stroke-width="2" d="M29 183H511M29 209H511"/>
  ${tn("Dodge to save ammo",131,188,201,16,"#fff0c5")}
  ${Jt("gold-star",239,184,.48)}
  ${tn("Shoot crystals to reload!",386,188,241,16,"#ffd752")}
</svg>`,eu=`<path fill="#a85432" d="M0 0H300V96H0Z"/>
  <path fill="#e5a758" d="M0 0H300V96H0Z"/>
  <path fill="#75605a" stroke="#fff1c7" stroke-width="4" d="M46 -5H254L320 102H-20Z"/>
  <path stroke="#ffdfaa" stroke-width="3" stroke-dasharray="16 10" d="M112 -3 94 102M188 -3 206 102"/>`,Bg=`<g stroke="#21233b" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="36" cy="47" rx="38" ry="7" fill="#31262d" opacity=".4"/>
  <path fill="#2a2c3e" d="M0 25H14V49H0ZM57 25H71V49H57Z"/>
  <path fill="url(#blue)" d="M4 21 12 5H60L67 21V42H4Z"/>
  <path fill="#314360" d="M12 22 17 9H54L60 22Z"/>
  <path stroke="#b5deff" d="M22 19 25 13M30 19 33 13"/>
  <rect x="17" y="24" width="38" height="18" fill="#242330" rx="3"/>
  ${[20,28,36,44].map(i=>Jt("shell",i,26,.38)).join("")}
  <path stroke="#ff623d" stroke-width="6" d="M10 27V37M61 27V37"/>
  <path stroke="#acbbd3" stroke-width="4" d="M18 45H53"/>
</g>`,zg=`${eu}
  <path fill="none" stroke="#213446" stroke-width="18" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="none" stroke="#55eafa" stroke-width="10" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="#55eafa" stroke="#213446" stroke-width="3" stroke-linejoin="round" d="M37 32 55 9 73 32Z"/>
  <g stroke="#302238" stroke-width="3" stroke-linejoin="round">
    <path fill="#ae6b43" d="M125 9H132V42H125ZM168 9H175V42H168Z"/>
    <path fill="#ffcf28" d="M117 13H183V34H117Z"/>
    <path fill="#302238" stroke="none" d="M118 13H128L138 34H128ZM138 13H148L158 34H148ZM158 13H168L178 34H168Z"/>
    <circle cx="128" cy="8" r="5" fill="#ff652e"/><circle cx="171" cy="8" r="5" fill="#ff652e"/>
  </g>
  ${Jt("zombie",222,17,1.16)}
  <path fill="#ff9331" stroke="#4c1b23" stroke-width="3" stroke-linejoin="round"
    d="M181 50 201 31V42H223V58H201V69Z"/>
  <g transform="translate(113 43) rotate(-9 36 25)">${Bg}</g>`,Uc="M267 57 49 67 189 33 64 20",kg=`${eu}${Jt("zombie",43,0,.8)}${Jt("zombie",143,13,.88)}
  <path fill="none" stroke="#ff8f11" stroke-width="11" stroke-linejoin="round" d="${Uc}"/>
  <path fill="none" stroke="#fff68b" stroke-width="5" stroke-linejoin="round" d="${Uc}"/>
  <g stroke="#fffbd4" stroke-width="2.3" stroke-linejoin="round">
    <path fill="url(#sun)" d="M217 34 236 6 255 34 249 75 236 88 222 75Z"/>
    <path fill="#fff590" d="M217 34 236 6 229 37Z"/><path fill="#ffc21c" d="M229 37 236 6 244 37 236 88Z"/>
    <path fill="none" d="M217 34 229 37H244L255 34M229 37 236 88"/>
    <path stroke="#ffdc23" fill="#fff" d="M49 51 52 63 65 67 52 71 49 83 46 71 33 67 46 63Z"/>
  </g>
  <rect x="94" y="61" width="110" height="29" rx="14" fill="#643017" stroke="#ffdb4c" stroke-width="3"/>
  ${tn("+2 AMMO",149,67,84,17,"#fff394")}`,Vg=`
  <path fill="#ffe4a5" d="M0 0H300V96H0Z"/>
  <path fill="#fff3ce" d="M54 70H300V96H54Z"/>
  <path fill="#67341e" d="M0 0H300V21H54V96H0Z"/>
  <path stroke="#f0b14c" stroke-width="2" d="M54 0V96M5 47H14M40 47H49"/>
  ${Jt("gate",7,1,.84)}${tn("OR",27,42,18,10,"#fff4bf")}
  ${Jt("weapon-chest",5,52,.92)}
  ${jh.map((i,e)=>{const t=85+e*61;return`${tn("T"+(e+1),t,4,20,13,"#fff6ce")}
      <circle cx="${t}" cy="46" r="22" fill="#fff9dd" stroke="#955c27" stroke-width="2.5"/>
      ${Jt(i,t-22,24,.92)}
      ${e<3?tn("→",t+30.5,37,12,18,"#783a19"):""}
      ${tn(i,t,76,[48,57,33,46][e],14,wt)}`}).join("")}`,Gg=`<path fill="#f4c781" d="M0 0H300V96H0Z"/>
  <path fill="#ff9d28" stroke="#e06326" stroke-dasharray="6 4" stroke-width="3"
    d="M51 4A44 44 0 1 0 51 92A44 44 0 1 0 51 4"/>
  <path fill="#fff381" d="M15 23 37 32 49 9 61 28 84 17 75 41 94 55 73 60 78 81 53 70 31 88 29 65 9 64 26 45Z"/>
  <g stroke="#58201b" stroke-width="2.6">
    <rect x="33" y="22" width="36" height="52" rx="6" fill="#ef4934"/>
    <path fill="#fc3" d="M31 37H71V59H31Z"/>
    <ellipse cx="51" cy="22" rx="17.5" ry="4" fill="#ff7551"/>
    <path fill="#7f2618" d="M50 41 57 54H44Z"/>
  </g>
  ${Jt("crate",116,7,1.31)}
  ${tn("+4 AMMO",147,70,74,15,"#165034")}
  <path fill="url(#steel)" stroke="#3f2920" stroke-width="3" d="M195 87V9H291V87H282V31H204V87Z"/>
  <path fill="#b23722" d="M196 10H290V30H196Z"/>
  ${tn("FINISH",243,14,53,12,"#fff3b4")}
  ${Jt("zombie",211,31,1.3)}
  <path fill="url(#steel)" stroke="#272339" stroke-width="3" d="M214 56Q214 29 243 29T272 56H263L244 50 224 56Z"/>
  <path fill="#fff3b4" stroke="#272339" stroke-width="2" d="M225 40 209 30 216 48ZM260 40 277 30 270 48Z"/>
  <path stroke="#32231c" stroke-width="4" d="M222 52 239 59M248 59 265 52"/>`;function ar(i,e,t,n,s,r=e){return`<article class="rule-card">
    <h3><b>${rt(String(i))}</b>${rt(e)}</h3>
    <svg role="img" aria-label="${r}" class="illustration" viewBox="0 0 300 96">${t}</svg>
    <div class="caption">${rt(n)}</div>
    <div class="detail">${s.map(rt).join(" ")}</div>
  </article>`}function Si(i,e,t){return`<button class="coin" id="btn-${i}" aria-label="${e}" title="${e}">${St(t)}</button>`}function Qt(i,e,t="",n=""){return`<button class="action ${n}" id="btn-${i}">${t?St(t):""}${rt(e)}</button>`}const Xg=`<section id="title" hidden>
  <h1><span class="sr">DEAD-TRACK RELOAD</span>${Hg}
    <span class="sr">DODGE TO SAVE AMMO • SHOOT CRYSTALS TO RELOAD!</span>
  </h1>
  <div class="launch">
    ${Qt("play","PLAY","play","primary")}
    ${Qt("endless","ENDLESS","infinite")}
    ${Qt("levels","LEVELS","grid")}
  </div>
</section>`,Wg=`<div id="coach" class="pill" hidden>
  <span id="step"></span>
  <svg id="hand" aria-hidden="true" viewBox="0 0 72 48">
    <path fill="#a84b19" d="M0 20 12 9V16H60V9L72 20 60 31V24H12V31Z"/>
    <path class="finger" fill="#fffbe3" stroke="${wt}" stroke-width="2.7" stroke-linejoin="round"
      d="M28 44 16 29Q14 21 21 24L27 28V7Q31 1 35 7V18Q39 14 43 19Q47 16 50 22Q57 20 57 28L52 44Z"/>
  </svg>
  <span id="instruction" role="status"></span>
  ${Qt("skip-tutorial","SKIP")}
</div>
<div id="spotlight" hidden aria-hidden="true">
  <svg viewBox="0 0 100 100" class="reticle" fill="none" stroke="#fff595" stroke-width="4" stroke-linecap="round">
    <circle cx="50" cy="50" r="40" stroke-dasharray="48 15" transform="rotate(12 50 50)"/>
    <path d="M50 3V19M50 81V97M3 50H19M81 50H97"/>
  </svg>
  <svg viewBox="0 0 60 66" class="marker" stroke="${wt}" stroke-width="3" fill="url(#sun)" stroke-linejoin="round">
    <path d="M6 4 30 19 54 4V18L30 34 6 18ZM6 29 30 44 54 29V43L30 60 6 43Z"/>
  </svg>
</div>
<div id="boss" class="pill" role="status" hidden>
  ${St("zombie")}<span id="boss-phase" hidden></span>
  <span id="boss-call"><span id="boss-prompt"></span><span id="boss-aim" hidden></span></span>
  <div><i></i></div><b></b>
</div>
<div id="crate-hint" class="pill" role="status" hidden>${St("weapon-chest")}${rt("GOLD CRATE = WEAPON UPGRADE!")}</div>`,Zg=`<section id="driving" hidden>
  <div id="dash">
    <button id="btn-select" class="pill" aria-label="Select level">
      <i>${St("gold-star")}</i><span id="level"></span><span id="flow-badge" hidden></span><span class="caret"></span>
    </button>
    <div id="weapon" class="pill">${jh.map((i,e)=>`<span class="weapon-tier" data-tier="${e+1}"${e?" hidden":""}><i>${St(i)}</i>${Jh(Eu[e+1])}</span>`).join("")}</div>
    <div id="armor" class="pill" role="img"></div>
    <div id="progress" class="pill" role="progressbar" aria-label="Track progress">
      <div class="track"><div id="distance"></div><div id="track-car">${St("buggy")}</div>${St("flag")}</div>
    </div>
    <div id="score" class="pill"><div>${rt("SCORE")}<span id="points"></span></div><b id="combo" hidden></b></div>
  </div>
  ${Wg}
  <div id="lanes" aria-hidden="true">
    ${[0,1,2].map(i=>`<div id="lane-${i}">${St("left")}</div>`).join("")}
  </div>
  <div class="deck">
    ${Si("left","Shift left","left")}
    <div id="tray">
      <div id="rounds">${`<svg viewBox="0 0 20 36" aria-hidden="true">${Jt("shell")}</svg>`.repeat(10)}</div>
      <span id="ammo"></span>
      <b id="empty" hidden>${rt("DODGE OR GRAB CRATE!")}</b>
    </div>
    ${Si("right","Shift right","left")}
  </div>
  <button id="btn-fire" class="coin primary">${St("aim")}${rt("FIRE")}</button>
</section>`,$g=`<section id="curtain" hidden>
  <div class="parchment" id="menu" hidden>
    <h2 id="menu-title"></h2>
    <div class="actions">
      ${Qt("resume","RESUME","play","primary")}
      ${Qt("restart","RESTART","reset")}
    </div>
    <div id="chapter-tabs" role="tablist" aria-label="Chapters">
      ${bi.map(({id:i})=>`<button role="tab" data-chapter="${i}" id="chapter-${i}" aria-controls="level-grid">
        ${rt("CH "+i)}<span class="chapter-stars">${St("gold-star")}<span id="chapter-score-${i}"></span></span>
      </button>`).join("")}
    </div>
    <h3 class="divider" id="chapter-title"></h3>
    <div id="level-grid" role="tabpanel"></div>
    <div class="actions">
      ${Qt("menu-rules","HOW TO PLAY","help")}
      ${Qt("menu-endless","ENDLESS MODE","infinite")}
    </div>
  </div>
  <div class="parchment result" id="won" hidden>
    <h2>${rt("TRACK CLEARED!")}</h2>
    <div id="rating" role="img"></div>
    <div id="badges"></div>
    <div class="actions">
      ${Qt("next","NEXT LEVEL","play","primary")}
      ${Qt("replay","REPLAY","reset")}
    </div>
    ${Qt("try-endless","TRY ENDLESS","infinite")}
  </div>
  <div class="parchment result" id="failed" hidden>
    <h2>${rt("BUGGY WRECKED!")}</h2>
    <div id="tip"></div>
    <div class="actions">
      ${Qt("retry","RETRY","reset","primary")}
      ${Qt("fail-levels","LEVELS","grid")}
    </div>
  </div>
</section>`,qg=`<dialog id="rules-modal" aria-labelledby="rules-title" class="parchment">
  <header>
    <h2 id="rules-title">${St("gold-star")}${rt("HOW TO PLAY")}${St("gold-star")}</h2>
    ${Si("dismiss","Close rules","cross")}
  </header>
  <div class="rules-grid">
    ${ar(1,"DODGE & SAVE AMMO",zg,"A/D · ←/→ · SWIPE",["Dodge striped barricades. Two hits wreck you!","Stalker arrows show where they hop."])}
    ${ar(2,"SHOOT CRYSTALS = +2 AMMO!",kg,"SPACE · TAP · FIRE",["Line up and shoot to clear all 3 lanes."])}
    ${ar(3,"EVOLVE 4 WEAPONS",Vg,"DRIVE THROUGH BLUE GATES",["OR GRAB GOLD WEAPON CRATES!"],"T1 PISTOL → T2 SHOTGUN → T3 SAW → T4 LASER")}
    ${ar(4,"BARRELS, CRATES & BOSS",Gg,"4 CHAPTERS · 40 LEVELS",["Blast barrels. Grab ammo. Beat every boss!","Multi-phase bosses · Weak lane +1 DMG"])}
  </div>
  <footer class="actions">
    ${Qt("replay-tutorial","REPLAY TUTORIAL","reset")}
    ${Qt("close-rules","GOT IT!","play","primary")}
  </footer>
</dialog>`,We=i=>document.getElementById(i),Zn=(i,e)=>{We(i).innerHTML=rt(e)},Ht=(i,e)=>{We(i).toggleAttribute("hidden",!e)};function Nc(i){const e=Bc(i);return e==="shoot"&&zc(i)?"finishing":e}function Yg(i){const e=i.indexOf("!")+1,t=i.slice(e).trim(),n=t.length/2,s=t.lastIndexOf(" ",n),r=t.indexOf(" ",n),a=s>=0&&(r<0||n-s<r-n)?s:r,o=a>0?[t.slice(0,a),t.slice(a+1)]:[t];return`<div id="fail-tip" role="status">${rt(i.slice(0,e))} ${o.map(rt).join(" ")}</div>`}class Qg{constructor(e,t){G(this,"levelsOpen",!1);G(this,"dialog");G(this,"previous");G(this,"displayedPercent",-1);G(this,"screen","");G(this,"crateHintSeen",!1);G(this,"crateHintUntil",0);G(this,"stars",[]);G(this,"highestUnlockedLevel",1);G(this,"currentLevel",1);G(this,"chapter",1);this.root=e,this.onCrateHint=t,e.innerHTML=`${Og}${Xg}${Zg}${$g}
      <nav aria-label="Game controls">
        ${Si("rules","How to Play","help")}${Si("audio","Sound","sound")}
        ${Si("haptics","Haptics","phone")}${Si("pause","Pause","pause")}
      </nav>${qg}`,this.dialog=e.querySelector("dialog")}setProgress(e){this.stars=Array.from(e.levelStars,Number),this.highestUnlockedLevel=e.highestUnlockedLevel,this.currentLevel!==e.currentLevel&&(this.chapter=cr[e.currentLevel-1].chapter),this.currentLevel=e.currentLevel,this.crateHintSeen=e.crateHintSeen,this.crateHintSeen||(this.crateHintUntil=0),this.screen==="menu"&&(this.screen="")}beginRun(){this.levelsOpen=!1,this.setRules(!1),this.resetTrack()}resetTrack(){this.crateHintUntil=0,this.previous=void 0}get rulesOpen(){return this.dialog.open}setRules(e){if(e!==this.rulesOpen)if(e){const t=this.previous?.phase==="playing";We("btn-close-rules").innerHTML=St("play")+rt(t?"RESUME":"GOT IT!"),this.dialog.showModal(),this.dialog.scrollTop=0,this.dialog.querySelector(".rules-grid").scrollTop=0}else this.dialog.close()}setPreferences(e,t){We("btn-audio").setAttribute("aria-pressed",String(!e)),We("btn-haptics").setAttribute("aria-pressed",String(t))}menu(e){const t=e.phase==="paused";Zn("menu-title",t?"PAUSED":"SELECT LEVEL"),We("btn-resume").innerHTML=St(t?"play":"left")+rt(t?"RESUME":"BACK"),Ht("btn-restart",t);for(const{id:n,name:s,startLevel:r,endLevel:a}of bi){const o=this.stars.slice(r-1,a).reduce((c,h)=>c+h,0),l=(a-r+1)*3;Zn("chapter-score-"+n,o+"/"+l),We("chapter-"+n).setAttribute("aria-label",`Chapter ${n}, ${s}, ${o} of ${l} stars`)}this.selectChapter(this.chapter,e)}selectChapter(e,t){const n=bi.find(l=>l.id===e);if(!n)return;this.chapter=e;for(const l of bi){const c=We("chapter-"+l.id);c.setAttribute("aria-selected",String(l.id===e)),c.tabIndex=l.id===e?0:-1}const{startLevel:s,endLevel:r,name:a}=n;Zn("chapter-title",`${a} · ${s}—${r}`);const o=We("level-grid");o.setAttribute("aria-labelledby","chapter-"+e),o.innerHTML=cr.slice(s-1,r).map(({level:l,flowTag:c})=>{const h=this.stars[l-1],u=l>this.highestUnlockedLevel,d=l===(t.mode==="endless"?this.currentLevel:t.level),f=[1,2,3].map(S=>`<i class="${h>=S?"earned":""}">${St("gold-star")}</i>`).join(""),g=Mo[c];return`<button data-level="${l}" aria-label="Level ${l}${g?", "+g:""}, ${u?"locked":h+" stars"}"
        aria-current="${d}" ${u?"disabled":""}>
        <span class="tile-number">${u?St("lock"):""}${rt(String(l))}</span>
        <span class="tile-stars">${f}</span>${Dc(c)}
      </button>`}).join("")}result(e){const t=e.phase==="won",n=We(t?"badges":"tip");if(n.innerHTML=`<div class="stats">${rt("SCORE "+e.score)}${rt("BEST COMBO X"+e.maxCombo)}</div>`,t){We("rating").setAttribute("aria-label",`${e.starsEarned} of 3 stars`),We("rating").innerHTML=[1,2,3].map(r=>`<span class="${r<=e.starsEarned?"earned":""}">${St("gold-star")}</span>`).join(""),n.innerHTML+=`<div class="awards">
        ${e.bossDefeated?rt("BOSS DEFEATED"):""}${e.hitsTaken?"":rt("ZERO HITS")}</div>`;const s=e.level===e.totalLevels;We("btn-next").innerHTML=St("play")+rt(s?"PLAY AGAIN":"NEXT LEVEL"),Ht("btn-try-endless",s)}else n.innerHTML+=Yg(e.failTip)}changeScreen(e,t){t==="menu"&&this.screen!=="rules"&&this.screen!==""&&(this.chapter=e.mode==="endless"?cr[this.currentLevel-1].chapter:e.chapter),this.screen=t,this.root.dataset.screen=t,Ht("title",t==="title"),Ht("driving",t==="playing"),Ht("curtain",["menu","failed","won"].includes(t));for(const s of["menu","failed","won"])Ht(s,t===s);We("btn-pause").innerHTML=St(t==="menu"?"play":"pause");const n=t==="menu"?e.phase==="paused"?"Resume":"Back":"Pause";We("btn-pause").setAttribute("aria-label",n),We("btn-pause").title=n,t==="menu"&&this.menu(e),(t==="won"||t==="failed")&&this.result(e)}dashboard(e,t){const n=this.previous;if(!n||e.mode!==n.mode||e.level!==n.level||e.endlessWave!==n.endlessWave){We("level").innerHTML=Jh(e.mode==="campaign"?"LVL "+e.level:"ENDLESS W"+e.endlessWave),We("btn-select").classList.toggle("endless",e.mode==="endless");const o=Dc(e.flowTag);We("flow-badge").innerHTML=o,Ht("flow-badge",!!o),We("btn-select").classList.toggle("special",!!o),We("btn-select").setAttribute("aria-label",`Select level, ${e.levelName} ${Mo[e.flowTag]}`)}if(e.weaponTier!==n?.weaponTier){const o=We("weapon"),l=!!n&&e.weaponTier>n.weaponTier;for(const c of o.children){const h=Number(c.dataset.tier);c.toggleAttribute("hidden",h!==e.weaponTier)}o.classList.toggle("evolved",l)}if(e.hp!==n?.hp){const o=We("armor");o.innerHTML=St("shield").repeat(e.hp)+St("broken").repeat(e.maxHp-e.hp),o.setAttribute("aria-label",`Armor ${e.hp} of ${e.maxHp}`)}e.score!==n?.score&&Zn("points",String(e.score)),e.combo!==n?.combo&&(Ht("combo",e.combo>=2),e.combo>=2&&Zn("combo","x"+e.combo+" COMBO!"));const s=Math.min(100,Math.max(0,100*e.progress));if((!n||Math.abs(s-this.displayedPercent)>=.15||s!==this.displayedPercent&&(s===0||s===100))&&(We("distance").style.transform=`scaleX(${s/100})`,We("track-car").style.transform=`translateX(${s-100}%)`,this.displayedPercent=s),(!n||Math.round(s)!==Math.round(n.progress*100))&&We("progress").setAttribute("aria-valuenow",String(Math.round(s))),e.maxAmmo!==n?.maxAmmo||e.ammo!==n?.ammo){const o=We("rounds").children;for(let l=0;l<o.length;l++)e.maxAmmo!==n?.maxAmmo&&o[l].toggleAttribute("hidden",l>=e.maxAmmo),(!n||l<n.ammo!=l<e.ammo)&&o[l].classList.toggle("loaded",l<e.ammo);Zn("ammo",e.ammo+"/"+e.maxAmmo),Ht("empty",e.ammo===0),We("tray").classList.toggle("dry",e.ammo===0)}const r=Nc(e);Ht("boss",!!r);const a=!e.tutorial.active&&!r;if(!this.crateHintSeen&&a&&e.entities.some(o=>o.alive&&o.kind==="weapon_crate"&&o.z>=e.z+6&&o.z<=e.z+44)&&(this.crateHintSeen=!0,this.crateHintUntil=e.elapsedTime+2.2,this.onCrateHint()),Ht("crate-hint",a&&e.elapsedTime<this.crateHintUntil),r){const o=We("boss"),l=n&&Nc(n);if(!l||e.bossPhase!==n?.bossPhase||e.bossWeakLane!==n.bossWeakLane){const c=e.bossMaxPhases>=2;if(Ht("boss-phase",c),Ht("boss-aim",c&&e.bossWeakLane!==null),c){const h=Array.from({length:e.bossMaxPhases},(u,d)=>`<em class="${d<e.bossPhase?"lit":""}"></em>`).join("");We("boss-phase").innerHTML=rt(`P${e.bossPhase}/${e.bossMaxPhases}`)+`<span>${h}</span>`}else We("boss-phase").replaceChildren();c&&e.bossWeakLane!==null?Zn("boss-aim","AIM "+["LEFT","CENTER","RIGHT"][e.bossWeakLane]+"!"):We("boss-aim").replaceChildren()}if(l!==r){const c=r==="ahead";Zn("boss-prompt",c?"BOSS AHEAD!":r==="finishing"?"FINAL SHOT!":"SHOOT THE BOSS!"),o.style.background=c?"linear-gradient(#ffe79b, #ffb229)":"linear-gradient(#c71c36, #8b071e)",o.style.color=c?"#512507":"#fff18b",o.style.borderColor=c?wt:"#ffce43"}(!l||n?.bossHp!==e.bossHp||n.bossMaxHp!==e.bossMaxHp)&&(o.querySelector("i").style.transform=`scaleX(${e.bossHp/e.bossMaxHp})`,o.querySelector("b").innerHTML=rt(String(e.bossHp)))}}guide(e,t){const n=e.tutorial;Ht("coach",n.active),n.active&&n.stepId!==this.previous?.tutorial.stepId&&(Zn("step",n.stepIndex+1+"/3"),We("instruction").innerHTML=n.prompt.split(" — ").map(rt).join(" <i>"+rt("—")+"</i> "),Ht("hand",n.stepId==="dodge"));const s=n.highlightLane===e.lane;We("btn-fire").classList.toggle("hint",n.highlightFire&&s),We("btn-left").classList.toggle("hint",n.active&&(n.highlightLane??0)<e.lane),We("btn-right").classList.toggle("hint",n.active&&(n.highlightLane??2)>e.lane);const r=n.stepId==="ricochet"?"crystal":n.stepId==="evolve"?"evo_gate":"barricade",a=n.active&&e.entities.find(l=>l.kind===r&&l.alive&&l.z>=e.z&&l.z-e.z<40),o=We("spotlight");if(a||Ht("spotlight",!1),a){const l=t.projectTrackToScreen(a.lane,a.z,r==="crystal"?1.8:r==="evo_gate"?4:1);Ht("spotlight",l.visible),o.dataset.target!==r&&(o.dataset.target=r),o.style.transform=`translate(${l.x}px,${l.y}px)`}for(const l of t.getLaneScreenCenters(e.z)){const c=We("lane-"+l.lane);c.toggleAttribute("hidden",l.lane===e.lane),l.lane!==e.lane&&(c.classList.toggle("guide",n.active&&(n.highlightLane===null||l.lane===n.highlightLane)),c.style.transform=`translate(${l.x}px,${l.y}px) scaleX(${l.lane<e.lane?1:-1})`)}}update(e,t){const n=this.rulesOpen?"rules":this.levelsOpen||e.phase==="paused"?"menu":e.phase;n!==this.screen&&this.changeScreen(e,n),n==="playing"?(this.dashboard(e,t.isSoftwareGL),this.guide(e,t),this.previous=e):this.previous=void 0}laneZones(e,t){const n=["Left","Center","Right"];return t.getLaneScreenCenters(e.z).map(({lane:s,x:r,y:a})=>({id:"lane-"+s,lane:s,label:n[s]+" lane",x:r,y:a,radius:Math.min(32,innerWidth*.075,innerHeight*.06)}))}primaryButton(e){const t=this.rulesOpen?"close-rules":this.levelsOpen||e.phase==="paused"?"resume":e.phase==="title"?"play":e.phase==="won"?"next":e.phase==="failed"?"retry":"fire";return We("btn-"+t)}targets(e,t){const n=this.primaryButton(e),{left:s,top:r,width:a,height:o}=n.getBoundingClientRect(),l={id:n.id,label:n.textContent.trim(),x:s+a/2,y:r+o/2,radius:Math.min(a,o)/2};return e.phase==="playing"?[l,...this.laneZones(e,t)]:[l]}}const Kg={currentLevel:1,highestUnlockedLevel:1,bestScore:0,endlessBestScore:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,crateHintSeen:!1,levelStars:"0".repeat(Kn)};function ws(i){return Math.max(1,Math.min(Kn,Math.trunc(i)||1))}function Fc(i){return ws(i.replace(/0+$/,"").length+1)}const Mt=new pu({gameId:"012-dead-track-reload",schemaVersion:1,defaults:Kg,legacyMigrate(i){let e=!1;function t(c){const h=i("dead-track."+c);return h!==null&&(e=!0),h}const n=Number(t("best")),s=Array.from({length:Kn},(c,h)=>{const u=Number(t("stars."+(h+1)));return Number.isSafeInteger(u)?Math.min(3,Math.max(0,u)):0}).join(""),r=Fc(s),a=t("muted")!=="1",o=t("haptics")!=="0",l=t("guided")==="1";return e?{bestScore:Number.isSafeInteger(n)?n:0,levelStars:s,currentLevel:r,highestUnlockedLevel:r,soundEnabled:a,hapticsEnabled:o,tutorialCompleted:l}:null},normalize(i){return i.levelStars=i.levelStars.slice(0,Kn).replace(/[^0-3]/g,"0").padEnd(Kn,"0"),i.currentLevel=ws(i.currentLevel),i.highestUnlockedLevel=Math.max(i.currentLevel,ws(i.highestUnlockedLevel),Fc(i.levelStars)),i.bestScore=Math.max(0,Math.trunc(i.bestScore)),i.endlessBestScore=Math.max(0,Math.trunc(i.endlessBestScore)),i}});function or(i,e){const t=new Cr(i.currentLevel,i.bestScore);return e&&t.startCampaign(i.currentLevel),i.tutorialCompleted&&t.skipTutorial(),t}function Oc(i){const e=new Cr(1,i.endlessBestScore);return e.startEndless(),e}async function Jg(){await Mt.init();const i=Mt.get(),e=document.querySelector("#game-canvas"),t=document.getElementById("hud"),n=new yu,s=new _u;let r=or(i,!1);const a=new Ng(e),o=new Qg(t,()=>Mt.patch({crateHintSeen:!0})),l=new Nu,c={swipeCount:0,tapFireCount:0,misTapCount:0},h=new Set(["kill_zombie","kill_brute","kill_boss","crystal_ricochet","ammo_pickup","weapon_evolve"]);let u=r.getState(),d=null,f=!i.soundEnabled;const g=()=>typeof document.hasFocus=="function"?document.hasFocus():!0;let S=g(),_=document.hidden;const m=()=>_||!S;let M=!1,A=!1,y=!1,R=!1,E=null,p=!1,b=null,D=null,C=0,U=null,N=performance.now(),P=0,z=!0;function V(T){f=!T.soundEnabled,n.setUserMuted(f),s.setEnabled(T.hapticsEnabled),o.setPreferences(f,T.hapticsEnabled),o.setProgress(T)}V(i);function Y(){ot();const T=U?.id;U=null,T!==void 0&&e.hasPointerCapture(T)&&e.releasePointerCapture(T)}function F(T){const pe=u;u=r.getState();const Se=r.drainEvents();Se.length&&!m()&&(n.playEvents(Se),s.playEvents(Se));for(const Le of Se){if(d===null&&h.has(Le.type)&&(d=Le.time),Le.type==="level_won"){const ie=[...Mt.get().levelStars],lt=u.level-1;ie[lt]=String(Math.max(Number(ie[lt]),u.starsEarned)),Mt.patch({levelStars:ie.join(""),currentLevel:ws(u.level+1)}),o.setProgress(Mt.get())}Le.type==="tutorial_advance"&&u.tutorial.completed&&Mt.patch({tutorialCompleted:!0})}if(u.mode===pe.mode&&u.bestScore>pe.bestScore){const Le=u.mode==="endless"?"endlessBestScore":"bestScore";u.bestScore>Mt.get()[Le]&&Mt.patch({[Le]:u.bestScore})}u.phase!=="playing"&&Y(),a.handleEvents(Se,u),T!==void 0&&a.render(u,T),o.update(u,a)}function K(T){m()||(Y(),M=A=y=!1,o.beginRun(),d=null,T(),N=performance.now(),F())}function W(T,pe=!1){const Se=ws(T);Mt.patch({currentLevel:Se,highestUnlockedLevel:Math.max(Mt.get().highestUnlockedLevel,Se),...pe&&{tutorialCompleted:!1}});const Le=Mt.get();return o.setProgress(Le),Le}function j(T){K(()=>{r=or(W(T),!0)})}function ue(){K(()=>{r=Oc(Mt.get())})}function xe(){u.mode==="endless"?ue():j(u.level)}function He(){K(()=>{r=or(W(1,!0),!0)})}function $(){m()||u.mode!=="campaign"||u.level!==1||(r.skipTutorial(),Mt.patch({tutorialCompleted:!0}),F())}function oe(T,pe="campaign"){Y();const Se=pe!=="reset"&&u.phase!=="title";r=pe==="endless"?Oc(T):or(T,Se),pe==="reset"?(M=A=y=!1,o.beginRun()):(o.resetTrack(),Se&&(o.levelsOpen=!1,m()&&(M=!0))),r.setPaused(M||A||y),d=null,z=!0,N=performance.now(),F()}function Me(T){const pe=Mt.get();if(!Mt.patch(T))return;const Se=Mt.get();V(Se),Se.currentLevel!==pe.currentLevel||u.mode==="campaign"&&(Se.bestScore!==pe.bestScore||!Se.tutorialCompleted&&pe.tutorialCompleted&&u.level===1)?oe(Se):u.mode==="endless"&&Se.endlessBestScore!==pe.endlessBestScore?oe(Se,"endless"):(Se.tutorialCompleted&&!pe.tutorialCompleted&&r.skipTutorial(),F())}function Ae(){r.setPaused(M||A||y),N=performance.now(),F()}function fe(T){m()||y||u.phase!=="playing"&&u.phase!=="paused"||(A=T,T||(M=!1),Ae())}function Ne(){m()||y||(y=!0,o.setRules(!0),Ae())}function dt(){m()||!y||(y=!1,o.setRules(!1),Ae())}function Ce(){y?dt():u.phase==="playing"||u.phase==="paused"?fe(u.phase==="playing"):(o.levelsOpen=!o.levelsOpen,o.update(u,a))}function tt(T){if(m())return{moved:!1,lane:u.lane};const pe=r.setLane(T);return F(),pe}function at(T){r.shiftLane(T),F()}function ke(){if(m())return{fired:!1,reason:"not_playing",ammoLeft:u.ammo,tier:u.weaponTier};const T=r.fire();return F(),T}function At(){c.tapFireCount++,ke()}function gt(T){if(!(m()||T.disabled)){switch(T.id){case"btn-left":return at(-1);case"btn-right":return at(1);case"btn-fire":return At();case"btn-play":j(Mt.get().currentLevel);break;case"btn-next":j(u.level%Kn+1);break;case"btn-replay":case"btn-retry":case"btn-restart":xe();break;case"btn-endless":case"btn-menu-endless":case"btn-try-endless":ue();break;case"btn-select":case"btn-pause":case"btn-levels":case"btn-fail-levels":case"btn-resume":Ce();break;case"btn-rules":case"btn-menu-rules":Ne();break;case"btn-close-rules":case"btn-dismiss":dt();break;case"btn-replay-tutorial":He();break;case"btn-skip-tutorial":$();break;case"btn-audio":Me({soundEnabled:f});break;case"btn-haptics":Me({hapticsEnabled:!s.isEnabled()});break;default:if(T.dataset.chapter)o.selectChapter(Number(T.dataset.chapter),u);else if(T.dataset.level)j(Number(T.dataset.level));else return}n.playUiClick(),s.trigger("tap")}}function jt(T){m()&&(T.preventDefault(),T.stopImmediatePropagation())}for(const T of["keydown","keyup","pointerdown","pointermove","pointerup","click","cancel"])window.addEventListener(T,jt,{capture:!0});window.addEventListener("pointerdown",T=>{T.isPrimary&&T.button===0&&(E=T.pointerId),R=!1,n.unlock()},{capture:!0}),t.addEventListener("pointerdown",T=>{if(m()||!T.isPrimary||T.button!==0)return;const pe=T.target.closest("#btn-fire, #btn-left, #btn-right");if(!(!pe||pe.disabled)){b={id:T.pointerId,button:pe};try{pe.setPointerCapture(T.pointerId)}catch{}}});function ot(T){if(!b||T&&T.pointerId!==b.id)return;const{id:pe,button:Se}=b;if(b=null,Se.hasPointerCapture(pe)&&Se.releasePointerCapture(pe),T?.type!=="pointerup"||m()||Se.disabled){E===pe&&(E=null);return}D=Se,C=performance.now()+500;const Le=Se.getBoundingClientRect(),ie=12;T.clientX>=Le.left-ie&&T.clientX<=Le.right+ie&&T.clientY>=Le.top-ie&&T.clientY<=Le.bottom+ie&&gt(Se)}window.addEventListener("pointerup",ot),window.addEventListener("pointercancel",ot),window.addEventListener("lostpointercapture",ot),t.addEventListener("click",T=>{if(T.detail>0&&(E===null||T.pointerId>0&&T.pointerId!==E))return T.preventDefault();const pe=T.target.closest("button");if(pe&&pe===D&&performance.now()<=C&&T.detail>0){D=null;return}pe&&gt(pe)}),t.querySelector("dialog").addEventListener("cancel",T=>{T.preventDefault(),dt()});function en(T){if(!U||T.pointerId!==U.id||U.swiped)return;const pe=T.clientX-U.x,Se=T.clientY-U.y;(Math.abs(pe)>=22||Math.abs(Se)>=22)&&(U.moved=!0),Math.abs(pe)>=26&&Math.abs(pe)>Math.abs(Se)*1.15&&(U.swiped=!0,c.swipeCount++,at(pe>0?1:-1))}e.addEventListener("pointerdown",T=>{u.phase!=="playing"||U||T.button!==0||!T.isPrimary||(e.setPointerCapture(T.pointerId),U={id:T.pointerId,x:T.clientX,y:T.clientY,start:T.timeStamp,swiped:!1,moved:!1})}),e.addEventListener("pointermove",en),e.addEventListener("pointerup",T=>{if(!U||T.pointerId!==U.id)return;en(T);const pe=U;if(U=null,pe.swiped||T.timeStamp-pe.start>=320)return;if(pe.moved){c.misTapCount++;return}const Se=o.laneZones(u,a).find(Le=>Math.hypot(Le.x-pe.x,Le.y-pe.y)<=Le.radius);Se&&Se.lane!==u.lane?tt(Se.lane):At()});function Rt(T){U?.id===T.pointerId&&(U=null)}e.addEventListener("lostpointercapture",Rt),e.addEventListener("pointercancel",Rt),window.addEventListener("keydown",T=>{if(T.altKey||T.ctrlKey||T.metaKey)return;const pe=T.code;if(pe==="Tab"&&(R=!0),T.target instanceof HTMLButtonElement&&T.target.dataset.chapter&&(pe==="ArrowLeft"||pe==="ArrowRight"||pe==="Home"||pe==="End")){T.preventDefault();const lt=[...t.querySelectorAll("[data-chapter]")],Pe=pe==="ArrowLeft"?-1:1,Ie=pe==="Home"?0:pe==="End"?lt.length-1:(lt.indexOf(T.target)+Pe+lt.length)%lt.length;R=!0,lt[Ie].focus(),lt[Ie].click();return}const Se=["Enter","Space","KeyW","ArrowUp"].includes(pe),Le=pe==="KeyH"||T.key==="?",ie=pe==="Escape"||pe==="KeyP";if(!(!Se&&!Le&&!ie&&!["KeyA","KeyD","ArrowLeft","ArrowRight","KeyR"].includes(pe))){if(T.repeat)return T.preventDefault();if(pe==="Space"&&(p=!0),n.unlock(),!(y&&!ie&&!Le)&&!(R&&(pe==="Space"||pe==="Enter")&&T.target instanceof HTMLButtonElement)){if(T.preventDefault(),Le)return y?dt():Ne();if(ie)return Ce();if(Se){u.phase==="playing"?ke():o.primaryButton(u).click();return}if(pe==="KeyR"&&(u.phase==="playing"||u.phase==="failed"))return xe();u.phase==="playing"&&at(pe==="ArrowLeft"||pe==="KeyA"?-1:1)}}}),window.addEventListener("keyup",T=>{T.code==="Space"&&(p||T.preventDefault(),p=!1)});function Ot(){u.phase==="playing"&&(M=!0,Ae())}function Dt(){const T=m();n.setAutoMuted(T),s.setAutoMuted(T),N=performance.now(),P=0,T&&(E=null,R=p=!1,Y(),Ot())}window.addEventListener("blur",()=>{S=!1,Dt()}),window.addEventListener("pagehide",()=>{_=!0,S=!1,Dt()}),document.addEventListener("visibilitychange",()=>{_=document.hidden,Dt()}),window.addEventListener("focus",()=>{S=!0,_||(_=document.hidden),Dt()}),window.addEventListener("pageshow",()=>{_=document.hidden,S=g(),Dt()}),e.addEventListener("webglcontextlost",Ot),e.addEventListener("webglcontextrestored",()=>{z=!0}),window.addEventListener("resize",()=>{a.resize(),z=!0}),Dt(),Uu({version:"2.0",save:{get:()=>Mt.get(),meta:()=>Mt.meta(),jumpToLevel(T){oe(W(T))},patch:Me,reset(){Mt.reset();const T=Mt.get();V(T),oe(T,"reset")},flush:()=>Mt.flush()},getState:()=>r.getState(),getInteractiveTargets:()=>o.targets(u,a),loadLevel:j,loadEndless:ue,resetLevel:xe,setLane:tt,fire:ke,setPaused:fe,skipTutorial:$,openRulesModal:Ne,closeRulesModal:dt,getAudioLog:()=>n.getAudioLog(),getHapticsLog:()=>s.getLog(),getTelemetry:()=>({...l.read(),...c,firstRewardSec:d,rulesModalOpen:y,manualPaused:A,systemPaused:M||m(),backgrounded:m(),autoMuted:m(),userMuted:f,hapticsEnabled:s.isEnabled(),storageAvailable:Mt.meta().adapter!=="memory"})});function Wt(T){const pe=m();pe&&Ot();const Se=Math.min(Math.max((T-N)/1e3,0),.05);N=T;const Le=pe||y||o.levelsOpen||u.phase==="paused";!Le||z?(P&&l.record(T-P),P=T,Le||r.tick(Se),F(Le?0:Se),z=!1):P=0,requestAnimationFrame(Wt)}F(),requestAnimationFrame(Wt)}Jg();
