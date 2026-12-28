var oh=Object.defineProperty;var lh=(i,e,t)=>e in i?oh(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var J=(i,e,t)=>lh(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const ml={tap:[10],lane:[8],fire:[12],charge:[12,22,14],hit:[16],combo:[16,18,22],ricochet:[14,18,22,18,28],explosion:[32,24,20],evolve:[18,24,32],win:[25,45,55],fail:[40,30,40]},ch=[14,16,26,16,30],ds={level_won:12,level_failed:11,kill_boss:10,player_hit:9,weapon_evolve:8,crystal_ricochet:7,barrel_explode:6,ammo_pickup:5,kill_zombie:4,kill_brute:4,hit_zombie:3,hit_brute:3,hit_boss:3,barricade_clank:3,fire:2,dry_fire:2,lane_switch:1,tutorial_advance:0},Yr=()=>typeof performance>"u"?Date.now():performance.now();class uh{constructor(){J(this,"enabled",!0);J(this,"autoMuted",!1);J(this,"lastPulse",-1/0);J(this,"lastKind");J(this,"vibratingUntil",0);J(this,"pending");J(this,"hasBarrel",!1);J(this,"log",[]);J(this,"flush",()=>{const e=this.pending;if(!e)return;const t=this.hasBarrel;switch(this.pending=void 0,this.hasBarrel=!1,e.type){case"lane_switch":return this.trigger("lane");case"fire":return this.trigger("fire",e.tier===2||e.tier===4?[16]:[12]);case"dry_fire":return this.trigger("tap");case"hit_zombie":case"hit_brute":case"hit_boss":case"player_hit":case"barricade_clank":return this.trigger("hit");case"kill_zombie":case"kill_brute":return this.trigger((e.combo??1)>1?"combo":"hit");case"barrel_explode":case"kill_boss":return this.trigger("explosion");case"crystal_ricochet":return this.trigger("ricochet",t?ch:ml.ricochet);case"ammo_pickup":return this.trigger("charge");case"weapon_evolve":return this.trigger("evolve");case"level_won":return this.trigger("win");case"level_failed":return this.trigger("fail");case"tutorial_advance":return}})}setEnabled(e){this.enabled=e,e||this.stop()}isEnabled(){return this.enabled}setAutoMuted(e){this.autoMuted=e,e&&this.stop()}stop(){this.pending=void 0,this.hasBarrel=!1;const e=Yr();if(e>=this.vibratingUntil)return;const t=this.lastPulse,n=()=>{const r=Yr();if(!(this.lastPulse!==t||r>=this.vibratingUntil)){this.vibratingUntil=0,this.lastPulse=r,this.lastKind=void 0;try{navigator.vibrate(0)}catch{}}},s=Math.ceil(t+7-e);s>0?setTimeout(n,s):n()}getLog(){return this.log.map(e=>({...e,pattern:e.pattern.slice()}))}clearLog(){this.log.length=0}trigger(e,t=ml[e]){if(!this.enabled||this.autoMuted)return;const n=Yr(),r=e==="win"||e==="fail"?e===this.lastKind?35:25:70;if(n-this.lastPulse<r)return;this.lastPulse=n,this.lastKind=e;const a=n+t.reduce((l,c)=>l+c,0);let o=!1;try{o=typeof navigator<"u"&&typeof navigator.vibrate=="function",o&&navigator.userActivation?.hasBeenActive!==!1&&navigator.vibrate(t)&&(this.vibratingUntil=a)}catch{o=!1}this.log.push({timeMs:Math.round(n),kind:e,pattern:t.slice(),supported:o}),this.log.length>120&&this.log.shift()}playEvent(e){!this.enabled||this.autoMuted||!ds[e.type]||(this.pending||queueMicrotask(this.flush),this.consider(e))}playEvents(e){if(!(!this.enabled||this.autoMuted||!e.length)){for(const t of e)this.consider(t);this.flush()}}consider(e){e.type==="barrel_explode"&&(this.hasBarrel=!0);const t=this.pending;(!t||ds[e.type]>ds[t.type]||ds[e.type]===ds[t.type]&&(e.combo??0)>(t.combo??0))&&(this.pending=e)}}const hh=.65,dh={lane_switch:75,dry_fire:110,barricade_clank:80},gl=25,_l=.032;function Qr(){return typeof performance>"u"?Date.now():performance.now()}const fh=[0,2,4,7,9],ph={1:{name:"fire_pistol",hz:210,gain:.38},2:{name:"fire_shotgun",hz:155,gain:.44},3:{name:"fire_saw",hz:290,gain:.26},4:{name:"fire_laser",hz:1400,gain:.24}};class mh{constructor(e,t,n,s){J(this,"start");this.ctx=e,this.output=t,this.noiseBuffer=n,this.gain=s,this.start=e.currentTime}envelope(e,t,n,s){const r=this.ctx.createGain();return r.gain.setValueAtTime(0,e),r.gain.linearRampToValueAtTime(this.gain*n,e+s),r.gain.exponentialRampToValueAtTime(this.gain*n*.19,e+t*.5),r.gain.exponentialRampToValueAtTime(1e-4,e+t),r.connect(this.output),r}tone(e,t,n,s,r=1,a=0,o=.003){const l=this.start+a,c=this.ctx.createOscillator();return c.type=e,c.frequency.setValueAtTime(t,l),n!==t&&c.frequency.exponentialRampToValueAtTime(n,l+s*.45),c.connect(this.envelope(l,s,r,o)),c.start(l),c.stop(l+s),c.frequency}noise(e,t,n,s,r=1,a=0,o=.002){const l=this.start+a,c=this.ctx.createBufferSource();c.buffer=this.noiseBuffer;const u=this.ctx.createBiquadFilter();u.type=e,u.frequency.setValueAtTime(t,l),u.frequency.exponentialRampToValueAtTime(n,l+s*.45),c.connect(u).connect(this.envelope(l,s,r,o)),c.start(l,Math.random()*(this.noiseBuffer.duration-s),s)}shell(e){this.noise("highpass",3200,1700,.04,.46,e),this.tone("sine",1930,1680,.08,.35,e),this.tone("triangle",1120,1060,.09,.48,e+.026)}brass(e,t,n){this.tone("triangle",e*.97,e,n,1,t,.012),this.tone("sine",e*2.01,e*2,n*.72,.33,t,.016)}}class gh{constructor(){J(this,"ctx");J(this,"compressor");J(this,"master");J(this,"noise");J(this,"userMuted",!1);J(this,"autoMuted",!1);J(this,"batchTime");J(this,"lastPlayed",new Map);J(this,"burst");J(this,"log",[])}unlock(){if(!(this.autoMuted||typeof window>"u"))if(!this.ctx||this.ctx.state==="closed"){const e=window.AudioContext||window.webkitAudioContext;if(!e)return;try{this.ctx=new e,this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);const t=this.noise.getChannelData(0);for(let n=0;n<t.length;n++)t[n]=Math.random()*2-1;this.syncOutput()}catch{this.ctx?.close().catch(()=>{}),this.ctx=void 0}}else!this.isMuted()&&this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{})}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncOutput())}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncOutput())}isMuted(){return this.userMuted||this.autoMuted}syncOutput(){this.burst=void 0,this.lastPlayed.clear();const e=this.ctx;if(!e||e.state==="closed")return;if(this.isMuted()){this.master&&(this.master.gain.value=0),this.compressor?.disconnect(),this.master?.disconnect(),this.master=this.compressor=void 0,e.suspend().catch(()=>{});return}const t=this.compressor=e.createDynamicsCompressor();t.threshold.value=-14,t.knee.value=10,t.ratio.value=10,t.attack.value=.003,t.release.value=.13;const n=e.createWaveShaper();n.curve=Float32Array.from({length:1025},(s,r)=>Math.tanh(1.3*(r/512-1))),this.master=e.createGain(),this.master.gain.value=hh,t.connect(n).connect(this.master).connect(e.destination),e.resume().catch(()=>{})}getAudioLog(){return this.log.map(e=>({...e}))}clearAudioLog(){this.log.length=0}sound(e,t,n,s){const r=this.batchTime??Qr(),a=this.lastPlayed.get(e);if(!(a!==void 0&&r-a<(dh[e]??gl)))return this.lastPlayed.set(e,r),this.startSound(r,e,t,n,s).voice}startSound(e,t,n,s,r){const{ctx:a,compressor:o,noise:l}=this,c=this.isMuted()||!a||!o||!l||a.state==="closed",u={timeMs:Math.round(e),sound:t,freqHz:n,gain:c?0:s,combo:r,muted:c};return this.log.push(u),this.log.length>200&&this.log.shift(),{entry:u,voice:c?void 0:new mh(a,o,l,s)}}playLaneSwitch(){const e=this.sound("lane_switch",240,.15);e&&(e.tone("triangle",240,420,.115),e.noise("bandpass",620,2300,.16,.92,0,.023),e.tone("sawtooth",83,123,.19,.27,0,.024))}playFire(e){const{name:t,hz:n,gain:s}=ph[e],r=this.sound(t,n,s);if(r)switch(e){case 1:r.noise("bandpass",3400,780,.074,.96),r.tone("triangle",n,67,.125),r.tone("sine",1230,480,.034,.34);break;case 2:r.tone("sine",n,43,.29),r.tone("triangle",124,56,.22,.85,.028),r.noise("lowpass",4500,280,.24),r.noise("bandpass",1840,310,.17,.86,.028),r.shell(.142);break;case 3:r.tone("sawtooth",n,1180,.24,.74,0,.016),r.noise("bandpass",880,4600,.23,.64,0,.028),r.tone("sine",1620,1810,.185,.39,.052);break;case 4:r.tone("sine",n,260,.245,1,0,.008),r.tone("triangle",n*2,520,.19,.41,0,.006),r.tone("sine",158,53,.21,.82);break}}playDryFire(){const e=this.sound("dry_fire",180,.17);e?.tone("triangle",180,120,.047),e?.noise("bandpass",2400,1900,.028,.88)}playKill(e,t){this.playBurst(t?"kill_brute":"kill_zombie",e)}playBurst(e,t){const n=this.batchTime??Qr(),s=Math.min(15,Math.max(0,Math.floor(t)-1)),r=196*2**(Math.floor(s/5)+fh[s%5]/12),a=this.burst;if(a&&n-a.timeMs<=gl){t>(a.entry.combo??0)&&(a.entry.combo=t,a.entry.freqHz=r,a.pitch?.setValueAtTime(r,a.chimeAt));return}const o=e==="barrel_explode"?.58:.22,{entry:l,voice:c}=this.startSound(n,e,r,o,t),u={timeMs:n,entry:l,chimeAt:(c?.start??0)+_l};if(this.burst=u,!c)return;if(e==="barrel_explode")c.tone("sine",110,32,.495),c.tone("triangle",235,66,.153,.57),c.noise("lowpass",3100,155,.47),c.noise("bandpass",1140,240,.24,.6,.073);else{const h=e==="kill_brute";c.tone("triangle",h?165:320,h?64:112,.088),h&&c.noise("bandpass",1250,420,.115,.86)}const d=(.84-s*.021)*.22/o;u.pitch=c.tone("sine",r,r,.21,d,_l,.006)}playPop(e=1){this.playKill(e,!1)}playCrystalRicochet(e){const t=this.sound("crystal_ricochet",1046.5,.23,e);t&&(t.tone("triangle",2050,310,.11,.76),t.noise("highpass",1800,4400,.075,.52),[1046.5,1318.51,1567.98,2093].forEach((n,s)=>{t.tone("sine",n,n,.27,1-s*.13,.035+s*.054,.006)}),t.shell(.224))}playBarrelExplosion(e=1){this.playBurst("barrel_explode",e)}playAmmoPickup(){const e=this.sound("ammo_pickup",587,.21);e?.shell(0),e?.tone("triangle",587,587,.135,1,.016),e?.tone("sine",880,880,.2,.86,.082),e?.tone("sine",1760,1760,.126,.3,.092)}playWeaponEvolve(e){const t=[0,261.63,293.66,329.63,392][e],n=this.sound("weapon_evolve",t,.24);n&&(n.noise("bandpass",450,3100,.245,.82,0,.094),[1,1.25,1.5,2].forEach((s,r)=>n.brass(t*s,r*.066,r===3?.34:.19)),n.tone("sine",t,t,.32,.67,.198))}playBarricadeClank(){const e=this.sound("barricade_clank",920,.22);e?.tone("triangle",920,620,.21),e?.tone("sine",1620,1270,.14,.49),e?.noise("bandpass",2500,730,.082)}playBossHit(){const e=this.sound("hit_boss",145,.39);e?.tone("triangle",145,42,.195),e?.noise("lowpass",2200,260,.14),e?.tone("sine",713,610,.16,.31)}playBossKill(){const e=this.sound("kill_boss",392,.39);e&&(e.tone("sine",120,34,.51),e.noise("lowpass",4e3,160,.41),e.noise("highpass",2700,4500,.31,.48,.048),[392,493.88,587.33,784].forEach((t,n)=>{e.tone("triangle",t,t,.54,.47,.072+n*.021,.008)}))}playPlayerHit(){const e=this.sound("player_hit",310,.42);e?.noise("lowpass",3100,240,.18),e?.tone("triangle",136,47,.19),e?.tone("sawtooth",310,134,.23,.46,.056)}playWin(){const e=this.sound("level_won",392,.24);e&&([392,523.25,659.25,783.99,1046.5].forEach((t,n)=>{e.brass(t,n*.082,n===4?.43:.22)}),e.brass(523.25,.328,.4),e.tone("sine",261.63,261.63,.44,.88,.328))}playFail(){const e=this.sound("level_failed",347,.24);e?.tone("triangle",347,245,.135,1,0,.012),e?.tone("triangle",246,114,.175,1,.107,.013),e?.tone("sine",123,57,.175,.68,.107,.013)}playUiClick(){const e=this.sound("ui_click",640,.14);e?.tone("triangle",640,395,.062),e?.tone("sine",1310,1130,.044,.36)}playEvents(e){if(e.length){this.batchTime=Qr();try{for(const t of e)this.playEvent(t)}finally{this.batchTime=void 0}}}playEvent(e){switch(e.type){case"lane_switch":return this.playLaneSwitch();case"fire":return this.playFire(e.tier??1);case"dry_fire":return this.playDryFire();case"hit_zombie":case"hit_brute":{const t=e.type==="hit_brute"?177:261;this.sound(e.type,t,.17)?.tone("triangle",t,88,.079);return}case"kill_zombie":case"kill_brute":return this.playKill(e.combo??1,e.type==="kill_brute");case"barrel_explode":return this.playBarrelExplosion(e.combo);case"crystal_ricochet":return this.playCrystalRicochet(e.combo??1);case"ammo_pickup":return this.playAmmoPickup();case"weapon_evolve":return this.playWeaponEvolve(e.tier??2);case"barricade_clank":return this.playBarricadeClank();case"hit_boss":return this.playBossHit();case"kill_boss":return this.playBossKill();case"player_hit":return this.playPlayerHit();case"level_won":return this.playWin();case"level_failed":return this.playFail();case"tutorial_advance":return}}}const Hr=20,Fc=220,_h={X:"barricade",z:"zombie",B:"brute",o:"barrel","*":"crystal",a:"ammo_crate",w:"weapon_crate",2:"evo_gate",3:"evo_gate",4:"evo_gate"};function Oc(i,e,t){if(t.length!==3)throw new Error(`Bad row at ${e}: ${t}`);for(let n=0;n<3;n++){const s=t[n];if(s===".")continue;const r=_h[s];if(!r)throw new Error(`Unknown tile: ${s}`);const a={kind:r,z:e,lane:n};r==="brute"&&(a.hp=2),r==="ammo_crate"&&(a.value=4),r==="evo_gate"&&(a.value=Number(s)),i.push(a)}}function yt(i,e,t,n,s,r,a){const o=i<=3?"intro":i<=10?"standard":i<=15?"tactical":"master",l=[];for(const[c,u]of a)Oc(l,c,u);return l.push({kind:"boss",z:t-(o==="intro"?12:18),lane:1,hp:s}),{level:i,name:e,length:t,tier:o,baseSpeed:n,bossHp:s,threeStarTier:r,entities:l,startWeaponTier:1,startAmmo:i<=10?6:5,maxAmmo:i<=10?8:10}}const xh=[yt(1,"Canyon Warmup",250,11.2,5,2,[[42,".X."],[98,"..*"],[104,"z.."],[108,".o."],[110,".z."],[156,"..a"],[158,"2.."],[214,".*."]]),yt(2,"Powder Keg",264,11.6,6,2,[[32,".za"],[64,"o.z"],[72,".oz"],[80,"zz."],[111,"..2"],[140,"a.X"],[168,"*.."],[179,".zz"],[192,"zX."],[228,"..*"],[230,".o."]]),yt(3,"Split Decision",280,12,7,2,[[32,"aX."],[58,"z.2"],[84,".Xz"],[112,".*."],[123,"zoz"],[152,"X.a"],[178,".zz"],[188,"o.."],[211,".X."],[224,"..z"],[232,"..a"],[244,"*.."]]),yt(4,"Tin Helmets",296,12.2,6,2,[[34,".B."],[51,"w.a"],[78,"BX."],[104,"..*"],[116,"Boz"],[144,".XX"],[166,"a.z"],[190,"B.2"],[216,"zoB"],[250,".*."],[262,"..o"]]),yt(5,"Switchback Pass",310,12.4,7,2,[[32,"XX."],[47,"..2"],[69,".XX"],[87,"a.."],[110,"X.B"],[137,".*."],[146,"B.z"],[158,"zo."],[187,"X.X"],[209,"w.z"],[230,"BoB"],[247,".X."],[264,"..*"],[276,".o."]]),yt(6,"Sawtooth Ridge",322,12.6,7,3,[[30,".Xw"],[56,"z.B"],[84,"oB."],[94,".oz"],[121,"XX."],[141,".a3"],[167,"B.z"],[174,".B."],[202,"*X."],[216,"BBz"],[243,".XX"],[276,"*.."],[288,".o."]]),yt(7,"Fuel Depot",334,12.8,8,3,[[31,"2z."],[55,"B.a"],[81,".oB"],[90,"oz."],[98,"B.o"],[122,"X.X"],[145,".*."],[155,"BzB"],[181,"aXz"],[202,"B.3"],[218,".XX"],[233,"zXB"],[257,"Bz."],[288,".*."],[300,"o.."]]),yt(8,"Copper Narrows",346,13,8,3,[[30,"Xw."],[53,".Bz"],[76,".XX"],[98,"a.B"],[117,"..*"],[128,"BBz"],[156,"XX."],[178,"3.z"],[196,"B.B"],[219,".Xo"],[228,".Bz"],[250,"*.."],[262,".BB"],[277,"z.a"],[300,"..*"],[312,".o."]]),yt(9,"Rattler Run",360,13.2,9,3,[[28,".X2"],[48,"z.B"],[66,"a.X"],[90,".*."],[102,"BzB"],[126,"X.X"],[148,".wz"],[170,"Bo."],[180,".oB"],[197,"XX."],[216,"3.a"],[236,"zXB"],[261,"*.."],[272,"BBz"],[290,".X."],[314,"*.."],[326,"..o"]]),yt(10,"Scrapyard Sprint",370,13.5,9,3,[[30,"wX."],[48,"B.z"],[69,"XX."],[91,"a.*"],[103,"zBB"],[124,".XX"],[144,"B.o"],[154,".oz"],[176,"z3."],[196,"X.B"],[218,"..*"],[228,"BBo"],[250,"X.X"],[270,".aB"],[287,"Boz"],[304,"X.."],[324,".*."],[336,"o.."]]),yt(11,"Dry Gulch",382,13.6,9,3,[[29,".B2"],[48,"B.X"],[59,"a.."],[80,".*."],[92,"BBz"],[112,"X.X"],[133,"Bw."],[151,".XB"],[162,"..a"],[183,"*.."],[194,"zBo"],[204,".B*"],[216,"BzB"],[241,".XX"],[260,"3.B"],[280,"B.z"],[301,"XX."],[318,".oa"],[336,"..*"],[348,".o."]]),yt(12,"High Voltage",394,13.9,10,4,[[29,"2X."],[47,"B.B"],[58,"..a"],[77,"..*"],[88,"BoB"],[99,"*z."],[110,"zBB"],[132,"XX."],[150,"w.B"],[168,"X.z"],[188,"Bo."],[196,".oB"],[217,"XX."],[235,"B.4"],[246,"a.."],[264,".*."],[276,"BBz"],[296,"X.X"],[314,".Bz"],[332,"za."],[348,"*.."],[360,"..o"]]),yt(13,"Smuggler Flats",406,14.2,10,4,[[28,"X.w"],[46,"z.B"],[56,"..a"],[75,"XX."],[94,".*."],[104,"BBo"],[115,"..*"],[128,"BBz"],[150,"X.X"],[168,"B3."],[178,"a.."],[194,".XB"],[214,"BoB"],[231,"z.X"],[249,"..4"],[266,".XX"],[284,"*.."],[295,"BzB"],[313,"X.B"],[323,"..a"],[340,"z.X"],[360,".*."],[372,"o.."]]),yt(14,"Sunburn Circuit",416,14.5,11,4,[[27,"X2."],[44,"BB."],[55,"a.."],[72,"..*"],[82,"BzB"],[103,"X.X"],[121,".wB"],[138,"X.X"],[156,"*.."],[168,"BoB"],[178,".B*"],[190,"BBB"],[211,"XX."],[228,"Bo."],[238,".zB"],[255,"4.X"],[274,"B.z"],[285,"a.."],[302,".*."],[313,"BBz"],[330,"X.X"],[348,".BX"],[370,"..*"],[382,".o."]]),yt(15,"Railhead Rush",428,14.8,12,4,[[26,".X2"],[43,"B.z"],[53,"a.."],[70,".XX"],[88,"*.."],[99,"BBz"],[116,"Bo."],[126,".oB"],[145,"XX."],[161,".3B"],[172,"..a"],[188,".*."],[199,"BzB"],[210,"..*"],[222,"zBB"],[241,"X.X"],[258,"B.4"],[275,".XB"],[293,"BB."],[304,"a.."],[320,"..*"],[331,"BBB"],[348,".XX"],[365,"zo."],[382,"*.."],[394,".o."]]),yt(16,"Redline Gorge",440,15,10,4,[[26,"wX."],[42,"B.z"],[55,"..a"],[70,"X.X"],[87,".*."],[98,"BBB"],[114,".oB"],[123,"Bo."],[141,"X.X"],[157,".3z"],[172,"B.X"],[182,"a.."],[197,"..*"],[207,"BBo"],[216,".*z"],[228,"BBz"],[247,".XX"],[263,"4.B"],[280,"X.z"],[297,".BB"],[307,"..a"],[322,"*.."],[333,"zBB"],[351,"XX."],[367,"B.o"],[377,".zB"],[394,".*."],[406,"..o"]]),yt(17,"Dynamite Bend",452,15.3,11,4,[[26,".X2"],[41,"z.B"],[57,"X.X"],[73,"*.."],[84,"BoB"],[94,".B*"],[106,"BBz"],[124,"XX."],[139,"B.w"],[149,"a.."],[164,".XB"],[179,"Bo."],[188,".oB"],[207,"X.X"],[222,".*."],[233,"BBB"],[250,"z.X"],[267,"B.4"],[283,"X.B"],[293,"..a"],[309,"Boz"],[324,"X.X"],[340,"..*"],[351,"BzB"],[369,".XX"],[385,"z.B"],[406,"..*"],[418,"o.."]]),yt(18,"Bonebreaker",464,15.6,12,4,[[25,"Xw."],[40,".Bz"],[55,".XX"],[71,"B.a"],[86,"..*"],[96,"BzB"],[112,"X.X"],[128,"oB."],[137,".oB"],[153,"XX."],[168,"3.B"],[178,"..a"],[193,"*.."],[203,"BoB"],[213,".B*"],[224,"BBB"],[240,".XX"],[255,"B.z"],[271,".X4"],[287,"z.B"],[302,"X.X"],[318,".*."],[328,"BzB"],[344,"B.X"],[354,"a.."],[369,".BB"],[385,"X.X"],[400,".oB"],[418,"*.."],[430,".o."]]),yt(19,"Thunder Mile",478,15.9,13,4,[[25,"2X."],[39,"B.B"],[49,"..a"],[64,"XX."],[79,"..*"],[89,"BBB"],[105,"X.X"],[120,"oB."],[129,".oB"],[145,".XX"],[160,"w.B"],[174,"XB."],[189,".*."],[199,"BBo"],[208,"..*"],[219,"BBz"],[236,"XX."],[251,"B.z"],[261,"a.."],[276,".X4"],[291,".BB"],[306,"X.X"],[321,"*.."],[332,"BBB"],[348,".XX"],[363,"Bo."],[372,".oB"],[388,"XX."],[403,"zXB"],[415,".a."],[432,".*."],[444,"..o"]]),yt(20,"Last Train Out",500,16.2,14,4,[[25,"X.w"],[39,"B.z"],[53,"X.X"],[68,".*."],[78,"BBz"],[94,".XX"],[108,"B.o"],[117,"aoB"],[133,"XX."],[147,"z.3"],[161,".BX"],[176,"*.."],[186,"BoB"],[195,".B*"],[206,"BBB"],[222,"X.X"],[237,".Bo"],[246,"Bz."],[256,"a.."],[270,".XX"],[284,"4.B"],[299,"zB."],[314,"..*"],[324,"BBB"],[340,"XX."],[354,"B.o"],[363,".oB"],[379,"X.X"],[393,"*.."],[403,"BBo"],[412,".*B"],[423,"BBB"],[438,"X.."],[454,"..*"],[466,".o."]])];function mr(i){return xh[Math.max(1,Math.min(Hr,Math.trunc(i)||1))-1]}function vh(i){return()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function Mh(i,e){const t=Math.max(1,Math.trunc(i)),n=vh(57005+t),s=[],r=Fc,a=Math.min(16,4+t),o=Math.min(18,11.6+t*.6);function l(c,u){const d=Math.floor(n()*3);Oc(s,e+c,u.slice(d)+u.slice(0,d))}return l(24,t<3?"aX.":"aXX"),l(44,`.${Math.min(4,t+1)}z`),l(61,"*.."),l(72,t<3?"zoz":"BoB"),l(84,t<4?"X..":"XX."),l(103,n()<.5?"w.B":"B.a"),l(121,"..*"),l(132,t<4?"z.B":"BBB"),l(148,"aX."),l(174,".*."),l(186,"o.."),s.push({z:e+r-18,lane:1,kind:"boss",hp:a}),{entities:s,waveLength:r,bossHp:a,speed:o}}const pi=3.1,zr={1:"PISTOL",2:"SHOTGUN",3:"SAW",4:"LASER"},Sh={1:"LV.1 PISTOL",2:"LV.2 SHOTGUN",3:"LV.3 SAW",4:"LV.4 LASER"},bh={1:{speed:95,damage:1,range:38,cooldown:.22},2:{speed:92,damage:2,range:34,cooldown:.22},3:{speed:86,damage:2,range:40,cooldown:.25},4:{speed:180,damage:3,range:52,cooldown:.28}},yh=32,Kr=2.2,Eh=8;function Ao(i){return i.mode==="campaign"&&i.difficultyTier==="intro"}function Bc(i){return Ao(i)?yh:38}function Hc(i){const e=i.entities.at(-1),t=e.z-i.z;return!e.alive||t>48?null:t<=Bc(i)?"shoot":"ahead"}function zc(i){if(!Ao(i)||i.bossDefeated)return;const e=i.entities.at(-1);return i.projectiles.find(t=>t.maxZ===e.z&&t.damage>=e.hp)}const xl=[{stepId:"dodge",from:14,to:44,slowMoFactor:.3,highlightLane:null,highlightFire:!1,prompt:"SWIPE or A/D — Dodge & save ammo!",subHint:"Move left or right."},{stepId:"ricochet",from:66,to:102,slowMoFactor:.28,highlightLane:2,highlightFire:!0,prompt:"TAP or SPACE — Shoot Crystal for +2 AMMO!",subHint:"Line up on the right."},{stepId:"evolve",from:128,to:162,slowMoFactor:.34,highlightLane:0,highlightFire:!1,prompt:"SWITCH LANE — Grab Shotgun Gate to evolve!",subHint:"Drive through the blue gate."}];function fs(i,e=!1){return{active:!1,completed:i,skipped:e,stepIndex:0,stepId:null,prompt:"",subHint:"",highlightLane:null,highlightFire:!1,slowMoFactor:1}}function kc(i,e){return i.map((t,n)=>{const s=t.hp??(t.kind==="brute"?2:1);return{...t,id:`${e}-${n}`,hp:s,maxHp:s,value:t.value??0,alive:!0,hitFlash:0,animPhase:(n*2.4+t.z)%(2*Math.PI),wideTarget:t.kind==="boss"}})}function Jr(i,e,t){const n=mr(i);return{mode:"campaign",phase:"title",level:n.level,totalLevels:Hr,levelName:n.name,difficultyTier:n.tier,z:0,length:n.length,progress:0,speed:n.baseSpeed,baseSpeed:n.baseSpeed,lane:1,targetLane:1,laneVisualX:0,laneTilt:0,hp:2,maxHp:2,invulnTimer:0,fireCooldown:0,muzzleFlashTimer:0,recoilTimer:0,ammo:n.startAmmo,maxAmmo:n.maxAmmo,weaponTier:n.startWeaponTier,weaponName:zr[n.startWeaponTier],score:0,bestScore:e,combo:0,maxCombo:0,comboTimer:0,kills:0,shotsFired:0,crystalsTriggered:0,barrelsDetonated:0,dodgesCount:0,hitsTaken:0,starsEarned:0,bossDefeated:!1,bossHp:n.bossHp,bossMaxHp:n.bossHp,endlessWave:0,elapsedTime:0,firstRewardTime:null,hitStopTimer:0,entities:kc(n.entities,`L${n.level}`),projectiles:[],tutorial:t,lastEventId:0}}function gr(i){return i.kind==="zombie"||i.kind==="brute"}function jr(i){return gr(i)||i.kind==="barricade"}function Si(i,e){return i<=e+1e-9?0:i-e}class wo{constructor(e=1,t=0){J(this,"state");J(this,"events",[]);this.state=Jr(e,t,fs(!1))}getState(){const e=this.state;return{...e,tutorial:{...e.tutorial},entities:e.entities.map(t=>({...t})),projectiles:e.projectiles.map(t=>({...t,hitEntityIds:[...t.hitEntityIds]}))}}fork(){const e=new wo;return e.state=this.getState(),e}drainEvents(){const e=this.events;return this.events=[],e}emit(e,t=this.state,n={}){const s=this.state;this.events.push({id:++s.lastEventId,type:e,time:s.elapsedTime,lane:t.lane,z:t.z,tier:s.weaponTier,combo:s.combo,...n})}startCampaign(e=1,t){this.loadLevel(e,{replayTutorial:t})}loadLevel(e,t={}){const{bestScore:n,tutorial:s}=this.state,r=t.replayTutorial===!0&&mr(e).level===1;this.state=Jr(e,n,fs(!r&&s.completed,t.replayTutorial===!1)),t.autoPlay!==!1&&(this.state.phase="playing"),this.events=[]}startEndless(){this.state=Jr(1,this.state.bestScore,fs(this.state.tutorial.completed));const e=this.state;e.mode="endless",e.phase="playing",e.maxAmmo=10,e.length=0,this.events=[],this.nextWave()}nextWave(){const e=this.state,t=Mh(++e.endlessWave,e.length);e.levelName=`Endless Wave ${e.endlessWave}`,e.difficultyTier=mr(e.endlessWave).tier,e.progress=(e.z-e.length)/t.waveLength,e.length+=t.waveLength,e.baseSpeed=e.speed=t.speed,e.bossHp=e.bossMaxHp=t.bossHp,e.bossDefeated=!1,e.entities=kc(t.entities,`W${e.endlessWave}`),e.projectiles=[]}resetLevel(){const e=this.state;e.mode==="endless"?this.startEndless():this.startCampaign(e.level,e.tutorial.skipped?!1:void 0)}setPaused(e){e&&this.state.phase==="playing"?this.state.phase="paused":!e&&this.state.phase==="paused"&&(this.state.phase="playing")}skipTutorial(){const e=this.state;e.mode!=="campaign"||e.level!==1||e.tutorial.completed||(e.tutorial=fs(!0,!0),e.speed=e.baseSpeed)}replayTutorial(){this.startCampaign(1,!0)}updateTutorial(){const e=this.state,t=e.tutorial;if(e.mode!=="campaign"||e.level!==1||t.completed||t.skipped)return;const n=xl[t.stepIndex];if(e.z>=n.to||(t.stepIndex===0?e.lane!==1:t.stepIndex===1?e.crystalsTriggered>0:e.weaponTier>1)){const r=t.stepIndex===xl.length-1;e.tutorial={...fs(r),stepIndex:r?t.stepIndex:t.stepIndex+1},e.speed=e.baseSpeed,this.emit("tutorial_advance",e,{amount:t.stepIndex+1})}else!t.active&&e.z>=n.from&&(t.active=!0,t.stepId=n.stepId,t.prompt=n.prompt,t.subHint=n.subHint,t.highlightLane=n.highlightLane,t.highlightFire=n.highlightFire,t.slowMoFactor=n.slowMoFactor,e.speed=e.baseSpeed*t.slowMoFactor)}setLane(e){const t=this.state;if(t.phase!=="playing"||e===t.lane||![0,1,2].includes(e))return{moved:!1,lane:t.lane};const n=t.entities.some(s=>s.alive&&s.lane===t.lane&&jr(s)&&s.z-t.z>=2&&s.z-t.z<=26);return n&&t.dodgesCount++,t.laneTilt=(e-t.lane)*.18,t.lane=t.targetLane=e,this.emit("lane_switch",t,n?{label:"NICE DODGE!"}:{}),this.updateTutorial(),{moved:!0,lane:e}}shiftLane(e){return this.setLane(this.state.lane+e)}fire(){const e=this.state,t={fired:!1,ammoLeft:e.ammo,tier:e.weaponTier};if(e.phase!=="playing")return{...t,reason:"not_playing"};if(e.fireCooldown>0)return{...t,reason:"cooldown"};if(!e.ammo)return this.emit("dry_fire"),{...t,reason:"no_ammo"};const n=e.weaponTier,s=bh[n],r=e.entities.at(-1),a=r.z-e.z,o=Hc(e)==="shoot",l=r.alive&&a<=s.range?Bc(e):s.range,c=o?r.z:e.z+l,u=a-Kr,d=o&&Ao(e)&&r.hp<=s.damage?Math.max(0,a-Eh)/e.baseSpeed:0,h=d?Math.min(s.speed,u/d):s.speed;return e.ammo--,e.shotsFired++,e.fireCooldown=o?Math.max(s.cooldown,u/h):s.cooldown,e.muzzleFlashTimer=.12,e.recoilTimer=.14,e.projectiles.push({id:`P${e.shotsFired}`,tier:n,lane:e.lane,x:e.lane-1,z:e.z,speed:h,damage:s.damage,pierceRemaining:n===4?99:n===2?1:0,ricochetRemaining:n===3?1:0,hitEntityIds:[],alive:!0,maxZ:c}),this.emit("fire"),{...t,fired:!0,reason:"ok",ammoLeft:e.ammo}}reward(e){const t=this.state;t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),t.comboTimer=3.5,t.maxCombo=Math.max(t.maxCombo,++t.combo),t.score+=e*Math.min(t.combo,8)}collect(e){const t=this.state;if(e.alive=!1,t.firstRewardTime??(t.firstRewardTime=t.elapsedTime),e.kind==="ammo_crate"){const o=e.value||4;t.ammo=Math.min(t.ammo+o,t.maxAmmo),this.emit("ammo_pickup",e,{amount:o,label:`+${o} AMMO`});return}const n=e.kind==="evo_gate",s=!n&&t.weaponTier===4,r=n&&e.value?e.value:t.weaponTier+1;t.weaponTier=Math.min(4,Math.max(t.weaponTier,r)),t.weaponName=zr[t.weaponTier];const a=n?1:s?3:2;t.ammo=Math.min(t.ammo+a,t.maxAmmo),s&&(t.score+=300),this.emit("weapon_evolve",e,{amount:a,label:`EVOLVED: ${t.weaponName}!`})}damage(e,t,n){const s=this.state;if(e.hp=Math.max(0,e.hp-t),e.alive=e.hp>0,e.hitFlash=.12,e.kind==="boss"){s.bossHp=e.hp,e.alive?this.emit("hit_boss",e,{amount:t,arcPoints:n}):(s.bossDefeated=!0,s.score+=500,s.kills++,s.firstRewardTime??(s.firstRewardTime=s.elapsedTime),s.hitStopTimer=.07,this.emit("kill_boss",e,{amount:t,label:"BOSS SHATTERED!",arcPoints:n}));return}const r=e.kind==="brute";e.alive?this.emit(r?"hit_brute":"hit_zombie",e,{amount:t,arcPoints:n}):(s.kills++,this.reward(r?150:100),this.emit(r?"kill_brute":"kill_zombie",e,{amount:t,arcPoints:n}))}explode(e,t){const n=this.state;e.alive=!1,e.hp=0;const s=e.kind==="crystal";if(this.reward(s?150:75),n.hitStopTimer=Math.max(n.hitStopTimer,s?.045:.035),s){n.crystalsTriggered++,n.ammo=Math.min(n.maxAmmo,n.ammo+2);const r=t??[{lane:e.lane,z:e.z}];r.push({lane:0,z:e.z+3},{lane:2,z:e.z+6},{lane:1,z:e.z+13},{lane:0,z:e.z+20},{lane:2,z:e.z+23}),this.emit("crystal_ricochet",e,{amount:2,arcPoints:r,label:"RICOCHET +2 AMMO!"})}else n.barrelsDetonated++,this.emit("barrel_explode",e,{label:"BOOM!",arcPoints:t});for(const r of n.entities){if(!r.alive)continue;const a=r.z-e.z;if(r.kind==="boss"){(s?a>=-6&&a<=34:Math.abs(a)<=18)&&this.damage(r,3);continue}(s?a>=-6&&a<=26:Math.abs(a)<=11&&Math.abs(r.lane-e.lane)<=1)&&(gr(r)?this.damage(r,r.hp):(r.kind==="barrel"||!s&&r.kind==="crystal")&&this.explode(r))}}impact(e,t,n){switch(e.kind){case"barrel":case"crystal":this.explode(e,n);break;case"ammo_crate":case"weapon_crate":this.collect(e);break;case"barricade":t>=3&&(e.alive=!1,e.hp=0),this.emit("barricade_clank",e,{amount:e.alive?0:1});break;default:this.damage(e,t,n)}}splash(e,t){const n=e.ricochetRemaining>0;let s,r=1/0;for(const a of this.state.entities){if(!a.alive||Math.abs(a.lane-t.lane)!==1||!(gr(a)||a.kind==="crystal"||a.kind==="barrel"))continue;const o=Math.abs(a.z-t.z);o<=(n?14:6)&&o<r&&(r=o,s=a)}s&&(n&&e.ricochetRemaining--,e.hitEntityIds.push(s.id),this.impact(s,n?2:1,[{lane:t.lane,z:t.z},{lane:s.lane,z:s.z}]))}advanceShots(e){const t=this.state;if(!t.projectiles.length)return;const n=t.entities.at(-1);for(const s of t.projectiles){const r=s.z+s.speed*e;if(s.maxZ===n.z){s.z=r,r>=n.z-Kr-1e-9&&(n.alive&&this.damage(n,s.damage),s.alive=!1);continue}for(const a of t.entities){if(a.z>r||a.z>s.maxZ)break;if(!a.alive||a.z<s.z||!a.wideTarget&&s.lane!==a.lane||a.kind==="evo_gate"||s.hitEntityIds.includes(a.id))continue;const o=!s.hitEntityIds.length;if(s.hitEntityIds.push(a.id),this.impact(a,s.damage),a.kind==="barricade"&&s.tier!==4){s.alive=!1;break}if((o&&s.tier===2||s.ricochetRemaining&&(gr(a)||a.kind==="barrel"||a.kind==="crystal"))&&this.splash(s,a),!s.pierceRemaining){s.alive=!1;break}s.pierceRemaining--,s.tier===2&&(s.damage=1)}s.z=Math.min(r,s.maxZ),s.z>=s.maxZ&&(s.alive=!1)}t.projectiles=t.projectiles.filter(s=>s.alive)}playerHit(e=!1){const t=this.state,n=e?t.hp:1;t.hp-=n,t.hitsTaken++,t.invulnTimer=.85,t.combo=t.comboTimer=0,this.emit("player_hit",t,{amount:n}),t.hp||(t.phase="failed",t.bestScore=Math.max(t.score,t.bestScore),this.emit("level_failed"))}contacts(e){const t=this.state;for(const n of t.entities){const s=n.z-t.z;if(s>2.4)break;if(!n.alive)continue;if(n.kind==="boss"&&s<=Kr){const a=n.hp<=2&&t.hp>=2;this.playerHit(!a),a&&this.damage(n,n.hp);return}if(n.lane!==t.lane)continue;const r=e-n.z;if(n.kind==="ammo_crate"||n.kind==="weapon_crate")r<=2.4&&this.collect(n);else if(n.kind==="evo_gate")r<=2.2&&s<=2.2&&this.collect(n);else if(jr(n)&&r<=2&&s<=2&&(n.alive=!1,t.invulnTimer<=0&&this.playerHit(),!t.hp))return}}finish(){const e=this.state;if(e.mode==="endless"){e.score+=500*e.endlessWave,e.bestScore=Math.max(e.bestScore,e.score),e.hp=Math.min(e.maxHp,e.hp+1),this.nextWave();return}e.phase="won",e.z=e.length,e.progress=1;const t=e.weaponTier>=mr(e.level).threeStarTier;e.starsEarned=e.hitsTaken?1:t&&e.crystalsTriggered?3:2,e.score+=e.ammo*50+(e.hitsTaken?0:300),e.bestScore=Math.max(e.score,e.bestScore),this.emit("level_won",e,{amount:e.starsEarned})}tick(e){const t=this.state;if(e=Math.min(Math.max(e,0),.05),!e||t.phase!=="playing")return;t.elapsedTime+=e,t.invulnTimer=Si(t.invulnTimer,e),t.fireCooldown=Si(t.fireCooldown,e),t.muzzleFlashTimer=Si(t.muzzleFlashTimer,e),t.recoilTimer=Si(t.recoilTimer,e),t.comboTimer=Si(t.comboTimer,e),t.comboTimer||(t.combo=0);for(const r of t.entities)r.hitFlash>0&&(r.hitFlash=Si(r.hitFlash,e));const n=Math.max(0,e-t.hitStopTimer);if(t.hitStopTimer=Si(t.hitStopTimer,e),!n)return;t.laneVisualX+=(t.targetLane-1-t.laneVisualX)*(1-Math.exp(-16*n)),t.laneTilt*=Math.exp(-9*n);const s=t.z;if(t.mode==="campaign"&&t.bossDefeated&&!t.entities.some(r=>r.alive&&r.z>t.z&&(jr(r)||r.kind==="barrel"))){const r=t.baseSpeed*2.15,a=t.baseSpeed*12,o=Math.min(n,(r-t.speed)/a);t.z+=t.speed*o+.5*a*o*o+r*(n-o),t.speed=Math.min(r,t.speed+a*n)}else if(zc(t))t.speed=t.baseSpeed,t.z+=t.speed*n;else{const r=Math.min(1,Math.max(0,(t.z-t.length+46)/12));t.speed=t.baseSpeed*(1-.42*r*r*(3-2*r))*t.tutorial.slowMoFactor,t.z+=t.speed*n}t.progress=t.mode==="endless"?1-(t.length-t.z)/Fc:t.z/t.length,this.advanceShots(n),this.contacts(s),this.updateTutorial(),t.phase==="playing"&&t.z>=t.length&&this.finish()}}function Th(i){window.__GAME_DEBUG__=i}class Ah{constructor(){J(this,"samples",new Float64Array(240));J(this,"count",0)}record(e){e>0&&(this.samples[this.count++%this.samples.length]=e)}read(){const e=this.samples.slice(0,this.count).sort(),t=e.length,n=e.reduce((s,r)=>s+r,0);return{frameCount:this.count,p50FrameMs:e[Math.ceil(t*.5)-1]??0,p95FrameMs:e[Math.ceil(t*.95)-1]??0,avgFps:n?t*1e3/n:0}}}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ro="188",wh=0,vl=1,Rh=2,_r=1,Ch=2,Ss=3,Pi=0,Xt=1,Kn=2,es=0,Ci=1,Es=2,Ml=3,Sl=4,Lh=5,ji=100,Ph=101,Dh=102,Ih=103,Uh=104,Nh=200,Fh=201,Oh=202,Bh=203,Vc=204,Gc=205,Hh=206,zh=207,kh=208,Vh=209,Gh=210,Wh=211,Xh=212,Zh=213,qh=214,Pa=0,Da=1,Ia=2,Ts=3,Ua=4,Na=5,Fa=6,Oa=7,Co=0,$h=1,Yh=2,ti=0,Wc=1,Xc=2,Zc=3,qc=4,$c=5,Yc=6,Qc=7,Kc=300,mi=301,Di=302,xr=303,vr=304,As=1e3,jn=1001,Ba=1002,_t=1003,ea=1004,bl=1005,Wt=1006,Qh=1007,ns=1008,en=1009,Jc=1010,jc=1011,ws=1012,Lo=1013,Vn=1014,tn=1015,Gn=1016,Po=1017,Do=1018,is=1020,eu=35902,tu=35899,nu=1021,iu=1022,Hn=1023,si=1026,Jn=1027,Io=1028,Uo=1029,Ii=1030,No=1031,Fo=1033,Mr=33776,Sr=33777,br=33778,yr=33779,Ha=35840,za=35841,ka=35842,Va=35843,Ga=36196,Wa=37492,Xa=37496,Za=37488,qa=37489,wr=37490,$a=37491,Ya=37808,Qa=37809,Ka=37810,Ja=37811,ja=37812,eo=37813,to=37814,no=37815,io=37816,so=37817,ro=37818,ao=37819,oo=37820,lo=37821,co=36492,uo=36494,ho=36495,fo=36283,po=36284,Rr=36285,mo=36286,Kh=3200,go=0,Jh=1,di="",hn="srgb",dn="srgb-linear",Cr="linear",et="srgb",ta=7680,jh=519,ed=512,td=513,nd=514,su=515,id=516,sd=517,ru=518,au=519,rd=35044,na=35048,yl="300 es",Rn=2e3,Rs=2001;function ad(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function od(){const i=Lr("canvas");return i.style.display="block",i}const El={};function Tl(...i){const e="THREE."+i.shift();console.log(e,...i)}function ou(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ue(...i){i=ou(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Qe(...i){i=ou(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function ei(...i){const e=i.join(" ");e in El||(El[e]=!0,Ue(...i))}function ld(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const cd={[Pa]:Pa,[Ia]:Fa,[Ua]:Ua,[Ts]:Na,[Da]:Da,[Fa]:Ia,[Oa]:Oa,[Na]:Ts};class Fi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ia=Math.PI/180,_o=180/Math.PI;function Ps(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]).toLowerCase()}function We(i,e,t){return Math.max(e,Math.min(t,i))}function ud(i,e){return(i%e+e)%e}function sa(i,e,t){return(1-t)*i+t*e}function xo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Oo(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function hd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Oo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function dd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=Oo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const el=class el{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};el.prototype.isVector2=!0;let Fe=el;class Oi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],d=n[s+3],h=r[a+0],m=r[a+1],_=r[a+2],b=r[a+3];if(d!==b||l!==h||c!==m||u!==_){let g=l*h+c*m+u*_+d*b;g<0&&(h=-h,m=-m,_=-_,b=-b,g=-g);let p=1-o;if(g<.9995){const S=Math.acos(g),A=Math.sin(S);p=Math.sin(p*S)/A,o=Math.sin(o*S)/A,l=l*p+h*o,c=c*p+m*o,u=u*p+_*o,d=d*p+b*o}else{l=l*p+h*o,c=c*p+m*o,u=u*p+_*o,d=d*p+b*o;const S=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=S,c*=S,u*=S,d*=S}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],d=r[a],h=r[a+1],m=r[a+2],_=r[a+3];return e[t]=o*_+u*d+l*m-c*h,e[t+1]=l*_+u*h+c*d-o*m,e[t+2]=c*_+u*m+o*h-l*d,e[t+3]=u*_-o*d-l*h-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),d=o(r/2),h=l(n/2),m=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=h*u*d+c*m*_,this._y=c*m*d-h*u*_,this._z=c*u*_+h*m*d,this._w=c*u*d-h*m*_;break;case"YXZ":this._x=h*u*d+c*m*_,this._y=c*m*d-h*u*_,this._z=c*u*_-h*m*d,this._w=c*u*d+h*m*_;break;case"ZXY":this._x=h*u*d-c*m*_,this._y=c*m*d+h*u*_,this._z=c*u*_+h*m*d,this._w=c*u*d-h*m*_;break;case"ZYX":this._x=h*u*d-c*m*_,this._y=c*m*d+h*u*_,this._z=c*u*_-h*m*d,this._w=c*u*d+h*m*_;break;case"YZX":this._x=h*u*d+c*m*_,this._y=c*m*d+h*u*_,this._z=c*u*_-h*m*d,this._w=c*u*d-h*m*_;break;case"XZY":this._x=h*u*d-c*m*_,this._y=c*m*d-h*u*_,this._z=c*u*_+h*m*d,this._w=c*u*d+h*m*_;break;default:Ue("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],d=t[10],h=n+o+d;if(h>0){const m=.5/Math.sqrt(h+1);this._w=.25/m,this._x=(u-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(n>o&&n>d){const m=2*Math.sqrt(1+n-o-d);this._w=(u-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>d){const m=2*Math.sqrt(1+o-n-d);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+u)/m}else{const m=2*Math.sqrt(1+d-n-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const tl=class tl{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Al.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Al.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),u=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*u,this.y=n+l*u+o*c-r*d,this.z=s+l*d+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ra.copy(this).projectOnVector(e),this.sub(ra)}reflect(e){return this.sub(ra.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};tl.prototype.isVector3=!0;let F=tl;const ra=new F,Al=new Oi,nl=class nl{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],d=n[7],h=n[2],m=n[5],_=n[8],b=s[0],g=s[3],p=s[6],S=s[1],A=s[4],E=s[7],w=s[2],y=s[5],f=s[8];return r[0]=a*b+o*S+l*w,r[3]=a*g+o*A+l*y,r[6]=a*p+o*E+l*f,r[1]=c*b+u*S+d*w,r[4]=c*g+u*A+d*y,r[7]=c*p+u*E+d*f,r[2]=h*b+m*S+_*w,r[5]=h*g+m*A+_*y,r[8]=h*p+m*E+_*f,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=u*a-o*c,h=o*l-u*r,m=c*r-a*l,_=t*d+n*h+s*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const b=1/_;return e[0]=d*b,e[1]=(s*c-u*n)*b,e[2]=(o*n-s*a)*b,e[3]=h*b,e[4]=(u*t-s*l)*b,e[5]=(s*r-o*t)*b,e[6]=m*b,e[7]=(n*l-c*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return ei("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(aa.makeScale(e,t)),this}rotate(e){return ei("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(aa.makeRotation(-e)),this}translate(e,t){return ei("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(aa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};nl.prototype.isMatrix3=!0;let Ie=nl;const aa=new Ie,wl=new Ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Rl=new Ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function fd(){const i={enabled:!0,workingColorSpace:dn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===et&&(s.r=ni(s.r),s.g=ni(s.g),s.b=ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===et&&(s.r=ts(s.r),s.g=ts(s.g),s.b=ts(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===di?Cr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[dn]:{primaries:e,whitePoint:n,transfer:Cr,toXYZ:wl,fromXYZ:Rl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:e,whitePoint:n,transfer:et,toXYZ:wl,fromXYZ:Rl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),i}const Ze=fd();function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ts(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Hi;class pd{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Hi===void 0&&(Hi=Lr("canvas")),Hi.width=e.width,Hi.height=e.height;const s=Hi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Hi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Lr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ni(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ni(t[n]/255)*255):t[n]=ni(t[n]);return{data:t,width:e.width,height:e.height}}else return Ue("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let md=0;class Bo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:md++}),this.uuid=Ps(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(oa(s[a].image)):r.push(oa(s[a]))}else r=oa(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function oa(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?pd.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ue("Texture: Unable to serialize Texture."),{})}let gd=0;const la=new F;class zt extends Fi{constructor(e=zt.DEFAULT_IMAGE,t=zt.DEFAULT_MAPPING,n=jn,s=jn,r=Wt,a=ns,o=Hn,l=en,c=zt.DEFAULT_ANISOTROPY,u=di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gd++}),this.uuid=Ps(),this.name="",this.source=new Bo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ie,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(la).x}get height(){return this.source.getSize(la).y}get depth(){return this.source.getSize(la).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){Ue(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Kc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case As:e.x=e.x-Math.floor(e.x);break;case jn:e.x=e.x<0?0:1;break;case Ba:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case As:e.y=e.y-Math.floor(e.y);break;case jn:e.y=e.y<0?0:1;break;case Ba:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}zt.DEFAULT_IMAGE=null;zt.DEFAULT_MAPPING=Kc;zt.DEFAULT_ANISOTROPY=1;const il=class il{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=We(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],u=l[4],d=l[8],h=l[1],m=l[5],_=l[9],b=l[2],g=l[6],p=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-b)<.01&&Math.abs(_-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+b)<.1&&Math.abs(_+g)<.1&&Math.abs(c+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(c+1)/2,E=(m+1)/2,w=(p+1)/2,y=(u+h)/4,f=(d+b)/4,M=(_+g)/4;return A>E&&A>w?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=y/n,r=f/n):E>w?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=y/s,r=M/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=f/r,s=M/r),this.set(n,s,r,t),this}let S=Math.sqrt((g-_)*(g-_)+(d-b)*(d-b)+(h-u)*(h-u));return Math.abs(S)<.001&&(S=1),this.x=(g-_)/S,this.y=(d-b)/S,this.z=(h-u)/S,this.w=Math.acos((c+m+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};il.prototype.isVector4=!0;let lt=il;class _d extends Fi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Wt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new zt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Wt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Bo(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class zn extends _d{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class lu extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class xd extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Br=class Br{constructor(e,t,n,s,r,a,o,l,c,u,d,h,m,_,b,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,u,d,h,m,_,b,g)}set(e,t,n,s,r,a,o,l,c,u,d,h,m,_,b,g){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=d,p[14]=h,p[3]=m,p[7]=_,p[11]=b,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Br().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/zi.setFromMatrixColumn(e,0).length(),r=1/zi.setFromMatrixColumn(e,1).length(),a=1/zi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const h=a*u,m=a*d,_=o*u,b=o*d;t[0]=l*u,t[4]=-l*d,t[8]=c,t[1]=m+_*c,t[5]=h-b*c,t[9]=-o*l,t[2]=b-h*c,t[6]=_+m*c,t[10]=a*l}else if(e.order==="YXZ"){const h=l*u,m=l*d,_=c*u,b=c*d;t[0]=h+b*o,t[4]=_*o-m,t[8]=a*c,t[1]=a*d,t[5]=a*u,t[9]=-o,t[2]=m*o-_,t[6]=b+h*o,t[10]=a*l}else if(e.order==="ZXY"){const h=l*u,m=l*d,_=c*u,b=c*d;t[0]=h-b*o,t[4]=-a*d,t[8]=_+m*o,t[1]=m+_*o,t[5]=a*u,t[9]=b-h*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const h=a*u,m=a*d,_=o*u,b=o*d;t[0]=l*u,t[4]=_*c-m,t[8]=h*c+b,t[1]=l*d,t[5]=b*c+h,t[9]=m*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const h=a*l,m=a*c,_=o*l,b=o*c;t[0]=l*u,t[4]=b-h*d,t[8]=_*d+m,t[1]=d,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=m*d+_,t[10]=h-b*d}else if(e.order==="XZY"){const h=a*l,m=a*c,_=o*l,b=o*c;t[0]=l*u,t[4]=-d,t[8]=c*u,t[1]=h*d+b,t[5]=a*u,t[9]=m*d-_,t[2]=_*d-m,t[6]=o*u,t[10]=b*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(vd,e,Md)}lookAt(e,t,n){const s=this.elements;return Jt.subVectors(e,t),Jt.lengthSq()===0&&(Jt.z=1),Jt.normalize(),oi.crossVectors(n,Jt),oi.lengthSq()===0&&(Math.abs(n.z)===1?Jt.x+=1e-4:Jt.z+=1e-4,Jt.normalize(),oi.crossVectors(n,Jt)),oi.normalize(),zs.crossVectors(Jt,oi),s[0]=oi.x,s[4]=zs.x,s[8]=Jt.x,s[1]=oi.y,s[5]=zs.y,s[9]=Jt.y,s[2]=oi.z,s[6]=zs.z,s[10]=Jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],d=n[5],h=n[9],m=n[13],_=n[2],b=n[6],g=n[10],p=n[14],S=n[3],A=n[7],E=n[11],w=n[15],y=s[0],f=s[4],M=s[8],L=s[12],R=s[1],U=s[5],N=s[9],D=s[13],k=s[2],V=s[6],Q=s[10],H=s[14],K=s[3],W=s[7],j=s[11],fe=s[15];return r[0]=a*y+o*R+l*k+c*K,r[4]=a*f+o*U+l*V+c*W,r[8]=a*M+o*N+l*Q+c*j,r[12]=a*L+o*D+l*H+c*fe,r[1]=u*y+d*R+h*k+m*K,r[5]=u*f+d*U+h*V+m*W,r[9]=u*M+d*N+h*Q+m*j,r[13]=u*L+d*D+h*H+m*fe,r[2]=_*y+b*R+g*k+p*K,r[6]=_*f+b*U+g*V+p*W,r[10]=_*M+b*N+g*Q+p*j,r[14]=_*L+b*D+g*H+p*fe,r[3]=S*y+A*R+E*k+w*K,r[7]=S*f+A*U+E*V+w*W,r[11]=S*M+A*N+E*Q+w*j,r[15]=S*L+A*D+E*H+w*fe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],d=e[6],h=e[10],m=e[14],_=e[3],b=e[7],g=e[11],p=e[15],S=l*m-c*h,A=o*m-c*d,E=o*h-l*d,w=a*m-c*u,y=a*h-l*u,f=a*d-o*u;return t*(b*S-g*A+p*E)-n*(_*S-g*w+p*y)+s*(_*A-b*w+p*f)-r*(_*E-b*y+g*f)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-n*(r*u-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=e[9],h=e[10],m=e[11],_=e[12],b=e[13],g=e[14],p=e[15],S=t*o-n*a,A=t*l-s*a,E=t*c-r*a,w=n*l-s*o,y=n*c-r*o,f=s*c-r*l,M=u*b-d*_,L=u*g-h*_,R=u*p-m*_,U=d*g-h*b,N=d*p-m*b,D=h*p-m*g,k=S*D-A*N+E*U+w*R-y*L+f*M;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const V=1/k;return e[0]=(o*D-l*N+c*U)*V,e[1]=(s*N-n*D-r*U)*V,e[2]=(b*f-g*y+p*w)*V,e[3]=(h*y-d*f-m*w)*V,e[4]=(l*R-a*D-c*L)*V,e[5]=(t*D-s*R+r*L)*V,e[6]=(g*E-_*f-p*A)*V,e[7]=(u*f-h*E+m*A)*V,e[8]=(a*N-o*R+c*M)*V,e[9]=(n*R-t*N-r*M)*V,e[10]=(_*y-b*E+p*S)*V,e[11]=(d*E-u*y-m*S)*V,e[12]=(o*L-a*U-l*M)*V,e[13]=(t*U-n*L+s*M)*V,e[14]=(b*A-_*w-g*S)*V,e[15]=(u*w-d*A+h*S)*V,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,d=o+o,h=r*c,m=r*u,_=r*d,b=a*u,g=a*d,p=o*d,S=l*c,A=l*u,E=l*d,w=n.x,y=n.y,f=n.z;return s[0]=(1-(b+p))*w,s[1]=(m+E)*w,s[2]=(_-A)*w,s[3]=0,s[4]=(m-E)*y,s[5]=(1-(h+p))*y,s[6]=(g+S)*y,s[7]=0,s[8]=(_+A)*f,s[9]=(g-S)*f,s[10]=(1-(h+b))*f,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=zi.set(s[0],s[1],s[2]).length();const o=zi.set(s[4],s[5],s[6]).length(),l=zi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),bn.copy(this);const c=1/a,u=1/o,d=1/l;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=u,bn.elements[5]*=u,bn.elements[6]*=u,bn.elements[8]*=d,bn.elements[9]*=d,bn.elements[10]*=d,t.setFromRotationMatrix(bn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=Rn,l=!1){const c=this.elements,u=2*r/(t-e),d=2*r/(n-s),h=(t+e)/(t-e),m=(n+s)/(n-s);let _,b;if(l)_=r/(a-r),b=a*r/(a-r);else if(o===Rn)_=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===Rs)_=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Rn,l=!1){const c=this.elements,u=2/(t-e),d=2/(n-s),h=-(t+e)/(t-e),m=-(n+s)/(n-s);let _,b;if(l)_=1/(a-r),b=a/(a-r);else if(o===Rn)_=-2/(a-r),b=-(a+r)/(a-r);else if(o===Rs)_=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=_,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Br.prototype.isMatrix4=!0;let nt=Br;const zi=new F,bn=new nt,vd=new F(0,0,0),Md=new F(1,1,1),oi=new F,zs=new F,Jt=new F,Cl=new nt,Ll=new Oi;class ri{constructor(e=0,t=0,n=0,s=ri.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],d=s[2],h=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(We(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-We(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-We(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(We(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,m),this._y=0);break;default:Ue("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Cl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Cl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ll.setFromEuler(this),this.setFromQuaternion(Ll,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ri.DEFAULT_ORDER="XYZ";class cu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Sd=0;const Pl=new F,ki=new Oi,Xn=new nt,ks=new F,ps=new F,bd=new F,yd=new Oi,Dl=new F(1,0,0),Il=new F(0,1,0),Ul=new F(0,0,1),Nl={type:"added"},Ed={type:"removed"},Vi={type:"childadded",child:null},ca={type:"childremoved",child:null};let ua=!0,ha=!0;class nn extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=Ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=nn.DEFAULT_UP.clone();const e=new F,t=new ri,n=new Oi,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new nt},normalMatrix:{value:new Ie}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=ua,this.matrixWorldAutoUpdate=ha,this.matrixWorldNeedsUpdate=!1,this.layers=new cu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ki.setFromAxisAngle(e,t),this.quaternion.multiply(ki),this}rotateOnWorldAxis(e,t){return ki.setFromAxisAngle(e,t),this.quaternion.premultiply(ki),this}rotateX(e){return this.rotateOnAxis(Dl,e)}rotateY(e){return this.rotateOnAxis(Il,e)}rotateZ(e){return this.rotateOnAxis(Ul,e)}translateOnAxis(e,t){return Pl.copy(e).applyQuaternion(this.quaternion),this.position.add(Pl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Dl,e)}translateY(e){return this.translateOnAxis(Il,e)}translateZ(e){return this.translateOnAxis(Ul,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ks.copy(e):ks.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(ps,ks,this.up):Xn.lookAt(ks,ps,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),ki.setFromRotationMatrix(Xn),this.quaternion.premultiply(ki.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nl),Vi.child=e,this.dispatchEvent(Vi),Vi.child=null):Qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ed),ca.child=e,this.dispatchEvent(ca),ca.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Xn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Xn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nl),Vi.child=e,this.dispatchEvent(Vi),Vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,e,bd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,yd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),d=a(e.shapes),h=a(e.skeletons),m=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),h.length>0&&(n.skeletons=h),m.length>0&&(n.animations=m),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ei('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ua}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ei('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ua=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ei('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ha}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ei('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ha=e}}nn.DEFAULT_UP=new F(0,1,0);class Vs extends nn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Td={type:"move"};class da{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Vs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Vs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Vs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const b of e.hand.values()){const g=t.getJointPose(b,n),p=this._getHandJoint(c,b);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),m=.02,_=.005;c.inputState.pinching&&h>m+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=m-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Td)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Vs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const uu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yn={h:0,s:0,l:0},bi={h:0,s:0,l:0};function fa(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class ke{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=hn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ze.workingColorSpace){if(e=ud(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=fa(a,r,e+1/3),this.g=fa(a,r,e),this.b=fa(a,r,e-1/3)}return Ze.colorSpaceToWorking(this,s),this}setStyle(e,t=hn){function n(r){r!==void 0&&parseFloat(r)<1&&Ue("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ue("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ue("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=hn){const n=uu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ue("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ni(e.r),this.g=ni(e.g),this.b=ni(e.b),this}copyLinearToSRGB(e){return this.r=ts(e.r),this.g=ts(e.g),this.b=ts(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=hn){return Ze.workingToColorSpace(Ht.copy(this),e),Math.round(We(Ht.r*255,0,255))*65536+Math.round(We(Ht.g*255,0,255))*256+Math.round(We(Ht.b*255,0,255))}getHexString(e=hn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(Ht.copy(this),t);const n=Ht.r,s=Ht.g,r=Ht.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=u<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(Ht.copy(this),t),e.r=Ht.r,e.g=Ht.g,e.b=Ht.b,e}getStyle(e=hn){Ze.workingToColorSpace(Ht.copy(this),e);const t=Ht.r,n=Ht.g,s=Ht.b;return e!==hn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(yn),this.setHSL(yn.h+e,yn.s+t,yn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(yn),e.getHSL(bi),yn.s===0&&(yn.h=bi.h),bi.s===0&&(bi.h=yn.h);const n=sa(yn.h,bi.h,t),s=sa(yn.s,bi.s,t),r=sa(yn.l,bi.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ht=new ke;ke.NAMES=uu;class Ho{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new ke(e),this.near=t,this.far=n}clone(){return new Ho(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Ad extends nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ri,this.environmentIntensity=1,this.environmentRotation=new ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const En=new F,Zn=new F,pa=new F,qn=new F,Gi=new F,Wi=new F,Fl=new F,ma=new F,ga=new F,_a=new F,xa=new lt,va=new lt,Ma=new lt;class fi{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),En.subVectors(e,t),s.cross(En);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){En.subVectors(s,t),Zn.subVectors(n,t),pa.subVectors(e,t);const a=En.dot(En),o=En.dot(Zn),l=En.dot(pa),c=Zn.dot(Zn),u=Zn.dot(pa),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const h=1/d,m=(c*l-o*u)*h,_=(a*u-o*l)*h;return r.set(1-m-_,_,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,qn)===null?!1:qn.x>=0&&qn.y>=0&&qn.x+qn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,qn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,qn.x),l.addScaledVector(a,qn.y),l.addScaledVector(o,qn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return xa.setScalar(0),va.setScalar(0),Ma.setScalar(0),xa.fromBufferAttribute(e,t),va.fromBufferAttribute(e,n),Ma.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(xa,r.x),a.addScaledVector(va,r.y),a.addScaledVector(Ma,r.z),a}static isFrontFacing(e,t,n,s){return En.subVectors(n,t),Zn.subVectors(e,t),En.cross(Zn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return En.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),En.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return fi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return fi.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return fi.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return fi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return fi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Gi.subVectors(s,n),Wi.subVectors(r,n),ma.subVectors(e,n);const l=Gi.dot(ma),c=Wi.dot(ma);if(l<=0&&c<=0)return t.copy(n);ga.subVectors(e,s);const u=Gi.dot(ga),d=Wi.dot(ga);if(u>=0&&d<=u)return t.copy(s);const h=l*d-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(n).addScaledVector(Gi,a);_a.subVectors(e,r);const m=Gi.dot(_a),_=Wi.dot(_a);if(_>=0&&m<=_)return t.copy(r);const b=m*c-l*_;if(b<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Wi,o);const g=u*_-m*d;if(g<=0&&d-u>=0&&m-_>=0)return Fl.subVectors(r,s),o=(d-u)/(d-u+(m-_)),t.copy(s).addScaledVector(Fl,o);const p=1/(g+b+h);return a=b*p,o=h*p,t.copy(n).addScaledVector(Gi,a).addScaledVector(Wi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Bi{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Tn):Tn.fromBufferAttribute(r,a),Tn.applyMatrix4(e.matrixWorld),this.expandByPoint(Tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Gs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Gs.copy(n.boundingBox)),Gs.applyMatrix4(e.matrixWorld),this.union(Gs)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Tn),Tn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ms),Ws.subVectors(this.max,ms),Xi.subVectors(e.a,ms),Zi.subVectors(e.b,ms),qi.subVectors(e.c,ms),!Sa(wd,Xi,Zi,qi,Ws)))return!1;li.subVectors(Zi,Xi),ci.subVectors(qi,Zi),yi.subVectors(Xi,qi);let t=[0,-li.z,li.y,0,-ci.z,ci.y,0,-yi.z,yi.y,li.z,0,-li.x,ci.z,0,-ci.x,yi.z,0,-yi.x,-li.y,li.x,0,-ci.y,ci.x,0,-yi.y,yi.x,0];return Sa(t,Xi,Zi,qi,Ws)?(Xs.crossVectors(li,ci),t=[Xs.x,Xs.y,Xs.z],Sa(t,Xi,Zi,qi,Ws)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const $n=[new F,new F,new F,new F,new F,new F,new F,new F],Tn=new F,Gs=new Bi,Xi=new F,Zi=new F,qi=new F,li=new F,ci=new F,yi=new F,ms=new F,Ws=new F,Xs=new F,Ei=new F,wd=[1,0,0,0,1,0,0,0,1];function Sa(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ei.fromArray(i,r);const o=s.x*Math.abs(Ei.x)+s.y*Math.abs(Ei.y)+s.z*Math.abs(Ei.z),l=e.dot(Ei),c=t.dot(Ei),u=n.dot(Ei);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const Et=new F,Zs=new Fe;let Rd=0;class ii extends Fi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=rd,this.updateRanges=[],this.gpuType=tn,this.version=0,this._normalizationScale=e!==void 0?Oo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Zs.fromBufferAttribute(this,t),Zs.applyMatrix3(e),this.setXY(t,Zs.x,Zs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):hd(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):dd(e,this.array)}}class hu extends ii{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class du extends ii{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class pt extends ii{constructor(e,t,n){super(new Float32Array(e),t,n)}}const Cd=new Bi,gs=new F,ba=new F;class Ds{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Cd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gs.subVectors(e,this.center);const t=gs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(gs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ba.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gs.copy(e.center).add(ba)),this.expandByPoint(gs.copy(e.center).sub(ba))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Ld=0;const cn=new nt,ya=new nn,$i=new F,jt=new Bi,_s=new Bi,Dn=new F,qs=new F,$s=new F;class sn extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ld++}),this.uuid=Ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ad(e)?du:hu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ie().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return cn.makeRotationFromQuaternion(e),this.applyMatrix4(cn),this}rotateX(e){return cn.makeRotationX(e),this.applyMatrix4(cn),this}rotateY(e){return cn.makeRotationY(e),this.applyMatrix4(cn),this}rotateZ(e){return cn.makeRotationZ(e),this.applyMatrix4(cn),this}translate(e,t,n){return cn.makeTranslation(e,t,n),this.applyMatrix4(cn),this}scale(e,t,n){return cn.makeScale(e,t,n),this.applyMatrix4(cn),this}lookAt(e){return ya.lookAt(e),ya.updateMatrix(),this.applyMatrix4(ya.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($i).negate(),this.translate($i.x,$i.y,$i.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ue("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Bi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];jt.setFromBufferAttribute(r),this.morphTargetsRelative?(qs.addVectors(this.boundingBox.min,jt.min),$s.addVectors(this.boundingBox.max,jt.max),this.boundingBox.expandByPoint(qs),this.boundingBox.expandByPoint($s)):(this.boundingBox.expandByPoint(jt.min),this.boundingBox.expandByPoint(jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ds);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){const n=this.boundingSphere.center;if(jt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];_s.setFromBufferAttribute(o),this.morphTargetsRelative?(qs.addVectors(jt.min,_s.min),$s.addVectors(jt.max,_s.max),jt.expandByPoint(qs),jt.expandByPoint($s)):(jt.expandByPoint(_s.min),jt.expandByPoint(_s.max))}jt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Dn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Dn));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Dn.fromBufferAttribute(o,c),l&&($i.fromBufferAttribute(e,c),Dn.add($i)),s=Math.max(s,n.distanceToSquared(Dn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ii(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let L=0;L<n.count;L++)o[L]=new F,l[L]=new F;const u=new F,d=new F,h=new F,m=new Fe,_=new Fe,b=new Fe,g=new F,p=new F;function S(L,R,U){c[L]=c[R]=c[U]=1,u.fromBufferAttribute(n,L),d.fromBufferAttribute(n,R),h.fromBufferAttribute(n,U),m.fromBufferAttribute(r,L),_.fromBufferAttribute(r,R),b.fromBufferAttribute(r,U),d.sub(u),h.sub(u),_.sub(m),b.sub(m);const N=1/(_.x*b.y-b.x*_.y);isFinite(N)&&(g.copy(d).multiplyScalar(b.y).addScaledVector(h,-_.y).multiplyScalar(N),p.copy(h).multiplyScalar(_.x).addScaledVector(d,-b.x).multiplyScalar(N),o[L].add(g),o[R].add(g),o[U].add(g),l[L].add(p),l[R].add(p),l[U].add(p))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let L=0,R=A.length;L<R;++L){const U=A[L],N=U.start,D=U.count;for(let k=N,V=Math.min(e.count,N+D);k<V;k+=3)S(e.getX(k+0),e.getX(k+1),e.getX(k+2))}const E=new F,w=new F,y=new F,f=new F;function M(L){y.fromBufferAttribute(s,L),f.copy(y);const R=o[L];E.copy(R),E.sub(y.multiplyScalar(y.dot(R))).normalize(),E.lengthSq()===0&&(Math.abs(f.x)<.9?E.set(1,0,0):E.set(0,1,0),E.crossVectors(f,E).normalize()),w.crossVectors(f,R);const N=w.dot(l[L])<0?-1:1;a.setXYZW(L,E.x,E.y,E.z,N)}for(let L=0,R=n.count;L<R;++L)c[L]&&M(L);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ii(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,m=n.count;h<m;h++)n.setXYZ(h,0,0,0);const s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,u=new F,d=new F;if(e)for(let h=0,m=e.count;h<m;h+=3){const _=e.getX(h+0),b=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,g),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,g),o.add(u),l.add(u),c.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,m=t.count;h<m;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Dn.fromBufferAttribute(e,t),Dn.normalize(),e.setXYZ(t,Dn.x,Dn.y,Dn.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,d=o.normalized,h=new c.constructor(l.length*u);let m=0,_=0;for(let b=0,g=l.length;b<g;b++){o.isInterleavedBufferAttribute?m=l[b]*o.data.stride+o.offset:m=l[b]*u;for(let p=0;p<u;p++)h[_++]=c[m++]}return new ii(h,u,d)}if(this.index===null)return Ue("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new sn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let u=0,d=c.length;u<d;u++){const h=c[u],m=e(h,n);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){const m=c[d];u.push(m.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],d=r[c];for(let h=0,m=d.length;h<m;h++)u.push(d[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ea=new F,Pd=new F,Dd=new Ie;class hi{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Ea.subVectors(n,t).cross(Pd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(Ea),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Dd.getNormalMatrix(e),s=this.coplanarPoint(Ea).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Id=0;class Is extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Id++}),this.uuid=Ps(),this.name="",this.type="Material",this.blending=Ci,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vc,this.blendDst=Gc,this.blendEquation=ji,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ke(0,0,0),this.blendAlpha=0,this.depthFunc=Ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=jh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ta,this.stencilZFail=ta,this.stencilZPass=ta,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){Ue(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ke().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new hi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Fe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Fe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Yn=new F,Ta=new F,Ys=new F,Qs=new F;class Ud{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Yn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Yn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Yn.copy(this.origin).addScaledVector(this.direction,t),Yn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ta.copy(e).add(t).multiplyScalar(.5),Ys.copy(t).sub(e).normalize(),Qs.copy(this.origin).sub(Ta);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ys),o=Qs.dot(this.direction),l=-Qs.dot(Ys),c=Qs.lengthSq(),u=Math.abs(1-a*a);let d,h,m,_;if(u>0)if(d=a*l-o,h=a*o-l,_=r*u,d>=0)if(h>=-_)if(h<=_){const b=1/u;d*=b,h*=b,m=d*(d+a*h+2*o)+h*(a*d+h+2*l)+c}else h=r,d=Math.max(0,-(a*h+o)),m=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(a*h+o)),m=-d*d+h*(h+2*l)+c;else h<=-_?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-l),r),m=-d*d+h*(h+2*l)+c):h<=_?(d=0,h=Math.min(Math.max(-r,-l),r),m=h*(h+2*l)+c):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-l),r),m=-d*d+h*(h+2*l)+c);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),m=-d*d+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Ta).addScaledVector(Ys,h),m}intersectSphere(e,t){if(e.radius<0)return null;Yn.subVectors(e.center,this.origin);const n=Yn.dot(this.direction),s=Yn.dot(Yn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(n=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(n=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),u>=0?(r=(e.min.y-h.y)*u,a=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,a=(e.min.y-h.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(o=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Yn)!==null}intersectTriangle(e,t,n,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,d=e.x-a.x,h=e.y-a.y,m=e.z-a.z,_=t.x-a.x,b=t.y-a.y,g=t.z-a.z,p=n.x-a.x,S=n.y-a.y,A=n.z-a.z,E=Math.abs(l),w=Math.abs(c),y=Math.abs(u);let f,M,L,R,U,N,D,k,V,Q,H,K;if(E>=w&&E>=y?(L=l,N=d,V=_,K=p,l>=0?(f=c,M=u,R=h,U=m,D=b,k=g,Q=S,H=A):(f=u,M=c,R=m,U=h,D=g,k=b,Q=A,H=S)):w>=y?(L=c,N=h,V=b,K=S,c>=0?(f=u,M=l,R=m,U=d,D=g,k=_,Q=A,H=p):(f=l,M=u,R=d,U=m,D=_,k=g,Q=p,H=A)):(L=u,N=m,V=g,K=A,u>=0?(f=l,M=c,R=d,U=h,D=_,k=b,Q=p,H=S):(f=c,M=l,R=h,U=d,D=b,k=_,Q=S,H=p)),L===0)return null;const W=f/L,j=M/L,fe=1/L,xe=R-W*N,Pe=U-j*N,$=D-W*V,me=k-j*V,Me=Q-W*K,Ae=H-j*K,ge=Me*me-Ae*$,Ne=xe*Ae-Pe*Me,St=$*Pe-me*xe;if(s){if(ge<0||Ne<0||St<0)return null}else if((ge<0||Ne<0||St<0)&&(ge>0||Ne>0||St>0))return null;const we=ge+Ne+St;if(we===0)return null;const je=fe*(ge*N+Ne*V+St*K);return(we>0?je<0:je>0)?null:this.at(je/we,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class fu extends Is{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.combine=Co,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ol=new nt,Ti=new Ud,Ks=new Ds,Bl=new F,Js=new F,js=new F,er=new F,Hl=new F,zl=new F,kl=new F,tr=new Fe,nr=new Fe,ir=new Fe,Aa=new lt,sr=new lt,Vl=new F,rr=new F;class mn extends nn{constructor(e=new sn,t=new fu){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){sr.setScalar(0);for(let c=0,u=a.length;c<u;c++){const d=l[c];d!==0&&(Aa.fromBufferAttribute(a[c],t),o?sr.addScaledVector(Aa,d):sr.addScaledVector(Aa.sub(n),d))}n.add(sr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ks.copy(n.boundingSphere),Ks.applyMatrix4(r),Ti.copy(e.ray).recast(e.near),!(Ks.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(Ks,Bl)===null||Ti.origin.distanceToSquared(Bl)>(e.far-e.near)**2))&&(Ol.copy(r).invert(),Ti.copy(e.ray).applyMatrix4(Ol),!(n.boundingBox!==null&&Ti.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ti)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,b=h.length;_<b;_++){const g=h[_],p=a[g.materialIndex],S=Math.max(g.start,m.start),A=Math.min(o.count,Math.min(g.start+g.count,m.start+m.count));for(let E=S,w=A;E<w;E+=3){const y=o.getX(E),f=o.getX(E+1),M=o.getX(E+2);s=ar(this,p,e,n,c,u,d,y,f,M),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,m.start),b=Math.min(o.count,m.start+m.count);for(let g=_,p=b;g<p;g+=3){const S=o.getX(g),A=o.getX(g+1),E=o.getX(g+2);s=ar(this,a,e,n,c,u,d,S,A,E),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,b=h.length;_<b;_++){const g=h[_],p=a[g.materialIndex],S=Math.max(g.start,m.start),A=Math.min(l.count,Math.min(g.start+g.count,m.start+m.count));for(let E=S,w=A;E<w;E+=3){const y=E,f=E+1,M=E+2;s=ar(this,p,e,n,c,u,d,y,f,M),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,m.start),b=Math.min(l.count,m.start+m.count);for(let g=_,p=b;g<p;g+=3){const S=g,A=g+1,E=g+2;s=ar(this,a,e,n,c,u,d,S,A,E),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function Nd(i,e,t,n,s,r,a,o){let l;if(e.side===Xt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Pi,o),l===null)return null;rr.copy(o),rr.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(rr);return c<t.near||c>t.far?null:{distance:c,point:rr.clone(),object:i}}function ar(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,Js),i.getVertexAttribute("position",l,js),i.getVertexAttribute("position",c,er);const u=Nd(i,e,t,n,Js,js,er,Vl);if(u){const d=new F;fi.getBarycoord(Vl,Js,js,er,d),s&&(i.getVertexAttribute("uv",o,tr),i.getVertexAttribute("uv",l,nr),i.getVertexAttribute("uv",c,ir),u.uv=new Fe().addScaledVector(tr,d.x).addScaledVector(nr,d.y).addScaledVector(ir,d.z)),r&&(i.getVertexAttribute("uv1",o,tr),i.getVertexAttribute("uv1",l,nr),i.getVertexAttribute("uv1",c,ir),u.uv1=new Fe().addScaledVector(tr,d.x).addScaledVector(nr,d.y).addScaledVector(ir,d.z)),a&&(i.getVertexAttribute("normal",o,Hl),i.getVertexAttribute("normal",l,zl),i.getVertexAttribute("normal",c,kl),u.normal=new F().addScaledVector(Hl,d.x).addScaledVector(zl,d.y).addScaledVector(kl,d.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new F,materialIndex:0};fi.getNormal(Js,js,er,h.normal),u.face=h,u.barycoord=d}return u}class pu extends zt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=_t,u=_t,d,h){super(null,a,o,l,c,u,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vo extends ii{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Yi=new nt,Gl=new nt,or=[],Wl=new Bi,Fd=new nt,xs=new mn,vs=new Ds;class Xl extends mn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Fd)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Bi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Yi),Wl.copy(e.boundingBox).applyMatrix4(Yi),this.boundingBox.union(Wl)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ds),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Yi),vs.copy(e.boundingSphere).applyMatrix4(Yi),this.boundingSphere.union(vs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(xs.geometry=this.geometry,xs.material=this.material,xs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vs.copy(this.boundingSphere),vs.applyMatrix4(n),e.ray.intersectsSphere(vs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Yi),Gl.multiplyMatrices(n,Yi),xs.matrixWorld=Gl,xs.raycast(e,or);for(let a=0,o=or.length;a<o;a++){const l=or[a];l.instanceId=r,l.object=this,t.push(l)}or.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new pu(new Float32Array(s*this.count),s,this.count,Io,tn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ai=new Ds,Od=new Fe(.5,.5),lr=new F;class Cs{constructor(e=new hi,t=new hi,n=new hi,s=new hi,r=new hi,a=new hi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Rn,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],d=r[5],h=r[6],m=r[7],_=r[8],b=r[9],g=r[10],p=r[11],S=r[12],A=r[13],E=r[14],w=r[15];if(s[0].setComponents(c-a,m-u,p-_,w-S).normalize(),s[1].setComponents(c+a,m+u,p+_,w+S).normalize(),s[2].setComponents(c+o,m+d,p+b,w+A).normalize(),s[3].setComponents(c-o,m-d,p-b,w-A).normalize(),n)s[4].setComponents(l,h,g,E).normalize(),s[5].setComponents(c-l,m-h,p-g,w-E).normalize();else if(s[4].setComponents(c-l,m-h,p-g,w-E).normalize(),t===Rn)s[5].setComponents(c+l,m+h,p+g,w+E).normalize();else if(t===Rs)s[5].setComponents(l,h,g,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){Ai.center.set(0,0,0);const t=Od.distanceTo(e.center);return Ai.radius=.7071067811865476+t,Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(lr.x=s.normal.x>0?e.max.x:e.min.x,lr.y=s.normal.y>0?e.max.y:e.min.y,lr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(lr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Zl=new nt;class zo{constructor(){this.coordinateSystem=Rn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Zl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Cs),n[s].setFromProjectionMatrix(Zl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Cs),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new zo().copy(this)}}class mu extends zt{constructor(e=[],t=mi,n,s,r,a,o,l,c,u){super(e,t,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Bd extends zt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ss extends zt{constructor(e,t,n=Vn,s,r,a,o=_t,l=_t,c,u=si,d=1){if(u!==si&&u!==Jn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:e,height:t,depth:d};super(h,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Bo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class gu extends ss{constructor(e,t=Vn,n=mi,s,r,a=_t,o=_t,l,c=si){const u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class _u extends zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ui extends sn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],u=[],d=[];let h=0,m=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(u,3)),this.setAttribute("uv",new pt(d,2));function _(b,g,p,S,A,E,w,y,f,M,L){const R=E/f,U=w/M,N=E/2,D=w/2,k=y/2,V=f+1,Q=M+1;let H=0,K=0;const W=new F;for(let j=0;j<Q;j++){const fe=j*U-D;for(let xe=0;xe<V;xe++){const Pe=xe*R-N;W[b]=Pe*S,W[g]=fe*A,W[p]=k,c.push(W.x,W.y,W.z),W[b]=0,W[g]=0,W[p]=y>0?1:-1,u.push(W.x,W.y,W.z),d.push(xe/f),d.push(1-j/M),H+=1}}for(let j=0;j<M;j++)for(let fe=0;fe<f;fe++){const xe=h+fe+V*j,Pe=h+fe+V*(j+1),$=h+(fe+1)+V*(j+1),me=h+(fe+1)+V*j;l.push(xe,Pe,me),l.push(Pe,$,me),K+=6}o.addGroup(m,K,L),m+=K,h+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ui(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Nn extends sn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],d=[],h=[],m=[];let _=0;const b=[],g=n/2;let p=0;S(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(u),this.setAttribute("position",new pt(d,3)),this.setAttribute("normal",new pt(h,3)),this.setAttribute("uv",new pt(m,2));function S(){const E=new F,w=new F;let y=0;const f=(t-e)/n;for(let M=0;M<=r;M++){const L=[],R=M/r,U=R*(t-e)+e;for(let N=0;N<=s;N++){const D=N/s,k=D*l+o,V=Math.sin(k),Q=Math.cos(k);w.x=U*V,w.y=-R*n+g,w.z=U*Q,d.push(w.x,w.y,w.z),E.set(V,f,Q).normalize(),h.push(E.x,E.y,E.z),m.push(D,1-R),L.push(_++)}b.push(L)}for(let M=0;M<s;M++)for(let L=0;L<r;L++){const R=b[L][M],U=b[L+1][M],N=b[L+1][M+1],D=b[L][M+1];(e>0||L!==0)&&(u.push(R,U,D),y+=3),(t>0||L!==r-1)&&(u.push(U,N,D),y+=3)}c.addGroup(p,y,0),p+=y}function A(E){const w=_,y=new Fe,f=new F;let M=0;const L=E===!0?e:t,R=E===!0?1:-1;for(let N=1;N<=s;N++)d.push(0,g*R,0),h.push(0,R,0),m.push(.5,.5),_++;const U=_;for(let N=0;N<=s;N++){const k=N/s*l+o,V=Math.cos(k),Q=Math.sin(k);f.x=L*Q,f.y=g*R,f.z=L*V,d.push(f.x,f.y,f.z),h.push(0,R,0),y.x=V*.5+.5,y.y=Q*.5*R+.5,m.push(y.x,y.y),_++}for(let N=0;N<s;N++){const D=w+N,k=U+N;E===!0?u.push(k,k+1,D):u.push(k+1,k,D),M+=3}c.addGroup(p,M,E===!0?1:2),p+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Nn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ko extends sn{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),u(),this.setAttribute("position",new pt(r,3)),this.setAttribute("normal",new pt(r.slice(),3)),this.setAttribute("uv",new pt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(S){const A=new F,E=new F,w=new F;for(let y=0;y<t.length;y+=3)m(t[y+0],A),m(t[y+1],E),m(t[y+2],w),l(A,E,w,S)}function l(S,A,E,w){const y=w+1,f=[];for(let M=0;M<=y;M++){f[M]=[];const L=S.clone().lerp(E,M/y),R=A.clone().lerp(E,M/y),U=y-M;for(let N=0;N<=U;N++)N===0&&M===y?f[M][N]=L:f[M][N]=L.clone().lerp(R,N/U)}for(let M=0;M<y;M++)for(let L=0;L<2*(y-M)-1;L++){const R=Math.floor(L/2);L%2===0?(h(f[M][R+1]),h(f[M+1][R]),h(f[M][R])):(h(f[M][R+1]),h(f[M+1][R+1]),h(f[M+1][R]))}}function c(S){const A=new F;for(let E=0;E<r.length;E+=3)A.x=r[E+0],A.y=r[E+1],A.z=r[E+2],A.normalize().multiplyScalar(S),r[E+0]=A.x,r[E+1]=A.y,r[E+2]=A.z}function u(){const S=new F;for(let A=0;A<r.length;A+=3){S.x=r[A+0],S.y=r[A+1],S.z=r[A+2];const E=g(S)/2/Math.PI+.5,w=p(S)/Math.PI+.5;a.push(E,1-w)}_(),d()}function d(){for(let S=0;S<a.length;S+=6){const A=a[S+0],E=a[S+2],w=a[S+4],y=Math.max(A,E,w),f=Math.min(A,E,w);y>.9&&f<.1&&(A<.2&&(a[S+0]+=1),E<.2&&(a[S+2]+=1),w<.2&&(a[S+4]+=1))}}function h(S){r.push(S.x,S.y,S.z)}function m(S,A){const E=S*3;A.x=e[E+0],A.y=e[E+1],A.z=e[E+2]}function _(){const S=new F,A=new F,E=new F,w=new F,y=new Fe,f=new Fe,M=new Fe;for(let L=0,R=0;L<r.length;L+=9,R+=6){S.set(r[L+0],r[L+1],r[L+2]),A.set(r[L+3],r[L+4],r[L+5]),E.set(r[L+6],r[L+7],r[L+8]),y.set(a[R+0],a[R+1]),f.set(a[R+2],a[R+3]),M.set(a[R+4],a[R+5]),w.copy(S).add(A).add(E).divideScalar(3);const U=g(w);b(y,R+0,S,U),b(f,R+2,A,U),b(M,R+4,E,U)}}function b(S,A,E,w){w<0&&S.x===1&&(a[A]=S.x-1),E.x===0&&E.z===0&&(a[A]=w/2/Math.PI+.5)}function g(S){return Math.atan2(S.z,-S.x)}function p(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ko(e.vertices,e.indices,e.radius,e.detail)}}class Vo extends ko{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Vo(e.radius,e.detail)}}class rs extends sn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,d=e/o,h=t/l,m=[],_=[],b=[],g=[];for(let p=0;p<u;p++){const S=p*h-a;for(let A=0;A<c;A++){const E=A*d-r;_.push(E,-S,0),b.push(0,0,1),g.push(A/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let S=0;S<o;S++){const A=S+c*p,E=S+c*(p+1),w=S+1+c*(p+1),y=S+1+c*p;m.push(A,E,y),m.push(E,w,y)}this.setIndex(m),this.setAttribute("position",new pt(_,3)),this.setAttribute("normal",new pt(b,3)),this.setAttribute("uv",new pt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rs(e.width,e.height,e.widthSegments,e.heightSegments)}}class Go extends sn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],u=[];let d=e;const h=(t-e)/s,m=new F,_=new Fe;for(let b=0;b<=s;b++){for(let g=0;g<=n;g++){const p=r+g/n*a;m.x=d*Math.cos(p),m.y=d*Math.sin(p),l.push(m.x,m.y,m.z),c.push(0,0,1),_.x=(m.x/t+1)/2,_.y=(m.y/t+1)/2,u.push(_.x,_.y)}d+=h}for(let b=0;b<s;b++){const g=b*(n+1);for(let p=0;p<n;p++){const S=p+g,A=S,E=S+n+1,w=S+n+2,y=S+1;o.push(A,E,y),o.push(E,w,y)}}this.setIndex(o),this.setAttribute("position",new pt(l,3)),this.setAttribute("normal",new pt(c,3)),this.setAttribute("uv",new pt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Go(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Wo extends sn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const u=[],d=new F,h=new F,m=[],_=[],b=[],g=[];for(let p=0;p<=n;p++){const S=[],A=p/n,E=a+A*o,w=e*Math.cos(E),y=Math.sqrt(e*e-w*w);let f=0;p===0&&a===0?f=.5/t:p===n&&l===Math.PI&&(f=-.5/t);for(let M=0;M<=t;M++){const L=M/t,R=s+L*r;d.x=-y*Math.cos(R),d.y=w,d.z=y*Math.sin(R),_.push(d.x,d.y,d.z),h.copy(d).normalize(),b.push(h.x,h.y,h.z),g.push(L+f,1-A),S.push(c++)}u.push(S)}for(let p=0;p<n;p++)for(let S=0;S<t;S++){const A=u[p][S+1],E=u[p][S],w=u[p+1][S],y=u[p+1][S+1];(p!==0||a>0)&&m.push(A,E,y),(p!==n-1||l<Math.PI)&&m.push(E,w,y)}this.setIndex(m),this.setAttribute("position",new pt(_,3)),this.setAttribute("normal",new pt(b,3)),this.setAttribute("uv",new pt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wo(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function as(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(ql(s))s.isRenderTargetTexture?(Ue("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ql(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Vt(i){const e={};for(let t=0;t<i.length;t++){const n=as(i[t]);for(const s in n)e[s]=n[s]}return e}function ql(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Hd(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xu(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const zd={clone:as,merge:Vt};var kd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Wn extends Is{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=kd,this.fragmentShader=Vd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=as(e.uniforms),this.uniformsGroups=Hd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new ke().setHex(s.value);break;case"v2":this.uniforms[n].value=new Fe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new lt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ie().fromArray(s.value);break;case"m4":this.uniforms[n].value=new nt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Gd extends Wn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class $l extends Is{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=go,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.combine=Co,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Wd extends Is{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Xd extends Is{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class vu extends nn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ke(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Zd extends vu{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const wa=new nt,Yl=new F,Ql=new F;class qd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cs,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Yl.setFromMatrixPosition(e.matrixWorld),t.position.copy(Yl),Ql.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ql),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){wa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(wa,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Rs||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(wa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const cr=new F,ur=new Oi,In=new F;class Mu extends nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=Rn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(cr,ur,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cr,ur,In.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(cr,ur,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cr,ur,In.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const ui=new F,Kl=new Fe,Jl=new Fe;class An extends Mu{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=_o*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ia*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return _o*2*Math.atan(Math.tan(ia*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ui.x,ui.y).multiplyScalar(-e/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ui.x,ui.y).multiplyScalar(-e/ui.z)}getViewSize(e,t){return this.getViewBounds(e,Kl,Jl),t.subVectors(Jl,Kl)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ia*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Su extends Mu{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class $d extends qd{constructor(){super(new Su(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Yd extends vu{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.target=new nn,this.shadow=new $d}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Qi=-90,Ki=1;class Xo extends nn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new An(Qi,Ki,e,t);s.layers=this.layers,this.add(s);const r=new An(Qi,Ki,e,t);r.layers=this.layers,this.add(r);const a=new An(Qi,Ki,e,t);a.layers=this.layers,this.add(a);const o=new An(Qi,Ki,e,t);o.layers=this.layers,this.add(o);const l=new An(Qi,Ki,e,t);l.layers=this.layers,this.add(l);const c=new An(Qi,Ki,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Rn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Rs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const b=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=b,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,m),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Qd extends An{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function jl(i,e,t,n){const s=Kd(n);switch(t){case nu:return i*e;case Io:return i*e/s.components*s.byteLength;case Uo:return i*e/s.components*s.byteLength;case Ii:return i*e*2/s.components*s.byteLength;case No:return i*e*2/s.components*s.byteLength;case iu:return i*e*3/s.components*s.byteLength;case Hn:return i*e*4/s.components*s.byteLength;case Fo:return i*e*4/s.components*s.byteLength;case Mr:case Sr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case br:case yr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case za:case Va:return Math.max(i,16)*Math.max(e,8)/4;case Ha:case ka:return Math.max(i,8)*Math.max(e,8)/2;case Ga:case Wa:case Za:case qa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xa:case wr:case $a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ka:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ja:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ja:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case eo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case to:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case no:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case io:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case so:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ro:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ao:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case oo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case lo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case co:case uo:case ho:return Math.ceil(i/4)*Math.ceil(e/4)*16;case fo:case po:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Rr:case mo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Kd(i){switch(i){case en:case Jc:return{byteLength:1,components:1};case ws:case jc:case Gn:return{byteLength:2,components:1};case Po:case Do:return{byteLength:2,components:4};case Vn:case Lo:case tn:return{byteLength:4,components:1};case eu:case tu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ro}}));typeof window<"u"&&(window.__THREE__?Ue("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ro);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function bu(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Jd(i){const e=new WeakMap;function t(l,c){const u=l.array,d=l.usage,h=u.byteLength,m=i.createBuffer();i.bindBuffer(c,m),i.bufferData(c,u,d),l.onUploadCallback();let _;if(u instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)_=i.HALF_FLOAT;else if(u instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)_=i.SHORT;else if(u instanceof Uint32Array)_=i.UNSIGNED_INT;else if(u instanceof Int32Array)_=i.INT;else if(u instanceof Int8Array)_=i.BYTE;else if(u instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:m,type:_,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:h}}function n(l,c,u){const d=c.array,h=c.updateRanges;if(i.bindBuffer(u,l),h.length===0)i.bufferSubData(u,0,d);else{h.sort(s);let m=0;for(let _=1;_<h.length;_++){const b=h[m],g=h[_];g.start<=b.start+b.count+1?b.count=Math.max(b.count,g.start+g.count-b.start):(++m,h[m]=g)}h.length=m+1;for(let _=0,b=h.length;_<b;_++){const g=h[_];i.bufferSubData(u,g.start*d.BYTES_PER_ELEMENT,d,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const u=e.get(l);if(u===void 0)e.set(l,t(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:a,update:o}}var jd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ef=`#ifdef USE_ALPHAHASH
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
#endif`,tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,nf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,rf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,af=`#ifdef USE_AOMAP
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
#endif`,of=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lf=`#ifdef USE_BATCHING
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
#endif`,cf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,uf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,df=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ff=`#ifdef USE_IRIDESCENCE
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
#endif`,pf=`#ifdef USE_BUMPMAP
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
#endif`,mf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Mf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Sf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,bf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,yf=`#define PI 3.141592653589793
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
} // validated`,Ef=`vec3 transformedNormal = objectNormal;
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
#endif`,Tf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Af=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Lf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pf=`#ifdef USE_ENVMAP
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
#endif`,Df=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,If=`#ifdef USE_ENVMAP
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
#endif`,Uf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nf=`#ifdef USE_ENVMAP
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
#endif`,Ff=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Of=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zf=`#ifdef USE_GRADIENTMAP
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
}`,kf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Wf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Xf=`#ifdef USE_ANISOTROPY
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
#endif`,Zf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,qf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$f=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Qf=`PhysicalMaterial material;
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
#endif`,Kf=`uniform sampler2D dfgLUT;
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
}`,Jf=`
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
#endif`,jf=`#if defined( RE_IndirectDiffuse )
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
#endif`,ep=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,tp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,np=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ap=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,op=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,cp=`#if defined( USE_POINTS_UV )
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
#endif`,up=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,dp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fp=`#if defined( USE_MORPHCOLORS )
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
#endif`,pp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mp=`#ifdef USE_MORPHTARGETS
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
#endif`,gp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_p=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,xp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,vp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,bp=`#ifdef USE_NORMALMAP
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
#endif`,yp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ep=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ap=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,wp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Rp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Dp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ip=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Up=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Np=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Op=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Bp=`float getShadowMask() {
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
}`,Hp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zp=`#ifdef USE_SKINNING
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
#endif`,kp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vp=`#ifdef USE_SKINNING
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
#endif`,Gp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Zp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qp=`#ifdef USE_TRANSMISSION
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
#endif`,$p=`#ifdef USE_TRANSMISSION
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
#endif`,Yp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Qp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Kp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const jp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,e0=`uniform sampler2D t2D;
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
}`,t0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,n0=`uniform float backgroundBlurriness;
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
}`,i0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,s0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r0=`#include <common>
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
}`,a0=`#if DEPTH_PACKING == 3200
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
}`,o0=`#define DISTANCE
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
}`,l0=`#define DISTANCE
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
}`,c0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,u0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h0=`uniform float scale;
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
}`,d0=`uniform vec3 diffuse;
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
}`,f0=`#include <common>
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
}`,p0=`uniform vec3 diffuse;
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
}`,m0=`#define LAMBERT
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
}`,g0=`#define LAMBERT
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
}`,_0=`#define MATCAP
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
}`,x0=`#define MATCAP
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
}`,v0=`#define NORMAL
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
}`,M0=`#define NORMAL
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
}`,S0=`#define PHONG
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
}`,b0=`#define PHONG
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
}`,y0=`#define STANDARD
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
}`,E0=`#define STANDARD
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
}`,T0=`#define TOON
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
}`,A0=`#define TOON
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
}`,w0=`uniform float size;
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
}`,R0=`uniform vec3 diffuse;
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
}`,C0=`#include <common>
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
}`,L0=`uniform vec3 color;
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
}`,P0=`uniform float rotation;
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
}`,D0=`uniform vec3 diffuse;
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
}`,He={alphahash_fragment:jd,alphahash_pars_fragment:ef,alphamap_fragment:tf,alphamap_pars_fragment:nf,alphatest_fragment:sf,alphatest_pars_fragment:rf,aomap_fragment:af,aomap_pars_fragment:of,batching_pars_vertex:lf,batching_vertex:cf,begin_vertex:uf,beginnormal_vertex:hf,bsdfs:df,iridescence_fragment:ff,bumpmap_pars_fragment:pf,clipping_planes_fragment:mf,clipping_planes_pars_fragment:gf,clipping_planes_pars_vertex:_f,clipping_planes_vertex:xf,color_fragment:vf,color_pars_fragment:Mf,color_pars_vertex:Sf,color_vertex:bf,common:yf,defaultnormal_vertex:Ef,displacementmap_pars_vertex:Tf,displacementmap_vertex:Af,emissivemap_fragment:wf,emissivemap_pars_fragment:Rf,colorspace_fragment:Cf,colorspace_pars_fragment:Lf,envmap_fragment:Pf,envmap_common_pars_fragment:Df,envmap_pars_fragment:If,envmap_pars_vertex:Uf,envmap_physical_pars_fragment:Xf,envmap_vertex:Nf,fog_vertex:Ff,fog_pars_vertex:Of,fog_fragment:Bf,fog_pars_fragment:Hf,gradientmap_pars_fragment:zf,lightmap_pars_fragment:kf,lights_lambert_fragment:Vf,lights_lambert_pars_fragment:Gf,lights_pars_begin:Wf,lights_toon_fragment:Zf,lights_toon_pars_fragment:qf,lights_phong_fragment:$f,lights_phong_pars_fragment:Yf,lights_physical_fragment:Qf,lights_physical_pars_fragment:Kf,lights_fragment_begin:Jf,lights_fragment_maps:jf,lights_fragment_end:ep,lightprobes_pars_fragment:tp,logdepthbuf_fragment:np,logdepthbuf_pars_fragment:ip,logdepthbuf_pars_vertex:sp,logdepthbuf_vertex:rp,map_fragment:ap,map_pars_fragment:op,map_particle_fragment:lp,map_particle_pars_fragment:cp,metalnessmap_fragment:up,metalnessmap_pars_fragment:hp,morphinstance_vertex:dp,morphcolor_vertex:fp,morphnormal_vertex:pp,morphtarget_pars_vertex:mp,morphtarget_vertex:gp,normal_fragment_begin:_p,normal_fragment_maps:xp,normal_pars_fragment:vp,normal_pars_vertex:Mp,normal_vertex:Sp,normalmap_pars_fragment:bp,clearcoat_normal_fragment_begin:yp,clearcoat_normal_fragment_maps:Ep,clearcoat_pars_fragment:Tp,iridescence_pars_fragment:Ap,opaque_fragment:wp,packing:Rp,premultiplied_alpha_fragment:Cp,project_vertex:Lp,dithering_fragment:Pp,dithering_pars_fragment:Dp,roughnessmap_fragment:Ip,roughnessmap_pars_fragment:Up,shadowmap_pars_fragment:Np,shadowmap_pars_vertex:Fp,shadowmap_vertex:Op,shadowmask_pars_fragment:Bp,skinbase_vertex:Hp,skinning_pars_vertex:zp,skinning_vertex:kp,skinnormal_vertex:Vp,specularmap_fragment:Gp,specularmap_pars_fragment:Wp,tonemapping_fragment:Xp,tonemapping_pars_fragment:Zp,transmission_fragment:qp,transmission_pars_fragment:$p,uv_pars_fragment:Yp,uv_pars_vertex:Qp,uv_vertex:Kp,worldpos_vertex:Jp,background_vert:jp,background_frag:e0,backgroundCube_vert:t0,backgroundCube_frag:n0,cube_vert:i0,cube_frag:s0,depth_vert:r0,depth_frag:a0,distance_vert:o0,distance_frag:l0,equirect_vert:c0,equirect_frag:u0,linedashed_vert:h0,linedashed_frag:d0,meshbasic_vert:f0,meshbasic_frag:p0,meshlambert_vert:m0,meshlambert_frag:g0,meshmatcap_vert:_0,meshmatcap_frag:x0,meshnormal_vert:v0,meshnormal_frag:M0,meshphong_vert:S0,meshphong_frag:b0,meshphysical_vert:y0,meshphysical_frag:E0,meshtoon_vert:T0,meshtoon_frag:A0,points_vert:w0,points_frag:R0,shadow_vert:C0,shadow_frag:L0,sprite_vert:P0,sprite_frag:D0};class Zo extends zn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new mu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ui(5,5,5),r=new Wn({name:"CubemapFromEquirect",uniforms:as(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Xt,blending:es});r.uniforms.tEquirect.value=t;const a=new mn(s,r),o=t.minFilter;return t.minFilter===ns&&(t.minFilter=Wt),new Xo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class yu{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Xo(1,10,null),this._boxMesh=new mn(new Ui(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===mi||e.mapping===Di?(this._cubemapMaterial===null&&(this._cubemapMaterial=tc(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ec(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tc(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ec(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Pr(i,e,t){return new Zo(i,{minFilter:ns,generateMipmaps:e,type:Gn,colorSpace:dn,depthBuffer:t})}function ls(i,e,t){return new Wn({name:i,uniforms:e,vertexShader:He.cube_vert,fragmentShader:t,side:Xt,blending:es,depthTest:!1,depthWrite:!1})}function ec(i){return ls(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function tc(i){return ls(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const I0=256,nc=256,U0=512;class N0{constructor(e){this._cubeMapGenerator=new yu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(xo(6/r),16),I0),o=Math.min(2*a,nc),l=2/o,c=2/a,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Pr(a,!1,!1),n.texture.minFilter=Wt);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=F0());const h=this._blurMaterial.uniforms;return h.envMap.value=d.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(d.width/o),h.sourceSize.value=o,h.radius.value=a>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===mi||e.mapping===Di?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(xo(s),nc),U0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Pr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function F0(){return ls("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const pe={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ie}},envmap:{envMap:{value:null},envMapRotation:{value:new Ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ie},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0},uvTransform:{value:new Ie}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}}},Fn={basic:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new ke(0)},envMapIntensity:{value:1}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:Vt([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:Vt([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new ke(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:Vt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:Vt([pe.points,pe.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:Vt([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:Vt([pe.common,pe.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:Vt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:Vt([pe.sprite,pe.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new Ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ie}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distance:{uniforms:Vt([pe.common,pe.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distance_vert,fragmentShader:He.distance_frag},shadow:{uniforms:Vt([pe.lights,pe.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};Fn.physical={uniforms:Vt([Fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ie},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ie},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ie},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ie},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ie},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ie},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ie},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ie}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};const hr={r:0,b:0,g:0},O0=new nt,Eu=new Ie;Eu.set(-1,0,0,0,1,0,0,0,1);function B0(i,e,t,n,s,r){const a=new ke(0);let o=s===!0?0:1,l,c,u=null,d=0,h=null,m=new WeakMap,_=null;function b(w){let y=w.isScene===!0?w.background:null;if(y&&y.isTexture){const f=y.mapping;(f===mi||f===Di||f===xr||f===vr)&&w.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=g(w):y=e.get(y)}return y}function g(w){const y=w.background;let f=m.get(w);f===void 0&&(f={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){f.texture.removeEventListener("dispose",f.onTextureDispose),f.texture=null,f.renderTarget.dispose(),f.renderTarget=null}},m.set(w,f));const M=w.backgroundBlurriness;if(f.texture!==y||f.version!==y.pmremVersion||f.blurriness!==M){const L=y.image;if(!(L&&(y.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;_===null&&(_=new N0(i)),f.renderTarget=_.fromTexture(y,M,f.renderTarget),f.texture!==y&&(f.texture!==null&&f.texture.removeEventListener("dispose",f.onTextureDispose),y.addEventListener("dispose",f.onTextureDispose),f.texture=y),f.version=y.pmremVersion,f.blurriness=M}return f.renderTarget.texture}function p(w){let y=!1;const f=b(w);f===null?A(a,o):f&&f.isColor&&(A(f,1),y=!0);const M=i.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function S(w,y){const f=b(y);f&&f.isCubeTexture?(c===void 0&&(c=new mn(new Ui(1,1,1),new Wn({name:"BackgroundCubeMaterial",uniforms:as(Fn.backgroundCube.uniforms),vertexShader:Fn.backgroundCube.vertexShader,fragmentShader:Fn.backgroundCube.fragmentShader,side:Xt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,L,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=f,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(O0.makeRotationFromEuler(y.backgroundRotation)).transpose(),f.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Eu),c.material.toneMapped=Ze.getTransfer(f.colorSpace)!==et,(u!==f||d!==f.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=f,d=f.version,h=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):f&&f.isTexture&&(l===void 0&&(l=new mn(new rs(2,2),new Wn({name:"BackgroundMaterial",uniforms:as(Fn.background.uniforms),vertexShader:Fn.background.vertexShader,fragmentShader:Fn.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=f,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Ze.getTransfer(f.colorSpace)!==et,f.matrixAutoUpdate===!0&&f.updateMatrix(),l.material.uniforms.uvTransform.value.copy(f.matrix),(u!==f||d!==f.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=f,d=f.version,h=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function A(w,y){w.getRGB(hr,xu(i)),t.buffers.color.setClear(hr.r,hr.g,hr.b,y,r)}function E(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),m=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(w,y=1){a.set(w),o=y,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,A(a,o)},render:p,addToRenderList:S,dispose:E}}function H0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null);let r=s,a=!1;function o(U,N,D,k,V){let Q=!1;const H=d(U,k,D,N);r!==H&&(r=H,c(r.object)),Q=m(U,k,D,V),Q&&_(U,k,D,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(Q||a)&&(a=!1,E(U,N,D,k),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(U){return i.bindVertexArray(U)}function u(U){return i.deleteVertexArray(U)}function d(U,N,D,k){const V=k.wireframe===!0;let Q=n[N.id];Q===void 0&&(Q={},n[N.id]=Q);const H=U.isInstancedMesh===!0?U.id:0;let K=Q[H];K===void 0&&(K={},Q[H]=K);let W=K[D.id];W===void 0&&(W={},K[D.id]=W);let j=W[V];return j===void 0&&(j=h(l()),W[V]=j),j}function h(U){const N=[],D=[],k=[];for(let V=0;V<t;V++)N[V]=0,D[V]=0,k[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:D,attributeDivisors:k,object:U,attributes:{},index:null}}function m(U,N,D,k){const V=r.attributes,Q=N.attributes;let H=0;const K=D.getAttributes();for(const W in K)if(K[W].location>=0){const fe=V[W];let xe=Q[W];if(xe===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(xe=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(xe=U.instanceColor)),fe===void 0||fe.attribute!==xe||xe&&fe.data!==xe.data)return!0;H++}return r.attributesNum!==H||r.index!==k}function _(U,N,D,k){const V={},Q=N.attributes;let H=0;const K=D.getAttributes();for(const W in K)if(K[W].location>=0){let fe=Q[W];fe===void 0&&(W==="instanceMatrix"&&U.instanceMatrix&&(fe=U.instanceMatrix),W==="instanceColor"&&U.instanceColor&&(fe=U.instanceColor));const xe={};xe.attribute=fe,fe&&fe.data&&(xe.data=fe.data),V[W]=xe,H++}r.attributes=V,r.attributesNum=H,r.index=k}function b(){const U=r.newAttributes;for(let N=0,D=U.length;N<D;N++)U[N]=0}function g(U){p(U,0)}function p(U,N){const D=r.newAttributes,k=r.enabledAttributes,V=r.attributeDivisors;D[U]=1,k[U]===0&&(i.enableVertexAttribArray(U),k[U]=1),V[U]!==N&&(i.vertexAttribDivisor(U,N),V[U]=N)}function S(){const U=r.newAttributes,N=r.enabledAttributes;for(let D=0,k=N.length;D<k;D++)N[D]!==U[D]&&(i.disableVertexAttribArray(D),N[D]=0)}function A(U,N,D,k,V,Q,H){H===!0?i.vertexAttribIPointer(U,N,D,V,Q):i.vertexAttribPointer(U,N,D,k,V,Q)}function E(U,N,D,k){b();const V=k.attributes,Q=D.getAttributes(),H=N.defaultAttributeValues;for(const K in Q){const W=Q[K];if(W.location>=0){let j=V[K];if(j===void 0&&(K==="instanceMatrix"&&U.instanceMatrix&&(j=U.instanceMatrix),K==="instanceColor"&&U.instanceColor&&(j=U.instanceColor)),j!==void 0){const fe=j.normalized,xe=j.itemSize,Pe=e.get(j);if(Pe===void 0)continue;const $=Pe.buffer,me=Pe.type,Me=Pe.bytesPerElement,Ae=me===i.INT||me===i.UNSIGNED_INT||j.gpuType===Lo;if(j.isInterleavedBufferAttribute){const ge=j.data,Ne=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,St=j.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let we=0;we<W.locationSize;we++)p(W.location+we,ge.meshPerAttribute);U.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let we=0;we<W.locationSize;we++)g(W.location+we);i.bindBuffer(i.ARRAY_BUFFER,$);for(let we=0;we<W.locationSize;we++)A(W.location+we,xe/W.locationSize,me,fe,Ne*Me,(St+xe/W.locationSize*we)*Me,Ae)}else{if(j.isInstancedBufferAttribute){for(let ge=0;ge<W.locationSize;ge++)p(W.location+ge,j.meshPerAttribute);U.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let ge=0;ge<W.locationSize;ge++)g(W.location+ge);i.bindBuffer(i.ARRAY_BUFFER,$);for(let ge=0;ge<W.locationSize;ge++)A(W.location+ge,xe/W.locationSize,me,fe,xe*Me,xe/W.locationSize*ge*Me,Ae)}}else if(H!==void 0){const fe=H[K];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(W.location,fe);break;case 3:i.vertexAttrib3fv(W.location,fe);break;case 4:i.vertexAttrib4fv(W.location,fe);break;default:i.vertexAttrib1fv(W.location,fe)}}}}S()}function w(){L();for(const U in n){const N=n[U];for(const D in N){const k=N[D];for(const V in k){const Q=k[V];for(const H in Q)u(Q[H].object),delete Q[H];delete k[V]}}delete n[U]}}function y(U){if(n[U.id]===void 0)return;const N=n[U.id];for(const D in N){const k=N[D];for(const V in k){const Q=k[V];for(const H in Q)u(Q[H].object),delete Q[H];delete k[V]}}delete n[U.id]}function f(U){for(const N in n){const D=n[N];for(const k in D){const V=D[k];if(V[U.id]===void 0)continue;const Q=V[U.id];for(const H in Q)u(Q[H].object),delete Q[H];delete V[U.id]}}}function M(U){for(const N in n){const D=n[N],k=U.isInstancedMesh===!0?U.id:0,V=D[k];if(V!==void 0){for(const Q in V){const H=V[Q];for(const K in H)u(H[K].object),delete H[K];delete V[Q]}delete D[k],Object.keys(D).length===0&&delete n[N]}}}function L(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:R,dispose:w,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:f,initAttributes:b,enableAttribute:g,disableUnusedAttributes:S}}function z0(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),t.update(c,n,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let m=0;m<u;m++)h+=c[m];t.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function k0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const f=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(f){return!(f!==Hn&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(f){const M=f===Gn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(f!==en&&f!==tn&&!M&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(f){if(f==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";f="mediump"}return f==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(Ue("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Ue("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Ue("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),y=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:m,maxVertexTextures:_,maxTextureSize:b,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:S,maxVaryings:A,maxFragmentUniforms:E,maxSamples:w,samples:y}}function V0(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new hi,o=new Ie,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){const m=d.length!==0||h||n!==0||s;return s=h,n=d.length,m},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,m){const _=d.clippingPlanes,b=d.clipIntersection,g=d.clipShadows,p=i.get(d);if(!s||_===null||_.length===0||r&&!g)r?u(null):c();else{const S=r?0:n,A=S*4;let E=p.clippingState||null;l.value=E,E=u(_,h,A,m);for(let w=0;w!==A;++w)E[w]=t[w];p.clippingState=E,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(d,h,m,_){const b=d!==null?d.length:0;let g=null;if(b!==0){if(g=l.value,_!==!0||g===null){const p=m+b*4,S=h.matrixWorldInverse;o.getNormalMatrix(S),(g===null||g.length<p)&&(g=new Float32Array(p));for(let A=0,E=m;A!==b;++A,E+=4)a.copy(d[A]).applyMatrix4(S,o),a.normal.toArray(g,E),g[E+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,g}}const ic=256,G0=3,W0=20,Tu=256,Au=16,X0=3,Z0=new F,q0=new ke;class Dr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new yu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Z0}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,h=l.autoClearColor,m=l.autoClearDepth,_=l.autoClearStencil,b=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,b===null&&(e.background=l.getClearColor(q0));const g=new Xo(n,s,u);return g.position.copy(o),g.update(l,e),l.autoClear=d,l.autoClearColor=h,l.autoClearDepth=m,l.autoClearStencil=_,e.background=b,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ic,xo(e))}_fromTexture(e,t){e.mapping===mi||e.mapping===Di?this._setSize(e.image.length===0?ic:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Pr(e,!1,!1),n=Math.log2(e)-G0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Pr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=$0(),this._integrationMaterial=Y0());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Au);for(let a=0;a<=n;a++){const o=Dr.lodToRoughness(a,n);if(a>n-X0)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Tu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Q0());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function $0(){return ls("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Tu}u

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
	`)}function Y0(){return ls("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Au}},`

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
	`)}function Q0(){return ls("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${W0}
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
	`)}function K0(i){let e=new WeakMap,t=new WeakMap,n=null;function s(h,m=!1){return h==null?null:m?a(h):r(h)}function r(h){if(h&&h.isTexture){const m=h.mapping;if(m===xr||m===vr)if(e.has(h)){const _=e.get(h).texture;return o(_,h.mapping)}else{const _=h.image;if(_&&_.height>0){const b=new Zo(_.height);return b.fromEquirectangularTexture(i,h),e.set(h,b),h.addEventListener("dispose",c),o(b.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){const m=h.mapping,_=m===xr||m===vr,b=m===mi||m===Di;if(_||b){let g=t.get(h);const p=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==p)return n===null&&(n=new Dr(i)),g=_?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),g.texture;if(g!==void 0)return g.texture;{const S=h.image;return _&&S&&S.height>0||b&&S&&l(S)?(n===null&&(n=new Dr(i)),g=_?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function o(h,m){return m===xr?h.mapping=mi:m===vr&&(h.mapping=Di),h}function l(h){let m=0;const _=6;for(let b=0;b<_;b++)h[b]!==void 0&&m++;return m===_}function c(h){const m=h.target;m.removeEventListener("dispose",c);const _=e.get(m);_!==void 0&&(e.delete(m),_.dispose())}function u(h){const m=h.target;m.removeEventListener("dispose",u);const _=t.get(m);_!==void 0&&(t.delete(m),_.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function J0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&ei("WebGLRenderer: "+n+" extension not supported."),s}}}function j0(i,e,t,n){const s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(const g in _.attributes)e.remove(_.attributes[g]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);const b=r.get(_);b&&(e.remove(b),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,b){return s[b.id]!==void 0||(b.addEventListener("dispose",o),s[b.id]=new WeakRef(b),a.register(b,b.id,b),t.memory.geometries++),b}function u(_){const b=_.attributes;for(const g in b)e.update(b[g],i.ARRAY_BUFFER)}function d(_){const b=_.index,g=_.attributes.position;let p=0;if(g===void 0)return;const S=b!==null?b.count:g.count-1,A=g.count>=65535?du:hu,E=new A(Math.ceil(S/3)*6,1),w=E.array;if(b!==null){const f=b.array;p=b.version;for(let M=0,L=0;M<S;M+=3){const R=f[M+0],U=f[M+1],N=f[M+2];w[L++]=R,w[L++]=U,w[L++]=U,w[L++]=N,w[L++]=N,w[L++]=R}}else{p=g.version;for(let f=0,M=0;f<S;f+=3){const L=f+0,R=f+1,U=f+2;w[M++]=L,w[M++]=R,w[M++]=R,w[M++]=U,w[M++]=U,w[M++]=L}}E.version=p;const y=r.get(_);y&&e.remove(y),r.set(_,E)}function h(_){const b=r.get(_);if(b){const g=_.index;g!==null&&b.version<g.version&&d(_)}else d(_);return r.get(_)}function m(){for(const _ in s){const b=s[_].deref();b!==void 0&&l(b)}}return{get:c,update:u,getWireframeAttribute:h,dispose:m}}function em(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,h){i.drawElements(n,h,r,d*a),t.update(h,n,1)}function c(d,h,m){m!==0&&(i.drawElementsInstanced(n,h,r,d*a,m),t.update(h,n,m))}function u(d,h,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,m);let b=0;for(let g=0;g<m;g++)b+=h[g];t.update(b,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function tm(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function nm(i,e,t){const n=new WeakMap,s=new lt;function r(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0;let h=n.get(o);if(h===void 0||h.count!==d){let R=function(){M.dispose(),n.delete(o),o.removeEventListener("dispose",R)};var m=R;h!==void 0&&h.texture.dispose();const _=o.morphAttributes.position!==void 0,b=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],S=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let E=0;_===!0&&(E=1),b===!0&&(E=2),g===!0&&(E=3);let w=o.attributes.position.count*E,y=1;w>e.maxTextureSize&&(y=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);const f=new Float32Array(w*y*4*d),M=new lu(f,w,y,d);M.type=tn,M.needsUpdate=!0;const L=E*4;for(let U=0;U<d;U++){const N=p[U],D=S[U],k=A[U],V=w*y*4*U;for(let Q=0;Q<N.count;Q++){const H=Q*L;_===!0&&(s.fromBufferAttribute(N,Q),f[V+H+0]=s.x,f[V+H+1]=s.y,f[V+H+2]=s.z,f[V+H+3]=0),b===!0&&(s.fromBufferAttribute(D,Q),f[V+H+4]=s.x,f[V+H+5]=s.y,f[V+H+6]=s.z,f[V+H+7]=0),g===!0&&(s.fromBufferAttribute(k,Q),f[V+H+8]=s.x,f[V+H+9]=s.y,f[V+H+10]=s.z,f[V+H+11]=k.itemSize===4?s.w:1)}}h={count:d,texture:M,size:new Fe(w,y)},n.set(o,h),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let _=0;for(let g=0;g<c.length;g++)_+=c[g];const b=o.morphTargetsRelative?1:1-_;l.getUniforms().setValue(i,"morphTargetBaseInfluence",b),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function im(i,e,t,n,s){let r=new WeakMap;function a(c){const u=s.render.frame,d=c.geometry,h=e.get(c,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==u&&(m.update(),r.set(m,u))}return h}function o(){r=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const sm={[Wc]:"LINEAR_TONE_MAPPING",[Xc]:"REINHARD_TONE_MAPPING",[Zc]:"CINEON_TONE_MAPPING",[qc]:"ACES_FILMIC_TONE_MAPPING",[Yc]:"AGX_TONE_MAPPING",[Qc]:"NEUTRAL_TONE_MAPPING",[$c]:"CUSTOM_TONE_MAPPING"};function rm(i,e,t,n,s,r){const a=new zn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new sn;u.setAttribute("position",new pt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new pt([0,2,0,0,2,0],2));const d=new Gd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new mn(u,d),m=new Su(-1,1,1,-1,0,1);let _=null,b=null,g=!1,p,S=null,A=[],E=!1,w=performance.now();this.setSize=function(y,f){a.setSize(y,f),o!==null&&o.setSize(y,f),l!==null&&l.setSize(y,f);for(let M=0;M<A.length;M++){const L=A[M];L.setSize&&L.setSize(y,f)}},this.setEffects=function(y){A=y,E=A.length>0&&A[0].isRenderPass===!0;const f=a.width,M=a.height;A.length>0&&o===null&&(o=new zn(f,M,{type:Gn,depthBuffer:!1,stencilBuffer:!1}),l=new zn(f,M,{type:Gn,depthBuffer:!1,stencilBuffer:!1}));const L=s===!0&&A.some(R=>R.needsDepthTexture===!0);L!==(a.depthTexture!==null)&&(L===!0&&c===null&&(c=new ss(f,M),r===!0&&(c.format=Jn,c.type=is)),a.dispose(),a.depthTexture=L?c:null,a.resolveDepthBuffer=L,a.storeMultisampledDepthBuffer=L);for(let R=0;R<A.length;R++){const U=A[R];U.setSize&&U.setSize(f,M),L&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(y,f){if(g||y.toneMapping===ti&&A.length===0)return!1;if(S=f,f!==null){const M=f.width,L=f.height;(a.width!==M||a.height!==L)&&this.setSize(M,L)}return E===!1&&y.setRenderTarget(a),p=y.toneMapping,y.toneMapping=ti,!0},this.hasRenderPass=function(){return E},this.end=function(y){y.toneMapping=p,g=!0;const f=performance.now(),M=(f-w)/1e3;w=f;let L=a,R=o;for(let U=0;U<A.length;U++){const N=A[U];N.enabled!==!1&&(N.render(y,R,L,M),N.needsSwap!==!1&&(L=R,R=R===o?l:o))}if(_!==y.outputColorSpace||b!==y.toneMapping){_=y.outputColorSpace,b=y.toneMapping,d.defines={},Ze.getTransfer(_)===et&&(d.defines.SRGB_TRANSFER="");const U=sm[b];U&&(d.defines[U]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=L.texture,y.setRenderTarget(S),y.render(h,m),S=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}const wu=new zt,Ru=new ss(1,1),Cu=new gu(1),Lu=new lu,Pu=new xd,Du=new mu,sc=[],rc=[],ac=new Float32Array(16),oc=new Float32Array(9),lc=new Float32Array(4);function cs(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=sc[s];if(r===void 0&&(r=new Float32Array(s),sc[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ct(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Lt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function kr(i,e){let t=rc[e];t===void 0&&(t=new Int32Array(e),rc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function am(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function om(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2fv(this.addr,e),Lt(t,e)}}function lm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ct(t,e))return;i.uniform3fv(this.addr,e),Lt(t,e)}}function cm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4fv(this.addr,e),Lt(t,e)}}function um(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Lt(t,e)}else{if(Ct(t,n))return;lc.set(n),i.uniformMatrix2fv(this.addr,!1,lc),Lt(t,n)}}function hm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Lt(t,e)}else{if(Ct(t,n))return;oc.set(n),i.uniformMatrix3fv(this.addr,!1,oc),Lt(t,n)}}function dm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ct(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Lt(t,e)}else{if(Ct(t,n))return;ac.set(n),i.uniformMatrix4fv(this.addr,!1,ac),Lt(t,n)}}function fm(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function pm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2iv(this.addr,e),Lt(t,e)}}function mm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ct(t,e))return;i.uniform3iv(this.addr,e),Lt(t,e)}}function gm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4iv(this.addr,e),Lt(t,e)}}function _m(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function xm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ct(t,e))return;i.uniform2uiv(this.addr,e),Lt(t,e)}}function vm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ct(t,e))return;i.uniform3uiv(this.addr,e),Lt(t,e)}}function Mm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ct(t,e))return;i.uniform4uiv(this.addr,e),Lt(t,e)}}function Vr(i){return i.version===0&&(i.compareFunction=au,i.needsUpdate=!0),i}function Sm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Vr(Ru):r=wu,t.setTexture2D(e||r,s)}function bm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Pu,s)}function ym(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Vr(Cu):r=Du,t.setTextureCube(e||r,s)}function Em(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Lu,s)}function Tm(i){switch(i){case 5126:return am;case 35664:return om;case 35665:return lm;case 35666:return cm;case 35674:return um;case 35675:return hm;case 35676:return dm;case 5124:case 35670:return fm;case 35667:case 35671:return pm;case 35668:case 35672:return mm;case 35669:case 35673:return gm;case 5125:return _m;case 36294:return xm;case 36295:return vm;case 36296:return Mm;case 35678:case 36198:case 36298:case 36306:case 35682:return Sm;case 35679:case 36299:case 36307:return bm;case 35680:case 36300:case 36308:case 36293:return ym;case 36289:case 36303:case 36311:case 36292:return Em}}function Am(i,e){i.uniform1fv(this.addr,e)}function wm(i,e){const t=cs(e,this.size,2);i.uniform2fv(this.addr,t)}function Rm(i,e){const t=cs(e,this.size,3);i.uniform3fv(this.addr,t)}function Cm(i,e){const t=cs(e,this.size,4);i.uniform4fv(this.addr,t)}function Lm(i,e){const t=cs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Pm(i,e){const t=cs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Dm(i,e){const t=cs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Im(i,e){i.uniform1iv(this.addr,e)}function Um(i,e){i.uniform2iv(this.addr,e)}function Nm(i,e){i.uniform3iv(this.addr,e)}function Fm(i,e){i.uniform4iv(this.addr,e)}function Om(i,e){i.uniform1uiv(this.addr,e)}function Bm(i,e){i.uniform2uiv(this.addr,e)}function Hm(i,e){i.uniform3uiv(this.addr,e)}function zm(i,e){i.uniform4uiv(this.addr,e)}function km(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Lt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Vr(Ru):a=wu;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Vm(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Lt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Pu,r[a])}function Gm(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Lt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Vr(Cu):a=Du;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Wm(i,e,t){const n=this.cache,s=e.length,r=kr(t,s);Ct(n,r)||(i.uniform1iv(this.addr,r),Lt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Lu,r[a])}function Xm(i){switch(i){case 5126:return Am;case 35664:return wm;case 35665:return Rm;case 35666:return Cm;case 35674:return Lm;case 35675:return Pm;case 35676:return Dm;case 5124:case 35670:return Im;case 35667:case 35671:return Um;case 35668:case 35672:return Nm;case 35669:case 35673:return Fm;case 5125:return Om;case 36294:return Bm;case 36295:return Hm;case 36296:return zm;case 35678:case 36198:case 36298:case 36306:case 35682:return km;case 35679:case 36299:case 36307:return Vm;case 35680:case 36300:case 36308:case 36293:return Gm;case 36289:case 36303:case 36311:case 36292:return Wm}}class Zm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Tm(t.type)}}class qm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Xm(t.type)}}class $m{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Ra=/(\w+)(\])?(\[|\.)?/g;function cc(i,e){i.seq.push(e),i.map[e.id]=e}function Ym(i,e,t){const n=i.name,s=n.length;for(Ra.lastIndex=0;;){const r=Ra.exec(n),a=Ra.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){cc(t,c===void 0?new Zm(o,i,e):new qm(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new $m(o),cc(t,d)),t=d}}}class Er{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Ym(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function uc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Qm=37297;let Km=0;function Jm(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const hc=new Ie;function jm(i){Ze._getMatrix(hc,Ze.workingColorSpace,i);const e=`mat3( ${hc.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case Cr:return[e,"LinearTransferOETF"];case et:return[e,"sRGBTransferOETF"];default:return Ue("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function dc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Jm(i.getShaderSource(e),o)}else return r}function eg(i,e){const t=jm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const tg={[Wc]:"Linear",[Xc]:"Reinhard",[Zc]:"Cineon",[qc]:"ACESFilmic",[Yc]:"AgX",[Qc]:"Neutral",[$c]:"Custom"};function ng(i,e){const t=tg[e];return t===void 0?(Ue("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const dr=new F;function ig(){Ze.getLuminanceCoefficients(dr);const i=dr.x.toFixed(4),e=dr.y.toFixed(4),t=dr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bs).join(`
`)}function rg(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ag(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function bs(i){return i!==""}function fc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function pc(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const og=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mo(i){return i.replace(og,lg)}function lg(i,e){const t=He[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Mo(t)}const cg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mc(i){return i.replace(cg,ug)}function ug(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function gc(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const hg={[_r]:"SHADOWMAP_TYPE_PCF",[Ss]:"SHADOWMAP_TYPE_VSM"};function dg(i){return hg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const fg={[Di]:"ENVMAP_MODE_REFRACTION"};function pg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":fg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const mg={[Co]:"ENVMAP_BLENDING_MULTIPLY",[$h]:"ENVMAP_BLENDING_MIX",[Yh]:"ENVMAP_BLENDING_ADD"};function gg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":mg[i.combine]||"ENVMAP_BLENDING_NONE"}function _g(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=dg(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=pg(t),d=gg(t),h=sg(t),m=rg(r),_=s.createProgram();let b,g,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(b=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(bs).join(`
`),b.length>0&&(b+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(bs).join(`
`),g.length>0&&(g+=`
`)):(b=[gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bs).join(`
`),g=[gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ti?"#define TONE_MAPPING":"",t.toneMapping!==ti?He.tonemapping_pars_fragment:"",t.toneMapping!==ti?ng("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,eg("linearToOutputTexel",t.outputColorSpace),ig(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bs).join(`
`)),a=Mo(a),a=fc(a,t),a=pc(a,t),o=Mo(o),o=fc(o,t),o=pc(o,t),a=mc(a),o=mc(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,b=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+b,g=["#define varying in",t.glslVersion===yl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===yl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const S=p+b+a,A=p+g+o,E=uc(s,s.VERTEX_SHADER,S),w=uc(s,s.FRAGMENT_SHADER,A);s.attachShader(_,E),s.attachShader(_,w),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function y(R){if(i.debug.checkShaderErrors){const U=s.getProgramInfoLog(_)||"",N=s.getShaderInfoLog(E)||"",D=s.getShaderInfoLog(w)||"",k=U.trim(),V=N.trim(),Q=D.trim();let H=!0,K=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,E,w);else{const W=dc(s,E,"vertex"),j=dc(s,w,"fragment");Qe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+k+`
`+W+`
`+j)}else k!==""?Ue("WebGLProgram: Program Info Log:",k):(V===""||Q==="")&&(K=!1);K&&(R.diagnostics={runnable:H,programLog:k,vertexShader:{log:V,prefix:b},fragmentShader:{log:Q,prefix:g}})}s.deleteShader(E),s.deleteShader(w),f=new Er(s,_),M=ag(s,_)}let f;this.getUniforms=function(){return f===void 0&&y(this),f};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(_,Qm)),L},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Km++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=E,this.fragmentShader=w,this}let xg=0;class vg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Mg(e),t.set(e,n)),n}}class Mg{constructor(e){this.id=xg++,this.code=e,this.usedTimes=0}}function Sg(i){return i===Ii||i===wr||i===Rr}function bg(i,e,t,n,s,r){const a=new cu,o=new vg,l=new Set,c=[],u=new Map,d=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(f){return l.add(f),f===0?"uv":`uv${f}`}function _(f,M,L,R,U,N){const D=R.fog,k=U.geometry,V=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?R.environment:null,Q=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap,H=e.get(f.envMap||V,Q),K=h[f.type];let W=n.precision;f.precision!==null&&(W=n.getMaxPrecision(f.precision),W!==f.precision&&Ue("WebGLProgram.getParameters:",f.precision,"not supported, using",W,"instead."));const j=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,fe=j!==void 0?j.length:0;let xe=0;k.morphAttributes.position!==void 0&&(xe=1),k.morphAttributes.normal!==void 0&&(xe=2),k.morphAttributes.color!==void 0&&(xe=3);let Pe,$,me,Me;if(K){const de=Fn[K];Pe=de.vertexShader,$=de.fragmentShader}else{Pe=f.vertexShader,$=f.fragmentShader;const de=o.getVertexShaderStage(f),Be=o.getFragmentShaderStage(f);o.update(f,de,Be),me=de.id,Me=Be.id}const Ae=i.getRenderTarget(),ge=i.state.buffers.depth.getReversed(),Ne=U.isInstancedMesh===!0,St=U.isBatchedMesh===!0,we=!!f.map,je=!!f.matcap,ct=!!H,Ve=ct&&H.isPMREMTexture===!0,Dt=!!f.aoMap,mt=!!f.lightMap,rn=!!f.bumpMap&&f.wireframe===!1,ut=!!f.normalMap,vn=!!f.displacementMap,It=!!f.emissiveMap,Kt=!!f.metalnessMap,an=!!f.roughnessMap,on=f.anisotropy>0,I=f.clearcoat>0,ln=f.diffuseRoughness>0,ht=f.dispersion>0,dt=f.retroreflectivity>0,ae=f.iridescence>0,wt=f.sheen>0,Re=f.transmission>0,De=on&&!!f.anisotropyMap,T=I&&!!f.clearcoatMap,x=I&&!!f.clearcoatNormalMap,O=I&&!!f.clearcoatRoughnessMap,ee=ln&&!!f.diffuseRoughnessMap,Y=ae&&!!f.iridescenceMap,se=ae&&!!f.iridescenceThicknessMap,oe=wt&&!!f.sheenColorMap,Z=wt&&!!f.sheenRoughnessMap,q=!!f.specularMap,re=!!f.specularColorMap,ve=!!f.specularIntensityMap,C=Re&&!!f.transmissionMap,X=Re&&!!f.thicknessMap,te=!!f.gradientMap,ie=!!f.alphaMap,ue=f.alphaTest>0,he=!!f.alphaHash,Ce=!!f.extensions;let ne=ti;f.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(ne=i.toneMapping);const Oe=Ve?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ee={shaderID:K,shaderType:f.type,shaderName:f.name,vertexShader:Pe,fragmentShader:$,defines:f.defines,customVertexShaderID:me,customFragmentShaderID:Me,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:W,batching:St,batchingColor:St&&U._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&U.instanceColor!==null,instancingMorph:Ne&&U.morphTexture!==null,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:Ze.workingColorSpace,alphaToCoverage:!!f.alphaToCoverage,map:we,matcap:je,envMap:ct,envMapMode:ct&&H.mapping,envMapPMREM:Ve,envMapMaxLod:Ve?Oe.length-1:null,envMapSize:Ve?Oe[0].width:null,aoMap:Dt,lightMap:mt,bumpMap:rn,normalMap:ut,displacementMap:vn,emissiveMap:It,normalMapObjectSpace:ut&&f.normalMapType===Jh,normalMapTangentSpace:ut&&f.normalMapType===go,packedNormalMap:ut&&f.normalMapType===go&&Sg(f.normalMap.format),metalnessMap:Kt,roughnessMap:an,anisotropy:on,anisotropyMap:De,clearcoat:I,clearcoatMap:T,clearcoatNormalMap:x,clearcoatRoughnessMap:O,diffuseRoughness:ln,diffuseRoughnessMap:ee,dispersion:ht,retroreflection:dt,iridescence:ae,iridescenceMap:Y,iridescenceThicknessMap:se,sheen:wt,sheenColorMap:oe,sheenRoughnessMap:Z,specularMap:q,specularColorMap:re,specularIntensityMap:ve,transmission:Re,transmissionMap:C,thicknessMap:X,gradientMap:te,opaque:f.transparent===!1&&f.blending===Ci&&f.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:he,combine:f.combine,mapUv:we&&m(f.map.channel),aoMapUv:Dt&&m(f.aoMap.channel),lightMapUv:mt&&m(f.lightMap.channel),bumpMapUv:rn&&m(f.bumpMap.channel),normalMapUv:ut&&m(f.normalMap.channel),displacementMapUv:vn&&m(f.displacementMap.channel),emissiveMapUv:It&&m(f.emissiveMap.channel),metalnessMapUv:Kt&&m(f.metalnessMap.channel),roughnessMapUv:an&&m(f.roughnessMap.channel),anisotropyMapUv:De&&m(f.anisotropyMap.channel),clearcoatMapUv:T&&m(f.clearcoatMap.channel),clearcoatNormalMapUv:x&&m(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:O&&m(f.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&m(f.diffuseRoughnessMap.channel),iridescenceMapUv:Y&&m(f.iridescenceMap.channel),iridescenceThicknessMapUv:se&&m(f.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&m(f.sheenColorMap.channel),sheenRoughnessMapUv:Z&&m(f.sheenRoughnessMap.channel),specularMapUv:q&&m(f.specularMap.channel),specularColorMapUv:re&&m(f.specularColorMap.channel),specularIntensityMapUv:ve&&m(f.specularIntensityMap.channel),transmissionMapUv:C&&m(f.transmissionMap.channel),thicknessMapUv:X&&m(f.thicknessMap.channel),alphaMapUv:ie&&m(f.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(ut||on),vertexNormals:!!k.attributes.normal,vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!k.attributes.uv&&(we||ie),fog:!!D,useFog:f.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:f.wireframe===!1&&(f.flatShading===!0||k.attributes.normal===void 0&&ut===!1&&(f.isMeshLambertMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isMeshPhysicalMaterial)),sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ge,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:xe,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(de=>de.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:we&&f.map.isVideoTexture===!0&&Ze.getTransfer(f.map.colorSpace)===et,decodeVideoTextureEmissive:It&&f.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(f.emissiveMap.colorSpace)===et,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===Kn,flipSided:f.side===Xt,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:Ce&&f.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&f.extensions.multiDraw===!0||St)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return Ee.vertexUv1s=l.has(1),Ee.vertexUv2s=l.has(2),Ee.vertexUv3s=l.has(3),l.clear(),Ee}function b(f){const M=[];if(f.shaderID?M.push(f.shaderID):(M.push(f.customVertexShaderID),M.push(f.customFragmentShaderID)),f.defines!==void 0)for(const L in f.defines)M.push(L),M.push(f.defines[L]);return f.isRawShaderMaterial===!1&&(g(M,f),p(M,f)),M.push(f.customProgramCacheKey),M.join()}function g(f,M){f.push(M.precision),f.push(M.outputColorSpace),f.push(M.envMapMode),f.push(M.envMapPMREM),f.push(M.envMapMaxLod),f.push(M.envMapSize),f.push(M.mapUv),f.push(M.alphaMapUv),f.push(M.lightMapUv),f.push(M.aoMapUv),f.push(M.bumpMapUv),f.push(M.normalMapUv),f.push(M.displacementMapUv),f.push(M.emissiveMapUv),f.push(M.metalnessMapUv),f.push(M.roughnessMapUv),f.push(M.anisotropyMapUv),f.push(M.clearcoatMapUv),f.push(M.clearcoatNormalMapUv),f.push(M.clearcoatRoughnessMapUv),f.push(M.diffuseRoughnessMapUv),f.push(M.iridescenceMapUv),f.push(M.iridescenceThicknessMapUv),f.push(M.sheenColorMapUv),f.push(M.sheenRoughnessMapUv),f.push(M.specularMapUv),f.push(M.specularColorMapUv),f.push(M.specularIntensityMapUv),f.push(M.transmissionMapUv),f.push(M.thicknessMapUv),f.push(M.combine),f.push(M.fogExp2),f.push(M.sizeAttenuation),f.push(M.morphTargetsCount),f.push(M.numSunLights),f.push(M.numDirLights),f.push(M.numPointLights),f.push(M.numSpotLights),f.push(M.numSpotLightMaps),f.push(M.numHemiLights),f.push(M.numRectAreaLights),f.push(M.numSunLightShadows),f.push(M.numDirLightShadows),f.push(M.numPointLightShadows),f.push(M.numSpotLightShadows),f.push(M.numSpotLightShadowsWithMaps),f.push(M.numLightProbeGrids),f.push(M.shadowMapType),f.push(M.toneMapping),f.push(M.numClippingPlanes),f.push(M.numClipIntersection),f.push(M.depthPacking)}function p(f,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),f.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),f.push(a.mask)}function S(f){const M=h[f.type];let L;if(M){const R=Fn[M];L=zd.clone(R.uniforms)}else L=f.uniforms;return L}function A(f,M){let L=u.get(M);return L!==void 0?++L.usedTimes:(L=new _g(i,M,f,s),c.push(L),u.set(M,L)),L}function E(f){if(--f.usedTimes===0){const M=c.indexOf(f);c[M]=c[c.length-1],c.pop(),u.delete(f.cacheKey),f.destroy()}}function w(f){o.remove(f)}function y(){o.dispose()}return{getParameters:_,getProgramCacheKey:b,getUniforms:S,acquireProgram:A,releaseProgram:E,releaseShaderCache:w,programs:c,dispose:y}}function yg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Eg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function _c(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xc(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h){let m=0;return h.isInstancedMesh&&(m+=2),h.isSkinnedMesh&&(m+=1),m}function o(h,m,_,b,g,p){let S=i[e];return S===void 0?(S={id:h.id,object:h,geometry:m,material:_,materialVariant:a(h),groupOrder:b,renderOrder:h.renderOrder,z:g,group:p},i[e]=S):(S.id=h.id,S.object=h,S.geometry=m,S.material=_,S.materialVariant=a(h),S.groupOrder=b,S.renderOrder=h.renderOrder,S.z=g,S.group=p),e++,S}function l(h,m,_,b,g,p,S){S.reversedDepth===!0&&(g=-g);const A=o(h,m,_,b,g,p);_.transmission>0?n.push(A):_.transparent===!0?s.push(A):t.push(A)}function c(h,m,_,b,g,p){const S=o(h,m,_,b,g,p);_.transmission>0?n.unshift(S):_.transparent===!0?s.unshift(S):t.unshift(S)}function u(h,m){t.length>1&&t.sort(h||Eg),n.length>1&&n.sort(m||_c),s.length>1&&s.sort(m||_c)}function d(){for(let h=e,m=i.length;h<m;h++){const _=i[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:u}}function Tg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new xc,i.set(n,[a])):s>=r.length?(a=new xc,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ag(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new ke};break;case"SpotLight":t={position:new F,direction:new F,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function wg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Rg=0;function Cg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Lg(i){const e=new Ag,t=wg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new F,r=new nt,a=new nt;function o(c){let u=0,d=0,h=0,m=0,_=0,b=0,g=0,p=0,S=0,A=0,E=0,w=0,y=0,f=0,M=0,L=0;c.sort(Cg);for(let U=0,N=c.length;U<N;U++){const D=c[U],k=D.color,V=D.intensity,Q=D.distance;let H=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Ii?H=D.shadow.map.texture:H=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)u+=k.r*V,d+=k.g*V,h+=k.b*V;else if(D.isSunLight){const K=e.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const W=D.shadow,j=t.get(D);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[_]=j,n.sunShadowMap[_]=H;const fe=W.getViewportCount();for(let xe=0;xe<fe;xe++)n.sunShadowMatrix[b+xe]=W.getMatrix(xe),n.sunShadowCascade[b+xe]=W._cascadeData[xe];b+=fe,_++}n.sun[m]=K,m++}else if(D.isDirectionalLight){const K=e.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const W=D.shadow,j=t.get(D);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,n.directionalShadow[g]=j,n.directionalShadowMap[g]=H,n.directionalShadowMatrix[g]=D.shadow.matrix,w++}n.directional[g]=K,g++}else if(D.isSpotLight){const K=e.get(D);K.position.setFromMatrixPosition(D.matrixWorld),K.color.copy(k).multiplyScalar(V),K.distance=Q,K.coneCos=Math.cos(D.angle),K.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),K.decay=D.decay,n.spot[S]=K;const W=D.shadow;if(D.map&&(n.spotLightMap[M]=D.map,M++,W.updateMatrices(D),D.castShadow&&L++),n.spotLightMatrix[S]=W.matrix,D.castShadow){const j=t.get(D);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,n.spotShadow[S]=j,n.spotShadowMap[S]=H,f++}S++}else if(D.isRectAreaLight){const K=e.get(D);K.color.copy(k).multiplyScalar(V),K.halfWidth.set(D.width*.5,0,0),K.halfHeight.set(0,D.height*.5,0),n.rectArea[A]=K,A++}else if(D.isPointLight){const K=e.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),K.distance=D.distance,K.decay=D.decay,D.castShadow){const W=D.shadow,j=t.get(D);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,j.shadowCameraNear=W.camera.near,j.shadowCameraFar=W.camera.far,n.pointShadow[p]=j,n.pointShadowMap[p]=H,n.pointShadowMatrix[p]=D.shadow.matrix,y++}n.point[p]=K,p++}else if(D.isHemisphereLight){const K=e.get(D);K.skyColor.copy(D.color).multiplyScalar(V),K.groundColor.copy(D.groundColor).multiplyScalar(V),n.hemi[E]=K,E++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=pe.LTC_FLOAT_1,n.rectAreaLTC2=pe.LTC_FLOAT_2):(n.rectAreaLTC1=pe.LTC_HALF_1,n.rectAreaLTC2=pe.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=h;const R=n.hash;(R.sunLength!==m||R.directionalLength!==g||R.pointLength!==p||R.spotLength!==S||R.rectAreaLength!==A||R.hemiLength!==E||R.numSunShadows!==_||R.numDirectionalShadows!==w||R.numPointShadows!==y||R.numSpotShadows!==f||R.numSpotMaps!==M)&&(n.sun.length=m,n.directional.length=g,n.spot.length=S,n.rectArea.length=A,n.point.length=p,n.hemi.length=E,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=b,n.sunShadowCascade.length=b,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=f,n.spotShadowMap.length=f,n.spotLightMatrix.length=f+M-L,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=L,R.sunLength=m,R.directionalLength=g,R.pointLength=p,R.spotLength=S,R.rectAreaLength=A,R.hemiLength=E,R.numSunShadows=_,R.numDirectionalShadows=w,R.numPointShadows=y,R.numSpotShadows=f,R.numSpotMaps=M,n.version=Rg++)}function l(c,u){let d=0,h=0,m=0,_=0,b=0,g=0;const p=u.matrixWorldInverse;for(let S=0,A=c.length;S<A;S++){const E=c[S];if(E.isSunLight){const w=n.sun[d];w.direction.setFromMatrixPosition(E.matrixWorld),w.direction.transformDirection(p),d++}else if(E.isDirectionalLight){const w=n.directional[h];w.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),h++}else if(E.isSpotLight){const w=n.spot[_];w.position.setFromMatrixPosition(E.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),_++}else if(E.isRectAreaLight){const w=n.rectArea[b];w.position.setFromMatrixPosition(E.matrixWorld),w.position.applyMatrix4(p),a.identity(),r.copy(E.matrixWorld),r.premultiply(p),a.extractRotation(r),w.halfWidth.set(E.width*.5,0,0),w.halfHeight.set(0,E.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),b++}else if(E.isPointLight){const w=n.point[m];w.position.setFromMatrixPosition(E.matrixWorld),w.position.applyMatrix4(p),m++}else if(E.isHemisphereLight){const w=n.hemi[g];w.direction.setFromMatrixPosition(E.matrixWorld),w.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:n}}function vc(i){const e=new Lg(i),t=[],n=[],s=[];function r(d){u.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function c(d){e.setupView(t,d)}const u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Pg(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new vc(i),e.set(s,[o])):r>=a.length?(o=new vc(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Dg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ig=`uniform sampler2D shadow_pass;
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
}`,Ug=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Ng=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],Mc=new nt,Ms=new F,Ca=new F;function Fg(i,e,t){let n=new Cs;const s=new Fe,r=new Fe,a=new lt,o=new Wd,l=new Xd,c={},u=t.maxTextureSize,d={[Pi]:Xt,[Xt]:Pi,[Kn]:Kn},h=new Wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:Dg,fragmentShader:Ig}),m=h.clone();m.defines.HORIZONTAL_PASS=1;const _=new sn;_.setAttribute("position",new ii(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const b=new mn(_,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_r;let p=this.type;this.render=function(y,f,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;this.type===Ch&&(Ue("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=_r);const L=i.getRenderTarget(),R=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),N=i.state;N.setBlending(es),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const D=p!==this.type;D&&f.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(V=>V.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,V=y.length;k<V;k++){const Q=y[k],H=Q.shadow;if(H===void 0){Ue("WebGLShadowMap:",Q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const K=H.getFrameExtents();s.multiply(K),r.copy(H.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/K.x),s.x=r.x*K.x,H.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/K.y),s.y=r.y*K.y,H.mapSize.y=r.y));const W=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=W,H.map===null||D===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Ss){if(Q.isPointLight){Ue("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new zn(s.x,s.y,{format:Ii,type:Gn,minFilter:Wt,magFilter:Wt,generateMipmaps:!1}),H.map.texture.name=Q.name+".shadowMap",H.map.depthTexture=new ss(s.x,s.y,tn),H.map.depthTexture.name=Q.name+".shadowMapDepth",H.map.depthTexture.format=si,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=_t,H.map.depthTexture.magFilter=_t}else Q.isPointLight?(H.map=new Zo(s.x),H.map.depthTexture=new gu(s.x,Vn)):(H.map=new zn(s.x,s.y),H.map.depthTexture=new ss(s.x,s.y,Vn)),H.map.depthTexture.name=Q.name+".shadowMap",H.map.depthTexture.format=si,this.type===_r?(H.map.depthTexture.compareFunction=W?ru:su,H.map.depthTexture.minFilter=Wt,H.map.depthTexture.magFilter=Wt):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=_t,H.map.depthTexture.magFilter=_t);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);const j=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();Q.isPointLight!==!0&&H.updateMatrices(Q,M);const fe=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:M.layers;for(let xe=0;xe<j;xe++){const Pe=H.getCamera(xe);if(Q.isPointLight){const $=H.camera,me=H.matrix,Me=Q.distance||$.far;Me!==$.far&&($.far=Me,$.updateProjectionMatrix()),Ms.setFromMatrixPosition(Q.matrixWorld),$.position.copy(Ms),Ca.copy($.position),Ca.add(Ug[xe]),$.up.copy(Ng[xe]),$.lookAt(Ca),$.updateMatrixWorld(),me.makeTranslation(-Ms.x,-Ms.y,-Ms.z),Mc.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Mc,$.coordinateSystem,$.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,xe),i.clear();else{xe===0&&(i.setRenderTarget(H.map),i.clear());const $=H.getViewport(xe);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),N.viewport(a)}n=H.getFrustum(xe),E(f,M,Pe,Q,fe,this.type)}H.isPointLightShadow!==!0&&this.type===Ss&&S(H,M),H.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(L,R,U)};function S(y,f){const M=e.update(b);h.defines.VSM_SAMPLES!==y.blurSamples&&(h.defines.VSM_SAMPLES=y.blurSamples,m.defines.VSM_SAMPLES=y.blurSamples,h.needsUpdate=!0,m.needsUpdate=!0),y.mapPass===null?y.mapPass=new zn(s.x,s.y,{format:Ii,type:Gn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),h.uniforms.shadow_pass.value=y.map.depthTexture,h.uniforms.resolution.value.set(y.map.width,y.map.height),h.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(f,null,M,h,b,null),m.uniforms.shadow_pass.value=y.mapPass.texture,m.uniforms.resolution.value.set(y.map.width,y.map.height),m.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(f,null,M,m,b,null)}function A(y,f,M,L){let R=null;const U=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(U!==void 0)R=U;else if(R=M.isPointLight===!0?l:o,i.localClippingEnabled&&f.clipShadows===!0&&Array.isArray(f.clippingPlanes)&&f.clippingPlanes.length!==0||f.displacementMap&&f.displacementScale!==0||f.alphaMap&&f.alphaTest>0||f.map&&f.alphaTest>0||f.alphaToCoverage===!0){const N=R.uuid,D=f.uuid;let k=c[N];k===void 0&&(k={},c[N]=k);let V=k[D];V===void 0&&(V=R.clone(),k[D]=V,f.addEventListener("dispose",w)),R=V}if(R.visible=f.visible,R.wireframe=f.wireframe,L===Ss?R.side=f.shadowSide!==null?f.shadowSide:f.side:R.side=f.shadowSide!==null?f.shadowSide:d[f.side],R.alphaMap=f.alphaMap,R.alphaTest=f.alphaToCoverage===!0?.5:f.alphaTest,R.map=f.map,R.clipShadows=f.clipShadows,R.clippingPlanes=f.clippingPlanes,R.clipIntersection=f.clipIntersection,R.displacementMap=f.displacementMap,R.displacementScale=f.displacementScale,R.displacementBias=f.displacementBias,R.wireframeLinewidth=f.wireframeLinewidth,R.linewidth=f.linewidth,M.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const N=i.properties.get(R);N.light=M}return R}function E(y,f,M,L,R,U){if(y.visible===!1)return;if(y.layers.test(R)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&U===Ss)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);const k=e.update(y),V=y.material;if(Array.isArray(V)){const Q=k.groups;for(let H=0,K=Q.length;H<K;H++){const W=Q[H],j=V[W.materialIndex];if(j&&j.visible){const fe=A(y,j,L,U);y.onBeforeShadow(i,y,f,M,k,fe,W),i.renderBufferDirect(M,null,k,fe,y,W),y.onAfterShadow(i,y,f,M,k,fe,W)}}}else if(V.visible){const Q=A(y,V,L,U);y.onBeforeShadow(i,y,f,M,k,Q,null),i.renderBufferDirect(M,null,k,Q,y,null),y.onAfterShadow(i,y,f,M,k,Q,null)}}const D=y.children;for(let k=0,V=D.length;k<V;k++)E(D[k],f,M,L,R,U)}function w(y){y.target.removeEventListener("dispose",w);for(const M in c){const L=c[M],R=y.target.uuid;R in L&&(L[R].dispose(),delete L[R])}}}function Og(i,e){function t(){let C=!1;const X=new lt;let te=null;const ie=new lt(0,0,0,0);return{setMask:function(ue){te!==ue&&!C&&(i.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){C=ue},setClear:function(ue,he,Ce,ne,Oe){Oe===!0&&(ue*=ne,he*=ne,Ce*=ne),X.set(ue,he,Ce,ne),ie.equals(X)===!1&&(i.clearColor(ue,he,Ce,ne),ie.copy(X))},reset:function(){C=!1,te=null,ie.set(-1,0,0,0)}}}function n(){let C=!1,X=!1,te=null,ie=null,ue=null;return{setReversed:function(he){if(X!==he){const Ce=e.get("EXT_clip_control");he?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),X=he;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return X},setTest:function(he){he?ge(i.DEPTH_TEST):Ne(i.DEPTH_TEST)},setMask:function(he){te!==he&&!C&&(i.depthMask(he),te=he)},setFunc:function(he){if(X&&(he=cd[he]),ie!==he){switch(he){case Pa:i.depthFunc(i.NEVER);break;case Da:i.depthFunc(i.ALWAYS);break;case Ia:i.depthFunc(i.LESS);break;case Ts:i.depthFunc(i.LEQUAL);break;case Ua:i.depthFunc(i.EQUAL);break;case Na:i.depthFunc(i.GEQUAL);break;case Fa:i.depthFunc(i.GREATER);break;case Oa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ie=he}},setLocked:function(he){C=he},setClear:function(he){ue!==he&&(ue=he,X&&(he=1-he),i.clearDepth(he))},reset:function(){C=!1,te=null,ie=null,ue=null,X=!1}}}function s(){let C=!1,X=null,te=null,ie=null,ue=null,he=null,Ce=null,ne=null,Oe=null;return{setTest:function(Ee){C||(Ee?ge(i.STENCIL_TEST):Ne(i.STENCIL_TEST))},setMask:function(Ee){X!==Ee&&!C&&(i.stencilMask(Ee),X=Ee)},setFunc:function(Ee,de,Be){(te!==Ee||ie!==de||ue!==Be)&&(i.stencilFunc(Ee,de,Be),te=Ee,ie=de,ue=Be)},setOp:function(Ee,de,Be){(he!==Ee||Ce!==de||ne!==Be)&&(i.stencilOp(Ee,de,Be),he=Ee,Ce=de,ne=Be)},setLocked:function(Ee){C=Ee},setClear:function(Ee){Oe!==Ee&&(i.clearStencil(Ee),Oe=Ee)},reset:function(){C=!1,X=null,te=null,ie=null,ue=null,he=null,Ce=null,ne=null,Oe=null}}}const r=new t,a=new n,o=new s;let l={};const c=new WeakMap;let u={},d={},h={},m=new WeakMap,_=[],b=null,g=!1,p=null,S=null,A=null,E=null,w=null,y=null,f=null,M=new ke(0,0,0),L=0,R=!1,U=null,N=null,D=null,k=null,V=null;const Q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,K=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),H=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),H=K>=2);let j=null,fe={};const xe=i.getParameter(i.SCISSOR_BOX),Pe=i.getParameter(i.VIEWPORT),$=new lt().fromArray(xe),me=new lt().fromArray(Pe);function Me(C,X,te,ie){const ue=new Uint8Array(4),he=i.createTexture();i.bindTexture(C,he),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ce=0;Ce<te;Ce++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(X,0,i.RGBA,1,1,ie,0,i.RGBA,i.UNSIGNED_BYTE,ue):i.texImage2D(X+Ce,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ue);return he}const Ae={};Ae[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),a.setFunc(Ts),ut(!1),vn(vl),ge(i.CULL_FACE),mt(es);function ge(C){u[C]!==!0&&(i.enable(C),u[C]=!0)}function Ne(C){u[C]!==!1&&(i.disable(C),u[C]=!1)}function St(C,X){return C===i.FRAMEBUFFER?h[i.DRAW_FRAMEBUFFER]===X&&h[i.READ_FRAMEBUFFER]===X?!1:(i.bindFramebuffer(i.FRAMEBUFFER,X),h[i.DRAW_FRAMEBUFFER]=X,h[i.READ_FRAMEBUFFER]=X,!0):h[C]===X?!1:(i.bindFramebuffer(C,X),h[C]=X,!0)}function we(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),h[C]||null}function je(C,X){let te=_,ie=!1;if(C){te=m.get(X),te===void 0&&(te=[],m.set(X,te));const ue=C.textures;if(te.length!==ue.length||te[0]!==i.COLOR_ATTACHMENT0){for(let he=0,Ce=ue.length;he<Ce;he++)te[he]=i.COLOR_ATTACHMENT0+he;te.length=ue.length,ie=!0}}else te[0]!==i.BACK&&(te[0]=i.BACK,ie=!0);ie&&i.drawBuffers(te)}function ct(C){return b!==C?(i.useProgram(C),b=C,!0):!1}const Ve={[ji]:i.FUNC_ADD,[Ph]:i.FUNC_SUBTRACT,[Dh]:i.FUNC_REVERSE_SUBTRACT};Ve[Ih]=i.MIN,Ve[Uh]=i.MAX;const Dt={[Nh]:i.ZERO,[Fh]:i.ONE,[Oh]:i.SRC_COLOR,[Vc]:i.SRC_ALPHA,[Gh]:i.SRC_ALPHA_SATURATE,[kh]:i.DST_COLOR,[Hh]:i.DST_ALPHA,[Bh]:i.ONE_MINUS_SRC_COLOR,[Gc]:i.ONE_MINUS_SRC_ALPHA,[Vh]:i.ONE_MINUS_DST_COLOR,[zh]:i.ONE_MINUS_DST_ALPHA,[Wh]:i.CONSTANT_COLOR,[Xh]:i.ONE_MINUS_CONSTANT_COLOR,[Zh]:i.CONSTANT_ALPHA,[qh]:i.ONE_MINUS_CONSTANT_ALPHA};function mt(C,X,te,ie,ue,he,Ce,ne,Oe,Ee){if(C===es){g===!0&&(Ne(i.BLEND),g=!1);return}if(g===!1&&(ge(i.BLEND),g=!0),C!==Lh){if(C!==p||Ee!==R){if((S!==ji||w!==ji)&&(i.blendEquation(i.FUNC_ADD),S=ji,w=ji),Ee)switch(C){case Ci:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Es:i.blendFunc(i.ONE,i.ONE);break;case Ml:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Sl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Qe("WebGLState: Invalid blending: ",C);break}else switch(C){case Ci:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Es:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ml:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sl:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",C);break}A=null,E=null,y=null,f=null,M.set(0,0,0),L=0,p=C,R=Ee}return}ue=ue||X,he=he||te,Ce=Ce||ie,(X!==S||ue!==w)&&(i.blendEquationSeparate(Ve[X],Ve[ue]),S=X,w=ue),(te!==A||ie!==E||he!==y||Ce!==f)&&(i.blendFuncSeparate(Dt[te],Dt[ie],Dt[he],Dt[Ce]),A=te,E=ie,y=he,f=Ce),(ne.equals(M)===!1||Oe!==L)&&(i.blendColor(ne.r,ne.g,ne.b,Oe),M.copy(ne),L=Oe),p=C,R=!1}function rn(C,X){C.side===Kn?Ne(i.CULL_FACE):ge(i.CULL_FACE);let te=C.side===Xt;X&&(te=!te),ut(te),C.blending===Ci&&C.transparent===!1?mt(es):mt(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);const ie=C.stencilWrite;o.setTest(ie),ie&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),Kt(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):Ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function ut(C){U!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),U=C)}function vn(C){C!==wh?(ge(i.CULL_FACE),C!==N&&(C===vl?i.cullFace(i.BACK):C===Rh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ne(i.CULL_FACE),N=C}function It(C){C!==D&&(H&&i.lineWidth(C),D=C)}function Kt(C,X,te){C?(ge(i.POLYGON_OFFSET_FILL),(k!==X||V!==te)&&(k=X,V=te,a.getReversed()&&(X=-X,te=-te),i.polygonOffset(X,te))):Ne(i.POLYGON_OFFSET_FILL)}function an(C){C?ge(i.SCISSOR_TEST):Ne(i.SCISSOR_TEST)}function on(C){C===void 0&&(C=i.TEXTURE0+Q-1),j!==C&&(i.activeTexture(C),j=C)}function I(C,X,te){te===void 0&&(j===null?te=i.TEXTURE0+Q-1:te=j);let ie=fe[te];ie===void 0&&(ie={type:void 0,texture:void 0},fe[te]=ie),(ie.type!==C||ie.texture!==X)&&(j!==te&&(i.activeTexture(te),j=te),i.bindTexture(C,X||Ae[C]),ie.type=C,ie.texture=X)}function ln(){const C=fe[j];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function ht(){try{i.compressedTexImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function dt(){try{i.compressedTexImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function ae(){try{i.texSubImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function wt(){try{i.texSubImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function Re(){try{i.compressedTexSubImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function De(){try{i.compressedTexSubImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function T(){try{i.texStorage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function x(){try{i.texStorage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function O(){try{i.texImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function ee(){try{i.texImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function Y(C){return d[C]!==void 0?d[C]:i.getParameter(C)}function se(C,X){d[C]!==X&&(i.pixelStorei(C,X),d[C]=X)}function oe(C){$.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),$.copy(C))}function Z(C){me.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),me.copy(C))}function q(C,X){let te=c.get(X);te===void 0&&(te=new WeakMap,c.set(X,te));let ie=te.get(C);ie===void 0&&(ie=i.getUniformBlockIndex(X,C.name),i.uniformBlockBinding(X,ie,ie),te.set(C,ie))}function re(C,X,te){const ue=c.get(X).get(C);l[ue]!==te&&(i.bindBufferBase(i.UNIFORM_BUFFER,ue,te),l[ue]=te)}function ve(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},d={},j=null,fe={},h={},l={},m=new WeakMap,_=[],b=null,g=!1,p=null,S=null,A=null,E=null,w=null,y=null,f=null,M=new ke(0,0,0),L=0,R=!1,U=null,N=null,D=null,k=null,V=null,$.set(0,0,i.canvas.width,i.canvas.height),me.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:Ne,bindFramebuffer:St,getBoundFramebuffer:we,drawBuffers:je,useProgram:ct,setBlending:mt,setMaterial:rn,setFlipSided:ut,setCullFace:vn,setLineWidth:It,setPolygonOffset:Kt,setScissorTest:an,activeTexture:on,bindTexture:I,unbindTexture:ln,compressedTexImage2D:ht,compressedTexImage3D:dt,texImage2D:O,texImage3D:ee,pixelStorei:se,getParameter:Y,updateUBOMapping:q,uniformBlockBinding:re,texStorage2D:T,texStorage3D:x,texSubImage2D:ae,texSubImage3D:wt,compressedTexSubImage2D:Re,compressedTexSubImage3D:De,scissor:oe,viewport:Z,reset:ve}}function Bg(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Fe,u=new WeakMap,d=new Set;let h;const m=new WeakMap,_=new Set,b=new FinalizationRegistry(T=>_.delete(T));let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(T,x){return g?new OffscreenCanvas(T,x):Lr("canvas")}function S(T,x,O){let ee=1;const Y=De(T);if((Y.width>O||Y.height>O)&&(ee=O/Math.max(Y.width,Y.height)),ee<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const se=Math.floor(ee*Y.width),oe=Math.floor(ee*Y.height);h===void 0&&(h=p(se,oe));const Z=x?p(se,oe):h;return Z.width=se,Z.height=oe,Z.getContext("2d").drawImage(T,0,0,se,oe),Ue("WebGLRenderer: Texture has been resized from ("+Y.width+"x"+Y.height+") to ("+se+"x"+oe+")."),Z}else return"data"in T&&Ue("WebGLRenderer: Image in DataTexture is too big ("+Y.width+"x"+Y.height+")."),T;return T}function A(T){return T.type===tn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:T.generateMipmaps}function E(T){i.generateMipmap(T)}function w(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(T,x,O,ee,Y,se=!1){if(T!==null){if(i[T]!==void 0)return i[T];Ue("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let oe;ee&&(oe=e.get("EXT_texture_norm16"),oe||Ue("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=x;if(x===i.RED&&(O===i.FLOAT&&(Z=i.R32F),O===i.HALF_FLOAT&&(Z=i.R16F),O===i.UNSIGNED_BYTE&&(Z=i.R8),O===i.UNSIGNED_SHORT&&oe&&(Z=oe.R16_EXT),O===i.SHORT&&oe&&(Z=oe.R16_SNORM_EXT)),x===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(Z=i.R8UI),O===i.UNSIGNED_SHORT&&(Z=i.R16UI),O===i.UNSIGNED_INT&&(Z=i.R32UI),O===i.BYTE&&(Z=i.R8I),O===i.SHORT&&(Z=i.R16I),O===i.INT&&(Z=i.R32I)),x===i.RG&&(O===i.FLOAT&&(Z=i.RG32F),O===i.HALF_FLOAT&&(Z=i.RG16F),O===i.UNSIGNED_BYTE&&(Z=i.RG8),O===i.UNSIGNED_SHORT&&oe&&(Z=oe.RG16_EXT),O===i.SHORT&&oe&&(Z=oe.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(Z=i.RG8UI),O===i.UNSIGNED_SHORT&&(Z=i.RG16UI),O===i.UNSIGNED_INT&&(Z=i.RG32UI),O===i.BYTE&&(Z=i.RG8I),O===i.SHORT&&(Z=i.RG16I),O===i.INT&&(Z=i.RG32I)),x===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),O===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),O===i.UNSIGNED_INT&&(Z=i.RGB32UI),O===i.BYTE&&(Z=i.RGB8I),O===i.SHORT&&(Z=i.RGB16I),O===i.INT&&(Z=i.RGB32I)),x===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),O===i.UNSIGNED_INT&&(Z=i.RGBA32UI),O===i.BYTE&&(Z=i.RGBA8I),O===i.SHORT&&(Z=i.RGBA16I),O===i.INT&&(Z=i.RGBA32I)),x===i.RGB&&(O===i.UNSIGNED_SHORT&&oe&&(Z=oe.RGB16_EXT),O===i.SHORT&&oe&&(Z=oe.RGB16_SNORM_EXT),O===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),O===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),x===i.RGBA){const q=se?Cr:Ze.getTransfer(Y);O===i.FLOAT&&(Z=i.RGBA32F),O===i.HALF_FLOAT&&(Z=i.RGBA16F),O===i.UNSIGNED_BYTE&&(Z=q===et?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT&&oe&&(Z=oe.RGBA16_EXT),O===i.SHORT&&oe&&(Z=oe.RGBA16_SNORM_EXT),O===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function f(T,x){let O;return T?x===null||x===Vn||x===is?O=i.DEPTH24_STENCIL8:x===tn?O=i.DEPTH32F_STENCIL8:x===ws&&(O=i.DEPTH24_STENCIL8,Ue("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Vn||x===is?O=i.DEPTH_COMPONENT24:x===tn?O=i.DEPTH_COMPONENT32F:x===ws&&(O=i.DEPTH_COMPONENT16),O}function M(T,x){return A(T)===!0||T.isFramebufferTexture&&T.minFilter!==_t&&T.minFilter!==Wt?Math.log2(Math.max(x.width,x.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?x.mipmaps.length:1}function L(T){const x=new WeakRef(T);n.get(T).__ref=x,_.add(x),b.register(T,x,x)}function R(T){const x=n.get(T).__ref;x!==void 0&&(_.delete(x),b.unregister(x))}function U(T){D(T.target)}function N(T){k(T.target)}function D(T){T.removeEventListener("dispose",U),R(T),Q(T),T.isVideoTexture&&u.delete(T),T.isHTMLTexture&&d.delete(T)}function k(T){T.removeEventListener("dispose",N),R(T),K(T)}function V(){for(const T of _){const x=T.deref();x!==void 0&&(x.isRenderTarget===!0?k(x):D(x))}_.clear(),d.clear()}function Q(T){const x=n.get(T);if(x.__webglInit===void 0)return;const O=T.source,ee=m.get(O);if(ee){const Y=ee[x.__cacheKey];Y.usedTimes--,Y.usedTimes===0&&H(T),Object.keys(ee).length===0&&m.delete(O)}n.remove(T)}function H(T){const x=n.get(T);i.deleteTexture(x.__webglTexture);const O=T.source,ee=m.get(O);delete ee[x.__cacheKey],a.memory.textures--}function K(T){const x=n.get(T);x.__depthDisposeCallback&&x.__depthDisposeCallback();const O=T.depthTexture;if(O&&O.renderTarget===T&&D(O),T.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(x.__webglFramebuffer[Y]))for(let se=0;se<x.__webglFramebuffer[Y].length;se++)i.deleteFramebuffer(x.__webglFramebuffer[Y][se]);else i.deleteFramebuffer(x.__webglFramebuffer[Y]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[Y])}else{if(Array.isArray(x.__webglFramebuffer))for(let Y=0;Y<x.__webglFramebuffer.length;Y++)i.deleteFramebuffer(x.__webglFramebuffer[Y]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let Y=0;Y<x.__webglColorRenderbuffer.length;Y++)x.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[Y]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const ee=T.textures;for(let Y=0,se=ee.length;Y<se;Y++){const oe=n.get(ee[Y]);oe.__webglTexture&&(i.deleteTexture(oe.__webglTexture),a.memory.textures--),n.remove(ee[Y])}n.remove(T)}let W=0;function j(){W=0}function fe(){return W}function xe(T){W=T}function Pe(){const T=W;return T>=s.maxTextures&&Ue("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,T}function $(T){const x=[];return x.push(T.wrapS),x.push(T.wrapT),x.push(T.wrapR||0),x.push(T.magFilter),x.push(T.minFilter),x.push(T.anisotropy),x.push(T.internalFormat),x.push(T.format),x.push(T.type),x.push(T.generateMipmaps),x.push(T.mipmapsAutoUpdate),x.push(T.premultiplyAlpha),x.push(T.flipY),x.push(T.unpackAlignment),x.push(T.colorSpace),x.join()}function me(T,x){const O=n.get(T);if(T.isVideoTexture&&wt(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&O.__version!==T.version){const ee=T.image;if(ee===null)Ue("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Ue("WebGLRenderer: Texture marked for update but image is incomplete");else{mt(O,T,x);return}}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+x)}function Me(T,x){const O=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){mt(O,T,x);return}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+x)}function Ae(T,x){const O=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){mt(O,T,x);return}t.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+x)}function ge(T,x){const O=n.get(T);if(T.version>0&&O.__version!==T.version){rn(O,T,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+x)}const Ne={[As]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[Ba]:i.MIRRORED_REPEAT},St={[_t]:i.NEAREST,[ea]:i.NEAREST_MIPMAP_NEAREST,[bl]:i.NEAREST_MIPMAP_LINEAR,[Wt]:i.LINEAR,[Qh]:i.LINEAR_MIPMAP_NEAREST,[ns]:i.LINEAR_MIPMAP_LINEAR},we={[ed]:i.NEVER,[au]:i.ALWAYS,[td]:i.LESS,[su]:i.LEQUAL,[nd]:i.EQUAL,[ru]:i.GEQUAL,[id]:i.GREATER,[sd]:i.NOTEQUAL};function je(T,x){let O=x.magFilter,ee=x.minFilter;if(x.type===tn&&x.format!==si&&x.format!==Jn&&e.has("OES_texture_float_linear")===!1&&((O!==_t||ee!==_t&&ee!==ea)&&ei("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),O=_t,ee=ee!==_t&&ee!==Wt&&x.mipmaps.length>0?ea:_t),i.texParameteri(T,i.TEXTURE_WRAP_S,Ne[x.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,Ne[x.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,Ne[x.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,St[O]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,St[ee]),x.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,we[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===_t||x.minFilter!==bl&&x.minFilter!==ns||x.type===tn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const Y=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function ct(T,x){let O=!1;T.__webglInit===void 0&&(T.__webglInit=!0,x.addEventListener("dispose",U),L(x));const ee=x.source;let Y=m.get(ee);Y===void 0&&(Y={},m.set(ee,Y));const se=$(x);if(se!==T.__cacheKey){Y[se]===void 0&&(Y[se]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Y[se].usedTimes++;const oe=Y[T.__cacheKey];oe!==void 0&&(Y[T.__cacheKey].usedTimes--,oe.usedTimes===0&&H(x)),T.__cacheKey=se,T.__webglTexture=Y[se].texture}return O}function Ve(T,x,O){return Math.floor(Math.floor(T/O)/x)}function Dt(T,x,O,ee){const se=T.updateRanges;if(se.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,O,ee,x.data);else{se.sort((ve,C)=>ve.start-C.start);let oe=0;for(let ve=1;ve<se.length;ve++){const C=se[oe],X=se[ve],te=C.start+C.count,ie=Ve(X.start,x.width,4),ue=Ve(C.start,x.width,4);X.start<=te+1&&ie===ue&&Ve(X.start+X.count-1,x.width,4)===ie?C.count=Math.max(C.count,X.start+X.count-C.start):(++oe,se[oe]=X)}se.length=oe+1;const Z=t.getParameter(i.UNPACK_ROW_LENGTH),q=t.getParameter(i.UNPACK_SKIP_PIXELS),re=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let ve=0,C=se.length;ve<C;ve++){const X=se[ve],te=Math.floor(X.start/4),ie=Math.ceil(X.count/4),ue=te%x.width,he=Math.floor(te/x.width),Ce=ie,ne=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(i.UNPACK_SKIP_ROWS,he),t.texSubImage2D(i.TEXTURE_2D,0,ue,he,Ce,ne,O,ee,x.data)}T.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Z),t.pixelStorei(i.UNPACK_SKIP_PIXELS,q),t.pixelStorei(i.UNPACK_SKIP_ROWS,re)}}function mt(T,x,O){let ee=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ee=i.TEXTURE_3D);const Y=ct(T,x),se=x.source;t.bindTexture(ee,T.__webglTexture,i.TEXTURE0+O);const oe=n.get(se);if(se.version!==oe.__version||Y===!0){if(t.activeTexture(i.TEXTURE0+O),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){const ne=Ze.getPrimaries(Ze.workingColorSpace),Oe=x.colorSpace===di?null:Ze.getPrimaries(x.colorSpace),Ee=x.colorSpace===di||ne===Oe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee)}t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let q=S(x.image,!1,s.maxTextureSize);q=Re(x,q);const re=r.convert(x.format,x.colorSpace),ve=r.convert(x.type);let C=y(x.internalFormat,re,ve,x.normalized,x.colorSpace,x.isVideoTexture);je(ee,x);let X;const te=x.mipmaps,ie=x.isVideoTexture!==!0,ue=oe.__version===void 0||Y===!0,he=se.dataReady,Ce=M(x,q);if(x.isDepthTexture)C=f(x.format===Jn,x.type),ue&&(ie?t.texStorage2D(i.TEXTURE_2D,1,C,q.width,q.height):t.texImage2D(i.TEXTURE_2D,0,C,q.width,q.height,0,re,ve,null));else if(x.isDataTexture)if(te.length>0){ie&&ue&&t.texStorage2D(i.TEXTURE_2D,Ce,C,te[0].width,te[0].height);for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],ie?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,X.width,X.height,re,ve,X.data):t.texImage2D(i.TEXTURE_2D,ne,C,X.width,X.height,0,re,ve,X.data);x.generateMipmaps=!1}else ie?(ue&&t.texStorage2D(i.TEXTURE_2D,Ce,C,q.width,q.height),he&&Dt(x,q,re,ve)):t.texImage2D(i.TEXTURE_2D,0,C,q.width,q.height,0,re,ve,q.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ie&&ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,C,te[0].width,te[0].height,q.depth);for(let ne=0,Oe=te.length;ne<Oe;ne++)if(X=te[ne],x.format!==Hn)if(re!==null)if(ie){if(he)if(x.layerUpdates.size>0){const Ee=jl(X.width,X.height,x.format,x.type);for(const de of x.layerUpdates){const Be=X.data.subarray(de*Ee/X.data.BYTES_PER_ELEMENT,(de+1)*Ee/X.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,de,X.width,X.height,1,re,Be)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,q.depth,re,X.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,C,X.width,X.height,q.depth,0,X.data,0,0);else Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?he&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,q.depth,re,ve,X.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,C,X.width,X.height,q.depth,0,re,ve,X.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ie&&ue&&t.texStorage2D(i.TEXTURE_2D,Ce,C,te[0].width,te[0].height);for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],x.format!==Hn?re!==null?ie?he&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,X.width,X.height,re,X.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,C,X.width,X.height,0,X.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,X.width,X.height,re,ve,X.data):t.texImage2D(i.TEXTURE_2D,ne,C,X.width,X.height,0,re,ve,X.data)}else if(x.isDataArrayTexture)if(ie){if(ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,C,q.width,q.height,q.depth),he)if(x.layerUpdates.size>0){const ne=jl(q.width,q.height,x.format,x.type);for(const Oe of x.layerUpdates){const Ee=q.data.subarray(Oe*ne/q.data.BYTES_PER_ELEMENT,(Oe+1)*ne/q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Oe,q.width,q.height,1,re,ve,Ee)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,re,ve,q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,C,q.width,q.height,q.depth,0,re,ve,q.data);else if(x.isData3DTexture)ie?(ue&&t.texStorage3D(i.TEXTURE_3D,Ce,C,q.width,q.height,q.depth),he&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,re,ve,q.data)):t.texImage3D(i.TEXTURE_3D,0,C,q.width,q.height,q.depth,0,re,ve,q.data);else if(x.isFramebufferTexture){if(ue)if(ie)t.texStorage2D(i.TEXTURE_2D,Ce,C,q.width,q.height);else{let ne=q.width,Oe=q.height;for(let Ee=0;Ee<Ce;Ee++)t.texImage2D(i.TEXTURE_2D,Ee,C,ne,Oe,0,re,ve,null),ne>>=1,Oe>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const ne=i.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),q.hasAttribute("drawable")||q.setAttribute("drawable",""),q.parentNode!==ne){ne.appendChild(q),d.add(x),ne.onpaint=Be=>{const bt=Be.changedElements;for(const Mn of d)bt.includes(Mn.image)&&(Mn.needsUpdate=!0)},ne.requestPaint();return}let Oe;try{Oe=ne.getElementImageDefaultSize(q)}catch(Be){if(Be.name!=="InvalidStateError")throw Be;ne.requestPaint();return}const Ee=Math.ceil(Oe.width),de=Math.ceil(Oe.height);if(Ee===0||de===0)return;(ue||T.__width!==Ee||T.__height!==de)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ee,de,0,i.RGBA,i.UNSIGNED_BYTE,null),T.__width=Ee,T.__height=de),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,q,{width:Ee,height:de}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&ue){const ne=De(te[0]);t.texStorage2D(i.TEXTURE_2D,Ce,C,ne.width,ne.height)}for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],ie?he&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,re,ve,X):t.texImage2D(i.TEXTURE_2D,ne,C,re,ve,X);x.generateMipmaps=!1}else if(ie){if(ue){const ne=De(q);t.texStorage2D(i.TEXTURE_2D,Ce,C,ne.width,ne.height)}he&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,re,ve,q)}else t.texImage2D(i.TEXTURE_2D,0,C,re,ve,q);A(x)&&x.mipmapsAutoUpdate===!0&&E(ee),oe.__version=se.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function rn(T,x,O){if(x.image.length!==6)return;const ee=ct(T,x),Y=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+O);const se=n.get(Y);if(Y.version!==se.__version||ee===!0){t.activeTexture(i.TEXTURE0+O);const oe=Ze.getPrimaries(Ze.workingColorSpace),Z=x.colorSpace===di?null:Ze.getPrimaries(x.colorSpace),q=x.colorSpace===di||oe===Z?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);const re=x.isCompressedTexture||x.image[0].isCompressedTexture,ve=x.image[0]&&x.image[0].isDataTexture,C=[];for(let de=0;de<6;de++)!re&&!ve?C[de]=S(x.image[de],!0,s.maxCubemapSize):C[de]=ve?x.image[de].image:x.image[de],C[de]=Re(x,C[de]);const X=C[0],te=r.convert(x.format,x.colorSpace),ie=r.convert(x.type);let ue=y(x.internalFormat,te,ie,x.normalized,x.colorSpace);const he=x.isVideoTexture!==!0,Ce=se.__version===void 0||ee===!0,ne=Y.dataReady;let Oe=M(x,X);je(i.TEXTURE_CUBE_MAP,x);let Ee;if(x.isDepthTexture){if(ue=f(x.format===Jn,x.type),Ce)if(he)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ue,X.width,X.height);else for(let de=0;de<6;de++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,X.width,X.height,0,te,ie,null)}else if(re){he&&Ce&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Oe,ue,X.width,X.height);for(let de=0;de<6;de++){Ee=C[de].mipmaps;for(let Be=0;Be<Ee.length;Be++){const bt=Ee[Be];x.format!==Hn?te!==null?he?ne&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be,0,0,bt.width,bt.height,te,bt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be,ue,bt.width,bt.height,0,bt.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):he?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be,0,0,bt.width,bt.height,te,ie,bt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be,ue,bt.width,bt.height,0,te,ie,bt.data)}}}else{if(Ee=x.mipmaps,he&&Ce){Ee.length>0&&Oe++;const de=De(C[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Oe,ue,de.width,de.height)}for(let de=0;de<6;de++)if(ve){he?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,C[de].width,C[de].height,te,ie,C[de].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,C[de].width,C[de].height,0,te,ie,C[de].data);for(let Be=0;Be<Ee.length;Be++){const Mn=Ee[Be].image[de].image;he?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be+1,0,0,Mn.width,Mn.height,te,ie,Mn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be+1,ue,Mn.width,Mn.height,0,te,ie,Mn.data)}}else{he?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,te,ie,C[de]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,te,ie,C[de]);for(let Be=0;Be<Ee.length;Be++){const bt=Ee[Be];he?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be+1,0,0,te,ie,bt.image[de]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,Be+1,ue,te,ie,bt.image[de])}}}A(x)&&x.mipmapsAutoUpdate===!0&&E(i.TEXTURE_CUBE_MAP),se.__version=Y.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function ut(T,x,O,ee,Y,se){const oe=r.convert(O.format,O.colorSpace),Z=r.convert(O.type),q=y(O.internalFormat,oe,Z,O.normalized,O.colorSpace),re=n.get(x),ve=n.get(O);if(ve.__renderTarget=x,!re.__hasExternalTextures){const C=Math.max(1,x.width>>se),X=Math.max(1,x.height>>se);Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?t.texImage3D(Y,se,q,C,X,x.depth,0,oe,Z,null):t.texImage2D(Y,se,q,C,X,0,oe,Z,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),ae(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,Y,ve.__webglTexture,0,dt(x)):(Y===i.TEXTURE_2D||Y>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Y<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,Y,ve.__webglTexture,se),t.bindFramebuffer(i.FRAMEBUFFER,null)}function vn(T,x,O){if(i.bindRenderbuffer(i.RENDERBUFFER,T),x.depthBuffer){const ee=x.depthTexture,Y=ee&&ee.isDepthTexture?ee.type:null,se=f(x.stencilBuffer,Y),oe=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ae(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(x),se,x.width,x.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(x),se,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,se,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,T)}else{const ee=x.textures;for(let Y=0;Y<ee.length;Y++){const se=ee[Y],oe=r.convert(se.format,se.colorSpace),Z=r.convert(se.type),q=y(se.internalFormat,oe,Z,se.normalized,se.colorSpace);ae(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(x),q,x.width,x.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(x),q,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,q,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function It(T,x,O){const ee=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Y=n.get(x.depthTexture);Y.__renderTarget=x;const se=ee?x.depthTexture.image[0]:x.depthTexture.image;(!Y.__webglTexture||se.width!==x.width||se.height!==x.height)&&(se.width=x.width,se.height=x.height,x.depthTexture.needsUpdate=!0),ee?ge(x.depthTexture,0):me(x.depthTexture,0);const oe=Y.__webglTexture,Z=dt(x),q=ee?i.TEXTURE_CUBE_MAP_POSITIVE_X+O:i.TEXTURE_2D,re=x.depthTexture.format===Jn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===si)ae(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,q,oe,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,re,q,oe,0);else if(x.depthTexture.format===Jn)ae(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,q,oe,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,re,q,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Kt(T){const x=n.get(T),O=T.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==T.depthTexture){const ee=T.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ee){const Y=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ee.removeEventListener("dispose",Y)};ee.addEventListener("dispose",Y),x.__depthDisposeCallback=Y}x.__boundDepthTexture=ee}if(T.depthTexture&&!x.__autoAllocateDepthBuffer)if(O)for(let ee=0;ee<6;ee++)It(x.__webglFramebuffer[ee],T,ee);else T.texture.mipmaps.length>0?It(x.__webglFramebuffer[0],T,0):It(x.__webglFramebuffer,T,0);else if(O){x.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[ee]),x.__webglDepthbuffer[ee]===void 0)x.__webglDepthbuffer[ee]=i.createRenderbuffer(),vn(x.__webglDepthbuffer[ee],T,!1);else{const Y=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,se)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),vn(x.__webglDepthbuffer,T,!1);else{const Y=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,se)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function an(T,x,O){const ee=n.get(T);x!==void 0&&ut(ee.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&Kt(T)}function on(T){const x=T.texture,O=n.get(T),ee=n.get(x);T.addEventListener("dispose",N),L(T);const Y=T.textures,se=T.isWebGLCubeRenderTarget===!0,oe=Y.length>1;if(oe||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=x.version,a.memory.textures++),se){O.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0){O.__webglFramebuffer[Z]=[];for(let q=0;q<x.mipmaps.length;q++)O.__webglFramebuffer[Z][q]=i.createFramebuffer()}else O.__webglFramebuffer[Z]=i.createFramebuffer()}else{if(x.mipmaps.length>0){O.__webglFramebuffer=[];for(let Z=0;Z<x.mipmaps.length;Z++)O.__webglFramebuffer[Z]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(oe)for(let Z=0,q=Y.length;Z<q;Z++){const re=n.get(Y[Z]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&ae(T)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let Z=0;Z<Y.length;Z++){const q=Y[Z];O.__webglColorRenderbuffer[Z]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[Z]);const re=r.convert(q.format,q.colorSpace),ve=r.convert(q.type),C=y(q.internalFormat,re,ve,q.normalized,q.colorSpace,T.isXRRenderTarget===!0),X=dt(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,X,C,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,O.__webglColorRenderbuffer[Z])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),vn(O.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(se){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),je(i.TEXTURE_CUBE_MAP,x);for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)ut(O.__webglFramebuffer[Z][q],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,q);else ut(O.__webglFramebuffer[Z],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);A(x)?E(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(oe){for(let Z=0,q=Y.length;Z<q;Z++){const re=Y[Z],ve=n.get(re);let C=i.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(C=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(C,ve.__webglTexture),je(C,re),ut(O.__webglFramebuffer,T,re,i.COLOR_ATTACHMENT0+Z,C,0),A(re)&&E(C)}t.unbindTexture()}else{let Z=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Z=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,ee.__webglTexture),je(Z,x),x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)ut(O.__webglFramebuffer[q],T,x,i.COLOR_ATTACHMENT0,Z,q);else ut(O.__webglFramebuffer,T,x,i.COLOR_ATTACHMENT0,Z,0);A(x)?E(Z):x.mipmaps.length>0&&i.texParameteri(Z,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&Kt(T)}function I(T){const x=T.textures;for(let O=0,ee=x.length;O<ee;O++){const Y=x[O];if(A(Y)&&Y.mipmapsAutoUpdate===!0){const se=w(T),oe=n.get(Y).__webglTexture;t.bindTexture(se,oe),E(se),t.unbindTexture()}}}const ln=[];function ht(T){if(T.samples>0){if(ae(T)===!1){const x=T.textures,O=T.width,ee=T.height;let Y=i.COLOR_BUFFER_BIT;const se=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=n.get(T),Z=x.length>1;if(Z)for(let re=0;re<x.length;re++)t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let re=0;re<x.length;re++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Y|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Y|=i.STENCIL_BUFFER_BIT)),Z){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const ve=n.get(x[re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ve,0)}i.blitFramebuffer(0,0,O,ee,0,0,O,ee,Y,i.NEAREST),l===!0&&(ln.length=0,ln.push(i.COLOR_ATTACHMENT0+re),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&ln.push(se),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ln))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Z)for(let re=0;re<x.length;re++){t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const ve=n.get(x[re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,ve,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&l){const x=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function dt(T){return Math.min(s.maxSamples,T.samples)}function ae(T){const x=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function wt(T){const x=a.render.frame;u.get(T)!==x&&(u.set(T,x),T.update())}function Re(T,x){const O=T.colorSpace,ee=T.format,Y=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||O!==dn&&O!==di&&(Ze.getTransfer(O)===et?(ee!==Hn||Y!==en)&&Ue("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",O)),x}function De(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=Pe,this.resetTextureUnits=j,this.getTextureUnits=fe,this.setTextureUnits=xe,this.setTexture2D=me,this.setTexture2DArray=Me,this.setTexture3D=Ae,this.setTextureCube=ge,this.rebindTextures=an,this.setupRenderTarget=on,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=Kt,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=ae,this.dispose=V}function Hg(i,e){function t(n,s=di){let r;const a=Ze.getTransfer(s);if(n===en)return i.UNSIGNED_BYTE;if(n===Po)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Do)return i.UNSIGNED_SHORT_5_5_5_1;if(n===eu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===tu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Jc)return i.BYTE;if(n===jc)return i.SHORT;if(n===ws)return i.UNSIGNED_SHORT;if(n===Lo)return i.INT;if(n===Vn)return i.UNSIGNED_INT;if(n===tn)return i.FLOAT;if(n===Gn)return i.HALF_FLOAT;if(n===nu)return i.ALPHA;if(n===iu)return i.RGB;if(n===Hn)return i.RGBA;if(n===si)return i.DEPTH_COMPONENT;if(n===Jn)return i.DEPTH_STENCIL;if(n===Io)return i.RED;if(n===Uo)return i.RED_INTEGER;if(n===Ii)return i.RG;if(n===No)return i.RG_INTEGER;if(n===Fo)return i.RGBA_INTEGER;if(n===Mr||n===Sr||n===br||n===yr)if(a===et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Mr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===yr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Mr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===yr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ha||n===za||n===ka||n===Va)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ha)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===za)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Va)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ga||n===Wa||n===Xa||n===Za||n===qa||n===wr||n===$a)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ga||n===Wa)return a===et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xa)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Za)return r.COMPRESSED_R11_EAC;if(n===qa)return r.COMPRESSED_SIGNED_R11_EAC;if(n===wr)return r.COMPRESSED_RG11_EAC;if(n===$a)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ya||n===Qa||n===Ka||n===Ja||n===ja||n===eo||n===to||n===no||n===io||n===so||n===ro||n===ao||n===oo||n===lo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ya)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Qa)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ka)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ja)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ja)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===eo)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===to)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===no)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===io)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===so)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ro)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ao)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===oo)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===lo)return a===et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===co||n===uo||n===ho)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===co)return a===et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===uo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ho)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===fo||n===po||n===Rr||n===mo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===fo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===po)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Rr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===mo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===is?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const zg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,kg=`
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

}`;class Vg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new _u(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Wn({vertexShader:zg,fragmentShader:kg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new mn(new rs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Gg extends Fi{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,d=null,h=null,m=null,_=null;const b=typeof XRWebGLBinding<"u",g=new Vg,p={},S=t.getContextAttributes();let A=null,E=null;const w=[],y=[],f=new Fe;let M=null,L=null;const R=new An;R.viewport=new lt;const U=new An;U.viewport=new lt;const N=[R,U],D=new Qd;let k=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let me=w[$];return me===void 0&&(me=new da,w[$]=me),me.getTargetRaySpace()},this.getControllerGrip=function($){let me=w[$];return me===void 0&&(me=new da,w[$]=me),me.getGripSpace()},this.getHand=function($){let me=w[$];return me===void 0&&(me=new da,w[$]=me),me.getHandSpace()};function Q($){const me=y.indexOf($.inputSource);if(me===-1)return;const Me=w[me];Me!==void 0&&(Me.update($.inputSource,$.frame,c||a),Me.dispatchEvent({type:$.type,data:$.inputSource}))}function H(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",K);for(let $=0;$<w.length;$++){const me=y[$];me!==null&&(y[$]=null,w[$].disconnect(me))}k=null,V=null,g.reset();for(const $ in p)delete p[$];if(e.setRenderTarget(A),m=null,h=null,d=null,s=null,E=null,Pe.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(f.width,f.height,!1),L!==null){const $=L.camera;$.fov=L.fov,$.zoom=L.zoom,$.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Ue("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&Ue("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return h!==null?h:m},this.getBinding=function(){return d===null&&b&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",H),s.addEventListener("inputsourceschange",K),S.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(f),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Ae=null,ge=null;S.depth&&(ge=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=S.stencil?Jn:si,Ae=S.stencil?is:Vn);const Ne={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Ne),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),E=new zn(h.textureWidth,h.textureHeight,{format:Hn,type:en,depthTexture:new ss(h.textureWidth,h.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{const Me={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Me),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),E=new zn(m.framebufferWidth,m.framebufferHeight,{format:Hn,type:en,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Pe.setContext(s),Pe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function K($){for(let me=0;me<$.removed.length;me++){const Me=$.removed[me],Ae=y.indexOf(Me);Ae>=0&&(y[Ae]=null,w[Ae].disconnect(Me))}for(let me=0;me<$.added.length;me++){const Me=$.added[me];let Ae=y.indexOf(Me);if(Ae===-1){for(let Ne=0;Ne<w.length;Ne++)if(Ne>=y.length){y.push(Me),Ae=Ne;break}else if(y[Ne]===null){y[Ne]=Me,Ae=Ne;break}if(Ae===-1)break}const ge=w[Ae];ge&&ge.connect(Me)}}function W($,me){me===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(me.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let me=$.near,Me=$.far;g.texture!==null&&(g.depthNear>0&&(me=g.depthNear),g.depthFar>0&&(Me=g.depthFar)),D.near=U.near=R.near=me,D.far=U.far=R.far=Me,(k!==D.near||V!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),k=D.near,V=D.far),D.layers.mask=$.layers.mask|6,R.layers.mask=D.layers.mask&-5,U.layers.mask=D.layers.mask&-3;const Ae=$.parent,ge=D.cameras;W(D,Ae);for(let Ne=0;Ne<ge.length;Ne++)W(ge[Ne],Ae);D.projectionMatrix.copy(R.projectionMatrix),D.projectionMatrixInverse.copy(R.projectionMatrixInverse),L===null&&$.isPerspectiveCamera&&(L={camera:$,fov:$.fov,zoom:$.zoom}),j($,D,Ae)};function j($,me,Me){Me===null?$.matrix.copy(me.matrixWorld):($.matrix.copy(Me.matrixWorld),$.matrix.invert(),$.matrix.multiply(me.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(me.projectionMatrix),$.projectionMatrixInverse.copy(me.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=_o*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(h===null&&m===null))return l},this.setFoveation=function($){l=$,h!==null&&(h.fixedFoveation=$),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function($){return p[$]};let fe=null;function xe($,me){if(u=me.getViewerPose(c||a),_=me,u!==null){const Me=u.views;m!==null&&(e.setRenderTargetFramebuffer(E,m.framebuffer),e.setRenderTarget(E));let Ae=!1;Me.length!==D.cameras.length&&(D.cameras.length=0,Ae=!0);for(let we=0;we<Me.length;we++){const je=Me[we];let ct=null;if(m!==null)ct=m.getViewport(je);else{const Dt=d.getViewSubImage(h,je);ct=Dt.viewport,we===0&&(e.setRenderTargetTextures(E,Dt.colorTexture,Dt.depthStencilTexture),e.setRenderTarget(E))}let Ve=N[we];Ve===void 0&&(Ve=new An,Ve.layers.enable(we),Ve.viewport=new lt,N[we]=Ve),Ve.matrix.fromArray(je.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(je.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(ct.x,ct.y,ct.width,ct.height),we===0&&(D.matrix.copy(Ve.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Ae===!0&&D.cameras.push(Ve)}const ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){d=n.getBinding();const we=d.getDepthInformation(Me[0]);we&&we.isValid&&we.texture&&g.init(we,s.renderState)}if(ge&&ge.includes("camera-access")&&b){e.state.unbindTexture(),d=n.getBinding();for(let we=0;we<Me.length;we++){const je=Me[we].camera;if(je){let ct=p[je];ct||(ct=new _u,p[je]=ct);const Ve=d.getCameraImage(je);ct.sourceTexture=Ve}}}}for(let Me=0;Me<w.length;Me++){const Ae=y[Me],ge=w[Me];Ae!==null&&ge!==void 0&&ge.update(Ae,me,c||a)}fe&&fe($,me),me.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:me}),_=null}const Pe=new bu;Pe.setAnimationLoop(xe),this.setAnimationLoop=function($){fe=$},this.dispose=function(){}}}const Wg=new nt,Iu=new Ie;Iu.set(-1,0,0,0,1,0,0,0,1);function Xg(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,xu(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,S,A,E){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),d(g,p)):p.isMeshPhongMaterial?(r(g,p),u(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),h(g,p),p.isMeshPhysicalMaterial&&m(g,p,E)):p.isMeshMatcapMaterial?(r(g,p),_(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),b(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,S,A):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Xt&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Xt&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const S=e.get(p),A=S.envMap,E=S.envMapRotation;A&&(g.envMap.value=A,g.envMapRotation.value.setFromMatrix4(Wg.makeRotationFromEuler(E)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Iu),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,S,A){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*S,g.scale.value=A*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function d(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function h(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function m(g,p,S){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Xt&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function _(g,p){p.matcap&&(g.matcap.value=p.matcap)}function b(g,p){const S=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Zg(i,e,t,n){let s={},r={};function a(S,A){const E=A.program;n.uniformBlockBinding(S,E,s[S.id])}function o(S,A){let E=s[S.id];E===void 0&&(_(S),E=l(S),s[S.id]=E,S.addEventListener("dispose",g));const w=A.program;n.updateUBOMapping(S,w);const y=e.render.frame;r[S.id]!==y&&(c(S),r[S.id]=y)}function l(S){const A=i.createBuffer(),E=S.__size,w=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,E,w),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function c(S){const A=s[S.id],E=S.uniforms,w=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let y=0,f=E.length;y<f;y++){const M=E[y];if(Array.isArray(M))for(let L=0,R=M.length;L<R;L++)u(M[L],y,L,w);else u(M,y,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(S,A,E,w){if(h(S,A,E,w)===!0){const y=S.__offset,f=S.value;if(Array.isArray(f)){let M=0;for(let L=0;L<f.length;L++){const R=f[L],U=b(R,!0);d(R,S.__data,M),M+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else d(f,S.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,y,S.__data)}}function d(S,A,E){typeof S=="number"||typeof S=="boolean"?A[E]=S:S.isMatrix3?(A[E]=S.elements[0],A[E+1]=S.elements[1],A[E+2]=S.elements[2],A[E+3]=0,A[E+4]=S.elements[3],A[E+5]=S.elements[4],A[E+6]=S.elements[5],A[E+7]=0,A[E+8]=S.elements[6],A[E+9]=S.elements[7],A[E+10]=S.elements[8],A[E+11]=0):ArrayBuffer.isView(S)?A.set(S.subarray(0,A.length-E),E):S.toArray(A,E)}function h(S,A,E,w){const y=S.value,f=A+"_"+E;if(Array.isArray(y)){w[f]===void 0&&(w[f]=[]);const M=w[f];let L=!1;for(let R=0;R<y.length;R++)m(y[R],M,R)===!0&&(L=!0);return L}return m(y,w,f)}function m(S,A,E){if(A[E]===void 0)return typeof S=="number"||typeof S=="boolean"?A[E]=S:ArrayBuffer.isView(S)?A[E]=S.slice():A[E]=S.clone(),!0;{const w=A[E];if(typeof S=="number"||typeof S=="boolean"){if(w!==S)return A[E]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(w.equals(S)===!1)return w.copy(S),!0}}return!1}function _(S){const A=S.uniforms;let E=0;const w=16;for(let f=0,M=A.length;f<M;f++){const L=Array.isArray(A[f])?A[f]:[A[f]];for(let R=0,U=L.length;R<U;R++){const N=L[R],D=Array.isArray(N.value)?N.value:[N.value],k=Array.isArray(A[f])||Array.isArray(N.value);let V=E;for(let H=0,K=D.length;H<K;H++){const W=D[H],j=b(W,k),fe=E%w,xe=fe%j.boundary,Pe=fe+xe;E+=xe,Pe!==0&&w-Pe<j.storage&&(E+=w-Pe),H===0&&(V=E),E+=j.storage}const Q=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Q((E-V)/Float32Array.BYTES_PER_ELEMENT),N.__offset=V}}const y=E%w;return y>0&&(E+=w-y),S.__size=E,S.__cache={},this}function b(S,A){const E={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(E.boundary=4,E.storage=4):S.isVector2?(E.boundary=8,E.storage=8):S.isVector3||S.isColor?(E.boundary=16,E.storage=12):S.isVector4?(E.boundary=16,E.storage=16):S.isMatrix3?(E.boundary=16,E.storage=48):S.isMatrix4?(E.boundary=16,E.storage=64):S.isTexture?Ue("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(E.boundary=16,E.storage=S.byteLength):Ue("WebGLRenderer: Unsupported uniform value type.",S),A===!0&&(E.boundary=16,E.storage=Math.ceil(E.storage/16)*16),E}function g(S){const A=S.target;A.removeEventListener("dispose",g),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function p(){for(const S in s)i.deleteBuffer(s[S]);s={},r={}}return{bind:a,update:o,dispose:p}}const qg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Un=null;function $g(){return Un===null&&(Un=new pu(qg,16,16,Ii,Gn),Un.name="DFG_LUT",Un.minFilter=Wt,Un.magFilter=Wt,Un.wrapS=jn,Un.wrapT=jn,Un.generateMipmaps=!1,Un.needsUpdate=!0),Un}class Yg{constructor(e={}){const{canvas:t=od(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:m=en}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;const b=m,g=new Set([Fo,No,Uo]),p=new Set([en,Vn,ws,is,Po,Do]),S=new Uint32Array(4),A=new Int32Array(4),E={textures:[],min:[],max:[],resolution:[],intensity:[]};let w=null,y=null;const f=[],M=[];let L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const R=this;let U=!1,N=null,D=null,k=null,V=null;this._outputColorSpace=hn;let Q=0,H=0,K=null,W=-1,j=null;const fe=new lt,xe=new lt;let Pe=null;const $=new ke(0);let me=0,Me=t.width,Ae=t.height,ge=1,Ne=null,St=null;const we=new lt(0,0,Me,Ae),je=new lt(0,0,Me,Ae);let ct=!1;const Ve=new Cs,Dt=new zo;let mt=!1,rn=!1;const ut=new nt,vn=new F,It=new lt,Kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let an=!1;function on(){return K===null?ge:1}let I=n;function ln(v,P){return t.getContext(v,P)}let ht,dt,ae,wt,Re,De,T,x,O,ee,Y,se,oe,Z,q,re,ve,C,X,te,ie,ue,he;try{const v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ro}`),t.addEventListener("webglcontextlost",Oe,!1),t.addEventListener("webglcontextrestored",Ee,!1),t.addEventListener("webglcontextcreationerror",de,!1),I===null){const P="webgl2";if(I=ln(P,v),I===null)throw ln(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ce()}catch(v){throw t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",Ee,!1),t.removeEventListener("webglcontextcreationerror",de,!1),Qe("WebGLRenderer: "+v.message),v}function Ce(){ht=new J0(I),ht.init(),ie=new Hg(I,ht),dt=new k0(I,ht,e,ie),ae=new Og(I,ht),dt.reversedDepthBuffer&&h&&ae.buffers.depth.setReversed(!0),D=I.createFramebuffer(),k=I.createFramebuffer(),V=I.createFramebuffer(),wt=new tm(I),Re=new yg,De=new Bg(I,ht,ae,Re,dt,ie,wt),T=new K0(R),x=new Jd(I),ue=new H0(I,x),O=new j0(I,x,wt,ue),ee=new im(I,O,x,ue,wt),C=new nm(I,dt,De),q=new V0(Re),Y=new bg(R,T,ht,dt,ue,q),se=new Xg(R,Re),oe=new Tg,Z=new Pg(ht),ve=new B0(R,T,ae,ee,_,l),re=new Fg(R,ee,dt),he=new Zg(I,wt,dt,ae),X=new z0(I,ht,wt),te=new em(I,ht,wt),wt.programs=Y.programs,R.capabilities=dt,R.extensions=ht,R.properties=Re,R.renderLists=oe,R.shadowMap=re,R.state=ae,R.info=wt}b!==en&&(L=new rm(b,t.width,t.height,o,s,r));const ne=new Gg(R,I);this.xr=ne,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const v=ht.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){const v=ht.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(v){v===void 0||v===ge||(ge=v,this.setSize(Me,Ae,!1))},this.getSize=function(v){return v.set(Me,Ae)},this.setSize=function(v,P,G=!0){if(ne.isPresenting){Ue("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=v,Ae=P,t.width=Math.floor(v*ge),t.height=Math.floor(P*ge),G===!0&&(t.style.width=v+"px",t.style.height=P+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,v,P)},this.getDrawingBufferSize=function(v){return v.set(Me*ge,Ae*ge).floor()},this.setDrawingBufferSize=function(v,P,G){Me=v,Ae=P,ge=G,t.width=Math.floor(v*G),t.height=Math.floor(P*G),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,v,P)},this.setEffects=function(v){if(b===en){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let P=0;P<v.length;P++)if(v[P].isOutputPass===!0){Ue("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(fe)},this.getViewport=function(v){return v.copy(we)},this.setViewport=function(v,P,G,B){v.isVector4?we.set(v.x,v.y,v.z,v.w):we.set(v,P,G,B),ae.viewport(fe.copy(we).multiplyScalar(on()).round())},this.getScissor=function(v){return v.copy(je)},this.setScissor=function(v,P,G,B){v.isVector4?je.set(v.x,v.y,v.z,v.w):je.set(v,P,G,B),ae.scissor(xe.copy(je).multiplyScalar(on()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(v){ae.setScissorTest(ct=v)},this.setOpaqueSort=function(v){Ne=v},this.setTransparentSort=function(v){St=v},this.getClearColor=function(v){return v.copy(ve.getClearColor())},this.setClearColor=function(){ve.setClearColor(...arguments)},this.getClearAlpha=function(){return ve.getClearAlpha()},this.setClearAlpha=function(){ve.setClearAlpha(...arguments)},this.clear=function(v=!0,P=!0,G=!0){let B=0;if(v){let z=!1;if(K!==null){const le=K.texture.format;z=g.has(le)}if(z){const le=K.texture.type,Se=p.has(le),ce=ve.getClearColor(),_e=ve.getClearAlpha(),Te=ce.r,Le=ce.g,Ge=ce.b;Se?(S[0]=Te,S[1]=Le,S[2]=Ge,S[3]=_e,I.clearBufferuiv(I.COLOR,0,S)):(A[0]=Te,A[1]=Le,A[2]=Ge,A[3]=_e,I.clearBufferiv(I.COLOR,0,A))}else B|=I.COLOR_BUFFER_BIT}P&&(B|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(B|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&I.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),N=v},this.dispose=function(){t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",Ee,!1),t.removeEventListener("webglcontextcreationerror",de,!1),L!==null&&L.dispose(),ve.dispose(),oe.dispose(),Z.dispose(),De.dispose(),Re.dispose(),T.dispose(),ee.dispose(),O.dispose(),ue.dispose(),he.dispose(),Y.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",rl),ne.removeEventListener("sessionend",al),xi.stop()};function Oe(v){v.preventDefault(),Tl("WebGLRenderer: Context Lost."),U=!0}function Ee(){Tl("WebGLRenderer: Context Restored."),U=!1;const v=wt.autoReset,P=re.enabled,G=re.autoUpdate,B=re.needsUpdate,z=re.type;Ce(),wt.autoReset=v,re.enabled=P,re.autoUpdate=G,re.needsUpdate=B,re.type=z}function de(v){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function Be(v){const P=v.target;P.removeEventListener("dispose",Be),bt(P)}function bt(v){Mn(v),Re.remove(v)}function Mn(v){const P=Re.get(v).programs;P!==void 0&&(P.forEach(function(G){Y.releaseProgram(G)}),(v.isShaderMaterial||v.isNodeMaterial)&&Y.releaseShaderCache(v))}this.renderBufferDirect=function(v,P,G,B,z,le){P===null&&(P=Kt);const Se=z.isMesh&&z.matrixWorld.determinantAffine()<0,ce=sh(v,P,G,B,z);ae.setMaterial(B,Se);let _e=G.index,Te=1;if(B.wireframe===!0){if(_e=O.getWireframeAttribute(G),_e===void 0)return;Te=2}const Le=G.drawRange,Ge=G.attributes.position;let ye=Le.start*Te,ze=(Le.start+Le.count)*Te;le!==null&&(ye=Math.max(ye,le.start*Te),ze=Math.min(ze,(le.start+le.count)*Te)),_e!==null?(ye=Math.max(ye,0),ze=Math.min(ze,_e.count)):Ge!=null&&(ye=Math.max(ye,0),ze=Math.min(ze,Ge.count));const gt=ze-ye;if(gt<0||gt===1/0)return;ue.setup(z,B,ce,G,_e);let rt,it=X;if(_e!==null&&(rt=x.get(_e),it=te,it.setIndex(rt)),z.isMesh)B.wireframe===!0?(ae.setLineWidth(B.wireframeLinewidth*on()),it.setMode(I.LINES)):it.setMode(I.TRIANGLES);else if(z.isLine){let Ft=B.linewidth;Ft===void 0&&(Ft=1),ae.setLineWidth(Ft*on()),z.isLineSegments?it.setMode(I.LINES):z.isLineLoop?it.setMode(I.LINE_LOOP):it.setMode(I.LINE_STRIP)}else z.isPoints?it.setMode(I.POINTS):z.isSprite&&it.setMode(I.TRIANGLES);if(z.isBatchedMesh)if(ht.get("WEBGL_multi_draw"))it.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{const Ft=z._multiDrawStarts,be=z._multiDrawCounts,kt=z._multiDrawCount,Ye=_e?x.get(_e).bytesPerElement:1,vi=Re.get(B).currentProgram.getUniforms();for(let Ot=0;Ot<kt;Ot++)vi.setValue(I,"_gl_DrawID",Ot),it.render(Ft[Ot]/Ye,be[Ot])}else if(z.isInstancedMesh)it.renderInstances(ye,gt,z.count);else if(G.isInstancedBufferGeometry){const Ft=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,be=Math.min(G.instanceCount,Ft);it.renderInstances(ye,gt,be)}else it.render(ye,gt)};function sl(v,P,G,B){N!==null&&v.isNodeMaterial&&N.setObject(B,v),mt===!0&&q.setState(v,G,!1),v.transparent===!0&&v.side===Kn&&v.forceSinglePass===!1?(v.side=Xt,v.needsUpdate=!0,hs(v,P,B),v.side=Pi,v.needsUpdate=!0,hs(v,P,B),v.side=Kn):hs(v,P,B)}this.compile=function(v,P,G=null){G===null&&(G=v),N!==null&&N.renderStart(v,P,G),y=Z.get(G),y.init(P),M.push(y),G.traverseVisible(function(z){z.isLight&&z.layers.test(P.layers)&&(y.pushLight(z),z.castShadow&&y.pushShadow(z))}),v!==G&&v.traverseVisible(function(z){z.isLight&&z.layers.test(P.layers)&&(y.pushLight(z),z.castShadow&&y.pushShadow(z))}),y.setupLights(),N!==null&&N.updateLights(y.state.lightsArray),rn=this.localClippingEnabled,mt=q.init(this.clippingPlanes,rn),mt===!0&&q.setGlobalState(this.clippingPlanes,P),N!==null&&re.render(y.state.shadowsArray,G,P);const B=new Set;return v.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;const le=z.material;if(le)if(Array.isArray(le))for(let Se=0;Se<le.length;Se++){const ce=le[Se];sl(ce,G,P,z),B.add(ce)}else sl(le,G,P,z),B.add(le)}),y=M.pop(),N!==null&&N.renderEnd(),B},this.compileAsync=function(v,P,G=null){const B=this.compile(v,P,G);return new Promise(z=>{function le(){if(B.forEach(function(Se){const _e=Re.get(Se).currentProgram;(_e===void 0||_e.isReady())&&B.delete(Se)}),B.size===0){z(v);return}setTimeout(le,10)}ht.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let qr=null;function nh(v){qr&&qr(v)}function rl(){xi.stop()}function al(){xi.start()}const xi=new bu;xi.setAnimationLoop(nh),typeof self<"u"&&xi.setContext(self),this.setAnimationLoop=function(v){qr=v,ne.setAnimationLoop(v),v===null?xi.stop():xi.start()},ne.addEventListener("sessionstart",rl),ne.addEventListener("sessionend",al),this.render=function(v,P){if(P!==void 0&&P.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;N!==null&&N.renderStart(v,P);const G=ne.enabled===!0&&ne.isPresenting===!0,B=L!==null&&(K===null||G)&&L.begin(R,K);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(P),P=ne.getCamera()),v.isScene===!0&&v.onBeforeRender(R,v,P,K),y=Z.get(v,M.length),y.init(P),y.state.textureUnits=De.getTextureUnits(),M.push(y),ut.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?Dt.setFromArrayCamera(P):Ve.setFromProjectionMatrix(ut,Rn,P.reversedDepth),rn=this.localClippingEnabled,mt=q.init(this.clippingPlanes,rn),w=oe.get(v,f.length),w.init(),f.push(w),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const Se=R.xr.getDepthSensingMesh();Se!==null&&$r(Se,P,-1/0,R.sortObjects)}$r(v,P,0,R.sortObjects),w.finish(),N!==null&&N.updateLights(y.state.lightsArray),R.sortObjects===!0&&w.sort(Ne,St),an=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,an&&ve.addToRenderList(w,v),this.info.autoReset===!0&&this.info.reset(),mt===!0&&q.beginShadows();const z=y.state.shadowsArray;if(re.render(z,v,P),mt===!0&&q.endShadows(),(B&&L.hasRenderPass())===!1){const Se=w.opaque,ce=w.transmissive;if(y.setupLights(),P.isArrayCamera){const _e=P.cameras;if(ce.length>0)for(let Te=0,Le=_e.length;Te<Le;Te++){const Ge=_e[Te];ll(Se,ce,v,Ge)}an&&ve.render(v);for(let Te=0,Le=_e.length;Te<Le;Te++){const Ge=_e[Te];ol(w,v,Ge,Ge.viewport)}}else ce.length>0&&ll(Se,ce,v,P),an&&ve.render(v),ol(w,v,P)}K!==null&&H===0&&(De.updateMultisampleRenderTarget(K),De.updateRenderTargetMipmap(K)),B&&L.end(R),v.isScene===!0&&v.onAfterRender(R,v,P),ue.resetDefaultState(),W=-1,j=null,M.pop(),M.length>0?(y=M[M.length-1],De.setTextureUnits(y.state.textureUnits),mt===!0&&q.setGlobalState(R.clippingPlanes,y.state.camera)):y=null,f.pop(),f.length>0?w=f[f.length-1]:w=null,N!==null&&N.renderEnd()};function $r(v,P,G,B){if(v.visible===!1)return;if(v.layers.test(P.layers)){if(v.isGroup)G=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(P);else if(v.isLight)y.pushLight(v),v.castShadow&&y.pushShadow(v);else if(v.isSprite){const Se=P.isArrayCamera?Dt:Ve;if(!v.frustumCulled||v.intersectsFrustum(Se)){B&&It.setFromMatrixPosition(v.matrixWorld).applyMatrix4(ut);const ce=ee.update(v),_e=v.material;_e.visible&&w.push(v,ce,_e,G,It.z,null,P)}}else if(v.isMesh||v.isLine||v.isPoints){const Se=P.isArrayCamera?Dt:Ve;if(!v.frustumCulled||v.intersectsFrustum(Se)){const ce=ee.update(v),_e=v.material;if(B&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),It.copy(v.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),It.copy(ce.boundingSphere.center)),It.applyMatrix4(v.matrixWorld).applyMatrix4(ut)),Array.isArray(_e)){const Te=ce.groups;for(let Le=0,Ge=Te.length;Le<Ge;Le++){const ye=Te[Le],ze=_e[ye.materialIndex];ze&&ze.visible&&w.push(v,ce,ze,G,It.z,ye,P)}}else _e.visible&&w.push(v,ce,_e,G,It.z,null,P)}}}const le=v.children;for(let Se=0,ce=le.length;Se<ce;Se++)$r(le[Se],P,G,B)}function ol(v,P,G,B){const{opaque:z,transmissive:le,transparent:Se}=v;y.setupLightsView(G),mt===!0&&q.setGlobalState(R.clippingPlanes,G),B&&ae.viewport(fe.copy(B)),z.length>0&&Bs(z,P,G),le.length>0&&Bs(le,P,G),Se.length>0&&Bs(Se,P,G),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function ll(v,P,G,B){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[B.id]===void 0){const ye=ht.has("EXT_color_buffer_half_float")||ht.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[B.id]=new zn(1,1,{generateMipmaps:!0,type:ye?Gn:en,minFilter:ns,samples:Math.max(4,dt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ze.workingColorSpace})}const le=y.state.transmissionRenderTarget[B.id],Se=B.viewport||fe;le.setSize(Se.z*R.transmissionResolutionScale,Se.w*R.transmissionResolutionScale);const ce=R.getRenderTarget(),_e=R.getActiveCubeFace(),Te=R.getActiveMipmapLevel();R.setRenderTarget(le),R.getClearColor($),me=R.getClearAlpha(),me<1&&R.setClearColor(16777215,.5),R.clear(),an&&ve.render(G);const Le=R.toneMapping;R.toneMapping=ti;const Ge=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),y.setupLightsView(B),mt===!0&&q.setGlobalState(R.clippingPlanes,B),Bs(v,G,B),De.updateMultisampleRenderTarget(le),De.updateRenderTargetMipmap(le),ht.has("WEBGL_multisampled_render_to_texture")===!1){let ye=!1;for(let ze=0,gt=P.length;ze<gt;ze++){const rt=P[ze],{object:it,geometry:Ft,material:be,group:kt}=rt;if(be.side===Kn&&it.layers.test(B.layers)){const Ye=be.side;be.side=Xt,be.needsUpdate=!0,cl(it,G,B,Ft,be,kt),be.side=Ye,be.needsUpdate=!0,ye=!0}}ye===!0&&(De.updateMultisampleRenderTarget(le),De.updateRenderTargetMipmap(le))}R.setRenderTarget(ce,_e,Te),R.setClearColor($,me),Ge!==void 0&&(B.viewport=Ge),R.toneMapping=Le}function Bs(v,P,G){const B=P.isScene===!0?P.overrideMaterial:null;for(let z=0,le=v.length;z<le;z++){const Se=v[z],{object:ce,geometry:_e,group:Te}=Se;let Le=Se.material;Le.allowOverride===!0&&B!==null&&(Le=B),ce.layers.test(G.layers)&&cl(ce,P,G,_e,Le,Te)}}function cl(v,P,G,B,z,le){N!==null&&z.isNodeMaterial&&N.setObject(v,z),v.onBeforeRender(R,P,G,B,z,le),v.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),z.onBeforeRender(R,P,G,B,v,le),z.transparent===!0&&z.side===Kn&&z.forceSinglePass===!1?(z.side=Xt,z.needsUpdate=!0,R.renderBufferDirect(G,P,B,z,v,le),z.side=Pi,z.needsUpdate=!0,R.renderBufferDirect(G,P,B,z,v,le),z.side=Kn):R.renderBufferDirect(G,P,B,z,v,le),v.onAfterRender(R,P,G,B,z,le)}function ul(v){let P=0;for(const G of v)G.texture!==null&&P++;return P}function hs(v,P,G){P.isScene!==!0&&(P=Kt);const B=Re.get(v),z=y.state.lights,le=y.state.shadowsArray,Se=z.state.version,ce=Y.getParameters(v,z.state,le,P,G,y.state.lightProbeGridArray),_e=Y.getProgramCacheKey(ce);let Te=B.programs;B.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?P.environment:null,B.fog=P.fog;const Le=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;B.envMap=T.get(v.envMap||B.environment,Le),B.envMapRotation=B.environment!==null&&v.envMap===null?P.environmentRotation:v.envMapRotation,Te===void 0&&(v.addEventListener("dispose",Be),Te=new Map,B.programs=Te,B.programVariants=new Map);let Ge=Te.get(_e);if(Ge!==void 0){if(B.currentProgram===Ge&&B.lightsStateVersion===Se)return dl(v,ce),Ge}else ce.uniforms=Y.getUniforms(v),N!==null&&v.isNodeMaterial&&N.build(v,G,ce),v.onBeforeCompile(ce,R),Ge=Y.acquireProgram(ce,_e),Te.set(_e,Ge),B.uniforms=ce.uniforms;const ye=B.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(ye.clippingPlanes=q.uniform),dl(v,ce),B.needsLights=ah(v),B.lightsStateVersion=Se,B.needsLights&&(ye.ambientLightColor.value=z.state.ambient,ye.sunLights.value=z.state.sun,ye.sunLightShadows.value=z.state.sunShadow,ye.directionalLights.value=z.state.directional,ye.directionalLightShadows.value=z.state.directionalShadow,ye.spotLights.value=z.state.spot,ye.spotLightShadows.value=z.state.spotShadow,ye.rectAreaLights.value=z.state.rectArea,ye.ltc_1.value=z.state.rectAreaLTC1,ye.ltc_2.value=z.state.rectAreaLTC2,ye.pointLights.value=z.state.point,ye.pointLightShadows.value=z.state.pointShadow,ye.hemisphereLights.value=z.state.hemi,ye.sunShadowMatrix.value=z.state.sunShadowMatrix,ye.sunShadowCascade.value=z.state.sunShadowCascade,ye.directionalShadowMatrix.value=z.state.directionalShadowMatrix,ye.spotLightMatrix.value=z.state.spotLightMatrix,ye.spotLightMap.value=z.state.spotLightMap,ye.pointShadowMatrix.value=z.state.pointShadowMatrix),B.numLightProbeGrids=ul(y.state.lightProbeGridArray),B.currentProgram=Ge,B.uniformsList=null,Ge}function ih(v,P,G,B,z){const le=Re.get(v),Se=le.currentProgram.id+","+B+","+z;let ce=le.programVariants.get(Se);return ce===void 0?(ce=hs(v,P,G),le.programVariants.set(Se,ce)):(le.currentProgram=ce,le.uniformsList=null,le.outputColorSpace=B,le.toneMapping=z),ce}function hl(v){if(v.uniformsList===null){const P=v.currentProgram.getUniforms();v.uniformsList=Er.seqWithValue(P.seq,v.uniforms)}return v.uniformsList}function dl(v,P){const G=Re.get(v);G.outputColorSpace=P.outputColorSpace,G.batching=P.batching,G.batchingColor=P.batchingColor,G.instancing=P.instancing,G.instancingColor=P.instancingColor,G.instancingMorph=P.instancingMorph,G.skinning=P.skinning,G.morphTargets=P.morphTargets,G.morphNormals=P.morphNormals,G.morphColors=P.morphColors,G.morphTargetsCount=P.morphTargetsCount,G.numClippingPlanes=P.numClippingPlanes,G.numIntersection=P.numClipIntersection,G.vertexAlphas=P.vertexAlphas,G.vertexTangents=P.vertexTangents,G.toneMapping=P.toneMapping}function sh(v,P,G,B,z){P.isScene!==!0&&(P=Kt),De.resetTextureUnits();const le=P.fog,Se=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?P.environment:null,ce=K===null?R.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ze.workingColorSpace,_e=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Te=T.get(B.envMap||Se,_e),Le=B.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ge=!!G.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),ye=!!G.morphAttributes.position,ze=!!G.morphAttributes.normal,gt=!!G.morphAttributes.color;let rt=ti;B.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(rt=R.toneMapping);const it=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Ft=it!==void 0?it.length:0,be=Re.get(B),kt=y.state.lights;if(mt===!0&&(rn===!0||v!==j)){const ot=v===j&&B.id===W;q.setState(B,v,ot)}let Ye=!1,vi=!1;B.version===be.__version?be.needsLights&&be.lightsStateVersion!==kt.state.version||z.isBatchedMesh&&be.batching===!1||!z.isBatchedMesh&&be.batching===!0||z.isBatchedMesh&&be.batchingColor===!0&&z._colorsTexture===null||z.isBatchedMesh&&be.batchingColor===!1&&z._colorsTexture!==null||z.isInstancedMesh&&be.instancing===!1||!z.isInstancedMesh&&be.instancing===!0||z.isSkinnedMesh&&be.skinning===!1||!z.isSkinnedMesh&&be.skinning===!0||z.isInstancedMesh&&be.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&be.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&be.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&be.instancingMorph===!1&&z.morphTexture!==null||be.envMap!==Te||B.fog===!0&&be.fog!==le||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==q.numPlanes||be.numIntersection!==q.numIntersection)||be.vertexAlphas!==Le||be.vertexTangents!==Ge||be.morphTargets!==ye||be.morphNormals!==ze||be.morphColors!==gt||be.morphTargetsCount!==Ft||be.numLightProbeGrids!==ul(y.state.lightProbeGridArray)?Ye=!0:(be.outputColorSpace!==ce||be.toneMapping!==rt)&&(vi=!0):(Ye=!0,be.__version=B.version);let Ot=be.currentProgram;(Ye===!0||vi===!0)&&(Ot=vi===!0?ih(B,P,z,ce,rt):hs(B,P,z),N&&B.isNodeMaterial&&N.onUpdateProgram(B,Ot,be));let Hs=!1,ai=!1,Mi=!1;const qe=Ot.getUniforms(),Pt=be.uniforms;if(ae.useProgram(Ot.program)&&(Hs=!0,ai=!0,Mi=!0),B.id!==W&&(W=B.id,ai=!0),Hs||j!==v){ae.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),qe.setValue(I,"projectionMatrix",v.projectionMatrix),qe.setValue(I,"viewMatrix",v.matrixWorldInverse);const Rt=qe.map.cameraPosition;Rt!==void 0&&Rt.setValue(I,vn.setFromMatrixPosition(v.matrixWorld)),dt.logarithmicDepthBuffer&&qe.setValue(I,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&qe.setValue(I,"isOrthographic",v.isOrthographicCamera===!0),j!==v&&(j=v,ai=!0,Mi=!0)}if(be.needsLights&&(kt.state.sunShadowMap.length>0&&qe.setValue(I,"sunShadowMap",kt.state.sunShadowMap,De),kt.state.directionalShadowMap.length>0&&qe.setValue(I,"directionalShadowMap",kt.state.directionalShadowMap,De),kt.state.spotShadowMap.length>0&&qe.setValue(I,"spotShadowMap",kt.state.spotShadowMap,De),kt.state.pointShadowMap.length>0&&qe.setValue(I,"pointShadowMap",kt.state.pointShadowMap,De)),z.isSkinnedMesh){qe.setOptional(I,z,"bindMatrix"),qe.setOptional(I,z,"bindMatrixInverse");const ot=z.skeleton;ot&&(ot.boneTexture===null&&ot.computeBoneTexture(),qe.setValue(I,"boneTexture",ot.boneTexture,De))}z.isBatchedMesh&&(qe.setOptional(I,z,"batchingTexture"),qe.setValue(I,"batchingTexture",z._matricesTexture,De),qe.setOptional(I,z,"batchingIdTexture"),qe.setValue(I,"batchingIdTexture",z._indirectTexture,De),qe.setOptional(I,z,"batchingColorTexture"),z._colorsTexture!==null&&qe.setValue(I,"batchingColorTexture",z._colorsTexture,De));const Sn=G.morphAttributes;if((Sn.position!==void 0||Sn.normal!==void 0||Sn.color!==void 0)&&C.update(z,G,Ot),(ai||be.receiveShadow!==z.receiveShadow)&&(be.receiveShadow=z.receiveShadow,qe.setValue(I,"receiveShadow",z.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&P.environment!==null&&(Pt.envMapIntensity.value=P.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=$g()),ai){if(qe.setValue(I,"toneMappingExposure",R.toneMappingExposure),be.needsLights&&rh(Pt,Mi),le&&B.fog===!0&&se.refreshFogUniforms(Pt,le),se.refreshMaterialUniforms(Pt,B,ge,Ae,y.state.transmissionRenderTarget[v.id]),be.needsLights&&be.numLightProbeGrids>0){const ot=E;let Rt=0;for(const Pn of y.state.lightProbeGridArray)Pn.texture!==null&&(ot.textures[Rt]=Pn.texture,ot.min[Rt]=Pn.boundingBox.min,ot.max[Rt]=Pn.boundingBox.max,ot.resolution[Rt]=Pn.resolution,ot.intensity[Rt]=Pn.intensity,Rt++);for(const Pn in ot)ot[Pn].length=Rt;Pt.probesSH.value=ot.textures,Pt.probesMin.value=ot.min,Pt.probesMax.value=ot.max,Pt.probesResolution.value=ot.resolution,Pt.probesIntensity.value=ot.intensity}Er.upload(I,hl(be),Pt,De)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Er.upload(I,hl(be),Pt,De),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&qe.setValue(I,"center",z.center),qe.setValue(I,"modelViewMatrix",z.modelViewMatrix),qe.setValue(I,"normalMatrix",z.normalMatrix),qe.setValue(I,"modelMatrix",z.matrixWorld),B.uniformsGroups!==void 0){const ot=B.uniformsGroups;for(let Rt=0,Pn=ot.length;Rt<Pn;Rt++){const pl=ot[Rt];he.update(pl,Ot),he.bind(pl,Ot)}}return Ot}function rh(v,P){v.ambientLightColor.needsUpdate=P,v.sunLights.needsUpdate=P,v.sunLightShadows.needsUpdate=P,v.directionalLights.needsUpdate=P,v.directionalLightShadows.needsUpdate=P,v.pointLights.needsUpdate=P,v.pointLightShadows.needsUpdate=P,v.spotLights.needsUpdate=P,v.spotLightShadows.needsUpdate=P,v.rectAreaLights.needsUpdate=P,v.hemisphereLights.needsUpdate=P}function ah(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return Q},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(v,P,G){const B=Re.get(v);B.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Re.get(v.texture).__webglTexture=P,Re.get(v.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:G,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,P){const G=Re.get(v);G.__webglFramebuffer=P,G.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(v,P=0,G=0){K=v,Q=P,H=G;let B=null,z=!1,le=!1;if(v){const ce=Re.get(v);if(ce.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(I.FRAMEBUFFER,ce.__webglFramebuffer),fe.copy(v.viewport),xe.copy(v.scissor),Pe=v.scissorTest,ae.viewport(fe),ae.scissor(xe),ae.setScissorTest(Pe),W=-1;return}else if(ce.__webglFramebuffer===void 0)De.setupRenderTarget(v);else if(ce.__hasExternalTextures)De.rebindTextures(v,Re.get(v.texture).__webglTexture,Re.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){const Le=v.depthTexture;if(ce.__boundDepthTexture!==Le){if(Le!==null&&Re.has(Le)&&(v.width!==Le.image.width||v.height!==Le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(v)}}const _e=v.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(le=!0);const Te=Re.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Te[P])?B=Te[P][G]:B=Te[P],z=!0):v.samples>0&&De.useMultisampledRTT(v)===!1?B=Re.get(v).__webglMultisampledFramebuffer:Array.isArray(Te)?B=Te[G]:B=Te,fe.copy(v.viewport),xe.copy(v.scissor),Pe=v.scissorTest}else fe.copy(we).multiplyScalar(ge).round(),xe.copy(je).multiplyScalar(ge).round(),Pe=ct;if(G!==0&&(B=D),ae.bindFramebuffer(I.FRAMEBUFFER,B)&&ae.drawBuffers(v,B),ae.viewport(fe),ae.scissor(xe),ae.setScissorTest(Pe),z){const ce=Re.get(v.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+P,ce.__webglTexture,G)}else if(le){const ce=P;for(let _e=0;_e<v.textures.length;_e++){const Te=Re.get(v.textures[_e]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+_e,Te.__webglTexture,G,ce)}}else if(v!==null&&G!==0){const ce=Re.get(v.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ce.__webglTexture,G)}W=-1};function fl(v){const P=Re.get(v);return(P.__readFormat!==v.format||P.__readType!==v.type)&&(P.__readFormat=v.format,P.__readType=v.type,P.__formatReadable=dt.textureFormatReadable(v.format),P.__typeReadable=dt.textureTypeReadable(v.type)),P}this.readRenderTargetPixels=function(v,P,G,B,z,le,Se,ce=0){if(!(v&&v.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Re.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Se!==void 0&&(_e=_e[Se]),Array.isArray(_e)&&(_e=_e[0]),_e){const Te=ae.getBoundFramebuffer(I.READ_FRAMEBUFFER);ae.bindFramebuffer(I.READ_FRAMEBUFFER,_e);try{const Le=v.textures[ce],Ge=Le.format,ye=Le.type;v.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ce);const ze=fl(Le);if(ze.__formatReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ze.__typeReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=v.width-B&&G>=0&&G<=v.height-z&&I.readPixels(P,G,B,z,ie.convert(Ge),ie.convert(ye),le)}finally{ae.bindFramebuffer(I.READ_FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(v,P,G,B,z,le,Se,ce=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Re.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Se!==void 0&&(_e=_e[Se]),Array.isArray(_e)&&(_e=_e[0]),_e)if(P>=0&&P<=v.width-B&&G>=0&&G<=v.height-z){const Te=ae.getBoundFramebuffer(I.READ_FRAMEBUFFER);ae.bindFramebuffer(I.READ_FRAMEBUFFER,_e);const Le=v.textures[ce],Ge=Le.format,ye=Le.type;v.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ce);const ze=fl(Le);if(ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const gt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,gt),I.bufferData(I.PIXEL_PACK_BUFFER,le.byteLength,I.STREAM_READ),I.readPixels(P,G,B,z,ie.convert(Ge),ie.convert(ye),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(I.READ_FRAMEBUFFER,Te);const rt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await ld(I,rt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,gt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,le),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(gt),I.deleteSync(rt),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,P=null,G=0){const B=Math.pow(2,-G),z=Math.floor(v.image.width*B),le=Math.floor(v.image.height*B),Se=P!==null?P.x:0,ce=P!==null?P.y:0;De.setTexture2D(v,0),ae.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,G,0,0,Se,ce,z,le),ae.unbindTexture()},this.copyTextureToTexture=function(v,P,G=null,B=null,z=0,le=0){let Se,ce,_e,Te,Le,Ge,ye,ze,gt;const rt=v.isCompressedTexture?v.mipmaps[le]:v.image;if(G!==null)Se=G.max.x-G.min.x,ce=G.max.y-G.min.y,_e=G.isBox3?G.max.z-G.min.z:1,Te=G.min.x,Le=G.min.y,Ge=G.isBox3?G.min.z:0;else{const qe=Math.pow(2,-z);Se=Math.floor(v.width*qe),ce=Math.floor(v.height*qe),v.isDataArrayTexture?_e=rt.depth:v.isData3DTexture?_e=Math.floor(rt.depth*qe):_e=1,Te=0,Le=0,Ge=0}B!==null?(ye=B.x,ze=B.y,gt=B.z):(ye=0,ze=0,gt=0);const it=ie.convert(P.format),Ft=ie.convert(P.type);let be;P.isData3DTexture?(De.setTexture3D(P,0),be=I.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(De.setTexture2DArray(P,0),be=I.TEXTURE_2D_ARRAY):(De.setTexture2D(P,0),be=I.TEXTURE_2D),ae.activeTexture(I.TEXTURE0),ae.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,P.flipY),ae.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),ae.pixelStorei(I.UNPACK_ALIGNMENT,P.unpackAlignment);const kt=ae.getParameter(I.UNPACK_ROW_LENGTH),Ye=ae.getParameter(I.UNPACK_IMAGE_HEIGHT),vi=ae.getParameter(I.UNPACK_SKIP_PIXELS),Ot=ae.getParameter(I.UNPACK_SKIP_ROWS),Hs=ae.getParameter(I.UNPACK_SKIP_IMAGES);ae.pixelStorei(I.UNPACK_ROW_LENGTH,rt.width),ae.pixelStorei(I.UNPACK_IMAGE_HEIGHT,rt.height),ae.pixelStorei(I.UNPACK_SKIP_PIXELS,Te),ae.pixelStorei(I.UNPACK_SKIP_ROWS,Le),ae.pixelStorei(I.UNPACK_SKIP_IMAGES,Ge);const ai=v.isDataArrayTexture||v.isData3DTexture,Mi=P.isDataArrayTexture||P.isData3DTexture;if(v.isDepthTexture){const qe=Re.get(v),Pt=Re.get(P),Sn=Re.get(qe.__renderTarget),ot=Re.get(Pt.__renderTarget);ae.bindFramebuffer(I.READ_FRAMEBUFFER,Sn.__webglFramebuffer),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let Rt=0;Rt<_e;Rt++)ai&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Re.get(v).__webglTexture,z,Ge+Rt),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Re.get(P).__webglTexture,le,gt+Rt)),I.blitFramebuffer(Te,Le,Te+Se,Le+ce,ye,ze,ye+Se,ze+ce,I.DEPTH_BUFFER_BIT,I.NEAREST);ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(z!==0||v.isRenderTargetTexture||Re.has(v)){const qe=Re.get(v),Pt=Re.get(P);ae.bindFramebuffer(I.READ_FRAMEBUFFER,k),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,V);for(let Sn=0;Sn<_e;Sn++)ai?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,qe.__webglTexture,z,Ge+Sn):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,qe.__webglTexture,z),Mi?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Pt.__webglTexture,le,gt+Sn):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Pt.__webglTexture,le),z!==0?I.blitFramebuffer(Te,Le,Te+Se,Le+ce,ye,ze,ye+Se,ze+ce,I.COLOR_BUFFER_BIT,I.NEAREST):Mi?I.copyTexSubImage3D(be,le,ye,ze,gt+Sn,Te,Le,Se,ce):I.copyTexSubImage2D(be,le,ye,ze,Te,Le,Se,ce);ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Mi?v.isDataTexture||v.isData3DTexture?I.texSubImage3D(be,le,ye,ze,gt,Se,ce,_e,it,Ft,rt.data):P.isCompressedArrayTexture?I.compressedTexSubImage3D(be,le,ye,ze,gt,rt.width,rt.height,_e,it,rt.data):I.texSubImage3D(be,le,ye,ze,gt,Se,ce,_e,it,Ft,rt):v.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,le,ye,ze,Se,ce,it,Ft,rt.data):v.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,le,ye,ze,rt.width,rt.height,it,rt.data):I.texSubImage2D(I.TEXTURE_2D,le,ye,ze,Se,ce,it,Ft,rt);ae.pixelStorei(I.UNPACK_ROW_LENGTH,kt),ae.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ye),ae.pixelStorei(I.UNPACK_SKIP_PIXELS,vi),ae.pixelStorei(I.UNPACK_SKIP_ROWS,Ot),ae.pixelStorei(I.UNPACK_SKIP_IMAGES,Hs),le===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&I.generateMipmap(be),ae.unbindTexture()},this.initRenderTarget=function(v){Re.get(v).__webglFramebuffer===void 0&&De.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?De.setTextureCube(v,0):v.isData3DTexture?De.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?De.setTexture2DArray(v,0):De.setTexture2D(v,0),ae.unbindTexture()},this.resetState=function(){Q=0,H=0,K=null,ae.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}function Qg(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new sn;l.morphTargetsRelative=o;let c=0;for(let u=0;u<i.length;++u){const d=i[u];let h=0,m=0;if(t!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const _ in d.attributes){if(!n.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;r[_]===void 0&&(r[_]=[]),r[_].push(d.attributes[_]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const _ in d.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[_].length!==i[0].morphAttributes[_].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+_+'" morph attribute.'),null;a[_]===void 0&&(a[_]=[]),a[_].push(d.morphAttributes[_]),m++}if(m!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let _;if(t)_=d.index.count;else if(d.attributes.position!==void 0)_=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,_,u),c+=_}}if(t){let u=0;const d=[];for(let h=0;h<i.length;++h){const m=i[h].index;for(let _=0;_<m.count;++_)d.push(m.getX(_)+u);u+=i[h].attributes.position.count}l.setIndex(d)}for(const u in r){const d=Sc(r[u]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,d)}for(const u in a){const d=a[u][0].length;if(d!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let h=0;h<d;++h){const m=[];for(let b=0;b<a[u].length;++b)m.push(a[u][b][h]);const _=Sc(m);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(_)}}}return l}function Sc(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const u=i[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const d=u.isInterleavedBufferAttribute?tn:u.gpuType;if(s===-1&&(s=d),s!==d)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}const a=new e(r),o=new ii(a,t,n);let l=0;for(let c=0;c<i.length;++c){const u=i[c];if(u.isInterleavedBufferAttribute){const d=l/t;for(let h=0,m=u.count;h<m;h++)for(let _=0;_<t;_++){const b=u.getComponent(h,_);o.setComponent(h+d,_,b)}}else a.set(u.array,l);l+=u.count*t}return s!==void 0&&(o.gpuType=s),o}const Kg=new Float64Array(1);new Int32Array(Kg.buffer);const Nt=Math.PI,Je=Nt/2,Cn=2*Nt,tt=[-1,1],Uu=36,So=92,Nu=89,Fu=74,Ou=85,Jg=[[12343089,14248760,15238475,13196339,16101741],[12078628,13525302,14248760,15038276,16360543]],jg=[.24,.54,.81,.94,1],e_=[11884081,14317893,13465415,15906935],Bu=[0,-1,1],bo=[0],t_=[-.203,.203],n_=[-.243,.243],i_=[0,1.03,1.35,1.14,1.49],bc=[-1.13,1.08],yc=[.461,-.725],s_=[.086,.494,1.415,1.874],r_=[.611,1.372],On=2367275,wi=2042167,ft=4608872,Tt=10333889,os=14937848,at=16436245,pn=14124838,Mt=16776162,wn=5438207,yo=9633655,Ec=14427686,kn=i=>(i-1)*pi,At=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),gn=(i,e)=>(i%e+e)%e,Bn=(i,e,t)=>i+(e-i)*t;function $e(i){const e=Math.sin(i*17.347+13.8)*49312.837;return e-Math.floor(e)}function Ni(i,e,t){const n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"));const s=new Bd(n);return s.colorSpace=dn,s.anisotropy=i===256?4:1,s}function a_(){const i=Ni(2048,768,e=>{const t=e.createLinearGradient(0,0,0,260);t.addColorStop(0,"#4AA4E6"),t.addColorStop(.56,"#9AD5F7"),t.addColorStop(1,"#FFE4A3"),e.fillStyle=t,e.fillRect(0,0,2048,768);for(let n=0;n<14;n++){e.save(),e.translate(80+n%7*300+(n>6?97:0),65+(n>6?85:0)+$e(n)*35);const s=(.6+.55*$e(n+4))*(n>6?.55:1);e.scale(s,s);for(let r=0;r<2;r++){e.fillStyle=r?"#fffdf0":"#d6ecfb",e.beginPath();for(const[a,o]of[[-65,20],[-32,37],[4,52],[46,29],[77,15]])e.moveTo(a+o,0),e.arc(a,0,o*(.93+.17*$e(n+a)),Nt,Cn);e.ellipse(0,-1,110,7,0,0,Cn),e.fill(),e.translate(5,-8),e.scale(.94,1)}e.restore()}});return i.wrapS=As,i}function Tc(i){const e=Ni(1024,1024,t=>{if(t.fillStyle=i?"#51535B":"#E4B474",t.fillRect(0,0,1024,1024),i){const n=t.createLinearGradient(0,0,1024,0);for(let s=0;s<=12;s++)n.addColorStop(s/12,"rgba(232,172,108,"+(s%2?.16:.25)+")");t.fillStyle=n,t.fillRect(0,0,1024,1024)}for(let n=0;n<24e3;n++){const s=n>700;t.fillStyle=n%2?"rgba(44,18,24,.085)":"rgba(255,233,174,.11)",t.fillRect($e(n)*1024,$e(n+55)*1024,s?2:$e(n+3)*(i?5:26),s?2:$e(n+7)*(i?90:7))}if(i){t.fillStyle="#fff8e2";for(const n of tt){t.fillRect(504+n*476,0,16,1024);const s=512+n*pi/2*1024/10.4;t.fillRect(s-10,0,20,462)}}});return e.wrapS=e.wrapT=As,e.anisotropy=2,e}function o_(){return Ni(128,128,i=>{const e=i.createRadialGradient(64,64,0,64,64,64);for(const[t,n]of[[0,1],[.27,.58],[.6,.17],[1,0]])e.addColorStop(t,"rgba(255,255,255,"+n+")");i.fillStyle=e,i.fillRect(0,0,128,128)})}const Ac={A:"M0 59 L15 1 H23 L38 59 M7 40 H31",B:"M0 0 V59 H22 Q39 59 38 43 Q38 30 22 29 H0 H22 Q36 29 36 15 Q36 0 22 0 Z",C:"M37 12 Q36 0 19 0 Q0 0 0 18 V41 Q0 59 19 59 Q36 59 37 47",D:"M0 0 V59 H18 Q38 59 38 38 V21 Q38 0 18 0 Z",E:"M36 0 H0 V59 H36 M0 29 H29",F:"M36 0 H0 V59 M0 29 H29",G:"M36 10 Q33 0 18 0 Q0 0 0 17 V42 Q0 59 19 59 Q37 59 37 43 V32 H23",H:"M0 0 V59 M0 29 H37 M37 0 V59",I:"M6 0 H31 M19 0 V59 M6 59 H31",K:"M0 0 V59 M36 0 L0 35 M13 22 L37 59",L:"M0 0 V59 H36",M:"M0 59 V0 L19 35 L38 0 V59",N:"M0 59 V0 L38 59 V0",O:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z",P:"M0 59 V0 H21 Q38 0 38 18 Q38 36 21 36 H0",R:"M0 59 V0 H21 Q38 0 38 17 Q38 33 21 33 H0 M18 33 L38 59",S:"M36 9 Q34 0 18 0 Q0 0 0 14 Q0 25 18 29 Q38 33 38 45 Q38 59 18 59 Q4 59 0 50",T:"M0 0 H38 M19 0 V59",U:"M0 0 V42 Q0 59 19 59 Q38 59 38 42 V0",V:"M0 0 L19 59 L38 0",Y:"M0 0 L19 31 L38 0 M19 31 V59",Z:"M0 0 H38 L0 59 H38",W:"M0 0 L5 59 L19 31 L33 59 L38 0",X:"M0 0 L38 59 M38 0 L0 59",0:"M0 18 Q0 0 19 0 Q38 0 38 18 V41 Q38 59 19 59 Q0 59 0 41 Z M5 50 L32 9",1:"M4 12 L21 0 V59 M6 59 H36",2:"M0 12 Q3 0 19 0 Q38 0 38 15 Q38 25 18 39 L0 53 V59 H38",3:"M0 5 Q6 0 19 0 Q37 0 37 14 Q37 29 19 29 H12 H19 Q38 29 38 44 Q38 59 19 59 Q6 59 0 54",4:"M31 59 V0 H24 L0 37 V42 H38",5:"M37 0 H3 L0 27 H19 Q38 27 38 43 Q38 59 19 59 Q6 59 0 53",6:"M36 5 Q30 0 19 0 Q0 0 0 24 V43 Q0 59 19 59 Q38 59 38 43 Q38 27 19 27 H0",7:"M0 0 H38 L11 59",8:"M19 29 Q1 29 1 14 Q1 0 19 0 Q37 0 37 14 Q37 29 19 29 Q0 29 0 44 Q0 59 19 59 Q38 59 38 44 Q38 29 19 29",9:"M1 54 Q7 59 19 59 Q38 59 38 35 V16 Q38 0 19 0 Q0 0 0 16 Q0 32 19 32 H38","/":"M3 61 L35 -2","+":"M0 29 H38 M19 8 V50","·":"M19 29 V30","!":"M19 0 V35 M19 56 V59",x:"M3 20 L35 58 M3 58 L35 20"};function l_(i,e,t){const n=Math.max(240,i.length*54),s=126,r=e==="callout"?.5:e==="gate"?.42:1;return Ni(n*r,s*r,a=>{a.scale(r,r);const o=e==="gate";if(o)a.fillStyle="#38bdf8",a.fillRect(0,0,n,s),a.fillStyle="#0f172a",a.fillRect(9,9,n-18,s-18);else if(e==="finish"){a.fillStyle="#5a2a21",a.fillRect(0,0,n,s),a.fillStyle="#ffcf64",a.fillRect(5,5,n-10,s-10);const u=a.createLinearGradient(0,0,0,s);u.addColorStop(0,"#fb7643"),u.addColorStop(1,"#aa2b2a"),a.fillStyle=u,a.fillRect(11,11,n-22,s-22)}const l=new Path2D;let c=0;for(const u of i)Ac[u]&&l.addPath(new Path2D(Ac[u]),new DOMMatrix().translate(c,0)),c+=u===" "?31:o?65:60;a.translate(o?26:33,28),a.scale(o?(n-52)/(c-27):(n-66)/(c-22),o?1.18:1.13),o||a.transform(1,0,-.043,1,1,0),a.lineJoin=a.lineCap="round",a.strokeStyle=o?"#020617":"#291e26",a.lineWidth=e==="callout"?29:24,a.translate(0,4),a.stroke(l),a.translate(0,-4),a.stroke(l),a.strokeStyle="#"+t.toString(16).padStart(6,"0"),a.lineWidth=o?16:14,a.stroke(l)})}function c_(i){return Ni(256,256,e=>{switch(i){case"fire":e.lineJoin="round",e.lineWidth=15,e.strokeStyle="#401e21",e.fillStyle="#ffdf36",e.beginPath(),e.moveTo(128,18),e.lineTo(241,227),e.lineTo(15,227),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#53201b",e.fill(new Path2D("M125 202 Q70 189 98 133 L111 158 Q132 134 121 84 Q163 113 145 149 L163 131 Q186 187 125 202"));break;case"ammo":e.fillStyle="#f0ffd4";for(let t=0;t<3;t++)e.save(),e.translate(t*76,t===1?0:15),e.fill(new Path2D("M30 82 Q30 38 52 13 Q74 38 74 82 Z M30 91 H74 V195 H30 Z M28 203 H76 V221 H28 Z")),e.restore();break;case"stripes":e.fillStyle="#18181B",e.fillRect(0,0,256,256),e.fillStyle="#FACC15",e.transform(1,0,-.14,1,0,0);for(let t=0;t<320;t+=64)e.fillRect(t,0,34,256);break;case"chevron":e.fillStyle="white",e.fill(new Path2D("M6 136 L128 12 L250 136 V235 L128 111 L6 235 Z"));break;case"upgrade":e.strokeStyle="#20312a",e.lineWidth=16,e.lineJoin="round",e.fillStyle="#adff76";for(const t of["M10 141 H146 V189 H75 L55 239 H20 L36 189 H10 Z","M115 91 L181 23 L247 91 H210 V205 H156 V91 Z"]){const n=new Path2D(t);e.stroke(n),e.fill(n)}break;case"flag":for(let t=0;t<4;t++)for(let n=0;n<4;n++)e.fillStyle=(t+n)%2?"#fff9df":"#221e29",e.fillRect(t*64,n*64,64,64);break;case"curtain":{const t=e.createLinearGradient(0,0,256,0);t.addColorStop(0,"white"),t.addColorStop(.5,"#ffffff32"),t.addColorStop(1,"white"),e.fillStyle=t,e.fillRect(0,0,256,256);break}case"star":e.translate(128,128),e.fillStyle="white",e.beginPath();for(let t=0;t<16;t++){const n=t%2?24:t%4?72:126;e.lineTo(Math.sin(t*Nt/8)*n,Math.cos(t*Nt/8)*n)}e.fill()}})}function wc(i){const e=new Wn({vertexShader:`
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
        tint = mix(tint, vec3(.961,.839,.627), smoothstep(${Uu}.,124.,-mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:"varying vec3 tint; void main(){ gl_FragColor = vec4(tint,1.); }"});return i&&(e.side=Xt,e.defines={OUTLINE:1}),e}class Rc{constructor(e,t,n,s,r){J(this,"matrixRange",{start:0,count:0});J(this,"colorRange",{start:0,count:0});J(this,"surface");J(this,"rim");J(this,"alpha");this.geometry=t;const a=this.surface=new Xl(t,n,r);if(a.instanceMatrix.setUsage(na),a.setColorAt(0,new ke),a.instanceColor.setUsage(na),a.frustumCulled=!1,a.count=0,e.add(a),n.transparent&&(this.alpha=new vo(new Float32Array(r),1).setUsage(na),t.setAttribute("opacity",this.alpha),a.renderOrder=n.depthTest?n.blending===Es?4:1:5),s){const o=this.rim=new Xl(t,s,1);o.instanceMatrix=a.instanceMatrix,o.frustumCulled=!1,o.count=0,e.add(o)}}useLambert(e,t){this.alpha||(this.surface.material=e,this.rim&&(this.rim.visible=t))}append(e,t,n=1){const s=this.surface;s.count>=s.instanceMatrix.count||(this.alpha?.setX(s.count,n),s.setMatrixAt(s.count,e),s.setColorAt(s.count++,t))}flush(){const e=this.surface;this.rim&&(this.rim.count=e.count),e.count&&(this.alpha&&(this.alpha.needsUpdate=!0),this.matrixRange.count=e.count*16,this.colorRange.count=e.count*3,e.instanceMatrix.updateRanges[0]=this.matrixRange,e.instanceColor.updateRanges[0]=this.colorRange,e.instanceMatrix.needsUpdate=e.instanceColor.needsUpdate=!0)}reset(){this.surface.count=0}dispose(){this.alpha&&this.surface.material.dispose(),this.surface.geometry.dispose(),this.surface.dispose(),this.rim?.dispose()}}const u_=new F(0,1,0);function h_(){const i=[],e=[],t=[];for(let a=0;a<8;a++)for(let o=0;o<3;o++)for(let l=0;l<3;l++){const c=a&1<<l?1:-1;i.push(c*(l===o?.5:.399)),e.push(c*(l===o?1:.176))}const n=a=>new F().fromArray(i,3*a);function s(a,o,l){const c=n(a);n(o).sub(c).cross(n(l).sub(c)).dot(c)>0?t.push(a,o,l):t.push(a,l,o)}for(let a=0;a<8;a++){s(3*a,3*a+1,3*a+2);for(let o=0;o<3;o++){const l=(o+1)%3,c=(o+2)%3;if(!(a&1<<o)){const u=3*a,d=3*(a|1<<o);s(u+l,u+c,d+l),s(u+c,d+c,d+l)}if(a===0||a===1<<o){const u=3*a+o,d=3*(1<<l),h=3*(1<<c);s(u,u+d,u+h),s(u+d,u+d+h,u+h)}}}const r=new sn;return r.setAttribute("position",new pt(i,3)),r.setAttribute("normal",new pt(e,3)),r.setIndex(t),r}function La(i){const e=i.toNonIndexed();return e.computeVertexNormals(),e}class Cc{constructor(e){J(this,"lowDetail",!1);J(this,"particlesLeft",0);J(this,"scene",new Ad);J(this,"camera",new An(52,1,.2,180));J(this,"viewportHeight",1);J(this,"sky",a_());J(this,"road",Tc(!0));J(this,"sand",Tc(!1));J(this,"paint",wc(!1));J(this,"lambert",new $l);J(this,"terrain",new $l({vertexColors:!0}));J(this,"strips",[]);J(this,"baking");J(this,"outline",wc(!0));J(this,"quad",new rs);J(this,"backdrop",new Wn({uniforms:{sky:{value:this.sky},drift:{value:this.sky.offset},span:{value:this.sky.repeat}},vertexShader:`
      uniform vec2 drift, span;
      varying vec2 tex;
      void main() {
        tex = uv * span + drift;
        gl_Position = vec4(2. * position.xy, 1., 1.);
      }`,fragmentShader:`
      uniform sampler2D sky;
      varying vec2 tex;
      void main() { gl_FragColor = texture2D(sky, tex); }`,depthWrite:!1}));J(this,"maps",new Map);J(this,"planes",[]);J(this,"used",0);J(this,"batches",[]);J(this,"box",this.batch(new Ui,1e3));J(this,"round",this.batch(h_(),480));J(this,"ball");J(this,"tube");J(this,"point",this.batch(new Nn(.01,.5,1,7),240));J(this,"stone",this.batch(new Vo(.61),740,!1));J(this,"mesa",this.batch(La(new Nn(.435,.51,1,7,1)),460,!1));J(this,"post",this.batch(new Ui,960,!1));J(this,"cactus",this.batch(new Nn(.45,.5,1,7),460,!1));J(this,"tuft",this.batch(new Nn(0,.5,1,4),440,!1));J(this,"gem",this.batch(La(new Nn(.38,.5,1,6)),180));J(this,"shard",this.batch(La(new Nn(0,.5,1,6)),240));J(this,"ring",this.batch(new Go(.442,.5,32),80,!1));J(this,"flare",this.batch(new Nn(.5,.5,1,8),640,!1));J(this,"stack",Array.from({length:12},()=>new nt));J(this,"depth",0);J(this,"matrix",new nt);J(this,"rotation",new ri);J(this,"q",new Oi);J(this,"size",new F);J(this,"center",new F);J(this,"direction",new F);J(this,"color",new ke);J(this,"glowMap",o_());J(this,"shadeMap",Ni(128,128,e=>{const t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.72,"#ffffffdd"),t.addColorStop(1,"#ffffff00"),e.fillStyle=t,e.fillRect(0,0,128,128)}));J(this,"shades",this.particles(this.shadeMap,!1));J(this,"lights",this.particles(this.glowMap,!0));J(this,"sparks",this.particles(this.symbol("star"),!0));J(this,"boltMap",Ni(64,64,e=>{const t=e.createLinearGradient(0,0,0,64);for(const[n,s]of[[0,"#e7730000"],[.22,"#8c3600bd"],[.275,"#763000"],[.32,"#ffb000"],[.39,"#ffe934"],[.424,"#ffffea"]])t.addColorStop(n,s),t.addColorStop(1-n,s);e.fillStyle=t,e.fillRect(0,0,64,64)}));J(this,"bolts",this.particles(this.boltMap,!1,!0));J(this,"boltStart",new F);J(this,"boltEnd",new F);if(this.software=e,this.scene.fog=new Ho(new ke().setHex(16111264,dn),Uu,124),this.ball=this.batch(new Wo(.5,e?7:8,e?4:6),600),this.tube=this.batch(new Nn(.5,.5,1,e?10:12),650),this.lowDetail=e,e){this.road.anisotropy=this.sand.anisotropy=1;const n=new Yd(16774630,.57*Nt);n.position.set(-.64,.9,.46),this.scene.add(n,new Zd(16775935,15258846,.79*Nt));for(const s of this.batches)s.useLambert(this.lambert,s===this.round);this.bakeStrip(Eo,10,14,-10,46),this.bakeStrip(Eo,10,14,46,Fu),this.bakeStrip(Tr,4,28,-10,18),this.bakeStrip(Tr,4,28,18,34),this.bakeStrip(Tr,4,28,34,60)}const t=new mn(this.quad,this.backdrop);t.frustumCulled=!1,t.renderOrder=5,this.scene.add(t),this.road.repeat.set(1,20),this.sand.repeat.set(4,8);for(let n=0;n<48;n++)this.addPlane()}batch(e,t,n=!0){const s=new Rc(this.scene,e,this.paint,n?this.outline:null,t);return this.batches.push(s),s}particles(e,t,n=!1){const s=new Wn({uniforms:{stamp:{value:e}},vertexShader:`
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
        void main() { gl_FragColor = texture2D(stamp, coord) * tint; }`,transparent:!0,depthWrite:!1,blending:t?Es:Ci});n&&(s.depthTest=!1);const r=new Rc(this.scene,new rs,s,null,n?128:480);return this.batches.push(r),r}bakeStrip(e,t,n,s,r){const a=[];this.baking=a;const o=[0],l=(s+r)/2;for(let u=0;u<n+Math.ceil((r-s)/t);u++){this.push(0,0,l-u*t);const d=a.length;for(const m of tt)e(this,m,u%n,l);this.pop();let h=o[u];for(let m=d;m<a.length;m++)h+=a[m].getAttribute("position").count;o.push(h)}this.baking=void 0;const c=new mn(Qg(a),this.terrain);c.frustumCulled=!1,c.renderOrder=1,this.scene.add(c),this.strips.push({mesh:c,step:t,count:n,offsets:o,near:s,far:r})}scenery(e){if(!this.software)return d_(this,e);for(const{mesh:t,step:n,count:s,offsets:r,near:a,far:o}of this.strips){const l=gn(e+a,n*s)-a,c=r[Math.ceil((l+a)/n)],u=r[Math.ceil((l+o)/n)];t.position.z=l,t.geometry.setDrawRange(c,u-c)}}transform(e,t,n,s,r,a,o=0,l=0,c=0){return this.q.setFromEuler(this.rotation.set(o,l,c)),this.matrix.compose(this.center.set(e,t,n),this.q,this.size.set(s,r,a)).premultiply(this.stack[this.depth])}push(e,t,n,s=0,r=0,a=0,o=1){const l=this.transform(e,t,n,o,o,o,s,r,a);this.stack[++this.depth].copy(l)}pop(){this.depth--}part(e,t,n,s,r,a,o,l,c=0,u=0,d=0){const h=this.transform(n,s,r,a,o,l,c,u,d);if(this.baking){const b=e.geometry,g=b.index?b.toNonIndexed():b.clone();g.applyMatrix4(h);const p=g.getAttribute("position").count,S=new pt(new Float32Array(3*p),3),A=this.color.setHex(t,dn);for(let E=0;E<p;E++)S.setXYZ(E,A.r,A.g,A.b);g.setAttribute("color",S),this.baking.push(g);return}const m=this.camera.position.z-h.elements[14],_=Math.max(a,o,l)<m*(this.software?.025:.016);(m>(this.lowDetail?21:36)||_)&&(e===this.round?e=_||m>58?this.post:this.box:e===this.ball?e=this.stone:e===this.tube?e=this.cactus:e===this.point?e=this.tuft:e===this.box&&_&&(e=this.post)),e.append(h,this.color.setHex(t,dn))}rod(e,t,n,s,r,a,o,l,c=this.tube){this.direction.set(a-n,o-s,l-r);const u=this.direction.length();u<1e-4||(this.q.setFromUnitVectors(u_,this.direction.normalize()),this.center.set((n+a)/2,(s+o)/2,(r+l)/2),this.matrix.compose(this.center,this.q,this.size.set(t*2,u,t*2)).premultiply(this.stack[this.depth]),c.append(this.matrix,this.color.setHex(e,dn)))}addPlane(){const e=new mn(this.quad,new fu({transparent:!0,depthWrite:!1}));return e.visible=e.matrixAutoUpdate=!1,this.planes.push(e),this.scene.add(e),e}plane(e,t,n,s,r,a,o=0,l=1,c=16777215,u=!1,d=!1,h=0){const m=e===this.shadeMap?this.shades:e===this.glowMap?this.lights:u&&e===this.symbol("star")?this.sparks:null;if(m){const p=this.transform(t,n,s,r,a,1,o,0,h);m.append(p,this.color.setHex(c,dn),l);return}const _=this.planes[this.used++]??this.addPlane();_.visible=!0,_.matrix.copy(this.transform(t,n,s,r,a,1,o,0,h)),d&&_.matrix.premultiply(this.camera.matrixWorld),_.matrixWorldNeedsUpdate=!0,_.material.map=e;const b=!e.userData.gate;_.material.fog!==b&&(_.material.fog=b,_.material.needsUpdate=!0);const g=e===this.sand||e===this.road;_.material.transparent=!g,_.material.depthWrite=g,_.material.opacity=u?l*At((89+_.matrix.elements[14])/41):l,_.material.color.setHex(c,dn),_.material.blending=u?Es:Ci,_.material.depthTest=!d,_.renderOrder=g?e===this.road?3:4:d?6:u?4:2}symbol(e){let t=this.maps.get(e);return t||this.maps.set(e,t=c_(e)),t}label(e,t,n="callout"){const s=n+t+e;let r=this.maps.get(s);return r||(r=l_(e,n,t),n==="gate"&&(r.userData.gate=!0),n!=="finish"&&(r.minFilter=Wt,r.generateMipmaps=!1),this.maps.set(s,r)),r}bolt(e,t,n,s,r,a,o){const l=this.boltStart.set(e,t,n).applyMatrix4(this.camera.matrixWorldInverse),c=this.boltEnd.set(s,r,a).applyMatrix4(this.camera.matrixWorldInverse);if(l.z>=-.2||c.z>=-.2)return;const u=At(6.8/(-l.z-c.z),.15,.26);l.multiplyScalar(-10/l.z),c.multiplyScalar(-10/c.z);const d=c.x-l.x,h=c.y-l.y,m=this.transform((l.x+c.x)/2,(l.y+c.y)/2,-10,Math.hypot(d,h)+u*.12,u,1,0,0,Math.atan2(h,d)).premultiply(this.camera.matrixWorld);this.bolts.append(m,this.color.setRGB(1,1,1),o)}glow(e,t,n,s,r,a){this.plane(this.glowMap,e,t,n,s,s,0,a,r,!0)}shadow(e,t,n,s,r=.63){this.plane(this.shadeMap,e,.018,t,n,s,-Je,r,2365482)}mist(e,t,n,s,r,a){this.takeParticle()&&this.plane(this.shadeMap,e,t,n,s,s,0,a,r)}takeParticle(){return this.particlesLeft===0?!1:(this.particlesLeft--,!0)}begin(e,t){this.particlesLeft=this.software?32:110,this.used=0;for(const s of this.batches)s.reset();const n=this.camera.aspect;this.sky.repeat.x=Math.min(.74,n*.373),this.sky.offset.x=.33-this.sky.repeat.x*.5+e*.003,this.road.offset.y=gn(t/8,1),this.sand.offset.y=gn(t/20,1),this.plane(this.sand,0,-.047,-70,104,160,-Je),this.plane(this.road,0,0,-70,10.4,160,-Je)}end(){for(const e of this.batches)e.flush();for(let e=this.used;e<this.planes.length;e++)this.planes[e].visible=!1}dispose(){for(const e of this.batches)e.dispose();for(const e of this.planes)e.material.dispose();for(const e of[this.road,this.sky,this.sand,this.glowMap,this.shadeMap,this.boltMap,...this.maps.values()])e.dispose();this.quad.dispose(),this.backdrop.dispose(),this.outline.dispose(),this.paint.dispose(),this.lambert.dispose(),this.terrain.dispose();for(const e of this.strips)e.mesh.geometry.dispose();this.scene.clear()}}function Eo(i,e,t,n,s=1/0){const r=i.lowDetail,a=143+t*19+e*97,o=n+e*3,l=17+$e(a)*6,c=5+10.5*$e(a+1);for(let u=0;u<3;u++){const d=e*(l+(u===1?-4:u===2?5:0)),h=u===0?15:u===1?8:13;if((o+i.camera.position.z+h)*s<Math.abs(d)-h*.68-3)continue;const m=c*(u===0?1:u===1?.32+.49*$e(a+3):1.52),_=$e(a+u+5)*.92;if(o>62||r&&(u===2||o>46)){i.part(i.mesa,u===2?14383167:14248760,d,m*.5-.3,-o+u*2,h*.77,m+.6,h*(u===0?1.29:.91),.03,_,e*.068);continue}let b=-.4;const g=Jg[$e(a+u)<.52?0:1];for(let p=0;p<g.length;p++){if(r&&p%2===1)continue;const S=m*(jg[p]+(p<3?.1*($e(a+p)-.5):0)),A=h*(1-p*.114);i.part(i.mesa,g[p],d+e*p*.14,(b+S)/2,-o+u*2,A,S-b+.12,A*(u===0?1.6:.94),.02,_,e*(.012+$e(a)*.064)),b=S}}}function Tr(i,e,t,n){const s=i.lowDetail,r=t*43+e*145;if(t%7<4&&n<(s?34:56)){const o=e*8.95;if(i.part(i.post,8471591,o,.61,-n,.24,1.35,.25,0,0,.04),i.part(i.post,15314792,o,1.27,-n,.27,.09,.28),t%7!==3)for(let l=0;l<2;l++)i.part(i.post,11956286,o-e*.15,.38+.54*l,-n-2,.14,.21,4.14)}const a=e*(6.25+2.1*$e(r));if(t%3===(e<0?1:2)){const o=1.7+$e(r+4)*2.3;i.push(a,-.07,-n,0,$e(r)*.55,e*.056,o);const l=n>(s?18:36)?i.post:i.cactus;for(const c of Bu){const u=c?.19+$e(r+c)*.26:.98,d=c===1?.32:c?.52:0,h=c?.099:.145,m=c*.184;c&&i.part(l,5408054,m/2,d,0,.093,.208,.093,0,0,Je),i.part(l,6003258,m,d+u/2,0,h,u,h),l===i.cactus&&i.part(i.stone,8960062,m,d+u,0,h*.87,h,h*.87),n<34&&i.part(i.post,11784017,m-.012,d+u/2,h*.45,.015,u*.94,.01)}i.pop(),!i.software&&n<48&&i.shadow(a,-n,1.4,.86,.33)}if(!(n>(s?32:59))){for(let o=0;o<(n>49||s&&n>14?1:4);o++){const l=.28+$e(r+o+14)*(o===0?2.9:o===1?1.1:.24),c=e*(o===0?10.8:5.75+$e(r+o+7)*2.9);i.part(i.stone,e_[o],c,l*.18-.08,-n-o*.97,l*1.45,l,l*1.2,.2,$e(r+o),.15)}if(n<(s?18:38))for(let o=-3;o<=3;o+=s?2:1){const l=(.3+$e(r+o)*.49)*(1-Math.abs(o)*.11);i.part(i.tuft,o%2?9932852:12951610,a+.28+o*.072,l*.41-.07,-n-2.35,.12,l,.12,$e(r+o)-.5,0,-o*.33)}}}function d_(i,e){const t=Math.tan(i.camera.fov*Nt/360)*i.camera.aspect,n=i.camera.position.z;for(const s of tt){for(let r=0;r<14;r++){const a=gn(r*10+24-e+s*3,140)-24;a<-14||a>So||a+n<=0||Eo(i,s,r,a-s*3,t)}for(let r=0;r<28;r++){const a=gn(r*4-e+10,112)-10;a<-14||a>(i.lowDetail?60:So)||a+n<=0||(n+a+5)*t<3.25||Tr(i,s,r,a)}}}function f_(i,e){if(!(e<-6||e>(i.software?Ou:So))){i.push(0,0,-e);for(const t of tt){const n=t*5.73;i.part(i.box,ft,n,.63,0,1.47,1.26,1.38);for(const s of tt){i.part(i.box,Tt,n+.47*s,3.64,0,.24,7.25,.59);for(let r=1;r<6;r++)i.part(i.box,ft,n,r+.53,0,.13,1.44,.19,0,0,s*.78)}i.part(i.box,pn,n,7.19,0,1.55,.31,1.27),i.plane(i.symbol("flag"),t*4.14,6.16,.36,1.74,1.74)}i.part(i.box,On,0,6.16,0,10.48,1.83,.56),i.plane(i.label("FINISH / BOSS",Mt,"finish"),0,6.16,.37,6.71,1.74);for(let t=-3;t<=3;t++)i.plane(i.symbol("flag"),t*1.47,.021,0,1.47,1.47,-Je);i.pop()}}function p_(i,e,t){const n=kn(e);i.plane(i.symbol("curtain"),n,.014,-16,1.87,26,-Je,.145,16764010,!0);for(let s=0;s<3;s++)i.plane(i.symbol("chevron"),n,.024,-9.15-s*2.06,1.167,1.373,-Je,.89-s*.239,16772765);for(const s of tt)for(let r=0;r<6;r++){const a=gn(t,4),o=5.7+4*r-a;i.rod(16768896,.032,n+s*.921,.034,-o,n+s*.921,.034,-o-1.6,i.flare)}}function Hu(i,e){i.push(0,0,0,0,0,e),i.part(i.tube,os,0,0,0,.88,.084,.88,Je);for(let t=0;t<12;t++){const n=t*Cn/12;i.part(i.box,Tt,Math.sin(n)*.44,Math.cos(n)*.44,0,.17,.2,.067,0,0,.51-n)}i.part(i.tube,ft,0,0,0,.48,.104,.48,Je),i.part(i.tube,at,0,0,0,.25,.15,.25,Je),i.pop()}function m_(i,e,t,n,s,r){i.push(0,2.047,-.176),i.part(i.tube,ft,0,0,0,.86,.12,.86),i.part(i.tube,pn,0,.11,0,.64,.12,.64),i.part(i.box,Tt,0,.26,0,.34,.24,.32),i.push(0,.48,.21*n,.045+n*.18,-.26+.128*Math.sin(t*1.8),0,1.12+.32*r);const a=i_[e];if(e<=2){const o=e===2;i.part(i.round,9454114,0,-.088,.416,.25,.47,.29,-.55),i.part(i.round,pn,0,.01,.11,o?.85:.53,.43,.69),i.part(i.round,ft,0,.02,.22,o?.68:.37,.33,.55);for(const l of o?t_:bo)i.part(i.tube,Tt,l,.06,-.43,.263,a+.23,.263,Je),i.part(i.tube,ft,l,.06,-a+.133,.327,.291,.327,Je),i.part(i.tube,os,l,.06,-a+.025,.34,.065,.34,Je),i.part(i.tube,at,l,.06,-.28,.325,.13,.325,Je),i.part(i.tube,Tt,l,.05,.506,.172,.09,.172,Je);if(i.part(i.box,at,0,.253,-.026,.098,.105,.42),o){i.part(i.tube,pn,.48,-.045,.05,.49,.61,.49,Je);for(let l=0;l<6;l++)i.part(i.tube,at,.48+.16*Math.cos(l*Cn/6),-.045+.16*Math.sin(l*Cn/6),.07,.117,.64,.117,Je)}}else if(e===3){i.part(i.round,ft,0,-.1,-.19,.84,.39,1.87);for(const o of tt)i.part(i.box,pn,o*.35,.12,-.19,.17,.18,1.87);i.plane(i.symbol("stripes"),0,-.073,.768,.77,.255),i.push(0,.26,-.23,0,-.52,0,1.15),Hu(i,-t*13),i.pop()}else{i.part(i.tube,ft,0,.05,-.39,.641,2.06,.641,Je),i.part(i.tube,pn,0,.05,.42,.8,.32,.8,Je),i.part(i.tube,wn,0,.05,.65,.459,.17,.459,Je);for(let l=0;l<7;l++)i.part(i.tube,l%2?at:wn,0,.05,.15-l*.212,.805-l*.034,.109,.805-l*.034,Je);const o=.68+.12*Math.sin(t*9);i.part(i.ball,wn,0,.05,-a,o,o,o),i.glow(0,.05,.76,1.29,wn,o)}if(s>0){const o=(e===2?2.38:1.79)*Math.sqrt(s),l=e===4?wn:16755493;i.glow(0,.15,-a,o*1.89,l,.93);for(const c of e===2?n_:bo)i.plane(i.symbol("star"),c,.15,-a-.18,o*1.33,o,-.42,1,l,!0,!1,t*8),i.part(i.ball,Mt,c,.06,-a-.29,.42,.42,o*.61)}i.pop(),i.pop()}function g_(i,e,t){const n=e.maxAmmo,s=1.91/n;i.push(0,.91,1.584,-.1),i.part(i.round,Tt,0,0,0,2.071,.695,.205),i.part(i.round,ft,0,.01,.061,1.971,.61,.191);for(let r=0;r<n;r++){const a=(r+.5-n/2)*s;i.part(i.round,1052189,a,.01,.138,s*.88,.518,.128);const o=r===t.spent&&r>=e.ammo?t.shot:0;if(r>=e.ammo&&!o)continue;const l=r>=t.firstNew?t.reload:0,c=o||1+.23*Math.sin(l*Nt),u=s*.74;i.push(a,.33*(o?1-o:l*.36),.222,0,0,0,c),i.part(i.tube,at,0,-.023,0,u,.342,u),i.part(i.tube,pn,0,-.203,0,u*1.09,.066,u*1.09),i.part(i.tube,16771457,0,-.177,0,u*1.09,.023,u*1.09),i.part(i.ball,16638023,0,.135,0,u*.944,.252,u*.943),i.part(i.post,Mt,-.024,.002,u*.502,.025,.25,.012),i.pop(),(o||l)&&i.plane(i.symbol("star"),a,.253,.42,.65,.65,0,o||l,at,!0)}e.ammo&&i.glow((e.ammo-n)*s/2,.09,.368,.88,at,.135),i.pop()}function __(i,e,t,n){const o=pi*e.laneVisualX,l=At(e.laneTilt,-.18,.18),c=e.invulnTimer>0&&Math.sin(32*n)>0,u=i.software?10:14;i.shadow(o+.24,.048,4.35,4.94),i.push(o,0,0,0,l*.35);for(const d of tt){for(const h of bc){const m=1.343*d;i.shadow(m,h,.89,1.57),i.push(m,.579,h,t.spin),i.part(i.tube,wi,0,0,0,1.137,.63,1.137,0,0,Je);for(let _=0;_<u;_++){const b=_*Cn/u;i.part(i.box,3289146,0,Math.cos(b)*.551,Math.sin(b)*.551,.668,.147,.187,b,.155*d)}i.part(i.tube,Tt,d*.331,0,0,.66,.071,.66,0,0,Je),i.part(i.tube,ft,d*.37,0,0,.489,.068,.489,0,0,Je),i.part(i.tube,pn,d*.421,0,0,.216,.092,.216,0,0,Je),i.pop()}i.part(i.tube,ft,0,.5,d*1.117,.209,2.29,.209,0,0,Je)}i.push(0,.099+.024*Math.sin(n*10),0,-.027*t.shot,0,l),i.part(i.round,wi,0,.59,.024,1.96,.613,3.45),i.part(i.round,c?Mt:2450411,0,.924,0,2.238,.68,3.224),i.part(i.round,3900150,0,1.247,-1.225,2.16,.257,1.2),i.part(i.round,1981066,0,1.204,.209,1.916,.32,1.78),i.part(i.round,ft,0,.466,1.649,2.53,.245,.293),i.part(i.round,Tt,0,.517,1.739,2.31,.115,.189),i.part(i.round,Tt,0,.515,-1.789,2.31,.182,.19);for(const d of tt){for(const m of bc)i.part(i.round,1981066,1.187*d,1.142,m,.718,.211,1.169),i.part(i.round,c?at:3900150,1.182*d,1.226,m,.738,.22,1.157),i.part(i.round,8111103,1.259*d,1.331,m,.356,.049,.832);i.part(i.round,2450411,1.174*d,.924,1.486,.347,.696,.37),i.part(i.round,wi,1.169*d,.948,1.665,.271,.56,.107),i.part(i.round,16721468,1.169*d,.951,1.728,.184,.44,.08),i.part(i.round,16757282,1.169*d,1.048,1.771,.154,.17,.052),i.glow(1.169*d,.941,1.84,.636,16730899,.66),i.part(i.tube,os,.783*d,.39,1.629,.236,.652,.236,Je),i.part(i.tube,On,.783*d,.389,1.965,.164,.03,.164,Je),i.part(i.box,Tt,.409*d,.482,1.841,.116,.247,.11),i.part(i.round,wi,.447*d,1.327,.418,.66,.55,.38,-.137),i.part(i.round,7360582,.447*d,1.462,.474,.412,.193,.266);const h=d*.854;i.rod(Tt,.078,d*.92,1.232,1.348,h,1.95,.461),i.rod(Tt,.077,h,1.95,.461,h,1.95,-.725),i.rod(ft,.071,h,1.95,-.725,d*.939,1.249,-1.116),i.rod(ft,.063,h,1.95,.461,h,1.223,.412);for(const m of yc)i.part(i.ball,os,h,1.95,m,.165,.165,.165)}for(const d of yc)i.rod(Tt,.077,-.854,1.95,d,.854,1.95,d);i.push(.493,1.681,.244,0,-1.202),i.part(i.ball,12810825,0,0,0,.524,.538,.513),i.part(i.tube,On,0,.04,0,.547,.106,.556);for(const d of tt)i.part(i.ball,16746260,d*.18,.053,-.184,.242,.219,.253);i.part(i.ball,wi,0,.176,.03,.566,.258,.58),i.part(i.round,2450411,0,.139,.263,.476,.084,.361),i.pop(),i.part(i.round,1981066,0,1.976,-.128,.944,.08,.798),i.part(i.round,wi,0,1.256,1.053,1.594,.109,.417),i.part(i.round,ft,0,1.362,1.048,.96,.246,.367);for(const d of tt)i.part(i.box,Tt,d*.309,1.386,1.052,.083,.232,.388),i.part(i.round,6661119,d*1.164,1.302,1.483,.273,.043,.172);if(g_(i,e,t),m_(i,e.weaponTier,n,Math.max(t.shot,At(e.recoilTimer/.14)),Math.max(t.shot,At(e.muzzleFlashTimer/.12)),t.evolve),e.hp<e.maxHp)for(const d of tt){i.glow(d*1.1,1.302,-1.598,1,16750848,.55+.37*Math.sin(14*n));for(let h=0;h<3;h++){const m=gn(n*1.45+h/3+d*.32,1);i.mist(d*(1.14+.2*m),1.33+m,-1.29+m,.22+.45*m,3814209,.51*(1-m))}}c&&i.glow(0,1.16,2.01,4,Mt,.43),i.pop(),i.pop()}function x_(i,e,t){const n=e.kind==="boss",s=e.kind!=="zombie",r=e.hitFlash>0?Mt:s?6065966:7780412,a=s?8498231:10016071,o=n?2.4:s?1.45:1,l=Math.sin(t*(n?5:8)),c=Math.abs(l)*(n?.17:.092);i.shadow(.24*o,-.07,2.22*o,1.3*o),i.push(0,0,0,0,0,0,o);for(const u of tt)i.push(u*.213,.704+c,0,l*.54*u),i.part(i.round,3031398,0,-.23,0,.319,.531,.354),i.part(i.ball,r,0,-.514,0,.27,.33,.28),i.part(i.round,s?wi:5714731,0,-.628,.109,.374,.226,.542),i.pop();i.push(0,c,0,.086,.09*l,.067*l),i.part(i.round,r,0,1.044,0,.706,.83,.478),i.part(i.round,4400950,0,.762,0,.816,.187,.586),i.part(i.box,pn,0,.782,.303,.223,.172,.06);for(const u of tt){i.part(i.round,s?ft:8865075,.273*u,1.133,0,.305,.71,.596,0,0,-.08*u),i.part(i.point,s?ft:8865075,.323*u,.782,.236,.189,.212,.124,Nt),i.push(u*.481,1.284,0,-.166+.331*l*u,u*.445,0);const d=s?.425:.264;if(i.part(i.round,r,0,0,.344,d,d,.842),i.part(i.round,a,0,0,.79,d*1.21,d*1.26,d*1.21),s){i.part(i.ball,Tt,0,.035,.08,.618,.613,.615),i.part(i.point,os,u*.241,.38,.129,.235,.525,.223,0,0,-u*.551),i.part(i.point,Tt,u*.34,.145,.074,.15,.417,.17,0,0,-u*1.189),i.part(i.box,ft,0,-.013,.677,.532,.557,.182);for(let h=-1;h<=1;h++)i.part(i.ball,n?at:Tt,.125*h,.135,1.024,.097,.099,.057);i.part(i.tube,ft,0,0,.527,.52,.23,.52,Je)}i.pop()}i.push(0,1.841,.102,-.17,.062*l,-.117*l),i.part(i.round,r,0,0,0,1.117,.946,.918),i.part(i.round,a,0,-.298,.271,.841,.45,.504),i.part(i.round,4594985,0,-.271,.53,.659,.266,.085,0,0,-.1);for(const u of tt)i.part(i.ball,r,u*.555,-.117,0,.218,.271,.225),i.part(i.box,Mt,.174*u,u>0?-.241:-.319,.587,.114,.128,.06),i.part(i.ball,On,.264*u,.041,.438,.482,.506,.194),i.part(i.ball,n?16732962:16775355,.264*u,.04,.486,.426,.448,.198),i.part(i.ball,n?at:On,.239*u,.051,.582,.146,.185,.089),s&&i.part(i.box,On,.241*u,.229,.595,.547,.098,.085,0,0,.367*u),n&&i.glow(u*.262,.045,.727,.898,16729097,.92);if(s){i.part(i.ball,Tt,0,.354,0,1.242,.892,1.131),i.part(i.tube,ft,0,.338,0,1.348,.174,1.261);for(let u=-2;u<=2;u++)i.part(i.ball,n?at:os,Math.sin(u*.48)*.643,.348,Math.cos(u*.48)*.648,.111,.111,.111);if(n)for(const u of tt)i.part(i.point,Mt,u*.647,.682,0,.33,.974,.382,0,0,-u*.602),i.part(i.tube,pn,u*.53,.501,0,.376,.152,.381,0,0,-u*.602)}else i.part(i.tube,8732708,0,.437,0,1.527,.106,1.334,-.065,0,-.082),i.part(i.round,10310962,0,.573,0,.93,.33,.83,0,0,-.082),i.part(i.box,at,0,.518,.415,.145,.145,.057,0,0,.74);if(i.pop(),i.pop(),e.kind==="brute"&&e.hp<e.maxHp){const h=At(e.hp/e.maxHp);i.part(i.round,On,0,3.02,0,1.47+.1,.308,.111),i.part(i.box,On,0,3.02,.073,1.47,.228,.041),h>0&&i.part(i.box,16724273,-1.47*(1-h)*.5,3.02,.124,1.47*h,.182,.055),i.part(i.box,On,0,3.02,.177,.056,.205,.06)}i.pop()}function v_(i,e,t){i.shadow(.1,0,2.14,1.65),i.part(i.gem,pn,0,.154,0,1.942,.308,1.886),i.part(i.gem,at,0,.318,0,1.781,.14,1.754);for(const n of Bu){const s=e*.633+.2;if(i.push(.483*n,n?.236:.411+.075*Math.sin(e*3),n?.223:0,0,s,0,n?.38:1),i.part(i.shard,16753683,0,.251,0,1.21,.53,1.21,Nt),i.part(i.gem,16498468,0,1.391,0,1.21,1.772,1.21),i.part(i.shard,16707722,0,2.616,0,.922,.716,.922),!n||t<22)for(let r=0;r<6;r++){const a=r*Cn/6,o=(r+1)*Cn/6,l=Math.sin(a),c=Math.cos(a);i.rod(16775075,.017,l*.608,.512,c*.608,l*.467,2.274,c*.467,i.flare),i.rod(Mt,.018,l*.467,2.274,c*.467,0,2.972,0,i.flare),i.rod(Mt,.014,l*.467,2.274,c*.467,Math.sin(o)*.467,2.274,Math.cos(o)*.467,i.flare)}i.pop()}if(i.glow(0,1.79,.693,4.419,16759831,.324+.103*Math.sin(4*e)),i.glow(0,.48,.806,2.42,16763978,.647),t<46)for(let n=0;n<5;n++){const s=n*Cn/5+1.7*e,r=.174+.192*$e(n);i.plane(i.symbol("star"),.957*Math.cos(s),1.796+1.38*Math.sin(s*2),Math.sin(s),r,r,0,.947,16774542,!0)}t<28&&t>=0&&i.plane(i.label("RICOCHET +2",16768065),0,3.89,0,3.534,.72,0,At((28-t)/5))}function M_(i,e,t,n,s){const r=e?16759590:2278750;i.shadow(.15,0,2.54,2.036),i.push(0,.949+.081*Math.sin(3*t),0),i.part(i.round,e?10113320:1205043,0,0,0,1.649,1.449,1.457);for(const a of tt){i.part(i.box,r,0,a*.692,0,1.756,.164,1.558),i.part(i.box,r,a*.736,0,0,.161,1.538,1.542),i.part(i.box,r,0,.766,0,1.831,.093,.177,0,a*.668);for(const o of tt)i.part(i.round,e?at:4906624,a*.732,o*.637,.733,.32,.293,.267),i.part(i.ball,ft,a*.73,o*.637,.864,.105,.105,.065)}if(e?(i.part(i.box,pn,0,.159,0,1.704,.136,1.548),i.part(i.round,at,0,0,.811,.485,.539,.236),i.part(i.ball,On,0,0,.93,.167,.219,.099),i.plane(i.symbol("upgrade"),0,1.647,.084,1.545,1.454)):(i.plane(i.symbol("ammo"),0,-.016,.771,1.052,.983),n<25&&i.plane(i.label("+"+(s||4)+" AMMO",yo),0,1.491,0,2.764,.821)),i.glow(0,.546,.788,3.218,e?at:4456295,.351),n<53)for(let a=0;a<6;a++){const o=gn(a/6+t*.481,1);i.mist(.856*Math.sin(t*2.93+a),.57+o*2.12,-.516,.44+.79*o,7667555,.622*(1-o))}i.pop()}function S_(i,e,t,n){i.shadow(0,0,3.446,1.154);for(const l of tt)i.part(i.round,165063,l*1.368,1.457,0,.361,2.932,.569),i.part(i.round,ft,l*1.372,.275,0,.552,.55,.768),i.part(i.round,3718648,l*1.112,2.918,0,.388,.946,.524,0,0,l*.812),i.part(i.box,wn,l*1.348,1.591,.31,.115,1.924,.087),i.glow(l*1.298,1.556,.45,1.57,3332095,.541);const s=2*(n+i.camera.position.z)*Math.tan(i.camera.fov*Nt/360)/i.viewportHeight,r=Math.max(4.8,(e===2?139:112)*s),a=Math.max(1.36,29*s),o=2.72+a/2;i.part(i.round,988970,0,o,0,r+.08,a+.08,.542),i.plane(i.label("T"+e+" "+zr[e],Mt,"gate"),0,o,.316,r,a);for(let l=0;l<3;l++){const c=gn(t*.736+l/3,1);i.plane(i.symbol("chevron"),0,c*2.6+.116,.268,1.118,.58,0,Math.sin(Nt*c),11663871,!0)}i.plane(i.symbol("curtain"),0,1.452,0,2.481,2.904,0,.61+.12*Math.cos(5*t),3718648,!0)}function b_(i,e,t,n){const s=e.z-t,r=n+e.animPhase,a=i.software?e.kind==="evo_gate"?Ou:Fu:Nu;if(!(!e.alive||s<-1.5||s>a)){if(i.push(kn(e.lane),0,-s),s>(i.lowDetail?32:52)&&(e.kind==="zombie"||e.kind==="brute")){const o=e.kind==="brute",l=o?6065966:7780412;i.push(0,.06*Math.sin(r*8),0,0,0,0,o?1.45:1),i.part(i.post,3031398,0,.38,0,.671,.76,.5),i.part(i.post,o?ft:8865075,0,1.12,0,.84,.8,.58),i.part(i.post,l,0,1.866,.15,1.11,.972,.85),i.part(i.post,o?Tt:8732708,0,2.341,.16,1.309,.33,1.034);for(const c of tt)i.part(i.post,l,c*.654,1.31,.35,.376,.381,.922),i.part(i.stone,Mt,c*.236,1.957,.59,.356,.365,.111);i.pop(),i.pop();return}switch(e.kind){case"boss":case"zombie":case"brute":x_(i,e,r);break;case"crystal":v_(i,r,s);break;case"ammo_crate":case"weapon_crate":M_(i,e.kind==="weapon_crate",r,s,e.value);break;case"evo_gate":S_(i,At(e.value||2,2,4),r,s);break;case"barrel":i.shadow(.099,0,1.955,1.782),i.part(i.tube,Ec,0,.961,0,1.326,1.924,1.326);for(const o of s_)i.part(i.tube,9642784,0,o,0,1.407,.121,1.407),i.part(i.tube,16732980,0,o+.041,0,1.415,.053,1.415);i.part(i.tube,at,0,.965,0,1.337,.789,1.337),i.part(i.tube,ft,.34,1.95,0,.242,.082,.242),i.plane(i.symbol("fire"),0,.981,.691,.839,.836),i.glow(.319,1.822,.55,.754,16756566,.416+.314*Math.sin(4*r));break;case"barricade":i.shadow(.098,0,3.11,1.063);for(const o of tt){for(const l of tt)i.part(i.box,9719847,o*.94,.826,l*.217,.227,1.785,.218,-l*.327);i.part(i.tube,Ec,o*.938,1.852,0,.32,.281,.32),i.glow(o*.938,1.917,.171,.686,16725270,.693+.282*Math.sin(r*5))}for(const o of r_){i.part(i.box,6041636,0,o,.303,2.686,.565,.218),i.plane(i.symbol("stripes"),0,o,.435,2.595,.485);for(const l of tt)i.part(i.ball,Tt,l*1.199,o,.458,.133,.136,.079)}break}e.hitFlash>0&&i.glow(0,1.54,1.141,4.04,Mt,At(e.hitFlash*9)),i.pop()}}const y_=[["ammo_crate",0,3],["crystal",2,6],["zombie",0,12],["zombie",1,14],["barrel",2,16],["evo_gate",0,23]].map(([i,e,t])=>({kind:i,lane:e,z:t,value:i==="evo_gate"?2:4,hp:1,maxHp:1,id:String(t),alive:!0,hitFlash:0,animPhase:t}));function E_(i,e,t){const n=.117*t;i.rod(wn,n*1.956,e,2.565,-1.49,e,1.224,-52,i.flare),i.rod(Mt,n,e,2.716,-1.49,e,1.379,-52,i.flare);for(let s=0;s<6;s++){const r=s*7+3,a=(.927+.39*Math.sin(t*9+s))*t;i.part(i.ring,s%2?wn:at,e,2.56-r*.026,-r,a,a,1),i.glow(e,2.57-r*.026,-r,3*t,wn,.719)}}function T_(i,e,t){for(const n of e.projectiles){if(!n.alive||n.tier===4)continue;const s=n.z-e.z,r=kn(n.lane),a=Bn(2.51,1.28,At(s/19));if(n.tier===3)i.push(r,a,-s,-.762,.14,0,1.29),Hu(i,t*27),i.glow(0,0,.13,2.07,at,.62),i.pop();else for(const o of n.tier===2?tt:bo){const l=r+o*(.212+s*.014);i.rod(o?16744979:at,o?.153:.081,l,a,-s,l,a+.119,-s+2.38,i.flare),i.part(i.ball,Mt,l,a,-s,.239,.242,.769),i.glow(l,a,-s+.493,o?1.96:1.428,16756515,.91)}}}const Lc=[3,6,14,19];function A_(i,e,t,n){const s=e.type==="crystal_ricochet",r=e.arcPoints,a=At((.364-n)*5),o=s?16758037:wn;let l=kn(r?.[0]?.lane??e.lane),c=s?.731:1.548,u=t-(r?.[0]?.z??e.z);for(let d=1;d<(r?.length||Lc.length+1)&&!(n<(d-1)*.018);d++){const h=l,m=c,_=u,b=kn(r?.[d]?.lane??(d%2?0:2)),g=r?.[d]?.z??e.z+Lc[d-1],p=s?.731+At((g-e.z)/23)*3.368:1.548;for(let S=1;S<=5;S++){const A=Bn(h,b,S/5),E=Bn(m,p,S/5)+(S===5?0:($e(d*10+S+Math.floor(32*n))-.5)*.63),w=Bn(_,t-g,S/5);s?i.bolt(l,c,u,A,E,w,a):(i.rod(o,.149*a,l,c,u,A,E,w,i.flare),i.rod(Mt,.066*a,l,c+.092,u+.106,A,E+.092,w+.106,i.flare)),i.glow(A,E,w+.149,1.82,o,.32*a),l=A,c=E,u=w}i.plane(i.symbol("star"),l,c,u+.147,2.36,2.36,0,.8*a,Mt,!0)}}const fr=[4.9,6.2,7.4];class w_{constructor(){J(this,"slots",[null,null,null]);J(this,"labels",new Map);J(this,"point",new F)}reset(){this.slots.fill(null);for(const e of this.labels.values())e.remove();this.labels.clear()}show(e,t){const{ev:n}=e;let s=t?0:1;for(let r=0;r<this.slots.length;r++){const a=this.slots[r];if(a){if(a.age>=1){this.slots[r]=null;continue}a.ev.type===n.type?(n.time-a.ev.time<=.22+1e-9&&(n.type==="ammo_pickup"?(e.value+=a.value,e.caption="+"+e.value+" AMMO"):n.type==="barrel_explode"&&(e.value=Math.max(a.value,e.value),e.caption="BOOM! x"+e.value)),this.slots[r]=null):!t&&(Math.abs(fr[r]-fr[1])<1.2||Math.abs(kn(a.ev.lane)-kn(n.lane))<3.5)&&(s=2)}}if(s&&this.slots[s]){const r=3-s;if(!this.slots[r])s=r;else{if(n.type==="lane_switch")return;this.slots[s]?.ev.type==="crystal_ricochet"&&(s=r)}}this.slots[s]=e}draw(e,t,n,s,r){let a=0;for(let M=0;M<this.slots.length;M++){const L=this.slots[M];L&&L.age<1?a++:this.slots[M]=null}for(const[M,L]of this.labels)this.slots.includes(M)||(L.remove(),this.labels.delete(M));if(!a)return;const o=e.camera,l=o.aspect<.85;let c=1/0;for(const M of t.entities)M.kind==="boss"&&M.alive&&(c=M.z-t.z);const u=c<=50,d=u||t.tutorial.active||document.getElementById("crate-hint")?.hidden===!1,h=n<=840||s<=580,m=d&&!l&&n>=740,_=!d&&n>=(h?780:1024);let b=(1-this.point.set(0,o.position.y,-10).project(o).y)*s/2-7,g=12;const p=n-12,S=h?108:135;let A=_?12:S;if(m){if(A=h?66:88,g=n/2+(h?184:230),u){const M=this.point.set(3.7,8.6,.25-c).project(o);g=Math.max(g,(1+M.x)*n/2+10)}}else if(d&&(A=n<=640?166:n<=840?174:208),c<=Nu)for(const M of tt){const L=this.point.set(M*3.7,8.6,.25-c).project(o);b=Math.min(b,(1-L.y)*s/2-8)}const E=!d&&b-A>=s*.166,w=Math.min(s*(l?.063:.078),(b-A)/(E?3:a));if(w<12||p<=g){for(const M of this.labels.values())M.hidden=!0;return}const y=20*Math.tan(o.fov*Nt/360)/s;let f=0;for(let M=0;M<this.slots.length;M++){const L=this.slots[M];if(!L)continue;const R=u?Math.max(6.8,fr[M]):fr[M],U=this.point.set(kn(L.ev.lane),R,-Math.max(3,L.ev.z-t.z)).project(o),N=b-((E?M:f++)+.5)*w,D=w*(.78+.085*Math.sin(At(L.age*6)*Nt)),k=(w-D)/2,V=At((1-U.y)*s/2,N,N+k)-k*L.age,Q=_&&V-D/2<S,H=Q?h?412:505:g,K=Q?n-(h?220:278):p,W=Math.min(K-H,D*L.caption.length/2.17*(l?.78:1)),j=At((1+U.x*(M?.35:1))*n/2,H+W/2,K-W/2),fe=e.label(L.caption,L.color),xe=At((1-L.age)*4);if(e.software){const Pe=fe.image;this.labels.has(L)||(Pe.style.cssText="inset:0 auto auto 0;width:auto;height:auto;pointer-events:none;transform-origin:0 0;will-change:transform,opacity",Pe.setAttribute("aria-hidden","true"),r.after(Pe),this.labels.set(L,Pe)),Pe.hidden=!1,Pe.style.transform=`translate(${j-W/2}px,${V-D/2}px) scale(${W/Pe.width},${D/Pe.height})`,Pe.style.opacity=String(xe)}else e.plane(fe,(j-n/2)*y,(s/2-V)*y,-10,W*y,D*y,0,xe,16777215,!1,!0)}}}function zu(i,e,t,n,s){const r=t/.631;if(!(r>=1)){i.software&&(s=Math.ceil(s*.4));for(let a=0;a<s;a++){const o=e.id*41+a,l=a*2.4,c=(.7+$e(o+1)*3.096)*Math.sqrt(r),u=1.292+t*(2.989+$e(o)*8.154-t*16);if(u<0)continue;if(!i.takeParticle())break;const d=(.085+$e(o+8)*.223)*(1-r);i.part(i.post,a%3?n:Mt,Math.cos(l)*c,u,Math.sin(l)*c,d,d*1.94,d,t*15,l,t*19+a)}}}function R_(i,e,t){if(t>.82)return;const n=t/.82,s=Math.sin(Math.sqrt(n)*Nt);for(let r=0;r<9&&i.takeParticle();r++){const a=Cn*r/9,o=(r%2?2.6:1.973)*Math.sqrt(n),l=(1.47+.97*$e(r))*s,c=1.025+n*(1.871+3.473*$e(r+7));i.part(i.stone,n<.36?16741143:r%2?4272698:6443095,Math.cos(a)*o,c,Math.sin(a)*o,l,l*1.14,l,a,n*4)}if(n<.55){const r=1-n/.55;i.part(i.ball,16757782,0,1.669,.543,4.085*s,4.23*s,3.018*s),i.part(i.ball,Mt,0,1.632,1.535,3.091*s,3.012*s,2.234*s),i.glow(0,1.685,2.748,7.5,16746276,.55*r),i.plane(i.symbol("star"),0,1.721,2.679,6*s,6*s,0,.67*r,at,!0)}zu(i,e,t,7091505,24)}function C_(i,e,t){const{ev:n,age:s}=e,r=kn(n.lane),a=t.z-n.z;if(s<.364&&(n.arcPoints?.length||n.type==="crystal_ricochet")&&A_(i,n,t.z,s),n.type==="fire"){n.tier===4&&s<.221&&E_(i,r,Math.sqrt(1-s/.221)),n.tier===2&&s<.624&&i.part(i.tube,at,r+.63+s*3.16,2.62+s*(4.9-14*s),a*.472,.129,.347,.129,s*17,0,s*24);return}const o=n.type==="weapon_evolve";if(i.push(o?t.laneVisualX*pi:r,0,o?0:a),n.type==="barrel_explode"||n.type==="kill_boss"?R_(i,n,s):n.type!=="lane_switch"&&zu(i,n,s,e.color,n.type==="crystal_ricochet"?28:13),s<.38&&(o||n.type==="crystal_ricochet"||n.type==="kill_boss")){const l=.5+8.54*Math.sqrt(s/.38);i.part(i.ring,at,0,o?2.209:.328,0,l,l,1,-Je),i.glow(0,2.26,0,4.6,at,.38*(1-s/.38))}i.pop()}function L_(i,e,t,n){if(e.phase!=="playing"&&e.phase!=="title")return;const s=i.software?3:5;for(const r of tt)for(let a=0;a<s;a++){const o=gn(t*1.752+a/s+r*.41,1),l=(.265+.893*o)*(1+.62*n),c=e.laneVisualX*pi+r*(1.254+o*(.313+$e(a)*.463));i.mist(c,.105+.321*o,1.401+2.718*o,l,15447933,(.31+n*.41)*(1-o)),a<2&&i.mist(e.laneVisualX*pi+r*.788,.387+o*.253,1.936+o*1.1,.19+.231*o,16772046,.283*(1-o))}}function Pc(){return{spin:0,shot:0,spent:-1,reload:0,firstNew:0,evolve:0}}function P_(){const i=document.createElement("canvas");i.width=i.height=1;const e=i.getContext("webgl2",{powerPreference:"high-performance"});if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info"),n=e.getParameter(t?.UNMASKED_RENDERER_WEBGL??e.RENDERER);return e.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|software|mesa/i.test(n)}class D_{constructor(e){J(this,"isSoftwareGL",P_());J(this,"stage",new Cc(this.isSoftwareGL));J(this,"lost",!1);J(this,"onLoss",()=>{this.lost=!0,this.callouts.reset(),this.stage.dispose()});J(this,"onRestore",()=>{this.stage=new Cc(this.isSoftwareGL),this.lost=!1,this.resize()});J(this,"webgl");J(this,"layers");J(this,"fallback");J(this,"effects",[]);J(this,"callouts",new w_);J(this,"projected",new F);J(this,"car",Pc());J(this,"width",1);J(this,"height",1);J(this,"time",0);J(this,"distance",0);J(this,"lastLevel",-1);J(this,"lastAmmo",-1);J(this,"follow",0);J(this,"trauma",0);J(this,"slide",0);J(this,"slowTime",0);this.canvas=e;const t={alpha:!1,antialias:!this.isSoftwareGL,powerPreference:"high-performance"},n=e.getContext("webgl2",t);n?(this.webgl=new Yg({canvas:e,context:n,...t}),this.webgl.outputColorSpace=dn,this.isSoftwareGL&&(this.layers=document.createElement("style"),this.layers.textContent=`
          #hud :is(#progress, #distance .icon, #lanes div, #score, #tray, #weapon, #armor, #spotlight) {
            will-change: transform;
          }
          #hud #driving :is(#ammo, .track .icon, .coin .icon, #btn-select .icon) { filter: none; }
          #hud #rounds svg:has(use) {
            filter: none;
            box-shadow: inset 0 3px 3px #0009, 0 1px 1px #ffca5d, 0 0 5px #ffb91f80;
          }`,document.head.append(this.layers)),e.addEventListener("webglcontextlost",this.onLoss),e.addEventListener("webglcontextrestored",this.onRestore)):this.fallback=e.getContext("2d")??void 0,this.resize()}resize(){const e=this.canvas.getBoundingClientRect();this.width=Math.max(1,e.width||window.innerWidth),this.height=Math.max(1,e.height||window.innerHeight);const t=Math.min(window.devicePixelRatio||1,2);if(this.webgl){this.webgl.setPixelRatio(this.isSoftwareGL?1:t);const n=this.isSoftwareGL?this.width>=900?.65:.8:1;this.webgl.setSize(Math.round(this.width*n),Math.round(this.height*n),!1)}else this.canvas.width=Math.round(this.width*t),this.canvas.height=Math.round(this.height*t),this.fallback?.setTransform(t,0,0,t,0,0);this.stage.camera.aspect=this.width/this.height,this.stage.viewportHeight=this.height,this.positionCamera()}positionCamera(e=1/0){const t=this.stage.camera,n=At((1.35-t.aspect)/.89),s=At((84-e)/30),r=1.6*(1-n)*s*s*(3-2*s),a=1.65*r,o=Bn(5.49,8.42,n)+r,l=Bn(10.74,15.87,n)+a,c=this.follow*Bn(.54,.089,n);t.fov=Bn(52,67.5,n)+this.car.shot*.893+this.trauma*1.64;const u=Math.max(0,4.94/(t.aspect*Math.tan(t.fov*Nt/360))-l),d=this.trauma*this.trauma;t.position.set(c+d*.164*Math.sin(74*this.time),o+d*.104*Math.cos(89*this.time),l+u+this.car.shot*.146),t.lookAt(c*.68,r,-Bn(17,19.5,n)+a),t.updateProjectionMatrix(),t.updateMatrixWorld()}checkReset(e){e.level===this.lastLevel&&e.z>=this.distance||(this.effects.length=0,this.callouts.reset(),this.car=Pc(),this.lastAmmo=-1,this.lastLevel=e.level,this.follow=e.laneVisualX*pi,this.slide=this.trauma=0,this.distance=e.z)}handleEvents(e,t){this.checkReset(t);for(const n of e){let s="",r=at,a=0,o=!1;switch(n.type){case"fire":this.car.spent=this.lastAmmo<0?t.ammo:this.lastAmmo-1,this.car.shot=1,this.trauma=Math.max(this.trauma,n.tier===2?.407:.193);break;case"lane_switch":if(this.slide=1,!n.label)continue;s="NICE DODGE!";break;case"weapon_evolve":{const c=n.tier??t.weaponTier;this.car.evolve=1,o=t.entities.some(u=>u.kind==="weapon_crate"&&u.lane===n.lane&&u.z===n.z),s=o?"GOLD CHEST!":"TIER "+c+" "+zr[c]+"!";break}case"ammo_pickup":o=!0,r=yo,a=n.amount??4,s="+"+a+" AMMO";break;case"crystal_ricochet":this.trauma=Math.max(this.trauma,.549),s="RICOCHET +2 AMMO!";break;case"barrel_explode":this.trauma=Math.max(this.trauma,.871),a=Math.min(99,Math.max(1,n.combo??1)),s="BOOM! x"+a,r=16751158;break;case"kill_boss":this.trauma=1,s="BOSS SHATTERED!";break;case"kill_brute":case"kill_zombie":r=yo;break;case"player_hit":this.trauma=.915,r=16742439;break;case"barricade_clank":case"hit_zombie":case"hit_brute":case"hit_boss":r=n.arcPoints?wn:Mt;break;default:continue}const l={ev:n,age:0,caption:s,color:r,value:a};s&&this.callouts.show(l,o),this.effects.length>=48&&(this.effects.shift().age=1),this.effects.push(l)}}render(e,t){if(this.lost)return;this.checkReset(e),t=e.phase==="paused"?0:At(t,0,.05),!this.isSoftwareGL&&t>0&&(this.slowTime=At(this.slowTime+(t>.036?t:t<.026?-t/4:0),0,.55),this.slowTime>=.55?this.stage.lowDetail=!0:this.slowTime||(this.stage.lowDetail=!1)),this.time+=t,this.distance=e.z,this.follow=Bn(this.follow,e.laneVisualX*pi,1-Math.exp(-9*t));const n=this.car;if(this.lastAmmo>=0&&e.ammo>this.lastAmmo&&(n.reload=1,n.firstNew=this.lastAmmo),this.lastAmmo=e.ammo,e.phase==="playing"&&e.hitStopTimer<=0&&(n.spin=gn(n.spin-t*e.speed/.607,Cn)),this.positionCamera(e.phase==="title"?1/0:e.length-e.z),this.webgl){const r=this.stage;r.begin(this.time,this.distance),r.scenery(this.distance),f_(r,e.phase==="title"?53:e.length-e.z),p_(r,e.lane,this.distance);for(const a of e.phase==="title"?y_:e.entities)b_(r,a,e.z,this.time);__(r,e,n,this.time),L_(r,e,this.time,this.slide),T_(r,e,this.time);for(const a of this.effects)C_(r,a,e);this.callouts.draw(r,e,this.width,this.height,this.canvas),r.end(),this.webgl.render(r.scene,r.camera)}else this.fallback&&this.drawFallback(this.fallback,e);this.trauma=Math.max(0,this.trauma-2.7*t),this.slide=Math.max(0,this.slide-2.3*t),n.shot=Math.max(0,n.shot-7.4*t),n.reload=Math.max(0,n.reload-3.1*t),n.evolve=Math.max(0,n.evolve-2.6*t);let s=0;for(const r of this.effects)(r.age+=t)<1&&(this.effects[s++]=r);this.effects.length=s}projectTrackToScreen(e,t,n=0){const s=this.projected.set(kn(e),n,this.distance-t).project(this.stage.camera);return{x:(.5+s.x*.5)*this.width,y:(.5-s.y*.5)*this.height,visible:Math.abs(s.x)<=1&&Math.abs(s.y)<=1&&Math.abs(s.z)<=1}}getLaneScreenCenters(e){return[0,1,2].map(t=>{const{x:n,y:s}=this.projectTrackToScreen(t,e+2.9);return{lane:t,x:n,y:s}})}drawFallback(e,t){const n=Math.max(this.width,this.height*2.667);e.drawImage(this.stage.sky.image,(this.width-n)/2,0,n,this.height);const s=(u,d)=>this.projectTrackToScreen(u,t.z+d),r=s(1,118).y;e.fillStyle="#e4b474",e.fillRect(0,r,this.width,this.height);const a=1-this.stage.camera.position.z;for(const u of tt)for(let d=0;d<11;d++){const h=this.height*(.051+$e(31*d+u)*.149),m=this.width*(.5+u*(.097+d*.057));e.fillStyle=d%2?"#ce693b":"#eb8444",e.fillRect(m-h*.49,r-h,h,h*1.17),e.fillStyle="#f5b16d",e.fillRect(m-h*.49,r-h,h,h*.141)}e.fillStyle="#51535b",e.beginPath();for(const u of[-.68,2.68])for(const d of u<0?[a,118]:[118,a]){const h=s(u,d);e.lineTo(h.x,h.y)}e.fill(),e.strokeStyle="white",e.lineWidth=2;for(const u of[.5,1.5])for(let d=-1;d<14;d++){const h=d*8-gn(t.z,8),m=s(u,Math.max(h,a)),_=s(u,Math.max(h+4,a));e.beginPath(),e.moveTo(m.x,m.y),e.lineTo(_.x,_.y),e.stroke()}const o={zombie:"#76b83c",brute:"#5c8f2e",boss:"#e63231",barrel:"#dc2626",ammo_crate:"#22c55e",crystal:"#fbbf24",weapon_crate:"#af692c",barricade:"#facc15",evo_gate:"#38bdf8"};for(const u of[...t.entities].reverse()){if(!u.alive||u.z<t.z||u.z-t.z>90)continue;const d=s(u.lane,u.z-t.z),h=(s(u.lane+1,u.z-t.z).x-d.x)*(u.kind==="boss"?1.64:.73);e.fillStyle=o[u.kind],e.fillRect(d.x-h/2,d.y-h,h,h),e.strokeStyle="#201828",e.strokeRect(d.x-h/2,d.y-h,h,h);const m=u.kind==="crystal"?"+2":u.kind.split("_")[0].toUpperCase(),_=this.stage.label(m,Mt);e.drawImage(_.image,d.x-h*.485,d.y-h*.688,h*.97,h*.376),u.kind==="barricade"&&e.drawImage(this.stage.symbol("stripes").image,d.x-h*.5,d.y-h*.283,h,h*.227)}const l=s(1+t.laneVisualX,0),c=s(2,0).x-s(1,0).x;e.fillStyle="#1f2937";for(const u of tt)e.fillRect(l.x+c*(u*.419-.102),l.y-c*.391,c*.204,c*.561);e.fillRect(l.x-c*.301,l.y-c*.668,c*.602,c*.258),e.fillStyle="#2563eb",e.fillRect(l.x-c*.462,l.y-c*.51,c*.924,c*.61),e.fillStyle="#1f2937",e.fillRect(l.x-c*.437,l.y-c*.292,c*.874,c*.314),e.fillStyle="#facc15",e.fillRect(l.x-c*.123,l.y-c*.819,c*.246,c*.312);for(const u of t.projectiles){const d=s(u.lane,u.z-t.z);e.fillRect(d.x-3,d.y-21,6,21)}for(let u=0;u<t.ammo;u++)e.fillRect(l.x+c*(.84*u/t.maxAmmo-.41),l.y-c*.251,c*.68/t.maxAmmo,.21*c)}dispose(){this.effects.length=0,this.callouts.reset(),this.layers?.remove(),this.canvas.removeEventListener("webglcontextlost",this.onLoss),this.canvas.removeEventListener("webglcontextrestored",this.onRestore),this.lost||this.stage.dispose(),this.webgl?.dispose()}}const ku={A:[12,"M0 16 3 0H9L12 16H8L7.5 13H4.5L4 16ZM5 10H7L6 3Z"],B:[11,"M0 0H7Q11 0 10.7 5Q10.7 7 9 7.7Q11 8 11 11Q11 16 7 16H0ZM4 3V6.5H5.3Q7 6.5 7 4.7T5 3ZM4 9.3V13H5Q7 13 7 11.2T5 9.3Z"],C:[11,"M11 6H7V4.5Q7 3 5.5 3T4 4.5V11.5Q4 13 5.5 13T7 11.5V10H11V12Q11 16 6 16H5Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],D:[11,"M0 0H6Q11 0 11 5V11Q11 16 6 16H0ZM4 3.2V12.8H5Q7 12.8 7 11V5Q7 3.2 5 3.2Z"],E:[10,"M0 0H10V3.4H4V6.2H9V9.6H4V12.6H10V16H0Z"],F:[10,"M0 0H10V3.5H4V6.5H9V10H4V16H0Z"],G:[11,"M11 5.5H7V4.5Q7 3 5.5 3T4 4.5V11Q4 13 5.5 13T7 11V10H5.5V7H11V16H8.5L8 14.7Q7 16 4.5 16Q0 16 0 11V5Q0 0 5 0H6Q11 0 11 4Z"],H:[11,"M0 0H4V6H7V0H11V16H7V9.5H4V16H0Z"],I:[4,"M0 0H4V16H0Z"],J:[10,"M6 0H10V11Q10 16 5 16T0 11V9H3.5V11Q3.5 13 4.8 13T6 11Z"],K:[12,"M0 0H4V6L7.5 0H12L7.6 7 12 16H7.5L5 10 4 11.5V16H0Z"],L:[9,"M0 0H4V12.5H9V16H0Z"],M:[14,"M0 0H5L7 8 9 0H14V16H10.5V6L8.4 16H5.6L3.5 6V16H0Z"],N:[11,"M0 0H4L7.5 8.6V0H11V16H7L3.5 7.6V16H0Z"],O:[11,"M0 5Q0 0 5 0H6Q11 0 11 5V11Q11 16 6 16H5Q0 16 0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],P:[11,"M0 0H6Q11 0 11 5T6 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],Q:[12,"M0 5Q0 0 5.5 0T11 5V11Q11 12 10.5 13L12 14.5 10 17 8 15.6Q7 16 5.5 16Q0 16 0 11ZM4 5V11Q4 13 6 13L5 11.8 6.6 10 7.2 10.6V5Q7.2 3 5.6 3T4 5Z"],R:[11,"M0 0H6Q11 0 11 5Q11 8 8.6 9.2L11.4 16H7L5 10H4V16H0ZM4 3V7H5Q7 7 7 5T5 3Z"],S:[11,"M11 5H7.2Q7.2 3 5.5 3Q4 3 4 4.2Q4 5.3 7 6.5Q11 8 11 11.3Q11 16 5.5 16T0 10.7H3.9Q4 13 5.6 13Q7 13 7 11.7Q7 10.5 4.3 9.4Q0 7.7 0 4.5Q0 0 5.5 0T11 5Z"],T:[11,"M0 0H11V3.5H7.5V16H3.5V3.5H0Z"],U:[11,"M0 0H4V11Q4 13 5.5 13T7 11V0H11V11Q11 16 5.5 16T0 11Z"],V:[12,"M0 0H4L6 11.5 8 0H12L9 16H3Z"],W:[16,"M0 0H4L5 10 6.5 0H9.5L11 10 12 0H16L13.6 16H9.3L8 8 6.7 16H2.4Z"],X:[12,"M0 0H4.3L6 4.7 7.7 0H12L8.4 8 12 16H7.6L6 11.5 4.4 16H0L3.6 8Z"],Y:[12,"M0 0H4L6 6 8 0H12L8 10V16H4V10Z"],Z:[10,"M0 0H10V3L4.4 12.5H10V16H0V13L5.7 3.5H0Z"],0:[11,"M0 5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11ZM4 5V11Q4 13 5.5 13T7 11V5Q7 3 5.5 3T4 5Z"],1:[8,"M0 2 4 0H7V16H3V5L0 6Z"],2:[11,"M0 5Q0 0 5.5 0T11 4.5Q11 7 8 9.4L4.6 12.6H11V16H0V13Q0 11 4 8Q7 5.5 7 4.5Q7 3 5.5 3T4 5.5H0Z"],3:[11,"M0 5Q0 0 5.5 0T11 4.4Q11 7 8.5 7.8Q11 8.6 11 11.3Q11 16 5.5 16T0 10.9H4Q4 13 5.5 13T7 11Q7 9.3 5 9.3H3.5V6.4H5Q7 6.4 7 4.6Q7 3 5.5 3T4 5Z"],4:[12,"M0 10 5 0H10V9H12V12H10V16H6V12H0ZM3.6 9H6.4V3.5Z"],5:[11,"M.5 0H10.5V3.5H4V6Q5 5 7 5Q11 5 11 10.5T5.5 16T0 11H4Q4 13 5.5 13T7 10.5Q7 8 5.6 8Q4 8 4 9.4H0Z"],6:[11,"M11 4.5H7Q7 3 5.5 3T4 5V7Q5 5.7 7 5.7Q11 5.7 11 10.5Q11 16 5.5 16T0 11V5Q0 0 5.5 0T11 4.5ZM4 11Q4 13 5.5 13T7 11T5.5 9T4 11Z"],7:[10,"M0 0H10V3L5 16H.5L6 3.4H0Z"],8:[11,"M0 4Q0 0 5.5 0T11 4Q11 7 9 7.8Q11 8.8 11 11.6Q11 16 5.5 16T0 11.6Q0 9 2 7.8Q0 6.8 0 4ZM4 4.6Q4 6.4 5.5 6.4T7 4.6T5.5 2.8T4 4.6ZM4 11.2Q4 13.2 5.5 13.2T7 11.2T5.5 9.2T4 11.2Z"],9:[11,"M0 11.5H4Q4 13 5.5 13T7 11V9Q6 10.3 4 10.3Q0 10.3 0 5.5Q0 0 5.5 0T11 5V11Q11 16 5.5 16T0 11.5ZM4 5Q4 7 5.5 7T7 5T5.5 3T4 5Z"],"&":[13,"M12.7 7 11 12 13 14 10 16.5 8.5 15Q7 16 4.5 16Q0 16 0 12Q0 9 3 7Q1 5 1 3.6Q1 0 5.6 0T10 3.5Q10 5.5 7 7.5L8.6 9.4 9.5 7ZM5.1 10Q2 13 5.2 13L6.6 12.5ZM5.2 5.3Q8 2.6 5.6 2.6Q3.9 2.6 5.2 5.3Z"],"!":[4,"M0 0H4L3.6 11H.4ZM0 12.4H4V16H0Z"],"?":[10,"M0 5Q0 0 5 0T10 4Q10 6.5 7.5 8.3Q6.5 9 6.5 11H3Q3 8 4.6 6.8Q6.5 5 6.5 4.3Q6.5 3 5 3T3.6 5Z M3 12.5H7V16H3Z"],"/":[8,"M0 17 5 -1H8L3 17Z"],"+":[11,"M0 6.5H4V2.5H7V6.5H11V9.5H7V13.5H4V9.5H0Z"],"=":[11,"M0 4H11V7H0ZM0 9H11V12H0Z"],"-":[8,"M0 6H8V9.5H0Z"],"—":[13,"M0 7H13V9.5H0Z"],".":[4,"M0 12H4V16H0Z"],"·":[4,"M0 6H4V10H0Z"],"•":[5,"M0 5.5H5V10.5H0Z"],"←":[14,"M0 8 7 1V6H14V10H7V15Z"],"→":[14,"M14 8 7 1V6H0V10H7V15Z"]},Zt=(i,e=0,t=0,n=1)=>`<use href="#${i}" transform="translate(${e} ${t}) scale(${n})"/>`,xt=(i,e=48)=>`<svg class="icon" viewBox="0 0 ${e} ${e}" aria-hidden="true">${Zt(i)}</svg>`;function Vu(i){let e=0,t="";for(const n of i.toUpperCase()){const s=ku[n];s&&(t+=`<use x="${e}" href="#char${n.charCodeAt(0)}"/>`),e+=s?s[0]+1.5:4.8}return{paths:t,width:e-1.5}}function st(i){const{width:e,paths:t}=Vu(i),n=`<svg aria-hidden="true" viewBox="-1 -1 ${e+2} 18" style="width:${(e+2)/16}em">${t}</svg>`;return`<span class="copy"><span class="sr">${i.replaceAll("&","&amp;")}</span>${n}</span>`}function Dc(i){return`<span class="badge">${i.split(" ").map(st).join(" ")}</span>`}function Yt(i,e,t,n,s,r,a="none",o=0){const{width:l,paths:c}=Vu(i);return`<g transform="translate(${e-n/2} ${t}) scale(${n/l} ${s/16})"
    fill="${r}" stroke="${a}" stroke-linejoin="round" stroke-width="${o}">${c}</g>`}const I_=Object.entries(ku).map(([i,[,e]])=>`<path id="char${i.charCodeAt(0)}" fill-rule="evenodd" d="${e}"/>`).join(""),vt="#2f1d12",U_=`<svg width="0" height="0" class="library" aria-hidden="true"><defs>
  ${I_}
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
  <g stroke="${vt}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <g id="gold-star" stroke="${vt}" stroke-width="2.8" stroke-linejoin="round">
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
    <g id="shield" stroke="${vt}" stroke-width="2.7" stroke-linejoin="round">
      <path d="M24 2Q34 9 44 9Q44 35 24 46Q4 36 4 9Q15 9 24 2Z" fill="url(#sun)"/>
      <path d="M24 9 38 14Q37 30 24 39Q11 30 10 14Z" fill="url(#blue)" stroke-width="1.7"/>
      <path d="M25 12 17 26H23L21 35 31 21H25Z" fill="#fff6bd" stroke="none"/>
    </g>
    <g id="broken" stroke="${vt}" stroke-width="2.7" stroke-linejoin="round">
      <path fill="#a78b71" d="M23 3 19 19 25 21 17 41Q5 31 4 9ZM32 6 44 9Q43 34 24 45L33 17 27 15Z"/>
    </g>
    <g id="pistol" stroke="${vt}" stroke-width="2.3" stroke-linejoin="round" transform="rotate(-21 24 24)">
      <path fill="#be662c" d="M12 20Q9 28 0 34L7 40Q17 36 19 26H28V19Z"/>
      <path fill="url(#steel)" d="M9 11H15L16 15H40V12H46V23H30L28 27H11L8 24 4 23V17L10 16Z"/>
      <rect x="14" y="12" width="14" height="15" rx="4" fill="url(#brass)"/>
      <path stroke-width="2" d="M18 16V22M24 16V22M32 19H42"/>
    </g>
    <g id="shotgun" stroke="${vt}" stroke-width="2.1" stroke-linejoin="round" transform="rotate(-26 24 24)">
      <path fill="#be662c" d="M10 19 0 26 2 36 16 29 28 30 26 21Z"/>
      <rect x="14" y="12" width="34" height="9" rx="3" fill="url(#steel)"/>
      <rect x="16" y="21" width="32" height="9" rx="3" fill="url(#steel)"/>
      <path fill="url(#sun)" d="M12 13H25V30H12ZM36 12H41V30H36Z"/>
      <circle cx="17" cy="21" r="2" fill="#fdf0cd"/>
    </g>
    <g id="saw" stroke="${vt}" stroke-width="2.2" stroke-linejoin="round">
      <path fill="url(#steel)" d="M14 27 8 20 14 18 12 10 20 11 23 3 28 8 36 4 37 11 46 12 42 20 47 25 39 28 40 35 32 34 26 41 23 33 14 35Z"/>
      <circle cx="27" cy="21" r="9" fill="url(#brass)"/>
      <path fill="url(#steel)" d="M1 33 25 17Q34 16 31 25L8 44H2Z"/>
      <path fill="none" stroke="#ffcc36" stroke-width="3" d="M8 34 12 37M14 30 18 33M20 26 24 29"/>
    </g>
    <g id="laser" stroke="${vt}" stroke-width="2" stroke-linejoin="round" transform="rotate(-24 24 24)">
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
    <g id="zombie" stroke="${vt}" stroke-width="2.2" stroke-linejoin="round">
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
</defs></svg>`,Gu=["pistol","shotgun","saw","laser"],Ic=`<g stroke="${vt}" stroke-width="5" stroke-linejoin="round">
  <path fill="url(#steel)" d="M103 53 5 42 20 67 34 67 44 88 54 88 66 110 120 110Z"/>
  <path d="M20 66 93 72M42 87 93 90" fill="none"/>
  <path d="M17 50 74 56" stroke="#fff" stroke-width="3"/>
  <path fill="url(#sun)" d="M66 95 104 99 97 144 67 145 54 121Z"/>
  <circle cx="72" cy="120" r="6" fill="url(#steel)" stroke-width="3"/>
  <g transform="rotate(-24 110 136)">${Zt("shell",84,108,1.35)}${Zt("shell",112,100,1.65)}</g>
</g>`,N_=`<svg class="emblem" viewBox="0 0 540 218" aria-hidden="true">
  ${Ic}<g transform="translate(540) scale(-1 1)">${Ic}</g>
  <path fill="url(#sun)" stroke="${vt}" stroke-width="6" stroke-linejoin="round"
    d="M60 45 96 23 222 23 270 6 318 23 444 23 480 45 460 123 423 158 270 181 117 158 80 123Z"/>
  <path fill="#853922" stroke="${vt}" stroke-width="5" d="M73 51 99 33H441L467 51 450 111H90Z"/>
  <path fill="#403047" d="M82 55 103 39H437L458 55 449 86H91Z"/>
  ${Zt("gold-star",248,1,.92)}
  ${Yt("DEAD-TRACK",270,51,341,42,vt,vt,3)}
  ${Yt("DEAD-TRACK",270,47,341,42,"#fff9d8")}
  ${Yt("RELOAD",270,107,287,62,"#a73c18",vt,3.6)}
  ${Yt("RELOAD",270,100,287,62,"url(#sun)",vt,1.9)}
  ${Yt("RELOAD",270,100,287,62,"url(#sun)")}
  <path fill="#542b1c" stroke="${vt}" stroke-width="4" stroke-linejoin="round" d="M11 179H529L520 196 529 213H11L20 196Z"/>
  <path stroke="#eba241" stroke-width="2" d="M29 183H511M29 209H511"/>
  ${Yt("Dodge to save ammo",131,188,201,16,"#fff0c5")}
  ${Zt("gold-star",239,184,.48)}
  ${Yt("Shoot crystals to reload!",386,188,241,16,"#ffd752")}
</svg>`,Wu=`<path fill="#a85432" d="M0 0H300V96H0Z"/>
  <path fill="#e5a758" d="M0 0H300V96H0Z"/>
  <path fill="#75605a" stroke="#fff1c7" stroke-width="4" d="M46 -5H254L320 102H-20Z"/>
  <path stroke="#ffdfaa" stroke-width="3" stroke-dasharray="16 10" d="M112 -3 94 102M188 -3 206 102"/>`,F_=`<g stroke="#21233b" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="36" cy="47" rx="38" ry="7" fill="#31262d" opacity=".4"/>
  <path fill="#2a2c3e" d="M0 25H14V49H0ZM57 25H71V49H57Z"/>
  <path fill="url(#blue)" d="M4 21 12 5H60L67 21V42H4Z"/>
  <path fill="#314360" d="M12 22 17 9H54L60 22Z"/>
  <path stroke="#b5deff" d="M22 19 25 13M30 19 33 13"/>
  <rect x="17" y="24" width="38" height="18" fill="#242330" rx="3"/>
  ${[20,28,36,44].map(i=>Zt("shell",i,26,.38)).join("")}
  <path stroke="#ff623d" stroke-width="6" d="M10 27V37M61 27V37"/>
  <path stroke="#acbbd3" stroke-width="4" d="M18 45H53"/>
</g>`,O_=`${Wu}
  <path fill="none" stroke="#213446" stroke-width="18" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="none" stroke="#55eafa" stroke-width="10" d="M150 68Q130 47 91 56T55 31"/>
  <path fill="#55eafa" stroke="#213446" stroke-width="3" stroke-linejoin="round" d="M37 32 55 9 73 32Z"/>
  <g stroke="#302238" stroke-width="3" stroke-linejoin="round">
    <path fill="#ae6b43" d="M125 9H132V42H125ZM168 9H175V42H168Z"/>
    <path fill="#ffcf28" d="M117 13H183V34H117Z"/>
    <path fill="#302238" stroke="none" d="M118 13H128L138 34H128ZM138 13H148L158 34H148ZM158 13H168L178 34H168Z"/>
    <circle cx="128" cy="8" r="5" fill="#ff652e"/><circle cx="171" cy="8" r="5" fill="#ff652e"/>
  </g>
  ${Zt("zombie",210,14,1.24)}
  <g transform="translate(113 43) rotate(-9 36 25)">${F_}</g>`,Uc="M267 57 49 67 189 33 64 20",B_=`${Wu}${Zt("zombie",43,0,.8)}${Zt("zombie",143,13,.88)}
  <path fill="none" stroke="#ff8f11" stroke-width="11" stroke-linejoin="round" d="${Uc}"/>
  <path fill="none" stroke="#fff68b" stroke-width="5" stroke-linejoin="round" d="${Uc}"/>
  <g stroke="#fffbd4" stroke-width="2.3" stroke-linejoin="round">
    <path fill="url(#sun)" d="M217 34 236 6 255 34 249 75 236 88 222 75Z"/>
    <path fill="#fff590" d="M217 34 236 6 229 37Z"/><path fill="#ffc21c" d="M229 37 236 6 244 37 236 88Z"/>
    <path fill="none" d="M217 34 229 37H244L255 34M229 37 236 88"/>
    <path stroke="#ffdc23" fill="#fff" d="M49 51 52 63 65 67 52 71 49 83 46 71 33 67 46 63Z"/>
  </g>
  <rect x="94" y="61" width="110" height="29" rx="14" fill="#643017" stroke="#ffdb4c" stroke-width="3"/>
  ${Yt("+2 AMMO",149,67,84,17,"#fff394")}`,H_=`
  <path fill="#ffe4a5" d="M0 0H300V96H0Z"/>
  <path fill="#fff3ce" d="M54 70H300V96H54Z"/>
  <path fill="#67341e" d="M0 0H300V21H54V96H0Z"/>
  <path stroke="#f0b14c" stroke-width="2" d="M54 0V96M5 47H14M40 47H49"/>
  ${Zt("gate",7,1,.84)}${Yt("OR",27,42,18,10,"#fff4bf")}
  ${Zt("weapon-chest",5,52,.92)}
  ${Gu.map((i,e)=>{const t=85+e*61;return`${Yt("T"+(e+1),t,4,20,13,"#fff6ce")}
      <circle cx="${t}" cy="46" r="22" fill="#fff9dd" stroke="#955c27" stroke-width="2.5"/>
      ${Zt(i,t-22,24,.92)}
      ${e<3?Yt("→",t+30.5,37,12,18,"#783a19"):""}
      ${Yt(i,t,76,[48,57,33,46][e],14,vt)}`}).join("")}`,z_=`<path fill="#f4c781" d="M0 0H300V96H0Z"/>
  <path fill="#ff9d28" stroke="#e06326" stroke-dasharray="6 4" stroke-width="3"
    d="M51 4A44 44 0 1 0 51 92A44 44 0 1 0 51 4"/>
  <path fill="#fff381" d="M15 23 37 32 49 9 61 28 84 17 75 41 94 55 73 60 78 81 53 70 31 88 29 65 9 64 26 45Z"/>
  <g stroke="#58201b" stroke-width="2.6">
    <rect x="33" y="22" width="36" height="52" rx="6" fill="#ef4934"/>
    <path fill="#fc3" d="M31 37H71V59H31Z"/>
    <ellipse cx="51" cy="22" rx="17.5" ry="4" fill="#ff7551"/>
    <path fill="#7f2618" d="M50 41 57 54H44Z"/>
  </g>
  ${Zt("crate",116,7,1.31)}
  ${Yt("+4 AMMO",147,70,74,15,"#165034")}
  <path fill="url(#steel)" stroke="#3f2920" stroke-width="3" d="M195 87V9H291V87H282V31H204V87Z"/>
  <path fill="#b23722" d="M196 10H290V30H196Z"/>
  ${Yt("FINISH",243,14,53,12,"#fff3b4")}
  ${Zt("zombie",211,31,1.3)}
  <path fill="url(#steel)" stroke="#272339" stroke-width="3" d="M214 56Q214 29 243 29T272 56H263L244 50 224 56Z"/>
  <path fill="#fff3b4" stroke="#272339" stroke-width="2" d="M225 40 209 30 216 48ZM260 40 277 30 270 48Z"/>
  <path stroke="#32231c" stroke-width="4" d="M222 52 239 59M248 59 265 52"/>`;function pr(i,e,t,n,s,r=e){return`<article class="rule-card">
    <h3><b>${st(String(i))}</b>${st(e)}</h3>
    <svg role="img" aria-label="${r}" class="illustration" viewBox="0 0 300 96">${t}</svg>
    <div class="caption">${st(n)}</div>
    <div class="detail">${st(s)}</div>
  </article>`}function Ri(i,e,t){return`<button class="coin" id="btn-${i}" aria-label="${e}" title="${e}">${xt(t)}</button>`}function Gt(i,e,t="",n=""){return`<button class="action ${n}" id="btn-${i}">${t?xt(t):""}${st(e)}</button>`}const k_=`<section id="title" hidden>
  <h1><span class="sr">DEAD-TRACK RELOAD</span>${N_}
    <span class="sr">DODGE TO SAVE AMMO • SHOOT CRYSTALS TO RELOAD!</span>
  </h1>
  <div class="launch">
    ${Gt("play","PLAY","play","primary")}
    ${Gt("endless","ENDLESS","infinite")}
    ${Gt("levels","LEVELS","grid")}
  </div>
</section>`,V_=`<div id="coach" class="pill" hidden>
  <span id="step"></span>
  <svg id="hand" aria-hidden="true" viewBox="0 0 72 48">
    <path fill="#a84b19" d="M0 20 12 9V16H60V9L72 20 60 31V24H12V31Z"/>
    <path class="finger" fill="#fffbe3" stroke="${vt}" stroke-width="2.7" stroke-linejoin="round"
      d="M28 44 16 29Q14 21 21 24L27 28V7Q31 1 35 7V18Q39 14 43 19Q47 16 50 22Q57 20 57 28L52 44Z"/>
  </svg>
  <span id="instruction" role="status"></span>
  ${Gt("skip-tutorial","SKIP")}
</div>
<div id="spotlight" hidden aria-hidden="true">
  <svg viewBox="0 0 100 100" class="reticle" fill="none" stroke="#fff595" stroke-width="4" stroke-linecap="round">
    <circle cx="50" cy="50" r="40" stroke-dasharray="48 15" transform="rotate(12 50 50)"/>
    <path d="M50 3V19M50 81V97M3 50H19M81 50H97"/>
  </svg>
  <svg viewBox="0 0 60 66" class="marker" stroke="${vt}" stroke-width="3" fill="url(#sun)" stroke-linejoin="round">
    <path d="M6 4 30 19 54 4V18L30 34 6 18ZM6 29 30 44 54 29V43L30 60 6 43Z"/>
  </svg>
</div>
<div id="boss" class="pill" role="status" hidden>${xt("zombie")}<span id="boss-prompt" style="display:flex;min-width:0"></span><div><i></i></div><b></b></div>
<div id="crate-hint" class="pill" role="status" hidden>${xt("weapon-chest")}${st("GOLD CRATE = WEAPON UPGRADE!")}</div>`,G_=`<section id="driving" hidden>
  <div id="dash">
    <button id="btn-select" class="pill" aria-label="Select level">
      <i>${xt("gold-star")}</i><span id="level"></span><span class="caret"></span>
    </button>
    <div id="weapon" class="pill"></div>
    <div id="armor" class="pill" role="img"></div>
    <div id="progress" class="pill" role="progressbar" aria-label="Track progress">
      <div class="track"><div id="distance">${xt("buggy")}</div>${xt("flag")}</div>
    </div>
    <div id="score" class="pill"><div>${st("SCORE")}<span id="points"></span></div><b id="combo" hidden></b></div>
  </div>
  ${V_}
  <div id="lanes" aria-hidden="true">
    ${[0,1,2].map(i=>`<div id="lane-${i}">${xt("left")}</div>`).join("")}
  </div>
  <div class="deck">
    ${Ri("left","Shift left","left")}
    <div id="tray">
      <div id="rounds"></div><span id="ammo"></span>
      <b id="empty" hidden>${st("DODGE OR GRAB CRATE!")}</b>
    </div>
    ${Ri("right","Shift right","left")}
  </div>
  <button id="btn-fire" class="coin primary">${xt("aim")}${st("FIRE")}</button>
</section>`,W_=`<section id="curtain" hidden>
  <div class="parchment" id="menu" hidden>
    <h2 id="menu-title"></h2>
    <div class="actions">
      ${Gt("resume","RESUME","play","primary")}
      ${Gt("restart","RESTART","reset")}
    </div>
    <h3 class="divider">${st("LEVELS")}</h3>
    <div id="level-grid"></div>
    <div class="actions">
      ${Gt("menu-rules","HOW TO PLAY","help")}
      ${Gt("menu-endless","ENDLESS MODE","infinite")}
    </div>
  </div>
  <div class="parchment result" id="won" hidden>
    <h2>${st("TRACK CLEARED!")}</h2>
    <div id="rating" role="img"></div>
    <div id="badges"></div>
    <div class="actions">
      ${Gt("next","NEXT LEVEL","play","primary")}
      ${Gt("replay","REPLAY","reset")}
    </div>
    ${Gt("try-endless","TRY ENDLESS","infinite")}
  </div>
  <div class="parchment result" id="failed" hidden>
    <h2>${st("BUGGY WRECKED!")}</h2>
    <div id="tip"></div>
    <div class="actions">
      ${Gt("retry","RETRY","reset","primary")}
      ${Gt("fail-levels","LEVELS","grid")}
    </div>
  </div>
</section>`,X_=`<dialog id="rules-modal" aria-labelledby="rules-title" class="parchment">
  <header>
    <h2 id="rules-title">${xt("gold-star")}${st("HOW TO PLAY")}${xt("gold-star")}</h2>
    ${Ri("dismiss","Close rules","cross")}
  </header>
  <div class="rules-grid">
    ${pr(1,"DODGE & SAVE AMMO",O_,"A/D · ←/→ · SWIPE","Two hits wreck your buggy!")}
    ${pr(2,"SHOOT CRYSTALS = +2 AMMO!",B_,"SPACE · TAP · FIRE","Line up and shoot to clear all 3 lanes.")}
    ${pr(3,"EVOLVE 4 WEAPONS",H_,"DRIVE THROUGH BLUE GATES","OR GRAB GOLD WEAPON CRATES!","T1 PISTOL → T2 SHOTGUN → T3 SAW → T4 LASER")}
    ${pr(4,"BARRELS, CRATES & BOSS",z_,"BLAST BARRELS · COLLECT AMMO","Beat the boss and cross the finish!")}
  </div>
  <footer class="actions">
    ${Gt("replay-tutorial","REPLAY TUTORIAL","reset")}
    ${Gt("close-rules","GOT IT!","play","primary")}
  </footer>
</dialog>`,Ke=i=>document.getElementById(i),Ji=(i,e)=>{Ke(i).innerHTML=st(e)},un=(i,e)=>{Ke(i).toggleAttribute("hidden",!e)};function Nc(i){const e=Hc(i);return e==="shoot"&&zc(i)?"finishing":e}class Z_{constructor(e,t){J(this,"levelsOpen",!1);J(this,"dialog");J(this,"previous");J(this,"screen","");J(this,"crateHintSeen",!1);J(this,"crateHintUntil",0);this.root=e,this.stars=t,e.innerHTML=`${U_}${k_}${G_}${W_}
      <nav aria-label="Game controls">
        ${Ri("rules","How to Play","help")}${Ri("audio","Sound","sound")}
        ${Ri("haptics","Haptics","phone")}${Ri("pause","Pause","pause")}
      </nav>${X_}`,this.dialog=e.querySelector("dialog");try{this.crateHintSeen=sessionStorage.getItem("dead-track.crateHint")==="1"}catch{}}beginRun(){this.levelsOpen=!1,this.setRules(!1),this.crateHintUntil=0}get rulesOpen(){return this.dialog.open}setRules(e){if(e!==this.rulesOpen)if(e){const t=this.previous?.phase==="playing";Ke("btn-close-rules").innerHTML=xt("play")+st(t?"RESUME":"GOT IT!"),this.dialog.showModal(),this.dialog.scrollTop=0,this.dialog.querySelector(".rules-grid").scrollTop=0}else this.dialog.close()}setPreferences(e,t){Ke("btn-audio").setAttribute("aria-pressed",String(!e)),Ke("btn-haptics").setAttribute("aria-pressed",String(t))}menu(e){const t=e.phase==="paused";Ji("menu-title",t?"PAUSED":"SELECT LEVEL"),Ke("btn-resume").innerHTML=xt(t?"play":"left")+st(t?"RESUME":"BACK"),un("btn-restart",t),Ke("level-grid").innerHTML=this.stars.map((n,s)=>{const r=s>0&&!n&&!this.stars[s-1],a=n?`<span>${xt("gold-star").repeat(n)}</span>`:"",o=e.mode==="campaign"&&e.level===s+1;return`<button data-level="${s+1}" aria-label="Level ${s+1}, ${n} stars"
        aria-current="${o}" ${r?"disabled":""}>
        ${r?xt("lock"):""}${st(String(s+1))}${a}
      </button>`}).join("")}result(e){const t=e.phase==="won",n=Ke(t?"badges":"tip");if(n.innerHTML=`<div class="stats">${st("SCORE "+e.score)}${st("BEST COMBO X"+e.maxCombo)}</div>`,t){Ke("rating").setAttribute("aria-label",`${e.starsEarned} of 3 stars`),Ke("rating").innerHTML=[1,2,3].map(r=>`<span class="${r<=e.starsEarned?"earned":""}">${xt("gold-star")}</span>`).join(""),n.innerHTML+=`<div class="awards">
        ${e.bossDefeated?st("BOSS DEFEATED"):""}${e.hitsTaken?"":st("ZERO HITS")}</div>`;const s=e.level===e.totalLevels;Ke("btn-next").innerHTML=xt("play")+st(s?"PLAY AGAIN":"NEXT LEVEL"),un("btn-try-endless",s)}else{const s=e.length-e.z<24?"Save ammo for the boss. Fire from any lane!":e.ammo?"Swipe around striped barricades!":"Shoot gold crystals for +2 ammo!";n.innerHTML+=st(s)}}changeScreen(e,t){this.screen=t,this.root.dataset.screen=t,un("title",t==="title"),un("driving",t==="playing"),un("curtain",["menu","failed","won"].includes(t));for(const s of["menu","failed","won"])un(s,t===s);Ke("btn-pause").innerHTML=xt(t==="menu"?"play":"pause");const n=t==="menu"?e.phase==="paused"?"Resume":"Back":"Pause";Ke("btn-pause").setAttribute("aria-label",n),Ke("btn-pause").title=n,t==="menu"&&this.menu(e),(t==="won"||t==="failed")&&this.result(e)}dashboard(e){const t=this.previous;if((!t||e.mode!==t.mode||e.level!==t.level||e.endlessWave!==t.endlessWave)&&(Ke("level").innerHTML=Dc(e.mode==="campaign"?"LVL "+e.level:"ENDLESS W"+e.endlessWave),Ke("btn-select").classList.toggle("endless",e.mode==="endless")),e.weaponTier!==t?.weaponTier){const a=Ke("weapon");a.innerHTML=`<i>${xt(Gu[e.weaponTier-1])}</i>${Dc(Sh[e.weaponTier])}`,a.classList.toggle("evolved",!!t&&e.weaponTier>t.weaponTier)}if(e.hp!==t?.hp){const a=Ke("armor");a.innerHTML=xt("shield").repeat(e.hp)+xt("broken").repeat(e.maxHp-e.hp),a.setAttribute("aria-label",`Armor ${e.hp} of ${e.maxHp}`)}e.score!==t?.score&&Ji("points",String(e.score)),e.combo!==t?.combo&&(un("combo",e.combo>=2),e.combo>=2&&Ji("combo","x"+e.combo+" COMBO!"));const n=Math.min(100,Math.max(0,100*e.progress));Ke("distance").style.width=n+"%",Ke("progress").setAttribute("aria-valuenow",String(Math.round(n))),(e.maxAmmo!==t?.maxAmmo||e.ammo!==t?.ammo)&&(Ke("rounds").innerHTML=Array.from({length:e.maxAmmo},(a,o)=>`<svg viewBox="0 0 20 36" aria-hidden="true">${o<e.ammo?Zt("shell"):""}</svg>`).join(""),Ji("ammo",e.ammo+"/"+e.maxAmmo),un("empty",e.ammo===0),Ke("tray").classList.toggle("dry",e.ammo===0));const s=Nc(e);un("boss",!!s);const r=!e.tutorial.active&&!s;if(!this.crateHintSeen&&r&&e.entities.some(a=>a.alive&&a.kind==="weapon_crate"&&a.z>=e.z+6&&a.z<=e.z+44)){this.crateHintSeen=!0,this.crateHintUntil=e.elapsedTime+2.2;try{sessionStorage.setItem("dead-track.crateHint","1")}catch{}}if(un("crate-hint",r&&e.elapsedTime<this.crateHintUntil),s){const a=Ke("boss"),o=t&&Nc(t);if(o!==s){const l=s==="ahead";Ji("boss-prompt",l?"BOSS AHEAD!":s==="finishing"?"FINAL SHOT!":"SHOOT THE BOSS!"),a.style.background=l?"linear-gradient(#ffe79b, #ffb229)":"linear-gradient(#c71c36, #8b071e)",a.style.color=l?"#512507":"#fff18b",a.style.borderColor=l?vt:"#ffce43"}(!o||t?.bossHp!==e.bossHp)&&(a.querySelector("i").style.width=100*e.bossHp/e.bossMaxHp+"%",a.querySelector("b").innerHTML=st(String(e.bossHp)))}}guide(e,t){const n=e.tutorial;un("coach",n.active),n.active&&n.stepId!==this.previous?.tutorial.stepId&&(Ji("step",n.stepIndex+1+"/3"),Ke("instruction").innerHTML=n.prompt.split(" — ").map(st).join(" <i>"+st("—")+"</i> "),un("hand",n.stepId==="dodge"));const s=n.highlightLane===e.lane;Ke("btn-fire").classList.toggle("hint",n.highlightFire&&s),Ke("btn-left").classList.toggle("hint",n.active&&(n.highlightLane??0)<e.lane),Ke("btn-right").classList.toggle("hint",n.active&&(n.highlightLane??2)>e.lane);const r=n.stepId==="ricochet"?"crystal":n.stepId==="evolve"?"evo_gate":"barricade",a=n.active&&e.entities.find(l=>l.kind===r&&l.alive&&l.z>=e.z&&l.z-e.z<40),o=Ke("spotlight");if(o.hidden=!a,a){const l=t.projectTrackToScreen(a.lane,a.z,r==="crystal"?1.8:r==="evo_gate"?4:1);o.hidden=!l.visible,o.dataset.target=r,o.style.transform=`translate(${l.x}px,${l.y}px)`}for(const l of this.laneZones(e,t)){const c=Ke(l.id);c.hidden=l.lane===e.lane,c.classList.toggle("guide",n.active&&(n.highlightLane===null||l.lane===n.highlightLane)),c.style.transform=`translate(${l.x}px,${l.y}px) scaleX(${l.lane<e.lane?1:-1})`}}update(e,t){const n=this.rulesOpen?"rules":this.levelsOpen||e.phase==="paused"?"menu":e.phase;n!==this.screen&&this.changeScreen(e,n),n==="playing"?(this.dashboard(e),this.guide(e,t),this.previous=e):this.previous=void 0}laneZones(e,t){const n=["Left","Center","Right"];return t.getLaneScreenCenters(e.z).map(({lane:s,x:r,y:a})=>({id:"lane-"+s,lane:s,label:n[s]+" lane",x:r,y:a,radius:Math.min(32,innerWidth*.075,innerHeight*.06)}))}primaryButton(e){const t=this.rulesOpen?"close-rules":this.levelsOpen||e.phase==="paused"?"resume":e.phase==="title"?"play":e.phase==="won"?"next":e.phase==="failed"?"retry":"fire";return Ke("btn-"+t)}targets(e,t){const n=this.primaryButton(e),{left:s,top:r,width:a,height:o}=n.getBoundingClientRect(),l={id:n.id,label:n.textContent.trim(),x:s+a/2,y:r+o/2,radius:Math.min(a,o)/2};return e.phase==="playing"?[l,...this.laneZones(e,t)]:[l]}}const _n={available:!0,memory:new Map,read(i,e=0){if(this.available)try{const t=window.localStorage.getItem("dead-track."+i);t!==null&&Number.isSafeInteger(+t)&&+t>=0&&this.memory.set(i,+t)}catch{this.available=!1}return this.memory.get(i)??e},write(i,e){if(this.memory.set(i,e),this.available)try{window.localStorage.setItem("dead-track."+i,String(e))}catch{this.available=!1}}},Ln=document.querySelector("#game-canvas"),qo=document.getElementById("hud"),gi=new gh,fn=new uh,$t=new wo(1,_n.read("best")),Li=new D_(Ln),To=Array.from({length:Hr},(i,e)=>Math.min(3,_n.read("stars."+(e+1)))),Qt=new Z_(qo,To),Xu=new Ah,Gr={swipeCount:0,tapFireCount:0,misTapCount:0},q_=new Set(["kill_zombie","kill_brute","kill_boss","crystal_ricochet","ammo_pickup","weapon_evolve"]);let Xe=$t.getState(),Ir=null,Qn=!!_n.read("muted");const Zu=()=>typeof document.hasFocus=="function"?document.hasFocus():!0;let Us=Zu(),Ns=document.hidden;const qt=()=>Ns||!Us;let Fs=!1,Wr=!1,xn=!1,Ur=!1,$o=!1,Nr=!1,Ut=null,Ls=performance.now(),ys=0,Fr=!0;gi.setUserMuted(Qn);fn.setEnabled(!!_n.read("haptics",1));Qt.setPreferences(Qn,fn.isEnabled());function Yo(){const i=Ut?.id;Ut=null,i!==void 0&&Ln.hasPointerCapture(i)&&Ln.releasePointerCapture(i)}function _i(i){const e=Xe;Xe=$t.getState();const t=$t.drainEvents();t.length&&!qt()&&(gi.playEvents(t),fn.playEvents(t));for(const n of t)Ir===null&&q_.has(n.type)&&(Ir=n.time),n.type==="level_won"&&Xe.starsEarned>To[Xe.level-1]&&(To[Xe.level-1]=Xe.starsEarned,_n.write("stars."+Xe.level,Xe.starsEarned));Xe.bestScore>e.bestScore&&_n.write("best",Xe.bestScore),Xe.tutorial.completed&&!e.tutorial.completed&&_n.write("guided",1),Xe.phase!=="playing"&&Yo(),Li.handleEvents(t,Xe),i!==void 0&&Li.render(Xe,i),Qt.update(Xe,Li)}function Xr(i){qt()||(Yo(),Fs=Wr=xn=!1,Qt.beginRun(),Ir=null,i(),Ls=performance.now(),_i())}function Ar(i){const e=i===1&&_n.read("guided");Xr(()=>$t.startCampaign(i,e?!1:void 0))}function qu(){Xr(()=>$t.startEndless())}function Qo(){Xr(()=>$t.resetLevel())}function $_(){_n.write("guided",0),Xr(()=>$t.replayTutorial())}function $u(){qt()||($t.skipTutorial(),_i())}function Zr(){$t.setPaused(Fs||Wr||xn),Ls=performance.now(),_i()}function Yu(i){qt()||xn||Xe.phase!=="playing"&&Xe.phase!=="paused"||(Wr=i,i||(Fs=!1),Zr())}function Ko(){qt()||xn||(xn=!0,Qt.setRules(!0),Zr())}function Os(){qt()||!xn||(xn=!1,Qt.setRules(!1),Zr())}function Qu(){xn?Os():Xe.phase==="playing"||Xe.phase==="paused"?Yu(Xe.phase==="playing"):(Qt.levelsOpen=!Qt.levelsOpen,Qt.update(Xe,Li))}function Ku(i){if(qt())return{moved:!1,lane:Xe.lane};const e=$t.setLane(i);return _i(),e}function Or(i){$t.shiftLane(i),_i()}function Jo(){if(qt())return{fired:!1,reason:"not_playing",ammoLeft:Xe.ammo,tier:Xe.weaponTier};const i=$t.fire();return _i(),i}function Ju(){Gr.tapFireCount++,Jo()}function Y_(i){if(!(qt()||i.disabled)){switch(i.id){case"btn-left":return Or(-1);case"btn-right":return Or(1);case"btn-fire":return Ju();case"btn-play":Ar(1);break;case"btn-next":Ar(Xe.level%Hr+1);break;case"btn-replay":case"btn-retry":case"btn-restart":Qo();break;case"btn-endless":case"btn-menu-endless":case"btn-try-endless":qu();break;case"btn-select":case"btn-pause":case"btn-levels":case"btn-fail-levels":case"btn-resume":Qu();break;case"btn-rules":case"btn-menu-rules":Ko();break;case"btn-close-rules":case"btn-dismiss":Os();break;case"btn-replay-tutorial":$_();break;case"btn-skip-tutorial":$u();break;case"btn-audio":Qn=!Qn,gi.setUserMuted(Qn),_n.write("muted",+Qn),Qt.setPreferences(Qn,fn.isEnabled());break;case"btn-haptics":fn.setEnabled(!fn.isEnabled()),_n.write("haptics",+fn.isEnabled()),Qt.setPreferences(Qn,fn.isEnabled());break;default:if(i.dataset.level)Ar(Number(i.dataset.level));else return}gi.playUiClick(),fn.trigger("tap")}}function Q_(i){qt()&&(i.preventDefault(),i.stopImmediatePropagation())}for(const i of["keydown","keyup","pointerdown","pointermove","pointerup","click","cancel"])window.addEventListener(i,Q_,{capture:!0});window.addEventListener("pointerdown",()=>{$o=!0,Ur=!1,gi.unlock()},{capture:!0});qo.addEventListener("click",i=>{if(i.detail>0&&!$o)return i.preventDefault();const e=i.target.closest("button");e&&Y_(e)});qo.querySelector("dialog").addEventListener("cancel",i=>{i.preventDefault(),Os()});function ju(i){if(!Ut||i.pointerId!==Ut.id||Ut.swiped)return;const e=i.clientX-Ut.x,t=i.clientY-Ut.y;(Math.abs(e)>=22||Math.abs(t)>=22)&&(Ut.moved=!0),Math.abs(e)>=26&&Math.abs(e)>Math.abs(t)*1.15&&(Ut.swiped=!0,Gr.swipeCount++,Or(e>0?1:-1))}Ln.addEventListener("pointerdown",i=>{Xe.phase!=="playing"||Ut||i.button!==0||!i.isPrimary||(Ln.setPointerCapture(i.pointerId),Ut={id:i.pointerId,x:i.clientX,y:i.clientY,start:i.timeStamp,swiped:!1,moved:!1})});Ln.addEventListener("pointermove",ju);Ln.addEventListener("pointerup",i=>{if(!Ut||i.pointerId!==Ut.id)return;ju(i);const e=Ut;if(Ut=null,e.swiped||i.timeStamp-e.start>=320)return;if(e.moved){Gr.misTapCount++;return}const t=Qt.laneZones(Xe,Li).find(n=>Math.hypot(n.x-e.x,n.y-e.y)<=n.radius);t&&t.lane!==Xe.lane?Ku(t.lane):Ju()});function eh(i){Ut?.id===i.pointerId&&(Ut=null)}Ln.addEventListener("lostpointercapture",eh);Ln.addEventListener("pointercancel",eh);window.addEventListener("keydown",i=>{if(i.altKey||i.ctrlKey||i.metaKey)return;const e=i.code;e==="Tab"&&(Ur=!0);const t=["Enter","Space","KeyW","ArrowUp"].includes(e),n=e==="KeyH"||i.key==="?",s=e==="Escape"||e==="KeyP";if(!(!t&&!n&&!s&&!["KeyA","KeyD","ArrowLeft","ArrowRight","KeyR"].includes(e))){if(i.repeat)return i.preventDefault();if(e==="Space"&&(Nr=!0),gi.unlock(),!(xn&&!s&&!n)&&!(Ur&&(e==="Space"||e==="Enter")&&i.target instanceof HTMLButtonElement)){if(i.preventDefault(),n)return xn?Os():Ko();if(s)return Qu();if(t){Xe.phase==="playing"?Jo():Qt.primaryButton(Xe).click();return}if(e==="KeyR"&&(Xe.phase==="playing"||Xe.phase==="failed"))return Qo();Xe.phase==="playing"&&Or(e==="ArrowLeft"||e==="KeyA"?-1:1)}}});window.addEventListener("keyup",i=>{i.code==="Space"&&(Nr||i.preventDefault(),Nr=!1)});function jo(){$t.getState().phase==="playing"&&(Fs=!0,Zr())}function us(){const i=qt();gi.setAutoMuted(i),fn.setAutoMuted(i),Ls=performance.now(),ys=0,i&&(Ur=$o=Nr=!1,Yo(),jo())}window.addEventListener("blur",()=>{Us=!1,us()});window.addEventListener("pagehide",()=>{Ns=!0,Us=!1,us()});document.addEventListener("visibilitychange",()=>{Ns=document.hidden,us()});window.addEventListener("focus",()=>{Us=!0,Ns||(Ns=document.hidden),us()});window.addEventListener("pageshow",()=>{Ns=document.hidden,Us=Zu(),us()});Ln.addEventListener("webglcontextlost",jo);Ln.addEventListener("webglcontextrestored",()=>{Fr=!0});window.addEventListener("resize",()=>{Li.resize(),Fr=!0});us();Th({version:"2.0",getState:()=>$t.getState(),getInteractiveTargets:()=>Qt.targets(Xe,Li),loadLevel:Ar,loadEndless:qu,resetLevel:Qo,setLane:Ku,fire:Jo,setPaused:Yu,skipTutorial:$u,openRulesModal:Ko,closeRulesModal:Os,getAudioLog:()=>gi.getAudioLog(),getHapticsLog:()=>fn.getLog(),getTelemetry:()=>({...Xu.read(),...Gr,firstRewardSec:Ir,rulesModalOpen:xn,manualPaused:Wr,systemPaused:Fs||qt(),backgrounded:qt(),autoMuted:qt(),userMuted:Qn,hapticsEnabled:fn.isEnabled(),storageAvailable:_n.available})});function th(i){const e=qt();e&&jo();const t=Math.min(Math.max((i-Ls)/1e3,0),.05);Ls=i;const n=e||xn||Qt.levelsOpen||Xe.phase==="paused";!n||Fr?(ys&&Xu.record(i-ys),ys=i,n||$t.tick(t),_i(n?0:t),Fr=!1):ys=0,requestAnimationFrame(th)}_i();requestAnimationFrame(th);
