var Lu=Object.defineProperty;var Pu=(i,e,t)=>e in i?Lu(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var H=(i,e,t)=>Pu(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Du(){let i;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(i=t.data,typeof i?.getItem=="function"&&typeof i.setItem=="function")},getItem:e=>i.getItem(e),setItem:(e,t)=>i.setItem(e,t)}}function Iu(){return{name:"local",getItem:i=>window.localStorage.getItem(i),setItem:(i,e)=>window.localStorage.setItem(i,e)}}function Uu(){const i=new Map;return{name:"memory",getItem:e=>i.get(e)??null,setItem:(e,t)=>{i.set(e,t)}}}const Cl=9e5,Nu=new TextEncoder;function Fu(i){if(typeof i!="string"||i.length<3||i.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${i}:save`}function Ll(i){return i.length<Cl&&Nu.encode(i).byteLength<Cl}function Hi(i){return i!==null&&typeof i=="object"&&!Array.isArray(i)}function Pl(i){return typeof i=="boolean"||typeof i=="string"||Number.isFinite(i)}async function Ou(i,e,t){if(!i.init)return!0;let n;try{return await Promise.race([i.init(e),new Promise(s=>{n=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(n)}}class Hu{constructor(e){H(this,"options");H(this,"key");H(this,"platforms",[Du()]);H(this,"local",Iu());H(this,"memory",Uu());H(this,"targets",[]);H(this,"initialization");H(this,"hydrated",!1);H(this,"timer");H(this,"data");H(this,"serialized");H(this,"persisted");H(this,"onExit",()=>this.flush());H(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=Fu(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!Hi(e.defaults)||!Object.values(e.defaults).every(Pl))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},n=JSON.stringify(t);if(!Ll(n))throw new RangeError("Save must be smaller than 900 KB");return n}merge(e,t){const n={...e};if(Hi(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&Pl(r)&&(n[s]=r)}return n}normalize(e,t){const n=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(n)):n}restore(e,t){if(!Ll(e))throw new RangeError("Oversized save");let n;try{n=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!Hi(n)||!Hi(n.data)){if(t&&(!Hi(n)||n.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=n.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=n.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!Hi(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await Ou(e,this.key,this.options.initTimeoutMs??3500))continue;const n=e.getItem(this.key);if(n!==null){const{data:s,migrated:r}=this.restore(n,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?n:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),n=this.encode(t);return n===this.serialized?!1:(this.serialized=n,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const Na={tap:[10],lane:[8],fire:[6],charge:[12,24,14],hit:[16],combo:[22],ricochet:[14,18,22,18,28],explosion:[22,18,30],evolve:[18,20,32],flip:[14,18,26],overdrive:[14,16,24,16,30],win:[25,45,55],fail:[40,30,40]},Bu=[14,16,26,16,30],ku=65,zu=80,Vu=150,Bs=()=>typeof performance>"u"?Date.now():performance.now();function vt(i,e,t=Na[e]){return{priority:i,kind:e,pattern:t}}const xi={auto_fire:vt(1,"fire"),lane_switch:vt(2,"lane"),hit_zombie:vt(3,"hit",[9]),crate_hit:vt(3,"hit",[9]),crystal_hit:vt(3,"hit",[9]),barrel_hit:vt(3,"hit",[9]),hit_brute:vt(3,"hit",[11]),barricade_clank:vt(3,"hit",[11]),hit_boss:vt(4,"hit",[11]),gate_charge:vt(4,"charge",[11]),kill_zombie:vt(5,"hit"),kill_brute:vt(5,"combo"),crate_break:vt(6,"combo",[16,18,22]),gate_claim_blue:vt(7,"charge"),barrel_explode:vt(8,"explosion"),crystal_ricochet:vt(9,"ricochet"),gate_flip:vt(10,"flip"),weapon_evolve:vt(11,"evolve"),overdrive_start:vt(12,"overdrive"),boss_phase_shift:vt(13,"explosion",[24,22,34]),player_hit:vt(14,"hit",[32]),gate_hit_red:vt(15,"hit",[26,20,18]),kill_boss:vt(16,"explosion",[30,20,45]),level_failed:vt(17,"fail"),level_won:vt(18,"win"),overdrive_end:null,shifter_hop:null,tutorial_advance:null};class Gu{constructor(){H(this,"enabled",!0);H(this,"autoMuted",!1);H(this,"lastPulse",-1/0);H(this,"busyUntil",0);H(this,"vibratingUntil",0);H(this,"cancellation");H(this,"deferred");H(this,"pending");H(this,"hasBarrel",!1);H(this,"log",[]);H(this,"cancelVibration",()=>{this.cancellation!==void 0&&clearTimeout(this.cancellation),this.cancellation=void 0;const e=Bs();if(e<this.vibratingUntil&&(typeof document>"u"||!document.hidden)){const t=this.lastPulse+ku;if(e<t){t<this.vibratingUntil&&(this.cancellation=setTimeout(this.cancelVibration,Math.ceil(t-e)));return}try{navigator.vibrate(0)}catch{}this.lastPulse=Bs(),this.busyUntil=this.lastPulse}this.vibratingUntil=0});H(this,"flush",()=>{const e=this.pending;if(!e)return;const t=this.hasBarrel&&e.type==="crystal_ricochet";this.pending=void 0,this.hasBarrel=!1;const{priority:n,kind:s,pattern:r}=xi[e.type];e.type==="kill_zombie"&&(e.combo??0)>1?this.pulse("combo",Na.combo,n,e.type):this.pulse(s,t?Bu:r,n,e.type)})}setEnabled(e){e||this.stop(),this.enabled=e}isEnabled(){return this.enabled}setAutoMuted(e){e&&this.stop(),this.autoMuted=e}canPlay(){return this.enabled&&!this.autoMuted&&(typeof document>"u"||!document.hidden&&document.hasFocus?.()!==!1)}stop(){this.deferred&&clearTimeout(this.deferred.timer),this.deferred=void 0,this.pending=void 0,this.hasBarrel=!1,this.cancelVibration()}getLog(){return this.log.map(e=>({...e,pattern:e.pattern.slice()}))}clearLog(){this.log.length=0}trigger(e,t=Na[e]){const n=e==="win"?xi.level_won.priority:e==="fail"?xi.level_failed.priority:0;this.pulse(e,t,n)}pulse(e,t,n,s){if(!this.canPlay())return;const r=Bs(),a=e==="fire"?Vu:zu,o=Math.max(this.lastPulse+a,this.busyUntil)-r;if(this.deferred){if(this.deferred.priority>=n)return;clearTimeout(this.deferred.timer),this.deferred=void 0}if(o>0){if(n>=xi.crate_break.priority){const f=setTimeout(()=>{this.deferred=void 0,this.pulse(e,t,n,s)},Math.ceil(o));this.deferred={timer:f,priority:n}}return}let l=0;this.cancellation!==void 0&&clearTimeout(this.cancellation),this.cancellation=void 0;for(const f of t)l+=f;let c=!1,h=!1;try{c=typeof navigator<"u"&&typeof navigator.vibrate=="function",c&&navigator.userActivation?.hasBeenActive!==!1&&(h=navigator.vibrate(t))}catch{c=!1}this.lastPulse=Bs(),this.busyUntil=this.lastPulse+l,this.vibratingUntil=h?this.busyUntil:0,this.log.push({timeMs:Math.round(this.lastPulse),kind:e,event:s,pattern:t.slice(),supported:c}),this.log.length>120&&this.log.shift()}playEvent(e){!this.canPlay()||!xi[e.type]||(this.pending||queueMicrotask(this.flush),this.consider(e))}playEvents(e){if(!(!e.length||!this.canPlay())){for(const t of e)this.consider(t);this.flush()}}consider(e){const t=xi[e.type];if(!t)return;e.type==="barrel_explode"&&(this.hasBarrel=!0);const n=this.pending,s=n?xi[n.type].priority:0;(!n||t.priority>s||t.priority===s&&(e.combo??0)>(n.combo??0))&&(this.pending=e)}}const Xu=.68,Wu=16,Jr=300,Dn=24e3,Sr=Float32Array.from({length:8192},(i,e)=>Math.sin(e*Math.PI/4096)),Dl=Sr.length-1,rn=523.25113,Zu=[0,2,4,7,9],$u={auto_fire:42,lane_switch:75,shifter_hop:90,hit_zombie:28,hit_brute:30,hit_boss:28,gate_charge:28,crate_hit:32,barrel_hit:32,crystal_hit:30,barricade_clank:35,kill_zombie:0,kill_brute:0,crate_break:0},qu=Float32Array.from({length:1025},(i,e)=>Math.tanh(1.25*(e/512-1)));function Il(){return typeof performance>"u"?Date.now():performance.now()}class xt{constructor(e,t,n,s){H(this,"pcm");H(this,"buffer");this.bus=e,this.hz=t,this.gain=n,this.pcm=new Float32Array(Math.ceil(Dn*s))}tone(e,t,n,s=1,r=0,a=0,o=.002){const l=Math.round(r*Dn),c=Math.round(n*Dn),h=Sr.length/Dn;let f=0;for(let u=0;u<c;u++){const d=1-u/c,g=d*d;f+=h*(t+(e-t)*g*g);const v=Math.min(1,u/(o*Dn))*g;this.pcm[l+u]+=s*v*(Sr[f&Dl]+a*Sr[2*f&Dl])}return this}noise(e,t,n,s=1,r=0){const a=Math.round(r*Dn),o=Math.round(n*Dn),l=1-Math.exp(-2*Math.PI*e/Dn),c=1-Math.exp(-2*Math.PI*t/Dn);let h=0,f=0;for(let u=0;u<o;u++){const d=Math.random()*2-1;h+=l*(d-h),f+=c*(d-f);const g=1-u/o;this.pcm[a+u]+=(f-h)*s*Math.min(1,u/18)*g*g}return this}brass(e,t,n){return this.tone(e*.94,e,n,.78,t,.42,.012).tone(e*3.02,e*3,n*.68,.17,t,0,.016)}booms(){for(const[e,t,n]of[[0,110,1],[.055,154,.76],[.12,94,.94]])this.tone(t,34,.27,n,e,.31).noise(65,2300,.21,n*1.65,e).noise(2500,8900,.095,n*.68,e+.016);return this}prepare(e){if(this.buffer)return this.buffer;const t=e.createBuffer(1,this.pcm.length,Dn);let n=1;for(let r=0;r<this.pcm.length;r++)n=Math.max(n,Math.abs(this.pcm[r]));const s=t.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=this.pcm[r]/n;return this.buffer=t,this.pcm=new Float32Array(0),t}}function Ul(i){const e=[new xt("gun",190,.29,.079).tone(190,67,.079,1,0,.22).noise(900,6300,.037,1.18).tone(1240,510,.022,.31),new xt("gun",120,.38,.128).tone(120,44,.128,1,0,.25).noise(360,4100,.088,1.5).tone(312,107,.068,.49,.009).noise(1700,6900,.035,1.18,.012),new xt("gun",285,.27,.097).tone(285,114,.057,1,0,.24).noise(830,5300,.042,1.1).tone(1750,1210,.028,.4).tone(570,860,.09,.22,.007,.33),new xt("gun",1390,.26,.105).tone(1390,235,.085,.8).tone(164,56,.105,.94).noise(2900,9500,.065,.83).tone(2640,630,.049,.18)];if(i)for(const t of e)t.tone(t.hz*2,t.hz*2,.067,.37,.004,.34).tone(2093,2104,.054,.16,.012);return e}function Mi(i,e,t,n){return[new xt("impact",i,n,.045).tone(i,e,.045,.92,0,.19,.001).noise(680,5600,.024,1.03).tone(t,t*.95,.039,.32,.003)]}function jr(i,e){return Array.from({length:5},(t,n)=>{const s=rn/4*2**n;return new xt("cascade",s,e,.219).tone(i,i*.34,.074,1,0,.3).noise(350,4600,.073,1.18).tone(s,s,.2,.83-.11*n,.019,.27,.004)})}function Yu(){const i=new xt("drama",1046.5,.31,.48).tone(2180,305,.095,.76).tone(310,2050,.058,.5,.046).noise(2200,8500,.08,.77),e=new xt("drama",rn,.37,.56).noise(410,4300,.34,1).tone(155,1046,.26,.56,0,.22,.052),t=new xt("drama",rn/2,.33,.55).noise(460,3200,.25,.83),n=new xt("drama",392,.57,.74).booms().noise(1100,9500,.21,1.46),s=new xt("drama",392,.34,.78);return[1,1.25,1.5,2].forEach((r,a)=>{const o=rn*r;i.tone(o*2,o*2,.27,.92-a*.12,.035+a*.054,.21,.004),e.brass(o,a*.058,.35),t.brass(o/2,a*.066,a===3?.34:.19),n.brass(392*r,.155+a*.04,.46)}),[392,rn,659.25,784,1046.5].forEach((r,a)=>s.brass(r,a*.082,a===4?.43:.22)),{auto_fire:[...Ul(!1),...Ul(!0)],hit_zombie:Mi(345,108,810,.25),hit_brute:Mi(177,64,1130,.31),hit_boss:Mi(145,49,713,.34),barrel_hit:Mi(238,90,630,.26),crate_hit:Mi(440,135,1290,.24),crystal_hit:Mi(1320,1060,2210,.21),barricade_clank:Mi(920,620,1620,.23),gate_charge:[rn,rn*2].map(r=>new xt("impact",r,.28,.19).noise(1900,7300,.021,.72).tone(r,r,.19,.85,0,.27).tone(r*2.72,r*2.71,.043,.28)),gate_flip:[new xt("impact",rn,.32,.35).tone(rn,rn,.18,.96,0,.26).tone(659.25,659.25,.2,.92,.05,.23).tone(784,784,.24,.9,.1,.22).tone(3136,3150,.16,.32,.145).noise(3900,10500,.14,.55,.13)],gate_claim_blue:[new xt("impact",784,.27,.26).tone(784,784,.14,1,0,.18).tone(1175,1175,.19,.84,.065,.22)],gate_hit_red:[new xt("impact",310,.32,.21).tone(310,120,.21,1,0,.5).noise(410,2600,.08,1.12)],kill_zombie:jr(320,.29),kill_brute:jr(165,.37),crate_break:jr(510,.34),barrel_explode:[new xt("drama",110,.54,.4).booms()],crystal_ricochet:[i],overdrive_start:[e.brass(rn/2,.04,.49)],overdrive_end:[new xt("drama",784,.16,.17).tone(784,392,.17)],weapon_evolve:[t],boss_phase_shift:[new xt("drama",165,.43,.52).noise(1400,9600,.15,1.55).tone(1840,1420,.21,.48).tone(124,39,.28).brass(165,.018,.46).brass(247,.035,.44)],kill_boss:[n],level_won:[s.brass(rn,.328,.4).tone(rn/2,rn/2,.44,.87,.328)],level_failed:[new xt("drama",347,.28,.29).tone(347,245,.135,1,0,.23).tone(246,114,.175,1,.107,.18).tone(123,57,.175,.68,.107)],player_hit:[new xt("drama",310,.42,.29).noise(140,3100,.18,1.5).tone(136,47,.19).tone(310,134,.23,.55,.056,.34)],lane_switch:[new xt("impact",240,.18,.22).tone(240,420,.115,1,0,.21).noise(620,3100,.16,1.28,.022).tone(83,123,.19,.33,.024)],shifter_hop:[new xt("impact",380,.17,.115).tone(380,640,.105,1,0,.32)],ui_click:[new xt("impact",640,.16,.065).tone(640,395,.062).tone(1310,1130,.044,.36)],dry_fire:[new xt("impact",180,.17,.047).tone(180,120,.047).noise(1700,4800,.028)],ammo_pickup:[new xt("impact",587,.21,.29).tone(587,587,.135).tone(880,880,.2,.082,.31)]}}class Qu{constructor(e){H(this,"voices");H(this,"buses");H(this,"master");H(this,"nextPop",0);this.ctx=e;const t=e.createDynamicsCompressor();t.threshold.value=-14,t.knee.value=18,t.ratio.value=6,t.attack.value=.003,t.release.value=.08;const n=e.createWaveShaper();n.curve=qu,this.master=e.createGain(),this.master.gain.value=Xu,t.connect(n).connect(this.master).connect(e.destination);function s(r){const a=e.createGain();return a.gain.value=r,a.connect(t),a}this.buses={gun:s(.82),impact:s(.95),cascade:s(.96),drama:s(1)},this.voices=Array.from({length:Wu},()=>({level:e.createGain(),end:0}))}play(e,t){const n=this.ctx.currentTime;let s=this.voices[0];for(const o of this.voices){if(o.end<=n){s=o;break}o.end<s.end&&(s=o)}s.end>n&&s.source?.stop(),s.source?.disconnect(),s.bus!==e.bus&&(s.level.disconnect(),s.level.connect(this.buses[e.bus]),s.bus=e.bus),s.level.gain.value=e.gain;let r=n;e.bus==="cascade"&&(r=Math.max(n,Math.min(this.nextPop,n+.15)),this.nextPop=r+.03);const a=this.ctx.createBufferSource();return a.buffer=e.prepare(this.ctx),a.playbackRate.value=t,a.connect(s.level),a.start(r),s.source=a,s.end=r+a.buffer.duration/a.playbackRate.value,a.playbackRate.value}silence(){this.master.gain.value=0,this.master.disconnect();for(const e of this.voices)e.end>this.ctx.currentTime&&e.source?.stop(),e.source?.disconnect()}}class Ku{constructor(){H(this,"bank",Yu());H(this,"ctx");H(this,"mixer");H(this,"userMuted",!1);H(this,"autoMuted",!1);H(this,"batchTime");H(this,"lastPlayed",new Map);H(this,"log",[]);H(this,"cursor",0)}unlock(){if(!(this.autoMuted||typeof window>"u"))if(!this.ctx||this.ctx.state==="closed"){const e=window.AudioContext||window.webkitAudioContext;if(!e)return;try{this.ctx=new e,this.syncOutput()}catch{this.ctx?.close().catch(()=>{}),this.ctx=this.mixer=void 0}}else!this.isMuted()&&this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{})}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncOutput())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncOutput())}isMuted(){return this.userMuted||this.autoMuted}syncOutput(){this.lastPlayed.clear();const e=this.ctx;if(!(!e||e.state==="closed")){if(this.isMuted()){this.mixer?.silence(),this.mixer=void 0,e.suspend().catch(()=>{});return}this.mixer??(this.mixer=new Qu(e)),e.resume().catch(()=>{})}}getAudioLog(){const e=this.log.length===Jr?this.cursor:0;return Array.from({length:this.log.length},(t,n)=>({...this.log[(e+n)%Jr]}))}clearAudioLog(){this.cursor=this.log.length=0}trigger(e,t=0,n=0,s=1){var f,u;const r=this.batchTime??Il(),a=this.lastPlayed.get(e);if(a!==void 0&&r-a<($u[e]??35))return;this.lastPlayed.set(e,r);const o=this.bank[e][n],l=this.isMuted()||!this.mixer||this.ctx?.state==="closed"||typeof document<"u"&&document.hidden,c=e==="auto_fire"?.05:o.bus==="cascade"||e==="gate_charge"||e==="gate_claim_blue"?.04:0;c&&(s*=1+c*(Math.random()*2-1)),l||(s=this.mixer.play(o,s));const h=(f=this.log)[u=this.cursor]??(f[u]={});h.timeMs=Math.round(r),h.sound=e,h.freqHz=o.hz*s,h.combo=t,h.gain=l?0:o.gain,h.muted=l,this.cursor=(this.cursor+1)%Jr}pentatonic(e,t,n){const s=Math.floor(n/5);this.trigger(e,t,s,2**(Zu[n%5]/12))}playFire(e,t=!1,n=0){this.trigger("auto_fire",n,e-1+(t?4:0))}playKill(e,t){this.pentatonic(t?"kill_brute":"kill_zombie",e,Math.min(23,Math.max(0,Math.floor(e)-1)))}playWeaponEvolve(e,t=0){this.trigger("weapon_evolve",t,0,2**([0,0,2,4,7][e]/12))}playLaneSwitch(){this.trigger("lane_switch")}playDryFire(){this.trigger("dry_fire")}playPop(e=1){this.playKill(e,!1)}playCrystalRicochet(e){this.trigger("crystal_ricochet",e)}playBarrelExplosion(e=1){this.trigger("barrel_explode",e)}playAmmoPickup(){this.trigger("ammo_pickup")}playBarricadeClank(){this.trigger("barricade_clank")}playBossHit(){this.trigger("hit_boss")}playBossKill(){this.trigger("kill_boss")}playPlayerHit(){this.trigger("player_hit")}playWin(){this.trigger("level_won")}playFail(){this.trigger("level_failed")}playUiClick(){this.trigger("ui_click")}playEvents(e){if(e.length){this.batchTime=Il();try{for(const t of e)this.playEvent(t)}finally{this.batchTime=void 0}}}playEvent(e){switch(e.type){case"auto_fire":return this.playFire(e.tier??1,e.overdrive,e.combo);case"weapon_evolve":return this.playWeaponEvolve(e.tier??2,e.combo);case"gate_charge":{const t=e.gateValue??1,n=Math.max(0,Math.min(9,t+(t<0?3:2)));return this.pentatonic(e.type,e.combo??0,n)}case"kill_zombie":case"kill_brute":case"crate_break":{const t=e.combo??1;return this.pentatonic(e.type,t,Math.max(0,Math.min(23,Math.floor(t)-1)))}case"hit_boss":return this.trigger(e.type,e.combo,0,e.weakHit?1.35:1);case"tutorial_advance":return;default:return this.trigger(e.type,e.combo)}}}const on=3.1,ch={1:"TWIN SMG",2:"TRIPLE SHOTGUN",3:"HYPER MINIGUN",4:"PLASMA GATLING"},As={1:"LV.1 TWIN SMG",2:"LV.2 SHOTGUN",3:"LV.3 MINIGUN",4:"LV.4 GATLING"},Ai=[{id:1,name:"REDROCK HIGHWAY",subtitle:"Auto-Fire Basics",startLevel:1,endLevel:10},{id:2,name:"COPPER MESA",subtitle:"Flip Gates & Stalkers",startLevel:11,endLevel:20},{id:3,name:"SUNSET BADLANDS",subtitle:"Armored Horde Rush",startLevel:21,endLevel:30},{id:4,name:"OBSIDIAN GORGE",subtitle:"Bullet-Storm Mastery",startLevel:31,endLevel:40}],kn=40,hh=220,Ju={S:"shifter",s:"shifter",B:"brute",H:"brute",X:"barricade",z:"zombie",Z:"zombie",o:"barrel","*":"crystal",a:"supply_crate",A:"supply_crate",2:"evo_gate",3:"evo_gate",4:"evo_gate","+":"evo_gate",r:"penalty_gate",R:"penalty_gate"},Nl=[-.62,.46,-.16,.68,-.49,.08];function Fa(i,e,t,n){if(t.length!==3||!Number.isFinite(e))throw new Error(`Bad row at ${e}: ${t}`);for(let s=0;s<3;s++){const r=t[s];if(r===".")continue;const a=Ju[r];if(!a)throw new Error(`Unknown tile: ${r}`);const o={kind:a,z:e,lane:s};switch(a){case"zombie":{const l=(r==="Z"?5:3)+(e+s+n)%2;for(let c=0;c<l;c++)i.push({...o,z:e+c*(1.6+.2*(s%3)),hp:2+Math.floor((n-1)/12),subX:Nl[(e+s+c)%Nl.length]});continue}case"brute":o.hp=r==="H"?28+Math.floor(n/2):14+Math.floor(n/3);break;case"shifter":{const l=s+(r==="S"?1:-1);if(t[l]!==".")throw new Error(`Blocked hop at ${e}: ${t}`);o.shiftTargetLane=l,o.shiftTriggerDist=20,o.hp=6+Math.floor((n-10)*.4);break}case"supply_crate":o.hp=5+n%4,o.value=r==="A"?2:1;break;case"crystal":o.hp=5+Math.floor(n/10);break;case"barrel":o.hp=3+n%3;break;case"evo_gate":r!=="+"&&(o.gateTier=Number(r)),o.value=1,o.maxGateValue=r==="+"?5:4,o.gateHitsPerTick=n<=10?4:5;break;case"penalty_gate":o.value=r==="R"?-3:-2,o.maxGateValue=3,o.gateHitsPerTick=r==="R"?6:4;break}i.push(o)}}function Ge(i,e,t,n,s,r,a){const o=Ai[Math.floor((i-1)/10)],l=i<=2?"intro":i<=10?"standard":i<=30?"tactical":"master",c=i<=2?"intro":i%10===0?"boss":i%5===4?"hard":i%5===0?"relief":"standard",h=[];for(const f of a.split(/\s+/))Fa(h,Number(f.slice(0,-3)),f.slice(-3),i);return h.sort((f,u)=>f.z-u.z),h.push({kind:"boss",z:t-4,lane:1,hp:s}),{level:i,chapter:o.id,chapterName:o.name,name:e,length:t,tier:l,flowTag:c,baseSpeed:n,bossHp:s,bossPhases:c==="boss"?i>=30?3:2:1,threeStarTier:r,entities:h,startWeaponTier:1,startFirepower:c==="relief"?3:1}}const br=[Ge(1,"Canyon Warmup",212,12,65,2,"16.z. 28z.. 48.X. 682.. 87Z.z 108..* 116zZz 129.Z. 152z.z"),Ge(2,"Powder Keg",232,12.4,79,2,"18.z. 44.r. 68z.z 86o.. 92.ZZ 118.2. 144Za* 157ZZz"),Ge(3,"Split Decision",270,12.8,91,2,"22.Z. 45aX2 70z.r 96.*z 106zZz 134.X. 153roZ 160Z.. 186Xa* 206.zZ"),Ge(4,"Tin Helmets",298,13.2,108,2,"22z.z 40r.2 63Z.X 88.X* 98ZZz 125aXr 148z.Z 167X.X 194o.r 200.ZZ 226.X. 242*.z"),Ge(5,"Combo Surge",282,12.8,91,2,"20.Z. 382.2 60*.. 70zZZ 94.o. 102Z.Z 126.X2 149..* 158ZZZ 180Ar. 203.o. 210Z.z 222.A."),Ge(6,"Sawtooth Ridge",322,13.4,151,3,"24.Za 482X. 74r.Z 96ZoZ 118X.* 128zZZ 150.3a 173X.r 194Z.X 216.oZ 224Z.. 248rX. 264*.."),Ge(7,"Fuel Depot",338,13.6,145,3,"18z.z 38.2r 62ZZ. 85o.X 94zoZ 119.Xa 144*.. 153ZZZ 177r+3 198.X. 219Zor 228o.Z 251XX. 277.a*"),Ge(8,"Copper Narrows",346,13.8,168,3,"22.Z. 42a.2 65XX. 86r.Z 110.*X 120ZzZ 145.XX 1633+r 189aZ. 210.Xo 218ZZ. 242X.r 265.Z. 290.*."),Ge(9,"Rattler Run",360,14,175,3,"19z.Z 392Xa 61.rX 84.Zo 92Z.Z 118X.X 137.*. 149ZZZ 169R.3 185..X 211.o. 218ZZZ 240.XX 262r.z 281.Xa 305..*"),Ge(10,"Iron Juggernaut",372,14,316,3,"20.Z. 43rX2 67z.Z 88.*X 100zZZ 124.XX 147Zo. 155.oz 179a3r 202X.Z 225..* 235ZZZ 257X.X 281.ro 289ZZ. 314.*."),Ge(11,"Sidewinder",348,13.8,158,3,"40S.. 642.r 85.ZX 105..* 116ZZZ 142..s 164.aX 185R.3 202.Xz 228S.X 252.XX 272Z.r 292*.."),Ge(12,"Blind Corner",360,14,170,3,"20.Z. 402Xr 62Z.a 83..* 95ZoZ 117X.s 141X.X 159r.Z 177X+3 195.S. 215.oZ 223ZZ. 246.XX 267a.r 284.sX 305*.."),Ge(13,"Switchblade",368,14.2,175,3,"26X.2 46z.r 73XX. 94.*. 104ZZo 126.ZZ 150X.X 170a3R 188S.X 206.X. 227ZoZ 248z.X 273.XX 289.S. 312..* 342..X"),Ge(14,"Ambush Alley",384,14.5,190,3,"26X2r 49ZZ. 70..* 80ZzZ 103X.X 123.rZ 143X.s 161*.. 172ZoZ 195a.3 211XX. 229XS. 248.Zr 266R.X 282XS. 308.XX 328*.."),Ge(15,"Gold Rush",350,13.6,139,3,"21.Z. 40aX2 64..* 73ZoZ 82o.. 108..s 132AX. 156.3. 177.*. 187ZoZ 196..o 219X.X 242.Ar 268o.. 276.ZZ 295.*."),Ge(16,"Twin Fangs",390,14.4,172,3,"28rX2 49S.. 68..s 87X.X 106.*. 118ZZZ 140.oZ 148Zo. 171X.X 189.3R 207Z.X 225a.. 244..* 254ZZo 278.XX 300.sX 318Z.r 336.*. 363.X."),Ge(17,"Dust Devil",398,14.6,174,3,"27.X2 46z.r 68X.X 88*.. 99ZoZ 117.ZZ 139XX. 158R+3 174a.. 193.sX 215Zo. 224.oZ 245X.X 263.*. 273ZZZ 294r.X 312.Xa 332X.s 344..* 369..X"),Ge(18,"Scorpion Pass",410,14.8,188,3,"30X2r 49.Zz 69.XX 86a.Z 105..* 115ZzZ 136X.X 153oZ. 162.oZ 183XX. 2023.R 222*.. 232ZoZ 249.rZ 270.XX 288S.X 306.Xz 327X.s 340a.Z 356.*. 380.X."),Ge(19,"Viper Pit",424,15,185,3,"282X. 46..s 66XX. 84..* 94ZZZ 115X.X 133oZ. 145.oZ 161.XX 181R.3 196XS. 215.*. 226ZZo 244R.Z 265XX. 281Z.a 300.Xr 318.sX 339X.X 355S.X 371.*."),Ge(20,"Copper Colossus",438,15.2,310,3,"27Xr2 45Z.z 65X.X 83.*. 94ZZz 114.XX 132Z.o 140aoZ 160XX. 177R.3 193.sX 211*.. 221ZoZ 240.Zr 260X.X 278.Zo 286Z.. 307.XX 324S.X 341rZ. 359X.s 386..* 410..X"),Ge(21,"Crown Guard",396,14.8,234,4,"38.H. 60r.2 79Z.X 101.*. 112HoH 135..s 154XX. 1743.Z 193X.H 211.sX 231..* 241HBH 264X.X 285R.4 304S.. 324.Ha 340*.."),Ge(22,"Prism Break",404,15,256,4,"29S.X 492.B 68.XX 86Z.r 106..* 117HzB 137X.X 156oH. 165.oH 185XX. 2043.r 223X.s 243*.. 254HZo 273.RH 294.XX 311S.X 3294.+ 350.*. 376XX."),Ge(23,"Shadow Crossing",412,15.2,262,4,"28rX2 46Z.H 65X.s 83aX. 104.*. 115HHZ 136XX. 153B.3 171.sX 191Ho. 200.oH 221X.X 239.*. 250ZHH 270S.X 289R.4 302.HX 329XX. 343H.z 358..* 384..X"),Ge(24,"Iron Eclipse",430,15.6,270,4,"27X2r 43H.Z 62X.X 80.*. 91HBH 111.XX 128S.X 146a.B 164XX. 181Z.3 197.HX 215*.. 227HoH 243R.Z 263X.X 280.S. 296H.a 314.XX 331R.4 348X.s 366XX. 378..*"),Ge(25,"Solar Flare",386,14.6,248,4,"302Xa 51H.A 72.*. 82HoH 92oz. 110..s 130X.X 149.3. 168*.r 178ZoH 188.z* 199HHo 221.XX 2394.a 258S.. 278XX. 295.oH 303Ho. 331.*."),Ge(26,"Dead Reckoning",434,15.4,272,4,"30.H2 47S.X 66.XX 84r.Z 103..* 114HHB 134X.X 152oH. 161.oH 180XX. 1973.Z 213.sX 230a.H 249*.. 260HoH 277R.Z 297.XX 314S.X 332B.4 348X.s 365.Ha 381.*. 404.XX"),Ge(27,"Mirage Mine",446,15.6,276,4,"282Xr 46S.X 65X.X 83..* 94HBH 112.HX 129.a. 147.XX 1653.B 181X.s 199Ho. 208.oH 227XX. 246.*. 257HHZ 277X.X 294.sX 312a.Z 3304+R 347.Xz 364.sX 382.XX 393*.."),Ge(28,"Crossfire",458,15.8,282,4,"29.X2 45Z.r 62X.s 79XX. 96..* 107HHH 126X.X 143.S. 159a.H 177.XX 1943.B 210XS. 228.*. 239ZHo 256.RH 274XX. 291H.Z 308a.. 324.X4 340HH. 357X.X 374o.. 383ZHH 405..* 431X.X"),Ge(29,"Last Light",472,16,292,4,"26Xr2 42H.Z 59X.X 76.*. 87HHB 105.XX 122H.o 131aoH 149XX. 166z.3 182.sX 199*.. 210HoH 227.RZ 245X.X 261.S. 277HZ. 294.XX 3124+H 328X.s 344..* 355HHH 373XX. 389H.o 398.oH 419.*. 445.XX"),Ge(30,"Sunfall Titan",486,16.2,418,4,"272Xr 44..s 61XX. 78..* 89HHH 107X.X 124oH. 133.oH 151.XX 1683.H 184XS. 201.*. 212HZo 229R.B 247XX. 264H.Z 280..a 296+X4 312.sX 330X.X 347*.. 358HHH 376.XX 392Ho. 401.oZ 419XX. 433..*"),Ge(31,"Black Glass",446,16,264,4,"28.S. 452Xr 61H.Z 79.XX 96*.. 107HHH 125X.X 141.sX 158a.Z 174X.s 191XX. 2083.H 224.ZX 241..* 252HHo 269.RH 287.XX 303S.X 3204+B 336XX. 352H.o 361.oZ 378X.X 393*.."),Ge(32,"Cinder Slalom",458,16.2,271,4,"27rX2 43Z.H 59X.s 75aX. 92.*. 103HHH 121XX. 137B.3 153.sX 169Ho. 178.oH 195X.X 212.*. 223ZHH 241S.X 257.XX 2744+R 290X.s 306.Ha 322XX. 339..* 350HHH 368X.X 384.S. 405..*"),Ge(33,"Night Shift",470,16.4,278,4,"272X. 43S.X 60X.X 77..* 88HBH 105.HX 121.r. 138.XX 1553.Z 171X.s 187Ho. 196.oH 213XX. 229B.Z 245.*. 256HHB 274X.X 290.sX 306a.Z 322R.4 338.Xz 354S.X 370.XX 386H.o 395.oH 417..*"),Ge(34,"Obsidian Teeth",486,16.8,297,4,"26.H2 42.sX 58.XX 74r.Z 90.*. 101HHB 119X.X 135oH. 144.oH 161XX. 1773.Z 193.sX 209a.H 225*.. 236HoH 253R.Z 271.XX 287S.X 303H+4 319X.s 335.Ha 351X.X 367.*. 378HHH 396XX. 412H.Z 428.XX 434*.."),Ge(35,"Chain Reaction",428,15.8,255,4,"282Xa 45..s 63XX. 80..* 91HoH 100oz. 118X.X 135.3H 152S.. 169A.Z 186r*. 197HBo 206..* 217HHZ 235XX. 252H.a 269+X4 286.sX 303X.X 320*.. 331HoH 340.oZ 359.XX 375.*."),Ge(36,"Fault Line",488,16.6,279,4,"26rX2 42H.Z 58.XX 74S.X 90*.. 101HHH 119X.X 135.S. 151H.a 167XX. 183Z.3 199.sX 215.*. 226HBo 243R.Z 261XX. 277H.Z 293a.. 309+X4 325.sX 341X.X 357*.. 368HHH 386.XX 402Ho. 411.oH 428XX. 436..*"),Ge(37,"Ghost Train",498,16.8,284,4,"26Xr2 42H.Z 58X.X 74.*. 85HHB 103.XX 119S.X 135a.H 151XX. 167Z.3 183.HX 199*.. 210HoH 227.RZ 245X.X 261.S. 277HZ. 293a.. 309.XX 3254+H 341X.s 357..* 368HHH 386XX. 402H.o 411.oH 428X.X 445.*."),Ge(38,"Ash Avalanche",508,17,290,4,"262Xr 42S.X 58X.X 74..* 85HHH 103XX. 119B.a 135X.s 151Ho. 160.oH 177.XX 1933.Z 209XS. 225.*. 236HHo 253R.Z 271X.X 287.sX 303a.H 3194+X 335.S. 351XX. 367..* 378HHH 396.XX 412S.X 428H.a 444X.X 456..*"),Ge(39,"Widowmaker",520,17.2,304,4,"26rX2 42Z.H 58X.s 74XX. 90..* 101HHH 119X.X 135.S. 151a.H 167.XX 1833.B 199XS. 215.*. 226HHo 243..R 259XX. 275H.Z 291a.. 307.X4 323HH. 339X.X 355*.. 366HHH 384.XX 400S.X 416H.o 425.oH 442XX. 458X.s 468*.."),Ge(40,"End of the Line",540,17.4,452,4,"262.X 42S.X 58X.X 74.*. 85HHH 103.XX 119H.o 128aoH 145XX. 161Z.3 177.sX 193*.. 204HoH 221.RZ 239X.X 255.S. 271HZ. 287a.. 303.XX 3194.H 335X.s 351..* 362HHH 380XX. 396H.o 405.oH 422X.X 438*.. 449HHo 467.XX 483S.X 488..*")];function Ts(i){return br[Math.max(1,Math.min(kn,Math.trunc(i)||1))-1]}function ju(i){return()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function ef(i,e){const t=Math.max(1,Math.trunc(i)),n=ju(57005+t),s=[],r=hh,a=Math.min(260,48+24*t),o=Math.min(18,11.6+t*.6),l=Math.min(kn,t*6);function c(h,f){const u=Math.floor(n()*3);Fa(s,e+h,f.slice(u)+f.slice(0,u),l)}return c(18,"z.z"),c(40,`rX${Math.min(4,t+1)}`),t>=2&&Fa(s,e+57,n()<.5?"S..":"..s",l),c(74,"*.."),c(84,t<4?"ZoZ":"HoH"),c(102,t<3?"X.a":"XXa"),c(119,n()<.5?"R+Z":"Z+R"),c(136,t<4?"zoZ":"HoZ"),c(154,"aX."),c(166,".*."),s.sort((h,f)=>h.z-f.z),s.push({z:e+r-4,lane:1,kind:"boss",hp:a}),{entities:s,waveLength:r,bossHp:a,speed:o}}const Wt=1/60,ks=2,tf=44,Xr={1:{rate:8.5,gain:.14,damage:1,range:tf,pierce:0,barrels:[-.28,.28]},2:{rate:11.5,gain:.14,damage:1.5,range:44,pierce:0,barrels:[-.42,0,.42]},3:{rate:15.5,gain:.09,damage:2,range:48,pierce:1,barrels:[-.5,-.18,.18,.5]},4:{rate:20,gain:.045,damage:3,range:54,pierce:2,barrels:[-.48,.48]}};function ea(i){const e=Xr[i.weaponTier];return Math.min(36,e.rate*(1+(i.firepower-1)*e.gain)*(i.overdriveActive?2:1))}function Fl(i){return Xr[i.weaponTier].range}function Oa(i){const e=i.entities[i.entities.length-1],t=e.z-i.z;return!e.alive||t>Fl(i)+8?null:t<=Fl(i)?"shoot":"ahead"}const nf={barricade:"Striped walls stop every gun. Switch lanes early!",shifter:"Stalker ambush! Watch the arrow and dodge its landing lane.",brute:"Armor held! Evolve first or blast a nearby barrel.",zombie:"Stay in lane to mow down the pack before crossing.",barrel:"Rammed a barrel! Line up early to ignite it.",penalty_gate:"Red gate hit! Keep firing until it flips blue or dodge."};function sf(i,e){if(e!=="boss_ram")return nf[e];const t=Ts(i.level),n=i.weaponTier<t.threeStarTier,s=["left","center","right"];if(i.bossMaxPhases>=2&&i.bossWeakLane!==null){const o=`Phase ${i.bossPhase}! Follow the glow (${s[i.bossWeakLane]}) for 2× DPS.`;return n?`${o} Take Blue Evo Gates to LV.${t.threeStarTier}.`:`${o} Shatter prisms for Overdrive!`}if(n&&i.weaponTier<3)return`Boss armor held at ${i.weaponName}! Shoot & drive through Blue Evo Gates to reach LV.${t.threeStarTier}.`;const r=n&&t.entities.find(o=>o.gateTier===t.threeStarTier),a=r?`the ${s[r.lane]} LV.${r.gateTier} gate`:"blue/red gates";return`Boss armor held at ${i.weaponName} (PWR ×${i.firepower})! Pump ${a} for PWR and shatter prisms for 2× Overdrive!`}const uh={1:[{id:"dodge",kind:"barricade",range:48,prompt:"DRAG LEFT — DODGE BARRICADE!",subHint:"AUTO-FIRE IS ON! JUST STEER."},{id:"shoot_gate",kind:"evo_gate",range:46,prompt:"HOLD LANE — PUMP BLUE GATE!",subHint:"BULLETS UPGRADE YOUR GUN!"},{id:"overdrive",kind:"crystal",range:46,prompt:"DRAG RIGHT — SHATTER PRISM!",subHint:"3-LANE ZAP + 2X OVERDRIVE!"},{id:"boss_melt",kind:"boss",range:46,prompt:"FULL AUTO — MELT THE BOSS!",subHint:"STEER & UNLEASH THE STORM!"}],2:[{id:"flip_gate",kind:"penalty_gate",range:46,prompt:"SHOOT RED GATE TO FLIP IT BLUE!",subHint:"DRIVE THROUGH BLUE FOR POWER!"},{id:"barrel_chain",kind:"barrel",range:40,prompt:"BLAST BARREL — WIPE ALL LANES!",subHint:"LINE UP WITH THE BARREL."}],10:[{id:"boss_weak",kind:"boss",range:52,prompt:"GLOWING LANE = 2X BOSS DPS!",subHint:"FOLLOW THE GLOW WHEN IT MOVES!"}],11:[{id:"stalker",kind:"shifter",range:40,prompt:"WATCH ARROW — STALKER HOPS LANES!",subHint:"TRACK ITS LANDING LANE."}],21:[{id:"brute",kind:"brute",range:40,prompt:"HEAVY BRUTE — BOOST DPS OR BLAST!",subHint:"DODGE IF ARMOR HOLDS!"}]};function ds(i,e=!1){const t=uh[i]?.length??0;return{active:!1,completed:e||!t,skipped:e,stepIndex:0,totalSteps:t,stepId:null,prompt:"",subHint:"",highlightLane:null,dangerLanes:[],targetEntityId:null,dragDirection:null,highlightFire:!1,slowMoFactor:1,spotlightActive:!1,blocking:!1}}function fh(i,e){return i.map((t,n)=>{const s=t.hp??1,r=t.kind==="shifter";return{kind:t.kind,z:t.z,lane:t.lane,subX:t.subX,id:`${e}-${n}`,hp:s,maxHp:s,value:t.value??0,gateTier:t.gateTier,gateHits:0,gateHitsPerTick:t.gateHitsPerTick,maxGateValue:t.maxGateValue,alive:!0,hitFlash:0,animPhase:(n*2.4+t.z)%(2*Math.PI),wideTarget:t.kind==="boss",shiftTriggerDist:t.shiftTriggerDist,shiftTargetLane:t.shiftTargetLane,shifted:r?!1:void 0,shiftTelegraph:r?0:void 0,visualLaneX:r?t.lane-1:void 0}})}function ta(i,e,t){const n=Ts(i);return{mode:"campaign",phase:"title",level:n.level,totalLevels:kn,maxLevels:kn,chapter:n.chapter,chapterName:n.chapterName,flowTag:n.flowTag,levelName:n.name,difficultyTier:n.tier,z:0,length:n.length,progress:0,speed:n.baseSpeed,baseSpeed:n.baseSpeed,lane:1,targetLane:1,laneVisualX:0,laneTilt:0,hp:2,maxHp:2,invulnTimer:0,fireCooldown:0,muzzleFlashTimer:0,recoilTimer:0,autoFireActive:!1,firepower:n.startFirepower,maxFirepower:10,fireRate:Xr[n.startWeaponTier].rate,overdriveActive:!1,overdriveTimer:0,overdriveMax:3.5,overdriveCharge:0,ammo:0,maxAmmo:100,weaponTier:n.startWeaponTier,weaponName:ch[n.startWeaponTier],score:0,bestScore:e,combo:0,maxCombo:0,comboTimer:0,kills:0,shotsFired:0,hitsLanded:0,gatesFlipped:0,crystalsTriggered:0,barrelsDetonated:0,dodgesCount:0,hitsTaken:0,starsEarned:0,bossDefeated:!1,bossHp:n.bossHp,bossMaxHp:n.bossHp,endlessWave:0,bossPhase:1,bossMaxPhases:n.bossPhases,bossWeakLane:n.bossPhases>1?1:null,failReason:null,failTip:"",elapsedTime:0,firstRewardTime:null,hitStopTimer:0,entities:fh(n.entities,`L${n.level}`),projectiles:[],tutorial:t,lastEventId:0}}function Ha(i){return i.kind==="zombie"||i.kind==="brute"||i.kind==="shifter"}function na(i){return Ha(i)||i.kind==="barricade"||i.kind==="barrel"||i.kind==="penalty_gate"&&i.value<0}function Si(i,e){return i<=e+1e-9?0:i-e}class Wr{constructor(e=1,t=0){H(this,"state");H(this,"events",[]);H(this,"remainder",0);H(this,"front",0);this.state=ta(e,t,ds(e)),this.state.fireRate=ea(this.state)}getState(){const e=this.state;return{...e,tutorial:{...e.tutorial,dangerLanes:[...e.tutorial.dangerLanes]},entities:e.entities.map(t=>({...t})),projectiles:e.projectiles.map(t=>({...t,hitEntityIds:[...t.hitEntityIds]}))}}fork(){const e=new Wr;return e.state=this.getState(),e.remainder=this.remainder,e.front=this.front,e}drainEvents(){const e=this.events;return this.events=[],e}emit(e,t=this.state,n){const s=this.state;this.events.push({id:++s.lastEventId,type:e,time:s.elapsedTime,lane:t.lane,z:t.z,tier:s.weaponTier,combo:s.combo,overdrive:s.overdriveActive,...n})}startCampaign(e=1,t){this.loadLevel(e,{replayTutorial:t})}loadLevel(e,t={}){const n=Ts(e),s=t.replayTutorial===!1||t.replayTutorial===void 0&&this.state.mode==="campaign"&&this.state.level===n.level&&this.state.tutorial.completed;this.state=ta(n.level,this.state.bestScore,ds(n.level,s)),this.events=[],this.front=this.remainder=0;const r=this.state;r.fireRate=ea(r),t.autoPlay!==!1&&(r.phase="playing",r.autoFireActive=!0,this.updateTutorial())}startEndless(){this.state=ta(1,this.state.bestScore,ds(0)),this.state.mode="endless",this.state.phase="playing",this.state.autoFireActive=!0,this.state.length=0,this.events=[],this.remainder=0,this.nextWave()}nextWave(){const e=this.state,t=ef(++e.endlessWave,e.length);e.levelName=`Endless Wave ${e.endlessWave}`,e.difficultyTier=Ts(e.endlessWave).tier;const n=Ai[Math.floor((e.endlessWave-1)/2)%Ai.length];e.chapter=n.id,e.chapterName=n.name,e.flowTag="standard",e.progress=(e.z-e.length)/t.waveLength,e.length+=t.waveLength,e.baseSpeed=e.speed=t.speed,e.bossHp=e.bossMaxHp=t.bossHp,e.bossDefeated=!1,e.bossPhase=e.bossMaxPhases=1,e.bossWeakLane=null,e.entities=fh(t.entities,`W${e.endlessWave}`),e.projectiles=[],this.front=0}resetLevel(){this.state.mode==="endless"?this.startEndless():this.startCampaign(this.state.level)}setPaused(e){const t=this.state;e&&t.phase==="playing"?t.phase="paused":!e&&t.phase==="paused"&&(t.phase="playing"),t.autoFireActive=t.phase==="playing"}skipTutorial(){const e=this.state;e.mode!=="campaign"||e.tutorial.completed||(e.tutorial=ds(e.level,!0),e.speed=e.baseSpeed)}replayTutorial(){this.startCampaign(1,!0)}updateTutorial(){const e=this.state,t=e.tutorial;if(t.completed)return;const n=uh[e.level][t.stepIndex],s=e.entities.find(l=>l.kind===n.kind),r=s.z-e.z;if(r>n.range)return;const a=n.id==="dodge";if(!s.alive||r<-ks||a&&e.lane===0||n.id==="flip_gate"&&s.value>0||s.shifted||n.id==="brute"&&r<10){const l=ds(e.level);l.stepIndex=t.stepIndex+1,l.completed=l.stepIndex===l.totalSteps,e.tutorial=l,e.speed=e.baseSpeed,this.emit("tutorial_advance",e,{amount:l.stepIndex}),l.completed||this.updateTutorial();return}t.active||(t.active=t.spotlightActive=!0,t.blocking=e.level===1,t.stepId=n.id,t.prompt=n.prompt,t.subHint=n.subHint,t.targetEntityId=s.id,a&&(t.dangerLanes=[1]));const o=a?0:n.id==="boss_weak"?e.bossWeakLane:s.shiftTargetLane??s.lane;t.highlightLane=o,t.dragDirection=e.lane>o?"left":e.lane<o?"right":"hold",t.slowMoFactor=t.blocking&&n.id!=="boss_melt"&&e.lane!==o?.35:1,t.blocking&&n.id!=="boss_melt"&&(e.speed=e.baseSpeed*t.slowMoFactor)}setLane(e){const t=this.state;if(t.phase!=="playing"||e===t.lane||e!==0&&e!==1&&e!==2)return{moved:!1,lane:t.lane};const n=t.entities.some(s=>s.alive&&s.lane===t.lane&&na(s)&&s.z-t.z>=ks&&s.z-t.z<=26);return n&&t.dodgesCount++,t.laneTilt=(e-t.lane)*.18,t.lane=t.targetLane=e,this.emit("lane_switch",t,n?{label:"NICE DODGE!"}:{}),this.updateTutorial(),{moved:!0,lane:e}}switchLane(e){return this.setLane(this.state.lane+e)}fire(){const e=this.state;return{fired:!1,reason:"auto_fire",ammoLeft:e.ammo,tier:e.weaponTier}}launch(){const e=this.state,t=Xr[e.weaponTier],n=e.shotsFired%t.barrels.length;e.shotsFired++,e.fireCooldown+=1/e.fireRate,e.muzzleFlashTimer=.045,e.recoilTimer=.065,e.projectiles.push({id:`P${e.shotsFired}`,tier:e.weaponTier,lane:e.lane,x:e.lane-1,z:e.z,barrelOffset:t.barrels[n],speed:108,damage:t.damage,pierceRemaining:t.pierce+(e.overdriveActive?2:0),ricochetRemaining:0,overdrive:e.overdriveActive,hitEntityIds:[],alive:!0,maxZ:e.z+t.range}),this.emit("auto_fire",e,{barrelIndex:n})}reward(e){const t=this.state;t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),t.comboTimer=3.5,t.maxCombo=Math.max(t.maxCombo,++t.combo),t.score+=e*Math.min(t.combo,8)}pump(e){if(e.value>=e.maxGateValue||(e.gateHits=e.gateHits+1,e.gateHits<e.gateHitsPerTick))return;e.gateHits=0;const t=e.value===-1;e.value=t?1:e.value+1,this.reward(25),this.emit("gate_charge",e,{gateValue:e.value,flippedToBlue:!1}),t&&(this.state.gatesFlipped++,this.emit("gate_flip",e,{gateValue:1,flippedToBlue:!0,label:"FLIPPED!"}))}claim(e){const t=this.state;e.alive=!1;const n=t.firepower;if(t.firepower=Math.min(t.maxFirepower,Math.max(1,n+e.value)),e.value<0){this.emit("gate_hit_red",e,{gateValue:e.value,amount:n-t.firepower}),n===1&&!t.invulnTimer&&this.playerHit("penalty_gate");return}this.reward(100),this.emit("gate_claim_blue",e,{gateValue:e.value,amount:t.firepower-n,label:`+${e.value} POWER`}),e.gateTier&&e.gateTier>t.weaponTier&&(t.weaponTier=e.gateTier,t.weaponName=ch[t.weaponTier],this.emit("weapon_evolve",e,{label:`EVOLVED: ${t.weaponName}!`}))}charge(e,t){const n=this.state;n.overdriveCharge=Math.min(100,n.overdriveCharge+t),n.overdriveCharge===100?(n.overdriveActive=!0,n.overdriveTimer=n.overdriveMax,this.emit("overdrive_start",e,{label:"2X OVERDRIVE!"})):n.overdriveActive&&(n.overdriveTimer=n.overdriveMax*n.overdriveCharge/100)}damageMob(e,t){const n=this.state,s=e.kind==="brute";e.hp=Math.max(0,e.hp-t),e.alive=e.hp>0,e.alive?this.emit(s?"hit_brute":"hit_zombie",e,{amount:t}):(n.kills++,this.reward(s?150:e.kind==="shifter"?130:100),this.emit(s?"kill_brute":"kill_zombie",e,{amount:t}))}damageBoss(e,t){const n=this.state,s=t.lane===n.bossWeakLane,r=t.damage*(s?2:1);e.hp=n.bossHp=Math.max(0,e.hp-r),this.emit("hit_boss",e,{lane:t.lane,amount:r,weakHit:s,tier:t.tier,overdrive:t.overdrive}),e.hp?n.bossPhase<n.bossMaxPhases&&e.hp*n.bossMaxPhases<=n.bossMaxHp*(n.bossMaxPhases-n.bossPhase)&&(n.bossPhase=n.bossPhase===1?2:3,n.bossWeakLane=n.bossPhase===2?0:2,n.hitStopTimer=.05,this.emit("boss_phase_shift",e,{lane:n.bossWeakLane,label:`PHASE ${n.bossPhase}!`})):(e.alive=!1,n.bossDefeated=!0,n.kills++,this.reward(500),n.hitStopTimer=.067,this.emit("kill_boss",e,{amount:r,weakHit:s,label:"BOSS SHATTERED!"}))}explode(e){const t=this.state;e.alive=!1,e.hp=0;const n=e.kind==="crystal";this.reward(n?150:75),t.hitStopTimer=Math.max(t.hitStopTimer,n?.045:.035);const s=[{lane:e.lane,z:e.z}];n?(t.crystalsTriggered++,s.push({lane:0,z:e.z+3},{lane:2,z:e.z+6},{lane:1,z:e.z+13},{lane:0,z:e.z+20},{lane:2,z:e.z+23}),this.emit("crystal_ricochet",e,{arcPoints:s,label:"PRISM ZAP!"}),this.charge(e,100)):(t.barrelsDetonated++,this.emit("barrel_explode",e,{label:"BOOM!",arcPoints:s}));for(const r of t.entities){if(!r.alive)continue;const a=r.z-e.z;(n?a<-12||a>26:Math.abs(a)>12)||(!n&&(Ha(r)||r.kind==="barrel")&&s.push({lane:r.lane,z:r.z}),Ha(r)?this.damageMob(r,r.hp):r.kind==="barrel"&&this.explode(r))}}impact(e,t){const n=this.state;n.hitsLanded++,e.hitFlash=.075;const s=t.damage;switch(e.kind){case"barricade":this.emit("barricade_clank",e,{amount:0});break;case"evo_gate":case"penalty_gate":this.pump(e);break;case"boss":this.damageBoss(e,t);break;case"supply_crate":case"crystal":case"barrel":if(e.hp=Math.max(0,e.hp-s),this.emit(e.kind==="supply_crate"?"crate_hit":e.kind==="barrel"?"barrel_hit":"crystal_hit",e,{amount:s}),e.hp)break;e.kind==="supply_crate"?(e.alive=!1,this.reward(75),n.firepower=Math.min(n.maxFirepower,n.firepower+e.value),this.emit("crate_break",e,{amount:e.value,label:`+${e.value} POWER`}),this.charge(e,35)):this.explode(e);break;default:this.damageMob(e,s)}}advanceCombat(){const e=this.state,t=e.entities;for(;this.front<t.length&&t[this.front].z<e.z-ks;)this.front++;for(let r=this.front;r<t.length;r++){const a=t[r],o=a.z-e.z;if(o>55)break;if(a.hitFlash&&(a.hitFlash=Si(a.hitFlash,Wt)),!(!a.alive||a.kind!=="shifter")){if(!a.shifted){const l=a.shiftTriggerDist;if(o>l+16||(a.shiftTelegraph=1-(o-l)/16,o>l))continue;a.lane=a.shiftTargetLane,a.shifted=!0,a.shiftTelegraph=0,this.emit("shifter_hop",a)}a.visualLaneX+=(a.lane-1-a.visualLaneX)*(1-Math.exp(-18*Wt))}}let n=this.front,s=0;for(let r=0;r<e.projectiles.length;r++){const a=e.projectiles[r],o=Math.min(a.maxZ,a.z+a.speed*Wt);if(!r)for(;n<t.length&&t[n].z<=o;)n++;for(;n>this.front&&t[n-1].z>o;)n--;let l=n;for(;l>this.front&&t[l-1].z>a.z;)l--;for(let c=l;c<n;c++){const h=t[c];if(!(!h.alive||!h.wideTarget&&a.lane!==h.lane)&&!(h.maxGateValue!==void 0&&h.value===h.maxGateValue)){if(a.hitEntityIds.push(h.id),this.impact(h,a),!a.pierceRemaining||h.kind==="barricade"||h.kind==="boss"||h.gateHitsPerTick){a.alive=!1;break}a.pierceRemaining--}}a.z=o,a.alive&&o<a.maxZ&&(e.projectiles[s++]=a)}e.projectiles.length=s}playerHit(e,t=!1){const n=this.state,s=t?n.hp:1;n.hp-=s,n.hitsTaken++,n.invulnTimer=.85,n.combo=n.comboTimer=0,this.emit("player_hit",n,{amount:s}),n.hp||(n.phase="failed",n.autoFireActive=!1,n.failReason=e,n.failTip=sf(n,e),n.bestScore=Math.max(n.score,n.bestScore),this.emit("level_failed"))}contacts(){const e=this.state;for(let t=this.front;t<e.entities.length;t++){const n=e.entities[t];if(n.z-e.z>ks)break;if(n.alive){if(n.kind==="boss"){this.playerHit("boss_ram",!0);return}if(n.lane===e.lane&&(n.kind==="evo_gate"||n.kind==="penalty_gate"?this.claim(n):na(n)&&(n.kind!=="barricade"&&(n.alive=!1),e.invulnTimer||this.playerHit(n.kind)),!e.hp))return}}}finish(){const e=this.state;if(e.mode==="endless"){e.score+=500*e.endlessWave,e.bestScore=Math.max(e.bestScore,e.score),e.hp=Math.min(e.maxHp,e.hp+1),this.nextWave();return}e.phase="won",e.autoFireActive=!1,e.z=e.length,e.progress=1;const t=e.weaponTier>=Ts(e.level).threeStarTier;e.starsEarned=e.hitsTaken?1:t&&e.crystalsTriggered?3:2,e.score+=e.firepower*50+(e.hitsTaken?0:300),e.bestScore=Math.max(e.score,e.bestScore),this.emit("level_won",e,{amount:e.starsEarned})}advance(){const e=this.state;e.fireCooldown<=1e-9&&this.launch(),e.fireCooldown-=Wt,e.elapsedTime+=Wt,e.invulnTimer=Si(e.invulnTimer,Wt),e.muzzleFlashTimer=Si(e.muzzleFlashTimer,Wt),e.recoilTimer=Si(e.recoilTimer,Wt),e.comboTimer=Si(e.comboTimer,Wt),e.comboTimer||(e.combo=0),e.overdriveActive&&(e.overdriveTimer=Si(e.overdriveTimer,Wt),e.overdriveCharge=100*e.overdriveTimer/e.overdriveMax,e.overdriveTimer||(e.overdriveActive=!1,this.emit("overdrive_end"))),e.laneVisualX+=(e.targetLane-1-e.laneVisualX)*(1-Math.exp(-16*Wt)),e.laneTilt*=Math.exp(-9*Wt);const t=Math.max(0,Wt-e.hitStopTimer);e.hitStopTimer=Si(e.hitStopTimer,Wt);const n=e.bossDefeated&&!e.entities.some(a=>a.alive&&a.z>e.z&&na(a)),s=e.entities[e.entities.length-1],r=Math.max(0,1-(s.z-e.z)/22);e.speed=e.baseSpeed*(n?2.15:(1-.24*r)*e.tutorial.slowMoFactor),e.z+=e.speed*t,e.progress=e.mode==="endless"?1-(e.length-e.z)/hh:e.z/e.length,this.advanceCombat(),this.contacts(),e.ammo=Math.round(e.overdriveCharge),e.fireRate=ea(e),e.phase==="playing"&&(this.updateTutorial(),e.z>=e.length&&this.finish())}step(e){if(!(this.state.phase!=="playing"||!(e>0)))for(this.remainder+=Math.min(e,.05);this.remainder+1e-10>=Wt&&this.state.phase==="playing";)this.remainder-=Wt,this.advance()}}function rf(i){window.__GAME_DEBUG__=i}class af{constructor(){H(this,"samples",new Float64Array(240));H(this,"count",0)}record(e){e>0&&(this.samples[this.count++%this.samples.length]=e)}read(){const e=this.samples.slice(0,this.count).sort(),t=e.length,n=e.reduce((s,r)=>s+r,0);return{frameCount:this.count,p50FrameMs:e[Math.ceil(t*.5)-1]??0,p95FrameMs:e[Math.ceil(t*.95)-1]??0,avgFps:n?t*1e3/n:0}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ko="188",of=0,Ol=1,lf=2,yr=1,cf=2,bs=3,Li=0,sn=1,Qn=2,es=0,Ri=1,Rs=2,Hl=3,Bl=4,hf=5,ji=100,uf=101,ff=102,df=103,pf=104,mf=200,gf=201,_f=202,vf=203,dh=204,ph=205,xf=206,Mf=207,Sf=208,bf=209,yf=210,Ef=211,Tf=212,wf=213,Af=214,Ba=0,ka=1,za=2,Cs=3,Va=4,Ga=5,Xa=6,Wa=7,zo=0,Rf=1,Cf=2,ti=0,mh=1,gh=2,_h=3,vh=4,xh=5,Mh=6,Sh=7,bh=300,pi=301,Pi=302,Er=303,Tr=304,Ls=1e3,Jn=1001,Za=1002,Lt=1003,ia=1004,kl=1005,qt=1006,Lf=1007,rs=1008,fn=1009,yh=1010,Eh=1011,Ps=1012,Vo=1013,Gn=1014,dn=1015,Xn=1016,Go=1017,Xo=1018,as=1020,Th=35902,wh=35899,Ah=1021,Rh=1022,Bn=1023,ii=1026,Kn=1027,Wo=1028,Zo=1029,Di=1030,$o=1031,qo=1033,wr=33776,Ar=33777,Rr=33778,Cr=33779,$a=35840,qa=35841,Ya=35842,Qa=35843,Ka=36196,Ja=37492,ja=37496,eo=37488,to=37489,Ur=37490,no=37491,io=37808,so=37809,ro=37810,ao=37811,oo=37812,lo=37813,co=37814,ho=37815,uo=37816,fo=37817,po=37818,mo=37819,go=37820,_o=37821,vo=36492,xo=36494,Mo=36495,So=36283,bo=36284,Nr=36285,yo=36286,Pf=3200,Eo=0,Df=1,fi="",vn="srgb",tn="srgb-linear",Fr="linear",ct="srgb",sa=7680,If=519,Uf=512,Nf=513,Ff=514,Ch=515,Of=516,Hf=517,Lh=518,Ph=519,Dh=35044,ts=35048,zl="300 es",Cn=2e3,Ds=2001;function Bf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Or(i){return document.createElement(i)}function kf(){const i=Or("canvas");return i.style.display="block",i}const Vl={};function Hr(...i){const e="THREE."+i.shift();console.log(e,...i)}function Ih(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=Ih(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function at(...i){i=Ih(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function jn(...i){const e=i.join(" ");e in Vl||(Vl[e]=!0,He(...i))}function zf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Vf={[Ba]:Ba,[za]:Xa,[Va]:Va,[Cs]:Ga,[ka]:ka,[Xa]:za,[Wa]:Wa,[Ga]:Cs};class Ni{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ra=Math.PI/180,To=180/Math.PI;function Fi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Zt[i&255]+Zt[i>>8&255]+Zt[i>>16&255]+Zt[i>>24&255]+"-"+Zt[e&255]+Zt[e>>8&255]+"-"+Zt[e>>16&15|64]+Zt[e>>24&255]+"-"+Zt[t&63|128]+Zt[t>>8&255]+"-"+Zt[t>>16&255]+Zt[t>>24&255]+Zt[n&255]+Zt[n>>8&255]+Zt[n>>16&255]+Zt[n>>24&255]).toLowerCase()}function Qe(i,e,t){return Math.max(e,Math.min(t,i))}function Gf(i,e){return(i%e+e)%e}function aa(i,e,t){return(1-t)*i+t*e}function wo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Zr(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Uh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Zr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Nh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Zr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const pl=class pl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};pl.prototype.isVector2=!0;let Be=pl;class Oi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=r[a+0],d=r[a+1],g=r[a+2],v=r[a+3];if(f!==v||l!==u||c!==d||h!==g){let p=l*u+c*d+h*g+f*v;p<0&&(u=-u,d=-d,g=-g,v=-v,p=-p);let m=1-o;if(p<.9995){const x=Math.acos(p),T=Math.sin(x);m=Math.sin(m*x)/T,o=Math.sin(o*x)/T,l=l*m+u*o,c=c*m+d*o,h=h*m+g*o,f=f*m+v*o}else{l=l*m+u*o,c=c*m+d*o,h=h*m+g*o,f=f*m+v*o;const x=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=x,c*=x,h*=x,f*=x}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[a],u=r[a+1],d=r[a+2],g=r[a+3];return e[t]=o*g+h*f+l*d-c*u,e[t+1]=l*g+h*u+c*f-o*d,e[t+2]=c*g+h*d+o*u-l*f,e[t+3]=h*g-o*f-l*u-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),f=o(r/2),u=l(n/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"YXZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"ZXY":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"ZYX":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"YZX":this._x=u*h*f+c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f-u*d*g;break;case"XZY":this._x=u*h*f-c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f+u*d*g;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],f=t[10],u=n+o+f;if(u>0){const d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>f){const d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>f){const d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+f-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const ml=class ml{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Gl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Gl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),f=2*(r*n-a*t);return this.x=t+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=s+l*f+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return oa.copy(this).projectOnVector(e),this.sub(oa)}reflect(e){return this.sub(oa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ml.prototype.isVector3=!0;let F=ml;const oa=new F,Gl=new Oi,gl=class gl{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],g=n[8],v=s[0],p=s[3],m=s[6],x=s[1],T=s[4],y=s[7],w=s[2],E=s[5],_=s[8];return r[0]=a*v+o*x+l*w,r[3]=a*p+o*T+l*E,r[6]=a*m+o*y+l*_,r[1]=c*v+h*x+f*w,r[4]=c*p+h*T+f*E,r[7]=c*m+h*y+f*_,r[2]=u*v+d*x+g*w,r[5]=u*p+d*T+g*E,r[8]=u*m+d*y+g*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,g=t*f+n*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=f*v,e[1]=(s*c-h*n)*v,e[2]=(o*n-s*a)*v,e[3]=u*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=d*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(la.makeScale(e,t)),this}rotate(e){return jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(la.makeRotation(-e)),this}translate(e,t){return jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(la.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};gl.prototype.isMatrix3=!0;let Oe=gl;const la=new Oe,Xl=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wl=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xf(){const i={enabled:!0,workingColorSpace:tn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=ni(s.r),s.g=ni(s.g),s.b=ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Fr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[tn]:{primaries:e,whitePoint:n,transfer:Fr,toXYZ:Xl,fromXYZ:Wl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vn},outputColorSpaceConfig:{drawingBufferColorSpace:vn}},[vn]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:Xl,fromXYZ:Wl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vn}}}),i}const Je=Xf();function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ns(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Bi;class Wf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Bi===void 0&&(Bi=Or("canvas")),Bi.width=e.width,Bi.height=e.height;const s=Bi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Bi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Or("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ni(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ni(t[n]/255)*255):t[n]=ni(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Zf=0;class Yo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Zf++}),this.uuid=Fi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ca(s[a].image)):r.push(ca(s[a]))}else r=ca(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function ca(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Wf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}let $f=0;const ha=new F;class Yt extends Ni{constructor(e=Yt.DEFAULT_IMAGE,t=Yt.DEFAULT_MAPPING,n=Jn,s=Jn,r=qt,a=rs,o=Bn,l=fn,c=Yt.DEFAULT_ANISOTROPY,h=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$f++}),this.uuid=Fi(),this.name="",this.source=new Yo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ha).x}get height(){return this.source.getSize(ha).y}get depth(){return this.source.getSize(ha).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==bh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ls:e.x=e.x-Math.floor(e.x);break;case Jn:e.x=e.x<0?0:1;break;case Za:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ls:e.y=e.y-Math.floor(e.y);break;case Jn:e.y=e.y<0?0:1;break;case Za:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=bh;Yt.DEFAULT_ANISOTROPY=1;const _l=class _l{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Qe(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],g=l[9],v=l[2],p=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,y=(d+1)/2,w=(m+1)/2,E=(h+u)/4,_=(f+v)/4,b=(g+p)/4;return T>y&&T>w?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=E/n,r=_/n):y>w?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=E/s,r=b/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=_/r,s=b/r),this.set(n,s,r,t),this}let x=Math.sqrt((p-g)*(p-g)+(f-v)*(f-v)+(u-h)*(u-h));return Math.abs(x)<.001&&(x=1),this.x=(p-g)/x,this.y=(f-v)/x,this.z=(u-h)/x,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};_l.prototype.isVector4=!0;let Mt=_l;class qf extends Ni{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Yt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:qt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Yo(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zn extends qf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Fh extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Yf extends Yt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Gr=class Gr{constructor(e,t,n,s,r,a,o,l,c,h,f,u,d,g,v,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,f,u,d,g,v,p)}set(e,t,n,s,r,a,o,l,c,h,f,u,d,g,v,p){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=d,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Gr().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/ki.setFromMatrixColumn(e,0).length(),r=1/ki.setFromMatrixColumn(e,1).length(),a=1/ki.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const u=a*h,d=a*f,g=o*h,v=o*f;t[0]=l*h,t[4]=-l*f,t[8]=c,t[1]=d+g*c,t[5]=u-v*c,t[9]=-o*l,t[2]=v-u*c,t[6]=g+d*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*h,d=l*f,g=c*h,v=c*f;t[0]=u+v*o,t[4]=g*o-d,t[8]=a*c,t[1]=a*f,t[5]=a*h,t[9]=-o,t[2]=d*o-g,t[6]=v+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*h,d=l*f,g=c*h,v=c*f;t[0]=u-v*o,t[4]=-a*f,t[8]=g+d*o,t[1]=d+g*o,t[5]=a*h,t[9]=v-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*h,d=a*f,g=o*h,v=o*f;t[0]=l*h,t[4]=g*c-d,t[8]=u*c+v,t[1]=l*f,t[5]=v*c+u,t[9]=d*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-u*f,t[8]=g*f+d,t[1]=f,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*f+g,t[10]=u-v*f}else if(e.order==="XZY"){const u=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-f,t[8]=c*h,t[1]=u*f+v,t[5]=a*h,t[9]=d*f-g,t[2]=g*f-d,t[6]=o*h,t[10]=v*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Qf,e,Kf)}lookAt(e,t,n){const s=this.elements;return hn.subVectors(e,t),hn.lengthSq()===0&&(hn.z=1),hn.normalize(),oi.crossVectors(n,hn),oi.lengthSq()===0&&(Math.abs(n.z)===1?hn.x+=1e-4:hn.z+=1e-4,hn.normalize(),oi.crossVectors(n,hn)),oi.normalize(),zs.crossVectors(hn,oi),s[0]=oi.x,s[4]=zs.x,s[8]=hn.x,s[1]=oi.y,s[5]=zs.y,s[9]=hn.y,s[2]=oi.z,s[6]=zs.z,s[10]=hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],g=n[2],v=n[6],p=n[10],m=n[14],x=n[3],T=n[7],y=n[11],w=n[15],E=s[0],_=s[4],b=s[8],P=s[12],R=s[1],I=s[5],N=s[9],L=s[13],z=s[2],G=s[6],Z=s[10],O=s[14],J=s[3],W=s[7],ee=s[11],fe=s[15];return r[0]=a*E+o*R+l*z+c*J,r[4]=a*_+o*I+l*G+c*W,r[8]=a*b+o*N+l*Z+c*ee,r[12]=a*P+o*L+l*O+c*fe,r[1]=h*E+f*R+u*z+d*J,r[5]=h*_+f*I+u*G+d*W,r[9]=h*b+f*N+u*Z+d*ee,r[13]=h*P+f*L+u*O+d*fe,r[2]=g*E+v*R+p*z+m*J,r[6]=g*_+v*I+p*G+m*W,r[10]=g*b+v*N+p*Z+m*ee,r[14]=g*P+v*L+p*O+m*fe,r[3]=x*E+T*R+y*z+w*J,r[7]=x*_+T*I+y*G+w*W,r[11]=x*b+T*N+y*Z+w*ee,r[15]=x*P+T*L+y*O+w*fe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],f=e[6],u=e[10],d=e[14],g=e[3],v=e[7],p=e[11],m=e[15],x=l*d-c*u,T=o*d-c*f,y=o*u-l*f,w=a*d-c*h,E=a*u-l*h,_=a*f-o*h;return t*(v*x-p*T+m*y)-n*(g*x-p*w+m*E)+s*(g*T-v*w+m*_)-r*(g*y-v*E+p*_)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],f=e[9],u=e[10],d=e[11],g=e[12],v=e[13],p=e[14],m=e[15],x=t*o-n*a,T=t*l-s*a,y=t*c-r*a,w=n*l-s*o,E=n*c-r*o,_=s*c-r*l,b=h*v-f*g,P=h*p-u*g,R=h*m-d*g,I=f*p-u*v,N=f*m-d*v,L=u*m-d*p,z=x*L-T*N+y*I+w*R-E*P+_*b;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const G=1/z;return e[0]=(o*L-l*N+c*I)*G,e[1]=(s*N-n*L-r*I)*G,e[2]=(v*_-p*E+m*w)*G,e[3]=(u*E-f*_-d*w)*G,e[4]=(l*R-a*L-c*P)*G,e[5]=(t*L-s*R+r*P)*G,e[6]=(p*y-g*_-m*T)*G,e[7]=(h*_-u*y+d*T)*G,e[8]=(a*N-o*R+c*b)*G,e[9]=(n*R-t*N-r*b)*G,e[10]=(g*E-v*y+m*x)*G,e[11]=(f*y-h*E-d*x)*G,e[12]=(o*P-a*I-l*b)*G,e[13]=(t*I-n*P+s*b)*G,e[14]=(v*T-g*w-p*x)*G,e[15]=(h*w-f*T+u*x)*G,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,g=r*f,v=a*h,p=a*f,m=o*f,x=l*c,T=l*h,y=l*f,w=n.x,E=n.y,_=n.z;return s[0]=(1-(v+m))*w,s[1]=(d+y)*w,s[2]=(g-T)*w,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(u+m))*E,s[6]=(p+x)*E,s[7]=0,s[8]=(g+T)*_,s[9]=(p-x)*_,s[10]=(1-(u+v))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=ki.set(s[0],s[1],s[2]).length();const o=ki.set(s[4],s[5],s[6]).length(),l=ki.set(s[8],s[9],s[10]).length();r<0&&(a=-a),yn.copy(this);const c=1/a,h=1/o,f=1/l;return yn.elements[0]*=c,yn.elements[1]*=c,yn.elements[2]*=c,yn.elements[4]*=h,yn.elements[5]*=h,yn.elements[6]*=h,yn.elements[8]*=f,yn.elements[9]*=f,yn.elements[10]*=f,t.setFromRotationMatrix(yn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=Cn,l=!1){const c=this.elements,h=2*r/(t-e),f=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===Cn)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Ds)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Cn,l=!1){const c=this.elements,h=2/(t-e),f=2/(n-s),u=-(t+e)/(t-e),d=-(n+s)/(n-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===Cn)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===Ds)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Gr.prototype.isMatrix4=!0;let ft=Gr;const ki=new F,yn=new ft,Qf=new F(0,0,0),Kf=new F(1,1,1),oi=new F,zs=new F,hn=new F,Zl=new ft,$l=new Oi;class si{constructor(e=0,t=0,n=0,s=si.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Qe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Zl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Zl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return $l.setFromEuler(this),this.setFromQuaternion($l,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}si.DEFAULT_ORDER="XYZ";class Oh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Jf=0;const ql=new F,zi=new Oi,Wn=new ft,Vs=new F,ps=new F,jf=new F,ed=new Oi,Yl=new F(1,0,0),Ql=new F(0,1,0),Kl=new F(0,0,1),Jl={type:"added"},td={type:"removed"},Vi={type:"childadded",child:null},ua={type:"childremoved",child:null};let fa=!0,da=!0;class gn extends Ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=Fi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=gn.DEFAULT_UP.clone();const e=new F,t=new si,n=new Oi,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Oe}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=fa,this.matrixWorldAutoUpdate=da,this.matrixWorldNeedsUpdate=!1,this.layers=new Oh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return zi.setFromAxisAngle(e,t),this.quaternion.multiply(zi),this}rotateOnWorldAxis(e,t){return zi.setFromAxisAngle(e,t),this.quaternion.premultiply(zi),this}rotateX(e){return this.rotateOnAxis(Yl,e)}rotateY(e){return this.rotateOnAxis(Ql,e)}rotateZ(e){return this.rotateOnAxis(Kl,e)}translateOnAxis(e,t){return ql.copy(e).applyQuaternion(this.quaternion),this.position.add(ql.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Yl,e)}translateY(e){return this.translateOnAxis(Ql,e)}translateZ(e){return this.translateOnAxis(Kl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Vs.copy(e):Vs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(ps,Vs,this.up):Wn.lookAt(Vs,ps,this.up),this.quaternion.setFromRotationMatrix(Wn),s&&(Wn.extractRotation(s.matrixWorld),zi.setFromRotationMatrix(Wn),this.quaternion.premultiply(zi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(at("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Jl),Vi.child=e,this.dispatchEvent(Vi),Vi.child=null):at("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(td),ua.child=e,this.dispatchEvent(ua),ua.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Jl),Vi.child=e,this.dispatchEvent(Vi),Vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,e,jf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,ed,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),f=a(e.shapes),u=a(e.skeletons),d=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),fa}static set DEFAULT_MATRIX_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),fa=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),da}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),da=e}}gn.DEFAULT_UP=new F(0,1,0);class Gs extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const nd={type:"move"};class pa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Gs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Gs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Gs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),m=this._getHandJoint(c,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(nd)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Gs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Hh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},En={h:0,s:0,l:0},bi={h:0,s:0,l:0};function ma(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class We{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Je.workingColorSpace){return this.r=e,this.g=t,this.b=n,Je.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Je.workingColorSpace){if(e=Gf(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ma(a,r,e+1/3),this.g=ma(a,r,e),this.b=ma(a,r,e-1/3)}return Je.colorSpaceToWorking(this,s),this}setStyle(e,t=vn){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vn){const n=Hh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ni(e.r),this.g=ni(e.g),this.b=ni(e.b),this}copyLinearToSRGB(e){return this.r=ns(e.r),this.g=ns(e.g),this.b=ns(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vn){return Je.workingToColorSpace($t.copy(this),e),Math.round(Qe($t.r*255,0,255))*65536+Math.round(Qe($t.g*255,0,255))*256+Math.round(Qe($t.b*255,0,255))}getHexString(e=vn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.workingToColorSpace($t.copy(this),t);const n=$t.r,s=$t.g,r=$t.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Je.workingColorSpace){return Je.workingToColorSpace($t.copy(this),t),e.r=$t.r,e.g=$t.g,e.b=$t.b,e}getStyle(e=vn){Je.workingToColorSpace($t.copy(this),e);const t=$t.r,n=$t.g,s=$t.b;return e!==vn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(En),this.setHSL(En.h+e,En.s+t,En.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(En),e.getHSL(bi),En.s===0&&(En.h=bi.h),bi.s===0&&(bi.h=En.h);const n=aa(En.h,bi.h,t),s=aa(En.s,bi.s,t),r=aa(En.l,bi.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $t=new We;We.NAMES=Hh;class Qo{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new We(e),this.near=t,this.far=n}clone(){return new Qo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class id extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new si,this.environmentIntensity=1,this.environmentRotation=new si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Tn=new F,Zn=new F,ga=new F,$n=new F,Gi=new F,Xi=new F,jl=new F,_a=new F,va=new F,xa=new F,Ma=new Mt,Sa=new Mt,ba=new Mt;class di{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Tn.subVectors(e,t),s.cross(Tn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Tn.subVectors(s,t),Zn.subVectors(n,t),ga.subVectors(e,t);const a=Tn.dot(Tn),o=Tn.dot(Zn),l=Tn.dot(ga),c=Zn.dot(Zn),h=Zn.dot(ga),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const u=1/f,d=(c*l-o*h)*u,g=(a*h-o*l)*u;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,$n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,$n.x),l.addScaledVector(a,$n.y),l.addScaledVector(o,$n.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Ma.setScalar(0),Sa.setScalar(0),ba.setScalar(0),Ma.fromBufferAttribute(e,t),Sa.fromBufferAttribute(e,n),ba.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ma,r.x),a.addScaledVector(Sa,r.y),a.addScaledVector(ba,r.z),a}static isFrontFacing(e,t,n,s){return Tn.subVectors(n,t),Zn.subVectors(e,t),Tn.cross(Zn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Tn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Tn.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return di.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return di.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return di.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return di.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return di.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Gi.subVectors(s,n),Xi.subVectors(r,n),_a.subVectors(e,n);const l=Gi.dot(_a),c=Xi.dot(_a);if(l<=0&&c<=0)return t.copy(n);va.subVectors(e,s);const h=Gi.dot(va),f=Xi.dot(va);if(h>=0&&f<=h)return t.copy(s);const u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Gi,a);xa.subVectors(e,r);const d=Gi.dot(xa),g=Xi.dot(xa);if(g>=0&&d<=g)return t.copy(r);const v=d*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Xi,o);const p=h*g-d*f;if(p<=0&&f-h>=0&&d-g>=0)return jl.subVectors(r,s),o=(f-h)/(f-h+(d-g)),t.copy(s).addScaledVector(jl,o);const m=1/(p+v+u);return a=v*m,o=u*m,t.copy(n).addScaledVector(Gi,a).addScaledVector(Xi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class mi{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(wn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(wn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=wn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,wn):wn.fromBufferAttribute(r,a),wn.applyMatrix4(e.matrixWorld),this.expandByPoint(wn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Xs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Xs.copy(n.boundingBox)),Xs.applyMatrix4(e.matrixWorld),this.union(Xs)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,wn),wn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ms),Ws.subVectors(this.max,ms),Wi.subVectors(e.a,ms),Zi.subVectors(e.b,ms),$i.subVectors(e.c,ms),!ya(sd,Wi,Zi,$i,Ws)))return!1;li.subVectors(Zi,Wi),ci.subVectors($i,Zi),yi.subVectors(Wi,$i);let t=[0,-li.z,li.y,0,-ci.z,ci.y,0,-yi.z,yi.y,li.z,0,-li.x,ci.z,0,-ci.x,yi.z,0,-yi.x,-li.y,li.x,0,-ci.y,ci.x,0,-yi.y,yi.x,0];return ya(t,Wi,Zi,$i,Ws)?(Zs.crossVectors(li,ci),t=[Zs.x,Zs.y,Zs.z],ya(t,Wi,Zi,$i,Ws)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,wn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(wn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const qn=[new F,new F,new F,new F,new F,new F,new F,new F],wn=new F,Xs=new mi,Wi=new F,Zi=new F,$i=new F,li=new F,ci=new F,yi=new F,ms=new F,Ws=new F,Zs=new F,Ei=new F,sd=[1,0,0,0,1,0,0,0,1];function ya(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ei.fromArray(i,r);const o=s.x*Math.abs(Ei.x)+s.y*Math.abs(Ei.y)+s.z*Math.abs(Ei.z),l=e.dot(Ei),c=t.dot(Ei),h=n.dot(Ei);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const It=new F,$s=new Be;let rd=0;class Vn extends Ni{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:rd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Dh,this.updateRanges=[],this.gpuType=dn,this.version=0,this._normalizationScale=e!==void 0?Zr(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)$s.fromBufferAttribute(this,t),$s.applyMatrix3(e),this.setXY(t,$s.x,$s.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix3(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix4(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyNormalMatrix(e),this.setXYZ(t,It.x,It.y,It.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.transformDirection(e),this.setXYZ(t,It.x,It.y,It.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Uh(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Nh(e,this.array)}}class Ko extends Vn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Bh extends Vn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class St extends Vn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const ad=new mi,gs=new F,Ea=new F;class Ns{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):ad.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gs.subVectors(e,this.center);const t=gs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(gs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ea.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gs.copy(e.center).add(Ea)),this.expandByPoint(gs.copy(e.center).sub(Ea))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let od=0;const _n=new ft,Ta=new gn,qi=new F,un=new mi,_s=new mi,In=new F,qs=new F,Ys=new F;class cn extends Ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:od++}),this.uuid=Fi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Bf(e)?Bh:Ko)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Oe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _n.makeRotationFromQuaternion(e),this.applyMatrix4(_n),this}rotateX(e){return _n.makeRotationX(e),this.applyMatrix4(_n),this}rotateY(e){return _n.makeRotationY(e),this.applyMatrix4(_n),this}rotateZ(e){return _n.makeRotationZ(e),this.applyMatrix4(_n),this}translate(e,t,n){return _n.makeTranslation(e,t,n),this.applyMatrix4(_n),this}scale(e,t,n){return _n.makeScale(e,t,n),this.applyMatrix4(_n),this}lookAt(e){return Ta.lookAt(e),Ta.updateMatrix(),this.applyMatrix4(Ta.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qi).negate(),this.translate(qi.x,qi.y,qi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new St(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];un.setFromBufferAttribute(r),this.morphTargetsRelative?(qs.addVectors(this.boundingBox.min,un.min),Ys.addVectors(this.boundingBox.max,un.max),this.boundingBox.expandByPoint(qs),this.boundingBox.expandByPoint(Ys)):(this.boundingBox.expandByPoint(un.min),this.boundingBox.expandByPoint(un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&at('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ns);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){const n=this.boundingSphere.center;if(un.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];_s.setFromBufferAttribute(o),this.morphTargetsRelative?(qs.addVectors(un.min,_s.min),Ys.addVectors(un.max,_s.max),un.expandByPoint(qs),un.expandByPoint(Ys)):(un.expandByPoint(_s.min),un.expandByPoint(_s.max))}un.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)In.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(In));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)In.fromBufferAttribute(o,c),l&&(qi.fromBufferAttribute(e,c),In.add(qi)),s=Math.max(s,n.distanceToSquared(In))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&at('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){at("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Vn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let P=0;P<n.count;P++)o[P]=new F,l[P]=new F;const h=new F,f=new F,u=new F,d=new Be,g=new Be,v=new Be,p=new F,m=new F;function x(P,R,I){c[P]=c[R]=c[I]=1,h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,R),u.fromBufferAttribute(n,I),d.fromBufferAttribute(r,P),g.fromBufferAttribute(r,R),v.fromBufferAttribute(r,I),f.sub(h),u.sub(h),g.sub(d),v.sub(d);const N=1/(g.x*v.y-v.x*g.y);isFinite(N)&&(p.copy(f).multiplyScalar(v.y).addScaledVector(u,-g.y).multiplyScalar(N),m.copy(u).multiplyScalar(g.x).addScaledVector(f,-v.x).multiplyScalar(N),o[P].add(p),o[R].add(p),o[I].add(p),l[P].add(m),l[R].add(m),l[I].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let P=0,R=T.length;P<R;++P){const I=T[P],N=I.start,L=I.count;for(let z=N,G=Math.min(e.count,N+L);z<G;z+=3)x(e.getX(z+0),e.getX(z+1),e.getX(z+2))}const y=new F,w=new F,E=new F,_=new F;function b(P){E.fromBufferAttribute(s,P),_.copy(E);const R=o[P];y.copy(R),y.sub(E.multiplyScalar(E.dot(R))).normalize(),y.lengthSq()===0&&(Math.abs(_.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(_,y).normalize()),w.crossVectors(_,R);const N=w.dot(l[P])<0?-1:1;a.setXYZW(P,y.x,y.y,y.z,N)}for(let P=0,R=n.count;P<R;++P)c[P]&&b(P);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Vn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);const s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,f=new F;if(e)for(let u=0,d=e.count;u<d;u+=3){const g=e.getX(u+0),v=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,p),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,d=t.count;u<d;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)In.fromBufferAttribute(e,t),In.normalize(),e.setXYZ(t,In.x,In.y,In.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h);let d=0,g=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let m=0;m<h;m++)u[g++]=c[d++]}return new Vn(u,h,f)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new cn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){const u=c[h],d=e(u,n);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){const d=c[f];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ld{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Dh,this.updateRanges=[],this.version=0,this.uuid=Fi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=ec(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=ec(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function ec(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Fi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}const jt=new F;class ws{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Zr(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix4(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyNormalMatrix(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.transformDirection(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Hr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Vn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new ws(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Hr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Uh(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Nh(e,this.data.array)}}const wa=new F,cd=new F,hd=new Oe;class ui{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=wa.subVectors(n,t).cross(cd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(wa),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||hd.getNormalMatrix(e),s=this.coplanarPoint(wa).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let ud=0;class Fs extends Ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=Fi(),this.name="",this.type="Material",this.blending=Ri,this.side=Li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dh,this.blendDst=ph,this.blendEquation=ji,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new We(0,0,0),this.blendAlpha=0,this.depthFunc=Cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=If,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=sa,this.stencilZFail=sa,this.stencilZPass=sa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new We().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ui().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Be().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Be().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Yn=new F,Aa=new F,Qs=new F,Ks=new F;class fd{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Yn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Yn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Yn.copy(this.origin).addScaledVector(this.direction,t),Yn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Aa.copy(e).add(t).multiplyScalar(.5),Qs.copy(t).sub(e).normalize(),Ks.copy(this.origin).sub(Aa);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Qs),o=Ks.dot(this.direction),l=-Ks.dot(Qs),c=Ks.lengthSq(),h=Math.abs(1-a*a);let f,u,d,g;if(h>0)if(f=a*l-o,u=a*o-l,g=r*h,f>=0)if(u>=-g)if(u<=g){const v=1/h;f*=v,u*=v,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Aa).addScaledVector(Qs,u),d}intersectSphere(e,t){if(e.radius<0)return null;Yn.subVectors(e.center,this.origin);const n=Yn.dot(this.direction),s=Yn.dot(Yn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(o=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Yn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=e.x-a.x,u=e.y-a.y,d=e.z-a.z,g=t.x-a.x,v=t.y-a.y,p=t.z-a.z,m=n.x-a.x,x=n.y-a.y,T=n.z-a.z,y=Math.abs(l),w=Math.abs(c),E=Math.abs(h);let _,b,P,R,I,N,L,z,G,Z,O,J;if(y>=w&&y>=E?(P=l,N=f,G=g,J=m,l>=0?(_=c,b=h,R=u,I=d,L=v,z=p,Z=x,O=T):(_=h,b=c,R=d,I=u,L=p,z=v,Z=T,O=x)):w>=E?(P=c,N=u,G=v,J=x,c>=0?(_=h,b=l,R=d,I=f,L=p,z=g,Z=T,O=m):(_=l,b=h,R=f,I=d,L=g,z=p,Z=m,O=T)):(P=h,N=d,G=p,J=T,h>=0?(_=l,b=c,R=f,I=u,L=g,z=v,Z=m,O=x):(_=c,b=l,R=u,I=f,L=v,z=g,Z=x,O=m)),P===0)return null;const W=_/P,ee=b/P,fe=1/P,Me=R-W*N,ke=I-ee*N,q=L-W*G,ue=z-ee*G,Se=Z-W*J,Ae=O-ee*J,pe=Se*ue-Ae*q,Le=Me*Ae-ke*Se,yt=q*ke-ue*Me;if(s){if(pe<0||Le<0||yt<0)return null}else if((pe<0||Le<0||yt<0)&&(pe>0||Le>0||yt>0))return null;const Re=pe+Le+yt;if(Re===0)return null;const nt=fe*(pe*N+Le*G+yt*J);return(Re>0?nt<0:nt>0)?null:this.at(nt/Re,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ao extends Fs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new We(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=zo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const tc=new ft,Ti=new fd,Js=new Ns,nc=new F,js=new F,er=new F,tr=new F,ic=new F,sc=new F,rc=new F,nr=new Be,ir=new Be,sr=new Be,Ra=new Mt,rr=new Mt,ac=new F,ar=new F;class pn extends gn{constructor(e=new cn,t=new Ao){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){rr.setScalar(0);for(let c=0,h=a.length;c<h;c++){const f=l[c];f!==0&&(Ra.fromBufferAttribute(a[c],t),o?rr.addScaledVector(Ra,f):rr.addScaledVector(Ra.sub(n),f))}n.add(rr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Js.copy(n.boundingSphere),Js.applyMatrix4(r),Ti.copy(e.ray).recast(e.near),!(Js.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(Js,nc)===null||Ti.origin.distanceToSquared(nc)>(e.far-e.near)**2))&&(tc.copy(r).invert(),Ti.copy(e.ray).applyMatrix4(tc),!(n.boundingBox!==null&&Ti.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ti)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const p=u[g],m=a[p.materialIndex],x=Math.max(p.start,d.start),T=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let y=x,w=T;y<w;y+=3){const E=o.getX(y),_=o.getX(y+1),b=o.getX(y+2);s=or(this,m,e,n,c,h,f,E,_,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let p=g,m=v;p<m;p+=3){const x=o.getX(p),T=o.getX(p+1),y=o.getX(p+2);s=or(this,a,e,n,c,h,f,x,T,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const p=u[g],m=a[p.materialIndex],x=Math.max(p.start,d.start),T=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let y=x,w=T;y<w;y+=3){const E=y,_=y+1,b=y+2;s=or(this,m,e,n,c,h,f,E,_,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let p=g,m=v;p<m;p+=3){const x=p,T=p+1,y=p+2;s=or(this,a,e,n,c,h,f,x,T,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function dd(i,e,t,n,s,r,a,o){let l;if(e.side===sn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Li,o),l===null)return null;ar.copy(o),ar.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ar);return c<t.near||c>t.far?null:{distance:c,point:ar.clone(),object:i}}function or(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,js),i.getVertexAttribute("position",l,er),i.getVertexAttribute("position",c,tr);const h=dd(i,e,t,n,js,er,tr,ac);if(h){const f=new F;di.getBarycoord(ac,js,er,tr,f),s&&(i.getVertexAttribute("uv",o,nr),i.getVertexAttribute("uv",l,ir),i.getVertexAttribute("uv",c,sr),h.uv=new Be().addScaledVector(nr,f.x).addScaledVector(ir,f.y).addScaledVector(sr,f.z)),r&&(i.getVertexAttribute("uv1",o,nr),i.getVertexAttribute("uv1",l,ir),i.getVertexAttribute("uv1",c,sr),h.uv1=new Be().addScaledVector(nr,f.x).addScaledVector(ir,f.y).addScaledVector(sr,f.z)),a&&(i.getVertexAttribute("normal",o,ic),i.getVertexAttribute("normal",l,sc),i.getVertexAttribute("normal",c,rc),h.normal=new F().addScaledVector(ic,f.x).addScaledVector(sc,f.y).addScaledVector(rc,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new F,materialIndex:0};di.getNormal(js,er,tr,u.normal),h.face=u,h.barycoord=f}return h}class kh extends Yt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Lt,h=Lt,f,u){super(null,a,o,l,c,h,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ro extends Vn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Yi=new ft,oc=new ft,lr=[],lc=new mi,pd=new ft,vs=new pn,xs=new Ns;class Br extends pn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ro(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,pd)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new mi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Yi),lc.copy(e.boundingBox).applyMatrix4(Yi),this.boundingBox.union(lc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ns),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Yi),xs.copy(e.boundingSphere).applyMatrix4(Yi),this.boundingSphere.union(xs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(vs.geometry=this.geometry,vs.material=this.material,vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xs.copy(this.boundingSphere),xs.applyMatrix4(n),e.ray.intersectsSphere(xs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Yi),oc.multiplyMatrices(n,Yi),vs.matrixWorld=oc,vs.raycast(e,lr);for(let a=0,o=lr.length;a<o;a++){const l=lr[a];l.instanceId=r,l.object=this,t.push(l)}lr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ro(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new kh(new Float32Array(s*this.count),s,this.count,Wo,dn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const wi=new Ns,md=new Be(.5,.5),cr=new F;class Is{constructor(e=new ui,t=new ui,n=new ui,s=new ui,r=new ui,a=new ui){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Cn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],g=r[8],v=r[9],p=r[10],m=r[11],x=r[12],T=r[13],y=r[14],w=r[15];if(s[0].setComponents(c-a,d-h,m-g,w-x).normalize(),s[1].setComponents(c+a,d+h,m+g,w+x).normalize(),s[2].setComponents(c+o,d+f,m+v,w+T).normalize(),s[3].setComponents(c-o,d-f,m-v,w-T).normalize(),n)s[4].setComponents(l,u,p,y).normalize(),s[5].setComponents(c-l,d-u,m-p,w-y).normalize();else if(s[4].setComponents(c-l,d-u,m-p,w-y).normalize(),t===Cn)s[5].setComponents(c+l,d+u,m+p,w+y).normalize();else if(t===Ds)s[5].setComponents(l,u,p,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(e){wi.center.set(0,0,0);const t=md.distanceTo(e.center);return wi.radius=.7071067811865476+t,wi.applyMatrix4(e.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(cr.x=s.normal.x>0?e.max.x:e.min.x,cr.y=s.normal.y>0?e.max.y:e.min.y,cr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(cr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const cc=new ft;class Jo{constructor(){this.coordinateSystem=Cn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];cc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Is),n[s].setFromProjectionMatrix(cc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Is),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Jo().copy(this)}}class zh extends Yt{constructor(e=[],t=pi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class gd extends Yt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class os extends Yt{constructor(e,t,n=Gn,s,r,a,o=Lt,l=Lt,c,h=ii,f=1){if(h!==ii&&h!==Kn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:f};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Yo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Vh extends os{constructor(e,t=Gn,n=pi,s,r,a=Lt,o=Lt,l,c=ii){const h={width:e,height:e,depth:1},f=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Gh extends Yt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ii extends cn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],f=[];let u=0,d=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new St(c,3)),this.setAttribute("normal",new St(h,3)),this.setAttribute("uv",new St(f,2));function g(v,p,m,x,T,y,w,E,_,b,P){const R=y/_,I=w/b,N=y/2,L=w/2,z=E/2,G=_+1,Z=b+1;let O=0,J=0;const W=new F;for(let ee=0;ee<Z;ee++){const fe=ee*I-L;for(let Me=0;Me<G;Me++){const ke=Me*R-N;W[v]=ke*x,W[p]=fe*T,W[m]=z,c.push(W.x,W.y,W.z),W[v]=0,W[p]=0,W[m]=E>0?1:-1,h.push(W.x,W.y,W.z),f.push(Me/_),f.push(1-ee/b),O+=1}}for(let ee=0;ee<b;ee++)for(let fe=0;fe<_;fe++){const Me=u+fe+G*ee,ke=u+fe+G*(ee+1),q=u+(fe+1)+G*(ee+1),ue=u+(fe+1)+G*ee;l.push(Me,ke,ue),l.push(ke,q,ue),J+=6}o.addGroup(d,J,P),d+=J,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ii(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Fn extends cn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],f=[],u=[],d=[];let g=0;const v=[],p=n/2;let m=0;x(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new St(f,3)),this.setAttribute("normal",new St(u,3)),this.setAttribute("uv",new St(d,2));function x(){const y=new F,w=new F;let E=0;const _=(t-e)/n;for(let b=0;b<=r;b++){const P=[],R=b/r,I=R*(t-e)+e;for(let N=0;N<=s;N++){const L=N/s,z=L*l+o,G=Math.sin(z),Z=Math.cos(z);w.x=I*G,w.y=-R*n+p,w.z=I*Z,f.push(w.x,w.y,w.z),y.set(G,_,Z).normalize(),u.push(y.x,y.y,y.z),d.push(L,1-R),P.push(g++)}v.push(P)}for(let b=0;b<s;b++)for(let P=0;P<r;P++){const R=v[P][b],I=v[P+1][b],N=v[P+1][b+1],L=v[P][b+1];(e>0||P!==0)&&(h.push(R,I,L),E+=3),(t>0||P!==r-1)&&(h.push(I,N,L),E+=3)}c.addGroup(m,E,0),m+=E}function T(y){const w=g,E=new Be,_=new F;let b=0;const P=y===!0?e:t,R=y===!0?1:-1;for(let N=1;N<=s;N++)f.push(0,p*R,0),u.push(0,R,0),d.push(.5,.5),g++;const I=g;for(let N=0;N<=s;N++){const z=N/s*l+o,G=Math.cos(z),Z=Math.sin(z);_.x=P*Z,_.y=p*R,_.z=P*G,f.push(_.x,_.y,_.z),u.push(0,R,0),E.x=G*.5+.5,E.y=Z*.5*R+.5,d.push(E.x,E.y),g++}for(let N=0;N<s;N++){const L=w+N,z=I+N;y===!0?h.push(z,z+1,L):h.push(z+1,z,L),b+=3}c.addGroup(m,b,y===!0?1:2),m+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class jo extends cn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new St(r,3)),this.setAttribute("normal",new St(r.slice(),3)),this.setAttribute("uv",new St(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){const T=new F,y=new F,w=new F;for(let E=0;E<t.length;E+=3)d(t[E+0],T),d(t[E+1],y),d(t[E+2],w),l(T,y,w,x)}function l(x,T,y,w){const E=w+1,_=[];for(let b=0;b<=E;b++){_[b]=[];const P=x.clone().lerp(y,b/E),R=T.clone().lerp(y,b/E),I=E-b;for(let N=0;N<=I;N++)N===0&&b===E?_[b][N]=P:_[b][N]=P.clone().lerp(R,N/I)}for(let b=0;b<E;b++)for(let P=0;P<2*(E-b)-1;P++){const R=Math.floor(P/2);P%2===0?(u(_[b][R+1]),u(_[b+1][R]),u(_[b][R])):(u(_[b][R+1]),u(_[b+1][R+1]),u(_[b+1][R]))}}function c(x){const T=new F;for(let y=0;y<r.length;y+=3)T.x=r[y+0],T.y=r[y+1],T.z=r[y+2],T.normalize().multiplyScalar(x),r[y+0]=T.x,r[y+1]=T.y,r[y+2]=T.z}function h(){const x=new F;for(let T=0;T<r.length;T+=3){x.x=r[T+0],x.y=r[T+1],x.z=r[T+2];const y=p(x)/2/Math.PI+.5,w=m(x)/Math.PI+.5;a.push(y,1-w)}g(),f()}function f(){for(let x=0;x<a.length;x+=6){const T=a[x+0],y=a[x+2],w=a[x+4],E=Math.max(T,y,w),_=Math.min(T,y,w);E>.9&&_<.1&&(T<.2&&(a[x+0]+=1),y<.2&&(a[x+2]+=1),w<.2&&(a[x+4]+=1))}}function u(x){r.push(x.x,x.y,x.z)}function d(x,T){const y=x*3;T.x=e[y+0],T.y=e[y+1],T.z=e[y+2]}function g(){const x=new F,T=new F,y=new F,w=new F,E=new Be,_=new Be,b=new Be;for(let P=0,R=0;P<r.length;P+=9,R+=6){x.set(r[P+0],r[P+1],r[P+2]),T.set(r[P+3],r[P+4],r[P+5]),y.set(r[P+6],r[P+7],r[P+8]),E.set(a[R+0],a[R+1]),_.set(a[R+2],a[R+3]),b.set(a[R+4],a[R+5]),w.copy(x).add(T).add(y).divideScalar(3);const I=p(w);v(E,R+0,x,I),v(_,R+2,T,I),v(b,R+4,y,I)}}function v(x,T,y,w){w<0&&x.x===1&&(a[T]=x.x-1),y.x===0&&y.z===0&&(a[T]=w/2/Math.PI+.5)}function p(x){return Math.atan2(x.z,-x.x)}function m(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new jo(e.vertices,e.indices,e.radius,e.detail)}}class el extends jo{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new el(e.radius,e.detail)}}class ls extends cn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,f=e/o,u=t/l,d=[],g=[],v=[],p=[];for(let m=0;m<h;m++){const x=m*u-a;for(let T=0;T<c;T++){const y=T*f-r;g.push(y,-x,0),v.push(0,0,1),p.push(T/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){const T=x+c*m,y=x+c*(m+1),w=x+1+c*(m+1),E=x+1+c*m;d.push(T,y,E),d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(v,3)),this.setAttribute("uv",new St(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ls(e.width,e.height,e.widthSegments,e.heightSegments)}}class tl extends cn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let f=e;const u=(t-e)/s,d=new F,g=new Be;for(let v=0;v<=s;v++){for(let p=0;p<=n;p++){const m=r+p/n*a;d.x=f*Math.cos(m),d.y=f*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,h.push(g.x,g.y)}f+=u}for(let v=0;v<s;v++){const p=v*(n+1);for(let m=0;m<n;m++){const x=m+p,T=x,y=x+n+1,w=x+n+2,E=x+1;o.push(T,y,E),o.push(y,w,E)}}this.setIndex(o),this.setAttribute("position",new St(l,3)),this.setAttribute("normal",new St(c,3)),this.setAttribute("uv",new St(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tl(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class nl extends cn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],f=new F,u=new F,d=[],g=[],v=[],p=[];for(let m=0;m<=n;m++){const x=[],T=m/n,y=a+T*o,w=e*Math.cos(y),E=Math.sqrt(e*e-w*w);let _=0;m===0&&a===0?_=.5/t:m===n&&l===Math.PI&&(_=-.5/t);for(let b=0;b<=t;b++){const P=b/t,R=s+P*r;f.x=-E*Math.cos(R),f.y=w,f.z=E*Math.sin(R),g.push(f.x,f.y,f.z),u.copy(f).normalize(),v.push(u.x,u.y,u.z),p.push(P+_,1-T),x.push(c++)}h.push(x)}for(let m=0;m<n;m++)for(let x=0;x<t;x++){const T=h[m][x+1],y=h[m][x],w=h[m+1][x],E=h[m+1][x+1];(m!==0||a>0)&&d.push(T,y,E),(m!==n-1||l<Math.PI)&&d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new St(g,3)),this.setAttribute("normal",new St(v,3)),this.setAttribute("uv",new St(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nl(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function cs(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(hc(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(hc(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function en(i){const e={};for(let t=0;t<i.length;t++){const n=cs(i[t]);for(const s in n)e[s]=n[s]}return e}function hc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function _d(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Xh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}const vd={clone:cs,merge:en};var xd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Md=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ln extends Fs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xd,this.fragmentShader=Md,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=cs(e.uniforms),this.uniformsGroups=_d(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new We().setHex(s.value);break;case"v2":this.uniforms[n].value=new Be().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Mt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Oe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ft().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Sd extends Ln{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Wh extends Fs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new We(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new We(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Eo,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=zo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class bd extends Fs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class yd extends Fs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Zh extends gn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new We(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Ed extends Zh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new We(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Ca=new ft,uc=new F,fc=new F;class Td{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.mapType=fn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Is,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;uc.setFromMatrixPosition(e.matrixWorld),t.position.copy(uc),fc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Ca.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ca,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ds||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ca)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const hr=new F,ur=new Oi,Un=new F;class $h extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(hr,ur,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hr,ur,Un.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(hr,ur,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hr,ur,Un.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const hi=new F,dc=new Be,pc=new Be;class An extends $h{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=To*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ra*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return To*2*Math.atan(Math.tan(ra*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,dc,pc),t.subVectors(pc,dc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ra*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class qh extends $h{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class wd extends Td{constructor(){super(new qh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ad extends Zh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.target=new gn,this.shadow=new wd}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Qi=-90,Ki=1;class il extends gn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new An(Qi,Ki,e,t);s.layers=this.layers,this.add(s);const r=new An(Qi,Ki,e,t);r.layers=this.layers,this.add(r);const a=new An(Qi,Ki,e,t);a.layers=this.layers,this.add(a);const o=new An(Qi,Ki,e,t);o.layers=this.layers,this.add(o);const l=new An(Qi,Ki,e,t);l.layers=this.layers,this.add(l);const c=new An(Qi,Ki,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ds)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(f,u,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Rd extends An{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function mc(i,e,t,n){const s=Cd(n);switch(t){case Ah:return i*e;case Wo:return i*e/s.components*s.byteLength;case Zo:return i*e/s.components*s.byteLength;case Di:return i*e*2/s.components*s.byteLength;case $o:return i*e*2/s.components*s.byteLength;case Rh:return i*e*3/s.components*s.byteLength;case Bn:return i*e*4/s.components*s.byteLength;case qo:return i*e*4/s.components*s.byteLength;case wr:case Ar:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Rr:case Cr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:case Qa:return Math.max(i,16)*Math.max(e,8)/4;case $a:case Ya:return Math.max(i,8)*Math.max(e,8)/2;case Ka:case Ja:case eo:case to:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ja:case Ur:case no:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case io:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case so:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ro:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case oo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case lo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case co:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ho:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case uo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case fo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case po:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case mo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case go:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case _o:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case vo:case xo:case Mo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case So:case bo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Nr:case yo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Cd(i){switch(i){case fn:case yh:return{byteLength:1,components:1};case Ps:case Eh:case Xn:return{byteLength:2,components:1};case Go:case Xo:return{byteLength:2,components:4};case Gn:case Vo:case dn:return{byteLength:4,components:1};case Th:case wh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ko}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ko);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Yh(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Ld(i){const e=new WeakMap;function t(l,c){const h=l.array,f=l.usage,u=h.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,h,f),l.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=i.HALF_FLOAT;else if(h instanceof Uint16Array)g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){const f=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let d=0;for(let g=1;g<u.length;g++){const v=u[d],p=u[g];p.start<=v.start+v.count+1?v.count=Math.max(v.count,p.start+p.count-v.start):(++d,u[d]=p)}u.length=d+1;for(let g=0,v=u.length;g<v;g++){const p=u[g];i.bufferSubData(h,p.start*f.BYTES_PER_ELEMENT,f,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const f=e.get(l);(!f||f.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Pd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Dd=`#ifdef USE_ALPHAHASH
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
#endif`,Id=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ud=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Fd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Od=`#ifdef USE_AOMAP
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
#endif`,Hd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bd=`#ifdef USE_BATCHING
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
#endif`,kd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Gd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Xd=`#ifdef USE_IRIDESCENCE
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
#endif`,Wd=`#ifdef USE_BUMPMAP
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
#endif`,Zd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,$d=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Qd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Kd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Jd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,jd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ep=`#define PI 3.141592653589793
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
} // validated`,tp=`vec3 transformedNormal = objectNormal;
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
#endif`,np=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ip=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,rp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ap="gl_FragColor = linearToOutputTexel( gl_FragColor );",op=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,lp=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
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
#endif`,up=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fp=`#ifdef USE_ENVMAP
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
#endif`,dp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,pp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,mp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_p=`#ifdef USE_GRADIENTMAP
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
}`,vp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Mp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Sp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,bp=`#ifdef USE_ANISOTROPY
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
#endif`,yp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Tp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ap=`PhysicalMaterial material;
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
#endif`,Rp=`uniform sampler2D dfgLUT;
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
}`,Cp=`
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
#endif`,Lp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Pp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Up=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Np=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Op=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,kp=`#if defined( USE_POINTS_UV )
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
#endif`,zp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Gp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Xp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Wp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zp=`#ifdef USE_MORPHTARGETS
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
#endif`,$p=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Yp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Qp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,jp=`#ifdef USE_NORMALMAP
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
#endif`,e0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,t0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,n0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,i0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,s0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,r0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,a0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,o0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,l0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,c0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,h0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,u0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,f0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,d0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,p0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,m0=`float getShadowMask() {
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
}`,g0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_0=`#ifdef USE_SKINNING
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
#endif`,v0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,x0=`#ifdef USE_SKINNING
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
#endif`,M0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,S0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,y0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,E0=`#ifdef USE_TRANSMISSION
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
#endif`,T0=`#ifdef USE_TRANSMISSION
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
#endif`,w0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,A0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,R0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,C0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const L0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,P0=`uniform sampler2D t2D;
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
}`,D0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,I0=`uniform float backgroundBlurriness;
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
}`,U0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,N0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,F0=`#include <common>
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
}`,O0=`#if DEPTH_PACKING == 3200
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
}`,H0=`#define DISTANCE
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
}`,B0=`#define DISTANCE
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
}`,k0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,z0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V0=`uniform float scale;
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
}`,G0=`uniform vec3 diffuse;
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
}`,X0=`#include <common>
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
}`,W0=`uniform vec3 diffuse;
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
}`,Z0=`#define LAMBERT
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
}`,$0=`#define LAMBERT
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
}`,q0=`#define MATCAP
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
}`,Y0=`#define MATCAP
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
}`,Q0=`#define NORMAL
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
}`,K0=`#define NORMAL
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
}`,J0=`#define PHONG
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
}`,j0=`#define PHONG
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
}`,em=`#define STANDARD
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
}`,tm=`#define STANDARD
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
}`,nm=`#define TOON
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
}`,im=`#define TOON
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
}`,sm=`uniform float size;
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
}`,rm=`uniform vec3 diffuse;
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
}`,am=`#include <common>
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
}`,om=`uniform vec3 color;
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
}`,lm=`uniform float rotation;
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
}`,cm=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:Pd,alphahash_pars_fragment:Dd,alphamap_fragment:Id,alphamap_pars_fragment:Ud,alphatest_fragment:Nd,alphatest_pars_fragment:Fd,aomap_fragment:Od,aomap_pars_fragment:Hd,batching_pars_vertex:Bd,batching_vertex:kd,begin_vertex:zd,beginnormal_vertex:Vd,bsdfs:Gd,iridescence_fragment:Xd,bumpmap_pars_fragment:Wd,clipping_planes_fragment:Zd,clipping_planes_pars_fragment:$d,clipping_planes_pars_vertex:qd,clipping_planes_vertex:Yd,color_fragment:Qd,color_pars_fragment:Kd,color_pars_vertex:Jd,color_vertex:jd,common:ep,defaultnormal_vertex:tp,displacementmap_pars_vertex:np,displacementmap_vertex:ip,emissivemap_fragment:sp,emissivemap_pars_fragment:rp,colorspace_fragment:ap,colorspace_pars_fragment:op,envmap_fragment:lp,envmap_common_pars_fragment:cp,envmap_pars_fragment:hp,envmap_pars_vertex:up,envmap_physical_pars_fragment:bp,envmap_vertex:fp,fog_vertex:dp,fog_pars_vertex:pp,fog_fragment:mp,fog_pars_fragment:gp,gradientmap_pars_fragment:_p,lightmap_pars_fragment:vp,lights_lambert_fragment:xp,lights_lambert_pars_fragment:Mp,lights_pars_begin:Sp,lights_toon_fragment:yp,lights_toon_pars_fragment:Ep,lights_phong_fragment:Tp,lights_phong_pars_fragment:wp,lights_physical_fragment:Ap,lights_physical_pars_fragment:Rp,lights_fragment_begin:Cp,lights_fragment_maps:Lp,lights_fragment_end:Pp,lightprobes_pars_fragment:Dp,logdepthbuf_fragment:Ip,logdepthbuf_pars_fragment:Up,logdepthbuf_pars_vertex:Np,logdepthbuf_vertex:Fp,map_fragment:Op,map_pars_fragment:Hp,map_particle_fragment:Bp,map_particle_pars_fragment:kp,metalnessmap_fragment:zp,metalnessmap_pars_fragment:Vp,morphinstance_vertex:Gp,morphcolor_vertex:Xp,morphnormal_vertex:Wp,morphtarget_pars_vertex:Zp,morphtarget_vertex:$p,normal_fragment_begin:qp,normal_fragment_maps:Yp,normal_pars_fragment:Qp,normal_pars_vertex:Kp,normal_vertex:Jp,normalmap_pars_fragment:jp,clearcoat_normal_fragment_begin:e0,clearcoat_normal_fragment_maps:t0,clearcoat_pars_fragment:n0,iridescence_pars_fragment:i0,opaque_fragment:s0,packing:r0,premultiplied_alpha_fragment:a0,project_vertex:o0,dithering_fragment:l0,dithering_pars_fragment:c0,roughnessmap_fragment:h0,roughnessmap_pars_fragment:u0,shadowmap_pars_fragment:f0,shadowmap_pars_vertex:d0,shadowmap_vertex:p0,shadowmask_pars_fragment:m0,skinbase_vertex:g0,skinning_pars_vertex:_0,skinning_vertex:v0,skinnormal_vertex:x0,specularmap_fragment:M0,specularmap_pars_fragment:S0,tonemapping_fragment:b0,tonemapping_pars_fragment:y0,transmission_fragment:E0,transmission_pars_fragment:T0,uv_pars_fragment:w0,uv_pars_vertex:A0,uv_vertex:R0,worldpos_vertex:C0,background_vert:L0,background_frag:P0,backgroundCube_vert:D0,backgroundCube_frag:I0,cube_vert:U0,cube_frag:N0,depth_vert:F0,depth_frag:O0,distance_vert:H0,distance_frag:B0,equirect_vert:k0,equirect_frag:z0,linedashed_vert:V0,linedashed_frag:G0,meshbasic_vert:X0,meshbasic_frag:W0,meshlambert_vert:Z0,meshlambert_frag:$0,meshmatcap_vert:q0,meshmatcap_frag:Y0,meshnormal_vert:Q0,meshnormal_frag:K0,meshphong_vert:J0,meshphong_frag:j0,meshphysical_vert:em,meshphysical_frag:tm,meshtoon_vert:nm,meshtoon_frag:im,points_vert:sm,points_frag:rm,shadow_vert:am,shadow_frag:om,sprite_vert:lm,sprite_frag:cm};class sl extends zn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new zh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ii(5,5,5),r=new Ln({name:"CubemapFromEquirect",uniforms:cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:es});r.uniforms.tEquirect.value=t;const a=new pn(s,r),o=t.minFilter;return t.minFilter===rs&&(t.minFilter=qt),new il(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Qh{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new il(1,10,null),this._boxMesh=new pn(new Ii(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===pi||e.mapping===Pi?(this._cubemapMaterial===null&&(this._cubemapMaterial=_c(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=gc(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_c(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gc(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function kr(i,e,t){return new sl(i,{minFilter:rs,generateMipmaps:e,type:Xn,colorSpace:tn,depthBuffer:t})}function hs(i,e,t){return new Ln({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:sn,blending:es,depthTest:!1,depthWrite:!1})}function gc(i){return hs(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function _c(i){return hs(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const hm=256,vc=256,um=512;class fm{constructor(e){this._cubeMapGenerator=new Qh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(wo(6/r),16),hm),o=Math.min(2*a,vc),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=kr(a,!1,!1),n.texture.minFilter=qt);const f=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=dm());const u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===pi||e.mapping===Pi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(wo(s),vc),um);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=kr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function dm(){return hs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const _e={common:{diffuse:{value:new We(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new We(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new We(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new We(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},On={basic:{uniforms:en([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:en([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new We(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:en([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new We(0)},specular:{value:new We(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:en([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new We(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:en([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new We(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:en([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:en([_e.points,_e.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:en([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:en([_e.common,_e.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:en([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:en([_e.sprite,_e.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:en([_e.common,_e.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:en([_e.lights,_e.fog,{color:{value:new We(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};On.physical={uniforms:en([On.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new We(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new We(0)},specularColor:{value:new We(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const fr={r:0,b:0,g:0},pm=new ft,Kh=new Oe;Kh.set(-1,0,0,0,1,0,0,0,1);function mm(i,e,t,n,s,r){const a=new We(0);let o=s===!0?0:1,l,c,h=null,f=0,u=null,d=new WeakMap,g=null;function v(w){let E=w.isScene===!0?w.background:null;if(E&&E.isTexture){const _=E.mapping;(_===pi||_===Pi||_===Er||_===Tr)&&w.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=p(w):E=e.get(E)}return E}function p(w){const E=w.background;let _=d.get(w);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},d.set(w,_));const b=w.backgroundBlurriness;if(_.texture!==E||_.version!==E.pmremVersion||_.blurriness!==b){const P=E.image;if(!(P&&(E.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;g===null&&(g=new fm(i)),_.renderTarget=g.fromTexture(E,b,_.renderTarget),_.texture!==E&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),E.addEventListener("dispose",_.onTextureDispose),_.texture=E),_.version=E.pmremVersion,_.blurriness=b}return _.renderTarget.texture}function m(w){let E=!1;const _=v(w);_===null?T(a,o):_&&_.isColor&&(T(_,1),E=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(w,E){const _=v(E);_&&_.isCubeTexture?(c===void 0&&(c=new pn(new Ii(1,1,1),new Ln({name:"BackgroundCubeMaterial",uniforms:cs(On.backgroundCube.uniforms),vertexShader:On.backgroundCube.vertexShader,fragmentShader:On.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,P,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(pm.makeRotationFromEuler(E.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Kh),c.material.toneMapped=Je.getTransfer(_.colorSpace)!==ct,(h!==_||f!==_.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new pn(new ls(2,2),new Ln({name:"BackgroundMaterial",uniforms:cs(On.background.uniforms),vertexShader:On.background.vertexShader,fragmentShader:On.background.fragmentShader,side:Li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Je.getTransfer(_.colorSpace)!==ct,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function T(w,E){w.getRGB(fr,Xh(i)),t.buffers.color.setClear(fr.r,fr.g,fr.b,E,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(w,E=1){a.set(w),o=E,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,T(a,o)},render:m,addToRenderList:x,dispose:y}}function gm(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function o(I,N,L,z,G){let Z=!1;const O=f(I,z,L,N);r!==O&&(r=O,c(r.object)),Z=d(I,z,L,G),Z&&g(I,z,L,G),G!==null&&e.update(G,i.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,y(I,N,L,z),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return i.createVertexArray()}function c(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function f(I,N,L,z){const G=z.wireframe===!0;let Z=n[N.id];Z===void 0&&(Z={},n[N.id]=Z);const O=I.isInstancedMesh===!0?I.id:0;let J=Z[O];J===void 0&&(J={},Z[O]=J);let W=J[L.id];W===void 0&&(W={},J[L.id]=W);let ee=W[G];return ee===void 0&&(ee=u(l()),W[G]=ee),ee}function u(I){const N=[],L=[],z=[];for(let G=0;G<t;G++)N[G]=0,L[G]=0,z[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:L,attributeDivisors:z,object:I,attributes:{},index:null}}function d(I,N,L,z){const G=r.attributes,Z=N.attributes;let O=0;const J=L.getAttributes();for(const W in J)if(J[W].location>=0){const fe=G[W];let Me=Z[W];if(Me===void 0&&(W==="instanceMatrix"&&I.instanceMatrix&&(Me=I.instanceMatrix),W==="instanceColor"&&I.instanceColor&&(Me=I.instanceColor)),fe===void 0||fe.attribute!==Me||Me&&fe.data!==Me.data)return!0;O++}return r.attributesNum!==O||r.index!==z}function g(I,N,L,z){const G={},Z=N.attributes;let O=0;const J=L.getAttributes();for(const W in J)if(J[W].location>=0){let fe=Z[W];fe===void 0&&(W==="instanceMatrix"&&I.instanceMatrix&&(fe=I.instanceMatrix),W==="instanceColor"&&I.instanceColor&&(fe=I.instanceColor));const Me={};Me.attribute=fe,fe&&fe.data&&(Me.data=fe.data),G[W]=Me,O++}r.attributes=G,r.attributesNum=O,r.index=z}function v(){const I=r.newAttributes;for(let N=0,L=I.length;N<L;N++)I[N]=0}function p(I){m(I,0)}function m(I,N){const L=r.newAttributes,z=r.enabledAttributes,G=r.attributeDivisors;L[I]=1,z[I]===0&&(i.enableVertexAttribArray(I),z[I]=1),G[I]!==N&&(i.vertexAttribDivisor(I,N),G[I]=N)}function x(){const I=r.newAttributes,N=r.enabledAttributes;for(let L=0,z=N.length;L<z;L++)N[L]!==I[L]&&(i.disableVertexAttribArray(L),N[L]=0)}function T(I,N,L,z,G,Z,O){O===!0?i.vertexAttribIPointer(I,N,L,G,Z):i.vertexAttribPointer(I,N,L,z,G,Z)}function y(I,N,L,z){v();const G=z.attributes,Z=L.getAttributes(),O=N.defaultAttributeValues;for(const J in Z){const W=Z[J];if(W.location>=0){let ee=G[J];if(ee===void 0&&(J==="instanceMatrix"&&I.instanceMatrix&&(ee=I.instanceMatrix),J==="instanceColor"&&I.instanceColor&&(ee=I.instanceColor)),ee!==void 0){const fe=ee.normalized,Me=ee.itemSize,ke=e.get(ee);if(ke===void 0)continue;const q=ke.buffer,ue=ke.type,Se=ke.bytesPerElement,Ae=ue===i.INT||ue===i.UNSIGNED_INT||ee.gpuType===Vo;if(ee.isInterleavedBufferAttribute){const pe=ee.data,Le=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,yt=ee.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let Re=0;Re<W.locationSize;Re++)m(W.location+Re,pe.meshPerAttribute);I.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let Re=0;Re<W.locationSize;Re++)p(W.location+Re);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Re=0;Re<W.locationSize;Re++)T(W.location+Re,Me/W.locationSize,ue,fe,Le*Se,(yt+Me/W.locationSize*Re)*Se,Ae)}else{if(ee.isInstancedBufferAttribute){for(let pe=0;pe<W.locationSize;pe++)m(W.location+pe,ee.meshPerAttribute);I.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let pe=0;pe<W.locationSize;pe++)p(W.location+pe);i.bindBuffer(i.ARRAY_BUFFER,q);for(let pe=0;pe<W.locationSize;pe++)T(W.location+pe,Me/W.locationSize,ue,fe,Me*Se,Me/W.locationSize*pe*Se,Ae)}}else if(O!==void 0){const fe=O[J];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(W.location,fe);break;case 3:i.vertexAttrib3fv(W.location,fe);break;case 4:i.vertexAttrib4fv(W.location,fe);break;default:i.vertexAttrib1fv(W.location,fe)}}}}x()}function w(){P();for(const I in n){const N=n[I];for(const L in N){const z=N[L];for(const G in z){const Z=z[G];for(const O in Z)h(Z[O].object),delete Z[O];delete z[G]}}delete n[I]}}function E(I){if(n[I.id]===void 0)return;const N=n[I.id];for(const L in N){const z=N[L];for(const G in z){const Z=z[G];for(const O in Z)h(Z[O].object),delete Z[O];delete z[G]}}delete n[I.id]}function _(I){for(const N in n){const L=n[N];for(const z in L){const G=L[z];if(G[I.id]===void 0)continue;const Z=G[I.id];for(const O in Z)h(Z[O].object),delete Z[O];delete G[I.id]}}}function b(I){for(const N in n){const L=n[N],z=I.isInstancedMesh===!0?I.id:0,G=L[z];if(G!==void 0){for(const Z in G){const O=G[Z];for(const J in O)h(O[J].object),delete O[J];delete G[Z]}delete L[z],Object.keys(L).length===0&&delete n[N]}}}function P(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:R,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:v,enableAttribute:p,disableUnusedAttributes:x}}function _m(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function vm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Bn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const b=_===Xn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==fn&&_!==dn&&!b&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:x,maxVaryings:T,maxFragmentUniforms:y,maxSamples:w,samples:E}}function xm(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new ui,o=new Oe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,d){const g=f.clippingPlanes,v=f.clipIntersection,p=f.clipShadows,m=i.get(f);if(!s||g===null||g.length===0||r&&!p)r?h(null):c();else{const x=r?0:n,T=x*4;let y=m.clippingState||null;l.value=y,y=h(g,u,T,d);for(let w=0;w!==T;++w)y[w]=t[w];m.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,u,d,g){const v=f!==null?f.length:0;let p=null;if(v!==0){if(p=l.value,g!==!0||p===null){const m=d+v*4,x=u.matrixWorldInverse;o.getNormalMatrix(x),(p===null||p.length<m)&&(p=new Float32Array(m));for(let T=0,y=d;T!==v;++T,y+=4)a.copy(f[T]).applyMatrix4(x,o),a.normal.toArray(p,y),p[y+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}const xc=256,Mm=3,Sm=20,Jh=256,jh=16,bm=3,ym=new F,Em=new We;class zr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Qh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=ym}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(Em));const p=new il(n,s,h);return p.position.copy(o),p.update(l,e),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=g,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(xc,wo(e))}_fromTexture(e,t){e.mapping===pi||e.mapping===Pi?this._setSize(e.image.length===0?xc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=kr(e,!1,!1),n=Math.log2(e)-Mm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=kr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Tm(),this._integrationMaterial=wm());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/jh);for(let a=0;a<=n;a++){const o=zr.lodToRoughness(a,n);if(a>n-bm)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Jh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Am());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function Tm(){return hs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Jh}u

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
	`)}function wm(){return hs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:jh}},`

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
	`)}function Am(){return hs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Sm}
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
	`)}function Rm(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){const d=u.mapping;if(d===Er||d===Tr)if(e.has(u)){const g=e.get(u).texture;return o(g,u.mapping)}else{const g=u.image;if(g&&g.height>0){const v=new sl(g.height);return v.fromEquirectangularTexture(i,u),e.set(u,v),u.addEventListener("dispose",c),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const d=u.mapping,g=d===Er||d===Tr,v=d===pi||d===Pi;if(g||v){let p=t.get(u);const m=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new zr(i)),p=g?n.fromEquirectangular(u,p):n.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),p.texture;if(p!==void 0)return p.texture;{const x=u.image;return g&&x&&x.height>0||v&&x&&l(x)?(n===null&&(n=new zr(i)),p=g?n.fromEquirectangular(u):n.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function o(u,d){return d===Er?u.mapping=pi:d===Tr&&(u.mapping=Pi),u}function l(u){let d=0;const g=6;for(let v=0;v<g;v++)u[v]!==void 0&&d++;return d===g}function c(u){const d=u.target;d.removeEventListener("dispose",c);const g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function h(u){const d=u.target;d.removeEventListener("dispose",h);const g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function Cm(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&jn("WebGLRenderer: "+n+" extension not supported."),s}}}function Lm(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const p in g.attributes)e.remove(g.attributes[p]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const v=r.get(g);v&&(e.remove(v),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(g){const v=g.attributes;for(const p in v)e.update(v[p],i.ARRAY_BUFFER)}function f(g){const v=g.index,p=g.attributes.position;let m=0;if(p===void 0)return;const x=v!==null?v.count:p.count-1,T=p.count>=65535?Bh:Ko,y=new T(Math.ceil(x/3)*6,1),w=y.array;if(v!==null){const _=v.array;m=v.version;for(let b=0,P=0;b<x;b+=3){const R=_[b+0],I=_[b+1],N=_[b+2];w[P++]=R,w[P++]=I,w[P++]=I,w[P++]=N,w[P++]=N,w[P++]=R}}else{m=p.version;for(let _=0,b=0;_<x;_+=3){const P=_+0,R=_+1,I=_+2;w[b++]=P,w[b++]=R,w[b++]=R,w[b++]=I,w[b++]=I,w[b++]=P}}y.version=m;const E=r.get(g);E&&e.remove(E),r.set(g,y)}function u(g){const v=r.get(g);if(v){const p=g.index;p!==null&&v.version<p.version&&f(g)}else f(g);return r.get(g)}function d(){for(const g in s){const v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function Pm(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*a),t.update(u,n,1)}function c(f,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,f*a,d),t.update(u,n,d))}function h(f,u,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let v=0;for(let p=0;p<d;p++)v+=u[p];t.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Dm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:at("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Im(i,e,t){const n=new WeakMap,s=new Mt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==f){let R=function(){b.dispose(),n.delete(o),o.removeEventListener("dispose",R)};var d=R;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let y=0;g===!0&&(y=1),v===!0&&(y=2),p===!0&&(y=3);let w=o.attributes.position.count*y,E=1;w>e.maxTextureSize&&(E=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);const _=new Float32Array(w*E*4*f),b=new Fh(_,w,E,f);b.type=dn,b.needsUpdate=!0;const P=y*4;for(let I=0;I<f;I++){const N=m[I],L=x[I],z=T[I],G=w*E*4*I;for(let Z=0;Z<N.count;Z++){const O=Z*P;g===!0&&(s.fromBufferAttribute(N,Z),_[G+O+0]=s.x,_[G+O+1]=s.y,_[G+O+2]=s.z,_[G+O+3]=0),v===!0&&(s.fromBufferAttribute(L,Z),_[G+O+4]=s.x,_[G+O+5]=s.y,_[G+O+6]=s.z,_[G+O+7]=0),p===!0&&(s.fromBufferAttribute(z,Z),_[G+O+8]=s.x,_[G+O+9]=s.y,_[G+O+10]=s.z,_[G+O+11]=z.itemSize===4?s.w:1)}}u={count:f,texture:b,size:new Be(w,E)},n.set(o,u),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Um(i,e,t,n,s){let r=new WeakMap;function a(c){const h=s.render.frame,f=c.geometry,u=e.get(c,f);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const Nm={[mh]:"LINEAR_TONE_MAPPING",[gh]:"REINHARD_TONE_MAPPING",[_h]:"CINEON_TONE_MAPPING",[vh]:"ACES_FILMIC_TONE_MAPPING",[Mh]:"AGX_TONE_MAPPING",[Sh]:"NEUTRAL_TONE_MAPPING",[xh]:"CUSTOM_TONE_MAPPING"};function Fm(i,e,t,n,s,r){const a=new zn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new cn;h.setAttribute("position",new St([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new St([0,2,0,0,2,0],2));const f=new Sd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new pn(h,f),d=new qh(-1,1,1,-1,0,1);let g=null,v=null,p=!1,m,x=null,T=[],y=!1,w=performance.now();this.setSize=function(E,_){a.setSize(E,_),o!==null&&o.setSize(E,_),l!==null&&l.setSize(E,_);for(let b=0;b<T.length;b++){const P=T[b];P.setSize&&P.setSize(E,_)}},this.setEffects=function(E){T=E,y=T.length>0&&T[0].isRenderPass===!0;const _=a.width,b=a.height;T.length>0&&o===null&&(o=new zn(_,b,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new zn(_,b,{type:Xn,depthBuffer:!1,stencilBuffer:!1}));const P=s===!0&&T.some(R=>R.needsDepthTexture===!0);P!==(a.depthTexture!==null)&&(P===!0&&c===null&&(c=new os(_,b),r===!0&&(c.format=Kn,c.type=as)),a.dispose(),a.depthTexture=P?c:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P);for(let R=0;R<T.length;R++){const I=T[R];I.setSize&&I.setSize(_,b),P&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(c)}},this.begin=function(E,_){if(p||E.toneMapping===ti&&T.length===0)return!1;if(x=_,_!==null){const b=_.width,P=_.height;(a.width!==b||a.height!==P)&&this.setSize(b,P)}return y===!1&&E.setRenderTarget(a),m=E.toneMapping,E.toneMapping=ti,!0},this.hasRenderPass=function(){return y},this.end=function(E){E.toneMapping=m,p=!0;const _=performance.now(),b=(_-w)/1e3;w=_;let P=a,R=o;for(let I=0;I<T.length;I++){const N=T[I];N.enabled!==!1&&(N.render(E,R,P,b),N.needsSwap!==!1&&(P=R,R=R===o?l:o))}if(g!==E.outputColorSpace||v!==E.toneMapping){g=E.outputColorSpace,v=E.toneMapping,f.defines={},Je.getTransfer(g)===ct&&(f.defines.SRGB_TRANSFER="");const I=Nm[v];I&&(f.defines[I]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=P.texture,E.setRenderTarget(x),E.render(u,d),x=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}const eu=new Yt,tu=new os(1,1),nu=new Vh(1),iu=new Fh,su=new Yf,ru=new zh,Mc=[],Sc=[],bc=new Float32Array(16),yc=new Float32Array(9),Ec=new Float32Array(4);function us(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Mc[s];if(r===void 0&&(r=new Float32Array(s),Mc[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ot(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ht(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function $r(i,e){let t=Sc[e];t===void 0&&(t=new Int32Array(e),Sc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Om(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Hm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2fv(this.addr,e),Ht(t,e)}}function Bm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ot(t,e))return;i.uniform3fv(this.addr,e),Ht(t,e)}}function km(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4fv(this.addr,e),Ht(t,e)}}function zm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;Ec.set(n),i.uniformMatrix2fv(this.addr,!1,Ec),Ht(t,n)}}function Vm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;yc.set(n),i.uniformMatrix3fv(this.addr,!1,yc),Ht(t,n)}}function Gm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;bc.set(n),i.uniformMatrix4fv(this.addr,!1,bc),Ht(t,n)}}function Xm(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Wm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2iv(this.addr,e),Ht(t,e)}}function Zm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3iv(this.addr,e),Ht(t,e)}}function $m(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4iv(this.addr,e),Ht(t,e)}}function qm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Ym(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2uiv(this.addr,e),Ht(t,e)}}function Qm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3uiv(this.addr,e),Ht(t,e)}}function Km(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4uiv(this.addr,e),Ht(t,e)}}function qr(i){return i.version===0&&(i.compareFunction=Ph,i.needsUpdate=!0),i}function Jm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=qr(tu):r=eu,t.setTexture2D(e||r,s)}function jm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||su,s)}function e1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=qr(nu):r=ru,t.setTextureCube(e||r,s)}function t1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||iu,s)}function n1(i){switch(i){case 5126:return Om;case 35664:return Hm;case 35665:return Bm;case 35666:return km;case 35674:return zm;case 35675:return Vm;case 35676:return Gm;case 5124:case 35670:return Xm;case 35667:case 35671:return Wm;case 35668:case 35672:return Zm;case 35669:case 35673:return $m;case 5125:return qm;case 36294:return Ym;case 36295:return Qm;case 36296:return Km;case 35678:case 36198:case 36298:case 36306:case 35682:return Jm;case 35679:case 36299:case 36307:return jm;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}function i1(i,e){i.uniform1fv(this.addr,e)}function s1(i,e){const t=us(e,this.size,2);i.uniform2fv(this.addr,t)}function r1(i,e){const t=us(e,this.size,3);i.uniform3fv(this.addr,t)}function a1(i,e){const t=us(e,this.size,4);i.uniform4fv(this.addr,t)}function o1(i,e){const t=us(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function l1(i,e){const t=us(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function c1(i,e){const t=us(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function h1(i,e){i.uniform1iv(this.addr,e)}function u1(i,e){i.uniform2iv(this.addr,e)}function f1(i,e){i.uniform3iv(this.addr,e)}function d1(i,e){i.uniform4iv(this.addr,e)}function p1(i,e){i.uniform1uiv(this.addr,e)}function m1(i,e){i.uniform2uiv(this.addr,e)}function g1(i,e){i.uniform3uiv(this.addr,e)}function _1(i,e){i.uniform4uiv(this.addr,e)}function v1(i,e,t){const n=this.cache,s=e.length,r=$r(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=qr(tu):a=eu;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function x1(i,e,t){const n=this.cache,s=e.length,r=$r(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||su,r[a])}function M1(i,e,t){const n=this.cache,s=e.length,r=$r(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=qr(nu):a=ru;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function S1(i,e,t){const n=this.cache,s=e.length,r=$r(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||iu,r[a])}function b1(i){switch(i){case 5126:return i1;case 35664:return s1;case 35665:return r1;case 35666:return a1;case 35674:return o1;case 35675:return l1;case 35676:return c1;case 5124:case 35670:return h1;case 35667:case 35671:return u1;case 35668:case 35672:return f1;case 35669:case 35673:return d1;case 5125:return p1;case 36294:return m1;case 36295:return g1;case 36296:return _1;case 35678:case 36198:case 36298:case 36306:case 35682:return v1;case 35679:case 36299:case 36307:return x1;case 35680:case 36300:case 36308:case 36293:return M1;case 36289:case 36303:case 36311:case 36292:return S1}}class y1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=n1(t.type)}}class E1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=b1(t.type)}}class T1{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const La=/(\w+)(\])?(\[|\.)?/g;function Tc(i,e){i.seq.push(e),i.map[e.id]=e}function w1(i,e,t){const n=i.name,s=n.length;for(La.lastIndex=0;;){const r=La.exec(n),a=La.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Tc(t,c===void 0?new y1(o,i,e):new E1(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new T1(o),Tc(t,f)),t=f}}}class Lr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);w1(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function wc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const A1=37297;let R1=0;function C1(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Ac=new Oe;function L1(i){Je._getMatrix(Ac,Je.workingColorSpace,i);const e=`mat3( ${Ac.elements.map(t=>t.toFixed(4))} )`;switch(Je.getTransfer(i)){case Fr:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Rc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+C1(i.getShaderSource(e),o)}else return r}function P1(i,e){const t=L1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const D1={[mh]:"Linear",[gh]:"Reinhard",[_h]:"Cineon",[vh]:"ACESFilmic",[Mh]:"AgX",[Sh]:"Neutral",[xh]:"Custom"};function I1(i,e){const t=D1[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const dr=new F;function U1(){Je.getLuminanceCoefficients(dr);const i=dr.x.toFixed(4),e=dr.y.toFixed(4),t=dr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function N1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ys).join(`
`)}function F1(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function O1(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ys(i){return i!==""}function Cc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Lc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const H1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Co(i){return i.replace(H1,B1)}function B1(i,e){const t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Co(t)}const k1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pc(i){return i.replace(k1,z1)}function z1(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Dc(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const V1={[yr]:"SHADOWMAP_TYPE_PCF",[bs]:"SHADOWMAP_TYPE_VSM"};function G1(i){return V1[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const X1={[Pi]:"ENVMAP_MODE_REFRACTION"};function W1(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":X1[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Z1={[zo]:"ENVMAP_BLENDING_MULTIPLY",[Rf]:"ENVMAP_BLENDING_MIX",[Cf]:"ENVMAP_BLENDING_ADD"};function $1(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Z1[i.combine]||"ENVMAP_BLENDING_NONE"}function q1(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=G1(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=W1(t),f=$1(t),u=N1(t),d=F1(r),g=s.createProgram();let v,p,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ys).join(`
`),v.length>0&&(v+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ys).join(`
`),p.length>0&&(p+=`
`)):(v=[Dc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ys).join(`
`),p=[Dc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ti?"#define TONE_MAPPING":"",t.toneMapping!==ti?Xe.tonemapping_pars_fragment:"",t.toneMapping!==ti?I1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,P1("linearToOutputTexel",t.outputColorSpace),U1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ys).join(`
`)),a=Co(a),a=Cc(a,t),a=Lc(a,t),o=Co(o),o=Cc(o,t),o=Lc(o,t),a=Pc(a),o=Pc(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,p=["#define varying in",t.glslVersion===zl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===zl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=m+v+a,T=m+p+o,y=wc(s,s.VERTEX_SHADER,x),w=wc(s,s.FRAGMENT_SHADER,T);s.attachShader(g,y),s.attachShader(g,w),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function E(R){if(i.debug.checkShaderErrors){const I=s.getProgramInfoLog(g)||"",N=s.getShaderInfoLog(y)||"",L=s.getShaderInfoLog(w)||"",z=I.trim(),G=N.trim(),Z=L.trim();let O=!0,J=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,y,w);else{const W=Rc(s,y,"vertex"),ee=Rc(s,w,"fragment");at("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+z+`
`+W+`
`+ee)}else z!==""?He("WebGLProgram: Program Info Log:",z):(G===""||Z==="")&&(J=!1);J&&(R.diagnostics={runnable:O,programLog:z,vertexShader:{log:G,prefix:v},fragmentShader:{log:Z,prefix:p}})}s.deleteShader(y),s.deleteShader(w),_=new Lr(s,g),b=O1(s,g)}let _;this.getUniforms=function(){return _===void 0&&E(this),_};let b;this.getAttributes=function(){return b===void 0&&E(this),b};let P=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(g,A1)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=R1++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=w,this}let Y1=0;class Q1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new K1(e),t.set(e,n)),n}}class K1{constructor(e){this.id=Y1++,this.code=e,this.usedTimes=0}}function J1(i){return i===Di||i===Ur||i===Nr}function j1(i,e,t,n,s,r){const a=new Oh,o=new Q1,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,b,P,R,I,N){const L=R.fog,z=I.geometry,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,Z=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,O=e.get(_.envMap||G,Z),J=u[_.type];let W=n.precision;_.precision!==null&&(W=n.getMaxPrecision(_.precision),W!==_.precision&&He("WebGLProgram.getParameters:",_.precision,"not supported, using",W,"instead."));const ee=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,fe=ee!==void 0?ee.length:0;let Me=0;z.morphAttributes.position!==void 0&&(Me=1),z.morphAttributes.normal!==void 0&&(Me=2),z.morphAttributes.color!==void 0&&(Me=3);let ke,q,ue,Se;if(J){const ge=On[J];ke=ge.vertexShader,q=ge.fragmentShader}else{ke=_.vertexShader,q=_.fragmentShader;const ge=o.getVertexShaderStage(_),Ve=o.getFragmentShaderStage(_);o.update(_,ge,Ve),ue=ge.id,Se=Ve.id}const Ae=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),Le=I.isInstancedMesh===!0,yt=I.isBatchedMesh===!0,Re=!!_.map,nt=!!_.matcap,pt=!!O,Ze=pt&&O.isPMREMTexture===!0,Ut=!!_.aoMap,gt=!!_.lightMap,Kt=!!_.bumpMap&&_.wireframe===!1,ut=!!_.normalMap,Bt=!!_.displacementMap,Pt=!!_.emissiveMap,K=!!_.metalnessMap,xe=!!_.roughnessMap,Ie=_.anisotropy>0,D=_.clearcoat>0,wt=_.diffuseRoughness>0,it=_.dispersion>0,st=_.retroreflectivity>0,ae=_.iridescence>0,At=_.sheen>0,Pe=_.transmission>0,Fe=Ie&&!!_.anisotropyMap,A=D&&!!_.clearcoatMap,M=D&&!!_.clearcoatNormalMap,B=D&&!!_.clearcoatRoughnessMap,te=wt&&!!_.diffuseRoughnessMap,j=ae&&!!_.iridescenceMap,re=ae&&!!_.iridescenceThicknessMap,le=At&&!!_.sheenColorMap,Y=At&&!!_.sheenRoughnessMap,Q=!!_.specularMap,oe=!!_.specularColorMap,be=!!_.specularIntensityMap,C=Pe&&!!_.transmissionMap,$=Pe&&!!_.thicknessMap,ne=!!_.gradientMap,se=!!_.alphaMap,de=_.alphaTest>0,me=!!_.alphaHash,De=!!_.extensions;let ie=ti;_.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(ie=i.toneMapping);const ze=Ze?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,we={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:ke,fragmentShader:q,defines:_.defines,customVertexShaderID:ue,customFragmentShaderID:Se,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:W,batching:yt,batchingColor:yt&&I._colorsTexture!==null,instancing:Le,instancingColor:Le&&I.instanceColor!==null,instancingMorph:Le&&I.morphTexture!==null,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:Je.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Re,matcap:nt,envMap:pt,envMapMode:pt&&O.mapping,envMapPMREM:Ze,envMapMaxLod:Ze?ze.length-1:null,envMapSize:Ze?ze[0].width:null,aoMap:Ut,lightMap:gt,bumpMap:Kt,normalMap:ut,displacementMap:Bt,emissiveMap:Pt,normalMapObjectSpace:ut&&_.normalMapType===Df,normalMapTangentSpace:ut&&_.normalMapType===Eo,packedNormalMap:ut&&_.normalMapType===Eo&&J1(_.normalMap.format),metalnessMap:K,roughnessMap:xe,anisotropy:Ie,anisotropyMap:Fe,clearcoat:D,clearcoatMap:A,clearcoatNormalMap:M,clearcoatRoughnessMap:B,diffuseRoughness:wt,diffuseRoughnessMap:te,dispersion:it,retroreflection:st,iridescence:ae,iridescenceMap:j,iridescenceThicknessMap:re,sheen:At,sheenColorMap:le,sheenRoughnessMap:Y,specularMap:Q,specularColorMap:oe,specularIntensityMap:be,transmission:Pe,transmissionMap:C,thicknessMap:$,gradientMap:ne,opaque:_.transparent===!1&&_.blending===Ri&&_.alphaToCoverage===!1,alphaMap:se,alphaTest:de,alphaHash:me,combine:_.combine,mapUv:Re&&d(_.map.channel),aoMapUv:Ut&&d(_.aoMap.channel),lightMapUv:gt&&d(_.lightMap.channel),bumpMapUv:Kt&&d(_.bumpMap.channel),normalMapUv:ut&&d(_.normalMap.channel),displacementMapUv:Bt&&d(_.displacementMap.channel),emissiveMapUv:Pt&&d(_.emissiveMap.channel),metalnessMapUv:K&&d(_.metalnessMap.channel),roughnessMapUv:xe&&d(_.roughnessMap.channel),anisotropyMapUv:Fe&&d(_.anisotropyMap.channel),clearcoatMapUv:A&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:M&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:j&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:re&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:le&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:Y&&d(_.sheenRoughnessMap.channel),specularMapUv:Q&&d(_.specularMap.channel),specularColorMapUv:oe&&d(_.specularColorMap.channel),specularIntensityMapUv:be&&d(_.specularIntensityMap.channel),transmissionMapUv:C&&d(_.transmissionMap.channel),thicknessMapUv:$&&d(_.thicknessMap.channel),alphaMapUv:se&&d(_.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(ut||Ie),vertexNormals:!!z.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!z.attributes.uv&&(Re||se),fog:!!L,useFog:_.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||z.attributes.normal===void 0&&ut===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:pe,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Me,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(ge=>ge.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:ie,decodeVideoTexture:Re&&_.map.isVideoTexture===!0&&Je.getTransfer(_.map.colorSpace)===ct,decodeVideoTextureEmissive:Pt&&_.emissiveMap.isVideoTexture===!0&&Je.getTransfer(_.emissiveMap.colorSpace)===ct,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Qn,flipSided:_.side===sn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:De&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(De&&_.extensions.multiDraw===!0||yt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return we.vertexUv1s=l.has(1),we.vertexUv2s=l.has(2),we.vertexUv3s=l.has(3),l.clear(),we}function v(_){const b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(const P in _.defines)b.push(P),b.push(_.defines[P]);return _.isRawShaderMaterial===!1&&(p(b,_),m(b,_)),b.push(_.customProgramCacheKey),b.join()}function p(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function m(_,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function x(_){const b=u[_.type];let P;if(b){const R=On[b];P=vd.clone(R.uniforms)}else P=_.uniforms;return P}function T(_,b){let P=h.get(b);return P!==void 0?++P.usedTimes:(P=new q1(i,b,_,s),c.push(P),h.set(b,P)),P}function y(_){if(--_.usedTimes===0){const b=c.indexOf(_);c[b]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function w(_){o.remove(_)}function E(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:x,acquireProgram:T,releaseProgram:y,releaseShaderCache:w,programs:c,dispose:E}}function eg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function tg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Ic(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Uc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,g,v,p,m){let x=i[e];return x===void 0?(x={id:u.id,object:u,geometry:d,material:g,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:p,group:m},i[e]=x):(x.id=u.id,x.object=u,x.geometry=d,x.material=g,x.materialVariant=a(u),x.groupOrder=v,x.renderOrder=u.renderOrder,x.z=p,x.group=m),e++,x}function l(u,d,g,v,p,m,x){x.reversedDepth===!0&&(p=-p);const T=o(u,d,g,v,p,m);g.transmission>0?n.push(T):g.transparent===!0?s.push(T):t.push(T)}function c(u,d,g,v,p,m){const x=o(u,d,g,v,p,m);g.transmission>0?n.unshift(x):g.transparent===!0?s.unshift(x):t.unshift(x)}function h(u,d){t.length>1&&t.sort(u||tg),n.length>1&&n.sort(d||Ic),s.length>1&&s.sort(d||Ic)}function f(){for(let u=e,d=i.length;u<d;u++){const g=i[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:h}}function ng(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new Uc,i.set(n,[a])):s>=r.length?(a=new Uc,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function ig(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new We};break;case"SpotLight":t={position:new F,direction:new F,color:new We,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new We,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new We,groundColor:new We};break;case"RectAreaLight":t={color:new We,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function sg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let rg=0;function ag(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function og(i){const e=new ig,t=sg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new F,r=new ft,a=new ft;function o(c){let h=0,f=0,u=0,d=0,g=0,v=0,p=0,m=0,x=0,T=0,y=0,w=0,E=0,_=0,b=0,P=0;c.sort(ag);for(let I=0,N=c.length;I<N;I++){const L=c[I],z=L.color,G=L.intensity,Z=L.distance;let O=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Di?O=L.shadow.map.texture:O=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=z.r*G,f+=z.g*G,u+=z.b*G;else if(L.isSunLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const W=L.shadow,ee=t.get(L);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[g]=ee,n.sunShadowMap[g]=O;const fe=W.getViewportCount();for(let Me=0;Me<fe;Me++)n.sunShadowMatrix[v+Me]=W.getMatrix(Me),n.sunShadowCascade[v+Me]=W._cascadeData[Me];v+=fe,g++}n.sun[d]=J,d++}else if(L.isDirectionalLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const W=L.shadow,ee=t.get(L);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,n.directionalShadow[p]=ee,n.directionalShadowMap[p]=O,n.directionalShadowMatrix[p]=L.shadow.matrix,w++}n.directional[p]=J,p++}else if(L.isSpotLight){const J=e.get(L);J.position.setFromMatrixPosition(L.matrixWorld),J.color.copy(z).multiplyScalar(G),J.distance=Z,J.coneCos=Math.cos(L.angle),J.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),J.decay=L.decay,n.spot[x]=J;const W=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,W.updateMatrices(L),L.castShadow&&P++),n.spotLightMatrix[x]=W.matrix,L.castShadow){const ee=t.get(L);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,n.spotShadow[x]=ee,n.spotShadowMap[x]=O,_++}x++}else if(L.isRectAreaLight){const J=e.get(L);J.color.copy(z).multiplyScalar(G),J.halfWidth.set(L.width*.5,0,0),J.halfHeight.set(0,L.height*.5,0),n.rectArea[T]=J,T++}else if(L.isPointLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),J.distance=L.distance,J.decay=L.decay,L.castShadow){const W=L.shadow,ee=t.get(L);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,ee.shadowCameraNear=W.camera.near,ee.shadowCameraFar=W.camera.far,n.pointShadow[m]=ee,n.pointShadowMap[m]=O,n.pointShadowMatrix[m]=L.shadow.matrix,E++}n.point[m]=J,m++}else if(L.isHemisphereLight){const J=e.get(L);J.skyColor.copy(L.color).multiplyScalar(G),J.groundColor.copy(L.groundColor).multiplyScalar(G),n.hemi[y]=J,y++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;const R=n.hash;(R.sunLength!==d||R.directionalLength!==p||R.pointLength!==m||R.spotLength!==x||R.rectAreaLength!==T||R.hemiLength!==y||R.numSunShadows!==g||R.numDirectionalShadows!==w||R.numPointShadows!==E||R.numSpotShadows!==_||R.numSpotMaps!==b)&&(n.sun.length=d,n.directional.length=p,n.spot.length=x,n.rectArea.length=T,n.point.length=m,n.hemi.length=y,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+b-P,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=P,R.sunLength=d,R.directionalLength=p,R.pointLength=m,R.spotLength=x,R.rectAreaLength=T,R.hemiLength=y,R.numSunShadows=g,R.numDirectionalShadows=w,R.numPointShadows=E,R.numSpotShadows=_,R.numSpotMaps=b,n.version=rg++)}function l(c,h){let f=0,u=0,d=0,g=0,v=0,p=0;const m=h.matrixWorldInverse;for(let x=0,T=c.length;x<T;x++){const y=c[x];if(y.isSunLight){const w=n.sun[f];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(m),f++}else if(y.isDirectionalLight){const w=n.directional[u];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),u++}else if(y.isSpotLight){const w=n.spot[g];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),g++}else if(y.isRectAreaLight){const w=n.rectArea[v];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),v++}else if(y.isPointLight){const w=n.point[d];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){const w=n.hemi[p];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(m),p++}}}return{setup:o,setupView:l,state:n}}function Nc(i){const e=new og(i),t=[],n=[],s=[];function r(f){h.camera=f,t.length=0,n.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):t.push(f)}function o(f){n.push(f)}function l(){e.setup(t),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){e.setupView(t,f)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function lg(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Nc(i),e.set(s,[o])):r>=a.length?(o=new Nc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const cg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,hg=`uniform sampler2D shadow_pass;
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
}`,ug=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],fg=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],Fc=new ft,Ms=new F,Pa=new F;function dg(i,e,t){let n=new Is;const s=new Be,r=new Be,a=new Mt,o=new bd,l=new yd,c={},h=t.maxTextureSize,f={[Li]:sn,[sn]:Li,[Qn]:Qn},u=new Ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:cg,fragmentShader:hg}),d=u.clone();d.defines.HORIZONTAL_PASS=1;const g=new cn;g.setAttribute("position",new Vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new pn(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=yr;let m=this.type;this.render=function(E,_,b){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;this.type===cf&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=yr);const P=i.getRenderTarget(),R=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),N=i.state;N.setBlending(es),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const L=m!==this.type;L&&_.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(G=>G.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,G=E.length;z<G;z++){const Z=E[z],O=Z.shadow;if(O===void 0){He("WebGLShadowMap:",Z,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);const J=O.getFrameExtents();s.multiply(J),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,O.mapSize.y=r.y));const W=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=W,O.map===null||L===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===bs){if(Z.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new zn(s.x,s.y,{format:Di,type:Xn,minFilter:qt,magFilter:qt,generateMipmaps:!1}),O.map.texture.name=Z.name+".shadowMap",O.map.depthTexture=new os(s.x,s.y,dn),O.map.depthTexture.name=Z.name+".shadowMapDepth",O.map.depthTexture.format=ii,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Lt,O.map.depthTexture.magFilter=Lt}else Z.isPointLight?(O.map=new sl(s.x),O.map.depthTexture=new Vh(s.x,Gn)):(O.map=new zn(s.x,s.y),O.map.depthTexture=new os(s.x,s.y,Gn)),O.map.depthTexture.name=Z.name+".shadowMap",O.map.depthTexture.format=ii,this.type===yr?(O.map.depthTexture.compareFunction=W?Lh:Ch,O.map.depthTexture.minFilter=qt,O.map.depthTexture.magFilter=qt):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Lt,O.map.depthTexture.magFilter=Lt);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);const ee=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();Z.isPointLight!==!0&&O.updateMatrices(Z,b);const fe=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:b.layers;for(let Me=0;Me<ee;Me++){const ke=O.getCamera(Me);if(Z.isPointLight){const q=O.camera,ue=O.matrix,Se=Z.distance||q.far;Se!==q.far&&(q.far=Se,q.updateProjectionMatrix()),Ms.setFromMatrixPosition(Z.matrixWorld),q.position.copy(Ms),Pa.copy(q.position),Pa.add(ug[Me]),q.up.copy(fg[Me]),q.lookAt(Pa),q.updateMatrixWorld(),ue.makeTranslation(-Ms.x,-Ms.y,-Ms.z),Fc.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Fc,q.coordinateSystem,q.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,Me),i.clear();else{Me===0&&(i.setRenderTarget(O.map),i.clear());const q=O.getViewport(Me);a.set(r.x*q.x,r.y*q.y,r.x*q.z,r.y*q.w),N.viewport(a)}n=O.getFrustum(Me),y(_,b,ke,Z,fe,this.type)}O.isPointLightShadow!==!0&&this.type===bs&&x(O,b),O.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(P,R,I)};function x(E,_){const b=e.update(v);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new zn(s.x,s.y,{format:Di,type:Xn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(_,null,b,u,v,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(_,null,b,d,v,null)}function T(E,_,b,P){let R=null;const I=b.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(I!==void 0)R=I;else if(R=b.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const N=R.uuid,L=_.uuid;let z=c[N];z===void 0&&(z={},c[N]=z);let G=z[L];G===void 0&&(G=R.clone(),z[L]=G,_.addEventListener("dispose",w)),R=G}if(R.visible=_.visible,R.wireframe=_.wireframe,P===bs?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:f[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const N=i.properties.get(R);N.light=b}return R}function y(E,_,b,P,R,I){if(E.visible===!1)return;if(E.layers.test(R)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&I===bs)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,E.matrixWorld);const z=e.update(E),G=E.material;if(Array.isArray(G)){const Z=z.groups;for(let O=0,J=Z.length;O<J;O++){const W=Z[O],ee=G[W.materialIndex];if(ee&&ee.visible){const fe=T(E,ee,P,I);E.onBeforeShadow(i,E,_,b,z,fe,W),i.renderBufferDirect(b,null,z,fe,E,W),E.onAfterShadow(i,E,_,b,z,fe,W)}}}else if(G.visible){const Z=T(E,G,P,I);E.onBeforeShadow(i,E,_,b,z,Z,null),i.renderBufferDirect(b,null,z,Z,E,null),E.onAfterShadow(i,E,_,b,z,Z,null)}}const L=E.children;for(let z=0,G=L.length;z<G;z++)y(L[z],_,b,P,R,I)}function w(E){E.target.removeEventListener("dispose",w);for(const b in c){const P=c[b],R=E.target.uuid;R in P&&(P[R].dispose(),delete P[R])}}}function pg(i,e){function t(){let C=!1;const $=new Mt;let ne=null;const se=new Mt(0,0,0,0);return{setMask:function(de){ne!==de&&!C&&(i.colorMask(de,de,de,de),ne=de)},setLocked:function(de){C=de},setClear:function(de,me,De,ie,ze){ze===!0&&(de*=ie,me*=ie,De*=ie),$.set(de,me,De,ie),se.equals($)===!1&&(i.clearColor(de,me,De,ie),se.copy($))},reset:function(){C=!1,ne=null,se.set(-1,0,0,0)}}}function n(){let C=!1,$=!1,ne=null,se=null,de=null;return{setReversed:function(me){if($!==me){const De=e.get("EXT_clip_control");me?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),$=me;const ie=de;de=null,this.setClear(ie)}},getReversed:function(){return $},setTest:function(me){me?pe(i.DEPTH_TEST):Le(i.DEPTH_TEST)},setMask:function(me){ne!==me&&!C&&(i.depthMask(me),ne=me)},setFunc:function(me){if($&&(me=Vf[me]),se!==me){switch(me){case Ba:i.depthFunc(i.NEVER);break;case ka:i.depthFunc(i.ALWAYS);break;case za:i.depthFunc(i.LESS);break;case Cs:i.depthFunc(i.LEQUAL);break;case Va:i.depthFunc(i.EQUAL);break;case Ga:i.depthFunc(i.GEQUAL);break;case Xa:i.depthFunc(i.GREATER);break;case Wa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}se=me}},setLocked:function(me){C=me},setClear:function(me){de!==me&&(de=me,$&&(me=1-me),i.clearDepth(me))},reset:function(){C=!1,ne=null,se=null,de=null,$=!1}}}function s(){let C=!1,$=null,ne=null,se=null,de=null,me=null,De=null,ie=null,ze=null;return{setTest:function(we){C||(we?pe(i.STENCIL_TEST):Le(i.STENCIL_TEST))},setMask:function(we){$!==we&&!C&&(i.stencilMask(we),$=we)},setFunc:function(we,ge,Ve){(ne!==we||se!==ge||de!==Ve)&&(i.stencilFunc(we,ge,Ve),ne=we,se=ge,de=Ve)},setOp:function(we,ge,Ve){(me!==we||De!==ge||ie!==Ve)&&(i.stencilOp(we,ge,Ve),me=we,De=ge,ie=Ve)},setLocked:function(we){C=we},setClear:function(we){ze!==we&&(i.clearStencil(we),ze=we)},reset:function(){C=!1,$=null,ne=null,se=null,de=null,me=null,De=null,ie=null,ze=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let h={},f={},u={},d=new WeakMap,g=[],v=null,p=!1,m=null,x=null,T=null,y=null,w=null,E=null,_=null,b=new We(0,0,0),P=0,R=!1,I=null,N=null,L=null,z=null,G=null;const Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,J=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(W)[1]),O=J>=1):W.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),O=J>=2);let ee=null,fe={};const Me=i.getParameter(i.SCISSOR_BOX),ke=i.getParameter(i.VIEWPORT),q=new Mt().fromArray(Me),ue=new Mt().fromArray(ke);function Se(C,$,ne,se){const de=new Uint8Array(4),me=i.createTexture();i.bindTexture(C,me),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let De=0;De<ne;De++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,se,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D($+De,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return me}const Ae={};Ae[i.TEXTURE_2D]=Se(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=Se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=Se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=Se(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),pe(i.DEPTH_TEST),a.setFunc(Cs),ut(!1),Bt(Ol),pe(i.CULL_FACE),gt(es);function pe(C){h[C]!==!0&&(i.enable(C),h[C]=!0)}function Le(C){h[C]!==!1&&(i.disable(C),h[C]=!1)}function yt(C,$){return C===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===$&&u[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),u[i.DRAW_FRAMEBUFFER]=$,u[i.READ_FRAMEBUFFER]=$,!0):u[C]===$?!1:(i.bindFramebuffer(C,$),u[C]=$,!0)}function Re(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),u[C]||null}function nt(C,$){let ne=g,se=!1;if(C){ne=d.get($),ne===void 0&&(ne=[],d.set($,ne));const de=C.textures;if(ne.length!==de.length||ne[0]!==i.COLOR_ATTACHMENT0){for(let me=0,De=de.length;me<De;me++)ne[me]=i.COLOR_ATTACHMENT0+me;ne.length=de.length,se=!0}}else ne[0]!==i.BACK&&(ne[0]=i.BACK,se=!0);se&&i.drawBuffers(ne)}function pt(C){return v!==C?(i.useProgram(C),v=C,!0):!1}const Ze={[ji]:i.FUNC_ADD,[uf]:i.FUNC_SUBTRACT,[ff]:i.FUNC_REVERSE_SUBTRACT};Ze[df]=i.MIN,Ze[pf]=i.MAX;const Ut={[mf]:i.ZERO,[gf]:i.ONE,[_f]:i.SRC_COLOR,[dh]:i.SRC_ALPHA,[yf]:i.SRC_ALPHA_SATURATE,[Sf]:i.DST_COLOR,[xf]:i.DST_ALPHA,[vf]:i.ONE_MINUS_SRC_COLOR,[ph]:i.ONE_MINUS_SRC_ALPHA,[bf]:i.ONE_MINUS_DST_COLOR,[Mf]:i.ONE_MINUS_DST_ALPHA,[Ef]:i.CONSTANT_COLOR,[Tf]:i.ONE_MINUS_CONSTANT_COLOR,[wf]:i.CONSTANT_ALPHA,[Af]:i.ONE_MINUS_CONSTANT_ALPHA};function gt(C,$,ne,se,de,me,De,ie,ze,we){if(C===es){p===!0&&(Le(i.BLEND),p=!1);return}if(p===!1&&(pe(i.BLEND),p=!0),C!==hf){if(C!==m||we!==R){if((x!==ji||w!==ji)&&(i.blendEquation(i.FUNC_ADD),x=ji,w=ji),we)switch(C){case Ri:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Rs:i.blendFunc(i.ONE,i.ONE);break;case Hl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Bl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:at("WebGLState: Invalid blending: ",C);break}else switch(C){case Ri:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Rs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Hl:at("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bl:at("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:at("WebGLState: Invalid blending: ",C);break}T=null,y=null,E=null,_=null,b.set(0,0,0),P=0,m=C,R=we}return}de=de||$,me=me||ne,De=De||se,($!==x||de!==w)&&(i.blendEquationSeparate(Ze[$],Ze[de]),x=$,w=de),(ne!==T||se!==y||me!==E||De!==_)&&(i.blendFuncSeparate(Ut[ne],Ut[se],Ut[me],Ut[De]),T=ne,y=se,E=me,_=De),(ie.equals(b)===!1||ze!==P)&&(i.blendColor(ie.r,ie.g,ie.b,ze),b.copy(ie),P=ze),m=C,R=!1}function Kt(C,$){C.side===Qn?Le(i.CULL_FACE):pe(i.CULL_FACE);let ne=C.side===sn;$&&(ne=!ne),ut(ne),C.blending===Ri&&C.transparent===!1?gt(es):gt(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);const se=C.stencilWrite;o.setTest(se),se&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),K(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):Le(i.SAMPLE_ALPHA_TO_COVERAGE)}function ut(C){I!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),I=C)}function Bt(C){C!==of?(pe(i.CULL_FACE),C!==N&&(C===Ol?i.cullFace(i.BACK):C===lf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Le(i.CULL_FACE),N=C}function Pt(C){C!==L&&(O&&i.lineWidth(C),L=C)}function K(C,$,ne){C?(pe(i.POLYGON_OFFSET_FILL),(z!==$||G!==ne)&&(z=$,G=ne,a.getReversed()&&($=-$,ne=-ne),i.polygonOffset($,ne))):Le(i.POLYGON_OFFSET_FILL)}function xe(C){C?pe(i.SCISSOR_TEST):Le(i.SCISSOR_TEST)}function Ie(C){C===void 0&&(C=i.TEXTURE0+Z-1),ee!==C&&(i.activeTexture(C),ee=C)}function D(C,$,ne){ne===void 0&&(ee===null?ne=i.TEXTURE0+Z-1:ne=ee);let se=fe[ne];se===void 0&&(se={type:void 0,texture:void 0},fe[ne]=se),(se.type!==C||se.texture!==$)&&(ee!==ne&&(i.activeTexture(ne),ee=ne),i.bindTexture(C,$||Ae[C]),se.type=C,se.texture=$)}function wt(){const C=fe[ee];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function it(){try{i.compressedTexImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function st(){try{i.compressedTexImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function ae(){try{i.texSubImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function At(){try{i.texSubImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function Pe(){try{i.compressedTexSubImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function Fe(){try{i.compressedTexSubImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function A(){try{i.texStorage2D(...arguments)}catch(C){at("WebGLState:",C)}}function M(){try{i.texStorage3D(...arguments)}catch(C){at("WebGLState:",C)}}function B(){try{i.texImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function te(){try{i.texImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function j(C){return f[C]!==void 0?f[C]:i.getParameter(C)}function re(C,$){f[C]!==$&&(i.pixelStorei(C,$),f[C]=$)}function le(C){q.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),q.copy(C))}function Y(C){ue.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),ue.copy(C))}function Q(C,$){let ne=c.get($);ne===void 0&&(ne=new WeakMap,c.set($,ne));let se=ne.get(C);se===void 0&&(se=i.getUniformBlockIndex($,C.name),i.uniformBlockBinding($,se,se),ne.set(C,se))}function oe(C,$,ne){const de=c.get($).get(C);l[de]!==ne&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,ne),l[de]=ne)}function be(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},ee=null,fe={},u={},l={},d=new WeakMap,g=[],v=null,p=!1,m=null,x=null,T=null,y=null,w=null,E=null,_=null,b=new We(0,0,0),P=0,R=!1,I=null,N=null,L=null,z=null,G=null,q.set(0,0,i.canvas.width,i.canvas.height),ue.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:pe,disable:Le,bindFramebuffer:yt,getBoundFramebuffer:Re,drawBuffers:nt,useProgram:pt,setBlending:gt,setMaterial:Kt,setFlipSided:ut,setCullFace:Bt,setLineWidth:Pt,setPolygonOffset:K,setScissorTest:xe,activeTexture:Ie,bindTexture:D,unbindTexture:wt,compressedTexImage2D:it,compressedTexImage3D:st,texImage2D:B,texImage3D:te,pixelStorei:re,getParameter:j,updateUBOMapping:Q,uniformBlockBinding:oe,texStorage2D:A,texStorage3D:M,texSubImage2D:ae,texSubImage3D:At,compressedTexSubImage2D:Pe,compressedTexSubImage3D:Fe,scissor:le,viewport:Y,reset:be}}function mg(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Be,h=new WeakMap,f=new Set;let u;const d=new WeakMap,g=new Set,v=new FinalizationRegistry(A=>g.delete(A));let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,M){return p?new OffscreenCanvas(A,M):Or("canvas")}function x(A,M,B){let te=1;const j=Fe(A);if((j.width>B||j.height>B)&&(te=B/Math.max(j.width,j.height)),te<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const re=Math.floor(te*j.width),le=Math.floor(te*j.height);u===void 0&&(u=m(re,le));const Y=M?m(re,le):u;return Y.width=re,Y.height=le,Y.getContext("2d").drawImage(A,0,0,re,le),He("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+re+"x"+le+")."),Y}else return"data"in A&&He("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),A;return A}function T(A){return A.type===dn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function y(A){i.generateMipmap(A)}function w(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(A,M,B,te,j,re=!1){if(A!==null){if(i[A]!==void 0)return i[A];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let le;te&&(le=e.get("EXT_texture_norm16"),le||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=M;if(M===i.RED&&(B===i.FLOAT&&(Y=i.R32F),B===i.HALF_FLOAT&&(Y=i.R16F),B===i.UNSIGNED_BYTE&&(Y=i.R8),B===i.UNSIGNED_SHORT&&le&&(Y=le.R16_EXT),B===i.SHORT&&le&&(Y=le.R16_SNORM_EXT)),M===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.R8UI),B===i.UNSIGNED_SHORT&&(Y=i.R16UI),B===i.UNSIGNED_INT&&(Y=i.R32UI),B===i.BYTE&&(Y=i.R8I),B===i.SHORT&&(Y=i.R16I),B===i.INT&&(Y=i.R32I)),M===i.RG&&(B===i.FLOAT&&(Y=i.RG32F),B===i.HALF_FLOAT&&(Y=i.RG16F),B===i.UNSIGNED_BYTE&&(Y=i.RG8),B===i.UNSIGNED_SHORT&&le&&(Y=le.RG16_EXT),B===i.SHORT&&le&&(Y=le.RG16_SNORM_EXT)),M===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RG8UI),B===i.UNSIGNED_SHORT&&(Y=i.RG16UI),B===i.UNSIGNED_INT&&(Y=i.RG32UI),B===i.BYTE&&(Y=i.RG8I),B===i.SHORT&&(Y=i.RG16I),B===i.INT&&(Y=i.RG32I)),M===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),B===i.UNSIGNED_INT&&(Y=i.RGB32UI),B===i.BYTE&&(Y=i.RGB8I),B===i.SHORT&&(Y=i.RGB16I),B===i.INT&&(Y=i.RGB32I)),M===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),B===i.UNSIGNED_INT&&(Y=i.RGBA32UI),B===i.BYTE&&(Y=i.RGBA8I),B===i.SHORT&&(Y=i.RGBA16I),B===i.INT&&(Y=i.RGBA32I)),M===i.RGB&&(B===i.UNSIGNED_SHORT&&le&&(Y=le.RGB16_EXT),B===i.SHORT&&le&&(Y=le.RGB16_SNORM_EXT),B===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),M===i.RGBA){const Q=re?Fr:Je.getTransfer(j);B===i.FLOAT&&(Y=i.RGBA32F),B===i.HALF_FLOAT&&(Y=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Y=Q===ct?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT&&le&&(Y=le.RGBA16_EXT),B===i.SHORT&&le&&(Y=le.RGBA16_SNORM_EXT),B===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function _(A,M){let B;return A?M===null||M===Gn||M===as?B=i.DEPTH24_STENCIL8:M===dn?B=i.DEPTH32F_STENCIL8:M===Ps&&(B=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Gn||M===as?B=i.DEPTH_COMPONENT24:M===dn?B=i.DEPTH_COMPONENT32F:M===Ps&&(B=i.DEPTH_COMPONENT16),B}function b(A,M){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==Lt&&A.minFilter!==qt?Math.log2(Math.max(M.width,M.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?M.mipmaps.length:1}function P(A){const M=new WeakRef(A);n.get(A).__ref=M,g.add(M),v.register(A,M,M)}function R(A){const M=n.get(A).__ref;M!==void 0&&(g.delete(M),v.unregister(M))}function I(A){L(A.target)}function N(A){z(A.target)}function L(A){A.removeEventListener("dispose",I),R(A),Z(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&f.delete(A)}function z(A){A.removeEventListener("dispose",N),R(A),J(A)}function G(){for(const A of g){const M=A.deref();M!==void 0&&(M.isRenderTarget===!0?z(M):L(M))}g.clear(),f.clear()}function Z(A){const M=n.get(A);if(M.__webglInit===void 0)return;const B=A.source,te=d.get(B);if(te){const j=te[M.__cacheKey];j.usedTimes--,j.usedTimes===0&&O(A),Object.keys(te).length===0&&d.delete(B)}n.remove(A)}function O(A){const M=n.get(A);i.deleteTexture(M.__webglTexture);const B=A.source,te=d.get(B);delete te[M.__cacheKey],a.memory.textures--}function J(A){const M=n.get(A);M.__depthDisposeCallback&&M.__depthDisposeCallback();const B=A.depthTexture;if(B&&B.renderTarget===A&&L(B),A.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(M.__webglFramebuffer[j]))for(let re=0;re<M.__webglFramebuffer[j].length;re++)i.deleteFramebuffer(M.__webglFramebuffer[j][re]);else i.deleteFramebuffer(M.__webglFramebuffer[j]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[j])}else{if(Array.isArray(M.__webglFramebuffer))for(let j=0;j<M.__webglFramebuffer.length;j++)i.deleteFramebuffer(M.__webglFramebuffer[j]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let j=0;j<M.__webglColorRenderbuffer.length;j++)M.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[j]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}const te=A.textures;for(let j=0,re=te.length;j<re;j++){const le=n.get(te[j]);le.__webglTexture&&(i.deleteTexture(le.__webglTexture),a.memory.textures--),n.remove(te[j])}n.remove(A)}let W=0;function ee(){W=0}function fe(){return W}function Me(A){W=A}function ke(){const A=W;return A>=s.maxTextures&&He("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,A}function q(A){const M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.mipmapsAutoUpdate),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function ue(A,M){const B=n.get(A);if(A.isVideoTexture&&At(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){const te=A.image;if(te===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{gt(B,A,M);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+M)}function Se(A,M){const B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){gt(B,A,M);return}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+M)}function Ae(A,M){const B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){gt(B,A,M);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+M)}function pe(A,M){const B=n.get(A);if(A.version>0&&B.__version!==A.version){Kt(B,A,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+M)}const Le={[Ls]:i.REPEAT,[Jn]:i.CLAMP_TO_EDGE,[Za]:i.MIRRORED_REPEAT},yt={[Lt]:i.NEAREST,[ia]:i.NEAREST_MIPMAP_NEAREST,[kl]:i.NEAREST_MIPMAP_LINEAR,[qt]:i.LINEAR,[Lf]:i.LINEAR_MIPMAP_NEAREST,[rs]:i.LINEAR_MIPMAP_LINEAR},Re={[Uf]:i.NEVER,[Ph]:i.ALWAYS,[Nf]:i.LESS,[Ch]:i.LEQUAL,[Ff]:i.EQUAL,[Lh]:i.GEQUAL,[Of]:i.GREATER,[Hf]:i.NOTEQUAL};function nt(A,M){let B=M.magFilter,te=M.minFilter;if(M.type===dn&&M.format!==ii&&M.format!==Kn&&e.has("OES_texture_float_linear")===!1&&((B!==Lt||te!==Lt&&te!==ia)&&jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),B=Lt,te=te!==Lt&&te!==qt&&M.mipmaps.length>0?ia:Lt),i.texParameteri(A,i.TEXTURE_WRAP_S,Le[M.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Le[M.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Le[M.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,yt[B]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,yt[te]),M.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Re[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Lt||M.minFilter!==kl&&M.minFilter!==rs||M.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){const j=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function pt(A,M){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,M.addEventListener("dispose",I),P(M));const te=M.source;let j=d.get(te);j===void 0&&(j={},d.set(te,j));const re=q(M);if(re!==A.__cacheKey){j[re]===void 0&&(j[re]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),j[re].usedTimes++;const le=j[A.__cacheKey];le!==void 0&&(j[A.__cacheKey].usedTimes--,le.usedTimes===0&&O(M)),A.__cacheKey=re,A.__webglTexture=j[re].texture}return B}function Ze(A,M,B){return Math.floor(Math.floor(A/B)/M)}function Ut(A,M,B,te){const re=A.updateRanges;if(re.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,B,te,M.data);else{re.sort((be,C)=>be.start-C.start);let le=0;for(let be=1;be<re.length;be++){const C=re[le],$=re[be],ne=C.start+C.count,se=Ze($.start,M.width,4),de=Ze(C.start,M.width,4);$.start<=ne+1&&se===de&&Ze($.start+$.count-1,M.width,4)===se?C.count=Math.max(C.count,$.start+$.count-C.start):(++le,re[le]=$)}re.length=le+1;const Y=t.getParameter(i.UNPACK_ROW_LENGTH),Q=t.getParameter(i.UNPACK_SKIP_PIXELS),oe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let be=0,C=re.length;be<C;be++){const $=re[be],ne=Math.floor($.start/4),se=Math.ceil($.count/4),de=ne%M.width,me=Math.floor(ne/M.width),De=se,ie=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,me),t.texSubImage2D(i.TEXTURE_2D,0,de,me,De,ie,B,te,M.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Y),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(i.UNPACK_SKIP_ROWS,oe)}}function gt(A,M,B){let te=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(te=i.TEXTURE_3D);const j=pt(A,M),re=M.source;t.bindTexture(te,A.__webglTexture,i.TEXTURE0+B);const le=n.get(re);if(re.version!==le.__version||j===!0){if(t.activeTexture(i.TEXTURE0+B),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){const ie=Je.getPrimaries(Je.workingColorSpace),ze=M.colorSpace===fi?null:Je.getPrimaries(M.colorSpace),we=M.colorSpace===fi||ie===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment);let Q=x(M.image,!1,s.maxTextureSize);Q=Pe(M,Q);const oe=r.convert(M.format,M.colorSpace),be=r.convert(M.type);let C=E(M.internalFormat,oe,be,M.normalized,M.colorSpace,M.isVideoTexture);nt(te,M);let $;const ne=M.mipmaps,se=M.isVideoTexture!==!0,de=le.__version===void 0||j===!0,me=re.dataReady,De=b(M,Q);if(M.isDepthTexture)C=_(M.format===Kn,M.type),de&&(se?t.texStorage2D(i.TEXTURE_2D,1,C,Q.width,Q.height):t.texImage2D(i.TEXTURE_2D,0,C,Q.width,Q.height,0,oe,be,null));else if(M.isDataTexture)if(ne.length>0){se&&de&&t.texStorage2D(i.TEXTURE_2D,De,C,ne[0].width,ne[0].height);for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,be,$.data):t.texImage2D(i.TEXTURE_2D,ie,C,$.width,$.height,0,oe,be,$.data);M.generateMipmaps=!1}else se?(de&&t.texStorage2D(i.TEXTURE_2D,De,C,Q.width,Q.height),me&&Ut(M,Q,oe,be)):t.texImage2D(i.TEXTURE_2D,0,C,Q.width,Q.height,0,oe,be,Q.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){se&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,C,ne[0].width,ne[0].height,Q.depth);for(let ie=0,ze=ne.length;ie<ze;ie++)if($=ne[ie],M.format!==Bn)if(oe!==null)if(se){if(me)if(M.layerUpdates.size>0){const we=mc($.width,$.height,M.format,M.type);for(const ge of M.layerUpdates){const Ve=$.data.subarray(ge*we/$.data.BYTES_PER_ELEMENT,(ge+1)*we/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,ge,$.width,$.height,1,oe,Ve)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,$.width,$.height,Q.depth,oe,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ie,C,$.width,$.height,Q.depth,0,$.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,$.width,$.height,Q.depth,oe,be,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ie,C,$.width,$.height,Q.depth,0,oe,be,$.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{se&&de&&t.texStorage2D(i.TEXTURE_2D,De,C,ne[0].width,ne[0].height);for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],M.format!==Bn?oe!==null?se?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,$.data):t.compressedTexImage2D(i.TEXTURE_2D,ie,C,$.width,$.height,0,$.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,be,$.data):t.texImage2D(i.TEXTURE_2D,ie,C,$.width,$.height,0,oe,be,$.data)}else if(M.isDataArrayTexture)if(se){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,C,Q.width,Q.height,Q.depth),me)if(M.layerUpdates.size>0){const ie=mc(Q.width,Q.height,M.format,M.type);for(const ze of M.layerUpdates){const we=Q.data.subarray(ze*ie/Q.data.BYTES_PER_ELEMENT,(ze+1)*ie/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,Q.width,Q.height,1,oe,be,we)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,oe,be,Q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,C,Q.width,Q.height,Q.depth,0,oe,be,Q.data);else if(M.isData3DTexture)se?(de&&t.texStorage3D(i.TEXTURE_3D,De,C,Q.width,Q.height,Q.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,oe,be,Q.data)):t.texImage3D(i.TEXTURE_3D,0,C,Q.width,Q.height,Q.depth,0,oe,be,Q.data);else if(M.isFramebufferTexture){if(de)if(se)t.texStorage2D(i.TEXTURE_2D,De,C,Q.width,Q.height);else{let ie=Q.width,ze=Q.height;for(let we=0;we<De;we++)t.texImage2D(i.TEXTURE_2D,we,C,ie,ze,0,oe,be,null),ie>>=1,ze>>=1}}else if(M.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const ie=i.canvas;if(ie.getAttribute("content")!=="drawable"&&ie.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==ie){ie.appendChild(Q),f.add(M),ie.onpaint=Ve=>{const Dt=Ve.changedElements;for(const Sn of f)Dt.includes(Sn.image)&&(Sn.needsUpdate=!0)},ie.requestPaint();return}let ze;try{ze=ie.getElementImageDefaultSize(Q)}catch(Ve){if(Ve.name!=="InvalidStateError")throw Ve;ie.requestPaint();return}const we=Math.ceil(ze.width),ge=Math.ceil(ze.height);if(we===0||ge===0)return;(de||A.__width!==we||A.__height!==ge)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,we,ge,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=we,A.__height=ge),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Q,{width:we,height:ge}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ne.length>0){if(se&&de){const ie=Fe(ne[0]);t.texStorage2D(i.TEXTURE_2D,De,C,ie.width,ie.height)}for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,oe,be,$):t.texImage2D(i.TEXTURE_2D,ie,C,oe,be,$);M.generateMipmaps=!1}else if(se){if(de){const ie=Fe(Q);t.texStorage2D(i.TEXTURE_2D,De,C,ie.width,ie.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe,be,Q)}else t.texImage2D(i.TEXTURE_2D,0,C,oe,be,Q);T(M)&&M.mipmapsAutoUpdate===!0&&y(te),le.__version=re.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function Kt(A,M,B){if(M.image.length!==6)return;const te=pt(A,M),j=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+B);const re=n.get(j);if(j.version!==re.__version||te===!0){t.activeTexture(i.TEXTURE0+B);const le=Je.getPrimaries(Je.workingColorSpace),Y=M.colorSpace===fi?null:Je.getPrimaries(M.colorSpace),Q=M.colorSpace===fi||le===Y?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const oe=M.isCompressedTexture||M.image[0].isCompressedTexture,be=M.image[0]&&M.image[0].isDataTexture,C=[];for(let ge=0;ge<6;ge++)!oe&&!be?C[ge]=x(M.image[ge],!0,s.maxCubemapSize):C[ge]=be?M.image[ge].image:M.image[ge],C[ge]=Pe(M,C[ge]);const $=C[0],ne=r.convert(M.format,M.colorSpace),se=r.convert(M.type);let de=E(M.internalFormat,ne,se,M.normalized,M.colorSpace);const me=M.isVideoTexture!==!0,De=re.__version===void 0||te===!0,ie=j.dataReady;let ze=b(M,$);nt(i.TEXTURE_CUBE_MAP,M);let we;if(M.isDepthTexture){if(de=_(M.format===Kn,M.type),De)if(me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,de,$.width,$.height);else for(let ge=0;ge<6;ge++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,$.width,$.height,0,ne,se,null)}else if(oe){me&&De&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,$.width,$.height);for(let ge=0;ge<6;ge++){we=C[ge].mipmaps;for(let Ve=0;Ve<we.length;Ve++){const Dt=we[Ve];M.format!==Bn?ne!==null?me?ie&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Dt.width,Dt.height,ne,Dt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Dt.width,Dt.height,0,Dt.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Dt.width,Dt.height,ne,se,Dt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Dt.width,Dt.height,0,ne,se,Dt.data)}}}else{if(we=M.mipmaps,me&&De){we.length>0&&ze++;const ge=Fe(C[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(be){me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,C[ge].width,C[ge].height,ne,se,C[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,C[ge].width,C[ge].height,0,ne,se,C[ge].data);for(let Ve=0;Ve<we.length;Ve++){const Sn=we[Ve].image[ge].image;me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,Sn.width,Sn.height,ne,se,Sn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,Sn.width,Sn.height,0,ne,se,Sn.data)}}else{me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,ne,se,C[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,ne,se,C[ge]);for(let Ve=0;Ve<we.length;Ve++){const Dt=we[Ve];me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,ne,se,Dt.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,ne,se,Dt.image[ge])}}}T(M)&&M.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),re.__version=j.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function ut(A,M,B,te,j,re){const le=r.convert(B.format,B.colorSpace),Y=r.convert(B.type),Q=E(B.internalFormat,le,Y,B.normalized,B.colorSpace),oe=n.get(M),be=n.get(B);if(be.__renderTarget=M,!oe.__hasExternalTextures){const C=Math.max(1,M.width>>re),$=Math.max(1,M.height>>re);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?t.texImage3D(j,re,Q,C,$,M.depth,0,le,Y,null):t.texImage2D(j,re,Q,C,$,0,le,Y,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,j,be.__webglTexture,0,st(M)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,j,be.__webglTexture,re),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Bt(A,M,B){if(i.bindRenderbuffer(i.RENDERBUFFER,A),M.depthBuffer){const te=M.depthTexture,j=te&&te.isDepthTexture?te.type:null,re=_(M.stencilBuffer,j),le=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ae(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st(M),re,M.width,M.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,st(M),re,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,re,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,A)}else{const te=M.textures;for(let j=0;j<te.length;j++){const re=te[j],le=r.convert(re.format,re.colorSpace),Y=r.convert(re.type),Q=E(re.internalFormat,le,Y,re.normalized,re.colorSpace);ae(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st(M),Q,M.width,M.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,st(M),Q,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Q,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Pt(A,M,B){const te=M.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const j=n.get(M.depthTexture);j.__renderTarget=M;const re=te?M.depthTexture.image[0]:M.depthTexture.image;(!j.__webglTexture||re.width!==M.width||re.height!==M.height)&&(re.width=M.width,re.height=M.height,M.depthTexture.needsUpdate=!0),te?pe(M.depthTexture,0):ue(M.depthTexture,0);const le=j.__webglTexture,Y=st(M),Q=te?i.TEXTURE_CUBE_MAP_POSITIVE_X+B:i.TEXTURE_2D,oe=M.depthTexture.format===Kn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===ii)ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,Q,le,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,oe,Q,le,0);else if(M.depthTexture.format===Kn)ae(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,Q,le,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,oe,Q,le,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function K(A){const M=n.get(A),B=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){const te=A.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),te){const j=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,te.removeEventListener("dispose",j)};te.addEventListener("dispose",j),M.__depthDisposeCallback=j}M.__boundDepthTexture=te}if(A.depthTexture&&!M.__autoAllocateDepthBuffer)if(B)for(let te=0;te<6;te++)Pt(M.__webglFramebuffer[te],A,te);else A.texture.mipmaps.length>0?Pt(M.__webglFramebuffer[0],A,0):Pt(M.__webglFramebuffer,A,0);else if(B){M.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[te]),M.__webglDepthbuffer[te]===void 0)M.__webglDepthbuffer[te]=i.createRenderbuffer(),Bt(M.__webglDepthbuffer[te],A,!1);else{const j=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=M.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,re)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Bt(M.__webglDepthbuffer,A,!1);else{const j=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function xe(A,M,B){const te=n.get(A);M!==void 0&&ut(te.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&K(A)}function Ie(A){const M=A.texture,B=n.get(A),te=n.get(M);A.addEventListener("dispose",N),P(A);const j=A.textures,re=A.isWebGLCubeRenderTarget===!0,le=j.length>1;if(le||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=M.version,a.memory.textures++),re){B.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(M.mipmaps.length>0){B.__webglFramebuffer[Y]=[];for(let Q=0;Q<M.mipmaps.length;Q++)B.__webglFramebuffer[Y][Q]=i.createFramebuffer()}else B.__webglFramebuffer[Y]=i.createFramebuffer()}else{if(M.mipmaps.length>0){B.__webglFramebuffer=[];for(let Y=0;Y<M.mipmaps.length;Y++)B.__webglFramebuffer[Y]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(le)for(let Y=0,Q=j.length;Y<Q;Y++){const oe=n.get(j[Y]);oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&ae(A)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Y=0;Y<j.length;Y++){const Q=j[Y];B.__webglColorRenderbuffer[Y]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[Y]);const oe=r.convert(Q.format,Q.colorSpace),be=r.convert(Q.type),C=E(Q.internalFormat,oe,be,Q.normalized,Q.colorSpace,A.isXRRenderTarget===!0),$=st(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,C,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Y,i.RENDERBUFFER,B.__webglColorRenderbuffer[Y])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Bt(B.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(re){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),nt(i.TEXTURE_CUBE_MAP,M);for(let Y=0;Y<6;Y++)if(M.mipmaps.length>0)for(let Q=0;Q<M.mipmaps.length;Q++)ut(B.__webglFramebuffer[Y][Q],A,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Q);else ut(B.__webglFramebuffer[Y],A,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);T(M)?y(i.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}else if(le){for(let Y=0,Q=j.length;Y<Q;Y++){const oe=j[Y],be=n.get(oe);let C=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(C=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(C,be.__webglTexture),nt(C,oe),ut(B.__webglFramebuffer,A,oe,i.COLOR_ATTACHMENT0+Y,C,0),T(oe)&&y(C)}t.unbindTexture()}else{let Y=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Y=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Y,te.__webglTexture),nt(Y,M),M.mipmaps.length>0)for(let Q=0;Q<M.mipmaps.length;Q++)ut(B.__webglFramebuffer[Q],A,M,i.COLOR_ATTACHMENT0,Y,Q);else ut(B.__webglFramebuffer,A,M,i.COLOR_ATTACHMENT0,Y,0);T(M)?y(Y):M.mipmaps.length>0&&i.texParameteri(Y,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&K(A)}function D(A){const M=A.textures;for(let B=0,te=M.length;B<te;B++){const j=M[B];if(T(j)&&j.mipmapsAutoUpdate===!0){const re=w(A),le=n.get(j).__webglTexture;t.bindTexture(re,le),y(re),t.unbindTexture()}}}const wt=[];function it(A){if(A.samples>0){if(ae(A)===!1){const M=A.textures,B=A.width,te=A.height;let j=i.COLOR_BUFFER_BIT;const re=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=n.get(A),Y=M.length>1;if(Y)for(let oe=0;oe<M.length;oe++)t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let oe=0;oe<M.length;oe++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),Y){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,le.__webglColorRenderbuffer[oe]);const be=n.get(M[oe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,be,0)}i.blitFramebuffer(0,0,B,te,0,0,B,te,j,i.NEAREST),l===!0&&(wt.length=0,wt.push(i.COLOR_ATTACHMENT0+oe),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&wt.push(re),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,wt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Y)for(let oe=0;oe<M.length;oe++){t.bindFramebuffer(i.FRAMEBUFFER,le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,le.__webglColorRenderbuffer[oe]);const be=n.get(M[oe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,be,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){const M=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function st(A){return Math.min(s.maxSamples,A.samples)}function ae(A){const M=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function At(A){const M=a.render.frame;h.get(A)!==M&&(h.set(A,M),A.update())}function Pe(A,M){const B=A.colorSpace,te=A.format,j=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==tn&&B!==fi&&(Je.getTransfer(B)===ct?(te!==Bn||j!==fn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):at("WebGLTextures: Unsupported texture color space:",B)),M}function Fe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=ke,this.resetTextureUnits=ee,this.getTextureUnits=fe,this.setTextureUnits=Me,this.setTexture2D=ue,this.setTexture2DArray=Se,this.setTexture3D=Ae,this.setTextureCube=pe,this.rebindTextures=xe,this.setupRenderTarget=Ie,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=K,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=ae,this.dispose=G}function gg(i,e){function t(n,s=fi){let r;const a=Je.getTransfer(s);if(n===fn)return i.UNSIGNED_BYTE;if(n===Go)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Xo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Th)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===wh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===yh)return i.BYTE;if(n===Eh)return i.SHORT;if(n===Ps)return i.UNSIGNED_SHORT;if(n===Vo)return i.INT;if(n===Gn)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===Xn)return i.HALF_FLOAT;if(n===Ah)return i.ALPHA;if(n===Rh)return i.RGB;if(n===Bn)return i.RGBA;if(n===ii)return i.DEPTH_COMPONENT;if(n===Kn)return i.DEPTH_STENCIL;if(n===Wo)return i.RED;if(n===Zo)return i.RED_INTEGER;if(n===Di)return i.RG;if(n===$o)return i.RG_INTEGER;if(n===qo)return i.RGBA_INTEGER;if(n===wr||n===Ar||n===Rr||n===Cr)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===wr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===wr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Rr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Cr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===$a||n===qa||n===Ya||n===Qa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===$a)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===qa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ya)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Qa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ka||n===Ja||n===ja||n===eo||n===to||n===Ur||n===no)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ka||n===Ja)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ja)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===eo)return r.COMPRESSED_R11_EAC;if(n===to)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ur)return r.COMPRESSED_RG11_EAC;if(n===no)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===io||n===so||n===ro||n===ao||n===oo||n===lo||n===co||n===ho||n===uo||n===fo||n===po||n===mo||n===go||n===_o)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===io)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===so)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ro)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ao)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===oo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===lo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===co)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ho)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===uo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===fo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===po)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===mo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===go)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===_o)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===vo||n===xo||n===Mo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===vo)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===xo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Mo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===So||n===bo||n===Nr||n===yo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===So)return r.COMPRESSED_RED_RGTC1_EXT;if(n===bo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Nr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===as?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const _g=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vg=`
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

}`;class xg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Gh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Ln({vertexShader:_g,fragmentShader:vg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pn(new ls(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Mg extends Ni{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,g=null;const v=typeof XRWebGLBinding<"u",p=new xg,m={},x=t.getContextAttributes();let T=null,y=null;const w=[],E=[],_=new Be;let b=null,P=null;const R=new An;R.viewport=new Mt;const I=new An;I.viewport=new Mt;const N=[R,I],L=new Rd;let z=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ue=w[q];return ue===void 0&&(ue=new pa,w[q]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(q){let ue=w[q];return ue===void 0&&(ue=new pa,w[q]=ue),ue.getGripSpace()},this.getHand=function(q){let ue=w[q];return ue===void 0&&(ue=new pa,w[q]=ue),ue.getHandSpace()};function Z(q){const ue=E.indexOf(q.inputSource);if(ue===-1)return;const Se=w[ue];Se!==void 0&&(Se.update(q.inputSource,q.frame,c||a),Se.dispatchEvent({type:q.type,data:q.inputSource}))}function O(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",J);for(let q=0;q<w.length;q++){const ue=E[q];ue!==null&&(E[q]=null,w[q].disconnect(ue))}z=null,G=null,p.reset();for(const q in m)delete m[q];if(e.setRenderTarget(T),d=null,u=null,f=null,s=null,y=null,ke.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),P!==null){const q=P.camera;q.fov=P.fov,q.zoom=P.zoom,q.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",O),s.addEventListener("inputsourceschange",J),x.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,Ae=null,pe=null;x.depth&&(pe=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=x.stencil?Kn:ii,Ae=x.stencil?as:Gn);const Le={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Le),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),y=new zn(u.textureWidth,u.textureHeight,{format:Bn,type:fn,depthTexture:new os(u.textureWidth,u.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const Se={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Se),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new zn(d.framebufferWidth,d.framebufferHeight,{format:Bn,type:fn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ke.setContext(s),ke.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function J(q){for(let ue=0;ue<q.removed.length;ue++){const Se=q.removed[ue],Ae=E.indexOf(Se);Ae>=0&&(E[Ae]=null,w[Ae].disconnect(Se))}for(let ue=0;ue<q.added.length;ue++){const Se=q.added[ue];let Ae=E.indexOf(Se);if(Ae===-1){for(let Le=0;Le<w.length;Le++)if(Le>=E.length){E.push(Se),Ae=Le;break}else if(E[Le]===null){E[Le]=Se,Ae=Le;break}if(Ae===-1)break}const pe=w[Ae];pe&&pe.connect(Se)}}function W(q,ue){ue===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ue.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let ue=q.near,Se=q.far;p.texture!==null&&(p.depthNear>0&&(ue=p.depthNear),p.depthFar>0&&(Se=p.depthFar)),L.near=I.near=R.near=ue,L.far=I.far=R.far=Se,(z!==L.near||G!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),z=L.near,G=L.far),L.layers.mask=q.layers.mask|6,R.layers.mask=L.layers.mask&-5,I.layers.mask=L.layers.mask&-3;const Ae=q.parent,pe=L.cameras;W(L,Ae);for(let Le=0;Le<pe.length;Le++)W(pe[Le],Ae);L.projectionMatrix.copy(R.projectionMatrix),L.projectionMatrixInverse.copy(R.projectionMatrixInverse),P===null&&q.isPerspectiveCamera&&(P={camera:q,fov:q.fov,zoom:q.zoom}),ee(q,L,Ae)};function ee(q,ue,Se){Se===null?q.matrix.copy(ue.matrixWorld):(q.matrix.copy(Se.matrixWorld),q.matrix.invert(),q.matrix.multiply(ue.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ue.projectionMatrix),q.projectionMatrixInverse.copy(ue.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=To*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(q){l=q,u!==null&&(u.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(L)},this.getCameraTexture=function(q){return m[q]};let fe=null;function Me(q,ue){if(h=ue.getViewerPose(c||a),g=ue,h!==null){const Se=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let Ae=!1;Se.length!==L.cameras.length&&(L.cameras.length=0,Ae=!0);for(let Re=0;Re<Se.length;Re++){const nt=Se[Re];let pt=null;if(d!==null)pt=d.getViewport(nt);else{const Ut=f.getViewSubImage(u,nt);pt=Ut.viewport,Re===0&&(e.setRenderTargetTextures(y,Ut.colorTexture,Ut.depthStencilTexture),e.setRenderTarget(y))}let Ze=N[Re];Ze===void 0&&(Ze=new An,Ze.layers.enable(Re),Ze.viewport=new Mt,N[Re]=Ze),Ze.matrix.fromArray(nt.transform.matrix),Ze.matrix.decompose(Ze.position,Ze.quaternion,Ze.scale),Ze.projectionMatrix.fromArray(nt.projectionMatrix),Ze.projectionMatrixInverse.copy(Ze.projectionMatrix).invert(),Ze.viewport.set(pt.x,pt.y,pt.width,pt.height),Re===0&&(L.matrix.copy(Ze.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ae===!0&&L.cameras.push(Ze)}const pe=s.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){f=n.getBinding();const Re=f.getDepthInformation(Se[0]);Re&&Re.isValid&&Re.texture&&p.init(Re,s.renderState)}if(pe&&pe.includes("camera-access")&&v){e.state.unbindTexture(),f=n.getBinding();for(let Re=0;Re<Se.length;Re++){const nt=Se[Re].camera;if(nt){let pt=m[nt];pt||(pt=new Gh,m[nt]=pt);const Ze=f.getCameraImage(nt);pt.sourceTexture=Ze}}}}for(let Se=0;Se<w.length;Se++){const Ae=E[Se],pe=w[Se];Ae!==null&&pe!==void 0&&pe.update(Ae,ue,c||a)}fe&&fe(q,ue),ue.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ue}),g=null}const ke=new Yh;ke.setAnimationLoop(Me),this.setAnimationLoop=function(q){fe=q},this.dispose=function(){}}}const Sg=new ft,au=new Oe;au.set(-1,0,0,0,1,0,0,0,1);function bg(i,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Xh(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,x,T,y){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(p,m):m.isMeshLambertMaterial?(r(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(p,m),f(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(p,m),u(p,m),m.isMeshPhysicalMaterial&&d(p,m,y)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),v(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,x,T):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===sn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===sn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const x=e.get(m),T=x.envMap,y=x.envMapRotation;T&&(p.envMap.value=T,p.envMapRotation.value.setFromMatrix4(Sg.makeRotationFromEuler(y)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(au),p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,x,T){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*x,p.scale.value=T*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function f(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function u(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function d(p,m,x){p.ior.value=m.ior,m.diffuseRoughness>0&&(p.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===sn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.retroreflectivity>0&&(p.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const x=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function yg(i,e,t,n){let s={},r={};function a(x,T){const y=T.program;n.uniformBlockBinding(x,y,s[x.id])}function o(x,T){let y=s[x.id];y===void 0&&(g(x),y=l(x),s[x.id]=y,x.addEventListener("dispose",p));const w=T.program;n.updateUBOMapping(x,w);const E=e.render.frame;r[x.id]!==E&&(c(x),r[x.id]=E)}function l(x){const T=i.createBuffer(),y=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,y,w),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(x){const T=s[x.id],y=x.uniforms,w=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let E=0,_=y.length;E<_;E++){const b=y[E];if(Array.isArray(b))for(let P=0,R=b.length;P<R;P++)h(b[P],E,P,w);else h(b,E,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(x,T,y,w){if(u(x,T,y,w)===!0){const E=x.__offset,_=x.value;if(Array.isArray(_)){let b=0;for(let P=0;P<_.length;P++){const R=_[P],I=v(R,!0);f(R,x.__data,b),b+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,x.__data)}}function f(x,T,y){typeof x=="number"||typeof x=="boolean"?T[y]=x:x.isMatrix3?(T[y]=x.elements[0],T[y+1]=x.elements[1],T[y+2]=x.elements[2],T[y+3]=0,T[y+4]=x.elements[3],T[y+5]=x.elements[4],T[y+6]=x.elements[5],T[y+7]=0,T[y+8]=x.elements[6],T[y+9]=x.elements[7],T[y+10]=x.elements[8],T[y+11]=0):ArrayBuffer.isView(x)?T.set(x.subarray(0,T.length-y),y):x.toArray(T,y)}function u(x,T,y,w){const E=x.value,_=T+"_"+y;if(Array.isArray(E)){w[_]===void 0&&(w[_]=[]);const b=w[_];let P=!1;for(let R=0;R<E.length;R++)d(E[R],b,R)===!0&&(P=!0);return P}return d(E,w,_)}function d(x,T,y){if(T[y]===void 0)return typeof x=="number"||typeof x=="boolean"?T[y]=x:ArrayBuffer.isView(x)?T[y]=x.slice():T[y]=x.clone(),!0;{const w=T[y];if(typeof x=="number"||typeof x=="boolean"){if(w!==x)return T[y]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(w.equals(x)===!1)return w.copy(x),!0}}return!1}function g(x){const T=x.uniforms;let y=0;const w=16;for(let _=0,b=T.length;_<b;_++){const P=Array.isArray(T[_])?T[_]:[T[_]];for(let R=0,I=P.length;R<I;R++){const N=P[R],L=Array.isArray(N.value)?N.value:[N.value],z=Array.isArray(T[_])||Array.isArray(N.value);let G=y;for(let O=0,J=L.length;O<J;O++){const W=L[O],ee=v(W,z),fe=y%w,Me=fe%ee.boundary,ke=fe+Me;y+=Me,ke!==0&&w-ke<ee.storage&&(y+=w-ke),O===0&&(G=y),y+=ee.storage}const Z=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Z((y-G)/Float32Array.BYTES_PER_ELEMENT),N.__offset=G}}const E=y%w;return E>0&&(y+=w-E),x.__size=y,x.__cache={},this}function v(x,T){const y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=16,y.storage=48):x.isMatrix4?(y.boundary=16,y.storage=64):x.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(y.boundary=16,y.storage=x.byteLength):He("WebGLRenderer: Unsupported uniform value type.",x),T===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function p(x){const T=x.target;T.removeEventListener("dispose",p),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function m(){for(const x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:a,update:o,dispose:m}}const Eg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Nn=null;function Tg(){return Nn===null&&(Nn=new kh(Eg,16,16,Di,Xn),Nn.name="DFG_LUT",Nn.minFilter=qt,Nn.magFilter=qt,Nn.wrapS=Jn,Nn.wrapT=Jn,Nn.generateMipmaps=!1,Nn.needsUpdate=!0),Nn}class wg{constructor(e={}){const{canvas:t=kf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=fn}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;const v=d,p=new Set([qo,$o,Zo]),m=new Set([fn,Gn,Ps,as,Go,Xo]),x=new Uint32Array(4),T=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]};let w=null,E=null;const _=[],b=[];let P=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const R=this;let I=!1,N=null,L=null,z=null,G=null;this._outputColorSpace=vn;let Z=0,O=0,J=null,W=-1,ee=null;const fe=new Mt,Me=new Mt;let ke=null;const q=new We(0);let ue=0,Se=t.width,Ae=t.height,pe=1,Le=null,yt=null;const Re=new Mt(0,0,Se,Ae),nt=new Mt(0,0,Se,Ae);let pt=!1;const Ze=new Is,Ut=new Jo;let gt=!1,Kt=!1;const ut=new ft,Bt=new F,Pt=new Mt,K={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let xe=!1;function Ie(){return J===null?pe:1}let D=n;function wt(S,U){return t.getContext(S,U)}let it,st,ae,At,Pe,Fe,A,M,B,te,j,re,le,Y,Q,oe,be,C,$,ne,se,de,me;try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ko}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",ge,!1),D===null){const U="webgl2";if(D=wt(U,S),D===null)throw wt(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}De()}catch(S){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),at("WebGLRenderer: "+S.message),S}function De(){it=new Cm(D),it.init(),se=new gg(D,it),st=new vm(D,it,e,se),ae=new pg(D,it),st.reversedDepthBuffer&&u&&ae.buffers.depth.setReversed(!0),L=D.createFramebuffer(),z=D.createFramebuffer(),G=D.createFramebuffer(),At=new Dm(D),Pe=new eg,Fe=new mg(D,it,ae,Pe,st,se,At),A=new Rm(R),M=new Ld(D),de=new gm(D,M),B=new Lm(D,M,At,de),te=new Um(D,B,M,de,At),C=new Im(D,st,Fe),Q=new xm(Pe),j=new j1(R,A,it,st,de,Q),re=new bg(R,Pe),le=new ng,Y=new lg(it),be=new mm(R,A,ae,te,g,l),oe=new dg(R,te,st),me=new yg(D,At,st,ae),$=new _m(D,it,At),ne=new Pm(D,it,At),At.programs=j.programs,R.capabilities=st,R.extensions=it,R.properties=Pe,R.renderLists=le,R.shadowMap=oe,R.state=ae,R.info=At}v!==fn&&(P=new Fm(v,t.width,t.height,o,s,r));const ie=new Mg(R,D);this.xr=ie,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const S=it.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=it.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(S){S===void 0||S===pe||(pe=S,this.setSize(Se,Ae,!1))},this.getSize=function(S){return S.set(Se,Ae)},this.setSize=function(S,U,X=!0){if(ie.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}Se=S,Ae=U,t.width=Math.floor(S*pe),t.height=Math.floor(U*pe),X===!0&&(t.style.width=S+"px",t.style.height=U+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(Se*pe,Ae*pe).floor()},this.setDrawingBufferSize=function(S,U,X){Se=S,Ae=U,pe=X,t.width=Math.floor(S*X),t.height=Math.floor(U*X),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(v===fn){at("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(fe)},this.getViewport=function(S){return S.copy(Re)},this.setViewport=function(S,U,X,k){S.isVector4?Re.set(S.x,S.y,S.z,S.w):Re.set(S,U,X,k),ae.viewport(fe.copy(Re).multiplyScalar(Ie()).round())},this.getScissor=function(S){return S.copy(nt)},this.setScissor=function(S,U,X,k){S.isVector4?nt.set(S.x,S.y,S.z,S.w):nt.set(S,U,X,k),ae.scissor(Me.copy(nt).multiplyScalar(Ie()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(S){ae.setScissorTest(pt=S)},this.setOpaqueSort=function(S){Le=S},this.setTransparentSort=function(S){yt=S},this.getClearColor=function(S){return S.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,X=!0){let k=0;if(S){let V=!1;if(J!==null){const ce=J.texture.format;V=p.has(ce)}if(V){const ce=J.texture.type,ye=m.has(ce),he=be.getClearColor(),ve=be.getClearAlpha(),Ce=he.r,Ue=he.g,Ye=he.b;ye?(x[0]=Ce,x[1]=Ue,x[2]=Ye,x[3]=ve,D.clearBufferuiv(D.COLOR,0,x)):(T[0]=Ce,T[1]=Ue,T[2]=Ye,T[3]=ve,D.clearBufferiv(D.COLOR,0,T))}else k|=D.COLOR_BUFFER_BIT}U&&(k|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(k|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&D.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),N=S},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),P!==null&&P.dispose(),be.dispose(),le.dispose(),Y.dispose(),Fe.dispose(),Pe.dispose(),A.dispose(),te.dispose(),B.dispose(),de.dispose(),me.dispose(),j.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",xl),ie.removeEventListener("sessionend",Ml),gi.stop()};function ze(S){S.preventDefault(),Hr("WebGLRenderer: Context Lost."),I=!0}function we(){Hr("WebGLRenderer: Context Restored."),I=!1;const S=At.autoReset,U=oe.enabled,X=oe.autoUpdate,k=oe.needsUpdate,V=oe.type;De(),At.autoReset=S,oe.enabled=U,oe.autoUpdate=X,oe.needsUpdate=k,oe.type=V}function ge(S){at("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Ve(S){const U=S.target;U.removeEventListener("dispose",Ve),Dt(U)}function Dt(S){Sn(S),Pe.remove(S)}function Sn(S){const U=Pe.get(S).programs;U!==void 0&&(U.forEach(function(X){j.releaseProgram(X)}),(S.isShaderMaterial||S.isNodeMaterial)&&j.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,X,k,V,ce){U===null&&(U=K);const ye=V.isMesh&&V.matrixWorld.determinantAffine()<0,he=Au(S,U,X,k,V);ae.setMaterial(k,ye);let ve=X.index,Ce=1;if(k.wireframe===!0){if(ve=B.getWireframeAttribute(X),ve===void 0)return;Ce=2}const Ue=X.drawRange,Ye=X.attributes.position;let Te=Ue.start*Ce,$e=(Ue.start+Ue.count)*Ce;ce!==null&&(Te=Math.max(Te,ce.start*Ce),$e=Math.min($e,(ce.start+ce.count)*Ce)),ve!==null?(Te=Math.max(Te,0),$e=Math.min($e,ve.count)):Ye!=null&&(Te=Math.max(Te,0),$e=Math.min($e,Ye.count));const Rt=$e-Te;if(Rt<0||Rt===1/0)return;de.setup(V,k,he,X,ve);let mt,dt=$;if(ve!==null&&(mt=M.get(ve),dt=ne,dt.setIndex(mt)),V.isMesh)k.wireframe===!0?(ae.setLineWidth(k.wireframeLinewidth*Ie()),dt.setMode(D.LINES)):dt.setMode(D.TRIANGLES);else if(V.isLine){let Gt=k.linewidth;Gt===void 0&&(Gt=1),ae.setLineWidth(Gt*Ie()),V.isLineSegments?dt.setMode(D.LINES):V.isLineLoop?dt.setMode(D.LINE_LOOP):dt.setMode(D.LINE_STRIP)}else V.isPoints?dt.setMode(D.POINTS):V.isSprite&&dt.setMode(D.TRIANGLES);if(V.isBatchedMesh)if(it.get("WEBGL_multi_draw"))dt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Gt=V._multiDrawStarts,Ee=V._multiDrawCounts,Jt=V._multiDrawCount,rt=ve?M.get(ve).bytesPerElement:1,_i=Pe.get(k).currentProgram.getUniforms();for(let Xt=0;Xt<Jt;Xt++)_i.setValue(D,"_gl_DrawID",Xt),dt.render(Gt[Xt]/rt,Ee[Xt])}else if(V.isInstancedMesh)dt.renderInstances(Te,Rt,V.count);else if(X.isInstancedBufferGeometry){const Gt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ee=Math.min(X.instanceCount,Gt);dt.renderInstances(Te,Rt,Ee)}else dt.render(Te,Rt)};function vl(S,U,X,k){N!==null&&S.isNodeMaterial&&N.setObject(k,S),gt===!0&&Q.setState(S,X,!1),S.transparent===!0&&S.side===Qn&&S.forceSinglePass===!1?(S.side=sn,S.needsUpdate=!0,fs(S,U,k),S.side=Li,S.needsUpdate=!0,fs(S,U,k),S.side=Qn):fs(S,U,k)}this.compile=function(S,U,X=null){X===null&&(X=S),N!==null&&N.renderStart(S,U,X),E=Y.get(X),E.init(U),b.push(E),X.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(E.pushLight(V),V.castShadow&&E.pushShadow(V))}),S!==X&&S.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(E.pushLight(V),V.castShadow&&E.pushShadow(V))}),E.setupLights(),N!==null&&N.updateLights(E.state.lightsArray),Kt=this.localClippingEnabled,gt=Q.init(this.clippingPlanes,Kt),gt===!0&&Q.setGlobalState(this.clippingPlanes,U),N!==null&&oe.render(E.state.shadowsArray,X,U);const k=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ce=V.material;if(ce)if(Array.isArray(ce))for(let ye=0;ye<ce.length;ye++){const he=ce[ye];vl(he,X,U,V),k.add(he)}else vl(ce,X,U,V),k.add(ce)}),E=b.pop(),N!==null&&N.renderEnd(),k},this.compileAsync=function(S,U,X=null){const k=this.compile(S,U,X);return new Promise(V=>{function ce(){if(k.forEach(function(ye){const ve=Pe.get(ye).currentProgram;(ve===void 0||ve.isReady())&&k.delete(ye)}),k.size===0){V(S);return}setTimeout(ce,10)}it.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let Qr=null;function Tu(S){Qr&&Qr(S)}function xl(){gi.stop()}function Ml(){gi.start()}const gi=new Yh;gi.setAnimationLoop(Tu),typeof self<"u"&&gi.setContext(self),this.setAnimationLoop=function(S){Qr=S,ie.setAnimationLoop(S),S===null?gi.stop():gi.start()},ie.addEventListener("sessionstart",xl),ie.addEventListener("sessionend",Ml),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){at("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;N!==null&&N.renderStart(S,U);const X=ie.enabled===!0&&ie.isPresenting===!0,k=P!==null&&(J===null||X)&&P.begin(R,J);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(U),U=ie.getCamera()),S.isScene===!0&&S.onBeforeRender(R,S,U,J),E=Y.get(S,b.length),E.init(U),E.state.textureUnits=Fe.getTextureUnits(),b.push(E),ut.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Ut.setFromArrayCamera(U):Ze.setFromProjectionMatrix(ut,Cn,U.reversedDepth),Kt=this.localClippingEnabled,gt=Q.init(this.clippingPlanes,Kt),w=le.get(S,_.length),w.init(),_.push(w),this.info.render.frame++,ie.enabled===!0&&ie.isPresenting===!0){const ye=R.xr.getDepthSensingMesh();ye!==null&&Kr(ye,U,-1/0,R.sortObjects)}Kr(S,U,0,R.sortObjects),w.finish(),N!==null&&N.updateLights(E.state.lightsArray),R.sortObjects===!0&&w.sort(Le,yt),xe=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,xe&&be.addToRenderList(w,S),this.info.autoReset===!0&&this.info.reset(),gt===!0&&Q.beginShadows();const V=E.state.shadowsArray;if(oe.render(V,S,U),gt===!0&&Q.endShadows(),(k&&P.hasRenderPass())===!1){const ye=w.opaque,he=w.transmissive;if(E.setupLights(),U.isArrayCamera){const ve=U.cameras;if(he.length>0)for(let Ce=0,Ue=ve.length;Ce<Ue;Ce++){const Ye=ve[Ce];bl(ye,he,S,Ye)}xe&&be.render(S);for(let Ce=0,Ue=ve.length;Ce<Ue;Ce++){const Ye=ve[Ce];Sl(w,S,Ye,Ye.viewport)}}else he.length>0&&bl(ye,he,S,U),xe&&be.render(S),Sl(w,S,U)}J!==null&&O===0&&(Fe.updateMultisampleRenderTarget(J),Fe.updateRenderTargetMipmap(J)),k&&P.end(R),S.isScene===!0&&S.onAfterRender(R,S,U),de.resetDefaultState(),W=-1,ee=null,b.pop(),b.length>0?(E=b[b.length-1],Fe.setTextureUnits(E.state.textureUnits),gt===!0&&Q.setGlobalState(R.clippingPlanes,E.state.camera)):E=null,_.pop(),_.length>0?w=_[_.length-1]:w=null,N!==null&&N.renderEnd()};function Kr(S,U,X,k){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)E.pushLight(S),S.castShadow&&E.pushShadow(S);else if(S.isSprite){const ye=U.isArrayCamera?Ut:Ze;if(!S.frustumCulled||S.intersectsFrustum(ye)){k&&Pt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ut);const he=te.update(S),ve=S.material;ve.visible&&w.push(S,he,ve,X,Pt.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){const ye=U.isArrayCamera?Ut:Ze;if(!S.frustumCulled||S.intersectsFrustum(ye)){const he=te.update(S),ve=S.material;if(k&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Pt.copy(S.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Pt.copy(he.boundingSphere.center)),Pt.applyMatrix4(S.matrixWorld).applyMatrix4(ut)),Array.isArray(ve)){const Ce=he.groups;for(let Ue=0,Ye=Ce.length;Ue<Ye;Ue++){const Te=Ce[Ue],$e=ve[Te.materialIndex];$e&&$e.visible&&w.push(S,he,$e,X,Pt.z,Te,U)}}else ve.visible&&w.push(S,he,ve,X,Pt.z,null,U)}}}const ce=S.children;for(let ye=0,he=ce.length;ye<he;ye++)Kr(ce[ye],U,X,k)}function Sl(S,U,X,k){const{opaque:V,transmissive:ce,transparent:ye}=S;E.setupLightsView(X),gt===!0&&Q.setGlobalState(R.clippingPlanes,X),k&&ae.viewport(fe.copy(k)),V.length>0&&Os(V,U,X),ce.length>0&&Os(ce,U,X),ye.length>0&&Os(ye,U,X),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function bl(S,U,X,k){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[k.id]===void 0){const Te=it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[k.id]=new zn(1,1,{generateMipmaps:!0,type:Te?Xn:fn,minFilter:rs,samples:Math.max(4,st.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Je.workingColorSpace})}const ce=E.state.transmissionRenderTarget[k.id],ye=k.viewport||fe;ce.setSize(ye.z*R.transmissionResolutionScale,ye.w*R.transmissionResolutionScale);const he=R.getRenderTarget(),ve=R.getActiveCubeFace(),Ce=R.getActiveMipmapLevel();R.setRenderTarget(ce),R.getClearColor(q),ue=R.getClearAlpha(),ue<1&&R.setClearColor(16777215,.5),R.clear(),xe&&be.render(X);const Ue=R.toneMapping;R.toneMapping=ti;const Ye=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),E.setupLightsView(k),gt===!0&&Q.setGlobalState(R.clippingPlanes,k),Os(S,X,k),Fe.updateMultisampleRenderTarget(ce),Fe.updateRenderTargetMipmap(ce),it.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let $e=0,Rt=U.length;$e<Rt;$e++){const mt=U[$e],{object:dt,geometry:Gt,material:Ee,group:Jt}=mt;if(Ee.side===Qn&&dt.layers.test(k.layers)){const rt=Ee.side;Ee.side=sn,Ee.needsUpdate=!0,yl(dt,X,k,Gt,Ee,Jt),Ee.side=rt,Ee.needsUpdate=!0,Te=!0}}Te===!0&&(Fe.updateMultisampleRenderTarget(ce),Fe.updateRenderTargetMipmap(ce))}R.setRenderTarget(he,ve,Ce),R.setClearColor(q,ue),Ye!==void 0&&(k.viewport=Ye),R.toneMapping=Ue}function Os(S,U,X){const k=U.isScene===!0?U.overrideMaterial:null;for(let V=0,ce=S.length;V<ce;V++){const ye=S[V],{object:he,geometry:ve,group:Ce}=ye;let Ue=ye.material;Ue.allowOverride===!0&&k!==null&&(Ue=k),he.layers.test(X.layers)&&yl(he,U,X,ve,Ue,Ce)}}function yl(S,U,X,k,V,ce){N!==null&&V.isNodeMaterial&&N.setObject(S,V),S.onBeforeRender(R,U,X,k,V,ce),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(R,U,X,k,S,ce),V.transparent===!0&&V.side===Qn&&V.forceSinglePass===!1?(V.side=sn,V.needsUpdate=!0,R.renderBufferDirect(X,U,k,V,S,ce),V.side=Li,V.needsUpdate=!0,R.renderBufferDirect(X,U,k,V,S,ce),V.side=Qn):R.renderBufferDirect(X,U,k,V,S,ce),S.onAfterRender(R,U,X,k,V,ce)}function El(S){let U=0;for(const X of S)X.texture!==null&&U++;return U}function fs(S,U,X){U.isScene!==!0&&(U=K);const k=Pe.get(S),V=E.state.lights,ce=E.state.shadowsArray,ye=V.state.version,he=j.getParameters(S,V.state,ce,U,X,E.state.lightProbeGridArray),ve=j.getProgramCacheKey(he);let Ce=k.programs;k.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,k.fog=U.fog;const Ue=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;k.envMap=A.get(S.envMap||k.environment,Ue),k.envMapRotation=k.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Ce===void 0&&(S.addEventListener("dispose",Ve),Ce=new Map,k.programs=Ce,k.programVariants=new Map);let Ye=Ce.get(ve);if(Ye!==void 0){if(k.currentProgram===Ye&&k.lightsStateVersion===ye)return wl(S,he),Ye}else he.uniforms=j.getUniforms(S),N!==null&&S.isNodeMaterial&&N.build(S,X,he),S.onBeforeCompile(he,R),Ye=j.acquireProgram(he,ve),Ce.set(ve,Ye),k.uniforms=he.uniforms;const Te=k.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Te.clippingPlanes=Q.uniform),wl(S,he),k.needsLights=Cu(S),k.lightsStateVersion=ye,k.needsLights&&(Te.ambientLightColor.value=V.state.ambient,Te.sunLights.value=V.state.sun,Te.sunLightShadows.value=V.state.sunShadow,Te.directionalLights.value=V.state.directional,Te.directionalLightShadows.value=V.state.directionalShadow,Te.spotLights.value=V.state.spot,Te.spotLightShadows.value=V.state.spotShadow,Te.rectAreaLights.value=V.state.rectArea,Te.ltc_1.value=V.state.rectAreaLTC1,Te.ltc_2.value=V.state.rectAreaLTC2,Te.pointLights.value=V.state.point,Te.pointLightShadows.value=V.state.pointShadow,Te.hemisphereLights.value=V.state.hemi,Te.sunShadowMatrix.value=V.state.sunShadowMatrix,Te.sunShadowCascade.value=V.state.sunShadowCascade,Te.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Te.spotLightMatrix.value=V.state.spotLightMatrix,Te.spotLightMap.value=V.state.spotLightMap,Te.pointShadowMatrix.value=V.state.pointShadowMatrix),k.numLightProbeGrids=El(E.state.lightProbeGridArray),k.currentProgram=Ye,k.uniformsList=null,Ye}function wu(S,U,X,k,V){const ce=Pe.get(S),ye=ce.currentProgram.id+","+k+","+V;let he=ce.programVariants.get(ye);return he===void 0?(he=fs(S,U,X),ce.programVariants.set(ye,he)):(ce.currentProgram=he,ce.uniformsList=null,ce.outputColorSpace=k,ce.toneMapping=V),he}function Tl(S){if(S.uniformsList===null){const U=S.currentProgram.getUniforms();S.uniformsList=Lr.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function wl(S,U){const X=Pe.get(S);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function Au(S,U,X,k,V){U.isScene!==!0&&(U=K),Fe.resetTextureUnits();const ce=U.fog,ye=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?U.environment:null,he=J===null?R.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Je.workingColorSpace,ve=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Ce=A.get(k.envMap||ye,ve),Ue=k.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ye=!!X.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Te=!!X.morphAttributes.position,$e=!!X.morphAttributes.normal,Rt=!!X.morphAttributes.color;let mt=ti;k.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(mt=R.toneMapping);const dt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Gt=dt!==void 0?dt.length:0,Ee=Pe.get(k),Jt=E.state.lights;if(gt===!0&&(Kt===!0||S!==ee)){const _t=S===ee&&k.id===W;Q.setState(k,S,_t)}let rt=!1,_i=!1;k.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Jt.state.version||V.isBatchedMesh&&Ee.batching===!1||!V.isBatchedMesh&&Ee.batching===!0||V.isBatchedMesh&&Ee.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Ee.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Ee.instancing===!1||!V.isInstancedMesh&&Ee.instancing===!0||V.isSkinnedMesh&&Ee.skinning===!1||!V.isSkinnedMesh&&Ee.skinning===!0||V.isInstancedMesh&&Ee.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ee.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ee.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ee.instancingMorph===!1&&V.morphTexture!==null||Ee.envMap!==Ce||k.fog===!0&&Ee.fog!==ce||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Q.numPlanes||Ee.numIntersection!==Q.numIntersection)||Ee.vertexAlphas!==Ue||Ee.vertexTangents!==Ye||Ee.morphTargets!==Te||Ee.morphNormals!==$e||Ee.morphColors!==Rt||Ee.morphTargetsCount!==Gt||Ee.numLightProbeGrids!==El(E.state.lightProbeGridArray)?rt=!0:(Ee.outputColorSpace!==he||Ee.toneMapping!==mt)&&(_i=!0):(rt=!0,Ee.__version=k.version);let Xt=Ee.currentProgram;(rt===!0||_i===!0)&&(Xt=_i===!0?wu(k,U,V,he,mt):fs(k,U,V),N&&k.isNodeMaterial&&N.onUpdateProgram(k,Xt,Ee));let Hs=!1,ai=!1,vi=!1;const tt=Xt.getUniforms(),kt=Ee.uniforms;if(ae.useProgram(Xt.program)&&(Hs=!0,ai=!0,vi=!0),k.id!==W&&(W=k.id,ai=!0),Hs||ee!==S){ae.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),tt.setValue(D,"projectionMatrix",S.projectionMatrix),tt.setValue(D,"viewMatrix",S.matrixWorldInverse);const Nt=tt.map.cameraPosition;Nt!==void 0&&Nt.setValue(D,Bt.setFromMatrixPosition(S.matrixWorld)),st.logarithmicDepthBuffer&&tt.setValue(D,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&tt.setValue(D,"isOrthographic",S.isOrthographicCamera===!0),ee!==S&&(ee=S,ai=!0,vi=!0)}if(Ee.needsLights&&(Jt.state.sunShadowMap.length>0&&tt.setValue(D,"sunShadowMap",Jt.state.sunShadowMap,Fe),Jt.state.directionalShadowMap.length>0&&tt.setValue(D,"directionalShadowMap",Jt.state.directionalShadowMap,Fe),Jt.state.spotShadowMap.length>0&&tt.setValue(D,"spotShadowMap",Jt.state.spotShadowMap,Fe),Jt.state.pointShadowMap.length>0&&tt.setValue(D,"pointShadowMap",Jt.state.pointShadowMap,Fe)),V.isSkinnedMesh){tt.setOptional(D,V,"bindMatrix"),tt.setOptional(D,V,"bindMatrixInverse");const _t=V.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),tt.setValue(D,"boneTexture",_t.boneTexture,Fe))}V.isBatchedMesh&&(tt.setOptional(D,V,"batchingTexture"),tt.setValue(D,"batchingTexture",V._matricesTexture,Fe),tt.setOptional(D,V,"batchingIdTexture"),tt.setValue(D,"batchingIdTexture",V._indirectTexture,Fe),tt.setOptional(D,V,"batchingColorTexture"),V._colorsTexture!==null&&tt.setValue(D,"batchingColorTexture",V._colorsTexture,Fe));const bn=X.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&C.update(V,X,Xt),(ai||Ee.receiveShadow!==V.receiveShadow)&&(Ee.receiveShadow=V.receiveShadow,tt.setValue(D,"receiveShadow",V.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&U.environment!==null&&(kt.envMapIntensity.value=U.environmentIntensity),kt.dfgLUT!==void 0&&(kt.dfgLUT.value=Tg()),ai){if(tt.setValue(D,"toneMappingExposure",R.toneMappingExposure),Ee.needsLights&&Ru(kt,vi),ce&&k.fog===!0&&re.refreshFogUniforms(kt,ce),re.refreshMaterialUniforms(kt,k,pe,Ae,E.state.transmissionRenderTarget[S.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const _t=y;let Nt=0;for(const Pn of E.state.lightProbeGridArray)Pn.texture!==null&&(_t.textures[Nt]=Pn.texture,_t.min[Nt]=Pn.boundingBox.min,_t.max[Nt]=Pn.boundingBox.max,_t.resolution[Nt]=Pn.resolution,_t.intensity[Nt]=Pn.intensity,Nt++);for(const Pn in _t)_t[Pn].length=Nt;kt.probesSH.value=_t.textures,kt.probesMin.value=_t.min,kt.probesMax.value=_t.max,kt.probesResolution.value=_t.resolution,kt.probesIntensity.value=_t.intensity}Lr.upload(D,Tl(Ee),kt,Fe)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Lr.upload(D,Tl(Ee),kt,Fe),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&tt.setValue(D,"center",V.center),tt.setValue(D,"modelViewMatrix",V.modelViewMatrix),tt.setValue(D,"normalMatrix",V.normalMatrix),tt.setValue(D,"modelMatrix",V.matrixWorld),k.uniformsGroups!==void 0){const _t=k.uniformsGroups;for(let Nt=0,Pn=_t.length;Nt<Pn;Nt++){const Rl=_t[Nt];me.update(Rl,Xt),me.bind(Rl,Xt)}}return Xt}function Ru(S,U){S.ambientLightColor.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function Cu(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return Z},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(S,U,X){const k=Pe.get(S);k.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Pe.get(S.texture).__webglTexture=U,Pe.get(S.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:X,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){const X=Pe.get(S);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,X=0){J=S,Z=U,O=X;let k=null,V=!1,ce=!1;if(S){const he=Pe.get(S);if(he.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(D.FRAMEBUFFER,he.__webglFramebuffer),fe.copy(S.viewport),Me.copy(S.scissor),ke=S.scissorTest,ae.viewport(fe),ae.scissor(Me),ae.setScissorTest(ke),W=-1;return}else if(he.__webglFramebuffer===void 0)Fe.setupRenderTarget(S);else if(he.__hasExternalTextures)Fe.rebindTextures(S,Pe.get(S.texture).__webglTexture,Pe.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Ue=S.depthTexture;if(he.__boundDepthTexture!==Ue){if(Ue!==null&&Pe.has(Ue)&&(S.width!==Ue.image.width||S.height!==Ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Fe.setupDepthRenderbuffer(S)}}const ve=S.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ce=!0);const Ce=Pe.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ce[U])?k=Ce[U][X]:k=Ce[U],V=!0):S.samples>0&&Fe.useMultisampledRTT(S)===!1?k=Pe.get(S).__webglMultisampledFramebuffer:Array.isArray(Ce)?k=Ce[X]:k=Ce,fe.copy(S.viewport),Me.copy(S.scissor),ke=S.scissorTest}else fe.copy(Re).multiplyScalar(pe).round(),Me.copy(nt).multiplyScalar(pe).round(),ke=pt;if(X!==0&&(k=L),ae.bindFramebuffer(D.FRAMEBUFFER,k)&&ae.drawBuffers(S,k),ae.viewport(fe),ae.scissor(Me),ae.setScissorTest(ke),V){const he=Pe.get(S.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+U,he.__webglTexture,X)}else if(ce){const he=U;for(let ve=0;ve<S.textures.length;ve++){const Ce=Pe.get(S.textures[ve]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+ve,Ce.__webglTexture,X,he)}}else if(S!==null&&X!==0){const he=Pe.get(S.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,he.__webglTexture,X)}W=-1};function Al(S){const U=Pe.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=st.textureFormatReadable(S.format),U.__typeReadable=st.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,X,k,V,ce,ye,he=0){if(!(S&&S.isWebGLRenderTarget)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Pe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve){const Ce=ae.getBoundFramebuffer(D.READ_FRAMEBUFFER);ae.bindFramebuffer(D.READ_FRAMEBUFFER,ve);try{const Ue=S.textures[he],Ye=Ue.format,Te=Ue.type;S.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+he);const $e=Al(Ue);if($e.__formatReadable===!1){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if($e.__typeReadable===!1){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-k&&X>=0&&X<=S.height-V&&D.readPixels(U,X,k,V,se.convert(Ye),se.convert(Te),ce)}finally{ae.bindFramebuffer(D.READ_FRAMEBUFFER,Ce)}}},this.readRenderTargetPixelsAsync=async function(S,U,X,k,V,ce,ye,he=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Pe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve)if(U>=0&&U<=S.width-k&&X>=0&&X<=S.height-V){const Ce=ae.getBoundFramebuffer(D.READ_FRAMEBUFFER);ae.bindFramebuffer(D.READ_FRAMEBUFFER,ve);const Ue=S.textures[he],Ye=Ue.format,Te=Ue.type;S.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+he);const $e=Al(Ue);if($e.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if($e.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Rt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Rt),D.bufferData(D.PIXEL_PACK_BUFFER,ce.byteLength,D.STREAM_READ),D.readPixels(U,X,k,V,se.convert(Ye),se.convert(Te),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(D.READ_FRAMEBUFFER,Ce);const mt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await zf(D,mt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Rt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ce),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(Rt),D.deleteSync(mt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,X=0){const k=Math.pow(2,-X),V=Math.floor(S.image.width*k),ce=Math.floor(S.image.height*k),ye=U!==null?U.x:0,he=U!==null?U.y:0;Fe.setTexture2D(S,0),ae.activeTexture(D.TEXTURE0),D.copyTexSubImage2D(D.TEXTURE_2D,X,0,0,ye,he,V,ce),ae.unbindTexture()},this.copyTextureToTexture=function(S,U,X=null,k=null,V=0,ce=0){let ye,he,ve,Ce,Ue,Ye,Te,$e,Rt;const mt=S.isCompressedTexture?S.mipmaps[ce]:S.image;if(X!==null)ye=X.max.x-X.min.x,he=X.max.y-X.min.y,ve=X.isBox3?X.max.z-X.min.z:1,Ce=X.min.x,Ue=X.min.y,Ye=X.isBox3?X.min.z:0;else{const tt=Math.pow(2,-V);ye=Math.floor(S.width*tt),he=Math.floor(S.height*tt),S.isDataArrayTexture?ve=mt.depth:S.isData3DTexture?ve=Math.floor(mt.depth*tt):ve=1,Ce=0,Ue=0,Ye=0}k!==null?(Te=k.x,$e=k.y,Rt=k.z):(Te=0,$e=0,Rt=0);const dt=se.convert(U.format),Gt=se.convert(U.type);let Ee;U.isData3DTexture?(Fe.setTexture3D(U,0),Ee=D.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Fe.setTexture2DArray(U,0),Ee=D.TEXTURE_2D_ARRAY):(Fe.setTexture2D(U,0),Ee=D.TEXTURE_2D),ae.activeTexture(D.TEXTURE0),ae.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,U.flipY),ae.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),ae.pixelStorei(D.UNPACK_ALIGNMENT,U.unpackAlignment);const Jt=ae.getParameter(D.UNPACK_ROW_LENGTH),rt=ae.getParameter(D.UNPACK_IMAGE_HEIGHT),_i=ae.getParameter(D.UNPACK_SKIP_PIXELS),Xt=ae.getParameter(D.UNPACK_SKIP_ROWS),Hs=ae.getParameter(D.UNPACK_SKIP_IMAGES);ae.pixelStorei(D.UNPACK_ROW_LENGTH,mt.width),ae.pixelStorei(D.UNPACK_IMAGE_HEIGHT,mt.height),ae.pixelStorei(D.UNPACK_SKIP_PIXELS,Ce),ae.pixelStorei(D.UNPACK_SKIP_ROWS,Ue),ae.pixelStorei(D.UNPACK_SKIP_IMAGES,Ye);const ai=S.isDataArrayTexture||S.isData3DTexture,vi=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){const tt=Pe.get(S),kt=Pe.get(U),bn=Pe.get(tt.__renderTarget),_t=Pe.get(kt.__renderTarget);ae.bindFramebuffer(D.READ_FRAMEBUFFER,bn.__webglFramebuffer),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let Nt=0;Nt<ve;Nt++)ai&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pe.get(S).__webglTexture,V,Ye+Nt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pe.get(U).__webglTexture,ce,Rt+Nt)),D.blitFramebuffer(Ce,Ue,Ce+ye,Ue+he,Te,$e,Te+ye,$e+he,D.DEPTH_BUFFER_BIT,D.NEAREST);ae.bindFramebuffer(D.READ_FRAMEBUFFER,null),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Pe.has(S)){const tt=Pe.get(S),kt=Pe.get(U);ae.bindFramebuffer(D.READ_FRAMEBUFFER,z),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,G);for(let bn=0;bn<ve;bn++)ai?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,tt.__webglTexture,V,Ye+bn):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,tt.__webglTexture,V),vi?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,kt.__webglTexture,ce,Rt+bn):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,kt.__webglTexture,ce),V!==0?D.blitFramebuffer(Ce,Ue,Ce+ye,Ue+he,Te,$e,Te+ye,$e+he,D.COLOR_BUFFER_BIT,D.NEAREST):vi?D.copyTexSubImage3D(Ee,ce,Te,$e,Rt+bn,Ce,Ue,ye,he):D.copyTexSubImage2D(Ee,ce,Te,$e,Ce,Ue,ye,he);ae.bindFramebuffer(D.READ_FRAMEBUFFER,null),ae.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else vi?S.isDataTexture||S.isData3DTexture?D.texSubImage3D(Ee,ce,Te,$e,Rt,ye,he,ve,dt,Gt,mt.data):U.isCompressedArrayTexture?D.compressedTexSubImage3D(Ee,ce,Te,$e,Rt,mt.width,mt.height,ve,dt,mt.data):D.texSubImage3D(Ee,ce,Te,$e,Rt,ye,he,ve,dt,Gt,mt):S.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ce,Te,$e,ye,he,dt,Gt,mt.data):S.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ce,Te,$e,mt.width,mt.height,dt,mt.data):D.texSubImage2D(D.TEXTURE_2D,ce,Te,$e,ye,he,dt,Gt,mt);ae.pixelStorei(D.UNPACK_ROW_LENGTH,Jt),ae.pixelStorei(D.UNPACK_IMAGE_HEIGHT,rt),ae.pixelStorei(D.UNPACK_SKIP_PIXELS,_i),ae.pixelStorei(D.UNPACK_SKIP_ROWS,Xt),ae.pixelStorei(D.UNPACK_SKIP_IMAGES,Hs),ce===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&D.generateMipmap(Ee),ae.unbindTexture()},this.initRenderTarget=function(S){Pe.get(S).__webglFramebuffer===void 0&&Fe.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Fe.setTextureCube(S,0):S.isData3DTexture?Fe.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Fe.setTexture2DArray(S,0):Fe.setTexture2D(S,0),ae.unbindTexture()},this.resetState=function(){Z=0,O=0,J=null,ae.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(e),t.unpackColorSpace=Je._getUnpackColorSpace()}}function Oc(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new cn;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){const f=i[h];let u=0,d=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in f.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(f.attributes[g]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in f.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(f.morphAttributes[g]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=f.index.count;else if(f.attributes.position!==void 0)g=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(t){let h=0;const f=[];for(let u=0;u<i.length;++u){const d=i[u].index;for(let g=0;g<d.count;++g)f.push(d.getX(g)+h);h+=i[u].attributes.position.count}l.setIndex(f)}for(const h in r){const f=Hc(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,f)}for(const h in a){const f=a[h][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<f;++u){const d=[];for(let v=0;v<a[h].length;++v)d.push(a[h][v][u]);const g=Hc(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function Hc(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const f=h.isInterleavedBufferAttribute?dn:h.gpuType;if(s===-1&&(s=f),s!==f)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const a=new e(r),o=new Vn(a,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const f=l/t;for(let u=0,d=h.count;u<d;u++)for(let g=0;g<t;g++){const v=h.getComponent(u,g);o.setComponent(u+f,g,v)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}const Ag=new Float64Array(1);new Int32Array(Ag.buffer);const Tt=Math.PI,et=Tt/2,Mn=2*Tt,Ke=[-1,1],Lo=36,Po=92,rl=89,Rg=74,Cg=72,al=85,pr={1:{sky:["#4AA4E6","#9AD5F7","#FFE4A3","#fffdf0","#d6ecfb"],fog:16111264,sand:14988404,cliff:[12343089,14248760,15238475,13196339,16101741],mesa:[12078628,13525302,14248760,15038276,16360543],far:[14248760,14383167],rocks:[11884081,14317893,13465415,15906935],cactus:[5408054,6003258,8960062,11784017],fence:[8471591,15314792,11956286],grass:[12951610,9932852]},2:{sky:["#3B9ED8","#7adeef","#FFE8B5","#fffdec","#b9e8ed"],fog:16771253,sand:15517576,cliff:[10705956,13204011,14654274,12086314,16763504],mesa:[10114332,11627047,13204011,14654274,15971933],far:[13204011,13863478],rocks:[9983269,14192951,11428913,16765824],cactus:[4681819,6723193,10009467,12834970],fence:[8537372,16764805,10708020],grass:[12232791,9672020]},3:{sky:["#5C6BC0","#F48FB1","#FFB74D","#ffdbc6","#e0848d"],fog:16764032,sand:14064226,cliff:[9318432,11944492,14048058,10699048,16752463],mesa:[8332826,9974818,11944492,14048058,16220232],far:[11944492,13127991],rocks:[8793893,13521715,11356982,16426848],cactus:[3756356,5731648,9545024,14466138],fence:[6565673,16756564,10048308],grass:[14850370,11691317]},4:{sky:["#374A7A","#E8824E","#FFD580","#ffc580","#bd6863"],fog:16766336,sand:12094819,cliff:[3617859,4867670,6380398,4734536,15243848],mesa:[3025720,4341328,4867670,6380398,15243848],far:[4867670,6380398],rocks:[3420221,6444906,5456980,15243848],cactus:[2373691,3825752,7836499,14988379],fence:[4599862,16297292,7751221],grass:[13931330,9786674]}},Pr=i=>"#"+i.toString(16).padStart(6,"0"),Bc=[.24,.54,.81,.94,1],ol=[0,-1,1],kc=[-.28,.28],Lg=[-.42,0,.42],Pg=[-.5,-.18,.18,.5],zc=[kc,kc,Lg,Pg,[-.48,.48]],Dg=[0,1.03,1.35,1.14,1.49],Vc=[-1.13,1.08],Gc=[.461,-.725],Ig=[.086,.494,1.415,1.874],ou=[.611,1.372],Vt=2367275,Hn=2042167,Et=4608872,Ft=10333889,Vr=14937848,ot=16436245,ri=14124838,ht=16776162,xn=5438207,Ug=9633655,ll=14427686,mn=i=>(i-1)*on,is=i=>(i.visualLaneX??i.lane-1)*on+(i.subX??0),ei=i=>i.kind==="evo_gate"||i.kind==="penalty_gate",Ui=i=>.5+.5*Math.sin(i*Mn*4),cl=i=>i.kind==="boss"?3.68:ei(i)?2.03:i.kind==="brute"?2.1:i.kind==="crystal"?1.72:i.kind==="zombie"?1.3:1.06;function lu(i){const e=i.tutorial.targetEntityId;if(e!==null){for(const t of i.entities)if(t.id===e&&t.alive)return t}return null}const je=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),ln=(i,e)=>(i%e+e)%e,Rn=(i,e,t)=>i+(e-i)*t;function qe(i){const e=Math.sin(i*17.347+13.8)*49312.837;return e-Math.floor(e)}function Ci(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d",{willReadFrequently:!0}));const s=new gd(n);return s.colorSpace=tn,s.anisotropy=i===256?4:1,s}function Ng(i,e){const t=i.createLinearGradient(0,0,0,260);t.addColorStop(0,e[0]),t.addColorStop(.56,e[1]),t.addColorStop(1,e[2]),i.fillStyle=t,i.fillRect(0,0,2048,768);for(let n=0;n<14;n++){i.save(),i.translate(80+n%7*300+(n>6?97:0),65+(n>6?85:0)+qe(n)*35);const s=(.6+.55*qe(n+4))*(n>6?.55:1);i.scale(s,s);for(let r=0;r<2;r++){i.fillStyle=r?e[3]:e[4],i.beginPath();for(const[a,o]of[[-65,20],[-32,37],[4,52],[46,29],[77,15]])i.moveTo(a+o,0),i.arc(a,0,o*(.93+.17*qe(n+a)),Tt,Mn);i.ellipse(0,-1,110,7,0,0,Mn),i.fill(),i.translate(5,-8),i.scale(.94,1)}i.restore()}}function Xc(i){const e=Ci(1024,1024,t=>{if(t.fillStyle=i?"#51535B":"#E4B474",t.fillRect(0,0,1024,1024),i){const n=t.createLinearGradient(0,0,1024,0);for(let s=0;s<=12;s++)n.addColorStop(s/12,"rgba(232,172,108,"+(s%2?.16:.25)+")");t.fillStyle=n,t.fillRect(0,0,1024,1024)}for(let n=0;n<24e3;n++){const s=n>700;t.fillStyle=n%2?"rgba(44,18,24,.085)":"rgba(255,233,174,.11)",t.fillRect(qe(n)*1024,qe(n+55)*1024,s?2:qe(n+3)*(i?5:26),s?2:qe(n+7)*(i?90:7))}if(i){t.fillStyle="#fff8e2";for(const n of Ke){t.fillRect(504+n*476,0,16,1024);const s=512+n*on/2*1024/10.4;t.fillRect(s-10,0,20,462)}}});return e.wrapS=e.wrapT=Ls,e.anisotropy=2,e}function Fg(){return Ci(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);for(const[t,n]of[[0,1],[.27,.58],[.6,.17],[1,0]])e.addColorStop(t,"rgba(255,255,255,"+n+")");i.fillStyle=e,i.fillRect(0,0,128,128)})}const Wc={A:"M0 59 L15 1 H23 L38 59 M7 40 H31",B:"M0 0 V59 H22 Q39 59 38 43 Q38 30 22 29 H0 H22 Q36 29 36 15 Q36 0 22 0 Z",C:"M37 12 Q36 0 19 0 Q0 0 0 18 V41 Q0 59 19 59 Q36 59 37 47",D:"M0 0 V59 H18 Q38 59 38 38 V21 Q38 0 18 0 Z",E:"M36 0 H0 V59 H36 M0 29 H29",F:"M36 0 H0 V59 M0 29 H29",G:"M36 10 Q33 0 18 0 Q0 0 0 17 V42 Q0 59 19 59 Q37 59 37 43 V32 H23",H:"M0 0 V59 M0 29 H37 M37 0 V59",I:"M6 0 H31 M19 0 V59 M6 59 H31",K:"M0 0 V59 M36 0 L0 35 M13 22 L37 59",L:"M0 0 V59 H36",M:"M0 59 V0 L19 35 L38 0 V59",N:"M0 59 V0 L38 59 V0",O:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z",P:"M0 59 V0 H21 Q38 0 38 18 Q38 36 21 36 H0",R:"M0 59 V0 H21 Q38 0 38 17 Q38 33 21 33 H0 M18 33 L38 59",S:"M36 9 Q34 0 18 0 Q0 0 0 14 Q0 25 18 29 Q38 33 38 45 Q38 59 18 59 Q4 59 0 50",T:"M0 0 H38 M19 0 V59",U:"M0 0 V42 Q0 59 19 59 Q38 59 38 42 V0",V:"M0 0 L19 59 L38 0",Y:"M0 0 L19 31 L38 0 M19 31 V59",Z:"M0 0 H38 L0 59 H38",W:"M0 0 L5 59 L19 31 L33 59 L38 0",X:"M0 0 L38 59 M38 0 L0 59",0:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z M5 50 L32 9",1:"M4 12 L21 0 V59 M6 59 H36",2:"M0 12 Q3 0 19 0 Q38 0 38 15 Q38 25 18 39 L0 53 V59 H38",3:"M0 5 Q6 0 19 0 Q37 0 37 14 Q37 29 19 29 H12 H19 Q38 29 38 44 Q38 59 19 59 Q6 59 0 54",4:"M31 59 V0 H24 L0 37 V42 H38",5:"M37 0 H3 L0 27 H19 Q38 27 38 43 Q38 59 19 59 Q6 59 0 53",6:"M36 5 Q30 0 19 0 Q0 0 0 24 V43 Q0 59 19 59 Q38 59 38 43 Q38 27 19 27 H0",7:"M0 0 H38 L11 59",8:"M19 29 Q1 29 1 14 Q1 0 19 0 Q37 0 37 14 Q37 29 19 29 Q0 29 0 44 Q0 59 19 59 Q38 59 38 44 Q38 29 19 29",9:"M1 54 Q7 59 19 59 Q38 59 38 35 V16 Q38 0 19 0 Q0 0 0 16 Q0 32 19 32 H38","-":"M0 29 H38",".":"M19 56 V59","/":"M3 61 L35 -2","+":"M0 29 H38 M19 8 V50","·":"M19 29 V30","!":"M19 0 V35 M19 56 V59",x:"M3 20 L35 58 M3 58 L35 20"};function Og(i,e,t){const n=Math.max(240,i.length*54),s=126,r=e==="callout"?.5:e==="gate"?.7:1;return Ci(n*r,s*r,a=>{a.scale(r,r);const o=e==="gate";if(o)a.fillStyle=i[0]==="-"?"#ff3046":"#38dfff",a.fillRect(0,0,n,s),a.fillStyle=i[0]==="-"?"#710b22":"#082348",a.fillRect(9,9,n-18,s-18);else if(e==="finish"){a.fillStyle="#5a2a21",a.fillRect(0,0,n,s),a.fillStyle="#ffcf64",a.fillRect(5,5,n-10,s-10);const h=a.createLinearGradient(0,0,0,s);h.addColorStop(0,"#fb7643"),h.addColorStop(1,"#aa2b2a"),a.fillStyle=h,a.fillRect(11,11,n-22,s-22)}const l=new Path2D;let c=0;for(const h of i)Wc[h]&&l.addPath(new Path2D(Wc[h]),new DOMMatrix().translate(c,0)),c+=h===" "?31:o?65:60;a.translate(o?26:33,28),a.scale(o?(n-52)/(c-27):(n-66)/(c-22),o?1.18:1.13),o||a.transform(1,0,-.043,1,1,0),a.lineJoin=a.lineCap="round",a.strokeStyle=o?"#020617":"#291e26",a.lineWidth=e==="callout"?29:24,a.translate(0,4),a.stroke(l),a.translate(0,-4),a.stroke(l),a.strokeStyle=Pr(t),a.lineWidth=o?16:14,a.stroke(l)})}const Hg=["fire","stripes","chevron","flag","curtain","star","shift","beacon","reticle","wave","runway","danger","halo","pointer","crack","tracer"];function Bg(i){return Ci(256,256,e=>{switch(i){case"fire":e.lineJoin="round",e.lineWidth=15,e.strokeStyle="#401e21",e.fillStyle="#ffdf36",e.beginPath(),e.moveTo(128,18),e.lineTo(241,227),e.lineTo(15,227),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#53201b",e.fill(new Path2D("M125 202 Q70 189 98 133 L111 158 Q132 134 121 84 Q163 113 145 149 L163 131 Q186 187 125 202"));break;case"runway":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#13eb8d00"],[.05,"#14ff98"],[.075,"#fffcb5"],[.106,"#ffbd12"],[.16,"#22d584"],[.5,"#008d6acf"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,256,256);break}case"danger":{e.fillStyle="#ba0a2d",e.fillRect(0,0,256,256),e.fillStyle="#ff5b1d";for(let t=-128;t<256;t+=128)e.beginPath(),e.moveTo(0,t),e.lineTo(256,t+64),e.lineTo(256,t+126),e.lineTo(0,t+62),e.fill();e.fillStyle="#ffa132",e.fillRect(0,0,8,256),e.fillRect(248,0,8,256);break}case"halo":{const t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(.64,"#ffffff00"),t.addColorStop(.83,"#ffffff6a"),t.addColorStop(.85,"#fff"),t.addColorStop(.913,"#fff"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"pointer":{const t=new Path2D("M18 52 H238 L128 225 Z");e.lineJoin="round",e.lineWidth=31,e.strokeStyle="#54250c",e.stroke(t),e.fillStyle="#ffb800",e.fill(t),e.lineWidth=14,e.strokeStyle="#fff9a7",e.stroke(t),e.fillStyle="#fff",e.fill(new Path2D("M76 83 H180 L128 157 Z"));break}case"crack":{const t=new Path2D("M91 0 L159 66 L113 120 L174 146 L132 177 L166 256 M113 120 L71 103 L0 155 M174 146 L187 90 L256 65");e.strokeStyle="#451c11",e.lineWidth=21,e.stroke(t),e.strokeStyle="#fff5a8",e.lineWidth=6,e.stroke(t);break}case"tracer":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#ffffff00"],[.32,"#ffffff77"],[.41,"#fff"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.beginPath(),e.moveTo(128,256),e.lineTo(0,48),e.quadraticCurveTo(128,-48,256,48),e.fill();break}case"stripes":e.fillStyle="#18181B",e.fillRect(0,0,256,256),e.fillStyle="#FACC15",e.transform(1,0,-.14,1,0,0);for(let t=0;t<320;t+=64)e.fillRect(t,0,34,256);break;case"chevron":e.fillStyle="white",e.fill(new Path2D("M6 136 L128 12 L250 136 V235 L128 111 L6 235 Z"));break;case"shift":{const t=new Path2D("M18 28 H83 L166 128 L83 228 H18 L96 128 Z M110 28 H166 L244 128 L166 228 H110 L190 128 Z");e.lineJoin="round",e.lineWidth=21,e.strokeStyle="#451e0e",e.stroke(t),e.fillStyle="#ffae00",e.fill(t),e.lineWidth=8,e.strokeStyle="#fff878",e.stroke(t);break}case"beacon":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#ff830000"],[.08,"#ff9d00ae"],[.11,"#fff39e"],[.15,"#ffcc00"],[.17,"#ffad004d"],[.5,"#ffc4002d"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,256,256);break}case"reticle":e.translate(128,128),e.beginPath(),e.arc(0,0,82,0,Mn);for(let t=0;t<4;t++)e.moveTo(38,0),e.lineTo(123,0),e.rotate(et);e.lineWidth=33,e.strokeStyle="#803116",e.stroke(),e.lineWidth=21,e.strokeStyle="#ffdb18",e.stroke(),e.lineWidth=7,e.strokeStyle="#fffbc7",e.stroke(),e.fillStyle="#fff8af",e.fillRect(-14,-14,28,28);break;case"wave":{const t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(.65,"#ec103500"),t.addColorStop(.84,"#ff173c"),t.addColorStop(.89,"#ffac00"),t.addColorStop(.93,"#fff4a1"),t.addColorStop(.95,"#ffc012"),t.addColorStop(1,"#ff763500"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"flag":for(let t=0;t<4;t++)for(let n=0;n<4;n++)e.fillStyle=(t+n)%2?"#fff9df":"#221e29",e.fillRect(t*64,n*64,64,64);break;case"curtain":{const t=e.createLinearGradient(0,0,256,0);t.addColorStop(0,"white"),t.addColorStop(.5,"#ffffff32"),t.addColorStop(1,"white"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"star":e.translate(128,128),e.fillStyle="white",e.beginPath();for(let t=0;t<16;t++){const n=t%2?24:t%4?72:126;e.lineTo(Math.sin(t*Tt/8)*n,Math.cos(t*Tt/8)*n)}e.fill()}})}function Zc(i,e){const t=new Ln({uniforms:{haze:{value:e}},vertexShader:`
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
        tint = mix(tint, haze, smoothstep(${Lo}.,124.,-mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"});return i&&(t.side=sn,t.defines={OUTLINE:1}),t}class $c{constructor(e,t,n,s,r){H(this,"matrixRange",{start:0,count:0});H(this,"colorRange",{start:0,count:0});H(this,"surface");H(this,"rim");H(this,"alpha");this.geometry=t;const a=this.surface=new Br(t,n,r);if(a.instanceMatrix.setUsage(ts),a.setColorAt(0,new We),a.instanceColor.setUsage(ts),a.frustumCulled=!1,a.count=0,e.add(a),n.transparent&&(this.alpha=new Ro(new Float32Array(r),1).setUsage(ts),t.setAttribute("opacity",this.alpha),a.renderOrder=n.depthTest?n.blending===Rs?4:1:5),s){const o=this.rim=new Br(t,s,1);o.instanceMatrix=a.instanceMatrix,o.frustumCulled=!1,o.count=0,e.add(o)}}aboveRoad(){this.surface.renderOrder=2}useLambert(e,t){this.alpha||(this.surface.material=e,this.rim&&(this.rim.visible=t))}append(e,t,n=1){const s=this.surface;s.count>=s.instanceMatrix.count||(this.alpha?.setX(s.count,n),s.setMatrixAt(s.count,e),s.setColorAt(s.count++,t))}flush(e){const t=this.surface;this.rim&&(this.rim.count=t.count),t.visible=t.count>0,t.count&&(e&&!this.alpha&&(t.visible=!e.append(t),!t.visible&&!this.rim?.visible)||(this.alpha&&(this.alpha.needsUpdate=!0),this.matrixRange.count=t.count*16,this.colorRange.count=t.count*3,t.instanceMatrix.updateRanges[0]=this.matrixRange,t.instanceColor.updateRanges[0]=this.colorRange,t.instanceMatrix.needsUpdate=t.instanceColor.needsUpdate=!0))}reset(){this.surface.count=0}dispose(){this.alpha&&this.surface.material.dispose(),this.surface.geometry.dispose(),this.surface.dispose(),this.rim?.dispose()}}class kg{constructor(e){H(this,"geometry",new cn);H(this,"material",new Wh({vertexColors:!0}));H(this,"vertices",new ld(new Float32Array(49152*9),9).setUsage(ts));H(this,"indices",new Ko(98304,1).setUsage(ts));H(this,"vertexRange",{start:0,count:0});H(this,"indexRange",{start:0,count:0});this.geometry.setAttribute("position",new ws(this.vertices,3,0)),this.geometry.setAttribute("normal",new ws(this.vertices,3,3)),this.geometry.setAttribute("color",new ws(this.vertices,3,6)),this.geometry.setIndex(this.indices);const t=new pn(this.geometry,this.material);t.frustumCulled=!1,e.add(t)}append(e){const t=e.geometry,n=t.attributes.position.array,s=t.attributes.normal.array,r=t.attributes.color?.array,a=t.index?.array,o=a?a.length:n.length/3,l=e.instanceMatrix.array,c=e.instanceColor.array,h=this.vertices.array,f=this.indices.array;let u=this.vertexRange.count,d=this.indexRange.count;if(u+e.count*n.length*3>h.length||d+e.count*o>f.length)return!1;for(let g=0;g<e.count;g++){const v=u/9;if(a)for(let L=0;L<o;L++)f[d++]=v+a[L];else for(let L=0;L<o;L++)f[d++]=v+L;const p=16*g,m=l[p],x=l[p+1],T=l[p+2],y=l[p+4],w=l[p+5],E=l[p+6],_=l[p+8],b=l[p+9],P=l[p+10],R=1/(m*m+x*x+T*T),I=1/(y*y+w*w+E*E),N=1/(_*_+b*b+P*P);for(let L=0;L<n.length;L+=3){const z=n[L],G=n[L+1],Z=n[L+2];h[u++]=m*z+y*G+_*Z+l[p+12],h[u++]=x*z+w*G+b*Z+l[p+13],h[u++]=T*z+E*G+P*Z+l[p+14];const O=s[L]*R,J=s[L+1]*I,W=s[L+2]*N;h[u++]=m*O+y*J+_*W,h[u++]=x*O+w*J+b*W,h[u++]=T*O+E*J+P*W,h[u++]=r?r[L]:c[3*g],h[u++]=r?r[L+1]:c[3*g+1],h[u++]=r?r[L+2]:c[3*g+2]}}return this.vertexRange.count=u,this.indexRange.count=d,!0}flush(){this.geometry.setDrawRange(0,this.indexRange.count),this.vertices.updateRanges[0]=this.vertexRange,this.indices.updateRanges[0]=this.indexRange,this.vertices.needsUpdate=this.indices.needsUpdate=!0}reset(){this.vertexRange.count=this.indexRange.count=0}dispose(){this.geometry.dispose(),this.material.dispose()}}const zg=new F(0,1,0),cu=Array.from({length:21},(i,e)=>e>10?"+"+(e-10):String(e-10)),hu=i=>cu[je(i,-10,10)+10],hl=Array.from({length:100},(i,e)=>"BOOM! x"+e),uu=["","PHASE 1!","PHASE 2!","PHASE 3!"],fu={zombie:"ZOMBIE",shifter:"STALKER",brute:"BRUTE",boss:"BOSS",barrel:"FUEL",supply_crate:"+POWER",crystal:"PRISM",barricade:"DODGE",evo_gate:"",penalty_gate:""};function Vg(){const i=new Map;for(const t of Hg)i.set(t,Bg(t));function e(t,n,s="callout"){if(!t||i.has(t))return;const r=Og(t,s,n);r.name=t,s==="gate"&&(r.userData.gate=!0),s!=="finish"&&(r.minFilter=qt,r.generateMipmaps=!1),i.set(t,r)}e("FINISH / BOSS",ht,"finish");for(const t of cu)e(t,ht,"gate");for(const t of Object.values(As))e(t,ht,"gate");for(const t of["NICE DODGE!","+POWER","RICOCHET!","OVERDRIVE!","BOSS SHATTERED!"])e(t,ot);e("FLIPPED!",xn),e("POWER DOWN!",16737351);for(const t of hl)e(t,16751158);for(const t of uu)e(t,16767817);for(const t of Object.values(fu))e(t,ht);return i}function Gg(){const i=[],e=[],t=[];for(let a=0;a<8;a++)for(let o=0;o<3;o++)for(let l=0;l<3;l++){const c=a&1<<l?1:-1;i.push(c*(l===o?.5:.399)),e.push(c*(l===o?1:.176))}const n=a=>new F().fromArray(i,3*a);function s(a,o,l){const c=n(a);n(o).sub(c).cross(n(l).sub(c)).dot(c)>0?t.push(a,o,l):t.push(a,l,o)}for(let a=0;a<8;a++){s(3*a,3*a+1,3*a+2);for(let o=0;o<3;o++){const l=(o+1)%3,c=(o+2)%3;if(!(a&1<<o)){const h=3*a,f=3*(a|1<<o);s(h+l,h+c,f+l),s(h+c,f+c,f+l)}if(a===0||a===1<<o){const h=3*a+o,f=3*(1<<l),u=3*(1<<c);s(h,h+f,h+u),s(h+f,h+f+u,h+u)}}}const r=new cn;return r.setAttribute("position",new St(i,3)),r.setAttribute("normal",new St(e,3)),r.setIndex(t),r}function Da(i){const e=i.toNonIndexed();return e.computeVertexNormals(),e}class qc{constructor(e){H(this,"solids");H(this,"models",new Map);H(this,"modelParts");H(this,"lowDetail",!1);H(this,"particlesLeft",0);H(this,"scene",new id);H(this,"camera",new An(52,1,.2,180));H(this,"bars",new Kg);H(this,"viewportHeight",1);H(this,"theme",pr[1]);H(this,"skies",Object.values(pr).map(e=>Ci(2048,768,t=>Ng(t,e.sky))));H(this,"sky",this.skies[0]);H(this,"road",Xc(!0));H(this,"sand",Xc(!1));H(this,"sandTint",new We);H(this,"fog",new Qo(new We().setHex(this.theme.fog,tn),Lo,124));H(this,"paint",Zc(!1,this.fog.color));H(this,"lambert",new Wh);H(this,"terrain",new Ln({vertexColors:!0,uniforms:{haze:{value:this.fog.color}},vertexShader:`
      uniform vec3 haze;
      varying vec3 tint;
      void main() {
        vec3 ambient = mix(vec3(.807,.658,.730),vec3(1.,.956,1.),.5+.5*normal.y);
        float sun = max(0., dot(normal,normalize(vec3(-.64,.9,.46))));
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vec3 light = .79*ambient + .57*sun*vec3(1.,.913,.791);
        tint = mix(color*light,haze,smoothstep(${Lo}.,124.,-p.z));
        gl_Position = projectionMatrix * p;
      }`,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"}));H(this,"strips",[]);H(this,"baking");H(this,"outline",Zc(!0,this.fog.color));H(this,"quad",new ls);H(this,"backdrop",new Ln({uniforms:{sky:{value:this.sky},drift:{value:this.sky.offset},span:{value:this.sky.repeat}},vertexShader:`
      uniform vec2 drift, span;
      varying vec2 tex;
      void main() {
        tex = uv * span + drift;
        gl_Position = vec4(2. * position.xy, 1., 1.);
      }`,fragmentShader:`
      uniform sampler2D sky;
      varying vec2 tex;
      void main() { gl_FragColor = texture2D(sky, tex); }`,depthWrite:!1}));H(this,"maps",Vg());H(this,"stamps",new Map);H(this,"signs",new Map);H(this,"planes",[]);H(this,"used",0);H(this,"batches",[]);H(this,"box",this.batch(new Ii,1e3));H(this,"round",this.batch(Gg(),480));H(this,"ball");H(this,"tube");H(this,"point",this.batch(new Fn(.01,.5,1,7),240));H(this,"stone",this.batch(new el(.61),740,!1));H(this,"mesa",this.batch(Da(new Fn(.435,.51,1,7,1)),460,!1));H(this,"post",this.batch(new Ii,960,!1));H(this,"cactus",this.batch(new Fn(.45,.5,1,7),460,!1));H(this,"tuft",this.batch(new Fn(0,.5,1,4),440,!1));H(this,"gem",this.batch(Da(new Fn(.38,.5,1,6)),180));H(this,"shard",this.batch(Da(new Fn(0,.5,1,6)),240));H(this,"ring",this.batch(new tl(.442,.5,32),80,!1));H(this,"flare",this.batch(new Fn(.5,.5,1,8),640,!1));H(this,"stack",Array.from({length:12},()=>new ft));H(this,"depth",0);H(this,"matrix",new ft);H(this,"rotation",new si);H(this,"q",new Oi);H(this,"size",new F);H(this,"center",new F);H(this,"direction",new F);H(this,"color",new We);H(this,"glowMap",Fg());H(this,"shadeMap",Ci(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.72,"#ffffffdd"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128)}));H(this,"shades",this.particles(this.shadeMap,!1));H(this,"lights",this.particles(this.glowMap,!0));H(this,"sparks",this.particles(this.symbol("star"),!0));H(this,"boltMap",Ci(64,64,e=>{const t=e.createLinearGradient(0,0,0,64);for(const[n,s]of[[0,"#e7730000"],[.22,"#8c3600bd"],[.275,"#763000"],[.32,"#ffb000"],[.39,"#ffe934"],[.424,"#ffffea"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,64,64)}));H(this,"bolts",this.particles(this.boltMap,!1,!0));H(this,"boltStart",new F);H(this,"boltEnd",new F);this.software=e;for(const n of this.skies)n.wrapS=Ls,n.generateMipmaps=!1,n.minFilter=qt;for(const n of["runway","danger","chevron","halo","pointer","tracer"]){const s=this.symbol(n),r=this.particles(s,n==="tracer",!1,n==="tracer"?384:64);this.stamps.set(s,r)}if(this.scene.fog=this.fog,this.ball=this.batch(new nl(.5,e?7:8,e?4:6),600),this.tube=this.batch(new Fn(.5,.5,1,e?10:12),650),this.lowDetail=e,e){this.solids=new kg(this.scene),this.road.anisotropy=this.sand.anisotropy=1;for(const s of this.maps.values())s.anisotropy=1;const n=new Ad(16774630,.57*Tt);n.position.set(-.64,.9,.46),this.scene.add(n,new Ed(16775935,15258846,.79*Tt));for(const s of this.batches)s.useLambert(this.lambert,s===this.round);this.bakeStrip(Do,10,14,-10,46),this.bakeStrip(Do,10,14,46,Rg),this.bakeStrip(Dr,4,28,-10,18),this.bakeStrip(Dr,4,28,18,34),this.bakeStrip(Dr,4,28,34,60);for(const s of[Su,Mu,Oo,fl,gu,mu,Yr,vu,xu,Ho,Io,ul,pu]){this.modelParts=[],s(this);const r=this.batch(Oc(this.modelParts),32,!1);r.useLambert(this.solids.material,!1),this.models.set(s,r)}this.modelParts=void 0;for(const s of["stripes","flag"]){const r=this.symbol(s),a=new Br(this.quad,new Ao({map:r}),32);a.frustumCulled=!1,a.instanceMatrix.setUsage(ts),this.scene.add(a),this.signs.set(r,a)}}const t=new pn(this.quad,this.backdrop);t.frustumCulled=!1,t.renderOrder=5,this.scene.add(t),this.road.repeat.set(1,20),this.sand.repeat.set(4,8);for(let n=0;n<96;n++)this.addPlane()}batch(e,t,n=!0){const s=new $c(this.scene,e,this.paint,n?this.outline:null,t);return this.batches.push(s),s}particles(e,t,n=!1,s=480){const r=new Ln({uniforms:{stamp:{value:e}},vertexShader:`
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
        void main() { gl_FragColor = texture2D(stamp, coord) * tint; }`,transparent:!0,depthWrite:!1,blending:t?Rs:Ri});n&&(r.depthTest=!1);const a=new $c(this.scene,new ls,r,null,n?128:s);return(e===this.symbol("chevron")||e===this.symbol("halo"))&&a.aboveRoad(),this.batches.push(a),a}bakeStrip(e,t,n,s,r){const a=[],o=[];this.baking={parts:a,runs:o};const l=[0],c=(s+r)/2;for(let x=0;x<n+Math.ceil((r-s)/t);x++){this.push(0,0,c-x*t);const T=a.length;for(const w of Ke)e(this,w,x%n,c);this.pop();let y=l[x];for(let w=T;w<a.length;w++)y+=a[w].getAttribute("position").count;l.push(y)}this.baking=void 0;const h=Oc(a),f=h.getAttribute("position"),u=[],d=new F,g=new F,v=new F,p=[0];for(let x=0;x<l.length-1;x++){const T=10+s-x*t;for(let y=l[x];y<l[x+1];y+=3){d.fromBufferAttribute(f,y),g.fromBufferAttribute(f,y+1).sub(d),v.fromBufferAttribute(f,y+2).sub(d);const w=g.cross(v);(w.z>0||w.dot(d)<=2*Math.abs(w.x)+(w.y>0?9:5)*w.y+T*w.z)&&u.push(y,y+1,y+2)}p.push(u.length)}h.deleteAttribute("uv").setIndex(u);const m=new pn(h,this.terrain);m.frustumCulled=!1,m.renderOrder=1,this.scene.add(m),this.strips.push({mesh:m,step:t,count:n,offsets:p,near:s,far:r,runs:o})}setChapter(e){const t=pr[e];if(t===this.theme)return;this.theme=t,this.sky=this.skies[e-1],this.backdrop.uniforms.sky.value=this.sky,this.backdrop.uniforms.drift.value=this.sky.offset,this.backdrop.uniforms.span.value=this.sky.repeat,this.fog.color.setHex(t.fog,tn);const n=this.color.setHex(pr[1].sand,tn),s=this.sandTint.setHex(t.sand,tn);s.setRGB(s.r/n.r,s.g/n.g,s.b/n.b);for(const{mesh:r,runs:a}of this.strips){const o=r.geometry.getAttribute("color");let l=0;for(const{group:c,index:h,count:f}of a){const u=this.color.setHex(t[c][h],tn);for(const d=l+f;l<d;l++)o.setXYZ(l,u.r,u.g,u.b)}o.needsUpdate=!0}}scenery(e){if(!this.software)return Xg(this,e);for(const{mesh:t,step:n,count:s,offsets:r,near:a,far:o}of this.strips){const l=ln(e+a,n*s)-a,c=r[Math.ceil((l+a)/n)],h=r[Math.ceil((l+o)/n)];t.position.z=l,t.geometry.setDrawRange(c,h-c)}}transform(e,t,n,s,r,a,o=0,l=0,c=0){return this.q.setFromEuler(this.rotation.set(o,l,c)),this.matrix.compose(this.center.set(e,t,n),this.q,this.size.set(s,r,a)).premultiply(this.stack[this.depth])}push(e,t,n,s=0,r=0,a=0,o=1){const l=this.transform(e,t,n,o,o,o,s,r,a);this.stack[++this.depth].copy(l)}pop(){this.depth--}model(e){const t=this.stack[this.depth],n=this.software&&(e===Oo||e===Ho||this.camera.position.z-t.elements[14]>23)?this.models.get(e):void 0;n?n.append(t,this.color.setRGB(1,1,1)):e(this)}submit(e,t,n){const s=this.color.setHex(t,tn);if(!this.modelParts)return e.append(n,s);const r=e.geometry.clone().deleteAttribute("uv").applyMatrix4(n),a=r.attributes.position.count;r.index||r.setIndex(Array.from({length:a},(l,c)=>c));const o=new St(a*3,3);for(let l=0;l<a;l++)o.setXYZ(l,s.r,s.g,s.b);r.setAttribute("color",o),this.modelParts.push(r)}land(e,t,n,s,r,a,o,l,c,h=0,f=0,u=0){const d=this.theme[t][n];if(!this.baking)return this.part(e,d,s,r,a,o,l,c,h,f,u);const g=this.transform(s,r,a,o,l,c,h,f,u),v=e.geometry,p=v.index?v.toNonIndexed():v.clone();p.applyMatrix4(g);const m=p.getAttribute("position").count,x=new St(new Float32Array(3*m),3),T=this.color.setHex(d,tn);for(let y=0;y<m;y++)x.setXYZ(y,T.r,T.g,T.b);p.setAttribute("color",x),this.baking.parts.push(p),this.baking.runs.push({group:t,index:n,count:m})}part(e,t,n,s,r,a,o,l,c=0,h=0,f=0){if(!a||!o||!l)return;const u=this.transform(n,s,r,a,o,l,c,h,f),d=this.modelParts?1/0:this.camera.position.z-u.elements[14],g=Math.max(a,o,l)<d*(this.software?.025:.016);e===this.round&&this.software&&Math.min(a,o,l)<.014*d&&(e=this.post),(d>(this.lowDetail?21:36)||g)&&(e===this.round?e=g||d>58?this.post:this.box:e===this.ball?e=this.stone:e===this.tube?e=this.cactus:e===this.point?e=this.tuft:e===this.box&&g&&(e=this.post)),this.submit(e,t,u)}rod(e,t,n,s,r,a,o,l,c=this.tube){this.direction.set(a-n,o-s,l-r);const h=this.direction.length();h<1e-4||(this.q.setFromUnitVectors(zg,this.direction.normalize()),this.center.set((n+a)/2,(s+o)/2,(r+l)/2),this.matrix.compose(this.center,this.q,this.size.set(t*2,h,t*2)).premultiply(this.stack[this.depth]),this.submit(c,e,this.matrix))}addPlane(){const e=new pn(this.quad,new Ao({map:this.shadeMap,transparent:!0,depthWrite:!1}));return e.visible=e.matrixAutoUpdate=!1,this.planes.push(e),this.scene.add(e),e}plane(e,t,n,s,r,a,o=0,l=1,c=16777215,h=!1,f=!1,u=0){const d=e===this.shadeMap?this.shades:e===this.glowMap?this.lights:h&&e===this.symbol("star")?this.sparks:this.stamps.get(e);if(d){const x=this.transform(t,n,s,r,a,1,o,0,u);d.append(x,this.color.setHex(c,tn),l);return}const g=this.signs.get(e);if(g&&g.count<g.instanceMatrix.count){g.setMatrixAt(g.count++,this.transform(t,n,s,r,a,1,o,0,u));return}if(this.used===this.planes.length)return;const v=this.planes[this.used++];v.visible=!0,v.matrix.copy(this.transform(t,n,s,r,a,1,o,0,u)),f&&v.matrix.premultiply(this.camera.matrixWorld),v.matrixWorldNeedsUpdate=!0,v.material.map=e;const p=!e.userData.gate;v.material.fog!==p&&(v.material.fog=p,v.material.needsUpdate=!0);const m=e===this.sand||e===this.road;v.material.transparent=!m,v.material.depthWrite=m,v.material.opacity=h?l*je((89+v.matrix.elements[14])/41):l,v.material.color.setHex(c,tn),e===this.sand&&v.material.color.copy(this.sandTint),v.material.blending=h?Rs:Ri,v.material.depthTest=!f,v.renderOrder=m?e===this.road?3:4:f?6:h?4:2}symbol(e){return this.maps.get(e)}label(e){return this.maps.get(e)}warmTextures(e){for(const t of this.maps.values())e.initTexture(t);for(const t of this.skies)e.initTexture(t);for(const t of[this.sand,this.road,this.shadeMap,this.glowMap,this.boltMap])e.initTexture(t)}bolt(e,t,n,s,r,a,o){const l=this.boltStart.set(e,t,n).applyMatrix4(this.camera.matrixWorldInverse),c=this.boltEnd.set(s,r,a).applyMatrix4(this.camera.matrixWorldInverse);if(l.z>=-.2||c.z>=-.2)return;const h=je(6.8/(-l.z-c.z),.15,.26);l.multiplyScalar(-10/l.z),c.multiplyScalar(-10/c.z);const f=c.x-l.x,u=c.y-l.y,d=this.transform((l.x+c.x)/2,(l.y+c.y)/2,-10,Math.hypot(f,u)+h*.12,h,1,0,0,Math.atan2(u,f)).premultiply(this.camera.matrixWorld);this.bolts.append(d,this.color.setRGB(1,1,1),o)}glow(e,t,n,s,r,a){this.plane(this.glowMap,e,t,n,s,s,0,a,r,!0)}shadow(e,t,n,s,r=.63){this.plane(this.shadeMap,e,.018,t,n,s,-et,r,2365482)}mist(e,t,n,s,r,a){this.takeParticle()&&this.plane(this.shadeMap,e,t,n,s,s,0,a,r)}takeParticle(){return this.particlesLeft===0?!1:(this.particlesLeft--,!0)}begin(e,t){this.bars.begin(),this.particlesLeft=this.software?80:220,this.used=0;for(const s of this.batches)s.reset();for(const s of this.signs.values())s.count=0;const n=this.camera.aspect;this.sky.repeat.x=Math.min(.74,n*.373),this.sky.offset.x=.33-this.sky.repeat.x*.5+e*.003,this.road.offset.y=ln(t/8,1),this.sand.offset.y=ln(t/20,1),this.plane(this.sand,0,-.047,-70,104,160,-et),this.plane(this.road,0,0,-70,10.4,160,-et)}end(){this.solids?.reset();for(const e of this.batches)e.flush(this.solids);this.solids?.flush();for(const e of this.signs.values())e.visible=e.count>0,e.visible&&(e.instanceMatrix.needsUpdate=!0);for(let e=this.used;e<this.planes.length;e++)this.planes[e].visible=!1}dispose(){this.solids?.dispose();for(const e of this.batches)e.dispose();for(const e of this.signs.values())e.material.dispose(),e.dispose();for(const e of this.planes)e.material.dispose();for(const e of[this.road,...this.skies,this.sand,this.glowMap,this.shadeMap,this.boltMap,...this.maps.values()])e.dispose();this.quad.dispose(),this.backdrop.dispose(),this.outline.dispose(),this.paint.dispose(),this.lambert.dispose(),this.terrain.dispose();for(const e of this.strips)e.mesh.geometry.dispose();this.scene.clear()}}function Do(i,e,t,n,s=1/0){const r=i.lowDetail,a=143+t*19+e*97,o=n+e*3,l=17+qe(a)*6,c=5+10.5*qe(a+1);for(let h=0;h<3;h++){const f=e*(l+(h===1?-4:h===2?5:0)),u=h===0?15:h===1?8:13;if((o+i.camera.position.z+u)*s<Math.abs(f)-u*.68-3)continue;const d=c*(h===0?1:h===1?.32+.49*qe(a+3):1.52),g=qe(a+h+5)*.92;if(o>62||r&&(h===2||o>46)){i.land(i.mesa,"far",h===2?1:0,f,d*.5-.3,-o+h*2,u*.77,d+.6,u*(h===0?1.29:.91),.03,g,e*.068);continue}let v=-.4;const p=qe(a+h)<.52?"cliff":"mesa";for(let m=0;m<Bc.length;m++){if(r&&m%2===1)continue;const x=d*(Bc[m]+(m<3?.1*(qe(a+m)-.5):0)),T=u*(1-m*.114);i.land(i.mesa,p,m,f+e*m*.14,(v+x)/2,-o+h*2,T,x-v+.12,T*(h===0?1.6:.94),.02,g,e*(.012+qe(a)*.064)),v=x}}}function Dr(i,e,t,n){const s=i.lowDetail,r=t*43+e*145;if(t%7<4&&n<(s?34:56)){const o=e*8.95;if(i.land(i.post,"fence",0,o,.61,-n,.24,1.35,.25,0,0,.04),i.land(i.post,"fence",1,o,1.27,-n,.27,.09,.28),t%7!==3)for(let l=0;l<2;l++)i.land(i.post,"fence",2,o-e*.15,.38+.54*l,-n-2,.14,.21,4.14)}const a=e*(6.25+2.1*qe(r));if(t%3===(e<0?1:2)){const o=1.7+qe(r+4)*2.3;i.push(a,-.07,-n,0,qe(r)*.55,e*.056,o);const l=n>(s?18:36)?i.post:i.cactus;for(const c of ol){const h=c?.19+qe(r+c)*.26:.98,f=c===1?.32:c?.52:0,u=c?.099:.145,d=c*.184;c&&i.land(l,"cactus",0,d/2,f,0,.093,.208,.093,0,0,et),i.land(l,"cactus",1,d,f+h/2,0,u,h,u),l===i.cactus&&i.land(i.stone,"cactus",2,d,f+h,0,u*.87,u,u*.87),n<34&&i.land(i.post,"cactus",3,d-.012,f+h/2,u*.45,.015,h*.94,.01)}i.pop(),!i.software&&n<48&&i.shadow(a,-n,1.4,.86,.33)}if(!(n>(s?32:59))){for(let o=0;o<(n>49||s&&n>14?1:4);o++){const l=.28+qe(r+o+14)*(o===0?2.9:o===1?1.1:.24),c=e*(o===0?10.8:5.75+qe(r+o+7)*2.9);i.land(i.stone,"rocks",o,c,l*.18-.08,-n-o*.97,l*1.45,l,l*1.2,.2,qe(r+o),.15)}if(n<(s?18:38))for(let o=-3;o<=3;o+=s?2:1){const l=(.3+qe(r+o)*.49)*(1-Math.abs(o)*.11);i.land(i.tuft,"grass",Math.abs(o%2),a+.28+o*.072,l*.41-.07,-n-2.35,.12,l,.12,qe(r+o)-.5,0,-o*.33)}}}function Xg(i,e){const t=Math.tan(i.camera.fov*Tt/360)*i.camera.aspect,n=i.camera.position.z;for(const s of Ke){for(let r=0;r<14;r++){const a=ln(r*10+24-e+s*3,140)-24;a<-14||a>Po||a+n<=0||Do(i,s,r,a-s*3,t)}for(let r=0;r<28;r++){const a=ln(r*4-e+10,112)-10;a<-14||a>(i.lowDetail?60:Po)||a+n<=0||(n+a+5)*t<3.25||Dr(i,s,r,a)}}}function Yc(i,e){if(!(e<-6||e>(i.software?al:Po))){i.push(0,0,-e);for(const t of Ke){const n=t*5.73;i.part(i.box,Et,n,.63,0,1.47,1.26,1.38);for(const s of Ke){i.part(i.box,Ft,n+.47*s,3.64,0,.24,7.25,.59);for(let r=1;r<6;r++)i.part(i.box,Et,n,r+.53,0,.13,1.44,.19,0,0,s*.78)}i.part(i.box,ri,n,7.19,0,1.55,.31,1.27),i.plane(i.symbol("flag"),t*4.14,6.16,.36,1.74,1.74)}i.part(i.box,Vt,0,6.16,0,10.48,1.83,.56),i.plane(i.label("FINISH / BOSS"),0,6.16,.37,6.71,1.74);for(let t=-3;t<=3;t++)i.plane(i.symbol("flag"),t*1.47,.021,0,1.47,1.47,-et);i.pop()}}function Qc(i,e,t){const n=mn(e);i.plane(i.symbol("curtain"),n,.014,-16,1.87,26,-et,.145,16764010,!0);for(let s=0;s<3;s++)i.plane(i.symbol("chevron"),n,.024,-9.15-s*2.06,1.167,1.373,-et,.89-s*.239,16772765);for(const s of Ke)for(let r=0;r<6;r++){const a=ln(t,4),o=5.7+4*r-a;i.rod(16768896,.032,n+s*.921,.034,-o,n+s*.921,.034,-o-1.6,i.flare)}}function Wg(i,e,t){const{highlightLane:n,dangerLanes:s}=e.tutorial,r=Ui(t);if(n!==null){const g=mn(n);i.plane(i.symbol("runway"),g,.032,-27,3.04,50,-et,.68+.31*r);for(let v=0;v<8;v++){const p=ln(v*6.25+t*10,50),m=je(Math.min(p,50-p)*.75)*(.71+.29*r);i.plane(i.symbol("chevron"),g,.05,-2-p,2.1,3.95,-et,m,16756489),i.plane(i.symbol("chevron"),g,.06,-2.42-p,1.85,3.2,-et,m,16776092)}}for(const g of s)if(g!==n)for(let v=0;v<8;v++)i.plane(i.symbol("danger"),mn(g),.029,-6.5-v*5,2.91,5,-et,.42+.45*r);const a=lu(e);if(!a)return;const o=is(a),l=e.z-a.z,h=(a.kind==="boss"?7.3:ei(a)?4.3:3.28)*(1+.15*r),f=Math.max(1.57,.04*(i.camera.position.z-l))*(1+.13*r),d=(a.gateTier?2.82+_u(i,-l)*.274:a.kind==="brute"?4.86:a.kind==="crystal"?4.25:2*cl(a))+f*.43+.5*Math.abs(Math.sin(Mn*1.35*t));i.plane(i.symbol("halo"),o,.095,l,h,h*1.37,-et,.9,16768025),i.plane(i.symbol("halo"),o,.109,l,h*.78,h*1.06,-et,.7+.3*r,xn),i.glow(o,d,l,f*1.78,ot,.43+.34*r),i.plane(i.symbol("pointer"),o,d,l+.1,f,f)}function Zg(i,e,t,n){const s=mn(e),r=.5+.5*Math.sin(n*9);i.plane(i.symbol("beacon"),s,.046,-t/2,3.02,t,-et,.78+.22*r);const a=Math.min(16,t*.72),o=2.18+.26*r;i.plane(i.symbol("reticle"),s,.069,-a,o,Math.min(a,o*2.45),-et)}function $g(i,e,t,n){const s=e.weaponTier,r=e.overdriveActive,a=Math.max(t.shot,je(e.recoilTimer/.065)),o=Math.max(t.shot,je(e.muzzleFlashTimer/.045)),l=Dg[s],c=s===4,h=r?ot:c?xn:16753170,f=s===1?.96:1.34;i.push(0,2.047,-.176),i.part(i.tube,Et,0,0,0,.86,.12,.86),i.part(i.tube,ri,0,.11,0,.64,.12,.64),i.part(i.box,Ft,0,.26,0,.34,.24,.32),i.push(0,.48,.18*a,.09*a-.035,0,0,1+.25*t.evolve),i.part(i.round,Et,0,0,.061,f,.53,.79),i.part(i.round,c?1852826:ri,0,.06,.19,f+.09,.42,.38),i.part(i.round,Vt,0,.04,.38,f*.86,.27,.13);for(const u of Ke)i.part(i.box,h,u*f*.29,.04,.46,.12,.18,.06),i.part(i.box,Ft,u*.28,.289,-.08,.136,.13,.64);if(s===3){i.part(i.tube,Et,0,.05,.56,.65,.32,.65,et);for(let u=0;u<6;u++){const d=u*Mn/6+n*18;i.part(i.post,ot,.205*Math.cos(d),.05+.205*Math.sin(d),.73,.12,.12,.08,0,0,d)}}r&&(i.glow(0,.03,.68,3.56+.36*Ui(n),ot,.53),i.plane(i.symbol("halo"),0,-.14,0,2.19+.27*Ui(n),2.56,-et,.74,ot));for(let u=0;u<zc[s].length;u++){const d=zc[s][u],g=t.barrel===u,v=-l+(g?.155*a:0),p=s===3?.28:c?.52:.35;if(i.part(i.tube,Ft,d,.06,v/2,p*.75,-v,p*.75,et),i.part(i.tube,Et,d,.06,v+.15,p,.34,p,et),i.part(i.tube,h,d,.06,v+.042,p+.022,.085,p+.022,et),c){for(let m=0;m<3;m++)i.part(i.tube,h,d,.06,-.45-m*.21,p,.085,p,et);i.glow(d,.13,v,1.54,h,.67)}if(g&&o>0){const m=(r?1.78:s===2?1.59:1.33)*Math.sqrt(o);i.glow(d,.14,v,m*1.7,h,.93),i.plane(i.symbol("star"),d,.16,v-.18,m*1.33,m,-.42,1,h,!0,!1,n*8),i.part(i.stone,ht,d,.06,v-.29,.36,.36,m*.61)}}i.pop(),i.pop()}function qg(i,e,t){const n=e.overdriveActive,s=n?10:e.overdriveCharge/10;i.push(0,.91,1.584,-.1),i.part(i.round,Ft,0,0,0,2.071,.695,.205),i.part(i.round,Vt,0,.01,.061,1.971,.61,.191);for(let r=0;r<10;r++){const a=(r-4.5)*.19,o=je(s-r);i.part(i.post,4538715,a,.01,.153,.146,.44,.074),i.part(i.post,n?ot:xn,a,-.21+.22*o,.205,.146,.44*o,.06)}n&&i.glow(0,.09,.368,1.77,ot,.28+.29*Ui(t)),i.pop()}function Yg(i,e,t,n){const o=on*e.laneVisualX,l=je(e.laneTilt,-.18,.18),c=e.invulnTimer>0&&Math.sin(32*n)>0,h=i.software?10:14;i.shadow(o+.24,.048,4.35,4.94),i.push(o,0,0,0,l*.35);for(const f of Ke){for(const u of Vc){const d=1.343*f;i.shadow(d,u,.89,1.57),i.push(d,.579,u,t.spin),i.part(i.tube,Hn,0,0,0,1.137,.63,1.137,0,0,et);for(let g=0;g<h;g++){const v=g*Mn/h;i.part(i.box,3289146,0,Math.cos(v)*.551,Math.sin(v)*.551,.668,.147,.187,v,.155*f)}i.part(i.tube,Ft,f*.331,0,0,.66,.071,.66,0,0,et),i.part(i.tube,Et,f*.37,0,0,.489,.068,.489,0,0,et),i.part(i.tube,ri,f*.421,0,0,.216,.092,.216,0,0,et),i.pop()}i.part(i.tube,Et,0,.5,f*1.117,.209,2.29,.209,0,0,et)}i.push(0,.099+.024*Math.sin(n*10),0,-.027*t.shot,0,l),i.part(i.round,Hn,0,.59,.024,1.96,.613,3.45),i.part(i.round,c?ht:2450411,0,.924,0,2.238,.68,3.224),i.part(i.round,3900150,0,1.247,-1.225,2.16,.257,1.2),i.part(i.round,1981066,0,1.204,.209,1.916,.32,1.78),i.part(i.round,Et,0,.466,1.649,2.53,.245,.293),i.part(i.round,Ft,0,.517,1.739,2.31,.115,.189),i.part(i.round,Ft,0,.515,-1.789,2.31,.182,.19);for(const f of Ke){for(const d of Vc)i.part(i.round,1981066,1.187*f,1.142,d,.718,.211,1.169),i.part(i.round,c?ot:3900150,1.182*f,1.226,d,.738,.22,1.157),i.part(i.round,8111103,1.259*f,1.331,d,.356,.049,.832);i.part(i.round,2450411,1.174*f,.924,1.486,.347,.696,.37),i.part(i.round,Hn,1.169*f,.948,1.665,.271,.56,.107),i.part(i.round,16721468,1.169*f,.951,1.728,.184,.44,.08),i.part(i.round,16757282,1.169*f,1.048,1.771,.154,.17,.052),i.glow(1.169*f,.941,1.84,.636,16730899,.66),i.part(i.tube,Vr,.783*f,.39,1.629,.236,.652,.236,et),i.part(i.tube,Vt,.783*f,.389,1.965,.164,.03,.164,et),i.part(i.box,Ft,.409*f,.482,1.841,.116,.247,.11),i.part(i.round,Hn,.447*f,1.327,.418,.66,.55,.38,-.137),i.part(i.round,7360582,.447*f,1.462,.474,.412,.193,.266);const u=f*.854;i.rod(Ft,.078,f*.92,1.232,1.348,u,1.95,.461),i.rod(Ft,.077,u,1.95,.461,u,1.95,-.725),i.rod(Et,.071,u,1.95,-.725,f*.939,1.249,-1.116),i.rod(Et,.063,u,1.95,.461,u,1.223,.412);for(const d of Gc)i.part(i.ball,Vr,u,1.95,d,.165,.165,.165)}for(const f of Gc)i.rod(Ft,.077,-.854,1.95,f,.854,1.95,f);i.push(.493,1.681,.244,0,-1.202),i.part(i.ball,12810825,0,0,0,.524,.538,.513),i.part(i.tube,Vt,0,.04,0,.547,.106,.556);for(const f of Ke)i.part(i.ball,16746260,f*.18,.053,-.184,.242,.219,.253);i.part(i.ball,Hn,0,.176,.03,.566,.258,.58),i.part(i.round,2450411,0,.139,.263,.476,.084,.361),i.pop(),i.part(i.round,1981066,0,1.976,-.128,.944,.08,.798),i.part(i.round,Hn,0,1.256,1.053,1.594,.109,.417),i.part(i.round,Et,0,1.362,1.048,.96,.246,.367);for(const f of Ke)i.part(i.box,Ft,f*.309,1.386,1.052,.083,.232,.388),i.part(i.round,6661119,f*1.164,1.302,1.483,.273,.043,.172);if(qg(i,e,n),$g(i,e,t,n),e.hp<e.maxHp)for(const f of Ke){i.glow(f*1.1,1.302,-1.598,1,16750848,.55+.37*Math.sin(14*n));for(let u=0;u<3;u++){const d=ln(n*1.45+u/3+f*.32,1);i.mist(f*(1.14+.2*d),1.33+d,-1.29+d,.22+.45*d,3814209,.51*(1-d))}}c&&i.glow(0,1.16,2.01,4,ht,.43),i.pop(),i.pop()}function du(i){return(i.shiftTelegraph??0)>0&&i.shiftTargetLane!==void 0?Math.sign(i.shiftTargetLane-i.lane):0}function Io(i,e=9883458){i.part(i.round,5649475,0,.83,.09,.83,.73,.54,.42),i.part(i.round,e,0,1.56,.43,1.18,.94,.99,-.08),i.part(i.round,15010869,0,1.22,.62,1.23,.38,.96,-.12,0,-.08),i.part(i.point,16521536,0,1.01,1,.85,.57,.33,Tt),i.part(i.round,Vt,0,1.66,.76,1.37,.51,.65);for(const t of Ke)i.part(i.round,16745472,t*.326,1.67,1.068,.577,.39,.145,0,0,t*.14)}function Qg(i,e,t,n){const s=e.hitFlash>0?ht:9883458,r=Math.sin(12*t),a=e.lane-1-(e.visualLaneX??e.lane-1),o=4*a*(1-Math.abs(a)),l=du(e),c=.49*o+.13*l*(e.shiftTelegraph??0),h=n>(i.lowDetail?37:52);h||i.shadow(0,0,2.18,1.26,.59-.32*Math.abs(o)),i.push(0,.46*Math.abs(o)+.063*Math.abs(r),0,0,.32*o,-c);for(const f of Ke){const u=f*r;i.part(i.round,Hn,f*.33,.44,.09,.34,.56,.42,-.58+.44*u,0,-.38*f),i.part(i.round,Vt,f*.44,.16,.03+.27*u,.39,.24,.63),i.part(i.round,s,f*.57,.89+.145*u,.18-.24*u,.28,.31,.82,.33,f*.4),h||i.part(i.round,Hn,f*.73,.79+.145*u,.56-.24*u,.33,.32,.35)}if(e.hitFlash>0?Io(i,ht):i.model(Io),!h)for(const f of Ke)i.part(i.box,16772461,f*.326-.083,1.698,1.147,.105,.278,.022,0,0,-.44),i.part(i.point,16717889,-.83,1.26+.115*f,0,.214,.84,.21,0,0,et+.25*f+.11*r);if(i.pop(),l){const f=.5+.5*Math.sin(12*t),u=l*(1.47+.19*f),d=1.43+.26*f;i.glow(u,1.85,1.18,2.87,16751104,.55+.38*f),i.plane(i.symbol("shift"),u,1.85,1.22,d,d,0,1,16777215,!1,!1,l>0?0:Tt)}}const Ia=4.52,Uo=2.39,No=Uo+.11,Fo=.47;class Kg{constructor(){H(this,"pending",[]);H(this,"bounds",Array.from({length:96},()=>new mi));H(this,"offsets",new Map);H(this,"anchor",new F);H(this,"up",new F);H(this,"used",0)}begin(){this.used=this.pending.length=0}reset(){this.offsets.size&&this.offsets.clear()}plaque(e,t,n,s,r,a){if(this.used===this.bounds.length)return;const o=this.bounds[this.used];o.min.set(t-r/2-.061,n-a/2-.061,s-.292),o.max.set(t+r/2+.061,n+a/2+.061,s+.316),o.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix),o.min.x<=1&&o.max.x>=-1&&o.min.y<=1&&o.max.y>=-1&&this.used++}clearOffset(e,t,n,s,r){const a=20/e.viewportHeight,o=a/e.camera.aspect;let l=s*r,c=l;for(let h=0;h<this.used;h++){const f=this.bounds[h];if(t.max.x<f.min.x-o||t.min.x>f.max.x+o)continue;const u=f.min.y-a-t.max.y,d=f.max.y+a-t.min.y,g=Math.min(u,u*n),v=Math.max(d,d*n),p=l>g&&l<v,m=c>g&&c<v;p&&(l=v),m&&(c=g),(p||m)&&(h=-1)}return l-s<=s-c+(t.max.y-t.min.y)?l:c}draw(e,t,n){if(!this.pending.length)return this.reset();const s=e.camera,r=Math.exp(-16*n);this.up.setFromMatrixColumn(s.matrixWorld,1);for(const a of this.pending){const o=is(a),l=t-a.z,c=this.offsets.get(a.id)??0;this.anchor.set(o,Ia,l);let h=1;if((this.used||c)&&this.used<this.bounds.length){const f=this.bounds[this.used];f.min.set(o-No/2,Ia-Fo/2,l-.045),f.max.set(o+No/2,Ia+Fo/2,l+.117),f.applyMatrix4(s.matrixWorldInverse);const u=-f.min.z,d=-f.max.z/u;f.applyMatrix4(s.projectionMatrix);const g=this.clearOffset(e,f,d,c,r);Math.abs(g)>1e-4?(this.offsets.set(a.id,g),this.anchor.addScaledVector(this.up,g*u/s.projectionMatrix.elements[5]),g<0&&(h=1-2/u,this.anchor.lerp(s.position,1-h)),f.min.y+=Math.min(g,g/d),f.max.y+=Math.max(g,g/d),this.used++):this.offsets.delete(a.id)}e.push(this.anchor.x,this.anchor.y,this.anchor.z,0,0,0,h),Jg(e,a),e.pop()}}}function Jg(i,e){const t=Uo/3,n=Math.ceil(3*e.hp/e.maxHp);i.part(i.post,Vt,0,0,0,No,Fo,.09);for(let s=0;s<3;s++){const r=s>=n?5842737:n>1?16757524:16724273;i.part(i.post,r,(s+.5)*t-Uo/2,0,.08,t-.105,.29,.074)}}const Kc=[0,16756736,16734218,16714030];function ul(i,e=!1){i.part(i.round,4400950,0,.762,0,.816,.187,.586),i.part(i.box,ri,0,.782,.303,.223,.172,.06);for(const t of Ke)i.part(i.round,e?Et:8865075,.273*t,1.133,0,.305,.71,.596,0,0,-.08*t),i.part(i.point,e?Et:8865075,.323*t,.782,.236,.189,.212,.124,Tt)}function pu(i){ul(i,!0)}function jg(i,e,t,n){const s=e.kind==="boss",r=e.kind!=="zombie",a=e.kind==="brute"&&e.maxHp>=28,o=s&&n>0,l=e.hitFlash>0?ht:r?6065966:7780412,c=r?8498231:10016071,h=s?2.4:r?1.45:1,f=Math.sin(t*(s?5:8)),u=Math.abs(f)*(s?.17:.092);i.shadow(.24*h,-.07,2.22*h,1.3*h),i.push(0,0,0,0,0,0,h);for(const d of Ke)i.push(d*.213,.704+u,0,f*.54*d),i.part(i.round,3031398,0,-.23,0,.319,.531,.354),i.part(i.ball,l,0,-.514,0,.27,.33,.28),i.part(i.round,r?Hn:5714731,0,-.628,.109,.374,.226,.542),i.pop();if(i.push(0,u,0,.086,.09*f,.067*f),i.part(i.round,l,0,1.044,0,.706,.83,.478),i.model(r?pu:ul),o){const d=Kc[n],g=.5+.5*Math.sin(t*(5+n*2));i.part(i.round,Hn,0,1.117,.23,.89,.69,.35),i.part(i.round,ri,0,1.116,.428,.53,.53,.19,0,0,Tt/4),i.part(i.round,Vt,0,1.116,.506,.444,.444,.129,0,0,Tt/4),i.part(i.gem,d,0,1.116,.616,.473,.186,.473,et),i.glow(0,1.116,.733,1.12+n*.14,d,.51+.43*g)}for(const d of Ke){i.push(d*.481,1.284,0,-.166+.331*f*d,d*.445,0);const g=r?.425:.264;if(i.part(i.round,l,0,0,.344,g,g,.842),i.part(i.round,c,0,0,.79,g*1.21,g*1.26,g*1.21),r){i.part(i.ball,a?Et:Ft,0,.035,.08,.618,.613,.615),(a||o)&&i.part(i.tube,ot,0,.051,.08,.684,.146,.676),i.part(i.point,a?ot:Vr,d*.241,.38,.129,.235,.525,.223,0,0,-d*.551),i.part(i.point,Ft,d*.34,.145,.074,.15,.417,.17,0,0,-d*1.189),i.part(i.box,Et,0,-.013,.677,.532,.557,.182);for(let v=-1;v<=1;v++)i.part(i.ball,s?ot:Ft,.125*v,.135,1.024,.097,.099,.057);i.part(i.tube,Et,0,0,.527,.52,.23,.52,et)}i.pop()}i.push(0,1.841,.102,-.17,.062*f,-.117*f),i.part(i.round,l,0,0,0,1.117,.946,.918),i.part(i.round,c,0,-.298,.271,.841,.45,.504),i.part(i.round,4594985,0,-.271,.53,.659,.266,.085,0,0,-.1);for(const d of Ke)i.part(i.ball,l,d*.555,-.117,0,.218,.271,.225),i.part(i.box,ht,.174*d,d>0?-.241:-.319,.587,.114,.128,.06),i.part(i.ball,Vt,.264*d,.041,.438,.482,.506,.194),i.part(i.ball,s?16732962:16775355,.264*d,.04,.486,.426,.448,.198),i.part(i.ball,s?ot:Vt,.239*d,.051,.582,.146,.185,.089),r&&i.part(i.box,Vt,.241*d,.229,.595,.547,.098,.085,0,0,.367*d),s&&i.glow(d*.262,.045,.727,.898,16729097,.92);if(r){if(i.part(i.ball,Ft,0,.354,0,1.242,.892,1.131),i.part(i.tube,a||o?ot:Et,0,.338,0,1.348,.174,1.261),a||o){for(const d of ol)i.part(i.point,ot,d*.414,.632,.343,.31,d?.51:.727,.33,0,0,-d*.27);i.part(i.box,o?Kc[n]:Et,0,.485,.593,.214,.214,.1,0,0,Tt/4)}for(let d=-2;d<=2;d++)i.part(i.ball,s?ot:Vr,Math.sin(d*.48)*.643,.348,Math.cos(d*.48)*.648,.111,.111,.111);if(s)for(const d of Ke)o?i.part(i.point,ht,d*.84,.817,0,.496,1.41,.46,0,0,-d*.756):i.part(i.point,ht,d*.647,.682,0,.33,.974,.382,0,0,-d*.602),i.part(i.tube,ri,d*.53,.501,0,.376,.152,.381,0,0,-d*.602)}else i.part(i.tube,8732708,0,.437,0,1.527,.106,1.334,-.065,0,-.082),i.part(i.round,10310962,0,.573,0,.93,.33,.83,0,0,-.082),i.part(i.box,ot,0,.518,.415,.145,.145,.057,0,0,.74);i.pop(),i.pop(),i.pop()}function Oo(i){for(let e=0;e<6;e++){const t=e*Mn/6,n=(e+1)*Mn/6,s=Math.sin(t),r=Math.cos(t);i.rod(16775075,.017,s*.608,.512,r*.608,s*.467,2.274,r*.467,i.flare),i.rod(ht,.018,s*.467,2.274,r*.467,0,2.972,0,i.flare),i.rod(ht,.014,s*.467,2.274,r*.467,Math.sin(n)*.467,2.274,Math.cos(n)*.467,i.flare)}}function e_(i,e,t){i.shadow(.1,0,2.14,1.65),i.part(i.gem,ri,0,.154,0,1.942,.308,1.886),i.part(i.gem,ot,0,.318,0,1.781,.14,1.754);for(const n of ol){const s=e*.633+.2;i.push(.483*n,n?.236:.411+.075*Math.sin(e*3),n?.223:0,0,s,0,n?.38:1),i.part(i.shard,16753683,0,.251,0,1.21,.53,1.21,Tt),i.part(i.gem,16498468,0,1.391,0,1.21,1.772,1.21),i.part(i.shard,16707722,0,2.616,0,.922,.716,.922),(!n||t<22)&&i.model(Oo),i.pop()}if(i.glow(0,1.79,.693,4.419,16759831,.324+.103*Math.sin(4*e)),i.glow(0,.48,.806,2.42,16763978,.647),t<46)for(let n=0;n<5;n++){const s=n*Mn/5+1.7*e,r=.174+.192*qe(n);i.plane(i.symbol("star"),.957*Math.cos(s),1.796+1.38*Math.sin(s*2),Math.sin(s),r,r,0,.947,16774542,!0)}t<28&&t>=0&&i.plane(i.label("RICOCHET!"),0,3.89,0,3.534,.72,0,je((28-t)/5))}function mu(i){i.part(i.round,10113320,0,0,0,1.649,1.449,1.457);for(const e of Ke){i.part(i.box,ot,0,e*.692,0,1.756,.164,1.558),i.part(i.box,ot,e*.736,0,0,.161,1.538,1.542),i.part(i.box,ot,0,.766,0,1.831,.093,.177,0,e*.668);for(const t of Ke)i.part(i.round,ot,e*.732,t*.637,.733,.32,.293,.267),i.part(i.ball,Et,e*.73,t*.637,.864,.105,.105,.065)}i.part(i.box,ri,0,.159,0,1.704,.136,1.548),i.part(i.round,ot,0,0,.811,.485,.539,.236),i.part(i.ball,Vt,0,0,.93,.167,.219,.099)}function t_(i,e,t){i.shadow(.15,0,2.54,2.036),i.push(0,.949+.081*Math.sin(3*t),0,0,0,.08*je(e.hitFlash*10)),i.model(mu),e.hp<e.maxHp&&i.plane(i.symbol("crack"),0,0,1.01,1.56,1.44,0,je(1-e.hp/e.maxHp+e.hitFlash*6)),i.plane(i.label("+POWER"),0,1.36,.19,2.82,.89),i.glow(0,.42,.79,3.22,ot,.32),i.pop()}function fl(i,e=!1){for(const t of Ke)i.part(i.round,e?14223402:165063,t*1.368,1.457,0,.361,2.932,.569),i.part(i.round,Et,t*1.372,.275,0,.552,.55,.768),i.part(i.round,e?16720961:3718648,t*1.112,2.918,0,.388,.946,.524,0,0,t*.812),i.part(i.box,e?16746546:xn,t*1.348,1.591,.31,.115,1.924,.087)}function gu(i){fl(i,!0)}function _u(i,e){const t=2*(e+i.camera.position.z)*Math.tan(i.camera.fov*Tt/360)/i.viewportHeight;return je(116*t,4.8,7.4)}function n_(i,e,t,n,s){const r=e.value<0,a=r?16716854:2215935,o=je(e.hitFlash*10);i.shadow(0,0,3.446,1.154),i.model(r?gu:fl);for(const g of Ke)i.glow(g*1.298,1.556,.45,1.57+o,a,.52+.42*o);i.plane(i.symbol("curtain"),0,1.452,0,2.481,2.904,0,.73+.12*Math.cos(5*t),a);const l=e.gateTier?.87:1.37;e.hitFlash>0&&Ir(i,l,.51,Math.max(0,.075-e.hitFlash),e.animPhase,a);const c=1+.13*o,h=(e.gateTier?2.27:2.76)*c,f=(e.gateTier?1.17:1.47)*c,u=e.gateTier?2.7-f/2:2.45+f/2;if(n>=0&&i.bars.plaque(i.camera,s,u,-n,h,f),i.part(i.round,Vt,0,u,0,h+.08,f+.08,.542),i.plane(i.label(hu(e.value)),0,u,.316,h,f),e.gateTier){const g=_u(i,n),v=g*.274,p=2.82+v/2;n>=0&&i.bars.plaque(i.camera,s,p,-n,g,v),i.part(i.round,Vt,0,p,0,g+.08,v+.08,.542),i.plane(i.label(As[e.gateTier]),0,p,.316,g,v)}const d=e.value>=(e.maxGateValue??5)?1:je((e.gateHits??0)/(e.gateHitsPerTick||4));i.part(i.post,Vt,0,.35,.36,2.58,.39,.16),i.part(i.post,o>.7?ht:r?16744737:xn,(d-1)*1.19,.35,.46,2.38*d,.234,.08),i.glow(0,.35,.51,2.5,a,.32+.63*o);for(let g=0;g<2;g++){const v=ln(t*.92+g/2,1);i.plane(i.symbol("chevron"),0,v*(e.gateTier?.86:1.75)+.56,.268,1.118,.58,0,Math.sin(Tt*v),r?16755799:11663871,!1,!1,r?Tt:0)}}function Ho(i){i.part(i.post,8865075,0,1.07,0,.83,.84,.56),i.part(i.post,7780412,0,1.835,.09,1.12,.93,.93),i.part(i.post,8732708,0,2.297,.08,1.5,.13,1.25,0,0,-.07),i.part(i.post,10310962,0,2.449,.08,.95,.31,.82),i.part(i.post,4594985,0,1.565,.574,.69,.25,.067,0,0,-.1);for(const e of Ke)i.part(i.post,ht,.174*e,1.57+.04*e,.615,.13,.13,.035),i.part(i.stone,16775355,.262*e,1.89,.566,.42,.47,.19),i.part(i.post,Vt,.235*e,1.92,.685,.157,.196,.07)}function i_(i,e){const t=Math.sin(e*8),n=.09*Math.abs(t);i.shadow(.13,0,2.08,1.24),i.push(0,n,0,.06,.09*t,.068*t),i.model(Ho);for(const s of Ke)i.part(i.post,7780412,.61*s,1.29,.42,.27,.31,.97,-.13+.4*s*t,.32*s),i.part(i.post,10016071,.76*s,1.36-.31*s*t,.89,.34,.36,.32),i.part(i.post,3031398,.22*s,.41,0,.34,.69,.36,.55*t*s),i.part(i.post,5714731,.22*s,.119,.09-.23*s*t,.39,.24,.52);i.pop()}function Yr(i,e=!1,t=!1){const n=e?6065966:7780412;i.part(i.post,3031398,0,.38,0,.671,.76,.5),i.part(i.post,e?Et:8865075,0,1.12,0,.84,.8,.58),i.part(i.post,n,0,1.866,.15,1.11,.972,.85),i.part(i.post,e?Ft:8732708,0,2.341,.16,1.309,.33,1.034),t&&i.part(i.post,ot,0,2.374,.68,1.37,.183,.117);for(const s of Ke)i.part(i.post,n,s*.654,1.31,.35,.376,.381,.922),i.part(i.stone,ht,s*.236,1.957,.59,.356,.365,.111)}function vu(i){Yr(i,!0)}function xu(i){Yr(i,!0,!0)}function Mu(i){i.part(i.tube,ll,0,.961,0,1.326,1.924,1.326);for(const e of Ig)i.part(i.tube,9642784,0,e,0,1.407,.121,1.407),i.part(i.tube,16732980,0,e+.041,0,1.415,.053,1.415);i.part(i.tube,ot,0,.965,0,1.337,.789,1.337),i.part(i.tube,Et,.34,1.95,0,.242,.082,.242)}function Su(i){for(const e of Ke){for(const t of Ke)i.part(i.box,9719847,e*.94,.826,t*.217,.227,1.785,.218,-t*.327);i.part(i.tube,ll,e*.938,1.852,0,.32,.281,.32)}for(const e of ou){i.part(i.box,6041636,0,e,.303,2.686,.565,.218);for(const t of Ke)i.part(i.ball,Ft,t*1.199,e,.458,.133,.136,.079)}}function Jc(i,e,t,n,s=0,r=!1){const a=e.z-t,o=i.software?ei(e)||e.kind==="boss"||r?al:Cg:rl;if(!e.alive||a<-1.5||a>o)return;const l=n+e.animPhase,c=is(e),h=ei(e)?0:je(e.hitFlash*10)*(e.kind==="boss"?.025:.072);if(i.push(c,0,-a,0,0,0,1+h+(r&&!ei(e)?Ui(n)*.045:0)),e.kind==="brute"&&i.bars.pending.push(e),a>(i.lowDetail?23:52)&&(e.kind==="zombie"||e.kind==="brute")){const f=e.kind==="brute";i.push(0,.06*Math.sin(l*8),0,0,0,0,f?1.45:1),i.model(f?e.maxHp>=28?xu:vu:Yr),e.hitFlash>0&&i.glow(0,1.52,.97,3.3,ht,je(e.hitFlash*10)),i.pop(),i.pop();return}switch(e.kind){case"boss":case"zombie":case"brute":i.software&&e.kind==="zombie"&&a>6?i_(i,l):jg(i,e,l,s);break;case"shifter":Qg(i,e,l,a);break;case"crystal":e_(i,l,a);break;case"supply_crate":t_(i,e,l);break;case"evo_gate":case"penalty_gate":n_(i,e,l,a,c);break;case"barrel":i.shadow(.099,0,1.955,1.782),i.model(Mu),i.plane(i.symbol("fire"),0,.981,.691,.839,.836),i.glow(.319,1.822,.55,.754,16756566,.416+.314*Math.sin(4*l));break;case"barricade":i.shadow(.098,0,3.11,1.063),i.model(Su);for(const f of Ke)i.glow(f*.938,1.917,.171,.686,16725270,.693+.282*Math.sin(l*5));for(const f of ou)i.plane(i.symbol("stripes"),0,f,.435,2.595,.485);break}if(e.hitFlash>0&&!ei(e)){const f=e.kind==="boss";i.glow(0,cl(e),f?2.5:1.141,f?6.2:4.04,ht,je(e.hitFlash*9))}i.pop()}const jc=[["supply_crate",0,3],["crystal",2,6],["zombie",0,12],["zombie",1,14],["barrel",2,16],["evo_gate",0,23]].map(([i,e,t])=>({kind:i,lane:e,z:t,value:2,gateTier:i==="evo_gate"?2:void 0,hp:1,maxHp:1,id:String(t),alive:!0,hitFlash:0,animPhase:t}));function s_(i,e,t){const n=i.symbol("tracer");for(const s of e.projectiles){const r=s.z-e.z;if(!s.alive||r<0||r>rl)continue;const a=Rn(e.laneVisualX*on,mn(s.lane),je(r/7))+s.barrelOffset,o=Rn(2.62,1.43,je(r/23)),l=e.overdriveActive||s.overdrive,c=l?16765751:s.tier===4?xn:s.tier===3?16738861:16750868,h=(l?.96:.71)+.009*r,f=Math.min(r+.42,l?3.9:2.86),u=-Math.max(1.54,r-f*.32);i.plane(n,a,o,u,h,f,-1.42,1,c,!0),i.plane(n,a,o+.015,u,h*.42,f*.82,-1.42,.98,ht,!0),i.glow(a,o+.07,u-.15,h*1.36,c,.53)}if(e.overdriveActive)for(const s of Ke)for(let r=0;r<10;r++){const a=ln(r*.3+t*1.74,1);i.plane(n,s*(5.54+qe(r)*5.2),.7+qe(r+27)*4.45,a*37-34,.32,8+qe(r)*6,-et,.57*Math.sin(a*Tt),16767308,!0)}}const eh=[3,6,14,19];function r_(i,e,t,n){const s=e.type==="crystal_ricochet",r=e.arcPoints,a=je((.364-n)*5),o=s?16758037:xn;let l=mn(r?.[0]?.lane??e.lane),c=s?.731:1.548,h=t-(r?.[0]?.z??e.z);for(let f=1;f<(r?.length||eh.length+1)&&!(n<(f-1)*.018);f++){const u=l,d=c,g=h,v=mn(r?.[f]?.lane??(f%2?0:2)),p=r?.[f]?.z??e.z+eh[f-1],m=s?.731+je((p-e.z)/23)*3.368:1.548;for(let x=1;x<=5;x++){const T=Rn(u,v,x/5),y=Rn(d,m,x/5)+(x===5?0:(qe(f*10+x+Math.floor(32*n))-.5)*.63),w=Rn(g,t-p,x/5);s?i.bolt(l,c,h,T,y,w,a):(i.rod(o,.149*a,l,c,h,T,y,w,i.flare),i.rod(ht,.066*a,l,c+.092,h+.106,T,y+.092,w+.106,i.flare)),i.glow(T,y,w+.149,1.82,o,.32*a),l=T,c=y,h=w}i.plane(i.symbol("star"),l,c,h+.147,2.36,2.36,0,.8*a,ht,!0)}}const mr=[4.9,6.2,7.4];class a_{constructor(){H(this,"slots",[null,null,null]);H(this,"point",new F)}reset(){this.slots.fill(null)}retire(e){const t=this.slots.indexOf(e);t>=0&&(this.slots[t]=null)}show(e,t){const{ev:n}=e;(n.type==="boss_phase_shift"||n.type==="kill_boss")&&this.slots.fill(null);let s=t?0:1;for(let r=0;r<this.slots.length;r++){const a=this.slots[r];if(a){if(a.age>=1){this.slots[r]=null;continue}a.ev.type===n.type?(n.time-a.ev.time<=.22+1e-9&&n.type==="barrel_explode"&&(e.value=Math.max(a.value,e.value),e.caption=hl[e.value]),this.slots[r]=null):!t&&(Math.abs(mr[r]-mr[1])<1.2||Math.abs(mn(a.ev.lane)-mn(n.lane))<3.5)&&(s=2)}}if(s&&this.slots[s]){const r=3-s;if(!this.slots[r])s=r;else{if(n.type==="lane_switch")return;this.slots[s]?.ev.type==="crystal_ricochet"&&(s=r)}}this.slots[s]=e}draw(e,t,n,s){let r=0;for(let I=0;I<this.slots.length;I++){const N=this.slots[I];N&&N.age<1?r++:this.slots[I]=null}if(!r)return;const a=e.camera,o=a.aspect<.85,l=t.entities.at(-1),c=l?.kind==="boss"&&l.alive?l.z-t.z:1/0,h=!!Oa(t),f=h||t.tutorial.active,u=n<=840||s<=580,d=h&&this.slots.some(I=>I?.ev.type==="boss_phase_shift"),g=n>=1160&&s>=581,v=n<=640?192:u?164:196,p=f&&!o&&n>=(d?560:740),m=!f&&n>=(u?780:1024);let x=(1-this.point.set(0,a.position.y,-10).project(a).y)*s/2-7,T=12;const y=n-12,w=u?108:135;let E=m?12:w;if(p){E=s<=580&&t.tutorial.active?124:u?66:88;const I=g?Math.min(484,n-840)/2:h?205:242;if(T=n/2+(g?128:0)+I+14,h){const N=this.point.set(3.7,8.6,.25-c).project(a);T=Math.max(T,(1+N.x)*n/2+10)}}else if(f&&(E=n<=640?166:n<=840?174:208),h&&(E=Math.max(E,v+5)),c<=rl)for(const I of Ke){const N=this.point.set(I*3.7,8.6,.25-c).project(a);x=Math.min(x,(1-N.y)*s/2-8)}d&&(x-E<30*r||y-T<82)&&(T=(1+this.point.set(3.7,8.6,.25-c).project(a).x)*n/2+5,E=v+5,x=E+Math.min(42,s*.068)*r);const _=!f&&x-E>=s*.166,b=Math.min(s*(o?.063:.078),(x-E)/(_?3:r));if(b<12||y<=T)return;const P=20*Math.tan(a.fov*Tt/360)/s;let R=0;for(let I=0;I<this.slots.length;I++){const N=this.slots[I];if(!N)continue;const L=h?Math.max(6.8,mr[I]):mr[I],z=this.point.set(mn(N.ev.lane),L,-Math.max(3,N.ev.z-t.z)).project(a),G=x-((_?I:R++)+.5)*b,Z=b*(.78+.085*Math.sin(je(N.age*6)*Tt)),O=(b-Z)/2,J=je((1-z.y)*s/2,G,G+O)-O*N.age,W=m&&J-Z/2<w,ee=W?u?412:505:T,fe=W?n-(u?220:278):y,Me=Math.min(fe-ee,Z*N.caption.length/2.17*(o?.78:1)),ke=je((1+z.x*(I?.35:1))*n/2,ee+Me/2,fe-Me/2),q=e.label(N.caption),ue=je((1-N.age)*4);e.plane(q,(ke-n/2)*P,(s/2-J)*P,-10,Me*P,Z*P,0,ue,16777215,!1,!0)}}}function bu(i,e,t,n,s){const r=t/.631;if(!(r>=1)){i.software&&(s=Math.ceil(s*.6));for(let a=0;a<s;a++){const o=e.id*41+a,l=a*2.4,c=(.7+qe(o+1)*3.096)*Math.sqrt(r),h=1.292+t*(2.989+qe(o)*8.154-t*16);if(h<0)continue;if(!i.takeParticle())break;const f=(.146+qe(o+8)*.262)*(1-r);i.part(i.post,a%3?n:ht,Math.cos(l)*c,h,Math.sin(l)*c,f,f*1.94,f,t*15,l,t*19+a)}}}function o_(i,e,t){if(t>.82)return;const n=t/.82,s=Math.sin(Math.sqrt(n)*Tt);for(let r=0;r<9&&i.takeParticle();r++){const a=Mn*r/9,o=(r%2?2.6:1.973)*Math.sqrt(n),l=(1.47+.97*qe(r))*s,c=1.025+n*(1.871+3.473*qe(r+7));i.part(i.stone,n<.36?16741143:r%2?4272698:6443095,Math.cos(a)*o,c,Math.sin(a)*o,l,l*1.14,l,a,n*4)}if(n<.55){const r=1-n/.55;i.part(i.ball,16757782,0,1.669,.543,4.085*s,4.23*s,3.018*s),i.part(i.ball,ht,0,1.632,1.535,3.091*s,3.012*s,2.234*s),i.glow(0,1.685,2.748,7.5,16746276,.55*r),i.plane(i.symbol("star"),0,1.721,2.679,6*s,6*s,0,.67*r,ot,!0)}bu(i,e,t,7091505,24)}function Ir(i,e,t,n,s,r,a=!1){const o=n/(a?.42:.158);if(o>=1)return;const l=(.16+Math.sqrt(o))*(a?2.66:1.06),c=1-o;i.glow(0,e,t,(a?5:2.43)*c,r,c),i.plane(i.symbol("star"),0,e,t,2.35*c,2.35*c,0,c,ht,!0,!1,s+o);for(let h=0;h<(a?21:7)&&!(i.software&&!a&&h>=3&&!i.takeParticle());h++){const f=h*2.4+s,u=l*(.69+.59*qe(s+h)),d=(.054+.061*c)*(a?1.54:1);i.part(i.post,h%2?r:a?ot:ht,Math.sin(f)*u,e+Math.cos(f)*u,t+h*.013,d,(.21+.49*c)*(a?1.42:1),d,0,0,-f)}}function l_(i,e,t){const{ev:n,age:s}=e,r=e.x,a=t.z-n.z;if(n.type==="boss_phase_shift"){const l=s/.61;if(l<1){const c=t.entities.at(-1);if(c?.kind!=="boss")return;const h=(c.visualLaneX??c.lane-1)*on,f=2.6+14*Math.sqrt(l);i.plane(i.symbol("wave"),h,.16+.75*l,a,f,f,-et,je((1-l)*2.7)),i.glow(h,2.8,a+1.8,7,16737562,.65*(1-l))}return}if(s<.364&&(n.arcPoints?.length||n.type==="crystal_ricochet")&&r_(i,n,t.z,s),n.type==="auto_fire"){if(s<.43){const l=(n.barrelIndex??n.id)%2?1:-1,c=2.62+s*(3.73+qe(n.id)*1.7-21*s);i.push(r+l*(.51+s*3.86),c,.27+s*3.3,s*19,n.id,s*26),i.part(i.flare,16758046,0,0,0,.113,.312,.113),i.part(i.post,16772470,0,-.121,0,.135,.041,.135),i.pop()}return}const o=n.type==="weapon_evolve"||n.type==="overdrive_start";switch(i.push(o?t.laneVisualX*on:r,0,o?0:a),n.type){case"hit_brute":case"hit_zombie":case"hit_boss":case"barricade_clank":case"crate_hit":case"barrel_hit":case"crystal_hit":case"gate_charge":Ir(i,n.type==="hit_boss"?2.55:n.type==="hit_brute"?2:n.type==="gate_charge"?.85:1.3,n.type==="hit_boss"?2.76:1.13,s,n.id,e.color),i.pop();return;case"gate_flip":Ir(i,1.64,.88,s,n.id,xn,!0);break;case"kill_zombie":case"kill_brute":case"crate_break":Ir(i,1.48,.74,s,n.id,e.color);break}if(n.type==="barrel_explode"||n.type==="kill_boss"?o_(i,n,s):n.type!=="lane_switch"&&bu(i,n,s,e.color,n.type==="crystal_ricochet"?28:13),s<.38&&(n.type==="gate_flip"||o||n.type==="crystal_ricochet"||n.type==="kill_boss")){const l=.5+8.54*Math.sqrt(s/.38);i.part(i.ring,ot,0,o?2.209:.328,0,l,l,1,-et),i.glow(0,2.26,0,4.6,ot,.38*(1-s/.38))}i.pop()}function c_(i,e,t,n){if(e.phase!=="playing"&&e.phase!=="title")return;const s=i.software?3:5;for(const r of Ke)for(let a=0;a<s;a++){const o=ln(t*1.752+a/s+r*.41,1),l=(.265+.893*o)*(1+.62*n),c=e.laneVisualX*on+r*(1.254+o*(.313+qe(a)*.463));i.mist(c,.105+.321*o,1.401+2.718*o,l,15447933,(.31+n*.41)*(1-o)),a<2&&i.mist(e.laneVisualX*on+r*.788,.387+o*.253,1.936+o*1.1,.19+.231*o,16772046,.283*(1-o))}}function th(){return{spin:0,shot:0,barrel:0,evolve:0}}function h_(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|software|mesa/i.test(n)}class u_{constructor(e){H(this,"isSoftwareGL",h_());H(this,"stage",new qc(this.isSoftwareGL));H(this,"lost",!1);H(this,"onLoss",()=>{this.lost=!0,this.callouts.reset(),this.stage.dispose()});H(this,"onRestore",()=>{this.stage=new qc(this.isSoftwareGL),this.lost=!1,this.resize(),this.warmup()});H(this,"webgl");H(this,"layers");H(this,"fallback");H(this,"effects",Array.from({length:160},()=>({ev:{type:"auto_fire",time:0,lane:1,z:0,id:0},age:1,x:0,caption:"",color:0,value:0})));H(this,"effectCount",0);H(this,"callouts",new a_);H(this,"projected",new F);H(this,"car",th());H(this,"width",1);H(this,"height",1);H(this,"time",0);H(this,"distance",0);H(this,"lastLevel",-1);H(this,"follow",0);H(this,"trauma",0);H(this,"slide",0);H(this,"slowTime",0);H(this,"maxSoftwarePixels",22e4);H(this,"pixelBudget",this.maxSoftwarePixels);H(this,"sampledFrames",0);this.canvas=e;const t={alpha:!1,antialias:!this.isSoftwareGL,powerPreference:"high-performance"},n=e.getContext("webgl2",t);n?(this.webgl=new wg({canvas:e,context:n,...t}),this.webgl.outputColorSpace=tn,this.isSoftwareGL&&(this.layers=document.createElement("style"),this.layers.textContent=`
          #hud :is(#dash, #progress, #score, #drive, #weapon, #armor, #spotlight, nav,
                   #power, #coach, #boss, .gesture-coach, .lane-edge, .hold, .trail, #slide-rail) {
            will-change: transform;
          }
          #driving { will-change: opacity; }
          #driving :is(.counter svg, .copy, .icon) { will-change: transform; }
          #hud[inert][data-screen=playing] { opacity: .001; }
          #hud.prime-rules #rules-modal {
            display: flex; flex-direction: column; position: fixed; inset: 0;
          }
          #rules-modal, #rules-modal::backdrop, #rules-modal .rules-grid { will-change: transform; }
          /* Keep button text on its own painted surface during the press. */
          #hud :is(.action, .coin):enabled {
            transition: none; transform: none; will-change: transform;
          }
          #hud :is(.action, .coin):enabled:active { opacity: .95; }
          /* Refiltering buttons just before the scene swap blocks software GL. */
          #hud :is(button:enabled, .track .icon, .action .copy, .coin .icon, .primary .icon,
                   h2, #rating span) { filter: none; }
          #hud #title h1 { filter: drop-shadow(0 4px #3e2116); }
          #hud .coin {
            box-shadow: inset 0 0 0 2px #fff4c6, inset 0 0 0 4px #c5874e,
                        inset 0 -7px #f7be75, 0 2px #814527, 0 4px var(--ink);
          }
          #hud .parchment {
            background: linear-gradient(#fffbe0, #ffe7ae 74%, #ecb669);
            box-shadow: inset 0 0 0 3px #ffea95, inset 0 0 0 5px #b5662e,
                        0 6px #74371c, 0 9px var(--ink), 0 13px #301a155c;
          }
          /* Prepaint the inactive dashboard below half an 8-bit alpha step.
             At zero opacity Chromium defers raster until the first live frame. */
          #driving[inert], #hud[data-screen=rules] #driving { opacity: .001; }
          #hud[data-screen=title] #drive::before, #hud[data-screen=title] #charge::before,
          #hud[data-screen=title] :is(.weapon-tier, .drive-label .copy, #fever-glow i, #boss, #combo),
          #hud[data-screen=title] :is(#tutorial, #slide-rail, .hold,
              #btn-skip-tutorial, .spotlight-corners) {
            opacity: 1; visibility: visible;
          }`,document.head.append(this.layers)),e.addEventListener("webglcontextlost",this.onLoss),e.addEventListener("webglcontextrestored",this.onRestore)):this.fallback=e.getContext("2d")??void 0,this.resize(),this.warmup()}warmup(){const e=this.webgl;if(!e)return;const t=this.stage,n=e.getSize(new Be),s=[];try{t.warmTextures(e),t.begin(0,0),t.scenery(0),Qc(t,1,0),Yc(t,53);for(const r of jc)Jc(t,r,0,0);t.bolt(0,1,-3,1,1,-6,1),t.plane(t.label("NICE DODGE!"),0,1,-10,1,.3,0,.01,16777215,!1,!0),t.plane(t.label(As[2]),0,0,-10,2,.6,0,1,ht,!1,!0);for(const r of["runway","danger","chevron","halo","pointer","tracer","star"])t.plane(t.symbol(r),0,2,-5,4,4,0,1,ht,r==="star");t.end();for(const r of t.scene.children)r instanceof Br&&(!r.visible||!r.count)&&(s.push({mesh:r,visible:r.visible,count:r.count}),r.visible=!0,r.count=1);e.compile(t.scene,t.camera),e.setViewport(0,0,64,64),e.render(t.scene,t.camera),e.clear()}catch{}finally{for(const{mesh:r,visible:a,count:o}of s)r.count=o,r.visible=a;e.setViewport(0,0,n.x,n.y)}}sizeBuffer(){const e=this.isSoftwareGL?Math.min(.8,Math.sqrt(this.pixelBudget/(this.width*this.height))):1,t=Math.round(this.width*e),n=Math.round(this.height*e);this.isSoftwareGL&&this.canvas.width===t&&this.canvas.height===n||this.webgl?.setSize(t,n,!1)}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight);const t=Math.min(window.devicePixelRatio||1,2);this.webgl?(this.webgl.setPixelRatio(this.isSoftwareGL?1:t),this.sizeBuffer()):(this.canvas.width=Math.round(this.width*t),this.canvas.height=Math.round(this.height*t),this.fallback?.setTransform(t,0,0,t,0,0)),this.stage.camera.aspect=this.width/this.height,this.stage.viewportHeight=this.height,this.stage.bars.reset(),this.positionCamera()}positionCamera(e=1/0){const t=this.stage.camera,n=je((1.35-t.aspect)/.89),s=je((84-e)/30),r=1.6*(1-n)*s*s*(3-2*s),a=1.65*r,o=Rn(5.49,8.42,n)+r,l=Rn(10.74,15.87,n)+a,c=this.follow*Rn(.54,.089,n);t.fov=Rn(52,67.5,n)+this.car.shot*.18+this.trauma*1.34;const h=(1-n)*je((570-this.height)/195)*s;t.fov+=h*17;const f=Math.max(0,4.94/(t.aspect*Math.tan(t.fov*Tt/360))-l),u=this.trauma*this.trauma;t.position.set(c+u*.164*Math.sin(74*this.time),o+u*.104*Math.cos(89*this.time),l+f+this.car.shot*.046),t.lookAt(c*.68,r+h*3.4,-Rn(17,19.5,n)+a),t.updateProjectionMatrix(),t.updateMatrixWorld()}checkReset(e){if(!(e.level===this.lastLevel&&e.z>=this.distance)){if(this.isSoftwareGL&&this.slowTime>=1.5){const t=this.slowTime/this.sampledFrames,n=t>.024?-5e4:t<.019?25e3:0,s=je(this.pixelBudget+n,145e3,this.maxSoftwarePixels);s!==this.pixelBudget&&(this.pixelBudget=s,this.sizeBuffer()),this.slowTime=this.sampledFrames=0}this.stage.bars.reset(),this.effectCount=0,this.callouts.reset(),this.car=th(),this.lastLevel=e.level,this.follow=e.laneVisualX*on,this.slide=this.trauma=0,this.distance=e.z}}handleEvents(e,t){this.checkReset(t);for(const n of e){let s="",r=ot,a=0,o=!1;switch(n.type){case"auto_fire":this.car.shot=1,this.car.barrel=n.barrelIndex??0,this.trauma=Math.max(this.trauma,n.tier===2?.201:.12);break;case"lane_switch":if(this.slide=1,!n.label)continue;s="NICE DODGE!";break;case"weapon_evolve":this.car.evolve=1,o=!0,s=As[n.tier??t.weaponTier];break;case"gate_flip":this.trauma=Math.max(this.trauma,.44),r=xn,s="FLIPPED!";break;case"gate_claim_blue":case"crate_break":o=!0,s="+POWER";break;case"gate_hit_red":r=ll,s="POWER DOWN!";break;case"overdrive_start":this.car.evolve=1,o=!0,s="OVERDRIVE!";break;case"crystal_ricochet":this.trauma=Math.max(this.trauma,.549),s="RICOCHET!";break;case"barrel_explode":this.trauma=Math.max(this.trauma,.871),a=Math.min(99,Math.max(1,n.combo??1)),s=hl[a],r=16751158;break;case"boss_phase_shift":this.trauma=Math.max(this.trauma,.67),s=uu[t.bossPhase],r=16767817;break;case"kill_boss":this.trauma=1,s="BOSS SHATTERED!";break;case"kill_brute":case"kill_zombie":r=Ug;break;case"player_hit":this.trauma=.915,r=16742439;break;case"gate_charge":r=(n.gateValue??1)<0?16728598:xn;break;case"barricade_clank":case"hit_zombie":case"hit_brute":case"hit_boss":case"barrel_hit":case"crate_hit":case"crystal_hit":this.trauma=Math.max(this.trauma,n.weakHit?.324:.185),r=n.type==="crystal_hit"||n.weakHit?xn:16757542;break;default:continue}if(this.effectCount===this.effects.length)continue;const l=this.effects[this.effectCount++];if(l.ev=n,l.age=0,l.caption=s,l.color=r,l.value=a,l.x=n.type==="auto_fire"?t.laneVisualX*on:mn(n.lane),n.type==="hit_zombie"||n.type==="kill_zombie")for(const c of t.entities){if(c.z>n.z)break;if(c.z===n.z&&c.lane===n.lane){l.x=is(c);break}}s&&this.callouts.show(l,o)}}render(e,t){if(this.lost)return;this.checkReset(e),t=e.phase==="paused"?0:je(t,0,.05),this.isSoftwareGL&&t>0&&e.phase==="playing"?(this.slowTime+=t,this.sampledFrames++):!this.isSoftwareGL&&t>0&&(this.slowTime=je(this.slowTime+(t>.036?t:t<.026?-t/4:0),0,.55),this.slowTime>=.55?this.stage.lowDetail=!0:this.slowTime||(this.stage.lowDetail=!1)),this.time+=t,this.distance=e.z,this.follow=Rn(this.follow,e.laneVisualX*on,1-Math.exp(-9*t));const n=this.car;if(e.phase==="playing"&&e.hitStopTimer<=0&&(n.spin=ln(n.spin-t*e.speed/.607,Mn)),this.positionCamera(e.phase==="title"?1/0:e.length-e.z),this.stage.setChapter(e.chapter),this.webgl){const s=this.stage;s.begin(this.time,this.distance),s.scenery(this.distance),Yc(s,e.phase==="title"?53:e.length-e.z);const r=e.bossMaxPhases>=2?e.bossPhase:0,a=e.entities.at(-1),o=a?.kind==="boss"&&a.alive?a.z-e.z:1/0;e.phase!=="title"&&e.tutorial.active?Wg(s,e,this.time):e.phase!=="title"&&e.bossWeakLane!==null&&o>0&&o<=55?Zg(s,e.bossWeakLane,o,this.time):Qc(s,e.lane,this.distance);for(const l of e.phase==="title"?jc:e.entities){if(s.software&&l.z>e.z+al)break;Jc(s,l,e.z,this.time,r,e.tutorial.active&&l.id===e.tutorial.targetEntityId)}s.bars.draw(s,e.z,t),Yg(s,e,n,this.time),c_(s,e,this.time,this.slide),s_(s,e,this.time);for(let l=this.effectCount-1;l>=0;l--)l_(s,this.effects[l],e);this.callouts.draw(s,e,this.width,this.height),s.end(),this.webgl.render(s.scene,s.camera)}else this.fallback&&this.drawFallback(this.fallback,e);this.trauma=Math.max(0,this.trauma-2.7*t),this.slide=Math.max(0,this.slide-2.3*t),n.shot=Math.max(0,n.shot-21*t),n.evolve=Math.max(0,n.evolve-2.6*t);for(let s=this.effectCount-1;s>=0;s--){const r=this.effects[s];r.age+=t,!(r.age<(r.caption?1:r.ev.type==="auto_fire"?.43:.64))&&(r.caption&&this.callouts.retire(r),this.effects[s]=this.effects[--this.effectCount],this.effects[this.effectCount]=r)}}getTutorialSpotlightScreen(e){if(!e.tutorial.active)return null;const t=lu(e),n=e.tutorial.highlightLane;if(!t&&n===null)return null;const s=this.stage.camera,r=this.projected.set(t?is(t):mn(n),t?cl(t):0,t?e.z-t.z:-20).applyMatrix4(s.matrixWorldInverse),o=this.height*.5*s.projectionMatrix.elements[5]/Math.max(.2,-r.z)*(t?.kind==="boss"?5:t&&ei(t)?4.25:2.68);return r.applyMatrix4(s.projectionMatrix),{x:je(.5+r.x*.5)*this.width,y:je(.5-r.y*.5)*this.height,radius:je(o,Math.min(this.width,this.height)*.135,Math.min(this.width,this.height)*.4),visible:Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&Math.abs(r.z)<=1}}projectTrackToScreen(e,t,n=0){const s=this.projected.set(mn(e),n,this.distance-t).project(this.stage.camera);return{x:(.5+s.x*.5)*this.width,y:(.5-s.y*.5)*this.height,visible:Math.abs(s.x)<=1&&Math.abs(s.y)<=1&&Math.abs(s.z)<=1}}getLaneScreenCenters(e){return[0,1,2].map(t=>{const{x:n,y:s}=this.projectTrackToScreen(t,e+2.9);return{lane:t,x:n,y:s}})}drawFallback(e,t){const n=Math.max(this.width,this.height*2.667);e.drawImage(this.stage.sky.image,(this.width-n)/2,0,n,this.height);const s=(u,d)=>this.projectTrackToScreen(u,t.z+d),r=s(1,118).y,a=this.stage.theme;e.fillStyle=Pr(a.sand),e.fillRect(0,r,this.width,this.height);const o=1-this.stage.camera.position.z;for(const u of Ke)for(let d=0;d<11;d++){const g=this.height*(.051+qe(31*d+u)*.149),v=this.width*(.5+u*(.097+d*.057));e.fillStyle=Pr(a.cliff[d%2?1:2]),e.fillRect(v-g*.49,r-g,g,g*1.17),e.fillStyle=Pr(a.cliff[4]),e.fillRect(v-g*.49,r-g,g,g*.141)}e.fillStyle="#51535b",e.beginPath();for(const u of[-.68,2.68])for(const d of u<0?[o,118]:[118,o]){const g=s(u,d);e.lineTo(g.x,g.y)}e.fill(),e.strokeStyle="white",e.lineWidth=2;for(const u of[.5,1.5])for(let d=-1;d<14;d++){const g=d*8-ln(t.z,8),v=s(u,Math.max(g,o)),p=s(u,Math.max(g+4,o));e.beginPath(),e.moveTo(v.x,v.y),e.lineTo(p.x,p.y),e.stroke()}if(t.tutorial.active){const{highlightLane:u,dangerLanes:d}=t.tutorial,g=Ui(this.time);e.save();for(let v=0;v<3;v++){const p=v===u;if(!(!p&&!d.includes(v))){e.globalAlpha=.56+.39*g;for(let m=0;m<8;m++){const x=p?2+m*6.25:4+m*5,T=s(v-.47,x),y=s(v+.47,x),w=s(v,x+(p?6.25:5));e.drawImage(this.stage.symbol(p?"runway":"danger").image,T.x,w.y,y.x-T.x,T.y-w.y)}if(p)for(let m=0;m<8;m++){const x=2+ln(m*6.25+this.time*10,50),T=s(v-.32,x),y=s(v+.32,x);e.drawImage(this.stage.symbol("chevron").image,T.x,T.y,y.x-T.x,(y.x-T.x)*.35)}}}e.restore()}const l={zombie:"#76b83c",shifter:"#ff8900",brute:"#5c8f2e",boss:"#e63231",barrel:"#dc2626",penalty_gate:"#ef1132",crystal:"#fbbf24",supply_crate:"#af692c",barricade:"#facc15",evo_gate:"#38bdf8"};for(let u=t.entities.length-1;u>=0;u--){const d=t.entities[u];if(!d.alive||d.z<t.z||d.z-t.z>90)continue;const g=1+is(d)/on,v=s(g,d.z-t.z),p=(s(g+1,d.z-t.z).x-v.x)*(d.kind==="boss"?1.64:.73);if(d.kind==="boss"&&t.bossWeakLane!==null&&d.z-t.z<=55){const T=s(t.bossWeakLane,0),y=s(t.bossWeakLane,d.z-t.z);e.strokeStyle="#ffcb18",e.lineWidth=6,e.beginPath(),e.moveTo(T.x,T.y),e.lineTo(y.x,y.y),e.stroke(),e.lineWidth=2}const m=du(d);if(m&&(e.save(),e.translate(v.x+m*p,v.y-p*.7),e.scale(m,1),e.drawImage(this.stage.symbol("shift").image,-p*.4,-p*.4,p*.8,p*.8),e.restore()),d.kind==="brute")for(let T=0;T<3;T++)e.fillStyle=T<d.hp*3/d.maxHp?"#ffbf15":"#592731",e.fillRect(v.x-p/2+T*p/3,v.y-p*1.2,p/3-1,p*.14);e.fillStyle=ei(d)&&d.value>0?l.evo_gate:l[d.kind],e.fillRect(v.x-p/2,v.y-p,p,p),e.strokeStyle="#201828",e.strokeRect(v.x-p/2,v.y-p,p,p);const x=this.stage.label(ei(d)?hu(d.value):fu[d.kind]);e.drawImage(x.image,v.x-p*.485,v.y-p*.688,p*.97,p*.376),d.kind==="barricade"&&e.drawImage(this.stage.symbol("stripes").image,v.x-p*.5,v.y-p*.283,p,p*.227)}const c=this.getTutorialSpotlightScreen(t);if(c?.visible){const u=c.radius*(.65+.09*Ui(this.time));e.drawImage(this.stage.symbol("pointer").image,c.x-u/2,c.y-u*(1.6+.23*Math.sin(this.time*9)),u,u)}const h=s(1+t.laneVisualX,0),f=s(2,0).x-s(1,0).x;e.fillStyle="#1f2937";for(const u of Ke)e.fillRect(h.x+f*(u*.419-.102),h.y-f*.391,f*.204,f*.561);e.fillRect(h.x-f*.301,h.y-f*.668,f*.602,f*.258),e.fillStyle="#2563eb",e.fillRect(h.x-f*.462,h.y-f*.51,f*.924,f*.61),e.fillStyle="#1f2937",e.fillRect(h.x-f*.437,h.y-f*.292,f*.874,f*.314),e.fillStyle="#facc15",e.fillRect(h.x-f*.123,h.y-f*.819,f*.246,f*.312);for(const u of t.projectiles){if(!u.alive)continue;const d=s(u.lane+u.barrelOffset/on,u.z-t.z);e.fillRect(d.x-3,d.y-21,6,21)}e.fillStyle=t.overdriveActive?"#ffd51b":"#3fffff",e.fillRect(h.x-f*.41,h.y-f*.251,f*.82*t.overdriveCharge/100,.21*f)}dispose(){this.effectCount=0,this.callouts.reset(),this.layers?.remove(),this.canvas.removeEventListener("webglcontextlost",this.onLoss),this.canvas.removeEventListener("webglcontextrestored",this.onRestore),this.lost||this.stage.dispose(),this.webgl?.dispose()}}const ss={A:[12,"M0 16 3 0H9L12 16H8L7.5 13H4.5L4 16ZM5 10H7L6 3Z"],B:[11,"M0 0H7Q11 0 10.7 5Q10.7 7 9 7.7Q11 8 11 11Q11 16 7 16H0ZM4 3V6.5H5.3Q7 6.5 7 4.7T5 3ZM4 9.3V13H5Q7 13 7 11.2T5 9.3Z"],C:[11,"M11 6H7V4.5Q7 3 5.5 3T4 4.5V11.5Q4 13 5.5 13T7 11.5V10H11V12Q11 16 6 16H5Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],D:[11,"M0 0H6Q11 0 11 5V11Q11 16 6 16H0ZM4 3.2V12.8H5Q7 12.8 7 11V5Q7 3.2 5 3.2Z"],E:[10,"M0 0H10V3.4H4V6.2H9V9.6H4V12.6H10V16H0Z"],F:[10,"M0 0H10V3.5H4V6.5H9V10H4V16H0Z"],G:[11,"M11 5.5H7V4.5Q7 3 5.5 3T4 4.5V11Q4 13 5.5 13T7 11V10H5.5V7H11V16H8.5L8 14.7Q7 16 4.5 16Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],H:[11,"M0 0H4V6H7V0H11V16H7V9.5H4V16H0Z"],I:[4,"M0 0H4V16H0Z"],J:[10,"M6 0H10V11Q10 16 5 16T0 11V9H3.5V11Q3.5 13 4.8 13T6 11Z"],K:[12,"M0 0H4V6L7.5 0H12L7.6 7 12 16H7.5L5 10 4 11.5V16H0Z"],L:[9,"M0 0H4V12.5H9V16H0Z"],M:[14,"M0 0H5L7 8 9 0H14V16H10.5V6L8.4 16H5.6L3.5 6V16H0Z"],N:[11,"M0 0H4L7.5 8.6V0H11V16H7L3.5 7.6V16H0Z"],O:[11,"M0 5Q0 0 5 0H6Q11 0 11 5V11Q11 16 6 16H5Q0 16 0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],P:[11,"M0 0H6Q11 0 11 5T6 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],Q:[12,"M0 5Q0 0 5.5 0T11 5V11Q11 12 10.5 13L12 14.5 10 17 8 15.6Q7 16 5.5 16Q0 16 0 11ZM4 5V11Q4 13 6 13L5 11.8 6.6 10 7.2 10.6V5Q7.2 3 5.6 3T4 5Z"],R:[11,"M0 0H6Q11 0 11 5Q11 8 8.6 9.2L11.4 16H7L5 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],S:[11,"M11 5H7.2Q7.2 3 5.5 3Q4 3 4 4.2Q4 5.3 7 6.5Q11 8 11 11.3Q11 16 5.5 16T0 10.7H3.9Q4 13 5.6 13Q7 13 7 11.7Q7 10.5 4.3 9.4Q0 7.7 0 4.5Q0 0 5.5 0T11 5Z"],T:[11,"M0 0H11V3.5H7.5V16H3.5V3.5H0Z"],U:[11,"M0 0H4V11Q4 13 5.5 13T7 11V0H11V11Q11 16 5.5 16T0 11Z"],V:[12,"M0 0H4L6 11.5 8 0H12L9 16H3Z"],W:[16,"M0 0H4L5 10 6.5 0H9.5L11 10 12 0H16L13.6 16H9.3L8 8 6.7 16H2.4Z"],X:[12,"M0 0H4.3L6 4.7 7.7 0H12L8.4 8 12 16H7.6L6 11.5 4.4 16H0L3.6 8Z"],Y:[12,"M0 0H4L6 6 8 0H12L8 10V16H4V10Z"],Z:[10,"M0 0H10V3L4.4 12.5H10V16H0V13L5.7 3.5H0Z"],0:[11,"M0 5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],1:[8,"M0 2 4 0H7V16H3V5L0 6Z"],2:[11,"M0 5Q0 0 5.5 0T11 4.5Q11 7 8 9.4L4.6 12.6H11V16H0V13Q0 11 4 8Q7 5.5 7 4.5Q7 3 5.5 3T4 5.5H0Z"],3:[11,"M0 5Q0 0 5.5 0T11 4.4Q11 7 8.5 7.8Q11 8.6 11 11.3Q11 16 5.5 16T0 10.9H4Q4 13 5.5 13T7 11Q7 9.3 5 9.3H3.5V6.4H5Q7 6.4 7 4.6Q7 3 5.5 3T4 5Z"],4:[12,"M0 10 5 0H10V9H12V12H10V16H6V12H0ZM3.6 9H6.4V3.5Z"],5:[11,"M.5 0H10.5V3.5H4V6Q5 5 7 5Q11 5 11 10.5T5.5 16T0 11H4Q4 13 5.5 13T7 10.5Q7 8 5.6 8Q4 8 4 9.4H0Z"],6:[11,"M11 4.5H7Q7 3 5.5 3T4 5V7Q5 5.7 7 5.7Q11 5.7 11 10.5Q11 16 5.5 16T0 11V5Q0 0 5.5 0T11 4.5ZM4 11Q4 13 5.5 13T7 11T5.5 9T4 11Z"],7:[10,"M0 0H10V3L5 16H.5L6 3.4H0Z"],8:[11,"M0 4Q0 0 5.5 0T11 4Q11 7 9 7.8Q11 8.8 11 11.6Q11 16 5.5 16T0 11.6Q0 9 2 7.8Q0 6.8 0 4ZM4 4.6Q4 6.4 5.5 6.4T7 4.6T5.5 2.8T4 4.6ZM4 11.2Q4 13.2 5.5 13.2T7 11.2T5.5 9.2T4 11.2Z"],9:[11,"M0 11.5H4Q4 13 5.5 13T7 11V9Q6 10.3 4 10.3Q0 10.3 0 5.5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11.5ZM4 5Q4 7 5.5 7T7 5T5.5 3T4 5Z"],"&":[13,"M12.7 7 11 12 13 14 10 16.5 8.5 15Q7 16 4.5 16Q0 16 0 12Q0 9 3 7Q1 5 1 3.6Q1 0 5.6 0T10 3.5Q10 5.5 7 7.5L8.6 9.4 9.5 7ZM5.1 10Q2 13 5.2 13L6.6 12.5ZM5.2 5.3Q8 2.6 5.6 2.6Q3.9 2.6 5.2 5.3Z"],"!":[4,"M0 0H4L3.6 11H.4ZM0 12.4H4V16H0Z"],"?":[10,"M0 5Q0 0 5 0T10 4Q10 6.5 7.5 8.3Q6.5 9 6.5 11H3Q3 8 4.6 6.8Q6.5 5 6.5 4.3Q6.5 3 5 3T3.6 5Z M3 12.5H7V16H3Z"],"/":[8,"M0 17 5 -1H8L3 17Z"],"+":[11,"M0 6.5H4V2.5H7V6.5H11V9.5H7V13.5H4V9.5H0Z"],"=":[11,"M0 4H11V7H0ZM0 9H11V12H0Z"],"-":[8,"M0 6H8V9.5H0Z"],"×":[12,"M0 4 2 2 6 6 10 2 12 4 8 8 12 12 10 14 6 10 2 14 0 12 4 8Z"],":":[4,"M0 3H4V7H0ZM0 10H4V14H0Z"],"—":[13,"M0 7H13V9.5H0Z"],".":[4,"M0 12H4V16H0Z"],",":[4,"M0 11H4V15L1 17H0L1 15H0Z"],"(":[6,"M6 0Q1 8 6 16H2Q-2 8 2 0Z"],")":[6,"M0 0Q5 8 0 16H4Q8 8 4 0Z"],"·":[4,"M0 6H4V10H0Z"],"•":[5,"M0 5.5H5V10.5H0Z"],"←":[14,"M0 8 7 1V6H14V10H7V15Z"],"→":[14,"M14 8 7 1V6H0V10H7V15Z"]},Qt=(i,e=0,t=0,n=1)=>`<use href="#${i}" transform="translate(${e} ${t}) scale(${n})"/>`,Ct=(i,e=48)=>`<svg class="icon" viewBox="0 0 ${e} ${e}" aria-hidden="true">${Qt(i)}</svg>`;function yu(i){let e=0,t="";for(const n of i.toUpperCase()){const s=ss[n];s&&(t+=`<use x="${e}" href="#char${n.charCodeAt(0)}"/>`),e+=s?s[0]+1.5:4.8}return{paths:t,width:e-1.5}}function lt(i){const{width:e,paths:t}=yu(i),n=`<svg aria-hidden="true" viewBox="-1 -1 ${e+2} 18" style="width:${(e+2)/16}em">${t}</svg>`;return`<span class="copy"><span class="sr">${i.replaceAll("&","&amp;")}</span>${n}</span>`}const f_=new Map(Object.entries(ss).map(([i,[,e]])=>[i,new Path2D(e)]));function gr(i,e,t){const n=Ne(i);if(n.getAttribute("aria-label")===e)return;n.textContent=e,n.setAttribute("aria-label",e);const s=n.getContext("2d",{willReadFrequently:!0});let r=-1.5;for(const o of e.toUpperCase())r+=ss[o]?ss[o][0]+1.5:4.8;const a=Math.min(n.width/r,n.height/18);s.clearRect(0,0,n.width,n.height),s.save(),s.fillStyle=t,s.translate((n.width-r*a)/2,n.height/18),s.scale(a,n.height/18);for(const o of e.toUpperCase()){const l=f_.get(o);l&&s.fill(l,"evenodd"),s.translate(l?ss[o][0]+1.5:4.8,0)}s.restore()}const Bo={intro:"",standard:"",hard:"HARD",relief:"BONUS",boss:"BOSS"};function nh(i){const e=Bo[i];return e?`<span class="flow-tag ${i}">${i==="boss"?Ct("crown"):""}${lt(e)}</span>`:""}function an(i,e,t,n,s,r,a="none",o=0){const{width:l,paths:c}=yu(i);return`<g transform="translate(${e-n/2} ${t}) scale(${n/l} ${s/16})"
    fill="${r}" stroke="${a}" stroke-linejoin="round" stroke-width="${o}">${c}</g>`}const d_=Object.entries(ss).map(([i,[,e]])=>`<path id="char${i.charCodeAt(0)}" fill-rule="evenodd" d="${e}"/>`).join(""),zt="#2f1d12",p_=`<svg width="0" height="0" class="library" aria-hidden="true"><defs>
  ${d_}
  <g id="digits">${Array.from({length:10},(i,e)=>Qt("char"+(48+e),e===1?2:0,e*18+1)).join("")}</g>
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
  <g stroke="${zt}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path id="crown" fill="currentColor" d="M2 11 14 20 24 4 34 20 46 11 41 34H7ZM7 37H41V43H7Z"/>
    <g id="gold-star" stroke="${zt}" stroke-width="2.8" stroke-linejoin="round">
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
    <g id="shield" stroke="${zt}" stroke-width="2.7" stroke-linejoin="round">
      <path d="M24 2Q34 9 44 9Q44 35 24 46Q4 36 4 9Q15 9 24 2Z" fill="url(#sun)"/>
      <path d="M24 9 38 14Q37 30 24 39Q11 30 10 14Z" fill="url(#blue)" stroke-width="1.7"/>
      <path d="M25 12 17 26H23L21 35 31 21H25Z" fill="#fff6bd" stroke="none"/>
    </g>
    <g id="broken" stroke="${zt}" stroke-width="2.7" stroke-linejoin="round">
      <path fill="#a78b71" d="M23 3 19 19 25 21 17 41Q5 31 4 9ZM32 6 44 9Q43 34 24 45L33 17 27 15Z"/>
    </g>
    <g id="finger" stroke="#281d29" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#ffc35e" d="M18 53 4 36C0 29 7 25 12 29L17 33V9C17 1 28 1 28 9V21C30 16 38 17 39 23Q47 18 49 26Q58 24 58 34L56 44 51 54Z"/>
      <path fill="#fff9df" stroke="none" d="M21 49 6 34Q5 30 10 31L20 40V10Q20 5 25 7L26 26 32 22 38 26 43 24 48 30 52 28Q57 34 48 49Z"/>
      <path fill="none" d="M17 31 17 36M28 20V29M39 22V31M49 26V34"/>
      <rect x="16" y="49" width="38" height="12" rx="5" fill="url(#blue)"/>
      <path stroke="#b7feff" d="M21 53H43"/>
    </g>
    <g id="smg" stroke="${zt}" stroke-width="2.3" stroke-linejoin="round" transform="rotate(-21 24 24)">
      <path fill="url(#steel)" d="M4 10H27V13H46V19H28V22H46V28H27L24 31H18L15 40H6L9 29H3Z"/>
      <path fill="url(#sun)" d="M3 13H24V27H3ZM35 11H40V30H35Z"/>
      <path d="M10 17V23M17 17V23M19 30L21 38H28L26 30"/>
    </g>
    <g id="shotgun" stroke="${zt}" stroke-width="2.1" stroke-linejoin="round" transform="rotate(-26 24 24)">
      <path fill="#be662c" d="M10 19 0 26 2 36 16 29 28 30 26 21Z"/>
      <rect x="14" y="12" width="34" height="9" rx="3" fill="url(#steel)"/>
      <rect x="16" y="21" width="32" height="9" rx="3" fill="url(#steel)"/>
      <path fill="url(#sun)" d="M12 13H25V30H12ZM36 12H41V30H36Z"/>
      <circle cx="17" cy="21" r="2" fill="#fdf0cd"/>
    </g>
    <g id="minigun" stroke="${zt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
      <rect x="10" y="13" width="35" height="21" rx="3" fill="url(#steel)"/>
      <path d="M14 20H43M14 27H43"/>
      <path fill="url(#brass)" d="M2 9H18V38H2ZM32 11H39V36H32Z"/>
      <circle cx="10" cy="23" r="5" fill="#fc6836"/>
    </g>
    <g id="gatling" stroke="${zt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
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
    <g id="zombie" stroke="${zt}" stroke-width="2.2" stroke-linejoin="round">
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
  </g>
</defs></svg>`,m_=["smg","shotgun","minigun","gatling"],ih=`<g stroke="${zt}" stroke-width="5" stroke-linejoin="round">
  <path fill="url(#steel)" d="M103 53 5 42 20 67 34 67 44 88 54 88 66 110 120 110Z"/>
  <path d="M20 66 93 72M42 87 93 90" fill="none"/>
  <path d="M17 50 74 56" stroke="#fff" stroke-width="3"/>
  <path fill="url(#sun)" d="M66 95 104 99 97 144 67 145 54 121Z"/>
  <circle cx="72" cy="120" r="6" fill="url(#steel)" stroke-width="3"/>
  <g transform="rotate(-24 110 136)">${Qt("shell",84,108,1.35)}${Qt("shell",112,100,1.65)}</g>
</g>`,g_=`<svg class="emblem" viewBox="0 0 540 218" aria-hidden="true">
  ${ih}<g transform="translate(540) scale(-1 1)">${ih}</g>
  <path fill="url(#sun)" stroke="${zt}" stroke-width="6" stroke-linejoin="round"
    d="M60 45 96 23 222 23 270 6 318 23 444 23 480 45 460 123 423 158 270 181 117 158 80 123Z"/>
  <path fill="#853922" stroke="${zt}" stroke-width="5" d="M73 51 99 33H441L467 51 450 111H90Z"/>
  <path fill="#403047" d="M82 55 103 39H437L458 55 449 86H91Z"/>
  ${Qt("gold-star",248,1,.92)}
  ${an("DEAD-TRACK",270,51,341,42,zt,zt,3)}
  ${an("DEAD-TRACK",270,47,341,42,"#fff9d8")}
  ${an("RELOAD",270,107,287,62,"#a73c18",zt,3.6)}
  ${an("RELOAD",270,100,287,62,"url(#sun)",zt,1.9)}
  ${an("RELOAD",270,100,287,62,"url(#sun)")}
  <path fill="#542b1c" stroke="${zt}" stroke-width="4" stroke-linejoin="round" d="M11 179H529L520 196 529 213H11L20 196Z"/>
  <path stroke="#eba241" stroke-width="2" d="M29 183H511M29 209H511"/>
  ${an("Slide to steer",131,188,201,16,"#fff0c5")}
  ${Qt("gold-star",239,184,.48)}
  ${an("Auto-fire is on!",386,188,241,16,"#ffd752")}
</svg>`,dl=`<path fill="#a85432" d="M0 0H300V96H0Z"/>
  <path fill="#e5a758" d="M0 0H300V96H0Z"/>
  <path fill="#75605a" stroke="#fff1c7" stroke-width="4" d="M46 -5H254L320 102H-20Z"/>
  <path stroke="#ffdfaa" stroke-width="3" stroke-dasharray="16 10" d="M112 -3 94 102M188 -3 206 102"/>`,Eu=`<g stroke="#21233b" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="36" cy="47" rx="38" ry="7" fill="#31262d" opacity=".4"/>
  <path fill="#2a2c3e" d="M0 25H14V49H0ZM57 25H71V49H57Z"/>
  <path fill="url(#blue)" d="M4 21 12 5H60L67 21V42H4Z"/>
  <path fill="#314360" d="M12 22 17 9H54L60 22Z"/>
  <path stroke="#b5deff" d="M22 19 25 13M30 19 33 13"/>
  <rect x="17" y="24" width="38" height="18" fill="#242330" rx="3"/>
  ${[20,28,36,44].map(i=>Qt("shell",i,26,.38)).join("")}
  <path stroke="#ff623d" stroke-width="6" d="M10 27V37M61 27V37"/>
  <path stroke="#acbbd3" stroke-width="4" d="M18 45H53"/>
</g>`,__=`${dl}
  <path stroke="#ff972a" stroke-width="11" stroke-dasharray="10 5" stroke-linecap="round" d="M66 47V-4M88 44V-7"/>
  <path stroke="#fffeb4" stroke-width="5" stroke-dasharray="8 7" stroke-linecap="round" d="M66 46V-5M88 43V-8"/>
  <path fill="#fff589" stroke="#f77611" stroke-width="2" d="M56 41 51 25 66 36 76 23 83 39 103 23 98 46Z"/>
  <g transform="translate(41 40)">${Eu}</g>
  <path fill="#8ffaff" stroke="#1d263a" stroke-width="4" stroke-linejoin="round" d="M132 45 159 21V35H263V21L290 45 263 69V55H159V69Z"/>
  <circle cx="205" cy="26" r="20" stroke="#fff8ad" stroke-width="5" fill="#ffb32c"/>
  ${Qt("finger",179,14,1.23)}`,v_=`<path fill="#153968" d="M0 0H300V96H0Z"/>
  <path fill="#71242b" d="M0 48H156L129 96H0Z"/>
  ${Qt("gate",8,1,.93)}${an("+1 → +3",100,14,85,20,"#9dffff")}
  ${["shotgun","minigun","gatling"].map((i,e)=>Qt(i,154+e*48,0,.87)+an("T"+(e+2),164+e*48,30,17,12,"#fff598")).join("")}
  <path fill="#ff5e46" stroke="#ffbd8b" stroke-width="2" d="M12 91V61L20 53H44L52 61V91H45V64L41 60H23L18 64V91Z"/>
  ${an("-2",81,62,40,22,"#ffdbb2")}${an("→",145,61,39,25,"#fff495")}
  ${Qt("gate",175,49,.94)}${an("+1 BLUE!",257,63,74,18,"#9dffff")}`,x_=`${dl}
  <path fill="none" stroke="#213446" stroke-width="18" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="none" stroke="#55eafa" stroke-width="10" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="#55eafa" stroke="#213446" stroke-width="3" stroke-linejoin="round" d="M37 32 55 9 73 32Z"/>
  <g stroke="#302238" stroke-width="3" stroke-linejoin="round">
    <path fill="#ae6b43" d="M125 9H132V42H125ZM168 9H175V42H168Z"/>
    <path fill="#ffcf28" d="M117 13H183V34H117Z"/>
    <path fill="#302238" stroke="none" d="M118 13H128L138 34H128ZM138 13H148L158 34H148ZM158 13H168L178 34H168Z"/>
    <circle cx="128" cy="8" r="5" fill="#ff652e"/><circle cx="171" cy="8" r="5" fill="#ff652e"/>
  </g>
  <g transform="translate(113 43) rotate(-9 36 25)">${Eu}</g>
  <path fill="#ffcb26" opacity=".7" d="M208 0H258L300 96H213Z"/>
  ${Qt("zombie",210,1,1.38)}
  <path fill="url(#steel)" stroke="#272339" stroke-width="3" d="M213 28Q213 3 243 3T273 28H263L244 22 224 28Z"/>
  <path fill="#fff3b4" stroke="#272339" stroke-width="2" d="M225 14 207 4 216 22ZM260 14 277 4 270 22Z"/>
  <rect x="210" y="65" width="79" height="26" rx="10" fill="#4d2313" stroke="#ffe540" stroke-width="3"/>
  ${an("2× DPS",250,70,63,16,"#ffec62")}`,sh="M267 57 49 67 189 33 64 20",M_=`${dl}${Qt("zombie",76,0,.8)}${Qt("zombie",143,13,.88)}
  <path fill="none" stroke="#ff8f11" stroke-width="11" stroke-linejoin="round" d="${sh}"/>
  <path fill="none" stroke="#fff68b" stroke-width="5" stroke-linejoin="round" d="${sh}"/>
  <g stroke="#fffbd4" stroke-width="2.3" stroke-linejoin="round">
    <path fill="url(#sun)" d="M217 34 236 6 255 34 249 75 236 88 222 75Z"/>
    <path fill="#fff590" d="M217 34 236 6 229 37Z"/><path fill="#ffc21c" d="M229 37 236 6 244 37 236 88Z"/>
    <path fill="none" d="M217 34 229 37H244L255 34M229 37 236 88"/>
    <path stroke="#ffdc23" fill="#fff" d="M49 51 52 63 65 67 52 71 49 83 46 71 33 67 46 63Z"/>
  </g>
  <rect x="94" y="61" width="110" height="29" rx="14" fill="#643017" stroke="#ffdb4c" stroke-width="3"/>
  ${an("2×",149,66,46,19,"#fff394")}
  <path fill="#fff381" d="M15 23 37 32 49 9 61 28 84 17 75 41 94 55 73 60 78 81 53 70 31 88 29 65 9 64 26 45Z"/>
  <g stroke="#58201b" stroke-width="2.6">
    <rect x="33" y="22" width="36" height="52" rx="6" fill="#ef4934"/>
    <path fill="#fc3" d="M31 37H71V59H31Z"/>
    <ellipse cx="51" cy="22" rx="17.5" ry="4" fill="#ff7551"/>
    <path fill="#7f2618" d="M50 41 57 54H44Z"/>
  </g>`;function _r(i,e,t,n,s,r=e){return`<article class="rule-card">
    <h3><b>${lt(String(i))}</b>${lt(e)}</h3>
    <svg role="img" aria-label="${r}" class="illustration" viewBox="0 0 300 96">${t}</svg>
    <div class="caption">${lt(n)}</div>
    <div class="detail">${s.map(lt).join(" ")}</div>
  </article>`}function Es(i,e,t){return`<button class="coin" id="btn-${i}" aria-label="${e}" title="${e}">${Ct(t)}</button>`}function nn(i,e,t="",n=""){return`<button class="action ${n}" id="btn-${i}">${t?Ct(t):""}${lt(e)}</button>`}const S_=`<section id="title" hidden>
  <h1><span class="sr">DEAD-TRACK RELOAD</span>${g_}
    <span class="sr">SLIDE TO STEER • AUTO-FIRE IS ON!</span>
  </h1>
  <div class="launch">
    ${nn("play","PLAY","play","primary")}
    ${nn("endless","ENDLESS","infinite")}
    ${nn("levels","LEVELS","grid")}
  </div>
</section>`;function vr(i,e){const t=`<svg aria-hidden="true" viewBox="0 0 12 180">${Qt("digits")}</svg>`;return`<span class="counter" role="img" id="${i}">${t.repeat(e)}</span>`}function xr(i,e){const t=Ne(i),n=String(Math.round(e));t.setAttribute("aria-label",n);const s=t.children.length-n.length;for(let r=0;r<t.children.length;r++){const a=r<s?10:Number(n[r-s]);t.children[r].style.transform=`translateY(-${a*10}%)`}}const rh=`<svg viewBox="0 0 70 64" aria-hidden="true" class="chevrons">
  <path d="M4 4H22L42 32 22 60H4L23 32ZM30 4H48L68 32 48 60H30L49 32Z"
    stroke="#ffbf00" stroke-width="8" stroke-opacity=".55" stroke-linejoin="round" fill="none"/>
  <path d="M4 4H22L42 32 22 60H4L23 32ZM30 4H48L68 32 48 60H30L49 32Z"
    stroke="#492301" stroke-width="4" stroke-linejoin="round" fill="url(#sun)"/>
</svg>`,b_=`<div id="tutorial" aria-hidden="true">
  <div class="veil-layer" aria-hidden="true">
    <div id="veil-top" class="veil-bar"></div>
    <div id="veil-bottom" class="veil-bar"></div>
    <div id="veil-left" class="veil-bar"></div>
    <div id="veil-right" class="veil-bar"></div>
  </div>
  <div id="spotlight" class="tutorial-spotlight" aria-hidden="true">
    <i class="spotlight-corners"></i>
    <i class="pulse-ring gold"></i><i class="pulse-ring cyan"></i>
  </div>
  <div class="lane-edge" aria-hidden="true">${rh}</div>
  <div class="gesture-coach" aria-hidden="true">
    <div class="trail"><i></i></div>${rh}
    <span class="hold">${lt("HOLD!")}</span>
    <svg class="coach-hand" viewBox="0 0 64 64">${Qt("finger")}</svg>
  </div>
  <div id="coach" role="status">
    <span id="step"><canvas id="step-count" width="108" height="54"></canvas></span>
    <div class="coach-copy">
      <canvas id="instruction" width="1056" height="54"></canvas>
      <canvas id="sub-hint" width="1056" height="54"></canvas>
    </div>
    ${nn("skip-tutorial","SKIP")}
  </div>
</div>`,y_=`<section id="driving" inert>
  <div id="fever-glow" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  ${b_}
  <div id="dash">
    <button id="btn-select" class="pill" aria-label="Select level">
      <span id="level"></span><span id="flow-badge" hidden></span><span class="caret"></span>
    </button>
    <div id="armor" class="pill" role="img"></div>
    <div id="progress" class="pill" role="progressbar" aria-label="Track progress">
      <div class="track"><div id="distance"></div><div id="track-car">${Ct("buggy")}</div>${Ct("flag")}</div>
    </div>
    <div id="score" class="pill" role="group" aria-label="Score">${vr("points",8)}<b id="combo">${lt("COMBO ×")}${vr("combo-count",4)}</b></div>
    <div id="loadout">
      <div id="weapon" class="pill">${m_.map((i,e)=>`<span class="weapon-tier" data-tier="${e+1}"><i>${Ct(i)}</i>${lt(As[e+1])}</span>`).join("")}</div>
      <div id="power" class="pill">${lt("PWR ×")}${vr("firepower",2)}</div>
      <div id="drive" role="meter" aria-label="Overdrive" aria-valuemin="0" aria-valuemax="100">
        <div class="drive-label">${lt("AUTO")}${lt("2× OVERDRIVE!")}</div>
        <div class="gauge"><i id="charge"></i></div>
      </div>
    </div>
  </div>
  <div id="boss" role="status">
    ${Ct("zombie")}
    <span id="boss-phase">${[1,2,3].map(i=>`<em>${lt("P"+i)}</em>`).join("")}</span>
    <div id="boss-health"><div><i></i></div><canvas id="boss-aim" width="825" height="54"></canvas></div>
    ${vr("boss-hp",4)}
  </div>
  <div id="crate-hint" role="status">${Ct("weapon-chest")}${lt("BLAST GOLD CRATES FOR POWER!")}</div>
  <div id="slide-rail" aria-hidden="true">
    <div>${Ct("left")}${lt("SLIDE TO STEER · AUTO-FIRE ON")}${Ct("left")}</div>
    <div class="slide-track"><i id="puck"></i></div>
  </div>
</section>`,E_=`<section id="curtain" hidden>
  <div class="parchment" id="menu" hidden>
    <h2 id="menu-title"></h2>
    <div class="actions">
      ${nn("resume","RESUME","play","primary")}
      ${nn("restart","RESTART","reset")}
    </div>
    <div id="chapter-tabs" role="tablist" aria-label="Chapters">
      ${Ai.map(({id:i})=>`<button role="tab" data-chapter="${i}" id="chapter-${i}" aria-controls="level-grid">
        ${lt("CH "+i)}<span class="chapter-stars">${Ct("gold-star")}<span id="chapter-score-${i}"></span></span>
      </button>`).join("")}
    </div>
    <h3 class="divider" id="chapter-title"></h3>
    <div id="level-grid" role="tabpanel"></div>
    <div class="actions">
      ${nn("menu-rules","HOW TO PLAY","help")}
      ${nn("menu-endless","ENDLESS MODE","infinite")}
    </div>
  </div>
  <div class="parchment result" id="won" hidden>
    <h2>${lt("TRACK CLEARED!")}</h2>
    <div id="rating" role="img"></div>
    <div id="badges"></div>
    <div class="actions">
      ${nn("next","NEXT LEVEL","play","primary")}
      ${nn("replay","REPLAY","reset")}
    </div>
    ${nn("try-endless","TRY ENDLESS","infinite")}
  </div>
  <div class="parchment result" id="failed" hidden>
    <h2>${lt("BUGGY WRECKED!")}</h2>
    <div id="tip"></div>
    <div class="actions">
      ${nn("retry","RETRY","reset","primary")}
      ${nn("fail-levels","LEVELS","grid")}
    </div>
  </div>
</section>`,T_=`<dialog id="rules-modal" role="dialog" aria-modal="true" aria-labelledby="rules-title" class="parchment">
  <header>
    <h2 id="rules-title">${Ct("gold-star")}${lt("HOW TO PLAY")}${Ct("gold-star")}</h2>
    ${Es("dismiss","Close rules","cross")}
  </header>
  <div class="rules-grid">
    ${_r(1,"1-FINGER STEER + AUTO-FIRE",__,"DRAG OR TAP LANES",["Your gun fires non-stop!"])}
    ${_r(2,"SHOOT GATES TO UPGRADE",v_,"FIRE AT RED UNTIL IT TURNS BLUE!",["Drive through blue to claim the boost."])}
    ${_r(3,"PRISM OVERDRIVE & BARRELS",M_,"SHATTER PRISMS FOR 2× GOLDEN OVERDRIVE!",["Prisms zap 3 lanes. Blast barrels to clear hordes."])}
    ${_r(4,"DODGE BARRICADES & MELT BOSS",x_,"DODGE STRIPES. WATCH STALKER ARROWS!",["Aim down the glowing weak lane for 2× damage."])}
  </div>
  <footer class="actions">
    ${nn("replay-tutorial","REPLAY TUTORIAL","reset")}
    ${nn("close-rules","RESUME","play","primary")}
  </footer>
</dialog>`,Ne=i=>document.getElementById(i),Mr=(i,e)=>{Ne(i).innerHTML=lt(e)},Ji=(i,e)=>{Ne(i).toggleAttribute("hidden",!e)},Ua={active:!1,blocking:!1,stepId:null,highlightLane:null,dragDirection:null,x:0,y:0,radius:0},ah=["Left","Center","Right"];function w_(i){const e=i.search(/[!.] /)+1,t=e?i.slice(0,e):"BUGGY DOWN!",n=i.slice(e).trim(),s=n.length/2,r=n.lastIndexOf(" ",s),a=n.indexOf(" ",s),o=r>=0&&(a<0||s-r<a-s)?r:a,l=o>0?[n.slice(0,o),n.slice(o+1)]:[n];return`<div id="fail-tip" role="status">${lt(t)} ${l.map(lt).join(" ")}</div>`}class A_{constructor(e,t){H(this,"levelsOpen",!1);H(this,"dialog");H(this,"previous");H(this,"displayedPercent",-1);H(this,"displayedLevel",0);H(this,"tutorialSpotlight",Ua);H(this,"laneChanges",0);H(this,"screen","");H(this,"crateHintSeen",!1);H(this,"crateHintUntil",0);H(this,"stars",[]);H(this,"highestUnlockedLevel",1);H(this,"currentLevel",1);H(this,"chapter",1);this.root=e,this.onCrateHint=t,e.innerHTML=`${p_}${S_}${y_}${E_}
      <nav aria-label="Game controls">
        ${Es("rules","How to Play","help")}${Es("audio","Sound","sound")}
        ${Es("haptics","Haptics","phone")}${Es("pause","Pause","pause")}
      </nav>${T_}`,this.dialog=e.querySelector("dialog")}setProgress(e){this.stars=Array.from(e.levelStars,Number),this.highestUnlockedLevel=e.highestUnlockedLevel,this.currentLevel!==e.currentLevel&&(this.chapter=br[e.currentLevel-1].chapter),this.currentLevel=e.currentLevel,this.crateHintSeen=e.crateHintSeen,this.crateHintSeen||(this.crateHintUntil=0),this.screen==="menu"&&(this.screen="")}beginRun(){this.levelsOpen=!1,this.setRules(!1),this.resetTrack()}resetTrack(){this.laneChanges=0,Ne("slide-rail").classList.remove("subtle"),this.crateHintUntil=0,this.previous=void 0}get rulesOpen(){return this.dialog.open}setRules(e){if(e!==this.rulesOpen)if(e){const t=this.previous?.phase==="playing"?"RESUME":"GOT IT!",n=Ne("btn-close-rules");n.textContent!==t&&(n.innerHTML=Ct("play")+lt(t)),this.dialog.showModal(),this.dialog.scrollTop=0,this.dialog.querySelector(".rules-grid").scrollTop=0}else this.dialog.close()}setPreferences(e,t){Ne("btn-audio").setAttribute("aria-pressed",String(!e)),Ne("btn-haptics").setAttribute("aria-pressed",String(t))}menu(e){const t=e.phase==="paused";Mr("menu-title",t?"PAUSED":"SELECT LEVEL"),Ne("btn-resume").innerHTML=Ct(t?"play":"left")+lt(t?"RESUME":"BACK"),Ji("btn-restart",t);for(const{id:n,name:s,startLevel:r,endLevel:a}of Ai){const o=this.stars.slice(r-1,a).reduce((c,h)=>c+h,0),l=(a-r+1)*3;Mr("chapter-score-"+n,o+"/"+l),Ne("chapter-"+n).setAttribute("aria-label",`Chapter ${n}, ${s}, ${o} of ${l} stars`)}this.selectChapter(this.chapter,e)}selectChapter(e,t){const n=Ai.find(l=>l.id===e);if(!n)return;this.chapter=e;for(const l of Ai){const c=Ne("chapter-"+l.id);c.setAttribute("aria-selected",String(l.id===e)),c.tabIndex=l.id===e?0:-1}const{startLevel:s,endLevel:r,name:a}=n;Mr("chapter-title",`${a} · ${s}—${r}`);const o=Ne("level-grid");o.setAttribute("aria-labelledby","chapter-"+e),o.innerHTML=br.slice(s-1,r).map(({level:l,flowTag:c})=>{const h=this.stars[l-1],f=l>this.highestUnlockedLevel,u=l===(t.mode==="endless"?this.currentLevel:t.level),d=[1,2,3].map(v=>`<i class="${h>=v?"earned":""}">${Ct("gold-star")}</i>`).join(""),g=Bo[c];return`<button data-level="${l}" aria-label="Level ${l}${g?", "+g:""}, ${f?"locked":h+" stars"}"
        aria-current="${u}" ${f?"disabled":""}>
        <span class="tile-number">${f?Ct("lock"):""}${lt(String(l))}</span>
        <span class="tile-stars">${d}</span>${nh(c)}
      </button>`}).join("")}result(e){const t=e.phase==="won",n=Ne(t?"badges":"tip");if(n.innerHTML=`<div class="stats">${lt("SCORE "+e.score)}${lt("BEST COMBO X"+e.maxCombo)}</div>`,t){Ne("rating").setAttribute("aria-label",`${e.starsEarned} of 3 stars`),Ne("rating").innerHTML=[1,2,3].map(r=>`<span class="${r<=e.starsEarned?"earned":""}">${Ct("gold-star")}</span>`).join(""),n.innerHTML+=`<div class="awards">
        ${e.bossDefeated?lt("BOSS DEFEATED"):""}${e.hitsTaken?"":lt("ZERO HITS")}</div>`;const s=e.level===e.totalLevels;Ne("btn-next").innerHTML=Ct("play")+lt(s?"PLAY AGAIN":"NEXT LEVEL"),Ji("btn-try-endless",s)}else n.innerHTML+=w_(e.failTip)}changeScreen(e,t){t==="menu"&&this.screen!=="rules"&&this.screen!==""&&(this.chapter=e.mode==="endless"?br[this.currentLevel-1].chapter:e.chapter),this.screen=t,this.root.dataset.screen=t,Ji("title",t==="title"),t!=="rules"&&(Ne("driving").inert=t!=="playing"),t==="title"&&this.dashboard(e),Ji("curtain",["menu","failed","won"].includes(t));for(const r of["menu","failed","won"])Ji(r,t===r);const n=Ne("btn-pause"),s=t==="menu"?e.phase==="paused"?"Resume":"Back":"Pause";n.title!==s&&(n.innerHTML=Ct(t==="menu"?"play":"pause"),n.setAttribute("aria-label",s),n.title=s),t==="menu"&&this.menu(e),(t==="won"||t==="failed")&&this.result(e)}dashboard(e){const t=this.previous,n=e.mode==="campaign"?e.level:-e.endlessWave;if(n!==this.displayedLevel){this.displayedLevel=n,Mr("level",e.mode==="campaign"?`CH ${e.chapter} · LV ${e.level}`:"ENDLESS W"+e.endlessWave);const l=nh(e.flowTag);Ne("flow-badge").innerHTML=l,Ji("flow-badge",!!l),Ne("btn-select").classList.toggle("special",!!l),Ne("btn-select").setAttribute("aria-label",`Select level, ${e.levelName} ${Bo[e.flowTag]}`)}if(e.weaponTier!==t?.weaponTier){const l=Ne("weapon");for(const c of l.children){const h=Number(c.dataset.tier);c.classList.toggle("current",h===e.weaponTier),c.setAttribute("aria-hidden",String(h!==e.weaponTier))}l.classList.toggle("evolved",!!t&&e.weaponTier>t.weaponTier)}if(e.hp!==t?.hp){const l=Ne("armor");l.children.length!==e.maxHp&&(l.innerHTML=`<span>${Ct("shield")}${Ct("broken")}</span>`.repeat(e.maxHp));for(let c=0;c<e.maxHp;c++)l.children[c].classList.toggle("lost",c>=e.hp);l.setAttribute("aria-label",`Armor ${e.hp} of ${e.maxHp}`)}if(e.score!==t?.score&&xr("points",e.score),e.combo!==t?.combo&&(Ne("combo").classList.toggle("live",e.combo>=2),e.combo>=2&&xr("combo-count",e.combo)),e.firepower!==t?.firepower&&xr("firepower",e.firepower),e.overdriveActive!==t?.overdriveActive&&Ne("driving").classList.toggle("fever",e.overdriveActive),!t||e.overdriveCharge!==t.overdriveCharge||e.overdriveTimer!==t.overdriveTimer||e.overdriveActive!==t.overdriveActive){const l=e.overdriveActive?e.overdriveTimer/e.overdriveMax:e.overdriveCharge/100;Ne("charge").style.transform=`scaleX(${l})`,Ne("drive").setAttribute("aria-valuenow",String(Math.round(100*l)))}(!t||t.tutorial.active!==e.tutorial.active)&&Ne("slide-rail").classList.toggle("live",e.tutorial.active||e.mode==="campaign"&&e.level<=3),e.lane!==t?.lane&&(Ne("tutorial").dataset.lane=String(e.lane),Ne("puck").style.transform=`translateX(${(e.lane-1)*100}%)`,t&&++this.laneChanges===3&&Ne("slide-rail").classList.add("subtle"));const s=Math.min(100,Math.max(0,100*e.progress));(!t||Math.abs(s-this.displayedPercent)>=.15||s!==this.displayedPercent&&(s===0||s===100))&&(Ne("distance").style.transform=`scaleX(${s/100})`,Ne("track-car").style.transform=`translateX(${s-100}%)`,this.displayedPercent=s),(!t||Math.round(s)!==Math.round(t.progress*100))&&Ne("progress").setAttribute("aria-valuenow",String(Math.round(s)));const r=!!Oa(e),a=e.phase==="playing"&&!e.tutorial.active&&!r;!this.crateHintSeen&&a&&e.entities.some(l=>l.alive&&l.kind==="supply_crate"&&l.z>=e.z+6&&l.z<=e.z+44)&&(this.crateHintSeen=!0,this.crateHintUntil=e.elapsedTime+2.2,this.onCrateHint()),Ne("crate-hint").classList.toggle("live",a&&e.elapsedTime<this.crateHintUntil);const o=t&&!!Oa(t);if(r!==o&&Ne("driving").classList.toggle("boss-live",r),!!r){if(!o||e.bossPhase!==t.bossPhase||e.bossWeakLane!==t.bossWeakLane){const l=e.bossMaxPhases>=2;for(const[h,f]of[...Ne("boss-phase").children].entries())f.classList.toggle("lit",h<e.bossPhase),f.classList.toggle("unused",!l||h>=e.bossMaxPhases);const c=e.bossWeakLane;Ne("boss").classList.toggle("weak",l&&c!==null),l&&c!==null&&gr("boss-aim","WEAK LANE: "+ah[c].toUpperCase()+" · 2× DPS!","#fff175")}(!o||e.bossHp!==t.bossHp||e.bossMaxHp!==t.bossMaxHp)&&(Ne("boss-health").querySelector("i").style.transform=`scaleX(${e.bossHp/e.bossMaxHp})`,xr("boss-hp",Math.ceil(e.bossHp)))}}prepareGuide(e,t){this.dashboard(e),Ne("tutorial").classList.add("live"),this.paintGuide(e,t)}paintGuide(e,t){const n=e.tutorial,s=this.previous?.tutorial,r=Ne("tutorial");(!s?.active||s.stepId!==n.stepId||s.prompt!==n.prompt||s.subHint!==n.subHint)&&(gr("step-count",`${n.stepIndex+1}/${n.totalSteps}`,"#341927"),gr("instruction",n.prompt,"#fff28a"),gr("sub-hint",n.subHint,"#ffffff")),(!s?.active||s.dragDirection!==n.dragDirection)&&(r.dataset.direction=n.dragDirection??"hold"),(!s?.active||s.blocking!==n.blocking)&&r.classList.toggle("blocking",n.blocking);const a=t.getTutorialSpotlightScreen(e),{x:o,y:l,radius:c}=a?.visible?a:{x:((n.highlightLane??e.lane)+.5)*innerWidth/3,y:innerHeight*.55,radius:Math.min(92,Math.max(42,innerWidth*.15))},h=73/64*1.15,f=innerWidth,u=innerHeight,d=Math.min(Math.floor(Math.min(f,u)/2),4+Math.ceil(24*h)),g=Math.max(d,Math.min(f-d,Math.round(o))),v=Math.max(d,Math.min(u-d,Math.round(l))),p=Math.min(g,v,f-g,u-v)-4,m=Math.max(1,Math.min(Math.round(c),Math.floor(p/h))),x=v-m,T=v+m,y=g-m,w=g+m;return Ne("spotlight").style.transform=`translate3d(${g}px,${v}px,0) scale(${m/64})`,Ne("veil-top").style.transform=`translate3d(0,0,0) scale(${f},${x})`,Ne("veil-bottom").style.transform=`translate3d(0,${T}px,0) scale(${f},${u-T})`,Ne("veil-left").style.transform=`translate3d(0,${x}px,0) scale(${y},${m*2})`,Ne("veil-right").style.transform=`translate3d(${w}px,${x}px,0) scale(${f-w},${m*2})`,{active:!0,blocking:n.blocking,stepId:n.stepId,highlightLane:n.highlightLane,dragDirection:n.dragDirection,x:g,y:v,radius:m}}update(e,t){const n=this.rulesOpen?"rules":this.levelsOpen||e.phase==="paused"?"menu":e.phase;if(n!==this.screen&&this.changeScreen(e,n),n==="playing"){this.dashboard(e);const s=e.tutorial.active;if(s!==this.previous?.tutorial.active){const r=Ne("tutorial");r.setAttribute("aria-hidden",String(!s)),r.classList.toggle("live",s)}this.tutorialSpotlight=s?this.paintGuide(e,t):Ua,this.previous=e}else this.tutorialSpotlight=Ua,this.previous=void 0}primaryButton(e){const t=this.rulesOpen?"close-rules":this.levelsOpen||e.phase==="paused"?"resume":e.phase==="title"?"play":e.phase==="won"?"next":e.phase==="failed"?"retry":"rules";return Ne("btn-"+t)}targets(e){const t=this.primaryButton(e),{left:n,top:s,width:r,height:a}=t.getBoundingClientRect(),o={id:t.id,label:t.getAttribute("aria-label")||t.textContent.trim(),x:n+r/2,y:s+a/2,radius:Math.min(r,a)/2};return e.phase!=="playing"||this.rulesOpen||this.levelsOpen?[o]:[...ah.map((c,h)=>({id:"lane-"+h,label:c+" lane",x:(h+.5)*innerWidth/3,y:innerHeight*.68,radius:Math.min(48,innerWidth*.12,innerHeight*.08)})),o]}}const R_={currentLevel:1,highestUnlockedLevel:1,bestScore:0,endlessBestScore:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,crateHintSeen:!1,levelStars:"0".repeat(kn)};function Us(i){return Math.max(1,Math.min(kn,Math.trunc(i)||1))}function oh(i){return Us(i.replace(/0+$/,"").length+1)}const bt=new Hu({gameId:"012-dead-track-reload",schemaVersion:1,defaults:R_,legacyMigrate(i){let e=!1;function t(c){const h=i("dead-track."+c);return h!==null&&(e=!0),h}const n=Number(t("best")),s=Array.from({length:kn},(c,h)=>{const f=Number(t("stars."+(h+1)));return Number.isSafeInteger(f)?Math.min(3,Math.max(0,f)):0}).join(""),r=oh(s),a=t("muted")!=="1",o=t("haptics")!=="0",l=t("guided")==="1";return e?{bestScore:Number.isSafeInteger(n)?n:0,levelStars:s,currentLevel:r,highestUnlockedLevel:r,soundEnabled:a,hapticsEnabled:o,tutorialCompleted:l}:null},normalize(i){return i.levelStars=i.levelStars.slice(0,kn).replace(/[^0-3]/g,"0").padEnd(kn,"0"),i.currentLevel=Us(i.currentLevel),i.highestUnlockedLevel=Math.max(i.currentLevel,Us(i.highestUnlockedLevel),oh(i.levelStars)),i.bestScore=Math.max(0,Math.trunc(i.bestScore)),i.endlessBestScore=Math.max(0,Math.trunc(i.endlessBestScore)),i}});function Ss(i,e){const t=new Wr(i.currentLevel,i.bestScore);return e&&t.startCampaign(i.currentLevel),i.currentLevel===1&&i.tutorialCompleted&&t.skipTutorial(),t}function lh(i){const e=new Wr(1,i.endlessBestScore);return e.startEndless(),e}async function C_(){await bt.init();const i=bt.get(),e=document.querySelector("#game-canvas"),t=document.getElementById("hud"),n=new Ku,s=new Gu;let r=Ss(i,!1);const a=new u_(e),o=new A_(t,()=>bt.patch({crateHintSeen:!0})),l=a.isSoftwareGL?Ss({...i,currentLevel:1,tutorialCompleted:!1},!0).getState():null,c=new af,h={swipeCount:0,dragSteerCount:0,tapLaneCount:0,misTapCount:0},f=new Set(["kill_zombie","kill_brute","kill_boss","crystal_ricochet","crate_break","gate_claim_blue","gate_flip","weapon_evolve"]);let u=r.getState(),d=null,g=!i.soundEnabled;const v=()=>typeof document.hasFocus=="function"?document.hasFocus():!0;let p=v(),m=document.hidden;const x=()=>m||!p;let T=!1,y=!1,w=!1,E=!1,_=null,b=!1;const P=30;let R=null,I=performance.now(),N=0,L=!0;function z(K){g=!K.soundEnabled,n.setUserMuted(g),s.setEnabled(K.hapticsEnabled),o.setPreferences(g,K.hapticsEnabled),o.setProgress(K)}z(i);function G(){const K=R?.id;R=null,K!==void 0&&e.hasPointerCapture(K)&&e.releasePointerCapture(K)}function Z(K){const xe=u;u=r.getState();const Ie=r.drainEvents();Ie.length&&!x()&&(n.playEvents(Ie),s.playEvents(Ie));for(const D of Ie){if(d===null&&f.has(D.type)&&(d=D.time),D.type==="level_won"){const wt=[...bt.get().levelStars],it=u.level-1;wt[it]=String(Math.max(Number(wt[it]),u.starsEarned)),bt.patch({levelStars:wt.join(""),currentLevel:Us(u.level+1)}),o.setProgress(bt.get())}D.type==="tutorial_advance"&&u.level===1&&u.tutorial.completed&&bt.patch({tutorialCompleted:!0})}if(u.mode===xe.mode&&u.bestScore>xe.bestScore){const D=u.mode==="endless"?"endlessBestScore":"bestScore";u.bestScore>bt.get()[D]&&bt.patch({[D]:u.bestScore})}u.phase!=="playing"&&G(),a.handleEvents(Ie,u),K!==void 0&&a.render(u,K),o.update(u,a)}function O(K){x()||(G(),T=y=w=!1,o.beginRun(),d=null,K(),I=performance.now(),Z())}function J(K,xe=!1){const Ie=Us(K);bt.patch({currentLevel:Ie,highestUnlockedLevel:Math.max(bt.get().highestUnlockedLevel,Ie),...xe&&{tutorialCompleted:!1}});const D=bt.get();return o.setProgress(D),D}function W(K){O(()=>{r=Ss(J(K),!0)})}function ee(){O(()=>{r=lh(bt.get())})}function fe(){u.mode==="endless"?ee():W(u.level)}function Me(){O(()=>{r=Ss(J(1,!0),!0)})}function ke(){x()||u.mode!=="campaign"||u.phase!=="playing"||(r.skipTutorial(),u.level===1&&bt.patch({tutorialCompleted:!0}),Z())}function q(K,xe="campaign"){G();const Ie=xe!=="reset"&&u.phase!=="title";r=xe==="endless"?lh(K):Ss(K,Ie),xe==="reset"?(T=y=w=!1,o.beginRun()):(o.resetTrack(),Ie&&(o.levelsOpen=!1,x()&&(T=!0))),r.setPaused(T||y||w),d=null,L=!0,I=performance.now(),Z()}function ue(K){const xe=bt.get();if(!bt.patch(K))return;const Ie=bt.get();z(Ie),Ie.currentLevel!==xe.currentLevel||u.mode==="campaign"&&(Ie.bestScore!==xe.bestScore||!Ie.tutorialCompleted&&xe.tutorialCompleted&&u.level===1)?q(Ie):u.mode==="endless"&&Ie.endlessBestScore!==xe.endlessBestScore?q(Ie,"endless"):(u.level===1&&Ie.tutorialCompleted&&!xe.tutorialCompleted&&r.skipTutorial(),Z())}function Se(){r.setPaused(T||y||w),I=performance.now(),Z()}function Ae(K){x()||w||u.phase!=="playing"&&u.phase!=="paused"||(y=K,K||(T=!1),Se())}function pe(){x()||w||(w=!0,o.setRules(!0),Se(),l&&o.prepareGuide(l,a))}function Le(){x()||!w||(w=!1,o.setRules(!1),Se())}function yt(){w?Le():u.phase==="playing"||u.phase==="paused"?Ae(u.phase==="playing"):(o.levelsOpen=!o.levelsOpen,o.update(u,a))}function Re(K){if(x()||u.phase!=="playing")return{moved:!1,lane:u.lane};const xe=r.setLane(K);return Z(),xe}function nt(K){const xe=Math.max(0,Math.min(2,u.lane+K));xe!==u.lane&&Re(xe)}function pt(){if(x())return{fired:!1,reason:"not_playing",ammoLeft:u.ammo,tier:u.weaponTier};const K=r.fire();return Z(),K}function Ze(K){if(!(x()||K.disabled)){switch(K.id){case"btn-play":W(bt.get().currentLevel);break;case"btn-next":W(u.level%kn+1);break;case"btn-replay":case"btn-retry":case"btn-restart":fe();break;case"btn-endless":case"btn-menu-endless":case"btn-try-endless":ee();break;case"btn-select":case"btn-pause":case"btn-levels":case"btn-fail-levels":case"btn-resume":yt();break;case"btn-rules":case"btn-menu-rules":pe();break;case"btn-close-rules":case"btn-dismiss":Le();break;case"btn-replay-tutorial":Me();break;case"btn-skip-tutorial":ke();break;case"btn-audio":ue({soundEnabled:g});break;case"btn-haptics":ue({hapticsEnabled:!s.isEnabled()});break;default:if(K.dataset.chapter)o.selectChapter(Number(K.dataset.chapter),u);else if(K.dataset.level)W(Number(K.dataset.level));else return}n.playUiClick(),s.trigger("tap")}}if(window.addEventListener("resize",()=>{a.resize(),L=!0}),l){const K=async(xe,Ie)=>{for(let D=0;D<xe;D++)Ie?.(),await new Promise(wt=>requestAnimationFrame(wt))};t.inert=!0,Z(0),o.update(l,a),t.classList.add("prime-rules"),await K(2),t.classList.remove("prime-rules"),await K(3,()=>a.render(u,0)),Z(0),await K(3),t.inert=!1,p=v(),m=document.hidden}else Z();function Ut(K){x()&&(K.preventDefault(),K.stopImmediatePropagation())}for(const K of["keydown","keyup","pointerdown","pointermove","pointerup","click","cancel"])window.addEventListener(K,Ut,{capture:!0});window.addEventListener("pointerdown",K=>{K.isPrimary&&K.button===0&&(_=K.pointerId),E=!1,n.unlock()},{capture:!0}),t.addEventListener("click",K=>{if(K.detail>0&&(_===null||K.pointerId>0&&K.pointerId!==_))return K.preventDefault();const xe=K.target.closest("button");xe&&Ze(xe)}),t.querySelector("dialog").addEventListener("cancel",K=>{K.preventDefault(),Le()});function gt(K){if(!R||K.pointerId!==R.id)return;const xe=K.clientX-R.x;(Math.abs(xe)>=18||Math.abs(K.clientY-R.y)>=18)&&(R.moved=!0);const Ie=Math.trunc(xe/P);if(Ie){R.dragging||h.swipeCount++,R.dragging=!0;const D=u.lane;nt(Ie),h.dragSteerCount+=Math.abs(u.lane-D),R.x+=Ie*P}R.dragging&&(u.lane===0&&xe<0||u.lane===2&&xe>0)&&(R.x=K.clientX)}e.addEventListener("pointerdown",K=>{u.phase!=="playing"||R||K.button!==0||!K.isPrimary||(K.isTrusted&&e.setPointerCapture(K.pointerId),R={id:K.pointerId,x:K.clientX,y:K.clientY,start:K.timeStamp,dragging:!1,moved:!1})}),e.addEventListener("pointermove",gt),e.addEventListener("pointerup",K=>{if(!R||K.pointerId!==R.id)return;gt(K);const xe=R;if(R=null,xe.dragging||K.timeStamp-xe.start>=320)return;if(xe.moved){h.misTapCount++;return}const Ie=xe.x/window.innerWidth;h.tapLaneCount++,Re(Ie<.34?0:Ie>.66?2:1)});function Kt(K){R?.id===K.pointerId&&(R=null)}e.addEventListener("lostpointercapture",Kt),e.addEventListener("pointercancel",Kt),window.addEventListener("keydown",K=>{if(K.altKey||K.ctrlKey||K.metaKey)return;const xe=K.code;if(xe==="Tab"&&(E=!0),K.target instanceof HTMLButtonElement&&K.target.dataset.chapter&&(xe==="ArrowLeft"||xe==="ArrowRight"||xe==="Home"||xe==="End")){K.preventDefault();const st=[...t.querySelectorAll("[data-chapter]")],ae=xe==="ArrowLeft"?-1:1,At=xe==="Home"?0:xe==="End"?st.length-1:(st.indexOf(K.target)+ae+st.length)%st.length;E=!0,st[At].focus(),st[At].click();return}const Ie=xe==="Enter"||xe==="Space",D=["Digit1","Digit2","Digit3"].indexOf(xe),wt=xe==="KeyH"||K.key==="?",it=xe==="Escape"||xe==="KeyP";if(!(!Ie&&!wt&&!it&&D<0&&!["KeyA","KeyD","ArrowLeft","ArrowRight","KeyR"].includes(xe))){if(K.repeat)return K.preventDefault();if(xe==="Space"&&(b=!0),n.unlock(),!(w&&!it&&!wt)&&!(E&&(xe==="Space"||xe==="Enter")&&K.target instanceof HTMLButtonElement)){if(K.preventDefault(),wt)return w?Le():pe();if(it)return yt();if(Ie){u.phase!=="playing"&&o.primaryButton(u).click();return}if(xe==="KeyR"){u.phase==="failed"&&fe();return}u.phase==="playing"&&(D>=0?Re(D):nt(xe==="ArrowLeft"||xe==="KeyA"?-1:1))}}}),window.addEventListener("keyup",K=>{K.code==="Space"&&(b||K.preventDefault(),b=!1)});function ut(){u.phase==="paused"&&w&&(T=!0),u.phase==="playing"&&(T=!0,Se())}function Bt(){const K=x();n.setAutoMuted(K),s.setAutoMuted(K),I=performance.now(),N=0,K&&(_=null,E=b=!1,G(),ut())}window.addEventListener("blur",()=>{p=!1,Bt()}),window.addEventListener("pagehide",()=>{m=!0,p=!1,Bt()}),document.addEventListener("visibilitychange",()=>{m=document.hidden,Bt()}),window.addEventListener("focus",()=>{p=!0,m||(m=document.hidden),Bt()}),window.addEventListener("pageshow",()=>{m=document.hidden,p=v(),Bt()}),e.addEventListener("webglcontextlost",ut),e.addEventListener("webglcontextrestored",()=>{L=!0}),Bt(),rf({version:"3.0",save:{get:()=>bt.get(),meta:()=>bt.meta(),jumpToLevel(K){q(J(K))},patch:ue,reset(){bt.reset();const K=bt.get();z(K),q(K,"reset")},flush:()=>bt.flush()},getState:()=>r.getState(),getInteractiveTargets:()=>o.targets(u),loadLevel:W,loadEndless:ee,resetLevel:fe,setLane:Re,fire:pt,setPaused:Ae,skipTutorial:ke,openRulesModal:pe,closeRulesModal:Le,getAudioLog:()=>n.getAudioLog(),getHapticsLog:()=>s.getLog(),getTelemetry:()=>({...c.read(),...h,firstRewardSec:d,rulesModalOpen:w,manualPaused:y,autoFireShots:u.shotsFired,tutorialSpotlight:{...o.tutorialSpotlight},systemPaused:T||x(),backgrounded:x(),autoMuted:x(),userMuted:g,hapticsEnabled:s.isEnabled(),storageAvailable:bt.meta().adapter!=="memory"})});function Pt(K){const xe=x();xe&&ut();const Ie=Math.min(Math.max((K-I)/1e3,0),.05);I=K;const D=xe||w||o.levelsOpen||u.phase==="paused";!D||L?(N&&c.record(K-N),N=K,D||r.step(Ie),Z(D?0:Ie),L=!1):N=0,requestAnimationFrame(Pt)}requestAnimationFrame(Pt)}C_();
