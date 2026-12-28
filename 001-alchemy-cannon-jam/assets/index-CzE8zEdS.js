var wh=Object.defineProperty;var Ch=(n,e,t)=>e in n?wh(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var q=(n,e,t)=>Ch(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const Fh={tap:[10],slide:[10],warn:[14,35,14],charge:[12,22,14],hit:[16],combo:[18,20,26],ice_melt:[14,18,12],unlock:[16,20,24],win:[25,45,55],fail:[40,30,40]},Dl={tap:0,slide:0,warn:0,hit:1,combo:1,charge:2,ice_melt:2,unlock:3,win:4,fail:4},Lh=70,Ph=95,Dh=200;class Ih{constructor(){q(this,"enabled",!0);q(this,"autoSuspended",!1);q(this,"nextPulseMs",0);q(this,"nextImpactMs",0);q(this,"comboAccentTick",0);q(this,"log",[]);q(this,"next",0)}trigger(e,t){(e==="hit"||e==="combo")&&t!==void 0&&(e=t>=4?"combo":"hit"),this.triggerBatch([e])}triggerBatch(e){if(!e.length)return;let t=0;for(let s=1;s<e.length;s++)Dl[e[s]]>Dl[e[t]]&&(t=s);const i=performance.now();e.forEach((s,r)=>{let a=s;const c=a==="hit"||a==="combo",l=a==="win"||a==="fail";let o;this.autoSuspended?o="suspended":this.enabled?r!==t?o="batch":!l&&i<this.nextPulseMs?o="cooldown":c&&i<this.nextImpactMs&&(o="impact_interval"):o="disabled",!o&&a==="combo"?(this.comboAccentTick%4!==0&&(a="hit"),this.comboAccentTick++):!o&&(l||a==="charge"||a==="unlock")&&(this.comboAccentTick=0);const u=Fh[a];if(!o){const h=u.reduce((f,_)=>f+_,0);this.nextPulseMs=i+Math.max(Lh,h),c&&(this.nextImpactMs=i+Ph)}let d=!1;try{d=typeof navigator<"u"&&typeof navigator.vibrate=="function",d&&!o&&navigator.vibrate(u)}catch{d=!1}this.log[this.next]={timeMs:i,event:a,pattern:u,supported:d,enabled:this.enabled,suspended:this.autoSuspended,throttled:!!o,reason:o},this.next=(this.next+1)%Dh})}setAutoSuspended(e){if(this.autoSuspended!==e&&(this.autoSuspended=e,e)){this.nextPulseMs=this.nextImpactMs=0;try{navigator.vibrate?.(0)}catch{}}}setEnabled(e){this.enabled=e}isEnabled(){return this.enabled}toggle(){return this.setEnabled(!this.enabled),this.enabled}getLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e,pattern:[...e.pattern]}))}clearLog(){this.next=this.log.length=0,this.comboAccentTick=0}}const da=.72,Uh=300,Nh=55,ui=[523.25,587.33,659.26,783.99,880,1046.5,1174.66,1318.51,1567.98,1760];function fa(n){const e=Math.max(1,Math.floor(n));if(e<=10)return ui[e-1];if(e<=20)return ui[1+(e-8)%6];const t=e-21;return ui[1+(t%4+Math.floor(t/4))%6]}class Oh{constructor(){q(this,"ctx",null);q(this,"master");q(this,"whiteNoise");q(this,"active",new Set);q(this,"userMuted",!1);q(this,"autoMuted",!1);q(this,"resumeFailed",!1);q(this,"log",[]);q(this,"next",0);q(this,"lastPlayMs",{slide:-1/0,cannon_shot:-1/0,voxel_shatter:-1/0});q(this,"release",e=>{const t=e.target;t.disconnect(),this.active.delete(t)})}getAudioLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e}))}clearAudioLog(){this.next=this.log.length=0}isUnlocked(){return this.ctx?.state==="running"&&!this.resumeFailed}level(e,t,i,s=0,r){const a=performance.now();if(e==="slide"||e==="cannon_shot"||e==="voxel_shatter"){if(a-this.lastPlayMs[e]<Nh)return 0;this.lastPlayMs[e]=a}const c=this.isMuted(),l=!this.ctx||this.ctx.state==="closed"||c||this.resumeFailed?0:i;return this.log[this.next]={timeMs:a,sound:e,freqHz:t,combo:s,gain:l*da,muted:c,...r},this.next=(this.next+1)%Uh,l}unlock(){if(!this.ctx||this.ctx.state==="closed"){this.cancelSources(),this.resumeFailed=!1;try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=this.isMuted()?0:da;const i=t.createDynamicsCompressor();i.threshold.value=-15,i.knee.value=10,i.ratio.value=8,i.attack.value=.002,i.release.value=.12,this.master.connect(i),i.connect(t.destination),this.whiteNoise=t.createBuffer(1,t.sampleRate,t.sampleRate);const s=this.whiteNoise.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1}catch{this.ctx?.close?.().catch(()=>{}),this.ctx=null;return}}(this.ctx.state!=="running"||this.resumeFailed||this.isMuted())&&this.syncMute()}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncMute())}toggleMute(){return this.setUserMuted(!this.userMuted),this.userMuted}isMuted(){return this.userMuted||this.autoMuted}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncMute())}cancelSources(){for(const e of this.active)e.stop(),e.disconnect();this.active.clear()}async syncMute(){const e=this.ctx;if(e)try{this.isMuted()?(this.master.gain.value=0,this.cancelSources(),await e.suspend()):(this.resumeFailed=!1,this.master.gain.value=da,await e.resume())}catch{this.ctx===e&&e.state!=="running"&&(this.resumeFailed=!0,this.cancelSources())}}schedule(e,t,i){e.onended=this.release,e.start(t),e.stop(i),this.active.add(e)}envelope(e,t,i,s,r,a=0){const c=e.createGain(),l=t+r;return c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(s,l),a>0&&c.gain.linearRampToValueAtTime(s*.78,l+a),c.gain.exponentialRampToValueAtTime(1e-4,t+i),c.connect(this.master),c}tone(e,t,i,s={}){const r=this.ctx;if(!r||!i)return;const a=r.currentTime+(s.delay??0),c=a+t,l=r.createOscillator();l.type=s.wave??"sine",l.frequency.setValueAtTime(e,a),s.bendHz&&l.frequency.exponentialRampToValueAtTime(s.bendHz,a+t*.24),s.endHz&&l.frequency.exponentialRampToValueAtTime(s.endHz,c),l.connect(this.envelope(r,a,t,i,s.attack??.004,s.hold)),this.schedule(l,a,c)}noise(e,t,i,s,r=0,a=!1){const c=this.ctx;if(!c||!s)return;const l=c.currentTime+r,o=c.createBufferSource();o.buffer=this.whiteNoise,o.loop=!0,o.playbackRate.value=.9+Math.random()*.2;const u=c.createBiquadFilter();u.type="bandpass",u.Q.value=a?.8:1.35,u.frequency.setValueAtTime(e,l),u.frequency.exponentialRampToValueAtTime(t,l+i),o.connect(u),u.connect(this.envelope(c,l,i,s,a?i*.1:.002,a?i*.65:0)),this.schedule(o,l,l+i)}mallet(e,t,i=0,s=.26,r=e){this.tone(e,s,t*.86,{delay:i,endHz:r,hold:.018});const a=e*4.01<=2350?e*4.01:e*2<=2350?e*2:e;this.tone(a,.062,t*.14,{delay:i,attack:.002})}bell(e,t,i){this.tone(e,.48,t*.82,{delay:i,attack:.008,hold:.025}),this.tone(e*2.01,.19,t*.18,{delay:i})}bubble(e,t,i=0){this.tone(e,.105,t,{bendHz:e*1.92,endHz:e*2.1,delay:i,hold:.009})}playPop(e=1){const t=fa(e)*.5,i=this.level("pop",t,.19,e);this.bubble(t,i)}playSlide(){const e=this.level("slide",330,.26);e&&(this.noise(1450,580,.15,e*.29),this.tone(330,.14,e*.32,{wave:"triangle",endHz:196,attack:.012}),this.bubble(245,e*.39,.064))}playSandPour(e=.32){const t=this.level("sand_pour",ui[0],.22);if(!t)return;const i=Number.isFinite(e)?Math.max(.05,e):.32;this.noise(1120,4100,i,t*.36,0,!0);const s=Math.min(8,Math.max(2,Math.round(i*15)));for(let r=0;r<s;r++){const a=i*r/s,c=ui[r];this.mallet(c,t*.36,a,.17),this.bubble(c*.5,t*.28,a+.015)}}playCannonReady(){const e=this.level("cannon_ready",659.26,.27);this.tone(659.26,.14,e*.45,{bendHz:988,endHz:1174.66,hold:.029}),this.mallet(1046.5,e*.55,.069)}playCannonShot(e=1){const t=fa(e),i=e<=10?0:e<=20?1:e<=30?2:Math.floor((e-1)/10)%3,s=i===0?"marimba":i===1?"bell":"chime",r=s==="chime"||s==="bell"&&e%4===0,a=s==="chime"?e%2===0:e%8===0,c=r?t*(a?2:1.5):void 0,l=this.level("cannon_shot",t,t>1100?.205:.24,e,{timbre:s,accentHz:c});if(!l)return;if(s==="marimba"){this.mallet(t,l*.62,.009,.21),this.bubble(t*.38,l*.38);return}const o=s==="chime";this.bubble(t*.38,l*.19),this.tone(t,o?.245:.32,l*(r?.46:.64),{attack:.002,hold:.012}),this.tone(t*(o?1.5:2),.105,l*.17,{attack:.002}),c&&this.tone(c,.19,l*.18,{delay:.035,hold:.01})}playVoxelShatter(e=1){const t=fa(e),i=t<1050?t*2:t,s=this.level("voxel_shatter",i,.125,e);s&&(this.noise(3700,1650,.057,s*.46),this.tone(i,.135,s*.38,{delay:.017}),this.tone(i*(i*1.5<=2350?1.5:.75),.105,s*.16,{delay:.041}))}playIceBlocked(){const e=this.level("ice_blocked",1174.66,.17);this.noise(4100,2e3,.051,e*.24),this.tone(1174.66,.125,e*.54,{attack:.002,endHz:1046.5}),this.tone(2093,.08,e*.22,{delay:.012})}playIceMelt(e=1){const t=this.level("ice_melt",1318.51,.18,0,{count:e});if(!t)return;this.noise(5100,2100,.18,t*.3);const i=[1318.51,1567.98,1760,2093,2349.32],s=Math.min(e+1,i.length);for(let r=0;r<s;r++)this.tone(i[r],.18,t*.7/s,{delay:.038*r,attack:.002,hold:.012})}playKeyUnlock(e=0){const t=this.level("gate_unlock",783.99,.24,0,{delaySec:e});this.bell(783.99,t*.48,e),this.bell(1046.5,t*.5,e+.085),this.bell(1567.98,t*.48,e+.18)}playSlotWarn(){const e=this.level("slot_warn",392,.15);this.tone(392,.22,e,{wave:"triangle",bendHz:523.25,endHz:293.66,hold:.055}),this.tone(330,.26,e*.85,{wave:"triangle",delay:.158,bendHz:440,endHz:261.63,hold:.065})}playToolUse(){const e=this.level("tool_use",587.33,.25);this.bell(587.33,e*.53,0),this.bell(880,e*.29,.052),this.bell(1174.66,e*.18,.096)}playWin(){const e=this.level("win",ui[0],.31);[0,2,3,4,5,7].forEach((t,i)=>{const s=i*.084+(i===5?.065:0);this.mallet(ui[t],e*.57,s,i===5?.52:.34),i%2&&this.bell(ui[t]*2,e*.22,s+.012)}),this.mallet(523.25,e*.34,.485,.5)}playLose(){const e=this.level("lose",523.25,.21);this.mallet(523.25,e,0,.38,392),this.mallet(392,e*.9,.15,.4,330),this.mallet(330,e*.78,.32,.54,261.63)}}function Is(n,e){if(e.iceCount>0||e.draining)return[];const{rows:t,cols:i}=n,s=new Uint8Array(t*i);for(const l of n.blocks)if(!(l.id===e.id||l.draining))for(const{dr:o,dc:u}of l.cells)s[(l.r+o)*i+l.c+u]=1;const r=new Uint8Array(t*i),a=[{r:e.r,c:e.c,distance:0}];r[e.r*i+e.c]=1;function c(l,o,u){if(!(l<0||o<0||l>=t||o>=i||r[l*i+o])){r[l*i+o]=1;for(const{dr:d,dc:h}of e.cells){const f=l+d,_=o+h;if(f<0||f>=t||_<0||_>=i||s[f*i+_])return}a.push({r:l,c:o,previous:u,distance:u.distance+1})}}for(let l=0;l<a.length;l++){const o=a[l];e.axisLock!=="horizontal"&&(c(o.r-1,o.c,o),c(o.r+1,o.c,o)),e.axisLock!=="vertical"&&(c(o.r,o.c-1,o),c(o.r,o.c+1,o))}return a}function Us(n,e,t,i,s){let r=1/0,a=1/0,c=-1/0,l=-1/0;for(const{dr:o,dc:u}of e.cells)r=Math.min(r,t+o),c=Math.max(c,t+o),a=Math.min(a,i+u),l=Math.max(l,i+u);if(r<0||a<0||c>=n.rows||l>=n.cols)return null;for(const o of n.gates){if(o.locked||o.color!==e.color||s!==void 0&&o.id!==s)continue;const{side:u,start:d,span:h}=o;if(u==="top"||u==="bottom"){if((u==="top"?r===0:c===n.rows-1)&&a>=d&&l<d+h)return o}else if((u==="left"?a===0:l===n.cols-1)&&r>=d&&c<d+h)return o}return null}function Cr(n,e,t){for(const i of Is(n,e)){const s=Us(n,e,i.r,i.c,t);if(!s)continue;const r=[];for(let a=i;a;a=a.previous)r.push({r:a.r,c:a.c});return{gateId:s.id,targetR:i.r,targetC:i.c,path:r.reverse()}}return null}function nu(n){const e=[];for(const t of n.blocks){const i=Cr(n,t);i&&e.push({blockId:t.id,...i})}return e}function Bh(n,e){const t=new Set(nu(n).map(r=>r.blockId));let i=-1/0,s=null;for(const r of Is(n,e)){if(r.distance<1||r.distance>2)continue;const a={...e,r:r.r,c:r.c},c={...n,blocks:n.blocks.map(o=>o===e?a:o)};let l=-r.distance;for(const o of c.blocks){if(o===a||t.has(o.id))continue;const u=Is(c,o);l+=u.length/(n.rows*n.cols),u.some(d=>Us(c,o,d.r,d.c))&&(l+=n.exposedColorCounts[o.color]?20:10)}l>i&&(i=l,s={r:r.r,c:r.c})}return s}const Ii=[0,1,0],Vr=[0,1,2,1,0],Ht=[1,2,2,2,1],mi=[0,2,2,3,2,2,0],hn=[1,2,3,3,3,2,1],gi=[1,2,3,4,4,4,3,2,1],Ja=[2,3,4,4,4,4,4,3,2],An=[-1,1];class kh{constructor(){q(this,"grid",new Map)}put(e,t,i,s,r){const a={gx:e,gy:t,gz:i,part:s};r&&(a.accent=r),this.grid.set([e,t,i].join(),a)}slice(e,t,i,s=0,r=0){t.forEach((a,c)=>{const l=s+c-Math.floor(t.length/2);for(let o=-a;o<=a;o++)this.put(r+o,e,l,i)})}mark(e,t,i){let s;for(const r of this.grid.values())r.gx===e&&r.gy===t&&(!s||r.gz>s.gz)&&(s=r);if(!s)throw new Error("Missing surface for "+i);s.accent=i}face(e,t){for(const i of An)this.mark(i*t,e,"eye"),this.mark(i*(t+1),e-1,"cheek")}cells(){return[...this.grid.values()]}}function zh(n,e){for(const t of An){for(const i of[-3,-2,0,1])n.put(t,0,i,t<0?"leg_l":"leg_r");n.put(2*t,6,0,"ear"),n.put(t,6,1,"ear"),n.put(2*t,6,1,"ear"),n.put(2*t,7,1,"ear")}for(const t of[1,2])n.slice(t,e?Ht:[1,1,1,1,1],"torso",-1);for(const t of[3,4])n.slice(t,e?Ht:[1,2,2,1],"head",e?0:1);n.slice(5,[1,2,1],"head",1),n.slice(3,[1],"head",3),n.put(0,2,-4,"torso"),n.slice(3,[0,0,0],"torso",-3),n.face(4,1),n.mark(0,3,"nose")}function Gh(n){n.slice(0,Vr,"base");for(const e of[1,2])n.slice(e,Ht,"base");n.slice(3,[0,1,2,3,2,1,0],"torso"),n.slice(4,Vr,"head"),n.slice(5,Ii,"head",0,1),n.put(0,6,0,"accent","cherry");for(const e of An)n.put(3*e,2,0,"accent"),n.put(0,2,3*e,"accent"),n.mark(e,4,"sprinkle");n.face(2,1)}function Hh(n,e){n.slice(0,Ht,"base"),n.slice(1,e>1?mi:Ht,"base"),n.slice(2,e?hn:Ht,"torso"),n.slice(3,hn,"torso"),n.slice(4,e?mi:Ht,"head"),n.slice(5,Vr,"head");for(const t of An)n.slice(4,Ii,"head",0,2*t),n.slice(5,Ii,"head",0,2*t),n.mark(2*t,5,"sprinkle");n.put(0,6,0,"accent","cherry");for(let t=5;t<=7;t++)n.put(2,t,-1,"accent");n.put(3,7,-1,"accent","sprinkle"),n.face(2,1)}function Vh(n,e){n.slice(0,e?mi:Ht,"base");for(let t=1;t<=4;t++)n.slice(t,hn,"torso");n.slice(5,Ht,"head");for(const t of[0,1])n.slice(t,[1],"accent",3);n.slice(1,[1],"accent",4),n.put(0,2,4,"accent"),n.slice(6,Ii,"head");for(const t of An)n.mark(2*t,3,"sprinkle"),n.put(2*t,6,0,"head"),n.put(2*t,7,0,"head"),n.put(0,6,2*t,"head"),n.put(3*t,7,0,"head");n.put(0,7,0,"head"),n.put(0,8,0,"head")}function Wh(n,e){n.slice(0,gi,"base"),n.slice(1,e>=2?Ja:gi,"torso"),n.slice(2,e?Ja:gi,"torso"),n.slice(3,[Ht,mi,mi,hn][e],"head"),n.slice(4,e>=2?mi:Ht,"head"),n.slice(5,e>=3?mi:Ht,"head");for(const t of An){for(const i of An)n.put(i,1,4*t,"accent");n.mark(t,5,"sprinkle"),n.mark(3*t,2,"sprinkle")}for(const t of[-2,0,2]){const i=t===0?9:8;for(let s=6;s<i;s++)n.put(t,s,0,"accent");n.put(t,i,0,"accent","flame")}}function Xh(n,e){n.slice(0,e?[1,3,4,4,4,4,4,3,1]:gi,"base"),n.slice(1,hn,"torso");for(const t of[2,3])n.slice(t,[1,2,3,3,3,3,3,2,1],"torso");n.slice(4,hn,"torso");for(const t of[5,6,7])n.slice(t,t<=4+e?mi:Ht,"head",2);n.slice(8,e>=3?Ht:Vr,"head",2),n.slice(4,[1,1],"torso",-3),n.put(0,4,-5,"torso");for(const t of An){for(const i of[2,3])n.slice(i,[0,0,0],t<0?"arm_l":"arm_r",-1,t*4);n.put(t*3,1,2,"base"),n.put(t*3,1,-2,"base"),e&&(n.put(t*2,1,-3,"base"),n.put(t*2,1,3,"base"))}for(let t=-1;t<=1;t++)for(const i of[5,6])n.put(t,6,i,"accent","bill");n.face(7,1)}function qh(n,e){for(const t of An)n.slice(0,[1,1,1,1],t<0?"leg_l":"leg_r",1,2*t);n.slice(1,hn,"torso");for(const t of[2,3])n.slice(t,e?Ja:gi,"torso");n.slice(4,hn,"torso"),n.slice(5,[0,2,2,3,3,3,0],"torso"),n.slice(0,[0,0],"torso",1);for(const t of An)for(const i of[3,4])n.slice(i,[1,1,1],t<0?"arm_l":"arm_r",2,3*t);n.put(0,4,-4,"torso");for(const t of[6,7,8])n.slice(t,hn,"head",1);n.slice(9,Ht,"head",1),n.slice(6,[2,1],"head",5),n.slice(7,[1],"head",5),n.slice(2,[0,1,1,1],"torso",-5),n.slice(3,[0,1,1],"torso",-5),n.put(0,3,-7,"torso");for(const[t,i]of[[10,1],[10,0],[9,-2],[8,-3],[7,-3],[5,-4],[4,-5],[4,-6]])n.put(0,t,i,"accent");n.face(8,2),n.mark(0,7,"nose")}function Yh(n,e){n.slice(0,[2,2,3,4,4,4,3,2,2],"base"),n.slice(1,[2,3,3,3,3,3,2],"torso");for(const t of An)n.slice(1,Ht,t<0?"leg_l":"leg_r",1,2*t),n.slice(9,[1,1,1],"ear",0,t*3),n.slice(10,[0,0],"ear",0,t*3);for(const t of[2,3])n.slice(t,e?gi:hn,"torso");n.slice(4,hn,"torso"),e||n.slice(2,[1,3,3,3,3,3,1],"torso"),n.slice(5,hn,"accent"),n.put(0,5,4,"accent","cherry"),n.put(0,4,4,"accent"),n.slice(6,gi,"head"),n.slice(7,gi,"head"),n.slice(8,[2,3,3,3,3,3,2],"head");for(const t of[2,3])n.slice(t,Ii,"arm_r",3,2);for(let t=3;t<=5;t++)n.slice(t,Ii,"arm_l",2,-4);n.slice(6,[0,0,0],"arm_l",2,-5),n.put(-4,6,2,"arm_l"),n.put(-4,8,1,"arm_l"),n.put(2,4,3,"arm_r");for(const t of[7,8])n.slice(t,Ii,"arm_l",2,-5);n.slice(9,[0,0],"arm_l",3,-5),n.face(7,2),n.mark(0,6,"nose")}function Zh(n){const e=new kh;let t;return n===1||n===3?(t="corgi",zh(e,n===3)):n===2?(t="cupcake",Gh(e)):n<=6?(t="sundae",Hh(e,n-4)):n<=8?(t="pineapple",Vh(e,n===8)):n<=12?(t="cake",Wh(e,n-9)):n<=16?(t="duck",Xh(e,n-13)):n<=18?(t="dino",qh(e,n===18)):(t="luckycat",Yh(e,n===20)),{theme:t,cells:e.cells()}}function Kh(n){const e=n.map(s=>s.gx),t=n.map(s=>s.gy),i=n.map(s=>s.gz);return{minX:Math.min(...e),maxX:Math.max(...e),minY:Math.min(...t),maxY:Math.max(...t),minZ:Math.min(...i),maxZ:Math.max(...i)}}const pa=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],iu=31,Il=16,Js=Math.cos(52*Math.PI/180),$h=Math.tan(52*Math.PI/180),Fn=1e-9;function Fr(n){const e=-Math.sin(n),t=Math.cos(n),i=(t>=Js-Fn?1:-t>=Js-Fn?2:0)|(e>=Js-Fn?4:-e>=Js-Fn?8:0);return{x:e,z:t,faces:i}}class Zo{constructor(e,t){q(this,"cx");q(this,"cz");q(this,"neighbors");q(this,"index");q(this,"width");q(this,"depth");this.bounds=t;const{minX:i,maxX:s,minY:r,maxY:a,minZ:c,maxZ:l}=t;this.cx=(i+s)/2,this.cz=(c+l)/2,this.width=s-i+1,this.depth=l-c+1,this.index=new Int32Array(this.width*this.depth*(a-r+1)).fill(-1),this.neighbors=new Int32Array(e.length*6),e.forEach(({gx:o,gy:u,gz:d},h)=>{this.index[this.offset(o,u,d)]=h}),e.forEach(({gx:o,gy:u,gz:d},h)=>{for(let f=0;f<6;f++){const[_,M,p]=pa[f];this.neighbors[h*6+f]=this.at(o+_,u+M,d+p)}})}offset(e,t,i){const s=this.bounds;return((t-s.minY)*this.depth+i-s.minZ)*this.width+e-s.minX}at(e,t,i){const s=this.bounds;return e<s.minX||e>s.maxX||i<s.minZ||i>s.maxZ||t<s.minY||t>s.maxY?-1:this.index[this.offset(e,t,i)]}shellDepths(){const e=new Int16Array(this.neighbors.length/6).fill(-1),t=[];for(let i=0;i<e.length;i++)for(let s=0;s<5;s++)if(this.neighbors[i*6+s]<0){e[i]=0,t.push(i);break}for(let i=0;i<t.length;i++){const s=t[i];for(let r=0;r<6;r++){const a=this.neighbors[s*6+r];a<0||e[a]!==-1||(e[a]=e[s]+1,t.push(a))}}return e}clearRay(e,t,i,s){const[r,,a]=pa[t],c=Math.sign(i.x),l=Math.sign(i.z),o=Math.abs(i.x)<Fn?1/0:1/Math.abs(i.x),u=Math.abs(i.z)<Fn?1/0:1/Math.abs(i.z);let d=r?o:o/2,h=a?u:u/2,f=e.gx+r,_=e.gz+a;const M=this.bounds;for(;f>=M.minX&&f<=M.maxX&&_>=M.minZ&&_<=M.maxZ;){if(s[this.index[this.offset(f,e.gy,_)]]?.alive)return!1;const p=Math.min(d,h)+Fn;d<=p&&(f+=c,d+=o),h<=p&&(_+=l,h+=u)}return!0}clearTop(e,t){for(let i=e.gy+2;i<=this.bounds.maxY;i++)if(t[this.at(e.gx,i,e.gz)]?.alive)return!1;return!0}openWedge(e,t,i,s){const[r,,a]=pa[t],c=this.bounds;let l=0;e:for(;l<$h;)for(let o=1;;o++){const u=Math.floor((o-1)*l+.5+Fn),d=Math.floor(o*l+.5+Fn);for(let h=u;h<=d;h++){const f=e.gx+r*o+i*a*h,_=e.gz+a*o-i*r*h;if(f<c.minX||f>c.maxX||_<c.minZ||_>c.maxZ)return!0;if(s[this.index[this.offset(f,e.gy,_)]]?.alive){if(o===1)return!1;l=(h+.5)/(o-1);continue e}}}return!1}hasOpening(e,t,i){if(t&Il&&this.clearTop(e,i))return!0;for(let s=0;s<4;s++)if(t&1<<s&&(this.openWedge(e,s,1,i)||this.openWedge(e,s,-1,i)))return!0;return!1}isFrontFacing(e,t,i,s){const r=t&i.faces;if(r){for(let a=0;a<4;a++)if(r&1<<a&&this.clearRay(e,a,i,s))return!0}return!(t&Il)||(e.gx-this.cx)*i.x+(e.gz-this.cz)*i.z<-Fn?!1:this.clearTop(e,s)}}const Qh=[{name:"Berry Pup",palette:"RGBA",board:"..... .00.. ...1. .2.1. .....",channels:"RBR"},{name:"Twin Cupcake",palette:"BGRA",board:"..... ..0.1 22..1 ..3.. .....",channels:"RBRB"},{name:"Kiwi Corgi",palette:"GRBA",board:".0... .0.11 ..2.. 33..4 ...5.",channels:"RGBRBG"},{name:"Honey Paws",palette:"ARGB",shells:["GRBA",.12],board:"....0. .11.0. 2.1..3 2..44. .55..6 ...7..",channels:"GRABBRAG"},{name:"Frosty Cone",palette:"BRGA",shells:["GRBA",.15],board:"..0... 1..22. 13.22. .3...4 5..6.4 ..77.8",channels:"BARGAABRG",ice:{2:1}},{name:"Mint Parfait",palette:"AGRB",shells:["GRBA",.12],board:".000.1 ..0..1 2..3.. .4.355 .4..6. 7..8..",channels:"RRABGBGAB",ice:{0:1,6:2}},{name:"Berry Swirl",palette:"RABG",shells:["RBGA",.2],board:"0...11 0.2.1. ..2..3 44..53 ..665. .7...8",channels:"ARRRABBGB",ice:{1:2,7:1}},{name:"Mango Float",palette:"AGRB",shells:["RGBA",.24],board:"...00. .1..0. 211..3 .4.5.3 64.5.. ..7.89",channels:"GABRABABRG",ice:{0:2,6:1}},{name:"Chilly Tart",palette:"BAGR",shells:["RGBA",.12],board:".0..11 .022.. 3.22.4 3..5.4 .6.577 8..9..",channels:"BGRARABGRR",ice:{2:3,5:1,9:2}},{name:"Sunny Layer",palette:"AGBR",shells:["RABG",.24,.22],board:".000.1 ..0..1 2..3.4 2553.. ..6.77 8...9.",channels:"RARBAGBRBR",ice:{0:3,3:1,7:2}},{name:"Candle Wish",palette:"GRAB",shells:["RABG",.2],board:"0...1. 0.2.13 .42..3 54..66 5..7.8 .9.7.a",channels:"ABBRAGRGAAR",ice:{1:1,6:2},key:"5",locked:"B",vertical:"2",horizontal:"4"},{name:"Creamy Crown",palette:"BARG",shells:["GRBA",.12],board:"0..11. ..21.3 442..3 .5.6.7 85.6.. .9..aa",channels:"BBGRGARAABR",ice:{1:2,7:1},key:"3",locked:"B",vertical:"6",horizontal:"4"},{name:"Berry Duckling",palette:"RBAG",shells:["RAGB",.05],board:"..0.1. 2.0.13 2..4.3 .554.. 65..78 6.9.a.",channels:"BRAGGARBABB",ice:{1:3,5:1,8:2},key:"2",locked:"G",vertical:"0",horizontal:"4"},{name:"Mango Quack",palette:"BGRA",shells:["ARGB",.08],board:"0.11.2 0.11.2 .3..44 53.6.. .7.68. 9..a8b",channels:"BRARGABRGGAB",ice:{1:3,3:2,8:1},key:"2",locked:"G",horizontal:"45",vertical:"6"},{name:"Splashy Pond",palette:"GBRA",shells:["BAGR",.24],board:"0..11. 02..1. .2.3.4 55.364 7..86. .9.a.b",channels:"RRBBGARBAAAG",ice:{1:3,4:2,8:1},key:"0",locked:"G",vertical:"23",horizontal:"5"},{name:"Bubble Bath",palette:"ARBG",shells:["RBGA",.12,.32],board:".0.11. .0.21. 3..2.4 356..4 .56.78 9..a.b",channels:"BRGAGBRGGARB",ice:{1:3,5:2,7:1},key:"3",locked:"R",vertical:"06",horizontal:"3"},{name:"Berry Rex",palette:"BAGR",shells:["AGBR",.24],board:"0..1.2 0.31.2 .43..5 64..75 .88.7. 9.8abc",channels:"RBGARABARRBBG",ice:{3:3,7:2,8:1},key:"5",locked:"G",vertical:"14",horizontal:"5"},{name:"Kiwi Stego",palette:"BRGA",shells:["BGRA",.18,.22],board:"01..2. .13.24 5.3..4 5..667 .8.6.7 .89abc",channels:"AABBGARGRGRBA",ice:{1:3,3:2,7:2,8:1},key:"4",locked:"B",horizontal:"5",vertical:"23"},{name:"Sunny Lucky",palette:"BAGR",shells:["GARB",.2,.32],board:"0.11.2 0..1.2 .34..5 634775 6..8.. .9a8bc",channels:"ARBGGGRBBARRA",ice:{1:3,4:2,7:2,8:1},key:"4",locked:"R",horizontal:"53",vertical:"78"},{name:"Grand Cat",palette:"BGRA",shells:["BAGR",.2,.32],board:"0..1.2 0331.2 .33.4. 56..47 56.8.7 9.abcd",channels:"BBAAGABRBRRARG",ice:{1:3,3:3,6:2,8:1},key:"7",locked:"G",horizontal:"54",vertical:"1"}],Jh={R:"red",G:"green",B:"blue",A:"amber"},Ul=["top","right","bottom","left"];function jh(n,e){const t="RGBA",i=y=>Jh[n.palette[t.indexOf(y)]],s=e+1,{theme:r,cells:a}=Zh(s),c=Kh(a),l=new Zo(a,c),o=l.shellDepths(),u=Math.max(...o),d=a.map(({gx:y,gz:A},b)=>{const T=y-l.cx,E=A-l.cz;return s===1?E>0&&l.neighbors[b*6+1]!==-1?"R":"B":s===3&&T>0&&T>Math.abs(E)-1?"G":E>=0?"R":"B"});if(n.shells){const[[y,A,b,T],E,m=.16]=n.shells,v=I=>8*[...n.channels].filter(Y=>Y===I).length,F=[],w=[],L=new Set;for(let I=0;I<a.length;I++)if(o[I]===0)F.push(I);else{w.push(I);for(let Y=0;Y<5;Y++)L.add(l.neighbors[I*6+Y])}const N=I=>a[I].gz-a[I].gx*.55,P=I=>+(a[I].part==="accent"||!!a[I].accent);F.sort((I,Y)=>Number(L.has(I))-Number(L.has(Y))||P(Y)-P(I)||N(I)-N(Y)),w.sort((I,Y)=>o[Y]-o[I]||N(Y)-N(I));const O=Math.round(F.length*E),G=Math.max(v(A)-O,Math.round(w.length*m)),Q=Math.min(w.length-v(b),Math.max(w.filter(I=>o[I]>=2).length,G+v(T)));F.forEach((I,Y)=>{d[I]=Y<O?A:y}),w.forEach((I,Y)=>{d[I]=Y<G?A:Y<Q?T:b})}const h=a.map((y,A)=>({...y,id:"v"+A,depthFromSurface:o[A],layer:u-o[A],color:i(d[A])})),f=n.board.split(" "),_=f.length,M=f[0].length,p=[...n.channels].map((y,A)=>{const b=A.toString(36),T=f.flatMap((v,F)=>[...v].flatMap((w,L)=>w===b?[{r:F,c:L}]:[])),E=Math.min(...T.map(v=>v.r)),m=Math.min(...T.map(v=>v.c));return{id:b,color:i(y),r:E,c:m,cells:T.map(v=>({dr:v.r-E,dc:v.c-m})),ammo:0,iceCount:n.ice?.[b]??0,hasKey:n.key===b,axisLock:n.horizontal?.includes(b)?"horizontal":n.vertical?.includes(b)?"vertical":null}}),g=[];for(const[y,A]of[...t].entries()){const b=p.filter(w=>w.color===i(A)).sort((w,L)=>L.cells.length-w.cells.length);if(!b.length)continue;g.push({id:Ul[y],color:i(A),side:Ul[y],start:1,span:_-2,locked:!!n.locked?.includes(A)});const E=h.filter(w=>w.color===i(A)).length-8*b.length;if(E<0)throw new Error("Insufficient ammo at Lv "+s+" for "+A);const m=b.reduce((w,L)=>w+1+L.cells.length,0);let v=0,F=0;for(const w of b){F+=1+w.cells.length;const L=Math.round(E*F/m);w.ammo=8+L-v,v=L}}return{level:s,sculptureTheme:r,bounds3d:c,fireInterval:(48-Math.round(18*e/19))/1e3,name:n.name,rows:_,cols:M,maxSlots:4,blocks:p,gates:g,golemVoxels:h,tutorialHint:e===0?{blockId:"0",gateId:"top"}:void 0,tools:{undo:3,melt:1,hint:2}}}const ja=Qh.map(jh);function Lr(n){return ja[Number.isFinite(n)?Math.max(0,Math.min(ja.length-1,Math.trunc(n)-1)):0]}const Nl=.32,si=1e-9,ed=3.5;function ma(){return{red:0,green:0,blue:0,amber:0}}const ga=Math.PI*2;function td(n){const e=n%ga;return e<0?(e+ga)%ga:e||0}function Ko(n,e=!1,t=!1){return{...n,blocks:n.blocks.map(i=>({...i,cells:e?i.cells.map(s=>({...s})):i.cells})),gates:n.gates.map(i=>({...i})),cannons:n.cannons.map(i=>i&&{...i}),golemVoxels:t?n.golemVoxels.slice():n.golemVoxels.map(i=>({...i})),bounds3d:{...n.bounds3d},exposedColorCounts:{...n.exposedColorCounts},frontFacingColorCounts:{...n.frontFacingColorCounts},tools:{...n.tools},hintMove:n.hintMove&&{...n.hintMove}}}class as{constructor(e,t,i){q(this,"state");q(this,"grid");q(this,"masks");q(this,"occluded");q(this,"facing");q(this,"shattered");q(this,"exposedIndices");q(this,"warned",!1);this.events=t,this.state=e;const s=e.golemVoxels;if(this.facing=new Uint8Array(s.length),i){this.grid=i.grid,this.shattered=i.shattered,this.warned=i.warned,this.masks=i.masks.slice(),this.occluded=new Set(i.occluded);const{red:r,green:a,blue:c,amber:l}=i.exposedIndices;this.exposedIndices={red:r.slice(),green:a.slice(),blue:c.slice(),amber:l.slice()},this.facing.set(i.facing);return}this.grid=new Zo(s,e.bounds3d),this.shattered=s.map(r=>({...r,alive:!1,hp:0})),this.masks=new Uint8Array(s.length),this.occluded=new Set,this.exposedIndices={red:[],blue:[],green:[],amber:[]},e.exposedColorCounts=ma();for(let r=0;r<s.length;r++){if(!s[r].alive)continue;let a=iu;for(let c=0;c<5;c++)s[this.grid.neighbors[r*6+c]]?.alive&&(a&=~(1<<c));this.masks[r]=a,a&&this.expose(r)}this.refreshFacing()}static start(e,t,i){const{level:s,name:r,rows:a,cols:c,maxSlots:l,blocks:o,gates:u,golemVoxels:d,tools:h}=e;return new as({sculptureTheme:e.sculptureTheme,bounds3d:{...e.bounds3d},fireInterval:e.fireInterval,turntableAngle:0,autoRotate:!0,autoRotateSpeed:Math.PI/9,autoRotateResumeIn:0,frontFacingColorCounts:ma(),needsRotate:!1,level:s,maxLevels:t,levelName:r,status:"playing",score:0,moves:0,combo:0,elapsedSec:0,rows:a,cols:c,maxSlots:l,initialBlockCount:o.length,hintsUsed:0,undosUsed:0,meltsUsed:0,maxCombo:0,idleSinceHitSec:0,efficiencyBonus:0,starsEarned:0,blocks:o.map(f=>({...f,cells:f.cells.map(_=>({..._}))})),gates:u.map(f=>({...f})),cannons:Array(l).fill(null),golemVoxels:d.map(f=>({...f,alive:!0,hp:1})),totalVoxels:d.length,remainingVoxels:d.length,exposedColorCounts:ma(),tools:{...h},hintMove:null,tutorialActive:!!e.tutorialHint,canUndo:!1},i)}fork(e){return new as(Ko(this.state,!1,!0),e,this)}exposureOrderKey(){const{red:e,green:t,blue:i,amber:s}=this.exposedIndices;return[e,t,i,s,[...this.occluded]].join("/")}expose(e){const t=this.state.golemVoxels;if(!this.grid.hasOpening(t[e],this.masks[e],t)){this.occluded.add(e);return}this.occluded.delete(e);const i=t[e].color;this.exposedIndices[i].push(e),this.state.exposedColorCounts[i]++}exposed(){return this.state.golemVoxels.filter((e,t)=>this.masks[t]&&!this.occluded.has(t))}getTargetableVoxels(e,t){if(!Number.isFinite(e))return[];const i=Fr(e),s=this.state.golemVoxels;return s.filter((r,a)=>this.masks[a]&&!this.occluded.has(a)&&(!t||t===r.color)&&this.grid.isFrontFacing(r,this.masks[a],i,s))}setTurntableAngle(e,t=0){if(!Number.isFinite(e))return;const i=this.state;i.turntableAngle=td(e),Number.isFinite(t)&&(i.autoRotateResumeIn=Math.max(i.autoRotateResumeIn,t)),this.refreshFacing()}refreshFacing(){const e=this.state,t=e.golemVoxels,i=Fr(e.turntableAngle),s=e.frontFacingColorCounts;s.red=s.green=s.blue=s.amber=0;for(let r=0;r<t.length;r++){const a=this.masks[r],c=a&&!this.occluded.has(r)&&this.grid.isFrontFacing(t[r],a,i,t);this.facing[r]=c?1:0,c&&s[t[r].color]++}e.needsRotate=!1;for(const r of e.cannons)!r||r.state==="charging"||(r.state=s[r.color]?"firing":"waiting",r.state==="waiting"&&e.exposedColorCounts[r.color]&&(e.needsRotate=!0))}move({blockId:e,targetR:t,targetC:i,gateId:s}){const r=this.state,a=r.blocks.findIndex(f=>f.id===e),c=r.blocks[a],{color:l,r:o,c:u,ammo:d}=c;if(r.moves++,r.tutorialActive=!1,r.hintMove=null,(o!==t||u!==i)&&(this.events?.push({type:"block_moved",blockId:e,fromR:o,fromC:u,toR:t,toC:i}),c.r=t,c.c=i),!s)return;const h=r.cannons.indexOf(null);r.blocks.splice(a,1),r.cannons[h]={id:"cannon-"+e,slotIndex:h,color:l,ammo:d,maxAmmo:d,fireCooldown:0,state:"charging",chargeProgress:0,sourceGateId:s,lastTargetVoxelId:null},this.events?.push({type:"sand_drain",blockId:e,gateId:s,color:l,slotIndex:h,cells:c.cells.map(({dr:f,dc:_})=>({r:t+f,c:i+_}))});for(const f of r.blocks)f.iceCount<=0||(f.iceCount--,this.events?.push({type:"ice_melt",blockId:f.id,remainingIce:f.iceCount}));if(c.hasKey)for(const f of r.gates)f.locked&&(f.locked=!1,this.events?.push({type:"gate_unlock",gateId:f.id}))}aim(e,t){const i=this.state,s=Fr(i.turntableAngle),r=(e.slotIndex-(i.maxSlots-1)/2)*2;let a=-1,c=-1/0,l=1/0,o=-1/0;for(let u=0;u<t.length;u++){const d=t[u];if(!this.facing[d])continue;const h=i.golemVoxels[d],f=h.gx-this.grid.cx,_=h.gz-this.grid.cz,M=f*s.x+_*s.z,p=Math.abs(f*s.z-_*s.x-r);(M>c+si||Math.abs(M-c)<=si&&(p<l-si||Math.abs(p-l)<=si&&h.gy>o))&&(a=u,c=M,l=p,o=h.gy)}return a}shoot(e,t){const i=this.state,{color:s,slotIndex:r}=e,a=i.golemVoxels,c=this.exposedIndices[s],l=t?c.length-1:this.aim(e,c),o=c[l];c[l]=c[c.length-1],c.pop();const u=a[o];a[o]=this.shattered[o],this.masks[o]=0,i.remainingVoxels--,i.exposedColorCounts[s]--;for(let h=0;h<6;h++){if(h===4)continue;const f=this.grid.neighbors[o*6+h];if(f<0||!a[f].alive)continue;const _=!this.masks[f];this.masks[f]|=1<<(h^1),_&&this.expose(f)}for(const h of this.occluded){const f=a[h];(f.gy===u.gy||f.gx===u.gx&&f.gz===u.gz)&&this.expose(h)}e.lastTargetVoxelId=u.id,e.fireCooldown=i.fireInterval,i.idleSinceHitSec=0,i.maxCombo=Math.max(i.maxCombo,++i.combo);const d=10+Math.min(20,i.combo);if(i.score+=d,this.events){const{id:h,gx:f,gy:_,gz:M}=u;this.events.push({type:"cannon_fire",slotIndex:r,color:s,voxelId:h,gx:f,gy:_,gz:M,combo:i.combo},{type:"voxel_shatter",voxelId:h,color:s,gx:f,gy:_,gz:M,damagePopup:d})}--e.ammo===0&&(i.cannons[r]=null,this.events?.push({type:"cannon_empty",slotIndex:r,color:s})),t||this.refreshFacing()}win(){const e=this.state,t=e.initialBlockCount+2,i=e.hintsUsed+e.undosUsed;e.status="won",e.starsEarned=i===0&&e.moves<=t?3:i<=1||e.moves<=t+2?2:1,e.efficiencyBonus=(e.hintsUsed?0:150)+(e.undosUsed?0:100)+50*Math.max(0,t-e.moves),e.score+=e.efficiencyBonus,this.events?.push({type:"level_won",level:e.level,score:e.score})}advance(e){this.step(e),e===void 0&&this.refreshFacing()}settleForSearch(){this.step()}step(e){const t=this.state,i=e===void 0,s=i?t.exposedColorCounts:t.frontFacingColorCounts;let r=e??1/0;for(;t.status==="playing";){for(const u of t.cannons)u?.state==="charging"&&u.chargeProgress>=1-si&&(u.chargeProgress=1,u.state="waiting",this.events?.push({type:"cannon_charged",slotIndex:u.slotIndex,color:u.color}));let a=!1;for(const u of t.cannons)!u||u.state==="charging"||s[u.color]&&u.fireCooldown<=si&&(this.shoot(u,i),a=!0);if(!t.remainingVoxels){this.win();break}if(a)continue;let c=1/0,l=0;t.needsRotate=!1;for(const u of t.cannons)u&&(u.state==="charging"?c=Math.min(c,(1-u.chargeProgress)*Nl):s[u.color]?(u.state="firing",c=Math.min(c,u.fireCooldown)):(u.state="waiting",t.exposedColorCounts[u.color]?t.needsRotate=!0:l++));if(l===t.maxSlots){t.status="lost",this.events?.push({type:"level_lost",level:t.level});break}if(l===t.maxSlots-1&&!this.warned&&this.events?.push({type:"slot_jam_warn",occupiedSlots:l}),this.warned=l===t.maxSlots-1,r<=si||i&&c===1/0)break;let o=Math.min(c,r);i||(t.autoRotateResumeIn>0?(o=Math.min(o,t.autoRotateResumeIn),t.autoRotateResumeIn-=o):t.autoRotate&&(t.needsRotate&&(o=Math.min(o,1/120)),this.setTurntableAngle(t.turntableAngle+t.autoRotateSpeed*o)),t.elapsedSec+=o,c===1/0&&(t.idleSinceHitSec+=o,t.idleSinceHitSec>ed+si&&(t.combo=0)));for(const u of t.cannons)u?.state==="charging"?u.chargeProgress+=o/Nl:u&&(u.fireCooldown=Math.max(0,u.fireCooldown-o));r-=o}}}function su(n){return nu(n).map(({path:e,...t})=>({...t,distance:e.length-1}))}function nd(n){let e="";for(const t of n.blocks)e+=t.id+","+t.r+","+t.c+","+t.iceCount+"|";for(const t of n.gates)e+=t.locked?"1":"0";return e}function id(n){const e=n.state;let t=nd(e)+"/";for(const i of e.cannons)t+=i?i.color+i.ammo+":"+i.fireCooldown+"/":"-";for(const i of e.golemVoxels)t+=i.alive?"1":"0";return t+"/"+n.exposureOrderKey()}function ru(n){const e=[];for(const t of n.blocks)for(const i of Is(n,t))!i.distance||Us(n,t,i.r,i.c)||e.push({blockId:t.id,gateId:"",targetR:i.r,targetC:i.c,distance:i.distance});return e.sort((t,i)=>t.distance-i.distance)}function Wr(n,e){const t=n.blocks.find(s=>s.id===e.blockId),i=n.exposedColorCounts[t.color];return(i>=t.ammo?100:i?50:0)+(t.hasKey?20:0)-e.distance}function sd(n,e){const t=n.fork();return t.move(e),t.advance(),t}function rd(n,e,t){const i=new Map,s=[];let r=0;function a(c,l){const o=c.state;if(o.status!=="playing")return o.status==="won";const u=id(c);if((i.get(u)??-1)>=l||(i.set(u,l),++r>e))return!1;const d=su(o).sort((h,f)=>Wr(o,f)-Wr(o,h));l&&d.push(...ru(o));for(const h of d){const f=sd(c,h);if(s.push(h),a(f,l-(h.gateId?0:1)))return!0;if(s.pop(),r>e)break}return!1}for(let c=0;c<=t&&r<=e;c++)if(a(n,c))return{moves:s,nodes:r,solved:!0};return{moves:s,nodes:r,solved:!1}}function ad(n){if(n.status!=="playing"||!n.cannons.includes(null))return null;const e=new as(Ko(n));if(e.advance(),e.state.status!=="playing")return null;const t=rd(e,100,2),i=e.state,s=t.moves[0]??su(i).sort((o,u)=>Wr(i,u)-Wr(i,o))[0]??ru(i)[0];if(!s)return null;const{blockId:r,gateId:a,targetR:c,targetC:l}=s;return{blockId:r,gateId:a,targetR:c,targetC:l}}function au(n){return!n.cannons.includes(null)&&(n.needsRotate||n.cannons.some(e=>e&&e.state!=="waiting"))}function $o(n){if(!n.tools.melt||n.status!=="playing")return null;const e=n.gates.find(i=>i.locked);if(e)return{gateId:e.id};let t;for(const i of n.blocks)i.iceCount>(t?.iceCount??0)&&(t=i);return t?{blockId:t.id}:null}class od{constructor(e=1,t=ja.length){q(this,"engine");q(this,"history",[]);q(this,"events",[]);const i=Lr(t).level;this.engine=as.start(Lr(Math.min(e,i)),i,this.events)}getState(){return Ko(this.engine.state,!0)}reset(e=this.engine.state.level){const{maxLevels:t}=this.engine.state;this.history.length=this.events.length=0,this.engine=as.start(Lr(Math.min(e,t)),t,this.events)}tick(e){Number.isFinite(e)&&e>0&&this.engine.advance(e)}flushAnimations(){this.engine.advance()}drainEvents(){return this.events.splice(0)}getExposedVoxels(){return this.engine.exposed().map(e=>({...e}))}getExposedColors(){return{...this.engine.state.exposedColorCounts}}getTurntableAngle(){return this.engine.state.turntableAngle}setTurntableAngle(e,t=0){this.engine.setTurntableAngle(e,t)}rotateTurntableBy(e){this.setTurntableAngle(this.getTurntableAngle()+e,1.8)}setAutoRotate(e){this.engine.state.autoRotate=e}getTargetableVoxels(e=this.getTurntableAngle(),t){return this.engine.getTargetableVoxels(e,t).map(i=>({...i}))}get3DVoxelStats(){const e=this.engine.state;return{total:e.totalVoxels,remaining:e.remainingVoxels,exposedByColor:{...e.exposedColorCounts},frontFacingByColor:{...e.frontFacingColorCounts},turntableAngle:e.turntableAngle,autoRotate:e.autoRotate,needsRotate:e.needsRotate}}getReachablePositions(e){const t=this.engine.state,i=t.blocks.find(s=>s.id===e);return i?Is(t,i).map(({r:s,c:r})=>({r:s,c:r})):[]}canSlideTo(e,t,i){return this.getReachablePositions(e).some(s=>s.r===t&&s.c===i)}findMatchingGateAt(e,t,i){const s=Us(this.engine.state,e,t,i);return s&&{...s}}findDrainPath(e,t){const i=this.engine.state,s=i.blocks.find(r=>r.id===e);return s?Cr(i,s,t):null}snapshot(e){const t=this.engine.state;t.tools.undo&&(this.history.push({engine:this.engine.fork(this.events),action:e}),this.history.length>t.tools.undo&&this.history.shift(),t.canUndo=!0)}undo(){const{tools:e,hintsUsed:t,undosUsed:i,autoRotate:s,turntableAngle:r,autoRotateResumeIn:a}=this.engine.state;if(!e.undo||!this.history.length)return!1;const{engine:c,action:l}=this.history.pop(),o=c.state;return o.tools={...e,undo:e.undo-1,melt:e.melt+(l==="melt"?1:0)},o.hintsUsed=t,o.undosUsed=i+1,o.canUndo=o.tools.undo>0&&this.history.length>0,o.autoRotate=s,this.events.length=0,this.engine=c,this.engine.setTurntableAngle(r,a),!0}melt(){const e=this.engine.state,t=$o(e);if(!t)return!1;if(this.snapshot("melt"),"gateId"in t){const i=e.gates.find(s=>s.id===t.gateId);i.locked=!1,this.events.push({type:"gate_unlock",gateId:i.id})}else{const i=e.blocks.find(s=>s.id===t.blockId);i.iceCount=0,this.events.push({type:"ice_melt",blockId:i.id,remainingIce:0})}return e.tools.melt--,e.meltsUsed++,e.hintMove=null,!0}resolveMove(e){const t=this.engine.state,[i,s,r,a,c]=e.split(":");if(c!==void 0)return null;const l=t.blocks.find(h=>h.id===s);if(!l||l.draining||l.iceCount>0)return null;const o=t.cannons.includes(null);let u;if(i==="slide"&&/^\d+$/.test(r)&&/^\d+$/.test(a)){if(u={r:Number(r),c:Number(a)},!this.canSlideTo(s,u.r,u.c))return null}else if(i==="drain"&&r&&a===void 0&&o){const h=Cr(t,l,r);return h&&{blockId:s,...h}}else if(i==="tap_block"&&r===void 0){const h=Cr(t,l);if(h&&o)return{blockId:s,...h};if(h&&au(t)||(u=Bh(t,l),!u))return null}else return null;const d=o?Us(t,l,u.r,u.c)?.id??"":"";return!d&&u.r===l.r&&u.c===l.c?null:{blockId:s,gateId:d,targetR:u.r,targetC:u.c}}applyAction(e){const t=this.engine.state,i=r=>{const{combo:a,status:c}=this.engine.state;return{accepted:r,clearedCount:0,combo:a,status:c}};if(e==="ui:retry")return this.reset(),i(!0);if(e==="ui:next"&&t.level<t.maxLevels)return this.reset(t.level+1),i(!0);if(e==="tool:undo")return i(this.undo());if(t.status!=="playing")return i(!1);if(e==="ui:autorotate")return this.setAutoRotate(!t.autoRotate),i(!0);if(e==="tool:melt")return i(this.melt());if(e==="tool:hint"){if(t.hintMove)return i(!0);if(!t.tools.hint)return i(!1);const r=ad(t);return r?(t.hintMove=r,t.tools.hint--,t.hintsUsed++,i(!0)):i(!1)}const s=this.resolveMove(e);return s?(this.snapshot("move"),this.engine.move(s),i(!0)):i(!1)}}function ld(n,e){const t=n.getState(),i=e.getControls();if(e.selecting)return i.filter(o=>o.id.startsWith("level:"));if(t.status!=="playing"){const o=t.level===t.maxLevels||e.justCompletedAll,u=t.status==="lost"?"ui:retry":o?"ui:levels":"ui:next";return i.filter(d=>d.id==="ui:skip"||d.id===u)}const s=[],r=[],a=[],c=[];for(const o of t.blocks)o.iceCount||o.draining||(t.cannons.includes(null)&&n.findDrainPath(o.id)?(t.frontFacingColorCounts[o.color]?s:t.exposedColorCounts[o.color]?r:a).push(e.blockTarget(o)):n.getReachablePositions(o.id).length>1&&c.push(e.blockTarget(o)));const l=[...s,...r,...a,...c];return l.length?l:t.blocks.length?i.filter(o=>o.id==="tool:undo"&&t.canUndo||o.id==="tool:melt"&&t.tools.melt>0&&(t.gates.some(u=>u.locked)||t.blocks.some(u=>u.iceCount))):i.filter(o=>o.id==="ui:fast")}function cd(n,e,t,i,s){const r=a=>{const{left:c,top:l}=t.getBoundingClientRect();return a.map(o=>({...o,x:o.x+c,y:o.y+l}))};window.__GAME_DEBUG__={...s,version:"1.0",getState:()=>n.getState(),getInteractiveTargets:()=>r(ld(n,e)),getControls:()=>r(e.getControls()),loadLevel:i,resetLevel:()=>i(n.getState().level),getTurntableAngle:()=>n.getTurntableAngle(),get3DVoxelStats:()=>n.get3DVoxelStats(),getStageRect:()=>{const{left:a,top:c}=t.getBoundingClientRect(),{x:l,y:o,w:u,h:d}=e.stageRect;return{x:l+a,y:o+c,w:u,h:d}}}}const ou=["#F3D3A6","#E0B078","#C48A52","#8E5A31"],_i={background:["#FFF8EC","#FFF1D9","#FFE3BE"],ink:"#4A2C2A",inkSoft:"#7A503C",wood:ou,tile:"#FFF6E6",tileAlt:"#F7E7CE",bevel:"#DFC19A",card:"#FFFDF7",border:"#D7A46E"},yt={red:{main:"#FF4D6D",light:"#FF9AB0",dark:"#D9264B",deep:"#881337",glow:"rgba(255, 77, 109, 0.55)",rune:"diamond"},green:{main:"#22C55E",light:"#86EFAC",dark:"#15803D",deep:"#14532D",glow:"rgba(34, 197, 94, 0.55)",rune:"leaf"},blue:{main:"#3B82F6",light:"#93C5FD",dark:"#1D4ED8",deep:"#1E3A8A",glow:"rgba(59, 130, 246, 0.55)",rune:"droplet"},amber:{main:"#F59E0B",light:"#FDE68A",dark:"#D97706",deep:"#92400E",glow:"rgba(245, 158, 11, 0.55)",rune:"star"}},Hs=Math.PI*2,[lu,Ol,cu,eo]=ou,{ink:nt,inkSoft:uu}=_i,ti="#FFFFFF",Xr=n=>Math.max(0,Math.min(n,1));function Kn(n,e,t,i,s,r){n.beginPath(),n.roundRect(e,t,i,s,Math.max(0,Math.min(r,i/2,s/2)))}function Jn(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Vs(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Jn(n,t,i)}function dn(n,e,t,i,s,r,a,c,l=1){Kn(n,e,t,i,s,r),Vs(n,a,c,l)}function qt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Hs),Vs(n,s,r,a)}function je(n,e,t,i,s,r,a,c){const l=n.createLinearGradient(e,t,i,s);return l.addColorStop(0,r),c&&l.addColorStop(.52,a),l.addColorStop(1,c??a),l}function Je(n,e,t,i,s,r,a,c=1,l=0){n.beginPath(),n.ellipse(e,t,i,s,l,0,Hs),Vs(n,r,a,c)}const Bl=new Map;function Ge(n,e,t,i,s=1){let r=Bl.get(e);r||(r=new Path2D(e),Bl.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function Ns(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),Ge(n,"M0 -1 Q.09 -.06 .85 0 Q.09 .06 0 1 Q-.09 .06 -.85 0 Q-.09 -.06 0 -1Z",ti),n.restore()}const vi={0:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],1:[[1,3,4,0,4,12],[1,12,7,12]],2:[[0,2,2,0,6,0,8,2,8,4,0,11,0,12,8,12]],3:[[0,1,2,0,6,0,8,2,8,4,6,6,3,6],[6,6,8,8,8,10,6,12,2,12,0,11]],4:[[6,12,6,0,0,8,8,8]],5:[[8,0,1,0,0,6,3,5,6,5,8,7,8,10,6,12,2,12,0,11]],6:[[7,0,4,0,0,5,0,10,2,12,6,12,8,10,8,7,6,5,3,5,0,7]],7:[[0,0,8,0,3,12]],8:[[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],9:[[1,12,4,12,8,7,8,2,6,0,2,0,0,2,0,5,2,7,5,7,8,5]],"+":[[0,6,8,6],[4,2,4,10]],"%":[[0,12,8,0],[0,1,.35,1.5],[7.65,10.5,8,11]],"?":[[0,2,2,0,6,0,8,2,8,4,4,7,4,8],[4,11.5,4,12]],A:[[0,12,0,5,3,0,5,0,8,5,8,12],[0,7,8,7]],B:[[0,0,6,0,8,2,8,4,6,6,0,6],[6,6,8,8,8,10,6,12,0,12,0,0]],C:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10]],D:[[0,0,5,0,8,3,8,9,5,12,0,12,0,0]],E:[[8,0,0,0,0,12,8,12],[0,6,6,6]],F:[[8,0,0,0,0,12],[0,6,6,6]],G:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10,8,7,5,7]],H:[[0,0,0,12],[0,6,8,6],[8,0,8,12]],I:[[1,0,7,0],[4,0,4,12],[1,12,7,12]],J:[[2,0,8,0,8,10,6,12,2,12,0,10]],K:[[0,0,0,12],[8,0,0,7],[3,5,8,12]],L:[[0,0,0,12,8,12]],M:[[0,12,0,0,4,7,8,0,8,12]],N:[[0,12,0,0,8,12,8,0]],P:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7]],Q:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0],[5,9,8,12]],R:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7],[4,7,8,12]],S:[[8,1,6,0,2,0,0,2,0,4,2,6,6,6,8,8,8,10,6,12,2,12,0,11]],T:[[0,0,8,0],[4,0,4,12]],U:[[0,0,0,10,2,12,6,12,8,10,8,0]],V:[[0,0,0,4,4,12,8,4,8,0]],W:[[0,0,0,12,4,6,8,12,8,0]],X:[[0,0,8,12],[8,0,0,12]],Y:[[0,0,4,6,8,0],[4,6,4,12]],Z:[[0,0,8,0,0,12,8,12]]," ":[],"-":[[0,6,8,6]],"—":[[0,6,8,6]],"·":[[4,6,4,6.5]],".":[[4,11,4,12]],":":[[4,3,4,4],[4,9,4,10]],"/":[[0,12,8,0]],"!":[[4,0,4,7],[4,11,4,12]]};vi.O=vi[0];vi["×"]=vi.X;for(const n of Object.keys(vi))vi[n.toLowerCase()]=vi[n];function ni(n,e,t,i,s,r,a,c=1/0){if(!e||s<=0||c<=0)return;a===void 0&&r!==nt&&r!==uu&&(a=nt),n.save(),n.lineJoin=n.lineCap="round";const l=Math.min(s/15,c/(e.length*12));n.beginPath();for(let o=0;o<e.length;o++){const u=vi[e[o]];if(!u){n.textAlign="center",n.textBaseline="middle",n.font="900 "+s+"px system-ui, sans-serif";const f=Number.isFinite(c)?c:2*s*e.length;a&&(n.lineWidth=s*.2,n.strokeStyle=a,n.strokeText(e,t,i,f)),n.fillStyle=r,n.fillText(e,t,i,f),n.restore();return}const d=t+(12*o-6*e.length+2)*l,h=i-6*l;for(let f=0;f<u.length;f++){const _=u[f];n.moveTo(d+_[0]*l,h+_[1]*l);for(let M=2;M<_.length;M+=2)n.lineTo(d+_[M]*l,h+_[M+1]*l)}}a&&Jn(n,a,l*5.65),Jn(n,r,l*2.85),n.restore()}function ud(n,e,t,i,s){const r=String(s),a=i*(r.length>1?2.34:1.95);dn(n,e-a/2,t-i*.86,a,i*1.92,i*.73,"#C67932",nt,i*.16),dn(n,e-a*.48,t-i*.86,a*.96,i*1.65,i*.66,je(n,e,t-i,e,t+i,"#FFFFCF","#FFDB66","#FFAB32")),ni(n,r,e,t-i*.04,i*1.2,nt,void 0,a*.85)}function Ws(n,e,t,i,s,r=1){if(s<=0||r<=0)return;const a=yt[e];switch(n.save(),n.translate(t,i),n.scale(s/100,s/100),n.globalAlpha*=Xr(r),n.lineJoin=n.lineCap="round",e){case"red":n.rotate(.38),Ge(n,"M0 -28 C-35 -38 -54 -10 -24 30 Q0 66 24 30 C54 -10 35 -38 0 -28Z",je(n,-20,-27,17,40,"#FFB5AB","#FF5360","#DF223E"),a.deep,5.8),Ge(n,"M-28 -7 Q-26 -17 -18 -18",null,"#FFF5E2",5);for(let c=0;c<3;c++)for(let l=0;l<3-c;l++)Je(n,(l-1+c/2)*16,c*14,2.8,4.3,"#FFE7D7");Ge(n,"M-2 -32 Q-12 -57 -18 -46 Q-20 -42 -12 -35 Q-37 -41 -31 -32 Q-27 -24 -14 -23 Q-21 -12 -12 -13 Q-3 -14 2 -23 Q17 -13 24 -19 Q27 -22 17 -29 Q37 -37 27 -40 Q16 -43 4 -34Z",je(n,0,-45,0,-16,"#D8FD6F","#55B535"),"#355921",4.8);break;case"green":n.rotate(.58),Je(n,0,0,39,46,"#84D737",a.deep,5.4),Je(n,0,0,32,39,je(n,0,-38,0,39,"#EBFD99","#B4E64F"));for(let c=0;c<12;c++){const l=c*Hs/12;Je(n,Math.cos(l)*21,Math.sin(l)*26,4.8,2.5,nt,void 0,1,l)}Je(n,0,0,13,17,"#FFFBC1"),Ge(n,"M-31 -13 Q-27 -27 -16 -32",null,"#FFFFFFA6",4.2);break;case"blue":n.rotate(-.24),Je(n,0,4,42,41,je(n,-14,-32,14,42,"#ADD9FF","#5484EC","#3440B8"),a.deep,5.4),Ge(n,"M-22 -19 Q-27 -27 -13 -28 L-10 -37 Q-9 -44 1 -38 L8 -35 Q26 -43 23 -30 L21 -25 Q36 -14 20 -13 L12 -13 Q5 -1 -3 -12 L-6 -16Z","#3965BB",a.deep,4.4),Je(n,3,-25,9,5,a.deep),Je(n,-24,-4,5.1,9,"#F5FCFF",void 0,1,.46),qt(n,-15,-12,2.5,ti),Ge(n,"M7 34 Q21 32 29 20",null,"#729BFF",4);break;case"amber":Ge(n,"M-33 17 C-27 6 -36 -16 -15 -28 C2 -39 32 -29 36 -6 C41 26 9 48 -25 41 Q-51 34 -33 17Z",je(n,-20,-30,20,36,"#FFF697","#FFD12D","#FF9E14"),a.deep,5.5),Ge(n,"M4 -29 Q-1 -43 -8 -43",null,uu,5.2),Ge(n,"M4 -30 Q24 -56 43 -30 Q24 -18 4 -30Z",je(n,10,-42,28,-24,"#C6F469","#58C549"),"#3E6119",4.8),Ge(n,"M-22 -3 Q-21 -16 -9 -19",null,"#FFFFDE",5.6),Ns(n,12,9,12);break}n.restore()}function hd(n,e,t,i,s,r={}){if(i<=0)return;const a=yt[s];n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round";const c=Math.min(6,180/i),l=c*.5+.68,o=r.connectLeft?-30:l,u=r.connectTop?-30:l,d=r.connectRight?130:100-l,h=r.connectBottom?130:100-l,f=d-o,_=h-u,M=l+c/2,p=r.connectLeft?-M:0,g=r.connectTop?-M:0;if(n.beginPath(),n.rect(p,0,100-p+(r.connectRight?M:0),100),n.rect(0,g,100,100-g+(r.connectBottom?M:0)),n.clip(),Kn(n,o,u,f,_,19),Jn(n,nt,c),n.beginPath(),n.rect(-.4,-.4,100.8,100.8),n.clip(),Kn(n,o+c/2,u+c/2,f-c,_-c,19-c/2),Vs(n,a.main+"F3"),n.save(),n.clip(),!r.connectTop){const A=n.createRadialGradient(50,0,1,50,0,50);A.addColorStop(0,a.light),A.addColorStop(1,a.light+"00"),n.fillStyle=A,n.fillRect(0,0,100,50)}if(!r.connectBottom){const A=n.createRadialGradient(50,100,1,50,100,50);A.addColorStop(0,a.dark),A.addColorStop(1,a.dark+"00"),n.fillStyle=A,n.fillRect(0,50,100,50)}n.restore(),Kn(n,o+3.6,u+3,f-7.2,_-11,15.5),Jn(n,"#FFFFFF57",2.6);const y=n.createRadialGradient(50,49,2,50,49,45);y.addColorStop(0,"#FFFBE98C"),y.addColorStop(1,"#FFFFFF00"),qt(n,50,49,45,y),!r.connectTop&&!r.connectLeft&&(Ge(n,"M11 26 Q11 11 26 11 L37 11",null,"#FFFFFFEB",6.3),qt(n,46,11,2.7,ti)),r.connectBottom||(Ge(n,"M8 79 Q50 90 92 79 C83 95 17 95 8 79Z","#FFFFFF43"),r.connectRight||Ge(n,"M76 87 Q87 87 88 78",null,"#FFFFFF8C",3.8)),r.showRune!==!1&&Ws(n,s,50,49,61),n.restore()}function dd(n,e,t,i,s){s<=0||i<=0||(n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round",dn(n,3,3,94,94,17,je(n,8,0,92,100,"#E3FDFFAB","#A0EFFF49","#86DEFF8C"),"#358EC2",4),dn(n,7,7,86,86,13,"#00000000","#E2FFFFED",3.6),n.save(),n.clip(),Ge(n,"M0 6H62L22 17L7 55Z M102 1V64L84 24L64 5Z M4 97V56L19 83L44 96Z","#D9FBFFDD"),Ge(n,"M7 86L19 71L15 60L27 48M19 71L32 68M89 11L74 22L78 31L72 37",null,"#F5FFFFDF",2.6),Ge(n,"M13 41L43 11H54L11 54Z","#FFFFFF42"),Ns(n,82,17,12),Ns(n,16,78,8),n.restore(),qt(n,81,81,16.5,"#146298","#E9FFFF",3.4),ni(n,String(s),81,81,20,ti,"#084872"),n.restore())}function fd(n,e,t,i,s){n.save(),n.translate(e,t),s&&n.rotate(Math.PI/2),n.scale(i/100,i/100),n.lineJoin="round";for(const r of[-1,1]){const a=s?r*5:0;n.beginPath(),n.moveTo(47*r,a),n.lineTo(29*r,a-13),n.lineTo(32*r,a),n.lineTo(29*r,a+13),n.closePath(),Vs(n,"#FFF5DA",nt,3)}n.restore()}function hu(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),n.lineCap=n.lineJoin="round",qt(n,0,1,47,je(n,0,-45,0,47,"#FFFCD1","#FFE374","#F39D29"),nt,6),qt(n,0,0,39,"#FFF7CB","#E59D34",3),n.rotate(Math.PI/4),n.beginPath(),n.arc(0,-16,13,0,Hs),n.moveTo(0,-3),n.lineTo(0,29),n.lineTo(13,29),n.moveTo(0,15),n.lineTo(10,15),Jn(n,nt,16),Jn(n,"#FFA51C",8.5),Ge(n,"M-9 -18 Q-6 -28 4 -26 M-1 1 V26",null,"#FFF899",3.5),n.restore())}function du(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),Ge(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,nt,19),Ge(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,je(n,-23,-29,23,0,"#FFF9D9","#FFC04A","#E29034"),10),dn(n,-42,-10,84,56,15,je(n,0,-10,0,46,"#FFF0A6","#FFB73C","#D97727"),nt,6),dn(n,-32,-3,30,6,3,"#FFFEDA"),qt(n,0,14,10,nt),dn(n,-6,14,12,20,4,nt),n.restore())}function fu(n,e,t,i,s,r){const a=Math.min(r,i/6,s/6);if(a<=0)return;n.save(),n.translate(e,t),n.lineCap=n.lineJoin="round";const c=(l,o,u,d=0)=>{const h=l*a;Kn(n,h,h+d*a,i-h*2,s-h*2,1.84*a-h),Jn(n,u,a*o)};c(.5,1.06,"#9147263D",.42),c(.5,.98,eo,.2),c(.5,.8,je(n,0,0,0,s,Ol,cu),.21),c(.5,1,eo),c(.5,.78,je(n,0,0,0,s,"#FFF1C7",lu,Ol)),c(.77,.22,"#BE764461"),c(.69,.08,"#FFF9DEB5"),c(.21,.12,"#FFFBE4D9");for(let l=0;l<4;l++){n.save(),n.translate(l===1||l===2?i:0,l>=2?s:0),n.rotate(l*Math.PI/2);const o=(l%2?s:i)/a-4;n.translate(2*a,0),n.scale(a,a);for(let u=0;u+1.7<o;u+=5.4){const d=Math.min(o-u,4.6);n.beginPath(),n.moveTo(u,.49),n.bezierCurveTo(u+d*.34,.31,u+d*.38,.67,u+d,.44),n.moveTo(u+d*.32,.38),n.quadraticCurveTo(u+d*.49,.32,u+d*.77,.43),Jn(n,"#AC633740",.052)}n.restore()}n.restore()}const hi=n=>"x"in n?n.x:n[0],di=n=>"y"in n?n.y:n[1];function _a(n,e,t=1/0,i){const r=i?i.time*3:0,a=i?Math.max(i.width*.52,t/160):0,c=Math.ceil(-r);let l=0;const o=new Path2D;let u=hi(n[0]),d=di(n[0]),h=0;o.moveTo(u,d);function f(_,M){const p=Math.hypot(_-u,M-d);if(!p||h>=t)return;const g=Math.min(t-h,p),y=(_-u)/p,A=(M-d)/p;if(i){const{width:b,time:T,rings:E,foam:m}=i,v=(h+g)/a-r;for(;l<160&&c+l<=v;l++){const F=c+l,w=(r+F)*a-h,L=Math.sin(F*4.13+T*2)*b*.21,N=b*(.067+.026*Math.sin(F*1.46));if(h+w<N||h+w+N>t)continue;const P=u+y*w-A*L,O=d+A*w+y*L,G=F%3?m:E;G.moveTo(P+N,O),G.arc(P,O,N,0,Hs)}}u+=y*g,d+=A*g,h+=g,o.lineTo(u,d)}for(let _=1;_<n.length-1&&h<t;_++){const M=hi(n[_]),p=di(n[_]),g=hi(n[_-1])-M,y=di(n[_-1])-p,A=hi(n[_+1])-M,b=di(n[_+1])-p,T=Math.hypot(g,y),E=Math.hypot(A,b);if(!T||!E)continue;const m=Math.min(e,T/2,E/2);f(M+g*m/T,p+y*m/T);for(let v=1;v<=8&&h<t;v++){const F=v/8,w=(1-F)**2*m/T,L=F*F*m/E;f(M+g*w+A*L,p+y*w+b*L)}}return f(hi(n[n.length-1]),di(n[n.length-1])),{path:o,x:u,y:d,length:h}}function kl(n,e,t,i){n.save(),n.translate(hi(e),di(e)),n.rotate(Math.atan2(di(t)-di(e),hi(t)-hi(e))),n.scale(i/20,i/20),dn(n,-4.5,-12.7,10,25.4,4.1,je(n,0,-13,0,13,"#FFF1B9",lu,cu),eo,1.5),dn(n,-2.4,-10.5,2,12.6,1,"#FFFBE6DE"),n.restore()}function pd(n,e,t,i){n.save(),n.translate(e,t),n.rotate(.095);const s=Math.max(.72,Math.min(1.35,i/19));n.scale(s,s),dn(n,-29,-13,58,27,9,"#D87B27",nt,2),dn(n,-28,-12,56,23.5,8,je(n,0,-12,0,11,"#FFF3A0","#FFD350","#FFB042")),dn(n,-23,-10,20,2,1,"#FFFFDF"),ni(n,"100%",0,-.4,14.8,ti,nt),n.restore()}function zl(n,e,t,i,s,r=!1,a=0,c=!0){if(e.length<2||t<=0)return;const l=yt[i],o=Xr(s),u=t*1.9,d=_a(e,u);if(!d.length)return;n.save(),n.lineCap="butt",n.lineJoin="round";const h=(_,M,p)=>{n.lineWidth=t*p,n.strokeStyle=M,n.stroke(_)};if(h(d.path,"#31516EBD",1.12),h(d.path,"#DBF5FEAF",.96),h(d.path,"#8BB3CE77",.76),h(d.path,"#F4FCFFB8",.56),o>0){const _=new Path2D,M=new Path2D,p=_a(e,u,d.length*o,{width:t,time:a,rings:_,foam:M});n.save(),n.globalAlpha*=r?.4:.93,h(p.path,l.dark,.81),h(p.path,l.main,.69),h(p.path,l.light+"91",.4),h(_,"#FFFCF3E8",.045),n.fillStyle="#FFFFFFD9",n.fill(M),o<1&&(qt(n,p.x,p.y,t*.35,l.light,l.dark,t*.04),qt(n,p.x-t*.12,p.y-t*.12,t*.09,ti)),n.restore()}n.save(),n.translate(-.24*t,-.24*t),h(d.path,"#FFFFFFC7",.105),n.translate(.55*t,.55*t),h(d.path,"#FFFFFF96",.05),n.restore();const f=e.length-1;if(kl(n,e[0],e[1],t),kl(n,e[f],e[f-1],t),r||c&&o===1){const _=_a(e,u,d.length/2);r?du(n,_.x,_.y,Math.max(10,t*.85)):pd(n,_.x,_.y,t)}n.restore()}function md(n,e){Je(n,0,16,32.5,13.3,"#93471738"),Je(n,0,13,31.2,14.8,je(n,-30,13,30,13,e.dark,e.main,e.dark),nt,1.6),Je(n,0,9.6,31.2,14.2,je(n,0,-4,0,24,e.main,e.light,e.main),e.deep,1.3),Je(n,0,8.8,26.6,11.4,je(n,0,5,0,21,e.deep,e.dark),e.dark),Ge(n,"M-28 12 Q-24 19 -10 20.8 M-6 21.3 L-3 21.5",null,"#FFFFFFAB",1.5)}function gd(n,e,t,i){if(Ge(n,"M-10 1 Q-8 13 -14 26 L14 26 Q8 13 10 1Z",je(n,-12,0,12,0,e.light,e.light+"B8",e.dark),nt,1.45),t>0){const s=23*(1-t);n.save(),Kn(n,-9,s,18,24-s,2),n.clip(),n.fillStyle=je(n,-9,0,9,0,e.light,e.main,e.dark),n.fillRect(-9,s,18,24),Je(n,0,s+1.5,9,1.5,"#FFFFFF91");for(let r=0;r<5;r++)qt(n,4.6*Math.sin(r*7.9),22-(r*4.8+i*14)%22,.74,"#FFFFFFC4");n.restore()}Ge(n,"M-6 4 Q-5 10 -7 17",null,"#FFFFFFB8",2.2)}function _d(n,e,t){Je(n,0,1.6,12.4,5.2,e.dark,nt,1.4),Je(n,0,0,12.2,4.9,je(n,0,-5,0,5,e.light,e.main),nt,1.15),Je(n,0,0,8.1,2.8,je(n,0,-2,0,3,e.deep,e.dark),e.deep,.85),Ge(n,"M-10 0 Q-9 -3 -3 -3.4",null,"#FFFFFFE3",1.2),t>0&&(n.globalAlpha*=t,Je(n,0,-.7,7.6,4.8,je(n,0,-5,0,4,ti,e.light,e.main)),Ns(n,-6,-4,4.1),Ns(n,7,-7,2.5))}function js(n,e,t,i){for(const s of[-1,1]){const r=e*s;Je(n,r,t,i,i*1.19,"#38212B"),Je(n,r,t+i*.61,i*.68,i*.34,"#865047"),qt(n,r-i*.28,t-i*.46,i*.39,ti),qt(n,r+i*.38,t+i*.32,i*.16,"#FFF6CF")}}function er(n,e,t,i,s="#FF8D98"){for(const r of[-1,1])Je(n,e*r,t,4.1+i,2.55+i,s,void 0,1,r*-.12),Je(n,e*r-1.4,t-.85,1.1,.52,"#FFF7E5AB")}function vd(n,e,t){for(const i of[-1,1]){if(n.save(),n.scale(i,1),e==="red")Ge(n,"M6 -17 Q14 -28 20 -27 Q25 -26 21 -5Z",je(n,11,-28,18,-7,"#FFADAD","#FF5465"),nt,1.5),Ge(n,"M12 -18 Q18 -25 19 -23 Q21 -22 19 -13Z","#FFB0BD","#CC374F",.9);else{const s=Math.max(0,Math.cos(t)*i*.46-Math.sin(t)*.888)**10;n.translate(9,-13),n.rotate(s*(.42-Math.cos(t)*i)*2),n.scale(1,1-Math.sqrt(s)*.44),n.translate(-9,13),Je(n,12.4,-24.3,6.65,14.6,je(n,10,-37,14,-14,"#FFE893","#FFB032"),nt,1.5,.25),Je(n,12.7,-25.1,3.45,10.3,"#FF99A8","#DD6555",.72,.25),Je(n,11.8,-30.7,.86,2.4,"#FFE0CA",void 0,1,.25)}n.restore()}}const Md={red:["#FFB6AF","#FF727D","#E63B54"],green:["#D5F986","#8ED947","#459B43"],blue:["#ADDFFF","#599FF6","#3064CE"],amber:["#FFF3AC","#FFCA52","#F79023"]};function xd(n,e,t,i,s){(e==="red"||e==="amber")&&vd(n,e,s);const r=n.createRadialGradient(-8,-15,1.4,-3,-7,28),[a,c,l]=Md[e];switch(r.addColorStop(0,a),r.addColorStop(.68,c),r.addColorStop(1,l),Ge(n,e==="green"?"M-22 -9 C-26 -23 -16 -31 -6 -21 Q0 -22 6 -21 C16 -31 26 -23 22 -9 C34 26 -34 26 -22 -9Z":"M-24 1 C-24 -13 -14 -22 0 -22 C14 -22 24 -13 24 1 C24 23 -24 23 -24 1Z",r,nt,1.55),Ge(n,"M-17 9 Q-4 19 12 12 Q-4 22 -17 9Z","#FFFFFF31"),e){case"red":Ge(n,"M-1 -22 Q-6 -29 -3 -30 Q0 -31 2 -23 Q9 -25 10 -21 Q8 -19 4 -20 Q7 -14 3 -15 L0 -18 Q-4 -14 -6 -15 Q-8 -16 -5 -20 Q-11 -18 -10 -21 Q-8 -24 -1 -22Z",je(n,0,-28,0,-16,"#D7F567","#61BD37"),"#3D5427",1.3);for(const u of[-1,1])Je(n,u*12.2,-12,.78,1.4,"#FFEDC8",void 0,1,-.4*u),Je(n,u*17.7,-8,.72,1.3,"#FFE7C3",void 0,1,-.25*u);er(n,13,1.6,t,"#F64465"),i?js(n,8.7,-4.6,3.05):Ge(n,"M-13 -3 Q-9 -9 -5 -3 M5 -3 Q9 -9 13 -3",null,nt,2.15),Ge(n,"M-6 1 Q-4 6 0 2 Q4 6 6 1 M0 2 V0 M-17 1 L-24 -1 M-17 4 L-23 6 M17 1 L24 -1 M17 4 L23 6",null,nt,1.36),Ge(n,"M-2.6 -1.2 Q0 -3 2.6 -1.2 Q0 3 -2.6 -1.2Z",nt);break;case"green":Je(n,0,9.6,12.4,6.15,je(n,0,3,0,16,"#F3F8A7","#C9E269"));for(const u of[-1,1])qt(n,13.8*u,-15.6,6.9,"#FFFEEC","#47752B",1.1),qt(n,2.3*u,-7.7,.75,"#406227");js(n,13.5,-15.8,4.15),er(n,15.5,-2.2,t),Ge(n,"M-10 -3 Q0 5.4 10 -3",null,nt,1.65);break;case"blue":Ge(n,"M-9 -18 Q-15 -29 -4 -23 Q-1 -32 4 -23 Q14 -30 8 -18 Q0 -21 -9 -18Z",je(n,0,-27,0,-17,"#80C5FF","#3375DD"),"#223F80",1.45),js(n,10.5,-5.2,3.15),er(n,15,1.7,t),Ge(n,"M-10 3 Q0 15 10 3Z","#FF8A22",nt,1.3),Ge(n,"M-10 2 Q-5 0 -3 -2 Q0 -4 3 -2 Q5 0 10 2 Q12 6 0 5 Q-12 6 -10 2Z",je(n,0,-3,0,5,"#FFF19B","#FFB220"),nt,1.25),Ge(n,"M-4 1 Q-2 -1 0 -1",null,"#FFFBE0",1.1);break;case"amber":js(n,10,-5,3.35),er(n,15,2.6,t),Je(n,0,3.9,8.9,5.65,"#FFF3D4"),Ge(n,"M-4 3 Q-2 7 0 3 Q2 7 4 3 M0 3 V1",null,nt,1.25),Ge(n,"M-2.8 -.5 Q0 -2.4 2.8 -.5 Q2 2 0 2.4 Q-2 2 -2.8 -.5Z","#FC8493","#AC5050",.9);break}e!=="green"&&(Je(n,-14.6,-12.2,2.7,1.13,"#FFFFFF9C",void 0,1,-.73),qt(n,-18,-9,.92,"#FFFFFFA1"))}function Sd(n,e,t,i,s,r,a={}){if(i<=0)return;const c=yt[r],l=Xr(a.chargeProgress??(a.state==="charging"?0:1)),o=Xr(a.recoil??0),u=a.pulseTime??0,d=Math.sin(u*3.2),f=a.state==="waiting"&&a.crowded?Math.sin(u*7.6):0,_=40-6*o,M=a.state==="firing";n.save(),n.translate(e,t),n.scale(i,i),n.lineJoin=n.lineCap="round",md(n,c),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-_),gd(n,c,l,u),n.restore(),n.save(),n.translate(0,16),n.rotate(f*.065),n.scale(1+.14*o-.014*d,1-.18*o+.031*d),n.translate(0,-16),xd(n,r,o,M,s),n.restore(),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-_),_d(n,c,M?o:0),n.restore(),a.state==="waiting"&&(n.save(),n.translate(Math.cos(s)>0?-24:24,-17-2*f),Ge(n,"M0 -7 C-1 -4 -5 0 -4 3 C-3 8 4 7 4 2 Q4 -1 0 -7Z",je(n,0,-6,0,6,"#DDFBFF","#40B6FF"),"#265D9C",1.1),Je(n,-1.5,1.9,.85,1.7,ti),n.restore()),a.ammo!==void 0&&ud(n,19.6,15.8,9.5,a.ammo),n.restore()}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Qo="188",yd=0,Gl=1,Ed=2,Pr=1,bd=2,As=3,Ni=0,Kt=1,Vn=2,is=0,Ls=1,Hl=2,Vl=3,Wl=4,Ad=5,ts=100,Td=101,Rd=102,wd=103,Cd=104,Fd=200,Ld=201,Pd=202,Dd=203,pu=204,mu=205,Id=206,Ud=207,Nd=208,Od=209,Bd=210,kd=211,zd=212,Gd=213,Hd=214,to=0,no=1,io=2,Os=3,so=4,ro=5,ao=6,oo=7,gu=0,Vd=1,Wd=2,$n=0,_u=1,vu=2,Mu=3,xu=4,Su=5,yu=6,Eu=7,bu=300,Si=301,Oi=302,Dr=303,Ir=304,lo=1e3,Yn=1001,co=1002,xt=1003,va=1004,Xl=1005,Zt=1006,Xd=1007,os=1008,en=1009,Au=1010,Tu=1011,Bs=1012,Jo=1013,Un=1014,cn=1015,Nn=1016,jo=1017,el=1018,ls=1020,Ru=35902,wu=35899,Cu=1021,Fu=1022,Dn=1023,jn=1026,Wn=1027,tl=1028,nl=1029,Bi=1030,il=1031,sl=1033,Ur=33776,Nr=33777,Or=33778,Br=33779,uo=35840,ho=35841,fo=35842,po=35843,mo=36196,go=37492,_o=37496,vo=37488,Mo=37489,qr=37490,xo=37491,So=37808,yo=37809,Eo=37810,bo=37811,Ao=37812,To=37813,Ro=37814,wo=37815,Co=37816,Fo=37817,Lo=37818,Po=37819,Do=37820,Io=37821,Uo=36492,No=36494,Oo=36495,Bo=36283,ko=36284,Yr=36285,zo=36286,qd=3200,Go=0,Yd=1,fi="",jt="srgb",Zr="srgb-linear",Kr="linear",tt="srgb",Ma=7680,Zd=519,Kd=512,$d=513,Qd=514,Lu=515,Jd=516,jd=517,Pu=518,Du=519,ef=35044,ql=35048,Yl="300 es",bn=2e3,ks=2001;function tf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function $r(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function nf(){const n=$r("canvas");return n.style.display="block",n}const Zl={};function Kl(...n){const e="THREE."+n.shift();console.log(e,...n)}function Iu(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ue(...n){n=Iu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Qe(...n){n=Iu(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Zn(...n){const e=n.join(" ");e in Zl||(Zl[e]=!0,Ue(...n))}function sf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const rf={[to]:to,[io]:ao,[so]:so,[Os]:ro,[no]:no,[ao]:io,[oo]:oo,[ro]:Os};class ki{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],xa=Math.PI/180,Ho=180/Math.PI;function Xs(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]).toLowerCase()}function Ye(n,e,t){return Math.max(e,Math.min(t,n))}function af(n,e){return(n%e+e)%e}function Sa(n,e,t){return(1-t)*n+t*e}function Vo(n){return Math.pow(2,Math.floor(Math.log2(n)))}function rl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function of(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=rl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function lf(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=rl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const vl=class vl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ye(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ye(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};vl.prototype.isVector2=!0;let He=vl;class zi{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,c){let l=i[s+0],o=i[s+1],u=i[s+2],d=i[s+3],h=r[a+0],f=r[a+1],_=r[a+2],M=r[a+3];if(d!==M||l!==h||o!==f||u!==_){let p=l*h+o*f+u*_+d*M;p<0&&(h=-h,f=-f,_=-_,M=-M,p=-p);let g=1-c;if(p<.9995){const y=Math.acos(p),A=Math.sin(y);g=Math.sin(g*y)/A,c=Math.sin(c*y)/A,l=l*g+h*c,o=o*g+f*c,u=u*g+_*c,d=d*g+M*c}else{l=l*g+h*c,o=o*g+f*c,u=u*g+_*c,d=d*g+M*c;const y=1/Math.sqrt(l*l+o*o+u*u+d*d);l*=y,o*=y,u*=y,d*=y}}e[t]=l,e[t+1]=o,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){const c=i[s],l=i[s+1],o=i[s+2],u=i[s+3],d=r[a],h=r[a+1],f=r[a+2],_=r[a+3];return e[t]=c*_+u*d+l*f-o*h,e[t+1]=l*_+u*h+o*d-c*f,e[t+2]=o*_+u*f+c*h-l*d,e[t+3]=u*_-c*d-l*h-o*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,c=Math.cos,l=Math.sin,o=c(i/2),u=c(s/2),d=c(r/2),h=l(i/2),f=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=h*u*d+o*f*_,this._y=o*f*d-h*u*_,this._z=o*u*_+h*f*d,this._w=o*u*d-h*f*_;break;case"YXZ":this._x=h*u*d+o*f*_,this._y=o*f*d-h*u*_,this._z=o*u*_-h*f*d,this._w=o*u*d+h*f*_;break;case"ZXY":this._x=h*u*d-o*f*_,this._y=o*f*d+h*u*_,this._z=o*u*_+h*f*d,this._w=o*u*d-h*f*_;break;case"ZYX":this._x=h*u*d-o*f*_,this._y=o*f*d+h*u*_,this._z=o*u*_-h*f*d,this._w=o*u*d+h*f*_;break;case"YZX":this._x=h*u*d+o*f*_,this._y=o*f*d+h*u*_,this._z=o*u*_-h*f*d,this._w=o*u*d-h*f*_;break;case"XZY":this._x=h*u*d-o*f*_,this._y=o*f*d-h*u*_,this._z=o*u*_+h*f*d,this._w=o*u*d+h*f*_;break;default:Ue("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],c=t[5],l=t[9],o=t[2],u=t[6],d=t[10],h=i+c+d;if(h>0){const f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-o)*f,this._z=(a-s)*f}else if(i>c&&i>d){const f=2*Math.sqrt(1+i-c-d);this._w=(u-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+o)/f}else if(c>d){const f=2*Math.sqrt(1+c-i-d);this._w=(r-o)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+d-i-c);this._w=(a-s)/f,this._x=(r+o)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ye(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,c=t._x,l=t._y,o=t._z,u=t._w;return this._x=i*u+a*c+s*o-r*l,this._y=s*u+a*l+r*c-i*o,this._z=r*u+a*o+i*l-s*c,this._w=a*u-i*c-s*l-r*o,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,c=this.dot(e);c<0&&(i=-i,s=-s,r=-r,a=-a,c=-c);let l=1-t;if(c<.9995){const o=Math.acos(c),u=Math.sin(o);l=Math.sin(l*o)/u,t=Math.sin(t*o)/u,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Ml=class Ml{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion($l.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion($l.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,c=e.z,l=e.w,o=2*(a*s-c*i),u=2*(c*t-r*s),d=2*(r*i-a*t);return this.x=t+l*o+a*d-c*u,this.y=i+l*u+c*o-r*d,this.z=s+l*d+r*u-a*o,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ye(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,c=t.y,l=t.z;return this.x=s*l-r*c,this.y=r*a-i*l,this.z=i*c-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return ya.copy(this).projectOnVector(e),this.sub(ya)}reflect(e){return this.sub(ya.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ye(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ml.prototype.isVector3=!0;let z=Ml;const ya=new z,$l=new zi,xl=class xl{constructor(e,t,i,s,r,a,c,l,o){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,c,l,o)}set(e,t,i,s,r,a,c,l,o){const u=this.elements;return u[0]=e,u[1]=s,u[2]=c,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=o,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],c=i[3],l=i[6],o=i[1],u=i[4],d=i[7],h=i[2],f=i[5],_=i[8],M=s[0],p=s[3],g=s[6],y=s[1],A=s[4],b=s[7],T=s[2],E=s[5],m=s[8];return r[0]=a*M+c*y+l*T,r[3]=a*p+c*A+l*E,r[6]=a*g+c*b+l*m,r[1]=o*M+u*y+d*T,r[4]=o*p+u*A+d*E,r[7]=o*g+u*b+d*m,r[2]=h*M+f*y+_*T,r[5]=h*p+f*A+_*E,r[8]=h*g+f*b+_*m,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],l=e[6],o=e[7],u=e[8];return t*a*u-t*c*o-i*r*u+i*c*l+s*r*o-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],l=e[6],o=e[7],u=e[8],d=u*a-c*o,h=c*l-u*r,f=o*r-a*l,_=t*d+i*h+s*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/_;return e[0]=d*M,e[1]=(s*o-u*i)*M,e[2]=(c*i-s*a)*M,e[3]=h*M,e[4]=(u*t-s*l)*M,e[5]=(s*r-c*t)*M,e[6]=f*M,e[7]=(i*l-o*t)*M,e[8]=(a*t-i*r)*M,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,c){const l=Math.cos(r),o=Math.sin(r);return this.set(i*l,i*o,-i*(l*a+o*c)+a+e,-s*o,s*l,-s*(-o*a+l*c)+c+t,0,0,1),this}scale(e,t){return Zn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ea.makeScale(e,t)),this}rotate(e){return Zn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ea.makeRotation(-e)),this}translate(e,t){return Zn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ea.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};xl.prototype.isMatrix3=!0;let Ie=xl;const Ea=new Ie,Ql=new Ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jl=new Ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function cf(){const n={enabled:!0,workingColorSpace:Zr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===tt&&(s.r=Qn(s.r),s.g=Qn(s.g),s.b=Qn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===tt&&(s.r=ss(s.r),s.g=ss(s.g),s.b=ss(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Kr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Zr]:{primaries:e,whitePoint:i,transfer:Kr,toXYZ:Ql,fromXYZ:Jl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:jt},outputColorSpaceConfig:{drawingBufferColorSpace:jt}},[jt]:{primaries:e,whitePoint:i,transfer:tt,toXYZ:Ql,fromXYZ:Jl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:jt}}}),n}const Ze=cf();function Qn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ss(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Hi;class uf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Hi===void 0&&(Hi=$r("canvas")),Hi.width=e.width,Hi.height=e.height;const s=Hi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Hi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=$r("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Qn(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Qn(t[i]/255)*255):t[i]=Qn(t[i]);return{data:t,width:e.width,height:e.height}}else return Ue("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let hf=0;class al{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=Xs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,c=s.length;a<c;a++)s[a].isDataTexture?r.push(ba(s[a].image)):r.push(ba(s[a]))}else r=ba(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function ba(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?uf.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ue("Texture: Unable to serialize Texture."),{})}let df=0;const Aa=new z;class Vt extends ki{constructor(e=Vt.DEFAULT_IMAGE,t=Vt.DEFAULT_MAPPING,i=Yn,s=Yn,r=Zt,a=os,c=Dn,l=en,o=Vt.DEFAULT_ANISOTROPY,u=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:df++}),this.uuid=Xs(),this.name="",this.source=new al(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=o,this.format=c,this.internalFormat=null,this.type=l,this.offset=new He(0,0),this.repeat=new He(1,1),this.center=new He(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ie,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Aa).x}get height(){return this.source.getSize(Aa).y}get depth(){return this.source.getSize(Aa).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Ue(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==bu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case lo:e.x=e.x-Math.floor(e.x);break;case Yn:e.x=e.x<0?0:1;break;case co:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case lo:e.y=e.y-Math.floor(e.y);break;case Yn:e.y=e.y<0?0:1;break;case co:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Vt.DEFAULT_IMAGE=null;Vt.DEFAULT_MAPPING=bu;Vt.DEFAULT_ANISOTROPY=1;const Sl=class Sl{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Ye(e.w,-1,1);this.w=2*Math.acos(t);const i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,o=l[0],u=l[4],d=l[8],h=l[1],f=l[5],_=l[9],M=l[2],p=l[6],g=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-M)<.01&&Math.abs(_-p)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+M)<.1&&Math.abs(_+p)<.1&&Math.abs(o+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(o+1)/2,b=(f+1)/2,T=(g+1)/2,E=(u+h)/4,m=(d+M)/4,v=(_+p)/4;return A>b&&A>T?A<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(A),s=E/i,r=m/i):b>T?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=E/s,r=v/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=m/r,s=v/r),this.set(i,s,r,t),this}let y=Math.sqrt((p-_)*(p-_)+(d-M)*(d-M)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(p-_)/y,this.y=(d-M)/y,this.z=(h-u)/y,this.w=Math.acos((o+f+g-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this.w=Ye(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this.w=Ye(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ye(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Sl.prototype.isVector4=!0;let dt=Sl;class ff extends ki{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Zt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Vt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Zt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){const c=this.textures[r],l=c.images?c.images[0]:c.image;l.width=e,l.height=t,l.depth=i,c.isData3DTexture!==!0&&(c.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new al(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class In extends ff{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Uu extends Vt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class pf extends Vt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const ia=class ia{constructor(e,t,i,s,r,a,c,l,o,u,d,h,f,_,M,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,c,l,o,u,d,h,f,_,M,p)}set(e,t,i,s,r,a,c,l,o,u,d,h,f,_,M,p){const g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=c,g[13]=l,g[2]=o,g[6]=u,g[10]=d,g[14]=h,g[3]=f,g[7]=_,g[11]=M,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ia().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/Vi.setFromMatrixColumn(e,0).length(),r=1/Vi.setFromMatrixColumn(e,1).length(),a=1/Vi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),c=Math.sin(i),l=Math.cos(s),o=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const h=a*u,f=a*d,_=c*u,M=c*d;t[0]=l*u,t[4]=-l*d,t[8]=o,t[1]=f+_*o,t[5]=h-M*o,t[9]=-c*l,t[2]=M-h*o,t[6]=_+f*o,t[10]=a*l}else if(e.order==="YXZ"){const h=l*u,f=l*d,_=o*u,M=o*d;t[0]=h+M*c,t[4]=_*c-f,t[8]=a*o,t[1]=a*d,t[5]=a*u,t[9]=-c,t[2]=f*c-_,t[6]=M+h*c,t[10]=a*l}else if(e.order==="ZXY"){const h=l*u,f=l*d,_=o*u,M=o*d;t[0]=h-M*c,t[4]=-a*d,t[8]=_+f*c,t[1]=f+_*c,t[5]=a*u,t[9]=M-h*c,t[2]=-a*o,t[6]=c,t[10]=a*l}else if(e.order==="ZYX"){const h=a*u,f=a*d,_=c*u,M=c*d;t[0]=l*u,t[4]=_*o-f,t[8]=h*o+M,t[1]=l*d,t[5]=M*o+h,t[9]=f*o-_,t[2]=-o,t[6]=c*l,t[10]=a*l}else if(e.order==="YZX"){const h=a*l,f=a*o,_=c*l,M=c*o;t[0]=l*u,t[4]=M-h*d,t[8]=_*d+f,t[1]=d,t[5]=a*u,t[9]=-c*u,t[2]=-o*u,t[6]=f*d+_,t[10]=h-M*d}else if(e.order==="XZY"){const h=a*l,f=a*o,_=c*l,M=c*o;t[0]=l*u,t[4]=-d,t[8]=o*u,t[1]=h*d+M,t[5]=a*u,t[9]=f*d-_,t[2]=_*d-f,t[6]=c*u,t[10]=M*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(mf,e,gf)}lookAt(e,t,i){const s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),ri.crossVectors(i,Qt),ri.lengthSq()===0&&(Math.abs(i.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),ri.crossVectors(i,Qt)),ri.normalize(),tr.crossVectors(Qt,ri),s[0]=ri.x,s[4]=tr.x,s[8]=Qt.x,s[1]=ri.y,s[5]=tr.y,s[9]=Qt.y,s[2]=ri.z,s[6]=tr.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],c=i[4],l=i[8],o=i[12],u=i[1],d=i[5],h=i[9],f=i[13],_=i[2],M=i[6],p=i[10],g=i[14],y=i[3],A=i[7],b=i[11],T=i[15],E=s[0],m=s[4],v=s[8],F=s[12],w=s[1],L=s[5],N=s[9],P=s[13],O=s[2],G=s[6],Q=s[10],I=s[14],Y=s[3],W=s[7],j=s[11],_e=s[15];return r[0]=a*E+c*w+l*O+o*Y,r[4]=a*m+c*L+l*G+o*W,r[8]=a*v+c*N+l*Q+o*j,r[12]=a*F+c*P+l*I+o*_e,r[1]=u*E+d*w+h*O+f*Y,r[5]=u*m+d*L+h*G+f*W,r[9]=u*v+d*N+h*Q+f*j,r[13]=u*F+d*P+h*I+f*_e,r[2]=_*E+M*w+p*O+g*Y,r[6]=_*m+M*L+p*G+g*W,r[10]=_*v+M*N+p*Q+g*j,r[14]=_*F+M*P+p*I+g*_e,r[3]=y*E+A*w+b*O+T*Y,r[7]=y*m+A*L+b*G+T*W,r[11]=y*v+A*N+b*Q+T*j,r[15]=y*F+A*P+b*I+T*_e,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],c=e[5],l=e[9],o=e[13],u=e[2],d=e[6],h=e[10],f=e[14],_=e[3],M=e[7],p=e[11],g=e[15],y=l*f-o*h,A=c*f-o*d,b=c*h-l*d,T=a*f-o*u,E=a*h-l*u,m=a*d-c*u;return t*(M*y-p*A+g*b)-i*(_*y-p*T+g*E)+s*(_*A-M*T+g*m)-r*(_*b-M*E+p*m)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],c=e[9],l=e[2],o=e[6],u=e[10];return t*(a*u-c*o)-i*(r*u-c*l)+s*(r*o-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],l=e[6],o=e[7],u=e[8],d=e[9],h=e[10],f=e[11],_=e[12],M=e[13],p=e[14],g=e[15],y=t*c-i*a,A=t*l-s*a,b=t*o-r*a,T=i*l-s*c,E=i*o-r*c,m=s*o-r*l,v=u*M-d*_,F=u*p-h*_,w=u*g-f*_,L=d*p-h*M,N=d*g-f*M,P=h*g-f*p,O=y*P-A*N+b*L+T*w-E*F+m*v;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const G=1/O;return e[0]=(c*P-l*N+o*L)*G,e[1]=(s*N-i*P-r*L)*G,e[2]=(M*m-p*E+g*T)*G,e[3]=(h*E-d*m-f*T)*G,e[4]=(l*w-a*P-o*F)*G,e[5]=(t*P-s*w+r*F)*G,e[6]=(p*b-_*m-g*A)*G,e[7]=(u*m-h*b+f*A)*G,e[8]=(a*N-c*w+o*v)*G,e[9]=(i*w-t*N-r*v)*G,e[10]=(_*E-M*b+g*y)*G,e[11]=(d*b-u*E-f*y)*G,e[12]=(c*F-a*L-l*v)*G,e[13]=(t*L-i*F+s*v)*G,e[14]=(M*A-_*T-p*y)*G,e[15]=(u*T-d*A+h*y)*G,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,c=e.y,l=e.z,o=r*a,u=r*c;return this.set(o*a+i,o*c-s*l,o*l+s*c,0,o*c+s*l,u*c+i,u*l-s*a,0,o*l-s*c,u*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,c=t._z,l=t._w,o=r+r,u=a+a,d=c+c,h=r*o,f=r*u,_=r*d,M=a*u,p=a*d,g=c*d,y=l*o,A=l*u,b=l*d,T=i.x,E=i.y,m=i.z;return s[0]=(1-(M+g))*T,s[1]=(f+b)*T,s[2]=(_-A)*T,s[3]=0,s[4]=(f-b)*E,s[5]=(1-(h+g))*E,s[6]=(p+y)*E,s[7]=0,s[8]=(_+A)*m,s[9]=(p-y)*m,s[10]=(1-(h+M))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Vi.set(s[0],s[1],s[2]).length();const c=Vi.set(s[4],s[5],s[6]).length(),l=Vi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Mn.copy(this);const o=1/a,u=1/c,d=1/l;return Mn.elements[0]*=o,Mn.elements[1]*=o,Mn.elements[2]*=o,Mn.elements[4]*=u,Mn.elements[5]*=u,Mn.elements[6]*=u,Mn.elements[8]*=d,Mn.elements[9]*=d,Mn.elements[10]*=d,t.setFromRotationMatrix(Mn),i.x=a,i.y=c,i.z=l,this}makePerspective(e,t,i,s,r,a,c=bn,l=!1){const o=this.elements,u=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),f=(i+s)/(i-s);let _,M;if(l)_=r/(a-r),M=a*r/(a-r);else if(c===bn)_=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(c===ks)_=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return o[0]=u,o[4]=0,o[8]=h,o[12]=0,o[1]=0,o[5]=d,o[9]=f,o[13]=0,o[2]=0,o[6]=0,o[10]=_,o[14]=M,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(e,t,i,s,r,a,c=bn,l=!1){const o=this.elements,u=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),f=-(i+s)/(i-s);let _,M;if(l)_=1/(a-r),M=a/(a-r);else if(c===bn)_=-2/(a-r),M=-(a+r)/(a-r);else if(c===ks)_=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return o[0]=u,o[4]=0,o[8]=0,o[12]=h,o[1]=0,o[5]=d,o[9]=0,o[13]=f,o[2]=0,o[6]=0,o[10]=_,o[14]=M,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};ia.prototype.isMatrix4=!0;let st=ia;const Vi=new z,Mn=new st,mf=new z(0,0,0),gf=new z(1,1,1),ri=new z,tr=new z,Qt=new z,jl=new st,ec=new zi;class ei{constructor(e=0,t=0,i=0,s=ei.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],c=s[8],l=s[1],o=s[5],u=s[9],d=s[2],h=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Ye(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,o),this._z=0);break;case"YXZ":this._x=Math.asin(-Ye(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(c,f),this._z=Math.atan2(l,o)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ye(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,o)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ye(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,o));break;case"YZX":this._z=Math.asin(Ye(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,o),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(c,f));break;case"XZY":this._z=Math.asin(-Ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,o),this._y=Math.atan2(c,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Ue("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return jl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(jl,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ec.setFromEuler(this),this.setFromQuaternion(ec,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ei.DEFAULT_ORDER="XYZ";class Nu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let _f=0;const tc=new z,Wi=new zi,On=new st,nr=new z,ps=new z,vf=new z,Mf=new zi,nc=new z(1,0,0),ic=new z(0,1,0),sc=new z(0,0,1),rc={type:"added"},xf={type:"removed"},Xi={type:"childadded",child:null},Ta={type:"childremoved",child:null};let Ra=!0,wa=!0;class nn extends ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_f++}),this.uuid=Xs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=nn.DEFAULT_UP.clone();const e=new z,t=new ei,i=new zi,s=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new st},normalMatrix:{value:new Ie}}),this.matrix=new st,this.matrixWorld=new st,this.matrixAutoUpdate=Ra,this.matrixWorldAutoUpdate=wa,this.matrixWorldNeedsUpdate=!1,this.layers=new Nu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Wi.setFromAxisAngle(e,t),this.quaternion.multiply(Wi),this}rotateOnWorldAxis(e,t){return Wi.setFromAxisAngle(e,t),this.quaternion.premultiply(Wi),this}rotateX(e){return this.rotateOnAxis(nc,e)}rotateY(e){return this.rotateOnAxis(ic,e)}rotateZ(e){return this.rotateOnAxis(sc,e)}translateOnAxis(e,t){return tc.copy(e).applyQuaternion(this.quaternion),this.position.add(tc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(nc,e)}translateY(e){return this.translateOnAxis(ic,e)}translateZ(e){return this.translateOnAxis(sc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(On.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?nr.copy(e):nr.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?On.lookAt(ps,nr,this.up):On.lookAt(nr,ps,this.up),this.quaternion.setFromRotationMatrix(On),s&&(On.extractRotation(s.matrixWorld),Wi.setFromRotationMatrix(On),this.quaternion.premultiply(Wi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rc),Xi.child=e,this.dispatchEvent(Xi),Xi.child=null):Qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xf),Ta.child=e,this.dispatchEvent(Ta),Ta.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),On.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),On.multiply(e.parent.matrixWorld)),e.applyMatrix4(On),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rc),Xi.child=e,this.dispatchEvent(Xi),Xi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,e,vf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ps,Mf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,c=r.length;a<c;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(c=>({...c})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(c,l){return c[l.uuid]===void 0&&(c[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){const l=c.shapes;if(Array.isArray(l))for(let o=0,u=l.length;o<u;o++){const d=l[o];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const c=[];for(let l=0,o=this.material.length;l<o;l++)c.push(r(e.materials,this.material[l]));s.material=c}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let c=0;c<this.children.length;c++)s.children.push(this.children[c].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let c=0;c<this.animations.length;c++){const l=this.animations[c];s.animations.push(r(e.animations,l))}}if(t){const c=a(e.geometries),l=a(e.materials),o=a(e.textures),u=a(e.images),d=a(e.shapes),h=a(e.skeletons),f=a(e.animations),_=a(e.nodes);c.length>0&&(i.geometries=c),l.length>0&&(i.materials=l),o.length>0&&(i.textures=o),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),f.length>0&&(i.animations=f),_.length>0&&(i.nodes=_)}return i.object=s,i;function a(c){const l=[];for(const o in c){const u=c[o];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Zn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ra}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Zn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ra=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Zn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),wa}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Zn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),wa=e}}nn.DEFAULT_UP=new z(0,1,0);class Pi extends nn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Sf={type:"move"};class Ca{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const c=this._targetRay,l=this._grip,o=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(o&&e.hand){a=!0;for(const M of e.hand.values()){const p=t.getJointPose(M,i),g=this._getHandJoint(o,M);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}const u=o.joints["index-finger-tip"],d=o.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,_=.005;o.inputState.pinching&&h>f+_?(o.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!o.inputState.pinching&&h<=f-_&&(o.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));c!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,this.dispatchEvent(Sf)))}return c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),o!==null&&(o.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Pi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Ou={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xn={h:0,s:0,l:0},Ti={h:0,s:0,l:0};function Fa(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Be{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=jt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ze.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Ze.workingColorSpace){if(e=af(e,1),t=Ye(t,0,1),i=Ye(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Fa(a,r,e+1/3),this.g=Fa(a,r,e),this.b=Fa(a,r,e-1/3)}return Ze.colorSpaceToWorking(this,s),this}setStyle(e,t=jt){function i(r){r!==void 0&&parseFloat(r)<1&&Ue("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],c=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ue("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ue("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=jt){const i=Ou[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ue("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Qn(e.r),this.g=Qn(e.g),this.b=Qn(e.b),this}copyLinearToSRGB(e){return this.r=ss(e.r),this.g=ss(e.g),this.b=ss(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=jt){return Ze.workingToColorSpace(zt.copy(this),e),Math.round(Ye(zt.r*255,0,255))*65536+Math.round(Ye(zt.g*255,0,255))*256+Math.round(Ye(zt.b*255,0,255))}getHexString(e=jt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(zt.copy(this),t);const i=zt.r,s=zt.g,r=zt.b,a=Math.max(i,s,r),c=Math.min(i,s,r);let l,o;const u=(c+a)/2;if(c===a)l=0,o=0;else{const d=a-c;switch(o=u<=.5?d/(a+c):d/(2-a-c),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=o,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=jt){Ze.workingToColorSpace(zt.copy(this),e);const t=zt.r,i=zt.g,s=zt.b;return e!==jt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(xn),this.setHSL(xn.h+e,xn.s+t,xn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(xn),e.getHSL(Ti),xn.s===0&&(xn.h=Ti.h),Ti.s===0&&(Ti.h=xn.h);const i=Sa(xn.h,Ti.h,t),s=Sa(xn.s,Ti.s,t),r=Sa(xn.l,Ti.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const zt=new Be;Be.NAMES=Ou;class yf extends nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ei,this.environmentIntensity=1,this.environmentRotation=new ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Sn=new z,Bn=new z,La=new z,kn=new z,qi=new z,Yi=new z,ac=new z,Pa=new z,Da=new z,Ia=new z,Ua=new dt,Na=new dt,Oa=new dt;class pi{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Sn.subVectors(e,t),s.cross(Sn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Sn.subVectors(s,t),Bn.subVectors(i,t),La.subVectors(e,t);const a=Sn.dot(Sn),c=Sn.dot(Bn),l=Sn.dot(La),o=Bn.dot(Bn),u=Bn.dot(La),d=a*o-c*c;if(d===0)return r.set(0,0,0),null;const h=1/d,f=(o*l-c*u)*h,_=(a*u-c*l)*h;return r.set(1-f-_,_,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,kn)===null?!1:kn.x>=0&&kn.y>=0&&kn.x+kn.y<=1}static getInterpolation(e,t,i,s,r,a,c,l){return this.getBarycoord(e,t,i,s,kn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,kn.x),l.addScaledVector(a,kn.y),l.addScaledVector(c,kn.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Ua.setScalar(0),Na.setScalar(0),Oa.setScalar(0),Ua.fromBufferAttribute(e,t),Na.fromBufferAttribute(e,i),Oa.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ua,r.x),a.addScaledVector(Na,r.y),a.addScaledVector(Oa,r.z),a}static isFrontFacing(e,t,i,s){return Sn.subVectors(i,t),Bn.subVectors(e,t),Sn.cross(Bn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Sn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),Sn.cross(Bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return pi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return pi.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return pi.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return pi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return pi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,c;qi.subVectors(s,i),Yi.subVectors(r,i),Pa.subVectors(e,i);const l=qi.dot(Pa),o=Yi.dot(Pa);if(l<=0&&o<=0)return t.copy(i);Da.subVectors(e,s);const u=qi.dot(Da),d=Yi.dot(Da);if(u>=0&&d<=u)return t.copy(s);const h=l*d-u*o;if(h<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(i).addScaledVector(qi,a);Ia.subVectors(e,r);const f=qi.dot(Ia),_=Yi.dot(Ia);if(_>=0&&f<=_)return t.copy(r);const M=f*o-l*_;if(M<=0&&o>=0&&_<=0)return c=o/(o-_),t.copy(i).addScaledVector(Yi,c);const p=u*_-f*d;if(p<=0&&d-u>=0&&f-_>=0)return ac.subVectors(r,s),c=(d-u)/(d-u+(f-_)),t.copy(s).addScaledVector(ac,c);const g=1/(p+M+h);return a=M*g,c=h*g,t.copy(i).addScaledVector(qi,a).addScaledVector(Yi,c)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Gi{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,c=r.count;a<c;a++)e.isMesh===!0?e.getVertexPosition(a,yn):yn.fromBufferAttribute(r,a),yn.applyMatrix4(e.matrixWorld),this.expandByPoint(yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ir.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ir.copy(i.boundingBox)),ir.applyMatrix4(e.matrixWorld),this.union(ir)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,yn),yn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ms),sr.subVectors(this.max,ms),Zi.subVectors(e.a,ms),Ki.subVectors(e.b,ms),$i.subVectors(e.c,ms),!Ba(Ef,Zi,Ki,$i,sr)))return!1;ai.subVectors(Ki,Zi),oi.subVectors($i,Ki),Ri.subVectors(Zi,$i);let t=[0,-ai.z,ai.y,0,-oi.z,oi.y,0,-Ri.z,Ri.y,ai.z,0,-ai.x,oi.z,0,-oi.x,Ri.z,0,-Ri.x,-ai.y,ai.x,0,-oi.y,oi.x,0,-Ri.y,Ri.x,0];return Ba(t,Zi,Ki,$i,sr)?(rr.crossVectors(ai,oi),t=[rr.x,rr.y,rr.z],Ba(t,Zi,Ki,$i,sr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const zn=[new z,new z,new z,new z,new z,new z,new z,new z],yn=new z,ir=new Gi,Zi=new z,Ki=new z,$i=new z,ai=new z,oi=new z,Ri=new z,ms=new z,sr=new z,rr=new z,wi=new z,Ef=[1,0,0,0,1,0,0,0,1];function Ba(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){wi.fromArray(n,r);const c=s.x*Math.abs(wi.x)+s.y*Math.abs(wi.y)+s.z*Math.abs(wi.z),l=e.dot(wi),o=t.dot(wi),u=i.dot(wi);if(Math.max(-Math.max(l,o,u),Math.min(l,o,u))>c)return!1}return!0}const Tt=new z,ar=new He;let bf=0;class Mi extends ki{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:bf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=ef,this.updateRanges=[],this.gpuType=cn,this.version=0,this._normalizationScale=e!==void 0?rl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ar.fromBufferAttribute(this,t),ar.applyMatrix3(e),this.setXY(t,ar.x,ar.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix3(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix4(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Tt.fromBufferAttribute(this,t),Tt.applyNormalMatrix(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Tt.fromBufferAttribute(this,t),Tt.transformDirection(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):of(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):lf(e,this.array)}}class Bu extends Mi{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class ku extends Mi{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class _t extends Mi{constructor(e,t,i){super(new Float32Array(e),t,i)}}const Af=new Gi,gs=new z,ka=new z;class qs{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Af.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gs.subVectors(e,this.center);const t=gs.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(gs,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ka.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gs.copy(e.center).add(ka)),this.expandByPoint(gs.copy(e.center).sub(ka))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Tf=0;const ln=new st,za=new nn,Qi=new z,Jt=new Gi,_s=new Gi,Rn=new z,or=new z,lr=new z;class mn extends ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tf++}),this.uuid=Xs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(tf(e)?ku:Bu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Ie().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ln.makeRotationFromQuaternion(e),this.applyMatrix4(ln),this}rotateX(e){return ln.makeRotationX(e),this.applyMatrix4(ln),this}rotateY(e){return ln.makeRotationY(e),this.applyMatrix4(ln),this}rotateZ(e){return ln.makeRotationZ(e),this.applyMatrix4(ln),this}translate(e,t,i){return ln.makeTranslation(e,t,i),this.applyMatrix4(ln),this}scale(e,t,i){return ln.makeScale(e,t,i),this.applyMatrix4(ln),this}lookAt(e){return za.lookAt(e),za.updateMatrix(),this.applyMatrix4(za.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qi).negate(),this.translate(Qi.x,Qi.y,Qi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new _t(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ue("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];Jt.setFromBufferAttribute(r),this.morphTargetsRelative?(or.addVectors(this.boundingBox.min,Jt.min),lr.addVectors(this.boundingBox.max,Jt.max),this.boundingBox.expandByPoint(or),this.boundingBox.expandByPoint(lr)):(this.boundingBox.expandByPoint(Jt.min),this.boundingBox.expandByPoint(Jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const i=this.boundingSphere.center;if(Jt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const c=t[r];_s.setFromBufferAttribute(c),this.morphTargetsRelative?(or.addVectors(Jt.min,_s.min),lr.addVectors(Jt.max,_s.max),Jt.expandByPoint(or),Jt.expandByPoint(lr)):(Jt.expandByPoint(_s.min),Jt.expandByPoint(_s.max))}Jt.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Rn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Rn));if(t)for(let r=0,a=t.length;r<a;r++){const c=t[r],l=this.morphTargetsRelative;for(let o=0,u=c.count;o<u;o++)Rn.fromBufferAttribute(c,o),l&&(Qi.fromBufferAttribute(e,o),Rn.add(Qi)),s=Math.max(s,i.distanceToSquared(Rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Mi(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const c=[],l=[],o=new Uint8Array(i.count);for(let F=0;F<i.count;F++)c[F]=new z,l[F]=new z;const u=new z,d=new z,h=new z,f=new He,_=new He,M=new He,p=new z,g=new z;function y(F,w,L){o[F]=o[w]=o[L]=1,u.fromBufferAttribute(i,F),d.fromBufferAttribute(i,w),h.fromBufferAttribute(i,L),f.fromBufferAttribute(r,F),_.fromBufferAttribute(r,w),M.fromBufferAttribute(r,L),d.sub(u),h.sub(u),_.sub(f),M.sub(f);const N=1/(_.x*M.y-M.x*_.y);isFinite(N)&&(p.copy(d).multiplyScalar(M.y).addScaledVector(h,-_.y).multiplyScalar(N),g.copy(h).multiplyScalar(_.x).addScaledVector(d,-M.x).multiplyScalar(N),c[F].add(p),c[w].add(p),c[L].add(p),l[F].add(g),l[w].add(g),l[L].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let F=0,w=A.length;F<w;++F){const L=A[F],N=L.start,P=L.count;for(let O=N,G=Math.min(e.count,N+P);O<G;O+=3)y(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const b=new z,T=new z,E=new z,m=new z;function v(F){E.fromBufferAttribute(s,F),m.copy(E);const w=c[F];b.copy(w),b.sub(E.multiplyScalar(E.dot(w))).normalize(),b.lengthSq()===0&&(Math.abs(m.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(m,b).normalize()),T.crossVectors(m,w);const N=T.dot(l[F])<0?-1:1;a.setXYZW(F,b.x,b.y,b.z,N)}for(let F=0,w=i.count;F<w;++F)o[F]&&v(F);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Mi(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,f=i.count;h<f;h++)i.setXYZ(h,0,0,0);const s=new z,r=new z,a=new z,c=new z,l=new z,o=new z,u=new z,d=new z;if(e)for(let h=0,f=e.count;h<f;h+=3){const _=e.getX(h+0),M=e.getX(h+1),p=e.getX(h+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,M),a.fromBufferAttribute(t,p),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,M),o.fromBufferAttribute(i,p),c.add(u),l.add(u),o.add(u),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(M,l.x,l.y,l.z),i.setXYZ(p,o.x,o.y,o.z)}else for(let h=0,f=t.count;h<f;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Rn.fromBufferAttribute(e,t),Rn.normalize(),e.setXYZ(t,Rn.x,Rn.y,Rn.z)}toNonIndexed(){function e(c,l){const o=c.array,u=c.itemSize,d=c.normalized,h=new o.constructor(l.length*u);let f=0,_=0;for(let M=0,p=l.length;M<p;M++){c.isInterleavedBufferAttribute?f=l[M]*c.data.stride+c.offset:f=l[M]*u;for(let g=0;g<u;g++)h[_++]=o[f++]}return new Mi(h,u,d)}if(this.index===null)return Ue("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new mn,i=this.index.array,s=this.attributes;for(const c in s){const l=s[c],o=e(l,i);t.setAttribute(c,o)}const r=this.morphAttributes;for(const c in r){const l=[],o=r[c];for(let u=0,d=o.length;u<d;u++){const h=o[u],f=e(h,i);l.push(f)}t.morphAttributes[c]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let c=0,l=a.length;c<l;c++){const o=a[c];t.addGroup(o.start,o.count,o.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const o in l)l[o]!==void 0&&(e[o]=l[o]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const o=i[l];e.data.attributes[l]=o.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const o=this.morphAttributes[l],u=[];for(let d=0,h=o.length;d<h;d++){const f=o[d];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const c=this.boundingSphere;return c!==null&&(e.data.boundingSphere=c.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const o in s){const u=s[o];this.setAttribute(o,u.clone(t))}const r=e.morphAttributes;for(const o in r){const u=[],d=r[o];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(t));this.morphAttributes[o]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let o=0,u=a.length;o<u;o++){const d=a[o];this.addGroup(d.start,d.count,d.materialIndex)}const c=e.boundingBox;c!==null&&(this.boundingBox=c.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ga=new z,Rf=new z,wf=new Ie;class ci{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Ga.subVectors(i,t).cross(Rf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(Ga),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||wf.getNormalMatrix(e),s=this.coplanarPoint(Ga).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Cf=0;class Ys extends ki{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cf++}),this.uuid=Xs(),this.name="",this.type="Material",this.blending=Ls,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=pu,this.blendDst=mu,this.blendEquation=ts,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Be(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Zd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ma,this.stencilZFail=Ma,this.stencilZPass=Ma,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Ue(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const c in r){const l=r[c];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Be().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new ci().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new He().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new He().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Gn=new z,Ha=new z,cr=new z,ur=new z;class Ff{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Gn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gn.copy(this.origin).addScaledVector(this.direction,t),Gn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Ha.copy(e).add(t).multiplyScalar(.5),cr.copy(t).sub(e).normalize(),ur.copy(this.origin).sub(Ha);const r=e.distanceTo(t)*.5,a=-this.direction.dot(cr),c=ur.dot(this.direction),l=-ur.dot(cr),o=ur.lengthSq(),u=Math.abs(1-a*a);let d,h,f,_;if(u>0)if(d=a*l-c,h=a*c-l,_=r*u,d>=0)if(h>=-_)if(h<=_){const M=1/u;d*=M,h*=M,f=d*(d+a*h+2*c)+h*(a*d+h+2*l)+o}else h=r,d=Math.max(0,-(a*h+c)),f=-d*d+h*(h+2*l)+o;else h=-r,d=Math.max(0,-(a*h+c)),f=-d*d+h*(h+2*l)+o;else h<=-_?(d=Math.max(0,-(-a*r+c)),h=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+o):h<=_?(d=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+o):(d=Math.max(0,-(a*r+c)),h=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+o);else h=a>0?-r:r,d=Math.max(0,-(a*h+c)),f=-d*d+h*(h+2*l)+o;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Ha).addScaledVector(cr,h),f}intersectSphere(e,t){if(e.radius<0)return null;Gn.subVectors(e.center,this.origin);const i=Gn.dot(this.direction),s=Gn.dot(Gn)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),c=i-a,l=i+a;return l<0?null:c<0?this.at(l,t):this.at(c,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,c,l;const o=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return o>=0?(i=(e.min.x-h.x)*o,s=(e.max.x-h.x)*o):(i=(e.max.x-h.x)*o,s=(e.min.x-h.x)*o),u>=0?(r=(e.min.y-h.y)*u,a=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,a=(e.min.y-h.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(c=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(c=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||c>s)||((c>i||i!==i)&&(i=c),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Gn)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,c=this.direction,l=c.x,o=c.y,u=c.z,d=e.x-a.x,h=e.y-a.y,f=e.z-a.z,_=t.x-a.x,M=t.y-a.y,p=t.z-a.z,g=i.x-a.x,y=i.y-a.y,A=i.z-a.z,b=Math.abs(l),T=Math.abs(o),E=Math.abs(u);let m,v,F,w,L,N,P,O,G,Q,I,Y;if(b>=T&&b>=E?(F=l,N=d,G=_,Y=g,l>=0?(m=o,v=u,w=h,L=f,P=M,O=p,Q=y,I=A):(m=u,v=o,w=f,L=h,P=p,O=M,Q=A,I=y)):T>=E?(F=o,N=h,G=M,Y=y,o>=0?(m=u,v=l,w=f,L=d,P=p,O=_,Q=A,I=g):(m=l,v=u,w=d,L=f,P=_,O=p,Q=g,I=A)):(F=u,N=f,G=p,Y=A,u>=0?(m=l,v=o,w=d,L=h,P=_,O=M,Q=g,I=y):(m=o,v=l,w=h,L=d,P=M,O=_,Q=y,I=g)),F===0)return null;const W=m/F,j=v/F,_e=1/F,ve=w-W*N,We=L-j*N,$=P-W*G,pe=O-j*G,xe=Q-W*Y,Re=I-j*Y,me=xe*pe-Re*$,Ne=ve*Re-We*xe,bt=$*We-pe*ve;if(s){if(me<0||Ne<0||bt<0)return null}else if((me<0||Ne<0||bt<0)&&(me>0||Ne>0||bt>0))return null;const we=me+Ne+bt;if(we===0)return null;const et=_e*(me*N+Ne*G+bt*Y);return(we>0?et<0:et>0)?null:this.at(et/we,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ts extends Ys{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=gu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const oc=new st,Ci=new Ff,hr=new qs,lc=new z,dr=new z,fr=new z,pr=new z,cc=new z,uc=new z,hc=new z,mr=new He,gr=new He,_r=new He,Va=new dt,vr=new dt,dc=new z,Mr=new z;class Yt extends nn{constructor(e=new mn,t=new Ts){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const c=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],c=s.morphTargetsRelative;i.fromBufferAttribute(r,t);const l=this.morphTargetInfluences;if(a&&l){vr.setScalar(0);for(let o=0,u=a.length;o<u;o++){const d=l[o];d!==0&&(Va.fromBufferAttribute(a[o],t),c?vr.addScaledVector(Va,d):vr.addScaledVector(Va.sub(i),d))}i.add(vr)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),hr.copy(i.boundingSphere),hr.applyMatrix4(r),Ci.copy(e.ray).recast(e.near),!(hr.containsPoint(Ci.origin)===!1&&(Ci.intersectSphere(hr,lc)===null||Ci.origin.distanceToSquared(lc)>(e.far-e.near)**2))&&(oc.copy(r).invert(),Ci.copy(e.ray).applyMatrix4(oc),!(i.boundingBox!==null&&Ci.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ci)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,c=r.index,l=r.attributes.position,o=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(c!==null)if(Array.isArray(a))for(let _=0,M=h.length;_<M;_++){const p=h[_],g=a[p.materialIndex],y=Math.max(p.start,f.start),A=Math.min(c.count,Math.min(p.start+p.count,f.start+f.count));for(let b=y,T=A;b<T;b+=3){const E=c.getX(b),m=c.getX(b+1),v=c.getX(b+2);s=xr(this,g,e,i,o,u,d,E,m,v),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const _=Math.max(0,f.start),M=Math.min(c.count,f.start+f.count);for(let p=_,g=M;p<g;p+=3){const y=c.getX(p),A=c.getX(p+1),b=c.getX(p+2);s=xr(this,a,e,i,o,u,d,y,A,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,M=h.length;_<M;_++){const p=h[_],g=a[p.materialIndex],y=Math.max(p.start,f.start),A=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let b=y,T=A;b<T;b+=3){const E=b,m=b+1,v=b+2;s=xr(this,g,e,i,o,u,d,E,m,v),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const _=Math.max(0,f.start),M=Math.min(l.count,f.start+f.count);for(let p=_,g=M;p<g;p+=3){const y=p,A=p+1,b=p+2;s=xr(this,a,e,i,o,u,d,y,A,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function Lf(n,e,t,i,s,r,a,c){let l;if(e.side===Kt?l=i.intersectTriangle(a,r,s,!0,c):l=i.intersectTriangle(s,r,a,e.side===Ni,c),l===null)return null;Mr.copy(c),Mr.applyMatrix4(n.matrixWorld);const o=t.ray.origin.distanceTo(Mr);return o<t.near||o>t.far?null:{distance:o,point:Mr.clone(),object:n}}function xr(n,e,t,i,s,r,a,c,l,o){n.getVertexAttribute("position",c,dr),n.getVertexAttribute("position",l,fr),n.getVertexAttribute("position",o,pr);const u=Lf(n,e,t,i,dr,fr,pr,dc);if(u){const d=new z;pi.getBarycoord(dc,dr,fr,pr,d),s&&(n.getVertexAttribute("uv",c,mr),n.getVertexAttribute("uv",l,gr),n.getVertexAttribute("uv",o,_r),u.uv=new He().addScaledVector(mr,d.x).addScaledVector(gr,d.y).addScaledVector(_r,d.z)),r&&(n.getVertexAttribute("uv1",c,mr),n.getVertexAttribute("uv1",l,gr),n.getVertexAttribute("uv1",o,_r),u.uv1=new He().addScaledVector(mr,d.x).addScaledVector(gr,d.y).addScaledVector(_r,d.z)),a&&(n.getVertexAttribute("normal",c,cc),n.getVertexAttribute("normal",l,uc),n.getVertexAttribute("normal",o,hc),u.normal=new z().addScaledVector(cc,d.x).addScaledVector(uc,d.y).addScaledVector(hc,d.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const h={a:c,b:l,c:o,normal:new z,materialIndex:0};pi.getNormal(dr,fr,pr,h.normal),u.face=h,u.barycoord=d}return u}class zu extends Vt{constructor(e=null,t=1,i=1,s,r,a,c,l,o=xt,u=xt,d,h){super(null,a,c,l,o,u,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class fc extends Mi{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ji=new st,pc=new st,Sr=[],mc=new Gi,Pf=new st,vs=new Yt,Ms=new qs;class Df extends Yt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new fc(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Pf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Gi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ji),mc.copy(e.boundingBox).applyMatrix4(Ji),this.boundingBox.union(mc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new qs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ji),Ms.copy(e.boundingSphere).applyMatrix4(Ji),this.boundingSphere.union(Ms)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let c=0;c<i.length;c++)i[c]=s[a+c]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(vs.geometry=this.geometry,vs.material=this.material,vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ms.copy(this.boundingSphere),Ms.applyMatrix4(i),e.ray.intersectsSphere(Ms)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ji),pc.multiplyMatrices(i,Ji),vs.matrixWorld=pc,vs.raycast(e,Sr);for(let a=0,c=Sr.length;a<c;a++){const l=Sr[a];l.instanceId=r,l.object=this,t.push(l)}Sr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new fc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new zu(new Float32Array(s*this.count),s,this.count,tl,cn));const r=this.morphTexture.source.data.data;let a=0;for(let o=0;o<i.length;o++)a+=i[o];const c=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=c,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Fi=new qs,If=new He(.5,.5),yr=new z;class zs{constructor(e=new ci,t=new ci,i=new ci,s=new ci,r=new ci,a=new ci){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const c=this.planes;return c[0].copy(e),c[1].copy(t),c[2].copy(i),c[3].copy(s),c[4].copy(r),c[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=bn,i=!1){const s=this.planes,r=e.elements,a=r[0],c=r[1],l=r[2],o=r[3],u=r[4],d=r[5],h=r[6],f=r[7],_=r[8],M=r[9],p=r[10],g=r[11],y=r[12],A=r[13],b=r[14],T=r[15];if(s[0].setComponents(o-a,f-u,g-_,T-y).normalize(),s[1].setComponents(o+a,f+u,g+_,T+y).normalize(),s[2].setComponents(o+c,f+d,g+M,T+A).normalize(),s[3].setComponents(o-c,f-d,g-M,T-A).normalize(),i)s[4].setComponents(l,h,p,b).normalize(),s[5].setComponents(o-l,f-h,g-p,T-b).normalize();else if(s[4].setComponents(o-l,f-h,g-p,T-b).normalize(),t===bn)s[5].setComponents(o+l,f+h,g+p,T+b).normalize();else if(t===ks)s[5].setComponents(l,h,p,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fi)}intersectsSprite(e){Fi.center.set(0,0,0);const t=If.distanceTo(e.center);return Fi.radius=.7071067811865476+t,Fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fi)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(yr.x=s.normal.x>0?e.max.x:e.min.x,yr.y=s.normal.y>0?e.max.y:e.min.y,yr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(yr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const gc=new st;class ol{constructor(){this.coordinateSystem=bn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];gc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new zs),i[s].setFromProjectionMatrix(gc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new zs),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new ol().copy(this)}}class Gu extends Vt{constructor(e=[],t=Si,i,s,r,a,c,l,o,u){super(e,t,i,s,r,a,c,l,o,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Uf extends Vt{constructor(e,t,i,s,r,a,c,l,o){super(e,t,i,s,r,a,c,l,o),this.isCanvasTexture=!0,this.needsUpdate=!0}}class cs extends Vt{constructor(e,t,i=Un,s,r,a,c=xt,l=xt,o,u=jn,d=1){if(u!==jn&&u!==Wn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:e,height:t,depth:d};super(h,s,r,a,c,l,u,i,o),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new al(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Hu extends cs{constructor(e,t=Un,i=Si,s,r,a=xt,c=xt,l,o=jn){const u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,s,r,a,c,l,o),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Vu extends Vt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Zs extends mn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const c=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],o=[],u=[],d=[];let h=0,f=0;_("z","y","x",-1,-1,i,t,e,a,r,0),_("z","y","x",1,-1,i,t,-e,a,r,1),_("x","z","y",1,1,e,i,t,s,a,2),_("x","z","y",1,-1,e,i,-t,s,a,3),_("x","y","z",1,-1,e,t,i,s,r,4),_("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new _t(o,3)),this.setAttribute("normal",new _t(u,3)),this.setAttribute("uv",new _t(d,2));function _(M,p,g,y,A,b,T,E,m,v,F){const w=b/m,L=T/v,N=b/2,P=T/2,O=E/2,G=m+1,Q=v+1;let I=0,Y=0;const W=new z;for(let j=0;j<Q;j++){const _e=j*L-P;for(let ve=0;ve<G;ve++){const We=ve*w-N;W[M]=We*y,W[p]=_e*A,W[g]=O,o.push(W.x,W.y,W.z),W[M]=0,W[p]=0,W[g]=E>0?1:-1,u.push(W.x,W.y,W.z),d.push(ve/m),d.push(1-j/v),I+=1}}for(let j=0;j<v;j++)for(let _e=0;_e<m;_e++){const ve=h+_e+G*j,We=h+_e+G*(j+1),$=h+(_e+1)+G*(j+1),pe=h+(_e+1)+G*j;l.push(ve,We,pe),l.push(We,$,pe),Y+=6}c.addGroup(f,Y,F),f+=Y,h+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Zs(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class ll extends mn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],c=[],l=[],o=new z,u=new He;a.push(0,0,0),c.push(0,0,1),l.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){const f=i+d/t*s;o.x=e*Math.cos(f),o.y=e*Math.sin(f),a.push(o.x,o.y,o.z),c.push(0,0,1),u.x=(a[h]/e+1)/2,u.y=(a[h+1]/e+1)/2,l.push(u.x,u.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new _t(a,3)),this.setAttribute("normal",new _t(c,3)),this.setAttribute("uv",new _t(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ll(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class cl extends mn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,c=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:c,thetaLength:l};const o=this;s=Math.floor(s),r=Math.floor(r);const u=[],d=[],h=[],f=[];let _=0;const M=[],p=i/2;let g=0;y(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(u),this.setAttribute("position",new _t(d,3)),this.setAttribute("normal",new _t(h,3)),this.setAttribute("uv",new _t(f,2));function y(){const b=new z,T=new z;let E=0;const m=(t-e)/i;for(let v=0;v<=r;v++){const F=[],w=v/r,L=w*(t-e)+e;for(let N=0;N<=s;N++){const P=N/s,O=P*l+c,G=Math.sin(O),Q=Math.cos(O);T.x=L*G,T.y=-w*i+p,T.z=L*Q,d.push(T.x,T.y,T.z),b.set(G,m,Q).normalize(),h.push(b.x,b.y,b.z),f.push(P,1-w),F.push(_++)}M.push(F)}for(let v=0;v<s;v++)for(let F=0;F<r;F++){const w=M[F][v],L=M[F+1][v],N=M[F+1][v+1],P=M[F][v+1];(e>0||F!==0)&&(u.push(w,L,P),E+=3),(t>0||F!==r-1)&&(u.push(L,N,P),E+=3)}o.addGroup(g,E,0),g+=E}function A(b){const T=_,E=new He,m=new z;let v=0;const F=b===!0?e:t,w=b===!0?1:-1;for(let N=1;N<=s;N++)d.push(0,p*w,0),h.push(0,w,0),f.push(.5,.5),_++;const L=_;for(let N=0;N<=s;N++){const O=N/s*l+c,G=Math.cos(O),Q=Math.sin(O);m.x=F*Q,m.y=p*w,m.z=F*G,d.push(m.x,m.y,m.z),h.push(0,w,0),E.x=G*.5+.5,E.y=Q*.5*w+.5,f.push(E.x,E.y),_++}for(let N=0;N<s;N++){const P=T+N,O=L+N;b===!0?u.push(O,O+1,P):u.push(O+1,O,P),v+=3}o.addGroup(g,v,b===!0?1:2),g+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new cl(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class sa extends mn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,c=Math.floor(i),l=Math.floor(s),o=c+1,u=l+1,d=e/c,h=t/l,f=[],_=[],M=[],p=[];for(let g=0;g<u;g++){const y=g*h-a;for(let A=0;A<o;A++){const b=A*d-r;_.push(b,-y,0),M.push(0,0,1),p.push(A/c),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<c;y++){const A=y+o*g,b=y+o*(g+1),T=y+1+o*(g+1),E=y+1+o*g;f.push(A,b,E),f.push(b,T,E)}this.setIndex(f),this.setAttribute("position",new _t(_,3)),this.setAttribute("normal",new _t(M,3)),this.setAttribute("uv",new _t(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sa(e.width,e.height,e.widthSegments,e.heightSegments)}}class ul extends mn{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const c=[],l=[],o=[],u=[];let d=e;const h=(t-e)/s,f=new z,_=new He;for(let M=0;M<=s;M++){for(let p=0;p<=i;p++){const g=r+p/i*a;f.x=d*Math.cos(g),f.y=d*Math.sin(g),l.push(f.x,f.y,f.z),o.push(0,0,1),_.x=(f.x/t+1)/2,_.y=(f.y/t+1)/2,u.push(_.x,_.y)}d+=h}for(let M=0;M<s;M++){const p=M*(i+1);for(let g=0;g<i;g++){const y=g+p,A=y,b=y+i+1,T=y+i+2,E=y+1;c.push(A,b,E),c.push(b,T,E)}}this.setIndex(c),this.setAttribute("position",new _t(l,3)),this.setAttribute("normal",new _t(o,3)),this.setAttribute("uv",new _t(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ul(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class ra extends mn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,c=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:c},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+c,Math.PI);let o=0;const u=[],d=new z,h=new z,f=[],_=[],M=[],p=[];for(let g=0;g<=i;g++){const y=[],A=g/i,b=a+A*c,T=e*Math.cos(b),E=Math.sqrt(e*e-T*T);let m=0;g===0&&a===0?m=.5/t:g===i&&l===Math.PI&&(m=-.5/t);for(let v=0;v<=t;v++){const F=v/t,w=s+F*r;d.x=-E*Math.cos(w),d.y=T,d.z=E*Math.sin(w),_.push(d.x,d.y,d.z),h.copy(d).normalize(),M.push(h.x,h.y,h.z),p.push(F+m,1-A),y.push(o++)}u.push(y)}for(let g=0;g<i;g++)for(let y=0;y<t;y++){const A=u[g][y+1],b=u[g][y],T=u[g+1][y],E=u[g+1][y+1];(g!==0||a>0)&&f.push(A,b,E),(g!==i-1||l<Math.PI)&&f.push(b,T,E)}this.setIndex(f),this.setAttribute("position",new _t(_,3)),this.setAttribute("normal",new _t(M,3)),this.setAttribute("uv",new _t(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ra(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function us(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(_c(s))s.isRenderTargetTexture?(Ue("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(_c(s[0])){const r=[];for(let a=0,c=s.length;a<c;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Xt(n){const e={};for(let t=0;t<n.length;t++){const i=us(n[t]);for(const s in i)e[s]=i[s]}return e}function _c(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Nf(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Wu(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const Xu={clone:us,merge:Xt};var Of=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class yi extends Ys{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Of,this.fragmentShader=Bf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=us(e.uniforms),this.uniformsGroups=Nf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Be().setHex(s.value);break;case"v2":this.uniforms[i].value=new He().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new dt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ie().fromArray(s.value);break;case"m4":this.uniforms[i].value=new st().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class kf extends yi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class qu extends Ys{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Be(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Go,this.normalScale=new He(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class zf extends Ys{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=qd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Gf extends Ys{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Yu extends nn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Be(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Hf extends Yu{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Be(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Wa=new st,vc=new z,Mc=new z;class Vf{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new He(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new st,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zs,this._frameExtents=new He(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;vc.setFromMatrixPosition(e.matrixWorld),t.position.copy(vc),Mc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Mc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Wa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Wa,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,c=s?s.w/r.y:1,l=s?s.x/r.x:0,o=s?s.y/r.y:0;e.coordinateSystem===ks||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*c,0,.5*c+o,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*c,0,.5*c+o,0,0,.5,.5,0,0,0,1),t.multiply(Wa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Er=new z,br=new zi,wn=new z;class Zu extends nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new st,this.projectionMatrix=new st,this.projectionMatrixInverse=new st,this.coordinateSystem=bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Er,br,wn),wn.x===1&&wn.y===1&&wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Er,br,wn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){const s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(Er,br,wn),wn.x===1&&wn.y===1&&wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Er,br,wn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const li=new z,xc=new He,Sc=new He;class En extends Zu{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ho*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(xa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ho*2*Math.atan(Math.tan(xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){li.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(li.x,li.y).multiplyScalar(-e/li.z),li.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(li.x,li.y).multiplyScalar(-e/li.z)}getViewSize(e,t){return this.getViewBounds(e,xc,Sc),t.subVectors(Sc,xc)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(xa*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,o=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/o,s*=a.width/l,i*=a.height/o}const c=this.filmOffset;c!==0&&(r+=e*c/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Ku extends Zu{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,c=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const o=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=o*this.view.offsetX,a=r+o*this.view.width,c-=u*this.view.offsetY,l=c-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,c,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Wf extends Vf{constructor(){super(new Ku(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class yc extends Yu{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.target=new nn,this.shadow=new Wf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const ji=-90,es=1;class hl extends nn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new En(ji,es,e,t);s.layers=this.layers,this.add(s);const r=new En(ji,es,e,t);r.layers=this.layers,this.add(r);const a=new En(ji,es,e,t);a.layers=this.layers,this.add(a);const c=new En(ji,es,e,t);c.layers=this.layers,this.add(c);const l=new En(ji,es,e,t);l.layers=this.layers,this.add(l);const o=new En(ji,es,e,t);o.layers=this.layers,this.add(o)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,c,l]=t;for(const o of t)this.remove(o);if(e===bn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),c.up.set(0,1,0),c.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ks)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),c.up.set(0,-1,0),c.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const o of t)this.add(o),o.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,c,l,o,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const M=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(i,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),i.texture.mipmapsAutoUpdate=M,e.setRenderTarget(i,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,f),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}}class Xf extends En{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Ec(n,e,t,i){const s=qf(i);switch(t){case Cu:return n*e;case tl:return n*e/s.components*s.byteLength;case nl:return n*e/s.components*s.byteLength;case Bi:return n*e*2/s.components*s.byteLength;case il:return n*e*2/s.components*s.byteLength;case Fu:return n*e*3/s.components*s.byteLength;case Dn:return n*e*4/s.components*s.byteLength;case sl:return n*e*4/s.components*s.byteLength;case Ur:case Nr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Or:case Br:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ho:case po:return Math.max(n,16)*Math.max(e,8)/4;case uo:case fo:return Math.max(n,8)*Math.max(e,8)/2;case mo:case go:case vo:case Mo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case _o:case qr:case xo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case So:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yo:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Eo:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case bo:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ao:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case To:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ro:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case wo:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Co:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Fo:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Lo:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Po:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Do:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Io:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Uo:case No:case Oo:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Bo:case ko:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Yr:case zo:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qf(n){switch(n){case en:case Au:return{byteLength:1,components:1};case Bs:case Tu:case Nn:return{byteLength:2,components:1};case jo:case el:return{byteLength:2,components:4};case Un:case Jo:case cn:return{byteLength:4,components:1};case Ru:case wu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Qo}}));typeof window<"u"&&(window.__THREE__?Ue("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Qo);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function $u(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Yf(n){const e=new WeakMap;function t(l,o){const u=l.array,d=l.usage,h=u.byteLength,f=n.createBuffer();n.bindBuffer(o,f),n.bufferData(o,u,d),l.onUploadCallback();let _;if(u instanceof Float32Array)_=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)_=n.HALF_FLOAT;else if(u instanceof Uint16Array)_=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)_=n.SHORT;else if(u instanceof Uint32Array)_=n.UNSIGNED_INT;else if(u instanceof Int32Array)_=n.INT;else if(u instanceof Int8Array)_=n.BYTE;else if(u instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:_,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:h}}function i(l,o,u){const d=o.array,h=o.updateRanges;if(n.bindBuffer(u,l),h.length===0)n.bufferSubData(u,0,d);else{h.sort(s);let f=0;for(let _=1;_<h.length;_++){const M=h[f],p=h[_];p.start<=M.start+M.count+1?M.count=Math.max(M.count,p.start+p.count-M.start):(++f,h[f]=p)}h.length=f+1;for(let _=0,M=h.length;_<M;_++){const p=h[_];n.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d,p.start,p.count)}o.clearUpdateRanges()}o.onUploadCallback()}function s(l,o){return l.start-o.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const o=e.get(l);o&&(n.deleteBuffer(o.buffer),e.delete(l))}function c(l,o){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const u=e.get(l);if(u===void 0)e.set(l,t(l,o));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,l,o),u.version=l.version}}return{get:r,remove:a,update:c}}var Zf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Kf=`#ifdef USE_ALPHAHASH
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
#endif`,$f=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ep=`#ifdef USE_AOMAP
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
#endif`,tp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,np=`#ifdef USE_BATCHING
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
#endif`,ip=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ap=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,op=`#ifdef USE_IRIDESCENCE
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
#endif`,lp=`#ifdef USE_BUMPMAP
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
#endif`,cp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,up=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,pp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,gp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,_p=`#define PI 3.141592653589793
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
} // validated`,vp=`vec3 transformedNormal = objectNormal;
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
#endif`,Mp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,xp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,yp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ep="gl_FragColor = linearToOutputTexel( gl_FragColor );",bp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ap=`#ifdef USE_ENVMAP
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
#endif`,Tp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Rp=`#ifdef USE_ENVMAP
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
#endif`,wp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cp=`#ifdef USE_ENVMAP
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
#endif`,Fp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Dp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ip=`#ifdef USE_GRADIENTMAP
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
}`,Up=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Np=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Op=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,kp=`#ifdef USE_ANISOTROPY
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
#endif`,zp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Hp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wp=`PhysicalMaterial material;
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
#endif`,Xp=`uniform sampler2D dfgLUT;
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
}`,qp=`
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
#endif`,Yp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Zp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,$p=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,em=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,nm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,im=`#if defined( USE_POINTS_UV )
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
#endif`,sm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,am=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,om=`#if defined( USE_MORPHCOLORS )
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
#endif`,lm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cm=`#ifdef USE_MORPHTARGETS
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
#endif`,um=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,dm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,fm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,gm=`#ifdef USE_NORMALMAP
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
#endif`,_m=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Mm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Sm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ym=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Em=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Am=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Lm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Pm=`float getShadowMask() {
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
}`,Dm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Im=`#ifdef USE_SKINNING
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
#endif`,Um=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nm=`#ifdef USE_SKINNING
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
#endif`,Om=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Bm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,km=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gm=`#ifdef USE_TRANSMISSION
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
#endif`,Hm=`#ifdef USE_TRANSMISSION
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
#endif`,Vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ym=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zm=`uniform sampler2D t2D;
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
}`,Km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$m=`uniform float backgroundBlurriness;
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
}`,Qm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jm=`#include <common>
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
}`,e0=`#if DEPTH_PACKING == 3200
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
}`,t0=`#define DISTANCE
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
}`,n0=`#define DISTANCE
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
}`,i0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,s0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r0=`uniform float scale;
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
}`,a0=`uniform vec3 diffuse;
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
}`,o0=`#include <common>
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
}`,l0=`uniform vec3 diffuse;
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
}`,c0=`#define LAMBERT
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
}`,u0=`#define LAMBERT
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
}`,h0=`#define MATCAP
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
}`,d0=`#define MATCAP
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
}`,f0=`#define NORMAL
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
}`,p0=`#define NORMAL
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
}`,m0=`#define PHONG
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
}`,g0=`#define PHONG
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
}`,_0=`#define STANDARD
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
}`,v0=`#define STANDARD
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
}`,M0=`#define TOON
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
}`,x0=`#define TOON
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
}`,S0=`uniform float size;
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
}`,y0=`uniform vec3 diffuse;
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
}`,E0=`#include <common>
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
}`,b0=`uniform vec3 color;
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
}`,A0=`uniform float rotation;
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
}`,T0=`uniform vec3 diffuse;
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
}`,ze={alphahash_fragment:Zf,alphahash_pars_fragment:Kf,alphamap_fragment:$f,alphamap_pars_fragment:Qf,alphatest_fragment:Jf,alphatest_pars_fragment:jf,aomap_fragment:ep,aomap_pars_fragment:tp,batching_pars_vertex:np,batching_vertex:ip,begin_vertex:sp,beginnormal_vertex:rp,bsdfs:ap,iridescence_fragment:op,bumpmap_pars_fragment:lp,clipping_planes_fragment:cp,clipping_planes_pars_fragment:up,clipping_planes_pars_vertex:hp,clipping_planes_vertex:dp,color_fragment:fp,color_pars_fragment:pp,color_pars_vertex:mp,color_vertex:gp,common:_p,defaultnormal_vertex:vp,displacementmap_pars_vertex:Mp,displacementmap_vertex:xp,emissivemap_fragment:Sp,emissivemap_pars_fragment:yp,colorspace_fragment:Ep,colorspace_pars_fragment:bp,envmap_fragment:Ap,envmap_common_pars_fragment:Tp,envmap_pars_fragment:Rp,envmap_pars_vertex:wp,envmap_physical_pars_fragment:kp,envmap_vertex:Cp,fog_vertex:Fp,fog_pars_vertex:Lp,fog_fragment:Pp,fog_pars_fragment:Dp,gradientmap_pars_fragment:Ip,lightmap_pars_fragment:Up,lights_lambert_fragment:Np,lights_lambert_pars_fragment:Op,lights_pars_begin:Bp,lights_toon_fragment:zp,lights_toon_pars_fragment:Gp,lights_phong_fragment:Hp,lights_phong_pars_fragment:Vp,lights_physical_fragment:Wp,lights_physical_pars_fragment:Xp,lights_fragment_begin:qp,lights_fragment_maps:Yp,lights_fragment_end:Zp,lightprobes_pars_fragment:Kp,logdepthbuf_fragment:$p,logdepthbuf_pars_fragment:Qp,logdepthbuf_pars_vertex:Jp,logdepthbuf_vertex:jp,map_fragment:em,map_pars_fragment:tm,map_particle_fragment:nm,map_particle_pars_fragment:im,metalnessmap_fragment:sm,metalnessmap_pars_fragment:rm,morphinstance_vertex:am,morphcolor_vertex:om,morphnormal_vertex:lm,morphtarget_pars_vertex:cm,morphtarget_vertex:um,normal_fragment_begin:hm,normal_fragment_maps:dm,normal_pars_fragment:fm,normal_pars_vertex:pm,normal_vertex:mm,normalmap_pars_fragment:gm,clearcoat_normal_fragment_begin:_m,clearcoat_normal_fragment_maps:vm,clearcoat_pars_fragment:Mm,iridescence_pars_fragment:xm,opaque_fragment:Sm,packing:ym,premultiplied_alpha_fragment:Em,project_vertex:bm,dithering_fragment:Am,dithering_pars_fragment:Tm,roughnessmap_fragment:Rm,roughnessmap_pars_fragment:wm,shadowmap_pars_fragment:Cm,shadowmap_pars_vertex:Fm,shadowmap_vertex:Lm,shadowmask_pars_fragment:Pm,skinbase_vertex:Dm,skinning_pars_vertex:Im,skinning_vertex:Um,skinnormal_vertex:Nm,specularmap_fragment:Om,specularmap_pars_fragment:Bm,tonemapping_fragment:km,tonemapping_pars_fragment:zm,transmission_fragment:Gm,transmission_pars_fragment:Hm,uv_pars_fragment:Vm,uv_pars_vertex:Wm,uv_vertex:Xm,worldpos_vertex:qm,background_vert:Ym,background_frag:Zm,backgroundCube_vert:Km,backgroundCube_frag:$m,cube_vert:Qm,cube_frag:Jm,depth_vert:jm,depth_frag:e0,distance_vert:t0,distance_frag:n0,equirect_vert:i0,equirect_frag:s0,linedashed_vert:r0,linedashed_frag:a0,meshbasic_vert:o0,meshbasic_frag:l0,meshlambert_vert:c0,meshlambert_frag:u0,meshmatcap_vert:h0,meshmatcap_frag:d0,meshnormal_vert:f0,meshnormal_frag:p0,meshphong_vert:m0,meshphong_frag:g0,meshphysical_vert:_0,meshphysical_frag:v0,meshtoon_vert:M0,meshtoon_frag:x0,points_vert:S0,points_frag:y0,shadow_vert:E0,shadow_frag:b0,sprite_vert:A0,sprite_frag:T0};class dl extends In{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Gu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Zs(5,5,5),r=new yi({name:"CubemapFromEquirect",uniforms:us(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Kt,blending:is});r.uniforms.tEquirect.value=t;const a=new Yt(s,r),c=t.minFilter;return t.minFilter===os&&(t.minFilter=Zt),new hl(1,10,this).update(e,a),t.minFilter=c,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class Qu{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new hl(1,10,null),this._boxMesh=new Yt(new Zs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===Si||e.mapping===Oi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ac(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bc(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ac(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bc(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Qr(n,e,t){return new dl(n,{minFilter:os,generateMipmaps:e,type:Nn,colorSpace:Zr,depthBuffer:t})}function hs(n,e,t){return new yi({name:n,uniforms:e,vertexShader:ze.cube_vert,fragmentShader:t,side:Kt,blending:is,depthTest:!1,depthWrite:!1})}function bc(n){return hs(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ac(n){return hs(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const R0=256,Tc=256,w0=512;class C0{constructor(e){this._cubeMapGenerator=new Qu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Vo(6/r),16),R0),c=Math.min(2*a,Tc),l=2/c,o=2/a,u=Math.max(Math.sqrt(Math.max(r*r-o*o/3-l*l/6,0)),.25*o);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Qr(a,!1,!1),i.texture.minFilter=Zt);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=F0());const h=this._blurMaterial.uniforms;return h.envMap.value=d.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(d.width/c),h.sourceSize.value=c,h.radius.value=a>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===Si||e.mapping===Oi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Vo(s),Tc),w0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Qr(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function F0(){return hs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const fe={common:{diffuse:{value:new Be(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ie}},envmap:{envMap:{value:null},envMapRotation:{value:new Ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ie},normalScale:{value:new He(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Be(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Be(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0},uvTransform:{value:new Ie}},sprite:{diffuse:{value:new Be(16777215)},opacity:{value:1},center:{value:new He(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}}},Ln={basic:{uniforms:Xt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Xt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Be(0)},envMapIntensity:{value:1}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Xt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Be(0)},specular:{value:new Be(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Xt([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new Be(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Xt([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new Be(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Xt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Xt([fe.points,fe.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Xt([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Xt([fe.common,fe.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Xt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Xt([fe.sprite,fe.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ie}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distance:{uniforms:Xt([fe.common,fe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distance_vert,fragmentShader:ze.distance_frag},shadow:{uniforms:Xt([fe.lights,fe.fog,{color:{value:new Be(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Ln.physical={uniforms:Xt([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ie},clearcoatNormalScale:{value:new He(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ie},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ie},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ie},sheen:{value:0},sheenColor:{value:new Be(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ie},transmissionSamplerSize:{value:new He},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ie},attenuationDistance:{value:0},attenuationColor:{value:new Be(0)},specularColor:{value:new Be(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ie},anisotropyVector:{value:new He},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ie}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};const Ar={r:0,b:0,g:0},L0=new st,Ju=new Ie;Ju.set(-1,0,0,0,1,0,0,0,1);function P0(n,e,t,i,s,r){const a=new Be(0);let c=s===!0?0:1,l,o,u=null,d=0,h=null,f=new WeakMap,_=null;function M(T){let E=T.isScene===!0?T.background:null;if(E&&E.isTexture){const m=E.mapping;(m===Si||m===Oi||m===Dr||m===Ir)&&T.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=p(T):E=e.get(E)}return E}function p(T){const E=T.background;let m=f.get(T);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},f.set(T,m));const v=T.backgroundBlurriness;if(m.texture!==E||m.version!==E.pmremVersion||m.blurriness!==v){const F=E.image;if(!(F&&(E.isCubeTexture===!0?F.length===6&&F.includes(void 0)===!1:F.height>0)))return null;_===null&&(_=new C0(n)),m.renderTarget=_.fromTexture(E,v,m.renderTarget),m.texture!==E&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),E.addEventListener("dispose",m.onTextureDispose),m.texture=E),m.version=E.pmremVersion,m.blurriness=v}return m.renderTarget.texture}function g(T){let E=!1;const m=M(T);m===null?A(a,c):m&&m.isColor&&(A(m,1),E=!0);const v=n.xr.getEnvironmentBlendMode();v==="additive"?t.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(T,E){const m=M(E);m&&m.isCubeTexture?(o===void 0&&(o=new Yt(new Zs(1,1,1),new yi({name:"BackgroundCubeMaterial",uniforms:us(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Kt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),o.geometry.deleteAttribute("uv"),o.onBeforeRender=function(v,F,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(o.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(o)),o.material.uniforms.envMap.value=m,o.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,o.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,o.material.uniforms.backgroundRotation.value.setFromMatrix4(L0.makeRotationFromEuler(E.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&o.material.uniforms.backgroundRotation.value.premultiply(Ju),o.material.toneMapped=Ze.getTransfer(m.colorSpace)!==tt,(u!==m||d!==m.version||h!==n.toneMapping)&&(o.material.needsUpdate=!0,u=m,d=m.version,h=n.toneMapping),o.layers.enableAll(),T.unshift(o,o.geometry,o.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new Yt(new sa(2,2),new yi({name:"BackgroundMaterial",uniforms:us(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Ze.getTransfer(m.colorSpace)!==tt,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(u!==m||d!==m.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=m,d=m.version,h=n.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function A(T,E){T.getRGB(Ar,Wu(n)),t.buffers.color.setClear(Ar.r,Ar.g,Ar.b,E,r)}function b(){o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return a},setClearColor:function(T,E=1){a.set(T),c=E,A(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(T){c=T,A(a,c)},render:g,addToRenderList:y,dispose:b}}function D0(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null);let r=s,a=!1;function c(L,N,P,O,G){let Q=!1;const I=d(L,O,P,N);r!==I&&(r=I,o(r.object)),Q=f(L,O,P,G),Q&&_(L,O,P,G),G!==null&&e.update(G,n.ELEMENT_ARRAY_BUFFER),(Q||a)&&(a=!1,b(L,N,P,O),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function l(){return n.createVertexArray()}function o(L){return n.bindVertexArray(L)}function u(L){return n.deleteVertexArray(L)}function d(L,N,P,O){const G=O.wireframe===!0;let Q=i[N.id];Q===void 0&&(Q={},i[N.id]=Q);const I=L.isInstancedMesh===!0?L.id:0;let Y=Q[I];Y===void 0&&(Y={},Q[I]=Y);let W=Y[P.id];W===void 0&&(W={},Y[P.id]=W);let j=W[G];return j===void 0&&(j=h(l()),W[G]=j),j}function h(L){const N=[],P=[],O=[];for(let G=0;G<t;G++)N[G]=0,P[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:P,attributeDivisors:O,object:L,attributes:{},index:null}}function f(L,N,P,O){const G=r.attributes,Q=N.attributes;let I=0;const Y=P.getAttributes();for(const W in Y)if(Y[W].location>=0){const _e=G[W];let ve=Q[W];if(ve===void 0&&(W==="instanceMatrix"&&L.instanceMatrix&&(ve=L.instanceMatrix),W==="instanceColor"&&L.instanceColor&&(ve=L.instanceColor)),_e===void 0||_e.attribute!==ve||ve&&_e.data!==ve.data)return!0;I++}return r.attributesNum!==I||r.index!==O}function _(L,N,P,O){const G={},Q=N.attributes;let I=0;const Y=P.getAttributes();for(const W in Y)if(Y[W].location>=0){let _e=Q[W];_e===void 0&&(W==="instanceMatrix"&&L.instanceMatrix&&(_e=L.instanceMatrix),W==="instanceColor"&&L.instanceColor&&(_e=L.instanceColor));const ve={};ve.attribute=_e,_e&&_e.data&&(ve.data=_e.data),G[W]=ve,I++}r.attributes=G,r.attributesNum=I,r.index=O}function M(){const L=r.newAttributes;for(let N=0,P=L.length;N<P;N++)L[N]=0}function p(L){g(L,0)}function g(L,N){const P=r.newAttributes,O=r.enabledAttributes,G=r.attributeDivisors;P[L]=1,O[L]===0&&(n.enableVertexAttribArray(L),O[L]=1),G[L]!==N&&(n.vertexAttribDivisor(L,N),G[L]=N)}function y(){const L=r.newAttributes,N=r.enabledAttributes;for(let P=0,O=N.length;P<O;P++)N[P]!==L[P]&&(n.disableVertexAttribArray(P),N[P]=0)}function A(L,N,P,O,G,Q,I){I===!0?n.vertexAttribIPointer(L,N,P,G,Q):n.vertexAttribPointer(L,N,P,O,G,Q)}function b(L,N,P,O){M();const G=O.attributes,Q=P.getAttributes(),I=N.defaultAttributeValues;for(const Y in Q){const W=Q[Y];if(W.location>=0){let j=G[Y];if(j===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(j=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(j=L.instanceColor)),j!==void 0){const _e=j.normalized,ve=j.itemSize,We=e.get(j);if(We===void 0)continue;const $=We.buffer,pe=We.type,xe=We.bytesPerElement,Re=pe===n.INT||pe===n.UNSIGNED_INT||j.gpuType===Jo;if(j.isInterleavedBufferAttribute){const me=j.data,Ne=me.isInterleavedBuffer===!0?me.stride:me.itemSize,bt=j.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let we=0;we<W.locationSize;we++)g(W.location+we,me.meshPerAttribute);L.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let we=0;we<W.locationSize;we++)p(W.location+we);n.bindBuffer(n.ARRAY_BUFFER,$);for(let we=0;we<W.locationSize;we++)A(W.location+we,ve/W.locationSize,pe,_e,Ne*xe,(bt+ve/W.locationSize*we)*xe,Re)}else{if(j.isInstancedBufferAttribute){for(let me=0;me<W.locationSize;me++)g(W.location+me,j.meshPerAttribute);L.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let me=0;me<W.locationSize;me++)p(W.location+me);n.bindBuffer(n.ARRAY_BUFFER,$);for(let me=0;me<W.locationSize;me++)A(W.location+me,ve/W.locationSize,pe,_e,ve*xe,ve/W.locationSize*me*xe,Re)}}else if(I!==void 0){const _e=I[Y];if(_e!==void 0)switch(_e.length){case 2:n.vertexAttrib2fv(W.location,_e);break;case 3:n.vertexAttrib3fv(W.location,_e);break;case 4:n.vertexAttrib4fv(W.location,_e);break;default:n.vertexAttrib1fv(W.location,_e)}}}}y()}function T(){F();for(const L in i){const N=i[L];for(const P in N){const O=N[P];for(const G in O){const Q=O[G];for(const I in Q)u(Q[I].object),delete Q[I];delete O[G]}}delete i[L]}}function E(L){if(i[L.id]===void 0)return;const N=i[L.id];for(const P in N){const O=N[P];for(const G in O){const Q=O[G];for(const I in Q)u(Q[I].object),delete Q[I];delete O[G]}}delete i[L.id]}function m(L){for(const N in i){const P=i[N];for(const O in P){const G=P[O];if(G[L.id]===void 0)continue;const Q=G[L.id];for(const I in Q)u(Q[I].object),delete Q[I];delete G[L.id]}}}function v(L){for(const N in i){const P=i[N],O=L.isInstancedMesh===!0?L.id:0,G=P[O];if(G!==void 0){for(const Q in G){const I=G[Q];for(const Y in I)u(I[Y].object),delete I[Y];delete G[Q]}delete P[O],Object.keys(P).length===0&&delete i[N]}}}function F(){w(),a=!0,r!==s&&(r=s,o(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:c,reset:F,resetDefaultState:w,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfObject:v,releaseStatesOfProgram:m,initAttributes:M,enableAttribute:p,disableUnusedAttributes:y}}function I0(n,e,t){let i;function s(l){i=l}function r(l,o){n.drawArrays(i,l,o),t.update(o,i,1)}function a(l,o,u){u!==0&&(n.drawArraysInstanced(i,l,o,u),t.update(o,i,u))}function c(l,o,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,o,0,u);let h=0;for(let f=0;f<u;f++)h+=o[f];t.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=c}function U0(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const m=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==Dn&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function c(m){const v=m===Nn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==en&&m!==cn&&!v&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let o=t.precision!==void 0?t.precision:"highp";const u=l(o);u!==o&&(Ue("WebGLRenderer:",o,"not supported, using",u,"instead."),o=u);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Ue("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Ue("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),A=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:c,precision:o,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:_,maxTextureSize:M,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:y,maxVaryings:A,maxFragmentUniforms:b,maxSamples:T,samples:E}}function N0(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new ci,c=new Ie,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){const f=d.length!==0||h||i!==0||s;return s=h,i=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,f){const _=d.clippingPlanes,M=d.clipIntersection,p=d.clipShadows,g=n.get(d);if(!s||_===null||_.length===0||r&&!p)r?u(null):o();else{const y=r?0:i,A=y*4;let b=g.clippingState||null;l.value=b,b=u(_,h,A,f);for(let T=0;T!==A;++T)b[T]=t[T];g.clippingState=b,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=y}};function o(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,f,_){const M=d!==null?d.length:0;let p=null;if(M!==0){if(p=l.value,_!==!0||p===null){const g=f+M*4,y=h.matrixWorldInverse;c.getNormalMatrix(y),(p===null||p.length<g)&&(p=new Float32Array(g));for(let A=0,b=f;A!==M;++A,b+=4)a.copy(d[A]).applyMatrix4(y,c),a.normal.toArray(p,b),p[b+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,p}}const Rc=256,O0=3,B0=20,ju=256,eh=16,k0=3,z0=new z,G0=new Be;class Jr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Qu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:c=z0}=r,l=this._renderer;this._setSize(a);const o=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const d=l.autoClear,h=l.autoClearColor,f=l.autoClearDepth,_=l.autoClearStencil,M=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(e.background=l.getClearColor(G0));const p=new hl(i,s,u);return p.position.copy(c),p.update(l,e),l.autoClear=d,l.autoClearColor=h,l.autoClearDepth=f,l.autoClearStencil=_,e.background=M,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(o,t)),this._applyPMREM(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Rc,Vo(e))}_fromTexture(e,t){e.mapping===Si||e.mapping===Oi?this._setSize(e.image.length===0?Rc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=Qr(e,!1,!1),i=Math.log2(e)-O0;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Qr(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=H0(),this._integrationMaterial=V0());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/eh);for(let a=0;a<=i;a++){const c=Jr.lodToRoughness(a,i);if(a>i-k0)r.roughness.value=c,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const l=c>0?Math.log2(t)+.5*Math.log2(6/(ju*Math.pow(c,4)))+.5:0;s.roughness.value=c,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=W0());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}}function H0(){return hs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ju}u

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
	`)}function V0(){return hs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:eh}},`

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
	`)}function W0(){return hs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${B0}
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
	`)}function X0(n){let e=new WeakMap,t=new WeakMap,i=null;function s(h,f=!1){return h==null?null:f?a(h):r(h)}function r(h){if(h&&h.isTexture){const f=h.mapping;if(f===Dr||f===Ir)if(e.has(h)){const _=e.get(h).texture;return c(_,h.mapping)}else{const _=h.image;if(_&&_.height>0){const M=new dl(_.height);return M.fromEquirectangularTexture(n,h),e.set(h,M),h.addEventListener("dispose",o),c(M.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){const f=h.mapping,_=f===Dr||f===Ir,M=f===Si||f===Oi;if(_||M){let p=t.get(h);const g=p!==void 0?p.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==g)return i===null&&(i=new Jr(n)),p=_?i.fromEquirectangular(h,p):i.fromCubemap(h,p),p.texture.pmremVersion=h.pmremVersion,t.set(h,p),p.texture;if(p!==void 0)return p.texture;{const y=h.image;return _&&y&&y.height>0||M&&y&&l(y)?(i===null&&(i=new Jr(n)),p=_?i.fromEquirectangular(h):i.fromCubemap(h),p.texture.pmremVersion=h.pmremVersion,t.set(h,p),h.addEventListener("dispose",u),p.texture):null}}}return h}function c(h,f){return f===Dr?h.mapping=Si:f===Ir&&(h.mapping=Oi),h}function l(h){let f=0;const _=6;for(let M=0;M<_;M++)h[M]!==void 0&&f++;return f===_}function o(h){const f=h.target;f.removeEventListener("dispose",o);const _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function u(h){const f=h.target;f.removeEventListener("dispose",u);const _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function q0(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&Zn("WebGLRenderer: "+i+" extension not supported."),s}}}function Y0(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function c(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(const p in _.attributes)e.remove(_.attributes[p]);_.removeEventListener("dispose",c),delete s[_.id],a.unregister(_);const M=r.get(_);M&&(e.remove(M),r.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function o(_,M){return s[M.id]!==void 0||(M.addEventListener("dispose",c),s[M.id]=new WeakRef(M),a.register(M,M.id,M),t.memory.geometries++),M}function u(_){const M=_.attributes;for(const p in M)e.update(M[p],n.ARRAY_BUFFER)}function d(_){const M=_.index,p=_.attributes.position;let g=0;if(p===void 0)return;const y=M!==null?M.count:p.count-1,A=p.count>=65535?ku:Bu,b=new A(Math.ceil(y/3)*6,1),T=b.array;if(M!==null){const m=M.array;g=M.version;for(let v=0,F=0;v<y;v+=3){const w=m[v+0],L=m[v+1],N=m[v+2];T[F++]=w,T[F++]=L,T[F++]=L,T[F++]=N,T[F++]=N,T[F++]=w}}else{g=p.version;for(let m=0,v=0;m<y;m+=3){const F=m+0,w=m+1,L=m+2;T[v++]=F,T[v++]=w,T[v++]=w,T[v++]=L,T[v++]=L,T[v++]=F}}b.version=g;const E=r.get(_);E&&e.remove(E),r.set(_,b)}function h(_){const M=r.get(_);if(M){const p=_.index;p!==null&&M.version<p.version&&d(_)}else d(_);return r.get(_)}function f(){for(const _ in s){const M=s[_].deref();M!==void 0&&l(M)}}return{get:o,update:u,getWireframeAttribute:h,dispose:f}}function Z0(n,e,t){let i;function s(d){i=d}let r,a;function c(d){r=d.type,a=d.bytesPerElement}function l(d,h){n.drawElements(i,h,r,d*a),t.update(h,i,1)}function o(d,h,f){f!==0&&(n.drawElementsInstanced(i,h,r,d*a,f),t.update(h,i,f))}function u(d,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,f);let M=0;for(let p=0;p<f;p++)M+=h[p];t.update(M,i,1)}this.setMode=s,this.setIndex=c,this.render=l,this.renderInstances=o,this.renderMultiDraw=u}function K0(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,c){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=c*(r/3);break;case n.LINES:t.lines+=c*(r/2);break;case n.LINE_STRIP:t.lines+=c*(r-1);break;case n.LINE_LOOP:t.lines+=c*r;break;case n.POINTS:t.points+=c*r;break;default:Qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function $0(n,e,t){const i=new WeakMap,s=new dt;function r(a,c,l){const o=a.morphTargetInfluences,u=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,d=u!==void 0?u.length:0;let h=i.get(c);if(h===void 0||h.count!==d){let w=function(){v.dispose(),i.delete(c),c.removeEventListener("dispose",w)};var f=w;h!==void 0&&h.texture.dispose();const _=c.morphAttributes.position!==void 0,M=c.morphAttributes.normal!==void 0,p=c.morphAttributes.color!==void 0,g=c.morphAttributes.position||[],y=c.morphAttributes.normal||[],A=c.morphAttributes.color||[];let b=0;_===!0&&(b=1),M===!0&&(b=2),p===!0&&(b=3);let T=c.attributes.position.count*b,E=1;T>e.maxTextureSize&&(E=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);const m=new Float32Array(T*E*4*d),v=new Uu(m,T,E,d);v.type=cn,v.needsUpdate=!0;const F=b*4;for(let L=0;L<d;L++){const N=g[L],P=y[L],O=A[L],G=T*E*4*L;for(let Q=0;Q<N.count;Q++){const I=Q*F;_===!0&&(s.fromBufferAttribute(N,Q),m[G+I+0]=s.x,m[G+I+1]=s.y,m[G+I+2]=s.z,m[G+I+3]=0),M===!0&&(s.fromBufferAttribute(P,Q),m[G+I+4]=s.x,m[G+I+5]=s.y,m[G+I+6]=s.z,m[G+I+7]=0),p===!0&&(s.fromBufferAttribute(O,Q),m[G+I+8]=s.x,m[G+I+9]=s.y,m[G+I+10]=s.z,m[G+I+11]=O.itemSize===4?s.w:1)}}h={count:d,texture:v,size:new He(T,E)},i.set(c,h),c.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let _=0;for(let p=0;p<o.length;p++)_+=o[p];const M=c.morphTargetsRelative?1:1-_;l.getUniforms().setValue(n,"morphTargetBaseInfluence",M),l.getUniforms().setValue(n,"morphTargetInfluences",o)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function Q0(n,e,t,i,s){let r=new WeakMap;function a(o){const u=s.render.frame,d=o.geometry,h=e.get(o,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),o.isInstancedMesh&&(o.hasEventListener("dispose",l)===!1&&o.addEventListener("dispose",l),r.get(o)!==u&&(t.update(o.instanceMatrix,n.ARRAY_BUFFER),o.instanceColor!==null&&t.update(o.instanceColor,n.ARRAY_BUFFER),r.set(o,u))),o.isSkinnedMesh){const f=o.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function c(){r=new WeakMap}function l(o){const u=o.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:c}}const J0={[_u]:"LINEAR_TONE_MAPPING",[vu]:"REINHARD_TONE_MAPPING",[Mu]:"CINEON_TONE_MAPPING",[xu]:"ACES_FILMIC_TONE_MAPPING",[yu]:"AGX_TONE_MAPPING",[Eu]:"NEUTRAL_TONE_MAPPING",[Su]:"CUSTOM_TONE_MAPPING"};function j0(n,e,t,i,s,r){const a=new In(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let c=null,l=null,o=null;const u=new mn;u.setAttribute("position",new _t([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new _t([0,2,0,0,2,0],2));const d=new kf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new Yt(u,d),f=new Ku(-1,1,1,-1,0,1);let _=null,M=null,p=!1,g,y=null,A=[],b=!1,T=performance.now();this.setSize=function(E,m){a.setSize(E,m),c!==null&&c.setSize(E,m),l!==null&&l.setSize(E,m);for(let v=0;v<A.length;v++){const F=A[v];F.setSize&&F.setSize(E,m)}},this.setEffects=function(E){A=E,b=A.length>0&&A[0].isRenderPass===!0;const m=a.width,v=a.height;A.length>0&&c===null&&(c=new In(m,v,{type:Nn,depthBuffer:!1,stencilBuffer:!1}),l=new In(m,v,{type:Nn,depthBuffer:!1,stencilBuffer:!1}));const F=s===!0&&A.some(w=>w.needsDepthTexture===!0);F!==(a.depthTexture!==null)&&(F===!0&&o===null&&(o=new cs(m,v),r===!0&&(o.format=Wn,o.type=ls)),a.dispose(),a.depthTexture=F?o:null,a.resolveDepthBuffer=F,a.storeMultisampledDepthBuffer=F);for(let w=0;w<A.length;w++){const L=A[w];L.setSize&&L.setSize(m,v),F&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(o)}},this.begin=function(E,m){if(p||E.toneMapping===$n&&A.length===0)return!1;if(y=m,m!==null){const v=m.width,F=m.height;(a.width!==v||a.height!==F)&&this.setSize(v,F)}return b===!1&&E.setRenderTarget(a),g=E.toneMapping,E.toneMapping=$n,!0},this.hasRenderPass=function(){return b},this.end=function(E){E.toneMapping=g,p=!0;const m=performance.now(),v=(m-T)/1e3;T=m;let F=a,w=c;for(let L=0;L<A.length;L++){const N=A[L];N.enabled!==!1&&(N.render(E,w,F,v),N.needsSwap!==!1&&(F=w,w=w===c?l:c))}if(_!==E.outputColorSpace||M!==E.toneMapping){_=E.outputColorSpace,M=E.toneMapping,d.defines={},Ze.getTransfer(_)===tt&&(d.defines.SRGB_TRANSFER="");const L=J0[M];L&&(d.defines[L]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=F.texture,E.setRenderTarget(y),E.render(h,f),y=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),u.dispose(),d.dispose()}}const th=new Vt,nh=new cs(1,1),ih=new Hu(1),sh=new Uu,rh=new pf,ah=new Gu,wc=[],Cc=[],Fc=new Float32Array(16),Lc=new Float32Array(9),Pc=new Float32Array(4);function ds(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=wc[s];if(r===void 0&&(r=new Float32Array(s),wc[s]=r),e!==0){i.toArray(r,0);for(let a=1,c=0;a!==e;++a)c+=t,n[a].toArray(r,c)}return r}function Ft(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Lt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function aa(n,e){let t=Cc[e];t===void 0&&(t=new Int32Array(e),Cc[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function eg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function tg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;n.uniform2fv(this.addr,e),Lt(t,e)}}function ng(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ft(t,e))return;n.uniform3fv(this.addr,e),Lt(t,e)}}function ig(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;n.uniform4fv(this.addr,e),Lt(t,e)}}function sg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ft(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Lt(t,e)}else{if(Ft(t,i))return;Pc.set(i),n.uniformMatrix2fv(this.addr,!1,Pc),Lt(t,i)}}function rg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ft(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Lt(t,e)}else{if(Ft(t,i))return;Lc.set(i),n.uniformMatrix3fv(this.addr,!1,Lc),Lt(t,i)}}function ag(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Ft(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Lt(t,e)}else{if(Ft(t,i))return;Fc.set(i),n.uniformMatrix4fv(this.addr,!1,Fc),Lt(t,i)}}function og(n,e){const t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function lg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;n.uniform2iv(this.addr,e),Lt(t,e)}}function cg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ft(t,e))return;n.uniform3iv(this.addr,e),Lt(t,e)}}function ug(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;n.uniform4iv(this.addr,e),Lt(t,e)}}function hg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function dg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ft(t,e))return;n.uniform2uiv(this.addr,e),Lt(t,e)}}function fg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ft(t,e))return;n.uniform3uiv(this.addr,e),Lt(t,e)}}function pg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ft(t,e))return;n.uniform4uiv(this.addr,e),Lt(t,e)}}function oa(n){return n.version===0&&(n.compareFunction=Du,n.needsUpdate=!0),n}function mg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=oa(nh):r=th,t.setTexture2D(e||r,s)}function gg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||rh,s)}function _g(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=oa(ih):r=ah,t.setTextureCube(e||r,s)}function vg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||sh,s)}function Mg(n){switch(n){case 5126:return eg;case 35664:return tg;case 35665:return ng;case 35666:return ig;case 35674:return sg;case 35675:return rg;case 35676:return ag;case 5124:case 35670:return og;case 35667:case 35671:return lg;case 35668:case 35672:return cg;case 35669:case 35673:return ug;case 5125:return hg;case 36294:return dg;case 36295:return fg;case 36296:return pg;case 35678:case 36198:case 36298:case 36306:case 35682:return mg;case 35679:case 36299:case 36307:return gg;case 35680:case 36300:case 36308:case 36293:return _g;case 36289:case 36303:case 36311:case 36292:return vg}}function xg(n,e){n.uniform1fv(this.addr,e)}function Sg(n,e){const t=ds(e,this.size,2);n.uniform2fv(this.addr,t)}function yg(n,e){const t=ds(e,this.size,3);n.uniform3fv(this.addr,t)}function Eg(n,e){const t=ds(e,this.size,4);n.uniform4fv(this.addr,t)}function bg(n,e){const t=ds(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Ag(n,e){const t=ds(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Tg(n,e){const t=ds(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Rg(n,e){n.uniform1iv(this.addr,e)}function wg(n,e){n.uniform2iv(this.addr,e)}function Cg(n,e){n.uniform3iv(this.addr,e)}function Fg(n,e){n.uniform4iv(this.addr,e)}function Lg(n,e){n.uniform1uiv(this.addr,e)}function Pg(n,e){n.uniform2uiv(this.addr,e)}function Dg(n,e){n.uniform3uiv(this.addr,e)}function Ig(n,e){n.uniform4uiv(this.addr,e)}function Ug(n,e,t){const i=this.cache,s=e.length,r=aa(t,s);Ft(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=oa(nh):a=th;for(let c=0;c!==s;++c)t.setTexture2D(e[c]||a,r[c])}function Ng(n,e,t){const i=this.cache,s=e.length,r=aa(t,s);Ft(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||rh,r[a])}function Og(n,e,t){const i=this.cache,s=e.length,r=aa(t,s);Ft(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=oa(ih):a=ah;for(let c=0;c!==s;++c)t.setTextureCube(e[c]||a,r[c])}function Bg(n,e,t){const i=this.cache,s=e.length,r=aa(t,s);Ft(i,r)||(n.uniform1iv(this.addr,r),Lt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||sh,r[a])}function kg(n){switch(n){case 5126:return xg;case 35664:return Sg;case 35665:return yg;case 35666:return Eg;case 35674:return bg;case 35675:return Ag;case 35676:return Tg;case 5124:case 35670:return Rg;case 35667:case 35671:return wg;case 35668:case 35672:return Cg;case 35669:case 35673:return Fg;case 5125:return Lg;case 36294:return Pg;case 36295:return Dg;case 36296:return Ig;case 35678:case 36198:case 36298:case 36306:case 35682:return Ug;case 35679:case 36299:case 36307:return Ng;case 35680:case 36300:case 36308:case 36293:return Og;case 36289:case 36303:case 36311:case 36292:return Bg}}class zg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Mg(t.type)}}class Gg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=kg(t.type)}}class Hg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const c=s[r];c.setValue(e,t[c.id],i)}}}const Xa=/(\w+)(\])?(\[|\.)?/g;function Dc(n,e){n.seq.push(e),n.map[e.id]=e}function Vg(n,e,t){const i=n.name,s=i.length;for(Xa.lastIndex=0;;){const r=Xa.exec(i),a=Xa.lastIndex;let c=r[1];const l=r[2]==="]",o=r[3];if(l&&(c=c|0),o===void 0||o==="["&&a+2===s){Dc(t,o===void 0?new zg(c,n,e):new Gg(c,n,e));break}else{let d=t.map[c];d===void 0&&(d=new Hg(c),Dc(t,d)),t=d}}}class kr{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const c=e.getActiveUniform(t,a),l=e.getUniformLocation(t,c.name);Vg(c,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const c=t[r],l=i[c.id];l.needsUpdate!==!1&&c.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function Ic(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const Wg=37297;let Xg=0;function qg(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const c=a+1;i.push(`${c===e?">":" "} ${c}: ${t[a]}`)}return i.join(`
`)}const Uc=new Ie;function Yg(n){Ze._getMatrix(Uc,Ze.workingColorSpace,n);const e=`mat3( ${Uc.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(n)){case Kr:return[e,"LinearTransferOETF"];case tt:return[e,"sRGBTransferOETF"];default:return Ue("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Nc(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const c=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+qg(n.getShaderSource(e),c)}else return r}function Zg(n,e){const t=Yg(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Kg={[_u]:"Linear",[vu]:"Reinhard",[Mu]:"Cineon",[xu]:"ACESFilmic",[yu]:"AgX",[Eu]:"Neutral",[Su]:"Custom"};function $g(n,e){const t=Kg[e];return t===void 0?(Ue("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Tr=new z;function Qg(){Ze.getLuminanceCoefficients(Tr);const n=Tr.x.toFixed(4),e=Tr.y.toFixed(4),t=Tr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rs).join(`
`)}function jg(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function e_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let c=1;r.type===n.FLOAT_MAT2&&(c=2),r.type===n.FLOAT_MAT3&&(c=3),r.type===n.FLOAT_MAT4&&(c=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:c}}return t}function Rs(n){return n!==""}function Oc(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Bc(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const t_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wo(n){return n.replace(t_,n_)}function n_(n,e){const t=ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Wo(t)}const i_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kc(n){return n.replace(i_,s_)}function s_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function zc(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const r_={[Pr]:"SHADOWMAP_TYPE_PCF",[As]:"SHADOWMAP_TYPE_VSM"};function a_(n){return r_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const o_={[Oi]:"ENVMAP_MODE_REFRACTION"};function l_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":o_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const c_={[gu]:"ENVMAP_BLENDING_MULTIPLY",[Vd]:"ENVMAP_BLENDING_MIX",[Wd]:"ENVMAP_BLENDING_ADD"};function u_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":c_[n.combine]||"ENVMAP_BLENDING_NONE"}function h_(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,c=t.fragmentShader;const l=a_(t),o=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=l_(t),d=u_(t),h=Jg(t),f=jg(r),_=s.createProgram();let M,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Rs).join(`
`),M.length>0&&(M+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Rs).join(`
`),p.length>0&&(p+=`
`)):(M=[zc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rs).join(`
`),p=[zc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+o:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==$n?"#define TONE_MAPPING":"",t.toneMapping!==$n?ze.tonemapping_pars_fragment:"",t.toneMapping!==$n?$g("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,Zg("linearToOutputTexel",t.outputColorSpace),Qg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rs).join(`
`)),a=Wo(a),a=Oc(a,t),a=Bc(a,t),c=Wo(c),c=Oc(c,t),c=Bc(c,t),a=kc(a),c=kc(c),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,M=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,p=["#define varying in",t.glslVersion===Yl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Yl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const y=g+M+a,A=g+p+c,b=Ic(s,s.VERTEX_SHADER,y),T=Ic(s,s.FRAGMENT_SHADER,A);s.attachShader(_,b),s.attachShader(_,T),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(w){if(n.debug.checkShaderErrors){const L=s.getProgramInfoLog(_)||"",N=s.getShaderInfoLog(b)||"",P=s.getShaderInfoLog(T)||"",O=L.trim(),G=N.trim(),Q=P.trim();let I=!0,Y=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(I=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,_,b,T);else{const W=Nc(s,b,"vertex"),j=Nc(s,T,"fragment");Qe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+O+`
`+W+`
`+j)}else O!==""?Ue("WebGLProgram: Program Info Log:",O):(G===""||Q==="")&&(Y=!1);Y&&(w.diagnostics={runnable:I,programLog:O,vertexShader:{log:G,prefix:M},fragmentShader:{log:Q,prefix:p}})}s.deleteShader(b),s.deleteShader(T),m=new kr(s,_),v=e_(s,_)}let m;this.getUniforms=function(){return m===void 0&&E(this),m};let v;this.getAttributes=function(){return v===void 0&&E(this),v};let F=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(_,Wg)),F},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xg++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=T,this}let d_=0;class f_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new p_(e),t.set(e,i)),i}}class p_{constructor(e){this.id=d_++,this.code=e,this.usedTimes=0}}function m_(n){return n===Bi||n===qr||n===Yr}function g_(n,e,t,i,s,r){const a=new Nu,c=new f_,l=new Set,o=[],u=new Map,d=i.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){return l.add(m),m===0?"uv":`uv${m}`}function _(m,v,F,w,L,N){const P=w.fog,O=L.geometry,G=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?w.environment:null,Q=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,I=e.get(m.envMap||G,Q),Y=h[m.type];let W=i.precision;m.precision!==null&&(W=i.getMaxPrecision(m.precision),W!==m.precision&&Ue("WebGLProgram.getParameters:",m.precision,"not supported, using",W,"instead."));const j=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,_e=j!==void 0?j.length:0;let ve=0;O.morphAttributes.position!==void 0&&(ve=1),O.morphAttributes.normal!==void 0&&(ve=2),O.morphAttributes.color!==void 0&&(ve=3);let We,$,pe,xe;if(Y){const de=Ln[Y];We=de.vertexShader,$=de.fragmentShader}else{We=m.vertexShader,$=m.fragmentShader;const de=c.getVertexShaderStage(m),ke=c.getFragmentShaderStage(m);c.update(m,de,ke),pe=de.id,xe=ke.id}const Re=n.getRenderTarget(),me=n.state.buffers.depth.getReversed(),Ne=L.isInstancedMesh===!0,bt=L.isBatchedMesh===!0,we=!!m.map,et=!!m.matcap,ft=!!I,Xe=ft&&I.isPMREMTexture===!0,Ut=!!m.aoMap,vt=!!m.lightMap,sn=!!m.bumpMap&&m.wireframe===!1,pt=!!m.normalMap,gn=!!m.displacementMap,Nt=!!m.emissiveMap,$t=!!m.metalnessMap,rn=!!m.roughnessMap,an=m.anisotropy>0,U=m.clearcoat>0,on=m.diffuseRoughness>0,mt=m.dispersion>0,gt=m.retroreflectivity>0,ae=m.iridescence>0,Rt=m.sheen>0,Ce=m.transmission>0,De=an&&!!m.anisotropyMap,R=U&&!!m.clearcoatMap,x=U&&!!m.clearcoatNormalMap,B=U&&!!m.clearcoatRoughnessMap,ee=on&&!!m.diffuseRoughnessMap,J=ae&&!!m.iridescenceMap,se=ae&&!!m.iridescenceThicknessMap,oe=Rt&&!!m.sheenColorMap,Z=Rt&&!!m.sheenRoughnessMap,K=!!m.specularMap,re=!!m.specularColorMap,Me=!!m.specularIntensityMap,C=Ce&&!!m.transmissionMap,X=Ce&&!!m.thicknessMap,te=!!m.gradientMap,ie=!!m.alphaMap,ue=m.alphaTest>0,he=!!m.alphaHash,Fe=!!m.extensions;let ne=$n;m.toneMapped&&(Re===null||Re.isXRRenderTarget===!0)&&(ne=n.toneMapping);const Oe=Xe?I.isCompressedCubeTexture?I.image[0].mipmaps:I.mipmaps:null,be={shaderID:Y,shaderType:m.type,shaderName:m.name,vertexShader:We,fragmentShader:$,defines:m.defines,customVertexShaderID:pe,customFragmentShaderID:xe,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:W,batching:bt,batchingColor:bt&&L._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&L.instanceColor!==null,instancingMorph:Ne&&L.morphTexture!==null,outputColorSpace:Re===null?n.outputColorSpace:Re.isXRRenderTarget===!0?Re.texture.colorSpace:Ze.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:we,matcap:et,envMap:ft,envMapMode:ft&&I.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?Oe.length-1:null,envMapSize:Xe?Oe[0].width:null,aoMap:Ut,lightMap:vt,bumpMap:sn,normalMap:pt,displacementMap:gn,emissiveMap:Nt,normalMapObjectSpace:pt&&m.normalMapType===Yd,normalMapTangentSpace:pt&&m.normalMapType===Go,packedNormalMap:pt&&m.normalMapType===Go&&m_(m.normalMap.format),metalnessMap:$t,roughnessMap:rn,anisotropy:an,anisotropyMap:De,clearcoat:U,clearcoatMap:R,clearcoatNormalMap:x,clearcoatRoughnessMap:B,diffuseRoughness:on,diffuseRoughnessMap:ee,dispersion:mt,retroreflection:gt,iridescence:ae,iridescenceMap:J,iridescenceThicknessMap:se,sheen:Rt,sheenColorMap:oe,sheenRoughnessMap:Z,specularMap:K,specularColorMap:re,specularIntensityMap:Me,transmission:Ce,transmissionMap:C,thicknessMap:X,gradientMap:te,opaque:m.transparent===!1&&m.blending===Ls&&m.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:he,combine:m.combine,mapUv:we&&f(m.map.channel),aoMapUv:Ut&&f(m.aoMap.channel),lightMapUv:vt&&f(m.lightMap.channel),bumpMapUv:sn&&f(m.bumpMap.channel),normalMapUv:pt&&f(m.normalMap.channel),displacementMapUv:gn&&f(m.displacementMap.channel),emissiveMapUv:Nt&&f(m.emissiveMap.channel),metalnessMapUv:$t&&f(m.metalnessMap.channel),roughnessMapUv:rn&&f(m.roughnessMap.channel),anisotropyMapUv:De&&f(m.anisotropyMap.channel),clearcoatMapUv:R&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:J&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:se&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(m.sheenRoughnessMap.channel),specularMapUv:K&&f(m.specularMap.channel),specularColorMapUv:re&&f(m.specularColorMap.channel),specularIntensityMapUv:Me&&f(m.specularIntensityMap.channel),transmissionMapUv:C&&f(m.transmissionMap.channel),thicknessMapUv:X&&f(m.thicknessMap.channel),alphaMapUv:ie&&f(m.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(pt||an),vertexNormals:!!O.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!O.attributes.uv&&(we||ie),fog:!!P,useFog:m.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||O.attributes.normal===void 0&&pt===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:me,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:_e,morphTextureStride:ve,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(de=>de.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&F.length>0,shadowMapType:n.shadowMap.type,toneMapping:ne,decodeVideoTexture:we&&m.map.isVideoTexture===!0&&Ze.getTransfer(m.map.colorSpace)===tt,decodeVideoTextureEmissive:Nt&&m.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(m.emissiveMap.colorSpace)===tt,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Vn,flipSided:m.side===Kt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Fe&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&m.extensions.multiDraw===!0||bt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return be.vertexUv1s=l.has(1),be.vertexUv2s=l.has(2),be.vertexUv3s=l.has(3),l.clear(),be}function M(m){const v=[];if(m.shaderID?v.push(m.shaderID):(v.push(m.customVertexShaderID),v.push(m.customFragmentShaderID)),m.defines!==void 0)for(const F in m.defines)v.push(F),v.push(m.defines[F]);return m.isRawShaderMaterial===!1&&(p(v,m),g(v,m)),v.push(m.customProgramCacheKey),v.join()}function p(m,v){m.push(v.precision),m.push(v.outputColorSpace),m.push(v.envMapMode),m.push(v.envMapPMREM),m.push(v.envMapMaxLod),m.push(v.envMapSize),m.push(v.mapUv),m.push(v.alphaMapUv),m.push(v.lightMapUv),m.push(v.aoMapUv),m.push(v.bumpMapUv),m.push(v.normalMapUv),m.push(v.displacementMapUv),m.push(v.emissiveMapUv),m.push(v.metalnessMapUv),m.push(v.roughnessMapUv),m.push(v.anisotropyMapUv),m.push(v.clearcoatMapUv),m.push(v.clearcoatNormalMapUv),m.push(v.clearcoatRoughnessMapUv),m.push(v.diffuseRoughnessMapUv),m.push(v.iridescenceMapUv),m.push(v.iridescenceThicknessMapUv),m.push(v.sheenColorMapUv),m.push(v.sheenRoughnessMapUv),m.push(v.specularMapUv),m.push(v.specularColorMapUv),m.push(v.specularIntensityMapUv),m.push(v.transmissionMapUv),m.push(v.thicknessMapUv),m.push(v.combine),m.push(v.fogExp2),m.push(v.sizeAttenuation),m.push(v.morphTargetsCount),m.push(v.numSunLights),m.push(v.numDirLights),m.push(v.numPointLights),m.push(v.numSpotLights),m.push(v.numSpotLightMaps),m.push(v.numHemiLights),m.push(v.numRectAreaLights),m.push(v.numSunLightShadows),m.push(v.numDirLightShadows),m.push(v.numPointLightShadows),m.push(v.numSpotLightShadows),m.push(v.numSpotLightShadowsWithMaps),m.push(v.numLightProbeGrids),m.push(v.shadowMapType),m.push(v.toneMapping),m.push(v.numClippingPlanes),m.push(v.numClipIntersection),m.push(v.depthPacking)}function g(m,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function y(m){const v=h[m.type];let F;if(v){const w=Ln[v];F=Xu.clone(w.uniforms)}else F=m.uniforms;return F}function A(m,v){let F=u.get(v);return F!==void 0?++F.usedTimes:(F=new h_(n,v,m,s),o.push(F),u.set(v,F)),F}function b(m){if(--m.usedTimes===0){const v=o.indexOf(m);o[v]=o[o.length-1],o.pop(),u.delete(m.cacheKey),m.destroy()}}function T(m){c.remove(m)}function E(){c.dispose()}return{getParameters:_,getProgramCacheKey:M,getUniforms:y,acquireProgram:A,releaseProgram:b,releaseShaderCache:T,programs:o,dispose:E}}function __(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let c=n.get(a);return c===void 0&&(c={},n.set(a,c)),c}function i(a){n.delete(a)}function s(a,c,l){n.get(a)[c]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function v_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Gc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Hc(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function c(h,f,_,M,p,g){let y=n[e];return y===void 0?(y={id:h.id,object:h,geometry:f,material:_,materialVariant:a(h),groupOrder:M,renderOrder:h.renderOrder,z:p,group:g},n[e]=y):(y.id=h.id,y.object=h,y.geometry=f,y.material=_,y.materialVariant=a(h),y.groupOrder=M,y.renderOrder=h.renderOrder,y.z=p,y.group=g),e++,y}function l(h,f,_,M,p,g,y){y.reversedDepth===!0&&(p=-p);const A=c(h,f,_,M,p,g);_.transmission>0?i.push(A):_.transparent===!0?s.push(A):t.push(A)}function o(h,f,_,M,p,g){const y=c(h,f,_,M,p,g);_.transmission>0?i.unshift(y):_.transparent===!0?s.unshift(y):t.unshift(y)}function u(h,f){t.length>1&&t.sort(h||v_),i.length>1&&i.sort(f||Gc),s.length>1&&s.sort(f||Gc)}function d(){for(let h=e,f=n.length;h<f;h++){const _=n[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:o,finish:d,sort:u}}function M_(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new Hc,n.set(i,[a])):s>=r.length?(a=new Hc,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function x_(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new Be};break;case"SpotLight":t={position:new z,direction:new z,color:new Be,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Be,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Be,groundColor:new Be};break;case"RectAreaLight":t={color:new Be,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function S_(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let y_=0;function E_(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function b_(n){const e=new x_,t=S_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new st,a=new st;function c(o){let u=0,d=0,h=0,f=0,_=0,M=0,p=0,g=0,y=0,A=0,b=0,T=0,E=0,m=0,v=0,F=0;o.sort(E_);for(let L=0,N=o.length;L<N;L++){const P=o[L],O=P.color,G=P.intensity,Q=P.distance;let I=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Bi?I=P.shadow.map.texture:I=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=O.r*G,d+=O.g*G,h+=O.b*G;else if(P.isSunLight){const Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),i.sunShadow[_]=j,i.sunShadowMap[_]=I;const _e=W.getViewportCount();for(let ve=0;ve<_e;ve++)i.sunShadowMatrix[M+ve]=W.getMatrix(ve),i.sunShadowCascade[M+ve]=W._cascadeData[ve];M+=_e,_++}i.sun[f]=Y,f++}else if(P.isDirectionalLight){const Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,i.directionalShadow[p]=j,i.directionalShadowMap[p]=I,i.directionalShadowMatrix[p]=P.shadow.matrix,T++}i.directional[p]=Y,p++}else if(P.isSpotLight){const Y=e.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(O).multiplyScalar(G),Y.distance=Q,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,i.spot[y]=Y;const W=P.shadow;if(P.map&&(i.spotLightMap[v]=P.map,v++,W.updateMatrices(P),P.castShadow&&F++),i.spotLightMatrix[y]=W.matrix,P.castShadow){const j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,i.spotShadow[y]=j,i.spotShadowMap[y]=I,m++}y++}else if(P.isRectAreaLight){const Y=e.get(P);Y.color.copy(O).multiplyScalar(G),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),i.rectArea[A]=Y,A++}else if(P.isPointLight){const Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){const W=P.shadow,j=t.get(P);j.shadowIntensity=W.intensity,j.shadowBias=W.bias,j.shadowNormalBias=W.normalBias,j.shadowRadius=W.radius,j.shadowMapSize=W.mapSize,j.shadowCameraNear=W.camera.near,j.shadowCameraFar=W.camera.far,i.pointShadow[g]=j,i.pointShadowMap[g]=I,i.pointShadowMatrix[g]=P.shadow.matrix,E++}i.point[g]=Y,g++}else if(P.isHemisphereLight){const Y=e.get(P);Y.skyColor.copy(P.color).multiplyScalar(G),Y.groundColor.copy(P.groundColor).multiplyScalar(G),i.hemi[b]=Y,b++}}A>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=fe.LTC_FLOAT_1,i.rectAreaLTC2=fe.LTC_FLOAT_2):(i.rectAreaLTC1=fe.LTC_HALF_1,i.rectAreaLTC2=fe.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;const w=i.hash;(w.sunLength!==f||w.directionalLength!==p||w.pointLength!==g||w.spotLength!==y||w.rectAreaLength!==A||w.hemiLength!==b||w.numSunShadows!==_||w.numDirectionalShadows!==T||w.numPointShadows!==E||w.numSpotShadows!==m||w.numSpotMaps!==v)&&(i.sun.length=f,i.directional.length=p,i.spot.length=y,i.rectArea.length=A,i.point.length=g,i.hemi.length=b,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+v-F,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=F,w.sunLength=f,w.directionalLength=p,w.pointLength=g,w.spotLength=y,w.rectAreaLength=A,w.hemiLength=b,w.numSunShadows=_,w.numDirectionalShadows=T,w.numPointShadows=E,w.numSpotShadows=m,w.numSpotMaps=v,i.version=y_++)}function l(o,u){let d=0,h=0,f=0,_=0,M=0,p=0;const g=u.matrixWorldInverse;for(let y=0,A=o.length;y<A;y++){const b=o[y];if(b.isSunLight){const T=i.sun[d];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(g),d++}else if(b.isDirectionalLight){const T=i.directional[h];T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),h++}else if(b.isSpotLight){const T=i.spot[_];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),_++}else if(b.isRectAreaLight){const T=i.rectArea[M];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),T.halfWidth.set(b.width*.5,0,0),T.halfHeight.set(0,b.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),M++}else if(b.isPointLight){const T=i.point[f];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(g),f++}else if(b.isHemisphereLight){const T=i.hemi[p];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(g),p++}}}return{setup:c,setupView:l,state:i}}function Vc(n){const e=new b_(n),t=[],i=[],s=[];function r(d){u.camera=d,t.length=0,i.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function c(d){i.push(d)}function l(){e.setup(t),s.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function o(d){e.setupView(t,d)}const u={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:o,pushLight:a,pushShadow:c}}function A_(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let c;return a===void 0?(c=new Vc(n),e.set(s,[c])):r>=a.length?(c=new Vc(n),a.push(c)):c=a[r],c}function i(){e=new WeakMap}return{get:t,dispose:i}}const T_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,R_=`uniform sampler2D shadow_pass;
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
}`,w_=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],C_=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],Wc=new st,xs=new z,qa=new z;function F_(n,e,t){let i=new zs;const s=new He,r=new He,a=new dt,c=new zf,l=new Gf,o={},u=t.maxTextureSize,d={[Ni]:Kt,[Kt]:Ni,[Vn]:Vn},h=new yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new He},radius:{value:4}},vertexShader:T_,fragmentShader:R_}),f=h.clone();f.defines.HORIZONTAL_PASS=1;const _=new mn;_.setAttribute("position",new Mi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new Yt(_,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pr;let g=this.type;this.render=function(E,m,v){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;this.type===bd&&(Ue("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Pr);const F=n.getRenderTarget(),w=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),N=n.state;N.setBlending(is),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const P=g!==this.type;P&&m.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(G=>G.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,G=E.length;O<G;O++){const Q=E[O],I=Q.shadow;if(I===void 0){Ue("WebGLShadowMap:",Q,"has no shadow.");continue}if(I.autoUpdate===!1&&I.needsUpdate===!1)continue;s.copy(I.mapSize);const Y=I.getFrameExtents();s.multiply(Y),r.copy(I.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Y.x),s.x=r.x*Y.x,I.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Y.y),s.y=r.y*Y.y,I.mapSize.y=r.y));const W=n.state.buffers.depth.getReversed();if(I.camera._reversedDepth=W,I.map===null||P===!0){if(I.map!==null&&(I.map.depthTexture!==null&&(I.map.depthTexture.dispose(),I.map.depthTexture=null),I.map.dispose()),this.type===As){if(Q.isPointLight){Ue("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}I.map=new In(s.x,s.y,{format:Bi,type:Nn,minFilter:Zt,magFilter:Zt,generateMipmaps:!1}),I.map.texture.name=Q.name+".shadowMap",I.map.depthTexture=new cs(s.x,s.y,cn),I.map.depthTexture.name=Q.name+".shadowMapDepth",I.map.depthTexture.format=jn,I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=xt,I.map.depthTexture.magFilter=xt}else Q.isPointLight?(I.map=new dl(s.x),I.map.depthTexture=new Hu(s.x,Un)):(I.map=new In(s.x,s.y),I.map.depthTexture=new cs(s.x,s.y,Un)),I.map.depthTexture.name=Q.name+".shadowMap",I.map.depthTexture.format=jn,this.type===Pr?(I.map.depthTexture.compareFunction=W?Pu:Lu,I.map.depthTexture.minFilter=Zt,I.map.depthTexture.magFilter=Zt):(I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=xt,I.map.depthTexture.magFilter=xt);I.camera.updateProjectionMatrix()}I.map.isWebGLCubeRenderTarget!==!0&&(I.map.width!==s.x||I.map.height!==s.y)&&I.map.setSize(s.x,s.y);const j=I.map.isWebGLCubeRenderTarget?6:I.getViewportCount();Q.isPointLight!==!0&&I.updateMatrices(Q,v);const _e=(I.camera.layers.mask&4294967294)!==0?I.camera.layers:v.layers;for(let ve=0;ve<j;ve++){const We=I.getCamera(ve);if(Q.isPointLight){const $=I.camera,pe=I.matrix,xe=Q.distance||$.far;xe!==$.far&&($.far=xe,$.updateProjectionMatrix()),xs.setFromMatrixPosition(Q.matrixWorld),$.position.copy(xs),qa.copy($.position),qa.add(w_[ve]),$.up.copy(C_[ve]),$.lookAt(qa),$.updateMatrixWorld(),pe.makeTranslation(-xs.x,-xs.y,-xs.z),Wc.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),I._frustum.setFromProjectionMatrix(Wc,$.coordinateSystem,$.reversedDepth)}if(I.map.isWebGLCubeRenderTarget)n.setRenderTarget(I.map,ve),n.clear();else{ve===0&&(n.setRenderTarget(I.map),n.clear());const $=I.getViewport(ve);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),N.viewport(a)}i=I.getFrustum(ve),b(m,v,We,Q,_e,this.type)}I.isPointLightShadow!==!0&&this.type===As&&y(I,v),I.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(F,w,L)};function y(E,m){const v=e.update(M);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new In(s.x,s.y,{format:Bi,type:Nn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(m,null,v,h,M,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(m,null,v,f,M,null)}function A(E,m,v,F){let w=null;const L=v.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)w=L;else if(w=v.isPointLight===!0?l:c,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){const N=w.uuid,P=m.uuid;let O=o[N];O===void 0&&(O={},o[N]=O);let G=O[P];G===void 0&&(G=w.clone(),O[P]=G,m.addEventListener("dispose",T)),w=G}if(w.visible=m.visible,w.wireframe=m.wireframe,F===As?w.side=m.shadowSide!==null?m.shadowSide:m.side:w.side=m.shadowSide!==null?m.shadowSide:d[m.side],w.alphaMap=m.alphaMap,w.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,w.map=m.map,w.clipShadows=m.clipShadows,w.clippingPlanes=m.clippingPlanes,w.clipIntersection=m.clipIntersection,w.displacementMap=m.displacementMap,w.displacementScale=m.displacementScale,w.displacementBias=m.displacementBias,w.wireframeLinewidth=m.wireframeLinewidth,w.linewidth=m.linewidth,v.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const N=n.properties.get(w);N.light=v}return w}function b(E,m,v,F,w,L){if(E.visible===!1)return;if(E.layers.test(w)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&L===As)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,E.matrixWorld);const O=e.update(E),G=E.material;if(Array.isArray(G)){const Q=O.groups;for(let I=0,Y=Q.length;I<Y;I++){const W=Q[I],j=G[W.materialIndex];if(j&&j.visible){const _e=A(E,j,F,L);E.onBeforeShadow(n,E,m,v,O,_e,W),n.renderBufferDirect(v,null,O,_e,E,W),E.onAfterShadow(n,E,m,v,O,_e,W)}}}else if(G.visible){const Q=A(E,G,F,L);E.onBeforeShadow(n,E,m,v,O,Q,null),n.renderBufferDirect(v,null,O,Q,E,null),E.onAfterShadow(n,E,m,v,O,Q,null)}}const P=E.children;for(let O=0,G=P.length;O<G;O++)b(P[O],m,v,F,w,L)}function T(E){E.target.removeEventListener("dispose",T);for(const v in o){const F=o[v],w=E.target.uuid;w in F&&(F[w].dispose(),delete F[w])}}}function L_(n,e){function t(){let C=!1;const X=new dt;let te=null;const ie=new dt(0,0,0,0);return{setMask:function(ue){te!==ue&&!C&&(n.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){C=ue},setClear:function(ue,he,Fe,ne,Oe){Oe===!0&&(ue*=ne,he*=ne,Fe*=ne),X.set(ue,he,Fe,ne),ie.equals(X)===!1&&(n.clearColor(ue,he,Fe,ne),ie.copy(X))},reset:function(){C=!1,te=null,ie.set(-1,0,0,0)}}}function i(){let C=!1,X=!1,te=null,ie=null,ue=null;return{setReversed:function(he){if(X!==he){const Fe=e.get("EXT_clip_control");he?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),X=he;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return X},setTest:function(he){he?me(n.DEPTH_TEST):Ne(n.DEPTH_TEST)},setMask:function(he){te!==he&&!C&&(n.depthMask(he),te=he)},setFunc:function(he){if(X&&(he=rf[he]),ie!==he){switch(he){case to:n.depthFunc(n.NEVER);break;case no:n.depthFunc(n.ALWAYS);break;case io:n.depthFunc(n.LESS);break;case Os:n.depthFunc(n.LEQUAL);break;case so:n.depthFunc(n.EQUAL);break;case ro:n.depthFunc(n.GEQUAL);break;case ao:n.depthFunc(n.GREATER);break;case oo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ie=he}},setLocked:function(he){C=he},setClear:function(he){ue!==he&&(ue=he,X&&(he=1-he),n.clearDepth(he))},reset:function(){C=!1,te=null,ie=null,ue=null,X=!1}}}function s(){let C=!1,X=null,te=null,ie=null,ue=null,he=null,Fe=null,ne=null,Oe=null;return{setTest:function(be){C||(be?me(n.STENCIL_TEST):Ne(n.STENCIL_TEST))},setMask:function(be){X!==be&&!C&&(n.stencilMask(be),X=be)},setFunc:function(be,de,ke){(te!==be||ie!==de||ue!==ke)&&(n.stencilFunc(be,de,ke),te=be,ie=de,ue=ke)},setOp:function(be,de,ke){(he!==be||Fe!==de||ne!==ke)&&(n.stencilOp(be,de,ke),he=be,Fe=de,ne=ke)},setLocked:function(be){C=be},setClear:function(be){Oe!==be&&(n.clearStencil(be),Oe=be)},reset:function(){C=!1,X=null,te=null,ie=null,ue=null,he=null,Fe=null,ne=null,Oe=null}}}const r=new t,a=new i,c=new s;let l={};const o=new WeakMap;let u={},d={},h={},f=new WeakMap,_=[],M=null,p=!1,g=null,y=null,A=null,b=null,T=null,E=null,m=null,v=new Be(0,0,0),F=0,w=!1,L=null,N=null,P=null,O=null,G=null;const Q=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let I=!1,Y=0;const W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(W)[1]),I=Y>=1):W.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),I=Y>=2);let j=null,_e={};const ve=n.getParameter(n.SCISSOR_BOX),We=n.getParameter(n.VIEWPORT),$=new dt().fromArray(ve),pe=new dt().fromArray(We);function xe(C,X,te,ie){const ue=new Uint8Array(4),he=n.createTexture();n.bindTexture(C,he),n.texParameteri(C,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(C,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Fe=0;Fe<te;Fe++)C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY?n.texImage3D(X,0,n.RGBA,1,1,ie,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(X+Fe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return he}const Re={};Re[n.TEXTURE_2D]=xe(n.TEXTURE_2D,n.TEXTURE_2D,1),Re[n.TEXTURE_CUBE_MAP]=xe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Re[n.TEXTURE_2D_ARRAY]=xe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Re[n.TEXTURE_3D]=xe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),c.setClear(0),me(n.DEPTH_TEST),a.setFunc(Os),pt(!1),gn(Gl),me(n.CULL_FACE),vt(is);function me(C){u[C]!==!0&&(n.enable(C),u[C]=!0)}function Ne(C){u[C]!==!1&&(n.disable(C),u[C]=!1)}function bt(C,X){return C===n.FRAMEBUFFER?h[n.DRAW_FRAMEBUFFER]===X&&h[n.READ_FRAMEBUFFER]===X?!1:(n.bindFramebuffer(n.FRAMEBUFFER,X),h[n.DRAW_FRAMEBUFFER]=X,h[n.READ_FRAMEBUFFER]=X,!0):h[C]===X?!1:(n.bindFramebuffer(C,X),h[C]=X,!0)}function we(C){return C===n.FRAMEBUFFER&&(C=n.DRAW_FRAMEBUFFER),h[C]||null}function et(C,X){let te=_,ie=!1;if(C){te=f.get(X),te===void 0&&(te=[],f.set(X,te));const ue=C.textures;if(te.length!==ue.length||te[0]!==n.COLOR_ATTACHMENT0){for(let he=0,Fe=ue.length;he<Fe;he++)te[he]=n.COLOR_ATTACHMENT0+he;te.length=ue.length,ie=!0}}else te[0]!==n.BACK&&(te[0]=n.BACK,ie=!0);ie&&n.drawBuffers(te)}function ft(C){return M!==C?(n.useProgram(C),M=C,!0):!1}const Xe={[ts]:n.FUNC_ADD,[Td]:n.FUNC_SUBTRACT,[Rd]:n.FUNC_REVERSE_SUBTRACT};Xe[wd]=n.MIN,Xe[Cd]=n.MAX;const Ut={[Fd]:n.ZERO,[Ld]:n.ONE,[Pd]:n.SRC_COLOR,[pu]:n.SRC_ALPHA,[Bd]:n.SRC_ALPHA_SATURATE,[Nd]:n.DST_COLOR,[Id]:n.DST_ALPHA,[Dd]:n.ONE_MINUS_SRC_COLOR,[mu]:n.ONE_MINUS_SRC_ALPHA,[Od]:n.ONE_MINUS_DST_COLOR,[Ud]:n.ONE_MINUS_DST_ALPHA,[kd]:n.CONSTANT_COLOR,[zd]:n.ONE_MINUS_CONSTANT_COLOR,[Gd]:n.CONSTANT_ALPHA,[Hd]:n.ONE_MINUS_CONSTANT_ALPHA};function vt(C,X,te,ie,ue,he,Fe,ne,Oe,be){if(C===is){p===!0&&(Ne(n.BLEND),p=!1);return}if(p===!1&&(me(n.BLEND),p=!0),C!==Ad){if(C!==g||be!==w){if((y!==ts||T!==ts)&&(n.blendEquation(n.FUNC_ADD),y=ts,T=ts),be)switch(C){case Ls:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Hl:n.blendFunc(n.ONE,n.ONE);break;case Vl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Wl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Qe("WebGLState: Invalid blending: ",C);break}else switch(C){case Ls:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Hl:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Vl:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Wl:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",C);break}A=null,b=null,E=null,m=null,v.set(0,0,0),F=0,g=C,w=be}return}ue=ue||X,he=he||te,Fe=Fe||ie,(X!==y||ue!==T)&&(n.blendEquationSeparate(Xe[X],Xe[ue]),y=X,T=ue),(te!==A||ie!==b||he!==E||Fe!==m)&&(n.blendFuncSeparate(Ut[te],Ut[ie],Ut[he],Ut[Fe]),A=te,b=ie,E=he,m=Fe),(ne.equals(v)===!1||Oe!==F)&&(n.blendColor(ne.r,ne.g,ne.b,Oe),v.copy(ne),F=Oe),g=C,w=!1}function sn(C,X){C.side===Vn?Ne(n.CULL_FACE):me(n.CULL_FACE);let te=C.side===Kt;X&&(te=!te),pt(te),C.blending===Ls&&C.transparent===!1?vt(is):vt(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);const ie=C.stencilWrite;c.setTest(ie),ie&&(c.setMask(C.stencilWriteMask),c.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),c.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),$t(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?me(n.SAMPLE_ALPHA_TO_COVERAGE):Ne(n.SAMPLE_ALPHA_TO_COVERAGE)}function pt(C){L!==C&&(C?n.frontFace(n.CW):n.frontFace(n.CCW),L=C)}function gn(C){C!==yd?(me(n.CULL_FACE),C!==N&&(C===Gl?n.cullFace(n.BACK):C===Ed?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ne(n.CULL_FACE),N=C}function Nt(C){C!==P&&(I&&n.lineWidth(C),P=C)}function $t(C,X,te){C?(me(n.POLYGON_OFFSET_FILL),(O!==X||G!==te)&&(O=X,G=te,a.getReversed()&&(X=-X,te=-te),n.polygonOffset(X,te))):Ne(n.POLYGON_OFFSET_FILL)}function rn(C){C?me(n.SCISSOR_TEST):Ne(n.SCISSOR_TEST)}function an(C){C===void 0&&(C=n.TEXTURE0+Q-1),j!==C&&(n.activeTexture(C),j=C)}function U(C,X,te){te===void 0&&(j===null?te=n.TEXTURE0+Q-1:te=j);let ie=_e[te];ie===void 0&&(ie={type:void 0,texture:void 0},_e[te]=ie),(ie.type!==C||ie.texture!==X)&&(j!==te&&(n.activeTexture(te),j=te),n.bindTexture(C,X||Re[C]),ie.type=C,ie.texture=X)}function on(){const C=_e[j];C!==void 0&&C.type!==void 0&&(n.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function mt(){try{n.compressedTexImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function gt(){try{n.compressedTexImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function ae(){try{n.texSubImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function Rt(){try{n.texSubImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function Ce(){try{n.compressedTexSubImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function De(){try{n.compressedTexSubImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function R(){try{n.texStorage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function x(){try{n.texStorage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function B(){try{n.texImage2D(...arguments)}catch(C){Qe("WebGLState:",C)}}function ee(){try{n.texImage3D(...arguments)}catch(C){Qe("WebGLState:",C)}}function J(C){return d[C]!==void 0?d[C]:n.getParameter(C)}function se(C,X){d[C]!==X&&(n.pixelStorei(C,X),d[C]=X)}function oe(C){$.equals(C)===!1&&(n.scissor(C.x,C.y,C.z,C.w),$.copy(C))}function Z(C){pe.equals(C)===!1&&(n.viewport(C.x,C.y,C.z,C.w),pe.copy(C))}function K(C,X){let te=o.get(X);te===void 0&&(te=new WeakMap,o.set(X,te));let ie=te.get(C);ie===void 0&&(ie=n.getUniformBlockIndex(X,C.name),n.uniformBlockBinding(X,ie,ie),te.set(C,ie))}function re(C,X,te){const ue=o.get(X).get(C);l[ue]!==te&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,te),l[ue]=te)}function Me(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},j=null,_e={},h={},l={},f=new WeakMap,_=[],M=null,p=!1,g=null,y=null,A=null,b=null,T=null,E=null,m=null,v=new Be(0,0,0),F=0,w=!1,L=null,N=null,P=null,O=null,G=null,$.set(0,0,n.canvas.width,n.canvas.height),pe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),c.reset()}return{buffers:{color:r,depth:a,stencil:c},enable:me,disable:Ne,bindFramebuffer:bt,getBoundFramebuffer:we,drawBuffers:et,useProgram:ft,setBlending:vt,setMaterial:sn,setFlipSided:pt,setCullFace:gn,setLineWidth:Nt,setPolygonOffset:$t,setScissorTest:rn,activeTexture:an,bindTexture:U,unbindTexture:on,compressedTexImage2D:mt,compressedTexImage3D:gt,texImage2D:B,texImage3D:ee,pixelStorei:se,getParameter:J,updateUBOMapping:K,uniformBlockBinding:re,texStorage2D:R,texStorage3D:x,texSubImage2D:ae,texSubImage3D:Rt,compressedTexSubImage2D:Ce,compressedTexSubImage3D:De,scissor:oe,viewport:Z,reset:Me}}function P_(n,e,t,i,s,r,a){const c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),o=new He,u=new WeakMap,d=new Set;let h;const f=new WeakMap,_=new Set,M=new FinalizationRegistry(R=>_.delete(R));let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,x){return p?new OffscreenCanvas(R,x):$r("canvas")}function y(R,x,B){let ee=1;const J=De(R);if((J.width>B||J.height>B)&&(ee=B/Math.max(J.width,J.height)),ee<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const se=Math.floor(ee*J.width),oe=Math.floor(ee*J.height);h===void 0&&(h=g(se,oe));const Z=x?g(se,oe):h;return Z.width=se,Z.height=oe,Z.getContext("2d").drawImage(R,0,0,se,oe),Ue("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+se+"x"+oe+")."),Z}else return"data"in R&&Ue("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),R;return R}function A(R){return R.type===cn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function b(R){n.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(R,x,B,ee,J,se=!1){if(R!==null){if(n[R]!==void 0)return n[R];Ue("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let oe;ee&&(oe=e.get("EXT_texture_norm16"),oe||Ue("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=x;if(x===n.RED&&(B===n.FLOAT&&(Z=n.R32F),B===n.HALF_FLOAT&&(Z=n.R16F),B===n.UNSIGNED_BYTE&&(Z=n.R8),B===n.UNSIGNED_SHORT&&oe&&(Z=oe.R16_EXT),B===n.SHORT&&oe&&(Z=oe.R16_SNORM_EXT)),x===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(Z=n.R8UI),B===n.UNSIGNED_SHORT&&(Z=n.R16UI),B===n.UNSIGNED_INT&&(Z=n.R32UI),B===n.BYTE&&(Z=n.R8I),B===n.SHORT&&(Z=n.R16I),B===n.INT&&(Z=n.R32I)),x===n.RG&&(B===n.FLOAT&&(Z=n.RG32F),B===n.HALF_FLOAT&&(Z=n.RG16F),B===n.UNSIGNED_BYTE&&(Z=n.RG8),B===n.UNSIGNED_SHORT&&oe&&(Z=oe.RG16_EXT),B===n.SHORT&&oe&&(Z=oe.RG16_SNORM_EXT)),x===n.RG_INTEGER&&(B===n.UNSIGNED_BYTE&&(Z=n.RG8UI),B===n.UNSIGNED_SHORT&&(Z=n.RG16UI),B===n.UNSIGNED_INT&&(Z=n.RG32UI),B===n.BYTE&&(Z=n.RG8I),B===n.SHORT&&(Z=n.RG16I),B===n.INT&&(Z=n.RG32I)),x===n.RGB_INTEGER&&(B===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),B===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),B===n.UNSIGNED_INT&&(Z=n.RGB32UI),B===n.BYTE&&(Z=n.RGB8I),B===n.SHORT&&(Z=n.RGB16I),B===n.INT&&(Z=n.RGB32I)),x===n.RGBA_INTEGER&&(B===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),B===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),B===n.UNSIGNED_INT&&(Z=n.RGBA32UI),B===n.BYTE&&(Z=n.RGBA8I),B===n.SHORT&&(Z=n.RGBA16I),B===n.INT&&(Z=n.RGBA32I)),x===n.RGB&&(B===n.UNSIGNED_SHORT&&oe&&(Z=oe.RGB16_EXT),B===n.SHORT&&oe&&(Z=oe.RGB16_SNORM_EXT),B===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),B===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),x===n.RGBA){const K=se?Kr:Ze.getTransfer(J);B===n.FLOAT&&(Z=n.RGBA32F),B===n.HALF_FLOAT&&(Z=n.RGBA16F),B===n.UNSIGNED_BYTE&&(Z=K===tt?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT&&oe&&(Z=oe.RGBA16_EXT),B===n.SHORT&&oe&&(Z=oe.RGBA16_SNORM_EXT),B===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function m(R,x){let B;return R?x===null||x===Un||x===ls?B=n.DEPTH24_STENCIL8:x===cn?B=n.DEPTH32F_STENCIL8:x===Bs&&(B=n.DEPTH24_STENCIL8,Ue("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Un||x===ls?B=n.DEPTH_COMPONENT24:x===cn?B=n.DEPTH_COMPONENT32F:x===Bs&&(B=n.DEPTH_COMPONENT16),B}function v(R,x){return A(R)===!0||R.isFramebufferTexture&&R.minFilter!==xt&&R.minFilter!==Zt?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function F(R){const x=new WeakRef(R);i.get(R).__ref=x,_.add(x),M.register(R,x,x)}function w(R){const x=i.get(R).__ref;x!==void 0&&(_.delete(x),M.unregister(x))}function L(R){P(R.target)}function N(R){O(R.target)}function P(R){R.removeEventListener("dispose",L),w(R),Q(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&d.delete(R)}function O(R){R.removeEventListener("dispose",N),w(R),Y(R)}function G(){for(const R of _){const x=R.deref();x!==void 0&&(x.isRenderTarget===!0?O(x):P(x))}_.clear(),d.clear()}function Q(R){const x=i.get(R);if(x.__webglInit===void 0)return;const B=R.source,ee=f.get(B);if(ee){const J=ee[x.__cacheKey];J.usedTimes--,J.usedTimes===0&&I(R),Object.keys(ee).length===0&&f.delete(B)}i.remove(R)}function I(R){const x=i.get(R);n.deleteTexture(x.__webglTexture);const B=R.source,ee=f.get(B);delete ee[x.__cacheKey],a.memory.textures--}function Y(R){const x=i.get(R);x.__depthDisposeCallback&&x.__depthDisposeCallback();const B=R.depthTexture;if(B&&B.renderTarget===R&&P(B),R.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(x.__webglFramebuffer[J]))for(let se=0;se<x.__webglFramebuffer[J].length;se++)n.deleteFramebuffer(x.__webglFramebuffer[J][se]);else n.deleteFramebuffer(x.__webglFramebuffer[J]);x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer[J])}else{if(Array.isArray(x.__webglFramebuffer))for(let J=0;J<x.__webglFramebuffer.length;J++)n.deleteFramebuffer(x.__webglFramebuffer[J]);else n.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&n.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let J=0;J<x.__webglColorRenderbuffer.length;J++)x.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(x.__webglColorRenderbuffer[J]);x.__webglDepthRenderbuffer&&n.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const ee=R.textures;for(let J=0,se=ee.length;J<se;J++){const oe=i.get(ee[J]);oe.__webglTexture&&(n.deleteTexture(oe.__webglTexture),a.memory.textures--),i.remove(ee[J])}i.remove(R)}let W=0;function j(){W=0}function _e(){return W}function ve(R){W=R}function We(){const R=W;return R>=s.maxTextures&&Ue("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,R}function $(R){const x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.mipmapsAutoUpdate),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function pe(R,x){const B=i.get(R);if(R.isVideoTexture&&Rt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&B.__version!==R.version){const ee=R.image;if(ee===null)Ue("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Ue("WebGLRenderer: Texture marked for update but image is incomplete");else{vt(B,R,x);return}}else R.isExternalTexture&&(B.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+x)}function xe(R,x){const B=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){vt(B,R,x);return}else R.isExternalTexture&&(B.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+x)}function Re(R,x){const B=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){vt(B,R,x);return}t.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+x)}function me(R,x){const B=i.get(R);if(R.version>0&&B.__version!==R.version){sn(B,R,x);return}t.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+x)}const Ne={[lo]:n.REPEAT,[Yn]:n.CLAMP_TO_EDGE,[co]:n.MIRRORED_REPEAT},bt={[xt]:n.NEAREST,[va]:n.NEAREST_MIPMAP_NEAREST,[Xl]:n.NEAREST_MIPMAP_LINEAR,[Zt]:n.LINEAR,[Xd]:n.LINEAR_MIPMAP_NEAREST,[os]:n.LINEAR_MIPMAP_LINEAR},we={[Kd]:n.NEVER,[Du]:n.ALWAYS,[$d]:n.LESS,[Lu]:n.LEQUAL,[Qd]:n.EQUAL,[Pu]:n.GEQUAL,[Jd]:n.GREATER,[jd]:n.NOTEQUAL};function et(R,x){let B=x.magFilter,ee=x.minFilter;if(x.type===cn&&x.format!==jn&&x.format!==Wn&&e.has("OES_texture_float_linear")===!1&&((B!==xt||ee!==xt&&ee!==va)&&Zn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),B=xt,ee=ee!==xt&&ee!==Zt&&x.mipmaps.length>0?va:xt),n.texParameteri(R,n.TEXTURE_WRAP_S,Ne[x.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,Ne[x.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,Ne[x.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,bt[B]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,bt[ee]),x.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,we[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===xt||x.minFilter!==Xl&&x.minFilter!==os||x.type===cn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){const J=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function ft(R,x){let B=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",L),F(x));const ee=x.source;let J=f.get(ee);J===void 0&&(J={},f.set(ee,J));const se=$(x);if(se!==R.__cacheKey){J[se]===void 0&&(J[se]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,B=!0),J[se].usedTimes++;const oe=J[R.__cacheKey];oe!==void 0&&(J[R.__cacheKey].usedTimes--,oe.usedTimes===0&&I(x)),R.__cacheKey=se,R.__webglTexture=J[se].texture}return B}function Xe(R,x,B){return Math.floor(Math.floor(R/B)/x)}function Ut(R,x,B,ee){const se=R.updateRanges;if(se.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,x.width,x.height,B,ee,x.data);else{se.sort((Me,C)=>Me.start-C.start);let oe=0;for(let Me=1;Me<se.length;Me++){const C=se[oe],X=se[Me],te=C.start+C.count,ie=Xe(X.start,x.width,4),ue=Xe(C.start,x.width,4);X.start<=te+1&&ie===ue&&Xe(X.start+X.count-1,x.width,4)===ie?C.count=Math.max(C.count,X.start+X.count-C.start):(++oe,se[oe]=X)}se.length=oe+1;const Z=t.getParameter(n.UNPACK_ROW_LENGTH),K=t.getParameter(n.UNPACK_SKIP_PIXELS),re=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,x.width);for(let Me=0,C=se.length;Me<C;Me++){const X=se[Me],te=Math.floor(X.start/4),ie=Math.ceil(X.count/4),ue=te%x.width,he=Math.floor(te/x.width),Fe=ie,ne=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(n.UNPACK_SKIP_ROWS,he),t.texSubImage2D(n.TEXTURE_2D,0,ue,he,Fe,ne,B,ee,x.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Z),t.pixelStorei(n.UNPACK_SKIP_PIXELS,K),t.pixelStorei(n.UNPACK_SKIP_ROWS,re)}}function vt(R,x,B){let ee=n.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ee=n.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ee=n.TEXTURE_3D);const J=ft(R,x),se=x.source;t.bindTexture(ee,R.__webglTexture,n.TEXTURE0+B);const oe=i.get(se);if(se.version!==oe.__version||J===!0){if(t.activeTexture(n.TEXTURE0+B),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){const ne=Ze.getPrimaries(Ze.workingColorSpace),Oe=x.colorSpace===fi?null:Ze.getPrimaries(x.colorSpace),be=x.colorSpace===fi||ne===Oe?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,be)}t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment);let K=y(x.image,!1,s.maxTextureSize);K=Ce(x,K);const re=r.convert(x.format,x.colorSpace),Me=r.convert(x.type);let C=E(x.internalFormat,re,Me,x.normalized,x.colorSpace,x.isVideoTexture);et(ee,x);let X;const te=x.mipmaps,ie=x.isVideoTexture!==!0,ue=oe.__version===void 0||J===!0,he=se.dataReady,Fe=v(x,K);if(x.isDepthTexture)C=m(x.format===Wn,x.type),ue&&(ie?t.texStorage2D(n.TEXTURE_2D,1,C,K.width,K.height):t.texImage2D(n.TEXTURE_2D,0,C,K.width,K.height,0,re,Me,null));else if(x.isDataTexture)if(te.length>0){ie&&ue&&t.texStorage2D(n.TEXTURE_2D,Fe,C,te[0].width,te[0].height);for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],ie?he&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,X.width,X.height,re,Me,X.data):t.texImage2D(n.TEXTURE_2D,ne,C,X.width,X.height,0,re,Me,X.data);x.generateMipmaps=!1}else ie?(ue&&t.texStorage2D(n.TEXTURE_2D,Fe,C,K.width,K.height),he&&Ut(x,K,re,Me)):t.texImage2D(n.TEXTURE_2D,0,C,K.width,K.height,0,re,Me,K.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ie&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Fe,C,te[0].width,te[0].height,K.depth);for(let ne=0,Oe=te.length;ne<Oe;ne++)if(X=te[ne],x.format!==Dn)if(re!==null)if(ie){if(he)if(x.layerUpdates.size>0){const be=Ec(X.width,X.height,x.format,x.type);for(const de of x.layerUpdates){const ke=X.data.subarray(de*be/X.data.BYTES_PER_ELEMENT,(de+1)*be/X.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,de,X.width,X.height,1,re,ke)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,K.depth,re,X.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,C,X.width,X.height,K.depth,0,X.data,0,0);else Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?he&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,X.width,X.height,K.depth,re,Me,X.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,C,X.width,X.height,K.depth,0,re,Me,X.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ie&&ue&&t.texStorage2D(n.TEXTURE_2D,Fe,C,te[0].width,te[0].height);for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],x.format!==Dn?re!==null?ie?he&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,X.width,X.height,re,X.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,C,X.width,X.height,0,X.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?he&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,X.width,X.height,re,Me,X.data):t.texImage2D(n.TEXTURE_2D,ne,C,X.width,X.height,0,re,Me,X.data)}else if(x.isDataArrayTexture)if(ie){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Fe,C,K.width,K.height,K.depth),he)if(x.layerUpdates.size>0){const ne=Ec(K.width,K.height,x.format,x.type);for(const Oe of x.layerUpdates){const be=K.data.subarray(Oe*ne/K.data.BYTES_PER_ELEMENT,(Oe+1)*ne/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Oe,K.width,K.height,1,re,Me,be)}x.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,re,Me,K.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,C,K.width,K.height,K.depth,0,re,Me,K.data);else if(x.isData3DTexture)ie?(ue&&t.texStorage3D(n.TEXTURE_3D,Fe,C,K.width,K.height,K.depth),he&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,re,Me,K.data)):t.texImage3D(n.TEXTURE_3D,0,C,K.width,K.height,K.depth,0,re,Me,K.data);else if(x.isFramebufferTexture){if(ue)if(ie)t.texStorage2D(n.TEXTURE_2D,Fe,C,K.width,K.height);else{let ne=K.width,Oe=K.height;for(let be=0;be<Fe;be++)t.texImage2D(n.TEXTURE_2D,be,C,ne,Oe,0,re,Me,null),ne>>=1,Oe>>=1}}else if(x.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const ne=n.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==ne){ne.appendChild(K),d.add(x),ne.onpaint=ke=>{const At=ke.changedElements;for(const _n of d)At.includes(_n.image)&&(_n.needsUpdate=!0)},ne.requestPaint();return}let Oe;try{Oe=ne.getElementImageDefaultSize(K)}catch(ke){if(ke.name!=="InvalidStateError")throw ke;ne.requestPaint();return}const be=Math.ceil(Oe.width),de=Math.ceil(Oe.height);if(be===0||de===0)return;(ue||R.__width!==be||R.__height!==de)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,be,de,0,n.RGBA,n.UNSIGNED_BYTE,null),R.__width=be,R.__height=de),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,K,{width:be,height:de}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&ue){const ne=De(te[0]);t.texStorage2D(n.TEXTURE_2D,Fe,C,ne.width,ne.height)}for(let ne=0,Oe=te.length;ne<Oe;ne++)X=te[ne],ie?he&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,re,Me,X):t.texImage2D(n.TEXTURE_2D,ne,C,re,Me,X);x.generateMipmaps=!1}else if(ie){if(ue){const ne=De(K);t.texStorage2D(n.TEXTURE_2D,Fe,C,ne.width,ne.height)}he&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,re,Me,K)}else t.texImage2D(n.TEXTURE_2D,0,C,re,Me,K);A(x)&&x.mipmapsAutoUpdate===!0&&b(ee),oe.__version=se.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function sn(R,x,B){if(x.image.length!==6)return;const ee=ft(R,x),J=x.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+B);const se=i.get(J);if(J.version!==se.__version||ee===!0){t.activeTexture(n.TEXTURE0+B);const oe=Ze.getPrimaries(Ze.workingColorSpace),Z=x.colorSpace===fi?null:Ze.getPrimaries(x.colorSpace),K=x.colorSpace===fi||oe===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);const re=x.isCompressedTexture||x.image[0].isCompressedTexture,Me=x.image[0]&&x.image[0].isDataTexture,C=[];for(let de=0;de<6;de++)!re&&!Me?C[de]=y(x.image[de],!0,s.maxCubemapSize):C[de]=Me?x.image[de].image:x.image[de],C[de]=Ce(x,C[de]);const X=C[0],te=r.convert(x.format,x.colorSpace),ie=r.convert(x.type);let ue=E(x.internalFormat,te,ie,x.normalized,x.colorSpace);const he=x.isVideoTexture!==!0,Fe=se.__version===void 0||ee===!0,ne=J.dataReady;let Oe=v(x,X);et(n.TEXTURE_CUBE_MAP,x);let be;if(x.isDepthTexture){if(ue=m(x.format===Wn,x.type),Fe)if(he)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ue,X.width,X.height);else for(let de=0;de<6;de++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,X.width,X.height,0,te,ie,null)}else if(re){he&&Fe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Oe,ue,X.width,X.height);for(let de=0;de<6;de++){be=C[de].mipmaps;for(let ke=0;ke<be.length;ke++){const At=be[ke];x.format!==Dn?te!==null?he?ne&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke,0,0,At.width,At.height,te,At.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke,ue,At.width,At.height,0,At.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):he?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke,0,0,At.width,At.height,te,ie,At.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke,ue,At.width,At.height,0,te,ie,At.data)}}}else{if(be=x.mipmaps,he&&Fe){be.length>0&&Oe++;const de=De(C[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Oe,ue,de.width,de.height)}for(let de=0;de<6;de++)if(Me){he?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,C[de].width,C[de].height,te,ie,C[de].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,C[de].width,C[de].height,0,te,ie,C[de].data);for(let ke=0;ke<be.length;ke++){const _n=be[ke].image[de].image;he?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke+1,0,0,_n.width,_n.height,te,ie,_n.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke+1,ue,_n.width,_n.height,0,te,ie,_n.data)}}else{he?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,te,ie,C[de]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ue,te,ie,C[de]);for(let ke=0;ke<be.length;ke++){const At=be[ke];he?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke+1,0,0,te,ie,At.image[de]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,ke+1,ue,te,ie,At.image[de])}}}A(x)&&x.mipmapsAutoUpdate===!0&&b(n.TEXTURE_CUBE_MAP),se.__version=J.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function pt(R,x,B,ee,J,se){const oe=r.convert(B.format,B.colorSpace),Z=r.convert(B.type),K=E(B.internalFormat,oe,Z,B.normalized,B.colorSpace),re=i.get(x),Me=i.get(B);if(Me.__renderTarget=x,!re.__hasExternalTextures){const C=Math.max(1,x.width>>se),X=Math.max(1,x.height>>se);J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY?t.texImage3D(J,se,K,C,X,x.depth,0,oe,Z,null):t.texImage2D(J,se,K,C,X,0,oe,Z,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),ae(x)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ee,J,Me.__webglTexture,0,gt(x)):(J===n.TEXTURE_2D||J>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ee,J,Me.__webglTexture,se),t.bindFramebuffer(n.FRAMEBUFFER,null)}function gn(R,x,B){if(n.bindRenderbuffer(n.RENDERBUFFER,R),x.depthBuffer){const ee=x.depthTexture,J=ee&&ee.isDepthTexture?ee.type:null,se=m(x.stencilBuffer,J),oe=x.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ae(x)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,gt(x),se,x.width,x.height):B?n.renderbufferStorageMultisample(n.RENDERBUFFER,gt(x),se,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,se,x.width,x.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,oe,n.RENDERBUFFER,R)}else{const ee=x.textures;for(let J=0;J<ee.length;J++){const se=ee[J],oe=r.convert(se.format,se.colorSpace),Z=r.convert(se.type),K=E(se.internalFormat,oe,Z,se.normalized,se.colorSpace);ae(x)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,gt(x),K,x.width,x.height):B?n.renderbufferStorageMultisample(n.RENDERBUFFER,gt(x),K,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,K,x.width,x.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Nt(R,x,B){const ee=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const J=i.get(x.depthTexture);J.__renderTarget=x;const se=ee?x.depthTexture.image[0]:x.depthTexture.image;(!J.__webglTexture||se.width!==x.width||se.height!==x.height)&&(se.width=x.width,se.height=x.height,x.depthTexture.needsUpdate=!0),ee?me(x.depthTexture,0):pe(x.depthTexture,0);const oe=J.__webglTexture,Z=gt(x),K=ee?n.TEXTURE_CUBE_MAP_POSITIVE_X+B:n.TEXTURE_2D,re=x.depthTexture.format===Wn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(x.depthTexture.format===jn)ae(x)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,K,oe,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,re,K,oe,0);else if(x.depthTexture.format===Wn)ae(x)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,K,oe,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,re,K,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function $t(R){const x=i.get(R),B=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){const ee=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ee){const J=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ee.removeEventListener("dispose",J)};ee.addEventListener("dispose",J),x.__depthDisposeCallback=J}x.__boundDepthTexture=ee}if(R.depthTexture&&!x.__autoAllocateDepthBuffer)if(B)for(let ee=0;ee<6;ee++)Nt(x.__webglFramebuffer[ee],R,ee);else R.texture.mipmaps.length>0?Nt(x.__webglFramebuffer[0],R,0):Nt(x.__webglFramebuffer,R,0);else if(B){x.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[ee]),x.__webglDepthbuffer[ee]===void 0)x.__webglDepthbuffer[ee]=n.createRenderbuffer(),gn(x.__webglDepthbuffer[ee],R,!1);else{const J=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer[ee];n.bindRenderbuffer(n.RENDERBUFFER,se),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,se)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=n.createRenderbuffer(),gn(x.__webglDepthbuffer,R,!1);else{const J=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,se),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,se)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function rn(R,x,B){const ee=i.get(R);x!==void 0&&pt(ee.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&$t(R)}function an(R){const x=R.texture,B=i.get(R),ee=i.get(x);R.addEventListener("dispose",N),F(R);const J=R.textures,se=R.isWebGLCubeRenderTarget===!0,oe=J.length>1;if(oe||(ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture()),ee.__version=x.version,a.memory.textures++),se){B.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0){B.__webglFramebuffer[Z]=[];for(let K=0;K<x.mipmaps.length;K++)B.__webglFramebuffer[Z][K]=n.createFramebuffer()}else B.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(x.mipmaps.length>0){B.__webglFramebuffer=[];for(let Z=0;Z<x.mipmaps.length;Z++)B.__webglFramebuffer[Z]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(oe)for(let Z=0,K=J.length;Z<K;Z++){const re=i.get(J[Z]);re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture(),a.memory.textures++)}if(R.samples>0&&ae(R)===!1){B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Z=0;Z<J.length;Z++){const K=J[Z];B.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[Z]);const re=r.convert(K.format,K.colorSpace),Me=r.convert(K.type),C=E(K.internalFormat,re,Me,K.normalized,K.colorSpace,R.isXRRenderTarget===!0),X=gt(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,X,C,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,B.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),gn(B.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(se){t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),et(n.TEXTURE_CUBE_MAP,x);for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)pt(B.__webglFramebuffer[Z][K],R,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,K);else pt(B.__webglFramebuffer[Z],R,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);A(x)?b(n.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(oe){for(let Z=0,K=J.length;Z<K;Z++){const re=J[Z],Me=i.get(re);let C=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(C=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(C,Me.__webglTexture),et(C,re),pt(B.__webglFramebuffer,R,re,n.COLOR_ATTACHMENT0+Z,C,0),A(re)&&b(C)}t.unbindTexture()}else{let Z=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Z=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,ee.__webglTexture),et(Z,x),x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)pt(B.__webglFramebuffer[K],R,x,n.COLOR_ATTACHMENT0,Z,K);else pt(B.__webglFramebuffer,R,x,n.COLOR_ATTACHMENT0,Z,0);A(x)?b(Z):x.mipmaps.length>0&&n.texParameteri(Z,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&$t(R)}function U(R){const x=R.textures;for(let B=0,ee=x.length;B<ee;B++){const J=x[B];if(A(J)&&J.mipmapsAutoUpdate===!0){const se=T(R),oe=i.get(J).__webglTexture;t.bindTexture(se,oe),b(se),t.unbindTexture()}}}const on=[];function mt(R){if(R.samples>0){if(ae(R)===!1){const x=R.textures,B=R.width,ee=R.height;let J=n.COLOR_BUFFER_BIT;const se=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=i.get(R),Z=x.length>1;if(Z)for(let re=0;re<x.length;re++)t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let re=0;re<x.length;re++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(J|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(J|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const Me=i.get(x[re]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Me,0)}n.blitFramebuffer(0,0,B,ee,0,0,B,ee,J,n.NEAREST),l===!0&&(on.length=0,on.push(n.COLOR_ATTACHMENT0+re),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&on.push(se),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,on))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let re=0;re<x.length;re++){t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const Me=i.get(x[re]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,Me,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){const x=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[x])}}}function gt(R){return Math.min(s.maxSamples,R.samples)}function ae(R){const x=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Rt(R){const x=a.render.frame;u.get(R)!==x&&(u.set(R,x),R.update())}function Ce(R,x){const B=R.colorSpace,ee=R.format,J=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||B!==Zr&&B!==fi&&(Ze.getTransfer(B)===tt?(ee!==Dn||J!==en)&&Ue("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",B)),x}function De(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(o.width=R.naturalWidth||R.width,o.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(o.width=R.displayWidth,o.height=R.displayHeight):(o.width=R.width,o.height=R.height),o}this.allocateTextureUnit=We,this.resetTextureUnits=j,this.getTextureUnits=_e,this.setTextureUnits=ve,this.setTexture2D=pe,this.setTexture2DArray=xe,this.setTexture3D=Re,this.setTextureCube=me,this.rebindTextures=rn,this.setupRenderTarget=an,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=mt,this.setupDepthRenderbuffer=$t,this.setupFrameBufferTexture=pt,this.useMultisampledRTT=ae,this.dispose=G}function D_(n,e){function t(i,s=fi){let r;const a=Ze.getTransfer(s);if(i===en)return n.UNSIGNED_BYTE;if(i===jo)return n.UNSIGNED_SHORT_4_4_4_4;if(i===el)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ru)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===wu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Au)return n.BYTE;if(i===Tu)return n.SHORT;if(i===Bs)return n.UNSIGNED_SHORT;if(i===Jo)return n.INT;if(i===Un)return n.UNSIGNED_INT;if(i===cn)return n.FLOAT;if(i===Nn)return n.HALF_FLOAT;if(i===Cu)return n.ALPHA;if(i===Fu)return n.RGB;if(i===Dn)return n.RGBA;if(i===jn)return n.DEPTH_COMPONENT;if(i===Wn)return n.DEPTH_STENCIL;if(i===tl)return n.RED;if(i===nl)return n.RED_INTEGER;if(i===Bi)return n.RG;if(i===il)return n.RG_INTEGER;if(i===sl)return n.RGBA_INTEGER;if(i===Ur||i===Nr||i===Or||i===Br)if(a===tt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ur)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ur)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Nr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Or)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Br)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===uo||i===ho||i===fo||i===po)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===uo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ho)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===fo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===po)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===mo||i===go||i===_o||i===vo||i===Mo||i===qr||i===xo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===mo||i===go)return a===tt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===_o)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===vo)return r.COMPRESSED_R11_EAC;if(i===Mo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===qr)return r.COMPRESSED_RG11_EAC;if(i===xo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===So||i===yo||i===Eo||i===bo||i===Ao||i===To||i===Ro||i===wo||i===Co||i===Fo||i===Lo||i===Po||i===Do||i===Io)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===So)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===yo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Eo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===bo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ao)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===To)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ro)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===wo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Co)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Fo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Lo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Po)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Do)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Io)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Uo||i===No||i===Oo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Uo)return a===tt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===No)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Oo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Bo||i===ko||i===Yr||i===zo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Bo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ko)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===zo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ls?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const I_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,U_=`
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

}`;class N_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new Vu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new yi({vertexShader:I_,fragmentShader:U_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Yt(new sa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class O_ extends ki{constructor(e,t){super();const i=this;let s=null,r=1,a=null,c="local-floor",l=1,o=null,u=null,d=null,h=null,f=null,_=null;const M=typeof XRWebGLBinding<"u",p=new N_,g={},y=t.getContextAttributes();let A=null,b=null;const T=[],E=[],m=new He;let v=null,F=null;const w=new En;w.viewport=new dt;const L=new En;L.viewport=new dt;const N=[w,L],P=new Xf;let O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let pe=T[$];return pe===void 0&&(pe=new Ca,T[$]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function($){let pe=T[$];return pe===void 0&&(pe=new Ca,T[$]=pe),pe.getGripSpace()},this.getHand=function($){let pe=T[$];return pe===void 0&&(pe=new Ca,T[$]=pe),pe.getHandSpace()};function Q($){const pe=E.indexOf($.inputSource);if(pe===-1)return;const xe=T[pe];xe!==void 0&&(xe.update($.inputSource,$.frame,o||a),xe.dispatchEvent({type:$.type,data:$.inputSource}))}function I(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",I),s.removeEventListener("inputsourceschange",Y);for(let $=0;$<T.length;$++){const pe=E[$];pe!==null&&(E[$]=null,T[$].disconnect(pe))}O=null,G=null,p.reset();for(const $ in g)delete g[$];if(e.setRenderTarget(A),f=null,h=null,d=null,s=null,b=null,We.stop(),i.isPresenting=!1,e.setPixelRatio(v),e.setSize(m.width,m.height,!1),F!==null){const $=F.camera;$.fov=F.fov,$.zoom=F.zoom,$.updateProjectionMatrix(),F=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&Ue("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){c=$,i.isPresenting===!0&&Ue("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return o||a},this.setReferenceSpace=function($){o=$},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",I),s.addEventListener("inputsourceschange",Y),y.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(m),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,Re=null,me=null;y.depth&&(me=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=y.stencil?Wn:jn,Re=y.stencil?ls:Un);const Ne={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Ne),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),b=new In(h.textureWidth,h.textureHeight,{format:Dn,type:en,depthTexture:new cs(h.textureWidth,h.textureHeight,Re,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{const xe={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,xe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new In(f.framebufferWidth,f.framebufferHeight,{format:Dn,type:en,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),o=null,a=await s.requestReferenceSpace(c),We.setContext(s),We.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function Y($){for(let pe=0;pe<$.removed.length;pe++){const xe=$.removed[pe],Re=E.indexOf(xe);Re>=0&&(E[Re]=null,T[Re].disconnect(xe))}for(let pe=0;pe<$.added.length;pe++){const xe=$.added[pe];let Re=E.indexOf(xe);if(Re===-1){for(let Ne=0;Ne<T.length;Ne++)if(Ne>=E.length){E.push(xe),Re=Ne;break}else if(E[Ne]===null){E[Ne]=xe,Re=Ne;break}if(Re===-1)break}const me=T[Re];me&&me.connect(xe)}}function W($,pe){pe===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(pe.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let pe=$.near,xe=$.far;p.texture!==null&&(p.depthNear>0&&(pe=p.depthNear),p.depthFar>0&&(xe=p.depthFar)),P.near=L.near=w.near=pe,P.far=L.far=w.far=xe,(O!==P.near||G!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),O=P.near,G=P.far),P.layers.mask=$.layers.mask|6,w.layers.mask=P.layers.mask&-5,L.layers.mask=P.layers.mask&-3;const Re=$.parent,me=P.cameras;W(P,Re);for(let Ne=0;Ne<me.length;Ne++)W(me[Ne],Re);P.projectionMatrix.copy(w.projectionMatrix),P.projectionMatrixInverse.copy(w.projectionMatrixInverse),F===null&&$.isPerspectiveCamera&&(F={camera:$,fov:$.fov,zoom:$.zoom}),j($,P,Re)};function j($,pe,xe){xe===null?$.matrix.copy(pe.matrixWorld):($.matrix.copy(xe.matrixWorld),$.matrix.invert(),$.matrix.multiply(pe.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(pe.projectionMatrix),$.projectionMatrixInverse.copy(pe.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Ho*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function($){l=$,h!==null&&(h.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(P)},this.getCameraTexture=function($){return g[$]};let _e=null;function ve($,pe){if(u=pe.getViewerPose(o||a),_=pe,u!==null){const xe=u.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let Re=!1;xe.length!==P.cameras.length&&(P.cameras.length=0,Re=!0);for(let we=0;we<xe.length;we++){const et=xe[we];let ft=null;if(f!==null)ft=f.getViewport(et);else{const Ut=d.getViewSubImage(h,et);ft=Ut.viewport,we===0&&(e.setRenderTargetTextures(b,Ut.colorTexture,Ut.depthStencilTexture),e.setRenderTarget(b))}let Xe=N[we];Xe===void 0&&(Xe=new En,Xe.layers.enable(we),Xe.viewport=new dt,N[we]=Xe),Xe.matrix.fromArray(et.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray(et.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set(ft.x,ft.y,ft.width,ft.height),we===0&&(P.matrix.copy(Xe.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Re===!0&&P.cameras.push(Xe)}const me=s.enabledFeatures;if(me&&me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){d=i.getBinding();const we=d.getDepthInformation(xe[0]);we&&we.isValid&&we.texture&&p.init(we,s.renderState)}if(me&&me.includes("camera-access")&&M){e.state.unbindTexture(),d=i.getBinding();for(let we=0;we<xe.length;we++){const et=xe[we].camera;if(et){let ft=g[et];ft||(ft=new Vu,g[et]=ft);const Xe=d.getCameraImage(et);ft.sourceTexture=Xe}}}}for(let xe=0;xe<T.length;xe++){const Re=E[xe],me=T[xe];Re!==null&&me!==void 0&&me.update(Re,pe,o||a)}_e&&_e($,pe),pe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:pe}),_=null}const We=new $u;We.setAnimationLoop(ve),this.setAnimationLoop=function($){_e=$},this.dispose=function(){}}}const B_=new st,oh=new Ie;oh.set(-1,0,0,0,1,0,0,0,1);function k_(n,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,Wu(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,y,A,b){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),d(p,g)):g.isMeshPhongMaterial?(r(p,g),u(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),h(p,g),g.isMeshPhysicalMaterial&&f(p,g,b)):g.isMeshMatcapMaterial?(r(p,g),_(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),M(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&c(p,g)):g.isPointsMaterial?l(p,g,y,A):g.isSpriteMaterial?o(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Kt&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Kt&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);const y=e.get(g),A=y.envMap,b=y.envMapRotation;A&&(p.envMap.value=A,p.envMapRotation.value.setFromMatrix4(B_.makeRotationFromEuler(b)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(oh),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function c(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,y,A){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*y,p.scale.value=A*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function o(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function u(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function d(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function h(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,y){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Kt&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,g){g.matcap&&(p.matcap.value=g.matcap)}function M(p,g){const y=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function z_(n,e,t,i){let s={},r={};function a(y,A){const b=A.program;i.uniformBlockBinding(y,b,s[y.id])}function c(y,A){let b=s[y.id];b===void 0&&(_(y),b=l(y),s[y.id]=b,y.addEventListener("dispose",p));const T=A.program;i.updateUBOMapping(y,T);const E=e.render.frame;r[y.id]!==E&&(o(y),r[y.id]=E)}function l(y){const A=n.createBuffer(),b=y.__size,T=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,A),n.bufferData(n.UNIFORM_BUFFER,b,T),n.bindBuffer(n.UNIFORM_BUFFER,null),A}function o(y){const A=s[y.id],b=y.uniforms,T=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let E=0,m=b.length;E<m;E++){const v=b[E];if(Array.isArray(v))for(let F=0,w=v.length;F<w;F++)u(v[F],E,F,T);else u(v,E,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(y,A,b,T){if(h(y,A,b,T)===!0){const E=y.__offset,m=y.value;if(Array.isArray(m)){let v=0;for(let F=0;F<m.length;F++){const w=m[F],L=M(w,!0);d(w,y.__data,v),v+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else d(m,y.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,E,y.__data)}}function d(y,A,b){typeof y=="number"||typeof y=="boolean"?A[b]=y:y.isMatrix3?(A[b]=y.elements[0],A[b+1]=y.elements[1],A[b+2]=y.elements[2],A[b+3]=0,A[b+4]=y.elements[3],A[b+5]=y.elements[4],A[b+6]=y.elements[5],A[b+7]=0,A[b+8]=y.elements[6],A[b+9]=y.elements[7],A[b+10]=y.elements[8],A[b+11]=0):ArrayBuffer.isView(y)?A.set(y.subarray(0,A.length-b),b):y.toArray(A,b)}function h(y,A,b,T){const E=y.value,m=A+"_"+b;if(Array.isArray(E)){T[m]===void 0&&(T[m]=[]);const v=T[m];let F=!1;for(let w=0;w<E.length;w++)f(E[w],v,w)===!0&&(F=!0);return F}return f(E,T,m)}function f(y,A,b){if(A[b]===void 0)return typeof y=="number"||typeof y=="boolean"?A[b]=y:ArrayBuffer.isView(y)?A[b]=y.slice():A[b]=y.clone(),!0;{const T=A[b];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return A[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function _(y){const A=y.uniforms;let b=0;const T=16;for(let m=0,v=A.length;m<v;m++){const F=Array.isArray(A[m])?A[m]:[A[m]];for(let w=0,L=F.length;w<L;w++){const N=F[w],P=Array.isArray(N.value)?N.value:[N.value],O=Array.isArray(A[m])||Array.isArray(N.value);let G=b;for(let I=0,Y=P.length;I<Y;I++){const W=P[I],j=M(W,O),_e=b%T,ve=_e%j.boundary,We=_e+ve;b+=ve,We!==0&&T-We<j.storage&&(b+=T-We),I===0&&(G=b),b+=j.storage}const Q=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new Q((b-G)/Float32Array.BYTES_PER_ELEMENT),N.__offset=G}}const E=b%T;return E>0&&(b+=T-E),y.__size=b,y.__cache={},this}function M(y,A){const b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?Ue("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):Ue("WebGLRenderer: Unsupported uniform value type.",y),A===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function p(y){const A=y.target;A.removeEventListener("dispose",p),n.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function g(){for(const y in s)n.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:c,dispose:g}}const G_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Cn=null;function H_(){return Cn===null&&(Cn=new zu(G_,16,16,Bi,Nn),Cn.name="DFG_LUT",Cn.minFilter=Zt,Cn.magFilter=Zt,Cn.wrapS=Yn,Cn.wrapT=Yn,Cn.generateMipmaps=!1,Cn.needsUpdate=!0),Cn}class V_{constructor(e={}){const{canvas:t=nf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:c=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:o=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=en}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=a;const M=f,p=new Set([sl,il,nl]),g=new Set([en,Un,Bs,ls,jo,el]),y=new Uint32Array(4),A=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]};let T=null,E=null;const m=[],v=[];let F=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=$n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let L=!1,N=null,P=null,O=null,G=null;this._outputColorSpace=jt;let Q=0,I=0,Y=null,W=-1,j=null;const _e=new dt,ve=new dt;let We=null;const $=new Be(0);let pe=0,xe=t.width,Re=t.height,me=1,Ne=null,bt=null;const we=new dt(0,0,xe,Re),et=new dt(0,0,xe,Re);let ft=!1;const Xe=new zs,Ut=new ol;let vt=!1,sn=!1;const pt=new st,gn=new z,Nt=new dt,$t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let rn=!1;function an(){return Y===null?me:1}let U=i;function on(S,D){return t.getContext(S,D)}let mt,gt,ae,Rt,Ce,De,R,x,B,ee,J,se,oe,Z,K,re,Me,C,X,te,ie,ue,he;try{const S={alpha:!0,depth:s,stencil:r,antialias:c,premultipliedAlpha:l,preserveDrawingBuffer:o,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Qo}`),t.addEventListener("webglcontextlost",Oe,!1),t.addEventListener("webglcontextrestored",be,!1),t.addEventListener("webglcontextcreationerror",de,!1),U===null){const D="webgl2";if(U=on(D,S),U===null)throw on(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Fe()}catch(S){throw t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",be,!1),t.removeEventListener("webglcontextcreationerror",de,!1),Qe("WebGLRenderer: "+S.message),S}function Fe(){mt=new q0(U),mt.init(),ie=new D_(U,mt),gt=new U0(U,mt,e,ie),ae=new L_(U,mt),gt.reversedDepthBuffer&&h&&ae.buffers.depth.setReversed(!0),P=U.createFramebuffer(),O=U.createFramebuffer(),G=U.createFramebuffer(),Rt=new K0(U),Ce=new __,De=new P_(U,mt,ae,Ce,gt,ie,Rt),R=new X0(w),x=new Yf(U),ue=new D0(U,x),B=new Y0(U,x,Rt,ue),ee=new Q0(U,B,x,ue,Rt),C=new $0(U,gt,De),K=new N0(Ce),J=new g_(w,R,mt,gt,ue,K),se=new k_(w,Ce),oe=new M_,Z=new A_(mt),Me=new P0(w,R,ae,ee,_,l),re=new F_(w,ee,gt),he=new z_(U,Rt,gt,ae),X=new I0(U,mt,Rt),te=new Z0(U,mt,Rt),Rt.programs=J.programs,w.capabilities=gt,w.extensions=mt,w.properties=Ce,w.renderLists=oe,w.shadowMap=re,w.state=ae,w.info=Rt}M!==en&&(F=new j0(M,t.width,t.height,c,s,r));const ne=new O_(w,U);this.xr=ne,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const S=mt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=mt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(S){S===void 0||S===me||(me=S,this.setSize(xe,Re,!1))},this.getSize=function(S){return S.set(xe,Re)},this.setSize=function(S,D,V=!0){if(ne.isPresenting){Ue("WebGLRenderer: Can't change size while VR device is presenting.");return}xe=S,Re=D,t.width=Math.floor(S*me),t.height=Math.floor(D*me),V===!0&&(t.style.width=S+"px",t.style.height=D+"px"),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,S,D)},this.getDrawingBufferSize=function(S){return S.set(xe*me,Re*me).floor()},this.setDrawingBufferSize=function(S,D,V){xe=S,Re=D,me=V,t.width=Math.floor(S*V),t.height=Math.floor(D*V),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,S,D)},this.setEffects=function(S){if(M===en){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let D=0;D<S.length;D++)if(S[D].isOutputPass===!0){Ue("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}F.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(_e)},this.getViewport=function(S){return S.copy(we)},this.setViewport=function(S,D,V,k){S.isVector4?we.set(S.x,S.y,S.z,S.w):we.set(S,D,V,k),ae.viewport(_e.copy(we).multiplyScalar(an()).round())},this.getScissor=function(S){return S.copy(et)},this.setScissor=function(S,D,V,k){S.isVector4?et.set(S.x,S.y,S.z,S.w):et.set(S,D,V,k),ae.scissor(ve.copy(et).multiplyScalar(an()).round())},this.getScissorTest=function(){return ft},this.setScissorTest=function(S){ae.setScissorTest(ft=S)},this.setOpaqueSort=function(S){Ne=S},this.setTransparentSort=function(S){bt=S},this.getClearColor=function(S){return S.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(S=!0,D=!0,V=!0){let k=0;if(S){let H=!1;if(Y!==null){const le=Y.texture.format;H=p.has(le)}if(H){const le=Y.texture.type,Se=g.has(le),ce=Me.getClearColor(),ge=Me.getClearAlpha(),Ae=ce.r,Le=ce.g,qe=ce.b;Se?(y[0]=Ae,y[1]=Le,y[2]=qe,y[3]=ge,U.clearBufferuiv(U.COLOR,0,y)):(A[0]=Ae,A[1]=Le,A[2]=qe,A[3]=ge,U.clearBufferiv(U.COLOR,0,A))}else k|=U.COLOR_BUFFER_BIT}D&&(k|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(k|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&U.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),N=S},this.dispose=function(){t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",be,!1),t.removeEventListener("webglcontextcreationerror",de,!1),F!==null&&F.dispose(),Me.dispose(),oe.dispose(),Z.dispose(),De.dispose(),Ce.dispose(),R.dispose(),ee.dispose(),B.dispose(),ue.dispose(),he.dispose(),J.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",El),ne.removeEventListener("sessionend",bl),Ei.stop()};function Oe(S){S.preventDefault(),Kl("WebGLRenderer: Context Lost."),L=!0}function be(){Kl("WebGLRenderer: Context Restored."),L=!1;const S=Rt.autoReset,D=re.enabled,V=re.autoUpdate,k=re.needsUpdate,H=re.type;Fe(),Rt.autoReset=S,re.enabled=D,re.autoUpdate=V,re.needsUpdate=k,re.type=H}function de(S){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function ke(S){const D=S.target;D.removeEventListener("dispose",ke),At(D)}function At(S){_n(S),Ce.remove(S)}function _n(S){const D=Ce.get(S).programs;D!==void 0&&(D.forEach(function(V){J.releaseProgram(V)}),(S.isShaderMaterial||S.isNodeMaterial)&&J.releaseShaderCache(S))}this.renderBufferDirect=function(S,D,V,k,H,le){D===null&&(D=$t);const Se=H.isMesh&&H.matrixWorld.determinantAffine()<0,ce=Ah(S,D,V,k,H);ae.setMaterial(k,Se);let ge=V.index,Ae=1;if(k.wireframe===!0){if(ge=B.getWireframeAttribute(V),ge===void 0)return;Ae=2}const Le=V.drawRange,qe=V.attributes.position;let Ee=Le.start*Ae,Ve=(Le.start+Le.count)*Ae;le!==null&&(Ee=Math.max(Ee,le.start*Ae),Ve=Math.min(Ve,(le.start+le.count)*Ae)),ge!==null?(Ee=Math.max(Ee,0),Ve=Math.min(Ve,ge.count)):qe!=null&&(Ee=Math.max(Ee,0),Ve=Math.min(Ve,qe.count));const Mt=Ve-Ee;if(Mt<0||Mt===1/0)return;ue.setup(H,k,ce,V,ge);let rt,it=X;if(ge!==null&&(rt=x.get(ge),it=te,it.setIndex(rt)),H.isMesh)k.wireframe===!0?(ae.setLineWidth(k.wireframeLinewidth*an()),it.setMode(U.LINES)):it.setMode(U.TRIANGLES);else if(H.isLine){let Ot=k.linewidth;Ot===void 0&&(Ot=1),ae.setLineWidth(Ot*an()),H.isLineSegments?it.setMode(U.LINES):H.isLineLoop?it.setMode(U.LINE_LOOP):it.setMode(U.LINE_STRIP)}else H.isPoints?it.setMode(U.POINTS):H.isSprite&&it.setMode(U.TRIANGLES);if(H.isBatchedMesh)if(mt.get("WEBGL_multi_draw"))it.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Ot=H._multiDrawStarts,ye=H._multiDrawCounts,Wt=H._multiDrawCount,$e=ge?x.get(ge).bytesPerElement:1,bi=Ce.get(k).currentProgram.getUniforms();for(let Bt=0;Bt<Wt;Bt++)bi.setValue(U,"_gl_DrawID",Bt),it.render(Ot[Bt]/$e,ye[Bt])}else if(H.isInstancedMesh)it.renderInstances(Ee,Mt,H.count);else if(V.isInstancedBufferGeometry){const Ot=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,ye=Math.min(V.instanceCount,Ot);it.renderInstances(Ee,Mt,ye)}else it.render(Ee,Mt)};function yl(S,D,V,k){N!==null&&S.isNodeMaterial&&N.setObject(k,S),vt===!0&&K.setState(S,V,!1),S.transparent===!0&&S.side===Vn&&S.forceSinglePass===!1?(S.side=Kt,S.needsUpdate=!0,fs(S,D,k),S.side=Ni,S.needsUpdate=!0,fs(S,D,k),S.side=Vn):fs(S,D,k)}this.compile=function(S,D,V=null){V===null&&(V=S),N!==null&&N.renderStart(S,D,V),E=Z.get(V),E.init(D),v.push(E),V.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(E.pushLight(H),H.castShadow&&E.pushShadow(H))}),S!==V&&S.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(E.pushLight(H),H.castShadow&&E.pushShadow(H))}),E.setupLights(),N!==null&&N.updateLights(E.state.lightsArray),sn=this.localClippingEnabled,vt=K.init(this.clippingPlanes,sn),vt===!0&&K.setGlobalState(this.clippingPlanes,D),N!==null&&re.render(E.state.shadowsArray,V,D);const k=new Set;return S.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const le=H.material;if(le)if(Array.isArray(le))for(let Se=0;Se<le.length;Se++){const ce=le[Se];yl(ce,V,D,H),k.add(ce)}else yl(le,V,D,H),k.add(le)}),E=v.pop(),N!==null&&N.renderEnd(),k},this.compileAsync=function(S,D,V=null){const k=this.compile(S,D,V);return new Promise(H=>{function le(){if(k.forEach(function(Se){const ge=Ce.get(Se).currentProgram;(ge===void 0||ge.isReady())&&k.delete(Se)}),k.size===0){H(S);return}setTimeout(le,10)}mt.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let ua=null;function Eh(S){ua&&ua(S)}function El(){Ei.stop()}function bl(){Ei.start()}const Ei=new $u;Ei.setAnimationLoop(Eh),typeof self<"u"&&Ei.setContext(self),this.setAnimationLoop=function(S){ua=S,ne.setAnimationLoop(S),S===null?Ei.stop():Ei.start()},ne.addEventListener("sessionstart",El),ne.addEventListener("sessionend",bl),this.render=function(S,D){if(D!==void 0&&D.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;N!==null&&N.renderStart(S,D);const V=ne.enabled===!0&&ne.isPresenting===!0,k=F!==null&&(Y===null||V)&&F.begin(w,Y);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),S.isScene===!0&&S.onBeforeRender(w,S,D,Y),E=Z.get(S,v.length),E.init(D),E.state.textureUnits=De.getTextureUnits(),v.push(E),pt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?Ut.setFromArrayCamera(D):Xe.setFromProjectionMatrix(pt,bn,D.reversedDepth),sn=this.localClippingEnabled,vt=K.init(this.clippingPlanes,sn),T=oe.get(S,m.length),T.init(),m.push(T),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const Se=w.xr.getDepthSensingMesh();Se!==null&&ha(Se,D,-1/0,w.sortObjects)}ha(S,D,0,w.sortObjects),T.finish(),N!==null&&N.updateLights(E.state.lightsArray),w.sortObjects===!0&&T.sort(Ne,bt),rn=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,rn&&Me.addToRenderList(T,S),this.info.autoReset===!0&&this.info.reset(),vt===!0&&K.beginShadows();const H=E.state.shadowsArray;if(re.render(H,S,D),vt===!0&&K.endShadows(),(k&&F.hasRenderPass())===!1){const Se=T.opaque,ce=T.transmissive;if(E.setupLights(),D.isArrayCamera){const ge=D.cameras;if(ce.length>0)for(let Ae=0,Le=ge.length;Ae<Le;Ae++){const qe=ge[Ae];Tl(Se,ce,S,qe)}rn&&Me.render(S);for(let Ae=0,Le=ge.length;Ae<Le;Ae++){const qe=ge[Ae];Al(T,S,qe,qe.viewport)}}else ce.length>0&&Tl(Se,ce,S,D),rn&&Me.render(S),Al(T,S,D)}Y!==null&&I===0&&(De.updateMultisampleRenderTarget(Y),De.updateRenderTargetMipmap(Y)),k&&F.end(w),S.isScene===!0&&S.onAfterRender(w,S,D),ue.resetDefaultState(),W=-1,j=null,v.pop(),v.length>0?(E=v[v.length-1],De.setTextureUnits(E.state.textureUnits),vt===!0&&K.setGlobalState(w.clippingPlanes,E.state.camera)):E=null,m.pop(),m.length>0?T=m[m.length-1]:T=null,N!==null&&N.renderEnd()};function ha(S,D,V,k){if(S.visible===!1)return;if(S.layers.test(D.layers)){if(S.isGroup)V=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(D);else if(S.isLight)E.pushLight(S),S.castShadow&&E.pushShadow(S);else if(S.isSprite){const Se=D.isArrayCamera?Ut:Xe;if(!S.frustumCulled||S.intersectsFrustum(Se)){k&&Nt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(pt);const ce=ee.update(S),ge=S.material;ge.visible&&T.push(S,ce,ge,V,Nt.z,null,D)}}else if(S.isMesh||S.isLine||S.isPoints){const Se=D.isArrayCamera?Ut:Xe;if(!S.frustumCulled||S.intersectsFrustum(Se)){const ce=ee.update(S),ge=S.material;if(k&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Nt.copy(S.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),Nt.copy(ce.boundingSphere.center)),Nt.applyMatrix4(S.matrixWorld).applyMatrix4(pt)),Array.isArray(ge)){const Ae=ce.groups;for(let Le=0,qe=Ae.length;Le<qe;Le++){const Ee=Ae[Le],Ve=ge[Ee.materialIndex];Ve&&Ve.visible&&T.push(S,ce,Ve,V,Nt.z,Ee,D)}}else ge.visible&&T.push(S,ce,ge,V,Nt.z,null,D)}}}const le=S.children;for(let Se=0,ce=le.length;Se<ce;Se++)ha(le[Se],D,V,k)}function Al(S,D,V,k){const{opaque:H,transmissive:le,transparent:Se}=S;E.setupLightsView(V),vt===!0&&K.setGlobalState(w.clippingPlanes,V),k&&ae.viewport(_e.copy(k)),H.length>0&&$s(H,D,V),le.length>0&&$s(le,D,V),Se.length>0&&$s(Se,D,V),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function Tl(S,D,V,k){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[k.id]===void 0){const Ee=mt.has("EXT_color_buffer_half_float")||mt.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[k.id]=new In(1,1,{generateMipmaps:!0,type:Ee?Nn:en,minFilter:os,samples:Math.max(4,gt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ze.workingColorSpace})}const le=E.state.transmissionRenderTarget[k.id],Se=k.viewport||_e;le.setSize(Se.z*w.transmissionResolutionScale,Se.w*w.transmissionResolutionScale);const ce=w.getRenderTarget(),ge=w.getActiveCubeFace(),Ae=w.getActiveMipmapLevel();w.setRenderTarget(le),w.getClearColor($),pe=w.getClearAlpha(),pe<1&&w.setClearColor(16777215,.5),w.clear(),rn&&Me.render(V);const Le=w.toneMapping;w.toneMapping=$n;const qe=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),E.setupLightsView(k),vt===!0&&K.setGlobalState(w.clippingPlanes,k),$s(S,V,k),De.updateMultisampleRenderTarget(le),De.updateRenderTargetMipmap(le),mt.has("WEBGL_multisampled_render_to_texture")===!1){let Ee=!1;for(let Ve=0,Mt=D.length;Ve<Mt;Ve++){const rt=D[Ve],{object:it,geometry:Ot,material:ye,group:Wt}=rt;if(ye.side===Vn&&it.layers.test(k.layers)){const $e=ye.side;ye.side=Kt,ye.needsUpdate=!0,Rl(it,V,k,Ot,ye,Wt),ye.side=$e,ye.needsUpdate=!0,Ee=!0}}Ee===!0&&(De.updateMultisampleRenderTarget(le),De.updateRenderTargetMipmap(le))}w.setRenderTarget(ce,ge,Ae),w.setClearColor($,pe),qe!==void 0&&(k.viewport=qe),w.toneMapping=Le}function $s(S,D,V){const k=D.isScene===!0?D.overrideMaterial:null;for(let H=0,le=S.length;H<le;H++){const Se=S[H],{object:ce,geometry:ge,group:Ae}=Se;let Le=Se.material;Le.allowOverride===!0&&k!==null&&(Le=k),ce.layers.test(V.layers)&&Rl(ce,D,V,ge,Le,Ae)}}function Rl(S,D,V,k,H,le){N!==null&&H.isNodeMaterial&&N.setObject(S,H),S.onBeforeRender(w,D,V,k,H,le),S.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),H.onBeforeRender(w,D,V,k,S,le),H.transparent===!0&&H.side===Vn&&H.forceSinglePass===!1?(H.side=Kt,H.needsUpdate=!0,w.renderBufferDirect(V,D,k,H,S,le),H.side=Ni,H.needsUpdate=!0,w.renderBufferDirect(V,D,k,H,S,le),H.side=Vn):w.renderBufferDirect(V,D,k,H,S,le),S.onAfterRender(w,D,V,k,H,le)}function wl(S){let D=0;for(const V of S)V.texture!==null&&D++;return D}function fs(S,D,V){D.isScene!==!0&&(D=$t);const k=Ce.get(S),H=E.state.lights,le=E.state.shadowsArray,Se=H.state.version,ce=J.getParameters(S,H.state,le,D,V,E.state.lightProbeGridArray),ge=J.getProgramCacheKey(ce);let Ae=k.programs;k.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?D.environment:null,k.fog=D.fog;const Le=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;k.envMap=R.get(S.envMap||k.environment,Le),k.envMapRotation=k.environment!==null&&S.envMap===null?D.environmentRotation:S.envMapRotation,Ae===void 0&&(S.addEventListener("dispose",ke),Ae=new Map,k.programs=Ae,k.programVariants=new Map);let qe=Ae.get(ge);if(qe!==void 0){if(k.currentProgram===qe&&k.lightsStateVersion===Se)return Fl(S,ce),qe}else ce.uniforms=J.getUniforms(S),N!==null&&S.isNodeMaterial&&N.build(S,V,ce),S.onBeforeCompile(ce,w),qe=J.acquireProgram(ce,ge),Ae.set(ge,qe),k.uniforms=ce.uniforms;const Ee=k.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ee.clippingPlanes=K.uniform),Fl(S,ce),k.needsLights=Rh(S),k.lightsStateVersion=Se,k.needsLights&&(Ee.ambientLightColor.value=H.state.ambient,Ee.sunLights.value=H.state.sun,Ee.sunLightShadows.value=H.state.sunShadow,Ee.directionalLights.value=H.state.directional,Ee.directionalLightShadows.value=H.state.directionalShadow,Ee.spotLights.value=H.state.spot,Ee.spotLightShadows.value=H.state.spotShadow,Ee.rectAreaLights.value=H.state.rectArea,Ee.ltc_1.value=H.state.rectAreaLTC1,Ee.ltc_2.value=H.state.rectAreaLTC2,Ee.pointLights.value=H.state.point,Ee.pointLightShadows.value=H.state.pointShadow,Ee.hemisphereLights.value=H.state.hemi,Ee.sunShadowMatrix.value=H.state.sunShadowMatrix,Ee.sunShadowCascade.value=H.state.sunShadowCascade,Ee.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ee.spotLightMatrix.value=H.state.spotLightMatrix,Ee.spotLightMap.value=H.state.spotLightMap,Ee.pointShadowMatrix.value=H.state.pointShadowMatrix),k.numLightProbeGrids=wl(E.state.lightProbeGridArray),k.currentProgram=qe,k.uniformsList=null,qe}function bh(S,D,V,k,H){const le=Ce.get(S),Se=le.currentProgram.id+","+k+","+H;let ce=le.programVariants.get(Se);return ce===void 0?(ce=fs(S,D,V),le.programVariants.set(Se,ce)):(le.currentProgram=ce,le.uniformsList=null,le.outputColorSpace=k,le.toneMapping=H),ce}function Cl(S){if(S.uniformsList===null){const D=S.currentProgram.getUniforms();S.uniformsList=kr.seqWithValue(D.seq,S.uniforms)}return S.uniformsList}function Fl(S,D){const V=Ce.get(S);V.outputColorSpace=D.outputColorSpace,V.batching=D.batching,V.batchingColor=D.batchingColor,V.instancing=D.instancing,V.instancingColor=D.instancingColor,V.instancingMorph=D.instancingMorph,V.skinning=D.skinning,V.morphTargets=D.morphTargets,V.morphNormals=D.morphNormals,V.morphColors=D.morphColors,V.morphTargetsCount=D.morphTargetsCount,V.numClippingPlanes=D.numClippingPlanes,V.numIntersection=D.numClipIntersection,V.vertexAlphas=D.vertexAlphas,V.vertexTangents=D.vertexTangents,V.toneMapping=D.toneMapping}function Ah(S,D,V,k,H){D.isScene!==!0&&(D=$t),De.resetTextureUnits();const le=D.fog,Se=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?D.environment:null,ce=Y===null?w.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Ze.workingColorSpace,ge=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Ae=R.get(k.envMap||Se,ge),Le=k.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,qe=!!V.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ee=!!V.morphAttributes.position,Ve=!!V.morphAttributes.normal,Mt=!!V.morphAttributes.color;let rt=$n;k.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(rt=w.toneMapping);const it=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Ot=it!==void 0?it.length:0,ye=Ce.get(k),Wt=E.state.lights;if(vt===!0&&(sn===!0||S!==j)){const ct=S===j&&k.id===W;K.setState(k,S,ct)}let $e=!1,bi=!1;k.version===ye.__version?ye.needsLights&&ye.lightsStateVersion!==Wt.state.version||H.isBatchedMesh&&ye.batching===!1||!H.isBatchedMesh&&ye.batching===!0||H.isBatchedMesh&&ye.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&ye.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&ye.instancing===!1||!H.isInstancedMesh&&ye.instancing===!0||H.isSkinnedMesh&&ye.skinning===!1||!H.isSkinnedMesh&&ye.skinning===!0||H.isInstancedMesh&&ye.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&ye.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&ye.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&ye.instancingMorph===!1&&H.morphTexture!==null||ye.envMap!==Ae||k.fog===!0&&ye.fog!==le||ye.numClippingPlanes!==void 0&&(ye.numClippingPlanes!==K.numPlanes||ye.numIntersection!==K.numIntersection)||ye.vertexAlphas!==Le||ye.vertexTangents!==qe||ye.morphTargets!==Ee||ye.morphNormals!==Ve||ye.morphColors!==Mt||ye.morphTargetsCount!==Ot||ye.numLightProbeGrids!==wl(E.state.lightProbeGridArray)?$e=!0:(ye.outputColorSpace!==ce||ye.toneMapping!==rt)&&(bi=!0):($e=!0,ye.__version=k.version);let Bt=ye.currentProgram;($e===!0||bi===!0)&&(Bt=bi===!0?bh(k,D,H,ce,rt):fs(k,D,H),N&&k.isNodeMaterial&&N.onUpdateProgram(k,Bt,ye));let Qs=!1,ii=!1,Ai=!1;const Ke=Bt.getUniforms(),Pt=ye.uniforms;if(ae.useProgram(Bt.program)&&(Qs=!0,ii=!0,Ai=!0),k.id!==W&&(W=k.id,ii=!0),Qs||j!==S){ae.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Ke.setValue(U,"projectionMatrix",S.projectionMatrix),Ke.setValue(U,"viewMatrix",S.matrixWorldInverse);const wt=Ke.map.cameraPosition;wt!==void 0&&wt.setValue(U,gn.setFromMatrixPosition(S.matrixWorld)),gt.logarithmicDepthBuffer&&Ke.setValue(U,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Ke.setValue(U,"isOrthographic",S.isOrthographicCamera===!0),j!==S&&(j=S,ii=!0,Ai=!0)}if(ye.needsLights&&(Wt.state.sunShadowMap.length>0&&Ke.setValue(U,"sunShadowMap",Wt.state.sunShadowMap,De),Wt.state.directionalShadowMap.length>0&&Ke.setValue(U,"directionalShadowMap",Wt.state.directionalShadowMap,De),Wt.state.spotShadowMap.length>0&&Ke.setValue(U,"spotShadowMap",Wt.state.spotShadowMap,De),Wt.state.pointShadowMap.length>0&&Ke.setValue(U,"pointShadowMap",Wt.state.pointShadowMap,De)),H.isSkinnedMesh){Ke.setOptional(U,H,"bindMatrix"),Ke.setOptional(U,H,"bindMatrixInverse");const ct=H.skeleton;ct&&(ct.boneTexture===null&&ct.computeBoneTexture(),Ke.setValue(U,"boneTexture",ct.boneTexture,De))}H.isBatchedMesh&&(Ke.setOptional(U,H,"batchingTexture"),Ke.setValue(U,"batchingTexture",H._matricesTexture,De),Ke.setOptional(U,H,"batchingIdTexture"),Ke.setValue(U,"batchingIdTexture",H._indirectTexture,De),Ke.setOptional(U,H,"batchingColorTexture"),H._colorsTexture!==null&&Ke.setValue(U,"batchingColorTexture",H._colorsTexture,De));const vn=V.morphAttributes;if((vn.position!==void 0||vn.normal!==void 0||vn.color!==void 0)&&C.update(H,V,Bt),(ii||ye.receiveShadow!==H.receiveShadow)&&(ye.receiveShadow=H.receiveShadow,Ke.setValue(U,"receiveShadow",H.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&D.environment!==null&&(Pt.envMapIntensity.value=D.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=H_()),ii){if(Ke.setValue(U,"toneMappingExposure",w.toneMappingExposure),ye.needsLights&&Th(Pt,Ai),le&&k.fog===!0&&se.refreshFogUniforms(Pt,le),se.refreshMaterialUniforms(Pt,k,me,Re,E.state.transmissionRenderTarget[S.id]),ye.needsLights&&ye.numLightProbeGrids>0){const ct=b;let wt=0;for(const Tn of E.state.lightProbeGridArray)Tn.texture!==null&&(ct.textures[wt]=Tn.texture,ct.min[wt]=Tn.boundingBox.min,ct.max[wt]=Tn.boundingBox.max,ct.resolution[wt]=Tn.resolution,ct.intensity[wt]=Tn.intensity,wt++);for(const Tn in ct)ct[Tn].length=wt;Pt.probesSH.value=ct.textures,Pt.probesMin.value=ct.min,Pt.probesMax.value=ct.max,Pt.probesResolution.value=ct.resolution,Pt.probesIntensity.value=ct.intensity}kr.upload(U,Cl(ye),Pt,De)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(kr.upload(U,Cl(ye),Pt,De),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Ke.setValue(U,"center",H.center),Ke.setValue(U,"modelViewMatrix",H.modelViewMatrix),Ke.setValue(U,"normalMatrix",H.normalMatrix),Ke.setValue(U,"modelMatrix",H.matrixWorld),k.uniformsGroups!==void 0){const ct=k.uniformsGroups;for(let wt=0,Tn=ct.length;wt<Tn;wt++){const Pl=ct[wt];he.update(Pl,Bt),he.bind(Pl,Bt)}}return Bt}function Th(S,D){S.ambientLightColor.needsUpdate=D,S.sunLights.needsUpdate=D,S.sunLightShadows.needsUpdate=D,S.directionalLights.needsUpdate=D,S.directionalLightShadows.needsUpdate=D,S.pointLights.needsUpdate=D,S.pointLightShadows.needsUpdate=D,S.spotLights.needsUpdate=D,S.spotLightShadows.needsUpdate=D,S.rectAreaLights.needsUpdate=D,S.hemisphereLights.needsUpdate=D}function Rh(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return Q},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(S,D,V){const k=Ce.get(S);k.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Ce.get(S.texture).__webglTexture=D,Ce.get(S.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:V,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,D){const V=Ce.get(S);V.__webglFramebuffer=D,V.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(S,D=0,V=0){Y=S,Q=D,I=V;let k=null,H=!1,le=!1;if(S){const ce=Ce.get(S);if(ce.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(U.FRAMEBUFFER,ce.__webglFramebuffer),_e.copy(S.viewport),ve.copy(S.scissor),We=S.scissorTest,ae.viewport(_e),ae.scissor(ve),ae.setScissorTest(We),W=-1;return}else if(ce.__webglFramebuffer===void 0)De.setupRenderTarget(S);else if(ce.__hasExternalTextures)De.rebindTextures(S,Ce.get(S.texture).__webglTexture,Ce.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Le=S.depthTexture;if(ce.__boundDepthTexture!==Le){if(Le!==null&&Ce.has(Le)&&(S.width!==Le.image.width||S.height!==Le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(S)}}const ge=S.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(le=!0);const Ae=Ce.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ae[D])?k=Ae[D][V]:k=Ae[D],H=!0):S.samples>0&&De.useMultisampledRTT(S)===!1?k=Ce.get(S).__webglMultisampledFramebuffer:Array.isArray(Ae)?k=Ae[V]:k=Ae,_e.copy(S.viewport),ve.copy(S.scissor),We=S.scissorTest}else _e.copy(we).multiplyScalar(me).round(),ve.copy(et).multiplyScalar(me).round(),We=ft;if(V!==0&&(k=P),ae.bindFramebuffer(U.FRAMEBUFFER,k)&&ae.drawBuffers(S,k),ae.viewport(_e),ae.scissor(ve),ae.setScissorTest(We),H){const ce=Ce.get(S.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+D,ce.__webglTexture,V)}else if(le){const ce=D;for(let ge=0;ge<S.textures.length;ge++){const Ae=Ce.get(S.textures[ge]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ge,Ae.__webglTexture,V,ce)}}else if(S!==null&&V!==0){const ce=Ce.get(S.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ce.__webglTexture,V)}W=-1};function Ll(S){const D=Ce.get(S);return(D.__readFormat!==S.format||D.__readType!==S.type)&&(D.__readFormat=S.format,D.__readType=S.type,D.__formatReadable=gt.textureFormatReadable(S.format),D.__typeReadable=gt.textureTypeReadable(S.type)),D}this.readRenderTargetPixels=function(S,D,V,k,H,le,Se,ce=0){if(!(S&&S.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=Ce.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Se!==void 0&&(ge=ge[Se]),Array.isArray(ge)&&(ge=ge[0]),ge){const Ae=ae.getBoundFramebuffer(U.READ_FRAMEBUFFER);ae.bindFramebuffer(U.READ_FRAMEBUFFER,ge);try{const Le=S.textures[ce],qe=Le.format,Ee=Le.type;S.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ce);const Ve=Ll(Le);if(Ve.__formatReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ve.__typeReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=S.width-k&&V>=0&&V<=S.height-H&&U.readPixels(D,V,k,H,ie.convert(qe),ie.convert(Ee),le)}finally{ae.bindFramebuffer(U.READ_FRAMEBUFFER,Ae)}}},this.readRenderTargetPixelsAsync=async function(S,D,V,k,H,le,Se,ce=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=Ce.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Se!==void 0&&(ge=ge[Se]),Array.isArray(ge)&&(ge=ge[0]),ge)if(D>=0&&D<=S.width-k&&V>=0&&V<=S.height-H){const Ae=ae.getBoundFramebuffer(U.READ_FRAMEBUFFER);ae.bindFramebuffer(U.READ_FRAMEBUFFER,ge);const Le=S.textures[ce],qe=Le.format,Ee=Le.type;S.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ce);const Ve=Ll(Le);if(Ve.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ve.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Mt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Mt),U.bufferData(U.PIXEL_PACK_BUFFER,le.byteLength,U.STREAM_READ),U.readPixels(D,V,k,H,ie.convert(qe),ie.convert(Ee),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(U.READ_FRAMEBUFFER,Ae);const rt=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await sf(U,rt,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Mt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,le),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(Mt),U.deleteSync(rt),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,D=null,V=0){const k=Math.pow(2,-V),H=Math.floor(S.image.width*k),le=Math.floor(S.image.height*k),Se=D!==null?D.x:0,ce=D!==null?D.y:0;De.setTexture2D(S,0),ae.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,V,0,0,Se,ce,H,le),ae.unbindTexture()},this.copyTextureToTexture=function(S,D,V=null,k=null,H=0,le=0){let Se,ce,ge,Ae,Le,qe,Ee,Ve,Mt;const rt=S.isCompressedTexture?S.mipmaps[le]:S.image;if(V!==null)Se=V.max.x-V.min.x,ce=V.max.y-V.min.y,ge=V.isBox3?V.max.z-V.min.z:1,Ae=V.min.x,Le=V.min.y,qe=V.isBox3?V.min.z:0;else{const Ke=Math.pow(2,-H);Se=Math.floor(S.width*Ke),ce=Math.floor(S.height*Ke),S.isDataArrayTexture?ge=rt.depth:S.isData3DTexture?ge=Math.floor(rt.depth*Ke):ge=1,Ae=0,Le=0,qe=0}k!==null?(Ee=k.x,Ve=k.y,Mt=k.z):(Ee=0,Ve=0,Mt=0);const it=ie.convert(D.format),Ot=ie.convert(D.type);let ye;D.isData3DTexture?(De.setTexture3D(D,0),ye=U.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(De.setTexture2DArray(D,0),ye=U.TEXTURE_2D_ARRAY):(De.setTexture2D(D,0),ye=U.TEXTURE_2D),ae.activeTexture(U.TEXTURE0),ae.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,D.flipY),ae.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ae.pixelStorei(U.UNPACK_ALIGNMENT,D.unpackAlignment);const Wt=ae.getParameter(U.UNPACK_ROW_LENGTH),$e=ae.getParameter(U.UNPACK_IMAGE_HEIGHT),bi=ae.getParameter(U.UNPACK_SKIP_PIXELS),Bt=ae.getParameter(U.UNPACK_SKIP_ROWS),Qs=ae.getParameter(U.UNPACK_SKIP_IMAGES);ae.pixelStorei(U.UNPACK_ROW_LENGTH,rt.width),ae.pixelStorei(U.UNPACK_IMAGE_HEIGHT,rt.height),ae.pixelStorei(U.UNPACK_SKIP_PIXELS,Ae),ae.pixelStorei(U.UNPACK_SKIP_ROWS,Le),ae.pixelStorei(U.UNPACK_SKIP_IMAGES,qe);const ii=S.isDataArrayTexture||S.isData3DTexture,Ai=D.isDataArrayTexture||D.isData3DTexture;if(S.isDepthTexture){const Ke=Ce.get(S),Pt=Ce.get(D),vn=Ce.get(Ke.__renderTarget),ct=Ce.get(Pt.__renderTarget);ae.bindFramebuffer(U.READ_FRAMEBUFFER,vn.__webglFramebuffer),ae.bindFramebuffer(U.DRAW_FRAMEBUFFER,ct.__webglFramebuffer);for(let wt=0;wt<ge;wt++)ii&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ce.get(S).__webglTexture,H,qe+wt),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ce.get(D).__webglTexture,le,Mt+wt)),U.blitFramebuffer(Ae,Le,Ae+Se,Le+ce,Ee,Ve,Ee+Se,Ve+ce,U.DEPTH_BUFFER_BIT,U.NEAREST);ae.bindFramebuffer(U.READ_FRAMEBUFFER,null),ae.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(H!==0||S.isRenderTargetTexture||Ce.has(S)){const Ke=Ce.get(S),Pt=Ce.get(D);ae.bindFramebuffer(U.READ_FRAMEBUFFER,O),ae.bindFramebuffer(U.DRAW_FRAMEBUFFER,G);for(let vn=0;vn<ge;vn++)ii?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ke.__webglTexture,H,qe+vn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ke.__webglTexture,H),Ai?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pt.__webglTexture,le,Mt+vn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Pt.__webglTexture,le),H!==0?U.blitFramebuffer(Ae,Le,Ae+Se,Le+ce,Ee,Ve,Ee+Se,Ve+ce,U.COLOR_BUFFER_BIT,U.NEAREST):Ai?U.copyTexSubImage3D(ye,le,Ee,Ve,Mt+vn,Ae,Le,Se,ce):U.copyTexSubImage2D(ye,le,Ee,Ve,Ae,Le,Se,ce);ae.bindFramebuffer(U.READ_FRAMEBUFFER,null),ae.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Ai?S.isDataTexture||S.isData3DTexture?U.texSubImage3D(ye,le,Ee,Ve,Mt,Se,ce,ge,it,Ot,rt.data):D.isCompressedArrayTexture?U.compressedTexSubImage3D(ye,le,Ee,Ve,Mt,rt.width,rt.height,ge,it,rt.data):U.texSubImage3D(ye,le,Ee,Ve,Mt,Se,ce,ge,it,Ot,rt):S.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,le,Ee,Ve,Se,ce,it,Ot,rt.data):S.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,le,Ee,Ve,rt.width,rt.height,it,rt.data):U.texSubImage2D(U.TEXTURE_2D,le,Ee,Ve,Se,ce,it,Ot,rt);ae.pixelStorei(U.UNPACK_ROW_LENGTH,Wt),ae.pixelStorei(U.UNPACK_IMAGE_HEIGHT,$e),ae.pixelStorei(U.UNPACK_SKIP_PIXELS,bi),ae.pixelStorei(U.UNPACK_SKIP_ROWS,Bt),ae.pixelStorei(U.UNPACK_SKIP_IMAGES,Qs),le===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&U.generateMipmap(ye),ae.unbindTexture()},this.initRenderTarget=function(S){Ce.get(S).__webglFramebuffer===void 0&&De.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?De.setTextureCube(S,0):S.isData3DTexture?De.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?De.setTexture2DArray(S,0):De.setTexture2D(S,0),ae.unbindTexture()},this.resetState=function(){Q=0,I=0,Y=null,ae.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}const Xn=Math.PI/180,zr=2*Math.PI,W_=["red","green","blue","amber"],Rr=260,Xo={red:new Be(yt.red.main),green:new Be(yt.green.main),blue:new Be(yt.blue.main),amber:new Be(yt.amber.main)};for(const n of Object.values(Xo))n.convertLinearToSRGB();function X_(){return new yi({lights:!0,uniforms:Xu.clone(fe.lights),vertexShader:`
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
        vec2 spot = vec2(abs(local.x) - .22, local.y - .263);
        sheen += .2 * (1. - smoothstep(.001, .01, dot(spot * vec2(.7, 1.45), spot)))
                  * smoothstep(.3, .45, local.z) * step(local.x, 0.);
        vec3 rgb = tint * (.94 + .23 * local.y - .15 * edge);
        rgb = mix(rgb, vec3(1., .99, .92), .59 * gleam + sheen);
        gl_FragColor = vec4(rgb, 1.);
      }`})}function q_(){const n=[],e=[],t=[],i=new z,s=new z;function r(l,o,u){i.subVectors(n[o],n[l]),s.subVectors(n[u],n[l]),i.cross(s).dot(n[l])>0?t.push(l,o,u):t.push(l,u,o)}function a(l,o,u,d){r(l,o,u),r(u,o,d)}for(let l=0;l<8;l++){const o=new z(l&1?1:-1,l&2?1:-1,l&4?1:-1);for(let u=0;u<3;u++){const d=new z().setComponent(u,o.getComponent(u));n.push(o.clone().multiplyScalar(.37).addScaledVector(d,.095)),e.push(d.x,d.y,d.z)}r(l*3,l*3+1,l*3+2)}for(let l=0;l<3;l++){const o=(l+1)%3,u=(l+2)%3;for(let d=0;d<8;d++){if(!(d&1<<l)){const h=d|1<<l;a(d*3+o,d*3+u,h*3+o,h*3+u)}if(!(d&(1<<o|1<<u))){const h=d*3+l,f=h+3*(1<<o),_=3*(1<<u);a(h,f,h+_,f+_)}}}const c=new mn;return c.setAttribute("position",new _t(n.flatMap(l=>l.toArray()),3)),c.setAttribute("normal",new _t(e,3)),c.setIndex(t),c}function Xc(n){const e=document.createElement("canvas");e.width=e.height=n?128:512;const t=e.getContext("2d");t.scale(e.width/512,e.height/512),t.translate(256,256);const i=t.createRadialGradient(0,0,0,0,0,256);if(n)i.addColorStop(0,"#75331599"),i.addColorStop(.77,"#A1502180"),i.addColorStop(1,"#AF672700");else{t.fillStyle="#FFCB87",t.fillRect(-256,-256,512,512);for(let r=0;r<54;r++){const a=-253+9.5*r;t.lineWidth=r%6?1.8:3,t.strokeStyle=r%3?"#BE672437":"#FFF2B68C",t.beginPath(),t.moveTo(-256,a),t.bezierCurveTo(-80,a+12*Math.sin(r*.8),57,a-9,256,a),t.stroke(),r%5===0&&(t.beginPath(),t.ellipse(Math.sin(r)*156,a+4,23,2.8,0,0,zr),t.stroke())}for(const[r,a,c]of[[245,22,"#DF8B46"],[245,16,"#FFDB91"],[237,4,"#FFF3C5"],[230,4,"#B96A36"],[221,3,"#FFF6C8"],[199,2,"#D79154"]])t.beginPath(),t.arc(0,0,r,0,zr),t.strokeStyle=c,t.lineWidth=a,t.stroke();for(let r=0;r<36;r++)t.rotate(zr/36),t.fillStyle=r%3?"#D18748":"#FFF1C3",t.fillRect(-2,205,4,r%3?7:12);i.addColorStop(0,"#7A34179C"),i.addColorStop(.54,"#84360D60"),i.addColorStop(.83,"#A5541800")}t.fillStyle=i,t.fillRect(-256,-256,512,512);const s=new Uf(e);return s.colorSpace=jt,s}function Y_(){const n=new Pi,e=new ll(1,96).rotateX(-Math.PI/2);n.add(new Yt(e,new Ts({map:Xc(!1)})));function t(l,o,u,d,h){const f=new Yt(new cl(l,o,d,96,1,!0),new qu({color:h,roughness:.62}));f.position.y=u-d/2,n.add(f)}t(1,1.005,0,.035,16760179),t(1.005,.995,-.035,.072,14515e3),t(.995,.96,-.107,.032,10768935);const i=new Pi,s=new Yt(e,new Ts({map:Xc(!0),transparent:!0,depthWrite:!1}));s.position.set(-.025,-.14,-.015),s.scale.setScalar(1.18),i.add(n,s);function r(l,o,u,d){const h=new Yt(new ul(l,o,64,1,-142*Xn,104*Xn),new Ts({color:u}));return h.rotation.x=-Math.PI/2,h.position.y=d,i.add(h),h}r(.887,1.024,16158999,.006),r(.9,1.012,16766262,.01);const a=r(.927,.99,16776928,.014);a.material.transparent=!0;const c=new ra(1,12,8);for(const l of[-52,0,52]){const o=new Yt(c,new Ts({color:16776939}));o.position.set(.96*Math.sin(l*Xn),.021,.96*Math.cos(l*Xn)),o.scale.set(.037,.033,.037),i.add(o)}return{base:i,wood:n,light:a}}function Ya(n,e,t){const i=new Df(n,e,t);return i.frustumCulled=!1,i.instanceMatrix.setUsage(ql),i.setColorAt(0,new Be),i.instanceColor.setUsage(ql),i.count=0,i}function Za(n,e){n.count=e,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0}class Z_{constructor(){q(this,"position",new z);q(this,"velocity",new z);q(this,"spin",new z);q(this,"tint",new Be);q(this,"age",0);q(this,"life",0);q(this,"size",0)}}class K_{constructor(){q(this,"canvas",document.getElementById("voxel-3d-canvas"));q(this,"scene",new yf);q(this,"camera",new En(25,1,.1,120));q(this,"table",Y_());q(this,"sculpture",new Pi);q(this,"candy",X_());q(this,"cube",q_());q(this,"blocks",Ya(this.cube,this.candy,520));q(this,"debris",Ya(this.cube,this.candy,Rr));q(this,"caps",Ya(new ra(1,12,8),new qu({roughness:.3,metalness:.04}),96));q(this,"pool",Array.from({length:Rr},()=>new Z_));q(this,"matrix",new st);q(this,"rotation",new zi);q(this,"angles",new ei);q(this,"vector",new z);q(this,"scale",new z);q(this,"tint",new Be);q(this,"index",new Map);q(this,"masks",new Uint8Array(520));q(this,"renderer");q(this,"lost",!1);q(this,"grid");q(this,"next",0);q(this,"remaining",-1);q(this,"pitch",24*Xn);q(this,"pitchTarget",this.pitch);q(this,"radius",0);q(this,"floor",0);q(this,"impulse",0);q(this,"frameDirty",!0);q(this,"lowPower",!1);q(this,"slowTime",0);q(this,"stillTime",0);const e=new Hf(16775920,15978408,1.15),t=new yc(16775403,1.25);t.position.set(6,12,10);const i=new yc(14677247,.45);i.position.set(-8,6,-6),this.scene.add(e,t,i,this.table.base,this.sculpture,this.debris),this.sculpture.add(this.blocks,this.caps);const s={alpha:!0,antialias:!0,preserveDrawingBuffer:!1,desynchronized:!0};try{const r=this.canvas.getContext("webgl2",s);r&&(this.renderer=new V_({canvas:this.canvas,context:r,...s}))}catch{}this.canvas.addEventListener("webglcontextlost",r=>{r.preventDefault(),this.lost=!0}),this.canvas.addEventListener("webglcontextrestored",()=>{this.lost=!1,this.frameDirty=!0})}isWebGLActive(){return!!this.renderer&&!this.lost}reset(e){this.grid=new Zo(e.golemVoxels,e.bounds3d),this.index.clear(),this.radius=0,this.floor=e.bounds3d.minY-.465;for(const t of e.golemVoxels)this.index.set(t.id,t),t.gy===e.bounds3d.minY&&(this.radius=Math.max(this.radius,this.extent(t)));this.radius=Math.max(this.radius*1.13,(e.bounds3d.maxY-e.bounds3d.minY+1)*.5),this.table.base.scale.setScalar(this.radius),this.table.base.position.y=this.floor,this.sculpture.position.y=this.floor,this.pitchTarget=this.pitch=24*Xn,this.impulse=this.next=0,this.remaining=-1,this.debris.count=0;for(const t of this.pool)t.life=0;this.stillTime=0,this.frameDirty=!0}resize(e,t){const i=Math.min(window.devicePixelRatio||1,1.5),s=t&&this.lowPower?Math.min(i,Math.max(.75,400/Math.max(e.w,e.h))):i,r=Math.round(e.w*s),a=Math.round(e.h*s);(this.canvas.width!==r||this.canvas.height!==a)&&this.renderer?.setSize(r,a,!1)}extent(e){return Math.hypot(Math.abs(e.gx-this.grid.cx)+.5,Math.abs(e.gz-this.grid.cz)+.5)}adjustPitch(e){this.pitchTarget=Math.max(15*Xn,Math.min(38*Xn,this.pitchTarget+e))}frame(e,t,i){const s=e.bounds3d.maxY-e.bounds3d.minY+1,r=this.floor+s/2,a=s*3.25,c=Math.sin(this.pitch),l=Math.cos(this.pitch);let o=0,u=-1/0,d=1/0;const h=(p,g)=>{const y=p-r,A=a-c*y,b=A-l*g,T=A+l*g,E=(l*y-c*g)/b,m=(l*y+c*g)/T;o=Math.max(o,g/Math.sqrt(b*T)),u=Math.max(u,E,m),d=Math.min(d,E,m)};for(const p of e.golemVoxels){const g=this.extent(p),y=p.accent==="flame"||p.accent==="cherry"?1.55:.5;h(p.gy+y,g),h(p.gy-.5,g)}h(this.floor,this.radius*1.03),h(this.floor-this.radius*.14,this.radius);const f=t.h-i,_=Math.min(t.w*.456/o,f*.942/(u-d)),M=this.camera;M.position.set(0,r+c*a,l*a),M.lookAt(0,r,0),M.aspect=t.w/t.h,M.fov=2*Math.atan(t.h/(2*_))/Xn,M.updateProjectionMatrix(),M.projectionMatrix.elements[9]=((u+d)*_-i)/t.h,M.updateMatrixWorld(),this.frameDirty=!1}world(e,t,i){return this.vector.set(e-this.grid.cx,t-this.floor,i-this.grid.cz).applyMatrix4(this.sculpture.matrixWorld)}projectVoxelToScreen(e,t,i,s){const r=this.world(e,t,i).project(this.camera);return{x:s.x+(1+r.x)*s.w/2,y:s.y+(1-r.y)*s.h/2}}projectById(e,t){const{gx:i,gy:s,gz:r}=this.index.get(e);return this.projectVoxelToScreen(i,s,r,t)}decorate(e,t){const i=(a,c,l,o,u,d,h,f=0)=>{const _=this.caps.count++;this.vector.set(t.gx-this.grid.cx+a,t.gy-this.floor+c,t.gz-this.grid.cz+l),this.rotation.setFromEuler(this.angles.set(0,0,f)),this.matrix.compose(this.vector,this.rotation,this.scale.set(o,u,d)),this.caps.setMatrixAt(_,this.matrix),this.caps.setColorAt(_,this.tint.setHex(h).multiplyScalar(1.85))};switch(t.accent){case"eye":i(0,0,.48,.406,.458,.12,16774102),i(0,0,.54,.34,.4,.22,3676711),i(-.1,.16,.74,.108,.116,.056,16777215),i(.125,-.07,.745,.05,.055,.035,16774343);break;case"nose":for(const a of[-1,1])i(a*.23,-.03,.465,.37,.28,.15,16774102),i(a*.13,-.1,.61,.16,.052,.032,3676711,a*.27);i(0,-.235,.57,.134,.15,.057,16737415),i(0,.11,.635,.247,.165,.16,3676711),i(-.07,.19,.767,.069,.04,.03,16772060);break;case"cheek":i(0,.08,.5,.36,.19,.09,16746390),i(-.12,.14,.58,.09,.04,.02,16766645);break;case"cherry":e.sculptureTheme==="luckycat"?(i(0,0,.52,.46,.46,.31,16760084),i(0,-.07,.81,.28,.045,.036,10048291),i(0,-.16,.8,.075,.1,.055,10048291)):(i(0,.66,0,.45,.4,.43,16717637),i(-.14,.86,.34,.1,.072,.053,16775395),i(.09,1.22,0,.045,.33,.045,7616288,-.4),i(-.13,1.3,0,.32,.13,.13,5360949,-.36));break;case"flame":i(0,.57,0,.044,.18,.044,3676711),i(0,1,0,.306,.51,.3,16741648,-.19),i(-.03,.98,.19,.17,.32,.16,16772697,.16);break;case"sprinkle":e.sculptureTheme==="pineapple"?(i(0,0,.48,.4,.4,.1,16774102),i(0,0,.52,.315,.315,.14,3524095),i(-.13,.1,.648,.074,.074,.03,16777215)):i(0,0,.487,.108,.32,.085,16774102,t.gx*.7);break;case"bill":i(0,.03,.49,.52,.23,.18,16751638);break;default:t.part==="ear"&&t.gy===e.bounds3d.maxY&&t.gz>=0&&i(0,-.03,.48,.285,.35,.074,16751257)}}updateModel(e){const t=e.golemVoxels,i=this.remaining!==e.remainingVoxels;i&&(this.caps.count=0);const s=Fr(e.turntableAngle);let r=0;const a=this.camera.position,c=a.z*s.x+this.grid.cx,l=a.z*s.z+this.grid.cz;for(let o=t.length-1;o>=0;o--){const u=t[o];if(!u.alive)continue;if(i){let T=iu;for(let E=0;E<5;E++)t[this.grid.neighbors[o*6+E]]?.alive&&(T&=~(1<<E));this.masks[o]=T&&this.grid.hasOpening(u,T,t)?T:0,(u.accent||u.part==="ear")&&this.decorate(e,u)}const d=this.grid.neighbors,h=c>=u.gx?2:3,f=a.y>=u.gy?4:5,_=l>=u.gz?0:1,M=d[o*6+h],p=d[o*6+f],g=d[o*6+_];if(t[M]?.alive&&t[p]?.alive&&t[g]?.alive){const T=d[M*6+f];if(t[T]?.alive&&t[d[M*6+_]]?.alive&&t[d[p*6+_]]?.alive&&t[d[T*6+_]]?.alive)continue}this.blocks.setMatrixAt(r,this.matrix.makeTranslation(u.gx-this.grid.cx,u.gy-this.floor,u.gz-this.grid.cz));const y=this.masks[o],b=y&&this.grid.isFrontFacing(u,y,s,t)?1.08:y?1:.86;this.blocks.setColorAt(r++,this.tint.copy(Xo[u.color]).multiplyScalar(b))}Za(this.blocks,r),i&&(Za(this.caps,this.caps.count),this.remaining=e.remainingVoxels)}launch(e,t,i,s,r,a){const c=this.pool[this.next];this.next=(this.next+1)%Rr,c.age=0,c.life=a?1.3:.55+Math.random()*.2,c.size=.42+Math.random()*.26,c.tint.copy(Xo[s]),c.position.set(e,t,i);const l=2.5+Math.random()*3.4;c.velocity.set(Math.sin(r)*l,(a?10:1.4)+Math.random()*3,Math.cos(r)*l),c.spin.set(Math.random()*22-11,Math.random()*22-11,Math.random()*22-11)}fragments(e){let t=0;for(let i=0;i<Rr;i++){const s=this.pool[i];if(s.age>=s.life||(s.age+=e,s.age>=s.life))continue;const r=s.position,a=s.velocity;r.addScaledVector(a,e),r.y-=11*e*e,a.y-=22*e;const c=Math.min(1,(1-s.age/s.life)*2.4),l=s.size*c*c*(3-2*c),o=this.floor+l*.46;r.y<o&&a.y<0&&r.x*r.x+r.z*r.z<this.radius*this.radius&&(r.y=o,a.y*=-.54),this.angles.set(s.spin.x*s.age,s.spin.y*s.age,s.spin.z*s.age),this.rotation.setFromEuler(this.angles),this.debris.setMatrixAt(t,this.matrix.compose(r,this.rotation,this.scale.setScalar(l))),this.debris.setColorAt(t++,s.tint)}(t||this.debris.count)&&Za(this.debris,t)}update(e,t,i,s,r,a){this.pitch!==this.pitchTarget&&(this.pitch+=(this.pitchTarget-this.pitch)*(1-Math.exp(-t*19)),Math.abs(this.pitchTarget-this.pitch)<1e-4&&(this.pitch=this.pitchTarget),this.frameDirty=!0);const c=this.frameDirty||this.remaining!==e.remainingVoxels||this.sculpture.rotation.y!==e.turntableAngle;this.slowTime=Math.max(0,this.slowTime+(t>.036?t:-t)),this.slowTime>.5&&(this.lowPower=!0),this.stillTime=c||this.debris.count?0:this.stillTime+t,this.resize(s,this.stillTime<.16),c&&(this.frameDirty&&this.frame(e,s,r),this.updateModel(e)),this.table.wood.rotation.y=this.sculpture.rotation.y=e.turntableAngle,this.table.light.material.opacity=.74+.26*Math.sin(4.5*a),this.impulse*=Math.exp(-t*20);for(const o of i)o.type==="voxel_shatter"&&(this.impulse=Math.min(1,this.impulse+.72));const l=this.impulse*.012;this.sculpture.scale.set(1+l,1-l*1.5,1+l),this.sculpture.rotation.z=Math.sin(a*43)*l,this.sculpture.updateMatrixWorld();for(const o of i)if(o.type==="voxel_shatter"){const{x:u,y:d,z:h}=this.world(o.gx,o.gy,o.gz),f=Math.atan2(u,h);this.launch(u,d,h,o.color,f-Math.random()*1.35,!1),this.launch(u,d,h,o.color,f+Math.random()*1.35,!1)}else if(o.type==="level_won")for(let u=0;u<84;u++){const d=u*zr/84;this.launch(Math.sin(d)*this.radius*.46,this.floor+.8,Math.cos(d)*this.radius*.46,W_[u%4],d,!0)}this.fragments(t)}draw(e,t,i){if(this.renderer&&!this.lost){this.renderer.render(this.scene,this.camera),e.drawImage(this.canvas,i.x,i.y,i.w,i.h);return}const s=t.golemVoxels.filter(r=>r.alive).map(r=>{const a=this.projectVoxelToScreen(r.gx,r.gy,r.gz,i),c=-this.world(r.gx,r.gy,r.gz).applyMatrix4(this.camera.matrixWorldInverse).z,l=i.h*this.camera.projectionMatrix.elements[5]*.48/c;return{...a,size:l,depth:c,color:yt[r.color]}});for(const{x:r,y:a,size:c,color:l}of s.sort((o,u)=>u.depth-o.depth))e.fillStyle=l.main,e.strokeStyle=l.deep,e.lineWidth=1.5,e.beginPath(),e.roundRect(r-c/2,a-c/2,c,c,c*.15),e.fill(),e.stroke()}}const Li=400,Ss=24,ys=32,Ps=Math.PI*2,$_=.19,Q_=.84,qc=["red","green","blue","amber"],J_={...yt.blue,main:"#BEEFFF",light:"#F5FFFF",dark:"#66BCE5",deep:"#377EA7"};class fl{constructor(){q(this,"age",0);q(this,"life",0);q(this,"x",0);q(this,"y",0);q(this,"color",yt.red)}start(e,t,i,s){this.x=e,this.y=t,this.color=i,this.life=s,this.age=0}}class j_ extends fl{constructor(){super(...arguments);q(this,"kind","juice");q(this,"originX",0);q(this,"originY",0);q(this,"vx",0);q(this,"vy",0);q(this,"bendX",0);q(this,"bendY",0);q(this,"drag",0);q(this,"gravity",0);q(this,"angle",0);q(this,"spin",0);q(this,"size",0)}}class ev extends fl{constructor(){super(...arguments);q(this,"toX",0);q(this,"toY",0)}}class tv extends fl{constructor(){super(...arguments);q(this,"text","");q(this,"tilt",0)}}class nv{constructor(){q(this,"particles",Array.from({length:Li},()=>new j_));q(this,"beams",Array.from({length:Ss},()=>new ev));q(this,"popups",Array.from({length:ys},()=>new tv));q(this,"nextParticle",0);q(this,"nextBeam",0);q(this,"nextPopup",0)}spawn(e,t,i,s,r){const a=this.particles[this.nextParticle];return this.nextParticle=(this.nextParticle+1)%Li,a.start(t,i,s,r),a.kind=e,a.originX=t,a.originY=i,a.angle=Math.random()*Ps,a}emitSandStream(e,t,i,s,r,a=36){const c=i-e,l=s-t,o=Math.hypot(c,l)||1,u=Math.min(Li,Math.floor(a));for(let d=0;d<u;d++){const h=d%3===1,f=this.spawn(h?"foam":"juice",e+Math.random()*12-6,t+Math.random()*12-6,yt[r],.17+Math.random()*.04);f.age=-.11*d/u,f.vx=i-f.x,f.vy=s-f.y;const _=(Math.min(40,o*.25)+Math.random()*14-7)/o;f.bendX=-l*_,f.bendY=c*_,f.size=h?1.25+Math.random()*1.6:2+Math.random()*3.5}}emitVoxelShatter(e,t,i,s=14){this.burst(e,t,yt[i],s,"cube")}emitIceBurst(e,t){this.burst(e,t,J_,24,"ice")}emitKeyBurst(e,t){this.burst(e,t,yt.amber,22,"star")}burst(e,t,i,s,r){const a=Math.min(Li,Math.floor(s)),c=Math.random()*Ps;for(let l=0;l<a;l++){const o=l%3===1,u=r==="cube"&&l%3===2,d=c+(l+Math.random()*.65)*Ps/a,h=(o?185:94)+Math.random()*146,f=this.spawn(o?"spark":u?"splash":r,e,t,i,(o?.135:u?.2:.31)+Math.random()*.2);f.vx=Math.cos(d)*h,f.vy=Math.sin(d)*h-(o?0:70),f.gravity=o||r==="star"?92:670,f.drag=o?4.6:2.8,f.size=o?3+Math.random()*4:u?2+Math.random()*2.5:4+Math.random()*4.2,f.spin=Math.random()*20-10}}emitVictoryBurst(e,t,i,s){for(let r=0;r<144;r++){const a=r%2?1:-1,c=a*(Math.random()*1.1-.19),l=.38+Math.random()*.76,o=this.spawn(r%5===0?"star":"confetti",e+a*i*.31,t+s*.15,yt[qc[r%qc.length]],1.05+Math.random()*.85);o.age=-(r%3)*.085,o.vx=Math.sin(c)*l*i*.87,o.vy=-(Math.cos(c)*l+.23)*s,o.gravity=1.58*s,o.drag=1.45,o.size=2.8+Math.random()*4,o.spin=Math.random()*23-11.5}}emitBeam(e,t,i,s,r){const a=this.beams[this.nextBeam];this.nextBeam=(this.nextBeam+1)%Ss,a.start(e,t,yt[r],$_),a.toX=i,a.toY=s}emitPopup(e,t,i,s){const r=this.popups[this.nextPopup];this.nextPopup=(this.nextPopup+1)%ys,r.start(e,t,yt[s],Q_),r.text=i,r.tilt=Math.random()*.25-.125}update(e){const t=Math.min(e,.05);if(t>0){for(let i=0;i<Li;i++){const s=this.particles[i];if(!(s.age>=s.life)&&(s.age+=t,!(s.age<0||s.age>=s.life)))if(s.kind==="juice"||s.kind==="foam"){const r=s.age/s.life,a=r*(.6+.4*r),c=4*a*(1-a);s.x=s.originX+s.vx*a+s.bendX*c,s.y=s.originY+s.vy*a+s.bendY*c}else{const r=(1-Math.exp(-s.drag*s.age))/s.drag;s.x=s.originX+s.vx*r,s.y=s.originY+s.vy*r+s.gravity*(s.age-r)/s.drag}}for(let i=0;i<Ss;i++){const s=this.beams[i];s.age<s.life&&(s.age+=t)}for(let i=0;i<ys;i++){const s=this.popups[i];s.age<s.life&&(s.age+=t,s.age>=s.life&&(s.text=""))}}}render(e){e.save(),e.lineCap=e.lineJoin="round";const t=e.globalAlpha;e.globalCompositeOperation="source-over";for(let i=0;i<Ss;i++){const s=this.beams[i];s.age<s.life&&iv(e,s,t)}for(let i=0;i<Li;i++){const s=this.particles[i];s.age>=0&&s.age<s.life&&rv(e,s,t)}for(let i=0;i<ys;i++){const s=this.popups[i];s.age<s.life&&av(e,s,t)}e.restore()}clear(){for(let e=0;e<Li;e++)this.particles[e].age=this.particles[e].life;for(let e=0;e<Ss;e++)this.beams[e].age=this.beams[e].life;for(let e=0;e<ys;e++){const t=this.popups[e];t.age=t.life,t.text=""}this.nextParticle=this.nextBeam=this.nextPopup=0}}function rs(n,e,t){n.beginPath(),n.moveTo(0,-e),n.quadraticCurveTo(e*.09,-e*.09,e*.85,0),n.quadraticCurveTo(e*.09,e*.09,0,e),n.quadraticCurveTo(-e*.09,e*.09,-e*.85,0),n.quadraticCurveTo(-e*.09,-e*.09,0,-e),n.closePath(),n.fillStyle=t,n.fill()}function Di(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,Ps),n.fillStyle=s,n.fill()}function lh(n,e,t,i,s){Di(n,e,t,i,s.dark),Di(n,e,t-.045*i,i*.9,s.main),Di(n,e-i*.17,t-i*.23,i*.63,s.light),Di(n,e-i*.36,t-i*.44,i*.235,"#FFFFFF"),!(i<4)&&(n.beginPath(),n.arc(e,t,i*.72,.42,1.36),n.lineWidth=i*.14,n.strokeStyle="#FFFFFFB8",n.stroke())}function ch(n,e,t,i,s,r){n.save(),n.translate(e,t),n.rotate(i),n.scale(s,s),n.beginPath(),n.moveTo(-2.2,0),n.bezierCurveTo(-1,-.4,.43,-1.7,1.07,-.53),n.bezierCurveTo(1.75,.85,-.01,1.32,-2.2,0),n.fillStyle=r.main,n.fill(),n.strokeStyle=r.dark,n.lineWidth=.18,n.stroke(),Di(n,.37,-.39,.26,"#FFF7EE"),n.restore()}function iv(n,e,t){const i=e.age/e.life,s=t*Math.min(1,(1-i)*1.65),r=1-i*.61,a=e.toX-e.x,c=e.toY-e.y,l=Math.hypot(a,c),o=Math.min(.078,12/(l||1)),u=-c*o,d=a*o,h=e.color;if(l>0){n.beginPath(),n.moveTo(e.x,e.y),n.quadraticCurveTo(e.x+a*.5+2*u,e.y+c*.5+2*d,e.toX,e.toY),n.globalAlpha=s*.42,n.strokeStyle=h.glow,n.lineWidth=r*18,n.stroke(),n.globalAlpha=s*.76,n.strokeStyle=h.main,n.lineWidth=r*9,n.stroke(),n.strokeStyle=h.light,n.lineWidth=r*4.8,n.stroke();const M=Math.max(2,Math.min(12,Math.ceil(l/29)));n.globalAlpha=s;for(let p=0;p<M;p++){const g=((p+.25)/M+i*1.14)%1,y=4*g*(1-g),A=e.x+a*g+u*y,b=e.y+c*g+d*y,T=(3.6+y*5+Math.sin(g*15-8*i))*r;lh(n,A,b,T,h),Di(n,A-(a*9+c*2)/l,b-(c*9-a*2)/l,r*1.3,"#FFFDEF")}}n.save(),n.globalAlpha=s,n.translate(e.toX,e.toY);const f=9+26*i;for(let M=0;M<5;M++){const p=M*Ps/5+.38;ch(n,Math.cos(p)*f,Math.sin(p)*f,p,r*(3.4+M%2),h)}n.rotate(.17+i*.62);const _=14+Math.sin(i*Math.PI)*13;rs(n,_*1.15,h.main),rs(n,_,"#FFDE72"),rs(n,_*.78,"#FFFFFF"),n.restore()}function sv(n,e){n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.lineTo(-1,.54),n.closePath(),n.fillStyle=e.main,n.fill(),n.lineWidth=.22,n.strokeStyle=e.deep,n.stroke(),n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(0,0),n.fillStyle=e.light,n.fill(),n.beginPath(),n.moveTo(0,0),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.fillStyle=e.dark,n.fill(),rs(n,.45,"#FFF9E8")}function rv(n,e,t){const i=e.age/e.life,s=e.color,r=e.size;if(n.globalAlpha=t*Math.min(1,(1-i)*3.2),e.kind==="juice"||e.kind==="foam"){const c=r*(.91+Math.sin(e.angle+i*12)*.09);e.kind==="juice"?lh(n,e.x,e.y,c,s):(Di(n,e.x,e.y,c,"#FFFFFFCA"),n.lineWidth=.75,n.strokeStyle=s.main,n.stroke());return}if(e.kind==="splash"){const c=Math.atan2(e.y-e.originY,e.x-e.originX);ch(n,e.x,e.y,c,r*(1-.5*i),s);return}const a=e.angle+e.age*e.spin;if(n.save(),n.translate(e.x,e.y),e.kind==="spark"||e.kind==="star"){const c=e.kind==="spark",l=r*(c?Math.sin(i*Math.PI)*1.5:1.3+.35*Math.sin(i*14));n.rotate(a*.25),rs(n,l,c?s.light:s.main),rs(n,l*.72,"#FFFFFF")}else{n.rotate(a);const c=.42+Math.abs(Math.sin(a*1.4))*.58;n.scale(c*r,r),e.kind==="confetti"?(n.fillStyle=Math.cos(a)>0?s.main:s.light,n.fillRect(-.62,-1,1.24,2),n.fillStyle=s.light,n.fillRect(-.62,-1,.25,2)):sv(n,s)}n.restore()}function av(n,e,t){const i=e.age/e.life,s=1-.64*Math.exp(-11*i)*Math.cos(26*i);n.save(),n.globalAlpha=t*Math.min(1,(1-i)*2.5),n.translate(e.x,e.y-57*(2*i-i*i)),n.rotate(e.tilt),n.scale(s,s);const r=n.createLinearGradient(0,-11,0,11);r.addColorStop(0,"#FFFBE8"),r.addColorStop(.54,e.color.light),r.addColorStop(1,e.color.main),ni(n,e.text,0,0,23,r,_i.ink),n.restore()}const Es=.65,Yc=.55,la=Math.PI*2,{ink:St,inkSoft:Pn,card:ws,border:Cs}=_i,[uh,hh,dh,fh]=_i.wood,Ui="#FFF5DA",It="#FFFFFF",pl=["red","green","blue","amber"],Dt=(n,e)=>({x:n,y:e}),Ka=(n,e,t,i=22)=>n+(e-n)*(1-Math.exp(-t*i));function lt(n,e,t,...i){const s=n.createLinearGradient(0,e,0,e+t);return i.forEach((r,a)=>s.addColorStop(a/(i.length-1),r)),s}function tn(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Ks(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&tn(n,t,i)}function Te(n,e,t,i,s,r,a,c,l=1){Kn(n,e,t,i,s,r),Ks(n,a,c,l)}function Gt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,la),Ks(n,s,r,a)}function ns(n,e,t,i,s){const r=n.createRadialGradient(e,t,0,e,t,i);r.addColorStop(0,s),r.addColorStop(1,s.slice(0,7)+"00"),n.fillStyle=r,n.fillRect(e-i,t-i,2*i,2*i)}function Hn(n,e,t,i,s,r,a,c=1){n.beginPath(),n.ellipse(e,t,i,s,0,0,la),Ks(n,r,a,c)}const Zc=new Map;function at(n,e,t,i,s=1){let r=Zc.get(e);r||(r=new Path2D(e),Zc.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function jr(n,e,t,i,s=It){n.save(),n.translate(e,t),n.scale(i,i),at(n,"M0 -1Q.09 -.06 .84 0Q.09 .06 0 1Q-.09 .06 -.84 0Q-.09 -.06 0 -1Z",s),n.restore()}function ea(n,e,t,i,s=!0){n.save(),n.translate(e,t),n.scale(i/24,i/24);const r="M-4 -20Q0 -28 4 -20L9 -11L20 -9Q27 -8 22 -2L14 6L16 17Q17 25 10 21L0 16L-10 21Q-17 25 -16 17L-14 6L-22 -2Q-27 -8 -20 -9L-9 -11Z";if(!s){at(n,r,"#F6E3C2","#C39163",2.4),n.restore();return}n.translate(0,2),at(n,r,"#DF802A","#A25129",2.4),n.translate(0,-3),at(n,r,lt(n,-23,45,"#FFFFA1","#FFCD37","#FF9621"),"#AF5926",2),n.scale(.79,.79),at(n,r,"#FFEC794D","#FFF89C",1.65),at(n,"M-18 -5L-8 -7L-3 -15Q-3 -3 -18 -5",It),n.restore()}function ut(n,e,t,i,s,r,a=1/0,c){n.save(),n.translate(t,i),n.scale(Math.min(1,a/(e.length*s*.8)),1),ni(n,e,0,0,s,r,c),n.restore()}function ov(n,e){const t=n/e<1.05,i=Math.min(64,e*(t?.069:.098),n*.16),s=Math.min(n*.21,e*(t?.088:.132),98),r=Math.min(n*.205,s*.79),a=e-s-i,c=Math.min(n,(e-i)*2.14),l=(n-c)/2,o=t?Math.min(n*.69,a*.303):Math.min(c*.32,a*.81),u=Dt(t?n/2:l+c*.196,t?e-s-o*.585:i+a/2),d=t?Math.min(n*.214,a*.1):Math.min(c*.084,a*.218),h=t?Dt(u.x,u.y-o*.56-d*.79):Dt(l+c*.46,u.y),f=Array.from({length:4},(w,L)=>{const N=(L-1.5)*d;return Dt(h.x+(t?N:0),h.y+(t?0:N))}),_=t?h.y-i-d*.51:e-i-s*.66,M=t?n:c*.484,p={x:t?0:l+c*.51,y:i,w:M,h:_},g=Math.min(M/10.6,_*.078,t?34:48),y=t?g*1.37:0,A=Dt(p.x+M/2,i+(_-y)/2),b=Math.min(M/245,(_-y)/240),T=Math.min(n/366,e/370,1.23),E=Dt(n/2,e/2),m=Math.min(n-Math.min(n*.05,i*.8),t?640:1320),v=i*(t?.59:.5),F=i*(t?.66:.72);return{w:n,h:e,portrait:t,hud:i,hudWidth:m,hudY:v,hudHeight:F,dock:s,toolD:r,step:d,size:o,board:u,rail:h,slots:f,hero:A,stageW:M,stageH:_,stageRect:p,chip:g,footer:y,toyScale:b,modal:E,modalScale:T}}function ph(n,e){switch(e){case"tool:undo":return n.canUndo&&n.tools.undo>0;case"tool:hint":return n.status==="playing"&&n.tools.hint>0&&n.blocks.length>0&&n.cannons.includes(null);case"tool:melt":return!!$o(n);default:return!0}}function Kc(n,e,t,i=!1,s=!1){const{w:r,h:a,hudWidth:c,hudY:l,hudHeight:o,portrait:u,modal:d,modalScale:h,dock:f,board:_,toolD:M}=n,p=[];function g(A,b,T,E,m,v=m,F=!1){p.push({id:A,label:b,x:T,y:E,w:m,h:v,radius:Math.min(m,v)/2,round:F})}function y(A,b,T,E,m){g(A,b,T,E,m,m,!0)}if(i)g("ui:skip","Show results",r/2,a/2,r,a);else if(t){for(let A=0;A<e.maxLevels;A++)g("level:"+(A+1),String(A+1),d.x+(A%5-2)*61*h,d.y+(Math.floor(A/5)*61-68)*h,51*h,51*h);y("ui:close","Close",d.x+130*h,d.y-128*h,40*h)}else if(e.status==="playing"){const A=o*.18,b=Math.min(c*(u?.211:.265),o*(u?1.86:5.16)),T=Math.min(c*(u?.145:.087),Math.max(44,o*.8));g("ui:levels","Levels",(r-c+b)/2+A,l,b,T);const E=(r+c-T)/2-A,m=T+Math.min(c*.009,T*.24);y("ui:mute","Sound",E-m*2,l,T),y("ui:haptics","Haptics",E-m,l,T),y("ui:retry","Restart",E,l,T);const v=Math.min(u?46:58,n.stageH*.18);y("ui:autorotate",e.autoRotate?"Pause rotation":"Resume rotation",n.stageRect.x+n.stageW-v*.8,n.hud+v*.83,v),y("tool:undo","Undo",_.x-M*1.47,a-f*.54,M),y("tool:melt","Melt",_.x,a-f*.54,M),y("tool:hint","Hint",_.x+M*1.47,a-f*.54,M),!e.blocks.length&&e.remainingVoxels&&y("ui:fast","Fast forward",_.x,_.y,Math.min(M,n.size*.18))}else{const A=d.y+98*h;if(e.status==="won"){const b=s||e.level===e.maxLevels;g(b?"ui:levels":"ui:next",b?"Level Select":"Next Level",d.x,d.y+59*h,245*h,49*h),g(b?"ui:next":"ui:retry",b?e.level===e.maxLevels?"Play Again":"Next Level":"Replay",d.x,d.y+115*h,195*h,42*h)}else g("ui:retry","Retry",d.x+(e.canUndo?72:0)*h,A,(e.canUndo?130:218)*h,52*h),e.canUndo&&g("tool:undo","Undo",d.x-72*h,A,130*h,52*h)}return p}function mh(n,e,t,i,s,r){for(let a=0;a<r;a++){const c=i*(.1+.85*(a*.618%1)),l=t+s*((a+.5)/r),o=Math.min(4,s*.03)*Math.sin(a*4);n.beginPath(),n.moveTo(e,l),n.bezierCurveTo(e+c*.6,l+o,e+c,l-o,e+i,l),tn(n,a%3?"#A9592517":"#FFF5CA55",1+a%2*.8),!(a%4)&&(n.beginPath(),n.moveTo(e+c-i*.09,l+2),n.quadraticCurveTo(e+c,l+4+o,e+c+i*.06,l+1),tn(n,"#AC632727",.8))}}function lv(n,e){const{w:t,h:i,hero:s,stageH:r,stageW:a,portrait:c}=e;n.fillStyle=lt(n,0,i,..._i.background),n.fillRect(0,0,t,i),ns(n,s.x,s.y,Math.min(a,r)*1.2,"#FFCD8366"),ns(n,t*.28,0,Math.max(t,i)*.68,"#FFDB9B7A"),ns(n,t*.39,i*.2,Math.max(t,i)*.48,"#FFFDF3CE"),n.save(),n.transform(1,0,-.55,1,0,0),n.fillStyle=lt(n,0,i,"#FFFFFF38","#FFFFFF00");for(const l of[.14,.58,1.02])n.fillRect(t*l,0,t*.29,i),n.fillRect(t*(l+.315),0,t*.041,i);if(n.restore(),!c){const l=i*.653;Te(n,0,l,t,i-l,0,lt(n,l,i-l,"#FFE9C7","#FFDBAB","#F8C790")),Te(n,0,l,t,3,0,"#FFF7DCA8"),mh(n,0,l,t,i-l,32),ns(n,t*.6,i*.9,t*.55,"#FFFBE982")}}function cv(n,e,t){const{w:i,h:s,hero:r,toyScale:a}=e;n.save();for(let c=0;c<36;c++){const l=i*(c*.618%1)+Math.sin(c+t*.5)*8,o=(c*.38263+t*.034)%1,u=(1-o)*(e.portrait?e.rail.y-e.step/2:s*.71);!e.portrait&&l<e.rail.x+e.step*.65||(n.globalAlpha=Math.sin(o*Math.PI)*.67,Gt(n,l,u,3+c%11,"rgba(255, 255, 255, 0.55)"))}n.translate(r.x,r.y),n.scale(a,a);for(const[c,[l,o,u]]of[[-87,-80,11],[89,-89,7],[103,-56,13],[-106,-32,6],[-99,10,12],[92,46,7],[118,20,5],[62,-111,5]].entries()){const d=Math.sin(t*2.9+c*1.65);n.globalAlpha=.76+d*.24,ns(n,l,o,u*2.1,"#FFBA3585"),jr(n,l,o,u*(1+d*.23))}n.restore()}function $c(n,e,t,i,s,r,a){Te(n,e,t+a+5,i,s,r,"#A958292E"),Te(n,e,t+a,i,s,r,lt(n,t,s,"#E8BE8C","#D69F67","#BC763F"),fh,2),Te(n,e,t,i,s,r,lt(n,t,s,"#FFE8B7",uh,hh),"#AD6334",2),Te(n,e+3,t+3,i-6,s-6,r-3,"#FFF4CF26","#FFF9DAAB",2),n.save(),n.clip(),mh(n,e,t,i,s,Math.ceil(s/9)),n.restore()}function Qc(n){const{rail:e,step:t,portrait:i}=n,s=t*(i?4.18:1.02),r=t*(i?.66:4.12),a=e.y-r/2+t*(i?.07:.03);return{x:e.x-s/2,y:a,w:s,h:r}}const Jc={"tool:undo":["#38BDF8","#0284C7","#09638F"],"tool:melt":["#FBBF24","#F97316","#BB4A16"],"tool:hint":["#C084FC","#A855F7","#7430A8"]};function ml(n,e){at(n,"M14 3A14 14 0 1 1 10 -10",null,e,4.5),at(n,"M13 -17L15 -6L4 -8Z",e,e,1.6)}function uv(n,e,t){const i="#99562E";switch(e){case"ui:mute":at(n,"M-16 -5H-10L-3 -12V12L-10 5H-16Z",i,i,1.8),at(n,"M3 -6Q10 0 3 6M9 -11Q21 0 9 11",null,i,3.4);break;case"ui:haptics":Te(n,-6.7,-12.5,13.4,25,3,i,i,2),Te(n,-4.6,-10,9.2,15.5,1,Ui),Gt(n,0,9,1.6,Ui),at(n,"M11 -6Q15 0 11 6M15 -9Q21 0 15 9M-11 -6Q-15 0 -11 6M-15 -9Q-21 0 -15 9",null,i,2.5);break;case"ui:autorotate":Te(n,-10,-12,7,24,2.5,i),Te(n,3,-12,7,24,2.5,i);break;case"ui:resume":ml(n,i),at(n,"M-4 -6L6 0L-4 6Z",i,i,1.5);break;case"ui:retry":at(n,"M4 -10A11.2 11.2 0 1 0 11 1",null,i,4.5),at(n,"M0 -17L10 -11L0 -4Z",i,i,2);break;case"ui:close":at(n,"M-9 -9L9 9M-9 9L9 -9",null,i,4.7);break;case"ui:fast":at(n,"M-15 -11L0 0L-15 11ZM2 -11L17 0L2 11Z",i,i,2);break;case"tool:undo":at(n,"M-16 -4L-5 -15Q-3 -17 -3 -14V-9H3C21 -9 22 13 6 15H-2Q-6 15 -5 9Q-5 7 -2 7H4C10 7 10 -1 3 -1H-3V4Q-3 7 -6 5L-16 -4Z",lt(n,-12,28,It,"#C3F2FF"),"#19588C",1.9);break;case"tool:melt":n.save();for(let s=0;s<8;s++)n.rotate(la/8),Te(n,-1.5,-19,3,5.5,1.5,"#FFF9A5","#C05119",.9);n.restore(),Gt(n,0,0,11,"#FFF28C","#D45A1B",1.8),at(n,"M0 -9C-1 -5 -8 0 -6 5C-4 11 6 10 7 3Q8 1 5 -4L3 -1Q3 -6 0 -9Z",lt(n,-7,14,"#FFA719","#FF6735"),"#D95417",1.3),at(n,"M1 0Q-5 6 0 7Q5 7 1 0Z","#FFF7AB");break;case"tool:hint":ns(n,0,-3,25,"#FFE896C9"),at(n,"M-5 8Q-5 6 -8 3A10.6 10.6 0 1 1 8 3Q5 6 5 8Z",lt(n,-14,21,"#FFFEC8","#FFE44A","#FFA824"),"#86375F",1.8),at(n,"M-6 -6Q-5 -10 -1 -10M-15 -3H-18M15 -3H18M-11 -13L-13 -16M11 -13L13 -16M0 -17V-20",null,"#FFFCC1",2.15),at(n,"M-3 -2L0 1L3 -2M0 1V7",null,"#DA7418",1.9),Te(n,-5.5,8,11,6,2,It,"#723873",1.8),Te(n,-3,14,6,2.5,1,"#723873");break}if(t){const s="M-15 -15L15 15";at(n,s,null,Ui,7.5),at(n,s,null,"#E5444A",4.8)}}function gh(n,e,t,i=!1,s){n.save(),n.translate(e.x,e.y+(t?2:0));const r=Jc[e.id]&&i?["#E5D8C6","#BEA695","#987361"]:Jc[e.id],a=e.radius/30*(t?.93:1)*(r?1:.89);if(n.scale(a,a),Gt(n,0,5,31,"#A55D3038"),Gt(n,0,3,30,hh,"#AC6938",1.9),Gt(n,0,0,30,lt(n,-30,60,It,Ui,"#FFDFA7"),"#B67343",1.9),r){const[c,l,o]=r;Gt(n,0,1,26,o,o,1.6),Gt(n,0,-1,26,lt(n,-27,53,It,c,l),o,1.6),Gt(n,0,-2,23.6,"#FFFFFF00","#FFFFFF69",1.2),at(n,"M-19 -13Q-16 -19 -10 -20M-6 -21H-5",null,It,2.5),at(n,"M10 19Q16 17 19 11",null,"#FFFFFF70",1.75)}else Gt(n,0,-.5,26,"#FFFEF252","#FFFFF7",1.8),Hn(n,-7,-18,8,3,It);uv(n,e.id,i&&!r),s!==void 0&&(Gt(n,21,21,11.7,s&&!i?lt(n,9,23,"#FF9283","#FF555B","#DF3B42"):dh,"#9E4329",1.6),ni(n,String(s),21,21,12.5,It,"#9C372B")),n.restore()}function hv(n,e,t,i,s,r){const a=Math.min(r*.49,(i-t)*.22),c=t+a*.79,l=i-c;if(a<=0)return;Te(n,c-4,s-a/2-4,l+8,a+8,a,"#FFE7BE",Cs,1.5),Te(n,c,s-a/2,l,a,a,lt(n,s-a/2,a,"#BD8057","#EDC18B"),"#B87545",1.8),n.save(),n.clip();let o=c;for(const u of pl){const d=e.golemVoxels.filter(_=>_.alive&&_.color===u).length;if(!d)continue;const h=l*d/e.totalVoxels,f=yt[u];n.fillStyle=lt(n,s-a/2,a,f.light,f.main,f.dark),n.fillRect(o,s-a/2,h,a),o+=h}for(let u=1;u<9;u++){const d=c+l*u/9;if(d>=o)break;n.fillStyle="#8E42384F",n.fillRect(d-1.4,s-a/2,1.4,a),n.fillStyle="#FFFCE87D",n.fillRect(d,s-a/2,1.6,a)}Te(n,c,s-a*.45,l,a*.22,a,"#FFFFFF65"),n.restore(),ut(n,e.remainingVoxels+"/"+e.totalVoxels,c+l*.54,s,a*.64,It,l*.7,St),ea(n,c-a*.05,s,a*.73)}function dv(n,e,t,i,s,r,a){const{w:c,hudWidth:l,hudHeight:o,hudY:u,portrait:d}=e,h=i.find(v=>v.id==="ui:levels"),f=i.find(v=>v.id==="ui:mute"),_=(c-l)/2,M=u-o/2;if(Te(n,_,M+8,l,o,o*.39,"#A457312B"),Te(n,_,M+4,l,o,o*.39,"#EFC28D",Cs,2),Te(n,_,M,l,o,o*.39,lt(n,M,o,ws,"#FFF4D8"),Cs,2),Te(n,_+3,M+3,l-6,o-6,o*.33,"#FFFFFF00",It,1.7),d){if(d){const v=o*2.65;Te(n,c/2-v/2,M-o*.29,v,o*.41,o*.19,ws,Cs,2),n.fillStyle=ws,n.fillRect(c/2-v/2+1,M-1,v-2,o*.17),ut(n,"JUICY CRITTER JAM",c/2,M-o*.067,o*.17,Pn,v*.89)}}else{const v=h.x,F=M+o*.06;Te(n,v-o*1.47,F-o*.17,o*2.94,o*.34,o*.14,ws,Cs,1.5),ut(n,"JUICY CRITTER JAM",v,F,o*.183,Pn);for(const w of[-1,1])jr(n,v+w*o*1.32,F,o*.09,"#E6872F")}const p=o*.64,g=h.x-h.w/2,y=u-p/2+(s===h.id?2:0);Te(n,g,y+2,h.w,p,p,"#E99431","#C0793F",1.5),Te(n,g,y,h.w,p,p,lt(n,y,p,"#FFEC99","#FFCD5D"),"#D8943F",1.5),Te(n,g+4,y+3,h.w-8,p*.33,p,"#FFF8CD80");const A="LVL "+t.level+(d?"":" · "+t.levelName.toUpperCase());ut(n,A,h.x-p*.189,y+p/2,p*(d?.39:.43),St,h.w-p*.86),n.beginPath();const b=g+h.w-p*.38;n.moveTo(b-p*.1,u-1),n.lineTo(b,u+p*.07),n.lineTo(b+p*.1,u-1),tn(n,St,p*.077);const T=g+h.w+o*(d?.14:.52),E=f.x-f.radius-o*(d?.15:.32),m=d?0:Math.min((E-T)*.4,o*4.6);if(hv(n,t,T,E-m,u,o),!d)for(const[v,F,w]of[[0,"SCORE",String(t.score)],[1,"COMBO","x"+t.combo]]){const L=E-m*(v?.23:.69);Te(n,L-m*.207,u-p*.55,m*.414,p*1.1,p*.4,v?"#FFE7C6":"#FFEDBB","#E7BD83",1.3),ut(n,F,L,u-p*.23,p*.24,Pn,m*.35),ut(n,w,L,u+p*.19,p*.39,St,m*.35)}for(const v of i){if(!v.round)continue;const F=v.id.startsWith("tool:")?t.tools[v.id.slice(5)]:void 0,w=v.id==="ui:mute"&&r||v.id==="ui:haptics"&&!a,L=!ph(t,v.id);L&&(n.globalAlpha=.64);const N=v.id==="ui:autorotate"&&!t.autoRotate?{...v,id:"ui:resume"}:v;gh(n,N,v.id===s,w||L,F),n.globalAlpha=1,!L&&v.id==="tool:melt"&&t.gates.some(P=>P.locked)&&hu(n,v.x-v.radius*.66,v.y-v.radius*.62,v.radius*.38)}}function jc(n,e,t,i){const s=e.length*i*.8;ut(n,e,-i*.79,t,i,Pn),ea(n,s/2,t,i*.64)}function fv(n,e,t,i,s,r,a,c){const{w:l,h:o,modal:u,modalScale:d}=e,h=t.status==="won",f=h&&(c||t.level===t.maxLevels),_=Object.values(r),M=_.length,p=_.reduce((A,b)=>A+b.stars,0);let g=h?"SWEET VICTORY!":"TRAY FULL!";s?g="SELECT LEVEL":f&&(g=(M===t.maxLevels?"ALL ":"LEVEL ")+t.maxLevels+" CLEAR!");const y=s||f?M+"/"+t.maxLevels+(s?"":" LEVELS")+" · "+p+"/"+t.maxLevels*3:"";if(n.fillStyle="rgba(74, 44, 42, 0.36)",n.fillRect(0,0,l,o),n.save(),n.translate(u.x,u.y),n.scale(d,d),Te(n,-170,-166,340,332,26,ws),fu(n,-172,-168,344,336,12),s)ut(n,g,0,-136,19,St),jc(n,y,-111,14);else if(h){ut(n,g,0,-125,25,St,280);for(const A of[-1,1,0])ea(n,A*57,A?-74:-78,A?22:28,A+1<t.starsEarned);jr(n,-92,-83,9,"#FFAC25"),jr(n,91,-63,8,"#FFAC25"),Te(n,-137,-40,274,64,15,"#FFECCE"),ut(n,"SCORE "+t.score,-65,f?-28:-24,15,St,130),ut(n,"+"+t.efficiencyBonus+" BONUS",68,f?-28:-24,13,Pn,120),ut(n,"MOVES "+t.moves,f?-65:-97,f?-9:5,11,Pn,65),ut(n,"BEST "+r[t.level].bestScore,f?68:-2,f?-9:5,12,Pn,91),f?jc(n,y,11,14):ut(n,"MIN "+r[t.level].bestMoves+" MOVES",91,5,11,Pn,77)}else{ut(n,g,0,-124,26,St),ut(n,"ALL 4 SLOTS FULL",0,-90,14,Pn),ut(n,"NO MATCHING FRUIT!",0,-68,16,St);const A=(b,T,E)=>{Te(n,-136,T-22,272,44,16,b==="TRAY"?"#FFE2CB":"#DDF6C7"),ut(n,b,-88,T,15,St),E.forEach((m,v)=>{const F=-21+v*43;Gt(n,F,T,18,Ui,yt[m].dark,2),Ws(n,m,F,T,30)})};A("TRAY",-25,t.cannons.flatMap(b=>b?[b.color]:[])),A("NEED",26,pl.filter(b=>t.exposedColorCounts[b]))}n.restore();for(const A of i){if(A.round){gh(n,A,A.id===a);continue}const b=s&&A.id==="level:"+t.level,T=!s&&A===i[0],E=A.y-A.h/2+(a===A.id?3:0),[m,v,F,w]=T?h?["#A7F7A7","#28CF78","#16A563","#19613D"]:["#FFA891","#FF645F","#EF4544","#A72B34"]:!h&&!s?["#98E6FF","#38BDF8","#0284C7","#155883"]:b?["#FFF59F","#FFCE54","#FFA020","#A96722"]:s?["#FFFCDF","#FFEAC6","#FFDBA7","#CB8950"]:["#F9CE89","#D88A46","#B96932","#7D421D"],L=A.x-A.w/2,N=s?d*14:A.h/2;Te(n,L,E+3*d,A.w,A.h,N,w),Te(n,L,E,A.w,A.h,N,lt(n,E,A.h,m,v,F),w,1.8*d),Te(n,L+5*d,E+3*d,A.w-10*d,A.h*.39,N,"#FFFFFF3A");const P=s?r[Number(A.label)]:void 0,O=E+A.h/2,G=O-(P?.bestMoves?12:P?6:0)*d;if(ut(n,A.label.toUpperCase(),A.x,G,d*(T?20:16.5),s?St:It,A.w*.88,s?void 0:w),P){const Q=O+(P.bestMoves?4:12)*d;for(let I=0;I<3;I++)ea(n,A.x+(I-1)*14*d,Q,d*6.5,I<P.stars);P.bestMoves&&ut(n,P.bestMoves+" MOVES",A.x,O+17*d,d*8,Pn,d*42)}}return y?g+" "+y+" ★":g}function Ds(n,e,t){const{size:i,board:s}=n,r=i*((t.start+t.span/2)/e.cols-.5),a=i*.53;switch(t.side){case"top":return Dt(s.x+r,s.y-a);case"bottom":return Dt(s.x+r,s.y+a);case"left":return Dt(s.x-a,s.y+r);case"right":return Dt(s.x+a,s.y+r)}}function eu(n,e,t,i,s){const r=Ds(e,t,i),a=yt[i.color],c=e.size/100,l=i.span*100/(i.side==="top"||i.side==="bottom"?t.cols:t.rows);n.save(),n.translate(r.x,r.y),n.scale(c,c);const o={top:0,right:.25,bottom:.5,left:.75}[i.side]*la;if(n.rotate(o),s){const u=.9+s*.85;Te(n,-l/2-u,-2.6-u,l+u*2,5.2+u*2,2.4,"#FFBB37BC","#F46938",.52),Gt(n,0,0,4.2+u,"#FFF478","#F46938",.55)}Te(n,-l/2,-2.5,l,5.2,1,lt(n,-2.5,5.2,a.light,a.main,a.dark),s?"#FFFADD":a.deep,s?.74:.37),Te(n,-l/2+1,-1.87,l-2,.91,.45,"#FFFFFF61");for(const u of[-1,1]){Te(n,u*(l/2-.86)-1.2,-3.04,2.4,6.18,.8,lt(n,-3.04,6.18,"#FFF9CB",uh,dh),fh,.35);for(const d of[.225,.352]){const h=u*l*d;n.beginPath(),n.moveTo(h-1.35,.85),n.lineTo(h,-.55-s*.3),n.lineTo(h+1.35,.85),tn(n,"#FFFEF3E0",.73)}}n.rotate(-o),Gt(n,0,0,4.15,a.light,a.deep,.4),Gt(n,0,0,3.63,"#FFF5DE",It,.42),i.locked?du(n,0,0,4.03):Ws(n,i.color,0,0,5.6),n.restore()}function tu(n,e,t,i,s=!1){const{board:r,rail:a,slots:c,size:l,step:o,portrait:u}=e,d=Math.min(o*.183,l*.054),h=u?r.y-a.y:a.x-r.x,f=-.561*l,_=-h+o*(u?.468:.51);n.save(),n.translate(r.x,r.y),u||n.rotate(Math.PI/2);for(const[M,p]of t.cannons.entries()){if(s||!p||p.state!=="charging")continue;const g=t.gates.find(v=>v.id===p.sourceGateId),y=Ds(e,t,g),A=u?y.x-r.x:y.y-r.y,b=u?y.y-r.y:r.x-y.x;if(b<-.5*l)continue;const T=l*.582,E=(Math.sign(A)||(u?1:-1))*T,m=[Dt(A,b)];b>l*.5?m.push(Dt(A,T),Dt(E,T)):m.push(Dt(E,b)),m.push(Dt(E,-T),Dt((M-1.5)*l*.166,-T)),zl(n,m,d*.57,p.color,Math.min(1,p.chargeProgress*2),!1,i,!1)}for(const[M,p]of t.cannons.entries()){if(!s&&!p)continue;const g=(M-1.5)*o,y=(M-1.5)*l*.166,A=(_-f)*.31,b=[[y,f],[y,f+A],[g,_-A],[g,_]];n.globalAlpha=!s&&p?.state==="waiting"?.5:1,zl(n,b,d,p?.color??"blue",s?0:p.chargeProgress,!1,i,!1)}if(n.restore(),!s)for(const[M,p]of t.cannons.entries()){if(p?.chargeProgress!==1)continue;const g=p.state==="waiting",y=g&&t.exposedColorCounts[p.color]>0,A=c[M],b=(f+_)/2,T=u?A.x:r.x-b,E=u?r.y+b:A.y,m=Math.min(o*.0116,u?1:Math.abs(_-f)/55,1.19);n.save(),n.translate(T,E),n.rotate(.08),n.scale(m,m),Te(n,-27,-11,54,24,8,"#C17026","#984A21",1.6),Te(n,-27,-12,54,22,8,lt(n,-12,23,"#FFF69E","#FFC038"),"#C17026",1.5),y?(ut(n,"TURN",6,-1,12,St,34),n.translate(-18,-1),n.scale(.37,.37),ml(n,St)):ni(n,g?"WAIT":"100%",0,-1,13.4,g?St:It,g?void 0:St),n.restore()}}function pv(n,e,t){const{board:i,size:s}=e,r=i.x-s/2,a=i.y-s/2,c=s*.06,l=s/t.cols;Te(n,r-c,a-c,s+2*c,s+2*c,c*1.84,_i.bevel),fu(n,r-c,a-c,s+2*c,s+2*c,c);for(let o=0;o<t.rows;o++)for(let u=0;u<t.cols;u++){const d=r+u*l,h=a+o*l,f=(o+u)%2?_i.tile:_i.tileAlt;Te(n,d+1,h+1,l-2,l-2,l*.14,"#FFFAE4"),Te(n,d+1,h+1,l-2,l*.975-2,l*.14,lt(n,h,l,"#F8DFB7",f,f))}}function wr(n,e,t,i){const s=(u,d)=>e.cells.some(h=>h.dr===u&&h.dc===d),r=e.cells[0];for(const u of e.cells){const{dr:d,dc:h}=u,f=t.x+h*i,_=t.y+d*i;if(hd(n,f,_,i,e.color,{connectLeft:s(d,h-1),connectRight:s(d,h+1),connectTop:s(d-1,h),connectBottom:s(d+1,h),showRune:u!==r}),u===r){const M=e.hasKey?.625:e.axisLock?.53:.565;Ws(n,e.color,f+i*.51,_+i*M,i*(e.axisLock?.5:.57))}e.iceCount&&dd(n,f,_,i,e.iceCount)}const a=Math.min(24,i*.35),c=a*(e.ammo>9?1.39:1),l=t.x+r.dc*i+a*.12+c/2,o=t.y+r.dr*i+a*.59;if(Te(n,l-c/2,o-a*.46,c,a*.92,a/2,"#FFF7D9",St,a*.08),ni(n,String(e.ammo),l,o,a*.58,St,void 0,c*.83),e.hasKey&&hu(n,t.x+(r.dc+.75)*i,t.y+(r.dr+.24)*i,i*.23),e.axisLock){const u=e.axisLock==="vertical"?.5:e.hasKey?.64:.54;fd(n,t.x+(r.dc+.5)*i,t.y+(r.dr+u)*i,i,e.axisLock==="vertical")}}function $a(n,e,t,i,s,r){n.save(),n.translate(t.x,t.y),n.beginPath();for(const{dr:a,dc:c}of e.cells){const l=[[c,a],[c+1,a],[c+1,a+1],[c,a+1]];for(let o=0;o<4;o++){const[u,d]=l[o],[h,f]=l[(o+1)%4];e.cells.some(_=>_.dr===a+u-h&&_.dc===c+f-d)||(n.moveTo(u*i,d*i),n.lineTo(h*i,f*i))}}n.lineCap="round",tn(n,"#FB70299C",i*(.074+r*.035)),tn(n,s,i*(.033+r*.024)),n.restore()}function mv(n,e,t,i,s){const r=Math.hypot(e.x-t.x,e.y-t.y);if(r<1)return;n.save(),n.translate(e.x,e.y),n.rotate(Math.atan2(t.y-e.y,t.x-e.x));const a=Math.min(r,i),c=r-(.22+.06*Math.sin(s*5))*a;n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(c*.48,-a*.31,c,0),n.lineCap=n.lineJoin="round",n.setLineDash([a*.105,a*.146]),n.lineDashOffset=-s*a*.68,tn(n,"#FFF9BEAD",a*.18),tn(n,"#E95E37",a*.125),tn(n,"#FFEB69",a*.071),n.setLineDash([]),n.translate(c,0),n.rotate(Math.atan2(a*.62,c*1.04)),n.beginPath(),n.moveTo(-a*.19,-a*.177),n.lineTo(a*.098,0),n.lineTo(-a*.19,a*.177),n.closePath(),Ks(n,"#FFDE44","#E95E37",a*.04),n.restore()}function gv(n,e,t){n.save(),n.translate(e.x,e.y+t*.063),n.scale(t/100,t/100),Hn(n,0,4,40,24,"#FFF1BC","#DA9254",1.7),Hn(n,0,1,40,24,lt(n,-23,48,"#FBCB90","#FFDE9B"),"#A96236",1.8),Hn(n,0,0,33.5,18.7,lt(n,-19,39,"#A65931","#EEB06E"),"#A45C30",1.45),n.clip(),Hn(n,0,7,32,17.5,lt(n,-12,33,"#D89153","#F1BD80"),"#BA6F3A",1.35),Hn(n,0,7.5,8,4,"#B8663454");for(let i=-1;i<=1;i++)Hn(n,i*8,i?1:-1,2.9,2.4,"#B8663454");n.restore()}function _v(n,e,t,i){const s=pl.filter(a=>t.exposedColorCounts[a]),r=e.chip;for(const[a,c]of s.entries()){const l=yt[c],o=a-(s.length-1)/2,u=e.hero.x+o*2.45*r,d=e.hud+e.stageH+(e.portrait?-e.footer/2:e.dock*.29);if(n.save(),n.translate(u,d),n.scale(r/40,r/40),t.frontFacingColorCounts[c]&&(Te(n,-45,-25,90,50,25,"#FFE941","#E68D0A",2.5),Te(n,-43,-23,86,46,23,"#FFF8B7","#FFF976",2)),i){const h=2.3+2.7*i;Te(n,-40-h,-20-h,80+h*2,40+h*2,24+h,"#FFDE53","#EF6234",3)}Te(n,-40,-16,80,39,20,"#C374464F"),Te(n,-40,-20,80,40,20,lt(n,-20,40,l.light,l.main,l.dark),It,3),Gt(n,-19,0,16,Ui,It,1.2),Ws(n,c,-19,0,27.5),ni(n,String(t.exposedColorCounts[c]),15,0,18,It,St,33),n.restore()}}function bs(n,e,t){const i=n.cells.reduce((c,l)=>c+l.dc,0)/n.cells.length,s=n.cells.reduce((c,l)=>c+l.dr,0)/n.cells.length,r=n.cells.reduce((c,l)=>Math.hypot(l.dc-i,l.dr-s)<Math.hypot(c.dc-i,c.dr-s)?l:c),a=Math.abs(r.dc-i)<=.5&&Math.abs(r.dr-s)<=.5;return Dt(e.x+((a?i:r.dc)+.5)*t,e.y+((a?s:r.dr)+.5)*t)}class vv{constructor(e,t){q(this,"ctx");q(this,"playLabel");q(this,"staticCache",document.createElement("canvas"));q(this,"cachedLevel",0);q(this,"boardLayer",document.createElement("canvas"));q(this,"boardKey","");q(this,"winRevealTimer",Es);q(this,"hintStart",0);q(this,"waitStart",-1/0);q(this,"frost");q(this,"justCompletedAll",!1);q(this,"stage",new K_);q(this,"vfx",new nv);q(this,"motion",new Map);q(this,"scoreBadge");q(this,"barrels",Array.from({length:4},()=>({angle:0,kick:0})));q(this,"draining",[]);q(this,"l");q(this,"time",0);q(this,"dpr",1);q(this,"buttons",[]);q(this,"drag");q(this,"pressed","");q(this,"selecting",!1);q(this,"records",{});this.canvas=e,this.state=t;const i=e.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!i)throw new Error("2D Canvas context unavailable");this.ctx=i,this.playLabel=e.ariaLabel,this.resize()}resize(){const e=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2),this.l=ov(Math.max(1,e.width),Math.max(1,e.height)),this.canvas.width=this.staticCache.width=Math.ceil(this.l.w*this.dpr),this.canvas.height=this.staticCache.height=Math.ceil(this.l.h*this.dpr),this.boardLayer.width=this.boardLayer.height=Math.ceil(this.l.size*1.22*this.dpr),this.cachedLevel=0;const{selecting:t,winRevealTimer:i,justCompletedAll:s}=this;this.reset(this.state),this.selecting=t,this.winRevealTimer=i,this.justCompletedAll=s}cacheScene(){const e=this.staticCache.getContext("2d",{alpha:!1,willReadFrequently:!0});for(const u of[this.ctx,e])u.setTransform(this.dpr,0,0,this.dpr,0,0),u.lineCap=u.lineJoin="round";lv(e,this.l);const{board:t,h:i,dock:s,toolD:r}=this.l,a=r*4.44;$c(e,t.x-a/2,i-s*.59,a,s*1.1,s*.29,4);const{slots:c,step:l}=this.l,o=Qc(this.l);$c(e,o.x,o.y,o.w,o.h,l*.27,l*.095),pv(e,this.l,this.state),tu(e,this.l,this.state,0,!0);for(const u of c)gv(e,u,l);this.cachedLevel=this.state.level}reset(e){this.state=e,this.motion.clear(),this.cachedLevel!==e.level&&this.cacheScene(),this.scoreBadge=this.frost=void 0,this.waitStart=-1/0,this.skipReveal(),this.boardKey="",this.draining.length=0,this.justCompletedAll=!1,this.vfx.clear(),this.drag=void 0,this.pressed="",this.selecting=!1,this.stage.reset(e),this.barrels.forEach((t,i)=>{t.kick=0,t.angle=this.aim(i,this.l.hero)})}enabled(e){return ph(this.state,e)}skipReveal(){this.winRevealTimer=Es}pulseHint(){this.hintStart=this.time}waitForSlot(){this.waitStart=this.time}knock(e){this.frost={id:e.id,time:this.time};const t=bs(e,this.blockPosition(e),this.cell),i=Math.max(95,Math.min(this.l.w-95,t.x));this.vfx.emitPopup(i,Math.max(this.l.hud+76,t.y-this.cell*.3),"FROZEN "+e.iceCount,"blue")}get stageRect(){return this.l.stageRect}isWebGLActive(){return this.stage.isWebGLActive()}adjustPitch(e){this.stage.adjustPitch(e)}get cell(){return this.l.size/this.state.cols}corner(e){const{board:t,size:i}=this.l;return Dt(t.x-i/2+e.c*this.cell,t.y-i/2+e.r*this.cell)}blockPosition(e){const t=this.corner(this.motion.get(e.id)??e);if(this.frost?.id===e.id){const i=this.time-this.frost.time;t.x+=Math.sin(i*96)*Math.exp(-i*12)*this.cell*.12}return t}blockTarget(e){const t=bs(e,this.blockPosition(e),this.cell);return{id:"tap_block:"+e.id,label:e.color+" · "+e.ammo,...t,radius:this.cell*.42}}blockAt(e,t){if(!(this.selecting||this.state.status!=="playing"))return this.state.blocks.find(i=>{const s=this.blockPosition(i);return i.cells.some(({dr:r,dc:a})=>Math.abs((e-s.x)/this.cell-a-.5)<=.5&&Math.abs((t-s.y)/this.cell-r-.5)<=.5)})}getControls(){return this.buttons.map(({id:e,label:t,x:i,y:s,radius:r})=>({id:e,label:t,x:i,y:s,radius:r}))}controlAt(e,t){return this.buttons.find(i=>i.round?Math.hypot(e-i.x,t-i.y)<=i.radius:Math.abs(e-i.x)<=i.w/2&&Math.abs(t-i.y)<=i.h/2)}outsideModal(e,t){const{modal:i,modalScale:s}=this.l;return Math.abs(e-i.x)>172*s||Math.abs(t-i.y)>168*s}aim(e,t){const i=this.l.slots[e];return Math.atan2(t.y-i.y,t.x-i.x)}effect(e,t){const{slots:i,step:s,hero:r,stageW:a,stageH:c}=this.l,l=this.state;switch(e.type){case"sand_drain":{const o=t.blocks.find(h=>h.id===e.blockId),u=Ds(this.l,l,l.gates.find(h=>h.id===e.gateId)),d={r:e.cells[0].r-o.cells[0].dr,c:e.cells[0].c-o.cells[0].dc};this.draining.push({block:o,start:this.motion.get(o.id)??o,end:d,age:0}),this.motion.delete(o.id);for(const h of e.cells){const{x:f,y:_}=this.corner(h);this.vfx.emitSandStream(f+this.cell/2,_+this.cell/2,u.x,u.y,e.color,30)}break}case"cannon_fire":{const o=this.stage.projectVoxelToScreen(e.gx,e.gy,e.gz,this.stageRect),u=i[e.slotIndex],d=this.barrels[e.slotIndex];d.kick=1,d.angle=this.aim(e.slotIndex,o);const h=(40-6*d.kick)*s/80;this.vfx.emitBeam(u.x+h*Math.cos(d.angle),u.y+h*Math.sin(d.angle),o.x,o.y,e.color);break}case"voxel_shatter":{const o=this.scoreBadge,u=o&&this.time-o.time<=.18?o.points:0;this.scoreBadge={points:u+e.damagePopup,time:this.time};break}case"ice_melt":{const o=l.blocks.find(d=>d.id===e.blockId),u=bs(o,this.blockPosition(o),this.cell);this.vfx.emitIceBurst(u.x,u.y);break}case"gate_unlock":{const o=Ds(this.l,l,l.gates.find(u=>u.id===e.gateId));this.vfx.emitKeyBurst(o.x,o.y);break}case"level_won":this.winRevealTimer=0,this.vfx.emitVictoryBurst(r.x,r.y,a,c);break}}drawTurnHint(){const{ctx:e,l:t,time:i}=this,s=Math.min(t.stageW/300,t.stageH/350,1.3);e.save(),e.translate(t.hero.x,t.hud+t.stageH-t.footer-s*(31+3*Math.sin(i*5))),e.scale(s,s),Te(e,-94,-15,188,32,16,"#AE581D"),Te(e,-94,-17,188,31,16,lt(e,-17,31,"#FFF9BA","#FFD23D"),"#C57026",1.7),ut(e,"ROTATE TO AIM",0,-1,13.5,St,132);for(const r of[-1,1])e.save(),e.translate(r*77,-1),e.scale(r*.53,.53),ml(e,St),e.restore();e.restore()}drawTiles(){const{l:e,state:t,cell:i}=this,s=Math.round((e.board.x-e.size*.61)*this.dpr)/this.dpr,r=Math.round((e.board.y-e.size*.61)*this.dpr)/this.dpr,a=t.blocks.filter(o=>{const u=this.motion.get(o.id);return o.id!==this.drag?.id&&o.id!==this.frost?.id&&Math.abs(u.r-o.r)+Math.abs(u.c-o.c)<.001}),c=t.gates.map(o=>+o.locked).join("")+"/"+a.map(o=>o.id+":"+o.r+","+o.c+","+o.iceCount).join("/");if(c!==this.boardKey){const o=this.boardLayer.getContext("2d",{willReadFrequently:!0});o.resetTransform(),o.clearRect(0,0,this.boardLayer.width,this.boardLayer.height),o.scale(this.dpr,this.dpr),o.translate(-s,-r);for(const u of a)wr(o,u,this.corner(u),i);o.lineCap=o.lineJoin="round";for(const u of t.gates)eu(o,e,t,u,0);this.boardKey=c}const l=this.boardLayer.width/this.dpr;this.ctx.drawImage(this.boardLayer,s,r,l,l);for(const o of t.blocks)!a.includes(o)&&o.id!==this.drag?.id&&wr(this.ctx,o,this.blockPosition(o),i)}drawBoard(){const{ctx:e,state:t,l:i,drag:s,cell:r,time:a}=this,c=a-this.hintStart,l=Math.cos(c*5.2)*.5+.5,o=this.pressed==="tool:melt"?$o(t):null,u=t.tutorialActive&&t.level===1&&!t.moves?Lr(1).tutorialHint:void 0,d=s||o?void 0:t.hintMove??u;this.drawTiles();for(const v of t.gates){const F=d?.gateId===v.id||!s?.outside&&s?.gateId===v.id,w=s?.readyGateId===v.id||o&&"gateId"in o&&o.gateId===v.id;(w||F)&&eu(e,i,t,v,w?1.6+l:.45+.5*l)}if(o&&"blockId"in o){const v=t.blocks.find(F=>F.id===o.blockId);$a(e,v,this.blockPosition(v),r,"#FFED6A",1.5+l)}const h=t.blocks.find(v=>v.id===s?.id);if(s&&h){const v=yt[h.color],F=new Set;for(const w of s.reachable)for(const L of h.cells){const N=w.r+L.dr,P=w.c+L.dc,O=N*t.cols+P;if(F.has(O))continue;F.add(O);const{x:G,y:Q}=this.corner({r:N,c:P});Te(e,G+3,Q+3,r-6,r-6,r*.12,v.main+"27",v.light+"59")}}for(const v of this.draining){const F=Math.min(1,v.age/.16),w=1-(1-F)**4,L=this.corner({r:v.start.r+(v.end.r-v.start.r)*w,c:v.start.c+(v.end.c-v.start.c)*w});e.save(),e.globalAlpha=1-F*F,wr(e,v.block,L,r),e.restore()}if(h){const v=this.blockPosition(h);wr(e,h,v,r),$a(e,h,v,r,Ui,.6)}const f=t.blocks.find(v=>v.id===d?.blockId);if(!d||!f)return;const _=this.blockPosition(f),M=t.hintMove?"#FF9F24":"#FFD83A";$a(e,f,_,r,M,l);const p=t.gates.find(v=>v.id===d.gateId),g=bs(f,_,r);let y;if(p)y=Ds(i,t,p);else if(t.hintMove){const{targetR:v,targetC:F}=t.hintMove,w=this.corner({r:v,c:F});y=bs(f,w,r),e.save();for(const{dr:L,dc:N}of f.cells){if(f.cells.some(G=>f.r+G.dr===v+L&&f.c+G.dc===F+N))continue;const P=w.x+N*r,O=w.y+L*r;Kn(e,P+3,O+3,r-6,r-6,r*.13),Ks(e,"#FFDF517A","#E24928",r*(.098+l*.04)),e.setLineDash([r*.17,r*.12]),e.lineDashOffset=-c*r*.58,tn(e,"#FFFF82",r*.063),e.setLineDash([])}e.restore()}else return;const A=y.x-g.x,b=y.y-g.y,T=r/(Math.hypot(A,b)||r),E=f.axisLock&&f.cells.length===1?.28:0,m=p?.21:.04;g.x+=(A*m-b*E)*T,g.y+=(b*m+A*E)*T,mv(e,g,y,r,c)}drawSlotWait(){const{ctx:e,l:t}=this,{step:i,rail:s,portrait:r}=t,a=(this.time-this.waitStart)/Yc,{x:c,y:l,w:o,h:u}=Qc(t),d=i*(.025+.025*Math.sin(Math.PI*a));e.save(),e.globalAlpha=Math.min(1,(1-a)*3),Kn(e,c-d,l-d,o+d*2,u+d*2,i*.27),tn(e,"#FF962FA8",i*.065),tn(e,"#FFF4A9",i*.028);const h=s.y+i*((r?-.62:.03)-.09*a),f=Math.min(17,i*.18),_="WAIT SLOT!";return Te(e,s.x-f*4.6,h-f,f*9.2,f*2,f,"#FFF6C9","#D86D25",2),ut(e,_,s.x,h,f,St),e.restore(),_}drawScore(){if(!this.scoreBadge)return;const{ctx:e,l:t,scoreBadge:i}=this,s=this.time-i.time;if(s>=.64)return;const r=t.portrait?Math.min(t.w*.185,76):104,a=Math.min(t.w-r/2-5,t.hero.x+91*t.toyScale+r*.35),c=t.hero.y+t.toyScale*(36-58*s),l=r*(.4+Math.exp(-s*26)*.05);e.save(),e.globalAlpha=Math.min(1,(.64-s)*4),Te(e,a-r/2,c-l/2,r,l,l/2,"#FFF6C9","#D86D25",2),ut(e,"+"+i.points,a,c,l*.58,St,r*.83),e.restore()}update(e,t,i){const{l:s}=this,r=this.state;this.state=e,this.time+=t,e.cannons.includes(null)&&(this.waitStart=-1/0),this.winRevealTimer=Math.min(Es,this.winRevealTimer+t),this.stage.update(e,t,i,s.stageRect,s.footer,this.time),this.vfx.update(t),this.frost&&this.time-this.frost.time>.24&&(this.frost=void 0);for(let c=this.draining.length-1;c>=0;c--)(this.draining[c].age+=t)>=.16&&this.draining.splice(c,1);for(const c of e.blocks){const l=this.motion.get(c.id)??c,o=this.drag?.id===c.id?this.drag:null;this.motion.set(c.id,{r:o?.r??Ka(l.r,c.r,t,26),c:o?.c??Ka(l.c,c.c,t,26)})}e.cannons.forEach((c,l)=>{const o=c?.lastTargetVoxelId?this.stage.projectById(c.lastTargetVoxelId,s.stageRect):s.hero,u=this.barrels[l];u.angle=Ka(u.angle,this.aim(l,o),t,24),u.kick*=Math.exp(-t*19)});for(const c of i)this.effect(c,r);const a=e.status==="won"&&this.winRevealTimer<Es;this.buttons=Kc(s,e,this.selecting,a,this.justCompletedAll)}render(e,t){const{ctx:i,l:s,state:r}=this,a=this.selecting||r.status==="lost"||r.status==="won"&&this.winRevealTimer>=Es,c=this.drawScene();this.stage.draw(i,r,s.stageRect),i.save(),i.beginPath(),i.rect(0,s.hud,s.w,s.h-s.hud),i.clip(),this.vfx.render(i),i.restore(),_v(i,s,r,c),r.needsRotate&&this.drawTurnHint(),this.drawScore();const l=this.selecting||r.status!=="playing"?Kc(s,{...r,status:"playing"},!1):this.buttons;dv(i,s,r,l,this.pressed,e,t);const o=a?fv(i,s,r,this.buttons,this.selecting,this.records,this.pressed,this.justCompletedAll):this.time-this.waitStart<Yc?this.drawSlotWait():this.playLabel;this.canvas.ariaLabel!==o&&(this.canvas.ariaLabel=o)}drawScene(){const{ctx:e,l:t,state:i}=this;e.drawImage(this.staticCache,0,0,t.w,t.h);const s=i.cannons.filter(a=>a?.state==="waiting"&&!i.exposedColorCounts[a.color]).length>=3?.55+.45*Math.sin(this.time*7):0;cv(e,t,this.time),tu(e,t,i,this.time),this.drawBoard();const r=i.cannons.filter(Boolean).length>=3;return t.slots.forEach((a,c)=>{const l=i.cannons[c];if(!l){if(s){const d=t.step/100,h=a.y+d*7;Hn(e,a.x,h,(41+s*3)*d,(25+s*3)*d,"#FF87512B","#F14B38",d*(3+2*s)),Hn(e,a.x,h,39*d,23*d,"#FF744D","#FFF3AC",2*d),ut(e,"1 SLOT!",a.x,h,13*d,It,d*65,"#9E3925")}return}const{angle:o,kick:u}=this.barrels[c];Sd(e,a.x,a.y,t.step/80,o,l.color,{chargeProgress:l.chargeProgress,recoil:u,ammo:l.ammo,state:l.state,crowded:r,pulseTime:this.time})}),s}}const Mv=performance.now(),pn=document.getElementById("game-canvas"),Ct=new od,Et=new Oh,fn=new Ih;let ht=Ct.getState();const Pe=new vv(pn,ht),_h="juicy-critter-jam:completed";try{const n=JSON.parse(localStorage.getItem(_h)??"[]");for(let e=1;e<=ht.maxLevels;e++){const t=Array.isArray(n)?n.includes(e)?{stars:1,bestScore:0}:null:n&&typeof n=="object"?n[e]:null;if(!t||typeof t!="object")continue;const{stars:i,bestScore:s,bestMoves:r}=t;if(typeof i=="number"&&typeof s=="number"&&Number.isInteger(i)&&i>=1&&i<=3&&Number.isSafeInteger(s)&&s>=0){const a={stars:i,bestScore:s};Pe.records[e]=typeof r=="number"&&Number.isSafeInteger(r)&&r>0?{...a,bestMoves:r}:a}}}catch{}const vh=[];let Qa=0,qo=null;const qn={dragAttempts:0,dragSuccesses:0,dragMissteps:0,undoCount:0,totalActions:0};function xv(){const n=[...vh].sort((s,r)=>s-r),e=n.length,t=n.reduce((s,r)=>s+r,0),i=s=>{if(!e)return 0;const r=(e-1)*s,a=Math.floor(r);return n[a]+(n[Math.ceil(r)]-n[a])*(r-a)};return{...qn,firstRewardSec:qo,sampleCount:e,p50FrameMs:i(.5),p95FrameMs:i(.95),fpsEstimate:t?1e3*e/t:0,webglActive:Pe.isWebGLActive(),audioUnlocked:Et.isUnlocked(),hapticsEnabled:fn.isEnabled(),muted:Et.isMuted()}}function Sv(n,e){if(!n.length&&!e)return;const t=[];let i=ht.combo,s=0,r=!1,a=!1,c=!1,l=!1;for(const o of n)switch(qo===null&&(o.type==="sand_drain"||o.type==="voxel_shatter")&&(qo=(performance.now()-Mv)/1e3),o.type){case"block_moved":t.push("slide"),Et.playSlide();break;case"sand_drain":a=!0,t.push("charge"),Et.playSandPour(.32);break;case"cannon_charged":c=!0;break;case"cannon_fire":i=o.combo,t.push(i>=4?"combo":"hit"),Et.playCannonShot(i);break;case"voxel_shatter":Et.playVoxelShatter(i);break;case"ice_melt":s++;break;case"gate_unlock":r=!0;break;case"slot_jam_warn":l=!0;break;case"level_won":{t.push("win"),Et.playWin();const u=Pe.records[o.level];Pe.records[o.level]={stars:Math.max(u?.stars??0,ht.starsEarned),bestScore:Math.max(u?.bestScore??0,o.score),bestMoves:Math.min(u?.bestMoves??ht.moves,ht.moves)},Pe.justCompletedAll=!u&&Object.keys(Pe.records).length===ht.maxLevels;try{localStorage.setItem(_h,JSON.stringify(Pe.records))}catch{}break}case"level_lost":t.push("fail"),Et.playLose();break}s&&(t.push("ice_melt"),Et.playIceMelt(s)),r&&(t.push("unlock"),Et.playKeyUnlock(a?.08:0)),ht.status==="playing"&&(l?(t.push("warn"),Et.playSlotWarn()):c&&Et.playCannonReady()),e&&t.push("tap"),fn.triggerBatch(t)}let ot,ta=!1,un=0;function xi(){const n=ot?.pointer;ot?.turn&&ht.status==="playing"&&Ct.rotateTurntableBy(0),ot=void 0,Pe.drag=void 0,Pe.pressed="",n!==void 0&&pn.hasPointerCapture(n)&&pn.releasePointerCapture(n)}function na(n=0,e=!1,t=!1){const i=Ct.drainEvents();ht=Ct.getState(),e&&Pe.reset(ht),(e||ht.status!=="playing"||Pe.selecting)&&(un=0),ht.status!=="playing"&&(Pe.drag||ot?.turn)&&xi(),Sv(i,t),Pe.update(ht,n,i)}function Gs(n=!1){na(0,n),Pe.render(Et.isMuted(),fn.isEnabled())}function Gr(n){xi(),ta=!1,Ct.reset(n),Gs(!0)}function Fs(n){if(qn.totalActions++,n!=="ui:haptics"&&n!=="ui:autorotate"&&(n.startsWith("ui:")||n.startsWith("level:"))&&fn.trigger("tap"),n.startsWith("level:"))return Gr(Number(n.slice(6)));if(n==="ui:next")return Gr(ht.level===ht.maxLevels?1:ht.level+1);if(n==="ui:retry")return Gr(ht.level);if(n==="ui:skip")Pe.skipReveal();else if(n==="ui:levels"||n==="ui:close")Pe.selecting=!Pe.selecting;else if(n==="ui:mute")Et.toggleMute();else if(n==="ui:haptics")fn.toggle();else if(n==="ui:fast")ta=!0;else{const e=Ct.applyAction(n);if((n.startsWith("slide:")||n.startsWith("drain:"))&&(qn.dragAttempts++,e.accepted?qn.dragSuccesses++:qn.dragMissteps++),!e.accepted){n.startsWith("tap_block:")&&au(ht)&&Ct.findDrainPath(n.slice(10))&&(Pe.waitForSlot(),fn.trigger("warn"));return}return n.startsWith("tool:")&&Et.playToolUse(),n==="ui:autorotate"&&(un=0),n==="tool:hint"&&Pe.pulseHint(),n==="tool:undo"&&(qn.undoCount++,ta=!1),na(0,n==="tool:undo",!0)}na()}function yv(n,e,t){return n<0||e<0||n>t.width||e>t.height}function gl(n){const e=pn.getBoundingClientRect(),t=n.clientX-e.left,i=n.clientY-e.top;return{x:t,y:i,outside:yv(t,i,e)}}function Mh(n,e){const t=Pe.stageRect;return ht.status==="playing"&&!Pe.selecting&&n>=t.x&&e>=t.y&&n<t.x+t.w&&e<t.y+t.h}function xh(n,e,t,i){if(!n.turn)return;const s=(e-n.x)*.011;s&&Ct.rotateTurntableBy(s),t!==n.y&&Pe.adjustPitch((t-n.y)*.8/Pe.stageRect.h);const r=Math.max(1,i-n.turn.timeMs);if(e===n.x&&t===n.y){const a=Math.max(0,r-Math.min(210,n.turn.interval));n.turn.speed*=r>280?0:Math.exp(-a/40)}else n.turn.speed+=(s*1e3/r-n.turn.speed)*(1-Math.exp(-r/40)),n.turn.interval=r;n.turn.timeMs=i,n.x=e,n.y=t}function Ev(n){if(ot?.turn)ht.autoRotateResumeIn<=n&&Ct.rotateTurntableBy(0);else if(un){const t=un*Math.exp(-5.5*n);Ct.setTurntableAngle(Ct.getTurntableAngle()+(un-t)/5.5),un=Math.abs(t)<.01?0:t}}pn.addEventListener("pointerdown",n=>{if(ot||!n.isPrimary||n.button!==0)return;Et.unlock();const{x:e,y:t}=gl(n),i=Pe.controlAt(e,t);if(!i&&Pe.selecting){Pe.outsideModal(e,t)&&Fs("ui:close");return}const s=i?void 0:Pe.blockAt(e,t),r=!i&&!s&&Mh(e,t);if(!(i&&!Pe.enabled(i.id))&&!(!i&&!r&&(!s||s.draining))){if(s?.iceCount){Pe.knock(s),Et.playIceBlocked(),fn.trigger("warn");return}if(pn.setPointerCapture(n.pointerId),ot={x:e,y:t,pointer:n.pointerId,block:s,button:i?.id,moved:!1,anchor:{r:s?.r??0,c:s?.c??0}},i&&(Pe.pressed=i.id),r&&(un=0,Ct.rotateTurntableBy(0),ot.turn={timeMs:n.timeStamp,speed:0,interval:0}),s){const a=Ct.getReachablePositions(s.id);Pe.drag={id:s.id,r:s.r,c:s.c,reachable:a,gateId:Ct.findDrainPath(s.id)?.gateId}}}});function Sh(n,{x:e,y:t,outside:i}){const s=Pe.drag;if(!n.block||!s)return;const{block:r,anchor:a}=n;if(s.outside=i,i){n.moved=!0,s.readyGateId=void 0,s.r=a.r=r.r,s.c=a.c=r.c;return}const c=e-n.x,l=t-n.y,o=Math.hypot(c,l);if(!n.moved&&o<10)return;n.moved=!0;const u=r.c+c/Pe.cell,d=r.r+l/Pe.cell,h=(g,y)=>s.reachable.some(A=>A.r===g&&A.c===y);for(s.readyGateId=void 0,o<10&&(a.r=r.r,a.c=r.c),s.r=a.r,s.c=a.c;;){const g=d-a.r,y=u-a.c,A=g!==0&&h(a.r+Math.sign(g),a.c),b=y!==0&&h(a.r,a.c+Math.sign(y));if(!A&&!b)break;const T=b&&(!A||Math.abs(y)>=Math.abs(g)),E=T?y:g,m=T?"c":"r";if(Math.abs(E)<=.5){s[m]=a[m]+E;break}a[m]+=Math.sign(E),s[m]=a[m]}const f=ht.cannons.includes(null)&&Ct.findMatchingGateAt(r,a.r,a.c);if(!f)return;const _=a.r!==r.r||a.c!==r.c,M={left:-c,right:c,top:-l,bottom:l}[f.side],p=f.side==="top"||f.side==="bottom"?u-a.c:d-a.r;(_||M>=10&&Math.abs(p)<=.6)&&(s.readyGateId=f.id)}function Yo(){qn.totalActions++,qn.dragAttempts++,qn.dragMissteps++}pn.addEventListener("pointermove",n=>{const e=gl(n),{x:t,y:i}=e;if(ot?.pointer===n.pointerId)ot.button?Pe.pressed=Pe.controlAt(t,i)?.id===ot.button?ot.button:"":ot.turn?xh(ot,t,i,n.timeStamp):Sh(ot,e);else if(!ot&&n.pointerType==="mouse"){const s=Pe.blockAt(t,i),r=Pe.controlAt(t,i);pn.style.cursor=r?Pe.enabled(r.id)?"pointer":"default":s?.iceCount?"pointer":s||Mh(t,i)?"grab":"default"}});pn.addEventListener("pointerup",n=>{if(ot?.pointer!==n.pointerId)return;const e=gl(n);if(ot.turn){xh(ot,e.x,e.y,n.timeStamp);const o=ot.turn.speed;un=Math.abs(o)<.05?0:Math.max(-8,Math.min(8,o)),xi();return}if(e.outside){ot.block&&Yo(),xi();return}Sh(ot,e);const{button:t,block:i,anchor:s,moved:r}=ot,a=Pe.drag?.readyGateId,{x:c,y:l}=e;xi(),t?Pe.controlAt(c,l)?.id===t&&Pe.enabled(t)&&Fs(t):i&&(r?a?Fs("drain:"+i.id+":"+a):i.r!==s.r||i.c!==s.c?Fs("slide:"+i.id+":"+s.r+":"+s.c):Yo():Fs("tap_block:"+i.id))});for(const n of["pointercancel","lostpointercapture"])pn.addEventListener(n,e=>{ot?.pointer===e.pointerId&&(ot.moved&&Yo(),xi())});pn.addEventListener("contextmenu",n=>n.preventDefault());function _l(){xi(),un=0,Et.setAutoMuted(!0),fn.setAutoSuspended(!0)}function ca(){document.hidden||!document.hasFocus()?_l():(Et.setAutoMuted(!1),fn.setAutoSuspended(!1))}window.addEventListener("pagehide",_l);window.addEventListener("blur",_l);window.addEventListener("focus",ca);window.addEventListener("pageshow",ca);let Hr;document.addEventListener("visibilitychange",()=>{Hr=void 0,ca()});window.addEventListener("resize",()=>{xi(),un=0,Pe.resize(),Gs()});ca();Gs();cd(Ct,Pe,pn,Gr,{getHapticsLog:()=>fn.getLog(),getAudioLog:()=>Et.getAudioLog(),getTelemetry:xv,setHapticsEnabled:n=>fn.setEnabled(n),setTurntableAngle:(n,e)=>{un=0,Ct.setTurntableAngle(n,e),Gs()},setAutoRotate:n=>{un=0,Ct.setAutoRotate(n),Gs()}});function yh(n){const e=Hr===void 0?0:n-Hr;e>0&&!document.hidden&&(vh[Qa]=e,Qa=(Qa+1)%120);const t=Math.min(Math.max(e/1e3,0),.05);if(Hr=n,!document.hidden){if(!Pe.selecting&&ht.status==="playing"){Ev(t);const i=ta&&!ht.blocks.length&&!ot?.turn&&!ht.autoRotateResumeIn;Ct.tick(i?t*2:t)}na(t),Pe.render(Et.isMuted(),fn.isEnabled())}requestAnimationFrame(yh)}requestAnimationFrame(yh);
