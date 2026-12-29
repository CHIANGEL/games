var Ru=Object.defineProperty;var Cu=(i,e,t)=>e in i?Ru(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var H=(i,e,t)=>Cu(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();function Lu(){let i;return{name:"crazygames",async init(){if(typeof window>"u")return!1;const t=window.CrazyGames?.SDK;return!t||(await t.init(),t.environment==="disabled")?!1:(i=t.data,typeof i?.getItem=="function"&&typeof i.setItem=="function")},getItem:e=>i.getItem(e),setItem:(e,t)=>i.setItem(e,t)}}function Pu(){return{name:"local",getItem:i=>window.localStorage.getItem(i),setItem:(i,e)=>window.localStorage.setItem(i,e)}}function Du(){const i=new Map;return{name:"memory",getItem:e=>i.get(e)??null,setItem:(e,t)=>{i.set(e,t)}}}const Pl=9e5,Iu=new TextEncoder;function Uu(i){if(typeof i!="string"||i.length<3||i.length>49||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i))throw new Error("Expected a game slug of 3–49 lowercase letters, digits and internal hyphens");return`gameswarm:${i}:save`}function Dl(i){return i.length<Pl&&Iu.encode(i).byteLength<Pl}function Bi(i){return i!==null&&typeof i=="object"&&!Array.isArray(i)}function Il(i){return typeof i=="boolean"||typeof i=="string"||Number.isFinite(i)}async function Nu(i,e,t){if(!i.init)return!0;let n;try{return await Promise.race([i.init(e),new Promise(s=>{n=setTimeout(()=>s(!1),t)})])}finally{clearTimeout(n)}}class Fu{constructor(e){H(this,"options");H(this,"key");H(this,"platforms",[Lu()]);H(this,"local",Pu());H(this,"memory",Du());H(this,"targets",[]);H(this,"initialization");H(this,"hydrated",!1);H(this,"timer");H(this,"data");H(this,"serialized");H(this,"persisted");H(this,"onExit",()=>this.flush());H(this,"onVisibility",()=>{document.hidden&&this.flush()});if(this.key=Uu(e.gameId),!Number.isSafeInteger(e.schemaVersion)||e.schemaVersion<1)throw new Error("Expected a positive integer schemaVersion");if(!Bi(e.defaults)||!Object.values(e.defaults).every(Il))throw new Error("Save defaults must contain only finite numbers, strings and booleans");this.options={...e,defaults:{...e.defaults}},this.data={...e.defaults},this.serialized=this.persisted=this.encode(this.data)}registerAdapter(e){if(this.initialization)throw new Error("Register adapters before save.init()");return this.platforms.unshift(e),this}init(){return this.initialization??(this.initialization=this.hydrate())}get(){if(!this.hydrated)throw new Error("Await save.init() before reading progress");return{...this.data}}meta(){return{gameId:this.options.gameId,key:this.key,schemaVersion:this.options.schemaVersion,adapter:this.targets[0]?.name??"pending",hydrated:this.hydrated,pending:this.serialized!==this.persisted}}encode(e){const t={schemaVersion:this.options.schemaVersion,data:e},n=JSON.stringify(t);if(!Dl(n))throw new RangeError("Save must be smaller than 900 KB");return n}merge(e,t){const n={...e};if(Bi(t))for(const s of Object.keys(e)){const r=t[s];typeof r==typeof e[s]&&Il(r)&&(n[s]=r)}return n}normalize(e,t){const n=this.merge(e,t);return this.options.normalize?this.merge(e,this.options.normalize(n)):n}restore(e,t){if(!Dl(e))throw new RangeError("Oversized save");let n;try{n=JSON.parse(e)}catch(a){if(t)return{data:this.options.defaults,migrated:!1};throw a}if(!Bi(n)||!Bi(n.data)){if(t&&(!Bi(n)||n.schemaVersion===this.options.schemaVersion))return{data:this.options.defaults,migrated:!1};throw new Error("Invalid save envelope")}const s=n.schemaVersion;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>this.options.schemaVersion)throw new Error("Unsupported schema");let r=n.data;for(let a=s;a<this.options.schemaVersion;a++){const o=this.options.migrations?.[a];if(!o)throw new Error(`Missing migration from v${a}`);if(r=o(r),!Bi(r))throw new Error("Invalid migration result")}return{data:this.normalize(this.options.defaults,r),migrated:s!==this.options.schemaVersion}}legacy(){try{return this.options.legacyMigrate?.(e=>this.local.getItem(e))??null}catch{return null}}async hydrate(){for(const e of[...this.platforms,this.local]){const t=this.targets.length===0;if(!(!t&&(e!==this.local||this.options.localBackup===!1)))try{if(!await Nu(e,this.key,this.options.initTimeoutMs??3500))continue;const n=e.getItem(this.key);if(n!==null){const{data:s,migrated:r}=this.restore(n,e===this.local);t&&(this.serialized=this.encode(s),this.persisted=r?n:this.serialized,this.data=s)}else if(t){const s=this.legacy();if(s){const r=this.normalize(this.options.defaults,s);this.serialized=this.encode(r),this.persisted="",this.data=r}}this.targets.push(e)}catch{continue}}this.targets.length||this.targets.push(this.memory),this.hydrated=!0,typeof window<"u"&&(window.addEventListener("pagehide",this.onExit),window.addEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.addEventListener("visibilitychange",this.onVisibility),this.schedule()}patch(e){if(!this.hydrated)return!1;try{const t=this.normalize(this.data,e),n=this.encode(t);return n===this.serialized?!1:(this.serialized=n,this.data=t,this.schedule(),!0)}catch{return!1}}reset(){this.hydrated&&(this.data={...this.options.defaults},this.serialized=this.encode(this.data),this.flush())}schedule(){clearTimeout(this.timer),this.serialized!==this.persisted&&(this.timer=setTimeout(this.onExit,this.options.debounceMs??300))}flush(){this.hydrated&&(clearTimeout(this.timer),this.serialized!==this.persisted&&(this.targets=this.targets.filter(e=>{try{return e.setItem(this.key,this.serialized),!0}catch{return!1}}),this.targets.length||(this.memory.setItem(this.key,this.serialized),this.targets.push(this.memory)),this.persisted=this.serialized))}dispose(){this.flush(),typeof window<"u"&&(window.removeEventListener("pagehide",this.onExit),window.removeEventListener("beforeunload",this.onExit)),typeof document<"u"&&document.removeEventListener("visibilitychange",this.onVisibility)}}const Oa={tap:[10],lane:[8],fire:[6],charge:[12,24,14],hit:[16],combo:[22],ricochet:[14,18,22,18,28],explosion:[22,18,30],evolve:[18,20,32],flip:[14,18,26],overdrive:[14,16,24,16,30],win:[25,45,55],fail:[40,30,40]},Ou=[14,16,26,16,30],Hu=65,Bu=80,ku=150,Vs=()=>typeof performance>"u"?Date.now():performance.now();function xt(i,e,t=Oa[e]){return{priority:i,kind:e,pattern:t}}const Mi={auto_fire:xt(1,"fire"),lane_switch:xt(2,"lane"),hit_zombie:xt(3,"hit",[9]),crate_hit:xt(3,"hit",[9]),crystal_hit:xt(3,"hit",[9]),barrel_hit:xt(3,"hit",[9]),hit_brute:xt(3,"hit",[11]),barricade_clank:xt(3,"hit",[11]),hit_boss:xt(4,"hit",[11]),gate_charge:xt(4,"charge",[11]),kill_zombie:xt(5,"hit"),kill_brute:xt(5,"combo"),crate_break:xt(6,"combo",[16,18,22]),gate_claim_blue:xt(7,"charge"),barrel_explode:xt(8,"explosion"),crystal_ricochet:xt(9,"ricochet"),gate_flip:xt(10,"flip"),weapon_evolve:xt(11,"evolve"),overdrive_start:xt(12,"overdrive"),boss_phase_shift:xt(13,"explosion",[24,22,34]),player_hit:xt(14,"hit",[32]),gate_hit_red:xt(15,"hit",[26,20,18]),kill_boss:xt(16,"explosion",[30,20,45]),level_failed:xt(17,"fail"),level_won:xt(18,"win"),overdrive_end:null,shifter_hop:null,tutorial_advance:null};class zu{constructor(){H(this,"enabled",!0);H(this,"autoMuted",!1);H(this,"lastPulse",-1/0);H(this,"busyUntil",0);H(this,"vibratingUntil",0);H(this,"cancellation");H(this,"deferred");H(this,"pending");H(this,"hasBarrel",!1);H(this,"log",[]);H(this,"cancelVibration",()=>{this.cancellation!==void 0&&clearTimeout(this.cancellation),this.cancellation=void 0;const e=Vs();if(e<this.vibratingUntil&&(typeof document>"u"||!document.hidden)){const t=this.lastPulse+Hu;if(e<t){t<this.vibratingUntil&&(this.cancellation=setTimeout(this.cancelVibration,Math.ceil(t-e)));return}try{navigator.vibrate(0)}catch{}this.lastPulse=Vs(),this.busyUntil=this.lastPulse}this.vibratingUntil=0});H(this,"flush",()=>{const e=this.pending;if(!e)return;const t=this.hasBarrel&&e.type==="crystal_ricochet";this.pending=void 0,this.hasBarrel=!1;const{priority:n,kind:s,pattern:r}=Mi[e.type];e.type==="kill_zombie"&&(e.combo??0)>1?this.pulse("combo",Oa.combo,n,e.type):this.pulse(s,t?Ou:r,n,e.type)})}setEnabled(e){e||this.stop(),this.enabled=e}isEnabled(){return this.enabled}setAutoMuted(e){e&&this.stop(),this.autoMuted=e}canPlay(){return this.enabled&&!this.autoMuted&&(typeof document>"u"||!document.hidden&&document.hasFocus?.()!==!1)}stop(){this.deferred&&clearTimeout(this.deferred.timer),this.deferred=void 0,this.pending=void 0,this.hasBarrel=!1,this.cancelVibration()}getLog(){return this.log.map(e=>({...e,pattern:e.pattern.slice()}))}clearLog(){this.log.length=0}trigger(e,t=Oa[e]){const n=e==="win"?Mi.level_won.priority:e==="fail"?Mi.level_failed.priority:0;this.pulse(e,t,n)}pulse(e,t,n,s){if(!this.canPlay())return;const r=Vs(),a=e==="fire"?ku:Bu,o=Math.max(this.lastPulse+a,this.busyUntil)-r;if(this.deferred){if(this.deferred.priority>=n)return;clearTimeout(this.deferred.timer),this.deferred=void 0}if(o>0){if(n>=Mi.crate_break.priority){const h=setTimeout(()=>{this.deferred=void 0,this.pulse(e,t,n,s)},Math.ceil(o));this.deferred={timer:h,priority:n}}return}let l=0;this.cancellation!==void 0&&clearTimeout(this.cancellation),this.cancellation=void 0;for(const h of t)l+=h;let c=!1,u=!1;try{c=typeof navigator<"u"&&typeof navigator.vibrate=="function",c&&navigator.userActivation?.hasBeenActive!==!1&&(u=navigator.vibrate(t))}catch{c=!1}this.lastPulse=Vs(),this.busyUntil=this.lastPulse+l,this.vibratingUntil=u?this.busyUntil:0,this.log.push({timeMs:Math.round(this.lastPulse),kind:e,event:s,pattern:t.slice(),supported:c}),this.log.length>120&&this.log.shift()}playEvent(e){!this.canPlay()||!Mi[e.type]||(this.pending||queueMicrotask(this.flush),this.consider(e))}playEvents(e){if(!(!e.length||!this.canPlay())){for(const t of e)this.consider(t);this.flush()}}consider(e){const t=Mi[e.type];if(!t)return;e.type==="barrel_explode"&&(this.hasBarrel=!0);const n=this.pending,s=n?Mi[n.type].priority:0;(!n||t.priority>s||t.priority===s&&(e.combo??0)>(n.combo??0))&&(this.pending=e)}}const Vu=.68,Gu=16,ea=300,Dn=24e3,yr=Float32Array.from({length:8192},(i,e)=>Math.sin(e*Math.PI/4096)),Ul=yr.length-1,ln=523.25113,Xu=[0,2,4,7,9],Wu={auto_fire:42,lane_switch:75,shifter_hop:90,hit_zombie:28,hit_brute:30,hit_boss:28,gate_charge:28,crate_hit:32,barrel_hit:32,crystal_hit:30,barricade_clank:35,kill_zombie:0,kill_brute:0,crate_break:0},Zu=Float32Array.from({length:1025},(i,e)=>Math.tanh(1.25*(e/512-1)));function Nl(){return typeof performance>"u"?Date.now():performance.now()}class Mt{constructor(e,t,n,s){H(this,"pcm");H(this,"buffer");this.bus=e,this.hz=t,this.gain=n,this.pcm=new Float32Array(Math.ceil(Dn*s))}tone(e,t,n,s=1,r=0,a=0,o=.002){const l=Math.round(r*Dn),c=Math.round(n*Dn),u=yr.length/Dn;let h=0;for(let f=0;f<c;f++){const d=1-f/c,g=d*d;h+=u*(t+(e-t)*g*g);const v=Math.min(1,f/(o*Dn))*g;this.pcm[l+f]+=s*v*(yr[h&Ul]+a*yr[2*h&Ul])}return this}noise(e,t,n,s=1,r=0){const a=Math.round(r*Dn),o=Math.round(n*Dn),l=1-Math.exp(-2*Math.PI*e/Dn),c=1-Math.exp(-2*Math.PI*t/Dn);let u=0,h=0;for(let f=0;f<o;f++){const d=Math.random()*2-1;u+=l*(d-u),h+=c*(d-h);const g=1-f/o;this.pcm[a+f]+=(h-u)*s*Math.min(1,f/18)*g*g}return this}brass(e,t,n){return this.tone(e*.94,e,n,.78,t,.42,.012).tone(e*3.02,e*3,n*.68,.17,t,0,.016)}booms(){for(const[e,t,n]of[[0,110,1],[.055,154,.76],[.12,94,.94]])this.tone(t,34,.27,n,e,.31).noise(65,2300,.21,n*1.65,e).noise(2500,8900,.095,n*.68,e+.016);return this}prepare(e){if(this.buffer)return this.buffer;const t=e.createBuffer(1,this.pcm.length,Dn);let n=1;for(let r=0;r<this.pcm.length;r++)n=Math.max(n,Math.abs(this.pcm[r]));const s=t.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=this.pcm[r]/n;return this.buffer=t,this.pcm=new Float32Array(0),t}}function Fl(i){const e=[new Mt("gun",190,.29,.079).tone(190,67,.079,1,0,.22).noise(900,6300,.037,1.18).tone(1240,510,.022,.31),new Mt("gun",120,.38,.128).tone(120,44,.128,1,0,.25).noise(360,4100,.088,1.5).tone(312,107,.068,.49,.009).noise(1700,6900,.035,1.18,.012),new Mt("gun",285,.27,.097).tone(285,114,.057,1,0,.24).noise(830,5300,.042,1.1).tone(1750,1210,.028,.4).tone(570,860,.09,.22,.007,.33),new Mt("gun",1390,.26,.105).tone(1390,235,.085,.8).tone(164,56,.105,.94).noise(2900,9500,.065,.83).tone(2640,630,.049,.18)];if(i)for(const t of e)t.tone(t.hz*2,t.hz*2,.067,.37,.004,.34).tone(2093,2104,.054,.16,.012);return e}function Si(i,e,t,n){return[new Mt("impact",i,n,.045).tone(i,e,.045,.92,0,.19,.001).noise(680,5600,.024,1.03).tone(t,t*.95,.039,.32,.003)]}function ta(i,e){return Array.from({length:5},(t,n)=>{const s=ln/4*2**n;return new Mt("cascade",s,e,.219).tone(i,i*.34,.074,1,0,.3).noise(350,4600,.073,1.18).tone(s,s,.2,.83-.11*n,.019,.27,.004)})}function $u(){const i=new Mt("drama",1046.5,.31,.48).tone(2180,305,.095,.76).tone(310,2050,.058,.5,.046).noise(2200,8500,.08,.77),e=new Mt("drama",ln,.37,.56).noise(410,4300,.34,1).tone(155,1046,.26,.56,0,.22,.052),t=new Mt("drama",ln/2,.33,.55).noise(460,3200,.25,.83),n=new Mt("drama",392,.57,.74).booms().noise(1100,9500,.21,1.46),s=new Mt("drama",392,.34,.78);return[1,1.25,1.5,2].forEach((r,a)=>{const o=ln*r;i.tone(o*2,o*2,.27,.92-a*.12,.035+a*.054,.21,.004),e.brass(o,a*.058,.35),t.brass(o/2,a*.066,a===3?.34:.19),n.brass(392*r,.155+a*.04,.46)}),[392,ln,659.25,784,1046.5].forEach((r,a)=>s.brass(r,a*.082,a===4?.43:.22)),{auto_fire:[...Fl(!1),...Fl(!0)],hit_zombie:Si(345,108,810,.25),hit_brute:Si(177,64,1130,.31),hit_boss:Si(145,49,713,.34),barrel_hit:Si(238,90,630,.26),crate_hit:Si(440,135,1290,.24),crystal_hit:Si(1320,1060,2210,.21),barricade_clank:Si(920,620,1620,.23),gate_charge:[ln,ln*2].map(r=>new Mt("impact",r,.28,.19).noise(1900,7300,.021,.72).tone(r,r,.19,.85,0,.27).tone(r*2.72,r*2.71,.043,.28)),gate_flip:[new Mt("impact",ln,.32,.35).tone(ln,ln,.18,.96,0,.26).tone(659.25,659.25,.2,.92,.05,.23).tone(784,784,.24,.9,.1,.22).tone(3136,3150,.16,.32,.145).noise(3900,10500,.14,.55,.13)],gate_claim_blue:[new Mt("impact",784,.27,.26).tone(784,784,.14,1,0,.18).tone(1175,1175,.19,.84,.065,.22)],gate_hit_red:[new Mt("impact",310,.32,.21).tone(310,120,.21,1,0,.5).noise(410,2600,.08,1.12)],kill_zombie:ta(320,.29),kill_brute:ta(165,.37),crate_break:ta(510,.34),barrel_explode:[new Mt("drama",110,.54,.4).booms()],crystal_ricochet:[i],overdrive_start:[e.brass(ln/2,.04,.49)],overdrive_end:[new Mt("drama",784,.16,.17).tone(784,392,.17)],weapon_evolve:[t],boss_phase_shift:[new Mt("drama",165,.43,.52).noise(1400,9600,.15,1.55).tone(1840,1420,.21,.48).tone(124,39,.28).brass(165,.018,.46).brass(247,.035,.44)],kill_boss:[n],level_won:[s.brass(ln,.328,.4).tone(ln/2,ln/2,.44,.87,.328)],level_failed:[new Mt("drama",347,.28,.29).tone(347,245,.135,1,0,.23).tone(246,114,.175,1,.107,.18).tone(123,57,.175,.68,.107)],player_hit:[new Mt("drama",310,.42,.29).noise(140,3100,.18,1.5).tone(136,47,.19).tone(310,134,.23,.55,.056,.34)],lane_switch:[new Mt("impact",240,.18,.22).tone(240,420,.115,1,0,.21).noise(620,3100,.16,1.28,.022).tone(83,123,.19,.33,.024)],shifter_hop:[new Mt("impact",380,.17,.115).tone(380,640,.105,1,0,.32)],ui_click:[new Mt("impact",640,.16,.065).tone(640,395,.062).tone(1310,1130,.044,.36)],dry_fire:[new Mt("impact",180,.17,.047).tone(180,120,.047).noise(1700,4800,.028)],ammo_pickup:[new Mt("impact",587,.21,.29).tone(587,587,.135).tone(880,880,.2,.082,.31)]}}class qu{constructor(e){H(this,"voices");H(this,"buses");H(this,"master");H(this,"nextPop",0);this.ctx=e;const t=e.createDynamicsCompressor();t.threshold.value=-14,t.knee.value=18,t.ratio.value=6,t.attack.value=.003,t.release.value=.08;const n=e.createWaveShaper();n.curve=Zu,this.master=e.createGain(),this.master.gain.value=Vu,t.connect(n).connect(this.master).connect(e.destination);function s(r){const a=e.createGain();return a.gain.value=r,a.connect(t),a}this.buses={gun:s(.82),impact:s(.95),cascade:s(.96),drama:s(1)},this.voices=Array.from({length:Gu},()=>({level:e.createGain(),end:0}))}play(e,t){const n=this.ctx.currentTime;let s=this.voices[0];for(const o of this.voices){if(o.end<=n){s=o;break}o.end<s.end&&(s=o)}s.end>n&&s.source?.stop(),s.source?.disconnect(),s.bus!==e.bus&&(s.level.disconnect(),s.level.connect(this.buses[e.bus]),s.bus=e.bus),s.level.gain.value=e.gain;let r=n;e.bus==="cascade"&&(r=Math.max(n,Math.min(this.nextPop,n+.15)),this.nextPop=r+.03);const a=this.ctx.createBufferSource();return a.buffer=e.prepare(this.ctx),a.playbackRate.value=t,a.connect(s.level),a.start(r),s.source=a,s.end=r+a.buffer.duration/a.playbackRate.value,a.playbackRate.value}silence(){this.master.gain.value=0,this.master.disconnect();for(const e of this.voices)e.end>this.ctx.currentTime&&e.source?.stop(),e.source?.disconnect()}}class Yu{constructor(){H(this,"bank",$u());H(this,"ctx");H(this,"mixer");H(this,"userMuted",!1);H(this,"autoMuted",!1);H(this,"batchTime");H(this,"lastPlayed",new Map);H(this,"log",[]);H(this,"cursor",0)}unlock(){if(!(this.autoMuted||typeof window>"u"))if(!this.ctx||this.ctx.state==="closed"){const e=window.AudioContext||window.webkitAudioContext;if(!e)return;try{this.ctx=new e,this.syncOutput()}catch{this.ctx?.close().catch(()=>{}),this.ctx=this.mixer=void 0}}else!this.isMuted()&&this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{})}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncOutput())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncOutput())}isMuted(){return this.userMuted||this.autoMuted}syncOutput(){this.lastPlayed.clear();const e=this.ctx;if(!(!e||e.state==="closed")){if(this.isMuted()){this.mixer?.silence(),this.mixer=void 0,e.suspend().catch(()=>{});return}this.mixer??(this.mixer=new qu(e)),e.resume().catch(()=>{})}}getAudioLog(){const e=this.log.length===ea?this.cursor:0;return Array.from({length:this.log.length},(t,n)=>({...this.log[(e+n)%ea]}))}clearAudioLog(){this.cursor=this.log.length=0}trigger(e,t=0,n=0,s=1){var h,f;const r=this.batchTime??Nl(),a=this.lastPlayed.get(e);if(a!==void 0&&r-a<(Wu[e]??35))return;this.lastPlayed.set(e,r);const o=this.bank[e][n],l=this.isMuted()||!this.mixer||this.ctx?.state==="closed"||typeof document<"u"&&document.hidden,c=e==="auto_fire"?.05:o.bus==="cascade"||e==="gate_charge"||e==="gate_claim_blue"?.04:0;c&&(s*=1+c*(Math.random()*2-1)),l||(s=this.mixer.play(o,s));const u=(h=this.log)[f=this.cursor]??(h[f]={});u.timeMs=Math.round(r),u.sound=e,u.freqHz=o.hz*s,u.combo=t,u.gain=l?0:o.gain,u.muted=l,this.cursor=(this.cursor+1)%ea}pentatonic(e,t,n){const s=Math.floor(n/5);this.trigger(e,t,s,2**(Xu[n%5]/12))}playFire(e,t=!1,n=0){this.trigger("auto_fire",n,e-1+(t?4:0))}playKill(e,t){this.pentatonic(t?"kill_brute":"kill_zombie",e,Math.min(23,Math.max(0,Math.floor(e)-1)))}playWeaponEvolve(e,t=0){this.trigger("weapon_evolve",t,0,2**([0,0,2,4,7][e]/12))}playLaneSwitch(){this.trigger("lane_switch")}playDryFire(){this.trigger("dry_fire")}playPop(e=1){this.playKill(e,!1)}playCrystalRicochet(e){this.trigger("crystal_ricochet",e)}playBarrelExplosion(e=1){this.trigger("barrel_explode",e)}playAmmoPickup(){this.trigger("ammo_pickup")}playBarricadeClank(){this.trigger("barricade_clank")}playBossHit(){this.trigger("hit_boss")}playBossKill(){this.trigger("kill_boss")}playPlayerHit(){this.trigger("player_hit")}playWin(){this.trigger("level_won")}playFail(){this.trigger("level_failed")}playUiClick(){this.trigger("ui_click")}playEvents(e){if(e.length){this.batchTime=Nl();try{for(const t of e)this.playEvent(t)}finally{this.batchTime=void 0}}}playEvent(e){switch(e.type){case"auto_fire":return this.playFire(e.tier??1,e.overdrive,e.combo);case"weapon_evolve":return this.playWeaponEvolve(e.tier??2,e.combo);case"gate_charge":{const t=e.gateValue??1,n=Math.max(0,Math.min(9,t+(t<0?3:2)));return this.pentatonic(e.type,e.combo??0,n)}case"kill_zombie":case"kill_brute":case"crate_break":{const t=e.combo??1;return this.pentatonic(e.type,t,Math.max(0,Math.min(23,Math.floor(t)-1)))}case"hit_boss":return this.trigger(e.type,e.combo,0,e.weakHit?1.35:1);case"tutorial_advance":return;default:return this.trigger(e.type,e.combo)}}}const nn=3.1,oh={1:"TWIN SMG",2:"TRIPLE SHOTGUN",3:"HYPER MINIGUN",4:"PLASMA GATLING"},Os={1:"LV.1 TWIN SMG",2:"LV.2 SHOTGUN",3:"LV.3 MINIGUN",4:"LV.4 GATLING"},Ci=[{id:1,name:"REDROCK HIGHWAY",subtitle:"Auto-Fire Basics",startLevel:1,endLevel:10},{id:2,name:"COPPER MESA",subtitle:"Flip Gates & Stalkers",startLevel:11,endLevel:20},{id:3,name:"SUNSET BADLANDS",subtitle:"Armored Horde Rush",startLevel:21,endLevel:30},{id:4,name:"OBSIDIAN GORGE",subtitle:"Bullet-Storm Mastery",startLevel:31,endLevel:40}],kn=40,lh=220,Qu={S:"shifter",s:"shifter",B:"brute",H:"brute",X:"barricade",z:"zombie",Z:"zombie",o:"barrel","*":"crystal",a:"supply_crate",A:"supply_crate",2:"evo_gate",3:"evo_gate",4:"evo_gate","+":"evo_gate",r:"penalty_gate",R:"penalty_gate"},Ol=[-.62,.46,-.16,.68,-.49,.08];function Ha(i,e,t,n){if(t.length!==3||!Number.isFinite(e))throw new Error(`Bad row at ${e}: ${t}`);for(let s=0;s<3;s++){const r=t[s];if(r===".")continue;const a=Qu[r];if(!a)throw new Error(`Unknown tile: ${r}`);const o={kind:a,z:e,lane:s};switch(a){case"zombie":{const l=(r==="Z"?5:3)+(e+s+n)%2;for(let c=0;c<l;c++)i.push({...o,z:e+c*(1.6+.2*(s%3)),hp:2+Math.floor((n-1)/12),subX:Ol[(e+s+c)%Ol.length]});continue}case"brute":o.hp=r==="H"?28+Math.floor(n/2):14+Math.floor(n/3);break;case"shifter":{const l=s+(r==="S"?1:-1);if(t[l]!==".")throw new Error(`Blocked hop at ${e}: ${t}`);o.shiftTargetLane=l,o.shiftTriggerDist=20,o.hp=6+Math.floor((n-10)*.4);break}case"supply_crate":o.hp=5+n%4,o.value=r==="A"?2:1;break;case"crystal":o.hp=5+Math.floor(n/10);break;case"barrel":o.hp=n===1?3:3+n%3;break;case"evo_gate":r!=="+"&&(o.gateTier=Number(r)),o.value=1,o.maxGateValue=r==="+"?5:4,o.gateHitsPerTick=n<=10?4:5;break;case"penalty_gate":o.value=r==="R"?-3:-2,o.maxGateValue=3,o.gateHitsPerTick=r==="R"?6:4;break}i.push(o)}}function Ge(i,e,t,n,s,r,a){const o=Ci[Math.floor((i-1)/10)],l=i<=2?"intro":i<=10?"standard":i<=30?"tactical":"master",c=i<=2?"intro":i%10===0?"boss":i%5===4?"hard":i%5===0?"relief":"standard",u=[];for(const h of a.split(/\s+/))Ha(u,Number(h.slice(0,-3)),h.slice(-3),i);return u.sort((h,f)=>h.z-f.z),u.push({kind:"boss",z:t-4,lane:1,hp:s}),{level:i,chapter:o.id,chapterName:o.name,name:e,length:t,tier:l,flowTag:c,baseSpeed:n,bossHp:s,bossPhases:c==="boss"?i>=30?3:2:1,threeStarTier:r,entities:u,startWeaponTier:1,startFirepower:c==="relief"?3:1}}const Er=[Ge(1,"Canyon Warmup",212,12,65,2,"18.z. 32z.. 39o.. 40.X. 44..z 45.z. 572.. 66Z.. 78Z.. 82..* 90ZZZ 102zz. 126.zz 150.zz 186.ZZ"),Ge(2,"Powder Keg",232,12.4,79,2,"18.z. 44.r. 68z.z 86o.. 92.ZZ 118.2. 144Za* 157ZZz 174.zz 206.ZZ"),Ge(3,"Split Decision",270,12.8,91,2,"22.Z. 45aX2 70z.r 96.*z 106zZz 134.X. 153roZ 160Z.. 186Xa* 206.zZ"),Ge(4,"Tin Helmets",298,13.2,108,2,"22z.z 40r.2 63Z.X 88.X* 98ZZz 125aXr 148z.Z 167X.X 194o.r 200.ZZ 226.X. 242*.z"),Ge(5,"Combo Surge",282,12.8,91,2,"20.Z. 382.2 60*.. 70zZZ 94.o. 102Z.Z 126.X2 149..* 158ZZZ 180Ar. 203.o. 210Z.z 222.A."),Ge(6,"Sawtooth Ridge",322,13.4,151,3,"24.Za 482X. 74r.Z 96ZoZ 118X.* 128zZZ 150.3a 173X.r 194Z.X 216.oZ 224Z.. 248rX. 264*.."),Ge(7,"Fuel Depot",338,13.6,145,3,"18z.z 38.2r 62ZZ. 85o.X 94zoZ 119.Xa 144*.. 153ZZZ 177r+3 198.X. 219Zor 228o.Z 251XX. 277.a*"),Ge(8,"Copper Narrows",346,13.8,168,3,"22.Z. 42a.2 65XX. 86r.Z 110.*X 120ZzZ 145.XX 1633+r 189aZ. 210.Xo 218ZZ. 242X.r 265.Z. 290.*."),Ge(9,"Rattler Run",360,14,175,3,"19z.Z 392Xa 61.rX 84.Zo 92Z.Z 118X.X 137.*. 149ZZZ 169R.3 185..X 211.o. 218ZZZ 240.XX 262r.z 281.Xa 305..*"),Ge(10,"Iron Juggernaut",372,14,316,3,"20.Z. 43rX2 67z.Z 88.*X 100zZZ 124.XX 147Zo. 155.oz 179a3r 202X.Z 225..* 235ZZZ 257X.X 281.ro 289ZZ. 314.*."),Ge(11,"Sidewinder",348,13.8,158,3,"40S.. 642.r 85.ZX 105..* 116ZZZ 142..s 164.aX 185R.3 202.Xz 228S.X 252.XX 272Z.r 292*.."),Ge(12,"Blind Corner",360,14,170,3,"20.Z. 402Xr 62Z.a 83..* 95ZoZ 117X.s 141X.X 159r.Z 177X+3 195.S. 215.oZ 223ZZ. 246.XX 267a.r 284.sX 305*.."),Ge(13,"Switchblade",368,14.2,175,3,"26X.2 46z.r 73XX. 94.*. 104ZZo 126.ZZ 150X.X 170a3R 188S.X 206.X. 227ZoZ 248z.X 273.XX 289.S. 312..* 342..X"),Ge(14,"Ambush Alley",384,14.5,190,3,"26X2r 49ZZ. 70..* 80ZzZ 103X.X 123.rZ 143X.s 161*.. 172ZoZ 195a.3 211XX. 229XS. 248.Zr 266R.X 282XS. 308.XX 328*.."),Ge(15,"Gold Rush",350,13.6,139,3,"21.Z. 40aX2 64..* 73ZoZ 82o.. 108..s 132AX. 156.3. 177.*. 187ZoZ 196..o 219X.X 242.Ar 268o.. 276.ZZ 295.*."),Ge(16,"Twin Fangs",390,14.4,172,3,"28rX2 49S.. 68..s 87X.X 106.*. 118ZZZ 140.oZ 148Zo. 171X.X 189.3R 207Z.X 225a.. 244..* 254ZZo 278.XX 300.sX 318Z.r 336.*. 363.X."),Ge(17,"Dust Devil",398,14.6,174,3,"27.X2 46z.r 68X.X 88*.. 99ZoZ 117.ZZ 139XX. 158R+3 174a.. 193.sX 215Zo. 224.oZ 245X.X 263.*. 273ZZZ 294r.X 312.Xa 332X.s 344..* 369..X"),Ge(18,"Scorpion Pass",410,14.8,188,3,"30X2r 49.Zz 69.XX 86a.Z 105..* 115ZzZ 136X.X 153oZ. 162.oZ 183XX. 2023.R 222*.. 232ZoZ 249.rZ 270.XX 288S.X 306.Xz 327X.s 340a.Z 356.*. 380.X."),Ge(19,"Viper Pit",424,15,185,3,"282X. 46..s 66XX. 84..* 94ZZZ 115X.X 133oZ. 145.oZ 161.XX 181R.3 196XS. 215.*. 226ZZo 244R.Z 265XX. 281Z.a 300.Xr 318.sX 339X.X 355S.X 371.*."),Ge(20,"Copper Colossus",438,15.2,310,3,"27Xr2 45Z.z 65X.X 83.*. 94ZZz 114.XX 132Z.o 140aoZ 160XX. 177R.3 193.sX 211*.. 221ZoZ 240.Zr 260X.X 278.Zo 286Z.. 307.XX 324S.X 341rZ. 359X.s 386..* 410..X"),Ge(21,"Crown Guard",396,14.8,234,4,"38.H. 60r.2 79Z.X 101.*. 112HoH 135..s 154XX. 1743.Z 193X.H 211.sX 231..* 241HBH 264X.X 285R.4 304S.. 324.Ha 340*.."),Ge(22,"Prism Break",404,15,256,4,"29S.X 492.B 68.XX 86Z.r 106..* 117HzB 137X.X 156oH. 165.oH 185XX. 2043.r 223X.s 243*.. 254HZo 273.RH 294.XX 311S.X 3294.+ 350.*. 376XX."),Ge(23,"Shadow Crossing",412,15.2,262,4,"28rX2 46Z.H 65X.s 83aX. 104.*. 115HHZ 136XX. 153B.3 171.sX 191Ho. 200.oH 221X.X 239.*. 250ZHH 270S.X 289R.4 302.HX 329XX. 343H.z 358..* 384..X"),Ge(24,"Iron Eclipse",430,15.6,270,4,"27X2r 43H.Z 62X.X 80.*. 91HBH 111.XX 128S.X 146a.B 164XX. 181Z.3 197.HX 215*.. 227HoH 243R.Z 263X.X 280.S. 296H.a 314.XX 331R.4 348X.s 366XX. 378..*"),Ge(25,"Solar Flare",386,14.6,248,4,"302Xa 51H.A 72.*. 82HoH 92oz. 110..s 130X.X 149.3. 168*.r 178ZoH 188.z* 199HHo 221.XX 2394.a 258S.. 278XX. 295.oH 303Ho. 331.*."),Ge(26,"Dead Reckoning",434,15.4,272,4,"30.H2 47S.X 66.XX 84r.Z 103..* 114HHB 134X.X 152oH. 161.oH 180XX. 1973.Z 213.sX 230a.H 249*.. 260HoH 277R.Z 297.XX 314S.X 332B.4 348X.s 365.Ha 381.*. 404.XX"),Ge(27,"Mirage Mine",446,15.6,276,4,"282Xr 46S.X 65X.X 83..* 94HBH 112.HX 129.a. 147.XX 1653.B 181X.s 199Ho. 208.oH 227XX. 246.*. 257HHZ 277X.X 294.sX 312a.Z 3304+R 347.Xz 364.sX 382.XX 393*.."),Ge(28,"Crossfire",458,15.8,282,4,"29.X2 45Z.r 62X.s 79XX. 96..* 107HHH 126X.X 143.S. 159a.H 177.XX 1943.B 210XS. 228.*. 239ZHo 256.RH 274XX. 291H.Z 308a.. 324.X4 340HH. 357X.X 374o.. 383ZHH 405..* 431X.X"),Ge(29,"Last Light",472,16,292,4,"26Xr2 42H.Z 59X.X 76.*. 87HHB 105.XX 122H.o 131aoH 149XX. 166z.3 182.sX 199*.. 210HoH 227.RZ 245X.X 261.S. 277HZ. 294.XX 3124+H 328X.s 344..* 355HHH 373XX. 389H.o 398.oH 419.*. 445.XX"),Ge(30,"Sunfall Titan",486,16.2,418,4,"272Xr 44..s 61XX. 78..* 89HHH 107X.X 124oH. 133.oH 151.XX 1683.H 184XS. 201.*. 212HZo 229R.B 247XX. 264H.Z 280..a 296+X4 312.sX 330X.X 347*.. 358HHH 376.XX 392Ho. 401.oZ 419XX. 433..*"),Ge(31,"Black Glass",446,16,264,4,"28.S. 452Xr 61H.Z 79.XX 96*.. 107HHH 125X.X 141.sX 158a.Z 174X.s 191XX. 2083.H 224.ZX 241..* 252HHo 269.RH 287.XX 303S.X 3204+B 336XX. 352H.o 361.oZ 378X.X 393*.."),Ge(32,"Cinder Slalom",458,16.2,271,4,"27rX2 43Z.H 59X.s 75aX. 92.*. 103HHH 121XX. 137B.3 153.sX 169Ho. 178.oH 195X.X 212.*. 223ZHH 241S.X 257.XX 2744+R 290X.s 306.Ha 322XX. 339..* 350HHH 368X.X 384.S. 405..*"),Ge(33,"Night Shift",470,16.4,278,4,"272X. 43S.X 60X.X 77..* 88HBH 105.HX 121.r. 138.XX 1553.Z 171X.s 187Ho. 196.oH 213XX. 229B.Z 245.*. 256HHB 274X.X 290.sX 306a.Z 322R.4 338.Xz 354S.X 370.XX 386H.o 395.oH 417..*"),Ge(34,"Obsidian Teeth",486,16.8,297,4,"26.H2 42.sX 58.XX 74r.Z 90.*. 101HHB 119X.X 135oH. 144.oH 161XX. 1773.Z 193.sX 209a.H 225*.. 236HoH 253R.Z 271.XX 287S.X 303H+4 319X.s 335.Ha 351X.X 367.*. 378HHH 396XX. 412H.Z 428.XX 434*.."),Ge(35,"Chain Reaction",428,15.8,255,4,"282Xa 45..s 63XX. 80..* 91HoH 100oz. 118X.X 135.3H 152S.. 169A.Z 186r*. 197HBo 206..* 217HHZ 235XX. 252H.a 269+X4 286.sX 303X.X 320*.. 331HoH 340.oZ 359.XX 375.*."),Ge(36,"Fault Line",488,16.6,279,4,"26rX2 42H.Z 58.XX 74S.X 90*.. 101HHH 119X.X 135.S. 151H.a 167XX. 183Z.3 199.sX 215.*. 226HBo 243R.Z 261XX. 277H.Z 293a.. 309+X4 325.sX 341X.X 357*.. 368HHH 386.XX 402Ho. 411.oH 428XX. 436..*"),Ge(37,"Ghost Train",498,16.8,284,4,"26Xr2 42H.Z 58X.X 74.*. 85HHB 103.XX 119S.X 135a.H 151XX. 167Z.3 183.HX 199*.. 210HoH 227.RZ 245X.X 261.S. 277HZ. 293a.. 309.XX 3254+H 341X.s 357..* 368HHH 386XX. 402H.o 411.oH 428X.X 445.*."),Ge(38,"Ash Avalanche",508,17,290,4,"262Xr 42S.X 58X.X 74..* 85HHH 103XX. 119B.a 135X.s 151Ho. 160.oH 177.XX 1933.Z 209XS. 225.*. 236HHo 253R.Z 271X.X 287.sX 303a.H 3194+X 335.S. 351XX. 367..* 378HHH 396.XX 412S.X 428H.a 444X.X 456..*"),Ge(39,"Widowmaker",520,17.2,304,4,"26rX2 42Z.H 58X.s 74XX. 90..* 101HHH 119X.X 135.S. 151a.H 167.XX 1833.B 199XS. 215.*. 226HHo 243..R 259XX. 275H.Z 291a.. 307.X4 323HH. 339X.X 355*.. 366HHH 384.XX 400S.X 416H.o 425.oH 442XX. 458X.s 468*.."),Ge(40,"End of the Line",540,17.4,452,4,"262.X 42S.X 58X.X 74.*. 85HHH 103.XX 119H.o 128aoH 145XX. 161Z.3 177.sX 193*.. 204HoH 221.RZ 239X.X 255.S. 271HZ. 287a.. 303.XX 3194.H 335X.s 351..* 362HHH 380XX. 396H.o 405.oH 422X.X 438*.. 449HHo 467.XX 483S.X 488..*")];function Rs(i){return Er[Math.max(1,Math.min(kn,Math.trunc(i)||1))-1]}function Ku(i){return()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function Ju(i,e){const t=Math.max(1,Math.trunc(i)),n=Ku(57005+t),s=[],r=lh,a=Math.min(260,48+24*t),o=Math.min(18,11.6+t*.6),l=Math.min(kn,t*6);function c(u,h){const f=Math.floor(n()*3);Ha(s,e+u,h.slice(f)+h.slice(0,f),l)}return c(18,"z.z"),c(40,`rX${Math.min(4,t+1)}`),t>=2&&Ha(s,e+57,n()<.5?"S..":"..s",l),c(74,"*.."),c(84,t<4?"ZoZ":"HoH"),c(102,t<3?"X.a":"XXa"),c(119,n()<.5?"R+Z":"Z+R"),c(136,t<4?"zoZ":"HoZ"),c(154,"aX."),c(166,".*."),s.sort((u,h)=>u.z-h.z),s.push({z:e+r-4,lane:1,kind:"boss",hp:a}),{entities:s,waveLength:r,bossHp:a,speed:o}}const Wt=1/60,Gs=2,ju=44,Zr={1:{rate:8.5,gain:.14,damage:1,range:ju,pierce:0,barrels:[-.28,.28]},2:{rate:11.5,gain:.14,damage:1.5,range:44,pierce:0,barrels:[-.42,0,.42]},3:{rate:15.5,gain:.09,damage:2,range:48,pierce:1,barrels:[-.5,-.18,.18,.5]},4:{rate:20,gain:.045,damage:3,range:54,pierce:2,barrels:[-.48,.48]}};function na(i){const e=Zr[i.weaponTier];return Math.min(36,e.rate*(1+(i.firepower-1)*e.gain)*(i.overdriveActive?2:1))}function Hl(i){return Zr[i.weaponTier].range}function Ba(i){const e=i.entities[i.entities.length-1],t=e.z-i.z;return!e.alive||t>Hl(i)+8?null:t<=Hl(i)?"shoot":"ahead"}const ef={barricade:"Striped walls stop every gun. Switch lanes early!",shifter:"Stalker ambush! Watch the arrow and dodge its landing lane.",brute:"Armor held! Evolve first or blast a nearby barrel.",zombie:"Stay in lane to mow down the pack before crossing.",barrel:"Rammed a barrel! Line up early to ignite it.",penalty_gate:"Red gate hit! Keep firing until it flips blue or dodge."};function tf(i,e){if(e!=="boss_ram")return ef[e];const t=Rs(i.level),n=i.weaponTier<t.threeStarTier,s=["left","center","right"];if(i.bossMaxPhases>=2&&i.bossWeakLane!==null){const o=`Phase ${i.bossPhase}! Follow the glow (${s[i.bossWeakLane]}) for 2× DPS.`;return n?`${o} Take Blue Evo Gates to LV.${t.threeStarTier}.`:`${o} Shatter prisms for Overdrive!`}if(n&&i.weaponTier<3)return`Boss armor held at ${i.weaponName}! Shoot & drive through Blue Evo Gates to reach LV.${t.threeStarTier}.`;const r=n&&t.entities.find(o=>o.gateTier===t.threeStarTier),a=r?`the ${s[r.lane]} LV.${r.gateTier} gate`:"blue/red gates";return`Boss armor held at ${i.weaponName} (PWR ×${i.firepower})! Pump ${a} for PWR and shatter prisms for 2× Overdrive!`}const ch={1:[{id:"dodge",kind:"barricade",range:28,prompt:"DRAG LEFT — DODGE BARRICADE!",subHint:"AUTO-FIRE IS ON! JUST STEER."},{id:"shoot_gate",kind:"evo_gate",range:46,prompt:"HOLD LANE — PUMP BLUE GATE!",subHint:"BULLETS UPGRADE YOUR GUN!"},{id:"overdrive",kind:"crystal",range:21,prompt:"DRAG RIGHT — SHATTER PRISM!",subHint:"3-LANE ZAP + 2X OVERDRIVE!"},{id:"boss_melt",kind:"boss",range:46,prompt:"FULL AUTO — MELT THE BOSS!",subHint:"STEER & UNLEASH THE STORM!"}],2:[{id:"flip_gate",kind:"penalty_gate",range:46,prompt:"SHOOT RED GATE TO FLIP IT BLUE!",subHint:"DRIVE THROUGH BLUE FOR POWER!"},{id:"barrel_chain",kind:"barrel",range:40,prompt:"BLAST BARREL — WIPE ALL LANES!",subHint:"LINE UP WITH THE BARREL."}],10:[{id:"boss_weak",kind:"boss",range:52,prompt:"GLOWING LANE = 2X BOSS DPS!",subHint:"FOLLOW THE GLOW WHEN IT MOVES!"}],11:[{id:"stalker",kind:"shifter",range:40,prompt:"WATCH ARROW — STALKER HOPS LANES!",subHint:"TRACK ITS LANDING LANE."}],21:[{id:"brute",kind:"brute",range:40,prompt:"HEAVY BRUTE — BOOST DPS OR BLAST!",subHint:"DODGE IF ARMOR HOLDS!"}]};function gs(i,e=!1){const t=ch[i]?.length??0;return{active:!1,completed:e||!t,skipped:e,stepIndex:0,totalSteps:t,stepId:null,prompt:"",subHint:"",highlightLane:null,dangerLanes:[],targetEntityId:null,dragDirection:null,highlightFire:!1,slowMoFactor:1,spotlightActive:!1,blocking:!1}}function hh(i,e){return i.map((t,n)=>{const s=t.hp??1,r=t.kind==="shifter";return{kind:t.kind,z:t.z,lane:t.lane,subX:t.subX,id:`${e}-${n}`,hp:s,maxHp:s,value:t.value??0,gateTier:t.gateTier,gateHits:0,gateHitsPerTick:t.gateHitsPerTick,maxGateValue:t.maxGateValue,alive:!0,hitFlash:0,animPhase:(n*2.4+t.z)%(2*Math.PI),wideTarget:t.kind==="boss",shiftTriggerDist:t.shiftTriggerDist,shiftTargetLane:t.shiftTargetLane,shifted:r?!1:void 0,shiftTelegraph:r?0:void 0,visualLaneX:r?t.lane-1:void 0}})}function ia(i,e,t){const n=Rs(i);return{mode:"campaign",phase:"title",level:n.level,totalLevels:kn,maxLevels:kn,chapter:n.chapter,chapterName:n.chapterName,flowTag:n.flowTag,levelName:n.name,difficultyTier:n.tier,z:0,length:n.length,progress:0,speed:n.baseSpeed,baseSpeed:n.baseSpeed,lane:1,targetLane:1,laneVisualX:0,laneTilt:0,hp:2,maxHp:2,invulnTimer:0,fireCooldown:0,muzzleFlashTimer:0,recoilTimer:0,autoFireActive:!1,firepower:n.startFirepower,maxFirepower:10,fireRate:Zr[n.startWeaponTier].rate,overdriveActive:!1,overdriveTimer:0,overdriveMax:3.5,overdriveCharge:0,ammo:0,maxAmmo:100,weaponTier:n.startWeaponTier,weaponName:oh[n.startWeaponTier],score:0,bestScore:e,combo:0,maxCombo:0,comboTimer:0,kills:0,shotsFired:0,hitsLanded:0,gatesFlipped:0,crystalsTriggered:0,barrelsDetonated:0,dodgesCount:0,hitsTaken:0,starsEarned:0,bossDefeated:!1,bossHp:n.bossHp,bossMaxHp:n.bossHp,endlessWave:0,bossPhase:1,bossMaxPhases:n.bossPhases,bossWeakLane:n.bossPhases>1?1:null,failReason:null,failTip:"",elapsedTime:0,firstRewardTime:null,hitStopTimer:0,entities:hh(n.entities,`L${n.level}`),projectiles:[],tutorial:t,lastEventId:0}}function ka(i){return i.kind==="zombie"||i.kind==="brute"||i.kind==="shifter"}function sa(i){return ka(i)||i.kind==="barricade"||i.kind==="barrel"||i.kind==="penalty_gate"&&i.value<0}function bi(i,e){return i<=e+1e-9?0:i-e}class $r{constructor(e=1,t=0){H(this,"state");H(this,"events",[]);H(this,"remainder",0);H(this,"front",0);this.state=ia(e,t,gs(e)),this.state.fireRate=na(this.state)}getState(){const e=this.state;return{...e,tutorial:{...e.tutorial,dangerLanes:[...e.tutorial.dangerLanes]},entities:e.entities.map(t=>({...t})),projectiles:e.projectiles.map(t=>({...t,hitEntityIds:[...t.hitEntityIds]}))}}fork(){const e=new $r;return e.state=this.getState(),e.remainder=this.remainder,e.front=this.front,e}drainEvents(){const e=this.events;return this.events=[],e}emit(e,t=this.state,n){const s=this.state;this.events.push({id:++s.lastEventId,type:e,time:s.elapsedTime,lane:t.lane,z:t.z,tier:s.weaponTier,combo:s.combo,overdrive:s.overdriveActive,...n})}startCampaign(e=1,t){this.loadLevel(e,{replayTutorial:t})}loadLevel(e,t={}){const n=Rs(e),s=t.replayTutorial===!1||t.replayTutorial===void 0&&this.state.mode==="campaign"&&this.state.level===n.level&&this.state.tutorial.completed;this.state=ia(n.level,this.state.bestScore,gs(n.level,s)),this.events=[],this.front=this.remainder=0;const r=this.state;r.fireRate=na(r),t.autoPlay!==!1&&(r.phase="playing",r.autoFireActive=!0,this.updateTutorial())}startEndless(){this.state=ia(1,this.state.bestScore,gs(0)),this.state.mode="endless",this.state.phase="playing",this.state.autoFireActive=!0,this.state.length=0,this.events=[],this.remainder=0,this.nextWave()}nextWave(){const e=this.state,t=Ju(++e.endlessWave,e.length);e.levelName=`Endless Wave ${e.endlessWave}`,e.difficultyTier=Rs(e.endlessWave).tier;const n=Ci[Math.floor((e.endlessWave-1)/2)%Ci.length];e.chapter=n.id,e.chapterName=n.name,e.flowTag="standard",e.progress=(e.z-e.length)/t.waveLength,e.length+=t.waveLength,e.baseSpeed=e.speed=t.speed,e.bossHp=e.bossMaxHp=t.bossHp,e.bossDefeated=!1,e.bossPhase=e.bossMaxPhases=1,e.bossWeakLane=null,e.entities=hh(t.entities,`W${e.endlessWave}`),e.projectiles=[],this.front=0}resetLevel(){this.state.mode==="endless"?this.startEndless():this.startCampaign(this.state.level)}setPaused(e){const t=this.state;e&&t.phase==="playing"?t.phase="paused":!e&&t.phase==="paused"&&(t.phase="playing"),t.autoFireActive=t.phase==="playing"}skipTutorial(){const e=this.state;e.mode!=="campaign"||e.tutorial.completed||(e.tutorial=gs(e.level,!0),e.speed=e.baseSpeed)}replayTutorial(){this.startCampaign(1,!0)}updateTutorial(){const e=this.state,t=e.tutorial;if(t.completed)return;const n=ch[e.level][t.stepIndex],s=e.entities.find(c=>c.kind===n.kind),r=s.z-e.z;if(r>n.range)return;const a=n.id==="dodge";if(!s.alive||r<-Gs||a&&e.lane===0||n.id==="flip_gate"&&s.value>0||s.shifted||n.id==="brute"&&r<10){const c=gs(e.level);c.stepIndex=t.stepIndex+1,c.completed=c.stepIndex===c.totalSteps,e.tutorial=c,e.speed=e.baseSpeed,this.emit("tutorial_advance",e,{amount:c.stepIndex}),c.completed||this.updateTutorial();return}t.active||(t.active=t.spotlightActive=!0,t.stepId=n.id,t.prompt=n.prompt,t.subHint=n.subHint,t.targetEntityId=s.id,a&&(t.dangerLanes=[1]));const o=a?0:n.id==="boss_weak"?e.bossWeakLane:s.shiftTargetLane??s.lane;t.highlightLane=o,t.dragDirection=e.lane>o?"left":e.lane<o?"right":"hold";const l=e.level===1&&(a||n.id==="overdrive");t.blocking=l&&e.lane!==o,t.slowMoFactor=t.blocking?.35:1,l&&(e.speed=e.baseSpeed*t.slowMoFactor)}setLane(e){const t=this.state;if(t.phase!=="playing"||e===t.lane||e!==0&&e!==1&&e!==2)return{moved:!1,lane:t.lane};const n=t.entities.some(s=>s.alive&&s.lane===t.lane&&sa(s)&&s.z-t.z>=Gs&&s.z-t.z<=26);return n&&t.dodgesCount++,t.laneTilt=(e-t.lane)*.18,t.lane=t.targetLane=e,this.emit("lane_switch",t,n?{label:"NICE DODGE!"}:{}),this.updateTutorial(),{moved:!0,lane:e}}switchLane(e){return this.setLane(this.state.lane+e)}fire(){const e=this.state;return{fired:!1,reason:"auto_fire",ammoLeft:e.ammo,tier:e.weaponTier}}launch(){const e=this.state,t=Zr[e.weaponTier],n=e.shotsFired%t.barrels.length;e.shotsFired++,e.fireCooldown+=1/e.fireRate,e.muzzleFlashTimer=.045,e.recoilTimer=.065,e.projectiles.push({id:`P${e.shotsFired}`,tier:e.weaponTier,lane:e.lane,x:e.lane-1,z:e.z,barrelOffset:t.barrels[n],speed:108,damage:t.damage,pierceRemaining:t.pierce+(e.overdriveActive?2:0),ricochetRemaining:0,overdrive:e.overdriveActive,hitEntityIds:[],alive:!0,maxZ:e.z+t.range}),this.emit("auto_fire",e,{barrelIndex:n})}reward(e){const t=this.state;t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),t.comboTimer=3.5,t.maxCombo=Math.max(t.maxCombo,++t.combo),t.score+=e*Math.min(t.combo,8)}pump(e){if(e.value>=e.maxGateValue||(e.gateHits=e.gateHits+1,e.gateHits<e.gateHitsPerTick))return;e.gateHits=0;const t=e.value===-1;e.value=t?1:e.value+1,this.reward(25),this.emit("gate_charge",e,{gateValue:e.value,flippedToBlue:!1}),t&&(this.state.gatesFlipped++,this.emit("gate_flip",e,{gateValue:1,flippedToBlue:!0,label:"FLIPPED!"}))}claim(e){const t=this.state;e.alive=!1;const n=t.firepower;if(t.firepower=Math.min(t.maxFirepower,Math.max(1,n+e.value)),e.value<0){this.emit("gate_hit_red",e,{gateValue:e.value,amount:n-t.firepower}),n===1&&!t.invulnTimer&&this.playerHit("penalty_gate");return}this.reward(100),this.emit("gate_claim_blue",e,{gateValue:e.value,amount:t.firepower-n,label:`+${e.value} POWER`}),e.gateTier&&e.gateTier>t.weaponTier&&(t.weaponTier=e.gateTier,t.weaponName=oh[t.weaponTier],this.emit("weapon_evolve",e,{label:`EVOLVED: ${t.weaponName}!`}))}charge(e,t){const n=this.state;n.overdriveCharge=Math.min(100,n.overdriveCharge+t),n.overdriveCharge===100?(n.overdriveActive=!0,n.overdriveTimer=n.overdriveMax,this.emit("overdrive_start",e,{label:"2X OVERDRIVE!"})):n.overdriveActive&&(n.overdriveTimer=n.overdriveMax*n.overdriveCharge/100)}damageMob(e,t){const n=this.state,s=e.kind==="brute";e.hp=Math.max(0,e.hp-t),e.alive=e.hp>0,e.alive?this.emit(s?"hit_brute":"hit_zombie",e,{amount:t}):(n.kills++,this.reward(s?150:e.kind==="shifter"?130:100),this.emit(s?"kill_brute":"kill_zombie",e,{amount:t}))}damageBoss(e,t){const n=this.state,s=t.lane===n.bossWeakLane,r=t.damage*(s?2:1);e.hp=n.bossHp=Math.max(0,e.hp-r),this.emit("hit_boss",e,{lane:t.lane,amount:r,weakHit:s,tier:t.tier,overdrive:t.overdrive}),e.hp?n.bossPhase<n.bossMaxPhases&&e.hp*n.bossMaxPhases<=n.bossMaxHp*(n.bossMaxPhases-n.bossPhase)&&(n.bossPhase=n.bossPhase===1?2:3,n.bossWeakLane=n.bossPhase===2?0:2,n.hitStopTimer=.05,this.emit("boss_phase_shift",e,{lane:n.bossWeakLane,label:`PHASE ${n.bossPhase}!`})):(e.alive=!1,n.bossDefeated=!0,n.kills++,this.reward(500),n.hitStopTimer=.067,this.emit("kill_boss",e,{amount:r,weakHit:s,label:"BOSS SHATTERED!"}))}explode(e){const t=this.state;e.alive=!1,e.hp=0;const n=e.kind==="crystal";this.reward(n?150:75),t.hitStopTimer=Math.max(t.hitStopTimer,n?.045:.035);const s=[{lane:e.lane,z:e.z}];n?(t.crystalsTriggered++,s.push({lane:0,z:e.z+3},{lane:2,z:e.z+6},{lane:1,z:e.z+13},{lane:0,z:e.z+20},{lane:2,z:e.z+23}),this.emit("crystal_ricochet",e,{arcPoints:s,label:"PRISM ZAP!"}),this.charge(e,100)):(t.barrelsDetonated++,this.emit("barrel_explode",e,{label:"BOOM!",arcPoints:s}));for(const r of t.entities){if(!r.alive)continue;const a=r.z-e.z;(n?a<-12||a>26:Math.abs(a)>12)||(!n&&(ka(r)||r.kind==="barrel")&&s.push({lane:r.lane,z:r.z}),ka(r)?this.damageMob(r,r.hp):r.kind==="barrel"&&this.explode(r))}}impact(e,t){const n=this.state;n.hitsLanded++,e.hitFlash=.075;const s=t.damage;switch(e.kind){case"barricade":this.emit("barricade_clank",e,{amount:0});break;case"evo_gate":case"penalty_gate":this.pump(e);break;case"boss":this.damageBoss(e,t);break;case"supply_crate":case"crystal":case"barrel":if(e.hp=Math.max(0,e.hp-s),this.emit(e.kind==="supply_crate"?"crate_hit":e.kind==="barrel"?"barrel_hit":"crystal_hit",e,{amount:s}),e.hp)break;e.kind==="supply_crate"?(e.alive=!1,this.reward(75),n.firepower=Math.min(n.maxFirepower,n.firepower+e.value),this.emit("crate_break",e,{amount:e.value,label:`+${e.value} POWER`}),this.charge(e,35)):this.explode(e);break;default:this.damageMob(e,s)}}advanceCombat(){const e=this.state,t=e.entities;for(;this.front<t.length&&t[this.front].z<e.z-Gs;)this.front++;for(let r=this.front;r<t.length;r++){const a=t[r],o=a.z-e.z;if(o>55)break;if(a.hitFlash&&(a.hitFlash=bi(a.hitFlash,Wt)),!(!a.alive||a.kind!=="shifter")){if(!a.shifted){const l=a.shiftTriggerDist;if(o>l+16||(a.shiftTelegraph=1-(o-l)/16,o>l))continue;a.lane=a.shiftTargetLane,a.shifted=!0,a.shiftTelegraph=0,this.emit("shifter_hop",a)}a.visualLaneX+=(a.lane-1-a.visualLaneX)*(1-Math.exp(-18*Wt))}}let n=this.front,s=0;for(let r=0;r<e.projectiles.length;r++){const a=e.projectiles[r],o=Math.min(a.maxZ,a.z+a.speed*Wt);if(!r)for(;n<t.length&&t[n].z<=o;)n++;for(;n>this.front&&t[n-1].z>o;)n--;let l=n;for(;l>this.front&&t[l-1].z>a.z;)l--;for(let c=l;c<n;c++){const u=t[c];if(!(!u.alive||!u.wideTarget&&a.lane!==u.lane)&&!(u.maxGateValue!==void 0&&u.value===u.maxGateValue)){if(a.hitEntityIds.push(u.id),this.impact(u,a),!a.pierceRemaining||u.kind==="barricade"||u.kind==="boss"||u.gateHitsPerTick){a.alive=!1;break}a.pierceRemaining--}}a.z=o,a.alive&&o<a.maxZ&&(e.projectiles[s++]=a)}e.projectiles.length=s}playerHit(e,t=!1){const n=this.state,s=t?n.hp:1;n.hp-=s,n.hitsTaken++,n.invulnTimer=.85,n.combo=n.comboTimer=0,this.emit("player_hit",n,{amount:s}),n.hp||(n.phase="failed",n.autoFireActive=!1,n.failReason=e,n.failTip=tf(n,e),n.bestScore=Math.max(n.score,n.bestScore),this.emit("level_failed"))}contacts(){const e=this.state;for(let t=this.front;t<e.entities.length;t++){const n=e.entities[t];if(n.z-e.z>Gs)break;if(n.alive){if(n.kind==="boss"){this.playerHit("boss_ram",!0);return}if(n.lane===e.lane&&(n.kind==="evo_gate"||n.kind==="penalty_gate"?this.claim(n):sa(n)&&(n.kind!=="barricade"&&(n.alive=!1),e.invulnTimer||this.playerHit(n.kind)),!e.hp))return}}}finish(){const e=this.state;if(e.mode==="endless"){e.score+=500*e.endlessWave,e.bestScore=Math.max(e.bestScore,e.score),e.hp=Math.min(e.maxHp,e.hp+1),this.nextWave();return}e.phase="won",e.autoFireActive=!1,e.z=e.length,e.progress=1;const t=e.weaponTier>=Rs(e.level).threeStarTier;e.starsEarned=e.hitsTaken?1:t&&e.crystalsTriggered?3:2,e.score+=e.firepower*50+(e.hitsTaken?0:300),e.bestScore=Math.max(e.score,e.bestScore),this.emit("level_won",e,{amount:e.starsEarned})}advance(){const e=this.state;e.fireCooldown<=1e-9&&this.launch(),e.fireCooldown-=Wt,e.elapsedTime+=Wt,e.invulnTimer=bi(e.invulnTimer,Wt),e.muzzleFlashTimer=bi(e.muzzleFlashTimer,Wt),e.recoilTimer=bi(e.recoilTimer,Wt),e.comboTimer=bi(e.comboTimer,Wt),e.comboTimer||(e.combo=0),e.overdriveActive&&(e.overdriveTimer=bi(e.overdriveTimer,Wt),e.overdriveCharge=100*e.overdriveTimer/e.overdriveMax,e.overdriveTimer||(e.overdriveActive=!1,this.emit("overdrive_end"))),e.laneVisualX+=(e.targetLane-1-e.laneVisualX)*(1-Math.exp(-16*Wt)),e.laneTilt*=Math.exp(-9*Wt);const t=Math.max(0,Wt-e.hitStopTimer);e.hitStopTimer=bi(e.hitStopTimer,Wt);const n=e.bossDefeated&&!e.entities.some(a=>a.alive&&a.z>e.z&&sa(a)),s=e.entities[e.entities.length-1],r=Math.max(0,1-(s.z-e.z)/22);e.speed=e.baseSpeed*(n?2.15:(1-.24*r)*e.tutorial.slowMoFactor),e.z+=e.speed*t,e.progress=e.mode==="endless"?1-(e.length-e.z)/lh:e.z/e.length,this.advanceCombat(),this.contacts(),e.ammo=Math.round(e.overdriveCharge),e.fireRate=na(e),e.phase==="playing"&&(this.updateTutorial(),e.z>=e.length&&this.finish())}step(e){if(!(this.state.phase!=="playing"||!(e>0)))for(this.remainder+=Math.min(e,.05);this.remainder+1e-10>=Wt&&this.state.phase==="playing";)this.remainder-=Wt,this.advance()}}function nf(i){window.__GAME_DEBUG__=i}class sf{constructor(){H(this,"samples",new Float64Array(240));H(this,"count",0)}record(e){e>0&&(this.samples[this.count++%this.samples.length]=e)}read(){const e=this.samples.slice(0,this.count).sort(),t=e.length,n=e.reduce((s,r)=>s+r,0);return{frameCount:this.count,p50FrameMs:e[Math.ceil(t*.5)-1]??0,p95FrameMs:e[Math.ceil(t*.95)-1]??0,avgFps:n?t*1e3/n:0}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Go="188",rf=0,Bl=1,af=2,Tr=1,of=2,Es=3,Di=0,sn=1,Qn=2,is=0,Li=1,Ls=2,kl=3,zl=4,lf=5,ts=100,cf=101,hf=102,uf=103,ff=104,df=200,pf=201,mf=202,gf=203,uh=204,fh=205,_f=206,vf=207,xf=208,Mf=209,Sf=210,bf=211,yf=212,Ef=213,Tf=214,za=0,Va=1,Ga=2,Ps=3,Xa=4,Wa=5,Za=6,$a=7,Xo=0,wf=1,Af=2,ti=0,dh=1,ph=2,mh=3,gh=4,_h=5,vh=6,xh=7,Mh=300,pi=301,Ii=302,wr=303,Ar=304,Ds=1e3,Jn=1001,qa=1002,At=1003,ra=1004,Vl=1005,zt=1006,Rf=1007,ls=1008,fn=1009,Sh=1010,bh=1011,Is=1012,Wo=1013,Gn=1014,dn=1015,Xn=1016,Zo=1017,$o=1018,cs=1020,yh=35902,Eh=35899,Th=1021,wh=1022,Bn=1023,ii=1026,Kn=1027,qo=1028,Yo=1029,Ui=1030,Qo=1031,Ko=1033,Rr=33776,Cr=33777,Lr=33778,Pr=33779,Ya=35840,Qa=35841,Ka=35842,Ja=35843,ja=36196,eo=37492,to=37496,no=37488,io=37489,Fr=37490,so=37491,ro=37808,ao=37809,oo=37810,lo=37811,co=37812,ho=37813,uo=37814,fo=37815,po=37816,mo=37817,go=37818,_o=37819,vo=37820,xo=37821,Mo=36492,So=36494,bo=36495,yo=36283,Eo=36284,Or=36285,To=36286,Cf=3200,wo=0,Lf=1,fi="",vn="srgb",en="srgb-linear",Hr="linear",ct="srgb",aa=7680,Pf=519,Df=512,If=513,Uf=514,Ah=515,Nf=516,Ff=517,Rh=518,Ch=519,Lh=35044,ss=35048,Gl="300 es",Cn=2e3,Us=2001;function Of(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Br(i){return document.createElement(i)}function Hf(){const i=Br("canvas");return i.style.display="block",i}const Xl={};function kr(...i){const e="THREE."+i.shift();console.log(e,...i)}function Ph(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=Ph(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function rt(...i){i=Ph(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function jn(...i){const e=i.join(" ");e in Xl||(Xl[e]=!0,He(...i))}function Bf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const kf={[za]:za,[Ga]:Za,[Xa]:Xa,[Ps]:Wa,[Va]:Va,[Za]:Ga,[$a]:$a,[Wa]:Ps};class Fi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],oa=Math.PI/180,Ao=180/Math.PI;function Oi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Zt[i&255]+Zt[i>>8&255]+Zt[i>>16&255]+Zt[i>>24&255]+"-"+Zt[e&255]+Zt[e>>8&255]+"-"+Zt[e>>16&15|64]+Zt[e>>24&255]+"-"+Zt[t&63|128]+Zt[t>>8&255]+"-"+Zt[t>>16&255]+Zt[t>>24&255]+Zt[n&255]+Zt[n>>8&255]+Zt[n>>16&255]+Zt[n>>24&255]).toLowerCase()}function Ke(i,e,t){return Math.max(e,Math.min(t,i))}function zf(i,e){return(i%e+e)%e}function la(i,e,t){return(1-t)*i+t*e}function Ro(i){return Math.pow(2,Math.floor(Math.log2(i)))}function qr(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Dh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=qr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Ih(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=qr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const gl=class gl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};gl.prototype.isVector2=!0;let Be=gl;class Hi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],f=r[a+0],d=r[a+1],g=r[a+2],v=r[a+3];if(h!==v||l!==f||c!==d||u!==g){let _=l*f+c*d+u*g+h*v;_<0&&(f=-f,d=-d,g=-g,v=-v,_=-_);let p=1-o;if(_<.9995){const M=Math.acos(_),T=Math.sin(M);p=Math.sin(p*M)/T,o=Math.sin(o*M)/T,l=l*p+f*o,c=c*p+d*o,u=u*p+g*o,h=h*p+v*o}else{l=l*p+f*o,c=c*p+d*o,u=u*p+g*o,h=h*p+v*o;const M=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=M,c*=M,u*=M,h*=M}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return e[t]=o*g+u*h+l*d-c*f,e[t+1]=l*g+u*f+c*h-o*d,e[t+2]=c*g+u*d+o*f-l*h,e[t+3]=u*g-o*h-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),h=o(r/2),f=l(n/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"YZX":this._x=f*u*h+c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h-f*d*g;break;case"XZY":this._x=f*u*h-c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h+f*d*g;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],f=n+o+h;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>h){const d=2*Math.sqrt(1+n-o-h);this._w=(u-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>h){const d=2*Math.sqrt(1+o-n-h);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+u)/d}else{const d=2*Math.sqrt(1+h-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const _l=class _l{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Wl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Wl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*u,this.y=n+l*u+o*c-r*h,this.z=s+l*h+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ca.copy(this).projectOnVector(e),this.sub(ca)}reflect(e){return this.sub(ca.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};_l.prototype.isVector3=!0;let B=_l;const ca=new B,Wl=new Hi,vl=class vl{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],h=n[7],f=n[2],d=n[5],g=n[8],v=s[0],_=s[3],p=s[6],M=s[1],T=s[4],E=s[7],R=s[2],b=s[5],m=s[8];return r[0]=a*v+o*M+l*R,r[3]=a*_+o*T+l*b,r[6]=a*p+o*E+l*m,r[1]=c*v+u*M+h*R,r[4]=c*_+u*T+h*b,r[7]=c*p+u*E+h*m,r[2]=f*v+d*M+g*R,r[5]=f*_+d*T+g*b,r[8]=f*p+d*E+g*m,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,f=o*l-u*r,d=c*r-a*l,g=t*h+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=h*v,e[1]=(s*c-u*n)*v,e[2]=(o*n-s*a)*v,e[3]=f*v,e[4]=(u*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=d*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ha.makeScale(e,t)),this}rotate(e){return jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ha.makeRotation(-e)),this}translate(e,t){return jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ha.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};vl.prototype.isMatrix3=!0;let Oe=vl;const ha=new Oe,Zl=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$l=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vf(){const i={enabled:!0,workingColorSpace:en,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=ni(s.r),s.g=ni(s.g),s.b=ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=rs(s.r),s.g=rs(s.g),s.b=rs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Hr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[en]:{primaries:e,whitePoint:n,transfer:Hr,toXYZ:Zl,fromXYZ:$l,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vn},outputColorSpaceConfig:{drawingBufferColorSpace:vn}},[vn]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:Zl,fromXYZ:$l,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vn}}}),i}const et=Vf();function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function rs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ki;class Gf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ki===void 0&&(ki=Br("canvas")),ki.width=e.width,ki.height=e.height;const s=ki.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ki}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Br("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ni(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ni(t[n]/255)*255):t[n]=ni(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Xf=0;class Jo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=Oi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ua(s[a].image)):r.push(ua(s[a]))}else r=ua(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function ua(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Gf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}let Wf=0;const fa=new B;class qt extends Fi{constructor(e=qt.DEFAULT_IMAGE,t=qt.DEFAULT_MAPPING,n=Jn,s=Jn,r=zt,a=ls,o=Bn,l=fn,c=qt.DEFAULT_ANISOTROPY,u=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=Oi(),this.name="",this.source=new Jo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(fa).x}get height(){return this.source.getSize(fa).y}get depth(){return this.source.getSize(fa).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Mh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ds:e.x=e.x-Math.floor(e.x);break;case Jn:e.x=e.x<0?0:1;break;case qa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ds:e.y=e.y-Math.floor(e.y);break;case Jn:e.y=e.y<0?0:1;break;case qa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}qt.DEFAULT_IMAGE=null;qt.DEFAULT_MAPPING=Mh;qt.DEFAULT_ANISOTROPY=1;const xl=class xl{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Ke(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],u=l[4],h=l[8],f=l[1],d=l[5],g=l[9],v=l[2],_=l[6],p=l[10];if(Math.abs(u-f)<.01&&Math.abs(h-v)<.01&&Math.abs(g-_)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+v)<.1&&Math.abs(g+_)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,E=(d+1)/2,R=(p+1)/2,b=(u+f)/4,m=(h+v)/4,y=(g+_)/4;return T>E&&T>R?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=b/n,r=m/n):E>R?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=b/s,r=y/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=m/r,s=y/r),this.set(n,s,r,t),this}let M=Math.sqrt((_-g)*(_-g)+(h-v)*(h-v)+(f-u)*(f-u));return Math.abs(M)<.001&&(M=1),this.x=(_-g)/M,this.y=(h-v)/M,this.z=(f-u)/M,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};xl.prototype.isVector4=!0;let St=xl;class Zf extends Fi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:zt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new St(0,0,e,t),this.scissorTest=!1,this.viewport=new St(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new qt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:zt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Jo(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zn extends Zf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Uh extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class $f extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Wr=class Wr{constructor(e,t,n,s,r,a,o,l,c,u,h,f,d,g,v,_){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,u,h,f,d,g,v,_)}set(e,t,n,s,r,a,o,l,c,u,h,f,d,g,v,_){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=g,p[11]=v,p[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Wr().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/zi.setFromMatrixColumn(e,0).length(),r=1/zi.setFromMatrixColumn(e,1).length(),a=1/zi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const f=a*u,d=a*h,g=o*u,v=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=d+g*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=g+d*c,t[10]=a*l}else if(e.order==="YXZ"){const f=l*u,d=l*h,g=c*u,v=c*h;t[0]=f+v*o,t[4]=g*o-d,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=d*o-g,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){const f=l*u,d=l*h,g=c*u,v=c*h;t[0]=f-v*o,t[4]=-a*h,t[8]=g+d*o,t[1]=d+g*o,t[5]=a*u,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const f=a*u,d=a*h,g=o*u,v=o*h;t[0]=l*u,t[4]=g*c-d,t[8]=f*c+v,t[1]=l*h,t[5]=v*c+f,t[9]=d*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const f=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*u,t[4]=v-f*h,t[8]=g*h+d,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=d*h+g,t[10]=f-v*h}else if(e.order==="XZY"){const f=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=f*h+v,t[5]=a*u,t[9]=d*h-g,t[2]=g*h-d,t[6]=o*u,t[10]=v*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(qf,e,Yf)}lookAt(e,t,n){const s=this.elements;return hn.subVectors(e,t),hn.lengthSq()===0&&(hn.z=1),hn.normalize(),oi.crossVectors(n,hn),oi.lengthSq()===0&&(Math.abs(n.z)===1?hn.x+=1e-4:hn.z+=1e-4,hn.normalize(),oi.crossVectors(n,hn)),oi.normalize(),Xs.crossVectors(hn,oi),s[0]=oi.x,s[4]=Xs.x,s[8]=hn.x,s[1]=oi.y,s[5]=Xs.y,s[9]=hn.y,s[2]=oi.z,s[6]=Xs.z,s[10]=hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],h=n[5],f=n[9],d=n[13],g=n[2],v=n[6],_=n[10],p=n[14],M=n[3],T=n[7],E=n[11],R=n[15],b=s[0],m=s[4],y=s[8],D=s[12],C=s[1],P=s[5],N=s[9],U=s[13],F=s[2],V=s[6],Z=s[10],O=s[14],J=s[3],W=s[7],Q=s[11],ae=s[15];return r[0]=a*b+o*C+l*F+c*J,r[4]=a*m+o*P+l*V+c*W,r[8]=a*y+o*N+l*Z+c*Q,r[12]=a*D+o*U+l*O+c*ae,r[1]=u*b+h*C+f*F+d*J,r[5]=u*m+h*P+f*V+d*W,r[9]=u*y+h*N+f*Z+d*Q,r[13]=u*D+h*U+f*O+d*ae,r[2]=g*b+v*C+_*F+p*J,r[6]=g*m+v*P+_*V+p*W,r[10]=g*y+v*N+_*Z+p*Q,r[14]=g*D+v*U+_*O+p*ae,r[3]=M*b+T*C+E*F+R*J,r[7]=M*m+T*P+E*V+R*W,r[11]=M*y+T*N+E*Z+R*Q,r[15]=M*D+T*U+E*O+R*ae,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],f=e[10],d=e[14],g=e[3],v=e[7],_=e[11],p=e[15],M=l*d-c*f,T=o*d-c*h,E=o*f-l*h,R=a*d-c*u,b=a*f-l*u,m=a*h-o*u;return t*(v*M-_*T+p*E)-n*(g*M-_*R+p*b)+s*(g*T-v*R+p*m)-r*(g*E-v*b+_*m)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-n*(r*u-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],f=e[10],d=e[11],g=e[12],v=e[13],_=e[14],p=e[15],M=t*o-n*a,T=t*l-s*a,E=t*c-r*a,R=n*l-s*o,b=n*c-r*o,m=s*c-r*l,y=u*v-h*g,D=u*_-f*g,C=u*p-d*g,P=h*_-f*v,N=h*p-d*v,U=f*p-d*_,F=M*U-T*N+E*P+R*C-b*D+m*y;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const V=1/F;return e[0]=(o*U-l*N+c*P)*V,e[1]=(s*N-n*U-r*P)*V,e[2]=(v*m-_*b+p*R)*V,e[3]=(f*b-h*m-d*R)*V,e[4]=(l*C-a*U-c*D)*V,e[5]=(t*U-s*C+r*D)*V,e[6]=(_*E-g*m-p*T)*V,e[7]=(u*m-f*E+d*T)*V,e[8]=(a*N-o*C+c*y)*V,e[9]=(n*C-t*N-r*y)*V,e[10]=(g*b-v*E+p*M)*V,e[11]=(h*E-u*b-d*M)*V,e[12]=(o*D-a*P-l*y)*V,e[13]=(t*P-n*D+s*y)*V,e[14]=(v*T-g*R-_*M)*V,e[15]=(u*R-h*T+f*M)*V,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,h=o+o,f=r*c,d=r*u,g=r*h,v=a*u,_=a*h,p=o*h,M=l*c,T=l*u,E=l*h,R=n.x,b=n.y,m=n.z;return s[0]=(1-(v+p))*R,s[1]=(d+E)*R,s[2]=(g-T)*R,s[3]=0,s[4]=(d-E)*b,s[5]=(1-(f+p))*b,s[6]=(_+M)*b,s[7]=0,s[8]=(g+T)*m,s[9]=(_-M)*m,s[10]=(1-(f+v))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=zi.set(s[0],s[1],s[2]).length();const o=zi.set(s[4],s[5],s[6]).length(),l=zi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),yn.copy(this);const c=1/a,u=1/o,h=1/l;return yn.elements[0]*=c,yn.elements[1]*=c,yn.elements[2]*=c,yn.elements[4]*=u,yn.elements[5]*=u,yn.elements[6]*=u,yn.elements[8]*=h,yn.elements[9]*=h,yn.elements[10]*=h,t.setFromRotationMatrix(yn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=Cn,l=!1){const c=this.elements,u=2*r/(t-e),h=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===Cn)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Us)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Cn,l=!1){const c=this.elements,u=2/(t-e),h=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===Cn)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===Us)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Wr.prototype.isMatrix4=!0;let ht=Wr;const zi=new B,yn=new ht,qf=new B(0,0,0),Yf=new B(1,1,1),oi=new B,Xs=new B,hn=new B,ql=new ht,Yl=new Hi;class si{constructor(e=0,t=0,n=0,s=si.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ql.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ql,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Yl.setFromEuler(this),this.setFromQuaternion(Yl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}si.DEFAULT_ORDER="XYZ";class Nh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Qf=0;const Ql=new B,Vi=new Hi,Wn=new ht,Ws=new B,_s=new B,Kf=new B,Jf=new Hi,Kl=new B(1,0,0),Jl=new B(0,1,0),jl=new B(0,0,1),ec={type:"added"},jf={type:"removed"},Gi={type:"childadded",child:null},da={type:"childremoved",child:null};let pa=!0,ma=!0;class gn extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Qf++}),this.uuid=Oi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=gn.DEFAULT_UP.clone();const e=new B,t=new si,n=new Hi,s=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ht},normalMatrix:{value:new Oe}}),this.matrix=new ht,this.matrixWorld=new ht,this.matrixAutoUpdate=pa,this.matrixWorldAutoUpdate=ma,this.matrixWorldNeedsUpdate=!1,this.layers=new Nh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vi.setFromAxisAngle(e,t),this.quaternion.multiply(Vi),this}rotateOnWorldAxis(e,t){return Vi.setFromAxisAngle(e,t),this.quaternion.premultiply(Vi),this}rotateX(e){return this.rotateOnAxis(Kl,e)}rotateY(e){return this.rotateOnAxis(Jl,e)}rotateZ(e){return this.rotateOnAxis(jl,e)}translateOnAxis(e,t){return Ql.copy(e).applyQuaternion(this.quaternion),this.position.add(Ql.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Kl,e)}translateY(e){return this.translateOnAxis(Jl,e)}translateZ(e){return this.translateOnAxis(jl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ws.copy(e):Ws.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),_s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(_s,Ws,this.up):Wn.lookAt(Ws,_s,this.up),this.quaternion.setFromRotationMatrix(Wn),s&&(Wn.extractRotation(s.matrixWorld),Vi.setFromRotationMatrix(Wn),this.quaternion.premultiply(Vi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(rt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ec),Gi.child=e,this.dispatchEvent(Gi),Gi.child=null):rt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(jf),da.child=e,this.dispatchEvent(da),da.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ec),Gi.child=e,this.dispatchEvent(Gi),Gi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,e,Kf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,Jf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),d=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),pa}static set DEFAULT_MATRIX_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),pa=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ma}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ma=e}}gn.DEFAULT_UP=new B(0,1,0);class Zs extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ed={type:"move"};class ga{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const _=t.getJointPose(v,n),p=this._getHandJoint(c,v);_!==null&&(p.matrix.fromArray(_.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=_.radius),p.visible=_!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ed)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Zs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Fh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},En={h:0,s:0,l:0},yi={h:0,s:0,l:0};function _a(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ze{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=et.workingColorSpace){return this.r=e,this.g=t,this.b=n,et.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=et.workingColorSpace){if(e=zf(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=_a(a,r,e+1/3),this.g=_a(a,r,e),this.b=_a(a,r,e-1/3)}return et.colorSpaceToWorking(this,s),this}setStyle(e,t=vn){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vn){const n=Fh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ni(e.r),this.g=ni(e.g),this.b=ni(e.b),this}copyLinearToSRGB(e){return this.r=rs(e.r),this.g=rs(e.g),this.b=rs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vn){return et.workingToColorSpace($t.copy(this),e),Math.round(Ke($t.r*255,0,255))*65536+Math.round(Ke($t.g*255,0,255))*256+Math.round(Ke($t.b*255,0,255))}getHexString(e=vn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace($t.copy(this),t);const n=$t.r,s=$t.g,r=$t.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace($t.copy(this),t),e.r=$t.r,e.g=$t.g,e.b=$t.b,e}getStyle(e=vn){et.workingToColorSpace($t.copy(this),e);const t=$t.r,n=$t.g,s=$t.b;return e!==vn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(En),this.setHSL(En.h+e,En.s+t,En.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(En),e.getHSL(yi),En.s===0&&(En.h=yi.h),yi.s===0&&(yi.h=En.h);const n=la(En.h,yi.h,t),s=la(En.s,yi.s,t),r=la(En.l,yi.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $t=new Ze;Ze.NAMES=Fh;class jo{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ze(e),this.near=t,this.far=n}clone(){return new jo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class td extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new si,this.environmentIntensity=1,this.environmentRotation=new si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Tn=new B,Zn=new B,va=new B,$n=new B,Xi=new B,Wi=new B,tc=new B,xa=new B,Ma=new B,Sa=new B,ba=new St,ya=new St,Ea=new St;class di{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Tn.subVectors(e,t),s.cross(Tn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Tn.subVectors(s,t),Zn.subVectors(n,t),va.subVectors(e,t);const a=Tn.dot(Tn),o=Tn.dot(Zn),l=Tn.dot(va),c=Zn.dot(Zn),u=Zn.dot(va),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;const f=1/h,d=(c*l-o*u)*f,g=(a*u-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,$n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,$n.x),l.addScaledVector(a,$n.y),l.addScaledVector(o,$n.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return ba.setScalar(0),ya.setScalar(0),Ea.setScalar(0),ba.fromBufferAttribute(e,t),ya.fromBufferAttribute(e,n),Ea.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(ba,r.x),a.addScaledVector(ya,r.y),a.addScaledVector(Ea,r.z),a}static isFrontFacing(e,t,n,s){return Tn.subVectors(n,t),Zn.subVectors(e,t),Tn.cross(Zn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Tn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Tn.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return di.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return di.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return di.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return di.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return di.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Xi.subVectors(s,n),Wi.subVectors(r,n),xa.subVectors(e,n);const l=Xi.dot(xa),c=Wi.dot(xa);if(l<=0&&c<=0)return t.copy(n);Ma.subVectors(e,s);const u=Xi.dot(Ma),h=Wi.dot(Ma);if(u>=0&&h<=u)return t.copy(s);const f=l*h-u*c;if(f<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(n).addScaledVector(Xi,a);Sa.subVectors(e,r);const d=Xi.dot(Sa),g=Wi.dot(Sa);if(g>=0&&d<=g)return t.copy(r);const v=d*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Wi,o);const _=u*g-d*h;if(_<=0&&h-u>=0&&d-g>=0)return tc.subVectors(r,s),o=(h-u)/(h-u+(d-g)),t.copy(s).addScaledVector(tc,o);const p=1/(_+v+f);return a=v*p,o=f*p,t.copy(n).addScaledVector(Xi,a).addScaledVector(Wi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class gi{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(wn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(wn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=wn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,wn):wn.fromBufferAttribute(r,a),wn.applyMatrix4(e.matrixWorld),this.expandByPoint(wn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$s.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(e.matrixWorld),this.union($s)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,wn),wn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(vs),qs.subVectors(this.max,vs),Zi.subVectors(e.a,vs),$i.subVectors(e.b,vs),qi.subVectors(e.c,vs),!Ta(nd,Zi,$i,qi,qs)))return!1;li.subVectors($i,Zi),ci.subVectors(qi,$i),Ei.subVectors(Zi,qi);let t=[0,-li.z,li.y,0,-ci.z,ci.y,0,-Ei.z,Ei.y,li.z,0,-li.x,ci.z,0,-ci.x,Ei.z,0,-Ei.x,-li.y,li.x,0,-ci.y,ci.x,0,-Ei.y,Ei.x,0];return Ta(t,Zi,$i,qi,qs)?(Ys.crossVectors(li,ci),t=[Ys.x,Ys.y,Ys.z],Ta(t,Zi,$i,qi,qs)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,wn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(wn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const qn=[new B,new B,new B,new B,new B,new B,new B,new B],wn=new B,$s=new gi,Zi=new B,$i=new B,qi=new B,li=new B,ci=new B,Ei=new B,vs=new B,qs=new B,Ys=new B,Ti=new B,nd=[1,0,0,0,1,0,0,0,1];function Ta(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ti.fromArray(i,r);const o=s.x*Math.abs(Ti.x)+s.y*Math.abs(Ti.y)+s.z*Math.abs(Ti.z),l=e.dot(Ti),c=t.dot(Ti),u=n.dot(Ti);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const Dt=new B,Qs=new Be;let id=0;class Vn extends Fi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:id++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Lh,this.updateRanges=[],this.gpuType=dn,this.version=0,this._normalizationScale=e!==void 0?qr(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Qs.fromBufferAttribute(this,t),Qs.applyMatrix3(e),this.setXY(t,Qs.x,Qs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Dt.fromBufferAttribute(this,t),Dt.applyMatrix3(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Dt.fromBufferAttribute(this,t),Dt.applyMatrix4(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Dt.fromBufferAttribute(this,t),Dt.applyNormalMatrix(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Dt.fromBufferAttribute(this,t),Dt.transformDirection(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Dh(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ih(e,this.array)}}class el extends Vn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Oh extends Vn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class pt extends Vn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const sd=new gi,xs=new B,wa=new B;class Hs{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):sd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xs.subVectors(e,this.center);const t=xs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(xs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wa.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xs.copy(e.center).add(wa)),this.expandByPoint(xs.copy(e.center).sub(wa))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let rd=0;const _n=new ht,Aa=new gn,Yi=new B,un=new gi,Ms=new gi,In=new B,Ks=new B,Js=new B;class rn extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rd++}),this.uuid=Oi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Of(e)?Oh:el)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Oe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _n.makeRotationFromQuaternion(e),this.applyMatrix4(_n),this}rotateX(e){return _n.makeRotationX(e),this.applyMatrix4(_n),this}rotateY(e){return _n.makeRotationY(e),this.applyMatrix4(_n),this}rotateZ(e){return _n.makeRotationZ(e),this.applyMatrix4(_n),this}translate(e,t,n){return _n.makeTranslation(e,t,n),this.applyMatrix4(_n),this}scale(e,t,n){return _n.makeScale(e,t,n),this.applyMatrix4(_n),this}lookAt(e){return Aa.lookAt(e),Aa.updateMatrix(),this.applyMatrix4(Aa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yi).negate(),this.translate(Yi.x,Yi.y,Yi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];un.setFromBufferAttribute(r),this.morphTargetsRelative?(Ks.addVectors(this.boundingBox.min,un.min),Js.addVectors(this.boundingBox.max,un.max),this.boundingBox.expandByPoint(Ks),this.boundingBox.expandByPoint(Js)):(this.boundingBox.expandByPoint(un.min),this.boundingBox.expandByPoint(un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&rt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Hs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){const n=this.boundingSphere.center;if(un.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Ms.setFromBufferAttribute(o),this.morphTargetsRelative?(Ks.addVectors(un.min,Ms.min),Js.addVectors(un.max,Ms.max),un.expandByPoint(Ks),un.expandByPoint(Js)):(un.expandByPoint(Ms.min),un.expandByPoint(Ms.max))}un.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)In.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(In));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)In.fromBufferAttribute(o,c),l&&(Yi.fromBufferAttribute(e,c),In.add(Yi)),s=Math.max(s,n.distanceToSquared(In))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&rt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){rt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Vn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let D=0;D<n.count;D++)o[D]=new B,l[D]=new B;const u=new B,h=new B,f=new B,d=new Be,g=new Be,v=new Be,_=new B,p=new B;function M(D,C,P){c[D]=c[C]=c[P]=1,u.fromBufferAttribute(n,D),h.fromBufferAttribute(n,C),f.fromBufferAttribute(n,P),d.fromBufferAttribute(r,D),g.fromBufferAttribute(r,C),v.fromBufferAttribute(r,P),h.sub(u),f.sub(u),g.sub(d),v.sub(d);const N=1/(g.x*v.y-v.x*g.y);isFinite(N)&&(_.copy(h).multiplyScalar(v.y).addScaledVector(f,-g.y).multiplyScalar(N),p.copy(f).multiplyScalar(g.x).addScaledVector(h,-v.x).multiplyScalar(N),o[D].add(_),o[C].add(_),o[P].add(_),l[D].add(p),l[C].add(p),l[P].add(p))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let D=0,C=T.length;D<C;++D){const P=T[D],N=P.start,U=P.count;for(let F=N,V=Math.min(e.count,N+U);F<V;F+=3)M(e.getX(F+0),e.getX(F+1),e.getX(F+2))}const E=new B,R=new B,b=new B,m=new B;function y(D){b.fromBufferAttribute(s,D),m.copy(b);const C=o[D];E.copy(C),E.sub(b.multiplyScalar(b.dot(C))).normalize(),E.lengthSq()===0&&(Math.abs(m.x)<.9?E.set(1,0,0):E.set(0,1,0),E.crossVectors(m,E).normalize()),R.crossVectors(m,C);const N=R.dot(l[D])<0?-1:1;a.setXYZW(D,E.x,E.y,E.z,N)}for(let D=0,C=n.count;D<C;++D)c[D]&&y(D);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Vn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const s=new B,r=new B,a=new B,o=new B,l=new B,c=new B,u=new B,h=new B;if(e)for(let f=0,d=e.count;f<d;f+=3){const g=e.getX(f+0),v=e.getX(f+1),_=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,_),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,_),o.add(u),l.add(u),c.add(u),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(_,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)In.fromBufferAttribute(e,t),In.normalize(),e.setXYZ(t,In.x,In.y,In.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,h=o.normalized,f=new c.constructor(l.length*u);let d=0,g=0;for(let v=0,_=l.length;v<_;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*u;for(let p=0;p<u;p++)f[g++]=c[d++]}return new Vn(f,u,h)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new rn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let u=0,h=c.length;u<h;u++){const f=c[u],d=e(f,n);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,f=c.length;h<f;h++){const d=c[h];u.push(d.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],h=r[c];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ad{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Lh,this.updateRanges=[],this.version=0,this.uuid=Oi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=nc(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=nc(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function nc(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Oi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}const Jt=new B;class Cs{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?qr(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){kr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Vn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Cs(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){kr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Dh(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ih(e,this.data.array)}}const Ra=new B,od=new B,ld=new Oe;class ui{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Ra.subVectors(n,t).cross(od.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(Ra),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||ld.getNormalMatrix(e),s=this.coplanarPoint(Ra).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let cd=0;class Bs extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cd++}),this.uuid=Oi(),this.name="",this.type="Material",this.blending=Li,this.side=Di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=uh,this.blendDst=fh,this.blendEquation=ts,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=aa,this.stencilZFail=aa,this.stencilZPass=aa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ui().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Be().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Be().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Yn=new B,Ca=new B,js=new B,er=new B;class hd{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Yn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Yn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Yn.copy(this.origin).addScaledVector(this.direction,t),Yn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ca.copy(e).add(t).multiplyScalar(.5),js.copy(t).sub(e).normalize(),er.copy(this.origin).sub(Ca);const r=e.distanceTo(t)*.5,a=-this.direction.dot(js),o=er.dot(this.direction),l=-er.dot(js),c=er.lengthSq(),u=Math.abs(1-a*a);let h,f,d,g;if(u>0)if(h=a*l-o,f=a*o-l,g=r*u,h>=0)if(f>=-g)if(f<=g){const v=1/u;h*=v,f*=v,d=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;else f<=-g?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c):f<=g?(h=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ca).addScaledVector(js,f),d}intersectSphere(e,t){if(e.radius<0)return null;Yn.subVectors(e.center,this.origin);const n=Yn.dot(this.direction),s=Yn.dot(Yn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),u>=0?(r=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Yn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,h=e.x-a.x,f=e.y-a.y,d=e.z-a.z,g=t.x-a.x,v=t.y-a.y,_=t.z-a.z,p=n.x-a.x,M=n.y-a.y,T=n.z-a.z,E=Math.abs(l),R=Math.abs(c),b=Math.abs(u);let m,y,D,C,P,N,U,F,V,Z,O,J;if(E>=R&&E>=b?(D=l,N=h,V=g,J=p,l>=0?(m=c,y=u,C=f,P=d,U=v,F=_,Z=M,O=T):(m=u,y=c,C=d,P=f,U=_,F=v,Z=T,O=M)):R>=b?(D=c,N=f,V=v,J=M,c>=0?(m=u,y=l,C=d,P=h,U=_,F=g,Z=T,O=p):(m=l,y=u,C=h,P=d,U=g,F=_,Z=p,O=T)):(D=u,N=d,V=_,J=T,u>=0?(m=l,y=c,C=h,P=f,U=g,F=v,Z=p,O=M):(m=c,y=l,C=f,P=h,U=v,F=g,Z=M,O=p)),D===0)return null;const W=m/D,Q=y/D,ae=1/D,xe=C-W*N,ke=P-Q*N,q=U-W*V,le=F-Q*V,Me=Z-W*J,Ae=O-Q*J,pe=Me*le-Ae*q,Ue=xe*Ae-ke*Me,mt=q*ke-le*xe;if(s){if(pe<0||Ue<0||mt<0)return null}else if((pe<0||Ue<0||mt<0)&&(pe>0||Ue>0||mt>0))return null;const Le=pe+Ue+mt;if(Le===0)return null;const je=ae*(pe*N+Ue*V+mt*J);return(Le>0?je<0:je>0)?null:this.at(je/Le,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Co extends Bs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=Xo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ic=new ht,wi=new hd,tr=new Hs,sc=new B,nr=new B,ir=new B,sr=new B,rc=new B,ac=new B,oc=new B,rr=new Be,ar=new Be,or=new Be,La=new St,lr=new St,lc=new B,cr=new B;class pn extends gn{constructor(e=new rn,t=new Co){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){lr.setScalar(0);for(let c=0,u=a.length;c<u;c++){const h=l[c];h!==0&&(La.fromBufferAttribute(a[c],t),o?lr.addScaledVector(La,h):lr.addScaledVector(La.sub(n),h))}n.add(lr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),tr.copy(n.boundingSphere),tr.applyMatrix4(r),wi.copy(e.ray).recast(e.near),!(tr.containsPoint(wi.origin)===!1&&(wi.intersectSphere(tr,sc)===null||wi.origin.distanceToSquared(sc)>(e.far-e.near)**2))&&(ic.copy(r).invert(),wi.copy(e.ray).applyMatrix4(ic),!(n.boundingBox!==null&&wi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,wi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const _=f[g],p=a[_.materialIndex],M=Math.max(_.start,d.start),T=Math.min(o.count,Math.min(_.start+_.count,d.start+d.count));for(let E=M,R=T;E<R;E+=3){const b=o.getX(E),m=o.getX(E+1),y=o.getX(E+2);s=hr(this,p,e,n,c,u,h,b,m,y),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let _=g,p=v;_<p;_+=3){const M=o.getX(_),T=o.getX(_+1),E=o.getX(_+2);s=hr(this,a,e,n,c,u,h,M,T,E),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){const _=f[g],p=a[_.materialIndex],M=Math.max(_.start,d.start),T=Math.min(l.count,Math.min(_.start+_.count,d.start+d.count));for(let E=M,R=T;E<R;E+=3){const b=E,m=E+1,y=E+2;s=hr(this,p,e,n,c,u,h,b,m,y),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let _=g,p=v;_<p;_+=3){const M=_,T=_+1,E=_+2;s=hr(this,a,e,n,c,u,h,M,T,E),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}}}function ud(i,e,t,n,s,r,a,o){let l;if(e.side===sn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Di,o),l===null)return null;cr.copy(o),cr.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(cr);return c<t.near||c>t.far?null:{distance:c,point:cr.clone(),object:i}}function hr(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,nr),i.getVertexAttribute("position",l,ir),i.getVertexAttribute("position",c,sr);const u=ud(i,e,t,n,nr,ir,sr,lc);if(u){const h=new B;di.getBarycoord(lc,nr,ir,sr,h),s&&(i.getVertexAttribute("uv",o,rr),i.getVertexAttribute("uv",l,ar),i.getVertexAttribute("uv",c,or),u.uv=new Be().addScaledVector(rr,h.x).addScaledVector(ar,h.y).addScaledVector(or,h.z)),r&&(i.getVertexAttribute("uv1",o,rr),i.getVertexAttribute("uv1",l,ar),i.getVertexAttribute("uv1",c,or),u.uv1=new Be().addScaledVector(rr,h.x).addScaledVector(ar,h.y).addScaledVector(or,h.z)),a&&(i.getVertexAttribute("normal",o,rc),i.getVertexAttribute("normal",l,ac),i.getVertexAttribute("normal",c,oc),u.normal=new B().addScaledVector(rc,h.x).addScaledVector(ac,h.y).addScaledVector(oc,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new B,materialIndex:0};di.getNormal(nr,ir,sr,f.normal),u.face=f,u.barycoord=h}return u}class Hh extends qt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=At,u=At,h,f){super(null,a,o,l,c,u,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Lo extends Vn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Qi=new ht,cc=new ht,ur=[],hc=new gi,fd=new ht,Ss=new pn,bs=new Hs;class Po extends pn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Lo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,fd)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new gi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),hc.copy(e.boundingBox).applyMatrix4(Qi),this.boundingBox.union(hc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Hs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),bs.copy(e.boundingSphere).applyMatrix4(Qi),this.boundingSphere.union(bs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(Ss.geometry=this.geometry,Ss.material=this.material,Ss.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bs.copy(this.boundingSphere),bs.applyMatrix4(n),e.ray.intersectsSphere(bs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Qi),cc.multiplyMatrices(n,Qi),Ss.matrixWorld=cc,Ss.raycast(e,ur);for(let a=0,o=ur.length;a<o;a++){const l=ur[a];l.instanceId=r,l.object=this,t.push(l)}ur.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Lo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Hh(new Float32Array(s*this.count),s,this.count,qo,dn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ai=new Hs,dd=new Be(.5,.5),fr=new B;class Ns{constructor(e=new ui,t=new ui,n=new ui,s=new ui,r=new ui,a=new ui){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Cn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],h=r[5],f=r[6],d=r[7],g=r[8],v=r[9],_=r[10],p=r[11],M=r[12],T=r[13],E=r[14],R=r[15];if(s[0].setComponents(c-a,d-u,p-g,R-M).normalize(),s[1].setComponents(c+a,d+u,p+g,R+M).normalize(),s[2].setComponents(c+o,d+h,p+v,R+T).normalize(),s[3].setComponents(c-o,d-h,p-v,R-T).normalize(),n)s[4].setComponents(l,f,_,E).normalize(),s[5].setComponents(c-l,d-f,p-_,R-E).normalize();else if(s[4].setComponents(c-l,d-f,p-_,R-E).normalize(),t===Cn)s[5].setComponents(c+l,d+f,p+_,R+E).normalize();else if(t===Us)s[5].setComponents(l,f,_,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){Ai.center.set(0,0,0);const t=dd.distanceTo(e.center);return Ai.radius=.7071067811865476+t,Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(fr.x=s.normal.x>0?e.max.x:e.min.x,fr.y=s.normal.y>0?e.max.y:e.min.y,fr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(fr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const uc=new ht;class tl{constructor(){this.coordinateSystem=Cn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];uc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ns),n[s].setFromProjectionMatrix(uc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ns),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new tl().copy(this)}}class Bh extends qt{constructor(e=[],t=pi,n,s,r,a,o,l,c,u){super(e,t,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class pd extends qt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class hs extends qt{constructor(e,t,n=Gn,s,r,a,o=At,l=At,c,u=ii,h=1){if(u!==ii&&u!==Kn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:e,height:t,depth:h};super(f,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Jo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class kh extends hs{constructor(e,t=Gn,n=pi,s,r,a=At,o=At,l,c=ii){const u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class zh extends qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class mi extends rn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],u=[],h=[];let f=0,d=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(u,3)),this.setAttribute("uv",new pt(h,2));function g(v,_,p,M,T,E,R,b,m,y,D){const C=E/m,P=R/y,N=E/2,U=R/2,F=b/2,V=m+1,Z=y+1;let O=0,J=0;const W=new B;for(let Q=0;Q<Z;Q++){const ae=Q*P-U;for(let xe=0;xe<V;xe++){const ke=xe*C-N;W[v]=ke*M,W[_]=ae*T,W[p]=F,c.push(W.x,W.y,W.z),W[v]=0,W[_]=0,W[p]=b>0?1:-1,u.push(W.x,W.y,W.z),h.push(xe/m),h.push(1-Q/y),O+=1}}for(let Q=0;Q<y;Q++)for(let ae=0;ae<m;ae++){const xe=f+ae+V*Q,ke=f+ae+V*(Q+1),q=f+(ae+1)+V*(Q+1),le=f+(ae+1)+V*Q;l.push(xe,ke,le),l.push(ke,q,le),J+=6}o.addGroup(d,J,D),d+=J,f+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new mi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Fn extends rn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],f=[],d=[];let g=0;const v=[],_=n/2;let p=0;M(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(u),this.setAttribute("position",new pt(h,3)),this.setAttribute("normal",new pt(f,3)),this.setAttribute("uv",new pt(d,2));function M(){const E=new B,R=new B;let b=0;const m=(t-e)/n;for(let y=0;y<=r;y++){const D=[],C=y/r,P=C*(t-e)+e;for(let N=0;N<=s;N++){const U=N/s,F=U*l+o,V=Math.sin(F),Z=Math.cos(F);R.x=P*V,R.y=-C*n+_,R.z=P*Z,h.push(R.x,R.y,R.z),E.set(V,m,Z).normalize(),f.push(E.x,E.y,E.z),d.push(U,1-C),D.push(g++)}v.push(D)}for(let y=0;y<s;y++)for(let D=0;D<r;D++){const C=v[D][y],P=v[D+1][y],N=v[D+1][y+1],U=v[D][y+1];(e>0||D!==0)&&(u.push(C,P,U),b+=3),(t>0||D!==r-1)&&(u.push(P,N,U),b+=3)}c.addGroup(p,b,0),p+=b}function T(E){const R=g,b=new Be,m=new B;let y=0;const D=E===!0?e:t,C=E===!0?1:-1;for(let N=1;N<=s;N++)h.push(0,_*C,0),f.push(0,C,0),d.push(.5,.5),g++;const P=g;for(let N=0;N<=s;N++){const F=N/s*l+o,V=Math.cos(F),Z=Math.sin(F);m.x=D*Z,m.y=_*C,m.z=D*V,h.push(m.x,m.y,m.z),f.push(0,C,0),b.x=V*.5+.5,b.y=Z*.5*C+.5,d.push(b.x,b.y),g++}for(let N=0;N<s;N++){const U=R+N,F=P+N;E===!0?u.push(F,F+1,U):u.push(F+1,F,U),y+=3}c.addGroup(p,y,E===!0?1:2),p+=y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class nl extends rn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),u(),this.setAttribute("position",new pt(r,3)),this.setAttribute("normal",new pt(r.slice(),3)),this.setAttribute("uv",new pt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const T=new B,E=new B,R=new B;for(let b=0;b<t.length;b+=3)d(t[b+0],T),d(t[b+1],E),d(t[b+2],R),l(T,E,R,M)}function l(M,T,E,R){const b=R+1,m=[];for(let y=0;y<=b;y++){m[y]=[];const D=M.clone().lerp(E,y/b),C=T.clone().lerp(E,y/b),P=b-y;for(let N=0;N<=P;N++)N===0&&y===b?m[y][N]=D:m[y][N]=D.clone().lerp(C,N/P)}for(let y=0;y<b;y++)for(let D=0;D<2*(b-y)-1;D++){const C=Math.floor(D/2);D%2===0?(f(m[y][C+1]),f(m[y+1][C]),f(m[y][C])):(f(m[y][C+1]),f(m[y+1][C+1]),f(m[y+1][C]))}}function c(M){const T=new B;for(let E=0;E<r.length;E+=3)T.x=r[E+0],T.y=r[E+1],T.z=r[E+2],T.normalize().multiplyScalar(M),r[E+0]=T.x,r[E+1]=T.y,r[E+2]=T.z}function u(){const M=new B;for(let T=0;T<r.length;T+=3){M.x=r[T+0],M.y=r[T+1],M.z=r[T+2];const E=_(M)/2/Math.PI+.5,R=p(M)/Math.PI+.5;a.push(E,1-R)}g(),h()}function h(){for(let M=0;M<a.length;M+=6){const T=a[M+0],E=a[M+2],R=a[M+4],b=Math.max(T,E,R),m=Math.min(T,E,R);b>.9&&m<.1&&(T<.2&&(a[M+0]+=1),E<.2&&(a[M+2]+=1),R<.2&&(a[M+4]+=1))}}function f(M){r.push(M.x,M.y,M.z)}function d(M,T){const E=M*3;T.x=e[E+0],T.y=e[E+1],T.z=e[E+2]}function g(){const M=new B,T=new B,E=new B,R=new B,b=new Be,m=new Be,y=new Be;for(let D=0,C=0;D<r.length;D+=9,C+=6){M.set(r[D+0],r[D+1],r[D+2]),T.set(r[D+3],r[D+4],r[D+5]),E.set(r[D+6],r[D+7],r[D+8]),b.set(a[C+0],a[C+1]),m.set(a[C+2],a[C+3]),y.set(a[C+4],a[C+5]),R.copy(M).add(T).add(E).divideScalar(3);const P=_(R);v(b,C+0,M,P),v(m,C+2,T,P),v(y,C+4,E,P)}}function v(M,T,E,R){R<0&&M.x===1&&(a[T]=M.x-1),E.x===0&&E.z===0&&(a[T]=R/2/Math.PI+.5)}function _(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nl(e.vertices,e.indices,e.radius,e.detail)}}class il extends nl{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new il(e.radius,e.detail)}}class us extends rn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,h=e/o,f=t/l,d=[],g=[],v=[],_=[];for(let p=0;p<u;p++){const M=p*f-a;for(let T=0;T<c;T++){const E=T*h-r;g.push(E,-M,0),v.push(0,0,1),_.push(T/o),_.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<o;M++){const T=M+c*p,E=M+c*(p+1),R=M+1+c*(p+1),b=M+1+c*p;d.push(T,E,b),d.push(E,R,b)}this.setIndex(d),this.setAttribute("position",new pt(g,3)),this.setAttribute("normal",new pt(v,3)),this.setAttribute("uv",new pt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new us(e.width,e.height,e.widthSegments,e.heightSegments)}}class sl extends rn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],u=[];let h=e;const f=(t-e)/s,d=new B,g=new Be;for(let v=0;v<=s;v++){for(let _=0;_<=n;_++){const p=r+_/n*a;d.x=h*Math.cos(p),d.y=h*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,u.push(g.x,g.y)}h+=f}for(let v=0;v<s;v++){const _=v*(n+1);for(let p=0;p<n;p++){const M=p+_,T=M,E=M+n+1,R=M+n+2,b=M+1;o.push(T,E,b),o.push(E,R,b)}}this.setIndex(o),this.setAttribute("position",new pt(l,3)),this.setAttribute("normal",new pt(c,3)),this.setAttribute("uv",new pt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sl(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class rl extends rn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const u=[],h=new B,f=new B,d=[],g=[],v=[],_=[];for(let p=0;p<=n;p++){const M=[],T=p/n,E=a+T*o,R=e*Math.cos(E),b=Math.sqrt(e*e-R*R);let m=0;p===0&&a===0?m=.5/t:p===n&&l===Math.PI&&(m=-.5/t);for(let y=0;y<=t;y++){const D=y/t,C=s+D*r;h.x=-b*Math.cos(C),h.y=R,h.z=b*Math.sin(C),g.push(h.x,h.y,h.z),f.copy(h).normalize(),v.push(f.x,f.y,f.z),_.push(D+m,1-T),M.push(c++)}u.push(M)}for(let p=0;p<n;p++)for(let M=0;M<t;M++){const T=u[p][M+1],E=u[p][M],R=u[p+1][M],b=u[p+1][M+1];(p!==0||a>0)&&d.push(T,E,b),(p!==n-1||l<Math.PI)&&d.push(E,R,b)}this.setIndex(d),this.setAttribute("position",new pt(g,3)),this.setAttribute("normal",new pt(v,3)),this.setAttribute("uv",new pt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rl(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function fs(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(fc(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(fc(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function jt(i){const e={};for(let t=0;t<i.length;t++){const n=fs(i[t]);for(const s in n)e[s]=n[s]}return e}function fc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function md(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Vh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}const gd={clone:fs,merge:jt};var _d=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ln extends Bs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_d,this.fragmentShader=vd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fs(e.uniforms),this.uniformsGroups=md(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[n].value=new Be().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new St().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Oe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class xd extends Ln{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Gh extends Bs{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=wo,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=Xo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Md extends Bs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Sd extends Bs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Xh extends gn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class bd extends Xh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Pa=new ht,dc=new B,pc=new B;class yd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.mapType=fn,this.map=null,this.mapPass=null,this.matrix=new ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ns,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;dc.setFromMatrixPosition(e.matrixWorld),t.position.copy(dc),pc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(pc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Pa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Pa,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Us||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Pa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const dr=new B,pr=new Hi,Un=new B;class Wh extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ht,this.projectionMatrix=new ht,this.projectionMatrixInverse=new ht,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(dr,pr,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dr,pr,Un.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(dr,pr,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dr,pr,Un.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const hi=new B,mc=new Be,gc=new Be;class An extends Wh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ao*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(oa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ao*2*Math.atan(Math.tan(oa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,mc,gc),t.subVectors(gc,mc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(oa*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Zh extends Wh{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Ed extends yd{constructor(){super(new Zh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Td extends Xh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.target=new gn,this.shadow=new Ed}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Ki=-90,Ji=1;class al extends gn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new An(Ki,Ji,e,t);s.layers=this.layers,this.add(s);const r=new An(Ki,Ji,e,t);r.layers=this.layers,this.add(r);const a=new An(Ki,Ji,e,t);a.layers=this.layers,this.add(a);const o=new An(Ki,Ji,e,t);o.layers=this.layers,this.add(o);const l=new An(Ki,Ji,e,t);l.layers=this.layers,this.add(l);const c=new An(Ki,Ji,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Us)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let _=!1;e.isWebGLRenderer===!0?_=e.state.buffers.depth.getReversed():_=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,f,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class wd extends An{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function _c(i,e,t,n){const s=Ad(n);switch(t){case Th:return i*e;case qo:return i*e/s.components*s.byteLength;case Yo:return i*e/s.components*s.byteLength;case Ui:return i*e*2/s.components*s.byteLength;case Qo:return i*e*2/s.components*s.byteLength;case wh:return i*e*3/s.components*s.byteLength;case Bn:return i*e*4/s.components*s.byteLength;case Ko:return i*e*4/s.components*s.byteLength;case Rr:case Cr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Lr:case Pr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qa:case Ja:return Math.max(i,16)*Math.max(e,8)/4;case Ya:case Ka:return Math.max(i,8)*Math.max(e,8)/2;case ja:case eo:case no:case io:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case to:case Fr:case so:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ro:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ao:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case oo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case lo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case co:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ho:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case uo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case fo:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case po:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case mo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case go:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case _o:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case vo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case xo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Mo:case So:case bo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case yo:case Eo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Or:case To:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ad(i){switch(i){case fn:case Sh:return{byteLength:1,components:1};case Is:case bh:case Xn:return{byteLength:2,components:1};case Zo:case $o:return{byteLength:2,components:4};case Gn:case Wo:case dn:return{byteLength:4,components:1};case yh:case Eh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Go}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Go);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function $h(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Rd(i){const e=new WeakMap;function t(l,c){const u=l.array,h=l.usage,f=u.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,u,h),l.onUploadCallback();let g;if(u instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)g=i.HALF_FLOAT;else if(u instanceof Uint16Array)g=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)g=i.SHORT;else if(u instanceof Uint32Array)g=i.UNSIGNED_INT;else if(u instanceof Int32Array)g=i.INT;else if(u instanceof Int8Array)g=i.BYTE;else if(u instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:d,type:g,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:f}}function n(l,c,u){const h=c.array,f=c.updateRanges;if(i.bindBuffer(u,l),f.length===0)i.bufferSubData(u,0,h);else{f.sort(s);let d=0;for(let g=1;g<f.length;g++){const v=f[d],_=f[g];_.start<=v.start+v.count+1?v.count=Math.max(v.count,_.start+_.count-v.start):(++d,f[d]=_)}f.length=d+1;for(let g=0,v=f.length;g<v;g++){const _=f[g];i.bufferSubData(u,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const h=e.get(l);(!h||h.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const u=e.get(l);if(u===void 0)e.set(l,t(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:a,update:o}}var Cd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ld=`#ifdef USE_ALPHAHASH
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
#endif`,Pd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Id=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ud=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nd=`#ifdef USE_AOMAP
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
#endif`,Fd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Od=`#ifdef USE_BATCHING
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
#endif`,Hd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Vd=`#ifdef USE_IRIDESCENCE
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
#endif`,Gd=`#ifdef USE_BUMPMAP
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
#endif`,Xd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Wd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$d=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Yd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Kd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Jd=`#define PI 3.141592653589793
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
} // validated`,jd=`vec3 transformedNormal = objectNormal;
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
#endif`,ep=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,np=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",rp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ap=`#ifdef USE_ENVMAP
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
#endif`,op=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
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
#endif`,up=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,dp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,pp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,mp=`#ifdef USE_GRADIENTMAP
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
}`,gp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_p=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Mp=`#ifdef USE_ANISOTROPY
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
#endif`,Sp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tp=`PhysicalMaterial material;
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
#endif`,wp=`uniform sampler2D dfgLUT;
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
}`,Ap=`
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
#endif`,Rp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Cp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Lp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Pp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Dp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ip=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Up=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Np=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Hp=`#if defined( USE_POINTS_UV )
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
#endif`,Bp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Vp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Gp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xp=`#ifdef USE_MORPHTARGETS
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
#endif`,Wp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,$p=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,qp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Kp=`#ifdef USE_NORMALMAP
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
#endif`,Jp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,jp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,e0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,t0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,n0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,i0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,s0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,r0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,a0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,o0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,l0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,c0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,h0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,u0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,f0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,d0=`float getShadowMask() {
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
}`,p0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,m0=`#ifdef USE_SKINNING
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
#endif`,g0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_0=`#ifdef USE_SKINNING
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
#endif`,v0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,x0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,M0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,S0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,b0=`#ifdef USE_TRANSMISSION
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
#endif`,y0=`#ifdef USE_TRANSMISSION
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
#endif`,E0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,T0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,w0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,A0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const R0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,C0=`uniform sampler2D t2D;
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
}`,L0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,P0=`uniform float backgroundBlurriness;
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
}`,D0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,I0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,U0=`#include <common>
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
}`,N0=`#if DEPTH_PACKING == 3200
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
}`,F0=`#define DISTANCE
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
}`,O0=`#define DISTANCE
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
}`,H0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,B0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,k0=`uniform float scale;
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
}`,z0=`uniform vec3 diffuse;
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
}`,V0=`#include <common>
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
}`,G0=`uniform vec3 diffuse;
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
}`,X0=`#define LAMBERT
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
}`,W0=`#define LAMBERT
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
}`,Z0=`#define MATCAP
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
}`,$0=`#define MATCAP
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
}`,q0=`#define NORMAL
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
}`,Y0=`#define NORMAL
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
}`,Q0=`#define PHONG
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
}`,K0=`#define PHONG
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
}`,J0=`#define STANDARD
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
}`,j0=`#define STANDARD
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
}`,em=`#define TOON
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
}`,tm=`#define TOON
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
}`,nm=`uniform float size;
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
}`,im=`uniform vec3 diffuse;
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
}`,sm=`#include <common>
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
}`,rm=`uniform vec3 color;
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
}`,am=`uniform float rotation;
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
}`,om=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:Cd,alphahash_pars_fragment:Ld,alphamap_fragment:Pd,alphamap_pars_fragment:Dd,alphatest_fragment:Id,alphatest_pars_fragment:Ud,aomap_fragment:Nd,aomap_pars_fragment:Fd,batching_pars_vertex:Od,batching_vertex:Hd,begin_vertex:Bd,beginnormal_vertex:kd,bsdfs:zd,iridescence_fragment:Vd,bumpmap_pars_fragment:Gd,clipping_planes_fragment:Xd,clipping_planes_pars_fragment:Wd,clipping_planes_pars_vertex:Zd,clipping_planes_vertex:$d,color_fragment:qd,color_pars_fragment:Yd,color_pars_vertex:Qd,color_vertex:Kd,common:Jd,defaultnormal_vertex:jd,displacementmap_pars_vertex:ep,displacementmap_vertex:tp,emissivemap_fragment:np,emissivemap_pars_fragment:ip,colorspace_fragment:sp,colorspace_pars_fragment:rp,envmap_fragment:ap,envmap_common_pars_fragment:op,envmap_pars_fragment:lp,envmap_pars_vertex:cp,envmap_physical_pars_fragment:Mp,envmap_vertex:hp,fog_vertex:up,fog_pars_vertex:fp,fog_fragment:dp,fog_pars_fragment:pp,gradientmap_pars_fragment:mp,lightmap_pars_fragment:gp,lights_lambert_fragment:_p,lights_lambert_pars_fragment:vp,lights_pars_begin:xp,lights_toon_fragment:Sp,lights_toon_pars_fragment:bp,lights_phong_fragment:yp,lights_phong_pars_fragment:Ep,lights_physical_fragment:Tp,lights_physical_pars_fragment:wp,lights_fragment_begin:Ap,lights_fragment_maps:Rp,lights_fragment_end:Cp,lightprobes_pars_fragment:Lp,logdepthbuf_fragment:Pp,logdepthbuf_pars_fragment:Dp,logdepthbuf_pars_vertex:Ip,logdepthbuf_vertex:Up,map_fragment:Np,map_pars_fragment:Fp,map_particle_fragment:Op,map_particle_pars_fragment:Hp,metalnessmap_fragment:Bp,metalnessmap_pars_fragment:kp,morphinstance_vertex:zp,morphcolor_vertex:Vp,morphnormal_vertex:Gp,morphtarget_pars_vertex:Xp,morphtarget_vertex:Wp,normal_fragment_begin:Zp,normal_fragment_maps:$p,normal_pars_fragment:qp,normal_pars_vertex:Yp,normal_vertex:Qp,normalmap_pars_fragment:Kp,clearcoat_normal_fragment_begin:Jp,clearcoat_normal_fragment_maps:jp,clearcoat_pars_fragment:e0,iridescence_pars_fragment:t0,opaque_fragment:n0,packing:i0,premultiplied_alpha_fragment:s0,project_vertex:r0,dithering_fragment:a0,dithering_pars_fragment:o0,roughnessmap_fragment:l0,roughnessmap_pars_fragment:c0,shadowmap_pars_fragment:h0,shadowmap_pars_vertex:u0,shadowmap_vertex:f0,shadowmask_pars_fragment:d0,skinbase_vertex:p0,skinning_pars_vertex:m0,skinning_vertex:g0,skinnormal_vertex:_0,specularmap_fragment:v0,specularmap_pars_fragment:x0,tonemapping_fragment:M0,tonemapping_pars_fragment:S0,transmission_fragment:b0,transmission_pars_fragment:y0,uv_pars_fragment:E0,uv_pars_vertex:T0,uv_vertex:w0,worldpos_vertex:A0,background_vert:R0,background_frag:C0,backgroundCube_vert:L0,backgroundCube_frag:P0,cube_vert:D0,cube_frag:I0,depth_vert:U0,depth_frag:N0,distance_vert:F0,distance_frag:O0,equirect_vert:H0,equirect_frag:B0,linedashed_vert:k0,linedashed_frag:z0,meshbasic_vert:V0,meshbasic_frag:G0,meshlambert_vert:X0,meshlambert_frag:W0,meshmatcap_vert:Z0,meshmatcap_frag:$0,meshnormal_vert:q0,meshnormal_frag:Y0,meshphong_vert:Q0,meshphong_frag:K0,meshphysical_vert:J0,meshphysical_frag:j0,meshtoon_vert:em,meshtoon_frag:tm,points_vert:nm,points_frag:im,shadow_vert:sm,shadow_frag:rm,sprite_vert:am,sprite_frag:om};class ol extends zn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Bh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new mi(5,5,5),r=new Ln({name:"CubemapFromEquirect",uniforms:fs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:is});r.uniforms.tEquirect.value=t;const a=new pn(s,r),o=t.minFilter;return t.minFilter===ls&&(t.minFilter=zt),new al(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class qh{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new al(1,10,null),this._boxMesh=new pn(new mi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===pi||e.mapping===Ii?(this._cubemapMaterial===null&&(this._cubemapMaterial=xc(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=vc(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xc(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vc(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function zr(i,e,t){return new ol(i,{minFilter:ls,generateMipmaps:e,type:Xn,colorSpace:en,depthBuffer:t})}function ds(i,e,t){return new Ln({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:sn,blending:is,depthTest:!1,depthWrite:!1})}function vc(i){return ds(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function xc(i){return ds(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const lm=256,Mc=256,cm=512;class hm{constructor(e){this._cubeMapGenerator=new qh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Ro(6/r),16),lm),o=Math.min(2*a,Mc),l=2/o,c=2/a,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=zr(a,!1,!1),n.texture.minFilter=zt);const h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=um());const f=this._blurMaterial.uniforms;return f.envMap.value=h.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(h.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===pi||e.mapping===Ii?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Ro(s),Mc),cm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=zr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function um(){return ds("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const _e={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},On={basic:{uniforms:jt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:jt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:jt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:jt([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:jt([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:jt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:jt([_e.points,_e.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:jt([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:jt([_e.common,_e.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:jt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:jt([_e.sprite,_e.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:jt([_e.common,_e.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:jt([_e.lights,_e.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};On.physical={uniforms:jt([On.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const mr={r:0,b:0,g:0},fm=new ht,Yh=new Oe;Yh.set(-1,0,0,0,1,0,0,0,1);function dm(i,e,t,n,s,r){const a=new Ze(0);let o=s===!0?0:1,l,c,u=null,h=0,f=null,d=new WeakMap,g=null;function v(R){let b=R.isScene===!0?R.background:null;if(b&&b.isTexture){const m=b.mapping;(m===pi||m===Ii||m===wr||m===Ar)&&R.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=_(R):b=e.get(b)}return b}function _(R){const b=R.background;let m=d.get(R);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},d.set(R,m));const y=R.backgroundBlurriness;if(m.texture!==b||m.version!==b.pmremVersion||m.blurriness!==y){const D=b.image;if(!(D&&(b.isCubeTexture===!0?D.length===6&&D.includes(void 0)===!1:D.height>0)))return null;g===null&&(g=new hm(i)),m.renderTarget=g.fromTexture(b,y,m.renderTarget),m.texture!==b&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),b.addEventListener("dispose",m.onTextureDispose),m.texture=b),m.version=b.pmremVersion,m.blurriness=y}return m.renderTarget.texture}function p(R){let b=!1;const m=v(R);m===null?T(a,o):m&&m.isColor&&(T(m,1),b=!0);const y=i.xr.getEnvironmentBlendMode();y==="additive"?t.buffers.color.setClear(0,0,0,1,r):y==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(R,b){const m=v(b);m&&m.isCubeTexture?(c===void 0&&(c=new pn(new mi(1,1,1),new Ln({name:"BackgroundCubeMaterial",uniforms:fs(On.backgroundCube.uniforms),vertexShader:On.backgroundCube.vertexShader,fragmentShader:On.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,D,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(fm.makeRotationFromEuler(b.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Yh),c.material.toneMapped=et.getTransfer(m.colorSpace)!==ct,(u!==m||h!==m.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=m,h=m.version,f=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new pn(new us(2,2),new Ln({name:"BackgroundMaterial",uniforms:fs(On.background.uniforms),vertexShader:On.background.vertexShader,fragmentShader:On.background.fragmentShader,side:Di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=et.getTransfer(m.colorSpace)!==ct,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(u!==m||h!==m.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=m,h=m.version,f=i.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null))}function T(R,b){R.getRGB(mr,Vh(i)),t.buffers.color.setClear(mr.r,mr.g,mr.b,b,r)}function E(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(R,b=1){a.set(R),o=b,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(R){o=R,T(a,o)},render:p,addToRenderList:M,dispose:E}}function pm(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,a=!1;function o(P,N,U,F,V){let Z=!1;const O=h(P,F,U,N);r!==O&&(r=O,c(r.object)),Z=d(P,F,U,V),Z&&g(P,F,U,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,E(P,N,U,F),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function h(P,N,U,F){const V=F.wireframe===!0;let Z=n[N.id];Z===void 0&&(Z={},n[N.id]=Z);const O=P.isInstancedMesh===!0?P.id:0;let J=Z[O];J===void 0&&(J={},Z[O]=J);let W=J[U.id];W===void 0&&(W={},J[U.id]=W);let Q=W[V];return Q===void 0&&(Q=f(l()),W[V]=Q),Q}function f(P){const N=[],U=[],F=[];for(let V=0;V<t;V++)N[V]=0,U[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:U,attributeDivisors:F,object:P,attributes:{},index:null}}function d(P,N,U,F){const V=r.attributes,Z=N.attributes;let O=0;const J=U.getAttributes();for(const W in J)if(J[W].location>=0){const ae=V[W];let xe=Z[W];if(xe===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(xe=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(xe=P.instanceColor)),ae===void 0||ae.attribute!==xe||xe&&ae.data!==xe.data)return!0;O++}return r.attributesNum!==O||r.index!==F}function g(P,N,U,F){const V={},Z=N.attributes;let O=0;const J=U.getAttributes();for(const W in J)if(J[W].location>=0){let ae=Z[W];ae===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(ae=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(ae=P.instanceColor));const xe={};xe.attribute=ae,ae&&ae.data&&(xe.data=ae.data),V[W]=xe,O++}r.attributes=V,r.attributesNum=O,r.index=F}function v(){const P=r.newAttributes;for(let N=0,U=P.length;N<U;N++)P[N]=0}function _(P){p(P,0)}function p(P,N){const U=r.newAttributes,F=r.enabledAttributes,V=r.attributeDivisors;U[P]=1,F[P]===0&&(i.enableVertexAttribArray(P),F[P]=1),V[P]!==N&&(i.vertexAttribDivisor(P,N),V[P]=N)}function M(){const P=r.newAttributes,N=r.enabledAttributes;for(let U=0,F=N.length;U<F;U++)N[U]!==P[U]&&(i.disableVertexAttribArray(U),N[U]=0)}function T(P,N,U,F,V,Z,O){O===!0?i.vertexAttribIPointer(P,N,U,V,Z):i.vertexAttribPointer(P,N,U,F,V,Z)}function E(P,N,U,F){v();const V=F.attributes,Z=U.getAttributes(),O=N.defaultAttributeValues;for(const J in Z){const W=Z[J];if(W.location>=0){let Q=V[J];if(Q===void 0&&(J==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),J==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor)),Q!==void 0){const ae=Q.normalized,xe=Q.itemSize,ke=e.get(Q);if(ke===void 0)continue;const q=ke.buffer,le=ke.type,Me=ke.bytesPerElement,Ae=le===i.INT||le===i.UNSIGNED_INT||Q.gpuType===Wo;if(Q.isInterleavedBufferAttribute){const pe=Q.data,Ue=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,mt=Q.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let Le=0;Le<W.locationSize;Le++)p(W.location+Le,pe.meshPerAttribute);P.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let Le=0;Le<W.locationSize;Le++)_(W.location+Le);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Le=0;Le<W.locationSize;Le++)T(W.location+Le,xe/W.locationSize,le,ae,Ue*Me,(mt+xe/W.locationSize*Le)*Me,Ae)}else{if(Q.isInstancedBufferAttribute){for(let pe=0;pe<W.locationSize;pe++)p(W.location+pe,Q.meshPerAttribute);P.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let pe=0;pe<W.locationSize;pe++)_(W.location+pe);i.bindBuffer(i.ARRAY_BUFFER,q);for(let pe=0;pe<W.locationSize;pe++)T(W.location+pe,xe/W.locationSize,le,ae,xe*Me,xe/W.locationSize*pe*Me,Ae)}}else if(O!==void 0){const ae=O[J];if(ae!==void 0)switch(ae.length){case 2:i.vertexAttrib2fv(W.location,ae);break;case 3:i.vertexAttrib3fv(W.location,ae);break;case 4:i.vertexAttrib4fv(W.location,ae);break;default:i.vertexAttrib1fv(W.location,ae)}}}}M()}function R(){D();for(const P in n){const N=n[P];for(const U in N){const F=N[U];for(const V in F){const Z=F[V];for(const O in Z)u(Z[O].object),delete Z[O];delete F[V]}}delete n[P]}}function b(P){if(n[P.id]===void 0)return;const N=n[P.id];for(const U in N){const F=N[U];for(const V in F){const Z=F[V];for(const O in Z)u(Z[O].object),delete Z[O];delete F[V]}}delete n[P.id]}function m(P){for(const N in n){const U=n[N];for(const F in U){const V=U[F];if(V[P.id]===void 0)continue;const Z=V[P.id];for(const O in Z)u(Z[O].object),delete Z[O];delete V[P.id]}}}function y(P){for(const N in n){const U=n[N],F=P.isInstancedMesh===!0?P.id:0,V=U[F];if(V!==void 0){for(const Z in V){const O=V[Z];for(const J in O)u(O[J].object),delete O[J];delete V[Z]}delete U[F],Object.keys(U).length===0&&delete n[N]}}}function D(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:C,dispose:R,releaseStatesOfGeometry:b,releaseStatesOfObject:y,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:_,disableUnusedAttributes:M}}function mm(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),t.update(c,n,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let f=0;for(let d=0;d<u;d++)f+=c[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function gm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const m=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==Bn&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){const y=m===Xn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==fn&&m!==dn&&!y&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(He("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:_,maxAttributes:p,maxVertexUniforms:M,maxVaryings:T,maxFragmentUniforms:E,maxSamples:R,samples:b}}function _m(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new ui,o=new Oe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){const d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,d){const g=h.clippingPlanes,v=h.clipIntersection,_=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!_)r?u(null):c();else{const M=r?0:n,T=M*4;let E=p.clippingState||null;l.value=E,E=u(g,f,T,d);for(let R=0;R!==T;++R)E[R]=t[R];p.clippingState=E,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,f,d,g){const v=h!==null?h.length:0;let _=null;if(v!==0){if(_=l.value,g!==!0||_===null){const p=d+v*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(_===null||_.length<p)&&(_=new Float32Array(p));for(let T=0,E=d;T!==v;++T,E+=4)a.copy(h[T]).applyMatrix4(M,o),a.normal.toArray(_,E),_[E+3]=a.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,_}}const Sc=256,vm=3,xm=20,Qh=256,Kh=16,Mm=3,Sm=new B,bm=new Ze;class Vr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new qh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Sm}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const h=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(bm));const _=new al(n,s,u);return _.position.copy(o),_.update(l,e),l.autoClear=h,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=g,e.background=v,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Sc,Ro(e))}_fromTexture(e,t){e.mapping===pi||e.mapping===Ii?this._setSize(e.image.length===0?Sc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=zr(e,!1,!1),n=Math.log2(e)-vm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=zr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=ym(),this._integrationMaterial=Em());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Kh);for(let a=0;a<=n;a++){const o=Vr.lodToRoughness(a,n);if(a>n-Mm)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Qh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Tm());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function ym(){return ds("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Qh}u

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
	`)}function Em(){return ds("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Kh}},`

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
	`)}function Tm(){return ds("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${xm}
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
	`)}function wm(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){const d=f.mapping;if(d===wr||d===Ar)if(e.has(f)){const g=e.get(f).texture;return o(g,f.mapping)}else{const g=f.image;if(g&&g.height>0){const v=new ol(g.height);return v.fromEquirectangularTexture(i,f),e.set(f,v),f.addEventListener("dispose",c),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,g=d===wr||d===Ar,v=d===pi||d===Ii;if(g||v){let _=t.get(f);const p=_!==void 0?_.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return n===null&&(n=new Vr(i)),_=g?n.fromEquirectangular(f,_):n.fromCubemap(f,_),_.texture.pmremVersion=f.pmremVersion,t.set(f,_),_.texture;if(_!==void 0)return _.texture;{const M=f.image;return g&&M&&M.height>0||v&&M&&l(M)?(n===null&&(n=new Vr(i)),_=g?n.fromEquirectangular(f):n.fromCubemap(f),_.texture.pmremVersion=f.pmremVersion,t.set(f,_),f.addEventListener("dispose",u),_.texture):null}}}return f}function o(f,d){return d===wr?f.mapping=pi:d===Ar&&(f.mapping=Ii),f}function l(f){let d=0;const g=6;for(let v=0;v<g;v++)f[v]!==void 0&&d++;return d===g}function c(f){const d=f.target;d.removeEventListener("dispose",c);const g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function u(f){const d=f.target;d.removeEventListener("dispose",u);const g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function Am(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&jn("WebGLRenderer: "+n+" extension not supported."),s}}}function Rm(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const _ in g.attributes)e.remove(g.attributes[_]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const v=r.get(g);v&&(e.remove(v),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function u(g){const v=g.attributes;for(const _ in v)e.update(v[_],i.ARRAY_BUFFER)}function h(g){const v=g.index,_=g.attributes.position;let p=0;if(_===void 0)return;const M=v!==null?v.count:_.count-1,T=_.count>=65535?Oh:el,E=new T(Math.ceil(M/3)*6,1),R=E.array;if(v!==null){const m=v.array;p=v.version;for(let y=0,D=0;y<M;y+=3){const C=m[y+0],P=m[y+1],N=m[y+2];R[D++]=C,R[D++]=P,R[D++]=P,R[D++]=N,R[D++]=N,R[D++]=C}}else{p=_.version;for(let m=0,y=0;m<M;m+=3){const D=m+0,C=m+1,P=m+2;R[y++]=D,R[y++]=C,R[y++]=C,R[y++]=P,R[y++]=P,R[y++]=D}}E.version=p;const b=r.get(g);b&&e.remove(b),r.set(g,E)}function f(g){const v=r.get(g);if(v){const _=g.index;_!==null&&v.version<_.version&&h(g)}else h(g);return r.get(g)}function d(){for(const g in s){const v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:u,getWireframeAttribute:f,dispose:d}}function Cm(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,f){i.drawElements(n,f,r,h*a),t.update(f,n,1)}function c(h,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,h*a,d),t.update(f,n,d))}function u(h,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,d);let v=0;for(let _=0;_<d;_++)v+=f[_];t.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Lm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:rt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Pm(i,e,t){const n=new WeakMap,s=new St;function r(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let f=n.get(o);if(f===void 0||f.count!==h){let C=function(){y.dispose(),n.delete(o),o.removeEventListener("dispose",C)};var d=C;f!==void 0&&f.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let E=0;g===!0&&(E=1),v===!0&&(E=2),_===!0&&(E=3);let R=o.attributes.position.count*E,b=1;R>e.maxTextureSize&&(b=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const m=new Float32Array(R*b*4*h),y=new Uh(m,R,b,h);y.type=dn,y.needsUpdate=!0;const D=E*4;for(let P=0;P<h;P++){const N=p[P],U=M[P],F=T[P],V=R*b*4*P;for(let Z=0;Z<N.count;Z++){const O=Z*D;g===!0&&(s.fromBufferAttribute(N,Z),m[V+O+0]=s.x,m[V+O+1]=s.y,m[V+O+2]=s.z,m[V+O+3]=0),v===!0&&(s.fromBufferAttribute(U,Z),m[V+O+4]=s.x,m[V+O+5]=s.y,m[V+O+6]=s.z,m[V+O+7]=0),_===!0&&(s.fromBufferAttribute(F,Z),m[V+O+8]=s.x,m[V+O+9]=s.y,m[V+O+10]=s.z,m[V+O+11]=F.itemSize===4?s.w:1)}}f={count:h,texture:y,size:new Be(R,b)},n.set(o,f),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let _=0;_<c.length;_++)g+=c[_];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Dm(i,e,t,n,s){let r=new WeakMap;function a(c){const u=s.render.frame,h=c.geometry,f=e.get(c,h);if(r.get(f)!==u&&(e.update(f),r.set(f,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return f}function o(){r=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const Im={[dh]:"LINEAR_TONE_MAPPING",[ph]:"REINHARD_TONE_MAPPING",[mh]:"CINEON_TONE_MAPPING",[gh]:"ACES_FILMIC_TONE_MAPPING",[vh]:"AGX_TONE_MAPPING",[xh]:"NEUTRAL_TONE_MAPPING",[_h]:"CUSTOM_TONE_MAPPING"};function Um(i,e,t,n,s,r){const a=new zn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new rn;u.setAttribute("position",new pt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new pt([0,2,0,0,2,0],2));const h=new xd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new pn(u,h),d=new Zh(-1,1,1,-1,0,1);let g=null,v=null,_=!1,p,M=null,T=[],E=!1,R=performance.now();this.setSize=function(b,m){a.setSize(b,m),o!==null&&o.setSize(b,m),l!==null&&l.setSize(b,m);for(let y=0;y<T.length;y++){const D=T[y];D.setSize&&D.setSize(b,m)}},this.setEffects=function(b){T=b,E=T.length>0&&T[0].isRenderPass===!0;const m=a.width,y=a.height;T.length>0&&o===null&&(o=new zn(m,y,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new zn(m,y,{type:Xn,depthBuffer:!1,stencilBuffer:!1}));const D=s===!0&&T.some(C=>C.needsDepthTexture===!0);D!==(a.depthTexture!==null)&&(D===!0&&c===null&&(c=new hs(m,y),r===!0&&(c.format=Kn,c.type=cs)),a.dispose(),a.depthTexture=D?c:null,a.resolveDepthBuffer=D,a.storeMultisampledDepthBuffer=D);for(let C=0;C<T.length;C++){const P=T[C];P.setSize&&P.setSize(m,y),D&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(b,m){if(_||b.toneMapping===ti&&T.length===0)return!1;if(M=m,m!==null){const y=m.width,D=m.height;(a.width!==y||a.height!==D)&&this.setSize(y,D)}return E===!1&&b.setRenderTarget(a),p=b.toneMapping,b.toneMapping=ti,!0},this.hasRenderPass=function(){return E},this.end=function(b){b.toneMapping=p,_=!0;const m=performance.now(),y=(m-R)/1e3;R=m;let D=a,C=o;for(let P=0;P<T.length;P++){const N=T[P];N.enabled!==!1&&(N.render(b,C,D,y),N.needsSwap!==!1&&(D=C,C=C===o?l:o))}if(g!==b.outputColorSpace||v!==b.toneMapping){g=b.outputColorSpace,v=b.toneMapping,h.defines={},et.getTransfer(g)===ct&&(h.defines.SRGB_TRANSFER="");const P=Im[v];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=D.texture,b.setRenderTarget(M),b.render(f,d),M=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}const Jh=new qt,jh=new hs(1,1),eu=new kh(1),tu=new Uh,nu=new $f,iu=new Bh,bc=[],yc=[],Ec=new Float32Array(16),Tc=new Float32Array(9),wc=new Float32Array(4);function ps(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=bc[s];if(r===void 0&&(r=new Float32Array(s),bc[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Nt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ft(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Yr(i,e){let t=yc[e];t===void 0&&(t=new Int32Array(e),yc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Nm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Fm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;i.uniform2fv(this.addr,e),Ft(t,e)}}function Om(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Nt(t,e))return;i.uniform3fv(this.addr,e),Ft(t,e)}}function Hm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;i.uniform4fv(this.addr,e),Ft(t,e)}}function Bm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ft(t,e)}else{if(Nt(t,n))return;wc.set(n),i.uniformMatrix2fv(this.addr,!1,wc),Ft(t,n)}}function km(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ft(t,e)}else{if(Nt(t,n))return;Tc.set(n),i.uniformMatrix3fv(this.addr,!1,Tc),Ft(t,n)}}function zm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ft(t,e)}else{if(Nt(t,n))return;Ec.set(n),i.uniformMatrix4fv(this.addr,!1,Ec),Ft(t,n)}}function Vm(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Gm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;i.uniform2iv(this.addr,e),Ft(t,e)}}function Xm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nt(t,e))return;i.uniform3iv(this.addr,e),Ft(t,e)}}function Wm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;i.uniform4iv(this.addr,e),Ft(t,e)}}function Zm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function $m(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;i.uniform2uiv(this.addr,e),Ft(t,e)}}function qm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nt(t,e))return;i.uniform3uiv(this.addr,e),Ft(t,e)}}function Ym(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;i.uniform4uiv(this.addr,e),Ft(t,e)}}function Qr(i){return i.version===0&&(i.compareFunction=Ch,i.needsUpdate=!0),i}function Qm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Qr(jh):r=Jh,t.setTexture2D(e||r,s)}function Km(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||nu,s)}function Jm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Qr(eu):r=iu,t.setTextureCube(e||r,s)}function jm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||tu,s)}function e1(i){switch(i){case 5126:return Nm;case 35664:return Fm;case 35665:return Om;case 35666:return Hm;case 35674:return Bm;case 35675:return km;case 35676:return zm;case 5124:case 35670:return Vm;case 35667:case 35671:return Gm;case 35668:case 35672:return Xm;case 35669:case 35673:return Wm;case 5125:return Zm;case 36294:return $m;case 36295:return qm;case 36296:return Ym;case 35678:case 36198:case 36298:case 36306:case 35682:return Qm;case 35679:case 36299:case 36307:return Km;case 35680:case 36300:case 36308:case 36293:return Jm;case 36289:case 36303:case 36311:case 36292:return jm}}function t1(i,e){i.uniform1fv(this.addr,e)}function n1(i,e){const t=ps(e,this.size,2);i.uniform2fv(this.addr,t)}function i1(i,e){const t=ps(e,this.size,3);i.uniform3fv(this.addr,t)}function s1(i,e){const t=ps(e,this.size,4);i.uniform4fv(this.addr,t)}function r1(i,e){const t=ps(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function a1(i,e){const t=ps(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function o1(i,e){const t=ps(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function l1(i,e){i.uniform1iv(this.addr,e)}function c1(i,e){i.uniform2iv(this.addr,e)}function h1(i,e){i.uniform3iv(this.addr,e)}function u1(i,e){i.uniform4iv(this.addr,e)}function f1(i,e){i.uniform1uiv(this.addr,e)}function d1(i,e){i.uniform2uiv(this.addr,e)}function p1(i,e){i.uniform3uiv(this.addr,e)}function m1(i,e){i.uniform4uiv(this.addr,e)}function g1(i,e,t){const n=this.cache,s=e.length,r=Yr(t,s);Nt(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Qr(jh):a=Jh;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function _1(i,e,t){const n=this.cache,s=e.length,r=Yr(t,s);Nt(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nu,r[a])}function v1(i,e,t){const n=this.cache,s=e.length,r=Yr(t,s);Nt(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Qr(eu):a=iu;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function x1(i,e,t){const n=this.cache,s=e.length,r=Yr(t,s);Nt(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tu,r[a])}function M1(i){switch(i){case 5126:return t1;case 35664:return n1;case 35665:return i1;case 35666:return s1;case 35674:return r1;case 35675:return a1;case 35676:return o1;case 5124:case 35670:return l1;case 35667:case 35671:return c1;case 35668:case 35672:return h1;case 35669:case 35673:return u1;case 5125:return f1;case 36294:return d1;case 36295:return p1;case 36296:return m1;case 35678:case 36198:case 36298:case 36306:case 35682:return g1;case 35679:case 36299:case 36307:return _1;case 35680:case 36300:case 36308:case 36293:return v1;case 36289:case 36303:case 36311:case 36292:return x1}}class S1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=e1(t.type)}}class b1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=M1(t.type)}}class y1{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Da=/(\w+)(\])?(\[|\.)?/g;function Ac(i,e){i.seq.push(e),i.map[e.id]=e}function E1(i,e,t){const n=i.name,s=n.length;for(Da.lastIndex=0;;){const r=Da.exec(n),a=Da.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Ac(t,c===void 0?new S1(o,i,e):new b1(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new y1(o),Ac(t,h)),t=h}}}class Dr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);E1(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function Rc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const T1=37297;let w1=0;function A1(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Cc=new Oe;function R1(i){et._getMatrix(Cc,et.workingColorSpace,i);const e=`mat3( ${Cc.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(i)){case Hr:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Lc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+A1(i.getShaderSource(e),o)}else return r}function C1(i,e){const t=R1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const L1={[dh]:"Linear",[ph]:"Reinhard",[mh]:"Cineon",[gh]:"ACESFilmic",[vh]:"AgX",[xh]:"Neutral",[_h]:"Custom"};function P1(i,e){const t=L1[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const gr=new B;function D1(){et.getLuminanceCoefficients(gr);const i=gr.x.toFixed(4),e=gr.y.toFixed(4),t=gr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function I1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ts).join(`
`)}function U1(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function N1(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Ts(i){return i!==""}function Pc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Dc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const F1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Do(i){return i.replace(F1,O1)}function O1(i,e){const t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Do(t)}const H1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ic(i){return i.replace(H1,B1)}function B1(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Uc(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const k1={[Tr]:"SHADOWMAP_TYPE_PCF",[Es]:"SHADOWMAP_TYPE_VSM"};function z1(i){return k1[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const V1={[Ii]:"ENVMAP_MODE_REFRACTION"};function G1(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":V1[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const X1={[Xo]:"ENVMAP_BLENDING_MULTIPLY",[wf]:"ENVMAP_BLENDING_MIX",[Af]:"ENVMAP_BLENDING_ADD"};function W1(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":X1[i.combine]||"ENVMAP_BLENDING_NONE"}function Z1(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=z1(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=G1(t),h=W1(t),f=I1(t),d=U1(r),g=s.createProgram();let v,_,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ts).join(`
`),v.length>0&&(v+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ts).join(`
`),_.length>0&&(_+=`
`)):(v=[Uc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ts).join(`
`),_=[Uc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ti?"#define TONE_MAPPING":"",t.toneMapping!==ti?Xe.tonemapping_pars_fragment:"",t.toneMapping!==ti?P1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,C1("linearToOutputTexel",t.outputColorSpace),D1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ts).join(`
`)),a=Do(a),a=Pc(a,t),a=Dc(a,t),o=Do(o),o=Pc(o,t),o=Dc(o,t),a=Ic(a),o=Ic(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,_=["#define varying in",t.glslVersion===Gl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);const M=p+v+a,T=p+_+o,E=Rc(s,s.VERTEX_SHADER,M),R=Rc(s,s.FRAGMENT_SHADER,T);s.attachShader(g,E),s.attachShader(g,R),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function b(C){if(i.debug.checkShaderErrors){const P=s.getProgramInfoLog(g)||"",N=s.getShaderInfoLog(E)||"",U=s.getShaderInfoLog(R)||"",F=P.trim(),V=N.trim(),Z=U.trim();let O=!0,J=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,E,R);else{const W=Lc(s,E,"vertex"),Q=Lc(s,R,"fragment");rt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+F+`
`+W+`
`+Q)}else F!==""?He("WebGLProgram: Program Info Log:",F):(V===""||Z==="")&&(J=!1);J&&(C.diagnostics={runnable:O,programLog:F,vertexShader:{log:V,prefix:v},fragmentShader:{log:Z,prefix:_}})}s.deleteShader(E),s.deleteShader(R),m=new Dr(s,g),y=N1(s,g)}let m;this.getUniforms=function(){return m===void 0&&b(this),m};let y;this.getAttributes=function(){return y===void 0&&b(this),y};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(g,T1)),D},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=w1++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=E,this.fragmentShader=R,this}let $1=0;class q1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Y1(e),t.set(e,n)),n}}class Y1{constructor(e){this.id=$1++,this.code=e,this.usedTimes=0}}function Q1(i){return i===Ui||i===Fr||i===Or}function K1(i,e,t,n,s,r){const a=new Nh,o=new q1,l=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(m){return l.add(m),m===0?"uv":`uv${m}`}function g(m,y,D,C,P,N){const U=C.fog,F=P.geometry,V=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?C.environment:null,Z=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,O=e.get(m.envMap||V,Z),J=f[m.type];let W=n.precision;m.precision!==null&&(W=n.getMaxPrecision(m.precision),W!==m.precision&&He("WebGLProgram.getParameters:",m.precision,"not supported, using",W,"instead."));const Q=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,ae=Q!==void 0?Q.length:0;let xe=0;F.morphAttributes.position!==void 0&&(xe=1),F.morphAttributes.normal!==void 0&&(xe=2),F.morphAttributes.color!==void 0&&(xe=3);let ke,q,le,Me;if(J){const ge=On[J];ke=ge.vertexShader,q=ge.fragmentShader}else{ke=m.vertexShader,q=m.fragmentShader;const ge=o.getVertexShaderStage(m),Ve=o.getFragmentShaderStage(m);o.update(m,ge,Ve),le=ge.id,Me=Ve.id}const Ae=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),Ue=P.isInstancedMesh===!0,mt=P.isBatchedMesh===!0,Le=!!m.map,je=!!m.matcap,ut=!!O,$e=ut&&O.isPMREMTexture===!0,Ct=!!m.aoMap,bt=!!m.lightMap,an=!!m.bumpMap&&m.wireframe===!1,ft=!!m.normalMap,on=!!m.displacementMap,Rt=!!m.emissiveMap,Lt=!!m.metalnessMap,Ot=!!m.roughnessMap,Qt=m.anisotropy>0,w=m.clearcoat>0,ce=m.diffuseRoughness>0,Ee=m.dispersion>0,Pe=m.retroreflectivity>0,ee=m.iridescence>0,it=m.sheen>0,Re=m.transmission>0,Fe=Qt&&!!m.anisotropyMap,A=w&&!!m.clearcoatMap,x=w&&!!m.clearcoatNormalMap,k=w&&!!m.clearcoatRoughnessMap,te=ce&&!!m.diffuseRoughnessMap,j=ee&&!!m.iridescenceMap,re=ee&&!!m.iridescenceThicknessMap,he=it&&!!m.sheenColorMap,Y=it&&!!m.sheenRoughnessMap,K=!!m.specularMap,oe=!!m.specularColorMap,Se=!!m.specularIntensityMap,L=Re&&!!m.transmissionMap,$=Re&&!!m.thicknessMap,ne=!!m.gradientMap,se=!!m.alphaMap,de=m.alphaTest>0,me=!!m.alphaHash,Ie=!!m.extensions;let ie=ti;m.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(ie=i.toneMapping);const ze=$e?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,we={shaderID:J,shaderType:m.type,shaderName:m.name,vertexShader:ke,fragmentShader:q,defines:m.defines,customVertexShaderID:le,customFragmentShaderID:Me,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:W,batching:mt,batchingColor:mt&&P._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&P.instanceColor!==null,instancingMorph:Ue&&P.morphTexture!==null,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Le,matcap:je,envMap:ut,envMapMode:ut&&O.mapping,envMapPMREM:$e,envMapMaxLod:$e?ze.length-1:null,envMapSize:$e?ze[0].width:null,aoMap:Ct,lightMap:bt,bumpMap:an,normalMap:ft,displacementMap:on,emissiveMap:Rt,normalMapObjectSpace:ft&&m.normalMapType===Lf,normalMapTangentSpace:ft&&m.normalMapType===wo,packedNormalMap:ft&&m.normalMapType===wo&&Q1(m.normalMap.format),metalnessMap:Lt,roughnessMap:Ot,anisotropy:Qt,anisotropyMap:Fe,clearcoat:w,clearcoatMap:A,clearcoatNormalMap:x,clearcoatRoughnessMap:k,diffuseRoughness:ce,diffuseRoughnessMap:te,dispersion:Ee,retroreflection:Pe,iridescence:ee,iridescenceMap:j,iridescenceThicknessMap:re,sheen:it,sheenColorMap:he,sheenRoughnessMap:Y,specularMap:K,specularColorMap:oe,specularIntensityMap:Se,transmission:Re,transmissionMap:L,thicknessMap:$,gradientMap:ne,opaque:m.transparent===!1&&m.blending===Li&&m.alphaToCoverage===!1,alphaMap:se,alphaTest:de,alphaHash:me,combine:m.combine,mapUv:Le&&d(m.map.channel),aoMapUv:Ct&&d(m.aoMap.channel),lightMapUv:bt&&d(m.lightMap.channel),bumpMapUv:an&&d(m.bumpMap.channel),normalMapUv:ft&&d(m.normalMap.channel),displacementMapUv:on&&d(m.displacementMap.channel),emissiveMapUv:Rt&&d(m.emissiveMap.channel),metalnessMapUv:Lt&&d(m.metalnessMap.channel),roughnessMapUv:Ot&&d(m.roughnessMap.channel),anisotropyMapUv:Fe&&d(m.anisotropyMap.channel),clearcoatMapUv:A&&d(m.clearcoatMap.channel),clearcoatNormalMapUv:x&&d(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&d(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&d(m.diffuseRoughnessMap.channel),iridescenceMapUv:j&&d(m.iridescenceMap.channel),iridescenceThicknessMapUv:re&&d(m.iridescenceThicknessMap.channel),sheenColorMapUv:he&&d(m.sheenColorMap.channel),sheenRoughnessMapUv:Y&&d(m.sheenRoughnessMap.channel),specularMapUv:K&&d(m.specularMap.channel),specularColorMapUv:oe&&d(m.specularColorMap.channel),specularIntensityMapUv:Se&&d(m.specularIntensityMap.channel),transmissionMapUv:L&&d(m.transmissionMap.channel),thicknessMapUv:$&&d(m.thicknessMap.channel),alphaMapUv:se&&d(m.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(ft||Qt),vertexNormals:!!F.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!F.attributes.uv&&(Le||se),fog:!!U,useFog:m.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||F.attributes.normal===void 0&&ft===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:pe,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:ae,morphTextureStride:xe,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(ge=>ge.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:ie,decodeVideoTexture:Le&&m.map.isVideoTexture===!0&&et.getTransfer(m.map.colorSpace)===ct,decodeVideoTextureEmissive:Rt&&m.emissiveMap.isVideoTexture===!0&&et.getTransfer(m.emissiveMap.colorSpace)===ct,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Qn,flipSided:m.side===sn,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Ie&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&m.extensions.multiDraw===!0||mt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return we.vertexUv1s=l.has(1),we.vertexUv2s=l.has(2),we.vertexUv3s=l.has(3),l.clear(),we}function v(m){const y=[];if(m.shaderID?y.push(m.shaderID):(y.push(m.customVertexShaderID),y.push(m.customFragmentShaderID)),m.defines!==void 0)for(const D in m.defines)y.push(D),y.push(m.defines[D]);return m.isRawShaderMaterial===!1&&(_(y,m),p(y,m)),y.push(m.customProgramCacheKey),y.join()}function _(m,y){m.push(y.precision),m.push(y.outputColorSpace),m.push(y.envMapMode),m.push(y.envMapPMREM),m.push(y.envMapMaxLod),m.push(y.envMapSize),m.push(y.mapUv),m.push(y.alphaMapUv),m.push(y.lightMapUv),m.push(y.aoMapUv),m.push(y.bumpMapUv),m.push(y.normalMapUv),m.push(y.displacementMapUv),m.push(y.emissiveMapUv),m.push(y.metalnessMapUv),m.push(y.roughnessMapUv),m.push(y.anisotropyMapUv),m.push(y.clearcoatMapUv),m.push(y.clearcoatNormalMapUv),m.push(y.clearcoatRoughnessMapUv),m.push(y.diffuseRoughnessMapUv),m.push(y.iridescenceMapUv),m.push(y.iridescenceThicknessMapUv),m.push(y.sheenColorMapUv),m.push(y.sheenRoughnessMapUv),m.push(y.specularMapUv),m.push(y.specularColorMapUv),m.push(y.specularIntensityMapUv),m.push(y.transmissionMapUv),m.push(y.thicknessMapUv),m.push(y.combine),m.push(y.fogExp2),m.push(y.sizeAttenuation),m.push(y.morphTargetsCount),m.push(y.numSunLights),m.push(y.numDirLights),m.push(y.numPointLights),m.push(y.numSpotLights),m.push(y.numSpotLightMaps),m.push(y.numHemiLights),m.push(y.numRectAreaLights),m.push(y.numSunLightShadows),m.push(y.numDirLightShadows),m.push(y.numPointLightShadows),m.push(y.numSpotLightShadows),m.push(y.numSpotLightShadowsWithMaps),m.push(y.numLightProbeGrids),m.push(y.shadowMapType),m.push(y.toneMapping),m.push(y.numClippingPlanes),m.push(y.numClipIntersection),m.push(y.depthPacking)}function p(m,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.retroreflection&&a.enable(24),y.diffuseRoughness&&a.enable(25),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),y.packedNormalMap&&a.enable(22),y.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),y.numLightProbeGrids>0&&a.enable(22),y.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function M(m){const y=f[m.type];let D;if(y){const C=On[y];D=gd.clone(C.uniforms)}else D=m.uniforms;return D}function T(m,y){let D=u.get(y);return D!==void 0?++D.usedTimes:(D=new Z1(i,y,m,s),c.push(D),u.set(y,D)),D}function E(m){if(--m.usedTimes===0){const y=c.indexOf(m);c[y]=c[c.length-1],c.pop(),u.delete(m.cacheKey),m.destroy()}}function R(m){o.remove(m)}function b(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:M,acquireProgram:T,releaseProgram:E,releaseShaderCache:R,programs:c,dispose:b}}function J1(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function j1(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Nc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Fc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,g,v,_,p){let M=i[e];return M===void 0?(M={id:f.id,object:f,geometry:d,material:g,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:_,group:p},i[e]=M):(M.id=f.id,M.object=f,M.geometry=d,M.material=g,M.materialVariant=a(f),M.groupOrder=v,M.renderOrder=f.renderOrder,M.z=_,M.group=p),e++,M}function l(f,d,g,v,_,p,M){M.reversedDepth===!0&&(_=-_);const T=o(f,d,g,v,_,p);g.transmission>0?n.push(T):g.transparent===!0?s.push(T):t.push(T)}function c(f,d,g,v,_,p){const M=o(f,d,g,v,_,p);g.transmission>0?n.unshift(M):g.transparent===!0?s.unshift(M):t.unshift(M)}function u(f,d){t.length>1&&t.sort(f||j1),n.length>1&&n.sort(d||Nc),s.length>1&&s.sort(d||Nc)}function h(){for(let f=e,d=i.length;f<d;f++){const g=i[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:u}}function eg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new Fc,i.set(n,[a])):s>=r.length?(a=new Fc,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function tg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new Ze};break;case"SpotLight":t={position:new B,direction:new B,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new B,halfWidth:new B,halfHeight:new B};break}return i[e.id]=t,t}}}function ng(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let ig=0;function sg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function rg(i){const e=new tg,t=ng(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new ht,a=new ht;function o(c){let u=0,h=0,f=0,d=0,g=0,v=0,_=0,p=0,M=0,T=0,E=0,R=0,b=0,m=0,y=0,D=0;c.sort(sg);for(let P=0,N=c.length;P<N;P++){const U=c[P],F=U.color,V=U.intensity,Z=U.distance;let O=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===Ui?O=U.shadow.map.texture:O=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)u+=F.r*V,h+=F.g*V,f+=F.b*V;else if(U.isSunLight){const J=e.get(U);if(J.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){const W=U.shadow,Q=t.get(U);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[g]=Q,n.sunShadowMap[g]=O;const ae=W.getViewportCount();for(let xe=0;xe<ae;xe++)n.sunShadowMatrix[v+xe]=W.getMatrix(xe),n.sunShadowCascade[v+xe]=W._cascadeData[xe];v+=ae,g++}n.sun[d]=J,d++}else if(U.isDirectionalLight){const J=e.get(U);if(J.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){const W=U.shadow,Q=t.get(U);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,n.directionalShadow[_]=Q,n.directionalShadowMap[_]=O,n.directionalShadowMatrix[_]=U.shadow.matrix,R++}n.directional[_]=J,_++}else if(U.isSpotLight){const J=e.get(U);J.position.setFromMatrixPosition(U.matrixWorld),J.color.copy(F).multiplyScalar(V),J.distance=Z,J.coneCos=Math.cos(U.angle),J.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),J.decay=U.decay,n.spot[M]=J;const W=U.shadow;if(U.map&&(n.spotLightMap[y]=U.map,y++,W.updateMatrices(U),U.castShadow&&D++),n.spotLightMatrix[M]=W.matrix,U.castShadow){const Q=t.get(U);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,n.spotShadow[M]=Q,n.spotShadowMap[M]=O,m++}M++}else if(U.isRectAreaLight){const J=e.get(U);J.color.copy(F).multiplyScalar(V),J.halfWidth.set(U.width*.5,0,0),J.halfHeight.set(0,U.height*.5,0),n.rectArea[T]=J,T++}else if(U.isPointLight){const J=e.get(U);if(J.color.copy(U.color).multiplyScalar(U.intensity),J.distance=U.distance,J.decay=U.decay,U.castShadow){const W=U.shadow,Q=t.get(U);Q.shadowIntensity=W.intensity,Q.shadowBias=W.bias,Q.shadowNormalBias=W.normalBias,Q.shadowRadius=W.radius,Q.shadowMapSize=W.mapSize,Q.shadowCameraNear=W.camera.near,Q.shadowCameraFar=W.camera.far,n.pointShadow[p]=Q,n.pointShadowMap[p]=O,n.pointShadowMatrix[p]=U.shadow.matrix,b++}n.point[p]=J,p++}else if(U.isHemisphereLight){const J=e.get(U);J.skyColor.copy(U.color).multiplyScalar(V),J.groundColor.copy(U.groundColor).multiplyScalar(V),n.hemi[E]=J,E++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;const C=n.hash;(C.sunLength!==d||C.directionalLength!==_||C.pointLength!==p||C.spotLength!==M||C.rectAreaLength!==T||C.hemiLength!==E||C.numSunShadows!==g||C.numDirectionalShadows!==R||C.numPointShadows!==b||C.numSpotShadows!==m||C.numSpotMaps!==y)&&(n.sun.length=d,n.directional.length=_,n.spot.length=M,n.rectArea.length=T,n.point.length=p,n.hemi.length=E,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+y-D,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=D,C.sunLength=d,C.directionalLength=_,C.pointLength=p,C.spotLength=M,C.rectAreaLength=T,C.hemiLength=E,C.numSunShadows=g,C.numDirectionalShadows=R,C.numPointShadows=b,C.numSpotShadows=m,C.numSpotMaps=y,n.version=ig++)}function l(c,u){let h=0,f=0,d=0,g=0,v=0,_=0;const p=u.matrixWorldInverse;for(let M=0,T=c.length;M<T;M++){const E=c[M];if(E.isSunLight){const R=n.sun[h];R.direction.setFromMatrixPosition(E.matrixWorld),R.direction.transformDirection(p),h++}else if(E.isDirectionalLight){const R=n.directional[f];R.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),f++}else if(E.isSpotLight){const R=n.spot[g];R.position.setFromMatrixPosition(E.matrixWorld),R.position.applyMatrix4(p),R.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),g++}else if(E.isRectAreaLight){const R=n.rectArea[v];R.position.setFromMatrixPosition(E.matrixWorld),R.position.applyMatrix4(p),a.identity(),r.copy(E.matrixWorld),r.premultiply(p),a.extractRotation(r),R.halfWidth.set(E.width*.5,0,0),R.halfHeight.set(0,E.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),v++}else if(E.isPointLight){const R=n.point[d];R.position.setFromMatrixPosition(E.matrixWorld),R.position.applyMatrix4(p),d++}else if(E.isHemisphereLight){const R=n.hemi[_];R.direction.setFromMatrixPosition(E.matrixWorld),R.direction.transformDirection(p),_++}}}return{setup:o,setupView:l,state:n}}function Oc(i){const e=new rg(i),t=[],n=[],s=[];function r(h){u.camera=h,t.length=0,n.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function o(h){n.push(h)}function l(){e.setup(t),s.sort((h,f)=>h.priority-f.priority||h.id-f.id)}function c(h){e.setupView(t,h)}const u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ag(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Oc(i),e.set(s,[o])):r>=a.length?(o=new Oc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const og=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lg=`uniform sampler2D shadow_pass;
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
}`,cg=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],hg=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Hc=new ht,ys=new B,Ia=new B;function ug(i,e,t){let n=new Ns;const s=new Be,r=new Be,a=new St,o=new Md,l=new Sd,c={},u=t.maxTextureSize,h={[Di]:sn,[sn]:Di,[Qn]:Qn},f=new Ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:og,fragmentShader:lg}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new rn;g.setAttribute("position",new Vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new pn(g,f),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Tr;let p=this.type;this.render=function(b,m,y){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||b.length===0)return;this.type===of&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Tr);const D=i.getRenderTarget(),C=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(is),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const U=p!==this.type;U&&m.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(V=>V.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,V=b.length;F<V;F++){const Z=b[F],O=Z.shadow;if(O===void 0){He("WebGLShadowMap:",Z,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);const J=O.getFrameExtents();s.multiply(J),r.copy(O.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/J.x),s.x=r.x*J.x,O.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/J.y),s.y=r.y*J.y,O.mapSize.y=r.y));const W=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=W,O.map===null||U===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Es){if(Z.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new zn(s.x,s.y,{format:Ui,type:Xn,minFilter:zt,magFilter:zt,generateMipmaps:!1}),O.map.texture.name=Z.name+".shadowMap",O.map.depthTexture=new hs(s.x,s.y,dn),O.map.depthTexture.name=Z.name+".shadowMapDepth",O.map.depthTexture.format=ii,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=At,O.map.depthTexture.magFilter=At}else Z.isPointLight?(O.map=new ol(s.x),O.map.depthTexture=new kh(s.x,Gn)):(O.map=new zn(s.x,s.y),O.map.depthTexture=new hs(s.x,s.y,Gn)),O.map.depthTexture.name=Z.name+".shadowMap",O.map.depthTexture.format=ii,this.type===Tr?(O.map.depthTexture.compareFunction=W?Rh:Ah,O.map.depthTexture.minFilter=zt,O.map.depthTexture.magFilter=zt):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=At,O.map.depthTexture.magFilter=At);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);const Q=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();Z.isPointLight!==!0&&O.updateMatrices(Z,y);const ae=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:y.layers;for(let xe=0;xe<Q;xe++){const ke=O.getCamera(xe);if(Z.isPointLight){const q=O.camera,le=O.matrix,Me=Z.distance||q.far;Me!==q.far&&(q.far=Me,q.updateProjectionMatrix()),ys.setFromMatrixPosition(Z.matrixWorld),q.position.copy(ys),Ia.copy(q.position),Ia.add(cg[xe]),q.up.copy(hg[xe]),q.lookAt(Ia),q.updateMatrixWorld(),le.makeTranslation(-ys.x,-ys.y,-ys.z),Hc.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Hc,q.coordinateSystem,q.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,xe),i.clear();else{xe===0&&(i.setRenderTarget(O.map),i.clear());const q=O.getViewport(xe);a.set(r.x*q.x,r.y*q.y,r.x*q.z,r.y*q.w),N.viewport(a)}n=O.getFrustum(xe),E(m,y,ke,Z,ae,this.type)}O.isPointLightShadow!==!0&&this.type===Es&&M(O,y),O.needsUpdate=!1}p=this.type,_.needsUpdate=!1,i.setRenderTarget(D,C,P)};function M(b,m){const y=e.update(v);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new zn(s.x,s.y,{format:Ui,type:Xn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),f.uniforms.shadow_pass.value=b.map.depthTexture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(m,null,y,f,v,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(m,null,y,d,v,null)}function T(b,m,y,D){let C=null;const P=y.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)C=P;else if(C=y.isPointLight===!0?l:o,i.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){const N=C.uuid,U=m.uuid;let F=c[N];F===void 0&&(F={},c[N]=F);let V=F[U];V===void 0&&(V=C.clone(),F[U]=V,m.addEventListener("dispose",R)),C=V}if(C.visible=m.visible,C.wireframe=m.wireframe,D===Es?C.side=m.shadowSide!==null?m.shadowSide:m.side:C.side=m.shadowSide!==null?m.shadowSide:h[m.side],C.alphaMap=m.alphaMap,C.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,C.map=m.map,C.clipShadows=m.clipShadows,C.clippingPlanes=m.clippingPlanes,C.clipIntersection=m.clipIntersection,C.displacementMap=m.displacementMap,C.displacementScale=m.displacementScale,C.displacementBias=m.displacementBias,C.wireframeLinewidth=m.wireframeLinewidth,C.linewidth=m.linewidth,y.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const N=i.properties.get(C);N.light=y}return C}function E(b,m,y,D,C,P){if(b.visible===!1)return;if(b.layers.test(C)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&P===Es)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,b.matrixWorld);const F=e.update(b),V=b.material;if(Array.isArray(V)){const Z=F.groups;for(let O=0,J=Z.length;O<J;O++){const W=Z[O],Q=V[W.materialIndex];if(Q&&Q.visible){const ae=T(b,Q,D,P);b.onBeforeShadow(i,b,m,y,F,ae,W),i.renderBufferDirect(y,null,F,ae,b,W),b.onAfterShadow(i,b,m,y,F,ae,W)}}}else if(V.visible){const Z=T(b,V,D,P);b.onBeforeShadow(i,b,m,y,F,Z,null),i.renderBufferDirect(y,null,F,Z,b,null),b.onAfterShadow(i,b,m,y,F,Z,null)}}const U=b.children;for(let F=0,V=U.length;F<V;F++)E(U[F],m,y,D,C,P)}function R(b){b.target.removeEventListener("dispose",R);for(const y in c){const D=c[y],C=b.target.uuid;C in D&&(D[C].dispose(),delete D[C])}}}function fg(i,e){function t(){let L=!1;const $=new St;let ne=null;const se=new St(0,0,0,0);return{setMask:function(de){ne!==de&&!L&&(i.colorMask(de,de,de,de),ne=de)},setLocked:function(de){L=de},setClear:function(de,me,Ie,ie,ze){ze===!0&&(de*=ie,me*=ie,Ie*=ie),$.set(de,me,Ie,ie),se.equals($)===!1&&(i.clearColor(de,me,Ie,ie),se.copy($))},reset:function(){L=!1,ne=null,se.set(-1,0,0,0)}}}function n(){let L=!1,$=!1,ne=null,se=null,de=null;return{setReversed:function(me){if($!==me){const Ie=e.get("EXT_clip_control");me?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),$=me;const ie=de;de=null,this.setClear(ie)}},getReversed:function(){return $},setTest:function(me){me?pe(i.DEPTH_TEST):Ue(i.DEPTH_TEST)},setMask:function(me){ne!==me&&!L&&(i.depthMask(me),ne=me)},setFunc:function(me){if($&&(me=kf[me]),se!==me){switch(me){case za:i.depthFunc(i.NEVER);break;case Va:i.depthFunc(i.ALWAYS);break;case Ga:i.depthFunc(i.LESS);break;case Ps:i.depthFunc(i.LEQUAL);break;case Xa:i.depthFunc(i.EQUAL);break;case Wa:i.depthFunc(i.GEQUAL);break;case Za:i.depthFunc(i.GREATER);break;case $a:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}se=me}},setLocked:function(me){L=me},setClear:function(me){de!==me&&(de=me,$&&(me=1-me),i.clearDepth(me))},reset:function(){L=!1,ne=null,se=null,de=null,$=!1}}}function s(){let L=!1,$=null,ne=null,se=null,de=null,me=null,Ie=null,ie=null,ze=null;return{setTest:function(we){L||(we?pe(i.STENCIL_TEST):Ue(i.STENCIL_TEST))},setMask:function(we){$!==we&&!L&&(i.stencilMask(we),$=we)},setFunc:function(we,ge,Ve){(ne!==we||se!==ge||de!==Ve)&&(i.stencilFunc(we,ge,Ve),ne=we,se=ge,de=Ve)},setOp:function(we,ge,Ve){(me!==we||Ie!==ge||ie!==Ve)&&(i.stencilOp(we,ge,Ve),me=we,Ie=ge,ie=Ve)},setLocked:function(we){L=we},setClear:function(we){ze!==we&&(i.clearStencil(we),ze=we)},reset:function(){L=!1,$=null,ne=null,se=null,de=null,me=null,Ie=null,ie=null,ze=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let u={},h={},f={},d=new WeakMap,g=[],v=null,_=!1,p=null,M=null,T=null,E=null,R=null,b=null,m=null,y=new Ze(0,0,0),D=0,C=!1,P=null,N=null,U=null,F=null,V=null;const Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,J=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(W)[1]),O=J>=1):W.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),O=J>=2);let Q=null,ae={};const xe=i.getParameter(i.SCISSOR_BOX),ke=i.getParameter(i.VIEWPORT),q=new St().fromArray(xe),le=new St().fromArray(ke);function Me(L,$,ne,se){const de=new Uint8Array(4),me=i.createTexture();i.bindTexture(L,me),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ie=0;Ie<ne;Ie++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,se,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D($+Ie,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return me}const Ae={};Ae[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),pe(i.DEPTH_TEST),a.setFunc(Ps),ft(!1),on(Bl),pe(i.CULL_FACE),bt(is);function pe(L){u[L]!==!0&&(i.enable(L),u[L]=!0)}function Ue(L){u[L]!==!1&&(i.disable(L),u[L]=!1)}function mt(L,$){return L===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===$&&f[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),f[i.DRAW_FRAMEBUFFER]=$,f[i.READ_FRAMEBUFFER]=$,!0):f[L]===$?!1:(i.bindFramebuffer(L,$),f[L]=$,!0)}function Le(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),f[L]||null}function je(L,$){let ne=g,se=!1;if(L){ne=d.get($),ne===void 0&&(ne=[],d.set($,ne));const de=L.textures;if(ne.length!==de.length||ne[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Ie=de.length;me<Ie;me++)ne[me]=i.COLOR_ATTACHMENT0+me;ne.length=de.length,se=!0}}else ne[0]!==i.BACK&&(ne[0]=i.BACK,se=!0);se&&i.drawBuffers(ne)}function ut(L){return v!==L?(i.useProgram(L),v=L,!0):!1}const $e={[ts]:i.FUNC_ADD,[cf]:i.FUNC_SUBTRACT,[hf]:i.FUNC_REVERSE_SUBTRACT};$e[uf]=i.MIN,$e[ff]=i.MAX;const Ct={[df]:i.ZERO,[pf]:i.ONE,[mf]:i.SRC_COLOR,[uh]:i.SRC_ALPHA,[Sf]:i.SRC_ALPHA_SATURATE,[xf]:i.DST_COLOR,[_f]:i.DST_ALPHA,[gf]:i.ONE_MINUS_SRC_COLOR,[fh]:i.ONE_MINUS_SRC_ALPHA,[Mf]:i.ONE_MINUS_DST_COLOR,[vf]:i.ONE_MINUS_DST_ALPHA,[bf]:i.CONSTANT_COLOR,[yf]:i.ONE_MINUS_CONSTANT_COLOR,[Ef]:i.CONSTANT_ALPHA,[Tf]:i.ONE_MINUS_CONSTANT_ALPHA};function bt(L,$,ne,se,de,me,Ie,ie,ze,we){if(L===is){_===!0&&(Ue(i.BLEND),_=!1);return}if(_===!1&&(pe(i.BLEND),_=!0),L!==lf){if(L!==p||we!==C){if((M!==ts||R!==ts)&&(i.blendEquation(i.FUNC_ADD),M=ts,R=ts),we)switch(L){case Li:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ls:i.blendFunc(i.ONE,i.ONE);break;case kl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case zl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:rt("WebGLState: Invalid blending: ",L);break}else switch(L){case Li:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ls:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kl:rt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zl:rt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:rt("WebGLState: Invalid blending: ",L);break}T=null,E=null,b=null,m=null,y.set(0,0,0),D=0,p=L,C=we}return}de=de||$,me=me||ne,Ie=Ie||se,($!==M||de!==R)&&(i.blendEquationSeparate($e[$],$e[de]),M=$,R=de),(ne!==T||se!==E||me!==b||Ie!==m)&&(i.blendFuncSeparate(Ct[ne],Ct[se],Ct[me],Ct[Ie]),T=ne,E=se,b=me,m=Ie),(ie.equals(y)===!1||ze!==D)&&(i.blendColor(ie.r,ie.g,ie.b,ze),y.copy(ie),D=ze),p=L,C=!1}function an(L,$){L.side===Qn?Ue(i.CULL_FACE):pe(i.CULL_FACE);let ne=L.side===sn;$&&(ne=!ne),ft(ne),L.blending===Li&&L.transparent===!1?bt(is):bt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);const se=L.stencilWrite;o.setTest(se),se&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Lt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):Ue(i.SAMPLE_ALPHA_TO_COVERAGE)}function ft(L){P!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),P=L)}function on(L){L!==rf?(pe(i.CULL_FACE),L!==N&&(L===Bl?i.cullFace(i.BACK):L===af?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ue(i.CULL_FACE),N=L}function Rt(L){L!==U&&(O&&i.lineWidth(L),U=L)}function Lt(L,$,ne){L?(pe(i.POLYGON_OFFSET_FILL),(F!==$||V!==ne)&&(F=$,V=ne,a.getReversed()&&($=-$,ne=-ne),i.polygonOffset($,ne))):Ue(i.POLYGON_OFFSET_FILL)}function Ot(L){L?pe(i.SCISSOR_TEST):Ue(i.SCISSOR_TEST)}function Qt(L){L===void 0&&(L=i.TEXTURE0+Z-1),Q!==L&&(i.activeTexture(L),Q=L)}function w(L,$,ne){ne===void 0&&(Q===null?ne=i.TEXTURE0+Z-1:ne=Q);let se=ae[ne];se===void 0&&(se={type:void 0,texture:void 0},ae[ne]=se),(se.type!==L||se.texture!==$)&&(Q!==ne&&(i.activeTexture(ne),Q=ne),i.bindTexture(L,$||Ae[L]),se.type=L,se.texture=$)}function ce(){const L=ae[Q];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Ee(){try{i.compressedTexImage2D(...arguments)}catch(L){rt("WebGLState:",L)}}function Pe(){try{i.compressedTexImage3D(...arguments)}catch(L){rt("WebGLState:",L)}}function ee(){try{i.texSubImage2D(...arguments)}catch(L){rt("WebGLState:",L)}}function it(){try{i.texSubImage3D(...arguments)}catch(L){rt("WebGLState:",L)}}function Re(){try{i.compressedTexSubImage2D(...arguments)}catch(L){rt("WebGLState:",L)}}function Fe(){try{i.compressedTexSubImage3D(...arguments)}catch(L){rt("WebGLState:",L)}}function A(){try{i.texStorage2D(...arguments)}catch(L){rt("WebGLState:",L)}}function x(){try{i.texStorage3D(...arguments)}catch(L){rt("WebGLState:",L)}}function k(){try{i.texImage2D(...arguments)}catch(L){rt("WebGLState:",L)}}function te(){try{i.texImage3D(...arguments)}catch(L){rt("WebGLState:",L)}}function j(L){return h[L]!==void 0?h[L]:i.getParameter(L)}function re(L,$){h[L]!==$&&(i.pixelStorei(L,$),h[L]=$)}function he(L){q.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),q.copy(L))}function Y(L){le.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),le.copy(L))}function K(L,$){let ne=c.get($);ne===void 0&&(ne=new WeakMap,c.set($,ne));let se=ne.get(L);se===void 0&&(se=i.getUniformBlockIndex($,L.name),i.uniformBlockBinding($,se,se),ne.set(L,se))}function oe(L,$,ne){const de=c.get($).get(L);l[de]!==ne&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,ne),l[de]=ne)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},Q=null,ae={},f={},l={},d=new WeakMap,g=[],v=null,_=!1,p=null,M=null,T=null,E=null,R=null,b=null,m=null,y=new Ze(0,0,0),D=0,C=!1,P=null,N=null,U=null,F=null,V=null,q.set(0,0,i.canvas.width,i.canvas.height),le.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:pe,disable:Ue,bindFramebuffer:mt,getBoundFramebuffer:Le,drawBuffers:je,useProgram:ut,setBlending:bt,setMaterial:an,setFlipSided:ft,setCullFace:on,setLineWidth:Rt,setPolygonOffset:Lt,setScissorTest:Ot,activeTexture:Qt,bindTexture:w,unbindTexture:ce,compressedTexImage2D:Ee,compressedTexImage3D:Pe,texImage2D:k,texImage3D:te,pixelStorei:re,getParameter:j,updateUBOMapping:K,uniformBlockBinding:oe,texStorage2D:A,texStorage3D:x,texSubImage2D:ee,texSubImage3D:it,compressedTexSubImage2D:Re,compressedTexSubImage3D:Fe,scissor:he,viewport:Y,reset:Se}}function dg(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Be,u=new WeakMap,h=new Set;let f;const d=new WeakMap,g=new Set,v=new FinalizationRegistry(A=>g.delete(A));let _=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(A,x){return _?new OffscreenCanvas(A,x):Br("canvas")}function M(A,x,k){let te=1;const j=Fe(A);if((j.width>k||j.height>k)&&(te=k/Math.max(j.width,j.height)),te<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const re=Math.floor(te*j.width),he=Math.floor(te*j.height);f===void 0&&(f=p(re,he));const Y=x?p(re,he):f;return Y.width=re,Y.height=he,Y.getContext("2d").drawImage(A,0,0,re,he),He("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+re+"x"+he+")."),Y}else return"data"in A&&He("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),A;return A}function T(A){return A.type===dn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function E(A){i.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(A,x,k,te,j,re=!1){if(A!==null){if(i[A]!==void 0)return i[A];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let he;te&&(he=e.get("EXT_texture_norm16"),he||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=x;if(x===i.RED&&(k===i.FLOAT&&(Y=i.R32F),k===i.HALF_FLOAT&&(Y=i.R16F),k===i.UNSIGNED_BYTE&&(Y=i.R8),k===i.UNSIGNED_SHORT&&he&&(Y=he.R16_EXT),k===i.SHORT&&he&&(Y=he.R16_SNORM_EXT)),x===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(Y=i.R8UI),k===i.UNSIGNED_SHORT&&(Y=i.R16UI),k===i.UNSIGNED_INT&&(Y=i.R32UI),k===i.BYTE&&(Y=i.R8I),k===i.SHORT&&(Y=i.R16I),k===i.INT&&(Y=i.R32I)),x===i.RG&&(k===i.FLOAT&&(Y=i.RG32F),k===i.HALF_FLOAT&&(Y=i.RG16F),k===i.UNSIGNED_BYTE&&(Y=i.RG8),k===i.UNSIGNED_SHORT&&he&&(Y=he.RG16_EXT),k===i.SHORT&&he&&(Y=he.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(Y=i.RG8UI),k===i.UNSIGNED_SHORT&&(Y=i.RG16UI),k===i.UNSIGNED_INT&&(Y=i.RG32UI),k===i.BYTE&&(Y=i.RG8I),k===i.SHORT&&(Y=i.RG16I),k===i.INT&&(Y=i.RG32I)),x===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),k===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),k===i.UNSIGNED_INT&&(Y=i.RGB32UI),k===i.BYTE&&(Y=i.RGB8I),k===i.SHORT&&(Y=i.RGB16I),k===i.INT&&(Y=i.RGB32I)),x===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),k===i.UNSIGNED_INT&&(Y=i.RGBA32UI),k===i.BYTE&&(Y=i.RGBA8I),k===i.SHORT&&(Y=i.RGBA16I),k===i.INT&&(Y=i.RGBA32I)),x===i.RGB&&(k===i.UNSIGNED_SHORT&&he&&(Y=he.RGB16_EXT),k===i.SHORT&&he&&(Y=he.RGB16_SNORM_EXT),k===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),x===i.RGBA){const K=re?Hr:et.getTransfer(j);k===i.FLOAT&&(Y=i.RGBA32F),k===i.HALF_FLOAT&&(Y=i.RGBA16F),k===i.UNSIGNED_BYTE&&(Y=K===ct?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT&&he&&(Y=he.RGBA16_EXT),k===i.SHORT&&he&&(Y=he.RGBA16_SNORM_EXT),k===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function m(A,x){let k;return A?x===null||x===Gn||x===cs?k=i.DEPTH24_STENCIL8:x===dn?k=i.DEPTH32F_STENCIL8:x===Is&&(k=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Gn||x===cs?k=i.DEPTH_COMPONENT24:x===dn?k=i.DEPTH_COMPONENT32F:x===Is&&(k=i.DEPTH_COMPONENT16),k}function y(A,x){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==At&&A.minFilter!==zt?Math.log2(Math.max(x.width,x.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?x.mipmaps.length:1}function D(A){const x=new WeakRef(A);n.get(A).__ref=x,g.add(x),v.register(A,x,x)}function C(A){const x=n.get(A).__ref;x!==void 0&&(g.delete(x),v.unregister(x))}function P(A){U(A.target)}function N(A){F(A.target)}function U(A){A.removeEventListener("dispose",P),C(A),Z(A),A.isVideoTexture&&u.delete(A),A.isHTMLTexture&&h.delete(A)}function F(A){A.removeEventListener("dispose",N),C(A),J(A)}function V(){for(const A of g){const x=A.deref();x!==void 0&&(x.isRenderTarget===!0?F(x):U(x))}g.clear(),h.clear()}function Z(A){const x=n.get(A);if(x.__webglInit===void 0)return;const k=A.source,te=d.get(k);if(te){const j=te[x.__cacheKey];j.usedTimes--,j.usedTimes===0&&O(A),Object.keys(te).length===0&&d.delete(k)}n.remove(A)}function O(A){const x=n.get(A);i.deleteTexture(x.__webglTexture);const k=A.source,te=d.get(k);delete te[x.__cacheKey],a.memory.textures--}function J(A){const x=n.get(A);x.__depthDisposeCallback&&x.__depthDisposeCallback();const k=A.depthTexture;if(k&&k.renderTarget===A&&U(k),A.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(x.__webglFramebuffer[j]))for(let re=0;re<x.__webglFramebuffer[j].length;re++)i.deleteFramebuffer(x.__webglFramebuffer[j][re]);else i.deleteFramebuffer(x.__webglFramebuffer[j]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[j])}else{if(Array.isArray(x.__webglFramebuffer))for(let j=0;j<x.__webglFramebuffer.length;j++)i.deleteFramebuffer(x.__webglFramebuffer[j]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let j=0;j<x.__webglColorRenderbuffer.length;j++)x.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[j]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const te=A.textures;for(let j=0,re=te.length;j<re;j++){const he=n.get(te[j]);he.__webglTexture&&(i.deleteTexture(he.__webglTexture),a.memory.textures--),n.remove(te[j])}n.remove(A)}let W=0;function Q(){W=0}function ae(){return W}function xe(A){W=A}function ke(){const A=W;return A>=s.maxTextures&&He("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,A}function q(A){const x=[];return x.push(A.wrapS),x.push(A.wrapT),x.push(A.wrapR||0),x.push(A.magFilter),x.push(A.minFilter),x.push(A.anisotropy),x.push(A.internalFormat),x.push(A.format),x.push(A.type),x.push(A.generateMipmaps),x.push(A.mipmapsAutoUpdate),x.push(A.premultiplyAlpha),x.push(A.flipY),x.push(A.unpackAlignment),x.push(A.colorSpace),x.join()}function le(A,x){const k=n.get(A);if(A.isVideoTexture&&it(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&k.__version!==A.version){const te=A.image;if(te===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{bt(k,A,x);return}}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+x)}function Me(A,x){const k=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){bt(k,A,x);return}else A.isExternalTexture&&(k.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+x)}function Ae(A,x){const k=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){bt(k,A,x);return}t.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+x)}function pe(A,x){const k=n.get(A);if(A.version>0&&k.__version!==A.version){an(k,A,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+x)}const Ue={[Ds]:i.REPEAT,[Jn]:i.CLAMP_TO_EDGE,[qa]:i.MIRRORED_REPEAT},mt={[At]:i.NEAREST,[ra]:i.NEAREST_MIPMAP_NEAREST,[Vl]:i.NEAREST_MIPMAP_LINEAR,[zt]:i.LINEAR,[Rf]:i.LINEAR_MIPMAP_NEAREST,[ls]:i.LINEAR_MIPMAP_LINEAR},Le={[Df]:i.NEVER,[Ch]:i.ALWAYS,[If]:i.LESS,[Ah]:i.LEQUAL,[Uf]:i.EQUAL,[Rh]:i.GEQUAL,[Nf]:i.GREATER,[Ff]:i.NOTEQUAL};function je(A,x){let k=x.magFilter,te=x.minFilter;if(x.type===dn&&x.format!==ii&&x.format!==Kn&&e.has("OES_texture_float_linear")===!1&&((k!==At||te!==At&&te!==ra)&&jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),k=At,te=te!==At&&te!==zt&&x.mipmaps.length>0?ra:At),i.texParameteri(A,i.TEXTURE_WRAP_S,Ue[x.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Ue[x.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Ue[x.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,mt[k]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,mt[te]),x.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Le[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===At||x.minFilter!==Vl&&x.minFilter!==ls||x.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const j=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function ut(A,x){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,x.addEventListener("dispose",P),D(x));const te=x.source;let j=d.get(te);j===void 0&&(j={},d.set(te,j));const re=q(x);if(re!==A.__cacheKey){j[re]===void 0&&(j[re]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,k=!0),j[re].usedTimes++;const he=j[A.__cacheKey];he!==void 0&&(j[A.__cacheKey].usedTimes--,he.usedTimes===0&&O(x)),A.__cacheKey=re,A.__webglTexture=j[re].texture}return k}function $e(A,x,k){return Math.floor(Math.floor(A/k)/x)}function Ct(A,x,k,te){const re=A.updateRanges;if(re.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,k,te,x.data);else{re.sort((Se,L)=>Se.start-L.start);let he=0;for(let Se=1;Se<re.length;Se++){const L=re[he],$=re[Se],ne=L.start+L.count,se=$e($.start,x.width,4),de=$e(L.start,x.width,4);$.start<=ne+1&&se===de&&$e($.start+$.count-1,x.width,4)===se?L.count=Math.max(L.count,$.start+$.count-L.start):(++he,re[he]=$)}re.length=he+1;const Y=t.getParameter(i.UNPACK_ROW_LENGTH),K=t.getParameter(i.UNPACK_SKIP_PIXELS),oe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let Se=0,L=re.length;Se<L;Se++){const $=re[Se],ne=Math.floor($.start/4),se=Math.ceil($.count/4),de=ne%x.width,me=Math.floor(ne/x.width),Ie=se,ie=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,me),t.texSubImage2D(i.TEXTURE_2D,0,de,me,Ie,ie,k,te,x.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Y),t.pixelStorei(i.UNPACK_SKIP_PIXELS,K),t.pixelStorei(i.UNPACK_SKIP_ROWS,oe)}}function bt(A,x,k){let te=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(te=i.TEXTURE_3D);const j=ut(A,x),re=x.source;t.bindTexture(te,A.__webglTexture,i.TEXTURE0+k);const he=n.get(re);if(re.version!==he.__version||j===!0){if(t.activeTexture(i.TEXTURE0+k),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){const ie=et.getPrimaries(et.workingColorSpace),ze=x.colorSpace===fi?null:et.getPrimaries(x.colorSpace),we=x.colorSpace===fi||ie===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let K=M(x.image,!1,s.maxTextureSize);K=Re(x,K);const oe=r.convert(x.format,x.colorSpace),Se=r.convert(x.type);let L=b(x.internalFormat,oe,Se,x.normalized,x.colorSpace,x.isVideoTexture);je(te,x);let $;const ne=x.mipmaps,se=x.isVideoTexture!==!0,de=he.__version===void 0||j===!0,me=re.dataReady,Ie=y(x,K);if(x.isDepthTexture)L=m(x.format===Kn,x.type),de&&(se?t.texStorage2D(i.TEXTURE_2D,1,L,K.width,K.height):t.texImage2D(i.TEXTURE_2D,0,L,K.width,K.height,0,oe,Se,null));else if(x.isDataTexture)if(ne.length>0){se&&de&&t.texStorage2D(i.TEXTURE_2D,Ie,L,ne[0].width,ne[0].height);for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,Se,$.data):t.texImage2D(i.TEXTURE_2D,ie,L,$.width,$.height,0,oe,Se,$.data);x.generateMipmaps=!1}else se?(de&&t.texStorage2D(i.TEXTURE_2D,Ie,L,K.width,K.height),me&&Ct(x,K,oe,Se)):t.texImage2D(i.TEXTURE_2D,0,L,K.width,K.height,0,oe,Se,K.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){se&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,L,ne[0].width,ne[0].height,K.depth);for(let ie=0,ze=ne.length;ie<ze;ie++)if($=ne[ie],x.format!==Bn)if(oe!==null)if(se){if(me)if(x.layerUpdates.size>0){const we=_c($.width,$.height,x.format,x.type);for(const ge of x.layerUpdates){const Ve=$.data.subarray(ge*we/$.data.BYTES_PER_ELEMENT,(ge+1)*we/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,ge,$.width,$.height,1,oe,Ve)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,$.width,$.height,K.depth,oe,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ie,L,$.width,$.height,K.depth,0,$.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ie,0,0,0,$.width,$.height,K.depth,oe,Se,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ie,L,$.width,$.height,K.depth,0,oe,Se,$.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{se&&de&&t.texStorage2D(i.TEXTURE_2D,Ie,L,ne[0].width,ne[0].height);for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],x.format!==Bn?oe!==null?se?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,$.data):t.compressedTexImage2D(i.TEXTURE_2D,ie,L,$.width,$.height,0,$.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,$.width,$.height,oe,Se,$.data):t.texImage2D(i.TEXTURE_2D,ie,L,$.width,$.height,0,oe,Se,$.data)}else if(x.isDataArrayTexture)if(se){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,L,K.width,K.height,K.depth),me)if(x.layerUpdates.size>0){const ie=_c(K.width,K.height,x.format,x.type);for(const ze of x.layerUpdates){const we=K.data.subarray(ze*ie/K.data.BYTES_PER_ELEMENT,(ze+1)*ie/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,K.width,K.height,1,oe,Se,we)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,oe,Se,K.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,L,K.width,K.height,K.depth,0,oe,Se,K.data);else if(x.isData3DTexture)se?(de&&t.texStorage3D(i.TEXTURE_3D,Ie,L,K.width,K.height,K.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,oe,Se,K.data)):t.texImage3D(i.TEXTURE_3D,0,L,K.width,K.height,K.depth,0,oe,Se,K.data);else if(x.isFramebufferTexture){if(de)if(se)t.texStorage2D(i.TEXTURE_2D,Ie,L,K.width,K.height);else{let ie=K.width,ze=K.height;for(let we=0;we<Ie;we++)t.texImage2D(i.TEXTURE_2D,we,L,ie,ze,0,oe,Se,null),ie>>=1,ze>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const ie=i.canvas;if(ie.getAttribute("content")!=="drawable"&&ie.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==ie){ie.appendChild(K),h.add(x),ie.onpaint=Ve=>{const Pt=Ve.changedElements;for(const Sn of h)Pt.includes(Sn.image)&&(Sn.needsUpdate=!0)},ie.requestPaint();return}let ze;try{ze=ie.getElementImageDefaultSize(K)}catch(Ve){if(Ve.name!=="InvalidStateError")throw Ve;ie.requestPaint();return}const we=Math.ceil(ze.width),ge=Math.ceil(ze.height);if(we===0||ge===0)return;(de||A.__width!==we||A.__height!==ge)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,we,ge,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=we,A.__height=ge),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,K,{width:we,height:ge}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ne.length>0){if(se&&de){const ie=Fe(ne[0]);t.texStorage2D(i.TEXTURE_2D,Ie,L,ie.width,ie.height)}for(let ie=0,ze=ne.length;ie<ze;ie++)$=ne[ie],se?me&&t.texSubImage2D(i.TEXTURE_2D,ie,0,0,oe,Se,$):t.texImage2D(i.TEXTURE_2D,ie,L,oe,Se,$);x.generateMipmaps=!1}else if(se){if(de){const ie=Fe(K);t.texStorage2D(i.TEXTURE_2D,Ie,L,ie.width,ie.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe,Se,K)}else t.texImage2D(i.TEXTURE_2D,0,L,oe,Se,K);T(x)&&x.mipmapsAutoUpdate===!0&&E(te),he.__version=re.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function an(A,x,k){if(x.image.length!==6)return;const te=ut(A,x),j=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+k);const re=n.get(j);if(j.version!==re.__version||te===!0){t.activeTexture(i.TEXTURE0+k);const he=et.getPrimaries(et.workingColorSpace),Y=x.colorSpace===fi?null:et.getPrimaries(x.colorSpace),K=x.colorSpace===fi||he===Y?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);const oe=x.isCompressedTexture||x.image[0].isCompressedTexture,Se=x.image[0]&&x.image[0].isDataTexture,L=[];for(let ge=0;ge<6;ge++)!oe&&!Se?L[ge]=M(x.image[ge],!0,s.maxCubemapSize):L[ge]=Se?x.image[ge].image:x.image[ge],L[ge]=Re(x,L[ge]);const $=L[0],ne=r.convert(x.format,x.colorSpace),se=r.convert(x.type);let de=b(x.internalFormat,ne,se,x.normalized,x.colorSpace);const me=x.isVideoTexture!==!0,Ie=re.__version===void 0||te===!0,ie=j.dataReady;let ze=y(x,$);je(i.TEXTURE_CUBE_MAP,x);let we;if(x.isDepthTexture){if(de=m(x.format===Kn,x.type),Ie)if(me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,de,$.width,$.height);else for(let ge=0;ge<6;ge++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,$.width,$.height,0,ne,se,null)}else if(oe){me&&Ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,$.width,$.height);for(let ge=0;ge<6;ge++){we=L[ge].mipmaps;for(let Ve=0;Ve<we.length;Ve++){const Pt=we[Ve];x.format!==Bn?ne!==null?me?ie&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Pt.width,Pt.height,ne,Pt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Pt.width,Pt.height,0,Pt.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,0,0,Pt.width,Pt.height,ne,se,Pt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve,de,Pt.width,Pt.height,0,ne,se,Pt.data)}}}else{if(we=x.mipmaps,me&&Ie){we.length>0&&ze++;const ge=Fe(L[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,de,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(Se){me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,L[ge].width,L[ge].height,ne,se,L[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,L[ge].width,L[ge].height,0,ne,se,L[ge].data);for(let Ve=0;Ve<we.length;Ve++){const Sn=we[Ve].image[ge].image;me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,Sn.width,Sn.height,ne,se,Sn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,Sn.width,Sn.height,0,ne,se,Sn.data)}}else{me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,ne,se,L[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,ne,se,L[ge]);for(let Ve=0;Ve<we.length;Ve++){const Pt=we[Ve];me?ie&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,0,0,ne,se,Pt.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ve+1,de,ne,se,Pt.image[ge])}}}T(x)&&x.mipmapsAutoUpdate===!0&&E(i.TEXTURE_CUBE_MAP),re.__version=j.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function ft(A,x,k,te,j,re){const he=r.convert(k.format,k.colorSpace),Y=r.convert(k.type),K=b(k.internalFormat,he,Y,k.normalized,k.colorSpace),oe=n.get(x),Se=n.get(k);if(Se.__renderTarget=x,!oe.__hasExternalTextures){const L=Math.max(1,x.width>>re),$=Math.max(1,x.height>>re);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?t.texImage3D(j,re,K,L,$,x.depth,0,he,Y,null):t.texImage2D(j,re,K,L,$,0,he,Y,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),ee(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,j,Se.__webglTexture,0,Pe(x)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,j,Se.__webglTexture,re),t.bindFramebuffer(i.FRAMEBUFFER,null)}function on(A,x,k){if(i.bindRenderbuffer(i.RENDERBUFFER,A),x.depthBuffer){const te=x.depthTexture,j=te&&te.isDepthTexture?te.type:null,re=m(x.stencilBuffer,j),he=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ee(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(x),re,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(x),re,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,re,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,he,i.RENDERBUFFER,A)}else{const te=x.textures;for(let j=0;j<te.length;j++){const re=te[j],he=r.convert(re.format,re.colorSpace),Y=r.convert(re.type),K=b(re.internalFormat,he,Y,re.normalized,re.colorSpace);ee(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(x),K,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(x),K,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,K,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Rt(A,x,k){const te=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const j=n.get(x.depthTexture);j.__renderTarget=x;const re=te?x.depthTexture.image[0]:x.depthTexture.image;(!j.__webglTexture||re.width!==x.width||re.height!==x.height)&&(re.width=x.width,re.height=x.height,x.depthTexture.needsUpdate=!0),te?pe(x.depthTexture,0):le(x.depthTexture,0);const he=j.__webglTexture,Y=Pe(x),K=te?i.TEXTURE_CUBE_MAP_POSITIVE_X+k:i.TEXTURE_2D,oe=x.depthTexture.format===Kn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===ii)ee(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,K,he,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,oe,K,he,0);else if(x.depthTexture.format===Kn)ee(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,K,he,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,oe,K,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Lt(A){const x=n.get(A),k=A.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==A.depthTexture){const te=A.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),te){const j=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,te.removeEventListener("dispose",j)};te.addEventListener("dispose",j),x.__depthDisposeCallback=j}x.__boundDepthTexture=te}if(A.depthTexture&&!x.__autoAllocateDepthBuffer)if(k)for(let te=0;te<6;te++)Rt(x.__webglFramebuffer[te],A,te);else A.texture.mipmaps.length>0?Rt(x.__webglFramebuffer[0],A,0):Rt(x.__webglFramebuffer,A,0);else if(k){x.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[te]),x.__webglDepthbuffer[te]===void 0)x.__webglDepthbuffer[te]=i.createRenderbuffer(),on(x.__webglDepthbuffer[te],A,!1);else{const j=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=x.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,re)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),on(x.__webglDepthbuffer,A,!1);else{const j=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ot(A,x,k){const te=n.get(A);x!==void 0&&ft(te.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&Lt(A)}function Qt(A){const x=A.texture,k=n.get(A),te=n.get(x);A.addEventListener("dispose",N),D(A);const j=A.textures,re=A.isWebGLCubeRenderTarget===!0,he=j.length>1;if(he||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=x.version,a.memory.textures++),re){k.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0){k.__webglFramebuffer[Y]=[];for(let K=0;K<x.mipmaps.length;K++)k.__webglFramebuffer[Y][K]=i.createFramebuffer()}else k.__webglFramebuffer[Y]=i.createFramebuffer()}else{if(x.mipmaps.length>0){k.__webglFramebuffer=[];for(let Y=0;Y<x.mipmaps.length;Y++)k.__webglFramebuffer[Y]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(he)for(let Y=0,K=j.length;Y<K;Y++){const oe=n.get(j[Y]);oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&ee(A)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let Y=0;Y<j.length;Y++){const K=j[Y];k.__webglColorRenderbuffer[Y]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[Y]);const oe=r.convert(K.format,K.colorSpace),Se=r.convert(K.type),L=b(K.internalFormat,oe,Se,K.normalized,K.colorSpace,A.isXRRenderTarget===!0),$=Pe(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,L,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Y,i.RENDERBUFFER,k.__webglColorRenderbuffer[Y])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),on(k.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(re){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),je(i.TEXTURE_CUBE_MAP,x);for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)ft(k.__webglFramebuffer[Y][K],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,K);else ft(k.__webglFramebuffer[Y],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);T(x)?E(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(he){for(let Y=0,K=j.length;Y<K;Y++){const oe=j[Y],Se=n.get(oe);let L=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(L=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(L,Se.__webglTexture),je(L,oe),ft(k.__webglFramebuffer,A,oe,i.COLOR_ATTACHMENT0+Y,L,0),T(oe)&&E(L)}t.unbindTexture()}else{let Y=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Y=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Y,te.__webglTexture),je(Y,x),x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)ft(k.__webglFramebuffer[K],A,x,i.COLOR_ATTACHMENT0,Y,K);else ft(k.__webglFramebuffer,A,x,i.COLOR_ATTACHMENT0,Y,0);T(x)?E(Y):x.mipmaps.length>0&&i.texParameteri(Y,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&Lt(A)}function w(A){const x=A.textures;for(let k=0,te=x.length;k<te;k++){const j=x[k];if(T(j)&&j.mipmapsAutoUpdate===!0){const re=R(A),he=n.get(j).__webglTexture;t.bindTexture(re,he),E(re),t.unbindTexture()}}}const ce=[];function Ee(A){if(A.samples>0){if(ee(A)===!1){const x=A.textures,k=A.width,te=A.height;let j=i.COLOR_BUFFER_BIT;const re=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=n.get(A),Y=x.length>1;if(Y)for(let oe=0;oe<x.length;oe++)t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let oe=0;oe<x.length;oe++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),Y){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,he.__webglColorRenderbuffer[oe]);const Se=n.get(x[oe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,k,te,0,0,k,te,j,i.NEAREST),l===!0&&(ce.length=0,ce.push(i.COLOR_ATTACHMENT0+oe),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&ce.push(re),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ce))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Y)for(let oe=0;oe<x.length;oe++){t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,he.__webglColorRenderbuffer[oe]);const Se=n.get(x[oe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){const x=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function Pe(A){return Math.min(s.maxSamples,A.samples)}function ee(A){const x=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function it(A){const x=a.render.frame;u.get(A)!==x&&(u.set(A,x),A.update())}function Re(A,x){const k=A.colorSpace,te=A.format,j=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==en&&k!==fi&&(et.getTransfer(k)===ct?(te!==Bn||j!==fn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):rt("WebGLTextures: Unsupported texture color space:",k)),x}function Fe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=ke,this.resetTextureUnits=Q,this.getTextureUnits=ae,this.setTextureUnits=xe,this.setTexture2D=le,this.setTexture2DArray=Me,this.setTexture3D=Ae,this.setTextureCube=pe,this.rebindTextures=Ot,this.setupRenderTarget=Qt,this.updateRenderTargetMipmap=w,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=ft,this.useMultisampledRTT=ee,this.dispose=V}function pg(i,e){function t(n,s=fi){let r;const a=et.getTransfer(s);if(n===fn)return i.UNSIGNED_BYTE;if(n===Zo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===$o)return i.UNSIGNED_SHORT_5_5_5_1;if(n===yh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Eh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Sh)return i.BYTE;if(n===bh)return i.SHORT;if(n===Is)return i.UNSIGNED_SHORT;if(n===Wo)return i.INT;if(n===Gn)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===Xn)return i.HALF_FLOAT;if(n===Th)return i.ALPHA;if(n===wh)return i.RGB;if(n===Bn)return i.RGBA;if(n===ii)return i.DEPTH_COMPONENT;if(n===Kn)return i.DEPTH_STENCIL;if(n===qo)return i.RED;if(n===Yo)return i.RED_INTEGER;if(n===Ui)return i.RG;if(n===Qo)return i.RG_INTEGER;if(n===Ko)return i.RGBA_INTEGER;if(n===Rr||n===Cr||n===Lr||n===Pr)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Rr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Rr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Cr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Pr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ya||n===Qa||n===Ka||n===Ja)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ya)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Qa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ja)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ja||n===eo||n===to||n===no||n===io||n===Fr||n===so)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ja||n===eo)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===to)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===no)return r.COMPRESSED_R11_EAC;if(n===io)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Fr)return r.COMPRESSED_RG11_EAC;if(n===so)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ro||n===ao||n===oo||n===lo||n===co||n===ho||n===uo||n===fo||n===po||n===mo||n===go||n===_o||n===vo||n===xo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ro)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ao)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===oo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===lo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===co)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ho)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===uo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===po)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===mo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===go)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_o)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===vo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===xo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Mo||n===So||n===bo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Mo)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===So)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===bo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===yo||n===Eo||n===Or||n===To)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===yo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Eo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Or)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===To)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===cs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const mg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,gg=`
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

}`;class _g{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new zh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Ln({vertexShader:mg,fragmentShader:gg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pn(new us(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class vg extends Fi{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,f=null,d=null,g=null;const v=typeof XRWebGLBinding<"u",_=new _g,p={},M=t.getContextAttributes();let T=null,E=null;const R=[],b=[],m=new Be;let y=null,D=null;const C=new An;C.viewport=new St;const P=new An;P.viewport=new St;const N=[C,P],U=new wd;let F=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let le=R[q];return le===void 0&&(le=new ga,R[q]=le),le.getTargetRaySpace()},this.getControllerGrip=function(q){let le=R[q];return le===void 0&&(le=new ga,R[q]=le),le.getGripSpace()},this.getHand=function(q){let le=R[q];return le===void 0&&(le=new ga,R[q]=le),le.getHandSpace()};function Z(q){const le=b.indexOf(q.inputSource);if(le===-1)return;const Me=R[le];Me!==void 0&&(Me.update(q.inputSource,q.frame,c||a),Me.dispatchEvent({type:q.type,data:q.inputSource}))}function O(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",J);for(let q=0;q<R.length;q++){const le=b[q];le!==null&&(b[q]=null,R[q].disconnect(le))}F=null,V=null,_.reset();for(const q in p)delete p[q];if(e.setRenderTarget(T),d=null,f=null,h=null,s=null,E=null,ke.stop(),n.isPresenting=!1,e.setPixelRatio(y),e.setSize(m.width,m.height,!1),D!==null){const q=D.camera;q.fov=D.fov,q.zoom=D.zoom,q.updateProjectionMatrix(),D=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",O),s.addEventListener("inputsourceschange",J),M.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Ae=null,pe=null;M.depth&&(pe=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=M.stencil?Kn:ii,Ae=M.stencil?cs:Gn);const Ue={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Ue),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),E=new zn(f.textureWidth,f.textureHeight,{format:Bn,type:fn,depthTexture:new hs(f.textureWidth,f.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const Me={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Me),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),E=new zn(d.framebufferWidth,d.framebufferHeight,{format:Bn,type:fn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ke.setContext(s),ke.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function J(q){for(let le=0;le<q.removed.length;le++){const Me=q.removed[le],Ae=b.indexOf(Me);Ae>=0&&(b[Ae]=null,R[Ae].disconnect(Me))}for(let le=0;le<q.added.length;le++){const Me=q.added[le];let Ae=b.indexOf(Me);if(Ae===-1){for(let Ue=0;Ue<R.length;Ue++)if(Ue>=b.length){b.push(Me),Ae=Ue;break}else if(b[Ue]===null){b[Ue]=Me,Ae=Ue;break}if(Ae===-1)break}const pe=R[Ae];pe&&pe.connect(Me)}}function W(q,le){le===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(le.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let le=q.near,Me=q.far;_.texture!==null&&(_.depthNear>0&&(le=_.depthNear),_.depthFar>0&&(Me=_.depthFar)),U.near=P.near=C.near=le,U.far=P.far=C.far=Me,(F!==U.near||V!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),F=U.near,V=U.far),U.layers.mask=q.layers.mask|6,C.layers.mask=U.layers.mask&-5,P.layers.mask=U.layers.mask&-3;const Ae=q.parent,pe=U.cameras;W(U,Ae);for(let Ue=0;Ue<pe.length;Ue++)W(pe[Ue],Ae);U.projectionMatrix.copy(C.projectionMatrix),U.projectionMatrixInverse.copy(C.projectionMatrixInverse),D===null&&q.isPerspectiveCamera&&(D={camera:q,fov:q.fov,zoom:q.zoom}),Q(q,U,Ae)};function Q(q,le,Me){Me===null?q.matrix.copy(le.matrixWorld):(q.matrix.copy(Me.matrixWorld),q.matrix.invert(),q.matrix.multiply(le.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(le.projectionMatrix),q.projectionMatrixInverse.copy(le.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ao*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(q){l=q,f!==null&&(f.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(U)},this.getCameraTexture=function(q){return p[q]};let ae=null;function xe(q,le){if(u=le.getViewerPose(c||a),g=le,u!==null){const Me=u.views;d!==null&&(e.setRenderTargetFramebuffer(E,d.framebuffer),e.setRenderTarget(E));let Ae=!1;Me.length!==U.cameras.length&&(U.cameras.length=0,Ae=!0);for(let Le=0;Le<Me.length;Le++){const je=Me[Le];let ut=null;if(d!==null)ut=d.getViewport(je);else{const Ct=h.getViewSubImage(f,je);ut=Ct.viewport,Le===0&&(e.setRenderTargetTextures(E,Ct.colorTexture,Ct.depthStencilTexture),e.setRenderTarget(E))}let $e=N[Le];$e===void 0&&($e=new An,$e.layers.enable(Le),$e.viewport=new St,N[Le]=$e),$e.matrix.fromArray(je.transform.matrix),$e.matrix.decompose($e.position,$e.quaternion,$e.scale),$e.projectionMatrix.fromArray(je.projectionMatrix),$e.projectionMatrixInverse.copy($e.projectionMatrix).invert(),$e.viewport.set(ut.x,ut.y,ut.width,ut.height),Le===0&&(U.matrix.copy($e.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Ae===!0&&U.cameras.push($e)}const pe=s.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){h=n.getBinding();const Le=h.getDepthInformation(Me[0]);Le&&Le.isValid&&Le.texture&&_.init(Le,s.renderState)}if(pe&&pe.includes("camera-access")&&v){e.state.unbindTexture(),h=n.getBinding();for(let Le=0;Le<Me.length;Le++){const je=Me[Le].camera;if(je){let ut=p[je];ut||(ut=new zh,p[je]=ut);const $e=h.getCameraImage(je);ut.sourceTexture=$e}}}}for(let Me=0;Me<R.length;Me++){const Ae=b[Me],pe=R[Me];Ae!==null&&pe!==void 0&&pe.update(Ae,le,c||a)}ae&&ae(q,le),le.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:le}),g=null}const ke=new $h;ke.setAnimationLoop(xe),this.setAnimationLoop=function(q){ae=q},this.dispose=function(){}}}const xg=new ht,su=new Oe;su.set(-1,0,0,0,1,0,0,0,1);function Mg(i,e){function t(_,p){_.matrixAutoUpdate===!0&&_.updateMatrix(),p.value.copy(_.matrix)}function n(_,p){p.color.getRGB(_.fogColor.value,Vh(i)),p.isFog?(_.fogNear.value=p.near,_.fogFar.value=p.far):p.isFogExp2&&(_.fogDensity.value=p.density)}function s(_,p,M,T,E){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(_,p):p.isMeshLambertMaterial?(r(_,p),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(_,p),h(_,p)):p.isMeshPhongMaterial?(r(_,p),u(_,p),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(_,p),f(_,p),p.isMeshPhysicalMaterial&&d(_,p,E)):p.isMeshMatcapMaterial?(r(_,p),g(_,p)):p.isMeshDepthMaterial?r(_,p):p.isMeshDistanceMaterial?(r(_,p),v(_,p)):p.isMeshNormalMaterial?r(_,p):p.isLineBasicMaterial?(a(_,p),p.isLineDashedMaterial&&o(_,p)):p.isPointsMaterial?l(_,p,M,T):p.isSpriteMaterial?c(_,p):p.isShadowMaterial?(_.color.value.copy(p.color),_.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(_,p){_.opacity.value=p.opacity,p.color&&_.diffuse.value.copy(p.color),p.emissive&&_.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.bumpMap&&(_.bumpMap.value=p.bumpMap,t(p.bumpMap,_.bumpMapTransform),_.bumpScale.value=p.bumpScale,p.side===sn&&(_.bumpScale.value*=-1)),p.normalMap&&(_.normalMap.value=p.normalMap,t(p.normalMap,_.normalMapTransform),_.normalScale.value.copy(p.normalScale),p.side===sn&&_.normalScale.value.negate()),p.displacementMap&&(_.displacementMap.value=p.displacementMap,t(p.displacementMap,_.displacementMapTransform),_.displacementScale.value=p.displacementScale,_.displacementBias.value=p.displacementBias),p.emissiveMap&&(_.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,_.emissiveMapTransform)),p.specularMap&&(_.specularMap.value=p.specularMap,t(p.specularMap,_.specularMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest);const M=e.get(p),T=M.envMap,E=M.envMapRotation;T&&(_.envMap.value=T,_.envMapRotation.value.setFromMatrix4(xg.makeRotationFromEuler(E)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&_.envMapRotation.value.premultiply(su),_.reflectivity.value=p.reflectivity,_.ior.value=p.ior,_.refractionRatio.value=p.refractionRatio),p.lightMap&&(_.lightMap.value=p.lightMap,_.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,_.lightMapTransform)),p.aoMap&&(_.aoMap.value=p.aoMap,_.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,_.aoMapTransform))}function a(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform))}function o(_,p){_.dashSize.value=p.dashSize,_.totalSize.value=p.dashSize+p.gapSize,_.scale.value=p.scale}function l(_,p,M,T){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.size.value=p.size*M,_.scale.value=T*.5,p.map&&(_.map.value=p.map,t(p.map,_.uvTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function c(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.rotation.value=p.rotation,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function u(_,p){_.specular.value.copy(p.specular),_.shininess.value=Math.max(p.shininess,1e-4)}function h(_,p){p.gradientMap&&(_.gradientMap.value=p.gradientMap)}function f(_,p){_.metalness.value=p.metalness,p.metalnessMap&&(_.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,_.metalnessMapTransform)),_.roughness.value=p.roughness,p.roughnessMap&&(_.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,_.roughnessMapTransform)),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)}function d(_,p,M){_.ior.value=p.ior,p.diffuseRoughness>0&&(_.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(_.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,_.diffuseRoughnessMapTransform))),p.sheen>0&&(_.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),_.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(_.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,_.sheenColorMapTransform)),p.sheenRoughnessMap&&(_.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,_.sheenRoughnessMapTransform))),p.clearcoat>0&&(_.clearcoat.value=p.clearcoat,_.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(_.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,_.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(_.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===sn&&_.clearcoatNormalScale.value.negate())),p.dispersion>0&&(_.dispersion.value=p.dispersion),p.retroreflectivity>0&&(_.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(_.iridescence.value=p.iridescence,_.iridescenceIOR.value=p.iridescenceIOR,_.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,_.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(_.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,_.iridescenceMapTransform)),p.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),p.transmission>0&&(_.transmission.value=p.transmission,_.transmissionSamplerMap.value=M.texture,_.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(_.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,_.transmissionMapTransform)),_.thickness.value=p.thickness,p.thicknessMap&&(_.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=p.attenuationDistance,_.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(_.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(_.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=p.specularIntensity,_.specularColor.value.copy(p.specularColor),p.specularColorMap&&(_.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,_.specularColorMapTransform)),p.specularIntensityMap&&(_.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,_.specularIntensityMapTransform))}function g(_,p){p.matcap&&(_.matcap.value=p.matcap)}function v(_,p){const M=e.get(p).light;_.referencePosition.value.setFromMatrixPosition(M.matrixWorld),_.nearDistance.value=M.shadow.camera.near,_.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Sg(i,e,t,n){let s={},r={};function a(M,T){const E=T.program;n.uniformBlockBinding(M,E,s[M.id])}function o(M,T){let E=s[M.id];E===void 0&&(g(M),E=l(M),s[M.id]=E,M.addEventListener("dispose",_));const R=T.program;n.updateUBOMapping(M,R);const b=e.render.frame;r[M.id]!==b&&(c(M),r[M.id]=b)}function l(M){const T=i.createBuffer(),E=M.__size,R=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,E,R),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(M){const T=s[M.id],E=M.uniforms,R=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let b=0,m=E.length;b<m;b++){const y=E[b];if(Array.isArray(y))for(let D=0,C=y.length;D<C;D++)u(y[D],b,D,R);else u(y,b,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(M,T,E,R){if(f(M,T,E,R)===!0){const b=M.__offset,m=M.value;if(Array.isArray(m)){let y=0;for(let D=0;D<m.length;D++){const C=m[D],P=v(C,!0);h(C,M.__data,y),y+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(m,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,M.__data)}}function h(M,T,E){typeof M=="number"||typeof M=="boolean"?T[E]=M:M.isMatrix3?(T[E]=M.elements[0],T[E+1]=M.elements[1],T[E+2]=M.elements[2],T[E+3]=0,T[E+4]=M.elements[3],T[E+5]=M.elements[4],T[E+6]=M.elements[5],T[E+7]=0,T[E+8]=M.elements[6],T[E+9]=M.elements[7],T[E+10]=M.elements[8],T[E+11]=0):ArrayBuffer.isView(M)?T.set(M.subarray(0,T.length-E),E):M.toArray(T,E)}function f(M,T,E,R){const b=M.value,m=T+"_"+E;if(Array.isArray(b)){R[m]===void 0&&(R[m]=[]);const y=R[m];let D=!1;for(let C=0;C<b.length;C++)d(b[C],y,C)===!0&&(D=!0);return D}return d(b,R,m)}function d(M,T,E){if(T[E]===void 0)return typeof M=="number"||typeof M=="boolean"?T[E]=M:ArrayBuffer.isView(M)?T[E]=M.slice():T[E]=M.clone(),!0;{const R=T[E];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return T[E]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(R.equals(M)===!1)return R.copy(M),!0}}return!1}function g(M){const T=M.uniforms;let E=0;const R=16;for(let m=0,y=T.length;m<y;m++){const D=Array.isArray(T[m])?T[m]:[T[m]];for(let C=0,P=D.length;C<P;C++){const N=D[C],U=Array.isArray(N.value)?N.value:[N.value],F=Array.isArray(T[m])||Array.isArray(N.value);let V=E;for(let O=0,J=U.length;O<J;O++){const W=U[O],Q=v(W,F),ae=E%R,xe=ae%Q.boundary,ke=ae+xe;E+=xe,ke!==0&&R-ke<Q.storage&&(E+=R-ke),O===0&&(V=E),E+=Q.storage}const Z=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Z((E-V)/Float32Array.BYTES_PER_ELEMENT),N.__offset=V}}const b=E%R;return b>0&&(E+=R-b),M.__size=E,M.__cache={},this}function v(M,T){const E={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(E.boundary=4,E.storage=4):M.isVector2?(E.boundary=8,E.storage=8):M.isVector3||M.isColor?(E.boundary=16,E.storage=12):M.isVector4?(E.boundary=16,E.storage=16):M.isMatrix3?(E.boundary=16,E.storage=48):M.isMatrix4?(E.boundary=16,E.storage=64):M.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(E.boundary=16,E.storage=M.byteLength):He("WebGLRenderer: Unsupported uniform value type.",M),T===!0&&(E.boundary=16,E.storage=Math.ceil(E.storage/16)*16),E}function _(M){const T=M.target;T.removeEventListener("dispose",_),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function p(){for(const M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:p}}const bg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Nn=null;function yg(){return Nn===null&&(Nn=new Hh(bg,16,16,Ui,Xn),Nn.name="DFG_LUT",Nn.minFilter=zt,Nn.magFilter=zt,Nn.wrapS=Jn,Nn.wrapT=Jn,Nn.generateMipmaps=!1,Nn.needsUpdate=!0),Nn}class Eg{constructor(e={}){const{canvas:t=Hf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:d=fn}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;const v=d,_=new Set([Ko,Qo,Yo]),p=new Set([fn,Gn,Is,cs,Zo,$o]),M=new Uint32Array(4),T=new Int32Array(4),E={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,b=null;const m=[],y=[];let D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const C=this;let P=!1,N=null,U=null,F=null,V=null;this._outputColorSpace=vn;let Z=0,O=0,J=null,W=-1,Q=null;const ae=new St,xe=new St;let ke=null;const q=new Ze(0);let le=0,Me=t.width,Ae=t.height,pe=1,Ue=null,mt=null;const Le=new St(0,0,Me,Ae),je=new St(0,0,Me,Ae);let ut=!1;const $e=new Ns,Ct=new tl;let bt=!1,an=!1;const ft=new ht,on=new B,Rt=new St,Lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ot=!1;function Qt(){return J===null?pe:1}let w=n;function ce(S,I){return t.getContext(S,I)}let Ee,Pe,ee,it,Re,Fe,A,x,k,te,j,re,he,Y,K,oe,Se,L,$,ne,se,de,me;try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Go}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",ge,!1),w===null){const I="webgl2";if(w=ce(I,S),w===null)throw ce(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(S){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),rt("WebGLRenderer: "+S.message),S}function Ie(){Ee=new Am(w),Ee.init(),se=new pg(w,Ee),Pe=new gm(w,Ee,e,se),ee=new fg(w,Ee),Pe.reversedDepthBuffer&&f&&ee.buffers.depth.setReversed(!0),U=w.createFramebuffer(),F=w.createFramebuffer(),V=w.createFramebuffer(),it=new Lm(w),Re=new J1,Fe=new dg(w,Ee,ee,Re,Pe,se,it),A=new wm(C),x=new Rd(w),de=new pm(w,x),k=new Rm(w,x,it,de),te=new Dm(w,k,x,de,it),L=new Pm(w,Pe,Fe),K=new _m(Re),j=new K1(C,A,Ee,Pe,de,K),re=new Mg(C,Re),he=new eg,Y=new ag(Ee),Se=new dm(C,A,ee,te,g,l),oe=new ug(C,te,Pe),me=new Sg(w,it,Pe,ee),$=new mm(w,Ee,it),ne=new Cm(w,Ee,it),it.programs=j.programs,C.capabilities=Pe,C.extensions=Ee,C.properties=Re,C.renderLists=he,C.shadowMap=oe,C.state=ee,C.info=it}v!==fn&&(D=new Um(v,t.width,t.height,o,s,r));const ie=new vg(C,w);this.xr=ie,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){const S=Ee.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=Ee.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(S){S===void 0||S===pe||(pe=S,this.setSize(Me,Ae,!1))},this.getSize=function(S){return S.set(Me,Ae)},this.setSize=function(S,I,X=!0){if(ie.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=S,Ae=I,t.width=Math.floor(S*pe),t.height=Math.floor(I*pe),X===!0&&(t.style.width=S+"px",t.style.height=I+"px"),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,S,I)},this.getDrawingBufferSize=function(S){return S.set(Me*pe,Ae*pe).floor()},this.setDrawingBufferSize=function(S,I,X){Me=S,Ae=I,pe=X,t.width=Math.floor(S*X),t.height=Math.floor(I*X),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,S,I)},this.setEffects=function(S){if(v===fn){rt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let I=0;I<S.length;I++)if(S[I].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ae)},this.getViewport=function(S){return S.copy(Le)},this.setViewport=function(S,I,X,z){S.isVector4?Le.set(S.x,S.y,S.z,S.w):Le.set(S,I,X,z),ee.viewport(ae.copy(Le).multiplyScalar(Qt()).round())},this.getScissor=function(S){return S.copy(je)},this.setScissor=function(S,I,X,z){S.isVector4?je.set(S.x,S.y,S.z,S.w):je.set(S,I,X,z),ee.scissor(xe.copy(je).multiplyScalar(Qt()).round())},this.getScissorTest=function(){return ut},this.setScissorTest=function(S){ee.setScissorTest(ut=S)},this.setOpaqueSort=function(S){Ue=S},this.setTransparentSort=function(S){mt=S},this.getClearColor=function(S){return S.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(S=!0,I=!0,X=!0){let z=0;if(S){let G=!1;if(J!==null){const ue=J.texture.format;G=_.has(ue)}if(G){const ue=J.texture.type,be=p.has(ue),fe=Se.getClearColor(),ve=Se.getClearAlpha(),Ce=fe.r,Ne=fe.g,Qe=fe.b;be?(M[0]=Ce,M[1]=Ne,M[2]=Qe,M[3]=ve,w.clearBufferuiv(w.COLOR,0,M)):(T[0]=Ce,T[1]=Ne,T[2]=Qe,T[3]=ve,w.clearBufferiv(w.COLOR,0,T))}else z|=w.COLOR_BUFFER_BIT}I&&(z|=w.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(z|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&w.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),N=S},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),D!==null&&D.dispose(),Se.dispose(),he.dispose(),Y.dispose(),Fe.dispose(),Re.dispose(),A.dispose(),te.dispose(),k.dispose(),de.dispose(),me.dispose(),j.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",Sl),ie.removeEventListener("sessionend",bl),_i.stop()};function ze(S){S.preventDefault(),kr("WebGLRenderer: Context Lost."),P=!0}function we(){kr("WebGLRenderer: Context Restored."),P=!1;const S=it.autoReset,I=oe.enabled,X=oe.autoUpdate,z=oe.needsUpdate,G=oe.type;Ie(),it.autoReset=S,oe.enabled=I,oe.autoUpdate=X,oe.needsUpdate=z,oe.type=G}function ge(S){rt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Ve(S){const I=S.target;I.removeEventListener("dispose",Ve),Pt(I)}function Pt(S){Sn(S),Re.remove(S)}function Sn(S){const I=Re.get(S).programs;I!==void 0&&(I.forEach(function(X){j.releaseProgram(X)}),(S.isShaderMaterial||S.isNodeMaterial)&&j.releaseShaderCache(S))}this.renderBufferDirect=function(S,I,X,z,G,ue){I===null&&(I=Lt);const be=G.isMesh&&G.matrixWorld.determinantAffine()<0,fe=Tu(S,I,X,z,G);ee.setMaterial(z,be);let ve=X.index,Ce=1;if(z.wireframe===!0){if(ve=k.getWireframeAttribute(X),ve===void 0)return;Ce=2}const Ne=X.drawRange,Qe=X.attributes.position;let Te=Ne.start*Ce,qe=(Ne.start+Ne.count)*Ce;ue!==null&&(Te=Math.max(Te,ue.start*Ce),qe=Math.min(qe,(ue.start+ue.count)*Ce)),ve!==null?(Te=Math.max(Te,0),qe=Math.min(qe,ve.count)):Qe!=null&&(Te=Math.max(Te,0),qe=Math.min(qe,Qe.count));const Tt=qe-Te;if(Tt<0||Tt===1/0)return;de.setup(G,z,fe,X,ve);let gt,dt=$;if(ve!==null&&(gt=x.get(ve),dt=ne,dt.setIndex(gt)),G.isMesh)z.wireframe===!0?(ee.setLineWidth(z.wireframeLinewidth*Qt()),dt.setMode(w.LINES)):dt.setMode(w.TRIANGLES);else if(G.isLine){let Gt=z.linewidth;Gt===void 0&&(Gt=1),ee.setLineWidth(Gt*Qt()),G.isLineSegments?dt.setMode(w.LINES):G.isLineLoop?dt.setMode(w.LINE_LOOP):dt.setMode(w.LINE_STRIP)}else G.isPoints?dt.setMode(w.POINTS):G.isSprite&&dt.setMode(w.TRIANGLES);if(G.isBatchedMesh)if(Ee.get("WEBGL_multi_draw"))dt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const Gt=G._multiDrawStarts,ye=G._multiDrawCounts,Kt=G._multiDrawCount,st=ve?x.get(ve).bytesPerElement:1,vi=Re.get(z).currentProgram.getUniforms();for(let Xt=0;Xt<Kt;Xt++)vi.setValue(w,"_gl_DrawID",Xt),dt.render(Gt[Xt]/st,ye[Xt])}else if(G.isInstancedMesh)dt.renderInstances(Te,Tt,G.count);else if(X.isInstancedBufferGeometry){const Gt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,ye=Math.min(X.instanceCount,Gt);dt.renderInstances(Te,Tt,ye)}else dt.render(Te,Tt)};function Ml(S,I,X,z){N!==null&&S.isNodeMaterial&&N.setObject(z,S),bt===!0&&K.setState(S,X,!1),S.transparent===!0&&S.side===Qn&&S.forceSinglePass===!1?(S.side=sn,S.needsUpdate=!0,ms(S,I,z),S.side=Di,S.needsUpdate=!0,ms(S,I,z),S.side=Qn):ms(S,I,z)}this.compile=function(S,I,X=null){X===null&&(X=S),N!==null&&N.renderStart(S,I,X),b=Y.get(X),b.init(I),y.push(b),X.traverseVisible(function(G){G.isLight&&G.layers.test(I.layers)&&(b.pushLight(G),G.castShadow&&b.pushShadow(G))}),S!==X&&S.traverseVisible(function(G){G.isLight&&G.layers.test(I.layers)&&(b.pushLight(G),G.castShadow&&b.pushShadow(G))}),b.setupLights(),N!==null&&N.updateLights(b.state.lightsArray),an=this.localClippingEnabled,bt=K.init(this.clippingPlanes,an),bt===!0&&K.setGlobalState(this.clippingPlanes,I),N!==null&&oe.render(b.state.shadowsArray,X,I);const z=new Set;return S.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const ue=G.material;if(ue)if(Array.isArray(ue))for(let be=0;be<ue.length;be++){const fe=ue[be];Ml(fe,X,I,G),z.add(fe)}else Ml(ue,X,I,G),z.add(ue)}),b=y.pop(),N!==null&&N.renderEnd(),z},this.compileAsync=function(S,I,X=null){const z=this.compile(S,I,X);return new Promise(G=>{function ue(){if(z.forEach(function(be){const ve=Re.get(be).currentProgram;(ve===void 0||ve.isReady())&&z.delete(be)}),z.size===0){G(S);return}setTimeout(ue,10)}Ee.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let Jr=null;function yu(S){Jr&&Jr(S)}function Sl(){_i.stop()}function bl(){_i.start()}const _i=new $h;_i.setAnimationLoop(yu),typeof self<"u"&&_i.setContext(self),this.setAnimationLoop=function(S){Jr=S,ie.setAnimationLoop(S),S===null?_i.stop():_i.start()},ie.addEventListener("sessionstart",Sl),ie.addEventListener("sessionend",bl),this.render=function(S,I){if(I!==void 0&&I.isCamera!==!0){rt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;N!==null&&N.renderStart(S,I);const X=ie.enabled===!0&&ie.isPresenting===!0,z=D!==null&&(J===null||X)&&D.begin(C,J);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(I),I=ie.getCamera()),S.isScene===!0&&S.onBeforeRender(C,S,I,J),b=Y.get(S,y.length),b.init(I),b.state.textureUnits=Fe.getTextureUnits(),y.push(b),ft.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?Ct.setFromArrayCamera(I):$e.setFromProjectionMatrix(ft,Cn,I.reversedDepth),an=this.localClippingEnabled,bt=K.init(this.clippingPlanes,an),R=he.get(S,m.length),R.init(),m.push(R),this.info.render.frame++,ie.enabled===!0&&ie.isPresenting===!0){const be=C.xr.getDepthSensingMesh();be!==null&&jr(be,I,-1/0,C.sortObjects)}jr(S,I,0,C.sortObjects),R.finish(),N!==null&&N.updateLights(b.state.lightsArray),C.sortObjects===!0&&R.sort(Ue,mt),Ot=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Ot&&Se.addToRenderList(R,S),this.info.autoReset===!0&&this.info.reset(),bt===!0&&K.beginShadows();const G=b.state.shadowsArray;if(oe.render(G,S,I),bt===!0&&K.endShadows(),(z&&D.hasRenderPass())===!1){const be=R.opaque,fe=R.transmissive;if(b.setupLights(),I.isArrayCamera){const ve=I.cameras;if(fe.length>0)for(let Ce=0,Ne=ve.length;Ce<Ne;Ce++){const Qe=ve[Ce];El(be,fe,S,Qe)}Ot&&Se.render(S);for(let Ce=0,Ne=ve.length;Ce<Ne;Ce++){const Qe=ve[Ce];yl(R,S,Qe,Qe.viewport)}}else fe.length>0&&El(be,fe,S,I),Ot&&Se.render(S),yl(R,S,I)}J!==null&&O===0&&(Fe.updateMultisampleRenderTarget(J),Fe.updateRenderTargetMipmap(J)),z&&D.end(C),S.isScene===!0&&S.onAfterRender(C,S,I),de.resetDefaultState(),W=-1,Q=null,y.pop(),y.length>0?(b=y[y.length-1],Fe.setTextureUnits(b.state.textureUnits),bt===!0&&K.setGlobalState(C.clippingPlanes,b.state.camera)):b=null,m.pop(),m.length>0?R=m[m.length-1]:R=null,N!==null&&N.renderEnd()};function jr(S,I,X,z){if(S.visible===!1)return;if(S.layers.test(I.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(I);else if(S.isLight)b.pushLight(S),S.castShadow&&b.pushShadow(S);else if(S.isSprite){const be=I.isArrayCamera?Ct:$e;if(!S.frustumCulled||S.intersectsFrustum(be)){z&&Rt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ft);const fe=te.update(S),ve=S.material;ve.visible&&R.push(S,fe,ve,X,Rt.z,null,I)}}else if(S.isMesh||S.isLine||S.isPoints){const be=I.isArrayCamera?Ct:$e;if(!S.frustumCulled||S.intersectsFrustum(be)){const fe=te.update(S),ve=S.material;if(z&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Rt.copy(S.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),Rt.copy(fe.boundingSphere.center)),Rt.applyMatrix4(S.matrixWorld).applyMatrix4(ft)),Array.isArray(ve)){const Ce=fe.groups;for(let Ne=0,Qe=Ce.length;Ne<Qe;Ne++){const Te=Ce[Ne],qe=ve[Te.materialIndex];qe&&qe.visible&&R.push(S,fe,qe,X,Rt.z,Te,I)}}else ve.visible&&R.push(S,fe,ve,X,Rt.z,null,I)}}}const ue=S.children;for(let be=0,fe=ue.length;be<fe;be++)jr(ue[be],I,X,z)}function yl(S,I,X,z){const{opaque:G,transmissive:ue,transparent:be}=S;b.setupLightsView(X),bt===!0&&K.setGlobalState(C.clippingPlanes,X),z&&ee.viewport(ae.copy(z)),G.length>0&&ks(G,I,X),ue.length>0&&ks(ue,I,X),be.length>0&&ks(be,I,X),ee.buffers.depth.setTest(!0),ee.buffers.depth.setMask(!0),ee.buffers.color.setMask(!0),ee.setPolygonOffset(!1)}function El(S,I,X,z){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[z.id]===void 0){const Te=Ee.has("EXT_color_buffer_half_float")||Ee.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[z.id]=new zn(1,1,{generateMipmaps:!0,type:Te?Xn:fn,minFilter:ls,samples:Math.max(4,Pe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:et.workingColorSpace})}const ue=b.state.transmissionRenderTarget[z.id],be=z.viewport||ae;ue.setSize(be.z*C.transmissionResolutionScale,be.w*C.transmissionResolutionScale);const fe=C.getRenderTarget(),ve=C.getActiveCubeFace(),Ce=C.getActiveMipmapLevel();C.setRenderTarget(ue),C.getClearColor(q),le=C.getClearAlpha(),le<1&&C.setClearColor(16777215,.5),C.clear(),Ot&&Se.render(X);const Ne=C.toneMapping;C.toneMapping=ti;const Qe=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),b.setupLightsView(z),bt===!0&&K.setGlobalState(C.clippingPlanes,z),ks(S,X,z),Fe.updateMultisampleRenderTarget(ue),Fe.updateRenderTargetMipmap(ue),Ee.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let qe=0,Tt=I.length;qe<Tt;qe++){const gt=I[qe],{object:dt,geometry:Gt,material:ye,group:Kt}=gt;if(ye.side===Qn&&dt.layers.test(z.layers)){const st=ye.side;ye.side=sn,ye.needsUpdate=!0,Tl(dt,X,z,Gt,ye,Kt),ye.side=st,ye.needsUpdate=!0,Te=!0}}Te===!0&&(Fe.updateMultisampleRenderTarget(ue),Fe.updateRenderTargetMipmap(ue))}C.setRenderTarget(fe,ve,Ce),C.setClearColor(q,le),Qe!==void 0&&(z.viewport=Qe),C.toneMapping=Ne}function ks(S,I,X){const z=I.isScene===!0?I.overrideMaterial:null;for(let G=0,ue=S.length;G<ue;G++){const be=S[G],{object:fe,geometry:ve,group:Ce}=be;let Ne=be.material;Ne.allowOverride===!0&&z!==null&&(Ne=z),fe.layers.test(X.layers)&&Tl(fe,I,X,ve,Ne,Ce)}}function Tl(S,I,X,z,G,ue){N!==null&&G.isNodeMaterial&&N.setObject(S,G),S.onBeforeRender(C,I,X,z,G,ue),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),G.onBeforeRender(C,I,X,z,S,ue),G.transparent===!0&&G.side===Qn&&G.forceSinglePass===!1?(G.side=sn,G.needsUpdate=!0,C.renderBufferDirect(X,I,z,G,S,ue),G.side=Di,G.needsUpdate=!0,C.renderBufferDirect(X,I,z,G,S,ue),G.side=Qn):C.renderBufferDirect(X,I,z,G,S,ue),S.onAfterRender(C,I,X,z,G,ue)}function wl(S){let I=0;for(const X of S)X.texture!==null&&I++;return I}function ms(S,I,X){I.isScene!==!0&&(I=Lt);const z=Re.get(S),G=b.state.lights,ue=b.state.shadowsArray,be=G.state.version,fe=j.getParameters(S,G.state,ue,I,X,b.state.lightProbeGridArray),ve=j.getProgramCacheKey(fe);let Ce=z.programs;z.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?I.environment:null,z.fog=I.fog;const Ne=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;z.envMap=A.get(S.envMap||z.environment,Ne),z.envMapRotation=z.environment!==null&&S.envMap===null?I.environmentRotation:S.envMapRotation,Ce===void 0&&(S.addEventListener("dispose",Ve),Ce=new Map,z.programs=Ce,z.programVariants=new Map);let Qe=Ce.get(ve);if(Qe!==void 0){if(z.currentProgram===Qe&&z.lightsStateVersion===be)return Rl(S,fe),Qe}else fe.uniforms=j.getUniforms(S),N!==null&&S.isNodeMaterial&&N.build(S,X,fe),S.onBeforeCompile(fe,C),Qe=j.acquireProgram(fe,ve),Ce.set(ve,Qe),z.uniforms=fe.uniforms;const Te=z.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Te.clippingPlanes=K.uniform),Rl(S,fe),z.needsLights=Au(S),z.lightsStateVersion=be,z.needsLights&&(Te.ambientLightColor.value=G.state.ambient,Te.sunLights.value=G.state.sun,Te.sunLightShadows.value=G.state.sunShadow,Te.directionalLights.value=G.state.directional,Te.directionalLightShadows.value=G.state.directionalShadow,Te.spotLights.value=G.state.spot,Te.spotLightShadows.value=G.state.spotShadow,Te.rectAreaLights.value=G.state.rectArea,Te.ltc_1.value=G.state.rectAreaLTC1,Te.ltc_2.value=G.state.rectAreaLTC2,Te.pointLights.value=G.state.point,Te.pointLightShadows.value=G.state.pointShadow,Te.hemisphereLights.value=G.state.hemi,Te.sunShadowMatrix.value=G.state.sunShadowMatrix,Te.sunShadowCascade.value=G.state.sunShadowCascade,Te.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Te.spotLightMatrix.value=G.state.spotLightMatrix,Te.spotLightMap.value=G.state.spotLightMap,Te.pointShadowMatrix.value=G.state.pointShadowMatrix),z.numLightProbeGrids=wl(b.state.lightProbeGridArray),z.currentProgram=Qe,z.uniformsList=null,Qe}function Eu(S,I,X,z,G){const ue=Re.get(S),be=ue.currentProgram.id+","+z+","+G;let fe=ue.programVariants.get(be);return fe===void 0?(fe=ms(S,I,X),ue.programVariants.set(be,fe)):(ue.currentProgram=fe,ue.uniformsList=null,ue.outputColorSpace=z,ue.toneMapping=G),fe}function Al(S){if(S.uniformsList===null){const I=S.currentProgram.getUniforms();S.uniformsList=Dr.seqWithValue(I.seq,S.uniforms)}return S.uniformsList}function Rl(S,I){const X=Re.get(S);X.outputColorSpace=I.outputColorSpace,X.batching=I.batching,X.batchingColor=I.batchingColor,X.instancing=I.instancing,X.instancingColor=I.instancingColor,X.instancingMorph=I.instancingMorph,X.skinning=I.skinning,X.morphTargets=I.morphTargets,X.morphNormals=I.morphNormals,X.morphColors=I.morphColors,X.morphTargetsCount=I.morphTargetsCount,X.numClippingPlanes=I.numClippingPlanes,X.numIntersection=I.numClipIntersection,X.vertexAlphas=I.vertexAlphas,X.vertexTangents=I.vertexTangents,X.toneMapping=I.toneMapping}function Tu(S,I,X,z,G){I.isScene!==!0&&(I=Lt),Fe.resetTextureUnits();const ue=I.fog,be=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?I.environment:null,fe=J===null?C.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:et.workingColorSpace,ve=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,Ce=A.get(z.envMap||be,ve),Ne=z.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Qe=!!X.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Te=!!X.morphAttributes.position,qe=!!X.morphAttributes.normal,Tt=!!X.morphAttributes.color;let gt=ti;z.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(gt=C.toneMapping);const dt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Gt=dt!==void 0?dt.length:0,ye=Re.get(z),Kt=b.state.lights;if(bt===!0&&(an===!0||S!==Q)){const vt=S===Q&&z.id===W;K.setState(z,S,vt)}let st=!1,vi=!1;z.version===ye.__version?ye.needsLights&&ye.lightsStateVersion!==Kt.state.version||G.isBatchedMesh&&ye.batching===!1||!G.isBatchedMesh&&ye.batching===!0||G.isBatchedMesh&&ye.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&ye.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&ye.instancing===!1||!G.isInstancedMesh&&ye.instancing===!0||G.isSkinnedMesh&&ye.skinning===!1||!G.isSkinnedMesh&&ye.skinning===!0||G.isInstancedMesh&&ye.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&ye.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&ye.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&ye.instancingMorph===!1&&G.morphTexture!==null||ye.envMap!==Ce||z.fog===!0&&ye.fog!==ue||ye.numClippingPlanes!==void 0&&(ye.numClippingPlanes!==K.numPlanes||ye.numIntersection!==K.numIntersection)||ye.vertexAlphas!==Ne||ye.vertexTangents!==Qe||ye.morphTargets!==Te||ye.morphNormals!==qe||ye.morphColors!==Tt||ye.morphTargetsCount!==Gt||ye.numLightProbeGrids!==wl(b.state.lightProbeGridArray)?st=!0:(ye.outputColorSpace!==fe||ye.toneMapping!==gt)&&(vi=!0):(st=!0,ye.__version=z.version);let Xt=ye.currentProgram;(st===!0||vi===!0)&&(Xt=vi===!0?Eu(z,I,G,fe,gt):ms(z,I,G),N&&z.isNodeMaterial&&N.onUpdateProgram(z,Xt,ye));let zs=!1,ai=!1,xi=!1;const nt=Xt.getUniforms(),Ht=ye.uniforms;if(ee.useProgram(Xt.program)&&(zs=!0,ai=!0,xi=!0),z.id!==W&&(W=z.id,ai=!0),zs||Q!==S){ee.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),nt.setValue(w,"projectionMatrix",S.projectionMatrix),nt.setValue(w,"viewMatrix",S.matrixWorldInverse);const It=nt.map.cameraPosition;It!==void 0&&It.setValue(w,on.setFromMatrixPosition(S.matrixWorld)),Pe.logarithmicDepthBuffer&&nt.setValue(w,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&nt.setValue(w,"isOrthographic",S.isOrthographicCamera===!0),Q!==S&&(Q=S,ai=!0,xi=!0)}if(ye.needsLights&&(Kt.state.sunShadowMap.length>0&&nt.setValue(w,"sunShadowMap",Kt.state.sunShadowMap,Fe),Kt.state.directionalShadowMap.length>0&&nt.setValue(w,"directionalShadowMap",Kt.state.directionalShadowMap,Fe),Kt.state.spotShadowMap.length>0&&nt.setValue(w,"spotShadowMap",Kt.state.spotShadowMap,Fe),Kt.state.pointShadowMap.length>0&&nt.setValue(w,"pointShadowMap",Kt.state.pointShadowMap,Fe)),G.isSkinnedMesh){nt.setOptional(w,G,"bindMatrix"),nt.setOptional(w,G,"bindMatrixInverse");const vt=G.skeleton;vt&&(vt.boneTexture===null&&vt.computeBoneTexture(),nt.setValue(w,"boneTexture",vt.boneTexture,Fe))}G.isBatchedMesh&&(nt.setOptional(w,G,"batchingTexture"),nt.setValue(w,"batchingTexture",G._matricesTexture,Fe),nt.setOptional(w,G,"batchingIdTexture"),nt.setValue(w,"batchingIdTexture",G._indirectTexture,Fe),nt.setOptional(w,G,"batchingColorTexture"),G._colorsTexture!==null&&nt.setValue(w,"batchingColorTexture",G._colorsTexture,Fe));const bn=X.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&L.update(G,X,Xt),(ai||ye.receiveShadow!==G.receiveShadow)&&(ye.receiveShadow=G.receiveShadow,nt.setValue(w,"receiveShadow",G.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&I.environment!==null&&(Ht.envMapIntensity.value=I.environmentIntensity),Ht.dfgLUT!==void 0&&(Ht.dfgLUT.value=yg()),ai){if(nt.setValue(w,"toneMappingExposure",C.toneMappingExposure),ye.needsLights&&wu(Ht,xi),ue&&z.fog===!0&&re.refreshFogUniforms(Ht,ue),re.refreshMaterialUniforms(Ht,z,pe,Ae,b.state.transmissionRenderTarget[S.id]),ye.needsLights&&ye.numLightProbeGrids>0){const vt=E;let It=0;for(const Pn of b.state.lightProbeGridArray)Pn.texture!==null&&(vt.textures[It]=Pn.texture,vt.min[It]=Pn.boundingBox.min,vt.max[It]=Pn.boundingBox.max,vt.resolution[It]=Pn.resolution,vt.intensity[It]=Pn.intensity,It++);for(const Pn in vt)vt[Pn].length=It;Ht.probesSH.value=vt.textures,Ht.probesMin.value=vt.min,Ht.probesMax.value=vt.max,Ht.probesResolution.value=vt.resolution,Ht.probesIntensity.value=vt.intensity}Dr.upload(w,Al(ye),Ht,Fe)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Dr.upload(w,Al(ye),Ht,Fe),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&nt.setValue(w,"center",G.center),nt.setValue(w,"modelViewMatrix",G.modelViewMatrix),nt.setValue(w,"normalMatrix",G.normalMatrix),nt.setValue(w,"modelMatrix",G.matrixWorld),z.uniformsGroups!==void 0){const vt=z.uniformsGroups;for(let It=0,Pn=vt.length;It<Pn;It++){const Ll=vt[It];me.update(Ll,Xt),me.bind(Ll,Xt)}}return Xt}function wu(S,I){S.ambientLightColor.needsUpdate=I,S.sunLights.needsUpdate=I,S.sunLightShadows.needsUpdate=I,S.directionalLights.needsUpdate=I,S.directionalLightShadows.needsUpdate=I,S.pointLights.needsUpdate=I,S.pointLightShadows.needsUpdate=I,S.spotLights.needsUpdate=I,S.spotLightShadows.needsUpdate=I,S.rectAreaLights.needsUpdate=I,S.hemisphereLights.needsUpdate=I}function Au(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return Z},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(S,I,X){const z=Re.get(S);z.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Re.get(S.texture).__webglTexture=I,Re.get(S.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:X,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,I){const X=Re.get(S);X.__webglFramebuffer=I,X.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(S,I=0,X=0){J=S,Z=I,O=X;let z=null,G=!1,ue=!1;if(S){const fe=Re.get(S);if(fe.__useDefaultFramebuffer!==void 0){ee.bindFramebuffer(w.FRAMEBUFFER,fe.__webglFramebuffer),ae.copy(S.viewport),xe.copy(S.scissor),ke=S.scissorTest,ee.viewport(ae),ee.scissor(xe),ee.setScissorTest(ke),W=-1;return}else if(fe.__webglFramebuffer===void 0)Fe.setupRenderTarget(S);else if(fe.__hasExternalTextures)Fe.rebindTextures(S,Re.get(S.texture).__webglTexture,Re.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Ne=S.depthTexture;if(fe.__boundDepthTexture!==Ne){if(Ne!==null&&Re.has(Ne)&&(S.width!==Ne.image.width||S.height!==Ne.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Fe.setupDepthRenderbuffer(S)}}const ve=S.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ue=!0);const Ce=Re.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ce[I])?z=Ce[I][X]:z=Ce[I],G=!0):S.samples>0&&Fe.useMultisampledRTT(S)===!1?z=Re.get(S).__webglMultisampledFramebuffer:Array.isArray(Ce)?z=Ce[X]:z=Ce,ae.copy(S.viewport),xe.copy(S.scissor),ke=S.scissorTest}else ae.copy(Le).multiplyScalar(pe).round(),xe.copy(je).multiplyScalar(pe).round(),ke=ut;if(X!==0&&(z=U),ee.bindFramebuffer(w.FRAMEBUFFER,z)&&ee.drawBuffers(S,z),ee.viewport(ae),ee.scissor(xe),ee.setScissorTest(ke),G){const fe=Re.get(S.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+I,fe.__webglTexture,X)}else if(ue){const fe=I;for(let ve=0;ve<S.textures.length;ve++){const Ce=Re.get(S.textures[ve]);w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0+ve,Ce.__webglTexture,X,fe)}}else if(S!==null&&X!==0){const fe=Re.get(S.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,fe.__webglTexture,X)}W=-1};function Cl(S){const I=Re.get(S);return(I.__readFormat!==S.format||I.__readType!==S.type)&&(I.__readFormat=S.format,I.__readType=S.type,I.__formatReadable=Pe.textureFormatReadable(S.format),I.__typeReadable=Pe.textureTypeReadable(S.type)),I}this.readRenderTargetPixels=function(S,I,X,z,G,ue,be,fe=0){if(!(S&&S.isWebGLRenderTarget)){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Re.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&be!==void 0&&(ve=ve[be]),Array.isArray(ve)&&(ve=ve[0]),ve){const Ce=ee.getBoundFramebuffer(w.READ_FRAMEBUFFER);ee.bindFramebuffer(w.READ_FRAMEBUFFER,ve);try{const Ne=S.textures[fe],Qe=Ne.format,Te=Ne.type;S.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+fe);const qe=Cl(Ne);if(qe.__formatReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(qe.__typeReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=S.width-z&&X>=0&&X<=S.height-G&&w.readPixels(I,X,z,G,se.convert(Qe),se.convert(Te),ue)}finally{ee.bindFramebuffer(w.READ_FRAMEBUFFER,Ce)}}},this.readRenderTargetPixelsAsync=async function(S,I,X,z,G,ue,be,fe=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Re.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&be!==void 0&&(ve=ve[be]),Array.isArray(ve)&&(ve=ve[0]),ve)if(I>=0&&I<=S.width-z&&X>=0&&X<=S.height-G){const Ce=ee.getBoundFramebuffer(w.READ_FRAMEBUFFER);ee.bindFramebuffer(w.READ_FRAMEBUFFER,ve);const Ne=S.textures[fe],Qe=Ne.format,Te=Ne.type;S.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+fe);const qe=Cl(Ne);if(qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Tt=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,Tt),w.bufferData(w.PIXEL_PACK_BUFFER,ue.byteLength,w.STREAM_READ),w.readPixels(I,X,z,G,se.convert(Qe),se.convert(Te),0),w.bindBuffer(w.PIXEL_PACK_BUFFER,null),ee.bindFramebuffer(w.READ_FRAMEBUFFER,Ce);const gt=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await Bf(w,gt,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,Tt),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,ue),w.bindBuffer(w.PIXEL_PACK_BUFFER,null),w.deleteBuffer(Tt),w.deleteSync(gt),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,I=null,X=0){const z=Math.pow(2,-X),G=Math.floor(S.image.width*z),ue=Math.floor(S.image.height*z),be=I!==null?I.x:0,fe=I!==null?I.y:0;Fe.setTexture2D(S,0),ee.activeTexture(w.TEXTURE0),w.copyTexSubImage2D(w.TEXTURE_2D,X,0,0,be,fe,G,ue),ee.unbindTexture()},this.copyTextureToTexture=function(S,I,X=null,z=null,G=0,ue=0){let be,fe,ve,Ce,Ne,Qe,Te,qe,Tt;const gt=S.isCompressedTexture?S.mipmaps[ue]:S.image;if(X!==null)be=X.max.x-X.min.x,fe=X.max.y-X.min.y,ve=X.isBox3?X.max.z-X.min.z:1,Ce=X.min.x,Ne=X.min.y,Qe=X.isBox3?X.min.z:0;else{const nt=Math.pow(2,-G);be=Math.floor(S.width*nt),fe=Math.floor(S.height*nt),S.isDataArrayTexture?ve=gt.depth:S.isData3DTexture?ve=Math.floor(gt.depth*nt):ve=1,Ce=0,Ne=0,Qe=0}z!==null?(Te=z.x,qe=z.y,Tt=z.z):(Te=0,qe=0,Tt=0);const dt=se.convert(I.format),Gt=se.convert(I.type);let ye;I.isData3DTexture?(Fe.setTexture3D(I,0),ye=w.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(Fe.setTexture2DArray(I,0),ye=w.TEXTURE_2D_ARRAY):(Fe.setTexture2D(I,0),ye=w.TEXTURE_2D),ee.activeTexture(w.TEXTURE0),ee.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,I.flipY),ee.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),ee.pixelStorei(w.UNPACK_ALIGNMENT,I.unpackAlignment);const Kt=ee.getParameter(w.UNPACK_ROW_LENGTH),st=ee.getParameter(w.UNPACK_IMAGE_HEIGHT),vi=ee.getParameter(w.UNPACK_SKIP_PIXELS),Xt=ee.getParameter(w.UNPACK_SKIP_ROWS),zs=ee.getParameter(w.UNPACK_SKIP_IMAGES);ee.pixelStorei(w.UNPACK_ROW_LENGTH,gt.width),ee.pixelStorei(w.UNPACK_IMAGE_HEIGHT,gt.height),ee.pixelStorei(w.UNPACK_SKIP_PIXELS,Ce),ee.pixelStorei(w.UNPACK_SKIP_ROWS,Ne),ee.pixelStorei(w.UNPACK_SKIP_IMAGES,Qe);const ai=S.isDataArrayTexture||S.isData3DTexture,xi=I.isDataArrayTexture||I.isData3DTexture;if(S.isDepthTexture){const nt=Re.get(S),Ht=Re.get(I),bn=Re.get(nt.__renderTarget),vt=Re.get(Ht.__renderTarget);ee.bindFramebuffer(w.READ_FRAMEBUFFER,bn.__webglFramebuffer),ee.bindFramebuffer(w.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let It=0;It<ve;It++)ai&&(w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Re.get(S).__webglTexture,G,Qe+It),w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Re.get(I).__webglTexture,ue,Tt+It)),w.blitFramebuffer(Ce,Ne,Ce+be,Ne+fe,Te,qe,Te+be,qe+fe,w.DEPTH_BUFFER_BIT,w.NEAREST);ee.bindFramebuffer(w.READ_FRAMEBUFFER,null),ee.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else if(G!==0||S.isRenderTargetTexture||Re.has(S)){const nt=Re.get(S),Ht=Re.get(I);ee.bindFramebuffer(w.READ_FRAMEBUFFER,F),ee.bindFramebuffer(w.DRAW_FRAMEBUFFER,V);for(let bn=0;bn<ve;bn++)ai?w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,nt.__webglTexture,G,Qe+bn):w.framebufferTexture2D(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,nt.__webglTexture,G),xi?w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Ht.__webglTexture,ue,Tt+bn):w.framebufferTexture2D(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ht.__webglTexture,ue),G!==0?w.blitFramebuffer(Ce,Ne,Ce+be,Ne+fe,Te,qe,Te+be,qe+fe,w.COLOR_BUFFER_BIT,w.NEAREST):xi?w.copyTexSubImage3D(ye,ue,Te,qe,Tt+bn,Ce,Ne,be,fe):w.copyTexSubImage2D(ye,ue,Te,qe,Ce,Ne,be,fe);ee.bindFramebuffer(w.READ_FRAMEBUFFER,null),ee.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else xi?S.isDataTexture||S.isData3DTexture?w.texSubImage3D(ye,ue,Te,qe,Tt,be,fe,ve,dt,Gt,gt.data):I.isCompressedArrayTexture?w.compressedTexSubImage3D(ye,ue,Te,qe,Tt,gt.width,gt.height,ve,dt,gt.data):w.texSubImage3D(ye,ue,Te,qe,Tt,be,fe,ve,dt,Gt,gt):S.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,ue,Te,qe,be,fe,dt,Gt,gt.data):S.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,ue,Te,qe,gt.width,gt.height,dt,gt.data):w.texSubImage2D(w.TEXTURE_2D,ue,Te,qe,be,fe,dt,Gt,gt);ee.pixelStorei(w.UNPACK_ROW_LENGTH,Kt),ee.pixelStorei(w.UNPACK_IMAGE_HEIGHT,st),ee.pixelStorei(w.UNPACK_SKIP_PIXELS,vi),ee.pixelStorei(w.UNPACK_SKIP_ROWS,Xt),ee.pixelStorei(w.UNPACK_SKIP_IMAGES,zs),ue===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&w.generateMipmap(ye),ee.unbindTexture()},this.initRenderTarget=function(S){Re.get(S).__webglFramebuffer===void 0&&Fe.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Fe.setTextureCube(S,0):S.isData3DTexture?Fe.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Fe.setTexture2DArray(S,0):Fe.setTexture2D(S,0),ee.unbindTexture()},this.resetState=function(){Z=0,O=0,J=null,ee.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}}function Tg(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new rn;l.morphTargetsRelative=o;let c=0;for(let u=0;u<i.length;++u){const h=i[u];let f=0,d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in h.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(h.attributes[g]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in h.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(h.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(h.morphAttributes[g]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=h.index.count;else if(h.attributes.position!==void 0)g=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,u),c+=g}}if(t){let u=0;const h=[];for(let f=0;f<i.length;++f){const d=i[f].index;for(let g=0;g<d.count;++g)h.push(d.getX(g)+u);u+=i[f].attributes.position.count}l.setIndex(h)}for(const u in r){const h=Bc(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,h)}for(const u in a){const h=a[u][0].length;if(h!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let f=0;f<h;++f){const d=[];for(let v=0;v<a[u].length;++v)d.push(a[u][v][f]);const g=Bc(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(g)}}}return l}function Bc(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const u=i[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const h=u.isInterleavedBufferAttribute?dn:u.gpuType;if(s===-1&&(s=h),s!==h)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}const a=new e(r),o=new Vn(a,t,n);let l=0;for(let c=0;c<i.length;++c){const u=i[c];if(u.isInterleavedBufferAttribute){const h=l/t;for(let f=0,d=u.count;f<d;f++)for(let g=0;g<t;g++){const v=u.getComponent(f,g);o.setComponent(f+h,g,v)}}else a.set(u.array,l);l+=u.count*t}return s!==void 0&&(o.gpuType=s),o}const wg=new Float64Array(1);new Int32Array(wg.buffer);const Et=Math.PI,tt=Et/2,Mn=2*Et,Ye=[-1,1],Io=36,Uo=92,ll=89,Ag=74,Rg=72,cl=85,_r={1:{sky:["#4AA4E6","#9AD5F7","#FFE4A3","#fffdf0","#d6ecfb"],fog:16111264,sand:14988404,cliff:[12343089,14248760,15238475,13196339,16101741],mesa:[12078628,13525302,14248760,15038276,16360543],far:[14248760,14383167],rocks:[11884081,14317893,13465415,15906935],cactus:[5408054,6003258,8960062,11784017],fence:[8471591,15314792,11956286],grass:[12951610,9932852]},2:{sky:["#3B9ED8","#7adeef","#FFE8B5","#fffdec","#b9e8ed"],fog:16771253,sand:15517576,cliff:[10705956,13204011,14654274,12086314,16763504],mesa:[10114332,11627047,13204011,14654274,15971933],far:[13204011,13863478],rocks:[9983269,14192951,11428913,16765824],cactus:[4681819,6723193,10009467,12834970],fence:[8537372,16764805,10708020],grass:[12232791,9672020]},3:{sky:["#5C6BC0","#F48FB1","#FFB74D","#ffdbc6","#e0848d"],fog:16764032,sand:14064226,cliff:[9318432,11944492,14048058,10699048,16752463],mesa:[8332826,9974818,11944492,14048058,16220232],far:[11944492,13127991],rocks:[8793893,13521715,11356982,16426848],cactus:[3756356,5731648,9545024,14466138],fence:[6565673,16756564,10048308],grass:[14850370,11691317]},4:{sky:["#374A7A","#E8824E","#FFD580","#ffc580","#bd6863"],fog:16766336,sand:12094819,cliff:[3617859,4867670,6380398,4734536,15243848],mesa:[3025720,4341328,4867670,6380398,15243848],far:[4867670,6380398],rocks:[3420221,6444906,5456980,15243848],cactus:[2373691,3825752,7836499,14988379],fence:[4599862,16297292,7751221],grass:[13931330,9786674]}},Ir=i=>"#"+i.toString(16).padStart(6,"0"),kc=[.24,.54,.81,.94,1],hl=[0,-1,1],zc=[-.28,.28],Cg=[-.42,0,.42],Lg=[-.5,-.18,.18,.5],Vc=[zc,zc,Cg,Lg,[-.48,.48]],Pg=[0,1.03,1.35,1.14,1.49],Gc=[-1.13,1.08],Xc=[.461,-.725],Dg=[.086,.494,1.415,1.874],ru=[.611,1.372],Vt=2367275,Hn=2042167,yt=4608872,Ut=10333889,Gr=14937848,ot=16436245,ri=14124838,lt=16776162,xn=5438207,Ig=9633655,ul=14427686,mn=i=>(i-1)*nn,as=i=>(i.visualLaneX??i.lane-1)*nn+(i.subX??0),ei=i=>i.kind==="evo_gate"||i.kind==="penalty_gate",Ni=i=>.5+.5*Math.sin(i*Mn*4),fl=i=>i.kind==="boss"?3.68:ei(i)?2.03:i.kind==="brute"?2.1:i.kind==="crystal"?1.72:i.kind==="zombie"?1.3:1.06;function au(i){const e=i.tutorial.targetEntityId;if(e!==null){for(const t of i.entities)if(t.id===e&&t.alive)return t}return null}const Je=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),cn=(i,e)=>(i%e+e)%e,Rn=(i,e,t)=>i+(e-i)*t;function We(i){const e=Math.sin(i*17.347+13.8)*49312.837;return e-Math.floor(e)}function Pi(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d",{willReadFrequently:!0}));const s=new pd(n);return s.colorSpace=en,s.anisotropy=i===256?4:1,s}function Ug(i,e){const t=i.createLinearGradient(0,0,0,260);t.addColorStop(0,e[0]),t.addColorStop(.56,e[1]),t.addColorStop(1,e[2]),i.fillStyle=t,i.fillRect(0,0,2048,768);for(let n=0;n<14;n++){i.save(),i.translate(80+n%7*300+(n>6?97:0),65+(n>6?85:0)+We(n)*35);const s=(.6+.55*We(n+4))*(n>6?.55:1);i.scale(s,s);for(let r=0;r<2;r++){i.fillStyle=r?e[3]:e[4],i.beginPath();for(const[a,o]of[[-65,20],[-32,37],[4,52],[46,29],[77,15]])i.moveTo(a+o,0),i.arc(a,0,o*(.93+.17*We(n+a)),Et,Mn);i.ellipse(0,-1,110,7,0,0,Mn),i.fill(),i.translate(5,-8),i.scale(.94,1)}i.restore()}}function Wc(i){const e=Pi(1024,1024,t=>{if(t.fillStyle=i?"#51535B":"#E4B474",t.fillRect(0,0,1024,1024),i){const r=t.createLinearGradient(0,0,1024,0);for(let a=0;a<=12;a++)r.addColorStop(a/12,"rgba(232,172,108,"+(a%2?.16:.25)+")");t.fillStyle=r,t.fillRect(0,0,1024,1024)}const n=document.createElement("canvas");n.width=n.height=128;const s=n.getContext("2d");for(let r=0;r<375;r++)s.fillStyle=r%2?"rgba(44,18,24,.085)":"rgba(255,233,174,.11)",s.fillRect(We(r)*128,We(r+55)*128,2,2);t.fillStyle=t.createPattern(n,"repeat"),t.fillRect(0,0,1024,1024);for(let r=0;r<700;r++)t.fillStyle=r%2?"rgba(44,18,24,.085)":"rgba(255,233,174,.11)",t.fillRect(We(r)*1024,We(r+55)*1024,We(r+3)*(i?5:26),We(r+7)*(i?90:7));if(i){t.fillStyle="#fff8e2";for(const r of Ye){t.fillRect(504+r*476,0,16,1024);const a=512+r*nn/2*1024/10.4;t.fillRect(a-10,0,20,462)}}});return e.wrapS=e.wrapT=Ds,e.anisotropy=2,e}function Ng(){return Pi(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);for(const[t,n]of[[0,1],[.27,.58],[.6,.17],[1,0]])e.addColorStop(t,"rgba(255,255,255,"+n+")");i.fillStyle=e,i.fillRect(0,0,128,128)})}const Zc={A:"M0 59 L15 1 H23 L38 59 M7 40 H31",B:"M0 0 V59 H22 Q39 59 38 43 Q38 30 22 29 H0 H22 Q36 29 36 15 Q36 0 22 0 Z",C:"M37 12 Q36 0 19 0 Q0 0 0 18 V41 Q0 59 19 59 Q36 59 37 47",D:"M0 0 V59 H18 Q38 59 38 38 V21 Q38 0 18 0 Z",E:"M36 0 H0 V59 H36 M0 29 H29",F:"M36 0 H0 V59 M0 29 H29",G:"M36 10 Q33 0 18 0 Q0 0 0 17 V42 Q0 59 19 59 Q37 59 37 43 V32 H23",H:"M0 0 V59 M0 29 H37 M37 0 V59",I:"M6 0 H31 M19 0 V59 M6 59 H31",K:"M0 0 V59 M36 0 L0 35 M13 22 L37 59",L:"M0 0 V59 H36",M:"M0 59 V0 L19 35 L38 0 V59",N:"M0 59 V0 L38 59 V0",O:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z",P:"M0 59 V0 H21 Q38 0 38 18 Q38 36 21 36 H0",R:"M0 59 V0 H21 Q38 0 38 17 Q38 33 21 33 H0 M18 33 L38 59",S:"M36 9 Q34 0 18 0 Q0 0 0 14 Q0 25 18 29 Q38 33 38 45 Q38 59 18 59 Q4 59 0 50",T:"M0 0 H38 M19 0 V59",U:"M0 0 V42 Q0 59 19 59 Q38 59 38 42 V0",V:"M0 0 L19 59 L38 0",Y:"M0 0 L19 31 L38 0 M19 31 V59",Z:"M0 0 H38 L0 59 H38",W:"M0 0 L5 59 L19 31 L33 59 L38 0",X:"M0 0 L38 59 M38 0 L0 59",0:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z M5 50 L32 9",1:"M4 12 L21 0 V59 M6 59 H36",2:"M0 12 Q3 0 19 0 Q38 0 38 15 Q38 25 18 39 L0 53 V59 H38",3:"M0 5 Q6 0 19 0 Q37 0 37 14 Q37 29 19 29 H12 H19 Q38 29 38 44 Q38 59 19 59 Q6 59 0 54",4:"M31 59 V0 H24 L0 37 V42 H38",5:"M37 0 H3 L0 27 H19 Q38 27 38 43 Q38 59 19 59 Q6 59 0 53",6:"M36 5 Q30 0 19 0 Q0 0 0 24 V43 Q0 59 19 59 Q38 59 38 43 Q38 27 19 27 H0",7:"M0 0 H38 L11 59",8:"M19 29 Q1 29 1 14 Q1 0 19 0 Q37 0 37 14 Q37 29 19 29 Q0 29 0 44 Q0 59 19 59 Q38 59 38 44 Q38 29 19 29",9:"M1 54 Q7 59 19 59 Q38 59 38 35 V16 Q38 0 19 0 Q0 0 0 16 Q0 32 19 32 H38","-":"M0 29 H38",".":"M19 56 V59","/":"M3 61 L35 -2","+":"M0 29 H38 M19 8 V50","·":"M19 29 V30","!":"M19 0 V35 M19 56 V59",x:"M3 20 L35 58 M3 58 L35 20"};function ou(i,e,t){const n=Math.max(240,i.length*54),s=126,r=e==="callout"?.5:e==="gate"?.7:1;return Pi(n*r,s*r,a=>{a.scale(r,r);const o=e==="gate";if(o)a.fillStyle=i[0]==="-"?"#ff3046":"#38dfff",a.fillRect(0,0,n,s),a.fillStyle=i[0]==="-"?"#710b22":"#082348",a.fillRect(9,9,n-18,s-18);else if(e==="finish"){a.fillStyle="#5a2a21",a.fillRect(0,0,n,s),a.fillStyle="#ffcf64",a.fillRect(5,5,n-10,s-10);const u=a.createLinearGradient(0,0,0,s);u.addColorStop(0,"#fb7643"),u.addColorStop(1,"#aa2b2a"),a.fillStyle=u,a.fillRect(11,11,n-22,s-22)}const l=new Path2D;let c=0;for(const u of i)Zc[u]&&l.addPath(new Path2D(Zc[u]),new DOMMatrix().translate(c,0)),c+=u===" "?31:o?65:60;a.translate(o?26:33,28),a.scale(o?(n-52)/(c-27):(n-66)/(c-22),o?1.18:1.13),o||a.transform(1,0,-.043,1,1,0),a.lineJoin=a.lineCap="round",a.strokeStyle=o?"#020617":"#291e26",a.lineWidth=e==="callout"?29:24,a.translate(0,4),a.stroke(l),a.translate(0,-4),a.stroke(l),a.strokeStyle=Ir(t),a.lineWidth=o?16:14,a.stroke(l)})}const Fg=["fire","stripes","chevron","flag","curtain","star","shift","beacon","reticle","wave","runway","danger","halo","pointer","crack","tracer"];function Og(i){return Pi(256,256,e=>{switch(i){case"fire":e.lineJoin="round",e.lineWidth=15,e.strokeStyle="#401e21",e.fillStyle="#ffdf36",e.beginPath(),e.moveTo(128,18),e.lineTo(241,227),e.lineTo(15,227),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#53201b",e.fill(new Path2D("M125 202 Q70 189 98 133 L111 158 Q132 134 121 84 Q163 113 145 149 L163 131 Q186 187 125 202"));break;case"runway":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#13eb8d00"],[.05,"#14ff98"],[.075,"#fffcb5"],[.106,"#ffbd12"],[.16,"#22d584"],[.5,"#008d6acf"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,256,256);break}case"danger":{e.fillStyle="#ba0a2d",e.fillRect(0,0,256,256),e.fillStyle="#ff5b1d";for(let t=-128;t<256;t+=128)e.beginPath(),e.moveTo(0,t),e.lineTo(256,t+64),e.lineTo(256,t+126),e.lineTo(0,t+62),e.fill();e.fillStyle="#ffa132",e.fillRect(0,0,8,256),e.fillRect(248,0,8,256);break}case"halo":{const t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(.64,"#ffffff00"),t.addColorStop(.83,"#ffffff6a"),t.addColorStop(.85,"#fff"),t.addColorStop(.913,"#fff"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"pointer":{const t=new Path2D("M18 52 H238 L128 225 Z");e.lineJoin="round",e.lineWidth=31,e.strokeStyle="#54250c",e.stroke(t),e.fillStyle="#ffb800",e.fill(t),e.lineWidth=14,e.strokeStyle="#fff9a7",e.stroke(t),e.fillStyle="#fff",e.fill(new Path2D("M76 83 H180 L128 157 Z"));break}case"crack":{const t=new Path2D("M91 0 L159 66 L113 120 L174 146 L132 177 L166 256 M113 120 L71 103 L0 155 M174 146 L187 90 L256 65");e.strokeStyle="#451c11",e.lineWidth=21,e.stroke(t),e.strokeStyle="#fff5a8",e.lineWidth=6,e.stroke(t);break}case"tracer":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#ffffff00"],[.32,"#ffffff77"],[.41,"#fff"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.beginPath(),e.moveTo(128,256),e.lineTo(0,48),e.quadraticCurveTo(128,-48,256,48),e.fill();break}case"stripes":e.fillStyle="#18181B",e.fillRect(0,0,256,256),e.fillStyle="#FACC15",e.transform(1,0,-.14,1,0,0);for(let t=0;t<320;t+=64)e.fillRect(t,0,34,256);break;case"chevron":e.fillStyle="white",e.fill(new Path2D("M6 136 L128 12 L250 136 V235 L128 111 L6 235 Z"));break;case"shift":{const t=new Path2D("M18 28 H83 L166 128 L83 228 H18 L96 128 Z M110 28 H166 L244 128 L166 228 H110 L190 128 Z");e.lineJoin="round",e.lineWidth=21,e.strokeStyle="#451e0e",e.stroke(t),e.fillStyle="#ffae00",e.fill(t),e.lineWidth=8,e.strokeStyle="#fff878",e.stroke(t);break}case"beacon":{const t=e.createLinearGradient(0,0,256,0);for(const[n,s]of[[0,"#ff830000"],[.08,"#ff9d00ae"],[.11,"#fff39e"],[.15,"#ffcc00"],[.17,"#ffad004d"],[.5,"#ffc4002d"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,256,256);break}case"reticle":e.translate(128,128),e.beginPath(),e.arc(0,0,82,0,Mn);for(let t=0;t<4;t++)e.moveTo(38,0),e.lineTo(123,0),e.rotate(tt);e.lineWidth=33,e.strokeStyle="#803116",e.stroke(),e.lineWidth=21,e.strokeStyle="#ffdb18",e.stroke(),e.lineWidth=7,e.strokeStyle="#fffbc7",e.stroke(),e.fillStyle="#fff8af",e.fillRect(-14,-14,28,28);break;case"wave":{const t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(.65,"#ec103500"),t.addColorStop(.84,"#ff173c"),t.addColorStop(.89,"#ffac00"),t.addColorStop(.93,"#fff4a1"),t.addColorStop(.95,"#ffc012"),t.addColorStop(1,"#ff763500"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"flag":for(let t=0;t<4;t++)for(let n=0;n<4;n++)e.fillStyle=(t+n)%2?"#fff9df":"#221e29",e.fillRect(t*64,n*64,64,64);break;case"curtain":{const t=e.createLinearGradient(0,0,256,0);t.addColorStop(0,"white"),t.addColorStop(.5,"#ffffff32"),t.addColorStop(1,"white"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"star":e.translate(128,128),e.fillStyle="white",e.beginPath();for(let t=0;t<16;t++){const n=t%2?24:t%4?72:126;e.lineTo(Math.sin(t*Et/8)*n,Math.cos(t*Et/8)*n)}e.fill()}})}function $c(i,e){const t=new Ln({uniforms:{haze:{value:e}},vertexShader:`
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
        tint = mix(tint, haze, smoothstep(${Io}.,124.,-mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"});return i&&(t.side=sn,t.defines={OUTLINE:1}),t}class qc{constructor(e,t,n,s,r){H(this,"matrixRange",{start:0,count:0});H(this,"colorRange",{start:0,count:0});H(this,"surface");H(this,"rim");H(this,"alpha");this.geometry=t;const a=this.surface=new Po(t,n,r);if(a.instanceMatrix.setUsage(ss),a.setColorAt(0,new Ze),a.instanceColor.setUsage(ss),a.frustumCulled=!1,a.count=0,e.add(a),n.transparent&&(this.alpha=new Lo(new Float32Array(r),1).setUsage(ss),t.setAttribute("opacity",this.alpha),a.renderOrder=n.depthTest?n.blending===Ls?4:1:5),s){const o=this.rim=new Po(t,s,1);o.instanceMatrix=a.instanceMatrix,o.frustumCulled=!1,o.count=0,e.add(o)}}setOutline(e){this.rim&&(this.rim.visible=e)}aboveRoad(){this.surface.renderOrder=2}useLambert(e,t){this.alpha||(this.surface.material=e,this.rim&&(this.rim.visible=t))}append(e,t,n=1){const s=this.surface;s.count>=s.instanceMatrix.count||(this.alpha?.setX(s.count,n),s.setMatrixAt(s.count,e),s.setColorAt(s.count++,t))}flush(e){const t=this.surface;this.rim&&(this.rim.count=t.count),t.visible=t.count>0,t.count&&(e&&!this.alpha&&(t.visible=!e.append(t),!t.visible&&!this.rim?.visible)||(this.alpha&&(this.alpha.needsUpdate=!0),this.matrixRange.count=t.count*16,this.colorRange.count=t.count*3,t.instanceMatrix.updateRanges[0]=this.matrixRange,t.instanceColor.updateRanges[0]=this.colorRange,t.instanceMatrix.needsUpdate=t.instanceColor.needsUpdate=!0))}reset(){this.surface.count=0}dispose(){this.alpha&&this.surface.material.dispose(),this.surface.geometry.dispose(),this.surface.dispose(),this.rim?.dispose()}}class Hg{constructor(e,t,n){H(this,"geometry",new rn);H(this,"material",new Gh({vertexColors:!0}));H(this,"vertices",new ad(new Float32Array(49152*9),9).setUsage(ss));H(this,"indices",new el(98304,1).setUsage(ss));H(this,"vertexRange",{start:0,count:0});H(this,"indexRange",{start:0,count:0});this.eye=n,this.geometry.setAttribute("position",new Cs(this.vertices,3,0)),this.geometry.setAttribute("normal",new Cs(this.vertices,3,3)),this.geometry.setAttribute("color",new Cs(this.vertices,3,6)),this.geometry.setIndex(this.indices);const s=new pn(this.geometry,t);s.frustumCulled=!1,e.add(s)}append(e){const t=e.geometry,n=t.attributes.position.array,s=t.attributes.normal.array,r=t.attributes.color?.array,a=t.index?.array,o=a?a.length:n.length/3,l=t instanceof mi&&o===36,c=e.instanceMatrix.array,u=e.instanceColor.array,h=this.vertices.array,f=this.indices.array;let d=this.vertexRange.count,g=this.indexRange.count;if(d+e.count*n.length*3>h.length||g+e.count*o>f.length)return!1;for(let v=0;v<e.count;v++){const _=d/9,p=16*v;if(l&&a){const F=this.eye.x-c[p+12],V=this.eye.y-c[p+13],Z=this.eye.z-c[p+14];for(let O=0;O<3;O++){const J=p+O*4,W=F*c[J]+V*c[J+1]+Z*c[J+2],Q=O*12+(W<0?6:0);for(let ae=Q;ae<Q+6;ae++)f[g++]=_+a[ae]}}else if(a)for(let F=0;F<o;F++)f[g++]=_+a[F];else for(let F=0;F<o;F++)f[g++]=_+F;const M=c[p],T=c[p+1],E=c[p+2],R=c[p+4],b=c[p+5],m=c[p+6],y=c[p+8],D=c[p+9],C=c[p+10],P=1/(M*M+T*T+E*E),N=1/(R*R+b*b+m*m),U=1/(y*y+D*D+C*C);for(let F=0;F<n.length;F+=3){const V=n[F],Z=n[F+1],O=n[F+2];h[d++]=M*V+R*Z+y*O+c[p+12],h[d++]=T*V+b*Z+D*O+c[p+13],h[d++]=E*V+m*Z+C*O+c[p+14];const J=s[F]*P,W=s[F+1]*N,Q=s[F+2]*U;h[d++]=M*J+R*W+y*Q,h[d++]=T*J+b*W+D*Q,h[d++]=E*J+m*W+C*Q,h[d++]=r?r[F]:u[3*v],h[d++]=r?r[F+1]:u[3*v+1],h[d++]=r?r[F+2]:u[3*v+2]}}return this.vertexRange.count=d,this.indexRange.count=g,!0}flush(){this.geometry.setDrawRange(0,this.indexRange.count),this.vertices.updateRanges[0]=this.vertexRange,this.indices.updateRanges[0]=this.indexRange,this.vertices.needsUpdate=this.indices.needsUpdate=!0}reset(){this.vertexRange.count=this.indexRange.count=0}dispose(){this.geometry.dispose(),this.material.dispose()}}const Bg=new B(0,1,0),lu=Array.from({length:21},(i,e)=>e>10?"+"+(e-10):String(e-10)),ns=i=>lu[Je(i,-10,10)+10],Xr=Array.from({length:100},(i,e)=>"BOOM! x"+e),cu=["","PHASE 1!","PHASE 2!","PHASE 3!"],hu={zombie:"ZOMBIE",shifter:"STALKER",brute:"BRUTE",boss:"BOSS",barrel:"FUEL",supply_crate:"+POWER",crystal:"PRISM",barricade:"DODGE",evo_gate:"",penalty_gate:""};function kg(){const i=new Map;for(const t of Fg)i.set(t,Og(t));function e(t,n,s="callout"){if(!t||i.has(t))return;const r=ou(t,s,n);r.name=t,s==="gate"&&(r.userData.gate=!0),s!=="finish"&&(r.minFilter=zt,r.generateMipmaps=!1),i.set(t,r)}e("FINISH / BOSS",lt,"finish");for(const t of lu)e(t,lt,"gate");for(const t of Object.values(Os))e(t,lt,"gate");for(const t of["NICE DODGE!","+POWER","RICOCHET!","OVERDRIVE!","BOSS SHATTERED!"])e(t,ot);e("FLIPPED!",xn),e("POWER DOWN!",16737351);for(const t of cu)e(t,16767817);for(const t of Object.values(hu))e(t,lt);return i}function zg(){const i=[],e=[],t=[];for(let a=0;a<8;a++)for(let o=0;o<3;o++)for(let l=0;l<3;l++){const c=a&1<<l?1:-1;i.push(c*(l===o?.5:.399)),e.push(c*(l===o?1:.176))}const n=a=>new B().fromArray(i,3*a);function s(a,o,l){const c=n(a);n(o).sub(c).cross(n(l).sub(c)).dot(c)>0?t.push(a,o,l):t.push(a,l,o)}for(let a=0;a<8;a++){s(3*a,3*a+1,3*a+2);for(let o=0;o<3;o++){const l=(o+1)%3,c=(o+2)%3;if(!(a&1<<o)){const u=3*a,h=3*(a|1<<o);s(u+l,u+c,h+l),s(u+c,h+c,h+l)}if(a===0||a===1<<o){const u=3*a+o,h=3*(1<<l),f=3*(1<<c);s(u,u+h,u+f),s(u+h,u+h+f,u+f)}}}const r=new rn;return r.setAttribute("position",new pt(i,3)),r.setAttribute("normal",new pt(e,3)),r.setIndex(t),r}function Ua(i){const e=i.toNonIndexed();return e.computeVertexNormals(),e}class Yc{constructor(e){H(this,"solids");H(this,"models",new Map);H(this,"modelParts");H(this,"lowDetail",!1);H(this,"particlesLeft",0);H(this,"impactFlashes",0);H(this,"scene",new td);H(this,"camera",new An(52,1,.2,180));H(this,"bars",new Kg);H(this,"viewportHeight",1);H(this,"theme",_r[1]);H(this,"skies",Object.values(_r).map(e=>Pi(1024,384,t=>{t.scale(.5,.5),Ug(t,e.sky)})));H(this,"sky",this.skies[0]);H(this,"road",Wc(!0));H(this,"sand",Wc(!1));H(this,"sandTint",new Ze);H(this,"fog",new jo(new Ze().setHex(this.theme.fog,en),Io,124));H(this,"paint",$c(!1,this.fog.color));H(this,"lambert",new Gh);H(this,"terrain",new Ln({vertexColors:!0,uniforms:{haze:{value:this.fog.color}},vertexShader:`
      uniform vec3 haze;
      varying vec3 tint;
      void main() {
        vec3 n = normalize(normal);
        vec3 ambient = mix(vec3(.807,.658,.730),vec3(1.,.956,1.),.5+.5*n.y);
        float sun = max(0., dot(n,normalize(vec3(-.64,.9,.46))));
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vec3 light = .79*ambient + .57*sun*vec3(1.,.913,.791);
        tint = mix(color*light,haze,smoothstep(${Io}.,124.,-p.z));
        gl_Position = projectionMatrix * p;
      }`,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"}));H(this,"strips",[]);H(this,"baking");H(this,"normalMatrix",new Oe);H(this,"outline",$c(!0,this.fog.color));H(this,"quad",new us);H(this,"backdrop",new Ln({uniforms:{sky:{value:this.sky},drift:{value:this.sky.offset},span:{value:this.sky.repeat}},vertexShader:`
      uniform vec2 drift, span;
      varying vec2 tex;
      void main() {
        tex = uv * span + drift;
        gl_Position = vec4(2. * position.xy, 1., 1.);
      }`,fragmentShader:`
      uniform sampler2D sky;
      varying vec2 tex;
      void main() { gl_FragColor = texture2D(sky, tex); }`,depthWrite:!1}));H(this,"maps",kg());H(this,"stamps",new Map);H(this,"signs",new Map);H(this,"planes",[]);H(this,"used",0);H(this,"batches",[]);H(this,"box",this.batch(new mi,1e3));H(this,"round",this.batch(zg(),480));H(this,"ball");H(this,"tube");H(this,"point",this.batch(new Fn(.01,.5,1,7),240));H(this,"stone",this.batch(new il(.61),740,!1));H(this,"mesa",this.batch(Ua(new Fn(.435,.51,1,7,1)),460,!1));H(this,"post",this.batch(new mi,960,!1));H(this,"cactus",this.batch(new Fn(.45,.5,1,7),460,!1));H(this,"tuft",this.batch(new Fn(0,.5,1,4),440,!1));H(this,"gem",this.batch(Ua(new Fn(.38,.5,1,6)),180));H(this,"shard",this.batch(Ua(new Fn(0,.5,1,6)),240));H(this,"ring",this.batch(new sl(.442,.5,32),80,!1));H(this,"flare",this.batch(new Fn(.5,.5,1,8),640,!1));H(this,"stack",Array.from({length:12},()=>new ht));H(this,"depth",0);H(this,"matrix",new ht);H(this,"rotation",new si);H(this,"q",new Hi);H(this,"size",new B);H(this,"center",new B);H(this,"direction",new B);H(this,"color",new Ze);H(this,"glowMap",Ng());H(this,"shadeMap",Pi(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.72,"#ffffffdd"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128)}));H(this,"shades",this.particles(this.shadeMap,!1));H(this,"lights",this.particles(this.glowMap,!0));H(this,"sparks",this.particles(this.symbol("star"),!0));H(this,"boltMap",Pi(64,64,e=>{const t=e.createLinearGradient(0,0,0,64);for(const[n,s]of[[0,"#e7730000"],[.22,"#8c3600bd"],[.275,"#763000"],[.32,"#ffb000"],[.39,"#ffe934"],[.424,"#ffffea"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,64,64)}));H(this,"bolts",this.particles(this.boltMap,!1,!0));H(this,"boltStart",new B);H(this,"boltEnd",new B);H(this,"skyMesh",new pn(this.quad,this.backdrop));H(this,"preview");H(this,"title",!1);this.software=e,this.preview=e;for(const n of this.skies)n.wrapS=Ds,n.generateMipmaps=!1,n.minFilter=zt;for(const n of["runway","danger","chevron","halo","pointer","tracer"]){const s=this.symbol(n),r=this.particles(s,n==="tracer",!1,n==="tracer"?384:64);this.stamps.set(s,r)}if(this.scene.fog=this.fog,this.ball=this.batch(new rl(.5,e?7:8,e?4:6),600),this.tube=this.batch(new Fn(.5,.5,1,e?10:12),650),this.lowDetail=e,e){this.solids=new Hg(this.scene,this.terrain,this.camera.position),this.road.anisotropy=this.sand.anisotropy=1;for(const s of this.maps.values())s.anisotropy=1;const n=new Td(16774630,.57*Et);n.position.set(-.64,.9,.46),this.scene.add(n,new bd(16775935,15258846,.79*Et));for(const s of this.batches)s.useLambert(this.lambert,s===this.round);for(const s of["stripes","flag"]){const r=this.symbol(s),a=new Po(this.quad,new Co({map:r}),32);a.frustumCulled=!1,a.instanceMatrix.setUsage(ss),this.scene.add(a),this.signs.set(r,a)}}const t=this.skyMesh;t.frustumCulled=!1,t.renderOrder=5,this.scene.add(t),this.road.repeat.set(1,20),this.sand.repeat.set(4,8);for(let n=0;n<96;n++)this.addPlane()}batch(e,t,n=!0){const s=new qc(this.scene,e,this.paint,n?this.outline:null,t);return this.batches.push(s),s}particles(e,t,n=!1,s=480){const r=new Ln({uniforms:{stamp:{value:e}},vertexShader:`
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
        void main() { gl_FragColor = texture2D(stamp, coord) * tint; }`,transparent:!0,depthWrite:!1,blending:t?Ls:Li});n&&(r.depthTest=!1);const a=new qc(this.scene,new us,r,null,n?128:s);return(e===this.symbol("chevron")||e===this.symbol("halo"))&&a.aboveRoad(),this.batches.push(a),a}bakeModels(){if(this.solids){for(const e of[xu,vu,ko,pl,pu,du,Kr,gu,_u,zo,Fo,dl,fu]){this.modelParts=[],e(this);const t=this.batch(Tg(this.modelParts),32,!1);t.useLambert(this.solids.material,!1),this.models.set(e,t)}this.modelParts=void 0}}bakeScenery(e){this.software&&(e===0&&this.bakeStrip(No,10,14,-10,46),e===1&&this.bakeStrip(No,10,14,46,Ag),e===2&&this.bakeStrip(Ur,4,28,-10,18),e===3&&this.bakeStrip(Ur,4,28,18,34),e===4&&this.bakeStrip(Ur,4,28,34,60))}bakeStrip(e,t,n,s,r){const a=[],o=[],l=[],c=[];this.baking={positions:a,normals:o,colors:l,runs:c};const u=[0],h=(s+r)/2;for(let E=0;E<n+Math.ceil((r-s)/t);E++){this.push(0,0,h-E*t);for(const R of Ye)e(this,R,E%n,h);this.pop(),u.push(a.length/3)}this.baking=void 0;const f=new pt(a,3),d=new rn().setAttribute("position",f).setAttribute("normal",new pt(o,3)).setAttribute("color",new pt(l,3)),g=[],v=new B,_=new B,p=new B,M=[0];for(let E=0;E<u.length-1;E++){const R=10+s-E*t;for(let b=u[E];b<u[E+1];b+=3){v.fromBufferAttribute(f,b),_.fromBufferAttribute(f,b+1).sub(v),p.fromBufferAttribute(f,b+2).sub(v);const m=_.cross(p);(m.z>0||m.dot(v)<=2*Math.abs(m.x)+(m.y>0?9:5)*m.y+R*m.z)&&g.push(b,b+1,b+2)}M.push(g.length)}d.setIndex(g);const T=new pn(d,this.terrain);T.frustumCulled=!1,T.renderOrder=1,this.scene.add(T),T.visible=!1,this.strips.push({mesh:T,step:t,count:n,offsets:M,near:s,far:r,runs:c})}setChapter(e){const t=_r[e];if(t===this.theme)return;this.theme=t,this.sky=this.skies[e-1],this.backdrop.uniforms.sky.value=this.sky,this.backdrop.uniforms.drift.value=this.sky.offset,this.backdrop.uniforms.span.value=this.sky.repeat,this.fog.color.setHex(t.fog,en);const n=this.color.setHex(_r[1].sand,en),s=this.sandTint.setHex(t.sand,en);s.setRGB(s.r/n.r,s.g/n.g,s.b/n.b);for(const{mesh:r,runs:a}of this.strips){const o=r.geometry.getAttribute("color");let l=0;for(const{group:c,index:u,count:h}of a){const f=this.color.setHex(t[c][u],en);for(const d=l+h;l<d;l++)o.setXYZ(l,f.r,f.g,f.b)}o.needsUpdate=!0}}scenery(e){if(this.strips.length<5)return Vg(this,e);for(const{mesh:t,step:n,count:s,offsets:r,near:a,far:o}of this.strips){const l=cn(e+a,n*s)-a,c=r[Math.ceil((l+a)/n)],u=r[Math.ceil((l+o)/n)];t.visible=!0,t.position.z=l,t.geometry.setDrawRange(c,u-c)}}transform(e,t,n,s,r,a,o=0,l=0,c=0){return this.q.setFromEuler(this.rotation.set(o,l,c)),this.matrix.compose(this.center.set(e,t,n),this.q,this.size.set(s,r,a)).premultiply(this.stack[this.depth])}push(e,t,n,s=0,r=0,a=0,o=1){const l=this.transform(e,t,n,o,o,o,s,r,a);this.stack[++this.depth].copy(l)}pop(){this.depth--}model(e){const t=this.stack[this.depth],n=this.software&&(e===ko||e===zo||this.camera.position.z-t.elements[14]>23)?this.models.get(e):void 0;n?n.append(t,this.color.setRGB(1,1,1)):e(this)}submit(e,t,n){const s=this.color.setHex(t,en);if(!this.modelParts)return e.append(n,s);const r=e.geometry.clone().deleteAttribute("uv").applyMatrix4(n),a=r.attributes.position.count;r.index||r.setIndex(Array.from({length:a},(l,c)=>c));const o=new pt(a*3,3);for(let l=0;l<a;l++)o.setXYZ(l,s.r,s.g,s.b);r.setAttribute("color",o),this.modelParts.push(r)}land(e,t,n,s,r,a,o,l,c,u=0,h=0,f=0){const d=this.theme[t][n];if(!this.baking)return this.part(e,d,s,r,a,o,l,c,u,h,f);const g=this.transform(s,r,a,o,l,c,u,h,f),{positions:v,normals:_,colors:p,runs:M}=this.baking,{attributes:T,index:E}=e.geometry,R=E?.count??T.position.count,b=this.normalMatrix.getNormalMatrix(g),m=this.direction,y=this.color.setHex(d,en);for(let D=0;D<R;D++){const C=E?E.getX(D):D;m.fromBufferAttribute(T.position,C).applyMatrix4(g),v.push(m.x,m.y,m.z),m.fromBufferAttribute(T.normal,C).applyMatrix3(b),_.push(m.x,m.y,m.z),p.push(y.r,y.g,y.b)}M.push({group:t,index:n,count:R})}part(e,t,n,s,r,a,o,l,c=0,u=0,h=0){if(!a||!o||!l)return;const f=this.transform(n,s,r,a,o,l,c,u,h),d=this.modelParts?1/0:this.camera.position.z-f.elements[14],g=Math.max(a,o,l)<d*(this.software?.025:.016);e===this.round&&this.software&&Math.min(a,o,l)<.014*d&&(e=this.post),(d>(this.lowDetail?21:36)||g)&&(e===this.round?e=g||d>58?this.post:this.box:e===this.ball?e=this.stone:e===this.tube?e=this.cactus:e===this.point?e=this.tuft:e===this.box&&g&&(e=this.post)),this.submit(e,t,f)}rod(e,t,n,s,r,a,o,l,c=this.tube){this.direction.set(a-n,o-s,l-r);const u=this.direction.length();u<1e-4||(this.q.setFromUnitVectors(Bg,this.direction.normalize()),this.center.set((n+a)/2,(s+o)/2,(r+l)/2),this.matrix.compose(this.center,this.q,this.size.set(t*2,u,t*2)).premultiply(this.stack[this.depth]),this.submit(c,e,this.matrix))}addPlane(){const e=new pn(this.quad,new Co({map:this.shadeMap,transparent:!0,depthWrite:!1}));return e.visible=e.matrixAutoUpdate=!1,this.planes.push(e),this.scene.add(e),e}plane(e,t,n,s,r,a,o=0,l=1,c=16777215,u=!1,h=!1,f=0){if(this.preview&&!e.userData.gate)return;const d=e===this.shadeMap?this.shades:e===this.glowMap?this.lights:u&&e===this.symbol("star")?this.sparks:this.stamps.get(e);if(d){const M=this.transform(t,n,s,r,a,1,o,0,f);d.append(M,this.color.setHex(c,en),l);return}const g=this.signs.get(e);if(g&&g.count<g.instanceMatrix.count){g.setMatrixAt(g.count++,this.transform(t,n,s,r,a,1,o,0,f));return}if(this.used===this.planes.length)return;const v=this.planes[this.used++];v.visible=!0,v.matrix.copy(this.transform(t,n,s,r,a,1,o,0,f)),h&&v.matrix.premultiply(this.camera.matrixWorld),v.matrixWorldNeedsUpdate=!0,v.material.map=e;const _=!e.userData.gate;v.material.fog!==_&&(v.material.fog=_,v.material.needsUpdate=!0);const p=e===this.sand||e===this.road;v.material.transparent=!p,v.material.depthWrite=p,v.material.opacity=u?l*Je((89+v.matrix.elements[14])/41):l,v.material.color.setHex(c,en),e===this.sand&&v.material.color.copy(this.sandTint),v.material.blending=u?Ls:Li,v.material.depthTest=!h,v.renderOrder=p?e===this.road?3:4:h?6:u?4:2}symbol(e){return this.maps.get(e)}label(e){let t=this.maps.get(e);return t||(t=ou(e,"callout",16751158),t.minFilter=zt,t.generateMipmaps=!1,this.maps.set(e,t)),t}primeEffects(){this.bolt(0,1,-3,1,1,-6,0);for(const e of["NICE DODGE!","RICOCHET!","OVERDRIVE!","+POWER",Xr[5],Xr[8],Os[2],ns(1),ns(2),ns(3),ns(4)])this.plane(this.label(e),0,0,-10,1,.3,0,0,lt,!1,!0);this.plane(this.symbol("star"),0,1,-12,1,1,0,0,lt,!0);for(const e of["flag","stripes","runway","danger","chevron","halo","pointer","tracer"])this.plane(this.symbol(e),0,-1,-12,1,1,0,0)}bolt(e,t,n,s,r,a,o){const l=this.boltStart.set(e,t,n).applyMatrix4(this.camera.matrixWorldInverse),c=this.boltEnd.set(s,r,a).applyMatrix4(this.camera.matrixWorldInverse);if(l.z>=-.2||c.z>=-.2)return;const u=Je(6.8/(-l.z-c.z),.15,.26);l.multiplyScalar(-10/l.z),c.multiplyScalar(-10/c.z);const h=c.x-l.x,f=c.y-l.y,d=this.transform((l.x+c.x)/2,(l.y+c.y)/2,-10,Math.hypot(h,f)+u*.12,u,1,0,0,Math.atan2(f,h)).premultiply(this.camera.matrixWorld);this.bolts.append(d,this.color.setRGB(1,1,1),o)}glow(e,t,n,s,r,a){this.plane(this.glowMap,e,t,n,s,s,0,a,r,!0)}shadow(e,t,n,s,r=.63){this.plane(this.shadeMap,e,.018,t,n,s,-tt,r,2365482)}mist(e,t,n,s,r,a){this.takeParticle()&&this.plane(this.shadeMap,e,t,n,s,s,0,a,r)}takeParticle(e=0){return this.particlesLeft<=e?!1:(this.particlesLeft--,!0)}takeImpact(){return!this.software||this.impactFlashes++<12}begin(e,t){this.skyMesh.visible=!this.preview,this.software&&this.round.setOutline(!this.preview),this.bars.begin(),this.particlesLeft=this.software?64:220,this.impactFlashes=0,this.used=0;for(const s of this.batches)s.reset();for(const s of this.signs.values())s.count=0;const n=this.camera.aspect;if(this.sky.repeat.x=Math.min(.74,n*.373),this.sky.offset.x=.33-this.sky.repeat.x*.5+e*.003,this.road.offset.y=cn(t/8,1),this.sand.offset.y=cn(t/20,1),this.preview){this.part(this.post,14988404,0,-.12,-70,104,.1,160),this.part(this.post,6445152,0,-.05,-70,10.4,.1,160);for(const s of Ye){this.part(this.post,lt,s*4.84,0,-70,.16,.02,160);for(let r=0;r<9;r++)this.part(this.post,lt,s*nn/2,0,-r*8,.2,.02,3.6)}return}this.plane(this.sand,0,-.047,-70,104,160,-tt),this.plane(this.road,0,0,-70,10.4,160,-tt)}end(){this.solids?.reset();for(const e of this.batches)e.flush(this.solids);this.solids?.flush();for(const e of this.signs.values())e.visible=e.count>0,e.visible&&(e.instanceMatrix.needsUpdate=!0);for(let e=this.used;e<this.planes.length;e++)this.planes[e].visible=!1}dispose(){this.solids?.dispose();for(const e of this.batches)e.dispose();for(const e of this.signs.values())e.material.dispose(),e.dispose();for(const e of this.planes)e.material.dispose();for(const e of[this.road,...this.skies,this.sand,this.glowMap,this.shadeMap,this.boltMap,...this.maps.values()])e.dispose();this.quad.dispose(),this.backdrop.dispose(),this.outline.dispose(),this.paint.dispose(),this.lambert.dispose(),this.terrain.dispose();for(const e of this.strips)e.mesh.geometry.dispose();this.scene.clear()}}function No(i,e,t,n,s=1/0){const r=i.lowDetail,a=143+t*19+e*97,o=n+e*3,l=17+We(a)*6,c=5+10.5*We(a+1);for(let u=0;u<3;u++){const h=e*(l+(u===1?-4:u===2?5:0)),f=u===0?15:u===1?8:13;if((o+i.camera.position.z+f)*s<Math.abs(h)-f*.68-3)continue;const d=c*(u===0?1:u===1?.32+.49*We(a+3):1.52),g=We(a+u+5)*.92;if(o>62||r&&(u===2||o>46)){i.land(i.mesa,"far",u===2?1:0,h,d*.5-.3,-o+u*2,f*.77,d+.6,f*(u===0?1.29:.91),.03,g,e*.068);continue}let v=-.4;const _=We(a+u)<.52?"cliff":"mesa";for(let p=0;p<kc.length;p++){if(r&&p%2===1)continue;const M=d*(kc[p]+(p<3?.1*(We(a+p)-.5):0)),T=f*(1-p*.114);i.land(i.mesa,_,p,h+e*p*.14,(v+M)/2,-o+u*2,T,M-v+.12,T*(u===0?1.6:.94),.02,g,e*(.012+We(a)*.064)),v=M}}}function Ur(i,e,t,n){const s=i.lowDetail,r=t*43+e*145;if(t%7<4&&n<(s?34:56)){const o=e*8.95;if(i.land(i.post,"fence",0,o,.61,-n,.24,1.35,.25,0,0,.04),i.land(i.post,"fence",1,o,1.27,-n,.27,.09,.28),t%7!==3)for(let l=0;l<2;l++)i.land(i.post,"fence",2,o-e*.15,.38+.54*l,-n-2,.14,.21,4.14)}const a=e*(6.25+2.1*We(r));if(t%3===(e<0?1:2)){const o=1.7+We(r+4)*2.3;i.push(a,-.07,-n,0,We(r)*.55,e*.056,o);const l=n>(s?18:36)?i.post:i.cactus;for(const c of hl){const u=c?.19+We(r+c)*.26:.98,h=c===1?.32:c?.52:0,f=c?.099:.145,d=c*.184;c&&i.land(l,"cactus",0,d/2,h,0,.093,.208,.093,0,0,tt),i.land(l,"cactus",1,d,h+u/2,0,f,u,f),l===i.cactus&&i.land(i.stone,"cactus",2,d,h+u,0,f*.87,f,f*.87),n<34&&i.land(i.post,"cactus",3,d-.012,h+u/2,f*.45,.015,u*.94,.01)}i.pop(),!i.software&&n<48&&i.shadow(a,-n,1.4,.86,.33)}if(!(n>(s?32:59))){for(let o=0;o<(n>49||s&&n>14?1:4);o++){const l=.28+We(r+o+14)*(o===0?2.9:o===1?1.1:.24),c=e*(o===0?10.8:5.75+We(r+o+7)*2.9);i.land(i.stone,"rocks",o,c,l*.18-.08,-n-o*.97,l*1.45,l,l*1.2,.2,We(r+o),.15)}if(n<(s?18:38))for(let o=-3;o<=3;o+=s?2:1){const l=(.3+We(r+o)*.49)*(1-Math.abs(o)*.11);i.land(i.tuft,"grass",Math.abs(o%2),a+.28+o*.072,l*.41-.07,-n-2.35,.12,l,.12,We(r+o)-.5,0,-o*.33)}}}function Vg(i,e){const t=Math.tan(i.camera.fov*Et/360)*i.camera.aspect,n=i.camera.position.z;for(const s of Ye){for(let r=0;r<14;r++){const a=cn(r*10+24-e+s*3,140)-24;a<-14||a>Uo||a+n<=0||No(i,s,r,a-s*3,t)}for(let r=0;r<28;r++){const a=cn(r*4-e+10,112)-10;a<-14||a>(i.lowDetail?60:Uo)||a+n<=0||(n+a+5)*t<3.25||Ur(i,s,r,a)}}}function Gg(i,e){if(!(e<-6||e>(i.software?cl:Uo))){i.push(0,0,-e);for(const t of Ye){const n=t*5.73;i.part(i.box,yt,n,.63,0,1.47,1.26,1.38);for(const s of Ye){i.part(i.box,Ut,n+.47*s,3.64,0,.24,7.25,.59);for(let r=1;r<6;r++)i.part(i.box,yt,n,r+.53,0,.13,1.44,.19,0,0,s*.78)}i.part(i.box,ri,n,7.19,0,1.55,.31,1.27),i.plane(i.symbol("flag"),t*4.14,6.16,.36,1.74,1.74)}i.part(i.box,Vt,0,6.16,0,10.48,1.83,.56),i.plane(i.label("FINISH / BOSS"),0,6.16,.37,6.71,1.74);for(let t=-3;t<=3;t++)i.plane(i.symbol("flag"),t*1.47,.021,0,1.47,1.47,-tt);i.pop()}}function Xg(i,e,t){const n=mn(e);i.plane(i.symbol("curtain"),n,.014,-16,1.87,26,-tt,.145,16764010,!0);for(let s=0;s<3;s++)i.plane(i.symbol("chevron"),n,.024,-9.15-s*2.06,1.167,1.373,-tt,.89-s*.239,16772765);for(const s of Ye)for(let r=0;r<6;r++){const a=cn(t,4),o=5.7+4*r-a;i.rod(16768896,.032,n+s*.921,.034,-o,n+s*.921,.034,-o-1.6,i.flare)}}function Wg(i,e,t){const{highlightLane:n,dangerLanes:s}=e.tutorial,r=Ni(t);if(n!==null){const g=mn(n);i.plane(i.symbol("runway"),g,.032,-27,3.04,50,-tt,.68+.31*r);for(let v=0;v<8;v++){const _=cn(v*6.25+t*10,50),p=Je(Math.min(_,50-_)*.75)*(.71+.29*r);i.plane(i.symbol("chevron"),g,.05,-2-_,2.1,3.95,-tt,p,16756489),i.plane(i.symbol("chevron"),g,.06,-2.42-_,1.85,3.2,-tt,p,16776092)}}for(const g of s)if(g!==n)for(let v=0;v<8;v++)i.plane(i.symbol("danger"),mn(g),.029,-6.5-v*5,2.91,5,-tt,.42+.45*r);const a=au(e);if(!a)return;const o=as(a),l=e.z-a.z,u=(a.kind==="boss"?7.3:ei(a)?4.3:3.28)*(1+.15*r),h=Math.max(1.57,.04*(i.camera.position.z-l))*(1+.13*r),d=(a.gateTier?2.82+mu(i,-l)*.274:a.kind==="brute"?4.86:a.kind==="crystal"?4.25:2*fl(a))+h*.43+.5*Math.abs(Math.sin(Mn*1.35*t));i.plane(i.symbol("halo"),o,.095,l,u,u*1.37,-tt,.9,16768025),i.plane(i.symbol("halo"),o,.109,l,u*.78,u*1.06,-tt,.7+.3*r,xn),i.glow(o,d,l,h*1.78,ot,.43+.34*r),i.plane(i.symbol("pointer"),o,d,l+.1,h,h)}function Zg(i,e,t,n){const s=mn(e),r=.5+.5*Math.sin(n*9);i.plane(i.symbol("beacon"),s,.046,-t/2,3.02,t,-tt,.78+.22*r);const a=Math.min(16,t*.72),o=2.18+.26*r;i.plane(i.symbol("reticle"),s,.069,-a,o,Math.min(a,o*2.45),-tt)}function $g(i,e,t,n){const s=e.weaponTier,r=e.overdriveActive,a=Math.max(t.shot,Je(e.recoilTimer/.065)),o=Math.max(t.shot,Je(e.muzzleFlashTimer/.045)),l=Pg[s],c=s===4,u=r?ot:c?xn:16753170,h=s===1?.96:1.34;i.push(0,2.047,-.176),i.part(i.tube,yt,0,0,0,.86,.12,.86),i.part(i.tube,ri,0,.11,0,.64,.12,.64),i.part(i.box,Ut,0,.26,0,.34,.24,.32),i.push(0,.48,.18*a,.09*a-.035,0,0,1+.25*t.evolve),i.part(i.round,yt,0,0,.061,h,.53,.79),i.part(i.round,c?1852826:ri,0,.06,.19,h+.09,.42,.38),i.part(i.round,Vt,0,.04,.38,h*.86,.27,.13);for(const f of Ye)i.part(i.box,u,f*h*.29,.04,.46,.12,.18,.06),i.part(i.box,Ut,f*.28,.289,-.08,.136,.13,.64);if(s===3){i.part(i.tube,yt,0,.05,.56,.65,.32,.65,tt);for(let f=0;f<6;f++){const d=f*Mn/6+n*18;i.part(i.post,ot,.205*Math.cos(d),.05+.205*Math.sin(d),.73,.12,.12,.08,0,0,d)}}r&&(i.glow(0,.03,.68,3.56+.36*Ni(n),ot,.53),i.plane(i.symbol("halo"),0,-.14,0,2.19+.27*Ni(n),2.56,-tt,.74,ot));for(let f=0;f<Vc[s].length;f++){const d=Vc[s][f],g=t.barrel===f,v=-l+(g?.155*a:0),_=s===3?.28:c?.52:.35;if(i.part(i.tube,Ut,d,.06,v/2,_*.75,-v,_*.75,tt),i.part(i.tube,yt,d,.06,v+.15,_,.34,_,tt),i.part(i.tube,u,d,.06,v+.042,_+.022,.085,_+.022,tt),c){for(let p=0;p<3;p++)i.part(i.tube,u,d,.06,-.45-p*.21,_,.085,_,tt);i.glow(d,.13,v,1.54,u,.67)}if(g&&o>0){const p=(r?1.78:s===2?1.59:1.33)*Math.sqrt(o);i.glow(d,.14,v,p*1.7,u,.93),i.plane(i.symbol("star"),d,.16,v-.18,p*1.33,p,-.42,1,u,!0,!1,n*8),i.part(i.stone,lt,d,.06,v-.29,.36,.36,p*.61)}}i.pop(),i.pop()}function qg(i,e,t){const n=e.overdriveActive,s=n?10:e.overdriveCharge/10;i.push(0,.91,1.584,-.1),i.part(i.round,Ut,0,0,0,2.071,.695,.205),i.part(i.round,Vt,0,.01,.061,1.971,.61,.191);for(let r=0;r<10;r++){const a=(r-4.5)*.19,o=Je(s-r);i.part(i.post,4538715,a,.01,.153,.146,.44,.074),i.part(i.post,n?ot:xn,a,-.21+.22*o,.205,.146,.44*o,.06)}n&&i.glow(0,.09,.368,1.77,ot,.28+.29*Ni(t)),i.pop()}function Yg(i,e,t,n){const o=nn*e.laneVisualX,l=Je(e.laneTilt,-.18,.18),c=e.invulnTimer>0&&Math.sin(32*n)>0,u=i.software?10:14;i.shadow(o+.24,.048,4.35,4.94),i.push(o,0,0,0,l*.35);for(const h of Ye){for(const f of Gc){const d=1.343*h;i.shadow(d,f,.89,1.57),i.push(d,.579,f,t.spin),i.part(i.tube,Hn,0,0,0,1.137,.63,1.137,0,0,tt);for(let g=0;g<u;g++){const v=g*Mn/u;i.part(i.box,3289146,0,Math.cos(v)*.551,Math.sin(v)*.551,.668,.147,.187,v,.155*h)}i.part(i.tube,Ut,h*.331,0,0,.66,.071,.66,0,0,tt),i.part(i.tube,yt,h*.37,0,0,.489,.068,.489,0,0,tt),i.part(i.tube,ri,h*.421,0,0,.216,.092,.216,0,0,tt),i.pop()}i.part(i.tube,yt,0,.5,h*1.117,.209,2.29,.209,0,0,tt)}i.push(0,.099+.024*Math.sin(n*10),0,-.027*t.shot,0,l),i.part(i.round,Hn,0,.59,.024,1.96,.613,3.45),i.part(i.round,c?lt:2450411,0,.924,0,2.238,.68,3.224),i.part(i.round,3900150,0,1.247,-1.225,2.16,.257,1.2),i.part(i.round,1981066,0,1.204,.209,1.916,.32,1.78),i.part(i.round,yt,0,.466,1.649,2.53,.245,.293),i.part(i.round,Ut,0,.517,1.739,2.31,.115,.189),i.part(i.round,Ut,0,.515,-1.789,2.31,.182,.19);for(const h of Ye){for(const d of Gc)i.part(i.round,1981066,1.187*h,1.142,d,.718,.211,1.169),i.part(i.round,c?ot:3900150,1.182*h,1.226,d,.738,.22,1.157),i.part(i.round,8111103,1.259*h,1.331,d,.356,.049,.832);i.part(i.round,2450411,1.174*h,.924,1.486,.347,.696,.37),i.part(i.round,Hn,1.169*h,.948,1.665,.271,.56,.107),i.part(i.round,16721468,1.169*h,.951,1.728,.184,.44,.08),i.part(i.round,16757282,1.169*h,1.048,1.771,.154,.17,.052),i.glow(1.169*h,.941,1.84,.636,16730899,.66),i.part(i.tube,Gr,.783*h,.39,1.629,.236,.652,.236,tt),i.part(i.tube,Vt,.783*h,.389,1.965,.164,.03,.164,tt),i.part(i.box,Ut,.409*h,.482,1.841,.116,.247,.11),i.part(i.round,Hn,.447*h,1.327,.418,.66,.55,.38,-.137),i.part(i.round,7360582,.447*h,1.462,.474,.412,.193,.266);const f=h*.854;i.rod(Ut,.078,h*.92,1.232,1.348,f,1.95,.461),i.rod(Ut,.077,f,1.95,.461,f,1.95,-.725),i.rod(yt,.071,f,1.95,-.725,h*.939,1.249,-1.116),i.rod(yt,.063,f,1.95,.461,f,1.223,.412);for(const d of Xc)i.part(i.ball,Gr,f,1.95,d,.165,.165,.165)}for(const h of Xc)i.rod(Ut,.077,-.854,1.95,h,.854,1.95,h);i.push(.493,1.681,.244,0,-1.202),i.part(i.ball,12810825,0,0,0,.524,.538,.513),i.part(i.tube,Vt,0,.04,0,.547,.106,.556);for(const h of Ye)i.part(i.ball,16746260,h*.18,.053,-.184,.242,.219,.253);i.part(i.ball,Hn,0,.176,.03,.566,.258,.58),i.part(i.round,2450411,0,.139,.263,.476,.084,.361),i.pop(),i.part(i.round,1981066,0,1.976,-.128,.944,.08,.798),i.part(i.round,Hn,0,1.256,1.053,1.594,.109,.417),i.part(i.round,yt,0,1.362,1.048,.96,.246,.367);for(const h of Ye)i.part(i.box,Ut,h*.309,1.386,1.052,.083,.232,.388),i.part(i.round,6661119,h*1.164,1.302,1.483,.273,.043,.172);if(qg(i,e,n),$g(i,e,t,n),e.hp<e.maxHp)for(const h of Ye){i.glow(h*1.1,1.302,-1.598,1,16750848,.55+.37*Math.sin(14*n));for(let f=0;f<3;f++){const d=cn(n*1.45+f/3+h*.32,1);i.mist(h*(1.14+.2*d),1.33+d,-1.29+d,.22+.45*d,3814209,.51*(1-d))}}c&&i.glow(0,1.16,2.01,4,lt,.43),i.pop(),i.pop()}function uu(i){return(i.shiftTelegraph??0)>0&&i.shiftTargetLane!==void 0?Math.sign(i.shiftTargetLane-i.lane):0}function Fo(i,e=9883458){i.part(i.round,5649475,0,.83,.09,.83,.73,.54,.42),i.part(i.round,e,0,1.56,.43,1.18,.94,.99,-.08),i.part(i.round,15010869,0,1.22,.62,1.23,.38,.96,-.12,0,-.08),i.part(i.point,16521536,0,1.01,1,.85,.57,.33,Et),i.part(i.round,Vt,0,1.66,.76,1.37,.51,.65);for(const t of Ye)i.part(i.round,16745472,t*.326,1.67,1.068,.577,.39,.145,0,0,t*.14)}function Qg(i,e,t,n){const s=e.hitFlash>0?lt:9883458,r=Math.sin(12*t),a=e.lane-1-(e.visualLaneX??e.lane-1),o=4*a*(1-Math.abs(a)),l=uu(e),c=.49*o+.13*l*(e.shiftTelegraph??0),u=n>(i.lowDetail?37:52);u||i.shadow(0,0,2.18,1.26,.59-.32*Math.abs(o)),i.push(0,.46*Math.abs(o)+.063*Math.abs(r),0,0,.32*o,-c);for(const h of Ye){const f=h*r;i.part(i.round,Hn,h*.33,.44,.09,.34,.56,.42,-.58+.44*f,0,-.38*h),i.part(i.round,Vt,h*.44,.16,.03+.27*f,.39,.24,.63),i.part(i.round,s,h*.57,.89+.145*f,.18-.24*f,.28,.31,.82,.33,h*.4),u||i.part(i.round,Hn,h*.73,.79+.145*f,.56-.24*f,.33,.32,.35)}if(e.hitFlash>0?Fo(i,lt):i.model(Fo),!u)for(const h of Ye)i.part(i.box,16772461,h*.326-.083,1.698,1.147,.105,.278,.022,0,0,-.44),i.part(i.point,16717889,-.83,1.26+.115*h,0,.214,.84,.21,0,0,tt+.25*h+.11*r);if(i.pop(),l){const h=.5+.5*Math.sin(12*t),f=l*(1.47+.19*h),d=1.43+.26*h;i.glow(f,1.85,1.18,2.87,16751104,.55+.38*h),i.plane(i.symbol("shift"),f,1.85,1.22,d,d,0,1,16777215,!1,!1,l>0?0:Et)}}const Na=4.52,Oo=2.39,Ho=Oo+.11,Bo=.47;class Kg{constructor(){H(this,"pending",[]);H(this,"bounds",Array.from({length:96},()=>new gi));H(this,"offsets",new Map);H(this,"anchor",new B);H(this,"up",new B);H(this,"used",0)}begin(){this.used=this.pending.length=0}reset(){this.offsets.size&&this.offsets.clear()}plaque(e,t,n,s,r,a){if(this.used===this.bounds.length)return;const o=this.bounds[this.used];o.min.set(t-r/2-.061,n-a/2-.061,s-.292),o.max.set(t+r/2+.061,n+a/2+.061,s+.316),o.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix),o.min.x<=1&&o.max.x>=-1&&o.min.y<=1&&o.max.y>=-1&&this.used++}clearOffset(e,t,n,s,r){const a=20/e.viewportHeight,o=a/e.camera.aspect;let l=s*r,c=l;for(let u=0;u<this.used;u++){const h=this.bounds[u];if(t.max.x<h.min.x-o||t.min.x>h.max.x+o)continue;const f=h.min.y-a-t.max.y,d=h.max.y+a-t.min.y,g=Math.min(f,f*n),v=Math.max(d,d*n),_=l>g&&l<v,p=c>g&&c<v;_&&(l=v),p&&(c=g),(_||p)&&(u=-1)}return l-s<=s-c+(t.max.y-t.min.y)?l:c}draw(e,t,n){if(!this.pending.length)return this.reset();const s=e.camera,r=Math.exp(-16*n);this.up.setFromMatrixColumn(s.matrixWorld,1);for(const a of this.pending){const o=as(a),l=t-a.z,c=this.offsets.get(a.id)??0;this.anchor.set(o,Na,l);let u=1;if((this.used||c)&&this.used<this.bounds.length){const h=this.bounds[this.used];h.min.set(o-Ho/2,Na-Bo/2,l-.045),h.max.set(o+Ho/2,Na+Bo/2,l+.117),h.applyMatrix4(s.matrixWorldInverse);const f=-h.min.z,d=-h.max.z/f;h.applyMatrix4(s.projectionMatrix);const g=this.clearOffset(e,h,d,c,r);Math.abs(g)>1e-4?(this.offsets.set(a.id,g),this.anchor.addScaledVector(this.up,g*f/s.projectionMatrix.elements[5]),g<0&&(u=1-2/f,this.anchor.lerp(s.position,1-u)),h.min.y+=Math.min(g,g/d),h.max.y+=Math.max(g,g/d),this.used++):this.offsets.delete(a.id)}e.push(this.anchor.x,this.anchor.y,this.anchor.z,0,0,0,u),Jg(e,a),e.pop()}}}function Jg(i,e){const t=Oo/3,n=Math.ceil(3*e.hp/e.maxHp);i.part(i.post,Vt,0,0,0,Ho,Bo,.09);for(let s=0;s<3;s++){const r=s>=n?5842737:n>1?16757524:16724273;i.part(i.post,r,(s+.5)*t-Oo/2,0,.08,t-.105,.29,.074)}}const Qc=[0,16756736,16734218,16714030];function dl(i,e=!1){i.part(i.round,4400950,0,.762,0,.816,.187,.586),i.part(i.box,ri,0,.782,.303,.223,.172,.06);for(const t of Ye)i.part(i.round,e?yt:8865075,.273*t,1.133,0,.305,.71,.596,0,0,-.08*t),i.part(i.point,e?yt:8865075,.323*t,.782,.236,.189,.212,.124,Et)}function fu(i){dl(i,!0)}function jg(i,e,t,n){const s=e.kind==="boss",r=e.kind!=="zombie",a=e.kind==="brute"&&e.maxHp>=28,o=s&&n>0,l=e.hitFlash>0?lt:r?6065966:7780412,c=r?8498231:10016071,u=s?2.4:r?1.45:1,h=Math.sin(t*(s?5:8)),f=Math.abs(h)*(s?.17:.092);i.shadow(.24*u,-.07,2.22*u,1.3*u),i.push(0,0,0,0,0,0,u);for(const d of Ye)i.push(d*.213,.704+f,0,h*.54*d),i.part(i.round,3031398,0,-.23,0,.319,.531,.354),i.part(i.ball,l,0,-.514,0,.27,.33,.28),i.part(i.round,r?Hn:5714731,0,-.628,.109,.374,.226,.542),i.pop();if(i.push(0,f,0,.086,.09*h,.067*h),i.part(i.round,l,0,1.044,0,.706,.83,.478),i.model(r?fu:dl),o){const d=Qc[n],g=.5+.5*Math.sin(t*(5+n*2));i.part(i.round,Hn,0,1.117,.23,.89,.69,.35),i.part(i.round,ri,0,1.116,.428,.53,.53,.19,0,0,Et/4),i.part(i.round,Vt,0,1.116,.506,.444,.444,.129,0,0,Et/4),i.part(i.gem,d,0,1.116,.616,.473,.186,.473,tt),i.glow(0,1.116,.733,1.12+n*.14,d,.51+.43*g)}for(const d of Ye){i.push(d*.481,1.284,0,-.166+.331*h*d,d*.445,0);const g=r?.425:.264;if(i.part(i.round,l,0,0,.344,g,g,.842),i.part(i.round,c,0,0,.79,g*1.21,g*1.26,g*1.21),r){i.part(i.ball,a?yt:Ut,0,.035,.08,.618,.613,.615),(a||o)&&i.part(i.tube,ot,0,.051,.08,.684,.146,.676),i.part(i.point,a?ot:Gr,d*.241,.38,.129,.235,.525,.223,0,0,-d*.551),i.part(i.point,Ut,d*.34,.145,.074,.15,.417,.17,0,0,-d*1.189),i.part(i.box,yt,0,-.013,.677,.532,.557,.182);for(let v=-1;v<=1;v++)i.part(i.ball,s?ot:Ut,.125*v,.135,1.024,.097,.099,.057);i.part(i.tube,yt,0,0,.527,.52,.23,.52,tt)}i.pop()}i.push(0,1.841,.102,-.17,.062*h,-.117*h),i.part(i.round,l,0,0,0,1.117,.946,.918),i.part(i.round,c,0,-.298,.271,.841,.45,.504),i.part(i.round,4594985,0,-.271,.53,.659,.266,.085,0,0,-.1);for(const d of Ye)i.part(i.ball,l,d*.555,-.117,0,.218,.271,.225),i.part(i.box,lt,.174*d,d>0?-.241:-.319,.587,.114,.128,.06),i.part(i.ball,Vt,.264*d,.041,.438,.482,.506,.194),i.part(i.ball,s?16732962:16775355,.264*d,.04,.486,.426,.448,.198),i.part(i.ball,s?ot:Vt,.239*d,.051,.582,.146,.185,.089),r&&i.part(i.box,Vt,.241*d,.229,.595,.547,.098,.085,0,0,.367*d),s&&i.glow(d*.262,.045,.727,.898,16729097,.92);if(r){if(i.part(i.ball,Ut,0,.354,0,1.242,.892,1.131),i.part(i.tube,a||o?ot:yt,0,.338,0,1.348,.174,1.261),a||o){for(const d of hl)i.part(i.point,ot,d*.414,.632,.343,.31,d?.51:.727,.33,0,0,-d*.27);i.part(i.box,o?Qc[n]:yt,0,.485,.593,.214,.214,.1,0,0,Et/4)}for(let d=-2;d<=2;d++)i.part(i.ball,s?ot:Gr,Math.sin(d*.48)*.643,.348,Math.cos(d*.48)*.648,.111,.111,.111);if(s)for(const d of Ye)o?i.part(i.point,lt,d*.84,.817,0,.496,1.41,.46,0,0,-d*.756):i.part(i.point,lt,d*.647,.682,0,.33,.974,.382,0,0,-d*.602),i.part(i.tube,ri,d*.53,.501,0,.376,.152,.381,0,0,-d*.602)}else i.part(i.tube,8732708,0,.437,0,1.527,.106,1.334,-.065,0,-.082),i.part(i.round,10310962,0,.573,0,.93,.33,.83,0,0,-.082),i.part(i.box,ot,0,.518,.415,.145,.145,.057,0,0,.74);i.pop(),i.pop(),i.pop()}function ko(i){for(let e=0;e<6;e++){const t=e*Mn/6,n=(e+1)*Mn/6,s=Math.sin(t),r=Math.cos(t);i.rod(16775075,.017,s*.608,.512,r*.608,s*.467,2.274,r*.467,i.flare),i.rod(lt,.018,s*.467,2.274,r*.467,0,2.972,0,i.flare),i.rod(lt,.014,s*.467,2.274,r*.467,Math.sin(n)*.467,2.274,Math.cos(n)*.467,i.flare)}}function e_(i,e,t){i.shadow(.1,0,2.14,1.65),i.part(i.gem,ri,0,.154,0,1.942,.308,1.886),i.part(i.gem,ot,0,.318,0,1.781,.14,1.754);for(const n of hl){const s=e*.633+.2;i.push(.483*n,n?.236:.411+.075*Math.sin(e*3),n?.223:0,0,s,0,n?.38:1),i.part(i.shard,16753683,0,.251,0,1.21,.53,1.21,Et),i.part(i.gem,16498468,0,1.391,0,1.21,1.772,1.21),i.part(i.shard,16707722,0,2.616,0,.922,.716,.922),(!n||t<22)&&i.model(ko),i.pop()}if(i.glow(0,1.79,.693,4.419,16759831,.324+.103*Math.sin(4*e)),i.glow(0,.48,.806,2.42,16763978,.647),t<46)for(let n=0;n<5;n++){const s=n*Mn/5+1.7*e,r=.174+.192*We(n);i.plane(i.symbol("star"),.957*Math.cos(s),1.796+1.38*Math.sin(s*2),Math.sin(s),r,r,0,.947,16774542,!0)}!i.title&&t<28&&t>=0&&i.plane(i.label("RICOCHET!"),0,3.89,0,3.534,.72,0,Je((28-t)/5))}function du(i){i.part(i.round,10113320,0,0,0,1.649,1.449,1.457);for(const e of Ye){i.part(i.box,ot,0,e*.692,0,1.756,.164,1.558),i.part(i.box,ot,e*.736,0,0,.161,1.538,1.542),i.part(i.box,ot,0,.766,0,1.831,.093,.177,0,e*.668);for(const t of Ye)i.part(i.round,ot,e*.732,t*.637,.733,.32,.293,.267),i.part(i.ball,yt,e*.73,t*.637,.864,.105,.105,.065)}i.part(i.box,ri,0,.159,0,1.704,.136,1.548),i.part(i.round,ot,0,0,.811,.485,.539,.236),i.part(i.ball,Vt,0,0,.93,.167,.219,.099)}function t_(i,e,t){i.shadow(.15,0,2.54,2.036),i.push(0,.949+.081*Math.sin(3*t),0,0,0,.08*Je(e.hitFlash*10)),i.model(du),e.hp<e.maxHp&&i.plane(i.symbol("crack"),0,0,1.01,1.56,1.44,0,Je(1-e.hp/e.maxHp+e.hitFlash*6)),i.plane(i.label("+POWER"),0,1.36,.19,2.82,.89),i.glow(0,.42,.79,3.22,ot,.32),i.pop()}function pl(i,e=!1){for(const t of Ye)i.part(i.round,e?14223402:165063,t*1.368,1.457,0,.361,2.932,.569),i.part(i.round,yt,t*1.372,.275,0,.552,.55,.768),i.part(i.round,e?16720961:3718648,t*1.112,2.918,0,.388,.946,.524,0,0,t*.812),i.part(i.box,e?16746546:xn,t*1.348,1.591,.31,.115,1.924,.087)}function pu(i){pl(i,!0)}function mu(i,e){const t=2*(e+i.camera.position.z)*Math.tan(i.camera.fov*Et/360)/i.viewportHeight;return Je(116*t,4.8,7.4)}function n_(i,e,t,n,s){const r=e.value<0,a=r?16716854:2215935,o=Je(e.hitFlash*10);i.shadow(0,0,3.446,1.154),i.model(r?pu:pl);for(const g of Ye)i.glow(g*1.298,1.556,.45,1.57+o,a,.52+.42*o);i.plane(i.symbol("curtain"),0,1.452,0,2.481,2.904,0,.73+.12*Math.cos(5*t),a);const l=e.gateTier?.87:1.37;e.hitFlash>0&&Nr(i,l,.51,Math.max(0,.075-e.hitFlash),e.animPhase,a);const c=1+.13*o,u=(e.gateTier?2.27:2.76)*c,h=(e.gateTier?1.17:1.47)*c,f=e.gateTier?2.7-h/2:2.45+h/2;if(n>=0&&i.bars.plaque(i.camera,s,f,-n,u,h),i.part(i.round,Vt,0,f,0,u+.08,h+.08,.542),i.plane(i.label(ns(e.value)),0,f,.316,u,h),e.gateTier){const g=mu(i,n),v=g*.274,_=2.82+v/2;n>=0&&i.bars.plaque(i.camera,s,_,-n,g,v),i.part(i.round,Vt,0,_,0,g+.08,v+.08,.542),i.plane(i.label(Os[e.gateTier]),0,_,.316,g,v)}const d=e.value>=(e.maxGateValue??5)?1:Je((e.gateHits??0)/(e.gateHitsPerTick||4));i.part(i.post,Vt,0,.35,.36,2.58,.39,.16),i.part(i.post,o>.7?lt:r?16744737:xn,(d-1)*1.19,.35,.46,2.38*d,.234,.08),i.glow(0,.35,.51,2.5,a,.32+.63*o);for(let g=0;g<2;g++){const v=cn(t*.92+g/2,1);i.plane(i.symbol("chevron"),0,v*(e.gateTier?.86:1.75)+.56,.268,1.118,.58,0,Math.sin(Et*v),r?16755799:11663871,!1,!1,r?Et:0)}}function zo(i){i.part(i.post,8865075,0,1.07,0,.83,.84,.56),i.part(i.post,7780412,0,1.835,.09,1.12,.93,.93),i.part(i.post,8732708,0,2.297,.08,1.5,.13,1.25,0,0,-.07),i.part(i.post,10310962,0,2.449,.08,.95,.31,.82),i.part(i.post,4594985,0,1.565,.574,.69,.25,.067,0,0,-.1);for(const e of Ye)i.part(i.post,lt,.174*e,1.57+.04*e,.615,.13,.13,.035),i.part(i.stone,16775355,.262*e,1.89,.566,.42,.47,.19),i.part(i.post,Vt,.235*e,1.92,.685,.157,.196,.07)}function i_(i,e){const t=Math.sin(e*8),n=.09*Math.abs(t);i.shadow(.13,0,2.08,1.24),i.push(0,n,0,.06,.09*t,.068*t),i.model(zo);for(const s of Ye)i.part(i.post,7780412,.61*s,1.29,.42,.27,.31,.97,-.13+.4*s*t,.32*s),i.part(i.post,10016071,.76*s,1.36-.31*s*t,.89,.34,.36,.32),i.part(i.post,3031398,.22*s,.41,0,.34,.69,.36,.55*t*s),i.part(i.post,5714731,.22*s,.119,.09-.23*s*t,.39,.24,.52);i.pop()}function Kr(i,e=!1,t=!1){const n=e?6065966:7780412;i.part(i.post,3031398,0,.38,0,.671,.76,.5),i.part(i.post,e?yt:8865075,0,1.12,0,.84,.8,.58),i.part(i.post,n,0,1.866,.15,1.11,.972,.85),i.part(i.post,e?Ut:8732708,0,2.341,.16,1.309,.33,1.034),t&&i.part(i.post,ot,0,2.374,.68,1.37,.183,.117);for(const s of Ye)i.part(i.post,n,s*.654,1.31,.35,.376,.381,.922),i.part(i.software?i.post:i.stone,lt,s*.236,1.957,.59,.356,.365,.111)}function gu(i){Kr(i,!0)}function _u(i){Kr(i,!0,!0)}function vu(i){i.part(i.tube,ul,0,.961,0,1.326,1.924,1.326);for(const e of Dg)i.part(i.tube,9642784,0,e,0,1.407,.121,1.407),i.part(i.tube,16732980,0,e+.041,0,1.415,.053,1.415);i.part(i.tube,ot,0,.965,0,1.337,.789,1.337),i.part(i.tube,yt,.34,1.95,0,.242,.082,.242)}function xu(i){for(const e of Ye){for(const t of Ye)i.part(i.box,9719847,e*.94,.826,t*.217,.227,1.785,.218,-t*.327);i.part(i.tube,ul,e*.938,1.852,0,.32,.281,.32)}for(const e of ru){i.part(i.box,6041636,0,e,.303,2.686,.565,.218);for(const t of Ye)i.part(i.ball,Ut,t*1.199,e,.458,.133,.136,.079)}}function s_(i,e,t,n,s=0,r=!1){const a=e.z-t,o=i.software?ei(e)||e.kind==="boss"||r?cl:Rg:ll;if(!e.alive||a<-1.5||a>o)return;const l=n+e.animPhase,c=as(e),u=ei(e)?0:Je(e.hitFlash*10)*(e.kind==="boss"?.025:.072);i.push(c,0,-a,0,0,0,1+u+(r&&!ei(e)?Ni(n)*.045:0)),e.kind==="brute"&&i.bars.pending.push(e);const h=i.software&&e.kind==="zombie"&&!i.title?18:i.lowDetail?23:52;if(a>h&&(e.kind==="zombie"||e.kind==="brute")){const f=e.kind==="brute";i.push(0,.06*Math.sin(l*8),0,0,0,0,f?1.45:1),i.model(f?e.maxHp>=28?_u:gu:Kr),e.hitFlash>0&&i.glow(0,1.52,.97,3.3,lt,Je(e.hitFlash*10)),i.pop(),i.pop();return}switch(e.kind){case"boss":case"zombie":case"brute":i.software&&e.kind==="zombie"&&a>6?i_(i,l):jg(i,e,l,s);break;case"shifter":Qg(i,e,l,a);break;case"crystal":e_(i,l,a);break;case"supply_crate":t_(i,e,l);break;case"evo_gate":case"penalty_gate":n_(i,e,l,a,c);break;case"barrel":i.shadow(.099,0,1.955,1.782),i.model(vu),i.plane(i.symbol("fire"),0,.981,.691,.839,.836),i.glow(.319,1.822,.55,.754,16756566,.416+.314*Math.sin(4*l));break;case"barricade":i.shadow(.098,0,3.11,1.063),i.model(xu);for(const f of Ye)i.glow(f*.938,1.917,.171,.686,16725270,.693+.282*Math.sin(l*5));for(const f of ru)i.plane(i.symbol("stripes"),0,f,.435,2.595,.485);break}if(e.hitFlash>0&&!ei(e)){const f=e.kind==="boss";i.glow(0,fl(e),f?2.5:1.141,f?6.2:4.04,lt,Je(e.hitFlash*9))}i.pop()}const r_=[["zombie",0,4,-.5],["crystal",2,5.5],["zombie",0,7,.94],["zombie",0,9,-.78],["zombie",1,10],["barrel",2,12],["evo_gate",0,15],["penalty_gate",2,27]].map(([i,e,t,n])=>({kind:i,lane:e,z:t,subX:n,value:i==="penalty_gate"?-2:2,gateTier:i==="evo_gate"?2:void 0,hp:1,maxHp:1,id:String(t),alive:!0,hitFlash:0,animPhase:t}));function a_(i,e,t){const n=i.symbol("tracer");for(const s of e.projectiles){const r=s.z-e.z;if(!s.alive||r<0||r>ll)continue;const a=Rn(e.laneVisualX*nn,mn(s.lane),Je(r/7))+s.barrelOffset,o=Rn(2.62,1.43,Je(r/23)),l=e.overdriveActive||s.overdrive,c=l?16765751:s.tier===4?xn:s.tier===3?16738861:16750868,u=(l?.96:.71)+.009*r,h=Math.min(r+.42,l?3.9:2.86),f=-Math.max(1.54,r-h*.32);i.plane(n,a,o,f,u,h,-1.42,1,c,!0),i.plane(n,a,o+.015,f,u*.42,h*.82,-1.42,.98,lt,!0),i.glow(a,o+.07,f-.15,u*1.36,c,.53)}if(e.overdriveActive)for(const s of Ye)for(let r=0;r<10;r++){const a=cn(r*.3+t*1.74,1);i.plane(n,s*(5.54+We(r)*5.2),.7+We(r+27)*4.45,a*37-34,.32,8+We(r)*6,-tt,.57*Math.sin(a*Et),16767308,!0)}}const Kc=[3,6,14,19];function o_(i,e,t,n){const s=e.type==="crystal_ricochet",r=e.arcPoints,a=Je((.364-n)*5),o=s?16758037:xn;let l=mn(r?.[0]?.lane??e.lane),c=s?.731:1.548,u=t-(r?.[0]?.z??e.z);for(let h=1;h<(r?.length||Kc.length+1)&&!(n<(h-1)*.018);h++){const f=l,d=c,g=u,v=mn(r?.[h]?.lane??(h%2?0:2)),_=r?.[h]?.z??e.z+Kc[h-1],p=s?.731+Je((_-e.z)/23)*3.368:1.548;for(let M=1;M<=5;M++){const T=Rn(f,v,M/5),E=Rn(d,p,M/5)+(M===5?0:(We(h*10+M+Math.floor(32*n))-.5)*.63),R=Rn(g,t-_,M/5);s?i.bolt(l,c,u,T,E,R,a):(i.rod(o,.149*a,l,c,u,T,E,R,i.flare),i.rod(lt,.066*a,l,c+.092,u+.106,T,E+.092,R+.106,i.flare)),i.glow(T,E,R+.149,1.82,o,.32*a),l=T,c=E,u=R}i.plane(i.symbol("star"),l,c,u+.147,2.36,2.36,0,.8*a,lt,!0)}}const vr=[4.9,6.2,7.4];class l_{constructor(){H(this,"slots",[null,null,null]);H(this,"point",new B)}reset(){this.slots.fill(null)}retire(e){const t=this.slots.indexOf(e);t>=0&&(this.slots[t]=null)}show(e,t){const{ev:n}=e;(n.type==="boss_phase_shift"||n.type==="kill_boss")&&this.slots.fill(null);let s=t?0:1;for(let r=0;r<this.slots.length;r++){const a=this.slots[r];if(a){if(a.age>=1){this.slots[r]=null;continue}a.ev.type===n.type?(n.time-a.ev.time<=.22+1e-9&&n.type==="barrel_explode"&&(e.value=Math.max(a.value,e.value),e.caption=Xr[e.value]),this.slots[r]=null):!t&&(Math.abs(vr[r]-vr[1])<1.2||Math.abs(mn(a.ev.lane)-mn(n.lane))<3.5)&&(s=2)}}if(s&&this.slots[s]){const r=3-s;if(!this.slots[r])s=r;else{if(n.type==="lane_switch")return;this.slots[s]?.ev.type==="crystal_ricochet"&&(s=r)}}this.slots[s]=e}draw(e,t,n,s){let r=0;for(let P=0;P<this.slots.length;P++){const N=this.slots[P];N&&N.age<1?r++:this.slots[P]=null}if(!r)return;const a=e.camera,o=a.aspect<.85,l=t.entities.at(-1),c=l?.kind==="boss"&&l.alive?l.z-t.z:1/0,u=!!Ba(t),h=u||t.tutorial.active,f=n<=840||s<=580,d=u&&this.slots.some(P=>P?.ev.type==="boss_phase_shift"),g=n>=1160&&s>=581,v=n<=640?192:f?164:196,_=h&&!o&&n>=(d?560:740),p=!h&&n>=(f?780:1024);let M=(1-this.point.set(0,a.position.y,-10).project(a).y)*s/2-7,T=12;const E=n-12,R=f?108:135;let b=p?12:R;if(_){b=s<=580&&t.tutorial.active?124:f?66:88;const P=g?Math.min(484,n-840)/2:u?205:242;if(T=n/2+(g?128:0)+P+14,u){g&&(T=Math.max(T,n/2+128+Math.min(205,P)+37));const N=this.point.set(3.7,8.6,.25-c).project(a);T=Math.max(T,(1+N.x)*n/2+10)}}else if(a.aspect<1&&!u&&(b=Math.max(b,144)),h&&(b=n<=640?166:n<=840?174:208),u&&(b=Math.max(b,v+(o&&s>=800?15:5))),c<=ll)for(const P of Ye){const N=this.point.set(P*3.7,8.6,.25-c).project(a);M=Math.min(M,(1-N.y)*s/2-8)}d&&(M-b<30*r||E-T<82)&&(T=(1+this.point.set(3.7,8.6,.25-c).project(a).x)*n/2+5,b=v+5,M=b+Math.min(42,s*.068)*r);const m=!h&&M-b>=s*(o?.135:.166),y=Math.min(s*(o?.063:.078),(M-b)/(m?3:r));if(y<12||E<=T)return;const D=20*Math.tan(a.fov*Et/360)/s;let C=0;for(let P=0;P<this.slots.length;P++){const N=this.slots[P];if(!N)continue;const U=u?Math.max(6.8,vr[P]):vr[P],F=this.point.set(mn(N.ev.lane),U,-Math.max(3,N.ev.z-t.z)).project(a),V=M-((m?P:C++)+.5)*y,Z=y*(.78+.085*Math.sin(Je(N.age*6)*Et)),O=(y-Z)/2,J=Je((1-F.y)*s/2,V,V+O)-O*N.age,W=p&&J-Z/2<R,Q=W?f?412:544:T,ae=W?n-(f?220:278):E,xe=Math.min(ae-Q,Z*N.caption.length/2.17*(o?.78:1)),ke=Je((1+F.x*(P?.35:1))*n/2,Q+xe/2,ae-xe/2),q=e.label(N.caption),le=Je((1-N.age)*4);e.plane(q,(ke-n/2)*D,(s/2-J)*D,-10,xe*D,Z*D,0,le,16777215,!1,!0)}}}function Mu(i,e,t,n,s){const r=t/.631;if(r>=1)return;const a=e.type==="kill_zombie"||e.type==="kill_brute";i.software&&(s=a?3:Math.ceil(s*.45));for(let o=0;o<s;o++){const l=e.id*41+o,c=o*2.4,u=(.7+We(l+1)*3.096)*Math.sqrt(r),h=1.292+t*(2.989+We(l)*8.154-t*16);if(h<0)continue;if(!i.takeParticle(i.software&&a?20:0))break;const f=(.146+We(l+8)*.262)*(1-r);i.part(i.post,o%3?n:lt,Math.cos(c)*u,h,Math.sin(c)*u,f,f*1.94,f,t*15,c,t*19+o)}}function c_(i,e,t){if(t>.82)return;const n=t/.82,s=Math.sin(Math.sqrt(n)*Et);for(let r=0;r<9&&i.takeParticle();r++){const a=Mn*r/9,o=(r%2?2.6:1.973)*Math.sqrt(n),l=(1.47+.97*We(r))*s,c=1.025+n*(1.871+3.473*We(r+7));i.part(i.stone,n<.36?16741143:r%2?4272698:6443095,Math.cos(a)*o,c,Math.sin(a)*o,l,l*1.14,l,a,n*4)}if(n<.55){const r=1-n/.55;i.part(i.ball,16757782,0,1.669,.543,4.085*s,4.23*s,3.018*s),i.part(i.ball,lt,0,1.632,1.535,3.091*s,3.012*s,2.234*s),i.glow(0,1.685,2.748,7.5,16746276,.55*r),i.plane(i.symbol("star"),0,1.721,2.679,6*s,6*s,0,.67*r,ot,!0)}Mu(i,e,t,7091505,24)}function Nr(i,e,t,n,s,r,a=!1){const o=n/(a?.42:.158);if(o>=1||!a&&!i.takeImpact())return;const l=(.16+Math.sqrt(o))*(a?2.66:1.06),c=1-o;i.glow(0,e,t,(a?5:2.43)*c,r,c),i.plane(i.symbol("star"),0,e,t,2.35*c,2.35*c,0,c,lt,!0,!1,s+o);const u=i.software?a?10:3:a?21:7;for(let h=0;h<u&&!(i.software&&!i.takeParticle(20));h++){const f=h*2.4+s,d=l*(.69+.59*We(s+h)),g=(.054+.061*c)*(a?1.54:1);i.part(i.post,h%2?r:a?ot:lt,Math.sin(f)*d,e+Math.cos(f)*d,t+h*.013,g,(.21+.49*c)*(a?1.42:1),g,0,0,-f)}}function h_(i,e,t){const{ev:n,age:s}=e,r=e.x,a=t.z-n.z;if(n.type==="boss_phase_shift"){const l=s/.61;if(l<1){const c=t.entities.at(-1);if(c?.kind!=="boss")return;const u=(c.visualLaneX??c.lane-1)*nn,h=2.6+14*Math.sqrt(l);i.plane(i.symbol("wave"),u,.16+.75*l,a,h,h,-tt,Je((1-l)*2.7)),i.glow(u,2.8,a+1.8,7,16737562,.65*(1-l))}return}if(s<.364&&(n.arcPoints?.length||n.type==="crystal_ricochet")&&o_(i,n,t.z,s),n.type==="auto_fire"){if(s<.43){const l=(n.barrelIndex??n.id)%2?1:-1,c=2.62+s*(3.73+We(n.id)*1.7-21*s);i.push(r+l*(.51+s*3.86),c,.27+s*3.3,s*19,n.id,s*26),i.part(i.flare,16758046,0,0,0,.113,.312,.113),i.part(i.post,16772470,0,-.121,0,.135,.041,.135),i.pop()}return}const o=n.type==="weapon_evolve"||n.type==="overdrive_start";switch(i.push(o?t.laneVisualX*nn:r,0,o?0:a),n.type){case"hit_brute":case"hit_zombie":case"hit_boss":case"barricade_clank":case"crate_hit":case"barrel_hit":case"crystal_hit":case"gate_charge":Nr(i,n.type==="hit_boss"?2.55:n.type==="hit_brute"?2:n.type==="gate_charge"?.85:1.3,n.type==="hit_boss"?2.76:1.13,s,n.id,e.color),i.pop();return;case"gate_flip":Nr(i,1.64,.88,s,n.id,xn,!0);break;case"kill_zombie":case"kill_brute":case"crate_break":Nr(i,1.48,.74,s,n.id,e.color);break}if(n.type==="barrel_explode"||n.type==="kill_boss"?c_(i,n,s):n.type!=="lane_switch"&&Mu(i,n,s,e.color,n.type==="crystal_ricochet"?28:13),s<.38&&(n.type==="gate_flip"||o||n.type==="crystal_ricochet"||n.type==="kill_boss")){const l=.5+8.54*Math.sqrt(s/.38);i.part(i.ring,ot,0,o?2.209:.328,0,l,l,1,-tt),i.glow(0,2.26,0,4.6,ot,.38*(1-s/.38))}i.pop()}function u_(i,e,t,n){if(e.phase!=="playing"&&e.phase!=="title")return;const s=i.software?3:5;for(const r of Ye)for(let a=0;a<s;a++){const o=cn(t*1.752+a/s+r*.41,1),l=(.265+.893*o)*(1+.62*n),c=e.laneVisualX*nn+r*(1.254+o*(.313+We(a)*.463));i.mist(c,.105+.321*o,1.401+2.718*o,l,15447933,(.31+n*.41)*(1-o)),a<2&&i.mist(e.laneVisualX*nn+r*.788,.387+o*.253,1.936+o*1.1,.19+.231*o,16772046,.283*(1-o))}}function Jc(){return{spin:0,shot:0,barrel:0,evolve:0}}function f_(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|software|mesa/i.test(n)}class d_{constructor(e){H(this,"bootStart",performance.now());H(this,"isSoftwareGL",f_());H(this,"stage",new Yc(this.isSoftwareGL));H(this,"lost",!1);H(this,"onLoss",()=>{this.lost=!0,this.callouts.reset(),this.stage.dispose()});H(this,"onRestore",()=>{this.stage=new Yc(this.isSoftwareGL),this.lost=!1,this.resize(),this.warmFrame=0});H(this,"webgl");H(this,"layers");H(this,"fallback");H(this,"effects",Array.from({length:160},()=>({ev:{type:"auto_fire",time:0,lane:1,z:0,id:0},age:1,x:0,caption:"",color:0,value:0})));H(this,"effectCount",0);H(this,"callouts",new l_);H(this,"projected",new B);H(this,"car",Jc());H(this,"width",1);H(this,"height",1);H(this,"time",0);H(this,"distance",0);H(this,"lastLevel",-1);H(this,"follow",0);H(this,"trauma",0);H(this,"slide",0);H(this,"slowTime",0);H(this,"maxSoftwarePixels",18e4);H(this,"pixelBudget",this.maxSoftwarePixels);H(this,"sampledFrames",0);H(this,"warmFrame",0);this.canvas=e;const t={alpha:!1,antialias:!this.isSoftwareGL,powerPreference:"high-performance"},n=e.getContext("webgl2",t);n?(this.webgl=new Eg({canvas:e,context:n,...t}),this.webgl.outputColorSpace=en,this.isSoftwareGL&&(this.layers=document.createElement("style"),this.layers.textContent=`
          #hud :is(#dash, #progress, #score, #drive, #weapon, #armor, #spotlight, nav,
                   #power, #coach, #boss, .gesture-coach, .lane-edge, .hold, .trail, #slide-rail) {
            will-change: transform;
          }
          #driving { will-change: opacity; }
          #driving :is(.counter svg, .copy, .icon) { will-change: transform; }
          #hud.first-paint[data-screen=title] #driving { display: none; }
          #hud.prime-rules #rules-modal:not([open]) {
            opacity: .001; pointer-events: none;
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
          #hud:is([data-screen=title], [data-screen=rules]) #fever-glow i {
            animation: brighten .46s ease-in-out infinite alternate;
          }
          #hud:is([data-screen=title], [data-screen=rules]) .drive-label .copy:last-child {
            animation: surge .46s ease-in-out infinite alternate;
          }
          #hud:is([data-screen=title], [data-screen=rules]) :is(#drive, #charge)::before,
          #hud:is([data-screen=title], [data-screen=rules]) :is(.weapon-tier, .drive-label .copy,
              #fever-glow i, #boss, #combo, #tutorial, #slide-rail, .hold, .veil-layer,
              #btn-skip-tutorial, .spotlight-corners) {
            opacity: 1; visibility: visible;
          }`,document.head.append(this.layers)),e.addEventListener("webglcontextlost",this.onLoss),e.addEventListener("webglcontextrestored",this.onRestore)):this.fallback=e.getContext("2d")??void 0,this.isSoftwareGL&&(performance.now()-this.bootStart>100&&(this.pixelBudget=145e3),this.webgl?.setClearColor(12444665)),this.resize()}sizeBuffer(){const e=this.isSoftwareGL?Math.min(.8,Math.sqrt(this.pixelBudget/(this.width*this.height))):1,t=Math.round(this.width*e),n=Math.round(this.height*e);this.isSoftwareGL&&this.canvas.width===t&&this.canvas.height===n||this.webgl?.setSize(t,n,!1)}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight);const t=Math.min(window.devicePixelRatio||1,2);this.webgl?(this.webgl.setPixelRatio(this.isSoftwareGL?1:t),this.sizeBuffer()):(this.canvas.width=Math.round(this.width*t),this.canvas.height=Math.round(this.height*t),this.fallback?.setTransform(t,0,0,t,0,0)),this.stage.camera.aspect=this.width/this.height,this.stage.viewportHeight=this.height,this.stage.bars.reset(),this.positionCamera()}positionCamera(e=1/0){const t=this.stage.camera,n=Je((1.35-t.aspect)/.89),s=Je((84-e)/30),r=1.6*(1-n)*s*s*(3-2*s),a=1.65*r,o=Rn(5.49,8.42,n)+r,l=Rn(10.74,15.87,n)+a,c=this.follow*Rn(.54,.089,n);t.fov=Rn(52,67.5,n)+this.car.shot*.18+this.trauma*1.34;const u=(1-n)*Je((570-this.height)/195)*s;t.fov+=u*17;const h=Math.max(0,4.94/(t.aspect*Math.tan(t.fov*Et/360))-l),f=this.trauma*this.trauma;t.position.set(c+f*.164*Math.sin(74*this.time),o+f*.104*Math.cos(89*this.time),l+h+this.car.shot*.046),t.lookAt(c*.68,r+u*3.4,-Rn(17,19.5,n)+a),t.updateProjectionMatrix(),t.updateMatrixWorld()}checkReset(e){if(this.isSoftwareGL&&this.slowTime>=1.5&&(e.phase==="won"||e.phase==="failed")){const t=this.slowTime/this.sampledFrames,n=t>.024?-5e4:t<.019?25e3:0,s=Je(this.pixelBudget+n,145e3,this.maxSoftwarePixels);s!==this.pixelBudget&&(this.pixelBudget=s,this.sizeBuffer()),this.slowTime=this.sampledFrames=0}e.level===this.lastLevel&&e.z>=this.distance||(this.stage.bars.reset(),this.effectCount=0,this.callouts.reset(),this.car=Jc(),this.lastLevel=e.level,this.follow=e.laneVisualX*nn,this.slide=this.trauma=0,this.distance=e.z)}handleEvents(e,t){this.checkReset(t);let n;for(const s of e){let r="",a=ot,o=0,l=!1;switch(s.type){case"auto_fire":this.car.shot=1,this.car.barrel=s.barrelIndex??0,this.trauma=Math.max(this.trauma,s.tier===2?.201:.12);break;case"lane_switch":if(this.slide=1,!s.label)continue;r="NICE DODGE!";break;case"weapon_evolve":this.car.evolve=1,l=!0,r=Os[s.tier??t.weaponTier];break;case"gate_flip":this.trauma=Math.max(this.trauma,.44),a=xn,r="FLIPPED!";break;case"gate_claim_blue":case"crate_break":l=!0,r="+POWER";break;case"gate_hit_red":a=ul,r="POWER DOWN!";break;case"overdrive_start":this.car.evolve=1,l=!0,r="OVERDRIVE!";break;case"crystal_ricochet":n=s.z,this.trauma=Math.max(this.trauma,.549),r="RICOCHET!";break;case"barrel_explode":this.trauma=Math.max(this.trauma,.871),o=Math.min(99,Math.max(1,s.combo??1)),r=Xr[o],a=16751158;break;case"boss_phase_shift":this.trauma=Math.max(this.trauma,.67),r=cu[t.bossPhase],a=16767817;break;case"kill_boss":this.trauma=1,r="BOSS SHATTERED!";break;case"kill_brute":case"kill_zombie":a=Ig;break;case"player_hit":this.trauma=.915,a=16742439;break;case"gate_charge":a=(s.gateValue??1)<0?16728598:xn;break;case"barricade_clank":case"hit_zombie":case"hit_brute":case"hit_boss":case"barrel_hit":case"crate_hit":case"crystal_hit":this.trauma=Math.max(this.trauma,s.weakHit?.324:.185),a=s.type==="crystal_hit"||s.weakHit?xn:16757542;break;default:continue}if(this.effectCount===this.effects.length)continue;const c=this.effects[this.effectCount++];if(c.ev=s,c.age=0,this.isSoftwareGL&&n!==void 0&&s.type==="kill_zombie"&&(c.age=-.072*Je((s.z-n)/23)),c.caption=r,c.color=a,c.value=o,c.x=s.type==="auto_fire"?t.laneVisualX*nn:mn(s.lane),s.type==="hit_zombie"||s.type==="kill_zombie")for(const u of t.entities){if(u.z>s.z)break;if(u.z===s.z&&u.lane===s.lane){c.x=as(u);break}}r&&this.callouts.show(c,l)}}render(e,t){if(this.lost)return;this.checkReset(e),t=e.phase==="paused"?0:Je(t,0,.05),this.isSoftwareGL&&t>0&&e.phase==="playing"?(this.slowTime+=t,this.sampledFrames++):!this.isSoftwareGL&&t>0&&(this.slowTime=Je(this.slowTime+(t>.036?t:t<.026?-t/4:0),0,.55),this.slowTime>=.55?this.stage.lowDetail=!0:this.slowTime||(this.stage.lowDetail=!1)),this.time+=t,this.distance=e.z,this.follow=Rn(this.follow,e.laneVisualX*nn,1-Math.exp(-9*t));const n=this.car;if(e.phase==="playing"&&e.hitStopTimer<=0&&(n.spin=cn(n.spin-t*e.speed/.607,Mn)),this.positionCamera(e.phase==="title"?1/0:e.length-e.z),this.stage.setChapter(e.chapter),this.webgl){const s=this.stage;s.title=e.phase==="title";const r=this.warmFrame;r<7&&(r===1&&(s.preview=!1,s.bakeModels()),r>=2&&s.bakeScenery(r-2),this.warmFrame++),s.begin(this.time,this.distance),s.scenery(this.distance),e.phase!=="title"&&Gg(s,e.length-e.z);const a=e.bossMaxPhases>=2?e.bossPhase:0,o=e.entities.at(-1),l=o?.kind==="boss"&&o.alive?o.z-e.z:1/0;e.phase!=="title"&&e.tutorial.active?Wg(s,e,this.time):e.phase!=="title"&&e.bossWeakLane!==null&&l>0&&l<=55?Zg(s,e.bossWeakLane,l,this.time):Xg(s,e.lane,this.distance);for(const c of e.phase==="title"?r_:e.entities){if(s.software&&c.z>e.z+cl)break;s_(s,c,e.z,this.time,a,e.tutorial.active&&c.id===e.tutorial.targetEntityId)}s.bars.draw(s,e.z,t),Yg(s,e,n,this.time),u_(s,e,this.time,this.slide),a_(s,e,this.time);for(let c=this.effectCount-1;c>=0;c--){const u=this.effects[c];u.age>=0&&h_(s,u,e)}this.callouts.draw(s,e,this.width,this.height),r===2&&s.primeEffects(),s.end(),this.webgl.render(s.scene,s.camera),this.isSoftwareGL&&this.webgl.getContext().flush()}else this.fallback&&this.drawFallback(this.fallback,e);this.trauma=Math.max(0,this.trauma-2.7*t),this.slide=Math.max(0,this.slide-2.3*t),n.shot=Math.max(0,n.shot-21*t),n.evolve=Math.max(0,n.evolve-2.6*t);for(let s=this.effectCount-1;s>=0;s--){const r=this.effects[s];r.age+=t,!(r.age<(r.caption?1:r.ev.type==="auto_fire"?.43:.64))&&(r.caption&&this.callouts.retire(r),this.effects[s]=this.effects[--this.effectCount],this.effects[this.effectCount]=r)}}getTutorialSpotlightScreen(e){if(!e.tutorial.active)return null;const t=au(e),n=e.tutorial.highlightLane;if(!t&&n===null)return null;const s=this.stage.camera,r=this.projected.set(t?as(t):mn(n),t?fl(t):0,t?e.z-t.z:-20).applyMatrix4(s.matrixWorldInverse),o=this.height*.5*s.projectionMatrix.elements[5]/Math.max(.2,-r.z)*(t?.kind==="boss"?5:t&&ei(t)?4.25:2.68);return r.applyMatrix4(s.projectionMatrix),{x:Je(.5+r.x*.5)*this.width,y:Je(.5-r.y*.5)*this.height,radius:Je(o,Math.min(this.width,this.height)*.135,Math.min(this.width,this.height)*.4),visible:Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&Math.abs(r.z)<=1}}projectTrackToScreen(e,t,n=0){const s=this.projected.set(mn(e),n,this.distance-t).project(this.stage.camera);return{x:(.5+s.x*.5)*this.width,y:(.5-s.y*.5)*this.height,visible:Math.abs(s.x)<=1&&Math.abs(s.y)<=1&&Math.abs(s.z)<=1}}getLaneScreenCenters(e){return[0,1,2].map(t=>{const{x:n,y:s}=this.projectTrackToScreen(t,e+2.9);return{lane:t,x:n,y:s}})}drawFallback(e,t){const n=Math.max(this.width,this.height*2.667);e.drawImage(this.stage.sky.image,(this.width-n)/2,0,n,this.height);const s=(f,d)=>this.projectTrackToScreen(f,t.z+d),r=s(1,118).y,a=this.stage.theme;e.fillStyle=Ir(a.sand),e.fillRect(0,r,this.width,this.height);const o=1-this.stage.camera.position.z;for(const f of Ye)for(let d=0;d<11;d++){const g=this.height*(.051+We(31*d+f)*.149),v=this.width*(.5+f*(.097+d*.057));e.fillStyle=Ir(a.cliff[d%2?1:2]),e.fillRect(v-g*.49,r-g,g,g*1.17),e.fillStyle=Ir(a.cliff[4]),e.fillRect(v-g*.49,r-g,g,g*.141)}e.fillStyle="#51535b",e.beginPath();for(const f of[-.68,2.68])for(const d of f<0?[o,118]:[118,o]){const g=s(f,d);e.lineTo(g.x,g.y)}e.fill(),e.strokeStyle="white",e.lineWidth=2;for(const f of[.5,1.5])for(let d=-1;d<14;d++){const g=d*8-cn(t.z,8),v=s(f,Math.max(g,o)),_=s(f,Math.max(g+4,o));e.beginPath(),e.moveTo(v.x,v.y),e.lineTo(_.x,_.y),e.stroke()}if(t.tutorial.active){const{highlightLane:f,dangerLanes:d}=t.tutorial,g=Ni(this.time);e.save();for(let v=0;v<3;v++){const _=v===f;if(!(!_&&!d.includes(v))){e.globalAlpha=.56+.39*g;for(let p=0;p<8;p++){const M=_?2+p*6.25:4+p*5,T=s(v-.47,M),E=s(v+.47,M),R=s(v,M+(_?6.25:5));e.drawImage(this.stage.symbol(_?"runway":"danger").image,T.x,R.y,E.x-T.x,T.y-R.y)}if(_)for(let p=0;p<8;p++){const M=2+cn(p*6.25+this.time*10,50),T=s(v-.32,M),E=s(v+.32,M);e.drawImage(this.stage.symbol("chevron").image,T.x,T.y,E.x-T.x,(E.x-T.x)*.35)}}}e.restore()}const l={zombie:"#76b83c",shifter:"#ff8900",brute:"#5c8f2e",boss:"#e63231",barrel:"#dc2626",penalty_gate:"#ef1132",crystal:"#fbbf24",supply_crate:"#af692c",barricade:"#facc15",evo_gate:"#38bdf8"};for(let f=t.entities.length-1;f>=0;f--){const d=t.entities[f];if(!d.alive||d.z<t.z||d.z-t.z>90)continue;const g=1+as(d)/nn,v=s(g,d.z-t.z),_=(s(g+1,d.z-t.z).x-v.x)*(d.kind==="boss"?1.64:.73);if(d.kind==="boss"&&t.bossWeakLane!==null&&d.z-t.z<=55){const T=s(t.bossWeakLane,0),E=s(t.bossWeakLane,d.z-t.z);e.strokeStyle="#ffcb18",e.lineWidth=6,e.beginPath(),e.moveTo(T.x,T.y),e.lineTo(E.x,E.y),e.stroke(),e.lineWidth=2}const p=uu(d);if(p&&(e.save(),e.translate(v.x+p*_,v.y-_*.7),e.scale(p,1),e.drawImage(this.stage.symbol("shift").image,-_*.4,-_*.4,_*.8,_*.8),e.restore()),d.kind==="brute")for(let T=0;T<3;T++)e.fillStyle=T<d.hp*3/d.maxHp?"#ffbf15":"#592731",e.fillRect(v.x-_/2+T*_/3,v.y-_*1.2,_/3-1,_*.14);e.fillStyle=ei(d)&&d.value>0?l.evo_gate:l[d.kind],e.fillRect(v.x-_/2,v.y-_,_,_),e.strokeStyle="#201828",e.strokeRect(v.x-_/2,v.y-_,_,_);const M=this.stage.label(ei(d)?ns(d.value):hu[d.kind]);e.drawImage(M.image,v.x-_*.485,v.y-_*.688,_*.97,_*.376),d.kind==="barricade"&&e.drawImage(this.stage.symbol("stripes").image,v.x-_*.5,v.y-_*.283,_,_*.227)}const c=this.getTutorialSpotlightScreen(t);if(c?.visible){const f=c.radius*(.65+.09*Ni(this.time));e.drawImage(this.stage.symbol("pointer").image,c.x-f/2,c.y-f*(1.6+.23*Math.sin(this.time*9)),f,f)}const u=s(1+t.laneVisualX,0),h=s(2,0).x-s(1,0).x;e.fillStyle="#1f2937";for(const f of Ye)e.fillRect(u.x+h*(f*.419-.102),u.y-h*.391,h*.204,h*.561);e.fillRect(u.x-h*.301,u.y-h*.668,h*.602,h*.258),e.fillStyle="#2563eb",e.fillRect(u.x-h*.462,u.y-h*.51,h*.924,h*.61),e.fillStyle="#1f2937",e.fillRect(u.x-h*.437,u.y-h*.292,h*.874,h*.314),e.fillStyle="#facc15",e.fillRect(u.x-h*.123,u.y-h*.819,h*.246,h*.312);for(const f of t.projectiles){if(!f.alive)continue;const d=s(f.lane+f.barrelOffset/nn,f.z-t.z);e.fillRect(d.x-3,d.y-21,6,21)}e.fillStyle=t.overdriveActive?"#ffd51b":"#3fffff",e.fillRect(u.x-h*.41,u.y-h*.251,h*.82*t.overdriveCharge/100,.21*h)}dispose(){this.effectCount=0,this.callouts.reset(),this.layers?.remove(),this.canvas.removeEventListener("webglcontextlost",this.onLoss),this.canvas.removeEventListener("webglcontextrestored",this.onRestore),this.lost||this.stage.dispose(),this.webgl?.dispose()}}const os={A:[12,"M0 16 3 0H9L12 16H8L7.5 13H4.5L4 16ZM5 10H7L6 3Z"],B:[11,"M0 0H7Q11 0 10.7 5Q10.7 7 9 7.7Q11 8 11 11Q11 16 7 16H0ZM4 3V6.5H5.3Q7 6.5 7 4.7T5 3ZM4 9.3V13H5Q7 13 7 11.2T5 9.3Z"],C:[11,"M11 6H7V4.5Q7 3 5.5 3T4 4.5V11.5Q4 13 5.5 13T7 11.5V10H11V12Q11 16 6 16H5Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],D:[11,"M0 0H6Q11 0 11 5V11Q11 16 6 16H0ZM4 3.2V12.8H5Q7 12.8 7 11V5Q7 3.2 5 3.2Z"],E:[10,"M0 0H10V3.4H4V6.2H9V9.6H4V12.6H10V16H0Z"],F:[10,"M0 0H10V3.5H4V6.5H9V10H4V16H0Z"],G:[11,"M11 5.5H7V4.5Q7 3 5.5 3T4 4.5V11Q4 13 5.5 13T7 11V10H5.5V7H11V16H8.5L8 14.7Q7 16 4.5 16Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],H:[11,"M0 0H4V6H7V0H11V16H7V9.5H4V16H0Z"],I:[4,"M0 0H4V16H0Z"],J:[10,"M6 0H10V11Q10 16 5 16T0 11V9H3.5V11Q3.5 13 4.8 13T6 11Z"],K:[12,"M0 0H4V6L7.5 0H12L7.6 7 12 16H7.5L5 10 4 11.5V16H0Z"],L:[9,"M0 0H4V12.5H9V16H0Z"],M:[14,"M0 0H5L7 8 9 0H14V16H10.5V6L8.4 16H5.6L3.5 6V16H0Z"],N:[11,"M0 0H4L7.5 8.6V0H11V16H7L3.5 7.6V16H0Z"],O:[11,"M0 5Q0 0 5 0H6Q11 0 11 5V11Q11 16 6 16H5Q0 16 0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],P:[11,"M0 0H6Q11 0 11 5T6 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],Q:[12,"M0 5Q0 0 5.5 0T11 5V11Q11 12 10.5 13L12 14.5 10 17 8 15.6Q7 16 5.5 16Q0 16 0 11ZM4 5V11Q4 13 6 13L5 11.8 6.6 10 7.2 10.6V5Q7.2 3 5.6 3T4 5Z"],R:[11,"M0 0H6Q11 0 11 5Q11 8 8.6 9.2L11.4 16H7L5 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],S:[11,"M11 5H7.2Q7.2 3 5.5 3Q4 3 4 4.2Q4 5.3 7 6.5Q11 8 11 11.3Q11 16 5.5 16T0 10.7H3.9Q4 13 5.6 13Q7 13 7 11.7Q7 10.5 4.3 9.4Q0 7.7 0 4.5Q0 0 5.5 0T11 5Z"],T:[11,"M0 0H11V3.5H7.5V16H3.5V3.5H0Z"],U:[11,"M0 0H4V11Q4 13 5.5 13T7 11V0H11V11Q11 16 5.5 16T0 11Z"],V:[12,"M0 0H4L6 11.5 8 0H12L9 16H3Z"],W:[16,"M0 0H4L5 10 6.5 0H9.5L11 10 12 0H16L13.6 16H9.3L8 8 6.7 16H2.4Z"],X:[12,"M0 0H4.3L6 4.7 7.7 0H12L8.4 8 12 16H7.6L6 11.5 4.4 16H0L3.6 8Z"],Y:[12,"M0 0H4L6 6 8 0H12L8 10V16H4V10Z"],Z:[10,"M0 0H10V3L4.4 12.5H10V16H0V13L5.7 3.5H0Z"],0:[11,"M0 5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],1:[8,"M0 2 4 0H7V16H3V5L0 6Z"],2:[11,"M0 5Q0 0 5.5 0T11 4.5Q11 7 8 9.4L4.6 12.6H11V16H0V13Q0 11 4 8Q7 5.5 7 4.5Q7 3 5.5 3T4 5.5H0Z"],3:[11,"M0 5Q0 0 5.5 0T11 4.4Q11 7 8.5 7.8Q11 8.6 11 11.3Q11 16 5.5 16T0 10.9H4Q4 13 5.5 13T7 11Q7 9.3 5 9.3H3.5V6.4H5Q7 6.4 7 4.6Q7 3 5.5 3T4 5Z"],4:[12,"M0 10 5 0H10V9H12V12H10V16H6V12H0ZM3.6 9H6.4V3.5Z"],5:[11,"M.5 0H10.5V3.5H4V6Q5 5 7 5Q11 5 11 10.5T5.5 16T0 11H4Q4 13 5.5 13T7 10.5Q7 8 5.6 8Q4 8 4 9.4H0Z"],6:[11,"M11 4.5H7Q7 3 5.5 3T4 5V7Q5 5.7 7 5.7Q11 5.7 11 10.5Q11 16 5.5 16T0 11V5Q0 0 5.5 0T11 4.5ZM4 11Q4 13 5.5 13T7 11T5.5 9T4 11Z"],7:[10,"M0 0H10V3L5 16H.5L6 3.4H0Z"],8:[11,"M0 4Q0 0 5.5 0T11 4Q11 7 9 7.8Q11 8.8 11 11.6Q11 16 5.5 16T0 11.6Q0 9 2 7.8Q0 6.8 0 4ZM4 4.6Q4 6.4 5.5 6.4T7 4.6T5.5 2.8T4 4.6ZM4 11.2Q4 13.2 5.5 13.2T7 11.2T5.5 9.2T4 11.2Z"],9:[11,"M0 11.5H4Q4 13 5.5 13T7 11V9Q6 10.3 4 10.3Q0 10.3 0 5.5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11.5ZM4 5Q4 7 5.5 7T7 5T5.5 3T4 5Z"],"&":[13,"M12.7 7 11 12 13 14 10 16.5 8.5 15Q7 16 4.5 16Q0 16 0 12Q0 9 3 7Q1 5 1 3.6Q1 0 5.6 0T10 3.5Q10 5.5 7 7.5L8.6 9.4 9.5 7ZM5.1 10Q2 13 5.2 13L6.6 12.5ZM5.2 5.3Q8 2.6 5.6 2.6Q3.9 2.6 5.2 5.3Z"],"!":[4,"M0 0H4L3.6 11H.4ZM0 12.4H4V16H0Z"],"?":[10,"M0 5Q0 0 5 0T10 4Q10 6.5 7.5 8.3Q6.5 9 6.5 11H3Q3 8 4.6 6.8Q6.5 5 6.5 4.3Q6.5 3 5 3T3.6 5Z M3 12.5H7V16H3Z"],"/":[8,"M0 17 5 -1H8L3 17Z"],"+":[11,"M0 6.5H4V2.5H7V6.5H11V9.5H7V13.5H4V9.5H0Z"],"=":[11,"M0 4H11V7H0ZM0 9H11V12H0Z"],"-":[8,"M0 6H8V9.5H0Z"],"×":[12,"M0 4 2 2 6 6 10 2 12 4 8 8 12 12 10 14 6 10 2 14 0 12 4 8Z"],":":[4,"M0 3H4V7H0ZM0 10H4V14H0Z"],"—":[13,"M0 7H13V9.5H0Z"],".":[4,"M0 12H4V16H0Z"],",":[4,"M0 11H4V15L1 17H0L1 15H0Z"],"(":[6,"M6 0Q1 8 6 16H2Q-2 8 2 0Z"],")":[6,"M0 0Q5 8 0 16H4Q8 8 4 0Z"],"·":[4,"M0 6H4V10H0Z"],"•":[5,"M0 5.5H5V10.5H0Z"],"←":[14,"M0 8 7 1V6H14V10H7V15Z"],"→":[14,"M14 8 7 1V6H0V10H7V15Z"]},Yt=(i,e=0,t=0,n=1)=>`<use href="#${i}" transform="translate(${e} ${t}) scale(${n})"/>`,wt=(i,e=48)=>`<svg class="icon" viewBox="0 0 ${e} ${e}" aria-hidden="true">${Yt(i)}</svg>`;function Su(i){let e=0,t="";for(const n of i.toUpperCase()){const s=os[n];s&&(t+=`<use x="${e}" href="#char${n.charCodeAt(0)}"/>`),e+=s?s[0]+1.5:4.8}return{paths:t,width:e-1.5}}function at(i){const{width:e,paths:t}=Su(i),n=`<svg aria-hidden="true" viewBox="-1 -1 ${e+2} 18" style="width:${(e+2)/16}em">${t}</svg>`;return`<span class="copy"><span class="sr">${i.replaceAll("&","&amp;")}</span>${n}</span>`}const p_=new Map(Object.entries(os).map(([i,[,e]])=>[i,new Path2D(e)])),jc=new Map;function xr(i,e,t,n=!1){const s=De(i),r=i+":"+e,a=jc.get(r);if(n){if(a)return}else{if(s.getAttribute("aria-label")===e)return;s.textContent=e,s.setAttribute("aria-label",e)}const o=n?s.cloneNode(!1):s,l=o.getContext("2d",{willReadFrequently:!0});if(l.clearRect(0,0,o.width,o.height),a){l.drawImage(a,0,0);return}n&&jc.set(r,o);let c=-1.5;for(const h of e.toUpperCase())c+=os[h]?os[h][0]+1.5:4.8;const u=Math.min(o.width/c,o.height/18);l.save(),l.fillStyle=t,l.translate((o.width-c*u)/2,o.height/18),l.scale(u,o.height/18);for(const h of e.toUpperCase()){const f=p_.get(h);f&&l.fill(f,"evenodd"),l.translate(f?os[h][0]+1.5:4.8,0)}l.restore()}const Vo={intro:"",standard:"",hard:"HARD",relief:"BONUS",boss:"BOSS"};function eh(i){const e=Vo[i];return e?`<span class="flow-tag ${i}">${i==="boss"?wt("crown"):""}${at(e)}</span>`:""}function kt(i,e,t,n,s,r,a="none",o=0){const{width:l,paths:c}=Su(i);return`<g transform="translate(${e-n/2} ${t}) scale(${n/l} ${s/16})"
    fill="${r}" stroke="${a}" stroke-linejoin="round" stroke-width="${o}">${c}</g>`}const m_=Object.entries(os).map(([i,[,e]])=>`<path id="char${i.charCodeAt(0)}" fill-rule="evenodd" d="${e}"/>`).join(""),Bt="#2f1d12",g_=`<svg width="0" height="0" class="library" aria-hidden="true"><defs>
  ${m_}
  <g id="digits">${Array.from({length:10},(i,e)=>Yt("char"+(48+e),e===1?2:0,e*18+1)).join("")}</g>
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
  <g stroke="${Bt}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path id="crown" fill="currentColor" d="M2 11 14 20 24 4 34 20 46 11 41 34H7ZM7 37H41V43H7Z"/>
    <g id="gold-star" stroke="${Bt}" stroke-width="2.8" stroke-linejoin="round">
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
    <g id="shield" stroke="${Bt}" stroke-width="2.7" stroke-linejoin="round">
      <path d="M24 2Q34 9 44 9Q44 35 24 46Q4 36 4 9Q15 9 24 2Z" fill="url(#sun)"/>
      <path d="M24 9 38 14Q37 30 24 39Q11 30 10 14Z" fill="url(#blue)" stroke-width="1.7"/>
      <path d="M25 12 17 26H23L21 35 31 21H25Z" fill="#fff6bd" stroke="none"/>
    </g>
    <g id="broken" stroke="${Bt}" stroke-width="2.7" stroke-linejoin="round">
      <path fill="#a78b71" d="M23 3 19 19 25 21 17 41Q5 31 4 9ZM32 6 44 9Q43 34 24 45L33 17 27 15Z"/>
    </g>
    <g id="finger" stroke="#281d29" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#ffc35e" d="M18 53 4 36C0 29 7 25 12 29L17 33V9C17 1 28 1 28 9V21C30 16 38 17 39 23Q47 18 49 26Q58 24 58 34L56 44 51 54Z"/>
      <path fill="#fff9df" stroke="none" d="M21 49 6 34Q5 30 10 31L20 40V10Q20 5 25 7L26 26 32 22 38 26 43 24 48 30 52 28Q57 34 48 49Z"/>
      <path fill="none" d="M17 31 17 36M28 20V29M39 22V31M49 26V34"/>
      <rect x="16" y="49" width="38" height="12" rx="5" fill="url(#blue)"/>
      <path stroke="#b7feff" d="M21 53H43"/>
    </g>
    <g id="smg" stroke="${Bt}" stroke-width="2.3" stroke-linejoin="round" transform="rotate(-21 24 24)">
      <path fill="url(#steel)" d="M4 10H27V13H46V19H28V22H46V28H27L24 31H18L15 40H6L9 29H3Z"/>
      <path fill="url(#sun)" d="M3 13H24V27H3ZM35 11H40V30H35Z"/>
      <path d="M10 17V23M17 17V23M19 30L21 38H28L26 30"/>
    </g>
    <g id="shotgun" stroke="${Bt}" stroke-width="2.1" stroke-linejoin="round" transform="rotate(-26 24 24)">
      <path fill="#be662c" d="M10 19 0 26 2 36 16 29 28 30 26 21Z"/>
      <rect x="14" y="12" width="34" height="9" rx="3" fill="url(#steel)"/>
      <rect x="16" y="21" width="32" height="9" rx="3" fill="url(#steel)"/>
      <path fill="url(#sun)" d="M12 13H25V30H12ZM36 12H41V30H36Z"/>
      <circle cx="17" cy="21" r="2" fill="#fdf0cd"/>
    </g>
    <g id="minigun" stroke="${Bt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
      <rect x="10" y="13" width="35" height="21" rx="3" fill="url(#steel)"/>
      <path d="M14 20H43M14 27H43"/>
      <path fill="url(#brass)" d="M2 9H18V38H2ZM32 11H39V36H32Z"/>
      <circle cx="10" cy="23" r="5" fill="#fc6836"/>
    </g>
    <g id="gatling" stroke="${Bt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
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
    <g id="zombie" stroke="${Bt}" stroke-width="2.2" stroke-linejoin="round">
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
</defs></svg>`,__=["smg","shotgun","minigun","gatling"],th=`<g stroke="${Bt}" stroke-width="5" stroke-linejoin="round">
  <path fill="url(#steel)" d="M103 53 5 42 20 67 34 67 44 88 54 88 66 110 120 110Z"/>
  <path d="M20 66 93 72M42 87 93 90" fill="none"/>
  <path d="M17 50 74 56" stroke="#fff" stroke-width="3"/>
  <path fill="url(#sun)" d="M66 95 104 99 97 144 67 145 54 121Z"/>
  <circle cx="72" cy="120" r="6" fill="url(#steel)" stroke-width="3"/>
  <g transform="rotate(-24 110 136)">${Yt("shell",84,108,1.35)}${Yt("shell",112,100,1.65)}</g>
</g>`,v_=`<svg class="emblem" viewBox="0 0 540 218" aria-hidden="true">
  ${th}<g transform="translate(540) scale(-1 1)">${th}</g>
  <path fill="url(#sun)" stroke="${Bt}" stroke-width="6" stroke-linejoin="round"
    d="M60 45 96 23 222 23 270 6 318 23 444 23 480 45 460 123 423 158 270 181 117 158 80 123Z"/>
  <path fill="#853922" stroke="${Bt}" stroke-width="5" d="M73 51 99 33H441L467 51 450 111H90Z"/>
  <path fill="#403047" d="M82 55 103 39H437L458 55 449 86H91Z"/>
  ${Yt("gold-star",248,1,.92)}
  ${kt("DEAD-TRACK",270,51,341,42,Bt,Bt,3)}
  ${kt("DEAD-TRACK",270,47,341,42,"#fff9d8")}
  ${kt("RELOAD",270,107,287,62,"#a73c18",Bt,3.6)}
  ${kt("RELOAD",270,100,287,62,"url(#sun)",Bt,1.9)}
  ${kt("RELOAD",270,100,287,62,"url(#sun)")}
  <path fill="#542b1c" stroke="${Bt}" stroke-width="4" stroke-linejoin="round" d="M11 179H529L520 196 529 213H11L20 196Z"/>
  <path stroke="#eba241" stroke-width="2" d="M29 183H511M29 209H511"/>
  ${kt("Slide to steer",131,188,201,16,"#fff0c5")}
  ${Yt("gold-star",239,184,.48)}
  ${kt("Auto-fire is on!",386,188,241,16,"#ffd752")}
</svg>`,ml=`<path fill="#a85432" d="M0 0H300V96H0Z"/>
  <path fill="#e5a758" d="M0 0H300V96H0Z"/>
  <path fill="#75605a" stroke="#fff1c7" stroke-width="4" d="M46 -5H254L320 102H-20Z"/>
  <path stroke="#ffdfaa" stroke-width="3" stroke-dasharray="16 10" d="M112 -3 94 102M188 -3 206 102"/>`,bu=`<g stroke="#21233b" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="36" cy="47" rx="38" ry="7" fill="#31262d" opacity=".4"/>
  <path fill="#2a2c3e" d="M0 25H14V49H0ZM57 25H71V49H57Z"/>
  <path fill="url(#blue)" d="M4 21 12 5H60L67 21V42H4Z"/>
  <path fill="#314360" d="M12 22 17 9H54L60 22Z"/>
  <path stroke="#b5deff" d="M22 19 25 13M30 19 33 13"/>
  <rect x="17" y="24" width="38" height="18" fill="#242330" rx="3"/>
  ${[20,28,36,44].map(i=>Yt("shell",i,26,.38)).join("")}
  <path stroke="#ff623d" stroke-width="6" d="M10 27V37M61 27V37"/>
  <path stroke="#acbbd3" stroke-width="4" d="M18 45H53"/>
</g>`,x_=`${ml}
  <path stroke="#ff972a" stroke-width="11" stroke-dasharray="10 5" stroke-linecap="round" d="M66 47V-4M88 44V-7"/>
  <path stroke="#fffeb4" stroke-width="5" stroke-dasharray="8 7" stroke-linecap="round" d="M66 46V-5M88 43V-8"/>
  <path fill="#fff589" stroke="#f77611" stroke-width="2" d="M56 41 51 25 66 36 76 23 83 39 103 23 98 46Z"/>
  <g transform="translate(41 40)">${bu}</g>
  <path fill="#8ffaff" stroke="#1d263a" stroke-width="4" stroke-linejoin="round" d="M132 45 159 21V35H263V21L290 45 263 69V55H159V69Z"/>
  <circle cx="205" cy="26" r="20" stroke="#fff8ad" stroke-width="5" fill="#ffb32c"/>
  ${Yt("finger",179,14,1.23)}`,M_=`<path fill="#153968" d="M0 0H300V96H0Z"/>
  <path fill="#71242b" d="M0 48H156L129 96H0Z"/>
  ${Yt("gate",8,1,.93)}${kt("+1 → +3",100,14,85,20,"#9dffff")}
  ${["shotgun","minigun","gatling"].map((i,e)=>Yt(i,154+e*48,0,.87)+kt("T"+(e+2),164+e*48,30,17,12,"#fff598")).join("")}
  <path fill="#ff5e46" stroke="#ffbd8b" stroke-width="2" d="M12 91V61L20 53H44L52 61V91H45V64L41 60H23L18 64V91Z"/>
  ${kt("-2",81,62,40,22,"#ffdbb2")}${kt("→",145,61,39,25,"#fff495")}
  ${Yt("gate",175,49,.94)}${kt("+1 BLUE!",257,63,74,18,"#9dffff")}`,S_=`${ml}
  <path fill="none" stroke="#213446" stroke-width="18" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="none" stroke="#55eafa" stroke-width="10" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="#55eafa" stroke="#213446" stroke-width="3" stroke-linejoin="round" d="M37 32 55 9 73 32Z"/>
  <g stroke="#302238" stroke-width="3" stroke-linejoin="round">
    <path fill="#ae6b43" d="M125 9H132V42H125ZM168 9H175V42H168Z"/>
    <path fill="#ffcf28" d="M117 13H183V34H117Z"/>
    <path fill="#302238" stroke="none" d="M118 13H128L138 34H128ZM138 13H148L158 34H148ZM158 13H168L178 34H168Z"/>
    <circle cx="128" cy="8" r="5" fill="#ff652e"/><circle cx="171" cy="8" r="5" fill="#ff652e"/>
  </g>
  <g transform="translate(113 43) rotate(-9 36 25)">${bu}</g>
  <path fill="#ffcb26" opacity=".7" d="M208 0H258L300 96H213Z"/>
  ${Yt("zombie",210,1,1.38)}
  <path fill="url(#steel)" stroke="#272339" stroke-width="3" d="M213 28Q213 3 243 3T273 28H263L244 22 224 28Z"/>
  <path fill="#fff3b4" stroke="#272339" stroke-width="2" d="M225 14 207 4 216 22ZM260 14 277 4 270 22Z"/>
  <rect x="210" y="65" width="79" height="26" rx="10" fill="#4d2313" stroke="#ffe540" stroke-width="3"/>
  ${kt("2× DPS",250,70,63,16,"#ffec62")}`,nh="M267 57 49 67 189 33 64 20",b_=`${ml}${Yt("zombie",76,0,.8)}${Yt("zombie",143,13,.88)}
  <path fill="none" stroke="#ff8f11" stroke-width="11" stroke-linejoin="round" d="${nh}"/>
  <path fill="none" stroke="#fff68b" stroke-width="5" stroke-linejoin="round" d="${nh}"/>
  <g stroke="#fffbd4" stroke-width="2.3" stroke-linejoin="round">
    <path fill="url(#sun)" d="M217 34 236 6 255 34 249 75 236 88 222 75Z"/>
    <path fill="#fff590" d="M217 34 236 6 229 37Z"/><path fill="#ffc21c" d="M229 37 236 6 244 37 236 88Z"/>
    <path fill="none" d="M217 34 229 37H244L255 34M229 37 236 88"/>
    <path stroke="#ffdc23" fill="#fff" d="M49 51 52 63 65 67 52 71 49 83 46 71 33 67 46 63Z"/>
  </g>
  <rect x="94" y="61" width="110" height="29" rx="14" fill="#643017" stroke="#ffdb4c" stroke-width="3"/>
  ${kt("2×",149,66,46,19,"#fff394")}
  <path fill="#fff381" d="M15 23 37 32 49 9 61 28 84 17 75 41 94 55 73 60 78 81 53 70 31 88 29 65 9 64 26 45Z"/>
  <g stroke="#58201b" stroke-width="2.6">
    <rect x="33" y="22" width="36" height="52" rx="6" fill="#ef4934"/>
    <path fill="#fc3" d="M31 37H71V59H31Z"/>
    <ellipse cx="51" cy="22" rx="17.5" ry="4" fill="#ff7551"/>
    <path fill="#7f2618" d="M50 41 57 54H44Z"/>
  </g>`;function Mr(i,e,t,n,s,r=e){return`<article class="rule-card">
    <h3><b>${at(String(i))}</b>${at(e)}</h3>
    <svg role="img" aria-label="${r}" class="illustration" viewBox="0 0 300 96">${t}</svg>
    <div class="caption">${at(n)}</div>
    <div class="detail">${s.map(at).join(" ")}</div>
  </article>`}function ws(i,e,t){return`<button class="coin" id="btn-${i}" aria-label="${e}" title="${e}">${wt(t)}</button>`}function tn(i,e,t="",n=""){return`<button class="action ${n}" id="btn-${i}">${t?wt(t):""}${at(e)}</button>`}const y_=`<section id="title" hidden>
  <h1><span class="sr">DEAD-TRACK RELOAD</span>${v_}
    <span class="sr">SLIDE TO STEER • AUTO-FIRE IS ON!</span>
  </h1>
  <div class="launch">
    ${tn("play","PLAY","play","primary")}
    ${tn("endless","ENDLESS","infinite")}
    ${tn("levels","LEVELS","grid")}
  </div>
</section>`;function Sr(i,e){const t=`<svg aria-hidden="true" viewBox="0 0 12 180">${Yt("digits")}</svg>`;return`<span class="counter" role="img" id="${i}">${t.repeat(e)}</span>`}function br(i,e){const t=De(i),n=String(Math.round(e));t.setAttribute("aria-label",n);const s=t.children.length-n.length;for(let r=0;r<t.children.length;r++){const a=r<s?10:Number(n[r-s]);t.children[r].style.transform=`translateY(-${a*10}%)`}}const ih=`<svg viewBox="0 0 70 64" aria-hidden="true" class="chevrons">
  <path d="M4 4H22L42 32 22 60H4L23 32ZM30 4H48L68 32 48 60H30L49 32Z"
    stroke="#ffbf00" stroke-width="8" stroke-opacity=".55" stroke-linejoin="round" fill="none"/>
  <path d="M4 4H22L42 32 22 60H4L23 32ZM30 4H48L68 32 48 60H30L49 32Z"
    stroke="#492301" stroke-width="4" stroke-linejoin="round" fill="url(#sun)"/>
</svg>`,E_=`<div id="tutorial" aria-hidden="true">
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
  <div class="lane-edge" aria-hidden="true">${ih}</div>
  <div class="gesture-coach" aria-hidden="true">
    <div class="trail"><i></i></div>${ih}
    <span class="hold">${at("HOLD!")}</span>
    <svg class="coach-hand" viewBox="0 0 64 64">${Yt("finger")}</svg>
  </div>
  <div id="coach" role="status">
    <span id="step"><canvas id="step-count" width="108" height="54"></canvas></span>
    <div class="coach-copy">
      <canvas id="instruction" width="1056" height="54"></canvas>
      <canvas id="sub-hint" width="1056" height="54"></canvas>
    </div>
    ${tn("skip-tutorial","SKIP")}
  </div>
</div>`,T_=`<section id="driving" inert>
  <div id="fever-glow" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  ${E_}
  <div id="dash">
    <button id="btn-select" class="pill" aria-label="Select level">
      <span id="level"></span><span id="flow-badge" hidden></span><span class="caret"></span>
    </button>
    <div id="armor" class="pill" role="img"></div>
    <div id="progress" class="pill" role="progressbar" aria-label="Track progress">
      <div class="track"><div id="distance"></div><div id="track-car">${wt("buggy")}</div>${wt("flag")}</div>
    </div>
    <div id="score" class="pill" role="group" aria-label="Score">${Sr("points",8)}<b id="combo">${at("COMBO ×")}${Sr("combo-count",4)}</b></div>
    <div id="loadout">
      <div id="weapon" class="pill">${__.map((i,e)=>`<span class="weapon-tier" data-tier="${e+1}"><i>${wt(i)}</i>${at(Os[e+1])}</span>`).join("")}</div>
      <div id="power" class="pill">${at("PWR ×")}${Sr("firepower",2)}</div>
      <div id="drive" role="meter" aria-label="Overdrive" aria-valuemin="0" aria-valuemax="100">
        <div class="drive-label">${at("AUTO")}${at("2× OVERDRIVE!")}</div>
        <div class="gauge"><i id="charge"></i></div>
      </div>
    </div>
  </div>
  <div id="boss" role="status">
    ${wt("zombie")}
    <span id="boss-phase">${[1,2,3].map(i=>`<em>${at("P"+i)}</em>`).join("")}</span>
    <div id="boss-health"><div><i></i></div><canvas id="boss-aim" width="825" height="54"></canvas></div>
    ${Sr("boss-hp",4)}
  </div>
  <div id="crate-hint" role="status">${wt("weapon-chest")}${at("BLAST GOLD CRATES FOR POWER!")}</div>
  <div id="slide-rail" aria-hidden="true">
    <div>${wt("left")}${at("SLIDE TO STEER · AUTO-FIRE ON")}${wt("left")}</div>
    <div class="slide-track"><i id="puck"></i></div>
  </div>
</section>`,w_=`<section id="curtain" hidden>
  <div class="parchment" id="menu" hidden>
    <h2 id="menu-title"></h2>
    <div class="actions">
      ${tn("resume","RESUME","play","primary")}
      ${tn("restart","RESTART","reset")}
    </div>
    <div id="chapter-tabs" role="tablist" aria-label="Chapters">
      ${Ci.map(({id:i})=>`<button role="tab" data-chapter="${i}" id="chapter-${i}" aria-controls="level-grid">
        ${at("CH "+i)}<span class="chapter-stars">${wt("gold-star")}<span id="chapter-score-${i}"></span></span>
      </button>`).join("")}
    </div>
    <h3 class="divider" id="chapter-title"></h3>
    <div id="level-grid" role="tabpanel"></div>
    <div class="actions">
      ${tn("menu-rules","HOW TO PLAY","help")}
      ${tn("menu-endless","ENDLESS MODE","infinite")}
    </div>
  </div>
  <div class="parchment result" id="won" hidden>
    <div id="win-stamp"></div>
    <div class="podium">
      <div id="rating" role="img"></div>
      <div id="rank"></div>
    </div>
    <h2 id="win-combo">${at("MAX COMBO")} <span id="streak"></span></h2>
    <div id="badges"></div>
    <div id="challenge"></div>
    <div class="actions">
      ${tn("next","NEXT","play","primary")}
      ${tn("replay","REPLAY","reset")}
    </div>
    ${tn("try-endless","TRY ENDLESS","infinite")}
  </div>
  <div class="parchment result" id="failed" hidden>
    <h2>${at("BUGGY WRECKED!")}</h2>
    <div id="tip"></div>
    <div class="actions">
      ${tn("retry","RETRY","reset","primary")}
      ${tn("fail-levels","LEVELS","grid")}
    </div>
  </div>
</section>`,A_=`<dialog inert id="rules-modal" role="dialog" aria-modal="true" aria-labelledby="rules-title" class="parchment">
  <header>
    <h2 id="rules-title">${wt("gold-star")}${at("HOW TO PLAY")}${wt("gold-star")}</h2>
    ${ws("dismiss","Close rules","cross")}
  </header>
  <div class="rules-grid">
    ${Mr(1,"1-FINGER STEER + AUTO-FIRE",x_,"DRAG OR TAP LANES",["Your gun fires non-stop!"])}
    ${Mr(2,"SHOOT GATES TO UPGRADE",M_,"FIRE AT RED UNTIL IT TURNS BLUE!",["Drive through blue to claim the boost."])}
    ${Mr(3,"PRISM OVERDRIVE & BARRELS",b_,"SHATTER PRISMS FOR 2× GOLDEN OVERDRIVE!",["Prisms zap 3 lanes. Blast barrels to clear hordes."])}
    ${Mr(4,"DODGE BARRICADES & MELT BOSS",S_,"DODGE STRIPES. WATCH STALKER ARROWS!",["Aim down the glowing weak lane for 2× damage."])}
  </div>
  <footer class="actions">
    ${tn("replay-tutorial","REPLAY TUTORIAL","reset")}
    ${tn("close-rules","RESUME","play","primary")}
  </footer>
</dialog>`,De=i=>document.getElementById(i),Ri=(i,e)=>{De(i).innerHTML=at(e)},ji=(i,e)=>{De(i).toggleAttribute("hidden",!e)},Fa={active:!1,blocking:!1,stepId:null,highlightLane:null,dragDirection:null,x:0,y:0,radius:0},sh=["Left","Center","Right"];function R_(i){const e=i.search(/[!.] /)+1,t=e?i.slice(0,e):"BUGGY DOWN!",n=i.slice(e).trim(),s=n.length/2,r=n.lastIndexOf(" ",s),a=n.indexOf(" ",s),o=r>=0&&(a<0||s-r<a-s)?r:a,l=o>0?[n.slice(0,o),n.slice(o+1)]:[n];return`<div id="fail-tip" role="status">${at(t)} ${l.map(at).join(" ")}</div>`}class C_{constructor(e,t){H(this,"levelsOpen",!1);H(this,"dialog");H(this,"previous");H(this,"displayedPercent",-1);H(this,"displayedLevel",0);H(this,"tutorialSpotlight",Fa);H(this,"laneChanges",0);H(this,"screen","");H(this,"crateHintSeen",!1);H(this,"crateHintUntil",0);H(this,"stars",[]);H(this,"highestUnlockedLevel",1);H(this,"currentLevel",1);H(this,"chapter",1);this.root=e,this.onCrateHint=t,e.innerHTML=`${g_}${y_}${T_}${w_}
      <nav aria-label="Game controls">
        ${ws("rules","How to Play","help")}${ws("audio","Sound","sound")}
        ${ws("haptics","Haptics","phone")}${ws("pause","Pause","pause")}
      </nav>${A_}`,this.dialog=e.querySelector("dialog")}setProgress(e){this.stars=Array.from(e.levelStars,Number),this.highestUnlockedLevel=e.highestUnlockedLevel,this.currentLevel!==e.currentLevel&&(this.chapter=Er[e.currentLevel-1].chapter),this.currentLevel=e.currentLevel,this.crateHintSeen=e.crateHintSeen,this.crateHintSeen||(this.crateHintUntil=0),(this.screen==="menu"||this.screen==="title"&&this.displayedLevel!==e.currentLevel)&&(this.screen="")}beginRun(){this.levelsOpen=!1,this.setRules(!1),this.resetTrack()}resetTrack(){this.laneChanges=0,De("slide-rail").classList.remove("subtle"),this.crateHintUntil=0,this.previous=void 0}get rulesOpen(){return this.dialog.open}setRules(e){if(e!==this.rulesOpen)if(this.dialog.inert=!e,e){const t=this.previous?.phase==="playing"?"RESUME":"GOT IT!",n=De("btn-close-rules");n.textContent!==t&&(n.innerHTML=wt("play")+at(t)),this.dialog.showModal(),this.dialog.scrollTop=0,this.dialog.querySelector(".rules-grid").scrollTop=0}else this.dialog.close()}setPreferences(e,t){De("btn-audio").setAttribute("aria-pressed",String(!e)),De("btn-haptics").setAttribute("aria-pressed",String(t))}menu(e){const t=e.phase==="paused";Ri("menu-title",t?"PAUSED":"SELECT LEVEL"),De("btn-resume").innerHTML=wt(t?"play":"left")+at(t?"RESUME":"BACK"),ji("btn-restart",t);for(const{id:n,name:s,startLevel:r,endLevel:a}of Ci){const o=this.stars.slice(r-1,a).reduce((c,u)=>c+u,0),l=(a-r+1)*3;Ri("chapter-score-"+n,o+"/"+l),De("chapter-"+n).setAttribute("aria-label",`Chapter ${n}, ${s}, ${o} of ${l} stars`)}this.selectChapter(this.chapter,e)}selectChapter(e,t){const n=Ci.find(l=>l.id===e);if(!n)return;this.chapter=e;for(const l of Ci){const c=De("chapter-"+l.id);c.setAttribute("aria-selected",String(l.id===e)),c.tabIndex=l.id===e?0:-1}const{startLevel:s,endLevel:r,name:a}=n;Ri("chapter-title",`${a} · ${s}—${r}`);const o=De("level-grid");o.setAttribute("aria-labelledby","chapter-"+e),o.innerHTML=Er.slice(s-1,r).map(({level:l,flowTag:c})=>{const u=this.stars[l-1],h=l>this.highestUnlockedLevel,f=l===(t.mode==="endless"?this.currentLevel:t.level),d=[1,2,3].map(v=>`<i class="${u>=v?"earned":""}">${wt("gold-star")}</i>`).join(""),g=Vo[c];return`<button data-level="${l}" aria-label="Level ${l}${g?", "+g:""}, ${h?"locked":u+" stars"}"
        aria-current="${f}" ${h?"disabled":""}>
        <span class="tile-number">${h?wt("lock"):""}${at(String(l))}</span>
        <span class="tile-stars">${d}</span>${eh(c)}
      </button>`}).join("")}result(e){if(e.phase!=="won"){De("tip").innerHTML=`<div class="stats">${at("SCORE "+e.score)}${at("BEST COMBO X"+e.maxCombo)}</div>`+R_(e.failTip);return}const t=e.mode==="endless"?"WAVE "+e.endlessWave:"LV."+e.level;Ri("win-stamp","DEAD-TRACK RELOAD · "+t),De("rating").setAttribute("aria-label",`${e.starsEarned} of 3 stars`),De("rating").innerHTML=[1,2,3].map(a=>`<span class="${a<=e.starsEarned?"earned":""}">${wt("gold-star")}</span>`).join(""),Ri("rank",e.starsEarned<3?"A RANK":e.hitsTaken?"S RANK":"S+ PERFECT");const n="×"+e.maxCombo,s=Math.min(236,n.length*54);De("streak").innerHTML=`<span class="sr">${n}</span>
      <svg viewBox="0 0 260 90" aria-hidden="true">
        ${kt(n,130,14,s,66,"#bf4516","#100f25",3)}
        ${kt(n,130,7,s,66,"url(#sun)","#100f25",1.6)}
        ${kt(n,130,7,s,66,"url(#sun)")}
      </svg>`,De("badges").innerHTML=at("SCORE "+e.score)+at("SHOTS "+e.shotsFired)+at(e.hitsTaken?"HITS "+e.hitsTaken:"ZERO HITS"),Ri("challenge","CAN YOU BEAT "+(e.maxCombo>=10?n:e.score)+"?");const r=e.level===e.totalLevels;De("btn-next").innerHTML=wt("play")+at(r?"PLAY AGAIN":"NEXT"),ji("btn-try-endless",r)}changeScreen(e,t){t==="menu"&&this.screen!=="rules"&&this.screen!==""&&(this.chapter=e.mode==="endless"?Er[this.currentLevel-1].chapter:e.chapter),this.screen=t,this.root.dataset.screen=t,ji("title",t==="title"),t!=="rules"&&(De("driving").inert=t!=="playing"),t==="title"&&this.dashboard(e),ji("curtain",["menu","failed","won"].includes(t));for(const r of["menu","failed","won"])ji(r,t===r);const n=De("btn-pause"),s=t==="menu"?e.phase==="paused"?"Resume":"Back":"Pause";n.title!==s&&(n.innerHTML=wt(t==="menu"?"play":"pause"),n.setAttribute("aria-label",s),n.title=s),t==="menu"&&this.menu(e),(t==="won"||t==="failed")&&this.result(e)}dashboard(e){const t=this.previous,n=e.mode==="campaign"?e.level:-e.endlessWave;if(n!==this.displayedLevel){this.displayedLevel=n,Ri("level",e.mode==="campaign"?`CH ${e.chapter} · LV ${e.level}`:"ENDLESS W"+e.endlessWave);const l=eh(e.flowTag);De("flow-badge").innerHTML=l,ji("flow-badge",!!l),De("btn-select").classList.toggle("special",!!l),De("btn-select").setAttribute("aria-label",`Select level, ${e.levelName} ${Vo[e.flowTag]}`)}if(e.weaponTier!==t?.weaponTier){const l=De("weapon");for(const c of l.children){const u=Number(c.dataset.tier);c.classList.toggle("current",u===e.weaponTier),c.setAttribute("aria-hidden",String(u!==e.weaponTier))}l.classList.toggle("evolved",!!t&&e.weaponTier>t.weaponTier)}if(e.hp!==t?.hp){const l=De("armor");l.children.length!==e.maxHp&&(l.innerHTML=`<span>${wt("shield")}${wt("broken")}</span>`.repeat(e.maxHp));for(let c=0;c<e.maxHp;c++)l.children[c].classList.toggle("lost",c>=e.hp);l.setAttribute("aria-label",`Armor ${e.hp} of ${e.maxHp}`)}if(e.score!==t?.score&&br("points",e.score),e.combo!==t?.combo&&(De("combo").classList.toggle("live",e.combo>=2),e.combo>=2&&br("combo-count",e.combo)),e.firepower!==t?.firepower&&br("firepower",e.firepower),e.overdriveActive!==t?.overdriveActive&&De("driving").classList.toggle("fever",e.overdriveActive),!t||e.overdriveCharge!==t.overdriveCharge||e.overdriveTimer!==t.overdriveTimer||e.overdriveActive!==t.overdriveActive){const l=e.overdriveActive?e.overdriveTimer/e.overdriveMax:e.overdriveCharge/100;De("charge").style.transform=`scaleX(${l})`,De("drive").setAttribute("aria-valuenow",String(Math.round(100*l)))}(!t||t.tutorial.active!==e.tutorial.active)&&De("slide-rail").classList.toggle("live",e.tutorial.active||e.mode==="campaign"&&e.level<=3),e.lane!==t?.lane&&(De("tutorial").dataset.lane=String(e.lane),De("puck").style.transform=`translateX(${(e.lane-1)*100}%)`,t&&++this.laneChanges===3&&De("slide-rail").classList.add("subtle"));const s=Math.min(100,Math.max(0,100*e.progress));(!t||Math.abs(s-this.displayedPercent)>=.15||s!==this.displayedPercent&&(s===0||s===100))&&(De("distance").style.transform=`scaleX(${s/100})`,De("track-car").style.transform=`translateX(${s-100}%)`,this.displayedPercent=s),(!t||Math.round(s)!==Math.round(t.progress*100))&&De("progress").setAttribute("aria-valuenow",String(Math.round(s)));const r=!!Ba(e),a=e.phase==="playing"&&!e.tutorial.active&&!r;!this.crateHintSeen&&a&&e.entities.some(l=>l.alive&&l.kind==="supply_crate"&&l.z>=e.z+6&&l.z<=e.z+44)&&(this.crateHintSeen=!0,this.crateHintUntil=e.elapsedTime+2.2,this.onCrateHint()),De("crate-hint").classList.toggle("live",a&&e.elapsedTime<this.crateHintUntil);const o=t&&!!Ba(t);if(r!==o&&De("driving").classList.toggle("boss-live",r),!!r){if(!o||e.bossPhase!==t.bossPhase||e.bossWeakLane!==t.bossWeakLane){const l=e.bossMaxPhases>=2;for(const[u,h]of[...De("boss-phase").children].entries())h.classList.toggle("lit",u<e.bossPhase),h.classList.toggle("unused",!l||u>=e.bossMaxPhases);const c=e.bossWeakLane;De("boss").classList.toggle("weak",l&&c!==null),l&&c!==null&&xr("boss-aim","WEAK LANE: "+sh[c].toUpperCase()+" · 2× DPS!","#fff175")}(!o||e.bossHp!==t.bossHp||e.bossMaxHp!==t.bossMaxHp)&&(De("boss-health").querySelector("i").style.transform=`scaleX(${e.bossHp/e.bossMaxHp})`,br("boss-hp",Math.ceil(e.bossHp)))}}prepareGuide(e,t){this.rulesOpen&&this.dashboard(e),De("tutorial").classList.add("live"),this.paintGuide(e,t)}guideCaptions(e,t=!1){xr("step-count",`${e.stepIndex+1}/${e.totalSteps}`,"#341927",t),xr("instruction",e.prompt,"#fff28a",t),xr("sub-hint",e.subHint,"#ffffff",t)}paintGuide(e,t){const n=e.tutorial,s=this.previous?.tutorial,r=De("tutorial");(!s?.active||s.stepId!==n.stepId||s.prompt!==n.prompt||s.subHint!==n.subHint)&&this.guideCaptions(n),(!s?.active||s.dragDirection!==n.dragDirection)&&(r.dataset.direction=n.dragDirection??"hold"),(!s?.active||s.blocking!==n.blocking)&&r.classList.toggle("blocking",n.blocking);const a=t.getTutorialSpotlightScreen(e),{x:o,y:l,radius:c}=a?.visible?a:{x:((n.highlightLane??e.lane)+.5)*innerWidth/3,y:innerHeight*.55,radius:Math.min(92,Math.max(42,innerWidth*.15))},u=73/64*1.15,h=innerWidth,f=innerHeight,d=Math.min(Math.floor(Math.min(h,f)/2),4+Math.ceil(24*u)),g=Math.max(d,Math.min(h-d,Math.round(o))),v=Math.max(d,Math.min(f-d,Math.round(l))),_=Math.min(g,v,h-g,f-v)-4,p=Math.max(1,Math.min(Math.round(c),Math.floor(_/u))),M=v-p,T=v+p,E=g-p,R=g+p;return De("spotlight").style.transform=`translate3d(${g}px,${v}px,0) scale(${p/64})`,De("veil-top").style.transform=`translate3d(0,0,0) scale(${h},${M})`,De("veil-bottom").style.transform=`translate3d(0,${T}px,0) scale(${h},${f-T})`,De("veil-left").style.transform=`translate3d(0,${M}px,0) scale(${E},${p*2})`,De("veil-right").style.transform=`translate3d(${R}px,${M}px,0) scale(${h-R},${p*2})`,{active:!0,blocking:n.blocking,stepId:n.stepId,highlightLane:n.highlightLane,dragDirection:n.dragDirection,x:g,y:v,radius:p}}update(e,t){const n=this.rulesOpen?"rules":this.levelsOpen||e.phase==="paused"?"menu":e.phase;if(n!==this.screen&&this.changeScreen(e,n),n==="playing"){this.dashboard(e);const s=e.tutorial.active;if(s!==this.previous?.tutorial.active){const r=De("tutorial");r.setAttribute("aria-hidden",String(!s)),r.classList.toggle("live",s)}this.tutorialSpotlight=s?this.paintGuide(e,t):Fa,this.previous=e}else this.tutorialSpotlight=Fa,this.previous=void 0}primaryButton(e){const t=this.rulesOpen?"close-rules":this.levelsOpen||e.phase==="paused"?"resume":e.phase==="title"?"play":e.phase==="won"?"next":e.phase==="failed"?"retry":"rules";return De("btn-"+t)}targets(e){const t=this.primaryButton(e),{left:n,top:s,width:r,height:a}=t.getBoundingClientRect(),o={id:t.id,label:t.getAttribute("aria-label")||t.textContent.trim(),x:n+r/2,y:s+a/2,radius:Math.min(r,a)/2};return e.phase!=="playing"||this.rulesOpen||this.levelsOpen?[o]:[...sh.map((c,u)=>({id:"lane-"+u,label:c+" lane",x:(u+.5)*innerWidth/3,y:innerHeight*.68,radius:Math.min(48,innerWidth*.12,innerHeight*.08)})),o]}}const As={currentLevel:1,highestUnlockedLevel:1,bestScore:0,endlessBestScore:0,soundEnabled:!0,hapticsEnabled:!0,tutorialCompleted:!1,crateHintSeen:!1,levelStars:"0".repeat(kn)};function Fs(i){return Math.max(1,Math.min(kn,Math.trunc(i)||1))}function rh(i){return Fs(i.replace(/0+$/,"").length+1)}const _t=new Fu({gameId:"012-dead-track-reload",schemaVersion:1,defaults:As,legacyMigrate(i){let e=!1;function t(c){const u=i("dead-track."+c);return u!==null&&(e=!0),u}const n=Number(t("best")),s=Array.from({length:kn},(c,u)=>{const h=Number(t("stars."+(u+1)));return Number.isSafeInteger(h)?Math.min(3,Math.max(0,h)):0}).join(""),r=rh(s),a=t("muted")!=="1",o=t("haptics")!=="0",l=t("guided")==="1";return e?{bestScore:Number.isSafeInteger(n)?n:0,levelStars:s,currentLevel:r,highestUnlockedLevel:r,soundEnabled:a,hapticsEnabled:o,tutorialCompleted:l}:null},normalize(i){return i.levelStars=i.levelStars.slice(0,kn).replace(/[^0-3]/g,"0").padEnd(kn,"0"),i.currentLevel=Fs(i.currentLevel),i.highestUnlockedLevel=Math.max(i.currentLevel,Fs(i.highestUnlockedLevel),rh(i.levelStars)),i.bestScore=Math.max(0,Math.trunc(i.bestScore)),i.endlessBestScore=Math.max(0,Math.trunc(i.endlessBestScore)),i}});function es(i,e){const t=new $r(i.currentLevel,i.bestScore);return e&&t.startCampaign(i.currentLevel),i.currentLevel===1&&i.tutorialCompleted&&t.skipTutorial(),t}function ah(i){const e=new $r(1,i.endlessBestScore);return e.startEndless(),e}function L_(){const i=document.getElementById("cg-sdk");if(!(!i||"CrazyGames"in window&&window.CrazyGames||document.readyState==="complete"))return new Promise(e=>{const t=new AbortController,{signal:n}=t,s=window.setTimeout(r,2500);function r(){clearTimeout(s),t.abort(),e()}i.addEventListener("load",r,{signal:n}),i.addEventListener("error",r,{signal:n}),window.addEventListener("load",r,{signal:n})})}async function P_(){const i=document.querySelector("#game-canvas"),e=document.getElementById("hud"),t=new zu;let n=es(As,!1);const s=new d_(i);s.render(n.getState(),0);const r=new Yu,a=new C_(e,()=>_t.patch({crateHintSeen:!0}));let o;const l=new sf,c={swipeCount:0,dragSteerCount:0,tapLaneCount:0,misTapCount:0},u=new Set(["kill_zombie","kill_brute","kill_boss","crystal_ricochet","crate_break","gate_claim_blue","gate_flip","weapon_evolve"]);let h=n.getState(),f=null,d=!As.soundEnabled,g=!1,v;const _=()=>typeof document.hasFocus=="function"?document.hasFocus():!0;let p=_(),M=document.hidden;const T=()=>M||!p;let E=!1,R=!1,b=!1,m=!1,y=null,D=!1;const C=30;let P=null,N=performance.now(),U=0,F=!0;function V(w){d=!w.soundEnabled,r.setUserMuted(d),t.setEnabled(w.hapticsEnabled),a.setPreferences(d,w.hapticsEnabled),a.setProgress(w)}V(As);function Z(){const w=P?.id;P=null,w!==void 0&&i.hasPointerCapture(w)&&i.releasePointerCapture(w)}function O(w){const ce=h;h=n.getState();const Ee=n.drainEvents();Ee.length&&!T()&&(r.playEvents(Ee),t.playEvents(Ee));for(const Pe of Ee){if(f===null&&u.has(Pe.type)&&(f=Pe.time),Pe.type==="level_won"){const ee=[..._t.get().levelStars],it=h.level-1;ee[it]=String(Math.max(Number(ee[it]),h.starsEarned)),_t.patch({levelStars:ee.join(""),currentLevel:Fs(h.level+1)}),a.setProgress(_t.get())}Pe.type==="tutorial_advance"&&h.level===1&&h.tutorial.completed&&_t.patch({tutorialCompleted:!0})}if(h.mode===ce.mode&&h.bestScore>ce.bestScore){const Pe=h.mode==="endless"?"endlessBestScore":"bestScore";h.bestScore>_t.get()[Pe]&&_t.patch({[Pe]:h.bestScore})}h.phase!=="playing"&&(h.phase!=="title"||b||a.levelsOpen)&&Z(),s.handleEvents(Ee,h),w!==void 0&&s.render(h,w),a.update(h,s)}function J(w,ce=!1){T()||(ce||Z(),E=R=b=!1,a.beginRun(),f=null,w(),N=performance.now(),O())}function W(w,ce=!1){const Ee=Fs(w);_t.patch({currentLevel:Ee,highestUnlockedLevel:Math.max(_t.get().highestUnlockedLevel,Ee),...ce&&{tutorialCompleted:!1}});const Pe=_t.get();return a.setProgress(Pe),Pe}function Q(w,ce=!1){J(()=>{n=es(W(w),!0)},ce)}function ae(){J(()=>{n=ah(_t.get())})}function xe(){h.mode==="endless"?ae():Q(h.level)}function ke(){J(()=>{n=es(W(1,!0),!0)})}function q(){T()||h.mode!=="campaign"||h.phase!=="playing"||(n.skipTutorial(),h.level===1&&_t.patch({tutorialCompleted:!0}),O())}function le(w,ce="campaign"){Z();const Ee=ce!=="reset"&&h.phase!=="title";n=ce==="endless"?ah(w):es(w,Ee),ce==="reset"?(E=R=b=!1,a.beginRun()):(a.resetTrack(),Ee&&(a.levelsOpen=!1,T()&&(E=!0))),n.setPaused(E||R||b),f=null,F=!0,N=performance.now(),O()}function Me(w){const ce=_t.get();if(!_t.patch(w))return;const Ee=_t.get();V(Ee),Ee.currentLevel!==ce.currentLevel||h.mode==="campaign"&&(Ee.bestScore!==ce.bestScore||!Ee.tutorialCompleted&&ce.tutorialCompleted&&h.level===1)?le(Ee):h.mode==="endless"&&Ee.endlessBestScore!==ce.endlessBestScore?le(Ee,"endless"):(h.level===1&&Ee.tutorialCompleted&&!ce.tutorialCompleted&&n.skipTutorial(),O())}function Ae(){n.setPaused(E||R||b),N=performance.now(),O()}function pe(w){T()||b||h.phase!=="playing"&&h.phase!=="paused"||(R=w,w||(E=!1),Ae())}function Ue(){T()||b||(b=!0,a.setRules(!0),Ae(),o&&a.prepareGuide(o,s))}function mt(){T()||!b||(b=!1,a.setRules(!1),Ae())}function Le(){b?mt():h.phase==="playing"||h.phase==="paused"?pe(h.phase==="playing"):(Z(),a.levelsOpen=!a.levelsOpen,a.update(h,s))}function je(w){if(T()||h.phase!=="playing")return{moved:!1,lane:h.lane};const ce=n.setLane(w);return O(),ce}function ut(w){const ce=Math.max(0,Math.min(2,h.lane+w));ce!==h.lane&&je(ce)}function $e(){if(T())return{fired:!1,reason:"not_playing",ammoLeft:h.ammo,tier:h.weaponTier};const w=n.fire();return O(),w}function Ct(w){if(!(T()||w.disabled)){if(!g){v=()=>Ct(w);return}switch(w.id){case"btn-play":Q(_t.get().currentLevel);break;case"btn-next":Q(h.level%kn+1);break;case"btn-replay":case"btn-retry":case"btn-restart":xe();break;case"btn-endless":case"btn-menu-endless":case"btn-try-endless":ae();break;case"btn-select":case"btn-pause":case"btn-levels":case"btn-fail-levels":case"btn-resume":Le();break;case"btn-rules":case"btn-menu-rules":Ue();break;case"btn-close-rules":case"btn-dismiss":mt();break;case"btn-replay-tutorial":ke();break;case"btn-skip-tutorial":q();break;case"btn-audio":Me({soundEnabled:d});break;case"btn-haptics":Me({hapticsEnabled:!t.isEnabled()});break;default:if(w.dataset.chapter)a.selectChapter(Number(w.dataset.chapter),h);else if(w.dataset.level)Q(Number(w.dataset.level));else return}r.playUiClick(),t.trigger("tap")}}window.addEventListener("resize",()=>{s.resize(),F=!0}),s.isSoftwareGL&&e.classList.add("first-paint"),O();function bt(){if(!s.isSoftwareGL)return;e.classList.remove("first-paint");const w=es(As,!0);let ce=-1;for(let Ee=0;Ee<60;Ee++){for(let it=0;it<8;it++)w.step(.05);const Pe=w.getState(),ee=Pe.tutorial;if(!(!ee.active||ce===ee.stepIndex)){if(o??(o=Pe),a.guideCaptions(ee,!0),ce=ee.stepIndex,ee.stepIndex+1===ee.totalSteps)break;ee.blocking&&ee.highlightLane!==null&&w.setLane(ee.highlightLane)}}!o||h.phase!=="title"||b||a.levelsOpen||(a.prepareGuide(o,s),requestAnimationFrame(()=>{h.phase!=="title"||b||a.levelsOpen||(e.classList.add("prime-rules"),requestAnimationFrame(()=>e.classList.remove("prime-rules")))}))}function an(w){T()&&(w.preventDefault(),w.stopImmediatePropagation())}for(const w of["keydown","keyup","pointerdown","pointermove","pointerup","click","cancel"])window.addEventListener(w,an,{capture:!0});window.addEventListener("pointerdown",w=>{w.isPrimary&&w.button===0&&(y=w.pointerId),m=!1,r.unlock()},{capture:!0}),e.addEventListener("click",w=>{if(w.detail>0&&(y===null||w.pointerId>0&&w.pointerId!==y))return w.preventDefault();const ce=w.target.closest("button");ce&&Ct(ce)}),e.querySelector("dialog").addEventListener("cancel",w=>{w.preventDefault(),mt()});function ft(w){if(!P||w.pointerId!==P.id)return;const ce=w.clientX-P.x;(Math.abs(ce)>=18||Math.abs(w.clientY-P.y)>=18)&&(P.moved=!0);const Ee=h.phase==="title";if(Ee){if(Math.abs(ce)<24||Math.abs(ce)<Math.abs(w.clientY-P.y))return;if(!g){const ee=ce<0?0:2,it=w.clientX;P.dragging=!0,v=()=>{Q(_t.get().currentLevel,!0),P?.dragging&&(P.x=it),c.swipeCount++,c.dragSteerCount++,je(ee)};return}Q(_t.get().currentLevel,!0)}const Pe=Ee?Math.sign(ce):Math.trunc(ce/C);if(Pe){P.dragging||c.swipeCount++,P.dragging=!0;const ee=h.lane;ut(Pe),c.dragSteerCount+=Math.abs(h.lane-ee),P.x+=Pe*C}P.dragging&&(h.lane===0&&ce<0||h.lane===2&&ce>0)&&(P.x=w.clientX)}i.addEventListener("pointerdown",w=>{P||w.button!==0||!w.isPrimary||b||a.levelsOpen||h.phase!=="playing"&&h.phase!=="title"||(w.isTrusted&&i.setPointerCapture(w.pointerId),P={id:w.pointerId,x:w.clientX,y:w.clientY,start:w.timeStamp,dragging:!1,moved:!1})}),i.addEventListener("pointermove",ft),i.addEventListener("pointerup",w=>{if(!P||w.pointerId!==P.id)return;ft(w);const ce=P;if(P=null,h.phase!=="playing"||ce.dragging||w.timeStamp-ce.start>=320)return;if(ce.moved){c.misTapCount++;return}const Ee=ce.x/window.innerWidth;c.tapLaneCount++,je(Ee<.34?0:Ee>.66?2:1)});function on(w){P?.id===w.pointerId&&(P.dragging&&(v=void 0),P=null)}i.addEventListener("lostpointercapture",on),i.addEventListener("pointercancel",on),window.addEventListener("keydown",w=>{if(w.altKey||w.ctrlKey||w.metaKey)return;const ce=w.code;if(ce==="Tab"&&(m=!0),w.target instanceof HTMLButtonElement&&w.target.dataset.chapter&&(ce==="ArrowLeft"||ce==="ArrowRight"||ce==="Home"||ce==="End")){w.preventDefault();const Re=[...e.querySelectorAll("[data-chapter]")],Fe=ce==="ArrowLeft"?-1:1,A=ce==="Home"?0:ce==="End"?Re.length-1:(Re.indexOf(w.target)+Fe+Re.length)%Re.length;m=!0,Re[A].focus(),Re[A].click();return}const Ee=ce==="Enter"||ce==="Space",Pe=["Digit1","Digit2","Digit3"].indexOf(ce),ee=ce==="KeyH"||w.key==="?",it=ce==="Escape"||ce==="KeyP";if(!(!Ee&&!ee&&!it&&Pe<0&&!["KeyA","KeyD","ArrowLeft","ArrowRight","KeyR"].includes(ce))){if(w.repeat)return w.preventDefault();if(ce==="Space"&&(D=!0),r.unlock(),!(b&&!it&&!ee)&&!(m&&(ce==="Space"||ce==="Enter")&&w.target instanceof HTMLButtonElement)){if(w.preventDefault(),!g&&(ee||it)){v=ee?Ue:Le;return}if(ee)return b?mt():Ue();if(it)return Le();if(Ee){h.phase!=="playing"&&a.primaryButton(h).click();return}if(ce==="KeyR"){h.phase==="failed"&&xe();return}h.phase==="playing"&&(Pe>=0?je(Pe):ut(ce==="ArrowLeft"||ce==="KeyA"?-1:1))}}}),window.addEventListener("keyup",w=>{w.code==="Space"&&(D||w.preventDefault(),D=!1)});function Rt(){h.phase==="paused"&&b&&(E=!0),h.phase==="playing"&&(E=!0,Ae())}function Lt(){const w=T();r.setAutoMuted(w),t.setAutoMuted(w),N=performance.now(),U=0,w&&(v=void 0,y=null,m=D=!1,Z(),Rt())}window.addEventListener("blur",()=>{p=!1,Lt()}),window.addEventListener("pagehide",()=>{M=!0,p=!1,Lt()}),document.addEventListener("visibilitychange",()=>{M=document.hidden,Lt()}),window.addEventListener("focus",()=>{p=!0,M||(M=document.hidden),Lt()}),window.addEventListener("pageshow",()=>{M=document.hidden,p=_(),Lt()}),i.addEventListener("webglcontextlost",Rt),i.addEventListener("webglcontextrestored",()=>{F=!0}),Lt(),requestAnimationFrame(()=>{requestAnimationFrame(bt),requestAnimationFrame(Qt)}),await L_(),await _t.init();const Ot=_t.get();V(Ot),(Ot.currentLevel!==h.level||Ot.bestScore||Ot.tutorialCompleted)&&(n=es(Ot,!1),F=!0,O()),g=!0,nf({version:"3.0",save:{get:()=>_t.get(),meta:()=>_t.meta(),jumpToLevel(w){le(W(w))},patch:Me,reset(){_t.reset();const w=_t.get();V(w),le(w,"reset")},flush:()=>_t.flush()},getState:()=>n.getState(),getInteractiveTargets:()=>a.targets(h),loadLevel:Q,loadEndless:ae,resetLevel:xe,setLane:je,fire:$e,setPaused:pe,skipTutorial:q,openRulesModal:Ue,closeRulesModal:mt,getAudioLog:()=>r.getAudioLog(),getHapticsLog:()=>t.getLog(),getTelemetry:()=>({...l.read(),...c,firstRewardSec:f,rulesModalOpen:b,manualPaused:R,autoFireShots:h.shotsFired,tutorialSpotlight:{...a.tutorialSpotlight},systemPaused:E||T(),backgrounded:T(),autoMuted:T(),userMuted:d,hapticsEnabled:t.isEnabled(),storageAvailable:_t.meta().adapter!=="memory"})}),v?.(),v=void 0;function Qt(w){const ce=T();ce&&Rt();const Ee=Math.min(Math.max((w-N)/1e3,0),.05);N=w;const Pe=ce||b||a.levelsOpen||h.phase==="paused";!Pe||F?(U&&l.record(w-U),U=w,Pe||n.step(Ee),O(Pe?0:Ee),F=!1):U=0,requestAnimationFrame(Qt)}}P_();
